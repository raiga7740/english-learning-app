begin;
alter table public.profiles
  add column onboarding_completed_at timestamptz,
  add column onboarding_destination text
    check (onboarding_destination in ('placement','start_a1'));

-- Legacy learners keep their goal and name. No destination was chosen for them.
update public.profiles p set onboarding_completed_at = now()
where exists (select from public.lesson_progress l where l.user_id=p.id)
   or exists (select from public.quiz_attempts q where q.user_id=p.id)
   or exists (select from public.user_vocabulary_progress v where v.user_id=p.id);

-- Existing own_profile and edit_profile policies scope reads and writes to auth.uid().
grant update (onboarding_completed_at,onboarding_destination) on public.profiles to authenticated;
commit;
