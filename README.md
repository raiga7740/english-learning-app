# English Learning App

Aplikasi belajar bahasa Inggris untuk penutur bahasa Indonesia. Next.js App Router, TypeScript dan Tailwind CSS menampilkan materi A1 dan A2, kuis, kartu kosakata SM-2 dan dasbor. Supabase Auth mengelola sesi. PostgreSQL menerapkan RLS, menilai kuis, menjadwalkan kartu dan mencatat XP serta hari belajar menurut Asia/Jakarta (WIB).

Beranda, formulir akun, katalog dan pratinjau gratis terbuka untuk umum. Silabus, materi lengkap, kuis, kosakata dan progres memerlukan sesi. Font Plus Jakarta Sans Latin disajikan dari proyek ini ([lisensi OFL](src/app/fonts/OFL.txt)).

## 1. Persiapan lokal di Linux

Gunakan Node.js 26.x, npm dan Git. Jalankan dari akar proyek. Pakai proyek Supabase terpisah untuk pengembangan dan produksi.

```bash
node --version
npm ci
cp -n .env.example .env.local
```

Isi dua variabel berikut pada `.env.local` untuk pengembangan dan di **Environment Variables** Vercel untuk produksi. Ambil keduanya dari proyek Supabase yang sama melalui Connect atau Settings → API Keys.

| Variabel wajib | Nilai |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL HTTPS, tanpa akhiran /rest/v1 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key atau anon key lama |

Keduanya dapat dilihat klien. Jangan gunakan secret key, kunci administratif, kata sandi database atau JWT secret. Aplikasi tidak memerlukan koneksi database langsung. Jangan bagikan cookie, tautan konfirmasi atau tangkapan layar berisi token.

## 2. Database produksi

Pastikan ID proyek benar. Cadangkan database yang sudah berisi data dan periksa migrasi yang sudah diterapkan. Pada proyek baru jalankan setiap berkas **utuh** secara terpisah lewat Supabase SQL Editor, berurutan. Hentikan saat terjadi kesalahan. Untuk instalasi lama, jalankan hanya langkah yang belum diterapkan.

1. [schema.sql](supabase/schema.sql) — tabel, RLS, izin dan pemicu profil. Hanya sekali pada proyek baru.
2. Jalankan berkas di [supabase/migrations](supabase/migrations) satu per satu dari `003_complete_lesson.sql` sampai `010_onboarding.sql` sesuai nomor. Selesaikan transaksi 006 sebelum menjalankan 007.
3. Jalankan [seed.sql](supabase/seed.sql) untuk kursus pertama. URL audio masih kosong.
4. Khusus pengembangan, [seed_interactive_quizzes.sql](supabase/seed_interactive_quizzes.sql) menambah kuis contoh berisi tiga soal. Kuis ini tampil di silabus. Lewati langkah ini di produksi.
5. Jalankan [seed_cefr_a1_a2.sql](supabase/seed_cefr_a1_a2.sql) untuk tujuh kursus berikutnya.
6. Jalankan `supabase/seed_more_a2_questions.sql` untuk A2 dan tes penempatan, lalu [seed_more_a1_questions.sql](supabase/seed_more_a1_questions.sql) untuk A1.

Di proyek pengembangan dengan kuis contoh dan akun uji, jalankan semua berkas `supabase/verify*.sql` secara terpisah hingga `ROLLBACK`. Jangan memasukkannya sebagai migrasi. Pastikan ada 8 kursus, 24 materi, 94 kata dan 90 soal utama (40 A1, 40 A2, 10 penempatan). Tiga soal contoh dihitung terpisah.

Sebelum membuka akses produksi, jalankan kueri baca ini. Empat hasil harus bernilai `false`.

```sql
select r, t, has_any_column_privilege(r, t, 'SELECT') as bisa_membaca
from unnest(array['anon','authenticated']) as roles(r)
cross join unnest(array['public.quiz_questions','public.quiz_options']) as tables(t);
```

RPC `quiz_items` hanya mengirim ID dan teks. `submit_quiz` memeriksa jawaban lalu menyimpan hasil. Riwayat hanya untuk pemilik setelah pengumpulan. **Seed memuat kunci soal contoh.** Gunakan repositori privat jika ingin membatasi akses. Untuk soal rahasia, masukkan bank soal produksi secara terpisah melalui jalur admin tepercaya. Jangan simpan kuncinya di Git.

## 3. Validasi sebelum rilis

Untuk pengembangan, atur Auth seperti langkah 6 dengan origin `http://localhost:3000` di proyek pengembangan. Gunakan `npm run dev` selama mengedit. Hentikan server pengembangan sebelum pengujian produksi lokal.

```bash
npm run lint
npm run typecheck  # tsc --noEmit
node --test --test-isolation=none tests/*.test.mjs
npm audit --omit=dev
npm run build
npm run start
```

Di terminal kedua, jalankan kembali dengan server aktif dan seed A1. Tanpa TEST_ORIGIN, empat tes HTTP dilewati.

```bash
TEST_ORIGIN=http://localhost:3000 node --test --test-isolation=none tests/*.test.mjs
```

## 4. Commit dan push ke GitHub

Buat repositori privat kosong di GitHub bila belum ada. Gunakan SSH yang sudah terautentikasi. Untuk folder baru tanpa riwayat saja, jalankan `git init -b main`. Jika seharusnya ada riwayat tetapi Git tidak mengenalinya, pulihkan atau klon repositori asli dahulu.

```bash
git status --short --branch
git remote -v
git check-ignore -v --no-index .env.local .env.production .vercel/project.json
git ls-files -ci --exclude-standard
git log --all --oneline -- '.env*' ':!.env.example' '*.pem' '*.key' '.npmrc'
```

Tinjau hasil. Perintah terakhir hanya mencari nama berkas di riwayat. Periksa juga isi riwayat dengan pemindai rahasia sebelum publikasi. Jika file lokal pernah dilacak, keluarkan dari indeks dengan `git rm --cached -- .env.local`. Jika rahasia pernah ter-commit, hentikan push, cabut atau rotasi rahasia dan bersihkan riwayat terkait. Aturan ignore tidak menghapus riwayat.

```bash
git add -- .gitignore .env.example README.md PRODUCT.md package.json package-lock.json \
  next.config.ts eslint.config.mjs postcss.config.mjs tsconfig.json src supabase tests
git diff --cached --check
git diff --cached --name-only
git diff --cached
```

Pastikan hanya perubahan yang diinginkan masuk, termasuk font dan lisensi. Contoh berikut mengasumsikan cabang rilis main. Ganti pemilik dan nama repo. Lewati penambahan origin bila sudah benar. Untuk cabang terlindungi, push cabang kerja dan gabungkan lewat pull request.

```bash
git commit -m "Siapkan keamanan, antarmuka dan panduan deployment Fase 6"
git remote add origin git@github.com:PEMILIK/english-learning-app.git
git push -u origin main
```

## 5. Deploy ke Vercel

1. Di Vercel pilih **Add New → Project**, hubungkan GitHub dan impor repositori. Pilih root berisi package.json, preset Next.js, cabang produksi main dan [Node.js 26.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
2. Gunakan `npm ci` untuk instalasi, `npm run build` untuk build dan direktori output bawaan Next.js. Vercel menjalankan aplikasi tanpa perintah start manual.
3. Tambahkan kedua [variabel lingkungan](https://vercel.com/docs/environment-variables) di langkah 1 untuk **Production**. Gunakan proyek uji terpisah untuk **Preview** dan **Development**. Perubahan variabel membutuhkan deployment baru.
4. Klik **Deploy**, periksa log build, commit dan domain HTTPS stabil di **Domains**. Jangan gunakan alamat deployment sementara untuk email pengguna. Selesaikan Auth dan pengujian sebelum membagikan domain.
5. Untuk pembaruan, push ke cabang kerja, uji Preview lalu gabungkan ke cabang produksi. Bila rilis gagal, pulihkan deployment sehat sebelumnya di **Deployments** dan periksa kompatibilitas skema. Rollback aplikasi tidak membatalkan migrasi database.

## 6. Supabase Auth setelah domain aktif

Ganti `belajar.example.com` dengan host produksi. Gunakan proyek Supabase produksi.

- Di **Authentication → URL Configuration**, isi **Site URL** dengan `https://belajar.example.com` tanpa garis miring akhir. Tambahkan **Redirect URLs** persis `https://belajar.example.com/auth/confirm`. Hindari wildcard produksi. [Panduan URL Supabase](https://supabase.com/docs/guides/auth/redirect-urls)
- Aktifkan penyedia Email, pendaftaran dan konfirmasi email. Siapkan SMTP produksi, verifikasi domain pengirim dan uji pengiriman ke alamat di luar tim.
- Di **Authentication → Email Templates → Confirm signup**, simpan tautan berikut sebagai isi email.

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}">Konfirmasi email saya</a>
```

Handler [auth/confirm](src/app/auth/confirm/route.ts) memanggil `verifyOtp` dengan tipe email. Tautan memakai Site URL secara langsung. Menambahkan URL Preview ke daftar izin saja tidak mengubah tujuan email. Untuk lokal gunakan Site URL `http://localhost:3000` dan Redirect URL `http://localhost:3000/auth/confirm` di proyek pengembangan. Setelah perubahan domain, perbarui kedua URL dan kirim email uji baru.

## 7. Checklist produksi

Gunakan dua akun uji baru dan jendela privat. Jalankan pemeriksaan anonim dari Linux dengan domain final tanpa garis miring akhir.

```bash
export TEST_ORIGIN=https://belajar.example.com
curl -sSI "$TEST_ORIGIN/" | grep -Ei '^(HTTP/|x-content-type-options:|referrer-policy:|x-frame-options:|content-security-policy:)'
node --test --test-isolation=none tests/*.test.mjs
```

- [ ] Periksa HTTPS, font dan header `nosniff`, `same-origin` (khusus /auth/confirm gunakan `no-referrer`), `DENY` serta `frame-ancestors 'none'`. Periksa log Vercel dan Supabase tanpa membagikan token.
- [ ] Buka /, /login, /register, /courses dan /courses/preview/first-conversations/greetings. Pratinjau gratis tidak menyimpan progres. Ganti greetings dengan introductions untuk memastikan isi privat tidak tampil. URL acak menampilkan halaman 404.
- [ ] Tanpa sesi, /dashboard, /vocabulary, /courses/first-conversations, materi lengkap dan /quizzes/[id] menuju /login. Daftar, buka email baru, pastikan domain benar dan atur target di onboarding dan pastikan dasbor menampilkan profil A1. Uji tautan bekas, kata sandi salah, masuk, muat ulang, penyegaran sesi dan keluar.
- [ ] Selesaikan tiga materi. Progres menjadi 33,33%, 66,67% lalu 100%. Pengulangan tidak menambah XP. Uji audio HTTPS bila tersedia.
- [ ] Masuk ke kuis dari silabus tanpa parameter attempt. Di DevTools → Network, matikan cache, bersihkan daftar lalu muat ulang. Sebelum mengumpulkan, termasuk ketika berpindah soal, periksa respons HTML, RSC dan Fetch/XHR. Pastikan tidak ada `is_correct`, `explanation`, kunci atau kalimat “Good morning digunakan saat menyapa pada pagi hari.” Teks pilihan memang terlihat.
- [ ] Kumpulkan kuis Percakapan pertama dengan 6, 8 lalu 10 jawaban benar. Harapkan 60%, 80%, 100% dan tambahan 0, 20, 0 XP. Pembahasan muncul setelah pengumpulan. Buka ulang riwayat tanpa log baru. Akun kedua tidak boleh membaca URL hasil akun pertama.
- [ ] Simpan empat kata dari materi. Di /vocabulary nilai empat kartu baru dengan Lagi, Sulit, Baik dan Mudah. Harapkan 0, 1, 1, 1 XP. Coba kartu sama di dua tab, hanya satu diterima. Muat ulang dan pastikan kartu terjadwal tidak muncul lagi hari itu. Uji SM-2 lintas hari, sukses pertama berinterval 1 hari, kedua 6 hari, Lagi mengulang dari awal.
- [ ] Di /dashboard ubah target menjadi 1 menit, muat ulang dan pastikan target tercapai pada 60 detik. Tolak 0, pecahan dan 1441. Waktu tab aktif merupakan estimasi. Periksa pergantian hari pukul 00.00 WIB, kartu jatuh tempo, total detik dan hari beruntun. Akun kedua memiliki progres dan target sendiri.
- [ ] Periksa seluruh rute pada ponsel 375 px, tablet dan desktop. Uji Tab, Enter, fokus, gerakan terbatas, teks panjang, pemuatan, kondisi kosong dan pemulihan setelah koneksi gagal.

Di SQL Editor, cocokkan tanggal aktivitas akun uji dengan WIB. Ganti UUID contoh. Periksa aktivitas sebelum dan setelah tengah malam.

```sql
select activity_type, activity_date, created_at at time zone 'Asia/Jakarta' as waktu_wib,
       duration_seconds, xp_earned
from public.study_activity_logs
where user_id = '00000000-0000-0000-0000-000000000000'
order by created_at desc limit 30;
```
