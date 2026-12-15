import type { ReactNode } from "react";

export function PageHeading({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return <header className="page-heading"><div className="page-heading-icon" aria-hidden="true">{icon}</div><div><h1>{title}</h1>{description && <p>{description}</p>}</div></header>;
}
