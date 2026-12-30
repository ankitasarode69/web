import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const pages = [
  "index.html",
  "pages/india-map.html",
  "pages/flight-journey.html",
  "pages/stories.html",
  "pages/story.html",
  "pages/culture.html",
  "pages/history.html",
  "pages/artifacts.html",
  "pages/bookstore.html",
  "pages/culture-quest.html"
];

export default defineConfig({
  build: {
    rollupOptions: {
      input: pages.map((page) => fileURLToPath(new URL(page, import.meta.url)))
    }
  }
});
