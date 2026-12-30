import { destinationsForState } from "./data-loader.js";
import { getCurrentLocation, manualStartingLocation } from "./geolocation.js";
import { playFlight } from "./flight-animation.js";

export function initCulturalJourney({
  getState,
  destinations,
  notify,
  markStartingPoint,
  scrollToId,
  onJourneyStart,
  onDestinationChange
}) {
  let chapters = [];
  let current = 0;
  const visited = new Set();
  const message = document.getElementById("location-message");
  const selectedCity = document.getElementById("manual-location");
  const manualButton = document.getElementById("manual-flight");
  const originForCity = () => manualStartingLocation(selectedCity.value);

  document.getElementById("trail-next").disabled = true;
  document.getElementById("trail-previous").disabled = true;
  document.getElementById("continue-journey").addEventListener("click", () => {
    if (getState()) scrollToId("chapter-travel");
  });

  selectedCity.addEventListener("change", () => {
    const origin = originForCity();
    document.getElementById("flight-origin-label").textContent = origin.label.toUpperCase();
    manualButton.disabled = !getState();
  });

  async function startFromCurrentLocation() {
    if (!getState()) {
      message.textContent = "Choose a destination in the previous chapter first.";
      return;
    }
    message.textContent = "Waiting for your permission…";
    try {
      const origin = await getCurrentLocation();
      begin(origin);
    } catch (error) {
      message.textContent = error.message;
      notify(error.message);
    }
  }

  function begin(origin) {
    const state = getState();
    if (!state) {
      message.textContent = "Choose a destination in the previous chapter first.";
      return;
    }
    chapters = destinationsForState(state, destinations);
    current = 0;
    visited.clear();
    onJourneyStart(state, chapters);
    markStartingPoint(origin.coordinates);
    document.getElementById("flight-origin-label").textContent = origin.label.toUpperCase();
    document.getElementById("flight-destination-label").textContent = state.name.toUpperCase();
    document.getElementById("chapter-flight-status").textContent = "WHEN YOU ARE READY, THE LAND WILL BE WAITING.";
    playFlight(origin, state, () => {
      scrollToId("chapter-story");
      setDestination(0, true);
    });
  }

  function beginWithoutFlight() {
    const state = getState();
    if (!state) {
      message.textContent = "Choose a destination in the previous chapter first.";
      return;
    }
    chapters = destinationsForState(state, destinations);
    current = 0;
    visited.clear();
    onJourneyStart(state, chapters);
    setDestination(0, true);
    scrollToId("chapter-story");
  }

  function setDestination(index, markVisited = false) {
    if (!chapters.length || index < 0 || index >= chapters.length) return;
    current = index;
    const place = chapters[current];
    if (markVisited) visited.add(place.id);
    onDestinationChange(place, current, new Set(visited));
    updateTrail();
  }

  function updateTrail() {
    const place = chapters[current];
    if (!place) return;
    document.getElementById("trail-leaf-count").textContent = `STOP ${String(current + 1).padStart(2, "0")} OF ${String(chapters.length).padStart(2, "0")}`;
    document.getElementById("trail-region").textContent = `${place.stateId.replace(/-/g, " ")} · A PLACE TO REMEMBER`;
    document.getElementById("trail-place").textContent = place.name;
    document.getElementById("trail-significance").textContent = place.significance;
    document.getElementById("trail-history").textContent = place.history;
    document.getElementById("trail-legend").textContent = place.legend;
    document.getElementById("trail-previous").disabled = current === 0;
    const nextButton = document.getElementById("trail-next");
    nextButton.disabled = current >= chapters.length - 1;
    nextButton.innerHTML = current >= chapters.length - 1 ? "The trail is complete <span>✳</span>" : "Travel to next place <span>↗</span>";
    document.getElementById("trail-stop-count").textContent = `${visited.size} PLACE${visited.size === 1 ? "" : "S"} VISITED`;
    document.dispatchEvent(new CustomEvent("bharat:trail-update", {
      detail: { destinations: chapters, current, visited: new Set(visited) }
    }));
  }

  document.getElementById("use-location").addEventListener("click", startFromCurrentLocation);
  manualButton.addEventListener("click", () => begin(originForCity()));
  document.getElementById("skip-flight").addEventListener("click", beginWithoutFlight);
  document.getElementById("trail-next").addEventListener("click", () => {
    if (current >= chapters.length - 1) return;
    const origin = chapters[current];
    const destination = chapters[current + 1];
    playFlight({ label: origin.name, coordinates: origin.coordinates }, destination, () => {
      setDestination(current + 1, true);
    });
  });
  document.getElementById("trail-previous").addEventListener("click", () => setDestination(current - 1, true));

  return {
    selectDestination: (index) => setDestination(index, true),
    getJourney: () => ({ destinations: [...chapters], current, visited: new Set(visited) }),
    reset: () => {
      chapters = [];
      current = 0;
      visited.clear();
      document.getElementById("trail-stop-count").textContent = "0 PLACES VISITED";
      document.getElementById("trail-next").disabled = true;
      document.getElementById("trail-previous").disabled = true;
      document.getElementById("chapter-flight-trail").style.strokeDashoffset = "1000";
      document.getElementById("chapter-flight-progress").style.width = "0";
    }
  };
}
