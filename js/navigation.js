import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis;
let chapters = [];
let currentChapter = 0;

export function initNavigation(onChapterChange) {
  chapters = Array.from(document.querySelectorAll(".book-chapter"));
  const progressText = document.getElementById("progress-chapter");
  const progressTitle = document.getElementById("progress-title");
  const progressFill = document.getElementById("progress-fill");
  const previous = document.getElementById("chapter-prev");
  const next = document.getElementById("chapter-next");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setCurrentChapter(index) {
    currentChapter = Math.max(0, Math.min(index, chapters.length - 1));
    const chapter = chapters[currentChapter];
    progressText.textContent = `CHAPTER ${String(currentChapter + 1).padStart(2, "0")} OF ${String(chapters.length).padStart(2, "0")}`;
    progressTitle.textContent = chapter.dataset.chapter;
    progressFill.style.width = `${((currentChapter + 1) / chapters.length) * 100}%`;
    previous.disabled = currentChapter === 0;
    next.disabled = currentChapter === chapters.length - 1;
    onChapterChange(currentChapter + 1, chapter);
  }

  if (!reduceMotion) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: true });
    const raf = (time) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("pagehide", () => {
      lenis.destroy();
      gsap.ticker.remove(raf);
    }, { once: true });
  }

  chapters.forEach((chapter, index) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: "top 52%",
      end: "bottom 48%",
      onEnter: () => setCurrentChapter(index),
      onEnterBack: () => setCurrentChapter(index)
    });
    const page = chapter.querySelector(".chapter-page");
    if (page && !reduceMotion) {
      gsap.fromTo(page, { opacity: 0.72, y: 35, rotateX: 1.7 }, {
        opacity: 1, y: 0, rotateX: 0,
        ease: "power2.out",
        scrollTrigger: { trigger: chapter, start: "top 78%", end: "top 38%", scrub: 0.8 }
      });
    }
  });

  function scrollToChapter(index) {
    const target = chapters[Math.max(0, Math.min(index, chapters.length - 1))];
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: reduceMotion ? 0 : 1.15, easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)) });
    else target.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
  }

  previous.addEventListener("click", () => scrollToChapter(currentChapter - 1));
  next.addEventListener("click", () => scrollToChapter(currentChapter + 1));
  document.querySelectorAll("[data-go-chapter]").forEach((control) => {
    control.addEventListener("click", () => scrollToChapter(Number(control.dataset.goChapter) - 1));
  });
  document.querySelectorAll('a[href^="#chapter-"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.getElementById(link.getAttribute("href").slice(1));
      const index = chapters.indexOf(target);
      if (index < 0) return;
      event.preventDefault();
      scrollToChapter(index);
    });
  });
  setCurrentChapter(0);
  requestAnimationFrame(() => ScrollTrigger.refresh());

  return {
    scrollToTop: () => {
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(0, { immediate: true });
      }
    },
    scrollToChapter,
    scrollToId: (id) => {
      const target = document.getElementById(id);
      if (target) scrollToChapter(chapters.indexOf(target));
    },
    update: () => {
      ScrollTrigger.refresh();
    }
  };
}

export function showDialog(dialog) {
  if (dialog && !dialog.open) {
    dialog.showModal();
    document.body.classList.add("modal-open");
  }
}

export function hideDialog(dialog) {
  if (dialog?.open) dialog.close();
  if (!document.querySelector("dialog[open]")) document.body.classList.remove("modal-open");
}

export function initDialogControls() {
  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => hideDialog(document.getElementById(button.dataset.close)));
  });
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("modal-open");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) hideDialog(dialog);
    });
  });
}
