import { test } from "node:test";
import assert from "node:assert/strict";
import { dailyGoals, onboardingPath, optionalName } from "../src/lib/profile.ts";
import { parseGoal } from "../src/lib/vocabulary.ts";
import { onboardingRedirect, isPrivatePath } from "../src/lib/supabase/access.ts";

test("daily presets and goal limits", () => {
  assert.deepEqual(dailyGoals.map(({ minutes }) => parseGoal(String(minutes))), [5, 10, 15, 20]);
  assert.equal(parseGoal("1440"), 1440);
  for (const value of ["0", "1441", "1.5", null]) assert.equal(parseGoal(value), null);
});

test("optional nickname distinguishes omitted and invalid input", () => {
  for (const name of [null, "", "  "]) assert.equal(optionalName(name), undefined);
  assert.equal(optionalName("  Rani  "), "Rani");
  for (const name of ["!!!", "x".repeat(101), "a\nb", 42]) assert.equal(optionalName(name), null);
});

test("only approved destinations resolve to paths", () => {
  assert.equal(onboardingPath("placement"), "/placement");
  assert.equal(onboardingPath("start_a1"), "/courses/first-conversations/greetings");
  assert.equal(onboardingPath("dashboard"), "/dashboard");
  for (const key of [null, "constructor", "__proto__", "/dashboard", "//example.org", "https://example.org", ["placement"]])
    assert.equal(onboardingPath(key), null);
});

test("private pages require setup once, placement and public previews stay accessible", () => {
  const done = "2027-01-01T00:00:00Z";
  assert.ok(isPrivatePath("/onboarding"));
  for (const path of ["/dashboard", "/profile", "/courses/first-conversations/greetings", "/review"]) {
    assert.equal(onboardingRedirect(path, null), "/onboarding");
    assert.equal(onboardingRedirect(path, done), null);
  }
  for (const path of ["/placement", "/courses/preview/a/b", "/courses", "/"]) {
    assert.equal(onboardingRedirect(path, null), null);
    assert.equal(onboardingRedirect(path, done), null);
  }
  assert.equal(onboardingRedirect("/onboarding", null), null);
  assert.equal(onboardingRedirect("/onboarding", done), "/dashboard");
  for (const path of ["/login", "/register"]) {
    assert.equal(onboardingRedirect(path, null), "/onboarding");
    assert.equal(onboardingRedirect(path, done), "/dashboard");
  }
});
