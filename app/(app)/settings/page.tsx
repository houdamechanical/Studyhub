"use client";

import { Laptop, LogOut, Moon, RotateCcw, Sun, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { RESET_KEY, useAuth } from "@/components/auth-gate";
import { CommunityAvatar } from "@/components/communities/avatar";
import { ProfileCard } from "@/components/compare/profile-card";
import { fixedArtTeacher, type ArtTeacher } from "@/lib/exams";
import { ElectivesPicker, useSaveElectives } from "@/components/electives";
import { NotifySettings } from "@/components/notify-settings";
import { PageHero } from "@/components/page-hero";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useI18n, useTitle } from "@/lib/i18n/client";
import { isLocale, LOCALE_NAMES, LOCALES } from "@/lib/i18n/config";
import { loadMyCommunities, type Community } from "@/lib/communities";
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

        <Section title={dict.notify.section}>
          <NotifySettings />
        </Section>

        <Section title={t.reset}>
          <ResetChoices />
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

/** Red "Auswahl zurücksetzen": clears class, subjects and Art teacher (not grades, quizzes or XP). */
function ResetChoices() {
  const { dict } = useI18n();
  const t = dict.settings;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function reset() {
    setBusy(true);
    const { error } = await createClient().rpc("reset_my_choices");
    if (error) {
      setBusy(false);
      setOpen(false);
      toast(dict.common.error.failed, "error");
      return;
    }
    try {
      sessionStorage.setItem(RESET_KEY, "1");
    } catch {}
    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t.resetHint}</p>
      <Button variant="destructive" className="self-start" onClick={() => setOpen(true)}>
        <RotateCcw />
        {t.reset}
      </Button>
      {open && (
        <ConfirmDialog
          title={t.resetTitle}
          body={t.resetBody}
          confirmLabel={t.resetConfirm}
          cancelLabel={t.cancel}
          destructive
          pending={busy}
          onConfirm={reset}
          onCancel={() => !busy && setOpen(false)}
        />
      )}
    </div>
  );
}

type ShareMode = "off" | "all" | "some";

/**
 * "NC in Gruppen teilen": off (default) · in all my groups · only in the groups I pick.
 * Sharing with single friends is separate (Freunde) and not touched here.
 */
function GroupSharing() {
  const { dict } = useI18n();
  const t = dict.settings;
  const { userId } = useAuth();
  const [mode, setMode] = useState<ShareMode | null>(null);
  const [groups, setGroups] = useState<Community[]>([]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    const supabase = createClient();
    Promise.all([
      supabase.from("profiles").select("share_in_groups").eq("user_id", userId).maybeSingle(),
      supabase.from("community_members").select("community_id, share_nc").eq("user_id", userId),
      loadMyCommunities(),
    ]).then(([profile, mine, list]) => {
      if (!alive) return;
      if (profile.error || mine.error) return setMode(null);
      const on = new Set(((mine.data as { community_id: string; share_nc: boolean }[]) ?? []).filter((m) => m.share_nc).map((m) => m.community_id));
      setGroups(list.list);
      setPicked(on);
      setMode((profile.data as { share_in_groups: boolean } | null)?.share_in_groups ? "all" : on.size ? "some" : "off");
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  async function run(work: () => Promise<{ error: unknown } | void>, undo: () => void, quiet = false) {
    setBusy(true);
    const r = await work();
    setBusy(false);
    if (r && r.error) {
      undo();
      toast(dict.common.error.failed, "error");
    } else if (!quiet) toast(t.shareGroupsSaved);
  }

  function choose(next: ShareMode) {
    if (!mode || next === mode) return;
    const before = { mode, picked };
    setMode(next);
    const supabase = createClient();
    run(
      async () => {
        const profile = await supabase.from("profiles").update({ share_in_groups: next === "all" }).eq("user_id", userId);
        if (profile.error) return profile;
        // "Aus": also switch off every single group.
        if (next === "off" && picked.size) {
          for (const id of picked) {
            const r = await supabase.rpc("set_group_share", { p_community: id, p_on: false });
            if (r.error) return r;
          }
          setPicked(new Set());
        }
      },
      () => {
        setMode(before.mode);
        setPicked(before.picked);
      },
    );
  }

  function toggleGroup(id: string) {
    const on = !picked.has(id);
    const next = new Set(picked);
    if (on) next.add(id);
    else next.delete(id);
    setPicked(next);
    run(
      async () => createClient().rpc("set_group_share", { p_community: id, p_on: on }),
      () => setPicked(picked),
      true,
    );
  }

  if (mode === null) return <p className="text-sm text-muted-foreground">{t.shareGroupsHint}</p>;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="font-medium">{t.shareGroups}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t.shareGroupsHint}</p>
      </div>
      <Segmented
        label={t.shareGroups}
        value={mode}
        onChange={(v) => choose(v as ShareMode)}
        options={[
          { value: "off", label: t.shareOff },
          { value: "all", label: t.shareAll },
          { value: "some", label: t.shareSome },
        ]}
      />
      {mode === "some" && (
        <div className="enter flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">{t.shareSomeHint}</p>
          {groups.length === 0 ? (
            <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">{t.shareNoGroups}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {groups.map((g) => (
                <li key={g.id}>
                  <label className="tile flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5">
                    <CommunityAvatar name={g.name} classKey={g.class_key} />
                    <span className="min-w-0 flex-1 truncate font-medium" dir="auto">
                      {g.name}
                    </span>
                    <input type="checkbox" className="peer sr-only" checked={picked.has(g.id)} disabled={busy} onChange={() => toggleGroup(g.id)} />
                    <span
                      aria-hidden
                      className="relative h-7 w-12 shrink-0 rounded-full bg-[var(--c-border-strong)] transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 after:absolute after:start-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5"
                    />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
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
