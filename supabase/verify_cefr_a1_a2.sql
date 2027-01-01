-- After 008 and the CEFR seed, as postgres. Uses an existing test learner.
begin;
do $$
declare
  learner uuid := (select id from public.profiles limit 1);
  slugs text[] := array['first-conversations','daily-routines','food-and-shopping','places-and-directions',
    'past-experiences','future-plans','health-and-feelings','work-and-polite-english'];
  course public.courses%rowtype;
  quiz uuid;
  response jsonb;
  attempt uuid;
  i int;
  item_count int;
begin
  if learner is null then raise exception 'Create a test learner first'; end if;
  perform set_config('request.jwt.claim.sub',learner::text,true);
  if not has_function_privilege('anon','public.catalog_lesson_counts()','execute')
     or has_table_privilege('anon','public.quiz_questions','select')
     or has_table_privilege('authenticated','public.quiz_options','select')
     or exists (select from public.catalog_lesson_counts() t
       left join public.courses c on c.slug=t.slug and c.is_published
       where c.id is null or t.total<>(select count(*) from public.lessons where course_id=c.id and is_published))
    then raise exception 'Invalid catalog exposure'; end if;

  for i in 1..8 loop
    select * into strict course from public.courses where slug=slugs[i] and is_published;
    if course.level::text<>(case when i<=4 then 'A1' else 'A2' end)
      or (select total from public.catalog_lesson_counts() where slug=course.slug) is distinct from 3
      or not exists(select from public.lessons where course_id=course.id and is_published and is_free_preview)
      then raise exception 'Invalid course %',course.slug; end if;
    if i=1 then continue; end if;
    if course.sort_order<>i or (select array_agg(sort_order order by sort_order) from public.lessons
         where course_id=course.id and is_published)<>array[1,2,3]
      or exists(select from public.lessons l where l.course_id=course.id and l.is_published and (
        coalesce(l.content_md,'') not like '%## Pola kalimat%' or coalesce(l.transcript,'') not like E'%\n%'
        or (select count(*) from public.lesson_vocabularies lv join public.vocabularies v on v.id=lv.vocabulary_id
          where lv.lesson_id=l.id and v.level=course.level and not (''=any(array[coalesce(v.phonetic,''),
          coalesce(v.example_en,''),coalesce(v.example_id,''),v.word,v.meaning_id,v.part_of_speech])))<>4))
      or (select count(distinct lv.vocabulary_id) from public.lessons l join public.lesson_vocabularies lv
          on lv.lesson_id=l.id where l.course_id=course.id and l.is_published)<>12
      then raise exception 'Invalid lesson or vocabulary %',course.slug; end if;

    select id into strict quiz from public.quizzes where course_id=course.id and is_published;
    item_count := jsonb_array_length(public.quiz_items(quiz));
    if item_count is null or item_count not in (5,10)
       or (select array_agg(sort_order order by sort_order) from public.quiz_questions where quiz_id=quiz)
          is distinct from array(select generate_series(1,item_count))
       or (select count(distinct type) from public.quiz_questions where quiz_id=quiz)<>3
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

  if (select count(distinct lv.vocabulary_id) from public.lesson_vocabularies lv
      join public.lessons l on l.id=lv.lesson_id join public.courses c on c.id=l.course_id
      where c.slug=any(slugs[2:8]) and l.is_published)<>84
    then raise exception 'Expected 84 distinct CEFR vocabulary entries'; end if;
  if exists(select from public.lesson_vocabularies lv
      join public.lessons l on l.id=lv.lesson_id join public.courses c on c.id=l.course_id
      join public.vocabularies v on v.id=lv.vocabulary_id
      where c.slug=any(slugs[2:8]) and l.is_published and
        (v.phonetic !~ '^/[^/]+/$' or v.word in ('sunrise','ladder','stay up','sore throat','confirm')))
    then raise exception 'Earlier CEFR edition or malformed IPA. Review lesson content before publishing.'; end if;

  quiz:='a1000000-0000-4000-8000-000000000040';
  for i in 0..1 loop
    select jsonb_object_agg(q.id,o.id) into response from public.quiz_questions q
      join public.quiz_options o on o.question_id=q.id and o.is_correct=(i=1) where q.quiz_id=quiz;
    attempt:=gen_random_uuid();
    perform public.submit_quiz(quiz,attempt,response,30);
    if not exists(select from public.quiz_attempts where id=attempt
      and review->>'placement_course'=case when i=1 then 'past-experiences' else 'first-conversations' end
      and review->>'placement_lesson'=case when i=1 then 'last-weekend' else 'greetings' end)
      then raise exception 'Placement mismatch %',i; end if;
  end loop;
end;
$$;
rollback;
