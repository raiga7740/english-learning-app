-- Run after the A1/A2 seeds. See CEFR.md for the language audit.
begin;

insert into public.courses(id,slug,title,description,level,skill,sort_order,is_published) values
('ce000009-0000-4000-8000-000000000001','experiences-and-stories','Pengalaman & cerita hidup','Ceritakan pengalaman pertama, persahabatan, dan hal yang sudah kamu capai.','B1','grammar',9,true),
('ce000010-0000-4000-8000-000000000001','opinions-and-discussions','Pendapat & diskusi','Tanggapi pendapat teman dengan sopan dan tawarkan pilihan lain beserta alasannya.','B1','speaking',10,true),
('ce000011-0000-4000-8000-000000000001','travel-and-solving-problems','Perjalanan & solusi masalah','Pastikan pesanan kamar, hadapi perubahan jadwal, dan minta bantuan saat bepergian.','B1','speaking',11,true),
('ce000012-0000-4000-8000-000000000001','career-and-daily-decisions','Karier & keputusan harian','Bicarakan aturan kerja, peluang melamar, dan keputusan yang akan kamu ambil.','B1','grammar',12,true)
on conflict do nothing;

create temporary table b1_lessons (
  unit int, pos int, slug text, title text, scene text, dialogue text, grammar text, task text,
  words text, primary key(unit,pos)
) on commit drop;

-- word | British IPA | part of speech | meaning | example | translation
insert into b1_lessons values
(9,1,'first-show','Pertama kali tampil','Setelah pentas di Solo, Tika bertanya tentang pengalaman Bayu bermain angklung.',
$$Tika: Have you ever played in front of so many people?
Bayu: No, never! My first performance was at school last June. Only ten people came.
Tika: What was the biggest challenge tonight?
Bayu: I had to start the last song alone. I’m proud of that.
Tika: You should be. That’s a real achievement!$$,
$$Tanyakan pengalaman sampai sekarang dengan *Have you ever + past participle ...?* Jawaban *I’ve never played here before* berarti belum pernah bermain di sini. Begitu waktunya jelas dan sudah lewat, gunakan *simple past*. Bandingkan *I’ve played at school* dengan *I played at school last June*.$$,
'Tanyakan apakah temanmu pernah tampil di sekolah. Minta ia menyebutkan kapan dan siapa yang datang.',
$$performance|pəˈfɔːməns|noun|pertunjukan|Our first performance was in Solo.|Pertunjukan pertama kami di Solo.
challenge|ˈtʃælɪndʒ|noun|tantangan|Playing alone was a challenge.|Bermain sendirian menjadi tantangan.
proud|praʊd|adjective|bangga|I’m proud of our team.|Saya bangga pada tim kami.
achievement|əˈtʃiːvmənt|noun|pencapaian|Learning the whole song was a big achievement.|Bisa memainkan seluruh lagu itu merupakan pencapaian besar.$$),

(9,2,'old-friends','Teman sejak kecil','Dua teman lama mengajak Tika berjalan kaki di kampung mereka di Semarang.',
$$Tika: How long have you two known each other?
Ayu: We’ve been friends since childhood. We used to explore this neighbourhood together.
Dian: Remember the day we got lost behind the market?
Ayu: Of course! That was the start of our friendship.
Dian: And we’ve lived on the same street for fifteen years now.$$,
$$Untuk keadaan yang masih berlangsung, pakai *have* atau *has* diikuti bentuk ketiga kata kerja. *Since childhood* menyebut titik awal, sedangkan *for fifteen years* menyebut lamanya. Dalam *How long have you known ...?*, bentuk ketiga *know* adalah *known*.$$,
'Sebutkan sejak kapan kamu mengenal seorang teman. Ulangi jawabanmu dengan durasi dalam tahun.',
$$childhood|ˈtʃaɪldhʊd|noun|masa kecil|I spent my childhood in Semarang.|Saya menghabiskan masa kecil di Semarang.
friendship|ˈfrendʃɪp|noun|persahabatan|Our friendship began at school.|Persahabatan kami bermula di sekolah.
neighbourhood|ˈneɪbəhʊd|noun|lingkungan tempat tinggal|There’s a small market in my neighbourhood.|Ada pasar kecil di lingkungan tempat tinggal saya.
explore|ɪkˈsplɔː|verb|menjelajahi|Let’s explore the old town.|Mari kita jelajahi kota tua.$$),

(9,3,'photo-show','Persiapan pameran foto','Tika dan Bayu menyiapkan pameran foto kampus di Malang.',
$$Bayu: Have you chosen a photo for the exhibition yet?
Tika: I’ve already sent three! Have you sent yours?
Bayu: Not yet. I’m a bit embarrassed about my first photos.
Tika: Look at this one of the market. You’ve made a real effort to get the light right.
Bayu: Thanks. I feel more confident now. I’ll send that one.$$,
$$Letakkan *already* di antara kata bantu dan bentuk ketiga untuk hal yang sudah beres, sering kali lebih cepat dari dugaan. Letakkan *yet* di akhir pertanyaan atau kalimat negatif. *I haven’t sent mine yet* berarti foto saya belum terkirim sampai sekarang.$$,
'Tulis dua pesan tentang persiapan acara. Sebutkan satu hal yang sudah selesai dan satu yang belum.',
$$exhibition|ˌeksɪˈbɪʃən|noun|pameran|The exhibition opens on Friday.|Pameran itu dibuka hari Jumat.
confident|ˈkɒnfɪdənt|adjective|percaya diri|I feel confident about my work.|Saya percaya diri dengan karya saya.
embarrassed|ɪmˈbærəst|adjective|malu|I felt embarrassed when I forgot her name.|Saya merasa malu ketika lupa namanya.
effort|ˈefət|noun|usaha|She made an effort to arrive early.|Dia berusaha datang lebih awal.$$),

(10,1,'meeting-time','Menentukan waktu pertemuan','Nisa dan Edo menentukan waktu latihan kelompok di Bandung.',
$$Nisa: Personally, I think we should meet on Friday evening.
Edo: I see your point. It’s convenient for students. However, some of us work late.
Nisa: That’s a disadvantage. Would Saturday morning be better?
Edo: Yes, that sounds sensible. We could meet after breakfast.$$,
$$Buka pendapat pribadi dengan *Personally, I think ...* Akui alasan lawan bicara dengan *I see your point*. Untuk menyampaikan keberatan, akhiri kalimat pertama lalu mulai kalimat baru dengan *However,* dan jelaskan kendalanya.$$,
'Usulkan jam belajar bersama. Akui satu kelebihan waktu pilihan temanmu, lalu sampaikan keberatan dengan *however*.',
$$personally|ˈpɜːsənəli|adverb|menurut saya pribadi|Personally, I prefer mornings.|Saya pribadi lebih suka pagi hari.
disadvantage|ˌdɪsədˈvɑːntɪdʒ|noun|kekurangan|The main disadvantage is the cost.|Kekurangan utamanya adalah biaya.
convenient|kənˈviːniənt|adjective|sesuai dengan kebutuhan|Is Saturday convenient for you?|Apakah hari Sabtu cocok untukmu?
sensible|ˈsensəbəl|adjective|masuk akal|Taking a break sounds sensible.|Beristirahat sejenak terdengar masuk akal.$$),

(10,2,'quiet-park','Memilih tempat membaca','Klub baca di Bogor perlu memilih antara taman dan perpustakaan.',
$$Edo: Although the park is peaceful, there’s no roof. What if it rains?
Nisa: I still prefer the park, even though we got wet last week.
Edo: I’m not sure I agree. It’s unfair to choose without asking the others.
Nisa: You’re right. Let’s vote.
Edo: I like your attitude. Everyone gets a say.$$,
$$Gunakan *although* diikuti subjek dan kata kerja untuk mengakui fakta yang berlawanan dengan pendapatmu. *Even though* memberi penekanan lebih kuat. Jika bagian ini di depan, pisahkan dengan koma dan lanjutkan langsung ke gagasan utama tanpa *but*.$$,
'Tolak usulan membaca di taman dengan sopan. Akui dulu bahwa suasananya tenang, lalu jelaskan alasanmu.',
$$unfair|ʌnˈfeə|adjective|tidak adil|It’s unfair to leave Rina out.|Tidak adil jika Rina tidak diajak.
vote|vəʊt|verb|memberikan suara|We can vote after lunch.|Kita bisa memberikan suara setelah makan siang.
attitude|ˈætɪtʃuːd|noun|sikap|His attitude changed after the vote.|Sikapnya berubah setelah pemungutan suara.
peaceful|ˈpiːsfəl|adjective|tenang dan damai|The park is peaceful in the morning.|Taman itu tenang dan damai pada pagi hari.$$),

(10,3,'less-waste','Mengurangi sampah acara','Panitia kelas di Depok membahas minuman untuk acara hari Minggu.',
$$Nisa: Buying new cups every week is a waste of money.
Edo: I agree. What about the environmental cost of all that plastic?
Nisa: We could encourage people to bring a cup instead of buying one here.
Edo: Good idea. I’d be grateful if you could put that in the group chat.$$,
$$Setelah *instead of*, sebutkan benda atau kegiatan yang diganti. Bandingkan *tea instead of coffee* dan *bring a cup instead of buying one*. Untuk kegiatan, gunakan bentuk *-ing*. *I’d be grateful if you could ...* menyampaikan permintaan dengan sopan.$$,
'Tulis pesan untuk grup kelas. Usulkan satu kebiasaan pengganti dan jelaskan manfaatnya.',
$$waste|weɪst|noun|pemborosan|That trip was a waste of time.|Perjalanan itu membuang-buang waktu.
environmental|ɪnˌvaɪrəˈmentəl|adjective|terkait lingkungan|We discussed environmental problems in our city.|Kami membahas masalah lingkungan di kota kami.
grateful|ˈɡreɪtfəl|adjective|berterima kasih|I’m grateful for your help.|Saya berterima kasih atas bantuanmu.
encourage|ɪnˈkʌrɪdʒ|verb|mendorong|We encourage guests to bring water.|Kami mendorong tamu untuk membawa air.$$),

(11,1,'room-booking','Memastikan pesanan kamar','Sebelum naik kereta malam ke Yogyakarta, Lala menelepon penginapan.',
$$Lala: Hello, could you confirm my reservation for tonight, please?
Arif: Of course. May I have your name and time of arrival?
Lala: Lala Putri. Around midnight. Will I need other accommodation if the train is late?
Arif: No. If you arrive after midnight, I’ll leave your key with the guard.$$,
$$Untuk kemungkinan nyata, gunakan *if + present simple* sebagai syarat dan *will + kata kerja dasar* sebagai hasil. Dalam *If you arrive late, I’ll wait*, kedatangan masih akan terjadi, tetapi sesudah *if* cukup gunakan *arrive*. *I’ll* adalah singkatan *I will*.$$,
'Minta petugas memastikan pesananmu dengan sopan. Katakan bahwa kamu akan menelepon jika kereta terlambat.',
$$accommodation|əˌkɒməˈdeɪʃən|noun|tempat menginap|We need accommodation near the station.|Kami perlu tempat menginap dekat stasiun.
reservation|ˌrezəˈveɪʃən|noun|pemesanan|I have a reservation for two nights.|Saya sudah memesan kamar untuk dua malam.
confirm|kənˈfɜːm|verb|mengonfirmasi|Could you confirm the date?|Bisakah Anda mengonfirmasi tanggalnya?
arrival|əˈraɪvəl|noun|kedatangan|Please call us on arrival.|Tolong hubungi kami saat tiba.$$),

(11,2,'platform-change','Saat peron berubah','Di Stasiun Gambir, Lala mendengar sebagian pengumuman saat mengantre.',
$$Lala: Sorry, I missed the announcement. Is this the queue for the train to Solo?
Dito: Yes. Is Solo your final destination?
Lala: No, I’m getting off in Yogyakarta. Has the departure time changed?
Dito: No, just the platform. We’ll miss the train if we stay here.
Lala: Could you show me the way, please?$$,
$$Hasil bisa mendahului syarat. Pada *We’ll miss the train if we stay here*, tidak perlu koma sebelum *if*. Untuk pertanyaan, pindahkan *will* ke depan subjek, misalnya *Will we miss the train if we wait?*$$,
'Tanyakan apakah kalian akan terlambat jika tetap mengantre. Jawab dengan rencana menuju peron baru.',
$$departure|dɪˈpɑːtʃə|noun|keberangkatan|Check the departure time again.|Periksa lagi waktu keberangkatan.
announcement|əˈnaʊnsmənt|noun|pengumuman|I heard an announcement about our train.|Saya mendengar pengumuman tentang kereta kita.
destination|ˌdestɪˈneɪʃən|noun|tempat tujuan|Solo is our final destination.|Solo adalah tujuan akhir kami.
queue|kjuː|noun|antrean|Please join the queue here.|Silakan ikut mengantre di sini.$$),

(11,3,'room-problem','Meminta pindah kamar','Air menetes dari langit-langit kamar Lala. Ia menelepon petugas penginapan.',
$$Lala: I’m in room six. There’s water on the floor near the bed.
Arif: Is there any damage to your bags?
Lala: No, but could I move to another room at no extra charge?
Arif: Certainly. I’ll come up now. If you need help in an emergency, call this number again.
Lala: Thanks. Where can I make a complaint about the room?
Arif: I’ll bring you a form.$$,
$$Gunakan *Could I ...?* untuk meminta izin dan *Could you ...?* untuk meminta bantuan orang lain. Untuk menawarkan solusi bersyarat, katakan *If the room is free, I’ll move your bags*. Jika hasilnya berupa petunjuk, gunakan perintah langsung seperti *call this number*.$$,
'Jelaskan masalah di kamar. Minta petugas membantu memindahkan tas dan tanyakan apakah ada biaya tambahan.',
$$complaint|kəmˈpleɪnt|noun|keluhan|I’d like to make a complaint about the noise.|Saya ingin menyampaikan keluhan tentang kebisingan.
charge|tʃɑːdʒ|noun|biaya|Is there an extra charge for breakfast?|Apakah ada biaya tambahan untuk sarapan?
damage|ˈdæmɪdʒ|noun|kerusakan|There’s no damage to the bed.|Tempat tidur itu tidak rusak.
emergency|ɪˈmɜːdʒənsi|noun|keadaan darurat|Use this door in an emergency.|Gunakan pintu ini dalam keadaan darurat.$$),

(12,1,'first-shift','Aturan hari pertama','Pada hari pertamanya di toko roti Surabaya, Maya belajar dari Rudi.',
$$Maya: What’s my first duty today?
Rudi: You’re responsible for the bread orders. You have to check every name.
Maya: Am I allowed to use the oven?
Rudi: Only with an experienced baker. You must wear these gloves. They’re essential.
Maya: Do I have to bring my own tomorrow?
Rudi: No, you don’t have to. We have plenty.$$,
$$*Must* dan *have to* menyatakan kewajiban. Gunakan *must* sebelum kata kerja dasar untuk menegaskan aturan. Untuk menanyakan kewajiban, gunakan *Do I have to ...?* Bedakan *don’t have to* (tidak wajib) dari *mustn’t* (dilarang). Untuk izin, gunakan *be allowed to*, misalnya *Are we allowed to leave?*$$,
'Sebutkan satu aturan keselamatan di tempat kerja. Lalu tanyakan apakah kamu boleh memakai alat tertentu.',
$$duty|ˈdjuːti|noun|tugas|My first duty is to check the orders.|Tugas pertama saya adalah memeriksa pesanan.
responsible|rɪˈspɒnsəbəl|adjective|bertanggung jawab|Who is responsible for the keys?|Siapa yang bertanggung jawab atas kunci itu?
essential|ɪˈsenʃəl|adjective|sangat diperlukan|Clean water is essential here.|Air bersih sangat diperlukan di sini.
experienced|ɪkˈspɪəriənst|adjective|berpengalaman|Ask an experienced baker for help.|Mintalah bantuan pembuat roti yang berpengalaman.$$),

(12,2,'job-application','Menimbang lamaran kerja','Maya dan Rudi membaca iklan lowongan di sebuah hotel di Surabaya.',
$$Rudi: Are you still looking for full-time employment?
Maya: Yes. This hotel job might be suitable for me, but I don’t have a qualification in cooking.
Rudi: They might accept your work experience instead. Why don’t you ask?
Maya: Good idea. I might send my application tonight.$$,
$$Gunakan *might* untuk kemungkinan yang belum pasti. Sesudahnya langsung pakai kata kerja dasar, seperti *might accept* atau *might be*. Bentuk negatifnya *might not*, misalnya *They might not reply today*.$$,
'Katakan bahwa pekerjaan itu mungkin cocok untukmu. Tambahkan satu alasan mengapa kamu mungkin belum akan melamar hari ini.',
$$application|ˌæplɪˈkeɪʃən|noun|lamaran|I sent my job application on Monday.|Saya mengirim lamaran kerja pada hari Senin.
qualification|ˌkwɒlɪfɪˈkeɪʃən|noun|kualifikasi pendidikan|Do I need a qualification in English?|Apakah saya memerlukan kualifikasi bahasa Inggris?
employment|ɪmˈplɔɪmənt|noun|pekerjaan|She found employment at a hotel.|Dia mendapat pekerjaan di sebuah hotel.
suitable|ˈsuːtəbəl|adjective|cocok|This job is suitable for a student.|Pekerjaan ini cocok untuk mahasiswa.$$),

(12,3,'dream-career','Seandainya punya modal','Saat istirahat, Maya bercerita tentang impiannya membuka usaha di rumah.',
$$Rudi: If you could choose any profession, what would you do?
Maya: I’d still be a baker. I really admire my aunt. She runs a small shop in Batu.
Rudi: Is that your ambition too?
Maya: Yes. If I had more money, I’d open a shop at home. I can’t afford a big oven yet.
Rudi: If I were you, I’d start with small cakes.$$,
$$Untuk membayangkan keadaan yang berbeda dari kenyataan sekarang, gunakan *if + simple past* lalu *would + kata kerja dasar*. *If I had more money* membayangkan uang yang belum dimiliki. *I’d open* berarti *I would open*. Awali saran dengan *If I were you, ...*$$,
'Bayangkan kamu punya modal usaha. Sebutkan apa yang akan kamu lakukan, lalu beri satu saran kepada Maya.',
$$profession|prəˈfeʃən|noun|profesi|Teaching is a popular profession here.|Mengajar adalah profesi yang populer di sini.
ambition|æmˈbɪʃən|noun|cita-cita|My ambition is to run a shop.|Cita-cita saya adalah mengelola toko.
afford|əˈfɔːd|verb|mampu membeli|We can’t afford a new oven.|Kami belum mampu membeli oven baru.
admire|ədˈmaɪə|verb|mengagumi|I admire my aunt for her hard work.|Saya mengagumi bibi saya karena kerja kerasnya.$$);

do $$
declare
  item record;
  prefix text;
  lesson uuid;
  vocab uuid;
  fields text[];
  n int;
begin
  for item in select * from b1_lessons order by unit,pos loop
    prefix := 'ce0000'||lpad(item.unit::text,2,'0')||'-0000-4000-8000-000000000';
    lesson := (prefix||'0'||(10+item.pos))::uuid;
    insert into public.lessons(id,course_id,slug,title,type,content_md,transcript,is_free_preview,is_published,sort_order)
      values(lesson,(prefix||'001')::uuid,item.slug,item.title,'mixed',
        item.scene || E'\n\n## Pola kalimat\n\n' || item.grammar || E'\n\n## Latihan singkat\n\n' || item.task,
        item.dialogue,item.pos=1,true,item.pos)
      on conflict do nothing;
    n := 0;
    for fields in select string_to_array(line,'|') from unnest(string_to_array(item.words,E'\n')) as w(line) loop
      n := n+1;
      vocab := (prefix||'0'||(20+4*(item.pos-1)+n))::uuid;
      insert into public.vocabularies(id,word,phonetic,part_of_speech,meaning_id,example_en,example_id,level)
        values(vocab,fields[1],'/'||fields[2]||'/',fields[3],fields[4],fields[5],fields[6],'B1')
        on conflict do nothing;
      insert into public.lesson_vocabularies(lesson_id,vocabulary_id) values(lesson,vocab) on conflict do nothing;
    end loop;
  end loop;
end;
$$;

insert into public.quizzes(id,course_id,type,title,description,is_published)
  select (left(id::text,33)||'002')::uuid,id,'module_test',title,
    'Pilih jawaban, susun kalimat, dan pasangkan kata dengan artinya.',true
  from public.courses where id::text ~ '^ce0000(09|1[0-2])-0000-4000-8000-000000000001$' and level='B1'
  on conflict do nothing;

-- Answer keys are one-based. Word banks are stored in sentence order.
do $$
declare
  item record;
  prefix text;
  question uuid;
begin
  for item in select * from (values
    (9,1,'multiple_choice','Tanyakan apakah temanmu pernah tampil di depan umum.',
      array['Did you ever played in public?', 'Have you ever played in public?', 'Have you ever play in public?'],2,
      'Pertanyaan pengalaman sampai sekarang memakai have, subjek, ever, lalu bentuk ketiga played.'),
    (9,2,'word_bank','Katakan bahwa kamu tampil di Solo Juni lalu.',
      array['I', 'played', 'in', 'Solo', 'last', 'June.'],0,
      'Waktu yang sudah selesai menuntut bentuk lampau played. Keterangan waktu diletakkan di akhir.'),
    (9,3,'matching_pairs','Pasangkan kata tentang pentas sekolah.',
      array['performance|pertunjukan', 'challenge|tantangan', 'achievement|pencapaian'],0,
      'Pertunjukan adalah acaranya. Tantangan perlu diatasi untuk meraih pencapaian.'),
    (9,4,'multiple_choice','Kamu mengenal Ayu sejak kecil dan masih mengenalnya. Pilih kalimat yang tepat.',
      array['I knew Ayu for childhood.', 'I’ve known Ayu for childhood.', 'I’ve known Ayu since childhood.'],3,
      'Masa kecil adalah titik awal sehingga memakai since. Bentuk ketiga know adalah known.'),
    (9,5,'word_bank','Susun kalimat “Kami sudah berteman selama sepuluh tahun.”',
      array['We', 'have', 'been', 'friends', 'for', 'ten', 'years.'],0,
      'Gunakan have been untuk keadaan yang masih berlangsung dan for untuk durasi sepuluh tahun.'),
    (9,6,'matching_pairs','Pasangkan kata dari cerita dua sahabat.',
      array['childhood|masa kecil', 'friendship|persahabatan', 'explore|menjelajahi'],0,
      'Masa kecil menunjukkan waktu, persahabatan adalah hubungan, dan menjelajahi merupakan kegiatan.'),
    (9,7,'multiple_choice','Foto sudah terkirim lebih cepat dari dugaan. Pilih jawaban yang sesuai.',
      array['I’ve already sent it.', 'I haven’t sent it yet.', 'I’ve never sent it.'],1,
      'Already menekankan bahwa tugas sudah beres. Dua pilihan lain menyangkal bahwa foto sudah dikirim.'),
    (9,8,'word_bank','Tanyakan apakah Bayu sudah memilih foto, dengan penanda waktu di akhir.',
      array['Have', 'you', 'chosen', 'a', 'photo', 'yet?'],0,
      'Letakkan have di awal, gunakan bentuk ketiga chosen, lalu akhiri pertanyaan dengan yet.'),
    (9,9,'matching_pairs','Pasangkan kata tentang persiapan pameran.',
      array['confident|percaya diri', 'embarrassed|malu', 'effort|usaha'],0,
      'Dua kata sifat menggambarkan perasaan. Usaha adalah tindakan yang dapat membantu seseorang lebih percaya diri.'),
    (9,10,'multiple_choice','Kamu belum pernah mengunjungi pameran itu. Apa katamu?',
      array['I never been there.', 'I’ve never been there.', 'I’ve never went there.'],2,
      'Never berada setelah have. Been adalah bentuk ketiga yang tepat untuk pengalaman berkunjung.'),
    (10,1,'multiple_choice','Kamu ingin menyampaikan pendapat pribadi tentang jam pertemuan.',
      array['Personally, I prefer mornings.', 'What time is it?', 'Everyone must come now.'],1,
      'Personally menandai pandangan penutur. Pertanyaan waktu dan perintah tidak menyatakan pilihan pribadi.'),
    (10,2,'word_bank','Katakan “Itu terdengar masuk akal.”',
      array['That', 'sounds', 'sensible.'],0,
      'Subjek tunggal that diikuti sounds dan kata sifat sensible untuk menilai usulan.'),
    (10,3,'matching_pairs','Pasangkan kata saat membandingkan waktu pertemuan.',
      array['convenient|sesuai kebutuhan', 'disadvantage|kekurangan', 'personally|menurut saya pribadi'],0,
      'Bedakan kecocokan waktu, sisi kurang dari usulan, dan penanda pendapat pribadi.'),
    (10,4,'multiple_choice','Akui bahwa Jumat cocok, lalu tunjukkan kendala pekerjaan.',
      array['Friday is fine. So, I work late.', 'Friday is fine. However, I work late.', 'Friday is fine because I work late.'],2,
      'However memperkenalkan kendala yang bertentangan dengan penilaian positif sebelumnya.'),
    (10,5,'word_bank','Susun kalimat “Meskipun taman itu tenang, saya lebih suka membaca di rumah.”',
      array['Although', 'the', 'park', 'is', 'peaceful,', 'I', 'prefer', 'reading', 'at', 'home.'],0,
      'Although membuka klausa yang mengakui kelebihan taman. Setelah koma, sampaikan pilihan utama tanpa but.'),
    (10,6,'matching_pairs','Pasangkan kata dalam diskusi kelompok.',
      array['unfair|tidak adil', 'vote|memberikan suara', 'attitude|sikap'],0,
      'Tidak adil menilai keputusan, memberikan suara adalah tindakan, dan sikap mencerminkan cara menanggapi orang lain.'),
    (10,7,'multiple_choice','Tolak pendapat teman dengan sopan sambil mengakui alasannya.',
      array['That’s silly.', 'You’re completely wrong.', 'I see your point, but I disagree.'],3,
      'Akui dahulu sudut pandang teman. Setelah itu sampaikan perbedaan pendapat tanpa menyerang pribadinya.'),
    (10,8,'word_bank','Usulkan berjalan kaki sebagai pengganti naik mobil.',
      array['Let’s', 'walk', 'instead', 'of', 'driving.'],0,
      'Sesudah instead of gunakan bentuk kegiatan berakhiran -ing, dalam hal ini driving.'),
    (10,9,'matching_pairs','Pasangkan ungkapan untuk panitia acara.',
      array['a waste of money|pemborosan uang', 'encourage|mendorong', 'grateful|berterima kasih'],0,
      'Ungkapan pertama menilai pengeluaran, kata kerja kedua mengajak orang bertindak, dan kata terakhir menyatakan rasa terima kasih.'),
    (10,10,'multiple_choice','Tekankan bahwa Nisa tetap datang meskipun hujan deras.',
      array['Even though it rained hard, Nisa came.', 'Because it rained hard, Nisa came.', 'Even though it rained hard, but Nisa came.'],1,
      'Even though sudah menandai pertentangan yang kuat. Jangan tambahkan but pada klausa utama.'),
    (11,1,'multiple_choice','Minta petugas memastikan pesanan kamar dengan sopan.',
      array['Confirm it now.', 'Could you confirm my reservation, please?', 'I confirmed your reservation.'],2,
      'Could you diikuti kata kerja dasar meminta petugas melakukan sesuatu. Please memperhalus permintaan.'),
    (11,2,'word_bank','Katakan “Jika saya tiba terlambat, saya akan menelepon.”',
      array['If', 'I', 'arrive', 'late,', 'I’ll', 'call.'],0,
      'Gunakan arrive setelah if. I’ll menyatakan tindakan yang akan dilakukan bila syarat terpenuhi.'),
    (11,3,'matching_pairs','Pasangkan kata untuk memesan kamar.',
      array['accommodation|tempat menginap', 'reservation|pemesanan', 'arrival|kedatangan'],0,
      'Tempat menginap adalah yang dipesan. Waktu kedatangan memberi tahu petugas kapan tamu akan tiba.'),
    (11,4,'multiple_choice','Kereta mungkin terlambat malam ini. Pilih janji yang tepat.',
      array['If the train will be late, I call.', 'If the train late, I called.', 'If the train is late, I’ll call.'],3,
      'Kalimat syarat membutuhkan is sebelum late. Hasilnya memakai will dan kata kerja dasar.'),
    (11,5,'word_bank','Awali dengan akibatnya “Kita akan ketinggalan kereta jika kita menunggu.”',
      array['We’ll', 'miss', 'the', 'train', 'if', 'we', 'wait.'],0,
      'Saat akibat disebut dahulu, letakkan syarat tanpa koma di belakangnya. Setelah if tetap gunakan wait.'),
    (11,6,'matching_pairs','Pasangkan kata yang terdengar di stasiun.',
      array['announcement|pengumuman', 'departure|keberangkatan', 'destination|tempat tujuan'],0,
      'Pengumuman dapat menyebutkan waktu kereta berangkat dan tempat yang dituju.'),
    (11,7,'multiple_choice','Kamu ingin pindah kamar tanpa membayar lebih. Pilih permintaan yang sesuai.',
      array['Could I change rooms at no extra charge?', 'Could I pay for another night?', 'Could you clean this room?'],1,
      'Could I meminta izin untuk pindah. At no extra charge menegaskan tidak ada biaya tambahan.'),
    (11,8,'word_bank','Minta petugas menunjukkan jalan dengan sopan dan akhiri dengan kata permohonan.',
      array['Could', 'you', 'show', 'me', 'the', 'way,', 'please?'],0,
      'Setelah could you pakai bentuk dasar show. Sebutkan penerima bantuan sebelum the way.'),
    (11,9,'matching_pairs','Pasangkan kata ketika melaporkan masalah.',
      array['complaint|keluhan', 'damage|kerusakan', 'emergency|keadaan darurat'],0,
      'Kerusakan dapat dilaporkan melalui keluhan. Keadaan darurat memerlukan bantuan segera.'),
    (11,10,'multiple_choice','Tanyakan apakah kita akan terlambat jika mengantre di sini.',
      array['Will we be late if we will wait here?', 'Will we be late if we wait here?', 'Are we late if we waited here?'],2,
      'Will mengawali pertanyaan tentang akibat. Bagian syarat cukup memakai bentuk sekarang wait.'),
    (12,1,'multiple_choice','Membawa sarung tangan sendiri tidak wajib. Apa kata rekanmu?',
      array['You mustn’t bring gloves.', 'You must bring gloves.', 'You don’t have to bring gloves.'],3,
      'Don’t have to berarti tidak wajib. Mustn’t berarti dilarang, sedangkan must berarti wajib.'),
    (12,2,'word_bank','Tanyakan apakah kamu diizinkan memakai oven.',
      array['Am', 'I', 'allowed', 'to', 'use', 'the', 'oven?'],0,
      'Untuk menanyakan izin, letakkan am sebelum I lalu allowed to dan kata kerja dasar.'),
    (12,3,'matching_pairs','Pasangkan kata tentang tugas di toko.',
      array['duty|tugas', 'responsible|bertanggung jawab', 'essential|sangat diperlukan'],0,
      'Tugas adalah pekerjaan yang diberikan. Orang yang bertanggung jawab perlu tahu hal yang sangat diperlukan.'),
    (12,4,'multiple_choice','Aturan toko mewajibkan pemeriksaan setiap pesanan. Pilih kalimat yang benar.',
      array['We have to check every order.', 'We might check every order.', 'We must to check every order.'],1,
      'Have to menyatakan kewajiban. Might hanya menyatakan kemungkinan dan must langsung diikuti kata kerja dasar.'),
    (12,5,'word_bank','Katakan bahwa kamu mungkin mengirim lamaranmu malam ini.',
      array['I', 'might', 'send', 'my', 'application', 'tonight.'],0,
      'Setelah might langsung gunakan send. Tonight menunjukkan kapan tindakan itu mungkin terjadi.'),
    (12,6,'matching_pairs','Pasangkan kata dari iklan lowongan.',
      array['employment|pekerjaan', 'qualification|kualifikasi pendidikan', 'suitable|cocok'],0,
      'Pekerjaan yang cocok dapat bergantung pada kualifikasi pendidikan pelamar.'),
    (12,7,'multiple_choice','Maya belum punya cukup uang. Apa yang akan ia lakukan seandainya punya lebih banyak uang?',
      array['If I have more money, I opened a shop.', 'If I had more money, I’d open a shop.', 'If I would have more money, I open a shop.'],2,
      'Had menggambarkan keadaan khayalan sekarang. I’d open menyatakan hasil yang dibayangkan.'),
    (12,8,'word_bank','Beri saran “Kalau saya jadi kamu, saya akan mulai dari yang kecil.”',
      array['If', 'I', 'were', 'you,', 'I’d', 'start', 'small.'],0,
      'If I were you membuka saran dengan membayangkan posisi teman. I’d diikuti bentuk dasar start.'),
    (12,9,'matching_pairs','Pasangkan kata tentang pilihan karier.',
      array['profession|profesi', 'ambition|cita-cita', 'afford|mampu membeli'],0,
      'Profesi adalah bidang pekerjaan, cita-cita adalah tujuan, dan mampu membeli berkaitan dengan kemampuan keuangan.'),
    (12,10,'multiple_choice','Balasan hotel hari ini belum pasti. Sampaikan kemungkinan mereka tidak membalas.',
      array['They might not reply today.', 'They must not reply today.', 'They might not to reply today.'],1,
      'Might not menyatakan kemungkinan negatif. Kata kerja reply mengikutinya tanpa to.')
  ) as questions(unit,pos,kind,prompt,choices,answer,reason) loop
    prefix := 'ce0000'||lpad(item.unit::text,2,'0')||'-0000-4000-8000-000000000';
    question := (prefix||(100+item.pos))::uuid;
    insert into public.quiz_questions(id,quiz_id,type,prompt,sort_order,explanation)
      values(question,(prefix||'002')::uuid,item.kind::public.question_type,item.prompt,item.pos,item.reason)
      on conflict do nothing;
    -- Stable opaque identifiers avoid exposing sentence positions or translating by ID prefix.
    insert into public.quiz_options(id,question_id,option_text,sort_order,is_correct,meaning_id,meaning_text)
      select md5(question::text||'/option/'||n)::uuid,question,split_part(choice,'|',1),n,n=item.answer,
        case when item.kind='matching_pairs' then md5(question::text||'/meaning/'||n)::uuid end,
        case when item.kind='matching_pairs' then split_part(choice,'|',2) end
      from unnest(item.choices) with ordinality as options(choice,n)
      on conflict do nothing;
  end loop;
end;
$$;
commit;
