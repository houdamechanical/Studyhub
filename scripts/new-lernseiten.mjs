// Deploy step: which Lernseiten are new compared with the live site?
// Writes `pages=<json array>` to $GITHUB_OUTPUT (empty array if nothing is new,
// or if the live site has no list yet – then this deploy is the starting point).
import { appendFileSync, readFileSync } from "node:fs";

const LIVE = "https://houdamechanical.github.io/Studyhub/lernseiten.json";
const now = JSON.parse(readFileSync("out/lernseiten.json", "utf8"));

let before = null;
try {
  const res = await fetch(LIVE, { cache: "no-store" });
  if (res.ok) before = await res.json();
} catch {}

const known = new Set((before ?? []).map((p) => p.id));
const fresh = before ? now.filter((p) => !known.has(p.id)) : [];
console.log(before ? `${fresh.length} new Lernseite(n): ${fresh.map((p) => p.id).join(", ") || "–"}` : "no list on the live site yet – nothing to announce");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `pages=${JSON.stringify(fresh)}\n`);
