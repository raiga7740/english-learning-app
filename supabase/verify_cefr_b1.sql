-- Run as postgres with a test learner. No quiz attempts or XP are retained.
begin;
do $$
declare
  learner uuid := (select id from public.profiles limit 1);
  slugs text[] := array['experiences-and-stories','opinions-and-discussions',
    'travel-and-solving-problems','career-and-daily-decisions'];
  course public.courses%rowtype;
  quiz uuid;
  response jsonb;
  attempt uuid;
  item_count int;
begin
  if learner is null then raise exception 'Create a test learner first'; end if;
  perform set_config('request.jwt.claim.sub',learner::text,true);
  if (select count(*) from public.courses where level='B1' and is_published)<>4
    or (select count(*) from public.vocabularies where level='B1')<>48
    or (select count(distinct lower(v.word)) from public.vocabularies v
        join public.lesson_vocabularies lv on lv.vocabulary_id=v.id
        join public.lessons l on l.id=lv.lesson_id join public.courses c on c.id=l.course_id
        where c.slug=any(slugs) and l.is_published and v.level='B1')<>48
    then raise exception 'Expected four B1 courses and 48 distinct linked words'; end if;

  for i in 1..4 loop
    select * into strict course from public.courses
      where slug=slugs[i] and level='B1' and is_published and sort_order=i+8;
    if (select total from public.catalog_lesson_counts() where slug=course.slug) is distinct from 3
      or (select array_agg(sort_order order by sort_order) from public.lessons
          where course_id=course.id and is_published) is distinct from array[1,2,3]
      or exists(select from public.lessons l where l.course_id=course.id and l.is_published and (
        (l.sort_order=1 and not l.is_free_preview)
        or coalesce(l.content_md,'') not like '%## Pola kalimat%## Latihan singkat%'
        or coalesce(l.transcript,'') not like E'%\n%'
        or (select count(*) from public.lesson_vocabularies where lesson_id=l.id)<>4
        or (select count(*) from public.lesson_vocabularies lv join public.vocabularies v on v.id=lv.vocabulary_id
          where lv.lesson_id=l.id and v.level='B1' and v.phonetic ~ '^/[^/]+/$'
          and l.transcript ~* ('\m'||v.word||'\M') and length(trim(v.word))>0
          and length(trim(v.meaning_id))>0 and length(trim(v.part_of_speech))>0
          and length(trim(v.example_en))>0 and length(trim(v.example_id))>0)<>4))
      then raise exception 'Invalid lessons or vocabulary for %',course.slug; end if;

    select id into strict quiz from public.quizzes where course_id=course.id and type='module_test' and is_published;
    item_count := jsonb_array_length(public.quiz_items(quiz));
    if item_count is distinct from 10
      or (select array_agg(sort_order order by sort_order) from public.quiz_questions where quiz_id=quiz)
          is distinct from array(select generate_series(1,10))
      or (select count(*) from public.quiz_questions where quiz_id=quiz and type='multiple_choice')<>4
      or (select count(*) from public.quiz_questions where quiz_id=quiz and type='word_bank')<>3
      or (select count(*) from public.quiz_questions q where quiz_id=quiz and type='matching_pairs'
          and (select count(*) from public.quiz_options where question_id=q.id)=3)<>3
      or exists(select from public.quiz_questions where quiz_id=quiz and coalesce(trim(explanation),'')='')
      then raise exception 'Incomplete mixed quiz %',course.slug; end if;
    -- Exercise the production grader and review snapshots for all three item types.
    select jsonb_object_agg(id,answer) into response from (
      select q.id,case q.type
        when 'multiple_choice' then to_jsonb((array_agg(o.id) filter(where o.is_correct))[1])
        when 'word_bank' then jsonb_agg(o.id order by o.sort_order)
        when 'matching_pairs' then jsonb_object_agg(o.id,o.meaning_id) end as answer
      from public.quiz_questions q join public.quiz_options o on o.question_id=q.id
      where q.quiz_id=quiz group by q.id
    ) solutions;
    attempt:=gen_random_uuid();
    perform public.submit_quiz(quiz,attempt,response,30);
    if not exists(select from public.quiz_attempts where id=attempt and score_percent=100 and total_correct=item_count and total_questions=item_count
      and jsonb_array_length(review->'items')=item_count) then raise exception 'Grading failed %',course.slug; end if;
  end loop;
end;
$$;
rollback;
