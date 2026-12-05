import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// 1. Escena, cámara y renderizador optimizado para gráficos integrados
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020308);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  500,
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "default",
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Protege FPS en Intel HD
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// 2. Controles orbitales
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxDistance = 180;
controls.minDistance = 2;

// 3. Iluminación espacial (Sol duro + Earthshine azulado + apoyo cálido)
const sunLight = new THREE.DirectionalLight(0xfff7eb, 3.2);
sunLight.position.set(-45, 32, -30); // Restaura el ángulo bajo lunar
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

// 4. Campo de estrellas ligero (THREE.Points)
function createStarfield() {
  const starCount = 900;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 180 + Math.random() * 120;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)); // Solo hemisferio superior
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7,
    sizeAttenuation: true,
  });
  scene.add(new THREE.Points(geo, mat));
}
createStarfield();

// 5. Carga de modelos GLB
const loader = new GLTFLoader();
const statusEl = document.getElementById("status");
const selectEl = document.getElementById("model-select");
let currentModel = null;

function frameModel(object, url) {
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

function loadModel(url) {
  statusEl.textContent = "Cargando modelo...";

  if (currentModel) {
    scene.remove(currentModel);
    currentModel = null;
  }

  loader.load(
    url,
    (gltf) => {
      currentModel = gltf.scene;
      currentModel.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Ocultar la pared del laboratorio por defecto en la vista completa para mostrar el interior
      const paredLab = currentModel.getObjectByName(
        "Modulo_Lab_Pared_Desmontable",
      );
      if (paredLab) paredLab.visible = false;

      scene.add(currentModel);
      frameModel(currentModel, url);
      statusEl.textContent = "Listo · OrbitControls activo";
    },
    (xhr) => {
      if (xhr.total) {
        const pct = Math.round((xhr.loaded / xhr.total) * 100);
        statusEl.textContent = `Cargando: ${pct}%`;
      }
    },
    (error) => {
      console.error("Error al cargar GLB:", error);
      statusEl.textContent = "Error al cargar el archivo (revisa la consola).";
    },
  );
}

selectEl.addEventListener("change", (e) => loadModel(e.target.value));
loadModel(selectEl.value);

// 6. Adaptación a ventana y bucle de animación
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
