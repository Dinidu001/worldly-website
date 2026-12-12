
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ==================================
// WORLDLY MESSAGE BOTTLE SYSTEM
// ==================================

export function createBottle(scene, message = "") {
  const bottle = new THREE.Group();

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: "#8bd8d1",
    transparent: true,
    opacity: 0.65,
    roughness: 0.12,
    metalness: 0,
    transmission: 0.35,
    thickness: 0.5
  });

  const corkMaterial = new THREE.MeshStandardMaterial({
    color: "#a87545",
    roughness: 0.9
  });

  const paperMaterial = new THREE.MeshStandardMaterial({
    color: "#f3e4bc",
    roughness: 1
  });

  // Bottle body
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.42, 8, 16),
    glassMaterial
  );

  body.rotation.z = Math.PI / 2;
  bottle.add(body);

  // Bottle neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.09, 0.23, 16),
    glassMaterial
  );

  neck.rotation.z = Math.PI / 2;
  neck.position.x = 0.28;
  bottle.add(neck);

  // Bottle opening
  const mouth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.07, 16),
    glassMaterial
  );

  mouth.rotation.z = Math.PI / 2;
  mouth.position.x = 0.42;
  bottle.add(mouth);

  // Cork
  const cork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12),
    corkMaterial
  );

  cork.rotation.z = Math.PI / 2;
  cork.position.x = 0.5;
  bottle.add(cork);

  // Message paper inside
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.27, 0.07, 0.025),
    paperMaterial
  );

  paper.position.set(-0.02, 0, 0);
  bottle.add(paper);

  bottle.scale.setScalar(0.8);

  bottle.userData = {
    message,
    floating: false,
    startY: 0,
    animationOffset: Math.random() * 10
  };

  scene.add(bottle);

  return bottle;
}

// ==================================
// FLOATING BOTTLE ANIMATION
// ==================================

export function animateFloatingBottle(bottle, time = 0) {
  if (!bottle) return;

  const data = bottle.userData;

  bottle.position.y =
    data.startY +
    Math.sin(time * 1.5 + data.animationOffset) * 0.06;

  bottle.rotation.z =
    Math.sin(time * 0.8 + data.animationOffset) * 0.12;

  bottle.rotation.x =
    Math.cos(time * 0.6 + data.animationOffset) * 0.04;
}

// ==================================
// THROW BOTTLE ANIMATION
// ==================================

export function throwBottleAnimation(bottle, target, duration = 1200) {
  return new Promise((resolve) => {
    if (!bottle) {
      resolve();
      return;
    }

    const start = bottle.position.clone();
    const end = new THREE.Vector3(
      target.x,
      target.y,
      target.z
    );

    const startTime = performance.now();

    function animate(now) {
      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      bottle.position.lerpVectors(start, end, eased);

      bottle.position.y += Math.sin(progress * Math.PI) * 1.5;

      bottle.rotation.z += 0.12;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        bottle.position.copy(end);
        bottle.userData.startY = end.y;
        bottle.userData.floating = true;
        resolve();
      }
    }

    requestAnimationFrame(animate);
  });
}

// ==================================
// REMOVE BOTTLE
// ==================================

export function removeBottle(scene, bottle) {
  if (!scene || !bottle) return;

  scene.remove(bottle);

  bottle.traverse((object) => {
    if (object.isMesh) {
      object.geometry.dispose();

      if (Array.isArray(object.material)) {
        object.material.forEach((material) => material.dispose());
      } else {
        object.material.dispose();
      }
    }
  });
}
