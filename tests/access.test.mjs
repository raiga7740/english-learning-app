import { test } from "node:test";
import assert from "node:assert/strict";
import { isPrivatePath } from "../src/lib/supabase/access.ts";

const privatePaths = [
  "/dashboard", "/vocabulary", "/profile", "/flashcards", "/quizzes/123",
  "/courses/first-conversations", "/courses/first-conversations/greetings",
];
const publicPaths = [
  "/", "/login", "/register", "/courses", "/courses/",
  "/courses/preview/first-conversations/greetings",
];

test("private and public routing", () => {
  for (const path of privatePaths) assert.equal(isPrivatePath(path), true, path);
  for (const path of publicPaths) assert.equal(isPrivatePath(path), false, path);
});

test("anonymous requests through Next.js", { skip: !process.env.TEST_ORIGIN }, async () => {
  for (const path of [...privatePaths, ...publicPaths]) {
    if (path === "/courses/") continue; // Next.js normalizes trailing slashes.
    const url = new URL(path, process.env.TEST_ORIGIN);
    const result = await fetch(url, { redirect: "manual" });
    if (privatePaths.includes(path)) {
      assert.equal(result.status, 307, path);
      assert.equal(new URL(result.headers.get("location"), url).pathname, "/login", path);
    } else {
      assert.equal(result.status, 200, path);
      if (path.includes("/preview/")) {
        const body = await result.text();
        assert.match(body, /Menyapa teman/);
        assert.doesNotMatch(body, /Tandai Selesai/);
      }
    }
  }
});

test("non-preview lessons are unavailable through preview URLs", { skip: !process.env.TEST_ORIGIN }, async () => {
  for (const slug of ["introductions", "goodbyes", "missing"]) {
    const url = new URL(`/courses/preview/first-conversations/${slug}`, process.env.TEST_ORIGIN);
    const result = await fetch(url, { redirect: "manual" });
    const body = await result.text();
    // App Router may have started streaming before notFound().
    assert.ok(result.status === 404 || (result.status === 200 && body.includes("Halaman tidak ditemukan")), slug);
    assert.doesNotMatch(body, /My name is Rani|See you tomorrow, Sam/);
  }
});

test("security headers and confirmation redirect", { skip: !process.env.TEST_ORIGIN }, async () => {
  for (const path of ["/", "/login", "/dashboard", "/auth/confirm", "/unknown-page"]) {
    const url = new URL(path, process.env.TEST_ORIGIN);
    const response = await fetch(url, { redirect: "manual" });
    assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
    assert.equal(response.headers.get("x-frame-options"), "DENY", path);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer", path);
    assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/, path);
    if (path === "/auth/confirm") {
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.equal(new URL(response.headers.get("location"), url).href, new URL("/login?notice=expired", url).href);
    }
    if (path === "/unknown-page") {
      assert.equal(response.status, 404);
      assert.match(await response.text(), /Halaman tidak ditemukan/);
    }
  }
});
