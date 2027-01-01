// Bump the version when the offline shell, icons or manifest change.
const PREFIX = "ela-static-";
const CACHE = PREFIX + "v1";
const OFFLINE = "/offline";
const PUBLIC_FILES = ["/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png"];

function isAsset(url) {
  if (url.origin !== self.location.origin) return false;
  if (PUBLIC_FILES.includes(url.pathname)) return !url.search;
  // Vercel may append its deployment ID. Never persist arbitrary query strings.
  return url.pathname.startsWith("/_next/static/") &&
    (!url.search || /^\?dpl=dpl_[\w-]+$/.test(url.search));
}

function strategy(request) {
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || /^\/(auth|api|rest|rpc|login|register)(\/|$)/.test(url.pathname)) return;
  if (request.mode === "navigate") return "network";
  if (request.headers.has("authorization") || request.headers.has("range") || request.headers.has("rsc")) return;
  if (isAsset(url)) return "static";
}

// Fetch a fresh public resource without carrying cookies, headers or referrers
// from the page. Cache only URL keys, never the originating Request.
async function fetchPublic(url) {
  return fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", redirect: "error" });
}

function safeResponse(response, html = false) {
  return response.status === 200 && response.type === "basic" && !response.redirected &&
    !/private|no-store/i.test(response.headers.get("cache-control") || "") &&
    /^text\/html\b/i.test(response.headers.get("content-type") || "") === html;
}

async function install() {
  const page = await fetchPublic(OFFLINE);
  if (!safeResponse(page, true)) throw new Error("Offline page unavailable");

  // Discover the build-specific Turbopack chunks, stylesheet and preloaded font.
  const files = new Set(PUBLIC_FILES);
  const html = await page.clone().text();
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    const url = new URL(path, self.location.origin);
    if (isAsset(url)) files.add(path);
  }
  const cache = await caches.open(CACHE);
  await Promise.all([...files].map(async path => {
    const response = await fetchPublic(path);
    if (!safeResponse(response)) throw new Error("Offline asset unavailable");
    await cache.put(path, response);
  }));
  await cache.put(OFFLINE, page);
}

self.addEventListener("install", event => event.waitUntil(install()));

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function staticAsset(request) {
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(request.url);
  if (hit) return hit;
  const response = await fetchPublic(request.url);
  if (cache && safeResponse(response)) {
    await cache.put(request.url, response.clone()).catch(() => {});
  }
  return response;
}

async function navigate(request) {
  try {
    return await fetch(request, { cache: "no-store" });
  } catch {
    const cache = await caches.open(CACHE);
    return (await cache.match(OFFLINE)) || Response.error();
  }
}

self.addEventListener("fetch", event => {
  const rule = strategy(event.request);
  if (rule === "network") event.respondWith(navigate(event.request));
  if (rule === "static") event.respondWith(staticAsset(event.request));
});
