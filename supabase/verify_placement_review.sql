-- Run after 009 with a development learner and the original course seed.
begin;
do $$
declare
  learner uuid := (select id from public.profiles limit 1);
  quiz uuid := 'a1000000-0000-4000-8000-000000000040';
  low_attempt uuid := gen_random_uuid();
  mid_attempt uuid := gen_random_uuid();
  low_answers jsonb;
  mid_answers jsonb;
  first_attempt uuid := gen_random_uuid();
  latest uuid := gen_random_uuid();
  session_id uuid := gen_random_uuid();
  answers jsonb;
  wrong jsonb;
  question uuid;
  word_id uuid;
  rev integer;
  item_count integer;
  expected_lesson text := 'goodbyes';
begin
  if learner is null then raise exception 'Register a test user first'; end if;
  perform set_config('request.jwt.claim.sub',learner::text,true);
  if has_function_privilege('anon','public.review_queue()','EXECUTE')
    or has_function_privilege('authenticated','public.apply_vocabulary_review(uuid,integer,integer,integer)','EXECUTE')
    or has_table_privilege('authenticated','public.quiz_reviews','INSERT')
  then raise exception 'Unexpected review privileges'; end if;
  item_count := jsonb_array_length(public.quiz_items(quiz));
  if item_count is null or item_count not in (6,10) or public.quiz_items(quiz)::text ~ 'is_correct|explanation'
    then raise exception 'Invalid placement projection'; end if;
  -- One mistake scores 83.33% on the original test and 90% on the expanded one.
  if item_count=10 and exists (
    select from public.courses c join public.lessons l on l.course_id=c.id
    where c.slug='past-experiences' and c.level='A2' and l.slug='last-weekend'
      and c.is_published and l.is_published
  ) then expected_lesson := 'last-weekend'; end if;
  select jsonb_object_agg(q.id,o.id) into answers from public.quiz_questions q
    join public.quiz_options o on o.question_id=q.id and o.is_correct where q.quiz_id=quiz;
  select jsonb_object_agg(q.id,o.id) into low_answers from public.quiz_questions q
    join public.quiz_options o on o.question_id=q.id and not o.is_correct where q.quiz_id=quiz;
  select jsonb_object_agg(q.id,case when q.sort_order<=item_count/2 then answers->q.id::text else low_answers->q.id::text end)
    into mid_answers from public.quiz_questions q where q.quiz_id=quiz;
  select q.id,jsonb_build_object(q.id,o.id) into question,wrong from public.quiz_questions q
    join public.quiz_options o on o.question_id=q.id and not o.is_correct where q.quiz_id=quiz limit 1;
  set local role authenticated;
  perform public.save_vocabulary((select id from public.vocabularies limit 1));
  reset role;
  select id,revision into word_id,rev from public.vocabulary_queue limit 1;
  if word_id is null then raise exception 'Seed a course first'; end if;
  update public.user_vocabulary_progress set next_review_at=now()-interval '1 day'
    where user_id=learner and vocabulary_id=word_id;
  set local role authenticated;
  perform public.review_vocabulary(word_id,rev,3,1);
  if not (public.review_queue()->'words' @> jsonb_build_array(jsonb_build_object('id',word_id,'quality',3)))
    then raise exception 'Difficult word missing'; end if;
  perform public.submit_quiz(quiz,low_attempt,low_answers,5);
  perform public.submit_quiz(quiz,mid_attempt,mid_answers,5);
  if not exists(select from public.quiz_attempts where id=low_attempt and score_percent=0
      and review->>'placement_lesson'='greetings')
    or not exists(select from public.quiz_attempts where id=mid_attempt and score_percent=50
      and review->>'placement_lesson'='introductions')
    then raise exception 'Placement thresholds failed'; end if;
  perform public.submit_quiz(quiz,first_attempt,answers||wrong,5);
  perform public.submit_quiz(quiz,latest,answers||wrong,6);
  if (select count(*) from public.latest_quiz_mistakes where quiz_id=quiz)<>1
    or not exists(select from public.latest_quiz_mistakes where attempt_id=latest)
    then raise exception 'Latest attempt filter failed'; end if;
  begin
    perform public.submit_review(first_attempt,session_id,wrong);
    raise exception 'Stale attempt accepted';
  exception when insufficient_privilege then null;
  end;
  perform public.submit_review(latest,gen_random_uuid(),wrong);
  perform public.submit_review(latest,session_id,jsonb_build_object(question,answers->question::text));
  perform public.submit_review(latest,session_id,jsonb_build_object(question,answers->question::text));
  if exists(select from public.latest_quiz_mistakes where quiz_id=quiz)
    or not exists(select from public.quiz_attempts where id=latest and score_percent=round(100.0*(item_count-1)/item_count,2)
      and review->>'placement_lesson'=expected_lesson)
    or not exists(select from public.quiz_reviews where id=session_id and items#>>'{0,correct}'='true')
    then raise exception 'Review failed or original score changed'; end if;
  perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
  if exists(select from public.quiz_reviews where id=session_id)
    or public.review_queue() <> '{"questions":[],"words":[]}'::jsonb
    then raise exception 'Personal data exposed'; end if;
  begin
    perform public.submit_review(latest,gen_random_uuid(),wrong);
    raise exception 'Foreign attempt accepted';
  exception when insufficient_privilege then null;
  end;
  reset role;
end;
$$;
rollback;
