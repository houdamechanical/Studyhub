-- Tests that count toward the oral grade (with a chosen weight), and unlimited Sport grades.
--
-- oral_tests: one row per test; weight = share of the oral grade in percent (1–100).
--   oral grade = tests × their weights + the normal oral grades × the rest
--   (weights above 100 % in total are scaled down to 100 %; only tests → their weighted average).
-- oral_grades: Sport may have as many grades as you like (slot 1–60) with an optional name;
--   every other subject keeps its two oral grades.

alter table public.oral_grades drop constraint if exists oral_grades_slot_check;
alter table public.oral_grades add constraint oral_grades_slot_check
  check (slot in (1, 2) or (subject = 'sport' and slot between 1 and 60));
alter table public.oral_grades add column if not exists label text check (label is null or length(label) <= 40);

create table if not exists public.oral_tests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  semester public.semester_id not null,
  subject public.subject_id not null,
  title text check (title is null or length(title) <= 60),
  points smallint not null check (points between 0 and 15),
  weight smallint not null check (weight between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists oral_tests_user on public.oral_tests (user_id, semester);
alter table public.oral_tests enable row level security;
drop policy if exists "oral_tests: read own" on public.oral_tests;
create policy "oral_tests: read own" on public.oral_tests for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "oral_tests: insert own" on public.oral_tests;
create policy "oral_tests: insert own" on public.oral_tests for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "oral_tests: update own" on public.oral_tests;
create policy "oral_tests: update own" on public.oral_tests for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "oral_tests: delete own" on public.oral_tests;
create policy "oral_tests: delete own" on public.oral_tests for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.oral_tests to authenticated;

-- Leaderboards and NC: same as before, the oral part now includes the tests.
create or replace function public.subject_points(p_semester text)
returns table (user_id uuid, subject text, points numeric, n int)
language sql stable security definer set search_path = '' as $$
  with takes as (
    select p.user_id, p.electives, lower(coalesce(p.art_teacher, '')) as teacher from public.profiles p
  ),
  w as (
    select g.user_id, e.subject::text as subject, avg(g.points)::numeric as p, count(*)::int as n
    from public.exam_grades g join public.school_exams e on e.id = g.exam_id join takes t on t.user_id = g.user_id
    where e.semester = p_semester
      and (e.subject::text not in ('kunst','musik','physik','arabisch','bio') or t.electives is null or e.subject::text = any (t.electives))
      and (e.subject::text <> 'kunst' or lower(trim(e.title)) not in ('kng','mcm') or lower(trim(e.title)) = t.teacher)
    group by g.user_id, e.subject
  ),
  os as (
    select g.user_id, g.subject::text as subject, avg(g.points)::numeric as a, count(*)::int as n
    from public.oral_grades g join takes t on t.user_id = g.user_id
    where g.semester = p_semester
      and (g.subject::text not in ('kunst','musik','physik','arabisch','bio') or t.electives is null or g.subject::text = any (t.electives))
    group by g.user_id, g.subject
  ),
  ot as (
    select x.user_id, x.subject::text as subject, sum(x.points * x.weight)::numeric as sw, sum(x.weight)::numeric as w, count(*)::int as n
    from public.oral_tests x join takes t on t.user_id = x.user_id
    where x.semester = p_semester
      and (x.subject::text not in ('kunst','musik','physik','arabisch','bio') or t.electives is null or x.subject::text = any (t.electives))
    group by x.user_id, x.subject
  ),
  o as (
    select coalesce(os.user_id, ot.user_id) as user_id, coalesce(os.subject, ot.subject) as subject,
           case when ot.w is null then os.a
                when os.a is null then ot.sw / ot.w
                else ot.sw / ot.w * least(ot.w, 100) / 100 + os.a * (1 - least(ot.w, 100) / 100) end as p,
           coalesce(os.n, 0) + coalesce(ot.n, 0) as n
    from os full join ot on ot.user_id = os.user_id and ot.subject = os.subject
  )
  select coalesce(w.user_id, o.user_id), coalesce(w.subject, o.subject),
         -- rounded to whole points like the report card (12.5 -> 13): the NC uses these
         round(case when w.p is null then o.p when o.p is null then w.p else (w.p + o.p) / 2 end),
         coalesce(w.n, 0) + coalesce(o.n, 0)
  from w full join o on o.user_id = w.user_id and o.subject = w.subject;
$$;
revoke execute on function public.subject_points(text) from public, anon, authenticated;
