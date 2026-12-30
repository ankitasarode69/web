export async function createArtifactScene(...args) {
  const scene = await import("../scenes/artifact-scene.js");
  return scene.createArtifactScene(...args);
}
