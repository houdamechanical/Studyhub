"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { isMyExam } from "@/lib/exams";
import { useI18n } from "@/lib/i18n/client";
import { loadSchoolExams } from "@/lib/loaders";
import { PERIODS } from "@/lib/timetable";
import type { Locale } from "@/lib/i18n/config";

/**
 * One-time announcement popup. It shows once per device when someone opens
 * Study Hub, until `until`. For a new announcement, change `id` (so everyone
 * sees it again) and the text.
 */
const ANNOUNCEMENT = {
  id: "2026-12-exams-done",
  until: "2026-12-31",
  emoji: "🎉",
  title: {
    de: "Geschafft!",
    en: "You did it!",
    ar: "أحسنتم!",
  },
  // With the student's name; {name} is replaced.
  titleName: {
    de: "Geschafft, {name}!",
    en: "You did it, {name}!",
    ar: "أحسنت يا {name}!",
  },
  tapHint: {
    de: "Tippe irgendwo für mehr Konfetti",
    en: "Tap anywhere for more confetti",
    ar: "اضغط في أي مكان لمزيد من القصاصات",
  },
  text: {
    de: "Die Klausuren sind vorbei. Herzlichen Glückwunsch an alle – ihr habt richtig viel gelernt und hart gearbeitet. Jetzt erst mal durchatmen, ihr habt euch die Pause verdient!",
    en: "Exams are over. Congratulations, everyone – you studied a lot and worked hard. Take a breath now, you've earned the break!",
    ar: "انتهت الامتحانات. تهانينا للجميع – لقد درستم كثيرًا واجتهدتم. خذوا نفسًا الآن، فأنتم تستحقون هذه الاستراحة!",
  },
  sign: {
    de: "Von Mahmoud (eurem Creator), Shafei & Yasmine",
    en: "From Mahmoud (your creator), Shafei & Yasmine",
    ar: "من محمود (صانع Study Hub) وشافعي وياسمين",
  },
  button: {
    de: "Danke!",
    en: "Thanks!",
    ar: "شكرًا!",
  },
} satisfies {
  id: string;
  until: string;
  emoji: string;
  title: Record<Locale, string>;
  titleName: Record<Locale, string>;
  tapHint: Record<Locale, string>;
  text: Record<Locale, string>;
  sign: Record<Locale, string>;
  button: Record<Locale, string>;
};

const KEY = "studyhub:announcement-seen";

/**
 * Wait until the student's exams are over. Arabic students wait for the
 * Arabic exam in the Klausurplan. Classes with a fixed end are listed here
 * (school time, UTC+2). 11d: Art, then English on Tue 15 Dec, period 3 (ends 9:50).
 */
/** The Arabic exam (Sun 13 Dec, periods 6–8 like the other Arabic exams). */
const ARABIC_EXAM = { date: "2026-12-13", periods: "6-8" };

const CLASS_RELEASE: Record<string, string> = {
  "11d": "2026-12-15T09:50:00+02:00",
};

/** When the exam ends: its date + the end of its last period ("6-8" → end of period 8), school time. */
function examEnd(date: string, periods: string): Date {
  const last = Number(periods.match(/(\d+)\s*$/)?.[1] ?? PERIODS.length);
  const end = PERIODS[Math.min(Math.max(last, 1), PERIODS.length) - 1][1];
  const [h, m] = end.split(":");
  return new Date(`${date}T${h.padStart(2, "0")}:${m}:00+02:00`);
}
const CONFETTI = [
  "#f97316",
  "#facc15",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];
// Pseudo-random but stable per piece, so the server and client render the same.
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function Announcement() {
  const { locale } = useI18n();
  const { nickname, subjects, artTeacher, schoolClass } = useAuth();
  const [open, setOpen] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>(
    [],
  );
  const burstId = useRef(0);

  const fire = useCallback((x: number, y: number) => {
    const id = ++burstId.current;
    setBursts((b) => [...b.slice(-7), { id, x, y }]);
    window.setTimeout(
      () => setBursts((b) => b.filter((p) => p.id !== id)),
      1400,
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const today = new Date().toISOString().slice(0, 10);
        if (
          today > ANNOUNCEMENT.until ||
          localStorage.getItem(KEY) === ANNOUNCEMENT.id
        )
          return;
        // Only 3 exams are left: Arabic (everyone who takes it) and Art + English
        // for 11d. Everyone else is done and sees it right away.
        const fixed = schoolClass
          ? CLASS_RELEASE[schoolClass.toLowerCase()]
          : undefined;
        let releaseAt: Date | null = fixed ? new Date(fixed) : null;
        if (subjects.includes("arabisch")) {
          const fixedArabic = examEnd(ARABIC_EXAM.date, ARABIC_EXAM.periods);
          if (!releaseAt || fixedArabic > releaseAt) releaseAt = fixedArabic;
          const arabic = await loadSchoolExams(subjects, {
            subject: "arabisch",
          }).catch(() => []);
          for (const e of arabic.filter((x) =>
            isMyExam(x, artTeacher, schoolClass),
          )) {
            const end = examEnd(e.exam_date, e.periods);
            if (!releaseAt || end > releaseAt) releaseAt = end;
          }
        }
        if (!cancelled && (!releaseAt || Date.now() >= releaseAt.getTime()))
          setOpen(true);
      } catch {
        // No storage (private mode): don't show it on every visit.
      }
    })();
    return () => {
      cancelled = true;
    };
    // subjects is a new array each render: compare by content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects.join(","), artTeacher, schoolClass]);

  const close = useCallback(() => {
    try {
      localStorage.setItem(KEY, ANNOUNCEMENT.id);
    } catch {}
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      data-announcement=""
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-title"
    >
      <div
        aria-hidden
        onPointerDown={(e) => fire(e.clientX, e.clientY)}
        className="dialog-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
      />
      <div
        className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
        aria-hidden
      >
        {bursts.map((b) => (
          <div key={b.id} className="tap-burst" style={{ left: b.x, top: b.y }}>
            {Array.from({ length: 26 }, (_, i) => (
              <span
                key={i}
                className={i % 3 === 0 ? "round" : ""}
                style={
                  {
                    "--a": `${(360 / 26) * i + rnd(b.id * 31 + i, 14) * 12}deg`,
                    "--r": `${70 + Math.floor(rnd(b.id * 31 + i, 15) * 110)}px`,
                    "--spin": `${Math.floor(rnd(b.id * 31 + i, 16) * 720 + 180)}deg`,
                    background: CONFETTI[(i + b.id) % CONFETTI.length],
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>
      <div
        className="celebrate pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden
      >
        {[
          { x: 22, y: 26, d: 200 },
          { x: 78, y: 20, d: 700 },
          { x: 50, y: 14, d: 1200 },
          { x: 30, y: 40, d: 1700 },
          { x: 70, y: 38, d: 2200 },
        ].map((f, k) => (
          <div
            key={`f${k}`}
            className="burst"
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
          >
            {Array.from({ length: 14 }, (_, i) => (
              <span
                key={i}
                style={
                  {
                    "--a": `${(360 / 14) * i}deg`,
                    background: CONFETTI[(i + k) % CONFETTI.length],
                    animationDelay: `${f.d}ms`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ))}
        {[0, 1].map((side) =>
          Array.from({ length: 40 }, (_, i) => (
            <span
              key={`c${side}-${i}`}
              className={`cannon ${side ? "right" : "left"} ${i % 3 === 0 ? "round" : ""}`}
              style={
                {
                  background: CONFETTI[(i + side * 3) % CONFETTI.length],
                  animationDelay: `${150 + Math.floor(rnd(i + side * 50, 6) * 350)}ms`,
                  "--dx": `${(side ? -1 : 1) * Math.floor(20 + rnd(i + side * 50, 7) * 55)}vw`,
                  "--dy": `${-Math.floor(45 + rnd(i + side * 50, 8) * 45)}vh`,
                  "--spin": `${Math.floor(rnd(i + side * 50, 9) * 1080 + 360)}deg`,
                } as React.CSSProperties
              }
            />
          )),
        )}
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={`e${i}`}
            className="float-emoji"
            style={{
              left: `${4 + rnd(i, 10) * 92}%`,
              animationDelay: `${600 + Math.floor(rnd(i, 11) * 3500)}ms`,
              animationDuration: `${4200 + Math.floor(rnd(i, 12) * 2500)}ms`,
              fontSize: `${22 + Math.floor(rnd(i, 13) * 22)}px`,
            }}
          >
            {["🎓", "📚", "✨", "🥳", "⭐", "🎉", "💯"][i % 7]}
          </span>
        ))}
        {Array.from({ length: 90 }, (_, i) => (
          <span
            key={i}
            className={`piece ${i % 3 === 0 ? "round" : i % 3 === 1 ? "strip" : ""}`}
            style={
              {
                left: `${rnd(i, 1) * 100}%`,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${Math.floor(rnd(i, 2) * 2600)}ms`,
                animationDuration: `${2600 + Math.floor(rnd(i, 3) * 2200)}ms`,
                "--drift": `${Math.floor(rnd(i, 4) * 160 - 80)}px`,
                "--spin": `${Math.floor(rnd(i, 5) * 900 + 360)}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="celebrate-panel celebrate-glow relative w-full max-w-md rounded-t-2xl p-[3px] sm:rounded-2xl">
        <div
          onPointerDown={(e) => {
            if (!(e.target as HTMLElement).closest("button"))
              fire(e.clientX, e.clientY);
          }}
          className="relative overflow-hidden rounded-t-[14px] bg-card px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 text-center shadow-2xl sm:rounded-[14px] sm:pb-6"
        >
          <button
            type="button"
            onClick={close}
            aria-label={ANNOUNCEMENT.button[locale]}
            className="press absolute end-3 top-3 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X size={18} />
          </button>
          <div className="relative">
            <div
              className="celebrate-emoji mx-auto mb-3 text-7xl leading-none"
              aria-hidden
            >
              {ANNOUNCEMENT.emoji}
            </div>
            <h2
              id="announcement-title"
              className="celebrate-title font-display text-4xl font-bold"
            >
              {nickname
                ? ANNOUNCEMENT.titleName[locale].replace("{name}", nickname)
                : ANNOUNCEMENT.title[locale]}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              {ANNOUNCEMENT.text[locale]}
            </p>
            <p className="mt-3 text-sm font-semibold">
              {ANNOUNCEMENT.sign[locale]}
            </p>
            <button
              type="button"
              onClick={close}
              className="press mt-6 h-11 w-full rounded-full bg-primary px-6 font-semibold text-primary-foreground"
            >
              {ANNOUNCEMENT.button[locale]}
            </button>
            <p className="tap-hint mt-3 text-xs text-muted-foreground">
              👆 {ANNOUNCEMENT.tapHint[locale]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
