import { initIntro } from "./intro.js";
import { initNavigation, initDialogControls } from "./navigation.js";
import { initIndiaMap, initTrailMap } from "./india-map.js";
import { loadCulturalData, destinationsForState } from "./data-loader.js";
import { initCulturalJourney } from "./cultural-journey.js";
import { initArtifacts } from "./artifacts.js";
import { initCultureQuest } from "./culture-quest.js";
import { initAudio } from "./audio.js";
import { initStoryteller } from "./storyteller.js";
import { initCanvasEffects } from "./canvas-effects.js";

const toast = document.getElementById("toast");
let toastTimeout;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3900);
}

async function start() {
  window.history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  initCanvasEffects();
  initDialogControls();
  initAudio();
  const scroll = initNavigation((_number, chapter) => {
    document.body.dataset.currentChapter = chapter.id;
  });
  initIntro(() => {
    scroll.scrollToTop();
    scroll.scrollToId("chapter-call");
  });
  const introduceState = initStoryteller();

  try {
    const data = await loadCulturalData();
    const appState = {
      selected: null,
      destinations: [],
      currentDestination: null,
      visited: new Set()
    };
    let journey;

    function updateStory(state, place) {
      if (!state || !place) return;
      const story = data.stories.find((item) => item.id === place.storyId);
      document.getElementById("story-region").textContent = `${state.region} · ${state.name}`;
      document.getElementById("story-title").textContent = story?.title || place.name;
      document.getElementById("story-narration").textContent = story?.narration || place.narration;
      document.getElementById("story-tradition").textContent = story?.tradition || place.tradition;
      document.getElementById("story-legend").textContent = place.legend;
      const image = place.image || state.image;
      const imagePanel = document.getElementById("story-image");
      imagePanel.style.backgroundImage = image
        ? `linear-gradient(145deg,#171811aa,#17181155),url("${image}")`
        : "radial-gradient(ellipse at 68% 38%,rgba(191,152,95,.29),transparent 50%),linear-gradient(135deg,#34352b,#191a16)";
      imagePanel.setAttribute("aria-label", `${place.name}, ${state.name}`);
      const narrator = document.querySelector(".story-character strong");
      narrator.textContent = `Nila, telling the story of ${place.name}`;
    }

    function updateFestivalPage(state) {
      document.getElementById("festival-intro").textContent = `In ${state.name}, traditions are carried in the rhythm of the year, in the cloth people wear, and in the food set out for family and neighbors.`;
      const matching = data.festivals.filter((festival) => festival.state.toLowerCase() === state.name.toLowerCase());
      const entries = matching.length ? matching : data.festivals;
      const table = document.getElementById("festival-table");
      table.replaceChildren(...entries.slice(0, 4).map((festival) => {
        const entry = document.createElement("article");
        entry.className = "festival-entry";
        const title = document.createElement("span");
        title.textContent = festival.name;
        const note = document.createElement("p");
        note.textContent = `${festival.season} · ${festival.description}`;
        entry.append(title, note);
        return entry;
      }));
      const traditions = {
        assam: ["Mekhela chador and Assamese silk carry local patterns into everyday dress.", "Bihu dance and dhol rhythms welcome spring; try khar and masor tenga at the table."],
        kerala: ["Kasavu's quiet gold border is one familiar thread in Kerala's textile traditions.", "Kathakali, Mohiniyattam, chenda music, and an Onam sadya bring performance and food together."],
        maharashtra: ["Paithani silk and the nine-yard nauvari sari are among Maharashtra's celebrated textile traditions.", "Lavani and powada fill the air with rhythm; a seasonal thali might end with puran poli."],
        rajasthan: ["Bandhej, block-printed cloth, and mirror-work embroidery bring the desert's color into daily life.", "Ghoomar, Kalbelia, and Manganiyar music meet a desert pantry of ker sangri and bajra roti."],
        "tamil-nadu": ["Kanchipuram silk and the drape of the sari are carried through family and festival traditions.", "Bharatanatyam, Carnatic music, temple festivals, and a banana-leaf meal share one cultural rhythm."],
        "uttar-pradesh": ["Banarasi brocade is woven with gold and silver thread into one of India's renowned silk traditions.", "Kathak and Hindustani music accompany a table of kachori sabzi, regional sweets, and seasonal dishes."]
      };
      const regionalTraditions = traditions[state.id];
      document.getElementById("tradition-clothing").textContent = regionalTraditions?.[0]
        || `The colors, weaves, and everyday dress of ${state.name} carry local stories forward. ${state.intro}`;
      document.getElementById("tradition-food").textContent = regionalTraditions?.[1]
        || `${appState.destinations[0]?.food || `Seasonal meals and community traditions make another map through ${state.name}.`} Music, dance, and ritual give the year its rhythm.`;
      const artwork = document.getElementById("festival-art");
      artwork.style.backgroundImage = state.image
        ? `linear-gradient(0deg,rgba(17,16,13,.55),rgba(17,16,13,.04)),url("${state.image}")`
        : "linear-gradient(0deg,rgba(17,16,13,.5),rgba(17,16,13,.08)),url(\"https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1000&q=85\")";
      artwork.setAttribute("aria-label", `Living art and traditions of ${state.name}`);
    }

    function renderEnding() {
      const destinations = appState.destinations.filter((place) => appState.visited.has(place.id));
      const label = document.getElementById("ending-collection");
      label.replaceChildren();
      if (!destinations.length) {
        const note = document.createElement("span");
        note.textContent = appState.selected ? `A story in ${appState.selected.name} is waiting to be found.` : "Your first chapter is waiting.";
        label.append(note);
      } else {
        destinations.forEach((place) => {
          const name = document.createElement("span");
          name.textContent = place.name;
          label.append(name);
        });
      }
      document.getElementById("ending-message").textContent = appState.selected
        ? `You came looking for ${appState.selected.name}. You leave with a few new ways to see it.`
        : "You came looking for a place. You leave with a few new ways to see it.";
    }

    function selectState(state) {
      journey?.reset();
      appState.selected = state;
      appState.destinations = destinationsForState(state, data.destinations);
      appState.currentDestination = null;
      appState.visited.clear();
      introduceState(state);
      document.getElementById("state-region").textContent = state.region;
      document.getElementById("state-name").textContent = state.name;
      document.getElementById("state-intro").textContent = state.intro;
      const art = document.getElementById("state-art");
      art.style.backgroundImage = state.image
        ? `linear-gradient(145deg,rgba(17,18,15,.08),rgba(17,18,15,.38)),url("${state.image}")`
        : "radial-gradient(ellipse at 50% 40%,rgba(191,152,95,.27),transparent 56%),linear-gradient(135deg,#34352b,#191a16)";
      document.getElementById("continue-journey").disabled = false;
      document.getElementById("continue-journey").setAttribute("aria-label", `Continue with ${state.name}`);
      document.getElementById("travel-state-name").textContent = state.name;
      document.getElementById("manual-flight").disabled = false;
      document.getElementById("trail-place").textContent = `A trail through ${state.name}`;
      document.getElementById("trail-significance").textContent = state.intro;
      updateStory(state, appState.destinations[0]);
      updateFestivalPage(state);
      renderEnding();
    }

    function showDestination(place, index, visited) {
      appState.currentDestination = place;
      appState.visited = visited;
      renderEnding();
    }

    const trailMap = initTrailMap("#trail-map", (index) => journey?.selectDestination(index));
    document.addEventListener("bharat:trail-update", (event) => {
      trailMap.render(event.detail.destinations, event.detail.current, event.detail.visited);
    });

    const map = initIndiaMap(data.states, selectState);
    journey = initCulturalJourney({
      getState: () => appState.selected,
      destinations: data.destinations,
      notify,
      markStartingPoint: map.markStartingPoint,
      scrollToId: scroll.scrollToId,
      onJourneyStart: (state, destinations) => {
        appState.selected = state;
        appState.destinations = destinations;
        appState.visited.clear();
        updateStory(state, destinations[0]);
        updateFestivalPage(state);
        renderEnding();
      },
      onDestinationChange: showDestination
    });

    initArtifacts(data.artifacts);
    initCultureQuest(data.quiz, notify, data.stories, scroll.scrollToId);
    document.getElementById("artifact-hotspot").addEventListener("click", () => {
      const currentArtifact = data.artifacts.find((item) => document.getElementById("artifact-origin").textContent === item.origin);
      if (currentArtifact) {
        document.getElementById("artifact-context").textContent = currentArtifact.context;
        document.querySelector(".artifact-modal-source").textContent = `${currentArtifact.origin} · ${currentArtifact.place}`;
      }
    });
    document.getElementById("explore-another").addEventListener("click", () => {
      journey.reset();
      appState.selected = null;
      appState.destinations = [];
      appState.currentDestination = null;
      appState.visited.clear();
      document.querySelectorAll(".india-map .state").forEach((path) => path.classList.remove("is-selected"));
      document.getElementById("state-name").textContent = "Choose a place.";
      document.getElementById("state-region").textContent = "THE MAP IS WAITING";
      document.getElementById("state-intro").textContent = "Every region opens onto its own stories, craft, and traditions.";
      document.getElementById("state-art").style.backgroundImage = "";
      document.getElementById("continue-journey").disabled = true;
      document.getElementById("manual-flight").disabled = true;
      document.getElementById("travel-state-name").textContent = "Choose a place on the map first";
      document.getElementById("trail-place").textContent = "Choose a region to begin";
      document.getElementById("trail-significance").textContent = "A place on the map is the beginning of a longer story.";
      document.getElementById("story-title").textContent = "Every landscape has a memory.";
      document.getElementById("story-narration").textContent = "Choose a region to hear the first story.";
      document.getElementById("story-image").style.backgroundImage = "";
      document.getElementById("map-reset").click();
      renderEnding();
      scroll.scrollToId("chapter-destination");
    });
    document.getElementById("return-to-cover").addEventListener("click", () => scroll.scrollToId("chapter-call"));

    requestAnimationFrame(() => scroll.update());
  } catch (error) {
    console.error("Bharat Darshan could not start its cultural data:", error);
    notify(`Some stories could not load: ${error.message}. Try refreshing the page.`);
  }
}

start();
