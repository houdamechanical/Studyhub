// Study Hub push notifications. Deployed with verify_jwt = false; every mode checks its own secret (from Vault):
//   { mode: "send", notifications }  from the database (pg_net), header x-push-token = push_internal_token
//   { mode: "lernseiten", pages }    from the GitHub deploy: a GitHub Actions OIDC token for
//                                    houdamechanical/Studyhub on main (or header x-drop-token = push_drop_token)
//   { mode: "test" }                 from the app, signed-in admin only: a test to their own devices
// Texts are written here in the device's language (de/en/ar). Subscriptions that answer 404/410 are removed.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

type Lang = "de" | "en" | "ar";
type Msg = { title: string; body: string };
type Notification = { user_id: string; kind: string; url?: string; tag?: string; data?: Record<string, unknown> };

const env = (k: string) => Deno.env.get(k) ?? "";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

// Keys and tokens come from Supabase Vault via push_config() (service role only), loaded once per instance.
type Config = { push_internal_token?: string; push_drop_token?: string; vapid_public_key?: string; vapid_private_key?: string };
let config: Promise<Config> | null = null;
function loadConfig() {
  config ??= admin.rpc("push_config").then(({ data, error }) => {
    if (error) {
      config = null;
      throw error;
    }
    const c = (data ?? {}) as Config;
    webpush.setVapidDetails("https://houdamechanical.github.io/Studyhub/", c.vapid_public_key ?? "", c.vapid_private_key ?? "");
    return c;
  });
  return config;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

function sameSecret(a: string | null, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// GitHub Actions proves who it is with a signed OIDC token; only the deploy of this repo on main counts.
const GITHUB_JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
async function fromOurDeploy(req: Request) {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!jwt) return false;
  try {
    const { payload } = await jwtVerify(jwt, GITHUB_JWKS, { issuer: "https://token.actions.githubusercontent.com", audience: "studyhub-push" });
    return payload.repository === "houdamechanical/Studyhub" && payload.ref === "refs/heads/main";
  } catch {
    return false;
  }
}

// ---------- texts ----------
const SUBJECT: Record<string, Record<Lang, string>> = {
  math: { de: "Mathe", en: "Math", ar: "الرياضيات" },
  deutsch: { de: "Deutsch", en: "German", ar: "الألمانية" },
  englisch: { de: "Englisch", en: "English", ar: "الإنجليزية" },
  chemie: { de: "Chemie", en: "Chemistry", ar: "الكيمياء" },
  physik: { de: "Physik", en: "Physics", ar: "الفيزياء" },
  bio: { de: "Bio", en: "Biology", ar: "الأحياء" },
  geschichte: { de: "Geschichte", en: "History", ar: "التاريخ" },
  religion: { de: "Religion", en: "Religion", ar: "الدين" },
  arabisch: { de: "Arabisch", en: "Arabic", ar: "العربية" },
  kunst: { de: "Kunst", en: "Art", ar: "الفن" },
  musik: { de: "Musik", en: "Music", ar: "الموسيقى" },
  sport: { de: "Sport", en: "PE", ar: "الرياضة" },
};
const subj = (id: unknown, l: Lang) => SUBJECT[String(id)]?.[l] ?? String(id ?? "");
const LOCALE: Record<Lang, string> = { de: "de-DE", en: "en-US", ar: "ar-EG-u-nu-latn" };
const day = (iso: unknown, l: Lang) =>
  new Intl.DateTimeFormat(LOCALE[l], { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const weekday = (iso: unknown, l: Lang) =>
  new Intl.DateTimeFormat(LOCALE[l], { weekday: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const num = (v: unknown) => Number(v ?? 0) || 0;
const pick = (l: Lang, t: Record<Lang, Msg>) => t[l];

type Item = { type?: string; subject?: string; title?: string; n?: number; date?: string; name?: string; pct?: number };

function dropLabel(i: Item, l: Lang) {
  const s = subj(i.subject, l);
  const de: Record<string, string> = { quiz: `${s}-Quiz`, mock: `${s}-Probeklausur`, deck: `${s}-Karteikarten`, page: `${s}-Lernseite`, exam: `${s}-Klausurtermin` };
  const en: Record<string, string> = { quiz: `${s} quiz`, mock: `${s} mock exam`, deck: `${s} flashcards`, page: `${s} study page`, exam: `${s} exam date` };
  const ar: Record<string, string> = { quiz: `اختبار ${s}`, mock: `امتحان تجريبي في ${s}`, deck: `بطاقات ${s}`, page: `صفحة ${s}`, exam: `موعد امتحان ${s}` };
  return ({ de, en, ar }[l])[i.type ?? ""] ?? s;
}

function oneDrop(i: Item, l: Lang): Msg {
  const s = subj(i.subject, l);
  const t = i.title ?? "";
  const n = num(i.n);
  switch (i.type) {
    case "page":
      return pick(l, {
        de: { title: `Neue ${s}-Lernseite: ${t}`, body: "Frisch online. Schau rein, bevor's ernst wird." },
        en: { title: `New ${s} study page: ${t}`, body: "Fresh online. Take a look before it counts." },
        ar: { title: `صفحة جديدة في ${s}: ${t}`, body: "متاحة الآن. ألقِ نظرة قبل الامتحان." },
      });
    case "mock":
      return pick(l, {
        de: { title: `Neue ${s}-Probeklausur: ${t}`, body: "Teste dich wie in der echten Klausur." },
        en: { title: `New ${s} mock exam: ${t}`, body: "Test yourself like in the real exam." },
        ar: { title: `امتحان تجريبي جديد في ${s}: ${t}`, body: "اختبر نفسك كما في الامتحان الحقيقي." },
      });
    case "quiz":
      return pick(l, {
        de: { title: `Neues ${s}-Quiz: ${t}`, body: n ? `${n} Fragen. Wie viele schaffst du?` : "Wie viele Fragen schaffst du?" },
        en: { title: `New ${s} quiz: ${t}`, body: n ? `${n} questions. How many can you get?` : "How many can you get right?" },
        ar: { title: `اختبار ${s} جديد: ${t}`, body: n ? `${n} أسئلة. كم منها ستجيب؟` : "كم سؤالاً ستجيب؟" },
      });
    case "deck":
      return pick(l, {
        de: { title: `Frische ${s}-Karteikarten: ${t}`, body: n ? `${n} Karten. Wie viele hast du drauf?` : "Wie viele hast du drauf?" },
        en: { title: `Fresh ${s} flashcards: ${t}`, body: n ? `${n} cards. How many do you know?` : "How many do you know?" },
        ar: { title: `بطاقات ${s} جديدة: ${t}`, body: n ? `${n} بطاقة. كم منها تعرف؟` : "كم منها تعرف؟" },
      });
    default:
      return pick(l, {
        de: { title: `Neuer Termin: ${s} am ${day(i.date, l)}`, body: "Steht jetzt im Klausurplan. Jetzt ist noch Zeit." },
        en: { title: `New date: ${s} on ${day(i.date, l)}`, body: "It's in the exam plan now. There's still time." },
        ar: { title: `موعد جديد: ${s} في ${day(i.date, l)}`, body: "أصبح في جدول الامتحانات. ما زال هناك وقت." },
      });
  }
}

function render(kind: string, d: Record<string, unknown>, l: Lang): Msg {
  const name = String(d.name ?? "Study Hub");
  const s = subj(d.subject, l);
  switch (kind) {
    case "friend_request":
      return pick(l, {
        de: { title: `${name} will mit dir lernen`, body: "Anfrage annehmen und gemeinsam durchstarten." },
        en: { title: `${name} wants to study with you`, body: "Accept the request and get going together." },
        ar: { title: `${name} يريد الدراسة معك`, body: "اقبل الطلب وابدأوا معاً." },
      });
    case "friend_accept":
      return pick(l, {
        de: { title: `${name} ist jetzt dabei`, body: "Ihr seid befreundet. Wer gewinnt das nächste Quiz?" },
        en: { title: `${name} is in`, body: "You're friends now. Who wins the next quiz?" },
        ar: { title: `${name} أصبح صديقك`, body: "أنتما صديقان الآن. من سيفوز في الاختبار القادم؟" },
      });
    case "friend_quiz": {
      const items = (d.items as Item[]) ?? [];
      if (items.length === 1) {
        const i = items[0];
        const p = num(i.pct);
        const high = p >= 80;
        const is = subj(i.subject, l);
        return pick(l, {
          de: { title: `${i.name}: ${p} % in ${is}`, body: high ? "Die Latte liegt hoch. Holst du sie dir?" : "Schaffst du mehr?" },
          en: { title: `${i.name}: ${p}% in ${is}`, body: high ? "The bar is high. Can you beat it?" : "Can you do better?" },
          ar: { title: `${i.name}: ${p}% في ${is}`, body: high ? "المستوى عالٍ. هل تتفوق عليه؟" : "هل تستطيع أن تفعل أفضل؟" },
        });
      }
      const pct = (p: number) => (l === "de" ? `${p} %` : `${p}%`);
      const list = items.slice(0, 3).map((i) => `${i.name} ${pct(num(i.pct))} ${subj(i.subject, l)}`).join(" · ") +
        (items.length > 3 ? ` · +${items.length - 3}` : "");
      return pick(l, {
        de: { title: "Deine Freunde legen vor", body: `${list}. Dein Zug.` },
        en: { title: "Your friends are on a roll", body: `${list}. Your move.` },
        ar: { title: "أصدقاؤك يتقدمون", body: `${list}. دورك.` },
      });
    }
    case "exam_3d": {
      const c = num(d.cards);
      const w = weekday(d.date, l);
      return pick(l, {
        de: { title: `${w}: ${s}. Bereit?`, body: c ? `3 Tage Vorsprung – und ${c === 1 ? "eine Karteikarte, die" : `${c} Karteikarten, die`} du noch nicht kennst.` : "3 Tage Vorsprung – nutz sie." },
        en: { title: `${w}: ${s}. Ready?`, body: c ? `3 days head start – and ${c} flashcard${c === 1 ? "" : "s"} you haven't seen yet.` : "3 days head start – make them count." },
        ar: { title: `${w}: امتحان ${s}. مستعد؟`, body: c ? `أمامك 3 أيام – و${c} بطاقة لم ترها بعد.` : "أمامك 3 أيام – استغلها." },
      });
    }
    case "exam_1d": {
      const mini = d.mini === true;
      return pick(l, {
        de: { title: `Morgen gilt's: ${s}`, body: mini ? "Ein Mini-Test noch, dann bist du durch." : "Einmal kurz durchgehen – dann bist du bereit." },
        en: { title: `Tomorrow: ${s}`, body: mini ? "One more mini test and you're set." : "One quick review and you're ready." },
        ar: { title: `غداً: امتحان ${s}`, body: mini ? "اختبار قصير أخير وستكون جاهزاً." : "مراجعة سريعة وستكون جاهزاً." },
      });
    }
    case "drop": {
      const items = (d.items as Item[]) ?? [];
      if (items.length === 1) return oneDrop(items[0], l);
      const shown = items.slice(0, 4).map((i) => dropLabel(i, l)).join(", ");
      const more = items.length - 4;
      const labels = more > 0 ? `${shown} ${{ de: `und ${more} mehr`, en: `and ${more} more`, ar: `و${more} أخرى` }[l]}` : shown;
      return pick(l, {
        de: { title: `Frisch reingekommen: ${items.length} Neue`, body: `${labels} – schau rein.` },
        en: { title: `Just in: ${items.length} new things`, body: `${labels} – take a look.` },
        ar: { title: `وصل للتو: ${items.length} أشياء جديدة`, body: `${labels} – ألقِ نظرة.` },
      });
    }
    default:
      return pick(l, {
        de: { title: "Test erfolgreich", body: "Wenn du das liest, funktionieren die Benachrichtigungen." },
        en: { title: "Test successful", body: "If you can read this, notifications work." },
        ar: { title: "نجح الاختبار", body: "إذا كنت تقرأ هذا، فالإشعارات تعمل." },
      });
  }
}

// ---------- sending ----------
async function send(list: Notification[]) {
  const ids = [...new Set(list.map((n) => n.user_id).filter(Boolean))];
  const result = { sent: 0, removed: 0, failed: 0, devices: 0 };
  if (!ids.length) return result;
  const { data: subs, error } = await admin.from("push_subscriptions").select("id, user_id, endpoint, p256dh, auth, lang").in("user_id", ids);
  if (error) throw error;
  const jobs: (() => Promise<void>)[] = [];
  for (const n of list) {
    for (const s of subs ?? []) {
      if (s.user_id !== n.user_id) continue;
      result.devices++;
      const lang = (["de", "en", "ar"].includes(s.lang) ? s.lang : "de") as Lang;
      const msg = render(n.kind, n.data ?? {}, lang);
      const payload = JSON.stringify({ ...msg, url: n.url ?? "", tag: n.tag, lang });
      jobs.push(async () => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 12 });
          result.sent++;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) {
            await admin.from("push_subscriptions").delete().eq("id", s.id);
            result.removed++;
          } else {
            result.failed++;
            console.error("push failed", code, (e as Error).message);
          }
        }
      });
    }
  }
  for (let i = 0; i < jobs.length; i += 10) await Promise.all(jobs.slice(i, i + 10).map((j) => j()));
  return result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad json" }, 400);
  }

  try {
    const cfg = await loadConfig();
    if (body.mode === "send") {
      if (!sameSecret(req.headers.get("x-push-token"), cfg.push_internal_token ?? "")) return json({ error: "forbidden" }, 403);
      const list = Array.isArray(body.notifications) ? (body.notifications as Notification[]) : [];
      return json(await send(list.slice(0, 5000)));
    }

    if (body.mode === "lernseiten") {
      const ok = sameSecret(req.headers.get("x-drop-token"), cfg.push_drop_token ?? "") || (await fromOurDeploy(req));
      if (!ok) return json({ error: "forbidden" }, 403);
      const pages = (Array.isArray(body.pages) ? body.pages : []).slice(0, 100) as Record<string, unknown>[];
      const rows = pages
        .filter((p) => typeof p.id === "string" && /^[a-z0-9-]+$/.test(p.id as string) && typeof p.subject === "string" && SUBJECT[p.subject as string])
        .map((p) => ({ kind: "drop", payload: { type: "page", id: p.id, subject: p.subject, title: String(p.title ?? "").slice(0, 120) } }));
      if (rows.length) {
        const { error } = await admin.from("notification_queue").insert(rows);
        if (error) throw error;
      }
      return json({ queued: rows.length });
    }

    if (body.mode === "test") {
      const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
      const { data: u } = await admin.auth.getUser(jwt);
      if (!u?.user) return json({ error: "not signed in" }, 401);
      const { data: isAdmin } = await admin.from("admins").select("user_id").eq("user_id", u.user.id).maybeSingle();
      if (!isAdmin) return json({ error: "admins only" }, 403);
      return json(await send([{ user_id: u.user.id, kind: "test", url: "settings/", tag: "test" }]));
    }

    return json({ error: "unknown mode" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "failed" }, 500);
  }
});
