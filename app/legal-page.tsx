/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <main className="legal-page">
      <Link className="brand" href="/" aria-label="Back to MoodZone">
        <img src="/assets/brand-mark.svg" alt="" />
        <span>MoodZone</span>
      </Link>
      <h1>{title}</h1>
      <p className="legal-meta">Last updated {updated}</p>
      {children}
      <Link className="button button-primary" href="/">Back to MoodZone</Link>
    </main>
  );
}
