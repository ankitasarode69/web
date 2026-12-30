const storageKey = "bharat-darshan-theme";

function updateControl(button, theme) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  button.textContent = theme === "dark" ? "☼" : "☾";
  button.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  button.setAttribute("aria-pressed", String(theme === "light"));
  button.title = `Switch to ${nextTheme} mode`;
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "light" ? "#f5f0e5" : "#10110e"
  );

  try {
    window.localStorage.setItem(storageKey, theme);
  } catch (error) {
    console.warn("Could not save the appearance preference.", error);
  }

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => updateControl(button, theme));
}

export function initThemeToggle(button) {
  const currentTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  updateControl(button, currentTheme);
  button.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
  });
}
