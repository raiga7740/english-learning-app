-- Run after seed_more_a2_questions.sql as postgres. Automatically rolls back.
begin;

do $$
declare
  placement uuid := 'a1000000-0000-4000-8000-000000000040';
  learner uuid := (select id from public.profiles limit 1);
  unit_no int;
  quiz uuid;
  response jsonb;
  attempt uuid;
begin
  if learner is null then raise exception 'Create a test learner first'; end if;
  perform set_config('request.jwt.claim.sub', learner::text, true);

  -- Placement test should now have 10 questions (6 A1 + 4 A2).
  if (select count(*) from public.quiz_questions where quiz_id = placement) <> 10 then
    raise exception 'Expected 10 placement questions';
  end if;

  -- Check all four A2 course quizzes have 10 questions and grade 100%.
  for unit_no in 5..8 loop
    quiz := ('ce00000' || unit_no || '-0000-4000-8000-000000000002')::uuid;
    if (select count(*) from public.quiz_questions where quiz_id = quiz) <> 10 then
      raise exception 'Expected 10 questions for A2 unit %', unit_no;
    end if;

    select jsonb_object_agg(id, answer) into response from (
      select q.id, case q.type
        when 'multiple_choice' then to_jsonb((array_agg(o.id) filter (where o.is_correct))[1])
        when 'word_bank' then jsonb_agg(o.id order by o.sort_order)
        when 'matching_pairs' then jsonb_object_agg(o.id, o.meaning_id) end as answer
      from public.quiz_questions q
      join public.quiz_options o on o.question_id = q.id
      where q.quiz_id = quiz
      group by q.id
    ) solutions;

    attempt := gen_random_uuid();
    perform public.submit_quiz(quiz, attempt, response, 60);
    if not exists (
      select 1 from public.quiz_attempts
      where id = attempt and score_percent = 100 and total_correct = 10 and total_questions = 10
    ) then
      raise exception 'Grading failed for A2 unit %', unit_no;
    end if;
  end loop;

  -- Verify placement grading works with 10/10 -> A2 recommendation.
  select jsonb_object_agg(q.id, o.id) into response
  from public.quiz_questions q
  join public.quiz_options o on o.question_id = q.id and o.is_correct
  where q.quiz_id = placement;

  attempt := gen_random_uuid();
  perform public.submit_quiz(placement, attempt, response, 45);
  if not exists (
    select 1 from public.quiz_attempts
    where id = attempt and score_percent = 100 and total_questions = 10
      and review->>'placement_course' = 'past-experiences'
  ) then
    raise exception 'Placement 10/10 A2 recommendation failed';
  end if;
end;
$$;

rollback;
