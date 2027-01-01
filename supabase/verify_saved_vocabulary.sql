-- Run as postgres on a development database after 009.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  course uuid := gen_random_uuid();
  lesson uuid := gen_random_uuid();
  word_id uuid := gen_random_uuid();
  reviewed public.user_vocabulary_progress%rowtype;
begin
  if has_function_privilege('anon','public.save_vocabulary(uuid)','execute')
    then raise exception 'Anonymous save enabled'; end if;
  insert into auth.users(id) values(a),(b);
  insert into public.courses(id,slug,title,level,skill,is_published)
    values(course,'test-'||course,'Test','A1','reading',true);
  insert into public.lessons(id,course_id,slug,title) values(lesson,course,'test','Test');
  insert into public.vocabularies(id,word,part_of_speech,meaning_id,level)
    values(word_id,word_id::text,'noun','uji','A1');
  insert into public.lesson_vocabularies values(lesson,word_id);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  begin
    perform public.save_vocabulary(word_id);
    raise exception 'Draft saved';
  exception when insufficient_privilege then null; end;
  reset role;
  update public.lessons set is_published=true where id=lesson;
  set local role authenticated;
  if exists(select from public.vocabulary_queue where id=word_id)
    then raise exception 'Unsaved word in queue'; end if;
  perform public.save_vocabulary(word_id);
  perform public.save_vocabulary(word_id);
  if (select count(*) from public.vocabulary_queue where id=word_id and state='new' and revision=0)<>1
    or exists(select from public.study_activity_logs where reference_id=word_id)
    then raise exception 'Invalid new card'; end if;
  perform public.review_vocabulary(word_id,0,4,7);
  select * into strict reviewed from public.user_vocabulary_progress where vocabulary_id=word_id;
  perform public.save_vocabulary(word_id);
  if not exists(select from public.user_vocabulary_progress p where p=reviewed)
    then raise exception 'Review changed'; end if;

  perform set_config('request.jwt.claim.sub',b::text,true);
  if not row_security_active('public.user_vocabulary_progress')
    or exists(select from public.user_vocabulary_progress where vocabulary_id=word_id)
    or exists(select from public.vocabulary_queue where id=word_id)
    then raise exception 'Cross-account read'; end if;
  perform public.save_vocabulary(word_id);
  if not exists(select from public.vocabulary_queue where id=word_id and state='new')
    then raise exception 'Missing independent card'; end if;
  reset role;
  if (select count(*) from public.user_vocabulary_progress where vocabulary_id=word_id)<>2
    then raise exception 'Unexpected card count'; end if;
end;
$$;
rollback;
