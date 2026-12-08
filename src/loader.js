import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function frameObjectForUrl(object, url, camera, controls) {
  if (url.includes("BaseLunar_Completa")) {
    camera.position.set(-22, 18, 48);
    controls.target.set(0, 2, 0);
  } else {
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    controls.target.copy(center);
    camera.position.set(
      center.x + maxDim * 1.4,
      center.y + maxDim * 0.9,
      center.z + maxDim * 1.4,
    );
  }
  controls.update();
}

export function loadGlbModel({
  url,
  scene,
  camera,
  controls,
  previousModel = null,
  onProgress,
  onLoaded,
  onError,
}) {
  if (previousModel) {
    scene.remove(previousModel);
  }

  loader.load(
    url,
    (gltf) => {
      const root = gltf.scene;
      const parts = {
        paredLab: null,
        rover: null,
        lander: null,
        antennaCandidates: [],
      };

      root.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
        if (child.name === "Modulo_Lab_Pared_Desmontable") {
          parts.paredLab = child;
          child.visible = false; // Oculta por defecto para ver el corte transversal
        }
        if (child.name === "Rover_Root") {
          parts.rover = child;
        }
        if (child.name === "Lander_Root") {
          parts.lander = child;
        }
        if (
          child.name.toLowerCase().includes("antena") ||
          child.name.toLowerCase().includes("dish") ||
          child.name.toLowerCase().includes("parabol")
        ) {
          parts.antennaCandidates.push(child);
        }
      });

      scene.add(root);
      frameObjectForUrl(root, url, camera, controls);
      if (onLoaded) onLoaded(root, parts);
    },
    onProgress,
    onError,
  );
}
