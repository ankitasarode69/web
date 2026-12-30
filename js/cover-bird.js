export function initCoverBird() {
  const cover = document.getElementById("book-opening");
  const canvas = document.getElementById("cover-bird-scene");
  const fallback = document.querySelector(".cover-bird-fallback");
  const opener = document.getElementById("open-book");
  if (!cover || !canvas || !opener) return;

  import("../scenes/bird-scene.js")
    .then(({ createBirdScene }) => createBirdScene(canvas))
    .then((bird) => {
      if (!bird) {
        if (fallback) fallback.hidden = false;
        return;
      }
      if (cover.hidden || opener.disabled) {
        bird.dispose();
        return;
      }
      cover.classList.add("has-three-bird");
      opener.addEventListener("click", bird.dispose, { once: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) bird.pause();
        else if (!cover.hidden) bird.resume();
      });
    })
    .catch((error) => {
      console.error("The Three.js cover bird could not be loaded.", error);
      if (fallback) fallback.hidden = false;
    });
}
