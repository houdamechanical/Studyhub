"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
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
  text: {
    de: "Die Klausuren sind vorbei. Herzlichen Glückwunsch an alle – ihr habt richtig viel gelernt und hart gearbeitet. Jetzt erst mal durchatmen, ihr habt euch die Pause verdient!",
    en: "Exams are over. Congratulations, everyone – you studied a lot and worked hard. Take a breath now, you've earned the break!",
    ar: "انتهت الامتحانات. تهانينا للجميع – لقد درستم كثيرًا واجتهدتم. خذوا نفسًا الآن، فأنتم تستحقون هذه الاستراحة!",
  },
  sign: {
    de: "– Mahmoud & Shafei",
    en: "– Mahmoud & Shafei",
    ar: "– محمود وشافعي",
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
  text: Record<Locale, string>;
  sign: Record<Locale, string>;
  button: Record<Locale, string>;
};

const KEY = "studyhub:announcement-seen";
const CONFETTI = ["#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];

export function Announcement() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      if (today <= ANNOUNCEMENT.until && localStorage.getItem(KEY) !== ANNOUNCEMENT.id) setOpen(true);
    } catch {
      // No storage (private mode): don't show it on every visit.
    }
  }, []);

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
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="announcement-title">
      <button type="button" aria-label={ANNOUNCEMENT.button[locale]} onClick={close} className="dialog-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="dialog-panel relative w-full max-w-md overflow-hidden rounded-t-2xl border bg-card px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 text-center shadow-2xl sm:rounded-2xl sm:pb-6">
        <div className="confetti pointer-events-none absolute inset-x-0 top-0 h-40" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => (
            <span
              key={i}
              style={{
                insetInlineStart: `${(i * 41) % 100}%`,
                background: CONFETTI[i % CONFETTI.length],
                animationDelay: `${(i % 8) * 90}ms`,
                animationDuration: `${1300 + (i % 5) * 180}ms`,
              }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={ANNOUNCEMENT.button[locale]}
          className="press absolute end-3 top-3 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X size={18} />
        </button>
        <div className="relative">
          <div className="mx-auto mb-3 text-6xl leading-none" aria-hidden>
            {ANNOUNCEMENT.emoji}
          </div>
          <h2 id="announcement-title" className="font-display text-2xl font-semibold">
            {ANNOUNCEMENT.title[locale]}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{ANNOUNCEMENT.text[locale]}</p>
          <p className="mt-3 text-sm font-semibold">{ANNOUNCEMENT.sign[locale]}</p>
          <button type="button" onClick={close} className="press mt-6 h-11 w-full rounded-full bg-primary px-6 font-semibold text-primary-foreground">
            {ANNOUNCEMENT.button[locale]}
          </button>
        </div>
      </div>
    </div>
  );
}
