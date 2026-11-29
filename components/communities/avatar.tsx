import { cn } from "@/lib/utils";

/** Each class group keeps its own colour. */
const CLASS_HUE: Record<string, number> = { a: 255, b: 25, c: 150, d: 300 };

/**
 * A group's icon: the initial in a tinted square (the tint comes from the name,
 * so each group keeps its colour). Class groups show their letter instead:
 * 11a → A, 11b → B …
 */
export function CommunityAvatar({ name, classKey, className }: { name: string; classKey?: string | null; className?: string }) {
  const letter = classKey ? classKey.slice(-1) : null;
  const hue = letter ? (CLASS_HUE[letter] ?? 200) : [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
  return (
    <span
      aria-hidden
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold uppercase", letter && "font-display font-bold", className)}
      style={{ background: `oklch(62% 0.12 ${hue} / ${letter ? 0.2 : 0.16})`, color: `oklch(58% 0.16 ${hue})` }}
    >
      {letter ?? [...name.trim()][0] ?? "?"}
    </span>
  );
}
