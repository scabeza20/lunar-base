import * as THREE from "three";

export function createAnimationController() {
  let labWallOpen = true; // true = corte abierto (pared oculta/desplazada), false = pared cerrada
  let paused = false;

  // Guardamos posiciones/rotaciones base por objeto para no acumular errores
  const baseTransforms = new Map();

  function ensureBaseTransform(obj) {
    if (!obj || baseTransforms.has(obj.uuid)) return;
    baseTransforms.set(obj.uuid, {
      pos: obj.position.clone(),
      rot: obj.rotation.clone(),
      scale: obj.scale.clone(),
      wallOffset: new THREE.Vector3(0, -1.6, 1.8), // Desplazamiento cuando se abre el corte
    });
  }

  function setLabWallOpen(open) {
    labWallOpen = Boolean(open);
  }

  function toggleLabWall() {
    labWallOpen = !labWallOpen;
    return labWallOpen;
  }

  function isLabWallOpen() {
    return labWallOpen;
  }

  function setPaused(value) {
    paused = Boolean(value);
  }

  function isPaused() {
    return paused;
  }

  function update(delta, elapsed, parts) {
    if (!parts) return;

    const dt = Math.min(delta, 0.05); // Evita saltos bruscos si cambias de pestaña

    // 1. Animación de la pared desmontable del laboratorio (siempre responde al estado)
    if (parts.paredLab) {
      ensureBaseTransform(parts.paredLab);
      const base = baseTransforms.get(parts.paredLab.uuid);
      const targetPos = labWallOpen
        ? base.pos.clone().add(base.wallOffset)
        : base.pos.clone();

      parts.paredLab.position.lerp(targetPos, Math.min(1, dt * 6));

      // Al terminar de deslizarse hacia afuera, ocultamos para evitar clipping con suelo/cables
      const distToOpen = parts.paredLab.position.distanceTo(targetPos);
      if (labWallOpen && distToOpen < 0.25) {
        parts.paredLab.visible = false;
      } else {
        parts.paredLab.visible = true;
      }
    }

    if (paused) return;

    // 2. Oscilación suave de antena(s)
    if (Array.isArray(parts.antennaCandidates)) {
      for (const ant of parts.antennaCandidates) {
        ensureBaseTransform(ant);
        const base = baseTransforms.get(ant.uuid);
        // Prueba rotation.y; si el plato está inclinado, prueba rotation.z o rotation.x
        ant.rotation.y = base.rot.y + Math.sin(elapsed * 0.7) * 0.35;
      }
    }

    // 3. Desplazamiento sutil de ida y vuelta del Rover
    if (parts.rover) {
      ensureBaseTransform(parts.rover);
      const base = baseTransforms.get(parts.rover.uuid);
      const cycle = Math.sin(elapsed * 0.35); // -1 a 1
      parts.rover.position.x = base.pos.x + cycle * 2.2;
      parts.rover.rotation.y = base.rot.y + Math.cos(elapsed * 0.35) * 0.12;
    }
  }

  function resetModelTransforms(parts) {
    if (!parts) return;
    const targets = [
      parts.paredLab,
      parts.rover,
      ...(parts.antennaCandidates || []),
    ].filter(Boolean);

    for (const obj of targets) {
      const base = baseTransforms.get(obj.uuid);
      if (base) {
        obj.position.copy(base.pos);
        obj.rotation.copy(base.rot);
        obj.scale.copy(base.scale);
      }
    }
  }

  return {
    update,
    setLabWallOpen,
    toggleLabWall,
    isLabWallOpen,
    setPaused,
    isPaused,
    resetModelTransforms,
  };
}
