
// WORLDLY 3D ISLAND GAME
// Three.js Island + Avatar + Movement

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import {
  createAvatar,
  animateAvatar
} from "./avatar.js";

const canvas = document.getElementById("islandCanvas");
const loading = document.getElementById("gameLoading");
const enterButton = document.getElementById("enterIslandBtn");

if (!canvas) {
  console.error("Worldly: islandCanvas not found!");
  throw new Error("Island canvas is missing.");
}

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 35, 90);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  60,
  1,
  0.1,
  200
);

camera.position.set(0, 9, 14);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// LIGHTING
const ambientLight = new THREE.HemisphereLight(
  0xffffff,
  0x47734a,
  2
);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(-10, 20, 10);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// OCEAN
const oceanGeometry = new THREE.PlaneGeometry(200, 200);
const oceanMaterial = new THREE.MeshStandardMaterial({
  color: 0x087da8,
  roughness: 0.35,
  metalness: 0.1
});

const ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -0.65;
ocean.receiveShadow = true;
scene.add(ocean);

// ISLAND SAND
const sand = new THREE.Mesh(
  new THREE.CylinderGeometry(11.5, 12, 1.1, 64),
  new THREE.MeshStandardMaterial({
    color: 0xe6c58c,
    roughness: 1
  })
);

sand.position.y = -0.05;
sand.receiveShadow = true;
sand.castShadow = true;
scene.add(sand);

// ISLAND GRASS
const grass = new THREE.Mesh(
  new THREE.CylinderGeometry(10.4, 10.8, 0.35, 64),
  new THREE.MeshStandardMaterial({
    color: 0x39834b,
    roughness: 1
  })
);

grass.position.y = 0.58;
grass.receiveShadow = true;
grass.castShadow = true;
scene.add(grass);

// SMALL GRASS PATCHES
const grassMaterial = new THREE.MeshStandardMaterial({
  color: 0x65a84e
});

for (let i = 0; i < 45; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 2 + Math.random() * 7.5;

  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.15 + Math.random() * 0.2,
      8,
      6
    ),
    grassMaterial
  );

  patch.scale.y = 0.25;
  patch.position.set(
    Math.cos(angle) * distance,
    0.78,
    Math.sin(angle) * distance
  );

  scene.add(patch);
}

// PALM TREES
function createPalmTree(x, z, scale = 1) {
  const tree = new THREE.Group();

  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x80512d,
    roughness: 1
  });

  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x168447,
    roughness: 0.9
  });

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.25, 3.5, 10),
    trunkMaterial
  );

  trunk.position.y = 2.2;
  trunk.rotation.z = 0.08;
  trunk.castShadow = true;
  tree.add(trunk);

  const top = new THREE.Group();
  top.position.y = 4;
  tree.add(top);

  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 2.5, 8),
      leafMaterial
    );

    leaf.position.y = -0.75;
    leaf.rotation.z = Math.PI / 2;
    leaf.rotation.y = (i / 8) * Math.PI * 2;
    leaf.scale.set(1, 1, 0.55);
    leaf.castShadow = true;

    const leafGroup = new THREE.Group();
    leafGroup.rotation.y = (i / 8) * Math.PI * 2;
    leafGroup.add(leaf);
    leafGroup.rotation.z = -0.45;

    top.add(leafGroup);
  }

  const coconutMaterial = new THREE.MeshStandardMaterial({
    color: 0x704322
  });

  for (let i = 0; i < 3; i++) {
    const coconut = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      coconutMaterial
    );

    coconut.position.set(
      Math.cos(i * 2.1) * 0.25,
      3.85,
      Math.sin(i * 2.1) * 0.25
    );

    tree.add(coconut);
  }

  tree.position.set(x, 0.65, z);
  tree.scale.setScalar(scale);
  scene.add(tree);

  return tree;
}

// PLACE PALM TREES AROUND THE ISLAND
createPalmTree(-6, -4, 1.1);
createPalmTree(6, -5, 1);
createPalmTree(-7, 3, 0.9);
createPalmTree(7, 3, 1.1);
createPalmTree(-3, 7, 0.85);
createPalmTree(3, 7, 0.9);

// ROCKS
const rockMaterial = new THREE.MeshStandardMaterial({
  color: 0x777d7c,
  roughness: 1
});

for (let i = 0; i < 12; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 9.7 + Math.random() * 1.2;

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(
      0.35 + Math.random() * 0.5
    ),
    rockMaterial
  );

  rock.position.set(
    Math.cos(angle) * distance,
    0.2,
    Math.sin(angle) * distance
  );

  rock.rotation.set(
    Math.random(),
    Math.random(),
    Math.random()
  );

  rock.castShadow = true;
  scene.add(rock);
}

// CLOUDS
function createCloud(x, y, z) {
  const cloud = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1
  });

  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.8 + Math.random() * 0.5,
        12,
        10
      ),
      material
    );

    puff.position.set(
      (i - 2) * 0.7,
      Math.random() * 0.4,
      Math.random() * 0.3
    );

    cloud.add(puff);
  }

  cloud.position.set(x, y, z);
  scene.add(cloud);
  return cloud;
}

const clouds = [
  createCloud(-15, 13, -20),
  createCloud(15, 15, -25),
  createCloud(0, 17, 20)
];

// CREATE AVATAR
const avatar = createAvatar(scene);
avatar.position.set(0, 0.8, 0);

// MOVEMENT
const keys = {};
let gameStarted = false;
let moving = false;

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (
    ["w", "a", "s", "d", "arrowup",
      "arrowdown", "arrowleft", "arrowright"].includes(key)
  ) {
    event.preventDefault();
    keys[key] = true;
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });
});

// ENTER ISLAND
if (enterButton) {
  enterButton.addEventListener("click", () => {
    gameStarted = true;
    enterButton.textContent = "🌴 Exploring Island...";
  });
}

// RESIZE
function resizeGame() {
  const width = canvas.clientWidth || canvas.parentElement.clientWidth;
  const height = canvas.clientHeight || 600;

  if (!width || !height) return;

  renderer.setSize(width, height, false);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resizeGame);
resizeGame();

// LOADING COMPLETE
if (loading) {
  loading.style.display = "none";
}

// ANIMATION
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  moving = false;

  if (gameStarted) {
    const direction = new THREE.Vector3();

    if (keys["w"] || keys["arrowup"]) direction.z -= 1;
    if (keys["s"] || keys["arrowdown"]) direction.z += 1;
    if (keys["a"] || keys["arrowleft"]) direction.x -= 1;
    if (keys["d"] || keys["arrowright"]) direction.x += 1;

    if (direction.lengthSq() > 0) {
      direction.normalize();

      const speed = 4 * delta;

      const nextX = avatar.position.x + direction.x * speed;
      const nextZ = avatar.position.z + direction.z * speed;

      if (Math.hypot(nextX, nextZ) < 8.5) {
        avatar.position.x = nextX;
        avatar.position.z = nextZ;
      }

      avatar.rotation.y = Math.atan2(direction.x, direction.z);
      moving = true;
    }
  }

  // Avatar walking animation
  animateAvatar(avatar, moving, time);

  // Camera follows avatar
  const targetCameraPosition = new THREE.Vector3(
    avatar.position.x,
    avatar.position.y + 7,
    avatar.position.z + 10
  );

  camera.position.lerp(targetCameraPosition, 0.06);

  camera.lookAt(
    avatar.position.x,
    avatar.position.y + 1,
    avatar.position.z
  );

  // Gentle cloud movement
  clouds.forEach((cloud, index) => {
    cloud.position.x += Math.sin(time * 0.15 + index) * 0.001;
  });

  renderer.render(scene, camera);
}

animate();

console.log("Worldly 3D Island Game Ready!");
