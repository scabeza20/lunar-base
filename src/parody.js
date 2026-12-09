import * as THREE from "three";

function createHullPanelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#1e242d";
  ctx.fillRect(0, 0, 256, 256);

  // Líneas de panelado sutiles
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  for (let i = 32; i < 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  // Pequeños puntos de luz blancos y ámbar como en la referencia
  ctx.fillStyle = "#e2e8f0";
  const dots = [
    [20, 24],
    [28, 24],
    [80, 52],
    [140, 88],
    [190, 120],
    [60, 175],
    [165, 200],
    [210, 40],
    [115, 140],
  ];
  for (const [x, y] of dots) {
    ctx.fillRect(x, y, 4, 3);
  }

  ctx.fillStyle = "#ff9900";
  ctx.fillRect(96, 112, 10, 4);
  ctx.fillRect(172, 160, 8, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function buildWatchtowerStation() {
  const station = new THREE.Group();

  const hullTex = createHullPanelTexture();
  const darkHullMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0x2b3340,
    metalness: 0.72,
    roughness: 0.36,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x11151c,
    metalness: 0.8,
    roughness: 0.3,
  });
  const amberGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff9d1c,
  });

  // Eje principal de la estación (orientado en diagonal como en la referencia)
  const bodyGroup = new THREE.Group();
  bodyGroup.rotation.z = -0.58;
  bodyGroup.rotation.x = 0.25;
  station.add(bodyGroup);

  // Cilindro largo trasero / central
  const mainCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 9.5, 14),
    darkHullMat,
  );
  mainCylinder.position.y = 1.8;
  bodyGroup.add(mainCylinder);

  // Anillo brillante cálido entre secciones del cilindro
  const midGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 1.02, 0.75, 14),
    amberGlowMat,
  );
  midGlow.position.y = -0.8;
  bodyGroup.add(midGlow);

  // Hub / tambor principal ancho en la zona delantera
  const mainHub = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, 2.6, 16),
    darkHullMat,
  );
  mainHub.position.y = -2.3;
  bodyGroup.add(mainHub);

  // Resplandor cálido en la base del hub principal
  const hubGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.92, 0.45, 16),
    amberGlowMat,
  );
  hubGlow.position.y = -3.55;
  bodyGroup.add(hubGlow);

  // Corona de placas inclinadas (pétalos) en extremo delantero y trasero
  const petalGeo = new THREE.BoxGeometry(0.62, 2.1, 0.22);
  for (const signY of [-1, 1]) {
    const collarCenterY = signY < 0 ? -4.8 : 6.5;
    const collarRadius = signY < 0 ? 1.55 : 1.5;
    const tilt = signY < 0 ? 0.26 : -0.26;

    const endCoreGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.9, 12),
      amberGlowMat,
    );
    endCoreGlow.position.y = collarCenterY + signY * 0.4;
    bodyGroup.add(endCoreGlow);

    const petalCount = 7;
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, trimMat);
      petal.position.set(
        Math.cos(angle) * collarRadius,
        collarCenterY,
        Math.sin(angle) * collarRadius,
      );
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = tilt;
      bodyGroup.add(petal);
    }
  }

  // Dos pods/torretas laterales con mástiles finos
  const strutGeo = new THREE.BoxGeometry(2.4, 0.32, 0.45);
  const podGeo = new THREE.CylinderGeometry(0.85, 0.85, 2.8, 12);
  const spireGeo = new THREE.CylinderGeometry(0.06, 0.12, 3.6, 6);

  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(strutGeo, trimMat);
    strut.position.set(side * 2.5, -2.3, 0);
    bodyGroup.add(strut);

    const pod = new THREE.Mesh(podGeo, darkHullMat);
    pod.position.set(side * 3.7, -2.2, 0.3);
    pod.rotation.x = 0.35;
    bodyGroup.add(pod);

    const accentDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.92, 10),
      amberGlowMat,
    );
    accentDisc.rotation.z = Math.PI / 2;
    accentDisc.position.set(side * 3.7, -2.4, 0.3);
    bodyGroup.add(accentDisc);

    const spire = new THREE.Mesh(spireGeo, trimMat);
    spire.position.set(side * 3.7, -1.6, 0.5);
    spire.rotation.x = 0.35;
    bodyGroup.add(spire);
  }

  // Escala y posición para que se vea clara en el cielo sin tapar la base
  station.scale.setScalar(0.95);
  station.position.set(22, 31, -24);
  return station;
}

function createJusticeEmblemTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#e0f2fe";
  ctx.font = "bold 92px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JL", 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createParodyController(scene) {
  const rootGroup = new THREE.Group();
  rootGroup.name = "Parody_JL_System";
  scene.add(rootGroup);

  // Coordenada por defecto de la cúpula con tanques/módulos (Cupula_Hab_Norte)
  let domePos = new THREE.Vector3(-12, 2.2, -6);

  // 1. ATALAYA ORBITAL (Watchtower low-poly en el cielo)
  const watchtower = buildWatchtowerStation();
  watchtower.position.set(24, 34, -22);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.8,
    roughness: 0.25,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.32, 8, 20),
    ringMat,
  );
  ring.rotation.x = Math.PI * 0.35;
  const spire = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), coreMat);
  watchtower.add(ring, spire);
  rootGroup.add(watchtower);

  // 2. SEÑAL DE LA LIGA DE LA JUSTICIA (Oculta hasta que se activa)
  const signalGroup = new THREE.Group();
  signalGroup.visible = false;
  rootGroup.add(signalGroup);

  const beamGeo = new THREE.CylinderGeometry(3.2, 0.45, 22, 16, 1, true);
  beamGeo.translate(0, 11, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.rotation.z = -0.38;
  beamMesh.rotation.x = -0.22;

  const emblemMesh = new THREE.Mesh(
    new THREE.CircleGeometry(3.1, 20),
    new THREE.MeshBasicMaterial({
      map: createJusticeEmblemTexture(),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  emblemMesh.position.set(8.2, 20.5, -4.6);
  emblemMesh.lookAt(new THREE.Vector3(-22, 18, 48));
  signalGroup.add(beamMesh, emblemMesh);

  // 3. FUEGO Y HUMO LOW-POLY SOBRE LA CÚPULA
  const fireGroup = new THREE.Group();
  fireGroup.visible = false;
  rootGroup.add(fireGroup);

  const fireLight = new THREE.PointLight(0xff5500, 0, 18);
  fireGroup.add(fireLight);

  const particles = [];
  const pGeo = new THREE.IcosahedronGeometry(0.42, 0);
  const flameColors = [0xff3b00, 0xff7b00, 0xffd000, 0x475569];

  for (let i = 0; i < 18; i++) {
    const isSmoke = i >= 13;
    const mat = new THREE.MeshBasicMaterial({
      color: isSmoke ? flameColors[3] : flameColors[i % 3],
      transparent: true,
      opacity: isSmoke ? 0.55 : 0.9,
    });
    const mesh = new THREE.Mesh(pGeo, mat);
    fireGroup.add(mesh);
    particles.push({
      mesh,
      isSmoke,
      phase: (i / 18) * Math.PI * 2,
      speed: 1.4 + (i % 5) * 0.25,
      radius: 0.4 + (i % 4) * 0.35,
    });
  }

  // 4. SUPERMAN LOW-POLY + ALIENTO GÉLIDO
  const hero = new THREE.Group();
  hero.visible = false;

  const suitBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.4,
  });
  const capeRed = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xfdba74,
    roughness: 0.6,
  });

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.95, 0.32),
    suitBlue,
  );
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  head.position.y = 0.68;

  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 1.15), capeRed);
  cape.position.set(0, 0.05, -0.22);
  cape.rotation.x = 0.35;

  // Cono de aliento helado
  const breathGeo = new THREE.ConeGeometry(1.1, 4.2, 12, 1, true);
  breathGeo.translate(0, -2.1, 0);
  breathGeo.rotateX(-Math.PI / 2);
  const breathMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const freezeBreath = new THREE.Mesh(breathGeo, breathMat);
  freezeBreath.position.set(0, 0.55, 0.2);
  freezeBreath.visible = false;

  hero.add(torso, head, cape, freezeBreath);
  rootGroup.add(hero);

  // Estado de la escena parodia
  let fireIntensity = 0; // 0 = apagado, 1 = incendio activo
  let signalActive = false;
  let heroState = "idle"; // 'idle' | 'flying_in' | 'extinguishing' | 'returning'
  let stateTimer = 0;

  function syncDomePosition(modelRoot) {
    if (!modelRoot) return;
    const cupula =
      modelRoot.getObjectByName("Cupula_Hab_Norte") ||
      modelRoot.getObjectByName("Cupula_Hab_Sur") ||
      modelRoot.getObjectByName("Cupula_Central");

    if (cupula) {
      const box = new THREE.Box3().setFromObject(cupula);
      const center = box.getCenter(new THREE.Vector3());
      domePos.set(center.x, box.max.y - 0.3, center.z);
    }
    fireGroup.position.copy(domePos);
    signalGroup.position.set(domePos.x + 2.2, domePos.y - 1.2, domePos.z + 1.5);
  }

  function triggerFire() {
    fireIntensity = 1;
    fireGroup.visible = true;
    heroState = "idle";
    hero.visible = false;
    freezeBreath.visible = false;
  }

  function triggerSignal() {
    signalActive = true;
    signalGroup.visible = true;
    if (heroState === "idle") {
      heroState = "flying_in";
      stateTimer = 0;
      hero.position.copy(watchtower.position);
      hero.visible = true;
      freezeBreath.visible = false;
    }
  }

  function resetAll() {
    fireIntensity = 0;
    fireGroup.visible = false;
    signalActive = false;
    signalGroup.visible = false;
    heroState = "idle";
    hero.visible = false;
    freezeBreath.visible = false;
  }

  function update(delta, elapsed) {
    const dt = Math.min(delta, 0.05);
    watchtower.position.y = 31 + Math.sin(elapsed * 0.8) * 0.6;
    // Rotación suave de la Atalaya
    watchtower.rotation.y = elapsed * 0.4;

    // Pulso de la Señal JL
    if (signalActive) {
      beamMat.opacity = 0.2 + Math.sin(elapsed * 5) * 0.06;
    }

    // Animación de fuego y humo
    if (fireIntensity > 0.01) {
      fireGroup.visible = true;
      fireLight.intensity = (14 + Math.sin(elapsed * 18) * 4) * fireIntensity;

      for (const p of particles) {
        const life = (elapsed * p.speed + p.phase) % 1;
        const angle = p.phase + elapsed * 1.5;
        const spread = p.radius * (0.4 + life * 0.8);
        p.mesh.position.set(
          Math.cos(angle) * spread,
          life * (p.isSmoke ? 3.8 : 2.3) * fireIntensity,
          Math.sin(angle) * spread,
        );
        const scale =
          (1 - life * 0.75) * (p.isSmoke ? 1.2 : 1.0) * fireIntensity;
        p.mesh.scale.setScalar(Math.max(0.01, scale));
        p.mesh.rotation.set(elapsed * 2, elapsed * 3, 0);
      }
    } else {
      fireGroup.visible = false;
      fireLight.intensity = 0;
    }

    // Máquina de estados de Superman
    if (heroState === "flying_in") {
      stateTimer += dt;
      const hoverTarget = domePos.clone().add(new THREE.Vector3(3.4, 2.4, 3.4));
      hero.position.lerp(hoverTarget, Math.min(1, dt * 3.2));
      hero.lookAt(domePos);
      // Pose horizontal de vuelo
      torso.rotation.x = 1.15;
      cape.rotation.x = 0.8 + Math.sin(elapsed * 16) * 0.15;

      if (hero.position.distanceTo(hoverTarget) < 0.35 || stateTimer > 2.2) {
        heroState = "extinguishing";
        stateTimer = 0;
        torso.rotation.x = 0.2;
      }
    } else if (heroState === "extinguishing") {
      stateTimer += dt;
      hero.position.y += Math.sin(elapsed * 6) * 0.008;
      hero.lookAt(domePos);
      cape.rotation.x = 0.35 + Math.sin(elapsed * 12) * 0.12;

      freezeBreath.visible = true;
      freezeBreath.scale.set(
        1 + Math.sin(elapsed * 22) * 0.12,
        1 + Math.cos(elapsed * 20) * 0.12,
        1,
      );

      // Apaga el fuego gradualmente en ~2.5 segundos
      fireIntensity = Math.max(0, fireIntensity - dt * 0.42);

      if (fireIntensity <= 0 && stateTimer > 2.6) {
        freezeBreath.visible = false;
        signalActive = false;
        signalGroup.visible = false;
        heroState = "returning";
        stateTimer = 0;
      }
    } else if (heroState === "returning") {
      stateTimer += dt;
      hero.position.lerp(watchtower.position, Math.min(1, dt * 2.8));
      hero.lookAt(watchtower.position);
      torso.rotation.x = 1.15;
      cape.rotation.x = 0.8 + Math.sin(elapsed * 16) * 0.15;

      if (
        hero.position.distanceTo(watchtower.position) < 1.2 ||
        stateTimer > 2.5
      ) {
        heroState = "idle";
        hero.visible = false;
      }
    }
  }

  return {
    syncDomePosition,
    triggerFire,
    triggerSignal,
    resetAll,
    update,
  };
}
