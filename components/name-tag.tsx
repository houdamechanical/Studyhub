import { cn } from "@/lib/utils";

/** A student's name. */
export function NameTag({ name, className }: { userId?: string; name: string; className?: string }) {
  return (
    <span className={cn("min-w-0", className)}>
      <bdi>{name}</bdi>
    </span>
  );
}
