import type { SubjectId } from "@/lib/subjects";

/** One exam from the school's plan (the same for everyone; see school_exams). */
export type SchoolExam = {
  id: string;
  subject: SubjectId;
  exam_date: string; // YYYY-MM-DD
  /** School lessons, e.g. "1-2" */
  periods: string;
  /** Only some classes, e.g. "11a-11c" ("" = the whole grade) */
  classes: string;
  /** Group or extra info, e.g. a teacher's short name */
  title: string;
};

/** Art teachers (short names as written in the Klausurplan). */
export const ART_TEACHERS = ["kng", "mcm"] as const;
export type ArtTeacher = (typeof ART_TEACHERS)[number];
export const ART_TEACHER_NAMES: Record<ArtTeacher, string> = { kng: "Kangas", mcm: "McCombie" };
export const isArtTeacher = (v: unknown): v is ArtTeacher => (ART_TEACHERS as readonly unknown[]).includes(v);
/** Classes whose Art course always has the same teacher (no need to ask). */
const CLASS_ART_TEACHER: Record<string, ArtTeacher> = { "11d": "mcm" };
export const fixedArtTeacher = (schoolClass: string | null | undefined): ArtTeacher | null =>
  (schoolClass && CLASS_ART_TEACHER[schoolClass.toLowerCase()]) || null;

/** The signed-in student's Art teacher (set by AuthGate; null = none / not Art). */
let myArtTeacher: ArtTeacher | null = null;
export function setMyArtTeacher(t: ArtTeacher | null) {
  myArtTeacher = t;
}

/** The signed-in student's class, e.g. "11b" (set by AuthGate; null = not chosen → see all). */
let myClass: string | null = null;
export function setMyClass(c: string | null) {
  myClass = c;
}

/**
 * Which classes an exam is for, from the plan's text: "" = the whole grade,
 * "11d", "11a-11c" (a range), or lists like "11a, 11b" / "11a/11b".
 * Returns null for "everyone".
 */
export function examClasses(text: string): Set<string> | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  const out = new Set<string>();
  for (const m of t.matchAll(/(\d{1,2})([a-z])\s*[-–]\s*(?:\d{1,2})?([a-z])/g)) {
    const [, grade, from, to] = m;
    for (let c = from.charCodeAt(0); c <= to.charCodeAt(0); c++) out.add(grade + String.fromCharCode(c));
  }
  for (const m of t.replace(/(\d{1,2})([a-z])\s*[-–]\s*(?:\d{1,2})?([a-z])/g, " ").matchAll(/(\d{1,2})([a-z])/g)) out.add(m[1] + m[2]);
  return out.size ? out : null;
}

/**
 * Is this exam one of mine?
 * - Exams for only some classes count only for students in those classes.
 * - An Art exam labelled with a teacher only counts for that teacher's students.
 */
export function isMyExam(
  e: Pick<SchoolExam, "subject" | "title"> & Partial<Pick<SchoolExam, "classes">>,
  teacher: ArtTeacher | null = myArtTeacher,
  schoolClass: string | null = myClass,
) {
  const only = examClasses(e.classes ?? "");
  if (only && schoolClass && !only.has(schoolClass.toLowerCase())) return false;
  if (e.subject !== "kunst") return true;
  const label = e.title.trim().toLowerCase();
  if (!isArtTeacher(label)) return true; // no teacher on it: everyone in Art
  return label === teacher;
}

export function sortByDate<T extends Pick<SchoolExam, "exam_date">>(list: T[], dir: 1 | -1 = 1) {
  return [...list].sort((a, b) => dir * a.exam_date.localeCompare(b.exam_date));
}

/** "1-2" → "1–2" */
export const formatPeriods = (p: string) => p.replace("-", "–");

/** Date of the school's Klausurplan version in school_exams (shown as "updated …"). */
export const EXAM_PLAN_UPDATED = "2026-08-30";
