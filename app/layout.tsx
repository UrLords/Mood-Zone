import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const themeScript = `
  (() => {
    try {
      const saved = localStorage.getItem("moodzone:theme");
      const theme = saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const origin = configuredOrigin?.startsWith("http")
    ? configuredOrigin
    : `${protocol}://${host}`;
  const title = "MoodZone — Find Your Perfect Vibe";
  const description =
    "Discover, feel, and listen to music that fits your mood and the moment.";

  return {
    metadataBase: new URL(origin),
    title,
    description,
    applicationName: "MoodZone",
    category: "music",
    keywords: ["music discovery", "mood playlist", "music player", "MoodZone"],
    alternates: { canonical: origin },
    openGraph: {
      title,
      description,
      type: "website",
      url: origin,
      images: [
        {
          url: "/assets/card-catalyst.jpg",
          width: 572,
          height: 576,
          alt: "MoodZone featured album artwork.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/assets/card-catalyst.jpg"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sora.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
