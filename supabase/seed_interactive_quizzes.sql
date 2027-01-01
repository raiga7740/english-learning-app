-- Optional development fixture after seed.sql and 006. Re-running skips the existing quiz.
begin;
do $$
declare
  quiz uuid := 'a1000000-0000-4000-8000-000000000022';
  choice uuid := gen_random_uuid();
  sentence uuid := gen_random_uuid();
  pairs uuid := gen_random_uuid();
begin
  insert into public.quizzes(id,course_id,title,description,is_published)
  values (quiz,'a1000000-0000-4000-8000-000000000001','Salam dan perkenalan',
    'Pilih sapaan, susun kalimat, lalu pasangkan kata dengan artinya.',true)
  on conflict (id) do nothing;
  if not found then return; end if;
  insert into public.quiz_questions(id,quiz_id,type,prompt,sort_order) values
    (choice,quiz,'multiple_choice','Bagaimana kamu menyapa teman pada pagi hari?',1),
    (sentence,quiz,'word_bank','Susun kalimat yang berarti “Nama saya Rani.”',2),
    (pairs,quiz,'matching_pairs','Pasangkan kata dengan artinya.',3);
  insert into public.quiz_options(question_id,option_text,is_correct,sort_order) values
    (choice,'Good night!',false,1),(choice,'Good morning!',true,2),(choice,'Goodbye!',false,3),
    (sentence,'My',false,1),(sentence,'name',false,2),(sentence,'is',false,3),(sentence,'Rani.',false,4);
  insert into public.quiz_options(question_id,option_text,meaning_id,meaning_text) values
    (pairs,'morning',gen_random_uuid(),'pagi'),(pairs,'friend',gen_random_uuid(),'teman'),
    (pairs,'name',gen_random_uuid(),'nama');
end;
$$;
commit;
