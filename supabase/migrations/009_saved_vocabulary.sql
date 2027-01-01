begin;

-- A default progress row is a new card. Existing reviews already imply membership.
create or replace view public.vocabulary_queue with (security_invoker=true) as
select v.id,v.word,v.phonetic,v.part_of_speech,v.meaning_id,v.example_en,v.example_id,
  v.level,v.audio_url,p.next_review_at,
  p.correct_count+p.wrong_count as revision,
  case when p.last_reviewed_at is null then 'new'
       when p.next_review_at <= now() then 'due' else 'scheduled' end as state
from public.vocabularies v join public.user_vocabulary_progress p
  on p.vocabulary_id=v.id and p.user_id=auth.uid();

-- Keep direct writes to progress revoked. Lock publication until the insert commits.
create or replace function public.save_vocabulary(p_word uuid) returns void
language plpgsql security definer set search_path='' as $$
declare
  learner uuid := auth.uid();
begin
  if learner is null then raise exception 'Authentication required' using errcode='42501'; end if;
  perform 1 from public.lesson_vocabularies lv
    join public.lessons l on l.id=lv.lesson_id
    join public.courses c on c.id=l.course_id
    where lv.vocabulary_id=p_word and l.is_published and c.is_published
    limit 1 for share;
  if not found then raise exception 'Unavailable word' using errcode='42501'; end if;

  insert into public.user_vocabulary_progress(user_id,vocabulary_id)
    values(learner,p_word) on conflict (user_id,vocabulary_id) do nothing;
end;
$$;
revoke all on function public.save_vocabulary(uuid) from public,anon,authenticated;
grant execute on function public.save_vocabulary(uuid) to authenticated;
commit;
