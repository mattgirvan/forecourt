import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";

const DISMISS_KEY = "forecourt-v2-banner-dismissed";

function isHiddenPath(pathname: string): boolean {
  if (pathname === "/v2" || pathname === "/login") return true;
  if (pathname === "/account" || pathname.startsWith("/account/")) return true;
  if (pathname === "/office" || pathname.startsWith("/office/")) return true;
  return false;
}

export function V2AnnouncementBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access errors in private contexts.
    }
  }, []);

  if (dismissed || isHiddenPath(pathname)) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors.
    }
  };

  return (
    <div
      role="region"
      aria-label="Forecourt v2 announcement"
      className="v2-banner relative z-40 border-b border-line bg-[#141614] text-fg"
    >
      <div className="v2-banner-glow" aria-hidden />
      <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:justify-center sm:px-4">
        <Link
          to="/v2"
          className="group flex min-h-11 min-w-0 flex-1 items-center gap-2 py-2 text-[12.5px] leading-snug sm:flex-initial sm:justify-center sm:gap-2.5 sm:text-[13px]"
        >
          <span className="shrink-0 rounded-full border border-[#d9a24b]/40 bg-[#d9a24b]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d9a24b]">
            New
          </span>
          <span className="min-w-0 truncate font-medium text-fg">
            Forecourt v2 is here.
            <span className="hidden font-normal text-muted sm:inline">
              {" "}
              See what changed for busy mornings.
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#d9a24b] transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
            See v2
            <ArrowRight aria-hidden className="size-3.5" />
          </span>
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Forecourt v2 announcement"
          className="-mr-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-fg motion-reduce:transition-none sm:absolute sm:right-2"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
}
