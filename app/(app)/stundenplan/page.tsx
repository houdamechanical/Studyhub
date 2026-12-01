"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { PageHero } from "@/components/page-hero";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/dictionaries";
import { SUBJECTS, subjectLabel } from "@/lib/subjects";
import { DAYS, PERIODS, timetableFor, todayIndex, type Course, type Lesson } from "@/lib/timetable";
import { cn } from "@/lib/utils";

/** Your class's timetable: one day at a time on phones, the whole week on wider screens. */
export default function TimetablePage() {
  const { dict } = useI18n();
  const t = dict.timetable;
  const { schoolClass, subjects, artTeacher } = useAuth();
  const lessons = timetableFor(schoolClass, subjects, artTeacher);
  const [day, setDay] = useState(0);
  useEffect(() => setDay(todayIndex()), []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-6 pt-3 sm:pt-8 md:pb-12">
      <PageHero className="hidden md:block" title={t.title} subtitle={schoolClass ? fill(t.subtitle, { c: schoolClass }) : undefined} />
      {/* Phones: a one-line header so the whole day fits on screen. */}
      <div className="flex items-baseline justify-between gap-3 md:hidden">
        <h1 className="font-display text-2xl font-semibold">{t.title}</h1>
        {schoolClass && <span className="label-mono shrink-0 rounded-full border px-2.5 py-1">{schoolClass}</span>}
      </div>
      {!lessons ? (
        <p className="mt-8 rounded-xl border border-dashed px-4 py-10 text-center text-muted-foreground">{t.noClass}</p>
      ) : (
        <>
          <DayView lessons={lessons} day={day} setDay={setDay} />
          <WeekView lessons={lessons} />
        </>
      )}
    </div>
  );
}

function useCourseLabel() {
  const { locale } = useI18n();
  return (c: Course) => (c.subject ? subjectLabel(c.subject, locale) : c.code);
}

const tint = (c: Course) => (c.subject ? SUBJECTS[c.subject].color : "var(--c-muted-foreground, #888)");

function DayView({ lessons, day, setDay }: { lessons: Lesson[]; day: number; setDay: (d: number) => void }) {
  const { dict } = useI18n();
  const t = dict.timetable;
  const label = useCourseLabel();
  const today = todayIndex();
  const list = lessons.filter((l) => l.day === DAYS[day]).sort((a, b) => a.from - b.from);
  return (
    <div className="mt-3 md:hidden">
      <div className="grid grid-cols-5 gap-1 rounded-2xl border bg-card p-1" role="tablist" aria-label={t.title}>
        {DAYS.map((d, i) => (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={day === i}
            onClick={() => setDay(i)}
            className={cn(
              "press relative h-9 rounded-xl text-sm font-semibold transition-colors",
              day === i ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.days[i]}
            {i === today && day !== i && <span className="absolute bottom-1.5 start-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--c-amber)] rtl:translate-x-1/2" aria-hidden />}
          </button>
        ))}
      </div>
      <ol className="mt-3 flex flex-col gap-1.5">
        {list.map((l) => (
          <li key={`${l.day}-${l.from}`} className="tile flex items-center gap-3 rounded-xl px-3 py-2">
            <div className="w-[3.25rem] shrink-0 text-xs leading-tight tabular-nums">
              <p className="font-semibold">{PERIODS[l.from - 1][0]}</p>
              <p className="text-muted-foreground">{PERIODS[l.to - 1][1]}</p>
            </div>
            <ul className="flex min-w-0 flex-1 flex-col gap-1">
              {l.courses.map((c) => (
                <li key={c.code + c.teacher} className="flex min-w-0 items-baseline gap-2 border-s-[3px] ps-2 leading-tight" style={{ borderColor: tint(c) }}>
                  <span className="truncate font-semibold">{label(c)}</span>
                  <span className="ms-auto shrink-0 text-xs text-muted-foreground">
                    {c.teacher} · {c.room}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

function WeekView({ lessons }: { lessons: Lesson[] }) {
  const { dict } = useI18n();
  const t = dict.timetable;
  const label = useCourseLabel();
  const today = todayIndex();
  return (
    <div
      className="mt-8 hidden gap-1.5 md:grid"
      style={{ gridTemplateColumns: "4.5rem repeat(5, minmax(0, 1fr))", gridTemplateRows: `auto repeat(${PERIODS.length}, minmax(3.4rem, auto))` }}
    >
      {DAYS.map((d, i) => (
        <p
          key={d}
          className={cn("label-mono pb-1 text-center", i === today && "text-[var(--c-amber)]")}
          style={{ gridColumn: i + 2, gridRow: 1 }}
        >
          {t.days[i]}
        </p>
      ))}
      {PERIODS.map(([from, to], i) => (
        <div key={i} className="flex flex-col justify-center text-xs tabular-nums text-muted-foreground" style={{ gridColumn: 1, gridRow: i + 2 }}>
          <span className="font-semibold text-foreground">{i + 1}.</span>
          <span>{from}</span>
          <span>{to}</span>
        </div>
      ))}
      {lessons.map((l) => {
        const col = DAYS.indexOf(l.day) + 2;
        return (
          <div
            key={`${l.day}-${l.from}`}
            className={cn("tile flex flex-col justify-center gap-1.5 overflow-hidden rounded-xl p-2", col - 2 === today && "ring-1 ring-[var(--c-amber)]/40")}
            style={{ gridColumn: col, gridRow: `${l.from + 1} / ${l.to + 2}` }}
          >
            {l.courses.map((c) => (
              <div key={c.code + c.teacher} className="min-w-0 border-s-[3px] ps-2" style={{ borderColor: tint(c) }}>
                <p className="truncate text-sm font-semibold leading-tight">{label(c)}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {c.teacher} · {c.room}
                </p>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
