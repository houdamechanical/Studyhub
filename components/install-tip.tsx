"use client";

import { Download, Ellipsis, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { pushPermission } from "@/lib/push";
import {
  canPromptInstall,
  closeTip,
  isIOS,
  isIPad,
  isStandalone,
  onInstallPromptChange,
  promptInstall,
  tipClosedRecently,
} from "@/lib/pwa";

type Mode = null | "ios" | "install";

/**
 * "Add Study Hub to your home screen" – on iPhone/iPad push notifications only
 * work from the home screen, so this is shown after login and on Start.
 * iOS: a bottom sheet with the Share → Add to Home Screen steps.
 * Android/desktop Chrome: an "Install app" button (beforeinstallprompt).
 * Closable; comes back after 3 days; never shown inside the installed app.
 */
export function InstallTip() {
  const { dict } = useI18n();
  const t = dict.install;
  const [mode, setMode] = useState<Mode>(null);
  const [ipad, setIpad] = useState(false);

  useEffect(() => {
    if (isStandalone() || tipClosedRecently()) return;
    // iPhone/iPad: the notifications sheet shows the home-screen steps. Elsewhere wait until notifications are decided.
    const decide = () =>
      setMode(
        !isIOS() && canPromptInstall() && pushPermission() !== "default"
          ? "install"
          : null,
      );
    setIpad(isIPad());
    // A short pause so it doesn't land on top of the page while it loads.
    const timer = window.setTimeout(decide, 1200);
    const off = onInstallPromptChange(
      () =>
        !isIOS() &&
        setMode(
          canPromptInstall() && pushPermission() !== "default"
            ? "install"
            : null,
        ),
    );
    return () => {
      window.clearTimeout(timer);
      off();
    };
  }, []);

  if (!mode) return null;

  const close = () => {
    closeTip();
    setMode(null);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="install-tip-title"
      className="no-print fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md animate-in fade-in slide-in-from-bottom-6 duration-500 md:inset-x-auto md:bottom-6 md:end-6"
    >
      <div className="relative overflow-hidden rounded-3xl border bg-card p-5 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.35)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -end-12 -top-16 size-48 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--primary)_22%,transparent),transparent)]"
        />
        <button
          type="button"
          onClick={close}
          aria-label={t.close}
          className="absolute end-3 top-3 z-10 flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted"
        >
          <X size={18} />
        </button>

        <div className="relative flex items-center gap-3 pe-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/icon-192.png`}
            alt=""
            className="size-12 shrink-0 rounded-[14px] shadow-md ring-1 ring-border"
          />
          <div>
            <h2
              id="install-tip-title"
              className="text-lg font-bold leading-tight"
            >
              {mode === "ios" ? t.iosTitle : t.installTitle}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {mode === "ios" ? t.iosBody : t.installBody}
            </p>
          </div>
        </div>

        {mode === "ios" ? (
          <>
            <ol className="relative mt-4 flex flex-col gap-2.5">
              <Step
                n={1}
                icon={<Share size={20} strokeWidth={2.2} />}
                text={ipad ? t.step1Ipad : t.step1}
              />
              <Step
                n={2}
                icon={<SquarePlus size={20} strokeWidth={2.2} />}
                text={t.step2}
              />
              <Step
                n={3}
                icon={<span className="text-sm font-bold">{t.addWord}</span>}
                text={t.step3}
                wide
              />
            </ol>
            <p className="relative mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Ellipsis size={14} aria-hidden className="shrink-0" />
              {t.noShare}
            </p>
          </>
        ) : (
          <div className="relative mt-4 flex gap-2">
            <Button
              onClick={async () => {
                const ok = await promptInstall();
                if (ok) setMode(null);
              }}
            >
              <Download />
              {t.installButton}
            </Button>
            <Button variant="ghost" onClick={close}>
              {t.later}
            </Button>
          </div>
        )}
      </div>
    </div>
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
