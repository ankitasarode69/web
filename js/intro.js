import { gsap } from "gsap";
import { initHeroScene } from "../scenes/hero-scene.js";

export function initIntro(onBegin) {
  const screen = document.getElementById("book-opening");
  const book = document.getElementById("open-book");
  const cover = book.querySelector(".book-cover-face");
  const light = screen.querySelector(".book-opening-light");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  initHeroScene();

  gsap.fromTo(book, { opacity: 0, y: 20, rotateY: -7 }, {
    opacity: 1, y: 0, rotateY: 0, duration: reduceMotion ? 0.01 : 1.1, ease: "power3.out", delay: reduceMotion ? 0 : 0.15
  });

  let opened = false;
  function openBook() {
    if (opened) return;
    opened = true;
    book.disabled = true;
    screen.classList.add("is-opening");
    if (reduceMotion) {
      screen.remove();
      document.body.classList.remove("book-journey-locked");
      onBegin();
      return;
    }
    const timeline = gsap.timeline({
      onComplete: () => {
        screen.remove();
        document.body.classList.remove("book-journey-locked");
        onBegin();
      }
    });
    timeline
      .to(light, { opacity: 1, scale: 140, duration: 1.1, ease: "power2.in" }, 0.18)
      .to(cover, { rotateY: -155, duration: 1.55, ease: "power3.inOut" }, 0)
      .to(book, { scale: 1.08, duration: 1.1, ease: "power2.inOut" }, 0.18)
      .to(screen, { opacity: 0, duration: 0.85, ease: "power2.inOut" }, 1.1);
  }
  book.addEventListener("click", openBook);
  screen.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openBook();
    }
  });
}
