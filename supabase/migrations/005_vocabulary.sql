begin;

create unique index if not exists one_vocabulary_reward
  on public.study_activity_logs(user_id,reference_id)
  where activity_type='vocab_review' and xp_earned>0;

-- Both read RPCs use the caller's RLS, including publication and ownership.
create or replace view public.vocabulary_queue with (security_invoker=true) as
select v.id,v.word,v.phonetic,v.part_of_speech,v.meaning_id,v.example_en,v.example_id,
  v.level,v.audio_url,p.next_review_at,
  coalesce(p.correct_count+p.wrong_count,0) as revision,
  case when p.last_reviewed_at is null then 'new'
       when p.next_review_at <= now() then 'due' else 'scheduled' end as state
from public.vocabularies v left join public.user_vocabulary_progress p
  on p.vocabulary_id=v.id and p.user_id=auth.uid();
revoke all on public.vocabulary_queue from public,anon,authenticated;
grant select on public.vocabulary_queue to authenticated;

create or replace function public.vocabulary_list() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(q order by q.state,q.next_review_at,q.word,q.id),'[]')
  from public.vocabulary_queue q;
$$;

create or replace function public.learning_dashboard() returns jsonb
language sql stable security invoker set search_path='' as $$
  with day_wib as (select (now() at time zone 'Asia/Jakarta')::date as today)
  select jsonb_build_object(
    'name',p.full_name,'level',p.current_level,'xp',p.xp_total,
    'streak',case when p.last_activity_date>=today-1 then p.current_streak else 0 end,
    'longest',p.longest_streak,'goal',p.daily_goal_minutes,
    'seconds',(select coalesce(sum(duration_seconds),0) from public.study_activity_logs
      where user_id=p.id and activity_date=today),
    'words',(select jsonb_build_object('due',count(*) filter(where state='due'),
      'new',count(*) filter(where state='new')) from public.vocabulary_queue),
    'courses',coalesce((select jsonb_agg(jsonb_build_object('slug',c.slug,'title',c.title,
      'percent',e.progress_percent) order by e.enrolled_at desc)
      from public.course_enrollments e join public.courses c on c.id=e.course_id
      where e.user_id=p.id),'[]'),
    'recent',coalesce((select jsonb_agg(a order by a.created_at desc) from (
      select s.id,s.activity_type,s.created_at,s.xp_earned,s.duration_seconds,
        coalesce(l.title,q.title,v.word) as title
      from public.study_activity_logs s
      left join public.lessons l on s.activity_type='lesson' and l.id=s.reference_id
      left join public.quizzes q on s.activity_type='quiz' and q.id=s.reference_id
      left join public.vocabularies v on s.activity_type='vocab_review' and v.id=s.reference_id
      where s.user_id=p.id order by s.created_at desc limit 5
    ) a),'[]')
  ) from public.profiles p cross join day_wib where p.id=auth.uid();
$$;

create or replace function public.review_vocabulary(
  p_word uuid, p_revision integer, p_quality integer, p_duration_seconds integer
) returns integer language plpgsql security definer set search_path='' as $$
declare
  learner public.profiles%rowtype;
  card public.user_vocabulary_progress%rowtype;
  finished timestamptz;
  study_day date;
  streak integer;
  reward integer := 0;
  success boolean := p_quality>=3;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_word is null or p_revision is null or p_revision<0
    or p_quality is null or p_quality not in (1,3,4,5)
    or p_duration_seconds is null or p_duration_seconds not between 0 and 300
  then raise exception 'Invalid review' using errcode='22023'; end if;

  -- Same lock order as lessons and quizzes. Never trust client dates or XP.
  select * into strict learner from public.profiles where id=auth.uid() for update;
  perform 1 from public.lesson_vocabularies lv
    join public.lessons l on l.id=lv.lesson_id
    join public.courses c on c.id=l.course_id
    where lv.vocabulary_id=p_word and l.is_published and c.is_published
    limit 1 for share;
  if not found then raise exception 'Unavailable word' using errcode='42501'; end if;

  insert into public.user_vocabulary_progress(user_id,vocabulary_id)
    values(learner.id,p_word) on conflict do nothing;
  select * into strict card from public.user_vocabulary_progress
    where user_id=learner.id and vocabulary_id=p_word for update;
  finished := clock_timestamp();
  study_day := (finished at time zone 'Asia/Jakarta')::date;
  -- A stale tab or replay stays invalid even after the next due date.
  if p_revision<>card.correct_count+card.wrong_count or card.next_review_at>finished then
    raise exception 'Refresh queue' using errcode='P0001';
  end if;

  if success and card.correct_count=0 and not exists (
    select 1 from public.study_activity_logs where user_id=learner.id
      and activity_type='vocab_review' and reference_id=p_word and xp_earned>0
  ) then reward := 1; end if;

  -- SM-2 uses the previous ease for the interval, then adjusts ease.
  card.repetitions := case when success then card.repetitions+1 else 0 end;
  card.interval_days := case card.repetitions when 0 then 1 when 1 then 1 when 2 then 6
    else least(36500,round(card.interval_days*card.ease_factor)) end;
  update public.user_vocabulary_progress set
    repetitions=card.repetitions,interval_days=card.interval_days,
    ease_factor=greatest(1.30,card.ease_factor+0.10-(5-p_quality)*(0.08+(5-p_quality)*0.02)),
    correct_count=correct_count+success::integer,wrong_count=wrong_count+(not success)::integer,
    status=case when card.repetitions>=5 then 'mastered'::public.vocab_status
      when card.repetitions>=2 then 'review' else 'learning' end,
    last_reviewed_at=finished,
    next_review_at=(study_day+card.interval_days)::timestamp at time zone 'Asia/Jakarta'
  where user_id=learner.id and vocabulary_id=p_word;

  insert into public.study_activity_logs
    (user_id,activity_date,activity_type,reference_id,xp_earned,duration_seconds,created_at)
    values(learner.id,study_day,'vocab_review',p_word,reward,p_duration_seconds,finished);
  streak := case when learner.last_activity_date=study_day then learner.current_streak
    when learner.last_activity_date=study_day-1 then learner.current_streak+1 else 1 end;
  update public.profiles set xp_total=xp_total+reward,current_streak=streak,
    longest_streak=greatest(longest_streak,streak),last_activity_date=study_day
    where id=learner.id;
  return reward;
end;
$$;

revoke all on function public.review_vocabulary(uuid,integer,integer,integer),
  public.learning_dashboard(),public.vocabulary_list() from public,anon,authenticated;
grant execute on function public.review_vocabulary(uuid,integer,integer,integer),
  public.learning_dashboard(),public.vocabulary_list() to authenticated;
commit;
