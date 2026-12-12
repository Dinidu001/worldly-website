
// WORLDLY 3D AVATAR SYSTEM
// Human-like 3D character for Worldly Island

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

export function createAvatar(scene) {
  const avatar = new THREE.Group();

  // Materials
  const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xd99b70,
    roughness: 0.85
  });

  const shirtMaterial = new THREE.MeshStandardMaterial({
    color: 0x7652dc,
    roughness: 0.8
  });

  const pantsMaterial = new THREE.MeshStandardMaterial({
    color: 0x26334f,
    roughness: 0.9
  });

  const shoeMaterial = new THREE.MeshStandardMaterial({
    color: 0x171717
  });

  const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x211810,
    roughness: 1
  });

  // Body
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.55, 6, 12),
    shirtMaterial
  );
  body.position.y = 1.25;
  avatar.add(body);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.27, 24, 24),
    skinMaterial
  );
  head.position.y = 2.05;
  avatar.add(head);

  // Hair
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.275, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMaterial
  );
  hair.position.y = 2.13;
  avatar.add(hair);

  // Eyes
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x171717
  });

  [-0.095, 0.095].forEach(x => {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 12, 12),
      eyeMaterial
    );

    eye.position.set(x, 2.07, 0.235);
    avatar.add(eye);
  });

  // Arms
  const armGeometry = new THREE.CapsuleGeometry(0.085, 0.48, 4, 8);

  [-1, 1].forEach(side => {
    const arm = new THREE.Mesh(armGeometry, skinMaterial);
    arm.position.set(side * 0.39, 1.35, 0);
    arm.rotation.z = side * -0.12;
    avatar.add(arm);
  });

  // Legs
  const legGeometry = new THREE.CapsuleGeometry(0.12, 0.48, 4, 8);

  const legs = [];

  [-1, 1].forEach(side => {
    const leg = new THREE.Mesh(legGeometry, pantsMaterial);
    leg.position.set(side * 0.15, 0.48, 0);
    avatar.add(leg);
    legs.push(leg);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.12, 0.32),
      shoeMaterial
    );

    shoe.position.set(side * 0.15, 0.12, 0.07);
    avatar.add(shoe);
  });

  // Shadows
  avatar.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  avatar.position.set(0, 0, 0);
  avatar.userData.legs = legs;

  scene.add(avatar);

  return avatar;
}

// Avatar walking animation
export function animateAvatar(avatar, moving, time) {
  if (!avatar) return;

  const legs = avatar.userData.legs;

  if (moving && legs) {
    legs[0].rotation.x = Math.sin(time * 9) * 0.55;
    legs[1].rotation.x = Math.sin(time * 9 + Math.PI) * 0.55;
  } else if (legs) {
    legs.forEach(leg => {
      leg.rotation.x *= 0.8;
    });
  }
}

console.log("Worldly Avatar System Ready!");
