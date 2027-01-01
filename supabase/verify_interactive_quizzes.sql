-- Development only. Requires the optional fixture and one learner. All attempts roll back.
begin;
do $$
declare
  quiz uuid := 'a1000000-0000-4000-8000-000000000022';
  items jsonb;
  choice text;
  sentence text;
  pairs text;
  tokens jsonb;
  mapping jsonb;
  answers jsonb;
  invalid jsonb;
  attempt uuid := gen_random_uuid();
  word_id text;
  other_id text;
  wrong jsonb;
begin
  perform set_config('request.jwt.claim.sub',(select id::text from public.profiles limit 1),true);
  if has_function_privilege('authenticated','public.grade_quiz_item(public.quiz_questions,jsonb)','execute')
    or has_function_privilege('anon','public.check_quiz_pair(uuid,uuid,uuid,uuid)','execute')
  then raise exception 'Unexpected grading access'; end if;
  items := public.quiz_items(quiz);
  if jsonb_array_length(items)<>3 or items::text ~ 'sort_order|meaning_id|correct|answer|explanation'
    or items->1->>'type' is distinct from 'word_bank'
    or items->2->>'type' is distinct from 'matching_pairs'
  then raise exception 'Unsafe or incomplete projection'; end if;
  choice := items->0->>'id';
  sentence := items->1->>'id';
  pairs := items->2->>'id';
  select jsonb_agg(id order by sort_order) into tokens from public.quiz_options where question_id=sentence::uuid;
  select jsonb_object_agg(id,meaning_id) into mapping from public.quiz_options where question_id=pairs::uuid;
  word_id := items->2->'options'->0->>'id';
  other_id := items->2->'options'->1->>'id';
  if not public.check_quiz_pair(quiz,pairs::uuid,word_id::uuid,(mapping->>word_id)::uuid)
    or public.check_quiz_pair(quiz,pairs::uuid,word_id::uuid,(mapping->>other_id)::uuid)
  then raise exception 'Incorrect instant feedback'; end if;
  answers := jsonb_build_object(choice,items->0->'options'->1->'id',sentence,tokens,pairs,mapping);
  foreach invalid in array array[
    answers || jsonb_build_object(sentence,tokens - 0),
    answers || jsonb_build_object(sentence,jsonb_set(tokens,'{0}',tokens->1)),
    answers || jsonb_build_object(pairs,mapping - word_id),
    answers || jsonb_build_object(pairs,mapping || jsonb_build_object(word_id,mapping->other_id)),
    answers || jsonb_build_object(choice,tokens->0),
    answers || jsonb_build_object(pairs,tokens)
  ] loop
    begin
      perform public.submit_quiz(quiz,gen_random_uuid(),invalid,1);
      raise exception 'Accepted invalid answer';
    exception when sqlstate '22023' then null;
    end;
  end loop;
  wrong := answers || jsonb_build_object(sentence,jsonb_build_array(tokens->1,tokens->0,tokens->2,tokens->3),
    pairs,mapping || jsonb_build_object(word_id,mapping->other_id,other_id,mapping->word_id));
  perform public.submit_quiz(quiz,attempt,wrong,10);
  if not exists(select from public.quiz_attempts where id=attempt and score_percent=33.33
    and review#>>'{items,1,selected}'='name My is Rani.' and review#>>'{items,1,answer}'='My name is Rani.'
    and jsonb_array_length(review#>'{items,2,pairs}')=3)
  then raise exception 'Bad review or score'; end if;
  attempt := gen_random_uuid();
  perform public.submit_quiz(quiz,attempt,answers,10);
  if not exists(select from public.quiz_attempts where id=attempt and score_percent=100)
    or (select count(*) from public.quiz_attempt_answers where attempt_id=attempt and text_answer is not null)<>2
  then raise exception 'Bad mixed submission'; end if;
end;
$$;
rollback;
