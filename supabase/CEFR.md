# Acuan penyusunan kurikulum A1 dan A2

Kolom `level` menunjukkan jenjang latihan. Kosakata A1 digunakan kembali di A2 untuk menceritakan pengalaman, membuat janji, dan menulis pesan. Penyelesaian materi menghasilkan lencana internal. Tes enam soal hanya menyarankan titik awal belajar.

## Cakupan dan tujuan

[Council of Europe, CEFR Global Scale](https://www.coe.int/en/web/common-European-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale) menjadi acuan kemampuan komunikasi. [British Council dan Eaquals, Core Inventory](https://www.eaquals.org/wp-content/uploads/Core-Inventory-Posters-2018-update.pdf) membantu memetakan tujuan itu ke bentuk kalimat yang diajarkan. CEFR tidak menetapkan satu daftar kata atau urutan pelajaran wajib.

| Kursus | Tugas akhir yang bisa diamati | Pola bahasa |
|---|---|---|
| A1 · Percakapan pertama | Membuka percakapan, menyebutkan asal, lalu berpamitan | Sapaan, bentuk *be*, kata ganti dan kepemilikan |
| A1 · Rutinitas harian | Bertanya tentang jam dan menceritakan kebiasaan di rumah | [Simple present](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple), *do/does*, waktu dengan *at* |
| A1 · Makanan & belanja | Memesan makan siang, menanyakan harga, menyebut jumlah dan takaran | [Memesan di kafe](https://learnenglish.britishcouncil.org/free-resources/listening/a1/ordering-cafe), [kata benda dan jumlah](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/nouns-countable-uncountable) |
| A1 · Tempat & arah | Bertanya tentang satu tujuan bus dan mengikuti dua petunjuk singkat | Imperatif, *where*, *can*, *in/on/near/between* |
| A2 · Cerita masa lalu | Menceritakan dua kejadian saat liburan dan menanyakan pengalaman teman | [Simple past](https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/past-continuous-past-simple), kata kerja beraturan dan tidak beraturan, *did*, *was/were* |
| A2 · Rencana masa depan | Menyampaikan niat, menawarkan bantuan spontan, menyepakati hari dan jam | *Be going to*, *will*, *let’s*, *on/at* |
| A2 · Kesehatan & perasaan | Menjelaskan kondisi, memberi alasan dan menyarankan istirahat | *Have* dengan nomina, *feel* dengan adjektiva, *because*, *should/shouldn’t* |
| A2 · Kerja & percakapan sopan | Meminta bantuan, mengubah jadwal rapat dan membandingkan dua ruangan | [Surel kerja A2](https://learnenglish.britishcouncil.org/sites/podcasts/files/LearnEnglish-Writing-A2-An-email-to-ask-a-colleague-to-do-something.pdf), *could*, *would like*, perbandingan dengan *than* |

## Pemeriksaan kosakata dan pelafalan

- Acuan utama adalah [Oxford 3000 menurut CEFR](https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf) dengan kelas kata dan makna yang dipakai. Dari 94 entri, 92 memiliki padanan lema di bagian A1 atau A2. Dua entri lain, *wake up* dan *sunny*, tercantum dalam [Cambridge A2 Key Vocabulary List](https://www.cambridgeenglish.org/tr/Images/506886-a2-key-2020-vocabulary-list.pdf). Untuk A1, *wake up* dipakai khusus dalam arti [bangun dari tidur](https://dictionary.cambridge.org/dictionary/english/wake).
- Perbedaan antarsumber diperiksa menurut konteks. Contohnya, [confirm](https://dictionary.cambridge.org/dictionary/english/confirm) dalam konteks janji temu diberi label B1 oleh Cambridge. Latihan sekarang meminta pelajar memeriksa waktu dengan *check*. [Stay up](https://dictionary.cambridge.org/dictionary/english/stay-up) diganti dengan pola sederhana tentang jam bekerja dan tidur.
- IPA memakai pelafalan Inggris Britania secara luas tanpa titik pemisah suku kata. Acuan termasuk [Cambridge Dictionary Pronunciation](https://dictionary.cambridge.org/pronunciation/english/), misalnya [museum](https://dictionary.cambridge.org/pronunciation/english/museum) dan [comfortable](https://dictionary.cambridge.org/pronunciation/english/comfortable). Variasi pelafalan wajar terjadi, terutama pada kata dalam kalimat dan suara sintetis peramban.
- Dialog, latihan, contoh, serta pembahasan ditulis khusus untuk aplikasi. Contoh situasi mencakup keberangkatan kereta di Bogor, belanja di Pasar Beringharjo, dan persiapan rapat di Surabaya.

## Penerapan

Setelah migrasi 008, jalankan `seed_cefr_a1_a2.sql` lalu `verify_cefr_a1_a2.sql` dengan akun uji yang sudah ada. Verifikasi berakhir dengan rollback. Seed mempertahankan baris lama saat terjadi konflik. Jika versi sebelumnya sudah diimpor, pengulangan seed tidak memperbarui teks atau kuis yang sudah ada. Periksa versi konten sebelum impor agar tidak mencampurkan kosakata dari dua revisi.
