"use client";

import { Bell, BellOff, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { fill } from "@/lib/i18n/dictionaries";
import {
  currentSubscription,
  disablePush,
  enablePush,
  loadPrefs,
  NOTIFY_KEYS,
  pushPermission,
  pushSupport,
  savePrefs,
  sendTestPush,
  type NotifyPrefs,
} from "@/lib/push";
import { cn } from "@/lib/utils";

type Status = "loading" | "on" | "off" | "denied" | "unsupported" | "install";

/** Settings → Notifications: on/off for this device, the 5 switches, and (admins) a test. */
export function NotifySettings() {
  const { dict, locale } = useI18n();
  const t = dict.notify;
  const { userId, isAdmin } = useAuth();
  const [status, setStatus] = useState<Status>("loading");
  const [prefs, setPrefs] = useState<NotifyPrefs | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const support = pushSupport();
    if (support !== "ok") return setStatus(support);
    if (pushPermission() === "denied") return setStatus("denied");
    setStatus((await currentSubscription()) ? "on" : "off");
  }

  useEffect(() => {
    refresh();
    loadPrefs().then(setPrefs, () => setPrefs(null));
  }, []);

  async function turnOn() {
    setBusy(true);
    try {
      const r = await enablePush(locale);
      if (r === "granted") toast(t.enabled, "success");
      else if (r === "denied") toast(t.denied, "error");
    } catch {
      toast(dict.common.error.failed, "error");
    }
    await refresh();
    setBusy(false);
  }

  async function turnOff() {
    setBusy(true);
    try {
      await disablePush();
    } catch {
      toast(dict.common.error.failed, "error");
    }
    await refresh();
    setBusy(false);
  }

  async function toggle(key: keyof NotifyPrefs) {
    if (!prefs) return;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    if (!(await savePrefs(userId, next))) {
      setPrefs(prefs);
      toast(dict.common.error.failed, "error");
    }
  }

  async function test() {
    setBusy(true);
    const r = await sendTestPush();
    setBusy(false);
    if (!r) toast(dict.common.error.failed, "error");
    else if (!r.devices) toast(t.testNone, "error");
    else toast(fill(t.testSent, { n: r.sent }), "success");
  }

  const statusText: Record<Status, string> = {
    loading: "",
    on: t.statusOn,
    off: t.statusOff,
    denied: t.statusDenied,
    unsupported: t.statusUnsupported,
    install: t.statusInstall,
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full",
              status === "on"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-muted text-muted-foreground",
            )}
          >
            {status === "on" ? <Bell size={18} /> : <BellOff size={18} />}
          </span>
          <p className="min-w-0 flex-1 text-sm text-muted-foreground">
            {statusText[status]}
          </p>
        </div>
        {status === "off" && (
          <Button onClick={turnOn} disabled={busy} className="w-full sm:w-auto">
            <Bell />
            {t.enable}
          </Button>
        )}
        {status === "on" && (
          <Button
            variant="outline"
            onClick={turnOff}
            disabled={busy}
            className="w-full sm:w-auto"
          >
            {t.turnOff}
          </Button>
        )}
      </div>

      {prefs && (
        <div>
          <p className="mb-2 text-sm font-semibold">{t.kindsTitle}</p>
          <ul className="divide-y rounded-2xl border">
            {NOTIFY_KEYS.map((k) => (
              <li key={k}>
                <label className="flex cursor-pointer items-center gap-4 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {t[`kind_${k}`]}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {t[`kind_${k}_text`]}
                    </span>
                  </span>
                  <Switch
                    checked={prefs[k]}
                    onChange={() => toggle(k)}
                    label={t[`kind_${k}`]}
                  />
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isAdmin && (
        <Button
          variant="outline"
          className="self-start"
          onClick={test}
          disabled={busy}
        >
          <Send />
          {t.test}
        </Button>
      )}
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        onChange();
      }}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-muted-foreground/30",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-6 rounded-full bg-white shadow transition-[inset-inline-start]",
          checked ? "start-[1.375rem]" : "start-0.5",
        )}
      />
    </button>
  );
}
