import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

async function requestApi(path, body) {
  const route =
    path === "/api/contact"
      ? await import("../app/api/contact/route.ts")
      : await import("../app/api/newsletter/route.ts");

  return route.POST(
    new Request(`http://localhost${path}`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    }),
  );
}

test("defines the Figma-faithful MoodZone experience", async () => {
  const [page, layout] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(layout, /MoodZone .* Find Your Perfect Vibe/);
  assert.match(page, /Find Your/);
  assert.match(page, /Perfect Vibe/);
  assert.match(page, /Music for your moment/);
  assert.match(page, /Immerse in/);
  assert.match(page, /My Mood Mix/);
  assert.match(page, /Trending on MoodZone/);
  assert.match(page, /Join the MoodZone community/);
  assert.match(page, /Pick a mood\. Press play\./);
  assert.match(page, /aria-label="Music player"/);
  assert.match(page, /aria-label="Orbiting music selection"/);
  assert.doesNotMatch(page, /Your site is taking shape|Building your site/i);
});

test("keeps production UI, accessibility, theme support, and repository cleanup explicit", async () => {
  const [page, layout, css, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<audio/);
  assert.match(page, /aria-valuetext/);
  assert.match(page, /className="orbit-system"/);
  assert.match(page, /className="theme-switch"/);
  assert.match(page, /role="combobox"/);
  assert.match(page, /className="mood-menu"/);
  assert.match(page, /moodzone:playlist/);
  assert.match(page, /\/api\/contact/);
  assert.match(page, /\/api\/music\/search/);
  assert.match(page, /search-results-grid/);
  assert.match(page, /viralTracks\.map/);
  assert.match(page, /\/api\/account\/state/);
  assert.match(page, /getBrowserSupabase/);
  assert.match(page, /className=\{hasPlayed \? "music-dock visible"/);
  assert.match(page, /\/figma\/brand-mark\.svg/);
  assert.match(layout, /MoodZone .* Find Your Perfect Vibe/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@keyframes album-orbit/);
  assert.match(css, /@keyframes mood-menu-in/);
  assert.match(css, /--hero-fade-end/);
  assert.match(css, /\.viral-card/);
  assert.match(css, /\.playlist-showcase/);
  assert.match(css, /\.popular-grid/);
  assert.match(css, /html\[data-theme="dark"\]/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  const manifest = JSON.parse(packageJson);
  assert.equal(manifest.devDependencies?.vinext, undefined);
  assert.equal(manifest.devDependencies?.wrangler, undefined);
  assert.equal(manifest.devDependencies?.["@cloudflare/vite-plugin"], undefined);

  await assert.rejects(access(new URL("app/_sites-preview", projectRoot)));
  await assert.rejects(access(new URL("vite.config.ts", projectRoot)));
  await assert.rejects(access(new URL("worker/index.ts", projectRoot)));
});

test("rejects invalid public form submissions before calling an email provider", async () => {
  const [contact, newsletter] = await Promise.all([
    requestApi("/api/contact", {
      name: "",
      email: "not-an-email",
      message: "short",
    }),
    requestApi("/api/newsletter", { email: "not-an-email" }),
  ]);

  assert.equal(contact.status, 400);
  assert.equal(newsletter.status, 400);
  assert.match(await contact.text(), /valid name/i);
  assert.match(await newsletter.text(), /valid email/i);
});

test("validates music and account API boundaries without provider credentials", async () => {
  const [searchRoute, streamRoute, accountRoute] = await Promise.all([
    import("../app/api/music/search/route.ts"),
    import("../app/api/music/tracks/[trackId]/stream/route.ts"),
    import("../app/api/account/state/route.ts"),
  ]);

  const search = await searchRoute.GET(
    new Request("http://localhost/api/music/search?query=x"),
  );
  const stream = await streamRoute.GET(
    new Request("http://localhost/api/music/tracks/not%20valid/stream"),
    { params: Promise.resolve({ trackId: "not valid" }) },
  );
  const account = await accountRoute.GET(
    new Request("http://localhost/api/account/state"),
  );

  assert.equal(search.status, 400);
  assert.equal(stream.status, 400);
  assert.equal(account.status, 503);
});
