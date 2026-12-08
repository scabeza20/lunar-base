import { createSceneContext } from "./scene.js";
import { loadGlbModel } from "./loader.js";

const { scene, camera, renderer, controls, dispose } = createSceneContext();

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
      if (statusEl) {
        statusEl.textContent = "Listo · OrbitControls activo";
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

if (selectEl) {
  selectEl.addEventListener("change", (e) => handleLoadModel(e.target.value));
  handleLoadModel(selectEl.value);
} else {
  handleLoadModel("/export_glb/BaseLunar_Completa.glb");
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("beforeunload", dispose);
