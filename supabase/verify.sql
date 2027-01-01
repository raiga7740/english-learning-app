-- Run after schema.sql and seed.sql. No persistent changes.
begin;
do $$
declare
  table_name text;
  role_name text;
begin
  foreach table_name in array array[
    'profiles','courses','lessons','vocabularies','lesson_vocabularies',
    'user_vocabulary_progress','quizzes','quiz_questions','quiz_options',
    'quiz_attempts','quiz_attempt_answers','course_enrollments','lesson_progress','study_activity_logs'
  ] loop
    if not exists (
      select 1 from pg_class where oid = ('public.' || table_name)::regclass and relrowsecurity
    ) then raise exception 'RLS disabled: %', table_name; end if;
  end loop;
  foreach role_name in array array['anon','authenticated'] loop
    if has_any_column_privilege(role_name,'public.quiz_questions','SELECT')
       or has_any_column_privilege(role_name,'public.quiz_options','SELECT')
       or has_column_privilege(role_name,'public.profiles','role','UPDATE')
       or has_column_privilege(role_name,'public.profiles','current_streak','UPDATE')
       or has_column_privilege(role_name,'public.profiles','longest_streak','UPDATE')
       or has_column_privilege(role_name,'public.profiles','last_activity_date','UPDATE')
       or has_column_privilege(role_name,'public.profiles','xp_total','UPDATE')
    then raise exception 'Unexpected grants: %',role_name; end if;
  end loop;
  if exists (
    select 1 from unnest(array['full_name','username','current_level','daily_goal_minutes']) as editable(col)
    where not has_column_privilege('authenticated','public.profiles',editable.col,'UPDATE')
  ) then raise exception 'Missing profile edit grants'; end if;
  if exists (select 1 from auth.users u left join public.profiles p on u.id=p.id where p.id is null)
    then raise exception 'Missing profile'; end if;
  -- The original five questions remain unchanged after the optional A1 expansion.
  if (select array_agg(sort_order order by sort_order) from public.quiz_questions
      where quiz_id='a1000000-0000-4000-8000-000000000021' and sort_order <= 5)
      is distinct from array[1,2,3,4,5]
    or (select count(*) from public.quiz_questions
        where quiz_id='a1000000-0000-4000-8000-000000000021') not in (5,10)
    or exists (
      select q.id from public.quiz_questions q left join public.quiz_options o on o.question_id=q.id
      where q.quiz_id='a1000000-0000-4000-8000-000000000021' and q.sort_order <= 5
      group by q.id having count(o.id) <> 4 or count(*) filter (where o.is_correct) <> 1
    ) then raise exception 'Invalid quiz seed'; end if;
end;
$$;
set local role anon;
do $$
begin
  if (select count(*) from public.lessons where course_id='a1000000-0000-4000-8000-000000000001') <> 1
    or exists(select 1 from public.lessons where not is_free_preview or not is_published)
    then raise exception 'Invalid anonymous preview'; end if;
end;
$$;
rollback;
