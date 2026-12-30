const lessons = [
  {
    title: "Menyapa teman",
    intro: "Gunakan Good morning saat bertemu seseorang pada pagi hari.",
    phrase: "Good morning, Sam!",
    translation: "Selamat pagi, Sam!",
    question: "Apa sapaan yang sesuai saat bertemu teman di pagi hari?",
    options: ["Good morning!", "See you tomorrow!"],
    answer: 0,
    explanation: "Good morning berarti selamat pagi.",
  },
  {
    title: "Memperkenalkan diri",
    intro: "Gunakan My name is untuk menyebutkan namamu. Gunakan I am from untuk menyebutkan asalmu.",
    phrase: "My name is Rani. I am from Jakarta.",
    translation: "Nama saya Rani. Saya dari Jakarta.",
    question: "Kalimat mana yang menyebutkan nama?",
    options: ["I am from Jakarta.", "My name is Rani."],
    answer: 1,
    explanation: "My name is berarti nama saya.",
  },
  {
    title: "Berpamitan",
    intro: "Kamu bisa mengucapkan See you tomorrow saat akan bertemu lagi besok.",
    phrase: "See you tomorrow, Sam!",
    translation: "Sampai jumpa besok, Sam!",
    question: "Apa yang kamu ucapkan saat berpamitan sampai besok?",
    options: ["See you tomorrow!", "Nice to meet you!"],
    answer: 0,
    explanation: "See you tomorrow berarti sampai jumpa besok.",
  },
];

const dialog = document.querySelector(".lesson-dialog");
const position = document.querySelector("#lesson-position");
const title = document.querySelector("#dialog-title");
const intro = document.querySelector("#dialog-intro");
const phrase = document.querySelector("#dialog-phrase");
const translation = document.querySelector("#dialog-translation");
const question = document.querySelector("#dialog-question");
const answers = document.querySelector("#dialog-answers");
const feedback = document.querySelector("#dialog-feedback");
const next = document.querySelector("#dialog-next");
let currentLesson = 0;

function showLesson(index) {
  const lesson = lessons[index];
  currentLesson = index;
  position.textContent = `Materi ${index + 1} dari ${lessons.length}`;
  title.textContent = lesson.title;
  intro.textContent = lesson.intro;
  phrase.textContent = lesson.phrase;
  translation.textContent = lesson.translation;
  question.textContent = lesson.question;
  feedback.textContent = "";
  next.hidden = true;
  next.querySelector("span").textContent = index === lessons.length - 1 ? "Selesai" : "Lanjut ke materi berikutnya";

  const buttons = lesson.options.map((option, optionIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.lang = "en";
    button.setAttribute("aria-pressed", "false");
    button.textContent = option;
    button.addEventListener("click", () => {
      for (const answer of buttons) answer.setAttribute("aria-pressed", String(answer === button));
      const correct = optionIndex === lesson.answer;
      feedback.textContent = correct ? `Tepat! ${lesson.explanation}` : "Coba lagi. Kamu bisa membaca ulang contoh di atas.";
      next.hidden = !correct;
    });
    return button;
  });
  answers.replaceChildren(...buttons);
  if (!dialog.open) dialog.showModal();
  else title.focus();
  dialog.scrollTop = 0;
}

title.tabIndex = -1;
for (const trigger of document.querySelectorAll("[data-lesson]")) {
  trigger.addEventListener("click", () => showLesson(Number(trigger.dataset.lesson)));
}
next.addEventListener("click", () => {
  if (currentLesson === lessons.length - 1) dialog.close();
  else showLesson(currentLesson + 1);
});
