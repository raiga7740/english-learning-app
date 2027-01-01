-- Run as postgres on a development project with at least one test profile.
begin;
do $$
declare
  learner uuid;
  other_user uuid;
  course_key uuid := gen_random_uuid();
  lesson_key uuid := gen_random_uuid();
  word_key uuid := gen_random_uuid();
  original_xp integer;
  today date := (clock_timestamp() at time zone 'Asia/Jakarta')::date;
  before_seconds bigint;
  report jsonb;
  card public.user_vocabulary_progress%rowtype;
  grade integer;
  rev integer := 0;
  days integer[] := array[1,1,6,11,1,1];
  ease numeric[] := array[1.96,1.82,1.82,1.92,1.38,1.30];
  reps integer[] := array[0,1,2,3,0,0];
begin
  if has_function_privilege('anon','public.review_vocabulary(uuid,integer,integer,integer)','execute')
    or has_function_privilege('anon','public.learning_dashboard()','execute')
    or has_function_privilege('anon','public.vocabulary_list()','execute')
    or has_any_column_privilege('authenticated','public.user_vocabulary_progress','UPDATE')
    or has_any_column_privilege('authenticated','public.user_vocabulary_progress','INSERT')
    or has_column_privilege('authenticated','public.profiles','xp_total','UPDATE')
    or not has_column_privilege('authenticated','public.profiles','daily_goal_minutes','UPDATE')
  then raise exception 'Unexpected privileges'; end if;

  select id,xp_total into learner,original_xp from public.profiles order by created_at limit 1 for update;
  if learner is null then raise exception 'Register a test user first'; end if;
  select id into other_user from public.profiles where id<>learner limit 1;
  perform set_config('request.jwt.claim.sub',learner::text,true);
  update public.profiles set last_activity_date=today-1,current_streak=1,
    longest_streak=greatest(1,longest_streak) where id=learner;
  insert into public.courses(id,slug,title,level,skill)
    values(course_key,'test-'||course_key,'Test','A1','vocabulary');
  insert into public.lessons(id,course_id,slug,title,is_published)
    values(lesson_key,course_key,'test','Test',true);
  insert into public.vocabularies(id,word,part_of_speech,meaning_id,level)
    values(word_key,word_key::text,'noun','uji','A1');
  insert into public.lesson_vocabularies values(lesson_key,word_key);
  begin
    perform public.review_vocabulary(word_key,0,5,7);
    raise exception 'Draft accepted';
  exception when insufficient_privilege then null; end;
  update public.courses set is_published=true where id=course_key;

  set local role authenticated;
  before_seconds := (public.learning_dashboard()->>'seconds')::bigint;
  perform public.save_vocabulary(word_key);
  if not (public.vocabulary_list() @> jsonb_build_array(jsonb_build_object('id',word_key,'state','new')))
  then raise exception 'Missing new card'; end if;
  begin
    perform public.review_vocabulary(word_key,0,2,7);
    raise exception 'Bad grade accepted';
  exception when invalid_parameter_value then null; end;
  begin
    perform public.review_vocabulary(word_key,0,4,301);
    raise exception 'Bad duration accepted';
  exception when invalid_parameter_value then null; end;
  reset role;

  foreach grade in array array[1,3,4,5,1,1] loop
    if rev>0 then
      update public.user_vocabulary_progress set next_review_at=now()-interval '1 day'
        where user_id=learner and vocabulary_id=word_key;
      begin
        perform public.review_vocabulary(word_key,rev-1,5,7);
        raise exception 'Stale revision accepted' using errcode='XX000';
      exception when sqlstate 'P0001' then null; end;
    end if;
    set local role authenticated;
    if rev>0 and not (public.vocabulary_list() @> jsonb_build_array(jsonb_build_object('id',word_key,'state','due')))
    then raise exception 'Missing due card'; end if;
    if public.review_vocabulary(word_key,rev,grade,7) is distinct from (rev=1)::int
    then raise exception 'Unexpected reward'; end if;
    rev := rev+1;
    begin
      perform public.review_vocabulary(word_key,rev,5,7);
      raise exception 'Early review accepted' using errcode='XX000';
    exception when sqlstate 'P0001' then null; end;
    select * into strict card from public.user_vocabulary_progress where vocabulary_id=word_key;
    if card.repetitions<>reps[rev] or card.interval_days<>days[rev] or card.ease_factor<>ease[rev]
      or card.next_review_at<>((today+days[rev])::timestamp at time zone 'Asia/Jakarta')
      or card.correct_count+card.wrong_count<>rev
    then raise exception 'SM-2 mismatch at %: %',rev,card; end if;
    reset role;
  end loop;

  set local role authenticated;
  report := public.learning_dashboard();
  if (report->>'seconds')::bigint is distinct from before_seconds+42
    or (report->>'xp')::integer is distinct from original_xp+1
    or (report->>'streak')::integer is distinct from 2
    or (report->>'longest')::integer<2
    or (select count(*) from public.study_activity_logs where reference_id=word_key
      and activity_date=today and duration_seconds=7 and activity_type='vocab_review')<>6
  then raise exception 'Dashboard, duration, XP or streak mismatch'; end if;
  reset role;
  update public.profiles set last_activity_date=today-2 where id=learner;
  if public.learning_dashboard()->>'streak' is distinct from '0' then raise exception 'Expired streak'; end if;
  perform set_config('request.jwt.claim.sub',coalesce(other_user,gen_random_uuid())::text,true);
  set local role authenticated;
  if not row_security_active('public.user_vocabulary_progress') or not row_security_active('public.study_activity_logs')
  then raise exception 'RLS inactive. Run in a normal PostgreSQL session as postgres'; end if;
  if exists(select 1 from public.user_vocabulary_progress where vocabulary_id=word_key)
    or exists(select 1 from public.study_activity_logs where reference_id=word_key)
    or exists(select 1 from public.vocabulary_queue where id=word_key)
  then raise exception 'Cross-account access'; end if;
  reset role;
end;
$$;
rollback;
