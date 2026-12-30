import states from "../data/states.json";
import destinations from "../data/destinations.json";
import { destinationsForState } from "./data-loader.js";
import { getSelectedState } from "./book-state.js";

const selected = getSelectedState();
const state = states.find((entry) => entry.id === selected?.id) || selected;
const places = state
  ? destinationsForState(state, destinations)
  : destinations.slice(0, 6);
const timeline = document.getElementById("history-timeline");

document.getElementById("history-intro").textContent = state
  ? `Explore the history associated with places in ${state.name}. Each entry follows a site, a community, or a remembered turning point.`
  : "Choose a region in the atlas, or browse these starting points across India's many historical landscapes.";

places.forEach((place, index) => {
  const item = document.createElement("article");
  item.className = "history-stop";
  const label = document.createElement("span");
  label.className = "history-date";
  label.textContent = `THREAD ${String(index + 1).padStart(2, "0")}`;
  const marker = document.createElement("span");
  marker.className = "history-thread";
  marker.setAttribute("aria-hidden", "true");
  const copy = document.createElement("div");
  copy.className = "history-copy";
  const title = document.createElement("h2");
  title.textContent = place.name;
  const text = document.createElement("p");
  text.textContent = place.history || `${place.name} is one way into the wider history of ${state?.name || "India"}. ${place.significance}`;
  copy.append(title, text);
  item.append(label, marker, copy);
  timeline.append(item);
});

document.getElementById("history-note").textContent = state
  ? `HISTORICAL PLACES IN ${state.name.toUpperCase()} · READ EACH ACCOUNT AS A STARTING POINT FOR FURTHER EXPLORATION`
  : "HISTORY IS NOT ONE LINE · THESE PLACES HOLD MANY INTERSECTING ACCOUNTS";
