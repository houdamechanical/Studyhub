-- Klausurplan update: the Arabic exam moved from Sun 6 Dec to Sun 13 Dec,
-- and 11d writes English on Tue 15 Dec (period 3). Safe to run more than once.

-- Move the existing entry (keeps its id, so linked grades stay attached).
update public.school_exams
set exam_date = '2026-12-13'
where semester = '11.1' and subject = 'arabisch' and exam_date = '2026-12-06';

-- If there was no entry to move, add it.
insert into public.school_exams (semester, subject, exam_date, periods, classes, title)
select '11.1', 'arabisch', '2026-12-13', '6-8', '', ''
where not exists (
  select 1 from public.school_exams
  where semester = '11.1' and subject = 'arabisch' and exam_date = '2026-12-13'
);

-- 11d: English on Tue 15 Dec, period 3.
insert into public.school_exams (semester, subject, exam_date, periods, classes, title)
select '11.1', 'englisch', '2026-12-15', '3', '11d', ''
where not exists (
  select 1 from public.school_exams
  where semester = '11.1' and subject = 'englisch' and exam_date = '2026-12-15' and classes = '11d'
);
