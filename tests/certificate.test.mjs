import { test } from "node:test";
import assert from "node:assert/strict";
import { certificateLevel, levelProgress } from "../src/lib/levels.ts";
import { certificateSummary, nextCertificateLevel, quizStats } from "../src/lib/certificate.ts";

test("certificate accepts only active level codes, case insensitive", () => {
  for (const code of ["A1", "a1", "A2", "a2", "B1", "b1"]) assert.equal(certificateLevel(code), code.toUpperCase());
  for (const code of ["B2", "C2", " A1", "", "foo", "A1/other", null, ["A1"]])
    assert.equal(certificateLevel(code), null);
});

test("graduation requires all lessons in each published course of the chosen level", () => {
  const progress = completed => levelProgress([
    { level: "A1", total: 2, completed: 2 },
    { level: "A1", total: 3, completed },
    { level: "A2", total: 1, completed: 0 },
  ]);
  assert.equal(progress(2)[0].complete, false);
  assert.equal(progress(3)[0].complete, true);
  assert.equal(progress(3)[1].complete, false);
  assert.equal(levelProgress([])[0].complete, false);
});

test("retakes count once, scores include zero and ignore missing marks", () => {
  const attempt = (quiz_id, score_percent) => ({ quiz_id, score_percent, is_passed: score_percent >= 70 });
  assert.deepEqual(quizStats([attempt("a", 70), attempt("a", 90), attempt("b", 0), attempt("c", null)]),
    { passed: 1, average: 45 });
  assert.deepEqual(quizStats([]), { passed: 0, average: null });
});

test("copy uses WIB, Indonesian numbers, real totals and honest fallbacks", () => {
  const input = { name: " Rani ", level: "A1 · Pemula", completedAt: "2026-12-31T18:00:00Z",
    lessons: 12, passed: 3, average: 87.5, saved: 30, mastered: 8, xp: 1250 };
  const { text } = certificateSummary(input);
  for (const phrase of ["Internal English Learning App", "Rani telah", "A1 · Pemula", "1 Januari 2027 WIB",
    "Materi selesai: 12", "Kuis lulus: 3", "87,5%", "Kata tersimpan: 30", "Kata dikuasai: 8", "1.250"])
    assert.ok(text.includes(phrase), phrase);
  const missing = certificateSummary({ ...input, name: " ", completedAt: null, average: null });
  assert.equal(missing.name, "Pelajar");
  assert.equal(missing.finished, null);
  assert.match(missing.text, /Belum ada nilai/);
});

test("sertifikat mengarah ke jenjang aktif berikutnya atau peta jenjang", () => {
  assert.equal(nextCertificateLevel("A1"), "A2");
  assert.equal(nextCertificateLevel("A2"), "B1");
  assert.equal(nextCertificateLevel("B1"), null);
});
