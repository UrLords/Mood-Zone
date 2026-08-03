"use client";

import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

type Status = { kind: "idle" | "success" | "error"; message: string };

export default function SignInPanel() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState<"google" | "email" | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });

  const getClient = () => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setStatus({
        kind: "error",
        message:
          "Account sync is not configured yet. Add the Supabase environment variables, then restart MoodZone.",
      });
    }
    return supabase;
  };

  const signInWithGoogle = async () => {
    const supabase = getClient();
    if (!supabase) return;
    setPending("google");
    setStatus({ kind: "idle", message: "" });

    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) {
      setStatus({ kind: "error", message: error.message });
      setPending(null);
    }
  };

  const sendMagicLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getClient();
    if (!supabase) return;
    setPending("email");
    setStatus({ kind: "idle", message: "" });

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        shouldCreateUser: true,
      },
    });

    setPending(null);
    setStatus(
      error
        ? { kind: "error", message: error.message }
        : {
            kind: "success",
            message: "Check your inbox. Your secure MoodZone sign-in link is on the way.",
          },
    );
  };

  return (
    <section className="auth-card" aria-labelledby="sign-in-title">
      <span className="dialog-kicker">YOUR MUSIC, EVERYWHERE</span>
      <h1 id="sign-in-title">Sign in to your space</h1>
      <p>
        Sync your likes and Mood Mix across devices. You can keep exploring as
        a guest whenever you prefer.
      </p>

      <button
        className="auth-provider-button"
        type="button"
        onClick={signInWithGoogle}
        disabled={pending !== null}
      >
        {pending === "google" ? <LoaderCircle className="auth-spinner" size={18} /> : <span className="google-mark">G</span>}
        Continue with Google
      </button>

      <div className="auth-divider"><span>or use email</span></div>

      <form onSubmit={sendMagicLink}>
        <label className="dialog-field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <button
          className="button button-primary auth-submit"
          type="submit"
          disabled={pending !== null}
        >
          {pending === "email" ? <LoaderCircle className="auth-spinner" size={17} /> : <Mail size={17} />}
          Email me a sign-in link
        </button>
      </form>

      {status.message && (
        <p className={`auth-status ${status.kind}`} role="status">
          {status.message}
        </p>
      )}

      <Link className="auth-guest-link" href="/">
        <ArrowLeft size={15} />
        Continue as guest
      </Link>
    </section>
  );
}
