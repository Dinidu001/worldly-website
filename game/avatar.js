
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ==================================
// WORLDLY AVATAR SYSTEM
// ==================================

export function createAvatar(scene, options = {}) {
  const avatar = new THREE.Group();

  const skinColors = {
    light: "#f5c9a5",
    medium: "#c98b65",
    tan: "#a96c48",
    dark: "#70452f"
  };

  const hairColors = {
    black: "#211b22",
    brown: "#59351f",
    blonde: "#e4bd62",
    red: "#9e392d"
  };

  const outfitColors = {
    purple: "#9065ff",
    blue: "#397ce5",
    green: "#35a878",
    red: "#e34e63",
    black: "#292b3c"
  };

  const skin = new THREE.MeshStandardMaterial({
    color: skinColors[options.skin] || skinColors.medium,
    roughness: 0.8
  });

  const hair = new THREE.MeshStandardMaterial({
    color: hairColors[options.hair] || hairColors.black,
    roughness: 0.9
  });

  const outfit = new THREE.MeshStandardMaterial({
    color: outfitColors[options.outfit] || outfitColors.purple,
    roughness: 0.8
  });

  const dark = new THREE.MeshStandardMaterial({
    color: "#24202b"
  });

  const white = new THREE.MeshStandardMaterial({
    color: "#ffffff"
  });

  // BODY
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.55, 5, 12),
    outfit
  );

  body.position.y = 1.05;
  avatar.add(body);

  // HEAD
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 24, 24),
    skin
  );

  head.position.y = 1.85;
  avatar.add(head);

  // HAIR
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.325,
      24,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.55
    ),
    hair
  );

  hairTop.position.y = 1.91;
  avatar.add(hairTop);

  // EYES
  for (const x of [-0.105, 0.105]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      white
    );

    eye.position.set(x, 1.88, 0.275);
    avatar.add(eye);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      dark
    );

    pupil.position.set(x, 1.88, 0.305);
    avatar.add(pupil);
  }

  // LEGS
  const leftLeg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.105, 0.42, 4, 8),
    outfit
  );

  const rightLeg = leftLeg.clone();

  leftLeg.position.set(-0.13, 0.38, 0);
  rightLeg.position.set(0.13, 0.38, 0);

  avatar.add(leftLeg, rightLeg);

  // ARMS
  const leftArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.38, 4, 8),
    skin
  );

  const rightArm = leftArm.clone();

  leftArm.position.set(-0.39, 1.12, 0);
  rightArm.position.set(0.39, 1.12, 0);

  leftArm.rotation.z = 0.18;
  rightArm.rotation.z = -0.18;

  avatar.add(leftArm, rightArm);

  // HANDS
  for (const x of [-0.39, 0.39]) {
    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 12),
      skin
    );

    hand.position.set(x, 0.83, 0);
    avatar.add(hand);
  }

  // SHOES
  const shoeMaterial = new THREE.MeshStandardMaterial({
    color: "#242432"
  });

  for (const x of [-0.13, 0.13]) {
    const shoe = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      shoeMaterial
    );

    shoe.scale.set(1, 0.55, 1.5);
    shoe.position.set(x, 0.09, 0.07);
    avatar.add(shoe);
  }

  avatar.userData = {
    body,
    head,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    skin,
    hair,
    outfit,
    skinColors,
    hairColors,
    outfitColors
  };

  avatar.scale.setScalar(0.85);

  scene.add(avatar);

  return avatar;
}

// ==================================
// CHANGE AVATAR APPEARANCE
// ==================================

export function updateAvatarAppearance(avatar, options = {}) {
  if (!avatar || !avatar.userData) return;

  const data = avatar.userData;

  if (options.skin && data.skinColors[options.skin]) {
    data.skin.color.set(data.skinColors[options.skin]);
  }

  if (options.hair && data.hairColors[options.hair]) {
    data.hair.color.set(data.hairColors[options.hair]);
  }

  if (options.outfit && data.outfitColors[options.outfit]) {
    data.outfit.color.set(data.outfitColors[options.outfit]);
  }
}

// ==================================
// AVATAR ANIMATION
// ==================================

export function animateAvatar(avatar, moving = false, time = 0) {
  if (!avatar || !avatar.userData) return;

  const data = avatar.userData;

  if (moving) {
    data.leftLeg.rotation.x = Math.sin(time * 7) * 0.55;
    data.rightLeg.rotation.x = -Math.sin(time * 7) * 0.55;

    data.leftArm.rotation.x = -Math.sin(time * 7) * 0.35;
    data.rightArm.rotation.x = Math.sin(time * 7) * 0.35;

    data.body.position.y = 1.05 + Math.abs(Math.sin(time * 7)) * 0.06;
  } else {
    data.leftLeg.rotation.x = 0;
    data.rightLeg.rotation.x = 0;

    data.leftArm.rotation.x = 0;
    data.rightArm.rotation.x = 0;

    data.body.position.y = 1.05 + Math.sin(time * 2) * 0.025;
  }
}
