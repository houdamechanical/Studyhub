-- Mathe 11.1: mini test for Klausur Teil 1 (ohne Hilfsmittel).
-- 19 questions, 10 drawn per attempt. Safe to run more than once.

insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q01', 'math', 'Klausur', 'single', 'Der Graph von f′ hat bei x₀ eine Nullstelle mit Vorzeichenwechsel von + nach −. Was hat f bei x₀?', '["einen Sattelpunkt", "einen Tiefpunkt", "einen Hochpunkt", "einen Wendepunkt"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['VZW von + nach −: f steigt erst und fällt dann ⇒ Hochpunkt.']::text[] from public.questions where key = 'math111-k1-q01'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q02', 'math', 'Klausur', 'single', 'Der Graph von f′ hat bei x₀ eine Nullstelle mit Vorzeichenwechsel von − nach +. Was hat f bei x₀?', '["einen Hochpunkt", "einen Wendepunkt", "eine Nullstelle", "einen Tiefpunkt"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['VZW von − nach +: f fällt erst und steigt dann ⇒ Tiefpunkt.']::text[] from public.questions where key = 'math111-k1-q02'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q03', 'math', 'Klausur', 'single', 'Der Graph von f′ hat bei x₀ einen Hochpunkt. Was hat f bei x₀?', '["einen Hochpunkt", "eine Wendestelle", "einen Tiefpunkt", "eine Nullstelle"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['HP oder TP von f′ ⇒ Wendestelle von f.']::text[] from public.questions where key = 'math111-k1-q03'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q04', 'math', 'Klausur', 'single', 'Der Graph von f′ berührt die x-Achse bei x₀ nur (kein Vorzeichenwechsel). Was hat f bei x₀?', '["eine Nullstelle", "einen Tiefpunkt", "einen Sattelpunkt", "einen Hochpunkt"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['Nullstelle von f′ ohne VZW ⇒ Sattelpunkt (Wendepunkt mit waagerechter Tangente).']::text[] from public.questions where key = 'math111-k1-q04'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q05', 'math', 'Klausur', 'single', 'Der Graph von f′ liegt im Intervall ]1; 4[ oberhalb der x-Achse. Was gilt für f?', '["f ist dort positiv", "f steigt in diesem Intervall", "f fällt in diesem Intervall", "f hat dort einen Hochpunkt"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['f′ > 0 ⇒ f steigt. Über den y-Wert von f sagt das nichts.']::text[] from public.questions where key = 'math111-k1-q05'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q06', 'math', 'Klausur', 'single', 'f ist eine Funktion 3. Grades. Welche Form hat der Graph von f′?', '["wieder eine Funktion 3. Grades", "eine Funktion 4. Grades", "eine Parabel (Grad 2)", "eine Gerade"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['Beim Ableiten sinkt der Grad um 1.']::text[] from public.questions where key = 'math111-k1-q06'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q07', 'math', 'Klausur', 'single', 'Was kannst du am Graphen von f′ NICHT ablesen?', '["die x-Stelle des Hochpunkts von f", "die Wendestelle von f", "wo f steigt", "den y-Wert des Hochpunkts von f"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Am Graphen von f′ liest du nur x-Stellen ab, keine y-Werte von f.']::text[] from public.questions where key = 'math111-k1-q07'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q08', 'math', 'Klausur', 'single', 'Du zeichnest f′ aus dem Graphen von f. Was hat f′ unter dem Wendepunkt von f?', '["eine Lücke", "einen Hoch- oder Tiefpunkt", "einen Wendepunkt", "eine Nullstelle"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Am WP ist f am steilsten ⇒ dort hat f′ einen Extrempunkt.']::text[] from public.questions where key = 'math111-k1-q08'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q09', 'math', 'Klausur', 'single', 'Liegt A(2 | 1) auf dem Graphen von f(x) = x³ − 2x² + 1?', '["Nein, denn f(2) = 9", "Nein, denn f(2) = −1", "Ja, denn f(2) = 1", "Ja, denn f(1) = 2"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['f(2) = 8 − 8 + 1 = 1 ✓']::text[] from public.questions where key = 'math111-k1-q09'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q10', 'math', 'Klausur', 'single', 'Liegt B(−1 | −1) auf dem Graphen von f(x) = x³ − 2x² + 1?', '["Ja, denn f(−1) = −1", "Ja, denn f(−1) = 2", "Nein, denn f(−1) = 4", "Nein, denn f(−1) = −2"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['f(−1) = −1 − 2 + 1 = −2 ≠ −1']::text[] from public.questions where key = 'math111-k1-q10'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q11', 'math', 'Klausur', 'single', 'Ein Graph schneidet die y-Achse bei 4 und ist eine nach unten geöffnete Parabel. Welche Gleichung passt?', '["f(x) = x² + 4", "f(x) = −x² + 4", "f(x) = x² − 4", "f(x) = −x² + 2x"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['f(0) = 4 und Minus vor x² ⇒ −x² + 4.']::text[] from public.questions where key = 'math111-k1-q11'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q12', 'math', 'Klausur', 'single', 'Was rechnest du, um den Schnittpunkt mit der y-Achse zu finden?', '["f′(x) = 0", "f′(0)", "f(x) = 0", "f(0)"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Auf der y-Achse ist x = 0 ⇒ f(0) ausrechnen.']::text[] from public.questions where key = 'math111-k1-q12'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q13', 'math', 'Klausur', 'single', 'Es ist f′(x) = 3x(x − 2). Wo fällt f?', '["überall", "auf [2; ∞[", "auf [0; 2]", "auf ]−∞; 0]"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['Testwert f′(1) = −3 < 0 ⇒ f fällt zwischen 0 und 2.']::text[] from public.questions where key = 'math111-k1-q13'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q14', 'math', 'Klausur', 'single', 'Es ist f(x) = x² − 4x. Wo ist f streng monoton steigend?', '["auf ]−∞; 2]", "auf ]−∞; 0]", "auf [2; ∞[", "auf [0; 4]"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 2}'::jsonb, array['f′(x) = 2x − 4 > 0 für x > 2.']::text[] from public.questions where key = 'math111-k1-q14'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q15', 'math', 'Klausur', 'single', 'Du setzt einen Testwert ein und erhältst f′(1) = −3. Was bedeutet das?', '["f hat bei x = 1 einen Tiefpunkt", "f steigt bei x = 1", "f(1) = −3", "f fällt in dem Intervall, in dem x = 1 liegt"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 3}'::jsonb, array['Nur das Vorzeichen zählt: f′ < 0 ⇒ f fällt.']::text[] from public.questions where key = 'math111-k1-q15'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q16', 'math', 'Klausur', 'single', 'Wie viele Bedingungen brauchst du für eine Funktion 3. Grades?', '["4", "3", "2", "5"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Grad 3 ⇒ 4 Unbekannte (a, b, c, d) ⇒ 4 Bedingungen.']::text[] from public.questions where key = 'math111-k1-q16'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q17', 'math', 'Klausur', 'single', '„Bei x = 2 hat der Graph eine Extremstelle.“ Welche Bedingung ist das?', '["f′(2) = 0", "f(0) = 2", "f(2) = 0", "f″(2) = 0"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 0}'::jsonb, array['Extremstelle ⇒ Steigung 0 ⇒ f′(2) = 0.']::text[] from public.questions where key = 'math111-k1-q17'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q18', 'math', 'Klausur', 'single', '„W(1 | 4) ist Wendepunkt.“ Welche Bedingungen ergeben sich?', '["f(4) = 1 und f″(4) = 0", "f(1) = 4 und f″(1) = 0", "nur f(1) = 4", "f′(1) = 4 und f″(1) = 0"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['Ein Wendepunkt liefert zwei Gleichungen: den Punkt und f″ = 0.']::text[] from public.questions where key = 'math111-k1-q18'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;
insert into public.questions (key, subject, topic, type, prompt, options, points) values ('math111-k1-q19', 'math', 'Klausur', 'single', 'f(x) = ax² + bx + c hat einen Tiefpunkt bei x = 2. Welche Gleichung folgt daraus?', '["a + b = 2", "4a + b = 0", "2a + b = 0", "4a + 2b + c = 0"]'::jsonb, 1)
  on conflict (key) do update set subject = excluded.subject, topic = excluded.topic, type = excluded.type, prompt = excluded.prompt, options = excluded.options, points = excluded.points;
insert into public.question_solutions (question_id, answer, explanation) select id, '{"choice": 1}'::jsonb, array['f′(x) = 2ax + b ⇒ f′(2) = 4a + b = 0.']::text[] from public.questions where key = 'math111-k1-q19'
  on conflict (question_id) do update set answer = excluded.answer, explanation = excluded.explanation;

insert into public.quizzes (key, kind, subject, topic, title, description, duration_minutes, draw_count)
values ('math111-mini-klausur-teil1', 'mini', 'math', 'Klausur', 'Klausur-Teil-1-Quiz', '10 Fragen · jedes Mal neu gemischt', 10, 10)
on conflict (key) do update set kind = excluded.kind, subject = excluded.subject, topic = excluded.topic,
  title = excluded.title, description = excluded.description, duration_minutes = excluded.duration_minutes,
  draw_count = excluded.draw_count;
delete from public.quiz_questions where quiz_id = (select id from public.quizzes where key = 'math111-mini-klausur-teil1');
insert into public.quiz_questions (quiz_id, question_id, position)
select (select id from public.quizzes where key = 'math111-mini-klausur-teil1'), q.id, k.pos - 1
from unnest(array['math111-k1-q01', 'math111-k1-q02', 'math111-k1-q03', 'math111-k1-q04', 'math111-k1-q05', 'math111-k1-q06', 'math111-k1-q07', 'math111-k1-q08', 'math111-k1-q09', 'math111-k1-q10', 'math111-k1-q11', 'math111-k1-q12', 'math111-k1-q13', 'math111-k1-q14', 'math111-k1-q15', 'math111-k1-q16', 'math111-k1-q17', 'math111-k1-q18', 'math111-k1-q19']) with ordinality as k(key, pos)
join public.questions q on q.key = k.key;
