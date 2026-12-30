import { gsap } from "gsap";
import { animateFlightScene } from "../scenes/flight-scene.js";

export function playFlight(origin, destination, onComplete) {
  const plane = document.getElementById("chapter-flight-plane");
  const trail = document.getElementById("chapter-flight-trail");
  const progress = document.getElementById("chapter-flight-progress");
  const status = document.getElementById("chapter-flight-status");
  document.getElementById("flight-origin-label").textContent = origin.label.toUpperCase();
  document.getElementById("flight-destination-label").textContent = destination.name.toUpperCase();
  plane.style.left = "7%";
  plane.style.bottom = "24%";
  progress.style.width = "0";
  trail.style.strokeDashoffset = "1000";
  status.textContent = `TRAVELLING FROM ${origin.label.toUpperCase()} TOWARD ${destination.name.toUpperCase()}.`;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = reduced ? 0.15 : 3.8;
  animateFlightScene({ plane, trail, progress, status }, duration, () => {
    status.textContent = `ARRIVED IN ${destination.name.toUpperCase()}. THE STORY IS WAITING.`;
    gsap.delayedCall(reduced ? 0.1 : 0.55, onComplete);
  });
}
