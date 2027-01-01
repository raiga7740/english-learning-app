-- Run as postgres after seed_more_a1_questions.sql with a test learner.
-- All attempts, XP, activity and streak changes are rolled back.
begin;

do $$
declare
  learner uuid := (select id from public.profiles limit 1);
  slugs text[] := array['first-conversations','daily-routines','food-and-shopping','places-and-directions'];
  quiz uuid;
  response jsonb;
  attempt uuid;
begin
  if learner is null then raise exception 'Create a test learner first'; end if;
  perform set_config('request.jwt.claim.sub',learner::text,true);

  for unit_no in 1..4 loop
    quiz := case when unit_no=1 then 'a1000000-0000-4000-8000-000000000021'::uuid
      else ('ce00000'||unit_no||'-0000-4000-8000-000000000002')::uuid end;

    if not exists (select from public.quizzes z join public.courses c on c.id=z.course_id
                   where z.id=quiz and c.level='A1' and c.slug=slugs[unit_no]) then
      raise exception 'Missing A1 quiz for %', slugs[unit_no];
    end if;

    if (select array_agg(sort_order order by sort_order) from public.quiz_questions where quiz_id=quiz)
         is distinct from array[1,2,3,4,5,6,7,8,9,10]
       or jsonb_array_length(public.quiz_items(quiz)) is distinct from 10 then
      raise exception 'Expected ten playable questions in order 1..10 for %', slugs[unit_no];
    end if;

    if not (select count(*) filter (where type='multiple_choice')=2
               and count(*) filter (where type='word_bank')=2
               and count(*) filter (where type='matching_pairs')=1
               and bool_and(nullif(btrim(explanation),'') is not null)
            from public.quiz_questions where quiz_id=quiz and sort_order between 6 and 10) then
      raise exception 'Invalid question mix or missing explanation for %', slugs[unit_no];
    end if;

    -- quiz_items already checks unique words, meanings, pair IDs and word order.
    if exists (select from public.quiz_questions q
               where q.quiz_id=quiz and q.sort_order>=6 and q.type='matching_pairs'
                 and (select count(*) from public.quiz_options where question_id=q.id)<>3) then
      raise exception 'Expected three pairs for %', slugs[unit_no];
    end if;

    select jsonb_object_agg(id,answer) into response from (
      select q.id,case q.type
        when 'multiple_choice' then to_jsonb((array_agg(o.id) filter (where o.is_correct))[1])
        when 'word_bank' then jsonb_agg(o.id order by o.sort_order)
        when 'matching_pairs' then jsonb_object_agg(o.id,o.meaning_id) end as answer
      from public.quiz_questions q
      join public.quiz_options o on o.question_id=q.id
      where q.quiz_id=quiz
      group by q.id
    ) solutions;

    attempt := gen_random_uuid();
    perform public.submit_quiz(quiz,attempt,response,60);
    if not exists (select from public.quiz_attempts
                   where id=attempt and quiz_id=quiz and user_id=learner
                     and total_questions=10 and total_correct=10 and score_percent=100
                     and is_passed and jsonb_array_length(review->'items')=10) then
      raise exception 'Expected a perfect score for %', slugs[unit_no];
    end if;
    raise notice '% passed: 10/10 (100%%)', slugs[unit_no];
  end loop;
end;
$$;

rollback;
