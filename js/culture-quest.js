const STORAGE_KEY = "bharat-darshan-explorer";

export function initCultureQuest(questions, notify, stories, scrollToId) {
  const startButton = document.getElementById("start-quest");
  const nextButton = document.getElementById("quest-next");
  const bonus = document.getElementById("bonus-story");
  let order = [];
  let index = 0;
  let score = 0;
  let answered = false;
  let finished = false;

  startButton.addEventListener("click", start);
  nextButton.addEventListener("click", () => {
    if (finished) return;
    if (index === order.length - 1) {
      finish();
      return;
    }
    index += 1;
    renderQuestion();
  });

  function start() {
    order = [...questions].sort(() => Math.random() - 0.5).slice(0, 3);
    index = 0;
    score = 0;
    nextButton.onclick = null;
    startButton.hidden = true;
    nextButton.hidden = true;
    bonus.hidden = true;
    renderQuestion();
  }

  function renderQuestion() {
    const question = order[index];
    answered = false;
    finished = false;
    document.getElementById("quest-count").textContent = `QUESTION ${index + 1} OF ${order.length} · FOLLOW WHAT YOU KNOW`;
    document.getElementById("quest-progress-fill").style.width = `${(index / order.length) * 100}%`;
    document.getElementById("quest-title").textContent = "A little question from the journey.";
    document.getElementById("quest-question").textContent = question.question;
    document.getElementById("quest-explanation").textContent = "";
    document.getElementById("quest-answers").replaceChildren(...question.answers.map((label, answerIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quest-answer";
      button.textContent = label;
      button.addEventListener("click", () => chooseAnswer(button, answerIndex, question));
      return button;
    }));
  }

  function chooseAnswer(button, choice, question) {
    if (answered) return;
    answered = true;
    const correct = choice === question.correct;
    if (correct) score += 1;
    button.classList.add(correct ? "is-correct" : "is-wrong");
    document.querySelectorAll("#quest-answers .quest-answer").forEach((answer) => {
      answer.disabled = true;
      if (answer.textContent === question.answers[question.correct]) answer.classList.add("is-correct");
    });
    document.getElementById("quest-explanation").textContent = `${correct ? "That's right. " : "Not quite. "}${question.explanation}`;
    nextButton.hidden = false;
    nextButton.textContent = index === order.length - 1 ? "See what you discovered ↗" : "Turn to the next question ↗";
  }

  function finish() {
    finished = true;
    const unlocked = score >= 2;
    const hiddenStory = stories.find((story) => story.id === "majuli") || stories[0];
    document.getElementById("quest-progress-fill").style.width = "100%";
    document.getElementById("quest-count").textContent = "A NOTE TO KEEP";
    document.getElementById("quest-title").textContent = unlocked ? "A curious mind earns its badge." : "Every answer is another beginning.";
    document.getElementById("quest-question").textContent = `You found ${score} of ${order.length} answers.`;
    document.getElementById("quest-answers").replaceChildren();
    document.getElementById("quest-explanation").textContent = unlocked
      ? "CULTURAL EXPLORER BADGE UNLOCKED · You found another way into the stories."
      : "Keep wandering. The stories will still be here when you return.";
    if (unlocked && hiddenStory) {
      bonus.hidden = false;
      bonus.replaceChildren();
      const label = document.createElement("span");
      label.textContent = "A HIDDEN STORY, JUST FOR THE CURIOUS";
      const title = document.createElement("strong");
      title.textContent = hiddenStory.title;
      const copy = document.createElement("p");
      copy.textContent = hiddenStory.narration.slice(0, 220);
      bonus.append(label, title, copy);
    }
    nextButton.textContent = "Turn to the final page ↓";
    nextButton.onclick = () => {
      nextButton.onclick = null;
      scrollToId("chapter-ending");
    };
    startButton.hidden = false;
    startButton.textContent = "Try the quest again";
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ score, total: order.length, badge: unlocked, completedAt: new Date().toISOString() }));
    } catch (error) {
      notify(`Your result could not be saved on this device: ${error.message}`);
    }
  }
}
