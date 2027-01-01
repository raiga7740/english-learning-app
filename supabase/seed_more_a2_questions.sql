-- Run after seed_cefr_a1_a2.sql and migrations 006–008.
-- Adds 4 A2 placement questions (6 -> 10 total) and 5 new questions to each A2 course quiz (5 -> 10 each).
-- Safe to re-run (idempotent via stable question UUIDs).
begin;

do $$
declare
  placement uuid := 'a1000000-0000-4000-8000-000000000040';
  quiz uuid;
  question uuid;
  item record;
begin
  -- Verify placement quiz exists before adding A2 items.
  if not exists (select 1 from public.quizzes where id = placement) then
    raise exception 'Placement quiz missing. Run migration 007_placement_review.sql first.';
  end if;

  -- 1. Four A2 questions for the placement test (sort_order 7..10).
  for item in select * from (values
    (7,'Yesterday, we ___ to the beach by bus.',
      array['go','went','going'],2,
      'Keterangan yesterday menunjukkan masa lampau, sehingga kata kerja go berubah menjadi bentuk lampau went.'),
    (8,'Look at those dark clouds. It ___ rain soon.',
      array['is going to','rained','was'],1,
      'Gunakan be going to untuk memprediksi sesuatu berdasarkan tanda yang jelas saat ini.'),
    (9,'You have a cold. You ___ drink more warm water.',
      array['did','should','were'],2,
      'Gunakan should untuk memberikan saran yang baik kepada seseorang.'),
    (10,'___ you send me the meeting time, please?',
      array['Do','Are','Could'],3,
      'Gunakan could untuk meminta bantuan atau tindakan secara sopan.')
  ) as t(pos,prompt,choices,answer,reason)
  loop
    question := ('a2000000-0000-4000-8000-0000000000' || lpad(item.pos::text, 2, '0'))::uuid;
    insert into public.quiz_questions(id,quiz_id,type,prompt,sort_order,explanation)
      values(question,placement,'multiple_choice'::public.question_type,item.prompt,item.pos,item.reason)
      on conflict (id) do nothing;
    if found then
      insert into public.quiz_options(question_id,option_text,sort_order,is_correct)
        select question,choice,n,n=item.answer
        from unnest(item.choices) with ordinality as options(choice,n);
    end if;
  end loop;

  -- 2. Five additional mixed questions per A2 course quiz (units 5..8, sort_order 6..10).
  for item in select * from (values
    -- Unit 5: past-experiences
    (5,6,'multiple_choice','Pilih bentuk lampau yang benar untuk “Saya membeli tiket kemarin.”',
      array['I buy a ticket yesterday.','I bought a ticket yesterday.','I buying a ticket yesterday.'],2,
      'Kata kerja buy bersifat tidak beraturan; bentuk lampaunya adalah bought.'),
    (5,7,'word_bank','Tanyakan apakah temanmu menikmati liburannya.',
      array['Did','you','enjoy','the','holiday?'],0,
      'Awali pertanyaan lampau dengan Did, diikuti subjek dan kata kerja dasar tanpa -ed.'),
    (5,8,'multiple_choice','Pilih kalimat negatif masa lampau yang tepat.',
      array['She didn’t finished her work yesterday.','She don’t finish her work yesterday.','She didn’t finish her work yesterday.'],3,
      'Setelah didn’t, selalu gunakan bentuk dasar kata kerja (finish).'),
    (5,9,'matching_pairs','Pasangkan kata kerja dan artinya dalam cerita masa lalu.',
      array['visited|mengunjungi','stayed|tinggal','remember|mengingat'],0,
      'Ketiga kata ini sering muncul saat menceritakan perjalanan dan kenangan.'),
    (5,10,'word_bank','Susun kalimat “Kami mengambil foto di dekat pantai.” dalam bentuk lampau.',
      array['We','took','photos','near','the','beach.'],0,
      'Bentuk lampau dari take adalah took. Letakkan keterangan tempat di akhir kalimat.'),

    -- Unit 6: future-plans
    (6,6,'multiple_choice','Kamu sudah merencanakan kunjungan minggu depan. Pilih kalimat yang tepat.',
      array['I’m going to visit Bandung next week.','I visited Bandung next week.','I going visit Bandung next week.'],1,
      'Gunakan be going to untuk rencana yang sudah diputuskan sebelum berbicara.'),
    (6,7,'word_bank','Tanyakan apakah temanmu akan membantumu nanti.',
      array['Will','you','help','me','later?'],0,
      'Untuk pertanyaan dengan will, letakkan Will di awal kalimat sebelum subjek.'),
    (6,8,'multiple_choice','Pilih preposisi yang tepat untuk menyebut hari dan waktu.',
      array['In Monday morning.','On Monday morning.','At Monday morning.'],2,
      'Gunakan on ketika menyebutkan hari beserta bagian harinya, seperti Monday morning.'),
    (6,9,'matching_pairs','Pasangkan keterangan waktu dan kondisi jadwal.',
      array['tomorrow|besok','tonight|malam ini','busy|sibuk'],0,
      'Ketiga kata ini membantu kamu mengatur dan mengonfirmasi jadwal pertemuan.'),
    (6,10,'word_bank','Susun kalimat “Dia akan memasak makan malam.” sebagai rencana.',
      array['She','is','going','to','cook','dinner.'],0,
      'Setelah she, gunakan is going to lalu diikuti kata kerja dasar cook.'),

    -- Unit 7: health-and-feelings
    (7,6,'multiple_choice','Temanmu terlihat sangat lelah. Pilih saran yang tepat.',
      array['You should rest at home.','You should worked late.','You should resting now.'],1,
      'Setelah modal should, gunakan kata kerja bentuk dasar seperti rest.'),
    (7,7,'word_bank','Tanyakan bagaimana perasaan temanmu sekarang.',
      array['How','are','you','feeling','now?'],0,
      'Gunakan How are you feeling untuk menanyakan kondisi saat ini.'),
    (7,8,'multiple_choice','Pilih kalimat yang tepat untuk menyatakan sebab dan akibat.',
      array['I’m thirsty, because I’ll drink water.','I’m thirsty, so I’ll drink water.','I thirsty, so I drink water.'],2,
      'Gunakan so untuk memperkenalkan akibat dari keadaan yang disebutkan sebelumnya.'),
    (7,9,'matching_pairs','Pasangkan kata kesehatan dengan artinya.',
      array['cold|pilek','headache|sakit kepala','rest|beristirahat'],0,
      'Cold dan headache adalah keluhan ringan, sedangkan rest adalah tindakan yang disarankan.'),
    (7,10,'word_bank','Susun kalimat “Dia sedang pilek parah hari ini.”',
      array['He','has','a','bad','cold','today.'],0,
      'Untuk subjek he, gunakan has diikuti a bad cold untuk menyatakan keluhan tersebut.'),

    -- Unit 8: work-and-polite-english
    (8,6,'multiple_choice','Kamu kurang mendengar ucapan rekan kerja. Pilih permintaan yang sopan.',
      array['Repeat that now.','Could you repeat that, please?','You repeat that?'],2,
      'Could you ... please? jauh lebih sopan digunakan saat meminta seseorang mengulang kalimat.'),
    (8,7,'word_bank','Susun kalimat perbandingan “Tas ini lebih murah daripada tas itu.”',
      array['This','bag','is','cheaper','than','that','one.'],0,
      'Kata sifat pendek cheap menjadi cheaper sebelum than.'),
    (8,8,'multiple_choice','Rekan kerjamu berkata “Thank you for your help.” Pilih balasan yang sopan.',
      array['You’re welcome.','Excuse me.','I’m sorry.'],1,
      'You’re welcome adalah balasan yang sopan untuk ucapan terima kasih.'),
    (8,9,'matching_pairs','Pasangkan kata kerja atau sifat dalam komunikasi kerja.',
      array['email|surel','quiet|tenang','better|lebih baik'],0,
      'Email adalah pesan kerja, quiet menggambarkan suasana ruang, dan better membandingkan pilihan.'),
    (8,10,'word_bank','Tanyakan dengan sopan apakah kamu bisa memeriksa pesan itu lagi.',
      array['Can','I','check','the','message','again?'],0,
      'Gunakan Can I diikuti kata kerja dasar check untuk meminta izin secara sopan.')
  ) as t(unit,pos,kind,prompt,choices,answer,reason)
  loop
    quiz := ('ce00000' || item.unit || '-0000-4000-8000-000000000002')::uuid;
    if not exists (select 1 from public.quizzes where id = quiz) then
      raise exception 'Quiz % missing. Run seed_cefr_a1_a2.sql first.', quiz;
    end if;
    question := ('ce00000' || item.unit || '-0000-4000-8000-0000000001' || lpad(item.pos::text, 2, '0'))::uuid;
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
