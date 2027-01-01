-- Run as postgres after 010 on a development project.
begin;
do $$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
begin
  insert into auth.users(id) values(a),(b);
  if (select count(*) from public.profiles where id in (a,b) and onboarding_completed_at is null) <> 2
    then raise exception 'New profiles must start incomplete'; end if;
  if has_column_privilege('anon','public.profiles','onboarding_completed_at','UPDATE')
    or has_column_privilege('authenticated','public.profiles','xp_total','UPDATE')
    then raise exception 'Unexpected profile privileges'; end if;

  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  if not row_security_active('public.profiles') then raise exception 'RLS inactive'; end if;
  update public.profiles set onboarding_completed_at=now() where id=b;
  if found then raise exception 'Cross-account update'; end if;
  begin
    update public.profiles set onboarding_destination='//example.org' where id=a;
    raise exception 'Invalid destination accepted';
  exception when check_violation then null; end;
  update public.profiles set full_name='Rani', daily_goal_minutes=10,
    onboarding_completed_at=now(), onboarding_destination='placement' where id=a;
  if not exists(select from public.profiles where id=a and onboarding_completed_at is not null
    and onboarding_destination='placement' and daily_goal_minutes=10 and full_name='Rani')
    then raise exception 'Completion failed'; end if;

  perform set_config('request.jwt.claim.sub',b::text,true);
  if exists(select from public.profiles where id=a)
    or not exists(select from public.profiles where id=b and onboarding_completed_at is null)
    then raise exception 'Account isolation failed'; end if;
  update public.profiles set onboarding_completed_at=now() where id=b;
  if not exists(select from public.profiles where id=b and onboarding_completed_at is not null
    and onboarding_destination is null and daily_goal_minutes=15 and full_name is null)
    then raise exception 'Skip failed'; end if;
  reset role;
end;
$$;
rollback;
