import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: "Privacy — MoodZone" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="July 22, 2026">
      <h2>What this portfolio stores</h2>
      <p>MoodZone stores theme, likes, a display name, and playlist choices in your browser. That information stays on your device and can be removed by clearing this site’s storage.</p>
      <h2>Messages and newsletter signup</h2>
      <p>If the owner enables the optional email integration, contact form details and newsletter email addresses are sent to the configured email provider only for responding to your request or delivering updates.</p>
      <h2>Music playback</h2>
      <p>The current demo streams sample audio from SoundHelix. That provider may receive standard request information such as your IP address and browser details.</p>
      <h2>Your choices</h2>
      <p>You can use the music demo without creating an account. Do not submit sensitive information through the contact form.</p>
    </LegalPage>
  );
}
