export async function loadCulturalData() {
  const files = ["states", "destinations", "stories", "festivals", "artifacts", "quiz"];
  const entries = await Promise.all(files.map(async (name) => {
    const response = await fetch(`/data/${name}.json`);
    if (!response.ok) throw new Error(`Could not load ${name}.json (${response.status}).`);
    return [name, await response.json()];
  }));
  return Object.fromEntries(entries);
}

export function destinationsForState(state, destinations) {
  const featured = destinations.filter((place) => place.stateId === state.id);
  if (featured.length) return featured;
  return state.sites.map((name, index) => ({
    id: `${state.id}-chapter-${index + 1}`,
    stateId: state.id,
    name,
    coordinates: state.coordinates,
    significance: `A place to discover in ${state.name}.`,
    history: `${state.intro} This chapter is a starting point for learning more about ${name}.`,
    legend: `Ask a local guide about the stories and memories associated with ${name}.`,
    art: `Look for the living crafts, architecture, and everyday traditions of ${state.name}.`,
    festival: `Seasonal festivals are an important part of community life in ${state.name}.`,
    food: `Explore regional dishes and the seasonal ingredients of ${state.name}.`,
    narration: `${name} offers a way into the wider story of ${state.name}. ${state.intro} Take time to notice the landscape, local craft, and everyday life around you.`,
    tradition: `Local traditions and living heritage of ${state.name}`,
    foodTradition: `Regional food traditions of ${state.name}`,
    image: state.image || "",
    storyId: ""
  }));
}
