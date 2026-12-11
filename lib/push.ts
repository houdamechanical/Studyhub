"use client";

import { createClient } from "@/lib/supabase/client";
import type { Locale } from "@/lib/i18n/config";
import { isIOS, isStandalone, registerServiceWorker } from "@/lib/pwa";

/** Public VAPID key (the private one is only in Supabase Vault). */
export const VAPID_PUBLIC_KEY =
  "BGRqAyv_3ij0GkoSNVQI6DMKYhrCh6HorRpvt85QCSC5u-PkvXwceaCcodjLyO173w-Mr919MQ6WyDHuNM8fODY";

/**
 * ok: this browser can get notifications now
 * install: iPhone/iPad outside the installed app (push only works from the home screen)
 * unsupported: no push in this browser
 */
export type PushSupport = "ok" | "install" | "unsupported";

export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  const hasPush =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;
  if (isIOS() && !isStandalone()) return "install";
  return hasPush ? "ok" : "unsupported";
}

export const pushPermission = (): NotificationPermission | "unsupported" =>
  typeof window !== "undefined" && "Notification" in window
    ? Notification.permission
    : "unsupported";

function keyBytes(base64url: string) {
  const pad = "=".repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob((base64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function save(sub: PushSubscription, locale: Locale) {
  const json = sub.toJSON();
  const { error } = await createClient().rpc("save_push_subscription", {
    p_endpoint: sub.endpoint,
    p_p256dh: json.keys?.p256dh ?? "",
    p_auth: json.keys?.auth ?? "",
    p_lang: locale,
    p_user_agent: navigator.userAgent,
  });
  if (error) throw error;
}

/** This device's subscription (or null). */
export async function currentSubscription() {
  if (pushSupport() !== "ok") return null;
  const reg = await registerServiceWorker();
  return reg ? reg.pushManager.getSubscription() : null;
}

/** Ask for permission (call only from a tap), subscribe and save. Returns the permission. */
export async function enablePush(
  locale: Locale,
): Promise<NotificationPermission | "unsupported"> {
  if (pushSupport() !== "ok") return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission;
  const reg = await registerServiceWorker();
  if (!reg) return "unsupported";
  await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(VAPID_PUBLIC_KEY),
    }));
  await save(sub, locale);
  return "granted";
}

/** Stop notifications on this device. */
export async function disablePush() {
  const sub = await currentSubscription();
  if (!sub) return;
  await createClient()
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", sub.endpoint);
  await sub.unsubscribe().catch(() => {});
}

/**
 * Keeps this device's subscription saved with the current language
 * (new account on the device, language switched, browser renewed the subscription).
 * Never asks for permission.
 */
const synced = new Set<string>();
export async function syncPush(locale: Locale, userId: string) {
  if (pushPermission() !== "granted" || pushSupport() !== "ok") return;
  const key = `${userId}:${locale}`;
  if (synced.has(key)) return;
  synced.add(key);
  try {
    const reg = await registerServiceWorker();
    if (!reg) return;
    await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBytes(VAPID_PUBLIC_KEY),
      }));
    await save(sub, locale);
  } catch {
    synced.delete(key);
  }
}

// ---------- the 5 switches ----------
export type NotifyPrefs = {
  exams: boolean;
  flashcards: boolean;
  friends: boolean;
  friend_quizzes: boolean;
  drops: boolean;
};
export const NOTIFY_KEYS = [
  "exams",
  "flashcards",
  "drops",
  "friends",
  "friend_quizzes",
] as const;
const ALL_ON: NotifyPrefs = {
  exams: true,
  flashcards: true,
  friends: true,
  friend_quizzes: true,
  drops: true,
};

export async function loadPrefs(): Promise<NotifyPrefs> {
  const { data } = await createClient()
    .from("notification_settings")
    .select("exams, flashcards, friends, friend_quizzes, drops")
    .maybeSingle();
  return { ...ALL_ON, ...(data ?? {}) };
}

export async function savePrefs(userId: string, prefs: NotifyPrefs) {
  const { error } = await createClient()
    .from("notification_settings")
    .upsert({
      user_id: userId,
      ...prefs,
      updated_at: new Date().toISOString(),
    });
  return !error;
}

/** Admins: send a test notification to your own devices. */
export async function sendTestPush() {
  const { data, error } = await createClient().functions.invoke("send-push", {
    body: { mode: "test" },
  });
  if (error) return null;
  return data as {
    sent: number;
    removed: number;
    failed: number;
    devices: number;
  };
}

// ---------- the opt-in sheet ----------
const SHEET_KEY = "studyhub:notify-sheet-closed";
const PAUSE_MS = 3 * 24 * 60 * 60 * 1000;
export function sheetClosedRecently() {
  try {
    const at = Number(localStorage.getItem(SHEET_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < PAUSE_MS;
  } catch {
    return false;
  }
}
export function closeSheet() {
  try {
    localStorage.setItem(SHEET_KEY, String(Date.now()));
  } catch {}
}
