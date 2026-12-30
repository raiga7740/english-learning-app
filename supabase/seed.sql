-- Rerunnable on the same seed. Keep unrelated editor content intact.
begin;
do $$
declare
  course_key uuid := 'a1000000-0000-4000-8000-000000000001';
  first_key uuid := 'a1000000-0000-4000-8000-000000000011';
  second_key uuid := 'a1000000-0000-4000-8000-000000000012';
  third_key uuid := 'a1000000-0000-4000-8000-000000000013';
  quiz_key uuid := 'a1000000-0000-4000-8000-000000000021';
  item record;
  word_key uuid;
  question_key uuid;
begin
  insert into public.courses(id,slug,title,description,level,skill,is_published)
  values (course_key,'first-conversations','Percakapan pertama','Belajar menyapa, memperkenalkan diri, dan berpamitan.','A1','vocabulary',true)
  on conflict (id) do nothing;

  insert into public.lessons(id,course_id,slug,title,type,content_md,is_free_preview,is_published,sort_order)
  values
  (first_key,course_key,'greetings','Menyapa teman','article',
  $md$## Sapaan di pagi hari

Gunakan **Hello** kapan saja dan **Good morning** saat bertemu seseorang pada pagi hari.

- Rani: Good morning, Sam!
- Sam: Hello, Rani! How are you?
- Rani: I am fine, thank you.

**How are you?** berarti “Apa kabar?”. Coba jawab pertanyaan Sam dengan suaramu sendiri.$md$,true,true,1),
  (second_key,course_key,'introductions','Memperkenalkan diri','article',
  $md$## Siapa namamu?

Pakai **My name is ...** untuk menyebutkan namamu. Tambahkan **I am from ...** untuk menyatakan asal.

- Rani: My name is Rani. I am from Jakarta.
- Sam: Nice to meet you, Rani!

Ganti nama dan kota dalam kalimat Rani dengan nama dan kota asalmu.$md$,false,true,2),
  (third_key,course_key,'goodbyes','Berpamitan','mixed',
  $md$## Sampai jumpa

Gunakan **Goodbye** ketika berpisah. Jika akan bertemu lagi besok, katakan **See you tomorrow!**

- Sam: Goodbye, Rani!
- Rani: See you tomorrow, Sam!

Bayangkan kamu bertemu teman sekelas besok. Ucapkan salam perpisahan yang sesuai.$md$,false,true,3)
  on conflict (id) do nothing;

  for item in select * from (values
    (first_key,'hello','/həˈləʊ/','interjection','halo','A greeting.','Hello, Sam!','Halo, Sam!'),
    (first_key,'morning','/ˈmɔːnɪŋ/','noun','pagi','The early part of the day.','Good morning!','Selamat pagi!'),
    (first_key,'fine','/faɪn/','adjective','baik','Feeling well.','I am fine.','Saya baik-baik saja.'),
    (first_key,'thank','/θæŋk/','verb','berterima kasih','To express gratitude.','Thank you.','Terima kasih.'),
    (second_key,'name','/neɪm/','noun','nama','What someone is called.','My name is Rani.','Nama saya Rani.'),
    (second_key,'from','/frɒm/','preposition','dari','Used to show origin.','I am from Jakarta.','Saya dari Jakarta.'),
    (second_key,'meet','/miːt/','verb','bertemu','To see someone for the first time.','Nice to meet you.','Senang berkenalan denganmu.'),
    (third_key,'goodbye','/ˌɡʊdˈbaɪ/','interjection','selamat tinggal','Said when leaving.','Goodbye, Sam!','Selamat tinggal, Sam!'),
    (third_key,'see','/siː/','verb','melihat atau bertemu','To look at or meet someone.','See you soon!','Sampai jumpa lagi!'),
    (third_key,'tomorrow','/təˈmɒrəʊ/','adverb','besok','On the next day.','See you tomorrow!','Sampai jumpa besok!')
  ) as words(lesson,word,ipa,pos,meaning,definition,example,translation)
  loop
    insert into public.vocabularies(word,phonetic,part_of_speech,meaning_id,definition_en,example_en,example_id,level)
    values(item.word,item.ipa,item.pos,item.meaning,item.definition,item.example,item.translation,'A1')
    on conflict do nothing;
    select id into strict word_key from public.vocabularies
      where lower(word)=lower(item.word) and lower(part_of_speech)=lower(item.pos);
    insert into public.lesson_vocabularies values(item.lesson,word_key) on conflict do nothing;
  end loop;

  insert into public.quizzes(id,course_id,lesson_id,title,description,is_published)
  values(quiz_key,course_key,third_key,'Percakapan pertama','Pilih jawaban yang sesuai dengan situasi.',true)
  on conflict(id) do nothing;

  for item in select * from (values
    (1,'Sapaan apa yang cocok pada pukul tujuh pagi?',array['Good night!','Good morning!','Goodbye!','Good evening!'],2,'Good morning digunakan saat menyapa pada pagi hari.'),
    (2,'Apa arti “How are you?”',array['Siapa namamu?','Dari mana asalmu?','Apa kabar?','Kapan kita bertemu?'],3,'How are you menanyakan keadaan seseorang.'),
    (3,'Lengkapi kalimat “My ___ is Sam.”',array['name','fine','from','meet'],1,'My name is berarti nama saya.'),
    (4,'Bagaimana mengatakan “Saya dari Jakarta”?',array['I meet Jakarta.','My name is Jakarta.','I see Jakarta.','I am from Jakarta.'],4,'From menunjukkan asal seseorang.'),
    (5,'Apa yang kamu katakan jika akan bertemu lagi besok?',array['Thank you!','See you tomorrow!','How are you?','Good morning!'],2,'Tomorrow berarti besok. See you tomorrow berarti sampai jumpa besok.')
  ) as questions(position_no,prompt,choices,answer,reason)
  loop
    question_key := ('a1000000-0000-4000-8000-00000000003' || item.position_no)::uuid;
    insert into public.quiz_questions(id,quiz_id,prompt,explanation,sort_order)
    values(question_key,quiz_key,item.prompt,item.reason,item.position_no) on conflict(id) do nothing;
    if found then
      insert into public.quiz_options(question_id,option_text,is_correct,sort_order)
      select question_key,choice,n=item.answer,n from unnest(item.choices) with ordinality as options(choice,n);
    end if;
  end loop;
end;
$$;
commit;
