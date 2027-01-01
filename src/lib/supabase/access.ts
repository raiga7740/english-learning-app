export function isPrivatePath(path: string) {
  const [, root, segment] = path.split("/");
  if (root === "courses") return Boolean(segment && segment !== "preview");
  return ["dashboard", "placement", "review", "vocabulary", "flashcards", "profile", "quizzes"].includes(root);
}
