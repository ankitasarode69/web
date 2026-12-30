import { initAmbience } from "./book-ambience.js";
import { initThemeToggle } from "./theme.js";
import { gsap } from "gsap";

const chapters = [
  ["india-map", "The Living Atlas", "india-map.html"],
  ["flight-journey", "The Journey Begins", "flight-journey.html"],
  ["stories", "Stories & Legends", "stories.html"],
  ["culture", "Culture & Traditions", "culture.html"],
  ["history", "Layers of History", "history.html"],
  ["artifacts", "The Heritage Museum", "artifacts.html"],
  ["bookstore", "Wisdom Library", "bookstore.html"],
  ["culture-quest", "Culture Quest", "culture-quest.html"]
];

function chapterHref(file) {
  return `./${file}`;
}

function createLink(href, label, className, ariaLabel = label) {
  const link = document.createElement("a");
  link.href = href;
  link.className = className;
  link.textContent = label;
  link.setAttribute("aria-label", ariaLabel);
  return link;
}

export function initBookShell() {
  const page = document.body.dataset.page;
  const index = chapters.findIndex(([id]) => id === page);
  const dialog = document.getElementById("contents-dialog");
  const nav = document.getElementById("book-navigation");
  const query = new URLSearchParams(window.location.search);
  const isStory = page === "story";
  const parent = isStory ? (query.get("parent") || "stories") : page;
  const parentIndex = Math.max(0, chapters.findIndex(([id]) => id === parent));
  const previousIndex = isStory ? parentIndex : Math.max(0, index - 1);
  const nextIndex = isStory ? Math.min(chapters.length - 1, parentIndex + 1) : Math.min(chapters.length - 1, index + 1);
  const pageTitle = isStory ? "A Story from the Land" : (chapters[index] || ["bookstore", "Wisdom Library"])[1];

  document.title = `${pageTitle} — Bharat Darshan`;
  const header = document.createElement("header");
  header.className = "book-chrome";
  header.setAttribute("aria-label", "Book navigation");
  const previousHref = !isStory && index === 0
    ? "../index.html?menu=1"
    : chapterHref(chapters[previousIndex][2]);
  const previousLabel = isStory
    ? `Back to ${chapters[parentIndex][1]}`
    : index === 0 ? "Return to the main menu" : "Previous page";
  const previous = createLink(previousHref, "←", "chrome-control", previousLabel);
  previous.classList.add("chrome-back");
  const home = createLink("../index.html?menu=1", "✳", "chrome-home", "Return to the main menu");
  const progress = document.createElement("div");
  progress.className = "book-progress";
  const progressLabel = document.createElement("span");
  progressLabel.textContent = isStory ? "A STORY FROM THE LAND" : `CHAPTER ${String(index + 1).padStart(2, "0")} OF ${String(chapters.length).padStart(2, "0")}`;
  const progressTitle = document.createElement("strong");
  progressTitle.textContent = pageTitle;
  const track = document.createElement("span");
  track.className = "progress-track";
  const fill = document.createElement("span");
  fill.style.width = isStory ? "100%" : `${((index + 1) / chapters.length) * 100}%`;
  track.append(fill);
  progress.append(progressLabel, progressTitle, track);
  const contents = document.createElement("button");
  contents.type = "button";
  contents.className = "chrome-control chrome-contents";
  contents.textContent = "Contents";
  contents.setAttribute("aria-haspopup", "dialog");
  contents.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  const ambience = document.createElement("button");
  ambience.type = "button";
  ambience.className = "chrome-control chrome-sound";
  ambience.textContent = "♫";
  ambience.title = "Optional synthesized ambience is off";
  ambience.setAttribute("aria-label", "Turn ambience on");
  ambience.setAttribute("aria-pressed", "false");
  initAmbience(ambience);
  const theme = document.createElement("button");
  theme.type = "button";
  theme.className = "chrome-control chrome-theme";
  theme.setAttribute("data-theme-toggle", "");
  initThemeToggle(theme);
  const next = createLink(chapterHref(chapters[nextIndex][2]), "→", "chrome-control", "Continue to the next chapter");
  next.classList.add("chrome-next");
  if (!isStory && index === chapters.length - 1) {
    next.href = "../index.html?menu=1";
    next.setAttribute("aria-label", "Return to the main menu");
  } else if (isStory && parentIndex === chapters.length - 1) {
    next.href = "../index.html?menu=1";
    next.setAttribute("aria-label", "Return to the main menu");
  }
  header.append(previous, home, progress, contents, ambience, theme, next);
  nav.replaceChildren(header);

  const list = document.createElement("ol");
  list.className = "contents-list";
  chapters.forEach(([id, title, file], chapterIndex) => {
    const item = document.createElement("li");
    const link = createLink(chapterHref(file), `${String(chapterIndex + 1).padStart(2, "0")}  ${title}`, "contents-link");
    if (id === page) link.setAttribute("aria-current", "page");
    item.append(link);
    list.append(item);
  });
  const close = document.createElement("button");
  close.type = "button";
  close.className = "text-button dialog-close";
  close.textContent = "Close the contents";
  close.addEventListener("click", () => dialog.close());
  const contentsTitle = document.createElement("h2");
  contentsTitle.textContent = "The Table of Contents";
  dialog.replaceChildren(contentsTitle, list, close);

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.fromTo(header, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" });
    const pageMain = document.querySelector(".page-main");
    if (pageMain) gsap.fromTo(pageMain, { opacity: 0, y: 18, rotateX: 0.6 }, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.7,
      delay: 0.08,
      ease: "power2.out",
      transformOrigin: "left top"
    });
  }

  document.addEventListener("bharat:storage-error", (event) => {
    const notice = document.getElementById("page-notice");
    if (notice) {
      notice.textContent = event.detail.message;
      notice.hidden = false;
    }
  });
}
