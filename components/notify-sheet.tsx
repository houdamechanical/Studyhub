"use client";

import {
  Bell,
  CalendarDays,
  Layers,
  Share,
  Sparkles,
  SquarePlus,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import {
  closeSheet,
  enablePush,
  pushPermission,
  pushSupport,
  sheetClosedRecently,
  syncPush,
} from "@/lib/push";
import { isIPad } from "@/lib/pwa";

type Mode = null | "ask" | "install";

/**
 * First thing after opening the app (once; again after 3 days if closed):
 * "Turn on notifications" – the browser only asks after the tap.
 * On iPhone/iPad in Safari it shows how to add Study Hub to the home screen instead,
 * because push only works there. Also keeps this device's subscription up to date.
 */
export function NotifySheet() {
  const { dict, locale } = useI18n();
  const t = dict.notify;
  const { userId } = useAuth();
  const [mode, setMode] = useState<Mode>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (userId) syncPush(locale, userId);
  }, [locale, userId]);

  useEffect(() => {
    if (sheetClosedRecently()) return;
    const support = pushSupport();
    const want: Mode =
      support === "install"
        ? "install"
        : support === "ok" && pushPermission() === "default"
          ? "ask"
          : null;
    if (!want) return;
    // Wait for the page (and the one-time announcement popup, if it is open) first.
    const timer = window.setInterval(() => {
      if (document.querySelector("[data-announcement]")) return;
      window.clearInterval(timer);
      setMode(want);
    }, 1200);
    return () => window.clearInterval(timer);
  }, []);

  if (!mode) return null;

  const later = () => {
    closeSheet();
    setMode(null);
  };

  async function turnOn() {
    setBusy(true);
    try {
      const result = await enablePush(locale);
      if (result === "granted") toast(t.enabled, "success");
      else if (result === "denied") toast(t.denied, "error");
      if (result !== "granted") closeSheet();
      setMode(null);
    } catch {
      toast(dict.common.error.failed, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="no-print fixed inset-0 z-[55] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notify-title"
    >
      <button
        type="button"
        aria-label={t.later}
        onClick={later}
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-300"
      />
      <div className="relative w-full max-w-md rounded-t-[2rem] border bg-card px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl animate-in slide-in-from-bottom-10 duration-500 sm:rounded-[2rem] sm:pb-6">
        <div
          aria-hidden
          className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-muted sm:hidden"
        />
        <div className="relative mx-auto flex size-[74px] items-center justify-center rounded-[22px] bg-[#17130f] shadow-[0_12px_30px_rgb(23_19_15/0.3)] ring-1 ring-white/10">
          <Bell size={36} color="#f2704a" strokeWidth={2} />
          <span className="absolute -end-1.5 -top-1.5 flex size-[26px] items-center justify-center rounded-full border-[3px] border-card bg-[#f2704a] text-[13px] font-bold text-white">
            5
          </span>
        </div>
        <h2
          id="notify-title"
          className="mt-4 text-center font-display text-[1.75rem] font-extrabold leading-tight tracking-tight"
        >
          {mode === "ask" ? t.title : t.installTitle}
        </h2>
        <p className="mt-2 text-center text-[0.95rem] text-muted-foreground">
          {mode === "ask" ? t.body : t.installBody}
        </p>

        {mode === "ask" ? (
          <>
            <ul className="mt-5 flex flex-col gap-2">
              <Item
                icon={<CalendarDays size={20} />}
                title={t.examsTitle}
                text={t.examsText}
              />
              <Item
                icon={<Layers size={20} />}
                title={t.cardsTitle}
                text={t.cardsText}
              />
              <Item
                icon={<Users size={20} />}
                title={t.friendsTitle}
                text={t.friendsText}
              />
              <Item
                icon={<Sparkles size={20} />}
                title={t.dropsTitle}
                text={t.dropsText}
              />
            </ul>
            <Button
              size="lg"
              className="mt-5 h-14 w-full rounded-2xl text-base"
              disabled={busy}
              onClick={turnOn}
            >
              <Bell />
              {t.enable}
            </Button>
          </>
        ) : (
          <ol className="mt-5 flex flex-col gap-2">
            <Step
              n={1}
              icon={<Share size={20} strokeWidth={2.2} />}
              text={isIPad() ? dict.install.step1Ipad : dict.install.step1}
            />
            <Step
              n={2}
              icon={<SquarePlus size={20} strokeWidth={2.2} />}
              text={dict.install.step2}
            />
            <Step
              n={3}
              icon={
                <span className="text-sm font-bold">
                  {dict.install.addWord}
                </span>
              }
              text={t.openThere}
              wide
            />
            <li className="px-1 pt-1 text-xs text-muted-foreground">
              {dict.install.noShare}
            </li>
          </ol>
        )}
        <button
          type="button"
          onClick={later}
          className="mt-2 w-full rounded-xl py-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted"
        >
          {t.later}
        </button>
      </div>
    </div>
  );
}

function Item({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-muted/60 p-2.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-[#f2704a] shadow-sm">
        {icon}
      </span>
      <span className="min-w-0">
        <b className="block text-sm">{title}</b>
        <span className="block text-[0.8rem] leading-snug text-muted-foreground">
          {text}
        </span>
      </span>
    </li>
  );
}

function Step({
  n,
  icon,
  text,
  wide,
}: {
  n: number;
  icon: React.ReactNode;
  text: string;
  wide?: boolean;
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-muted/60 p-2.5 pe-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
        {n}
      </span>
      <span
        className={
          "flex h-10 shrink-0 items-center justify-center rounded-xl border bg-background text-[#0a84ff] shadow-sm " +
          (wide ? "px-3" : "w-10")
        }
      >
        {icon}
      </span>
      <span className="text-sm font-medium leading-snug">{text}</span>
    </li>
  );
}
