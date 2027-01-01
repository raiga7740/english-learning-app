-- After 005. The enum and multiple_choice default already exist in schema.sql.
begin;
alter type public.question_type add value if not exists 'word_bank';
alter type public.question_type add value if not exists 'matching_pairs';

-- Word order is private sort_order. For matching, each row stores one pair.
alter table public.quiz_options
  add column if not exists meaning_id uuid,
  add column if not exists meaning_text text;
create unique index if not exists quiz_meaning_id on public.quiz_options(meaning_id)
  where meaning_id is not null;
revoke all on public.quiz_options, public.quiz_questions from public, anon, authenticated;

-- Only this projection of the question bank is available to the player.
create or replace function public.quiz_items(p_quiz_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  items jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from public.quizzes z
    where z.id = p_quiz_id and z.is_published
      and (z.course_id is null or exists (
        select 1 from public.courses c where c.id = z.course_id and c.is_published
      ))
      and (z.lesson_id is null or exists (
        select 1 from public.lessons l join public.courses c on c.id = l.course_id
        where l.id = z.lesson_id and l.is_published and c.is_published
      ))
  ) then
    raise exception 'Quiz unavailable' using errcode = '42501';
  end if;


  select case when bool_and(case q.type::text
    when 'multiple_choice' then opts.n >= 2 and opts.keys_count = 1
    when 'word_bank' then opts.n between 2 and 64 and opts.positions = opts.n
    when 'matching_pairs' then opts.n between 2 and 64 and opts.pairs = opts.n
      and opts.words = opts.n and opts.meanings = opts.n
    else false end)
    then jsonb_agg(jsonb_build_object('id',q.id,'prompt',q.prompt,'options',opts.choices)
      || case q.type::text
        when 'multiple_choice' then '{}'::jsonb
        when 'matching_pairs' then jsonb_build_object('type',q.type,'meanings',opts.translations)
        else jsonb_build_object('type',q.type) end order by q.sort_order,q.id)
    else '[]'::jsonb end into items
  from public.quiz_questions q
  cross join lateral (
    select count(*) as n, count(*) filter (where o.is_correct) as keys_count,
      count(distinct o.sort_order) as positions,
      count(distinct o.option_text) as words, count(distinct o.meaning_text) as meanings,
      count(*) filter (where o.meaning_id is not null and btrim(o.meaning_text) <> '') as pairs,
      jsonb_agg(jsonb_build_object('id',o.id,'text',o.option_text)
        order by case when q.type::text='multiple_choice' then o.sort_order else random() end,o.id) as choices,
      jsonb_agg(jsonb_build_object('id',o.meaning_id,'text',o.meaning_text)
        order by random()) filter (where o.meaning_id is not null) as translations
    from public.quiz_options o where o.question_id = q.id
  ) opts where q.quiz_id = p_quiz_id;
  return items;
end;
$$;

-- Validate publication through the same projection. Never return the matching key.
create or replace function public.check_quiz_pair(
  p_quiz_id uuid, p_question_id uuid, p_word uuid, p_meaning uuid
) returns boolean language plpgsql security definer set search_path='' as $$
declare
  matched boolean;
begin
  perform public.quiz_items(p_quiz_id);
  select w.meaning_id = m.meaning_id into matched
  from public.quiz_questions q
  join public.quiz_options w on w.question_id=q.id and w.id=p_word
  join public.quiz_options m on m.question_id=q.id and m.meaning_id=p_meaning
  where q.id=p_question_id and q.quiz_id=p_quiz_id and q.type::text='matching_pairs';
  if matched is null then raise exception 'Invalid pair' using errcode='22023'; end if;
  return matched;
end;
$$;
revoke all on function public.check_quiz_pair(uuid,uuid,uuid,uuid) from public,anon;
grant execute on function public.check_quiz_pair(uuid,uuid,uuid,uuid) to authenticated;

-- Internal only. Validate complete permutations before producing a review snapshot.
create or replace function public.grade_quiz_item(q public.quiz_questions, response jsonb)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
  expected integer;
  picked uuid;
  selected_text text;
  solution text;
  pairs jsonb;
  ok boolean;
begin
  select count(*) into expected from public.quiz_options where question_id=q.id;
  if q.type::text='multiple_choice' and jsonb_typeof(response)='string' then
    select o.id,o.option_text,s.option_text,o.is_correct into picked,selected_text,solution,ok
    from public.quiz_options o join public.quiz_options s on s.question_id=o.question_id and s.is_correct
    where o.question_id=q.id and o.id::text=response #>> '{}';
  elsif q.type::text='word_bank' and jsonb_typeof(response)='array' then
    select string_agg(o.option_text,' ' order by t.pos),string_agg(o.option_text,' ' order by o.sort_order),
      array_agg(o.option_text order by t.pos)=array_agg(o.option_text order by o.sort_order)
    into selected_text,solution,ok
    from jsonb_array_elements_text(response) with ordinality t(id,pos)
    join public.quiz_options o on o.id::text=t.id and o.question_id=q.id
    having count(distinct o.id)=expected and jsonb_array_length(response)=expected;
  elsif q.type::text='matching_pairs' and jsonb_typeof(response)='object' then
    select jsonb_agg(jsonb_build_object('word',w.option_text,'selected',m.meaning_text,
      'answer',w.meaning_text) order by w.option_text),bool_and(w.id=m.id)
    into pairs,ok
    from jsonb_each_text(response) t(word,meaning)
    join public.quiz_options w on w.question_id=q.id and w.id::text=t.word
    join public.quiz_options m on m.question_id=q.id and m.meaning_id::text=t.meaning
    having count(distinct m.id)=expected and (select count(*) from jsonb_object_keys(response))=expected;
  end if;
  if ok is null then raise exception 'Invalid answer' using errcode='22023'; end if;
  return jsonb_build_object('question_id',q.id,'type',q.type,'prompt',q.prompt,
    'correct',ok,'explanation',q.explanation,'selected_option_id',picked)
    || case when pairs is null then jsonb_build_object('selected',selected_text,'answer',solution)
       else jsonb_build_object('pairs',pairs) end;
end;
$$;
revoke all on function public.grade_quiz_item(public.quiz_questions,jsonb) from public,anon,authenticated;

create or replace function public.submit_quiz(
  p_quiz_id uuid, p_attempt_id uuid, p_answers jsonb, p_duration_seconds integer
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  learner public.profiles%rowtype;
  quiz public.quizzes%rowtype;
  item_count integer;
  answered integer;
  correct integer;
  score numeric(5,2);
  passed boolean;
  reward integer := 0;
  feedback jsonb;
  finished timestamptz;
  study_day date;
  streak integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_attempt_id is null or p_duration_seconds is null or p_duration_seconds not between 0 and 86400
     or jsonb_typeof(p_answers) is distinct from 'object' then
    raise exception 'Invalid submission' using errcode = '22023';
  end if;

  -- Share the same learner lock as complete_lesson. Concurrent passes cannot both earn XP.
  select * into strict learner from public.profiles where id = auth.uid() for update;
  if exists (select 1 from public.quiz_attempts a where a.id = p_attempt_id
    and a.user_id = learner.id and a.quiz_id = p_quiz_id and a.submitted_at is not null)
  then return p_attempt_id; end if;

  select * into quiz from public.quizzes where id = p_quiz_id for share;
  item_count := jsonb_array_length(public.quiz_items(p_quiz_id));
  if item_count = 0 or (select count(*) from jsonb_object_keys(p_answers)) <> item_count then
    raise exception 'Incomplete quiz' using errcode = '22023';
  end if;


  with graded as materialized (
    select q.id,q.sort_order,q.points,public.grade_quiz_item(q,p_answers->q.id::text) as result
    from public.quiz_questions q where q.quiz_id=p_quiz_id
  )
  select count(*), count(*) filter (where (result->>'correct')::boolean),
    round(100.0 * sum(case when (result->>'correct')::boolean then points else 0 end) / sum(points),2),
    jsonb_agg(result order by sort_order,id)
  into answered,correct,score,feedback from graded;

  if answered <> item_count then
    raise exception 'Invalid choice' using errcode = '22023';
  end if;
  passed := score >= quiz.passing_score;
  if passed and not exists (
    select 1 from public.quiz_attempts a where a.user_id = learner.id
      and a.quiz_id = quiz.id and a.is_passed and a.submitted_at is not null
  ) and not exists (
    select 1 from public.study_activity_logs s where s.user_id = learner.id
      and s.activity_type = 'quiz' and s.reference_id = quiz.id and s.xp_earned > 0
  ) then reward := quiz.xp_reward; end if;

  finished := clock_timestamp();
  study_day := (finished at time zone 'Asia/Jakarta')::date;
  insert into public.quiz_attempts
    (id,user_id,quiz_id,score_percent,total_correct,total_questions,is_passed,
     duration_seconds,started_at,submitted_at,review)
  values (p_attempt_id,learner.id,quiz.id,score,correct,item_count,passed,
    p_duration_seconds,finished - make_interval(secs => p_duration_seconds),finished,
    jsonb_build_object('items',feedback,'xp',reward,'threshold',quiz.passing_score));

  insert into public.quiz_attempt_answers
    (attempt_id,question_id,selected_option_id,text_answer,is_correct,answered_at)
  select p_attempt_id,r.question_id,r.selected_option_id,
    case when r.selected_option_id is null then (p_answers->r.question_id::text)::text end,
    r.correct,finished
  from jsonb_to_recordset(feedback) as r(question_id uuid,selected_option_id uuid,correct boolean);

  insert into public.study_activity_logs
    (user_id,activity_date,activity_type,reference_id,xp_earned,duration_seconds,created_at)
  values (learner.id,study_day,'quiz',quiz.id,reward,p_duration_seconds,finished);

  streak := case
    when learner.last_activity_date = study_day then learner.current_streak
    when learner.last_activity_date = study_day - 1 then learner.current_streak + 1
    else 1 end;
  update public.profiles set xp_total = xp_total + reward, current_streak = streak,
    longest_streak = greatest(longest_streak,streak), last_activity_date = study_day
    where id = learner.id;
  return p_attempt_id;
end;
$$;

revoke all on function public.quiz_items(uuid), public.submit_quiz(uuid,uuid,jsonb,integer)
  from public,anon,authenticated;
grant execute on function public.quiz_items(uuid), public.submit_quiz(uuid,uuid,jsonb,integer)
  to authenticated;
commit;
