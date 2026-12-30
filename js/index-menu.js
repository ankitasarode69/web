import { gsap } from "gsap";
import { initThemeToggle } from "./theme.js";

const cover = document.getElementById("book-opening");
const book = document.getElementById("open-book");
const menu = document.getElementById("main-menu");
const themeToggle = document.getElementById("theme-toggle");
const coverFace = book.querySelector(".book-cover-face");
const light = document.querySelector(".book-opening-light");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const returningToMenu = new URLSearchParams(window.location.search).get("menu") === "1";

initThemeToggle(themeToggle);

if (returningToMenu) {
  cover.hidden = true;
  menu.hidden = false;
  menu.setAttribute("aria-hidden", "false");
  document.body.classList.remove("book-journey-locked");
  gsap.fromTo(menu, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: reducedMotion ? 0.01 : 0.45, ease: "power2.out" });
  menu.querySelector("a")?.focus({ preventScroll: true });
} else {
  gsap.fromTo(book, { opacity: 0, y: 18, rotateY: -6 }, {
    opacity: 1,
    y: 0,
    rotateY: 0,
    duration: reducedMotion ? 0.01 : 1.1,
    ease: "power3.out"
  });
  window.setTimeout(() => {
    import("./cover-bird.js")
      .then(({ initCoverBird }) => initCoverBird())
      .catch((error) => console.error("Could not initialize the cover bird.", error));
  }, 180);
}

book.addEventListener("click", () => {
  if (book.disabled || returningToMenu) return;
  book.disabled = true;
  cover.classList.add("is-opening");
  const reveal = () => {
    cover.hidden = true;
    menu.hidden = false;
    document.body.classList.remove("book-journey-locked");
    gsap.fromTo(menu, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: reducedMotion ? 0.01 : 0.8, ease: "power2.out" });
    menu.setAttribute("aria-hidden", "false");
    menu.querySelector("a")?.focus({ preventScroll: true });
  };
  if (reducedMotion) {
    reveal();
    return;
  }
  gsap.timeline({ onComplete: reveal })
    .to(light, { opacity: 1, scale: 90, duration: 1, ease: "power2.in" }, 0.15)
    .to(coverFace, { rotateY: -155, duration: 1.45, ease: "power3.inOut" }, 0)
    .to(book, { scale: 1.08, duration: 1.1, ease: "power2.inOut" }, 0.15)
    .to(cover, { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 1.1);
});
