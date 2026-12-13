"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { intlLocale } from "@/lib/format";
import { formatPoints, oralPart, type OralTest } from "@/lib/gradebook";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/dictionaries";
import { SUBJECTS, type SubjectId } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const WEIGHTS = [10, 20, 25, 33, 50];

export type SheetState =
  | { kind: "test"; subject: SubjectId; test?: OralTest }
  | { kind: "sport" }
  | null;

/**
 * Bottom sheet to add/edit a test (points + how much it counts toward the oral grade)
 * or to add a Sport grade (points + optional name).
 */
export function GradeSheet({
  state,
  oralPoints,
  otherTests,
  onClose,
  onSaveTest,
  onDeleteTest,
  onSaveSport,
}: {
  state: NonNullable<SheetState>;
  /** the subject's normal oral grades (for the preview) */
  oralPoints: number[];
  /** the subject's other tests (for the preview) */
  otherTests: OralTest[];
  onClose: () => void;
  onSaveTest: (t: {
    id?: string;
    title: string;
    points: number;
    weight: number;
  }) => Promise<boolean>;
  onDeleteTest: (id: string) => Promise<boolean>;
  onSaveSport: (label: string, points: number) => Promise<boolean>;
}) {
  const { dict, locale } = useI18n();
  const t = dict.grades;
  const nf = intlLocale(locale);
  const editing = state.kind === "test" ? state.test : undefined;
  const [title, setTitle] = useState(editing?.title ?? "");
  const [points, setPoints] = useState<number | null>(editing?.points ?? null);
  const [weight, setWeight] = useState<number>(editing?.weight ?? 25);
  const [custom, setCustom] = useState(
    editing ? !WEIGHTS.includes(editing.weight) : false,
  );
  const [busy, setBusy] = useState(false);

  const isTest = state.kind === "test";
  const heading = isTest
    ? fill(t.testIn, { s: SUBJECTS[state.subject].label[locale] })
    : t.sportGradeIn;
  const weightOk = Number.isInteger(weight) && weight >= 1 && weight <= 100;

  const before = oralPart(oralPoints, otherTests);
  const after =
    points === null || !weightOk
      ? null
      : oralPart(oralPoints, [...otherTests, { points, weight }]);
  const totalWeight =
    otherTests.reduce((s, x) => s + x.weight, 0) + (weightOk ? weight : 0);
  const fmt = (p: number | null) => (p === null ? "–" : formatPoints(p, nf));

  async function save() {
    if (points === null || (isTest && !weightOk)) return;
    setBusy(true);
    const ok = isTest
      ? await onSaveTest({ id: editing?.id, title, points, weight })
      : await onSaveSport(title, points);
    setBusy(false);
    if (ok) onClose();
  }

  async function remove() {
    if (!editing) return;
    setBusy(true);
    const ok = await onDeleteTest(editing.id);
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-sheet-title"
    >
      <button
        type="button"
        aria-label={t.cancel}
        onClick={onClose}
        className="absolute inset-0 bg-black/45 animate-in fade-in duration-200"
      />
      <div className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[2rem] border bg-card px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl animate-in slide-in-from-bottom-8 duration-300 sm:rounded-[2rem] sm:pb-5">
        <div
          aria-hidden
          className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-muted sm:hidden"
        />
        <h2
          id="grade-sheet-title"
          className="font-display text-2xl font-bold tracking-tight"
        >
          {heading}
        </h2>

        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {isTest ? t.testName : t.gradeName}
          </span>
          <input
            value={title}
            maxLength={isTest ? 60 : 40}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isTest ? t.testNamePlaceholder : t.gradeNamePlaceholder
            }
            className="mt-1.5 h-12 w-full rounded-xl border-2 bg-background px-3.5 text-base outline-none focus:border-[var(--c-amber)]"
          />
        </label>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t.testPoints}
        </p>
        <div
          className="mt-1.5 grid grid-cols-8 gap-1.5"
          role="radiogroup"
          aria-label={t.testPoints}
        >
          {Array.from({ length: 16 }, (_, p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={points === p}
              onClick={() => setPoints(p)}
              className={cn(
                "h-10 rounded-lg text-sm font-semibold tabular-nums transition-colors",
                points === p
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/70",
              )}
            >
              {p}
            </button>
          ))}
        </div>

        {isTest && (
          <>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t.testWeight}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  aria-pressed={!custom && weight === w}
                  onClick={() => {
                    setCustom(false);
                    setWeight(w);
                  }}
                  className={cn(
                    "h-10 rounded-full px-4 text-sm font-semibold transition-colors",
                    !custom && weight === w
                      ? "bg-foreground text-background"
                      : "bg-muted hover:bg-muted/70",
                  )}
                >
                  {w} %
                </button>
              ))}
              {custom ? (
                <label className="flex h-10 items-center gap-1 rounded-full bg-foreground px-3 text-sm font-semibold text-background">
                  <input
                    autoFocus
                    inputMode="numeric"
                    value={Number.isFinite(weight) ? String(weight) : ""}
                    onChange={(e) =>
                      setWeight(
                        Number(
                          e.target.value.replace(/[^0-9]/g, "").slice(0, 3),
                        ),
                      )
                    }
                    aria-label={t.custom}
                    className="w-10 bg-transparent text-center outline-none"
                  />
                  %
                </label>
              ) : (
                <button
                  type="button"
                  onClick={() => setCustom(true)}
                  className="h-10 rounded-full bg-muted px-4 text-sm font-semibold hover:bg-muted/70"
                >
                  {t.custom} …
                </button>
              )}
            </div>

            {after !== null && (
              <p className="mt-4 rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed">
                {fill(t.testPreview, { a: fmt(before), b: fmt(after) })}
                <br />
                <span className="text-muted-foreground">
                  {oralPoints.length === 0
                    ? t.testPreviewOnly
                    : otherTests.length === 0 && totalWeight <= 100
                      ? fill(t.testPreviewHow, { r: 100 - weight, w: weight })
                      : null}
                </span>
                {totalWeight > 100 && (
                  <span className="mt-1 block text-[var(--c-amber)]">
                    {t.testOver}
                  </span>
                )}
              </p>
            )}
          </>
        )}

        <Button
          size="lg"
          className="mt-4 h-12 w-full rounded-xl text-base"
          disabled={busy || points === null || (isTest && !weightOk)}
          onClick={save}
        >
          {isTest ? t.saveTest : t.saveGrade}
        </Button>
        {editing && (
          <Button
            variant="ghost"
            className="mt-1 w-full text-destructive"
            disabled={busy}
            onClick={remove}
          >
            <Trash2 />
            {t.deleteTest}
          </Button>
        )}
      </div>
    </div>
  );
}
