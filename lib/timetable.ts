import type { ArtTeacher } from "@/lib/exams";
import type { SubjectId } from "@/lib/subjects";

/**
 * Class timetables (Stundenplan 2026/2027, Untis 29.10.2026).
 * Week: Sunday–Thursday. Each lesson is "Fach:Lehrer:Raum", parallel courses
 * (electives) are separated by "|".
 */
export const PERIODS = [
  ["7:20", "8:05"],
  ["8:05", "8:50"],
  ["9:05", "9:50"],
  ["9:50", "10:35"],
  ["11:05", "11:50"],
  ["11:50", "12:35"],
  ["12:50", "13:35"],
  ["13:45", "14:30"],
  ["14:30", "15:15"],
] as const;

export const DAYS = ["so", "mo", "di", "mi", "do"] as const;
export type Day = (typeof DAYS)[number];

/** Abbreviations on the plan → app subjects (others are shown as written). */
const SUBJECT_OF: Record<string, SubjectId> = {
  M: "math",
  D: "deutsch",
  E: "englisch",
  Ch: "chemie",
  Ph: "physik",
  Bi: "bio",
  Ge: "geschichte",
  Rel: "religion",
  A: "arabisch",
  Ku: "kunst",
  Mu: "musik",
  Sp: "sport",
};

export type Course = { code: string; subject: SubjectId | null; teacher: string; room: string };
export type Lesson = { day: Day; from: number; to: number; courses: Course[] };

// Courses all four classes share (electives across the year).
const PH_BI_1 = "Ph:kln:PhS|Bi:erb:BiL";
const A_ATH = "A:kher:4201|A:khlk:4212|ATh:wal:4203";
const BI_BI_PH_MO = "Bi:erb:4210|Bi:bra:4203|Ph:kln:4201";
const KU_MU = "Ku:kng:4201|Ku:mcm:KuO|Mu:dmr:Muk";
const PH_BI_MI = "Ph:kln:4203|Bi:erb:4210";
const A_A = "A:kher:4201|A:khlk:4212";
const BI_BI_PH_DO = "Bi:erb:BiL|Bi:bra:BiS|Ph:kln:PhL";

// [day, first period, last period, courses]
type Row = [Day, number, number, string];

const RAW: Record<string, Row[]> = {
  "11a": [
    ["so", 1, 2, PH_BI_1], ["so", 3, 4, "D:bdt:4201"], ["so", 5, 5, "E:dsd:4201"], ["so", 6, 7, A_ATH], ["so", 8, 8, "Pf:dsd:4201"],
    ["mo", 1, 2, "Rel:lsk:4201|MRD:alw:4201"], ["mo", 3, 4, "M:ska:4201"], ["mo", 5, 5, BI_BI_PH_MO], ["mo", 6, 7, KU_MU], ["mo", 8, 9, "GeA:nias:4201"],
    ["di", 1, 2, "D:bdt:4201"], ["di", 3, 3, "E:dsd:4201"], ["di", 4, 4, "Pf:dsd:4201"], ["di", 5, 5, "Ge:bdt:4201"], ["di", 6, 7, "Sp:srf:GrSp"],
    ["mi", 1, 2, "M:ska:4201"], ["mi", 3, 3, "Ch:grg:4201"], ["mi", 4, 4, "D:bdt:4201"], ["mi", 5, 5, PH_BI_MI], ["mi", 6, 7, "Ge:bdt:4201"], ["mi", 8, 8, A_A],
    ["do", 1, 2, "Ch:grg:ChL"], ["do", 3, 4, "E:dsd:4201"], ["do", 5, 5, A_A], ["do", 6, 7, BI_BI_PH_DO],
  ],
  "11b": [
    ["so", 1, 2, PH_BI_1], ["so", 3, 3, "E:zei:4203"], ["so", 4, 4, "Ge:wlt:4203"], ["so", 5, 5, "Ch:grg:4203"], ["so", 6, 7, A_ATH], ["so", 8, 8, "D:knt:4203"],
    ["mo", 1, 2, "Rel:stp:4203|MRD:elk:4203"], ["mo", 3, 4, "D:knt:4203"], ["mo", 5, 5, BI_BI_PH_MO], ["mo", 6, 7, KU_MU],
    ["di", 1, 2, "Ge:wlt:4203"], ["di", 3, 4, "D:knt:4203"], ["di", 5, 6, "Pf:grg:4203"], ["di", 7, 7, "E:zei:4203"], ["di", 8, 9, "GeA:nias:4203"],
    ["mi", 1, 2, "E:zei:4203"], ["mi", 3, 4, "Sp:kle:GrH"], ["mi", 5, 5, PH_BI_MI], ["mi", 6, 7, "M:mzk:4203"], ["mi", 8, 8, A_A],
    ["do", 1, 2, "M:mzk:4203"], ["do", 3, 4, "Ch:grg:ChL"], ["do", 5, 5, A_A], ["do", 6, 7, BI_BI_PH_DO],
  ],
  "11c": [
    ["so", 1, 2, PH_BI_1], ["so", 3, 3, "Ch:pts:4210"], ["so", 4, 4, "E:zei:4210"], ["so", 5, 5, "M:mzk:4210"], ["so", 6, 7, A_ATH], ["so", 8, 8, "D:sch:4210"],
    ["mo", 1, 2, "D:sch:4210"], ["mo", 3, 4, "Pf:pts:4210"], ["mo", 5, 5, BI_BI_PH_MO], ["mo", 6, 7, KU_MU],
    ["di", 1, 2, "Sp:mnt:KlSp"], ["di", 3, 4, "D:sch:4210"], ["di", 5, 5, "E:zei:4210"], ["di", 6, 7, "M:mzk:4210"], ["di", 8, 9, "GeA:iman:4210"],
    ["mi", 1, 2, "Rel:stp:4210|MRD:alw:4210"], ["mi", 3, 4, "Ch:pts:ChS"], ["mi", 5, 5, PH_BI_MI], ["mi", 6, 7, "Ge:wlt:4210"], ["mi", 8, 8, A_A],
    ["do", 1, 2, "E:zei:4210"], ["do", 3, 3, "M:mzk:4210"], ["do", 4, 4, "Ge:wlt:4210"], ["do", 5, 5, A_A], ["do", 6, 7, BI_BI_PH_DO],
  ],
  "11d": [
    ["so", 1, 2, PH_BI_1], ["so", 3, 3, "M:mzk:4212"], ["so", 4, 4, "E:pch:4212"], ["so", 5, 5, "D:stp:4212"], ["so", 6, 7, A_ATH], ["so", 8, 8, "Ch:pts:4212"],
    ["mo", 1, 2, "Ch:pts:4212"], ["mo", 3, 4, "Pf:pch:4212"], ["mo", 5, 5, BI_BI_PH_MO], ["mo", 6, 7, "E:pch:4212"], ["mo", 8, 9, "GeA:iman:4212"],
    ["di", 1, 2, "M:mzk:4212"], ["di", 3, 3, "E:pch:4212"], ["di", 4, 5, "D:stp:4212"], ["di", 6, 7, "Ge:pch:4212"],
    ["mi", 1, 2, "Sp:srf:GrSp"], ["mi", 3, 4, "Ku:mcm:KuO"], ["mi", 5, 5, PH_BI_MI], ["mi", 6, 7, "Rel:lsk:4212|MRD:elk:4212"], ["mi", 8, 8, A_A],
    ["do", 1, 2, "D:stp:4212"], ["do", 3, 3, "Ge:pch:4212"], ["do", 4, 4, "M:mzk:4212"], ["do", 5, 5, A_A], ["do", 6, 7, BI_BI_PH_DO],
  ],
};

export const TIMETABLE_CLASSES = Object.keys(RAW);

function parse(rows: Row[]): Lesson[] {
  return rows.map(([day, from, to, text]) => ({
    day,
    from,
    to,
    courses: text.split("|").map((c) => {
      const [code, teacher, room] = c.split(":");
      return { code, subject: SUBJECT_OF[code] ?? null, teacher, room };
    }),
  }));
}

/**
 * Your class's timetable. In blocks with parallel courses only yours are kept
 * (your electives, your art teacher); a block that has none of yours is left out.
 */
export function timetableFor(schoolClass: string | null, subjects: readonly SubjectId[], artTeacher: ArtTeacher | null): Lesson[] | null {
  const rows = schoolClass ? RAW[schoolClass.toLowerCase()] : undefined;
  if (!rows) return null;
  const mine = new Set(subjects);
  return parse(rows)
    .map((l) => {
      if (l.courses.length === 1) return l;
      const courses = l.courses.filter((c) => {
        if (!c.subject) return true;
        if (!mine.has(c.subject)) return false;
        return !(c.subject === "kunst" && artTeacher && c.teacher !== artTeacher);
      });
      // Arabic as a second language (ATh) is only for those without Arabic.
      const kept = mine.has("arabisch") && courses.some((c) => c.subject === "arabisch") ? courses.filter((c) => c.code !== "ATh") : courses;
      return { ...l, courses: kept };
    })
    .filter((l) => l.courses.length > 0);
}

/** Today's column (Fri/Sat → Sunday). */
export function todayIndex(now = new Date()): number {
  const d = now.getDay(); // 0 = Sunday
  return d <= 4 ? d : 0;
}
