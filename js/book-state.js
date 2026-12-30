const STORAGE_KEY = "bharat-darshan-book";

function readBook() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) : {};
  } catch (error) {
    console.warn("Bharat Darshan could not read saved journey progress.", error);
    document.dispatchEvent(new CustomEvent("bharat:storage-error", {
      detail: { message: "This browser could not read saved journey progress. You can keep exploring, but this visit may not restore your previous selection." }
    }));
    return {};
  }
}

function writeBook(patch) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readBook(), ...patch }));
    return true;
  } catch (error) {
    console.warn("Bharat Darshan could not save journey progress.", error);
    document.dispatchEvent(new CustomEvent("bharat:storage-error", {
      detail: { message: "Your browser could not save this journey. You can continue, but progress may not survive a page change." }
    }));
    return false;
  }
}

export function getBookState() {
  return readBook();
}

export function saveSelectedState(state) {
  const current = readBook().selectedState;
  const changed = state && current?.id !== state.id;
  return writeBook({
    selectedState: state || null,
    ...(changed ? { journey: null, visitedStories: [] } : {})
  });
}

export function getSelectedState() {
  return readBook().selectedState || null;
}

export function saveJourney(patch) {
  return writeBook({ journey: { ...(readBook().journey || {}), ...patch } });
}

export function resetJourney() {
  return writeBook({ selectedState: null, journey: null, visitedStories: [] });
}

export function markStoryRead(id) {
  const ids = new Set(readBook().visitedStories || []);
  ids.add(id);
  return writeBook({ visitedStories: [...ids] });
}

export function saveQuestResult(result) {
  return writeBook({ questResult: result });
}
