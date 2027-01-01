import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const origin = "https://belajar.example";
const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

// Run the public worker itself so tests cannot drift from its routing rules.
function worker(overrides = {}) {
  const events = {};
  const context = {
    URL, Response,
    self: { location: { origin }, clients: { claim() {} },
      addEventListener(name, handler) { events[name] = handler; } },
    ...overrides,
  };
  runInNewContext(source, context);
  return { ...context, events };
}

function request(path, mode = "cors", method = "GET", headers = {}) {
  return { url: new URL(path, origin).href, method, mode, headers: new Headers(headers) };
}

test("bypasses mutations, Supabase, authentication and dynamic endpoints", () => {
  const { strategy } = worker();
  for (const mode of ["navigate", "cors"]) {
    for (const path of ["https://db.supabase.co/rest/v1/profiles", "https://db.supabase.co/_next/static/a.js",
      "https://other.example/icon-192.png", "/auth/confirm?token_hash=private", "/auth/user", "/api/me",
      "/rpc/vocabulary_list", "/rest/v1/profiles", "/login", "/register"]) {
      assert.equal(strategy(request(path, mode)), undefined, path);
    }
    for (const method of ["POST", "PUT", "DELETE", "PATCH", "HEAD"]) {
      assert.equal(strategy(request("/_next/static/a.js", mode, method)), undefined);
      assert.equal(strategy(request("/dashboard", mode, method)), undefined);
    }
  }
});

test("only allowlisted public assets use cache-first", () => {
  const { strategy } = worker();
  for (const path of ["/_next/static/chunks/a.js", "/_next/static/media/font.woff2",
    "/_next/static/chunks/a.css?dpl=dpl_ABC123", "/manifest.webmanifest", "/apple-touch-icon.png",
    "/icon-192.png", "/icon-512.png"]) assert.equal(strategy(request(path)), "static", path);
  for (const path of ["/", "/dashboard", "/profile", "/courses/a", "/vocabulary", "/quizzes/123",
    "/offline", "/profile?_rsc=abc", "/icon-192.png?token=secret", "/_next/static/a.js?user=123",
    "/_next/image", "/sw.js", "/other.js"]) {
    assert.equal(strategy(request(path)), undefined, path);
    assert.equal(strategy(request(path, "navigate")), "network", path);
  }
  for (const header of ["authorization", "range", "rsc"])
    assert.equal(strategy(request("/icon-512.png", "cors", "GET", { [header]: "1" })), undefined);
});

test("navigation never stores HTML or returns a previously visited document", async () => {
  const fallback = new Response("offline");
  const calls = [];
  const { navigate } = worker({
    fetch: async req => {
      if (req.url.endsWith("dashboard")) return new Response("private");
      throw new Error("offline");
    },
    caches: { open: async () => ({ match(key) { calls.push(key); return fallback; } }) },
  });
  assert.equal(await (await navigate(request("/dashboard", "navigate"))).text(), "private");
  assert.equal(await navigate(request("/profile", "navigate")), fallback);
  assert.deepEqual(calls, ["/offline"]);
});

test("rejects private, redirected, HTML and error responses for static assets", () => {
  const { safeResponse } = worker();
  const asset = { status: 200, type: "basic", headers: new Headers({ "content-type": "text/css" }) };
  assert.ok(safeResponse(asset));
  for (const override of [{ status: 404 }, { redirected: true }, { type: "opaque" },
    { headers: new Headers({ "content-type": "text/html; charset=utf-8" }) },
    { headers: new Headers({ "cache-control": "private" }) },
    { headers: new Headers({ "cache-control": "no-store" }) }])
    assert.equal(safeResponse({ ...asset, ...override }), false);
});

test("activation removes only older application caches", async () => {
  const removed = [];
  const { events } = worker({
    caches: { keys: async () => ["ela-static-v0", "ela-static-v1", "other"], delete: key => removed.push(key) },
  });
  let work;
  events.activate({ waitUntil(promise) { work = promise; } });
  await work;
  assert.deepEqual(removed, ["ela-static-v0"]);
});

test("install only follows public build assets and sends no session credentials", async () => {
  const stored = new Map();
  const markup = [
    '<link href="/_next/static/chunks/app.css">',
    '<script src="/_next/static/chunks/app.js"></script>',
    '<link href="/_next/static/media/font.woff2">',
    '<a href="/dashboard">Dashboard</a>',
    '<script src="https://db.supabase.co/_next/static/sdk.js"></script>',
    '<link href="/_next/static/../../auth/confirm">',
  ].join("");
  const { install, staticAsset } = worker({
    caches: { open: async () => ({
      put: async (key, response) => stored.set(key, response),
      match: key => stored.get(key),
    }) },
    fetch: async (url, options) => {
      assert.equal(options.credentials, "omit");
      assert.equal(options.redirect, "error");
      assert.equal(options.referrerPolicy, "no-referrer");
      const response = new Response(url === "/offline" ? markup : "asset", {
        headers: { "content-type": url === "/offline" ? "text/html" : "text/plain" },
      });
      return Object.defineProperty(response, "type", { value: "basic" });
    },
  });
  await install();
  assert.deepEqual([...stored.keys()].sort(), [
    "/_next/static/chunks/app.css", "/_next/static/chunks/app.js", "/_next/static/media/font.woff2",
    "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/manifest.webmanifest", "/offline",
  ]);
  const lazy = request("/_next/static/chunks/lazy.js");
  await staticAsset(lazy);
  const cached = stored.get(lazy.url);
  assert.ok(cached);
  assert.equal(await staticAsset(lazy), cached);
});
