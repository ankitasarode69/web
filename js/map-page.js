import states from "../data/states.json";
import destinations from "../data/destinations.json";
import { initIndiaMap } from "./india-map.js";
import { getSelectedState, saveSelectedState } from "./book-state.js";

const preview = {
  name: document.getElementById("state-name"),
  region: document.getElementById("state-region"),
  intro: document.getElementById("state-intro"),
  art: document.getElementById("state-art"),
  flight: document.getElementById("continue-flight"),
  story: document.getElementById("state-story-link")
};

function showState(state) {
  saveSelectedState(state);
  preview.name.textContent = state.name;
  preview.region.textContent = state.region;
  preview.intro.textContent = state.intro;
  preview.art.style.backgroundImage = state.image
    ? `linear-gradient(145deg,rgba(17,18,15,.06),rgba(17,18,15,.4)),url("${state.image}")`
    : "";
  preview.art.setAttribute("aria-label", `Cultural preview of ${state.name}`);
  preview.flight.hidden = false;
  preview.story.hidden = false;
  const story = destinations.find((place) => place.stateId === state.id);
  preview.story.href = story
    ? `/pages/story.html?destination=${encodeURIComponent(story.id)}&parent=india-map`
    : "/pages/stories.html";
}

const map = initIndiaMap(states, showState);
const savedState = getSelectedState();
if (savedState) map.selectByName(savedState.name);
