import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function createSceneContext(container = document.body) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020308);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    500,
  );
  camera.position.set(-22, 18, 48);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "default",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxDistance = 180;
  controls.minDistance = 2;
  controls.target.set(0, 2, 0);
  controls.update();

  // Iluminación espacial (Sol duro + Earthshine + apoyo cálido)
  const sunLight = new THREE.DirectionalLight(0xfff7eb, 3.2);
  sunLight.position.set(-45, 32, -30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.bias = -0.0008;
  sunLight.shadow.normalBias = 0.08;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 220;
  const d = 85;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  const earthshine = new THREE.HemisphereLight(0x5c9bff, 0x1a1e29, 0.55);
  scene.add(earthshine);

  const labWarmLight = new THREE.PointLight(0xffaa44, 18, 25);
  labWarmLight.position.set(12, 3, 2);
  scene.add(labWarmLight);

  // Campo de estrellas ligero
  const starCount = 900;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 180 + Math.random() * 120;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi));
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7,
    sizeAttenuation: true,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", handleResize);

  return {
    scene,
    camera,
    renderer,
    controls,
    dispose() {
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    },
  };
}
