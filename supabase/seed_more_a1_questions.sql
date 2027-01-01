-- Run after seed.sql, migrations 003–008 and seed_cefr_a1_a2.sql.
-- Unit 1 is the original course quiz, not the optional interactive quiz.
begin;

do $$
declare
  quiz uuid;
  question uuid;
  item record;
begin
  for item in select * from (values
    -- first-conversations: multiple-choice answers inherit Indonesian.
    (1,6,'multiple_choice','Teman baru bertanya “Where are you from?” Apa yang ingin ia ketahui?',
      array['Namamu','Asalmu','Kabarmu'],2,
      'Kata from menunjukkan asal. Kamu bisa menjawab dengan nama kota atau negara asalmu.'),
    (1,7,'word_bank','Perkenalkan diri dengan mengatakan “Nama saya Sari.”',
      array['My','name','is','Sari.'],0,
      'Mulai dengan My name yang berarti “nama saya”. Letakkan is sebelum namamu.'),
    (1,8,'multiple_choice','Saat meninggalkan kelas, Budi berkata “Thank you for your help. Goodbye!” Apa yang Budi lakukan?',
      array['Menyapa dan memperkenalkan diri','Meminta bantuan dan menanyakan kabar','Berterima kasih dan berpamitan'],3,
      'Budi berterima kasih atas bantuan yang ia terima. Ia lalu mengucapkan Goodbye untuk berpamitan.'),
    (1,9,'matching_pairs','Pasangkan setiap sapaan dengan waktu yang tepat untuk menggunakannya.',
      array['Good morning!|Pagi hari','Good afternoon!|Siang hari','Good evening!|Malam hari'],0,
      'Gunakan Good morning pada pagi hari, Good afternoon setelah tengah hari, dan Good evening saat menyapa pada awal malam.'),
    (1,10,'word_bank','Kamu akan bertemu temanmu lagi hari Senin. Susun ucapan “Sampai jumpa hari Senin!”',
      array['See','you','on','Monday!'],0,
      'See you berarti “sampai jumpa”. Tambahkan on sebelum nama hari untuk menyebut kapan kalian bertemu lagi.'),

    -- daily-routines
    (2,6,'multiple_choice','Dina selesai bekerja pukul lima setiap hari. Pilih kalimat yang tepat.',
      array['She finishes work at five every day.','She finish work at five every day.','She finishes work at seven every day.'],1,
      'Untuk she, tambahkan -es pada finish menjadi finishes. Gunakan at sebelum jam.'),
    (2,7,'word_bank','Tanyakan kepada temanmu “Jam berapa kamu sarapan?”',
      array['What','time','do','you','have','breakfast?'],0,
      'What time menanyakan jam. Setelahnya, gunakan do untuk subjek you, lalu have breakfast yang berarti “sarapan”.'),
    (2,8,'multiple_choice','Kamu ingin tahu apakah Rani bekerja di rumah. Pilih pertanyaan yang benar.',
      array['Do Rani work at home?','Does Rani works at home?','Does Rani work at home?'],3,
      'Rani adalah satu orang, jadi gunakan Does. Setelah Does, kata kerja tetap dalam bentuk dasar work.'),
    (2,9,'matching_pairs','Pasangkan nama waktu makan dengan artinya.',
      array['breakfast|sarapan','lunch|makan siang','dinner|makan malam'],0,
      'Dalam rutinitas ini, urutan makan dari pagi sampai malam adalah breakfast, lunch, lalu dinner.'),
    (2,10,'word_bank','Susun kalimat “Dia membuat teh setiap malam.” Gunakan subjek perempuan.',
      array['She','makes','tea','every','night.'],0,
      'Untuk she, tambahkan -s pada make menjadi makes. Letakkan every night di akhir untuk menunjukkan kebiasaan.'),

    -- food-and-shopping
    (3,6,'multiple_choice','Kamu membeli dua apel. Bagaimana cara menanyakan harga keduanya?',
      array['How many apples do you have?','How much are the two apples?','How much is one apple?'],2,
      'How much menanyakan harga. Karena ada dua apel, gunakan are. Pertanyaan dengan how many menanyakan jumlah buah.'),
    (3,7,'word_bank','Pesan segelas air dengan sopan. Mulailah dengan Can.',
      array['Can','I','have','a','glass','of','water,','please?'],0,
      'Can I have digunakan untuk meminta sesuatu. A glass of water berarti “segelas air”. Tambahkan please agar lebih sopan.'),
    (3,8,'multiple_choice','Harga satu tas Rp50.000. Pilih cara membaca harga tersebut.',
      array['Fifty thousand rupiah.','Fifteen thousand rupiah.','Five thousand rupiah.'],1,
      'Fifty berarti lima puluh, sedangkan fifteen berarti lima belas. Thousand berarti ribu, jadi fifty thousand berarti lima puluh ribu.'),
    (3,9,'matching_pairs','Pasangkan setiap wadah minuman dengan artinya.',
      array['glass|gelas','cup|cangkir','bottle|botol'],0,
      'Wadah bisa dihitung satu per satu. Misalnya, two bottles of water berarti dua botol air.'),
    (3,10,'word_bank','Tanyakan berapa cangkir susu yang kita perlukan.',
      array['How','many','cups','of','milk','do','we','need?'],0,
      'Yang dihitung adalah cangkirnya, jadi gunakan how many cups. Untuk menanyakan banyaknya susu tanpa menyebut wadah, gunakan how much milk.'),

    -- places-and-directions
    (4,6,'multiple_choice','Kamu sedang mencari halte bus. Pilih pertanyaan yang menanyakan letaknya.',
      array['Where is the bus stop?','Where is the train station?','What time does the bus leave?'],1,
      'Where is menanyakan letak suatu tempat. Bus stop berarti halte bus, sedangkan train station berarti stasiun kereta.'),
    (4,7,'word_bank','Beri petunjuk “Belok kanan di sekolah.”',
      array['Turn','right','at','the','school.'],0,
      'Mulai dengan Turn right untuk memberi petunjuk belok kanan. At the school menunjukkan tempat untuk berbelok.'),
    (4,8,'multiple_choice','Bank berada di dalam hotel. Pilih kalimat yang sesuai.',
      array['The bank is near the hotel.','The hotel is in the bank.','The bank is in the hotel.'],3,
      'Sebutkan bank lebih dulu karena letaknya yang dijelaskan. In berarti di dalam, sedangkan near hanya berarti dekat.'),
    (4,9,'matching_pairs','Pasangkan kata dalam petunjuk jalan dengan artinya.',
      array['left|kiri','right|kanan','near|dekat'],0,
      'Left dan right menunjukkan arah saat berbelok. Near menunjukkan bahwa jarak antara dua tempat dekat.'),
    (4,10,'word_bank','Tanyakan “Di mana saya bisa membeli tiket bus?”',
      array['Where','can','I','buy','a','bus','ticket?'],0,
      'Gunakan Where can I untuk menanyakan tempat melakukan sesuatu. Setelah I, gunakan kata kerja dasar buy. A bus ticket berarti satu tiket bus.')
  ) as t(unit,pos,kind,prompt,choices,answer,reason)
  loop
    quiz := case when item.unit=1 then 'a1000000-0000-4000-8000-000000000021'::uuid
      else ('ce00000'||item.unit||'-0000-4000-8000-000000000002')::uuid end;
    question := ('ce00000'||item.unit||'-0000-4000-8000-0000000001'||lpad(item.pos::text,2,'0'))::uuid;

    if not exists (select from public.quizzes where id=quiz) then
      raise exception 'Missing A1 quiz %. Run seed.sql and seed_cefr_a1_a2.sql first.', quiz;
    end if;
    if exists (select from public.quiz_questions
               where quiz_id=quiz and sort_order=item.pos and id<>question) then
      raise exception 'A1 quiz % already has a different question at position %', quiz, item.pos;
    end if;

    insert into public.quiz_questions(id,quiz_id,type,prompt,sort_order,explanation)
      values(question,quiz,item.kind::public.question_type,item.prompt,item.pos,item.reason)
      on conflict (id) do nothing;
    if found then
      insert into public.quiz_options(question_id,option_text,sort_order,is_correct,meaning_id,meaning_text)
        select question,split_part(choice,'|',1),n,n=item.answer,
          case when item.kind='matching_pairs' then gen_random_uuid() end,
          case when item.kind='matching_pairs' then split_part(choice,'|',2) end
        from unnest(item.choices) with ordinality as options(choice,n);
    end if;
  end loop;
end;
$$;

commit;
