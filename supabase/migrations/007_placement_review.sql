-- Apply after 006. Placement uses private quiz_attempts and the existing grader.
begin;
do $$
declare
  placement uuid := 'a1000000-0000-4000-8000-000000000040';
  question uuid;
  item record;
begin
  insert into public.quizzes(id,type,title,is_published,xp_reward,passing_score)
    values (placement,'placement_test','Tes penempatan A1',true,0,0)
    on conflict(id) do nothing;
  if found then
    for item in select * from (values
      (1,'Pilih sapaan untuk pukul delapan pagi.',array['Good evening!','Good morning!','Good night!'],2,
       'Pukul delapan pagi adalah waktu untuk sapaan pagi.'),
      (2,'Bagaimana kamu mengatakan “Saya baik-baik saja”?',array['I am fine.','I am five.','I am late.'],1,
       'Gunakan kata sifat yang menyatakan keadaan baik.'),
      (3,'Pilih kalimat yang berarti “Saya punya dua buku”.',array['I have a book.','I have ten books.','I have two books.'],3,
       'Sesudah bilangan dua, gunakan bentuk jamak untuk buku.'),
      (4,'Bagaimana kamu memperkenalkan asal kotamu?',array['I am from Bali.','I am going to Bali.','I like Bali.'],1,
       'Pilih kalimat yang menyatakan asal, bukan tujuan perjalanan atau kesukaan.'),
      (5,'Pilih kalimat yang berarti “Dia sarapan setiap hari”.',array['She eats dinner.','She eats breakfast every day.','She eats lunch.'],2,
       'Cari waktu makan pagi dan keterangan bahwa kegiatan ini dilakukan setiap hari.'),
      (6,'Apa yang kamu ucapkan jika akan bertemu lagi besok?',array['Nice to meet you!','See you later today!','See you tomorrow!'],3,
       'Pilih ungkapan perpisahan yang menyebut hari setelah hari ini.')
    ) t(pos,prompt,choices,answer,reason) loop
      insert into public.quiz_questions(quiz_id,prompt,sort_order,explanation)
        values (placement,item.prompt,item.pos,item.reason) returning id into question;
      insert into public.quiz_options(question_id,option_text,sort_order,is_correct)
        select question,choice,pos,pos=item.answer from unnest(item.choices) with ordinality as c(choice,pos);
    end loop;
  end if;
end;
$$;

-- Snapshot the recommended lesson in the same transaction as the server score.
create or replace function public.record_placement() returns trigger
language plpgsql set search_path='' as $$
declare
  lesson text;
begin
  lesson := case when new.score_percent >= 80 then 'goodbyes'
                 when new.score_percent >= 50 then 'introductions'
                 else 'greetings' end;
  new.review := new.review || jsonb_build_object('placement_lesson',lesson);
  return new;
end;
$$;
revoke all on function public.record_placement() from public,anon,authenticated;
drop trigger if exists placement_result on public.quiz_attempts;
create trigger placement_result before insert on public.quiz_attempts
  for each row when (new.quiz_id='a1000000-0000-4000-8000-000000000040')
  execute function public.record_placement();

-- Capture the grade atomically without duplicating or changing the SM-2 implementation.
alter table public.user_vocabulary_progress add column if not exists last_quality smallint
  check (last_quality in (1,3,4,5));
do $$
begin
  if to_regprocedure('public.apply_vocabulary_review(uuid,integer,integer,integer)') is null then
    alter function public.review_vocabulary(uuid,integer,integer,integer) rename to apply_vocabulary_review;
  end if;
end;
$$;
revoke all on function public.apply_vocabulary_review(uuid,integer,integer,integer) from public,anon,authenticated;
create or replace function public.review_vocabulary(
  p_word uuid, p_revision integer, p_quality integer, p_duration_seconds integer
) returns integer language plpgsql security definer set search_path='' as $$
declare reward integer;
begin
  reward := public.apply_vocabulary_review(p_word,p_revision,p_quality,p_duration_seconds);
  update public.user_vocabulary_progress set last_quality=p_quality
    where user_id=auth.uid() and vocabulary_id=p_word;
  return reward;
end;
$$;

-- Keep the original grade intact. A correction belongs only to that attempt.
alter table public.quiz_attempt_answers add column if not exists corrected_at timestamptz;
create table if not exists public.quiz_reviews (
  id uuid primary key,
  user_id uuid not null references public.profiles on delete cascade,
  attempt_id uuid not null references public.quiz_attempts on delete cascade,
  items jsonb not null
);
alter table public.quiz_reviews enable row level security;
revoke all on public.quiz_reviews from public,anon,authenticated;
grant select on public.quiz_reviews to authenticated;
drop policy if exists own_reviews on public.quiz_reviews;
create policy own_reviews on public.quiz_reviews for select to authenticated using (user_id=(select auth.uid()));

create or replace view public.latest_quiz_mistakes with (security_invoker=true) as
with latest as (
  select distinct on (a.quiz_id) a.id,a.quiz_id,a.submitted_at,q.title
  from public.quiz_attempts a join public.quizzes q on q.id=a.quiz_id
  where a.user_id=auth.uid() and a.submitted_at is not null
  order by a.quiz_id,a.submitted_at desc,a.id desc
)
select l.id as attempt_id,l.quiz_id,l.title,l.submitted_at,b.question_id
from latest l join public.quiz_attempt_answers b on b.attempt_id=l.id
where not b.is_correct and b.corrected_at is null;
revoke all on public.latest_quiz_mistakes from public,anon,authenticated;
grant select on public.latest_quiz_mistakes to authenticated;

create or replace function public.review_queue() returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object(
    'questions',coalesce((select jsonb_agg(m order by m.submitted_at desc,m.question_id)
      from public.latest_quiz_mistakes m),'[]'),
    'words',coalesce((select jsonb_agg(jsonb_build_object('id',v.id,'state',v.state,'quality',p.last_quality))
      from public.vocabulary_queue v join public.user_vocabulary_progress p
        on p.vocabulary_id=v.id and p.user_id=auth.uid()
      where v.state='due' or p.last_quality in (1,3)),'[]')
  );
$$;

create or replace function public.submit_review(p_attempt uuid,p_session uuid,p_answers jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  learner uuid := auth.uid();
  source_quiz uuid;
  feedback jsonb;
  n integer;
begin
  if learner is null then raise exception 'Login required' using errcode='42501'; end if;
  if p_session is null or jsonb_typeof(p_answers) is distinct from 'object' then
    raise exception 'Invalid answers' using errcode='22023';
  end if;
  perform 1 from public.profiles where id=learner for update;
  if exists (select from public.quiz_reviews where id=p_session and user_id=learner and attempt_id=p_attempt)
    then return p_session; end if;
  select quiz_id into source_quiz from public.latest_quiz_mistakes where attempt_id=p_attempt limit 1;
  if source_quiz is null or public.quiz_items(source_quiz)='[]'::jsonb then
    raise exception 'Unavailable review' using errcode='42501';
  end if;
  select count(*) into n from jsonb_object_keys(p_answers);
  if n not between 1 and 5 then raise exception 'Invalid length' using errcode='22023'; end if;
  select jsonb_agg(public.grade_quiz_item(q,p_answers->q.id::text) order by q.sort_order,q.id)
    into feedback from public.latest_quiz_mistakes m
    join public.quiz_questions q on q.id=m.question_id and q.quiz_id=m.quiz_id
    where m.attempt_id=p_attempt and p_answers ? q.id::text;
  if jsonb_array_length(feedback) is distinct from n then
    raise exception 'Invalid question' using errcode='22023';
  end if;
  insert into public.quiz_reviews(id,user_id,attempt_id,items) values (p_session,learner,p_attempt,feedback);
  update public.quiz_attempt_answers a set corrected_at=now()
    from jsonb_to_recordset(feedback) as r(question_id uuid,correct boolean)
    where a.attempt_id=p_attempt and a.question_id=r.question_id and r.correct;
  return p_session;
end;
$$;
revoke all on function public.review_vocabulary(uuid,integer,integer,integer),public.review_queue(),
  public.submit_review(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.review_vocabulary(uuid,integer,integer,integer),public.review_queue(),
  public.submit_review(uuid,uuid,jsonb) to authenticated;
commit;
