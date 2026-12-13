"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { SubjectId } from "@/lib/subjects";

/**
 * "What's new" – newest first. Add an entry whenever something ships.
 * `art` picks the picture on the card: a subject (its book colour and icon)
 * or one of the feature pictures.
 */
export type NewsItem = {
  id: string;
  date: string; // YYYY-MM-DD
  art: SubjectId | "profile" | "pad" | "friends" | "home";
  href?: string;
  title: Record<Locale, string>;
  text: Record<Locale, string>;
};

export const NEWS: NewsItem[] = [
  {
    id: "2026-12-oral-tests-sport",
    date: "2026-12-13",
    art: "home",
    href: "/grades",
    title: { de: "Tests & Sport-Noten", en: "Tests & PE grades", ar: "الاختبارات ودرجات الرياضة" },
    text: {
      de: "Trag Tests ein, die zur mündlichen Note zählen – mit dem Gewicht, das dein Lehrer sagt. In Sport kannst du jetzt so viele Noten eintragen, wie du willst.",
      en: "Add tests that count toward your oral grade – with the weight your teacher tells you. In PE you can now add as many grades as you like.",
      ar: "أضف الاختبارات التي تُحتسب من الدرجة الشفهية – بالوزن الذي يحدده معلمك. وفي الرياضة يمكنك الآن إضافة أي عدد من الدرجات.",
    },
  },
  {
    id: "2026-12-push-notifications",
    date: "2026-12-12",
    art: "home",
    href: "/settings",
    title: { de: "Benachrichtigungen", en: "Notifications", ar: "الإشعارات" },
    text: {
      de: "Klausur-Erinnerungen, neue Quizze, Karteikarten und Lernseiten, Freundschaftsanfragen und wer gerade ein Quiz gemacht hat – direkt aufs Handy. Einstellbar in den Einstellungen.",
      en: "Exam reminders, new quizzes, flashcards and study pages, friend requests and who just did a quiz – straight to your phone. Choose what you get in Settings.",
      ar: "تذكير بالامتحانات، واختبارات وبطاقات وصفحات دراسة جديدة، وطلبات الصداقة ومن أنهى اختباراً للتو – مباشرة على هاتفك. اختر ما تريده من الإعدادات.",
    },
  },
  {
    id: "2026-12-reset-choices",
    date: "2026-12-16",
    art: "profile",
    href: "/settings",
    title: { de: "Auswahl zurücksetzen", en: "Reset your choices", ar: "إعادة ضبط اختياراتك" },
    text: {
      de: "In den Einstellungen kannst du jetzt Klasse, Fächer und Kunstlehrer neu wählen – deine Noten, Quizze und XP bleiben erhalten.",
      en: "In Settings you can now pick your class, subjects and Art teacher again – your grades, quizzes and XP stay.",
      ar: "يمكنك الآن من الإعدادات اختيار صفك وموادك ومعلم الفن من جديد – تبقى درجاتك واختباراتك ونقاط الخبرة.",
    },
  },
  {
    id: "2026-12-mathe-klausur-teil1",
    date: "2026-12-14",
    art: "math",
    href: "/library/math/mathe-klausur-teil1-ohne-hilfsmittel",
    title: { de: "Klausur Teil 1 – ohne Hilfsmittel", en: "Exam part 1 – no calculator", ar: "الامتحان الجزء 1 – بدون آلة حاسبة" },
    text: {
      de: "Neu in Mathe: alles für den ersten Klausurteil – Ableitungsgraphen, Punktprobe, Monotonie-Intervalle und leichte Steckbriefaufgaben, mit Beispielen, einer Zeichenanleitung für Ableitungsgraphen und dem Klausur-Teil-1-Quiz.",
      en: "New in Maths: everything for the first part of the exam – derivative graphs, point test, monotonicity intervals and easy Steckbrief tasks, with examples, a guide to drawing derivative graphs and the Klausur-Teil-1-Quiz.",
      ar: "جديد في الرياضيات: كل ما يلزم للجزء الأول من الامتحان – رسوم المشتقة، اختبار النقطة، فترات التزايد والتناقص، ومسائل إيجاد الدالة السهلة، مع أمثلة، وشرح لرسم رسوم المشتقة، واختبار الجزء الأول.",
    },
  },
  {
    id: "2026-12-desmos-notebooks",
    date: "2026-12-13",
    art: "math",
    title: { de: "Wiederholung: Extremwert- und Steckbriefaufgaben", en: "Review: optimisation and Steckbrief tasks", ar: "مراجعة: مسائل القيم القصوى وإيجاد الدالة" },
    text: {
      de: "Neu in Mathe: zwei Wiederholungsseiten – Extremwertaufgaben und Steckbriefaufgaben – mit Schreibweise, Beispiel aus dem Unterricht und Schiebereglern zum Ausprobieren.",
      en: "New in Maths: two review pages – optimisation problems and Steckbrief tasks – with notation, a worked example from class and sliders to try things out.",
      ar: "جديد في الرياضيات: صفحتا مراجعة – مسائل القيم القصوى ومسائل إيجاد الدالة – مع طريقة الكتابة ومثال من الحصة وأشرطة تمرير للتجربة.",
    },
  },
  {
    id: "2026-12-stundenplan",
    date: "2026-12-09",
    art: "home",
    href: "/stundenplan",
    title: { de: "Dein Stundenplan", en: "Your timetable", ar: "جدولك الدراسي" },
    text: {
      de: "Der Stundenplan deiner Klasse – mit nur deinen Kursen. Am Handy unter „Mehr“, am iPad oben in der Leiste.",
      en: "Your class's timetable, showing only your courses. On the phone under “More”, on iPad in the top bar.",
      ar: "جدول صفك، مع موادك فقط. على الهاتف في «المزيد»، وعلى الآيباد في الشريط العلوي.",
    },
  },
  {
    id: "2026-12-formulierungshilfen-teil-fuer-teil",
    date: "2026-12-11",
    art: "deutsch",
    href: "/library/deutsch/deutsch-lyrik-formulierungshilfen",
    title: { de: "Formulierungshilfen Teil für Teil", en: "Phrase bank, part by part", ar: "عبارات جاهزة لكل جزء" },
    text: {
      de: "Die Formulierungshilfen für die Gedichtinterpretation folgen jetzt dem Aufbau: jeder Teil mit eigenen Satzbausteinen, Überleitungen zum nächsten Teil und Beispielen aus der Musterlösung. Neu bei der Herwegh-Klausur: der Bewertungsbogen.",
      en: "The phrase bank for poem interpretation now follows the essay structure: each part has its own phrases, a transition to the next part and examples from the model answer. New on the Herwegh exam page: the grading sheet.",
      ar: "العبارات الجاهزة لتحليل القصيدة تتبع الآن ترتيب المقال: لكل جزء عباراته الخاصة، وجملة انتقال إلى الجزء التالي، وأمثلة من الحل النموذجي. وجديد في صفحة امتحان هيرفيغ: ورقة التقييم.",
    },
  },
  {
    id: "2026-12-mediation-quiz",
    date: "2026-12-10",
    art: "englisch",
    title: { de: "3 Mini-Tests zur Mediation", en: "3 mediation mini tests", ar: "3 اختبارات قصيرة عن الوساطة" },
    text: {
      de: "Neu in Englisch: Mini-Tests zu Mediation, „Formal or informal?“ und „Spot the foul“. Die Lernseite erklärt jetzt auch, was Mediation überhaupt ist.",
      en: "New in English: mini tests on mediation, “Formal or informal?” and “Spot the foul”. The study page now also explains what mediation actually is.",
      ar: "جديد في الإنجليزية: اختبارات قصيرة عن الوساطة و«رسمي أم غير رسمي؟» و«اكتشف الخطأ». وصفحة الدراسة تشرح الآن أيضاً ما هي الوساطة.",
    },
  },
  {
    id: "2026-12-mediation-mission",
    date: "2026-12-09",
    art: "englisch",
    href: "/library/englisch/englisch-mediation-mission",
    title: { de: "Mediation Mission", en: "Mediation Mission", ar: "مهمة الوساطة اللغوية" },
    text: {
      de: "Neu in Englisch: Mediation Schritt für Schritt – E-Mail, Brief und Artikel, mit Formell/Informell-Schalter, Mini-Spielen und einem Abschlussquiz.",
      en: "New in English: mediation step by step – email, letter and article, with a formal/informal switch, mini games and a final quiz.",
      ar: "جديد في الإنجليزية: الوساطة خطوة بخطوة – البريد الإلكتروني والرسالة والمقال، مع مفتاح رسمي/غير رسمي وألعاب صغيرة واختبار نهائي.",
    },
  },
  {
    id: "2026-12-klasse-tab",
    date: "2026-12-08",
    art: "friends",
    title: { de: "Deine Klasse in der Leiste", en: "Your class in the tab bar", ar: "صفّك في الشريط" },
    text: {
      de: "Auf dem Handy öffnet „Klasse“ unten direkt deine Klassengruppe. Deine anderen Gruppen findest du jetzt unter „Mehr“.",
      en: "On your phone, “Class” in the bottom bar opens your class group. Your other groups are now under “More”.",
      ar: "على الهاتف، يفتح «صفي» في الشريط السفلي مجموعة صفك مباشرة. مجموعاتك الأخرى أصبحت الآن في «المزيد».",
    },
  },
  {
    id: "2026-12-leute-finden",
    date: "2026-12-07",
    art: "friends",
    href: "/friends",
    title: { de: "Leute finden", en: "Find people", ar: "اعثر على أشخاص" },
    text: {
      de: "Unter Freunde siehst du jetzt 10 Vorschläge – jedes Mal neu gemischt. Und die Suche findet Namen schon ab dem ersten Buchstaben.",
      en: "Friends now shows 10 suggestions, reshuffled every time – and search finds names from the first letter.",
      ar: "تعرض صفحة الأصدقاء الآن 10 اقتراحات تُخلط في كل مرة – والبحث يجد الأسماء من أول حرف.",
    },
  },
  {
    id: "2026-12-klassen",
    date: "2026-12-06",
    art: "friends",
    href: "/communities",
    title: { de: "Klassengruppen", en: "Class groups", ar: "مجموعات الصفوف" },
    text: {
      de: "Wähle deine Klasse (11a–11d) – du kommst automatisch in die Gruppe mit all deinen Mitschülern.",
      en: "Pick your class (11a–11d) and you'll automatically join a group with all your classmates.",
      ar: "اختر صفك (11a–11d) وستنضم تلقائياً إلى مجموعة مع كل زملائك.",
    },
  },
  {
    id: "2026-12-nathan-bezug",
    date: "2026-12-05",
    art: "deutsch",
    href: "/library/deutsch/deutsch-lyrik-nathan-bezug",
    title: { de: "Deutsch: Bezug zu Nathan", en: "German: linking to Nathan", ar: "الألمانية: الربط مع ناتان" },
    text: {
      de: "So schreibst du Aufgabe 2: Nathan in 2 Minuten, Aufbau, Formulierungshilfen und eine Musterlösung zu Prometheus vs. Nathan. Dazu bei jeder Epoche: Wo steht sie im Vergleich zu Nathan?",
      en: "How to write task 2: Nathan in two minutes, structure, phrases and a model answer on Prometheus vs. Nathan – plus each era compared with Nathan.",
      ar: "كيف تكتب المهمة الثانية: ناتان في دقيقتين، البنية، عبارات مساعدة وحل نموذجي – ومقارنة كل عصر بناتان.",
    },
  },
  {
    id: "2026-12-lyrik-klausur-2025",
    date: "2026-12-04",
    art: "deutsch",
    href: "/library/deutsch/deutsch-lyrik-klausur-2025",
    title: { de: "Deutsch: Lyrik-Klausur 2025", en: "German: poetry exam 2025", ar: "الألمانية: امتحان الشعر 2025" },
    text: {
      de: "Die echte Probeklausur zu Herweghs „Das Lied vom Hasse“ mit Nathan-Bezug – mit Schreibblatt, Erwartungshorizont und Musterlösung.",
      en: "The real practice exam on Herwegh's “Das Lied vom Hasse” with Nathan – with a writing sheet, marking guide and model answer.",
      ar: "امتحان تجريبي حقيقي عن قصيدة هيرفيغ «أغنية الكراهية» مع ربطها بناتان – مع ورقة كتابة ومعايير تصحيح وحل نموذجي.",
    },
  },
  {
    id: "2026-12-welcome",
    date: "2026-12-03",
    art: "friends",
    href: "/friends",
    title: { de: "Neuer Start für neue Leute", en: "A better start for new people", ar: "بداية أفضل للقادمين الجدد" },
    text: {
      de: "Wer sich neu anmeldet, wählt jetzt erst ein Profilbild, bekommt Freunde vorgeschlagen und wählt dann seine Fächer.",
      en: "New sign-ups now pick a picture, get friend suggestions and then choose their subjects.",
      ar: "من يسجّل جديداً يختار الآن صورة، ثم يرى اقتراحات أصدقاء، ثم يختار مواده.",
    },
  },
  {
    id: "2026-12-kompakt",
    date: "2026-12-02",
    art: "home",
    title: { de: "Kürzer, klarer, Year League", en: "Shorter, clearer, Year League", ar: "أقصر وأوضح، و Year League" },
    text: {
      de: "Lernseiten zeigen erst das Wichtigste – „Ausführlich lesen“ klappt den Rest auf. Neue Quizze, neue Fachseiten und die Rangliste heißt jetzt Year League.",
      en: "Study pages show the key points first – “Ausführlich lesen” opens the rest. New quizzes, new subject pages, and the leaderboard is now the Year League.",
      ar: "صفحات الدراسة تعرض الأهم أولاً – «Ausführlich lesen» يفتح الباقي. كويزات وصفحات مواد جديدة، ولوحة الترتيب اسمها الآن Year League.",
    },
  },
  {
    id: "2026-12-start",
    date: "2026-12-01",
    art: "home",
    title: { de: "Neue Startseite", en: "New home screen", ar: "صفحة رئيسية جديدة" },
    text: {
      de: "Deine nächste Klausur groß im Blick, Neuigkeiten, Freunde und dein NC auf einen Blick. Auf dem iPad mit neuer Leiste oben.",
      en: "Your next exam up front, news, friends and your NC at a glance. On iPad with a new bar at the top.",
      ar: "امتحانك القادم في الواجهة، والأخبار والأصدقاء ومعدلك بنظرة واحدة. على الآيباد مع شريط جديد في الأعلى.",
    },
  },
  {
    id: "2026-12-pad",
    date: "2026-12-01",
    art: "pad",
    href: "/grade/11/1/math",
    title: { de: "Antworten selbst schreiben", en: "Write your own answers", ar: "اكتب إجاباتك بنفسك" },
    text: {
      de: "Unter jeder Aufgabe gibt es jetzt ein Blatt zum Schreiben – mit Stift, Finger oder Apple Pencil. Deine Entwürfe werden gespeichert.",
      en: "Every exercise now has a sheet to write on – with a pen, your finger or Apple Pencil. Drafts are saved.",
      ar: "تحت كل تمرين ورقة للكتابة – بالقلم أو الإصبع أو Apple Pencil. تُحفظ مسوداتك.",
    },
  },
  {
    id: "2026-12-profile",
    date: "2026-12-01",
    art: "profile",
    href: "/profile",
    title: { de: "Profilbilder", en: "Profile pictures", ar: "صور الملف الشخصي" },
    text: {
      de: "Wähle einen animierten Avatar oder lade ein eigenes Foto hoch. Tippe dafür in deinem Profil auf dein Bild.",
      en: "Pick an animated avatar or upload your own photo. Tap your picture on your profile.",
      ar: "اختر صورة متحركة أو ارفع صورتك. اضغط على صورتك في ملفك الشخصي.",
    },
  },
  {
    id: "2026-11-physik",
    date: "2026-11-28",
    art: "physik",
    href: "/grade/11/1/physik",
    title: { de: "Physik: Ladung und Feld", en: "Physics: charge and field", ar: "الفيزياء: الشحنة والمجال" },
    text: {
      de: "Coulomb-Gesetz und elektrisches Feld mit Feldlinien-Simulator, 16 Aufgaben und zwei Quizze.",
      en: "Coulomb's law and the electric field with a field-line simulator, 16 exercises and two quizzes.",
      ar: "قانون كولوم والمجال الكهربائي مع محاكي خطوط المجال و16 تمرينًا واختبارين قصيرين.",
    },
  },
  {
    id: "2026-11-friends",
    date: "2026-11-28",
    art: "friends",
    href: "/friends",
    title: { de: "Freunde und XP", en: "Friends and XP", ar: "الأصدقاء والنقاط" },
    text: {
      de: "Füge Mitschüler hinzu, teile deine Noten nur mit Freunden und sammle XP mit Quizzen.",
      en: "Add classmates, share your grades only with friends, and collect XP with quizzes.",
      ar: "أضف زملاءك وشارك درجاتك مع الأصدقاء فقط واجمع النقاط بالاختبارات القصيرة.",
    },
  },
  {
    id: "2026-11-math",
    date: "2026-11-27",
    art: "math",
    href: "/grade/11/1/math",
    title: { de: "Mathe: Quizze", en: "Maths: quizzes", ar: "الرياضيات: اختبارات قصيرة" },
    text: {
      de: "Multiple-Choice-Quizze zu Extremalproblemen und Funktionsgleichungen – bei jedem Versuch neu gemischt.",
      en: "Multiple-choice tests on optimisation and finding function equations – reshuffled every time.",
      ar: "اختبارات اختيار من متعدد في مسائل القيم القصوى وإيجاد معادلات الدوال.",
    },
  },
  {
    id: "2026-11-deutsch",
    date: "2026-11-27",
    art: "deutsch",
    href: "/grade/11/1/deutsch",
    title: { de: "Deutsch: Lyrik", en: "German: poetry", ar: "الألمانية: الشعر" },
    text: {
      de: "Epochen, Aufbau, Stilmittel, Formulierungshilfen und drei Musterlösungen für die Gedichtinterpretation.",
      en: "Eras, structure, stylistic devices, phrasing help and three model answers for poem analysis.",
      ar: "العصور والبنية والأساليب وعبارات مساعدة وثلاثة حلول نموذجية لتحليل القصائد.",
    },
  },
];

const KEY = "studyhub:news-seen";

/** True while the newest entry hasn't been opened on this device. */
export function useNewsUnseen() {
  const [unseen, setUnseen] = useState(false);
  useEffect(() => {
    const check = () => {
      try {
        setUnseen(localStorage.getItem(KEY) !== NEWS[0]?.id);
      } catch {
        setUnseen(false);
      }
    };
    check();
    window.addEventListener("studyhub:news-seen", check);
    return () => window.removeEventListener("studyhub:news-seen", check);
  }, []);
  return unseen;
}

export function markNewsSeen() {
  try {
    localStorage.setItem(KEY, NEWS[0]?.id ?? "");
  } catch {}
  window.dispatchEvent(new Event("studyhub:news-seen"));
}
