import * as THREE from "three";

function createWing(material) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.15, 0.18, -0.48, 0.72, -0.83, 0.86);
  shape.bezierCurveTo(-0.72, 0.5, -0.62, 0.26, -0.4, 0.06);
  shape.bezierCurveTo(-0.25, -0.08, -0.1, -0.19, 0, -0.26);
  shape.closePath();
  return new THREE.Mesh(new THREE.ShapeGeometry(shape), material);
}

export function createBirdScene(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    console.warn("WebGL is unavailable; keeping the illustrated bird fallback.", error);
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.z = 10;
  scene.add(new THREE.HemisphereLight(0xffe7c1, 0x342718, 2.1));

  const keyLight = new THREE.DirectionalLight(0xffe0a0, 2.4);
  keyLight.position.set(-3, 5, 7);
  scene.add(keyLight);

  const bird = new THREE.Group();
  bird.scale.setScalar(0.58);
  scene.add(bird);

  const feather = new THREE.MeshStandardMaterial({
    color: 0xd8b675,
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  const paleFeather = new THREE.MeshStandardMaterial({
    color: 0xf0d59c,
    roughness: 0.58,
    side: THREE.DoubleSide
  });
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xe8c98c, roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.39, 18, 14), bodyMaterial);
  body.scale.set(1.45, 0.53, 0.62);
  bird.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), paleFeather);
  head.position.set(0.43, 0.12, 0.02);
  bird.add(head);

  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.22, 5),
    new THREE.MeshStandardMaterial({ color: 0xa66a37, roughness: 0.72 })
  );
  beak.position.set(0.67, 0.11, 0.02);
  beak.rotation.z = -Math.PI / 2;
  bird.add(beak);

  const tail = new THREE.Group();
  tail.position.set(-0.48, 0, 0);
  bird.add(tail);
  for (let index = -1; index <= 1; index += 1) {
    const featherTip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 5), feather);
    featherTip.position.set(-0.17, index * 0.12, 0);
    featherTip.rotation.z = Math.PI / 2 + index * 0.22;
    tail.add(featherTip);
  }

  const nearWing = new THREE.Group();
  nearWing.position.set(-0.1, 0.08, 0.19);
  nearWing.add(createWing(paleFeather));
  bird.add(nearWing);

  const farWing = new THREE.Group();
  farWing.position.set(-0.07, -0.04, -0.18);
  farWing.scale.set(0.82, -0.62, 0.82);
  farWing.add(createWing(feather));
  bird.add(farWing);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frameId = 0;
  let active = true;
  let startedAt = 0;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    if (reducedMotion.matches) {
      const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      bird.position.set(0, viewHeight * 0.3, 0);
      renderer.render(scene, camera);
    }
  }

  function render(time) {
    if (!active) return;
    if (!startedAt) startedAt = time;
    const elapsed = (time - startedAt) / 1000;
    const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const viewWidth = viewHeight * camera.aspect;

    if (reducedMotion.matches) {
      bird.position.set(0, viewHeight * 0.3, 0);
      nearWing.rotation.z = 0.32;
      farWing.rotation.z = -0.32;
    } else {
      const flightDuration = 13;
      const progress = (elapsed % flightDuration) / flightDuration;
      const span = viewWidth + 2.4;
      bird.position.x = -span / 2 + progress * span;
      bird.position.y = viewHeight * 0.3 + Math.sin(elapsed * 1.25) * 0.12;
      bird.rotation.z = Math.sin(elapsed * 1.25) * 0.035;
      nearWing.rotation.z = 0.22 + Math.sin(elapsed * 8.2) * 0.58;
      farWing.rotation.z = -0.12 - Math.sin(elapsed * 8.2) * 0.56;
      tail.rotation.y = Math.sin(elapsed * 1.25) * 0.06;
    }

    renderer.render(scene, camera);
    if (!reducedMotion.matches) frameId = window.requestAnimationFrame(render);
  }

  function pause() {
    active = false;
    window.cancelAnimationFrame(frameId);
  }

  function resume() {
    if (active || reducedMotion.matches) return;
    active = true;
    frameId = window.requestAnimationFrame(render);
  }

  const onMotionPreferenceChange = () => {
    window.cancelAnimationFrame(frameId);
    active = true;
    render(performance.now());
  };
  window.addEventListener("resize", resize);
  reducedMotion.addEventListener("change", onMotionPreferenceChange);
  resize();
  frameId = window.requestAnimationFrame(render);

  return {
    pause,
    resume,
    dispose: () => {
      pause();
      window.removeEventListener("resize", resize);
      reducedMotion.removeEventListener("change", onMotionPreferenceChange);
      renderer.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
    }
  };
}
