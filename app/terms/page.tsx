import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: "Terms — MoodZone" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="July 22, 2026">
      <h2>Portfolio status</h2>
      <p>MoodZone is a portfolio project and product prototype. Features, sample catalog data, availability, and integrations may change while the product is being developed.</p>
      <h2>Music and artwork</h2>
      <p>Music, artist names, cover artwork, trademarks, and sample audio remain the property of their respective owners. Their appearance in this prototype does not imply endorsement or a commercial license.</p>
      <h2>Acceptable use</h2>
      <p>Do not misuse the service, attempt to disrupt it, submit unlawful content, or use automated traffic that harms availability for other visitors.</p>
      <h2>No warranty</h2>
      <p>The prototype is provided as-is for demonstration and evaluation. Do not rely on it as a permanent music library or storage service.</p>
    </LegalPage>
  );
}
