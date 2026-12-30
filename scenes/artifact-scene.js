export async function createArtifactScene(canvas, artifact) {
  let THREE;
  let renderer;
  try {
    THREE = await import("three");
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    console.warn("Three.js is unavailable; using the illustrated artifact fallback.", error);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 6);
  scene.add(new THREE.HemisphereLight(0xffe7bd, 0x25211b, 2));
  const keyLight = new THREE.DirectionalLight(0xffd38b, 3);
  keyLight.position.set(-3, 4, 4);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x7f9cbe, 12, 8);
  fillLight.position.set(2, -2, 3);
  scene.add(fillLight);
  const artifactGroup = new THREE.Group();
  scene.add(artifactGroup);
  const gold = new THREE.MeshStandardMaterial({ color: 0xc99b55, metalness: 0.76, roughness: 0.28 });
  const darkGold = new THREE.MeshStandardMaterial({ color: 0x68502f, metalness: 0.65, roughness: 0.38 });
  const mirror = new THREE.MeshPhysicalMaterial({ color: 0xa8b8b8, metalness: 0.92, roughness: 0.13, clearcoat: 1 });
  artifactGroup.add(new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.1, 12, 64), gold));
  artifactGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 10, 56), darkGold));

  const centre = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), mirror);
  centre.rotation.set(0.35, 0.25, 0.2);
  artifactGroup.add(centre);
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    const setting = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12), gold);
    setting.position.set(Math.cos(angle) * 1.02, Math.sin(angle) * 1.02, 0);
    artifactGroup.add(setting);
    const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), mirror);
    glint.position.set(Math.cos(angle) * 1.02, Math.sin(angle) * 1.02, 0.06);
    artifactGroup.add(glint);
    const stitch = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), darkGold);
    stitch.position.set(Math.cos(angle) * 0.59, Math.sin(angle) * 0.59, 0.02);
    artifactGroup.add(stitch);
  }

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let active = true;
  let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const color = new THREE.Color();

  function render() {
    if (!active) return;
    if (!dragging && !reduced) artifactGroup.rotation.y += 0.0025;
    renderer.render(scene, camera);
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    render();
  }
  function setArtifact(item) {
    color.set(item.colour);
    gold.color.copy(color);
    darkGold.color.copy(color).multiplyScalar(0.48);
    mirror.color.set(item.id === "veena" ? "#e8bd80" : item.id === "blue-pottery" ? "#92c8da" : "#bac8bd");
  }

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    artifactGroup.rotation.y += (event.clientX - lastX) * 0.009;
    artifactGroup.rotation.x += (event.clientY - lastY) * 0.009;
    lastX = event.clientX;
    lastY = event.clientY;
    render();
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    camera.position.z = THREE.MathUtils.clamp(camera.position.z + Math.sign(event.deltaY) * 0.22, 3.7, 8);
    render();
  }, { passive: false });
  window.addEventListener("resize", resize);
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (event) => { reduced = event.matches; });
  setArtifact(artifact);
  resize();

  return {
    setArtifact,
    render,
    pause: () => { active = false; },
    resume: () => { active = true; render(); },
    dispose: () => {
      active = false;
      window.removeEventListener("resize", resize);
      renderer.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
    }
  };
}
