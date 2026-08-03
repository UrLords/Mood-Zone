import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: "Cookies and storage — MoodZone" };

export default function CookiesPage() {
  return (
    <LegalPage title="Cookies and local storage" updated="July 22, 2026">
      <h2>Current use</h2>
      <p>The MoodZone prototype does not set advertising cookies. It uses browser local storage to remember dark mode, liked tracks, your local display name, and your playlist.</p>
      <h2>Managing stored data</h2>
      <p>You can remove local preferences through your browser’s site-data controls. Blocking local storage will not stop basic playback, but your preferences will not persist after a refresh.</p>
      <h2>Future services</h2>
      <p>If analytics or authentication are added later, this notice and the consent experience must be updated before those services are enabled for visitors.</p>
    </LegalPage>
  );
}
