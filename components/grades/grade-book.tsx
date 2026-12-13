"use client";

import { Info, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { SetupNotice } from "@/components/setup-notice";
import { GradeSheet, type SheetState } from "@/components/grades/grade-sheet";
import { BOOK_COLORS } from "@/components/subject-book";
import { SubjectIcon } from "@/components/subject-icon";
import { toast } from "@/components/toast";
import { formatPeriods, type SchoolExam } from "@/lib/exams";
import { formatDate, intlLocale, todayISO } from "@/lib/format";
import {
  deleteOralTest,
  formatPoints,
  ncFromResults,
  saveOralTest,
  setExamGrade,
  setOralGrade,
  subjectResults,
  type ExamGrade,
  type OralGrade,
  type OralTest,
} from "@/lib/gradebook";
import { CURRENT_SEMESTER, formatNC } from "@/lib/grades";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/dictionaries";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";
import { cn } from "@/lib/utils";

/**
 * Grades the way the school counts them: written points only for exams in the
 * plan, plus up to two oral grades and any number of tests (with their weight) per
 * subject; each part is half the result. Sport: as many grades as you like, all equal.
 */
export function GradeBook({
  exams,
  examGrades: initialExam,
  oral: initialOral,
  tests: initialTests = [],
  missing,
}: {
  exams: SchoolExam[];
  examGrades: ExamGrade[];
  oral: OralGrade[];
  tests?: OralTest[];
  missing: boolean;
}) {
  const { locale, dict } = useI18n();
  const t = dict.grades;
  const { subjects } = useAuth();
  const nf = intlLocale(locale);
  // Local copies so a change shows instantly (rolled back if saving fails).
  const [examGrades, setExamGrades] = useState(initialExam);
  const [oral, setOral] = useState(initialOral);
  const [tests, setTests] = useState(initialTests);
  const [sheet, setSheet] = useState<SheetState>(null);
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayISO()), []);

  if (missing) return <SetupNotice problem="no-table" />;

  const semesterExams = exams; // the plan holds the current half-year (11.1)
  const results = subjectResults(
    subjects,
    semesterExams,
    examGrades,
    oral,
    tests,
  );
  const nc = ncFromResults(results);

  async function saveExam(examId: string, points: number | null) {
    const before = examGrades;
    setExamGrades((g) => [
      ...g.filter((x) => x.exam_id !== examId),
      ...(points === null ? [] : [{ exam_id: examId, points }]),
    ]);
    if (!(await setExamGrade(examId, points))) {
      setExamGrades(before);
      toast(dict.common.error.failed, "error");
    }
  }
  async function saveOral(
    subject: SubjectId,
    slot: number,
    points: number | null,
    label?: string | null,
  ) {
    const before = oral;
    const old = oral.find((x) => x.subject === subject && x.slot === slot);
    setOral((g) => [
      ...g.filter((x) => !(x.subject === subject && x.slot === slot)),
      ...(points === null
        ? []
        : [
            {
              subject,
              slot,
              points,
              label: label !== undefined ? label : (old?.label ?? null),
            },
          ]),
    ]);
    if (!(await setOralGrade(CURRENT_SEMESTER, subject, slot, points, label))) {
      setOral(before);
      toast(dict.common.error.failed, "error");
      return false;
    }
    return true;
  }

  async function addSportGrade(label: string, points: number) {
    const used = oral.filter((g) => g.subject === "sport").map((g) => g.slot);
    const slot = used.length ? Math.max(...used) + 1 : 1;
    if (slot > 60) {
      toast(dict.common.error.failed, "error");
      return false;
    }
    return saveOral("sport", slot, points, label.trim() || null);
  }

  async function saveTest(
    subject: SubjectId,
    input: { id?: string; title: string; points: number; weight: number },
  ) {
    const saved = await saveOralTest(CURRENT_SEMESTER, {
      ...input,
      subject,
      title: input.title,
    });
    if (!saved) {
      toast(dict.common.error.failed, "error");
      return false;
    }
    setTests((list) =>
      input.id
        ? list.map((x) => (x.id === saved.id ? saved : x))
        : [...list, saved],
    );
    return true;
  }

  async function removeTest(id: string) {
    if (!(await deleteOralTest(id))) {
      toast(dict.common.error.failed, "error");
      return false;
    }
    setTests((list) => list.filter((x) => x.id !== id));
    return true;
  }

  const sheetSubject: SubjectId | null = sheet
    ? sheet.kind === "sport"
      ? "sport"
      : sheet.subject
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* NC summary */}
      <section className="relative overflow-hidden rounded-2xl border bg-card shadow-card p-5 sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -end-16 -top-20 size-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--c-amber)_18%,transparent),transparent)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {dict.home.ncTitle}
            </p>
            <p className="font-display text-6xl font-bold tabular-nums tracking-tight">
              {nc ? formatNC(nc.nc, nf) : "–"}
            </p>
          </div>
          {nc && (
            <p className="text-muted-foreground">
              {fill(dict.home.ncHint, {
                p: formatPoints(nc.points, nf),
                n: nc.subjects,
              })}
            </p>
          )}
        </div>
        <p className="relative mt-3 flex items-start gap-2 text-sm text-muted-foreground">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
          {t.howItCounts}
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {results.map((r) => {
          const subjectExams = semesterExams
            .filter((e) => e.subject === r.subject)
            .sort((a, b) => a.exam_date.localeCompare(b.exam_date));
          return (
            <section
              key={r.subject}
              className="overflow-hidden rounded-2xl border bg-card shadow-card"
              style={
                { "--subject": BOOK_COLORS[r.subject] } as React.CSSProperties
              }
            >
              <header className="flex items-center gap-3 border-b px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--subject)] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
                  <SubjectIcon subject={r.subject} className="size-[18px]" />
                </span>
                <h2 className="flex-1 truncate text-lg font-semibold">
                  {SUBJECTS[r.subject].label[locale]}
                </h2>
                <span className="text-end">
                  <span className="block font-display text-2xl font-bold tabular-nums leading-none">
                    {r.rounded === null ? "–" : r.rounded}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.result}
                    {r.points !== null &&
                      r.points !== r.rounded &&
                      ` (Ø ${formatPoints(r.points, nf)})`}
                  </span>
                </span>
              </header>

              {r.subject === "sport" ? (
                <div className="bg-card px-4 py-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t.sportGrades} · 100 %
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {oral
                      .filter((g) => g.subject === "sport")
                      .sort((a, b) => a.slot - b.slot)
                      .map((g, i) => (
                        <li key={g.slot} className="flex items-center gap-3">
                          <span className="min-w-0 flex-1 text-sm">
                            <span className="block font-medium">
                              {fill(t.gradeN, { n: i + 1 })}
                            </span>
                            {g.label && (
                              <span className="block truncate text-xs text-muted-foreground">
                                {g.label}
                              </span>
                            )}
                          </span>
                          <PointsPicker
                            value={g.points}
                            label={fill(t.pointsOf, {
                              name: `${SUBJECTS.sport.label[locale]} ${fill(t.gradeN, { n: i + 1 })}`,
                            })}
                            onChange={(p) => saveOral("sport", g.slot, p)}
                          />
                        </li>
                      ))}
                  </ul>
                  <AddButton
                    label={t.addGrade}
                    onClick={() => setSheet({ kind: "sport" })}
                  />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t.sportNote}
                  </p>
                </div>
              ) : (
                <div className="grid gap-px bg-border sm:grid-cols-[1.4fr_1fr]">
                  <div className="bg-card px-4 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.written} · 50 %
                    </p>
                    {subjectExams.length === 0 ? (
                      <p className="py-1 text-sm text-muted-foreground">
                        {t.noExamsSubject}
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-1.5">
                        {subjectExams.map((e) => {
                          const value =
                            examGrades.find((g) => g.exam_id === e.id)
                              ?.points ?? null;
                          const future = today !== null && e.exam_date > today;
                          return (
                            <li key={e.id} className="flex items-center gap-3">
                              <span className="min-w-0 flex-1 text-sm">
                                <span className="block truncate font-medium">
                                  {formatDate(e.exam_date, locale, {
                                    day: "numeric",
                                    month: "short",
                                  })}
                                  {e.title && (
                                    <span className="font-normal text-muted-foreground">
                                      {" "}
                                      · {e.title}
                                    </span>
                                  )}
                                </span>
                                {e.periods && (
                                  <span className="text-xs text-muted-foreground">
                                    {fill(dict.exams.lessons, {
                                      p: formatPeriods(e.periods),
                                    })}
                                  </span>
                                )}
                              </span>
                              {future ? (
                                <span className="rounded-lg border border-dashed px-2.5 py-1.5 text-xs text-muted-foreground">
                                  {t.upcoming}
                                </span>
                              ) : (
                                <PointsPicker
                                  value={value}
                                  label={fill(t.pointsOf, {
                                    name: `${SUBJECTS[r.subject].label[locale]} ${formatDate(e.exam_date, locale, { day: "numeric", month: "short" })}`,
                                  })}
                                  onChange={(p) => saveExam(e.id, p)}
                                />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                  <div className="bg-card px-4 py-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {t.oral} · 50 %
                    </p>
                    <ul className="flex flex-col gap-1.5">
                      {([1, 2] as const).map((slot) => (
                        <li key={slot} className="flex items-center gap-3">
                          <span className="flex-1 text-sm font-medium">
                            {fill(t.oralSlot, { n: slot })}
                          </span>
                          <PointsPicker
                            value={
                              oral.find(
                                (g) =>
                                  g.subject === r.subject && g.slot === slot,
                              )?.points ?? null
                            }
                            label={fill(t.pointsOf, {
                              name: `${SUBJECTS[r.subject].label[locale]} ${fill(t.oralSlot, { n: slot })}`,
                            })}
                            onChange={(p) => saveOral(r.subject, slot, p)}
                          />
                        </li>
                      ))}
                      {tests
                        .filter((x) => x.subject === r.subject)
                        .map((x) => (
                          <li key={x.id}>
                            <button
                              type="button"
                              onClick={() =>
                                setSheet({
                                  kind: "test",
                                  subject: r.subject,
                                  test: x,
                                })
                              }
                              className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-1 text-start transition hover:bg-muted/60"
                            >
                              <span className="min-w-0 flex-1 text-sm">
                                <span className="flex flex-wrap items-center gap-1.5 font-medium">
                                  <span className="truncate">
                                    {x.title
                                      ? `${t.testLabel}: ${x.title}`
                                      : t.testLabel}
                                  </span>
                                  <span className="rounded-md bg-[color-mix(in_srgb,var(--c-amber)_16%,transparent)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--c-amber)]">
                                    {x.weight} %
                                  </span>
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                  {fill(t.testCounts, { w: x.weight })}
                                </span>
                              </span>
                              <span className="flex h-12 w-[5.5rem] items-center justify-center gap-1.5 rounded-xl bg-[color-mix(in_srgb,var(--subject)_14%,transparent)] text-xl font-bold tabular-nums">
                                {x.points}
                                <span className="text-sm font-medium text-muted-foreground">
                                  {t.points}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                    </ul>
                    <AddButton
                      label={t.addTest}
                      onClick={() =>
                        setSheet({ kind: "test", subject: r.subject })
                      }
                    />
                  </div>
                </div>
              )}

              {(r.written !== null || r.oral !== null) && (
                <p className="border-t px-4 py-2 text-xs text-muted-foreground">
                  {[
                    r.written !== null
                      ? fill(t.writtenAvg, { p: formatPoints(r.written, nf) })
                      : "",
                    r.oral !== null && r.subject !== "sport"
                      ? fill(t.oralAvg, { p: formatPoints(r.oral, nf) }) +
                        (tests.some((x) => x.subject === r.subject)
                          ? ` (${fill(t.testsShare, {
                              w: Math.min(
                                100,
                                tests
                                  .filter((x) => x.subject === r.subject)
                                  .reduce((s, x) => s + x.weight, 0),
                              ),
                            })})`
                          : "")
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {sheet && sheetSubject && (
        <GradeSheet
          state={sheet}
          oralPoints={
            sheet.kind === "test"
              ? oral
                  .filter((g) => g.subject === sheetSubject)
                  .map((g) => g.points)
              : []
          }
          otherTests={
            sheet.kind === "test"
              ? tests.filter(
                  (x) => x.subject === sheetSubject && x.id !== sheet.test?.id,
                )
              : []
          }
          onClose={() => setSheet(null)}
          onSaveTest={(input) => saveTest(sheetSubject, input)}
          onDeleteTest={removeTest}
          onSaveSport={addSportGrade}
        />
      )}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm font-semibold text-muted-foreground transition hover:border-[var(--subject)] hover:text-foreground"
    >
      <Plus size={16} />
      {label}
    </button>
  );
}

/**
 * Type the points (0–15). Saves when you leave the field or press Enter;
 * empty clears it; anything else outside 0–15 is refused and reset.
 */
function PointsPicker({
  value,
  label,
  onChange,
}: {
  value: number | null;
  label: string;
  onChange: (p: number | null) => void;
}) {
  const { dict } = useI18n();
  const [draft, setDraft] = useState(value === null ? "" : String(value));
  const [bad, setBad] = useState(false);
  useEffect(() => setDraft(value === null ? "" : String(value)), [value]);

  function commit() {
    const text = draft.trim();
    if (text === "") {
      if (value !== null) onChange(null);
      return;
    }
    const n = Number(text);
    if (!Number.isInteger(n) || n < 0 || n > 15) {
      setBad(true);
      toast(dict.grades.range, "error");
      setDraft(value === null ? "" : String(value));
      setTimeout(() => setBad(false), 600);
      return;
    }
    if (n !== value) onChange(n);
  }

  return (
    <label
      className={cn(
        "relative flex items-center",
        bad && "animate-[shake_0.3s]",
      )}
    >
      <span className="sr-only">{label}</span>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={2}
        value={draft}
        placeholder="–"
        onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
        onBlur={commit}
        onKeyDown={(e) =>
          e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()
        }
        aria-invalid={bad || undefined}
        className={cn(
          "h-12 w-[5.5rem] rounded-xl border-2 bg-background pe-8 ps-3 text-center text-xl font-bold tabular-nums outline-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/60 focus:border-[var(--c-amber)]",
          value !== null &&
            "border-transparent bg-[color-mix(in_srgb,var(--subject)_14%,transparent)]",
          bad && "border-destructive",
        )}
      />
      <span className="pointer-events-none absolute end-3 text-sm font-medium text-muted-foreground">
        {dict.grades.points}
      </span>
    </label>
  );
}
