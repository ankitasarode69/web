import { gsap } from "gsap";
import { hideDialog, showDialog } from "./navigation.js";
import { playFlight } from "./flight-animation.js";

export function initStorybook(stories) {
  const dialog = document.getElementById("storybook-modal");
  const book = dialog.querySelector(".storybook");
  let state;
  let chapters = [];
  let current = 0;

  function render() {
    const destination = chapters[current];
    const story = stories.find((item) => item.id === destination.storyId);
    document.getElementById("story-page-number").textContent = `${String(current + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
    document.getElementById("story-kicker").textContent = story?.kicker || `${state.region} · ${state.name}`.toUpperCase();
    document.getElementById("story-title").textContent = story?.title || destination.name;
    document.getElementById("story-narration").textContent = story?.narration || destination.narration;
    document.getElementById("story-tradition").textContent = story?.tradition || destination.tradition;
    document.getElementById("story-food").textContent = story?.food || destination.foodTradition;
    document.getElementById("story-state-label").textContent = `${destination.name} · ${state.name}`.toUpperCase();
    const image = destination.image || state.image;
    const cover = document.getElementById("story-image");
    cover.style.backgroundImage = image
      ? `linear-gradient(0deg,rgba(22,19,15,.78),rgba(22,19,15,.05) 85%),url("${image}")`
      : "linear-gradient(145deg,#4b4535,#1c221f)";
    document.getElementById("story-prev").disabled = current === 0;
    document.getElementById("story-next").disabled = current === chapters.length - 1;
  }

  function turn(nextIndex) {
    if (nextIndex < 0 || nextIndex >= chapters.length || nextIndex === current) return;
    current = nextIndex;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render();
      return;
    }
    book.classList.remove("is-turning");
    void book.offsetWidth;
    book.classList.add("is-turning");
    gsap.delayedCall(0.16, render);
  }

  document.getElementById("story-prev").addEventListener("click", () => turn(current - 1));
  document.getElementById("story-next").addEventListener("click", () => {
    if (current >= chapters.length - 1) return;
    const next = chapters[current + 1];
    playFlight({ label: chapters[current].name, coordinates: chapters[current].coordinates }, next, () => turn(current + 1));
  });
  document.getElementById("return-to-map").addEventListener("click", () => hideDialog(dialog));

  return function openStorybook(selectedState, selectedChapters, index = 0) {
    state = selectedState;
    chapters = selectedChapters;
    current = index;
    render();
    showDialog(dialog);
  };
}
