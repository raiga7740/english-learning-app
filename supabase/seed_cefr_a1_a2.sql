-- Run after seed.sql and migrations 003–008. Stable course and quiz IDs.
-- See CEFR.md for scope, vocabulary levels and British IPA conventions.
begin;
insert into public.courses(id,slug,title,description,level,skill,sort_order,is_published) values
('ce000002-0000-4000-8000-000000000001','daily-routines','Rutinitas harian','Ceritakan kegiatanmu dari bangun tidur sampai pulang kerja.','A1','grammar',2,true),
('ce000003-0000-4000-8000-000000000001','food-and-shopping','Makanan & belanja','Pesan makan siang, tanyakan harga, dan beli bahan masakan.','A1','speaking',3,true),
('ce000004-0000-4000-8000-000000000001','places-and-directions','Tempat & arah','Tanyakan jalan, cari halte, dan jelaskan letak bangunan.','A1','speaking',4,true),
('ce000005-0000-4000-8000-000000000001','past-experiences','Cerita masa lalu','Ceritakan akhir pekan dan tanyakan pengalaman liburan teman.','A2','grammar',5,true),
('ce000006-0000-4000-8000-000000000001','future-plans','Rencana masa depan','Sampaikan rencana, tawarkan bantuan, dan sepakati waktu bertemu.','A2','speaking',6,true),
('ce000007-0000-4000-8000-000000000001','health-and-feelings','Kesehatan & perasaan','Jelaskan apa yang kamu rasakan dan beri saran kepada teman.','A2','speaking',7,true),
('ce000008-0000-4000-8000-000000000001','work-and-polite-english','Kerja & percakapan sopan','Minta bantuan, tulis pesan kerja, dan bandingkan dua pilihan.','A2','writing',8,true)
on conflict do nothing;

-- One row per lesson. Dialogue is the English transcript. In the Indonesian
-- Markdown, italic phrases mark English. Word lines use the six fields below.
create temporary table cefr_lessons (
  unit int, pos int, slug text, title text, scene text, dialogue text, grammar text, task text,
  words text, primary key(unit,pos)
) on commit drop;
insert into cefr_lessons values
(2,1,'telling-time','Menyebutkan jam','Rani dan Ben menunggu kereta pagi di Stasiun Bogor.',
$$Rani: What time is it?
Ben: It’s half past six.
Rani: What time does our train leave?
Ben: At seven o’clock.$$,
$$Gunakan *What time is it?* untuk menanyakan jam sekarang. *Half past six* berarti pukul setengah tujuh. Gunakan *at* sebelum jam untuk menyebut waktu kegiatan.$$,
'Kereta berangkat pukul delapan. Jawab pertanyaan terakhir Rani.',
$$time|taɪm|noun|waktu|What time is it?|Sekarang pukul berapa?
half|hɑːf|noun|setengah|It’s half past six.|Sekarang pukul setengah tujuh.
train|treɪn|noun|kereta|The train is here.|Keretanya sudah tiba.
leave|liːv|verb|berangkat|We leave at seven.|Kami berangkat pukul tujuh.$$),
(2,2,'before-work','Rutinitas sebelum bekerja','Di kantor, Ben bertanya tentang kebiasaan Rani.',
$$Ben: Do you wake up early?
Rani: Yes, I do. I wake up at five.
Ben: Do you have breakfast at home?
Rani: Yes. My brother makes breakfast every day.$$,
$$Gunakan *simple present* untuk kebiasaan. Setelah *I* gunakan *wake up*. Setelah *he*, *she*, atau satu nama orang, biasanya tambahkan *-s*, seperti *makes*. Awali pertanyaan untuk *you* dengan *do*.$$,
'Sebutkan jam bangunmu, lalu ceritakan kebiasaan salah satu anggota keluargamu.',
$$wake up|weɪk ˈʌp|phrasal verb|bangun tidur|I wake up at five.|Saya bangun pukul lima.
early|ˈɜːli|adverb|lebih awal|I leave home early.|Saya berangkat dari rumah lebih awal.
breakfast|ˈbrekfəst|noun|sarapan|We have breakfast together.|Kami sarapan bersama.
make|meɪk|verb|membuat|She makes tea.|Dia membuat teh.$$),
(2,3,'after-work','Dari kantor ke rumah','Rani dan Ben membahas kegiatan setelah bekerja.',
$$Rani: Does your sister work at the office?
Ben: Yes, she does. She finishes at five.
Rani: Does she cook dinner?
Ben: No, she doesn’t. I cook and she washes the dishes.$$,
$$Pakai *does* untuk bertanya tentang *he* atau *she*. Setelah *does* atau *doesn’t*, pakai bentuk dasar seperti *cook*. Dalam kalimat positif, *finish* menjadi *finishes* dan *wash* menjadi *washes*.$$,
'Tanyakan apakah temanmu memasak setiap malam. Jawab juga untuk dirimu sendiri.',
$$office|ˈɒfɪs|noun|kantor|I work in an office.|Saya bekerja di kantor.
finish|ˈfɪnɪʃ|verb|selesai|She finishes work at five.|Dia selesai bekerja pukul lima.
cook|kʊk|verb|memasak|I cook dinner every night.|Saya memasak makan malam setiap malam.
wash|wɒʃ|verb|mencuci|He washes the dishes.|Dia mencuci piring.$$),
(3,1,'ordering-lunch','Memesan makan siang','Rani memesan makanan di warung dekat kampus.',
$$Waiter: What would you like?
Rani: I’d like some rice and chicken, please.
Waiter: Anything to drink?
Rani: Can I have a glass of water, please?$$,
$$*I’d like* adalah bentuk singkat dari *I would like*. Pakai ungkapan ini untuk memesan dengan sopan. *Can I have …?* juga bisa dipakai untuk meminta sesuatu. Tambahkan *please* di akhir.$$,
'Pesan nasi, ayam, dan segelas teh dengan sopan.',
$$rice|raɪs|noun|nasi|I’d like some rice and chicken.|Saya mau pesan nasi dan ayam.
drink|drɪŋk|verb|minum|What would you like to drink?|Mau minum apa?
glass|ɡlɑːs|noun|gelas|Can I have a glass of water?|Boleh saya minta segelas air?
water|ˈwɔːtə|noun|air|I drink water with lunch.|Saya minum air saat makan siang.$$),
(3,2,'asking-prices','Menanyakan harga','Ben membeli apel dari Ayu di Pasar Beringharjo.',
$$Ben: How much is this apple?
Ayu: It’s fifteen thousand rupiah.
Ben: How much are these two?
Ayu: They’re thirty thousand rupiah.$$,
$$Pakai *How much is …?* untuk satu benda dan *How much are …?* untuk beberapa benda. *Fifteen* berarti lima belas, sedangkan *fifty* berarti lima puluh. Tambahkan *thousand* untuk ribuan.$$,
'Tanyakan harga dua apel. Sebutkan harga Rp50.000 dalam bahasa Inggris.',
$$apple|ˈæpəl|noun|apel|This apple is sweet.|Apel ini manis.
fifteen|ˌfɪfˈtiːn|number|lima belas|We need fifteen cups.|Kami perlu lima belas cangkir.
thousand|ˈθaʊzənd|number|ribu|It costs ten thousand rupiah.|Harganya sepuluh ribu rupiah.
price|praɪs|noun|harga|What’s the price of this bag?|Berapa harga tas ini?$$),
(3,3,'shopping-list','Menghitung bahan makanan','Rani dan Ben mengecek bahan untuk membuat kue.',
$$Rani: How many eggs do we need?
Ben: Three eggs.
Rani: How much milk do we need?
Ben: One cup of milk and some sugar.$$,
$$Pakai *how many* untuk benda yang bisa dihitung satu per satu seperti *eggs*. Pakai *how much* untuk bahan seperti *milk* atau *sugar*. Untuk menyebut takaran, hitung wadahnya, misalnya *two cups of milk*.$$,
'Tanyakan jumlah telur dan banyaknya gula yang tersisa di dapur.',
$$egg|eɡ|noun|telur|We need three eggs.|Kita perlu tiga butir telur.
milk|mɪlk|noun|susu|How much milk is left?|Berapa banyak susu yang tersisa?
cup|kʌp|noun|cangkir|Add a cup of milk.|Tambahkan secangkir susu.
sugar|ˈʃʊɡə|noun|gula|I need some sugar.|Saya perlu sedikit gula.$$),
(4,1,'asking-the-way','Bertanya jalan','Ben mencari perpustakaan di kota baru.',
$$Ben: Excuse me, where is the library?
Sari: Turn left at the bank. Then turn right at the hotel.
Ben: Is it far?
Sari: No, it’s a short walk.$$,
$$Mulai dengan *Excuse me* untuk menarik perhatian dengan sopan. Pakai *Where is …?* untuk menanyakan lokasi. Saat memberi petunjuk, awali kalimat dengan kata kerja dasar seperti *go* atau *turn*.$$,
'Beri petunjuk kepada Ben jika ia harus belok kanan di bank, lalu belok kiri di hotel.',
$$library|ˈlaɪbrəri|noun|perpustakaan|Where is the library?|Di mana perpustakaannya?
right|raɪt|adverb|ke kanan|Turn right at the hotel.|Belok kanan di hotel.
turn|tɜːn|verb|berbelok|Turn left here.|Belok kiri di sini.
left|left|adverb|ke kiri|Turn left at the bank.|Belok kiri di bank.$$),
(4,2,'taking-the-bus','Naik bus kota','Sari bertanya kepada pengemudi di halte.',
$$Sari: Does this bus go to the station?
Driver: Yes, it does.
Sari: Where can I buy a ticket?
Driver: You can buy one at the bus stop.$$,
$$Gunakan *Does this bus go to …?* untuk memastikan tujuan bus. Setelah *does*, pakai kata kerja dasar *go*. Untuk menanyakan tempat membeli sesuatu, gunakan *Where can I buy …?*.$$,
'Tanyakan apakah bus ini menuju perpustakaan dan di mana kamu bisa membeli tiket.',
$$bus|bʌs|noun|bus|Is this the right bus?|Apakah ini bus yang benar?
station|ˈsteɪʃən|noun|stasiun|The station is near here.|Stasiunnya dekat sini.
ticket|ˈtɪkɪt|noun|tiket|Can I buy a ticket here?|Bisakah saya membeli tiket di sini?
stop|stɒp|noun|halte|This is my stop.|Ini halte tempat saya turun.$$),
(4,3,'near-the-park','Menjelaskan letak tempat','Ben menelepon Sari dari depan taman.',
$$Ben: I’m in the park. Where’s the café?
Sari: It’s near the park, between the hotel and the shop.
Ben: Is it on Jalan Melati?
Sari: Yes, it is. I’m at the café now.$$,
$$Gunakan *in* untuk posisi di dalam suatu area, seperti *in the park*. Pakai *near* untuk lokasi yang dekat dan *between … and …* untuk posisi di antara dua tempat. Gunakan *on* untuk nama jalan.$$,
'Gambarkan letak rumahmu dengan dua tempat yang mudah dikenali.',
$$park|pɑːk|noun|taman|The park is open.|Tamannya buka.
near|nɪə|preposition|dekat|The café is near the park.|Kafe itu dekat taman.
shop|ʃɒp|noun|toko|My father works in a shop.|Ayah saya bekerja di toko.
between|bɪˈtwiːn|preposition|di antara|It’s between two hotels.|Letaknya di antara dua hotel.$$);

insert into cefr_lessons values
(5,1,'last-weekend','Akhir pekan lalu','Saat makan siang hari Senin, Mira bercerita kepada Jo.',
$$Jo: What did you do last weekend?
Mira: I visited my aunt on Saturday.
Jo: Did you stay there until Sunday?
Mira: Yes. We cooked dinner and watched a film.$$,
$$Gunakan *simple past* untuk kegiatan yang sudah selesai. Kata kerja beraturan biasanya mendapat *-ed*, seperti *visited* dan *watched*. Setelah *did*, gunakan bentuk dasar, misalnya *Did you stay?*.$$,
'Ceritakan dua kegiatan hari Sabtumu. Gunakan kata kerja beraturan untuk keduanya.',
$$weekend|ˌwiːkˈend|noun|akhir pekan|How was your weekend?|Bagaimana akhir pekanmu?
visit|ˈvɪzɪt|verb|mengunjungi|I visited my aunt.|Saya mengunjungi bibi saya.
stay|steɪ|verb|menginap|We stayed at a hotel.|Kami menginap di hotel.
watch|wɒtʃ|verb|menonton|They watched a film.|Mereka menonton film.$$),
(5,2,'beach-trip','Liburan ke pantai','Jo menunjukkan foto perjalanan ke Bali.',
$$Mira: Where did you go on holiday?
Jo: I went to Bali with my family.
Mira: Did you see the beach from your hotel?
Jo: Yes, we saw it from our room. I took this photo on the beach.$$,
$$Beberapa kata kerja punya bentuk lampau khusus. *Go* menjadi *went*, *see* menjadi *saw*, dan *take* menjadi *took*. Pada pertanyaan dengan *did*, kembali ke bentuk dasar seperti *go*.$$,
'Bayangkan kamu pergi ke pantai kemarin. Ceritakan apa yang kamu lihat dan foto yang kamu ambil.',
$$go|ɡəʊ|verb|pergi|We went to Bali.|Kami pergi ke Bali.
holiday|ˈhɒlədeɪ|noun|liburan|How was your holiday?|Bagaimana liburanmu?
beach|biːtʃ|noun|pantai|We walked on the beach.|Kami berjalan di pantai.
take|teɪk|verb|mengambil|She took a photo.|Dia mengambil foto.$$),
(5,3,'rainy-day','Saat rencana berubah','Hujan mengubah rencana liburan Jo.',
$$Mira: Was it sunny every day?
Jo: No, it rained on Sunday. We didn’t go swimming.
Mira: What did you do instead?
Jo: First we had lunch. Then we went to a museum.$$,
$$Bentuk negatif untuk kata kerja tindakan adalah *didn’t* diikuti bentuk dasar, seperti *didn’t go*. Untuk keadaan, gunakan *was* atau *were*, misalnya *It was sunny*. Urutkan cerita dengan *first* lalu *then*.$$,
'Ceritakan kegiatan yang batal kemarin dan dua hal yang kamu lakukan sebagai gantinya.',
$$rain|reɪn|verb|turun hujan|It rained all day.|Hujan turun sepanjang hari.
sunny|ˈsʌni|adjective|cerah|It was sunny yesterday.|Kemarin cuaca cerah.
instead|ɪnˈsted|adverb|sebagai gantinya|We stayed at home instead.|Sebagai gantinya kami di rumah saja.
museum|mjuːˈziːəm|noun|museum|The museum was busy.|Museum itu ramai.$$),
(6,1,'weekend-plans','Rencana yang sudah dibuat','Mira dan Jo sudah punya rencana untuk akhir pekan.',
$$Jo: What are you going to do on Saturday?
Mira: I’m going to paint my room. I bought the paint yesterday.
Jo: Is your brother going to help?
Mira: Yes, he’s going to bring two brushes.$$,
$$Gunakan *am*, *is*, atau *are* diikuti *going to* dan kata kerja dasar untuk niat yang sudah ada. Sesuaikan dengan subjek, misalnya *I am going to paint* dan *he is going to bring*.$$,
'Sebutkan rencanamu untuk hari Minggu dan satu hal yang sudah kamu siapkan.',
$$paint|peɪnt|verb|mengecat|I’m going to paint my room.|Saya akan mengecat kamar saya.
room|ruːm|noun|kamar|My room is small.|Kamar saya kecil.
bring|brɪŋ|verb|membawa|He’s going to bring a brush.|Dia akan membawa kuas.
brush|brʌʃ|noun|kuas|This brush is too small.|Kuas ini terlalu kecil.$$),
(6,2,'offering-help','Menawarkan bantuan spontan','Jo melihat Mira kesulitan membawa belanjaan.',
$$Mira: These bags are heavy.
Jo: I’ll carry a bag for you.
Mira: Thanks! I’m going to make soup tonight.
Jo: Great. I’ll help you cut the vegetables.$$,
$$Gunakan *will* untuk keputusan yang dibuat saat berbicara, termasuk tawaran spontan. *I’ll* adalah singkatan dari *I will*. Bandingkan tawaran Jo dengan rencana memasak Mira yang sudah ada, *I’m going to make soup*.$$,
'Temanmu baru saja mengatakan tasnya berat. Tawarkan bantuan, lalu sampaikan rencanamu malam ini.',
$$heavy|ˈhevi|adjective|berat|This bag is heavy.|Tas ini berat.
carry|ˈkæri|verb|membawakan|I’ll carry your bag.|Saya akan membawakan tasmu.
help|help|verb|membantu|I’ll help you.|Saya akan membantumu.
cut|kʌt|verb|memotong|I’ll cut the vegetables.|Saya akan memotong sayuran.$$),
(6,3,'making-arrangements','Menyepakati jadwal','Jo dan Mira mencari waktu untuk belajar bersama.',
$$Jo: Are you free on Friday afternoon?
Mira: I have an appointment at two. Can we meet at four?
Jo: Sure. Let’s meet at the library.
Mira: Great. See you on Friday at four!$$,
$$Tanyakan ketersediaan dengan *Are you free …?* Pakai *on* untuk hari dan *at* untuk jam. Untuk mengusulkan kegiatan bersama, gunakan *let’s* diikuti kata kerja dasar, seperti *Let’s meet*.$$,
'Usulkan jadwal pengganti untuk Sabtu pukul tiga dan sebutkan tempat bertemu.',
$$free|friː|adjective|senggang|Are you free on Friday?|Apakah kamu senggang hari Jumat?
appointment|əˈpɔɪntmənt|noun|janji temu|I have an appointment at two.|Saya punya janji temu pukul dua.
afternoon|ˌɑːftəˈnuːn|noun|sore hari|Let’s meet this afternoon.|Mari bertemu sore ini.
Friday|ˈfraɪdeɪ|noun|Jumat|See you on Friday!|Sampai bertemu hari Jumat!$$),
(7,1,'not-feeling-well','Menjelaskan keluhan ringan','Nina berbicara dengan Alex sebelum kelas dimulai.',
$$Alex: Are you all right?
Nina: I don’t feel well. I have a headache.
Alex: Do you have a cold too?
Nina: No, but I feel tired.$$,
$$Pakai *have* diikuti kata benda untuk menyebut keluhan, seperti *a headache*. Gunakan *feel* dengan kata sifat seperti *tired*. Untuk menyatakan kurang enak badan, katakan *I don’t feel well*.$$,
'Bayangkan kamu sedang lelah dan sakit kepala. Jelaskan keadaanmu dalam dua kalimat.',
$$headache|ˈhedeɪk|noun|sakit kepala|I have a headache.|Saya sakit kepala.
cold|kəʊld|noun|pilek|Do you have a cold?|Apakah kamu pilek?
feel|fiːl|verb|merasa|I feel better today.|Saya merasa lebih baik hari ini.
tired|taɪəd|adjective|lelah|She feels tired.|Dia merasa lelah.$$),
(7,2,'talking-about-feelings','Menceritakan perasaan','Alex akan berbicara di depan kelas.',
$$Nina: How do you feel about the talk?
Alex: I’m nervous because it’s my first time.
Nina: Are you excited too?
Alex: Yes, I’m excited about telling my story.$$,
$$Sebutkan perasaan dengan *I’m* diikuti kata sifat, misalnya *nervous*. Tambahkan *because* dan kalimat lengkap untuk memberi alasan. Gunakan *excited* untuk perasaanmu dan *exciting* untuk hal yang membuatmu bersemangat.$$,
'Ceritakan perasaanmu sebelum berbicara bahasa Inggris di depan orang lain. Berikan alasannya.',
$$nervous|ˈnɜːvəs|adjective|gugup|I’m nervous about the test.|Saya gugup menghadapi tes.
excited|ɪkˈsaɪtɪd|adjective|bersemangat|We’re excited about the trip.|Kami bersemangat menyambut perjalanan ini.
because|bɪˈkəz|conjunction|karena|I’m happy because you’re here.|Saya senang karena kamu di sini.
story|ˈstɔːri|noun|cerita|Can I tell you a story?|Bolehkah saya bercerita kepadamu?$$),
(7,3,'friendly-advice','Memberi saran kepada teman','Nina belum sempat beristirahat setelah belajar.',
$$Nina: I’m tired, but I still have homework. What should I do?
Alex: You should take a short break.
Nina: Should I finish everything tonight?
Alex: You shouldn’t work too late. You need to sleep.$$,
$$Berikan saran dengan *should* dan kata kerja dasar. Gunakan *shouldn’t* untuk menyarankan agar sesuatu dihindari. Untuk meminta saran, letakkan *should* sebelum subjek, seperti *Should I rest?*.$$,
'Beri temanmu satu saran tentang waktu istirahat dan satu hal yang sebaiknya ia hindari.',
$$break|breɪk|noun|jeda|Let’s take a short break.|Mari istirahat sebentar.
rest|rest|verb|beristirahat|You should rest.|Kamu sebaiknya beristirahat.
sleep|sliːp|verb|tidur|I sleep for eight hours.|Saya tidur selama delapan jam.
late|leɪt|adverb|larut|Don’t work too late.|Jangan bekerja sampai terlalu larut.$$),
(8,1,'polite-requests','Meminta bantuan dengan sopan','Nina menyiapkan rapat di kantor cabang Surabaya.',
$$Nina: Could you send me the email about our meeting, please?
Alex: Of course. Would you like some paper for the meeting?
Nina: Yes, please. Could you put it on my desk?
Alex: Sure. I’ll do it now.$$,
$$Awali permintaan dengan *Could you …?* lalu sebutkan tindakan dengan kata kerja dasar, misalnya *send*. Untuk menawarkan sesuatu, pakai *Would you like …?* Kamu bisa menerima dengan *Yes, please* atau menolak dengan *No, thank you*.$$,
'Minta rekan kerjamu mengirim surel tentang rapat, lalu tawarkan kertas untuk mencatat.',
$$send|send|verb|mengirim|Could you send me an email?|Bisakah kamu mengirimi saya surel?
email|ˈiːmeɪl|noun|surel|I got your email this morning.|Saya menerima surelmu tadi pagi.
paper|ˈpeɪpə|noun|kertas|Would you like some paper?|Apakah Anda mau kertas?
desk|desk|noun|meja kerja|The paper is on my desk.|Kertas itu ada di meja kerja saya.$$),
(8,2,'short-messages','Menulis pesan kerja singkat','Alex dan Nina bertukar pesan tentang perubahan jadwal.',
$$Alex: Hi Nina, could we change the date of our meeting? I’m free on Thursday.
Nina: Thursday is fine. Could you check the time, please?
Alex: Yes, it’s at ten. I’ll send everyone a message.$$,
$$Untuk mengusulkan perubahan bersama, pakai *Could we …?* Untuk meminta tindakan dari penerima, pakai *Could you …?* Dalam surel singkat, tulis sapaan seperti *Hi Nina,* pada baris pertama. Setelah isi pesan, tutup dengan *Thanks,* lalu tulis namamu.$$,
'Tulis surel untuk mengusulkan rapat hari Jumat. Sertakan sapaan, usulan jam, dan penutup.',
$$meeting|ˈmiːtɪŋ|noun|rapat|Our meeting starts at ten.|Rapat kita mulai pukul sepuluh.
change|tʃeɪndʒ|verb|mengubah|Can we change the date?|Bisakah kita mengubah tanggalnya?
check|tʃek|verb|memeriksa|Could you check the time?|Bisakah kamu memeriksa waktunya?
message|ˈmesɪdʒ|noun|pesan|I’ll send you a message.|Saya akan mengirimimu pesan.$$),
(8,3,'comparing-options','Membandingkan dua pilihan','Nina dan Alex memilih ruang untuk rapat tim.',
$$Nina: Which room is better for our meeting?
Alex: Room A is bigger than Room B.
Nina: But Room B is quieter and more comfortable.
Alex: Let’s use Room B. There are only four of us.$$,
$$Untuk membandingkan dua hal, gunakan *than* sebelum pembanding. Kata sifat pendek sering mendapat *-er*, seperti *quieter*. Pada *big*, gandakan huruf terakhir menjadi *bigger*. Gunakan *more comfortable* untuk kata yang lebih panjang. Bentuk perbandingan *good* adalah *better*.$$,
'Bandingkan dua tempat belajar. Pilih satu dan jelaskan alasannya.',
$$big|bɪɡ|adjective|besar|This room is bigger.|Ruangan ini lebih besar.
quiet|ˈkwaɪət|adjective|tenang|The library is quieter.|Perpustakaan lebih tenang.
comfortable|ˈkʌmfətəbəl|adjective|nyaman|This chair is more comfortable.|Kursi ini lebih nyaman.
better|ˈbetə|adjective|lebih baik|Which room is better?|Ruangan mana yang lebih baik?$$);

do $$
declare
  item record;
  course public.courses%rowtype;
  lesson uuid;
  vocab uuid;
  fields text[];
begin
  for item in select * from cefr_lessons order by unit,pos loop
    select * into strict course from public.courses
      where id=('ce00000'||item.unit||'-0000-4000-8000-000000000001')::uuid;
    insert into public.lessons(course_id,slug,title,type,content_md,transcript,is_free_preview,is_published,sort_order)
      values(course.id,item.slug,item.title,'mixed',
        item.scene || E'\n\n## Pola kalimat\n\n' || item.grammar || E'\n\n' || item.task,
        item.dialogue,item.pos=1,true,item.pos)
      on conflict (course_id,slug) do nothing returning id into lesson;
    -- Keep the four word links together with the dialogue that introduced them.
    -- An earlier edition or a teacher-edited lesson must not acquire a second set.
    if not found then continue; end if;
    -- word | IPA | part of speech | meaning | English example | Indonesian translation
    for fields in select string_to_array(line,'|') from unnest(string_to_array(item.words,E'\n')) as w(line) loop
      if cardinality(fields)<>6 then raise exception 'Invalid vocabulary: %',fields; end if;
      insert into public.vocabularies(word,phonetic,part_of_speech,meaning_id,example_en,example_id,level)
        values(fields[1],'/'||fields[2]||'/',fields[3],fields[4],fields[5],fields[6],course.level)
        on conflict do nothing;
      select id into strict vocab from public.vocabularies
        where lower(word)=lower(fields[1]) and lower(part_of_speech)=lower(fields[3]) and level=course.level;
      insert into public.lesson_vocabularies(lesson_id,vocabulary_id) values(lesson,vocab) on conflict do nothing;
    end loop;
  end loop;
end;
$$;

-- Each quiz uses two choices, two ordered sentences and one matching exercise.
-- For choices, answer is the one-based key. For matching, use word|meaning.
do $$
declare
  unit_no int;
  course public.courses%rowtype;
  quiz uuid;
  question uuid;
  item record;
begin
  for unit_no in 2..8 loop
    select * into strict course from public.courses
      where id=('ce00000'||unit_no||'-0000-4000-8000-000000000001')::uuid;
    quiz := ('ce00000'||unit_no||'-0000-4000-8000-000000000002')::uuid;
    insert into public.quizzes(id,course_id,type,title,description,is_published)
      values(quiz,course.id,'module_test',course.title,'Pilih jawaban, susun kalimat, dan pasangkan kata dengan artinya.',true)
      on conflict (id) do nothing;
    if not found then continue; end if;
    for item in select * from (values
      (2,1,'multiple_choice','Kereta berangkat pukul 06.30. Bagaimana menyebut jamnya?',array['At half past seven.','At half past six.','At six o’clock.'],2,'Setengah tujuh berarti tiga puluh menit setelah pukul enam.'),
      (2,2,'word_bank','Susun kalimat “Saya bangun pukul lima.”',array['I','wake','up','at','five.'],0,'Letakkan keterangan jam setelah kegiatan. Gunakan preposisi untuk waktu yang tepat.'),
      (2,3,'multiple_choice','Pilih kalimat yang tepat untuk kebiasaan adik perempuanmu.',array['She wash the dishes.','She washing the dishes.','She washes the dishes.'],3,'Untuk subjek orang ketiga tunggal, kata kerja berakhiran -sh mendapat tambahan -es.'),
      (2,4,'matching_pairs','Pasangkan kata dengan artinya dalam rutinitas harian.',array['office|kantor','breakfast|sarapan','leave|berangkat'],0,'Ketiganya merujuk pada tempat bekerja, waktu makan pagi, dan tindakan berangkat.'),
      (2,5,'word_bank','Tanyakan apakah dia memasak makan malam.',array['Does','she','cook','dinner?'],0,'Setelah kata bantu untuk orang ketiga tunggal, gunakan kata kerja dasar.'),

      (3,1,'multiple_choice','Pesan nasi dan ayam dengan sopan.',array['I’d like some rice and chicken, please.','I cook rice every day.','Do you like chicken?'],1,'Nyatakan apa yang ingin kamu pesan dan akhiri dengan ungkapan sopan.'),
      (3,2,'word_bank','Tanyakan harga apel yang kamu pegang.',array['How','much','is','this','apple?'],0,'Untuk menanyakan harga satu benda, gunakan bentuk tunggal.'),
      (3,3,'multiple_choice','Harga dua apel Rp30.000. Pilih jumlah yang benar.',array['Thirteen thousand rupiah.','Thirty thousand rupiah.','Three thousand rupiah.'],2,'Tiga puluh ribu berbeda dari tiga belas ribu. Perhatikan bunyi akhir bilangan puluhan.'),
      (3,4,'matching_pairs','Pasangkan bahan dan wadah dengan artinya.',array['sugar|gula','milk|susu','cup|cangkir'],0,'Gula dan susu perlu takaran. Cangkir bisa dihitung satu per satu.'),
      (3,5,'word_bank','Tanyakan berapa butir telur yang kita perlukan.',array['How','many','eggs','do','we','need?'],0,'Telur bisa dihitung satu per satu, jadi gunakan pertanyaan jumlah dengan kata benda jamak.'),

      (4,1,'multiple_choice','Kamu mencari perpustakaan. Pilih pertanyaan tentang lokasinya.',array['When does the library open?','Is the library open?','Where is the library?'],3,'Gunakan kata tanya tempat untuk meminta lokasi. Dua pilihan lainnya membahas jam atau status buka.'),
      (4,2,'word_bank','Beri petunjuk “Belok kiri di bank.”',array['Turn','left','at','the','bank.'],0,'Untuk memberi petunjuk, mulai dengan kata kerja, lalu arah dan penanda tempat.'),
      (4,3,'multiple_choice','Kafe berada di antara hotel dan toko. Pilih kalimat yang sesuai.',array['The café is between the hotel and the shop.','The café is in the hotel.','The café is in the shop.'],1,'Gunakan dua tempat sebagai penanda jika letak kafe ada di antara keduanya.'),
      (4,4,'matching_pairs','Pasangkan kata untuk perjalanan dengan maknanya.',array['station|stasiun','ticket|tiket','stop|halte'],0,'Stasiun dan halte adalah tempat. Tiket adalah benda yang dibeli untuk perjalanan.'),
      (4,5,'word_bank','Tanyakan apakah bus ini menuju stasiun.',array['Does','this','bus','go','to','the','station?'],0,'Subjeknya satu bus. Setelah kata bantu di awal pertanyaan, gunakan kata kerja dasar.'),

      (5,1,'multiple_choice','Pilih kalimat tentang kunjungan yang sudah selesai kemarin.',array['I visit my aunt yesterday.','I visited my aunt yesterday.','I will visit my aunt yesterday.'],2,'Keterangan kemarin menunjukkan masa lampau. Kata kerja beraturan ini mendapat akhiran -ed.'),
      (5,2,'word_bank','Susun kalimat “Kami pergi ke Bali.” dalam bentuk lampau.',array['We','went','to','Bali.'],0,'Kata kerja untuk pergi memiliki bentuk lampau tidak beraturan.'),
      (5,3,'multiple_choice','Tanyakan apa yang temanmu lihat saat liburan.',array['What did you saw?','What do you saw?','What did you see?'],3,'Kata bantu lampau sudah menandai waktunya. Kata kerja utama kembali ke bentuk dasar.'),
      (5,4,'matching_pairs','Pasangkan kata dalam cerita liburan dengan artinya.',array['beach|pantai','weekend|akhir pekan','instead|sebagai gantinya'],0,'Pantai adalah tempat, akhir pekan menunjukkan waktu, dan “sebagai gantinya” menandai perubahan rencana.'),
      (5,5,'word_bank','Katakan bahwa kami tidak pergi berenang.',array['We','didn’t','go','swimming.'],0,'Gunakan kata bantu negatif lampau sebelum bentuk dasar kata kerja pergi.'),

      (6,1,'multiple_choice','Kamu sudah membeli cat dan merencanakan pekerjaan besok. Pilih bentuk yang menekankan niat itu.',array['I’m going to paint my room.','I painted my room.','I’m paint my room.'],1,'Untuk rencana yang sudah dibuat, gunakan bentuk yang menyatakan niat diikuti kata kerja dasar.'),
      (6,2,'word_bank','Tawarkan bantuan spontan “Saya akan membawakan tasmu.”',array['I’ll','carry','your','bag.'],0,'Gunakan bentuk singkat untuk keputusan spontan lalu kata kerja dasar.'),
      (6,3,'multiple_choice','Pilih cara menyebut hari dan jam pertemuan.',array['At Friday on four.','On Friday at four.','In Friday in four.'],2,'Hari dan jam memakai preposisi berbeda. Sebutkan hari dahulu lalu jamnya.'),
      (6,4,'matching_pairs','Pasangkan kata untuk menyusun jadwal.',array['free|senggang','appointment|janji temu','afternoon|sore hari'],0,'Saat mengatur jadwal, periksa waktu senggang sebelum membuat janji temu.'),
      (6,5,'word_bank','Ajak teman bertemu di perpustakaan.',array['Let’s','meet','at','the','library.'],0,'Gunakan ungkapan ajakan di awal, diikuti kata kerja dasar dan tempat.'),

      (7,1,'multiple_choice','Bagaimana mengatakan bahwa kamu sakit kepala?',array['I feel tired.','I have a cold.','I have a headache.'],3,'Untuk menyatakan keluhan berupa kata benda tunggal ini, pakai kata kerja yang berarti memiliki dan artikel tak tentu.'),
      (7,2,'word_bank','Susun kalimat “Saya merasa lelah hari ini.”',array['I','feel','tired','today.'],0,'Kata sifat yang menyatakan keadaan mengikuti kata kerja yang berarti merasa.'),
      (7,3,'multiple_choice','Kamu gugup karena ini tes pertamamu. Pilih kalimat yang tepat.',array['I’m nervous because it’s my first test.','I’m nervous so it’s my first test.','I nervous because it’s my first test.'],1,'Gunakan kata penghubung sebab sebelum alasan lengkap dan kata kerja penghubung sebelum kata sifat.'),
      (7,4,'matching_pairs','Pasangkan kata yang menggambarkan perasaan dan keadaan.',array['excited|bersemangat','nervous|gugup','tired|lelah'],0,'Ketiga kata sifat ini bisa dipakai setelah kata kerja yang berarti merasa.'),
      (7,5,'word_bank','Sarankan agar temanmu tidak bekerja sampai terlalu larut.',array['You','shouldn’t','work','too','late.'],0,'Untuk menyarankan agar suatu tindakan dihindari, gunakan modal negatif diikuti kata kerja dasar.'),

      (8,1,'multiple_choice','Minta rekan kerja mengirim surel dengan sopan.',array['Would you like some paper?','Could you send me the email, please?','I sent the email.'],2,'Pilih pertanyaan yang meminta tindakan mengirim. Pilihan lain menawarkan benda atau menceritakan tindakan yang sudah selesai.'),
      (8,2,'word_bank','Tawarkan kertas kepada rekan kerja.',array['Would','you','like','some','paper?'],0,'Mulai dengan ungkapan penawaran. Kertas sebagai bahan tidak dihitung satu per satu.'),
      (8,3,'multiple_choice','Ruang A lebih besar daripada ruang B. Pilih bentuk perbandingan yang benar.',array['Room A is big than Room B.','Room A is more big than Room B.','Room A is bigger than Room B.'],3,'Gandakan konsonan akhir kata sifat pendek ini sebelum menambahkan -er.'),
      (8,4,'matching_pairs','Pasangkan kata dalam pesan kerja dengan artinya.',array['meeting|rapat','message|pesan','check|memeriksa'],0,'Rapat dan pesan adalah kata benda. Memeriksa adalah tindakan, misalnya saat mengecek jam rapat.'),
      (8,5,'word_bank','Susun kalimat “Kursi ini lebih nyaman daripada kursi itu.”',array['This','chair','is','more','comfortable','than','that','one.'],0,'Kata sifat panjang ini memakai kata penanda lebih di depannya. Kata terakhir menggantikan benda yang sudah disebut.')
    ) as questions(unit,pos,kind,prompt,choices,answer,reason) where unit=unit_no loop
      insert into public.quiz_questions(quiz_id,type,prompt,sort_order,explanation)
        values(quiz,item.kind::public.question_type,item.prompt,item.pos,item.reason) returning id into question;
      insert into public.quiz_options(question_id,option_text,sort_order,is_correct,meaning_id,meaning_text)
        select question,split_part(choice,'|',1),n,n=item.answer,
          case when item.kind='matching_pairs' then gen_random_uuid() end,
          case when item.kind='matching_pairs' then split_part(choice,'|',2) end
        from unnest(item.choices) with ordinality as options(choice,n);
    end loop;
  end loop;
end;
$$;
commit;
