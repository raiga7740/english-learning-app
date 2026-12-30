-- Run in Supabase SQL Editor after schema.sql. No service key needed.
begin;

create or replace function public.complete_lesson(
  p_lesson_id uuid,
  p_duration_seconds integer,
  p_activity_id uuid
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  student_id uuid := auth.uid();
  student public.profiles%rowtype;
  lesson public.lessons%rowtype;
  study_day date;
  finished_at timestamptz;
  reward integer;
  streak integer;
  done_count integer;
  lesson_count integer;
begin
  if student_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_duration_seconds is null or p_duration_seconds not between 0 and 86400
     or p_activity_id is null then
    raise exception 'Invalid activity' using errcode = '22023';
  end if;

  -- Serialize progress, streak and XP changes for this learner.
  select * into strict student from public.profiles where id = student_id for update;
  select l.* into lesson
  from public.lessons l join public.courses c on c.id = l.course_id
  where l.id = p_lesson_id and l.is_published and c.is_published
  for share of l,c;
  if not found then
    raise exception 'Lesson unavailable' using errcode = '42501';
  end if;

  -- A network retry reuses the same ID. A new reading may count time, never more XP.
  if exists (select 1 from public.study_activity_logs
    where id = p_activity_id and user_id = student_id
      and activity_type = 'lesson' and reference_id = lesson.id) then
    return;
  end if;

  finished_at := clock_timestamp();
  study_day := (finished_at at time zone 'Asia/Jakarta')::date;
  reward := lesson.xp_reward;
  if exists (select 1 from public.lesson_progress
    where user_id = student_id and lesson_id = lesson.id and status = 'completed')
    or exists (select 1 from public.study_activity_logs
    where user_id = student_id and activity_type = 'lesson'
      and reference_id = lesson.id and xp_earned > 0) then
    reward := 0;
  end if;

  insert into public.lesson_progress as lp (user_id, lesson_id, status, completed_at)
  values (student_id, lesson.id, 'completed', finished_at)
  on conflict (user_id, lesson_id) do update
    set status = 'completed', completed_at = coalesce(lp.completed_at, excluded.completed_at);

  select count(*), count(lp.lesson_id) into lesson_count, done_count
  from public.lessons l
  left join public.lesson_progress lp on lp.lesson_id = l.id
    and lp.user_id = student_id and lp.status = 'completed'
  where l.course_id = lesson.course_id and l.is_published;

  insert into public.course_enrollments as ce (user_id, course_id, progress_percent, completed_at)
  values (student_id, lesson.course_id, round(100.0 * done_count / lesson_count, 2),
          case when done_count = lesson_count then finished_at end)
  on conflict (user_id, course_id) do update
  set progress_percent = excluded.progress_percent,
      completed_at = case when excluded.completed_at is not null
                          then coalesce(ce.completed_at, excluded.completed_at) end;

  insert into public.study_activity_logs
    (id, user_id, activity_date, activity_type, reference_id, xp_earned, duration_seconds, created_at)
  values (p_activity_id, student_id, study_day, 'lesson', lesson.id, reward, p_duration_seconds, finished_at);

  streak := case
    when student.last_activity_date = study_day then student.current_streak
    when student.last_activity_date = study_day - 1 then student.current_streak + 1
    else 1 end;
  update public.profiles
    set xp_total = xp_total + reward, current_streak = streak,
        longest_streak = greatest(longest_streak, streak), last_activity_date = study_day
    where id = student_id;
end;
$$;

revoke all on function public.complete_lesson(uuid,integer,uuid) from public,anon,authenticated;
grant execute on function public.complete_lesson(uuid,integer,uuid) to authenticated;
commit;
