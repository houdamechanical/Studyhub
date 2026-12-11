"use client";

/**
 * Installing Study Hub as an app ("Add to Home Screen") and its service worker.
 * On iPhone/iPad, push notifications only work in the installed app (iOS 16.4+).
 */

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Register <base>/sw.js once. Returns the registration (or null where not supported). */
let swPromise: Promise<ServiceWorkerRegistration | null> | null = null;
export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return Promise.resolve(null);
  swPromise ??= navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => null);
  return swPromise;
}

/** Running as the installed app (home screen / installed PWA)? */
export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** iPhone, iPod or iPad (iPadOS reports itself as a Mac with touch). */
export function isIOS() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

export const isIPad = () => isIOS() && !/iPhone|iPod/.test(navigator.userAgent);

// Chrome/Edge/Android fire "beforeinstallprompt" once, often before React mounts,
// so it is caught here at import time and kept for the "Install app" button.
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
let deferred: InstallPrompt | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own button instead of the browser's mini bar
    deferred = e as InstallPrompt;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}
export const canPromptInstall = () => deferred !== null;
export function onInstallPromptChange(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
/** Show the browser's install dialog. true = installed. */
export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  listeners.forEach((l) => l());
  return outcome === "accepted";
}

/** The tip can be closed; it comes back after 3 days. */
const TIP_KEY = "studyhub:install-tip-closed";
const TIP_PAUSE_MS = 3 * 24 * 60 * 60 * 1000;
export function tipClosedRecently() {
  try {
    const at = Number(localStorage.getItem(TIP_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < TIP_PAUSE_MS;
  } catch {
    return false;
  }
}
export function closeTip() {
  try {
    localStorage.setItem(TIP_KEY, String(Date.now()));
  } catch {}
}
