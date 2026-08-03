import type { Metadata } from "next";
import Link from "next/link";
import SignInPanel from "./sign-in-panel";

export const metadata: Metadata = {
  title: "Sign in — MoodZone",
  description: "Sign in to sync your playlists, likes, and listening history.",
};

export default function SignInPage() {
  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/" aria-label="Return to MoodZone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/brand-mark.svg" alt="" />
        <span>MoodZone</span>
      </Link>
      <SignInPanel />
    </main>
  );
}
