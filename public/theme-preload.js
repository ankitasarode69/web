(() => {
  const storageKey = "bharat-darshan-theme";
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  let theme = prefersLight ? "light" : "dark";

  try {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (savedTheme === "light" || savedTheme === "dark") theme = savedTheme;
  } catch (error) {
    console.warn("Could not read the saved appearance preference.", error);
  }

  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "light" ? "#f5f0e5" : "#10110e"
  );
})();
