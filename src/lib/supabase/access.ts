export function isPrivatePath(path: string) {
  const [, root, segment] = path.split("/");
  if (root === "courses") return Boolean(segment && segment !== "preview");
  return ["onboarding", "dashboard", "placement", "review", "vocabulary", "flashcards", "profile", "quizzes"].includes(root);
}

export function onboardingRedirect(path: string, completedAt: string | null) {
  const account = path === "/login" || path === "/register";
  if (completedAt) return account || path === "/onboarding" ? "/dashboard" : null;
  if (path === "/placement" || path === "/onboarding") return null;
  return account || isPrivatePath(path) ? "/onboarding" : null;
}
