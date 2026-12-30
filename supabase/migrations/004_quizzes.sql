-- Run after 003_complete_lesson.sql. No changes to one_reward.
begin;

-- Preserve the submitted version of the text and reward for later review.
alter table public.quiz_attempts add column if not exists review jsonb;
alter policy own_attempts on public.quiz_attempts
  using (user_id = (select auth.uid()) and submitted_at is not null);
revoke all on public.quiz_options, public.quiz_questions from public, anon, authenticated;

-- Only this projection of the question bank is available to the player.
create or replace function public.quiz_items(p_quiz_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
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

  select case when bool_and(q.type = 'multiple_choice' and opts.n >= 2 and opts.keys_count = 1)
    then jsonb_agg(jsonb_build_object('id',q.id,'prompt',q.prompt,'options',opts.choices)
                   order by q.sort_order,q.id)
    else '[]'::jsonb end into items
  from public.quiz_questions q
  cross join lateral (
    select count(*) as n, count(*) filter (where o.is_correct) as keys_count,
      jsonb_agg(jsonb_build_object('id',o.id,'text',o.option_text) order by o.sort_order,o.id) as choices
    from public.quiz_options o where o.question_id = q.id
  ) opts
  where q.quiz_id = p_quiz_id;
  return items;
end;
$$;

-- p_answers is an object mapping every question UUID to one option UUID.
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

  -- A foreign option cannot join its claimed question. Reject missing and extra IDs.
  select count(*), count(*) filter (where picked.is_correct),
    round(100.0 * sum(case when picked.is_correct then q.points else 0 end) / sum(q.points),2),
    jsonb_agg(jsonb_build_object(
      'question_id',q.id,'selected_option_id',picked.id,'prompt',q.prompt,
      'selected',picked.option_text,'answer',solution.option_text,
      'correct',picked.is_correct,'explanation',q.explanation
    ) order by q.sort_order,q.id)
  into answered,correct,score,feedback
  from public.quiz_questions q
  join public.quiz_options picked on picked.question_id = q.id
    and picked.id::text = (p_answers ->> q.id::text)
  join public.quiz_options solution on solution.question_id = q.id and solution.is_correct
  where q.quiz_id = p_quiz_id and q.type = 'multiple_choice';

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
    (attempt_id,question_id,selected_option_id,is_correct,answered_at)
  select p_attempt_id,r.question_id,r.selected_option_id,r.correct,finished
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
