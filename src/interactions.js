import * as THREE from "three";

const ZONES_INFO = {
  laboratorio: {
    title: "Laboratorio y Corte Transversal",
    subtitle: "02_Lab_Interior · Modulo_Lab_Derecha",
    description:
      "Módulo científico con piso técnico, consolas de control, literas, racks de servidores e iluminación cálida interior. Permite abrir o cerrar su pared desmontable.",
  },
  lander: {
    title: "Módulo de Aterrizaje (Lander)",
    subtitle: "Lander_Root · Zona de Alunizaje",
    description:
      "Vehículo de descenso con recubrimiento térmico dorado y tren de aterrizaje desplegado junto a la plataforma balizada.",
  },
  rover: {
    title: "Rover Lunar de Exploración",
    subtitle: "Rover_Root · Superficie Lunar",
    description:
      "Vehículo ligero de reconocimiento y transporte de muestras sobre el regolito lunar.",
  },
  antena: {
    title: "Sistema de Comunicaciones (Antena Parabólica)",
    subtitle: "Antena_Parabolica · Modulo_Antenas_Base",
    description:
      "Antena direccional de enlace continuo con la Tierra para telemetría y transmisión de datos científicos.",
  },
  base: {
    title: "Domos, Módulos y Paneles Solares",
    subtitle: "02_Arquitectura_Base",
    description:
      "Red de hábitats presurizados, túneles de conexión y paneles fotovoltaicos que abastecen de energía a la base.",
  },
};

function classifyObject(obj) {
  let curr = obj;
  while (curr) {
    const name = (curr.name || "").toLowerCase();
    if (
      name.includes("lab_") ||
      name.includes("02_lab_interior") ||
      name.includes("modulo_lab")
    ) {
      return "laboratorio";
    }
    if (name.includes("lander")) {
      return "lander";
    }
    if (name.includes("rover")) {
      return "rover";
    }
    if (name.includes("antena") || name.includes("mastil_antena")) {
      return "antena";
    }
    if (
      name.includes("cupula") ||
      name.includes("modulo_") ||
      name.includes("pasillo") ||
      name.includes("panel_solar")
    ) {
      return "base";
    }
    curr = curr.parent;
  }
  return null;
}

export function createInteractionController({
  camera,
  controls,
  domElement,
  onSelectZone,
  onHoverZone,
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let targetRoot = null;
  let pointerDownPos = { x: 0, y: 0 };
  let hoveredKey = null;

  // Transición suave de cámara
  let camTransition = null;

  function setTargetRoot(root) {
    targetRoot = root;
    hoveredKey = null;
    domElement.style.cursor = "grab";
    if (onHoverZone) onHoverZone(null);
  }

  function updatePointer(event) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickZone(event) {
    if (!targetRoot) return null;
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObject(targetRoot, true);
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      const key = classifyObject(hit.object);
      if (key && ZONES_INFO[key]) {
        return { key, info: ZONES_INFO[key], point: hit.point.clone() };
      }
    }
    return null;
  }

  function focusOnPoint(point, distance = 12) {
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (dir.lengthSq() < 0.0001) dir.set(0.5, 0.5, 0.7).normalize();

    const nextTarget = point.clone();
    const nextPos = nextTarget.clone().addScaledVector(dir, distance);
    nextPos.y = Math.max(nextPos.y, nextTarget.y + 3.5);

    camTransition = {
      target: nextTarget,
      position: nextPos,
      progress: 0,
    };
  }

  function resetOverviewCamera() {
    camTransition = {
      target: new THREE.Vector3(0, 2, 0),
      position: new THREE.Vector3(-22, 18, 48),
      progress: 0,
    };
  }

  function onPointerMove(event) {
    if (event.buttons > 0) return; // Evita raycast mientras arrastras con OrbitControls
    const picked = pickZone(event);
    const nextKey = picked ? picked.key : null;

    if (nextKey !== hoveredKey) {
      hoveredKey = nextKey;
      domElement.style.cursor = nextKey ? "pointer" : "grab";
      if (onHoverZone) onHoverZone(picked ? picked.info : null);
    }
  }

  function onPointerDown(event) {
    pointerDownPos = { x: event.clientX, y: event.clientY };
    // Si el usuario toma el control manual de la cámara, cancelamos transición automática
    camTransition = null;
  }

  function onPointerUp(event) {
    if (event.button !== 0) return; // Solo clic izquierdo
    const dx = event.clientX - pointerDownPos.x;
    const dy = event.clientY - pointerDownPos.y;
    if (Math.hypot(dx, dy) > 5) return; // Era un arrastre de cámara, no un clic

    const picked = pickZone(event);
    if (picked && onSelectZone) {
      onSelectZone(picked);
    }
  }

  function update(delta) {
    if (!camTransition) return;
    const dt = Math.min(delta, 0.05);
    camTransition.progress = Math.min(1, camTransition.progress + dt * 2.4);
    const t = 1 - Math.pow(1 - camTransition.progress, 3); // Ease-out cúbico

    controls.target.lerp(camTransition.target, t);
    camera.position.lerp(camTransition.position, t);
    controls.update();

    if (camTransition.progress >= 1) {
      camTransition = null;
    }
  }

  domElement.addEventListener("pointermove", onPointerMove);
  domElement.addEventListener("pointerdown", onPointerDown);
  domElement.addEventListener("pointerup", onPointerUp);

  return {
    setTargetRoot,
    focusOnPoint,
    resetOverviewCamera,
    update,
    dispose() {
      domElement.removeEventListener("pointermove", onPointerMove);
      domElement.removeEventListener("pointerdown", onPointerDown);
      domElement.removeEventListener("pointerup", onPointerUp);
    },
  };
}
