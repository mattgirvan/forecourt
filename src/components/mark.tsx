import { cn } from "@/lib/utils";

/** Main Gauge mark. Use at 48px and above. Favicon sizes use /favicon.svg and /favicon-32.png. */
export function Mark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/mark-dark.svg"
      alt=""
      width={48}
      height={48}
      decoding="async"
      aria-hidden
      className={cn("size-12", className)}
    />
  );
}

/** Horizontal lockup (mark plus Forecourt.me). Keep at least 200px wide so .me stays clear. */
export function Lockup({ className }: { className?: string }) {
  return (
    <img
      src="/brand/lockup-dark.svg"
      alt="Forecourt"
      width={211}
      height={48}
      decoding="async"
      className={cn("h-12 w-[211px] max-w-none shrink-0", className)}
    />
  );
}
