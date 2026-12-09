import * as THREE from "three";
import { createSceneContext } from "./scene.js";
import { loadGlbModel } from "./loader.js";
import { createAnimationController } from "./animations.js";
import { createInteractionController } from "./interactions.js";
import { createParodyController } from "./parody.js";

const { scene, camera, renderer, controls, dispose } = createSceneContext();
const anim = createAnimationController();
const parody = createParodyController(scene);
const btnFire = document.getElementById("btn-fire");
const btnJlSignal = document.getElementById("btn-jl-signal");
const clock = new THREE.Clock();

const statusEl = document.getElementById("status");
const selectEl = document.getElementById("model-select");
const inspectorEl = document.getElementById("inspector");
const inspTitleEl = document.getElementById("insp-title");
const inspSubEl = document.getElementById("insp-sub");
const inspDescEl = document.getElementById("insp-desc");
const btnLabWall = document.getElementById("btn-lab-wall");
const btnResetCam = document.getElementById("btn-reset-cam");
const btnFocus = document.getElementById("btn-focus");
const btnCloseInsp = document.getElementById("btn-close-insp");
const hudEl = document.getElementById("hud");
const btnToggleHud = document.getElementById("btn-toggle-hud");
const btnShowHud = document.getElementById("btn-show-hud");

function setHudVisible(visible) {
  if (!hudEl) return;
  hudEl.hidden = !visible;
  if (btnShowHud) {
    btnShowHud.hidden = visible;
    btnShowHud.setAttribute("aria-expanded", String(visible));
  }
  if (btnToggleHud) {
    btnToggleHud.setAttribute("aria-expanded", String(visible));
  }
}

if (btnToggleHud) {
  btnToggleHud.addEventListener("click", () => setHudVisible(false));
}
if (btnShowHud) {
  btnShowHud.addEventListener("click", () => setHudVisible(true));
}

let currentModel = null;
let modelParts = null;
let selectedPoint = null;

function showInspector(picked) {
  selectedPoint = picked.point;
  inspTitleEl.textContent = picked.info.title;
  inspSubEl.textContent = picked.info.subtitle;
  inspDescEl.textContent = picked.info.description;
  inspectorEl.classList.add("visible");
}

function hideInspector() {
  selectedPoint = null;
  inspectorEl.classList.remove("visible");
}

const interactions = createInteractionController({
  camera,
  controls,
  domElement: renderer.domElement,
  onSelectZone: (picked) => {
    showInspector(picked);
  },
  onHoverZone: (info) => {
    if (!inspectorEl.classList.contains("visible") && statusEl) {
      statusEl.textContent = info
        ? `Inspeccionar: ${info.title}`
        : "Listo · Clic en un elemento · L: corte lab";
    }
  },
});

function handleLoadModel(url) {
  hideInspector();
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
      anim.setLabWallOpen(true);
      interactions.setTargetRoot(root);
      parody.resetAll();
      parody.syncDomePosition(root);
      if (statusEl) {
        statusEl.textContent = "Listo · Clic en un elemento · L: corte lab";
      }
      if (btnFire) {
        btnFire.addEventListener("click", () => {
          parody.triggerFire();
          if (statusEl)
            statusEl.textContent = "¡Alerta! Incendio en cúpula presurizada";
        });
      }
      if (btnJlSignal) {
        btnJlSignal.addEventListener("click", () => {
          parody.triggerSignal();
          if (statusEl)
            statusEl.textContent =
              "Señal JL activada · Superman en camino desde la Atalaya";
        });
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

function handleToggleLabWall() {
  const isOpen = anim.toggleLabWall();
  if (statusEl) {
    statusEl.textContent = isOpen
      ? "Laboratorio: corte abierto"
      : "Laboratorio: pared cerrada";
  }
}

if (btnLabWall) btnLabWall.addEventListener("click", handleToggleLabWall);
if (btnResetCam) {
  btnResetCam.addEventListener("click", () => {
    hideInspector();
    interactions.resetOverviewCamera();
  });
}
if (btnFocus) {
  btnFocus.addEventListener("click", () => {
    if (selectedPoint) {
      interactions.focusOnPoint(selectedPoint, 11);
    }
  });
}
if (btnCloseInsp) btnCloseInsp.addEventListener("click", hideInspector);

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyL") {
    handleToggleLabWall();
  } else if (e.code === "Space") {
    e.preventDefault();
    const paused = !anim.isPaused();
    anim.setPaused(paused);
    if (statusEl) {
      statusEl.textContent = paused
        ? "Animaciones en pausa"
        : "Animaciones activas";
    }
  } else if (e.code === "Escape") {
    hideInspector();
  } else if (e.code === "KeyH") {
    const isHidden = hudEl?.hidden ?? false;
    setHudVisible(isHidden);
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
  parody.update(delta, elapsed);
  interactions.update(delta);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("beforeunload", () => {
  interactions.dispose();
  dispose();
});
