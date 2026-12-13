"use client";

import { isMissingTable } from "@/components/setup-notice";
import { dataChanged } from "@/lib/data";
import type { SchoolExam } from "@/lib/exams";
import { ncFromPoints } from "@/lib/grades";
import { loadSchoolExams } from "@/lib/loaders";
import type { SubjectId } from "@/lib/subjects";
import { createClient } from "@/lib/supabase/client";

/** Your result (0–15 points) for one exam of the school's plan. */
export type ExamGrade = { exam_id: string; points: number };
/** An oral grade (mündliche Note): slot 1–2, in Sport as many as you like (with an optional name). */
export type OralGrade = {
  subject: SubjectId;
  slot: number;
  points: number;
  label?: string | null;
};
/** A test that counts toward the oral grade with a chosen weight (percent of the oral grade). */
export type OralTest = {
  id: string;
  subject: SubjectId;
  title: string | null;
  points: number;
  weight: number;
};

export type SubjectResult = {
  subject: SubjectId;
  /** average of the written exams, or null */
  written: number | null;
  /** average of the oral grades, or null */
  oral: number | null;
  /** half written + half oral (or whichever part exists) */
  points: number | null;
  /** the subject's grade as it goes into the NC: points rounded to whole points (12,5 → 13) */
  rounded: number | null;
};

/** School rounding to whole points: .5 goes up. Small epsilon against float noise. */
export const roundPoints = (p: number) => Math.round(p + 1e-9);

const avg = (xs: number[]) =>
  xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;

/**
 * The oral part: tests count with their weight (percent), the normal oral grades share the rest.
 * Weights above 100 % together are scaled down to 100 %; only tests → their weighted average.
 */
export function oralPart(
  grades: number[],
  tests: { points: number; weight: number }[],
) {
  const a = avg(grades);
  const w = tests.reduce((s, x) => s + x.weight, 0);
  if (!w) return a;
  const testAvg = tests.reduce((s, x) => s + x.points * x.weight, 0) / w;
  if (a === null) return testAvg;
  const share = Math.min(w, 100) / 100;
  return testAvg * share + a * (1 - share);
}

/** Per subject: 50 % written average + 50 % oral average; one part alone if the other is missing. */
export function subjectResults(
  subjects: readonly SubjectId[],
  exams: SchoolExam[],
  examGrades: ExamGrade[],
  oral: OralGrade[],
  tests: OralTest[] = [],
): SubjectResult[] {
  const byExam = new Map(examGrades.map((g) => [g.exam_id, g.points]));
  return subjects.map((subject) => {
    const written = avg(
      exams
        .filter((e) => e.subject === subject && byExam.has(e.id))
        .map((e) => byExam.get(e.id)!),
    );
    const o = oralPart(
      oral.filter((g) => g.subject === subject).map((g) => g.points),
      tests.filter((x) => x.subject === subject),
    );
    const points =
      written === null ? o : o === null ? written : (written + o) / 2;
    return {
      subject,
      written,
      oral: o,
      points,
      rounded: points === null ? null : roundPoints(points),
    };
  });
}

/** NC of the half-year from the rounded subject grades (school sheet: (17 − Ø points) ÷ 3). */
export function ncFromResults(results: SubjectResult[]) {
  const graded = results
    .filter((r) => r.rounded !== null)
    .map((r) => r.rounded!);
  if (graded.length === 0) return null;
  const points = graded.reduce((s, x) => s + x, 0) / graded.length;
  return { nc: ncFromPoints(points), points, subjects: graded.length };
}

/** Everything the grade book needs. `missing` = grades migration not applied yet. */
export async function loadGradeBook(
  subjects: readonly SubjectId[],
  semester: string,
) {
  const supabase = createClient();
  const [exams, eg, og, ot] = await Promise.all([
    loadSchoolExams(subjects, { all: true }),
    supabase.from("exam_grades").select("exam_id, points"),
    supabase
      .from("oral_grades")
      .select("subject, slot, points, label")
      .eq("semester", semester),
    supabase
      .from("oral_tests")
      .select("id, subject, title, points, weight")
      .eq("semester", semester)
      .order("created_at"),
  ]);
  const missing = isMissingTable(eg.error) || isMissingTable(og.error);
  if (!missing && (eg.error || og.error)) throw eg.error ?? og.error;
  return {
    exams,
    examGrades: missing ? [] : (eg.data as ExamGrade[]),
    oral: missing ? [] : (og.data as OralGrade[]),
    // tests: an older database without the table simply has none
    tests: missing || ot.error ? [] : (ot.data as OralTest[]),
    missing,
  };
}

const valid = (p: number | null) =>
  p === null || (Number.isInteger(p) && p >= 0 && p <= 15);

/** Set (or clear with null) your result for an exam. */
export async function setExamGrade(examId: string, points: number | null) {
  if (!valid(points)) return false;
  const supabase = createClient();
  const { error } =
    points === null
      ? await supabase.from("exam_grades").delete().eq("exam_id", examId)
      : await supabase
          .from("exam_grades")
          .upsert(
            { exam_id: examId, points, updated_at: new Date().toISOString() },
            { onConflict: "user_id,exam_id" },
          );
  if (!error) dataChanged();
  return !error;
}

/** Set (or clear with null) an oral grade (slot 1–2; Sport 1–60, with an optional name). */
export async function setOralGrade(
  semester: string,
  subject: SubjectId,
  slot: number,
  points: number | null,
  label?: string | null,
) {
  if (!valid(points)) return false;
  const supabase = createClient();
  const { error } =
    points === null
      ? await supabase
          .from("oral_grades")
          .delete()
          .eq("semester", semester)
          .eq("subject", subject)
          .eq("slot", slot)
      : await supabase
          .from("oral_grades")
          .upsert(
            {
              semester,
              subject,
              slot,
              points,
              ...(label !== undefined ? { label } : {}),
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,semester,subject,slot" },
          );
  if (!error) dataChanged();
  return !error;
}

/** Add a test (returns it with its id) or change one. */
export async function saveOralTest(
  semester: string,
  test: Omit<OralTest, "id"> & { id?: string },
) {
  if (
    !valid(test.points) ||
    !Number.isInteger(test.weight) ||
    test.weight < 1 ||
    test.weight > 100
  )
    return null;
  const row = {
    semester,
    subject: test.subject,
    title: test.title?.trim() || null,
    points: test.points,
    weight: test.weight,
    updated_at: new Date().toISOString(),
  };
  const supabase = createClient();
  const { data, error } = test.id
    ? await supabase
        .from("oral_tests")
        .update(row)
        .eq("id", test.id)
        .select("id, subject, title, points, weight")
        .single()
    : await supabase
        .from("oral_tests")
        .insert(row)
        .select("id, subject, title, points, weight")
        .single();
  if (error) return null;
  dataChanged();
  return data as OralTest;
}

export async function deleteOralTest(id: string) {
  const { error } = await createClient()
    .from("oral_tests")
    .delete()
    .eq("id", id);
  if (!error) dataChanged();
  return !error;
}

/** "12,5" / "12.5" points with one decimal (whole numbers without). */
export function formatPoints(points: number, intlLocale: string) {
  return new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 }).format(
    points,
  );
}
