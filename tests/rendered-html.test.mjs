import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the MoodZone product experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>MoodZone — Music for your moment<\/title>/i);
  assert.match(html, /Your mood has a soundtrack\./);
  assert.match(html, /What(?:&#x27;|')s your zone today\?/);
  assert.match(html, /aria-label="Music player"/);
  assert.match(html, /aria-label="Interactive orbiting music selection"/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|Building your site/i);
});

test("keeps production UI, accessibility, and starter cleanup explicit", async () => {
  const [page, layout, css, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<audio/);
  assert.match(page, /aria-valuetext/);
  assert.match(page, /className="orbit-stage"/);
  assert.match(page, /className=\{`queue-panel/);
  assert.match(layout, /MoodZone — Music for your moment/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /offset-path:\s*ellipse/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton|site-creator-vinext-starter/);

  await assert.rejects(access(new URL("app/_sites-preview", projectRoot)));
});
