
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

// ==================================
// WORLDLY ISLAND GAME
// ==================================

const canvas = document.getElementById("islandCanvas");
const loading = document.getElementById("gameLoading");

if (canvas) {

  // ==================================
  // SCENE
  // ==================================

  const scene = new THREE.Scene();

  scene.background = new THREE.Color("#55b9e8");
  scene.fog = new THREE.Fog("#55b9e8", 20, 65);

  // ==================================
  // CAMERA
  // ==================================

  const camera = new THREE.PerspectiveCamera(
    45,
    1,
    0.1,
    100
  );

  camera.position.set(0, 8, 13);
  camera.lookAt(0, 0, 0);

  // ==================================
  // RENDERER
  // ==================================

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // ==================================
  // LIGHTING
  // ==================================

  const ambientLight = new THREE.AmbientLight(
    "#ffffff",
    1.5
  );

  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(
    "#fff3d6",
    2.2
  );

  sunLight.position.set(6, 12, 8);
  sunLight.castShadow = true;

  scene.add(sunLight);

  // ==================================
  // OCEAN
  // ==================================

  const oceanGeometry = new THREE.PlaneGeometry(
    100,
    100,
    50,
    50
  );

  const oceanMaterial = new THREE.MeshStandardMaterial({
    color: "#168fc5",
    roughness: 0.25,
    metalness: 0.12
  });

  const ocean = new THREE.Mesh(
    oceanGeometry,
    oceanMaterial
  );

  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.15;
  ocean.receiveShadow = true;

  scene.add(ocean);

  const oceanPositions =
    oceanGeometry.attributes.position;

  const originalOceanPositions =
    Float32Array.from(oceanPositions.array);

  // ==================================
  // ISLAND BASE
  // ==================================

  const sandMaterial = new THREE.MeshStandardMaterial({
    color: "#e9c58a",
    roughness: 1
  });

  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(
      3.1,
      3.45,
      0.8,
      64
    ),
    sandMaterial
  );

  islandBase.position.y = 0.15;
  islandBase.receiveShadow = true;
  islandBase.castShadow = true;

  scene.add(islandBase);

  // ==================================
  // ISLAND GRASS
  // ==================================

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(
      2.95,
      3.15,
      0.28,
      64
    ),
    new THREE.MeshStandardMaterial({
      color: "#50a94e",
      roughness: 1
    })
  );

  grass.position.y = 0.67;
  grass.receiveShadow = true;

  scene.add(grass);

  // ==================================
  // PALM TREE CREATION
  // ==================================

  function createPalmTree(x, z, scale = 1) {

    const palm = new THREE.Group();

    const trunkMaterial =
      new THREE.MeshStandardMaterial({
        color: "#98633b",
        roughness: 1
      });

    const leafMaterial =
      new THREE.MeshStandardMaterial({
        color: "#16864b",
        roughness: 0.8,
        side: THREE.DoubleSide
      });

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.12,
        0.19,
        2.2,
        12
      ),
      trunkMaterial
    );

    trunk.position.y = 1.55;
    trunk.rotation.z = -0.08;
    trunk.castShadow = true;

    palm.add(trunk);

    const crown = new THREE.Group();

    crown.position.y = 2.65;

    for (let i = 0; i < 7; i++) {

      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(
          0.18,
          1.8,
          8
        ),
        leafMaterial
      );

      leaf.position.y = -0.45;
      leaf.rotation.z = Math.PI / 2.7;
      leaf.rotation.y = (Math.PI * 2 * i) / 7;

      leaf.scale.set(1, 1, 0.55);
      leaf.castShadow = true;

      const pivot = new THREE.Group();

      pivot.rotation.y = (Math.PI * 2 * i) / 7;
      pivot.add(leaf);

      crown.add(pivot);
    }

    palm.add(crown);

    palm.position.set(x, 0.75, z);
    palm.scale.setScalar(scale);

    scene.add(palm);

    return palm;
  }

  // ==================================
  // TWO PALM TREES
  // ==================================

  const palm1 = createPalmTree(-1.9, -0.9, 1);
  const palm2 = createPalmTree(1.9, -0.9, 0.9);

  // ==================================
  // PLAYER AVATAR
  // ==================================

  const avatar = createAvatar(scene, {
    skin: "medium",
    hair: "black",
    outfit: "purple"
  });

  avatar.position.set(0, 0.82, 0.5);

  // ==================================
  // FLOATING BOTTLES
  // ==================================

  const floatingBottles = [];

  function addDemoBottle(x, z) {

    const bottle = createBottle(
      scene,
      "A message from another traveler!"
    );

    bottle.position.set(x, 0.05, z);
    bottle.rotation.z = Math.PI / 2;

    bottle.userData.startY = 0.05;
    bottle.userData.floating = true;

    floatingBottles.push(bottle);
  }

  // Temporary demonstration bottles
  addDemoBottle(-4.2, 1.5);
  addDemoBottle(4.1, -1.5);

  // ==================================
  // AVATAR CUSTOMIZATION EVENTS
  // ==================================

  window.addEventListener(
    "worldly:avatar-update",
    (event) => {

      const settings = event.detail;

      if (!settings) return;

      updateAvatarAppearance(avatar, settings);

      const nameTag =
        document.getElementById("avatarName");

      if (nameTag) {
        nameTag.textContent =
          settings.name || "Worldly User";
      }

      console.log("Avatar appearance updated!");
    }
  );

  // ==================================
  // THROW MESSAGE BOTTLE EVENT
  // ==================================

  window.addEventListener(
    "worldly:throw-bottle",
    async (event) => {

      const data = event.detail;

      if (!data || !data.message) return;

      const bottle = createBottle(
        scene,
        data.message
      );

      // Start bottle near the player
      bottle.position.copy(avatar.position);
      bottle.position.y += 1.5;

      // Choose a position outside the island
      const angle = Math.random() * Math.PI * 2;
      const distance = 4.2;

      const target = {
        x: Math.cos(angle) * distance,
        y: 0.05,
        z: Math.sin(angle) * distance
      };

      // Animate the bottle into the ocean
      await throwBottleAnimation(
        bottle,
        target,
        1500
      );

      // Start floating animation after the throw
      bottle.userData.startY = 0.05;
      bottle.userData.floating = true;

      floatingBottles.push(bottle);

      console.log("Message bottle launched!");
    }
  );

  // ==================================
  // OCEAN ANIMATION
  // ==================================

  const clock = new THREE.Clock();

  function animateOcean(time) {

    for (
      let i = 0;
      i < oceanPositions.count;
      i++
    ) {

      const x = originalOceanPositions[i * 3];
      const z = originalOceanPositions[i * 3 + 2];

      oceanPositions.setY(
        i,
        originalOceanPositions[i * 3 + 1] +
        Math.sin(x * 0.7 + time * 1.5) * 0.025 +
        Math.cos(z * 0.6 + time) * 0.025
      );
    }

    oceanPositions.needsUpdate = true;
    oceanGeometry.computeVertexNormals();
  }

  // ==================================
  // RESPONSIVE GAME SIZE
  // ==================================

  function resizeGame() {

    const width = canvas.clientWidth || 800;
    const height = canvas.clientHeight || 650;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resizeGame);

  resizeGame();

  // ==================================
  // MAIN GAME LOOP
  // ==================================

  function gameLoop() {

    requestAnimationFrame(gameLoop);

    const time = clock.getElapsedTime();

    animateOcean(time);

    animateAvatar(avatar, false, time);

    // Gentle palm tree movement
    palm1.rotation.z = Math.sin(time) * 0.015;
    palm2.rotation.z = Math.sin(time + 1) * 0.015;

    // Floating bottle movement
    floatingBottles.forEach((bottle) => {
      animateFloatingBottle(bottle, time);
    });

    renderer.render(scene, camera);
  }

  gameLoop();

  // ==================================
  // GAME READY
  // ==================================

  if (loading) {
    loading.classList.add("hidden");
  }

  console.log("Worldly Island Game Loaded Successfully!");

} else {

  console.error("Island canvas element was not found.");

}
