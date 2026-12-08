import * as THREE from "three";
import { createSceneContext } from "./scene.js";
import { loadGlbModel } from "./loader.js";
import { createAnimationController } from "./animations.js";

const { scene, camera, renderer, controls, dispose } = createSceneContext();
const anim = createAnimationController();
const clock = new THREE.Clock();

const statusEl = document.getElementById("status");
const selectEl = document.getElementById("model-select");

let currentModel = null;
let modelParts = null;

function handleLoadModel(url) {
  if (statusEl) {
    statusEl.textContent = "Cargando modelo...";
  }

  loadGlbModel({
    url,
    scene,
    camera,
    controls,
    previousModel: currentModel,
    onProgress: (xhr) => {
      if (xhr.total && statusEl) {
        const pct = Math.round((xhr.loaded / xhr.total) * 100);
        statusEl.textContent = `Cargando: ${pct}%`;
      }
    },
    onLoaded: (root, parts) => {
      currentModel = root;
      modelParts = parts;
      anim.setLabWallOpen(true); // Mantiene visible el corte transversal al cargar
      if (statusEl) {
        statusEl.textContent = "Listo · Tecla L: corte lab · Espacio: pausa";
      }
    },
    onError: (error) => {
      console.error("Error al cargar GLB:", error);
      if (statusEl) {
        statusEl.textContent =
          "Error al cargar el archivo (revisa la consola).";
      }
    },
  });
}

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyL") {
    const isOpen = anim.toggleLabWall();
    if (statusEl) {
      statusEl.textContent = isOpen
        ? "Laboratorio: corte abierto"
        : "Laboratorio: pared cerrada";
    }
  } else if (e.code === "Space") {
    e.preventDefault();
    const paused = !anim.isPaused();
    anim.setPaused(paused);
    if (statusEl) {
      statusEl.textContent = paused
        ? "Animaciones en pausa"
        : "Animaciones activas";
    }
  }
});

if (selectEl) {
  selectEl.addEventListener("change", (e) => handleLoadModel(e.target.value));
  handleLoadModel(selectEl.value);
} else {
  handleLoadModel("/export_glb/BaseLunar_Completa.glb");
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  anim.update(delta, elapsed, modelParts);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("beforeunload", dispose);
