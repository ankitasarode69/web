import questions from "../data/quiz.json";
import stories from "../data/stories.json";
import { getBookState, saveQuestResult } from "./book-state.js";

const count = document.getElementById("quest-count");
const title = document.getElementById("quest-title");
const prompt = document.getElementById("quest-question");
const answers = document.getElementById("quest-answers");
const explanation = document.getElementById("quest-explanation");
const progress = document.getElementById("quest-progress-fill");
const start = document.getElementById("start-quest");
const next = document.getElementById("quest-next");
const badge = document.getElementById("quest-badge");
const previousResult = document.getElementById("previous-result");
let round = [];
let index = 0;
let score = 0;
let answered = false;
let finished = false;

function shuffle(items) {
  const result = [...items];
  for (let position = result.length - 1; position > 0; position -= 1) {
    const target = Math.floor(Math.random() * (position + 1));
    [result[position], result[target]] = [result[target], result[position]];
  }
  return result;
}

function begin() {
  round = shuffle(questions).slice(0, 3);
  index = 0;
  score = 0;
  finished = false;
  badge.hidden = true;
  previousResult.hidden = true;
  start.hidden = true;
  next.hidden = true;
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const question = round[index];
  count.textContent = `QUESTION ${index + 1} OF ${round.length} · FOLLOW WHAT YOU KNOW`;
  progress.style.width = `${(index / round.length) * 100}%`;
  title.textContent = "A little question from the journey.";
  prompt.textContent = question.question;
  explanation.textContent = "";
  answers.replaceChildren(...question.answers.map((answer, answerIndex) => {
    const button = document.createElement("button");
    button.className = "quest-answer";
    button.type = "button";
    button.textContent = answer;
    button.addEventListener("click", () => chooseAnswer(button, answerIndex, question));
    return button;
  }));
}

function chooseAnswer(button, answerIndex, question) {
  if (answered) return;
  answered = true;
  const correct = answerIndex === question.correct;
  if (correct) score += 1;
  button.classList.add(correct ? "is-correct" : "is-wrong");
  answers.querySelectorAll("button").forEach((answer) => {
    answer.disabled = true;
    if (answer.textContent === question.answers[question.correct]) answer.classList.add("is-correct");
  });
  explanation.textContent = `${correct ? "That's right. " : "Not quite. "}${question.explanation}`;
  next.hidden = false;
  next.textContent = index === round.length - 1 ? "See what you discovered ↗" : "Turn to the next question ↗";
}

function finish() {
  finished = true;
  const earned = score >= 2;
  count.textContent = "A NOTE TO KEEP";
  progress.style.width = "100%";
  title.textContent = earned ? "A curious mind earns its badge." : "Every answer is another beginning.";
  prompt.textContent = `You found ${score} of ${round.length} answers.`;
  answers.replaceChildren();
  explanation.textContent = earned
    ? "CULTURAL EXPLORER BADGE UNLOCKED · You found another way into the stories."
    : "Keep wandering. The stories will still be here when you return.";
  if (earned) {
    const bonus = stories.find((story) => story.id === "majuli");
    badge.textContent = bonus
      ? `✳ CULTURAL EXPLORER · BONUS STORY UNLOCKED: ${bonus.title}`
      : "✳ CULTURAL EXPLORER BADGE UNLOCKED";
    badge.hidden = false;
    if (bonus) {
      const link = document.createElement("a");
      link.className = "page-link-quiet";
      link.href = "/pages/story.html?id=majuli&destination=majuli&parent=culture-quest";
      link.textContent = "Open the hidden story ↗";
      badge.append(document.createElement("br"), link);
    }
  }
  next.textContent = "Return to the main menu ↗";
  next.hidden = false;
  start.hidden = false;
  start.textContent = "Try the quest again";
  saveQuestResult({ score, total: round.length, badge: earned, completedAt: new Date().toISOString() });
}

const previousAttempt = getBookState().questResult;
if (previousAttempt) {
  previousResult.hidden = false;
  previousResult.textContent = `Your last attempt: ${previousAttempt.score} of ${previousAttempt.total}${previousAttempt.badge ? " · Cultural Explorer badge earned" : ""}. Saved on this device.`;
}

start.addEventListener("click", begin);
next.addEventListener("click", () => {
  if (finished) {
    window.location.href = "/index.html?menu=1";
    return;
  }
  if (!round.length) return;
  if (index === round.length - 1) {
    finish();
    return;
  }
  index += 1;
  renderQuestion();
});
