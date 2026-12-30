import states from "../data/states.json";
import destinations from "../data/destinations.json";
import stories from "../data/stories.json";
import { destinationsForState } from "./data-loader.js";
import { getBookState, getSelectedState } from "./book-state.js";

const selectedState = getSelectedState();
const bookState = getBookState();
const visitedIds = new Set(bookState.journey?.visited || []);
const readStoryIds = new Set(bookState.visitedStories || []);
const list = document.getElementById("story-list");
const places = selectedState
  ? destinationsForState(selectedState, destinations)
  : destinations;

if (selectedState) {
  document.getElementById("stories-intro").textContent = `Stories from ${selectedState.name}. Open a tale to read it in its own page or listen with browser narration.`;
}

for (const place of places) {
  const story = stories.find((entry) => entry.id === place.storyId);
  const state = states.find((entry) => entry.id === place.stateId) || selectedState;
  const card = document.createElement("article");
  card.className = "story-card";
  const artwork = document.createElement("div");
  artwork.className = "story-card-art";
  artwork.setAttribute("role", "img");
  artwork.setAttribute("aria-label", `Cultural landscape of ${place.name}`);
  const image = place.image || state?.image;
  if (image) artwork.style.backgroundImage = `linear-gradient(0deg,#13140f55,#13140f22),url("${image}")`;
  const copy = document.createElement("div");
  copy.className = "story-card-copy";
  const label = document.createElement("span");
  label.className = "page-kicker";
  const progressLabel = visitedIds.has(place.id) || (story && readStoryIds.has(story.id))
    ? " · VISITED"
    : bookState.journey?.currentDestinationId === place.id ? " · CURRENT STOP" : "";
  label.textContent = `${story?.kicker || `${place.name.toUpperCase()} · ${state?.name || "INDIA"}`}${progressLabel}`;
  const title = document.createElement("h2");
  title.textContent = story?.title || place.name;
  const text = document.createElement("p");
  text.textContent = story?.narration || place.narration;
  const link = document.createElement("a");
  link.className = "page-link-quiet";
  link.href = `/pages/story.html?destination=${encodeURIComponent(place.id)}&parent=stories`;
  link.textContent = "Open this story ↗";
  link.setAttribute("aria-label", `Open the story ${title.textContent}`);
  copy.append(label, title, text, link);
  card.append(artwork, copy);
  list.append(card);
}
