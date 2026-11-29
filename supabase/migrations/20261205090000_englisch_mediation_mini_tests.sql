-- Englisch 11.1: three mediation mini tests (Mediation, Formal or informal?, Spot the foul).
-- Questions are shuffled on every attempt. Safe to run more than once.

insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q01', 'englisch', 'Mediation', 'single', 'What is mediation?', '["Passing on the information a specific reader needs from a German text, in English", "Translating a German text sentence by sentence", "Summarising the whole German text in English", "Giving your opinion on a German text in English"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Mediation means choosing the information a specific English reader needs and passing it on in your own words.']::text[] from public.questions where key = 'englisch111-med-q01'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q02', 'englisch', 'Mediation', 'single', 'How is mediation different from a summary?', '["It is always longer than the German text", "You only pass on what the task asks for", "You have to quote the German text", "There is no difference"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['A summary covers the whole text. Mediation only covers what the task asks for.']::text[] from public.questions where key = 'englisch111-med-q02'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q03', 'englisch', 'Mediation', 'single', 'How long is the mediation exam?', '["90 minutes", "120 minutes", "60 minutes", "45 minutes"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['You have 90 minutes.']::text[] from public.questions where key = 'englisch111-med-q03'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q04', 'englisch', 'Mediation', 'single', 'About how long should your English text be?', '["Exactly 100 words", "At least 500 words", "About 220 words", "As long as the German text"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['About a third of the German text, so around 220 words. It''s a guide, not a strict word count.']::text[] from public.questions where key = 'englisch111-med-q04'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q05', 'englisch', 'Mediation', 'single', 'What should you read first?', '["The German text", "The title of the article only", "The task", "The dictionary"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['The task tells you who you write to and what to look for, so read it before the German text.']::text[] from public.questions where key = 'englisch111-med-q05'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q06', 'englisch', 'Mediation', 'single', 'Your US exchange partner asks you for help with a presentation. Who is the addressee?', '["The newspaper", "The author of the German article", "Your English teacher", "Your exchange partner"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['You write to your exchange partner, so the email is informal.']::text[] from public.questions where key = 'englisch111-med-q06'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q07', 'englisch', 'Mediation', 'single', 'What decides whether your email is formal or informal?', '["How long the German text is", "Who you are writing to", "The topic of the article", "How much time you have"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['A friend gets an informal email, a company or stranger a formal one.']::text[] from public.questions where key = 'englisch111-med-q07'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q08', 'englisch', 'Mediation', 'single', 'The task only asks for “the situation now”. Which reading technique finds it fastest?', '["Skimming", "Reading it out loud", "Translating every sentence", "Scanning"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Scanning means looking only for specific points.']::text[] from public.questions where key = 'englisch111-med-q08'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q09', 'englisch', 'Mediation', 'single', 'What is skimming?', '["Looking for one specific detail", "Translating word by word", "Reading the text twice slowly", "Reading quickly to get the gist"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Skimming = reading fast to see what the text is about.']::text[] from public.questions where key = 'englisch111-med-q09'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q10', 'englisch', 'Mediation', 'single', 'You don''t know a German word. What do you do first?', '["Copy the German word", "Guess the meaning and explain it in other words", "Leave out the whole paragraph", "Look it up straight away"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Guess and paraphrase. The dictionary comes last, if there is time.']::text[] from public.questions where key = 'englisch111-med-q10'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q11', 'englisch', 'Mediation', 'single', '“Esel: This animal is like a horse but grey.” Which way of explaining is this?', '["Comparison", "Example", "Opposite", "Related word"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['It compares the donkey to a horse.']::text[] from public.questions where key = 'englisch111-med-q11'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q12', 'englisch', 'Mediation', 'single', '“nahe: not far away” – which way of explaining is this?', '["Related word", "Opposite", "Comparison", "Example"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['“Not far away” uses the opposite of “far”.']::text[] from public.questions where key = 'englisch111-med-q12'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q13', 'englisch', 'Mediation', 'single', 'The German text mentions Oktoberfest. What should you do?', '["Translate it word by word", "Briefly explain what it is", "Leave it out", "Write it in quotation marks"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Your English reader may not know German things, so explain them briefly.']::text[] from public.questions where key = 'englisch111-med-q13'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q14', 'englisch', 'Mediation', 'single', 'What is the only difference between an email and a letter?', '["A letter has no paragraphs", "A letter has no sign-off", "A letter is always formal", "A letter has no subject line"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Everything else is the same.']::text[] from public.questions where key = 'englisch111-med-q14'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q15', 'englisch', 'Mediation', 'single', 'You start with “Dear Sir or Madam,”. How do you sign off?', '["Yours sincerely,", "Yours faithfully,", "Lots of love,", "All the best,"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['No name → Yours faithfully. With a name → Yours sincerely.']::text[] from public.questions where key = 'englisch111-med-q15'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q16', 'englisch', 'Mediation', 'single', 'You start with “Dear Ms Miller,”. How do you sign off?', '["Cheers,", "Yours sincerely,", "Yours faithfully,", "Love,"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['With a name → Yours sincerely.']::text[] from public.questions where key = 'englisch111-med-q16'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q17', 'englisch', 'Mediation', 'single', 'Which ending is informal?', '["I look forward to hearing from you.", "Dear Sir or Madam,", "Let me know how it went!", "Yours faithfully,"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['“Let me know how it went!” is a friendly ending for a friend.']::text[] from public.questions where key = 'englisch111-med-q17'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q18', 'englisch', 'Mediation', 'single', 'Can you use “wanna” in an informal email in the exam?', '["Only in the subject line", "Only at the end", "Yes, it''s informal", "No, no slang even in informal emails"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Informal is fine, slang is not. It''s still an exam.']::text[] from public.questions where key = 'englisch111-med-q18'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q19', 'englisch', 'Mediation', 'single', 'Which of these is allowed in the main part?', '["Adding your own ideas", "Explaining a German tradition for your reader", "Giving your opinion", "Quoting the German text"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Explaining German things is good. Opinion, quotes and your own ideas are not allowed.']::text[] from public.questions where key = 'englisch111-med-q19'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q20', 'englisch', 'Mediation', 'single', '“In my opinion, this tradition is wonderful.” What''s wrong?', '["Nothing, it''s fine", "It''s a quote", "It''s too formal", "It gives a personal opinion"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['No personal opinion in mediation.']::text[] from public.questions where key = 'englisch111-med-q20'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q21', 'englisch', 'Mediation', 'single', 'What does the lead of an article do?', '["Gives your opinion", "Lists all the details", "Gives the most important point right at the start", "Says goodbye to the reader"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['The lead is the first sentence or paragraph and contains the key point.']::text[] from public.questions where key = 'englisch111-med-q21'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q22', 'englisch', 'Mediation', 'single', 'What is the “inverted pyramid”?', '["Most important information first, details after", "Equal paragraphs for every detail", "Details first, the main point at the end", "A summary at the end"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['If a reader stops early, they still have the key facts.']::text[] from public.questions where key = 'englisch111-med-q22'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q23', 'englisch', 'Mediation', 'single', 'What does an article have instead of a greeting?', '["A subject line", "“Dear Sir or Madam”", "A headline and a lead", "Nothing"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['Articles start with a headline and a lead, not a greeting.']::text[] from public.questions where key = 'englisch111-med-q23'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-med-q24', 'englisch', 'Mediation', 'single', 'Which sentence is correct?', '["i think it''s english.", "He travels to many countries.", "He travel to many countries.", "He can to travel."]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Third person -s, no “to” after can, capital I and English.']::text[] from public.questions where key = 'englisch111-med-q24'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q01', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Hey Tom,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Hey / Hi are for friends.']::text[] from public.questions where key = 'englisch111-fi-q01'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q02', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Yours faithfully,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Formal sign-off after “Dear Sir or Madam”.']::text[] from public.questions where key = 'englisch111-fi-q02'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q03', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Lots of love,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Only for close friends.']::text[] from public.questions where key = 'englisch111-fi-q03'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q04', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“I look forward to hearing from you.”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['The classic formal ending.']::text[] from public.questions where key = 'englisch111-fi-q04'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q05', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Let me know how it went!”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['A friendly ending for a friend.']::text[] from public.questions where key = 'englisch111-fi-q05'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q06', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Dear Sir or Madam,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Formal greeting when you don''t know the name.']::text[] from public.questions where key = 'englisch111-fi-q06'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q07', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“All the best,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Informal sign-off.']::text[] from public.questions where key = 'englisch111-fi-q07'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q08', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Yours sincerely,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Formal sign-off after “Dear Mr / Ms …”.']::text[] from public.questions where key = 'englisch111-fi-q08'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q09', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Talk to you soon.”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Informal ending.']::text[] from public.questions where key = 'englisch111-fi-q09'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-fi-q10', 'englisch', 'Mediation: formal or informal', 'single', 'Formal or informal?

“Dear Ms Miller,”', '["Formal", "Informal"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Formal greeting with a known name.']::text[] from public.questions where key = 'englisch111-fi-q10'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q01', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

In my opinion, this tradition is wonderful.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Foul: personal opinion.']::text[] from public.questions where key = 'englisch111-foul-q01'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q02', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

The article says: „Die Walz ist eine alte Tradition.“', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Foul: a quote, and still in German.']::text[] from public.questions where key = 'englisch111-foul-q02'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q03', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

Oktoberfest, a festival held in Munich every year, attracts millions of visitors.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['OK: it explains something specifically German for an English reader.']::text[] from public.questions where key = 'englisch111-foul-q03'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q04', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

I also think the government should pay journeymen more.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Foul: your own idea, not from the text.']::text[] from public.questions where key = 'englisch111-foul-q04'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q05', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

First of all, journeymen have to be unmarried, which means that they can travel freely.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['OK: passes on information in your own words, with a connector.']::text[] from public.questions where key = 'englisch111-foul-q05'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q06', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

The author probably wrote this because he was once a journeyman himself.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Foul: interpreting. Only pass on what the text says.']::text[] from public.questions where key = 'englisch111-foul-q06'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q07', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

As a result, fewer young people take part in the tradition today.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['OK: information from the text, in your own words, with a connector.']::text[] from public.questions where key = 'englisch111-foul-q07'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('englisch111-foul-q08', 'englisch', 'Mediation: spot the foul', 'single', 'OK or foul in a mediation text?

Der Artikel heißt „Auf der Walz“ and was published in the FAZ.', '["OK", "Foul"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Foul: you write in English. Translate the title instead.']::text[] from public.questions where key = 'englisch111-foul-q08'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;

insert into public.quizzes (key, kind, subject, topic, title, description, duration_minutes, draw_count)
values ('englisch111-mini-mediation', 'mini', 'englisch', 'Mediation', 'Mediation-Quiz', '10 Fragen · jedes Mal neu gemischt', 10, 10)
on conflict (key) do update set kind = excluded.kind, subject = excluded.subject, topic = excluded.topic,
  title = excluded.title, description = excluded.description, duration_minutes = excluded.duration_minutes,
  draw_count = excluded.draw_count;
delete from public.quiz_questions where quiz_id = (select id from public.quizzes where key = 'englisch111-mini-mediation');
insert into public.quiz_questions (quiz_id, question_id, position)
select (select id from public.quizzes where key = 'englisch111-mini-mediation'), q.id, k.pos - 1
from unnest(array['englisch111-med-q01', 'englisch111-med-q02', 'englisch111-med-q03', 'englisch111-med-q04', 'englisch111-med-q05', 'englisch111-med-q06', 'englisch111-med-q07', 'englisch111-med-q08', 'englisch111-med-q09', 'englisch111-med-q10', 'englisch111-med-q11', 'englisch111-med-q12', 'englisch111-med-q13', 'englisch111-med-q14', 'englisch111-med-q15', 'englisch111-med-q16', 'englisch111-med-q17', 'englisch111-med-q18', 'englisch111-med-q19', 'englisch111-med-q20', 'englisch111-med-q21', 'englisch111-med-q22', 'englisch111-med-q23', 'englisch111-med-q24']) with ordinality as k(key, pos)
join public.questions q on q.key = k.key;

insert into public.quizzes (key, kind, subject, topic, title, description, duration_minutes, draw_count)
values ('englisch111-mini-formal-informal', 'mini', 'englisch', 'Mediation: formal or informal', 'Formal-or-informal-Quiz', '10 Fragen · jedes Mal neu gemischt', 5, 10)
on conflict (key) do update set kind = excluded.kind, subject = excluded.subject, topic = excluded.topic,
  title = excluded.title, description = excluded.description, duration_minutes = excluded.duration_minutes,
  draw_count = excluded.draw_count;
delete from public.quiz_questions where quiz_id = (select id from public.quizzes where key = 'englisch111-mini-formal-informal');
insert into public.quiz_questions (quiz_id, question_id, position)
select (select id from public.quizzes where key = 'englisch111-mini-formal-informal'), q.id, k.pos - 1
from unnest(array['englisch111-fi-q01', 'englisch111-fi-q02', 'englisch111-fi-q03', 'englisch111-fi-q04', 'englisch111-fi-q05', 'englisch111-fi-q06', 'englisch111-fi-q07', 'englisch111-fi-q08', 'englisch111-fi-q09', 'englisch111-fi-q10']) with ordinality as k(key, pos)
join public.questions q on q.key = k.key;

insert into public.quizzes (key, kind, subject, topic, title, description, duration_minutes, draw_count)
values ('englisch111-mini-spot-the-foul', 'mini', 'englisch', 'Mediation: spot the foul', 'Spot-the-foul-Quiz', '8 Fragen · jedes Mal neu gemischt', 5, 8)
on conflict (key) do update set kind = excluded.kind, subject = excluded.subject, topic = excluded.topic,
  title = excluded.title, description = excluded.description, duration_minutes = excluded.duration_minutes,
  draw_count = excluded.draw_count;
delete from public.quiz_questions where quiz_id = (select id from public.quizzes where key = 'englisch111-mini-spot-the-foul');
insert into public.quiz_questions (quiz_id, question_id, position)
select (select id from public.quizzes where key = 'englisch111-mini-spot-the-foul'), q.id, k.pos - 1
from unnest(array['englisch111-foul-q01', 'englisch111-foul-q02', 'englisch111-foul-q03', 'englisch111-foul-q04', 'englisch111-foul-q05', 'englisch111-foul-q06', 'englisch111-foul-q07', 'englisch111-foul-q08']) with ordinality as k(key, pos)
join public.questions q on q.key = k.key;
