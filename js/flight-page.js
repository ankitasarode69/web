import destinations from "../data/destinations.json";
import states from "../data/states.json";
import { destinationsForState } from "./data-loader.js";
import { getCurrentLocation, manualStartingLocation } from "./geolocation.js";
import { getBookState, getSelectedState, saveJourney } from "./book-state.js";
import { playFlight } from "./flight-animation.js";

const state = getSelectedState();
const journey = getBookState().journey || {};
const destination = state && (states.find((entry) => entry.id === state.id) || state);
const places = destination ? destinationsForState(destination, destinations) : [];
const message = document.getElementById("location-message");
const manualButton = document.getElementById("manual-flight");
const citySelect = document.getElementById("manual-location");
const beginLink = document.getElementById("continue-stories");
const travelName = document.getElementById("travel-state-name");
const originLabel = document.getElementById("flight-origin-label");
const status = document.getElementById("chapter-flight-status");

if (destination) {
  travelName.textContent = destination.name;
  manualButton.disabled = false;
  originLabel.textContent = manualStartingLocation(citySelect.value).label.toUpperCase();
} else {
  document.getElementById("flight-intro").textContent = "Choose a region on the Living Atlas first. Your location is requested only when you ask for it.";
  message.textContent = "No destination is selected yet. You can choose one on the map, or explore the stories without a flight.";
  manualButton.disabled = true;
  document.getElementById("use-location").disabled = true;
}

if (journey.completed && journey.destinationId === destination?.id) {
  beginLink.hidden = false;
  status.textContent = `ARRIVED IN ${destination.name.toUpperCase()}. THE STORY IS WAITING.`;
  originLabel.textContent = (journey.origin?.label || "YOUR START").toUpperCase();
  document.getElementById("flight-destination-label").textContent = destination.name.toUpperCase();
  document.getElementById("chapter-flight-progress").style.width = "100%";
  document.getElementById("chapter-flight-trail").style.strokeDashoffset = "0";
  document.getElementById("chapter-flight-plane").style.left = "84%";
}

citySelect.addEventListener("change", () => {
  originLabel.textContent = manualStartingLocation(citySelect.value).label.toUpperCase();
});

function setOff(origin) {
  if (!destination || !places.length) {
    message.textContent = "Choose a destination on the Living Atlas before setting off.";
    return;
  }
  message.textContent = "The pages are turning…";
  beginLink.hidden = true;
  saveJourney({
    origin,
    destinationId: destination.id,
    currentDestinationId: places[0].id,
    visited: [],
    completed: false
  });
  playFlight(origin, destination, () => {
    saveJourney({ currentDestinationId: places[0].id, visited: [places[0].id], completed: true });
    beginLink.hidden = false;
    beginLink.focus({ preventScroll: true });
  });
}

document.getElementById("use-location").addEventListener("click", async (event) => {
  if (!destination) return;
  const button = event.currentTarget;
  button.disabled = true;
  message.textContent = "Waiting for your permission…";
  try {
    const origin = await getCurrentLocation();
    setOff(origin);
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = !destination;
  }
});

manualButton.addEventListener("click", () => {
  if (destination) setOff(manualStartingLocation(citySelect.value));
});

document.getElementById("skip-flight").addEventListener("click", (event) => {
  if (!destination || !places.length) return;
  saveJourney({
    origin: null,
    destinationId: destination.id,
    currentDestinationId: places[0].id,
    visited: [places[0].id],
    completed: true
  });
});
