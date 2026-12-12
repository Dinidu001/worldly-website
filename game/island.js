
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import {
  createAvatar,
  animateAvatar,
  updateAvatarAppearance
} from "./avatar.js";

import {
  createBottle,
  animateFloatingBottle,
  throwBottleAnimation
} from "./bottle.js";

// ==========================================
// WORLDLY PREMIUM ISLAND
// ==========================================

const canvas = document.getElementById("islandCanvas");
const loading = document.getElementById("gameLoading");

if (canvas) {

  // ==========================================
  // SCENE
  // ==========================================

  const scene = new THREE.Scene();

  scene.background = new THREE.Color("#65c8e8");

  scene.fog = new THREE.Fog(
    "#65c8e8",
    22,
    75
  );

  // ==========================================
  // CAMERA
  // ==========================================

  const camera = new THREE.PerspectiveCamera(
    42,
    1,
    0.1,
    150
  );

  camera.position.set(0, 9, 15);

  camera.lookAt(0, 0.5, 0);

  // ==========================================
  // PREMIUM RENDERER
  // ==========================================

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.shadowMap.enabled = true;

  renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

  renderer.outputColorSpace =
    THREE.SRGBColorSpace;

  renderer.toneMapping =
    THREE.ACESFilmicToneMapping;

  renderer.toneMappingExposure = 1.15;

  renderer.useLegacyLights = false;

  // ==========================================
  // LIGHTING
  // ==========================================

  const hemisphereLight =
    new THREE.HemisphereLight(
      "#d9f5ff",
      "#39765b",
      2
    );

  scene.add(hemisphereLight);

  const ambientLight =
    new THREE.AmbientLight(
      "#ffffff",
      0.5
    );

  scene.add(ambientLight);

  const sunLight =
    new THREE.DirectionalLight(
      "#fff1d0",
      3
    );

  sunLight.position.set(8, 15, 10);

  sunLight.castShadow = true;

  sunLight.shadow.mapSize.set(2048, 2048);

  sunLight.shadow.camera.left = -12;
  sunLight.shadow.camera.right = 12;
  sunLight.shadow.camera.top = 12;
  sunLight.shadow.camera.bottom = -12;

  sunLight.shadow.bias = -0.0002;

  sunLight.shadow.normalBias = 0.025;

  scene.add(sunLight);

  // ==========================================
  // OCEAN
  // ==========================================

  const oceanGeometry =
    new THREE.PlaneGeometry(
      120,
      120,
      100,
      100
    );

  const oceanMaterial =
    new THREE.MeshPhysicalMaterial({
      color: "#087fae",
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
      side: THREE.DoubleSide
    });

  const ocean = new THREE.Mesh(
    oceanGeometry,
    oceanMaterial
  );

  ocean.rotation.x = -Math.PI / 2;

  ocean.position.y = -0.18;

  ocean.receiveShadow = true;

  scene.add(ocean);

  const oceanPositions =
    oceanGeometry.attributes.position;

  const originalOceanPositions =
    Float32Array.from(
      oceanPositions.array
    );

  // ==========================================
  // ISLAND BASE
  // ==========================================

  const sandMaterial =
    new THREE.MeshStandardMaterial({
      color: "#e8bd80",
      roughness: 0.95
    });

  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(
      3.25,
      3.65,
      0.9,
      96
    ),
    sandMaterial
  );

  islandBase.position.y = 0.15;

  islandBase.castShadow = true;
  islandBase.receiveShadow = true;

  scene.add(islandBase);

  // ==========================================
  // SAND BEACH RIM
  // ==========================================

  const beach = new THREE.Mesh(
    new THREE.CylinderGeometry(
      3.2,
      3.3,
      0.18,
      96
    ),
    new THREE.MeshStandardMaterial({
      color: "#f2d49a",
      roughness: 1
    })
  );

  beach.position.y = 0.64;

  beach.receiveShadow = true;

  scene.add(beach);

  // ==========================================
  // ISLAND GRASS
  // ==========================================

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(
      2.95,
      3.12,
      0.24,
      96
    ),
    new THREE.MeshStandardMaterial({
      color: "#43a85a",
      roughness: 1
    })
  );

  grass.position.y = 0.82;

  grass.castShadow = true;
  grass.receiveShadow = true;

  scene.add(grass);

  // ==========================================
  // SMALL GRASS DETAILS
  // ==========================================

  const grassMaterial =
    new THREE.MeshStandardMaterial({
      color: "#75c95d",
      roughness: 1
    });

  for (let i = 0; i < 35; i++) {

    const angle = Math.random() * Math.PI * 2;

    const radius =
      1.7 + Math.random() * 1.05;

    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(
        0.035,
        0.2 + Math.random() * 0.12,
        5
      ),
      grassMaterial
    );

    blade.position.set(
      Math.cos(angle) * radius,
      0.98,
      Math.sin(angle) * radius
    );

    blade.rotation.z =
      (Math.random() - 0.5) * 0.5;

    blade.castShadow = true;

    scene.add(blade);
  }

  // ==========================================
  // PALM TREE CREATION
  // ==========================================

  function createPalmTree(
    x,
    z,
    scale = 1
  ) {

    const palm = new THREE.Group();

    const trunkMaterial =
      new THREE.MeshStandardMaterial({
        color: "#94603b",
        roughness: 1
      });

    const leafMaterial =
      new THREE.MeshStandardMaterial({
        color: "#16884c",
        roughness: 0.8,
        side: THREE.DoubleSide
      });

    // Trunk

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.11,
        0.2,
        2.5,
        16
      ),
      trunkMaterial
    );

    trunk.position.y = 1.55;

    trunk.rotation.z = -0.1;

    trunk.castShadow = true;

    palm.add(trunk);

    // Trunk rings

    for (let i = 0; i < 7; i++) {

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(
          0.14 + i * 0.005,
          0.018,
          5,
          16
        ),
        new THREE.MeshStandardMaterial({
          color: "#bd8956",
          roughness: 1
        })
      );

      ring.position.y =
        0.7 + i * 0.32;

      ring.rotation.x = Math.PI / 2;

      palm.add(ring);
    }

    // Leaf crown

    const crown = new THREE.Group();

    crown.position.y = 2.8;

    for (let i = 0; i < 9; i++) {

      const leafGroup = new THREE.Group();

      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(
          0.2,
          2.1,
          8
        ),
        leafMaterial
      );

      leaf.rotation.z = -Math.PI / 2.3;

      leaf.position.x = 0.85;

      leaf.scale.set(
        1,
        1,
        0.45
      );

      leaf.castShadow = true;

      leafGroup.rotation.y =
        (Math.PI * 2 * i) / 9;

      leafGroup.add(leaf);

      crown.add(leafGroup);
    }

    palm.add(crown);

    palm.position.set(
      x,
      0.92,
      z
    );

    palm.scale.setScalar(scale);

    scene.add(palm);

    return {
      group: palm,
      crown
    };
  }

  // ==========================================
  // TWO PALM TREES
  // ==========================================

  const palm1 = createPalmTree(
    -1.85,
    -0.85,
    1
  );

  const palm2 = createPalmTree(
    1.85,
    -0.85,
    0.92
  );

  // ==========================================
  // PLAYER AVATAR
  // ==========================================

  const avatar = createAvatar(
    scene,
    {
      skin: "medium",
      hair: "black",
      outfit: "purple"
    }
  );

  avatar.position.set(
    0,
    0.94,
    0.55
  );

  // ==========================================
  // FLOATING BOTTLES
  // ==========================================

  const floatingBottles = [];

  function addDemoBottle(x, z) {

    const bottle = createBottle(
      scene,
      "A message from another traveler!"
    );

    bottle.position.set(
      x,
      0.05,
      z
    );

    bottle.rotation.z = Math.PI / 2;

    bottle.userData.startY = 0.05;

    bottle.userData.floating = true;

    floatingBottles.push(bottle);
  }

  // Demo bottles

  addDemoBottle(-4.2, 1.5);

  addDemoBottle(4.1, -1.5);

  // ==========================================
  // AVATAR CUSTOMIZATION
  // ==========================================

  window.addEventListener(
    "worldly:avatar-update",
    (event) => {

      const settings = event.detail;

      if (!settings) return;

      updateAvatarAppearance(
        avatar,
        settings
      );

      const nameTag =
        document.getElementById("avatarName");

      if (nameTag) {
        nameTag.textContent =
          settings.name || "Worldly User";
      }

      console.log(
        "Worldly Avatar Updated!"
      );
    }
  );

  // ==========================================
  // THROW MESSAGE BOTTLE
  // ==========================================

  window.addEventListener(
    "worldly:throw-bottle",
    async (event) => {

      const data = event.detail;

      if (!data || !data.message) return;

      const bottle = createBottle(
        scene,
        data.message
      );

      // Starting position

      bottle.position.copy(
        avatar.position
      );

      bottle.position.y += 1.5;

      // Target position

      const angle =
        Math.random() * Math.PI * 2;

      const distance = 4.3;

      const target = {
        x: Math.cos(angle) * distance,
        y: 0.05,
        z: Math.sin(angle) * distance
      };

      // Throw animation

      try {

        await throwBottleAnimation(
          bottle,
          target,
          1500
        );

        bottle.userData.startY = 0.05;

        bottle.userData.floating = true;

        floatingBottles.push(bottle);

        console.log(
          "Worldly Bottle Launched!"
        );

      } catch (error) {

        console.error(
          "Bottle animation failed:",
          error
        );

      }
    }
  );

  // ==========================================
  // OCEAN WAVE ANIMATION
  // ==========================================

  function animateOcean(time) {

    for (
      let i = 0;
      i < oceanPositions.count;
      i++
    ) {

      const x =
        originalOceanPositions[i * 3];

      const z =
        originalOceanPositions[i * 3 + 2];

      const wave1 =
        Math.sin(
          x * 0.45 + time * 1.3
        ) * 0.045;

      const wave2 =
        Math.cos(
          z * 0.5 + time * 1.1
        ) * 0.035;

      const wave3 =
        Math.sin(
          (x + z) * 0.3 + time
        ) * 0.018;

      oceanPositions.setY(
        i,
        originalOceanPositions[i * 3 + 1] +
        wave1 +
        wave2 +
        wave3
      );
    }

    oceanPositions.needsUpdate = true;

    oceanGeometry.computeVertexNormals();
  }

  // ==========================================
  // RESPONSIVE GAME SIZE
  // ==========================================

  function resizeGame() {

    const width =
      Math.max(canvas.clientWidth, 1);

    const height =
      Math.max(canvas.clientHeight, 1);

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(
      width,
      height,
      false
    );
  }

  window.addEventListener(
    "resize",
    resizeGame
  );

  resizeGame();

  // ==========================================
  // ANIMATION CLOCK
  // ==========================================

  const clock = new THREE.Clock();

  // ==========================================
  // MAIN GAME LOOP
  // ==========================================

  function gameLoop() {

    requestAnimationFrame(gameLoop);

    const time =
      clock.getElapsedTime();

    // Ocean

    animateOcean(time);

    // Avatar

    animateAvatar(
      avatar,
      false,
      time
    );

    // Palm movement

    palm1.crown.rotation.z =
      Math.sin(time * 1.2) * 0.035;

    palm2.crown.rotation.z =
      Math.sin(time * 1.2 + 1) * 0.035;

    // Bottle movement

    floatingBottles.forEach(
      (bottle) => {

        if (bottle.userData.floating) {

          animateFloatingBottle(
            bottle,
            time
          );

        }

      }
    );

    // Render

    renderer.render(
      scene,
      camera
    );
  }

  // ==========================================
  // START GAME
  // ==========================================

  gameLoop();

  if (loading) {
    loading.classList.add("hidden");
  }

  console.log(
    "Worldly Premium Island Loaded Successfully!"
  );

} else {

  console.error(
    "Worldly Island Canvas Not Found!"
  );

}
