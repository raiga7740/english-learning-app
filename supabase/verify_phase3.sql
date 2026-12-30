-- Run as postgres in Supabase SQL Editor on the development project.
-- Uses a temporary course and an existing profile. All writes roll back.
begin;
do $$
declare
  learner uuid;
  course_key uuid := gen_random_uuid();
  lesson_key uuid := gen_random_uuid();
  second_key uuid := gen_random_uuid();
  draft_key uuid := gen_random_uuid();
  event_key uuid := gen_random_uuid();
  before_xp integer;
  initial_streak integer;
  last_day date;
  study_day date := (clock_timestamp() at time zone 'Asia/Jakarta')::date;
begin
  if has_function_privilege('anon','public.complete_lesson(uuid,integer,uuid)','execute')
     or not has_function_privilege('authenticated','public.complete_lesson(uuid,integer,uuid)','execute')
  then raise exception 'Unexpected RPC grants'; end if;

  select id, xp_total, current_streak, last_activity_date
    into learner, before_xp, initial_streak, last_day
    from public.profiles order by created_at limit 1 for update;
  if learner is null then raise exception 'Register a test user first'; end if;

  insert into public.courses(id,slug,title,level,skill,is_published)
  values (course_key,'test-' || course_key,'Test','A1','reading',true);
  insert into public.lessons(id,course_id,slug,title,is_published,xp_reward)
  values (lesson_key,course_key,'first','First',true,10),
         (second_key,course_key,'second','Second',true,10),
         (draft_key,course_key,'draft','Draft',false,10);

  perform set_config('request.jwt.claim.sub', learner::text, true);
  begin
    perform public.complete_lesson(draft_key,15,gen_random_uuid());
    raise exception 'Draft accepted';
  exception when insufficient_privilege then null;
  end;
  perform public.complete_lesson(lesson_key,30,event_key);
  perform public.complete_lesson(lesson_key,30,event_key);
  perform public.complete_lesson(lesson_key,12,gen_random_uuid());

  if not exists (select 1 from public.course_enrollments
    where user_id = learner and course_id = course_key and progress_percent = 50 and completed_at is null)
    then raise exception 'Incorrect partial progress'; end if;
  if not exists (select 1 from public.study_activity_logs
    where user_id = learner and reference_id = lesson_key and activity_date = study_day
    having count(*) = 2 and sum(duration_seconds) = 42 and sum(xp_earned) = 10)
    then raise exception 'Duplicate activity, duration or XP error'; end if;

  perform public.complete_lesson(second_key,15,gen_random_uuid());
  if not exists (select 1 from public.course_enrollments
    where user_id = learner and course_id = course_key and progress_percent = 100 and completed_at is not null)
    then raise exception 'Course not completed'; end if;
  if not exists (select 1 from public.profiles
    where id = learner and xp_total = before_xp + 20 and last_activity_date = study_day
    and current_streak = case when last_day = study_day then initial_streak
      when last_day = study_day - 1 then initial_streak + 1 else 1 end)
    then raise exception 'Incorrect XP or streak'; end if;
end;
$$;
rollback;
