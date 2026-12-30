-- Run once in a fresh Supabase project as postgres.
begin;
create type public.user_role as enum ('student','instructor','admin');
create type public.cefr_level as enum ('A1','A2','B1','B2','C1','C2');
create type public.skill_category as enum ('grammar','vocabulary','listening','reading','speaking','writing');
create type public.lesson_type as enum ('article','video','listening','mixed');
create type public.quiz_type as enum ('lesson_quiz','module_test','placement_test');
create type public.question_type as enum ('multiple_choice','fill_blank','listening','true_false');
create type public.vocab_status as enum ('new','learning','review','mastered');
create type public.progress_status as enum ('not_started','in_progress','completed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,32}$'),
  full_name text check (char_length(full_name) between 1 and 100),
  avatar_url text,
  role public.user_role not null default 'student',
  current_level public.cefr_level not null default 'A1',
  daily_goal_minutes integer not null default 15 check (daily_goal_minutes between 1 and 1440),
  xp_total integer not null default 0 check (xp_total >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= current_streak),
  last_activity_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (lower(slug) <> 'preview') check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, description text,
  level public.cefr_level not null, skill public.skill_category not null,
  thumbnail_url text, is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, type public.lesson_type not null default 'article',
  content_md text, media_url text, transcript text,
  duration_minutes integer not null default 5 check (duration_minutes > 0),
  xp_reward integer not null default 10 check (xp_reward >= 0),
  is_free_preview boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (course_id,slug), unique (course_id,id)
);

create table public.vocabularies (
  id uuid primary key default gen_random_uuid(),
  word text not null, phonetic text, part_of_speech text not null,
  meaning_id text not null, definition_en text, example_en text, example_id text,
  audio_url text, level public.cefr_level not null,
  created_at timestamptz not null default now()
);
create unique index vocabulary_word_pos on public.vocabularies(lower(word),lower(part_of_speech));

create table public.lesson_vocabularies (
  lesson_id uuid references public.lessons on delete cascade,
  vocabulary_id uuid references public.vocabularies on delete cascade,
  primary key (lesson_id,vocabulary_id)
);
create index vocabulary_lessons on public.lesson_vocabularies(vocabulary_id);

create table public.user_vocabulary_progress (
  user_id uuid references public.profiles on delete cascade,
  vocabulary_id uuid references public.vocabularies on delete cascade,
  status public.vocab_status not null default 'new',
  ease_factor numeric(6,2) not null default 2.50 check (ease_factor >= 1.30),
  interval_days integer not null default 0 check (interval_days >= 0),
  repetitions integer not null default 0 check (repetitions >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  next_review_at timestamptz not null default now(), last_reviewed_at timestamptz,
  primary key (user_id,vocabulary_id)
);
create index due_reviews on public.user_vocabulary_progress(user_id,next_review_at);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses on delete cascade,
  lesson_id uuid references public.lessons on delete cascade,
  type public.quiz_type not null default 'lesson_quiz',
  title text not null, description text,
  passing_score integer not null default 70 check (passing_score between 0 and 100),
  time_limit_seconds integer check (time_limit_seconds > 0),
  xp_reward integer not null default 20 check (xp_reward >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (course_id,lesson_id) references public.lessons(course_id,id) on delete cascade
);
create index quiz_lesson on public.quizzes(lesson_id);
create index quiz_course on public.quizzes(course_id);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes on delete cascade,
  type public.question_type not null default 'multiple_choice',
  prompt text not null, audio_url text, explanation text,
  points integer not null default 1 check (points > 0),
  sort_order integer not null default 0
);
create index questions_order on public.quiz_questions(quiz_id,sort_order);

create table public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions on delete cascade,
  option_text text not null, is_correct boolean not null default false,
  sort_order integer not null default 0, unique(question_id,id)
);
create unique index one_correct_option on public.quiz_options(question_id) where is_correct;

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  quiz_id uuid not null references public.quizzes on delete cascade,
  score_percent numeric(5,2) check (score_percent between 0 and 100),
  total_correct integer check (total_correct between 0 and total_questions),
  total_questions integer not null check (total_questions > 0),
  is_passed boolean,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  started_at timestamptz not null default now(), submitted_at timestamptz,
  check (submitted_at >= started_at)
);
create index attempt_history on public.quiz_attempts(user_id,quiz_id,started_at desc);

create table public.quiz_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts on delete cascade,
  question_id uuid not null references public.quiz_questions on delete cascade,
  selected_option_id uuid, text_answer text, is_correct boolean not null,
  answered_at timestamptz not null default now(),
  unique(attempt_id,question_id),
  foreign key (question_id,selected_option_id) references public.quiz_options(question_id,id)
);

create table public.course_enrollments (
  user_id uuid references public.profiles on delete cascade,
  course_id uuid references public.courses on delete cascade,
  progress_percent numeric(5,2) not null default 0 check (progress_percent between 0 and 100),
  enrolled_at timestamptz not null default now(), completed_at timestamptz,
  primary key (user_id,course_id)
);
create table public.lesson_progress (
  user_id uuid references public.profiles on delete cascade,
  lesson_id uuid references public.lessons on delete cascade,
  status public.progress_status not null default 'not_started',
  last_position_seconds integer not null default 0 check (last_position_seconds >= 0),
  completed_at timestamptz, updated_at timestamptz not null default now(),
  primary key (user_id,lesson_id)
);
create index recent_lessons on public.lesson_progress(user_id,updated_at desc);

create table public.study_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  activity_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  activity_type text not null check (activity_type in ('lesson','quiz','vocab_review')),
  reference_id uuid not null, xp_earned integer not null default 0 check (xp_earned >= 0),
  duration_seconds integer not null check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);
create index daily_activity on public.study_activity_logs(user_id,activity_date);
-- reference_id is the lesson or quiz ID, never an attempt ID.
create unique index one_reward on public.study_activity_logs(user_id,activity_type,reference_id)
  where xp_earned > 0 and activity_type in ('lesson','quiz');

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,full_name)
  values (new.id, nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'),100),''));
  return new;
end;
$$;
revoke execute on function public.handle_new_user(), public.set_updated_at() from public,anon,authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles(id,full_name)
select id,nullif(left(btrim(raw_user_meta_data ->> 'full_name'),100),'') from auth.users
on conflict (id) do nothing;
create trigger update_profiles before update on public.profiles for each row execute function public.set_updated_at();
create trigger update_courses before update on public.courses for each row execute function public.set_updated_at();
create trigger update_lessons before update on public.lessons for each row execute function public.set_updated_at();
create trigger update_lesson_progress before update on public.lesson_progress for each row execute function public.set_updated_at();
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.vocabularies enable row level security;
alter table public.lesson_vocabularies enable row level security;
alter table public.user_vocabulary_progress enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.study_activity_logs enable row level security;
revoke all on table
  public.profiles,
  public.courses,
  public.lessons,
  public.vocabularies,
  public.lesson_vocabularies,
  public.user_vocabulary_progress,
  public.quizzes,
  public.quiz_questions,
  public.quiz_options,
  public.quiz_attempts,
  public.quiz_attempt_answers,
  public.course_enrollments,
  public.lesson_progress,
  public.study_activity_logs
from public,anon,authenticated;

grant select on public.courses,public.lessons,public.lesson_vocabularies,public.vocabularies to anon,authenticated;
grant select on public.profiles,public.quizzes,public.quiz_attempts,public.quiz_attempt_answers,
  public.course_enrollments,public.lesson_progress,public.user_vocabulary_progress,
  public.study_activity_logs to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name, username, current_level, daily_goal_minutes) on public.profiles to authenticated;
-- No browser privileges or policies on either question bank table.
grant select on public.quiz_questions,public.quiz_options to service_role;

create policy own_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy edit_profile on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy published_courses on public.courses for select to anon,authenticated using (is_published);
create policy published_lessons on public.lessons for select to anon,authenticated using (
  is_published and (is_free_preview or (select auth.uid()) is not null)
  and exists (select 1 from public.courses c where c.id = lessons.course_id and c.is_published)
);
-- Nested queries inherit the caller's RLS on lessons and junction rows.
create policy visible_links on public.lesson_vocabularies for select to anon,authenticated using (
  exists (select 1 from public.lessons l where l.id = lesson_vocabularies.lesson_id)
);
create policy visible_vocabulary on public.vocabularies for select to anon,authenticated using (
  exists (select 1 from public.lesson_vocabularies lv where lv.vocabulary_id = vocabularies.id)
);
create policy published_quizzes on public.quizzes for select to authenticated using (
  is_published
  and (course_id is null or exists (select 1 from public.courses c where c.id = quizzes.course_id))
  and (lesson_id is null or exists (select 1 from public.lessons l where l.id = quizzes.lesson_id))
);
create policy own_attempts on public.quiz_attempts for select to authenticated using (user_id = (select auth.uid()));
create policy own_submitted_answers on public.quiz_attempt_answers for select to authenticated using (
  exists (select 1 from public.quiz_attempts a where a.id = quiz_attempt_answers.attempt_id
    and a.user_id = (select auth.uid()) and a.submitted_at is not null)
);
create policy own_enrollments on public.course_enrollments for select to authenticated using (user_id = (select auth.uid()));
create policy own_lessons on public.lesson_progress for select to authenticated using (user_id = (select auth.uid()));
create policy own_vocabulary on public.user_vocabulary_progress for select to authenticated using (user_id = (select auth.uid()));
create policy own_activity on public.study_activity_logs for select to authenticated using (user_id = (select auth.uid()));
commit;
