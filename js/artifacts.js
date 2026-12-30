import { createArtifactScene } from "./three-scene.js";
import { showDialog } from "./dialogs.js";

export function initArtifacts(artifacts) {
  const canvas = document.getElementById("artifact-canvas");
  const fallback = document.getElementById("artifact-fallback");
  const modal = document.getElementById("artifact-modal");
  let current = 0;
  let scene = null;
  let loading = false;
  let visible = false;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      scene?.pause();
      return;
    }
    if (scene) {
      scene.resume();
      return;
    }
    if (loading) return;
    loading = true;
    createArtifactScene(canvas, artifacts[current]).then((instance) => {
      loading = false;
      scene = instance;
      if (scene) {
        fallback.classList.add("is-hidden");
        scene.setArtifact(artifacts[current]);
      }
    }).catch((error) => {
      loading = false;
      console.error("The 3D exhibit could not be loaded; keeping the illustrated fallback.", error);
    });
  });
  observer.observe(canvas);

  function display(index) {
    current = (index + artifacts.length) % artifacts.length;
    const artifact = artifacts[current];
    document.getElementById("artifact-title").textContent = artifact.title;
    document.getElementById("artifact-description").textContent = artifact.description;
    document.getElementById("artifact-origin").textContent = artifact.origin;
    document.getElementById("artifact-period").textContent = artifact.place;
    document.querySelector(".viewer-counter").innerHTML = `${String(current + 1).padStart(2, "0")} <i>/</i> ${String(artifacts.length).padStart(2, "0")}`;
    document.querySelector(".artifact-object").textContent = artifact.symbol;
    document.querySelector(".artifact-object").style.color = artifact.colour;
    fallback.querySelector("span").textContent = `${artifact.origin} · ${artifact.place}`;
    scene?.setArtifact(artifact);
  }

  document.getElementById("next-artifact").addEventListener("click", () => display(current + 1));
  document.getElementById("artifact-hotspot").addEventListener("click", () => {
    const artifact = artifacts[current];
    modal.querySelector("h2").textContent = artifact.title;
    document.getElementById("artifact-context").textContent = artifact.context;
    modal.querySelector(".artifact-modal-source").textContent = `${artifact.origin} · ${artifact.place}`;
    showDialog(modal);
  });

  return { render: () => {
    if (visible && scene) scene.render();
  } };
}
