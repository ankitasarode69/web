import { gsap } from "gsap";

export function animateFlightScene({ plane, trail, progress, status }, duration, onComplete) {
  const timeline = gsap.timeline({ onComplete });
  timeline
    .to(plane, { left: "95%", top: "48%", duration, ease: "power1.inOut" }, 0)
    .to(trail, { strokeDashoffset: 0, duration, ease: "power1.inOut" }, 0)
    .to(progress, { width: "100%", duration, ease: "power1.inOut" }, 0)
    .call(() => { status.textContent = "Over rivers, fields, and the long afternoon…"; }, [], duration * .37)
    .call(() => { status.textContent = "The destination is drawing near…"; }, [], duration * .73);
  return timeline;
}
