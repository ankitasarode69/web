import destinations from "../data/destinations.json";
import states from "../data/states.json";
import stories from "../data/stories.json";
import { destinationsForState } from "./data-loader.js";
import { getBookState, getSelectedState, markStoryRead, saveJourney } from "./book-state.js";

const params = new URLSearchParams(window.location.search);
const destinationId = params.get("destination");
const storyId = params.get("id");
const selectedState = getSelectedState();
const place = destinations.find((entry) => entry.id === destinationId)
  || (storyId && destinations.find((entry) => entry.storyId === storyId))
  || (selectedState && destinationsForState(selectedState, destinations).find((entry) => entry.id === destinationId));
const story = stories.find((entry) => entry.id === (storyId || place?.storyId));
const state = states.find((entry) => entry.id === place?.stateId) || selectedState;
const title = document.getElementById("story-title");
const narration = story?.narration || place?.narration;
const text = narration || "Every landscape holds stories worth hearing. Choose a region in the atlas to find a story from that place.";

title.textContent = story?.title || place?.name || "A story is waiting.";
document.getElementById("story-kicker").textContent = story?.kicker || `${place?.name || "INDIA"} · A STORY FROM THE LAND`;
document.getElementById("story-byline").textContent = `${state?.name || "India"} · ${story?.tradition || place?.tradition || "Living cultural memory"}`;
document.getElementById("storyteller-name").textContent = `Nila, telling the story of ${place?.name || "the land"}`;
const image = document.getElementById("story-image");
if (place?.image || state?.image) {
  image.style.backgroundImage = `linear-gradient(145deg,#17181166,#17181122),url("${place?.image || state.image}")`;
}
image.setAttribute("aria-label", `${place?.name || "India"} cultural landscape`);

const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
const paragraphNodes = paragraphs.map((copy) => {
  const paragraph = document.createElement("p");
  paragraph.className = "story-paragraph";
  paragraph.textContent = copy;
  return paragraph;
});
document.getElementById("story-paragraphs").replaceChildren(...paragraphNodes);
if (story || place) markStoryRead(story?.id || place.id);

const journeyState = getBookState().journey || {};
const routePlaces = selectedState
  ? destinationsForState(selectedState, destinations)
  : destinations;
const currentIndex = routePlaces.findIndex((entry) => entry.id === place?.id);
if (selectedState && currentIndex >= 0) {
  const visited = new Set(journeyState.visited || []);
  visited.add(place.id);
  saveJourney({
    destinationId: selectedState.id,
    currentDestinationId: place.id,
    visited: [...visited],
    started: true
  });
  const route = document.getElementById("story-trail");
  route.hidden = routePlaces.length < 2;
  document.getElementById("story-trail-progress").textContent = `STOP ${currentIndex + 1} OF ${routePlaces.length} · ${visited.size} PLACE${visited.size === 1 ? "" : "S"} VISITED`;
  const previous = document.getElementById("previous-destination");
  const next = document.getElementById("next-destination");
  if (currentIndex > 0) {
    previous.href = `/pages/story.html?destination=${encodeURIComponent(routePlaces[currentIndex - 1].id)}&parent=stories`;
    previous.textContent = `← ${routePlaces[currentIndex - 1].name}`;
    previous.hidden = false;
  }
  if (currentIndex < routePlaces.length - 1) {
    next.href = `/pages/story.html?destination=${encodeURIComponent(routePlaces[currentIndex + 1].id)}&parent=stories`;
    next.textContent = `Next destination: ${routePlaces[currentIndex + 1].name} →`;
    next.hidden = false;
  }
}

const listen = document.getElementById("listen-story");
const pause = document.getElementById("pause-story");
const resume = document.getElementById("resume-story");
const replay = document.getElementById("replay-story");
const selector = document.getElementById("voice-select");
const progress = document.getElementById("story-progress");
const status = document.getElementById("story-status");
const supportsSpeech = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let voices = [];
let currentUtterance = null;
const starts = [];
let cursor = 0;
paragraphs.forEach((paragraph, index) => {
  starts.push(cursor);
  cursor += paragraph.length + (index < paragraphs.length - 1 ? 1 : 0);
});
const fullText = paragraphs.join(" ");

function setSpeakingParagraph(charIndex) {
  const active = starts.findIndex((start, index) => charIndex >= start && charIndex < start + paragraphs[index].length);
  paragraphNodes.forEach((node, index) => node.classList.toggle("is-speaking", index === active));
}

function populateVoices() {
  if (!supportsSpeech) return;
  voices = window.speechSynthesis.getVoices();
  const options = voices.map((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name}${voice.lang ? ` · ${voice.lang}` : ""}${voice.default ? " · default" : ""}`;
    return option;
  });
  if (!options.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "System default voice";
    options.push(option);
  }
  selector.replaceChildren(...options);
  const preferredIndex = voices.findIndex((voice) => voice.lang.toLowerCase() === "en-in");
  if (preferredIndex >= 0) selector.value = String(preferredIndex);
  selector.disabled = voices.length === 0;
}

function setPlaybackControls(playing, paused = false) {
  listen.disabled = playing;
  pause.disabled = !playing || paused;
  resume.disabled = !paused;
}

function speak() {
  if (!supportsSpeech) return;
  window.speechSynthesis.cancel();
  paragraphNodes.forEach((node) => node.classList.remove("is-speaking"));
  progress.value = 0;
  const utterance = new SpeechSynthesisUtterance(fullText);
  currentUtterance = utterance;
  const selectedVoice = voices[Number(selector.value)];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;
  }
  utterance.onstart = () => {
    setPlaybackControls(true);
    status.textContent = `Nila is reading “${title.textContent}.”`;
  };
  utterance.onboundary = (event) => {
    if (currentUtterance !== utterance || !Number.isFinite(event.charIndex)) return;
    progress.value = fullText.length ? Math.min(99, Math.round((event.charIndex / fullText.length) * 100)) : 0;
    setSpeakingParagraph(event.charIndex);
  };
  utterance.onpause = () => {
    setPlaybackControls(true, true);
    status.textContent = "Narration paused. Resume whenever you are ready.";
  };
  utterance.onresume = () => {
    setPlaybackControls(true);
    status.textContent = `Nila is reading “${title.textContent}.”`;
  };
  utterance.onend = () => {
    if (currentUtterance !== utterance) return;
    currentUtterance = null;
    progress.value = 100;
    paragraphNodes.forEach((node) => node.classList.remove("is-speaking"));
    setPlaybackControls(false);
    status.textContent = "The story is complete. You can listen again or keep reading.";
  };
  utterance.onerror = (event) => {
    if (currentUtterance !== utterance || event.error === "canceled" || event.error === "interrupted") return;
    currentUtterance = null;
    setPlaybackControls(false);
    status.textContent = "Narration could not start. The full story remains available to read above.";
  };
  window.speechSynthesis.speak(utterance);
}

if (!supportsSpeech) {
  [listen, pause, resume, replay, selector].forEach((control) => { control.disabled = true; });
  status.textContent = "Speech narration is not supported in this browser. The complete story is available to read above.";
} else {
  populateVoices();
  window.speechSynthesis.addEventListener("voiceschanged", populateVoices);
  listen.addEventListener("click", speak);
  replay.addEventListener("click", speak);
  pause.addEventListener("click", () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) window.speechSynthesis.pause();
  });
  resume.addEventListener("click", () => {
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
  });
  window.addEventListener("pagehide", () => {
    window.speechSynthesis.cancel();
    window.speechSynthesis.removeEventListener("voiceschanged", populateVoices);
  }, { once: true });
}
