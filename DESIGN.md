# DESIGN.md — Panduan UI/UX & Design System

Dokumen ini adalah sumber kebenaran (*single source of truth*) bagi AI agent maupun developer agar seluruh halaman dan komponen **English Learning App** selalu konsisten secara visual, interaktif, dan aksesibel.

> Baca bersama [`PRODUCT.md`](./PRODUCT.md) untuk konteks produk & audiens, serta gunakan token dan class yang sudah tersedia di [`src/app/globals.css`](./src/app/globals.css) — **jangan membuat warna/style ad-hoc baru jika token atau class yang setara sudah ada.**

---

## 1. Arah Visual (Busuu × Duolingo)
- **Struktur & ketenangan (Busuu):** alur kursus CEFR A1 yang jelas, kanvas terang hangat yang nyaman di mata, tipografi bersih, dan ruang bernapas cukup.
- **Interaktivitas & umpan balik (Duolingo):** tombol taktil dengan sensasi tekan halus, progress bar tegas, chip XP/streak, serta warna semantik langsung untuk jawaban benar/salah dan penilaian kosakata SM-2.
- **Prinsip utama:** *mobile-first* untuk pelajar Indonesia (pemula A1), fokus keterbacaan, dan bebas elemen dekoratif berlebihan.

---

## 2. Design Tokens (Warna)

Semua token didefinisikan di `@theme` dalam [`src/app/globals.css`](./src/app/globals.css).

| Peran | Token CSS | Hex | Penggunaan |
|---|---|---|---|
| Kanvas utama | `--color-canvas` | `#f8f7f2` | Latar `body` dan header sticky semi-transparan |
| Permukaan kartu | `--color-surface` | `#ffffff` | Card, input form, tombol `secondary`, flashcard depan |
| Teks utama | `--color-ink` | `#151e36` | Judul, teks penting, isi bacaan |
| Teks sekunder | `--color-muted` | `#4b566d` | Deskripsi, metadata, label non-aktif (≥ 4.5:1) |
| Garis / border | `--color-line` | `#d9deeb` | Divider, border kartu default, footer |
| **Primary (Cobalt)** | `--color-primary` | `#2446cc` | CTA utama, link aktif, progress bar berjalan |
| Primary Hover | `--color-primary-hover` | `#1c38a8` | Hover tombol utama & teks kontras di atas `--color-soft` |
| Primary Depth | `--color-primary-depth` | `#172e88` | Border bawah tombol taktil `primary` |
| Primary Soft / Border | `--color-soft` / `--color-soft-border` | `#eaf0ff` / `#b8c7f5` | Latar highlight, section kurikulum, pill aktif |
| **Success (Hijau)** | `--color-success` | `#147a45` | Benar, lulus kuis, materi selesai, rating `Mudah`, target tercapai |
| Success Hover / Depth | `--color-success-hover` / `--color-success-depth` | `#106338` / `#0c4f2c` | Hover & border bawah `.success-btn` |
| Success Soft / Border | `--color-success-soft` / `--color-success-border` | `#e6f6ed` / `#98d8b7` | Badge/panel benar, lulus, node silabus selesai |
| **Streak / XP (Amber)** | `--color-streak` / `--color-streak-fill` | `#a65107` / `#d97706` | Chip XP, hari beruntun, badge kata siap diulang |
| Streak Soft / Border | `--color-streak-soft` / `--color-streak-border` | `#fef3dc` / `#f4cf86` | Latar chip XP/streak & hasil kuis belum lulus |
| **Warn (Oranye)** | `--color-warn` | `#b54708` | Rating flashcard `Sulit`, banner belum lulus |
| Warn Soft / Border | `--color-warn-soft` / `--color-warn-border` | `#fff2e7` / `#f4c298` | Latar tombol `Sulit` & panel peringatan |
| **Danger (Merah)** | `--color-danger` | `#b42318` | Salah, error form, rating flashcard `Lagi` |
| Danger Soft / Border | `--color-danger-soft` / `--color-danger-border` | `#fef0ee` / `#f0b3ad` | Latar alert, pembahasan salah, tombol `Lagi` |

Aturan kontras:
- Teks normal wajib ≥ **4.5:1**, teks besar/ikon bermakna ≥ **3:1**.
- Jangan memakai warna abu-abu netral untuk teks sekunder di atas latar berwarna — turunkan dari warna/foreground permukaan tersebut.

---

## 3. Tipografi
- **Satu keluarga font:** `Plus Jakarta Sans` (variable, *self-hosted* di `src/app/fonts/plus-jakarta-sans-latin.woff2`).
- **Heading (`h1`, `h2`, `h3`):** `font-weight: 800`, `line-height: 1.14`, `text-wrap: balance`, `letter-spacing: -0.025em` s.d. `-0.035em`.
  - `h1`: `clamp(2rem, 4.8vw, 3.375rem)` (hero landing: `clamp(2.4rem, 5vw, 4.35rem)`).
  - `h2`: `clamp(1.375rem, 2.8vw, 1.875rem)`.
- **Isi bacaan (`.reading`):** `1.125rem` (`--text-reading`), `line-height: 1.75`, lebar maksimal `46rem` (`.reader`).
- **Angka:** gunakan `tabular-nums` untuk XP, streak, skor, persentase, durasi, dan waktu audio.
- **Multibahasa:** beri `lang="en"` pada kata/kalimat bahasa Inggris dan `lang="id"` untuk konteks bahasa Indonesia bila berbeda dari dokumen.

---

## 4. Layout, Spasi & Breakpoint Responsif

### Lebar Kontainer
- `.shell` (landing, header, footer, auth): `width: min(100% - 6rem, 76rem)`.
- `.study` (dasbor, katalog, silabus, kuis, kosakata): `width: min(100% - 2.25rem, 64rem)`.
- `.reader` (materi & kuis): `max-width: 46rem`.

### Breakpoint Standar (ikuti yang ada di `globals.css`)
- `≤ 65.625rem` (`1050px`): kurangi margin samping `.shell`.
- `≤ 56rem` (`896px`): `.mini-practice-box` menjadi 1 kolom; `.stats-grid` menjadi 2 kolom.
- `≤ 46.25rem` (`740px`): `.auth-layout` menjadi 1 kolom (sembunyikan `.auth-visual`); `.course-row` wrap aksi ke bawah.
- `≤ 43.125rem` (`690px`, mobile): `.shell` menjadi `calc(100% - 2rem)`; `.hero`, `.curriculum-grid`, `.benefits` menjadi 1 kolom; `.study-nav` pindah ke baris penuh di bawah brand; `.public-nav` disembunyikan.
- `≤ 24rem` (`384px`, ponsel sempit): sembunyikan `.brand-name` **bukan tombol CTA** — tombol utama di header wajib tetap terlihat.

### Radius & Elevasi
- Tombol / input kecil / pilihan kuis: `0.75rem`–`0.875rem`.
- Card / panel / `lesson-row` / `course-row`: `1rem`–`1.25rem`.
- Hero visual / `mini-practice-box` / flashcard: `1.5rem`.
- Pill / chip / `audio-bar` / progress bar / node indeks: `999px`.
- Shadow: gunakan offset vertikal lembut & blur (mis. `0 12px 28px -12px #13254e38`), **hindari** *hard offset shadow* (`4px 4px 0`).

---

## 5. Katalog Komponen & Pola Interaksi

Gunakan komponen dan class yang sudah ada sebelum membuat baru:

| Komponen / Class | Lokasi | Aturan Penggunaan |
|---|---|---|
| `StudyHeader` | `src/components/features/StudyHeader.tsx` | Sticky header untuk halaman publik (`homePreview`), login/register (`accountPage`), dan area belajar (`signedIn`, `section`). |
| `ButtonLink` / `.button` | `src/components/ui/ButtonLink.tsx` | Varian: `.primary`, `.secondary`, `.success-btn`, `.text-action`. Tinggi minimal `2.75rem`–`3.125rem` (touch target ≥ 44px). |
| `.stat-chip` | `globals.css` | Pill ringkas untuk level, XP, streak, status benar/salah, dan jumlah soal. Varian: `.chip-primary`, `.chip-success`, `.chip-streak`, `.chip-danger`. |
| `Icon` | `src/components/ui/Icon.tsx` | Satu-satunya sumber ikon SVG (`strokeWidth="1.9"`). Tersedia: `book`, `arrow`, `next`, `previous`, `check`, `checkBox`, `close`, `cards`, `chat`, `clock`, `level`, `play`, `pause`, `volume`, `flame`, `bolt`, `refresh`, `logout`, `down`. |
| `AudioBar` | `src/components/features/AudioBar.tsx` | Player audio kustom berbentuk pill (play/pause, seek bar, timer, kecepatan `0.75x`/`1x`/`1.25x`). Jangan pakai `<audio controls>` bawaan browser. |
| `PhraseSample` | `src/components/features/PhraseSample.tsx` | Kartu frasa interaktif di hero landing (audio Web Speech API + toggle arti + tombol berikutnya). |
| `MiniPractice` | `src/components/features/MiniPractice.tsx` | Latihan interaktif 1 menit di landing page dengan pilihan `A/B/C` dan umpan balik instan tanpa akun. |
| `QuizPlayer` | `src/components/features/QuizPlayer.tsx` | Soal satu per satu dengan progress bar persentase, badge huruf `.option-key` (`A`, `B`, `C`, `D`), dan tombol kumpulkan `.success-btn`. |
| `Vocabulary` | `src/components/features/Vocabulary.tsx` | Flashcard dua sisi terang (`.flip[data-side="front"|"back"]`) + 4 tombol penilaian SM-2 `.rating-btn` (`rating-1` Lagi, `rating-3` Sulit, `rating-4` Baik, `rating-5` Mudah). |
| `GoalForm` / `CompletionForm` | `src/components/features/` | Form target harian dan penyelesaian materi. |
| `.lesson-row` & `.lesson-index` | `globals.css` | Item daftar materi/kuis/riwayat. Tambahkan `.is-done` pada `.lesson-index` untuk item selesai/lulus. |
| `progress` + `.is-complete` | `globals.css` | Bar progres biru saat berjalan, hijau (`.is-complete`) saat mencapai 100% / target tercapai. |
| `.skeleton` | `globals.css` | Placeholder loading dengan animasi shimmer halus (digunakan di `src/app/loading.tsx`). |

---

## 6. Motion & Animasi
- Seluruh animasi/transisi wajib dibungkus `@media (prefers-reduced-motion: no-preference)`.
- Durasi mikro-interaksi: `0.12s`–`0.16s` (`ease`) untuk hover, focus, border, dan efek tekan tombol (`translateY(1px)` tanpa mengubah layout sekitar).
- Animasi khusus yang sudah dipakai: flip flashcard (`turn-card`, `0.22s ease-out`) dan shimmer skeleton (`1.3s`).
- Hindari animasi *fade-slide-up* berulang di setiap section.

---

## 7. Aksesibilitas & UX Copywriting
- Wajib memiliki `<main id="konten" tabIndex={-1}>` agar `skip-link` bekerja.
- Semua tombol/kontrol interaktif minimal `44px` (`2.75rem`), punya label deskriptif (`aria-label` untuk tombol ikon saja), dan state dinamis diumumkan dengan `role="status"` / `role="alert"` / `aria-live="polite"`.
- **Bahasa antarmuka:** bahasa Indonesia sederhana, kalimat aktif, ramah untuk pemula A1. Contoh: `"Coba materi gratis"`, `"Lanjutkan kursus"`, `"Kumpulkan jawaban"`, bukan istilah teknis.
- Pesan error menjelaskan **apa yang terjadi dan cara memperbaikinya**, tanpa meminta maaf berlebihan.

---

## 8. Larangan Desain (Guardrails)
- **Jangan** memakai emoji sebagai ikon struktural/navigasi (tambahkan path SVG di `Icon.tsx`).
- **Jangan** menambahkan *eyebrow/kicker* kecil di atas `h1`/`h2`.
- **Jangan** memberi `border-bottom`/`border-left` tebal satu sisi pada elemen statis/logo/card bulat (gunakan full border, `box-shadow` lembut, atau leading icon badge). Border bawah tebal hanya untuk kontrol tekan taktil (`.button`, `.mini-option`, `.rating-btn`, `.lesson-row`, `.flip`).
- **Jangan** mengubah logika backend, Supabase RLS, server actions, atau schema RPC saat melakukan perubahan UI.
- **Jangan** menyembunyikan CTA utama di header pada layar ponsel kecil (`≤ 375px`).

---

## 9. Checklist Sebelum Selesai
1. Sudah memakai token dari `src/app/globals.css` dan komponen yang ada (tidak duplikasi style).
2. Tampilan aman di desktop, tablet, dan mobile (`375px`), tanpa horizontal overflow.
3. Kontras teks ≥ 4.5:1, fokus keyboard terlihat jelas (`:focus-visible`), dan touch target ≥ 44px.
4. `prefers-reduced-motion` dihormati untuk transisi/animasi baru.
5. Sudah menjalankan verifikasi:
   ```bash
   npm run typecheck && npm run lint && node --test tests/*.mjs && npm run build
   ```
