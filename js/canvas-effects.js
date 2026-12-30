export function initCanvasEffects() {
  const canvas = document.getElementById("atmosphere");
  const context = canvas.getContext("2d");
  if (!context) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = [];
  let frame = 0;
  let width = 0;
  let height = 0;
  const count = window.innerWidth < 600 ? 28 : 56;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles.length = 0;
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.15 + 0.3,
        alpha: Math.random() * 0.45 + 0.12,
        drift: Math.random() * 0.15 + 0.02
      });
    }
    draw(false);
  }

  function draw(animate) {
    context.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      if (animate) {
        particle.y -= particle.drift;
        particle.x += Math.sin((particle.y + frame) / 78) * 0.13;
        if (particle.y < -4) particle.y = height + 3;
        if (particle.x < -4) particle.x = width + 4;
        if (particle.x > width + 4) particle.x = -4;
      }
      context.beginPath();
      context.fillStyle = `rgba(223, 187, 118, ${particle.alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });
    frame += 1;
    if (animate) requestAnimationFrame(() => draw(true));
  }

  window.addEventListener("resize", resize, { passive: true });
  resize();
  if (!reduced) draw(true);
}
