import books from "../data/books.json";
import authorProfiles from "../data/authors.json";
import { initDialogControls } from "./dialogs.js";

const filters = document.getElementById("book-filters");
const grid = document.getElementById("book-grid");
const authors = document.getElementById("book-authors");
const dialog = document.getElementById("book-detail-dialog");
const genres = ["All books", ...new Set(books.map((book) => book.genre))];
let activeGenre = "All books";

function openBook(book) {
  document.getElementById("detail-genre").textContent = `${book.genre} · ${book.year}`;
  document.getElementById("detail-title").textContent = book.title;
  document.getElementById("detail-author").textContent = `BY ${book.author.toUpperCase()}`;
  document.getElementById("detail-description").textContent = book.description;
  document.getElementById("detail-recommendation").textContent = `A reading note: ${book.recommendation}`;
  dialog.showModal();
}

function renderBooks() {
  grid.replaceChildren();
  books.filter((book) => activeGenre === "All books" || book.genre === activeGenre).forEach((book) => {
    const card = document.createElement("article");
    card.className = "book-card";
    const cover = document.createElement("div");
    cover.className = `book-cover ${book.cover}`;
    const coverTitle = document.createElement("strong");
    coverTitle.textContent = book.title;
    const coverAuthor = document.createElement("small");
    coverAuthor.textContent = book.author.toUpperCase();
    cover.append(coverTitle, coverAuthor);
    const copy = document.createElement("div");
    copy.className = "book-card-copy";
    const genre = document.createElement("span");
    genre.className = "page-kicker";
    genre.textContent = book.genre.toUpperCase();
    const title = document.createElement("h2");
    title.textContent = book.title;
    const byline = document.createElement("p");
    byline.textContent = `${book.author} · ${book.year}`;
    const description = document.createElement("p");
    description.textContent = book.description;
    const details = document.createElement("button");
    details.className = "page-link-quiet";
    details.type = "button";
    details.textContent = "Open book details ↗";
    details.addEventListener("click", () => openBook(book));
    copy.append(genre, title, byline, description, details);
    card.append(cover, copy);
    grid.append(card);
  });
}

genres.forEach((genre) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "book-filter";
  button.textContent = genre;
  button.setAttribute("aria-pressed", String(genre === activeGenre));
  button.addEventListener("click", () => {
    activeGenre = genre;
    filters.querySelectorAll("button").forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
    renderBooks();
  });
  filters.append(button);
});

authorProfiles.forEach((profile) => {
  const card = document.createElement("article");
  card.className = "book-author";
  const name = document.createElement("strong");
  name.textContent = profile.name;
  const description = document.createElement("p");
  description.textContent = profile.profile;
  card.append(name, description);
  authors.append(card);
});

initDialogControls();
renderBooks();
