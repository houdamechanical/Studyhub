-- Klausur-Teil-1-Quiz (19 Fragen). Mehrmals ausführbar.
with d(k,p,o,a,e) as (values
('q01','Der Graph von f′ hat bei x₀ eine Nullstelle mit Vorzeichenwechsel von + nach −. Was hat f bei x₀?','["einen Sattelpunkt", "einen Tiefpunkt", "einen Hochpunkt", "einen Wendepunkt"]',2,'VZW von + nach −: f steigt erst und fällt dann ⇒ Hochpunkt.'),
('q02','Der Graph von f′ hat bei x₀ eine Nullstelle mit Vorzeichenwechsel von − nach +. Was hat f bei x₀?','["einen Hochpunkt", "einen Wendepunkt", "eine Nullstelle", "einen Tiefpunkt"]',3,'VZW von − nach +: f fällt erst und steigt dann ⇒ Tiefpunkt.'),
('q03','Der Graph von f′ hat bei x₀ einen Hochpunkt. Was hat f bei x₀?','["einen Hochpunkt", "eine Wendestelle", "einen Tiefpunkt", "eine Nullstelle"]',1,'HP oder TP von f′ ⇒ Wendestelle von f.'),
('q04','Der Graph von f′ berührt die x-Achse bei x₀ nur (kein Vorzeichenwechsel). Was hat f bei x₀?','["eine Nullstelle", "einen Tiefpunkt", "einen Sattelpunkt", "einen Hochpunkt"]',2,'Nullstelle von f′ ohne VZW ⇒ Sattelpunkt (Wendepunkt mit waagerechter Tangente).'),
('q05','Der Graph von f′ liegt im Intervall ]1; 4[ oberhalb der x-Achse. Was gilt für f?','["f ist dort positiv", "f steigt in diesem Intervall", "f fällt in diesem Intervall", "f hat dort einen Hochpunkt"]',1,'f′ > 0 ⇒ f steigt. Über den y-Wert von f sagt das nichts.'),
('q06','f ist eine Funktion 3. Grades. Welche Form hat der Graph von f′?','["wieder eine Funktion 3. Grades", "eine Funktion 4. Grades", "eine Parabel (Grad 2)", "eine Gerade"]',2,'Beim Ableiten sinkt der Grad um 1.'),
('q07','Was kannst du am Graphen von f′ NICHT ablesen?','["die x-Stelle des Hochpunkts von f", "die Wendestelle von f", "wo f steigt", "den y-Wert des Hochpunkts von f"]',3,'Am Graphen von f′ liest du nur x-Stellen ab, keine y-Werte von f.'),
('q08','Du zeichnest f′ aus dem Graphen von f. Was hat f′ unter dem Wendepunkt von f?','["eine Lücke", "einen Hoch- oder Tiefpunkt", "einen Wendepunkt", "eine Nullstelle"]',1,'Am WP ist f am steilsten ⇒ dort hat f′ einen Extrempunkt.'),
('q09','Liegt A(2 | 1) auf dem Graphen von f(x) = x³ − 2x² + 1?','["Nein, denn f(2) = 9", "Nein, denn f(2) = −1", "Ja, denn f(2) = 1", "Ja, denn f(1) = 2"]',2,'f(2) = 8 − 8 + 1 = 1 ✓'),
('q10','Liegt B(−1 | −1) auf dem Graphen von f(x) = x³ − 2x² + 1?','["Ja, denn f(−1) = −1", "Ja, denn f(−1) = 2", "Nein, denn f(−1) = 4", "Nein, denn f(−1) = −2"]',3,'f(−1) = −1 − 2 + 1 = −2 ≠ −1'),
('q11','Ein Graph schneidet die y-Achse bei 4 und ist eine nach unten geöffnete Parabel. Welche Gleichung passt?','["f(x) = x² + 4", "f(x) = −x² + 4", "f(x) = x² − 4", "f(x) = −x² + 2x"]',1,'f(0) = 4 und Minus vor x² ⇒ −x² + 4.'),
('q12','Was rechnest du, um den Schnittpunkt mit der y-Achse zu finden?','["f′(x) = 0", "f′(0)", "f(x) = 0", "f(0)"]',3,'Auf der y-Achse ist x = 0 ⇒ f(0) ausrechnen.'),
('q13','Es ist f′(x) = 3x(x − 2). Wo fällt f?','["überall", "auf [2; ∞[", "auf [0; 2]", "auf ]−∞; 0]"]',2,'Testwert f′(1) = −3 < 0 ⇒ f fällt zwischen 0 und 2.'),
('q14','Es ist f(x) = x² − 4x. Wo ist f streng monoton steigend?','["auf ]−∞; 2]", "auf ]−∞; 0]", "auf [2; ∞[", "auf [0; 4]"]',2,'f′(x) = 2x − 4 > 0 für x > 2.'),
('q15','Du setzt einen Testwert ein und erhältst f′(1) = −3. Was bedeutet das?','["f hat bei x = 1 einen Tiefpunkt", "f steigt bei x = 1", "f(1) = −3", "f fällt in dem Intervall, in dem x = 1 liegt"]',3,'Nur das Vorzeichen zählt: f′ < 0 ⇒ f fällt.'),
('q16','Wie viele Bedingungen brauchst du für eine Funktion 3. Grades?','["4", "3", "2", "5"]',0,'Grad 3 ⇒ 4 Unbekannte (a, b, c, d) ⇒ 4 Bedingungen.'),
('q17','„Bei x = 2 hat der Graph eine Extremstelle.“ Welche Bedingung ist das?','["f′(2) = 0", "f(0) = 2", "f(2) = 0", "f″(2) = 0"]',0,'Extremstelle ⇒ Steigung 0 ⇒ f′(2) = 0.'),
('q18','„W(1 | 4) ist Wendepunkt.“ Welche Bedingungen ergeben sich?','["f(4) = 1 und f″(4) = 0", "f(1) = 4 und f″(1) = 0", "nur f(1) = 4", "f′(1) = 4 und f″(1) = 0"]',1,'Ein Wendepunkt liefert zwei Gleichungen: den Punkt und f″ = 0.'),
('q19','f(x) = ax² + bx + c hat einen Tiefpunkt bei x = 2. Welche Gleichung folgt daraus?','["a + b = 2", "4a + b = 0", "2a + b = 0", "4a + 2b + c = 0"]',1,'f′(x) = 2ax + b ⇒ f′(2) = 4a + b = 0.')
), q as (
  insert into public.questions (key,subject,topic,type,prompt,options,points)
  select 'math111-k1-'||k,'math','Klausur','single',p,o::jsonb,1 from d
  on conflict (key) do update set prompt=excluded.prompt, options=excluded.options, topic=excluded.topic
  returning id,key
), s as (
  insert into public.question_solutions (question_id,answer,explanation)
  select q.id, jsonb_build_object('choice',d.a), array[d.e] from d join q on q.key='math111-k1-'||d.k
  on conflict (question_id) do update set answer=excluded.answer, explanation=excluded.explanation
  returning 1
), z as (
  insert into public.quizzes (key,kind,subject,topic,title,description,duration_minutes,draw_count)
  values ('math111-mini-klausur-teil1','mini','math','Klausur','Klausur-Teil-1-Quiz','10 Fragen · jedes Mal neu gemischt',10,10)
  on conflict (key) do update set title=excluded.title, description=excluded.description, draw_count=excluded.draw_count
  returning id
)
insert into public.quiz_questions (quiz_id,question_id,position)
select (select id from z), q.id, row_number() over (order by q.key)-1 from q
on conflict (quiz_id,question_id) do update set position=excluded.position;
