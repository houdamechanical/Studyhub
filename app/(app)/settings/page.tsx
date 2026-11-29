"use client";

import { Laptop, LogOut, Moon, Sun, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-gate";
import { ProfileCard } from "@/components/compare/profile-card";
import { fixedArtTeacher, type ArtTeacher } from "@/lib/exams";
import { ElectivesPicker, useSaveElectives } from "@/components/electives";
import { PageHero } from "@/components/page-hero";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { useI18n, useTitle } from "@/lib/i18n/client";
import { isLocale, LOCALE_NAMES, LOCALES } from "@/lib/i18n/config";
import { createClient } from "@/lib/supabase/client";
import { isValidElectives, type SubjectId } from "@/lib/subjects";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { dict, locale, setLocale } = useI18n();
  const t = dict.settings;
  useTitle(t.title);
  const { nickname, isAdmin } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
  }

  const themes: { value: string; label: string; icon: LucideIcon }[] = [
    { value: "light", label: dict.nav.light, icon: Sun },
    { value: "dark", label: dict.nav.dark, icon: Moon },
    { value: "system", label: dict.nav.system, icon: Laptop },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-12 pt-6 sm:pt-8">
      <PageHero back={{ href: "/home", label: dict.school.backHome }} title={t.title} subtitle={t.subtitle} />

      <div className="mt-8 flex flex-col">
        <Section title={t.profile}>
          <ProfileCard nickname={nickname} shared={[]} part="name" />
        </Section>

        <Section title={dict.electives.yourSubjects}>
          <SubjectsChoice />
        </Section>

        <Section title={t.privacy}>
          <GroupSharing />
        </Section>

        <Section title={t.appearance}>
          <Segmented
            label={t.appearance}
            value={mounted ? (theme ?? "dark") : ""}
            onChange={setTheme}
            options={themes.map(({ value, label, icon: Icon }) => ({
              value,
              label: (
                <>
                  <Icon size={16} aria-hidden />
                  {label}
                </>
              ),
            }))}
          />
        </Section>

        <Section title={t.language}>
          <Segmented
            label={t.language}
            value={locale}
            onChange={(v) => isLocale(v) && setLocale(v)}
            options={LOCALES.map((l) => ({ value: l, label: <span lang={l}>{LOCALE_NAMES[l]}</span> }))}
          />
        </Section>

        <Section title={t.account}>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <Button asChild variant="outline">
                <Link href="/admin">
                  <Wrench />
                  {t.admin}
                </Link>
              </Button>
            )}
            <Button variant="outline" onClick={signOut}>
              <LogOut />
              {dict.nav.signOut}
            </Button>
          </div>
        </Section>
      </div>
    </div>
  );
}

function SubjectsChoice() {
  const { dict } = useI18n();
  const { electives, artTeacher, setElectives, schoolClass } = useAuth();
  const fixed = fixedArtTeacher(schoolClass);
  const [value, setValue] = useState<SubjectId[]>(electives ?? []);
  const [chosen, setTeacher] = useState<ArtTeacher | null>(artTeacher);
  const teacher = fixed ?? chosen;
  const { save, saving, error } = useSaveElectives(setElectives);
  const art = value.includes("kunst");
  const changed =
    [...value].sort().join() !== [...(electives ?? [])].sort().join() || (art && teacher !== artTeacher);
  const valid = isValidElectives(value) && (!art || teacher !== null);
  return (
    <div className="flex flex-col gap-4">
      <ElectivesPicker value={value} onChange={setValue} teacher={teacher} onTeacher={setTeacher} fixedTeacher={fixed} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button onClick={() => save(value, teacher)} disabled={!changed || !valid || saving} className="self-start">
        {dict.common.save}
      </Button>
    </div>
  );
}

/** "NC in Gruppen teilen" – off by default; friends are shared with separately. */
function GroupSharing() {
  const { dict } = useI18n();
  const t = dict.settings;
  const { userId } = useAuth();
  const [on, setOn] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let alive = true;
    createClient()
      .from("profiles")
      .select("share_in_groups")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (alive) setOn(error ? null : Boolean((data as { share_in_groups: boolean } | null)?.share_in_groups));
      });
    return () => {
      alive = false;
    };
  }, [userId]);
  async function toggle() {
    if (on === null) return;
    const next = !on;
    setOn(next);
    setSaving(true);
    const { error } = await createClient().from("profiles").update({ share_in_groups: next }).eq("user_id", userId);
    setSaving(false);
    if (error) {
      setOn(!next);
      toast(dict.common.error.failed, "error");
    } else toast(t.shareGroupsSaved);
  }
  return (
    <label className={cn("flex cursor-pointer items-start gap-4", on === null && "cursor-default opacity-60")}>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{t.shareGroups}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{t.shareGroupsHint}</span>
      </span>
      <input type="checkbox" className="peer sr-only" checked={Boolean(on)} disabled={on === null || saving} onChange={toggle} />
      <span
        aria-hidden
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-[var(--c-border-strong)] transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 after:absolute after:start-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5"
      />
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="hairline enter py-6 first:border-t-0 first:pt-0">
      <h2 className="eyebrow mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Segmented({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: React.ReactNode }[];
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border bg-card shadow-card p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "press flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium",
              on ? "bg-[var(--c-pill)] text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
