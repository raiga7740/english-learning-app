-- Apply after 007. Only aggregate published totals are public, never hidden lesson rows.
begin;
create or replace function public.catalog_lesson_counts()
returns table(slug text, total integer)
language sql stable security definer set search_path='' as $$
  select c.slug, count(l.id)::integer
  from public.courses c left join public.lessons l on l.course_id=c.id and l.is_published
  where c.is_published
  group by c.id,c.slug;
$$;
revoke all on function public.catalog_lesson_counts() from public;
grant execute on function public.catalog_lesson_counts() to anon,authenticated;

-- Keep the same six A1 questions and every existing review. Only new attempts
-- can recommend the first A2 lesson, and only once it is available.
create or replace function public.record_placement() returns trigger
language plpgsql set search_path='' as $$
declare
  course text := 'first-conversations';
  lesson text;
begin
  lesson := case when new.score_percent >= 80 then 'goodbyes'
                 when new.score_percent >= 50 then 'introductions'
                 else 'greetings' end;
  if new.score_percent >= 90 and exists (
    select from public.courses c join public.lessons l on l.course_id=c.id
    where c.slug='past-experiences' and c.level='A2' and l.slug='last-weekend'
      and c.is_published and l.is_published
  ) then
    course := 'past-experiences';
    lesson := 'last-weekend';
  end if;
  new.review := new.review || jsonb_build_object('placement_course',course,'placement_lesson',lesson);
  return new;
end;
$$;
revoke all on function public.record_placement() from public,anon,authenticated;
commit;
