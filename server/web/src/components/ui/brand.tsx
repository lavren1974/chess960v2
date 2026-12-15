import { siteConfig } from "@/config/site";

export function Brand() {
  return (
    <span className="brand" aria-label={siteConfig.siteName}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M9 25h15M11 21h11l-1-6 3-3-5-7-4 2-5 7 5 1-4 6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="10" r="1" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-wordmark">chess960<span>v2</span></span>
    </span>
  );
}
