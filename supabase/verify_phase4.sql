-- Run the entire file in SQL Editor on a development project with a test profile.
begin;
do $$
declare
  learner uuid;
  course_key uuid := gen_random_uuid();
  quiz_key uuid := gen_random_uuid();
  first_id uuid := gen_random_uuid();
  second_id uuid := gen_random_uuid();
  right_a uuid := gen_random_uuid();
  wrong_a uuid := gen_random_uuid();
  right_b uuid := gen_random_uuid();
  wrong_b uuid := gen_random_uuid();
  failed_id uuid := gen_random_uuid();
  passed_id uuid := gen_random_uuid();
  again_id uuid := gen_random_uuid();
  choices jsonb;
  safe_items jsonb;
  original_xp integer;
  study_day date := (clock_timestamp() at time zone 'Asia/Jakarta')::date;
  role_name text;
begin
  foreach role_name in array array['anon','authenticated'] loop
    if has_any_column_privilege(role_name,'public.quiz_options','SELECT')
       or has_any_column_privilege(role_name,'public.quiz_questions','SELECT')
       or has_any_column_privilege(role_name,'public.quiz_attempts','INSERT')
       or has_any_column_privilege(role_name,'public.quiz_attempt_answers','INSERT')
    then raise exception 'Unexpected bank or write access: %', role_name; end if;
  end loop;
  if has_function_privilege('anon','public.quiz_items(uuid)','execute')
    or has_function_privilege('anon','public.submit_quiz(uuid,uuid,jsonb,integer)','execute')
    or not has_function_privilege('authenticated','public.quiz_items(uuid)','execute')
    or not has_function_privilege('authenticated','public.submit_quiz(uuid,uuid,jsonb,integer)','execute')
  then raise exception 'Unexpected quiz RPC privileges'; end if;

  select id,xp_total into learner,original_xp from public.profiles order by created_at limit 1 for update;
  if learner is null then raise exception 'Register a test user first'; end if;
  perform set_config('request.jwt.claim.sub',learner::text,true);
  update public.profiles set current_streak=1,longest_streak=greatest(1,longest_streak),
    last_activity_date=study_day-1 where id=learner;
  insert into public.courses(id,slug,title,level,skill,is_published)
    values(course_key,'test-' || course_key,'Test','A1','reading',true);
  insert into public.quizzes(id,course_id,title,passing_score,xp_reward,is_published)
    values(quiz_key,course_key,'Test',75,20,true);
  if public.quiz_items(quiz_key) <> '[]'::jsonb then raise exception 'Empty quiz not handled'; end if;
  insert into public.quiz_questions(id,quiz_id,prompt,explanation,points,sort_order)
    values(first_id,quiz_key,'First','Secret A',1,1),(second_id,quiz_key,'Second','Secret B',3,2);
  insert into public.quiz_options(id,question_id,option_text,is_correct,sort_order)
    values(right_a,first_id,'A',true,1),(wrong_a,first_id,'B',false,2),
          (right_b,second_id,'C',true,1),(wrong_b,second_id,'D',false,2);

  safe_items := public.quiz_items(quiz_key);
  if jsonb_array_length(safe_items) <> 2 or safe_items::text ~ 'is_correct|explanation|Secret'
     or safe_items->0->'options'->0->>'text' <> 'A'
    then raise exception 'Unsafe or invalid projection'; end if;

  choices := jsonb_build_object(first_id,right_a,second_id,wrong_b);
  update public.courses set is_published=false where id=course_key;
  begin
    perform public.submit_quiz(quiz_key,failed_id,choices,12);
    raise exception 'Unpublished course accepted';
  exception when insufficient_privilege then null;
  end;
  update public.courses set is_published=true where id=course_key;
  begin
    perform public.submit_quiz(quiz_key,failed_id,jsonb_build_object(first_id,right_b,second_id,right_b),12);
    raise exception 'Cross-question choice accepted';
  exception when sqlstate '22023' then null;
  end;
  begin
    perform public.submit_quiz(quiz_key,failed_id,jsonb_build_object(first_id,right_a),12);
    raise exception 'Incomplete answers accepted';
  exception when sqlstate '22023' then null;
  end;
  perform public.submit_quiz(quiz_key,failed_id,choices,12);
  if not exists (select 1 from public.quiz_attempts where id=failed_id and not is_passed
    and score_percent=25 and total_correct=1 and duration_seconds=12 and review->>'xp'='0')
    or not exists (select 1 from public.profiles where id=learner and current_streak=2
    and last_activity_date=study_day and xp_total=original_xp)
  then raise exception 'Failed attempt score, XP or streak incorrect'; end if;

  choices := jsonb_build_object(first_id,wrong_a,second_id,right_b);
  perform public.submit_quiz(quiz_key,passed_id,choices,24);
  perform public.submit_quiz(quiz_key,passed_id,choices,24);
  perform public.submit_quiz(quiz_key,again_id,jsonb_build_object(first_id,right_a,second_id,right_b),9);

  if not exists (select 1 from public.quiz_attempts where id=passed_id and is_passed
      and score_percent=75 and review->>'xp'='20' and review->'items'->0->>'explanation'='Secret A')
    or not exists (select 1 from public.quiz_attempts where id=again_id and is_passed
      and score_percent=100 and review->>'xp'='0')
    or (select count(*) from public.quiz_attempts where quiz_id=quiz_key) <> 3
    or (select count(*) from public.quiz_attempt_answers where attempt_id in (failed_id,passed_id,again_id)) <> 6
    or not exists (select 1 from public.study_activity_logs where reference_id=quiz_key
      and user_id=learner and activity_type='quiz' and activity_date=study_day
      having count(*)=3 and sum(duration_seconds)=45 and sum(xp_earned)=20 and count(*) filter(where xp_earned=0)=2)
    or not exists (select 1 from public.profiles where id=learner and xp_total=original_xp+20
      and current_streak=2 and last_activity_date=study_day)
  then raise exception 'Incorrect results, rewards, history or duration'; end if;
end;
$$;
rollback;
