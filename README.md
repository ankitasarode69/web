# Bharat Darshan — India's Living Heritage

A multi-page cultural storybook built with HTML, CSS, vanilla JavaScript, and no React. The antique cover opens to a table of contents; each chapter then loads as its own HTML page with shared book controls.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. From this project folder, run `npm install`.
3. Run `npm run dev` and open the local URL printed by Vite.
4. Run `npm run build` to build every page in `dist/`.

Use `localhost` or HTTPS for browser geolocation and speech features.

## The book's pages

- `index.html` — closed-cover opening and antique-book table of contents.
- `pages/india-map.html` — D3 map, state preview, and remembered selection.
- `pages/flight-journey.html` — optional location permission, manual city start, skip, and cinematic flight.
- `pages/stories.html` — story collection for the chosen region (or featured stories).
- `pages/story.html` — individual book-style story with user-triggered browser speech, voice selection, controls, paragraph highlighting, and progress.
- `pages/culture.html` — festivals, textile traditions, music, dance, and food.
- `pages/history.html` — historical threads for the selected region or a cross-region reading.
- `pages/artifacts.html` — draggable and zoomable Three.js cultural collection with an illustrated fallback.
- `pages/bookstore.html` — author profiles, genre filters, book-cover illustrations, details, and recommendations.
- `pages/culture-quest.html` — three-question quiz, local badge/result, and a bonus story.

Every chapter includes Previous, Main Menu, Next, and a direct Table of Contents dialog. The story detail page's Back control returns to its parent chapter. Selected state, journey progress, quiz result, and read stories persist in local storage.

Use the sun/moon control on the cover or chapter controls to switch between light and dark appearance. The preference is saved on this device. The cover includes a procedural Three.js bird that flies past the book; a small illustrated fallback remains available if WebGL is unavailable, and reduced-motion preferences pause the flight.

## Libraries

- **D3.js** and **@svg-maps/india** render the packaged Indian state/territory boundaries and interactive selection.
- **GSAP** animates the cover opening, chapter page arrivals, and flight. The map uses D3 transitions.
- **Three.js** creates the animated cover bird and the draggable, zoomable artifact exhibit; its scene modules load only when needed.
- **Tone.js** is loaded only when the user turns on the optional synthesized ambience; it is not an authentic recording and never autoplays.

The map uses locally packaged regional SVG boundaries, not a GeoJSON projection. The flight is a visual story transition, not booking, live navigation, or a distance estimate. Browser geolocation is requested only after the explicit button is pressed; manual start and skip remain available.

## Content and accessibility

State, destination, story, festival, artifact, quiz, author, and book data live under `data/`, including the Wisdom Library profiles and catalog. Five states have detailed destination/story coverage; other mapped regions use clearly general fallback introductions. The book covers are typography and CSS illustrations; no licensed cover scans are included. Place-specific photo URLs are configured in the cultural data and fall back to local gradients when unavailable.

Speech narration uses the browser Web Speech API only after the reader presses Listen. If speech synthesis is unavailable, the story remains readable and the page explains the fallback. Respect for reduced-motion preferences is built into the cover, chapter, and flight animations.

Add approved local images under `assets/images/` and update the matching data fields. Three.js objects are procedural; there are no required model downloads or API keys. A starter asset inventory is in `assets/asset-manifest.json`.
