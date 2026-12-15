"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export function BackButton({
  fallbackHref,
  className,
  children,
}: {
  fallbackHref: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  function canGoBack() {
    try {
      const hasReferrer = Boolean(document.referrer);
      const sameOrigin = hasReferrer && new URL(document.referrer).origin === window.location.origin;
      const hasHistory = window.history.length > 1;
      return Boolean(sameOrigin && hasHistory);
    } catch {
      return false;
    }
  }

  return (
    <Link
      className={`btn btn-sm ${className ?? ""}`}
      href={fallbackHref}
      onClick={(event) => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && canGoBack()) {
          event.preventDefault();
          router.back();
        }
      }}
    >
      {children ?? "Back"}
    </Link>
  );
}
