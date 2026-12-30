import festivals from "../data/festivals.json";
import { getSelectedState } from "./book-state.js";

const state = getSelectedState();
const matching = state
  ? festivals.filter((festival) => festival.state.toLowerCase() === state.name.toLowerCase())
  : festivals;
const entries = matching.length ? matching : [{
  name: `A year of gatherings in ${state?.name || "India"}`,
  state: state?.name || "India",
  season: "LIVING TRADITIONS",
  description: state
    ? `Explore the local calendar through community gatherings, seasonal work, music, food, and ritual. ${state.intro}`
    : "Across India, festivals follow different calendars and local customs. Choose a state in the atlas to discover regional celebrations."
}];
const list = document.getElementById("festival-list");

for (const festival of entries) {
  const card = document.createElement("article");
  card.className = "festival-card";
  const season = document.createElement("span");
  season.className = "festival-season";
  season.textContent = `${festival.state.toUpperCase()} · ${festival.season.toUpperCase()}`;
  const title = document.createElement("h2");
  title.textContent = festival.name;
  const description = document.createElement("p");
  description.textContent = festival.description;
  card.append(season, title, description);
  list.append(card);
}

const regionalNotes = {
  assam: ["Mekhela chador and Assamese silk carry local patterns into everyday dress.", "Bihu dance and dhol rhythms welcome spring; khar and masor tenga bring a taste of the region to the table."],
  kerala: ["Kasavu's quiet gold border is one familiar thread in Kerala's textile traditions.", "Kathakali, Mohiniyattam, chenda music, and an Onam sadya bring performance and food together."],
  maharashtra: ["Paithani silk and the nine-yard nauvari sari are among Maharashtra's celebrated textile traditions.", "Lavani and powada fill the air with rhythm; a seasonal thali might end with puran poli."],
  rajasthan: ["Bandhej, block-printed cloth, and mirror-work embroidery bring the desert's color into daily life.", "Ghoomar, Kalbelia, and Manganiyar music meet a desert pantry of ker sangri and bajra roti."],
  "tamil-nadu": ["Kanchipuram silk and the sari are carried through family and festival traditions.", "Bharatanatyam, Carnatic music, temple festivals, and a banana-leaf meal share one cultural rhythm."],
  "uttar-pradesh": ["Banarasi brocade is woven with gold and silver thread into one of India's renowned silk traditions.", "Kathak and Hindustani music accompany a table of kachori sabzi, regional sweets, and seasonal dishes."]
};
const notes = regionalNotes[state?.id];
document.getElementById("culture-intro").textContent = state
  ? `In ${state.name}, festivals and everyday customs travel through music, dress, food, and shared celebration.`
  : "Festivals, dress, music, dance, food, and daily rituals form a living map of the land.";
document.getElementById("culture-clothing").textContent = notes?.[0]
  || `The colors, weaves, and everyday dress of ${state?.name || "India"} carry local stories forward.`;
document.getElementById("culture-performance").textContent = notes?.[1]
  || "Music, dance, seasonal meals, and community rituals give local celebrations their rhythm. Choose a region in the atlas for more specific traditions.";
document.getElementById("culture-state-note").textContent = state
  ? `A CULTURAL NOTE FROM ${state.name.toUpperCase()} · TRADITIONS VARY BETWEEN COMMUNITIES AND FAMILIES`
  : "A PANORAMA OF THE LIVING CALENDAR · SELECT A REGION FOR A CLOSER VIEW";
