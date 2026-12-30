import { initBookShell } from "./book-shell.js";

initBookShell();

const pages = {
  "india-map": () => import("./map-page.js"),
  "flight-journey": () => import("./flight-page.js"),
  stories: () => import("./stories-page.js"),
  story: () => import("./story-detail.js"),
  culture: () => import("./culture-page.js"),
  history: () => import("./history-page.js"),
  artifacts: () => import("./museum-page.js"),
  bookstore: () => import("./bookstore-page.js"),
  "culture-quest": () => import("./quest-page.js")
};

const startPage = pages[document.body.dataset.page];
if (startPage) {
  startPage().catch((error) => {
    console.error(`Could not load the ${document.body.dataset.page} chapter.`, error);
    const notice = document.getElementById("page-notice");
    if (notice) {
      notice.textContent = "This chapter could not be opened. Please use the contents to try another page.";
      notice.hidden = false;
    }
  });
}
