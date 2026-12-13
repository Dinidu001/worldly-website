
import {
  auth,
  database,
  ref,
  set,
  get,
  update,
  push,
  onValue,
  runTransaction,
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile
} from "./firebase.js";

// ==========================================
// WORLDLY GLOBAL SYSTEM
// ==========================================

let currentUser = null;
let authMode = "login";
let allBottles = {};
let selectedBottle = null;
let stopBottleListener = null;
let claimingBottle = false;

const $ = (id) => document.getElementById(id);

function findElement(...ids) {
  return ids.map($).find(Boolean) || null;
}

function showToast(message) {
  const toast = $("toast");

  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("active", "show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("active", "show");
  }, 3000);
}

function showAuthMessage(message, isError = true) {
  const element = $("authMessage");
  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#ff7777" : "#48d6c5";
}

// ==========================================
// AUTH MODAL
// ==========================================

function showAuthModal(mode = "login") {
  authMode = mode;

  const modal = $("authModal");
  if (!modal) return;

  modal.classList.remove("hidden");
  modal.classList.add("active");

  const signup = mode === "signup";

  if ($("modalTitle")) {
    $("modalTitle").textContent =
      signup ? "Create Account" : "Welcome Back";
  }

  if ($("modalSubtitle")) {
    $("modalSubtitle").textContent =
      signup
        ? "Join the Worldly community"
        : "Login to your Worldly account";
  }

  if ($("submitBtn")) {
    $("submitBtn").textContent =
      signup ? "Create Account" : "Login";
  }

  if ($("nameLabel")) {
    $("nameLabel").style.display = signup ? "block" : "none";
  }

  if ($("nameInput")) {
    $("nameInput").style.display = signup ? "block" : "none";
    $("nameInput").required = signup;
  }

  $("signupTab")?.classList.toggle("active", signup);
  $("loginTab")?.classList.toggle("active", !signup);

  if ($("authMessage")) $("authMessage").textContent = "";
}

function closeAuthModal() {
  const modal = $("authModal");
  if (!modal) return;

  modal.classList.remove("active");
  modal.classList.add("hidden");
}

$("modalClose")?.addEventListener("click", closeAuthModal);
$("modalBackdrop")?.addEventListener("click", closeAuthModal);

$("loginTab")?.addEventListener("click", () => {
  showAuthModal("login");
});

$("signupTab")?.addEventListener("click", () => {
  showAuthModal("signup");
});

// ==========================================
// PUBLIC PROFILE SYNC
// ==========================================

async function syncPublicProfile(profile = {}, avatar = {}) {
  if (!currentUser) return;

  const publicData = {
    name:
      profile.name ||
      currentUser.displayName ||
      "Worldly User",

    photoURL:
      profile.photoURL ||
      currentUser.photoURL ||
      "",

    country: profile.country || "",
    bio: profile.bio || "",
    interests: profile.interests || "",

    avatar: {
      name: avatar.name || "Worldly User",
      skin: avatar.skin || "medium",
      hair: avatar.hair || "black",
      outfit: avatar.outfit || "purple"
    },

    updatedAt: Date.now()
  };

  await set(
    ref(database, `publicProfiles/${currentUser.uid}`),
    publicData
  );
}

// ==========================================
// AUTHENTICATION
// ==========================================

$("authForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("emailInput")?.value.trim();
  const password = $("passwordInput")?.value;
  const name = $("nameInput")?.value.trim();

  const button = $("submitBtn");

  if (!email || !password) {
    showAuthMessage("Please enter your email and password.");
    return;
  }

  if (authMode === "signup" && !name) {
    showAuthMessage("Please enter your name.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Please wait...";
  }

  try {
    if (authMode === "signup") {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      const profile = {
        name,
        email,
        country: "",
        bio: "",
        interests: "",
        photoURL: ""
      };

      await set(
        ref(database, `users/${result.user.uid}/profile`),
        profile
      );

      await syncPublicProfile(profile);
    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    }

    closeAuthModal();
    showToast("Welcome to Worldly!");
  } catch (error) {
    console.error("Authentication error:", error);
    showAuthMessage(error.message);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent =
        authMode === "signup" ? "Create Account" : "Login";
    }
  }
});

$("googleBtn")?.addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, googleProvider);
    closeAuthModal();
    showToast("Google login successful!");
  } catch (error) {
    console.error("Google login error:", error);
    showAuthMessage(error.message);
  }
});

async function logoutUser() {
  try {
    await signOut(auth);
    showToast("Logged out successfully!");
  } catch (error) {
    console.error(error);
    showToast("Logout failed.");
  }
}

$("logoutBtn")?.addEventListener("click", logoutUser);
$("signOutBtn")?.addEventListener("click", logoutUser);

findElement("loginBtn", "navLogin")?.addEventListener(
  "click",
  () => showAuthModal("login")
);

findElement("signupBtn", "navSignup")?.addEventListener(
  "click",
  () => showAuthModal("signup")
);

$("heroJoin")?.addEventListener("click", () => {
  showAuthModal("signup");
});

$("bottomJoin")?.addEventListener("click", () => {
  showAuthModal("signup");
});

$("enterIslandBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  $("islandGame")?.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
});

// ==========================================
// PROFILE SYSTEM
// ==========================================

async function loadUserProfile() {
  if (!currentUser) return;

  try {
    const snapshot = await get(
      ref(database, `users/${currentUser.uid}/profile`)
    );

    const profile = snapshot.exists()
      ? snapshot.val()
      : {};

    const name =
      profile.name ||
      currentUser.displayName ||
      "Worldly User";

    if ($("profileDisplayName")) {
      $("profileDisplayName").textContent = name;
    }

    if ($("profileDisplayCountry")) {
      $("profileDisplayCountry").textContent =
        profile.country || "Country not set";
    }

    if ($("profileDisplayBio")) {
      $("profileDisplayBio").textContent =
        profile.bio || "No bio added yet.";
    }

    if ($("profileDisplayInterests")) {
      $("profileDisplayInterests").textContent =
        profile.interests || "No interests added yet.";
    }

    if ($("profileName")) $("profileName").value = name;

    if ($("profileCountry")) {
      $("profileCountry").value = profile.country || "";
    }

    if ($("profileBio")) {
      $("profileBio").value = profile.bio || "";
    }

    if ($("profileInterests")) {
      $("profileInterests").value = profile.interests || "";
    }

    if ($("profilePhotoURL")) {
      $("profilePhotoURL").value = profile.photoURL || "";
    }

    const photo = profile.photoURL || currentUser.photoURL;

    if (photo && $("profilePhoto")) {
      $("profilePhoto").src = photo;
    }

    await syncPublicProfile(profile, avatarSettings);
  } catch (error) {
    console.error("Profile loading error:", error);
  }
}

// Profile photo preview
$("profilePhotoFile")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Please select an image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    showToast("Image must be smaller than 5 MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    if ($("profilePhotoPreview")) {
      $("profilePhotoPreview").src = reader.result;
    }
  };

  reader.readAsDataURL(file);

  showToast("Photo preview updated. Save a hosted photo URL to publish it.");
});

$("profileForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const profile = {
    name: $("profileName")?.value.trim() || "Worldly User",
    email: currentUser.email || "",
    country: $("profileCountry")?.value.trim() || "",
    bio: $("profileBio")?.value.trim() || "",
    interests: $("profileInterests")?.value.trim() || "",
    photoURL: $("profilePhotoURL")?.value.trim() || ""
  };

  try {
    await update(
      ref(database, `users/${currentUser.uid}/profile`),
      profile
    );

    if (profile.name !== currentUser.displayName) {
      await updateProfile(currentUser, {
        displayName: profile.name
      });
    }

    await syncPublicProfile(profile, avatarSettings);
    await loadUserProfile();

    if ($("profileMessage")) {
      $("profileMessage").textContent =
        "Profile saved successfully!";
    }

    showToast("Profile updated!");
  } catch (error) {
    console.error("Profile save error:", error);

    if ($("profileMessage")) {
      $("profileMessage").textContent =
        "Could not save: " + error.message;
    }
  }
});

// ==========================================
// AVATAR SYSTEM
// ==========================================

const avatarCreator = $("avatarCreator");

const avatarSettings = {
  name: "Worldly User",
  skin: "medium",
  hair: "black",
  outfit: "purple"
};

async function loadSavedAvatar() {
  if (!currentUser) return;

  try {
    const snapshot = await get(
      ref(database, `users/${currentUser.uid}/avatar`)
    );

    if (snapshot.exists()) {
      Object.assign(avatarSettings, snapshot.val());
    }

    if ($("avatarName")) {
      $("avatarName").textContent = avatarSettings.name;
    }

    window.dispatchEvent(
      new CustomEvent("worldly:avatar-update", {
        detail: { ...avatarSettings }
      })
    );

    await syncPublicProfile({}, avatarSettings);
  } catch (error) {
    console.error("Avatar loading error:", error);
  }
}

function openAvatarCreator() {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  avatarCreator?.classList.add("active");

  if ($("avatarNameInput")) {
    $("avatarNameInput").value = avatarSettings.name;
  }

  if ($("avatarSkin")) {
    $("avatarSkin").value = avatarSettings.skin;
  }

  if ($("avatarHair")) {
    $("avatarHair").value = avatarSettings.hair;
  }

  if ($("avatarOutfit")) {
    $("avatarOutfit").value = avatarSettings.outfit;
  }
}

$("avatarCustomizeBtn")?.addEventListener(
  "click",
  openAvatarCreator
);

$("closeAvatarCreator")?.addEventListener("click", () => {
  avatarCreator?.classList.remove("active");
});

$("saveAvatarBtn")?.addEventListener("click", async () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  avatarSettings.name =
    $("avatarNameInput")?.value.trim() || "Worldly User";

  avatarSettings.skin = $("avatarSkin")?.value || "medium";
  avatarSettings.hair = $("avatarHair")?.value || "black";
  avatarSettings.outfit = $("avatarOutfit")?.value || "purple";

  try {
    await set(
      ref(database, `users/${currentUser.uid}/avatar`),
      avatarSettings
    );

    await syncPublicProfile({}, avatarSettings);

    if ($("avatarName")) {
      $("avatarName").textContent = avatarSettings.name;
    }

    window.dispatchEvent(
      new CustomEvent("worldly:avatar-update", {
        detail: { ...avatarSettings }
      })
    );

    avatarCreator?.classList.remove("active");
    showToast("Avatar saved!");
  } catch (error) {
    console.error("Avatar save error:", error);
    showToast("Could not save avatar: " + error.message);
  }
});

// ==========================================
// BOTTLE SYSTEM
// ==========================================

function updateBottleCount(count) {
  if ($("bottleCount")) {
    $("bottleCount").textContent = String(count);
  }
}

function startBottleListener() {
  if (stopBottleListener) {
    stopBottleListener();
  }

  stopBottleListener = onValue(
    ref(database, "bottles"),
    (snapshot) => {
      allBottles = snapshot.exists()
        ? snapshot.val()
        : {};

      const availableBottles = Object.entries(allBottles)
        .filter(([id, bottle]) =>
          bottle &&
          bottle.status === "available" &&
          bottle.senderId !== currentUser?.uid
        )
        .map(([id, bottle]) => ({
          id,
          ...bottle
        }));

      updateBottleCount(availableBottles.length);

      window.dispatchEvent(
        new CustomEvent("worldly:bottles-update", {
          detail: availableBottles
        })
      );

      renderBottleInbox(availableBottles);
    },
    (error) => {
      console.error("Bottle listener error:", error);
      showToast("Could not load bottles. Check Firebase Rules.");
    }
  );
}

// ==========================================
// BOTTLE INBOX
// ==========================================

function renderBottleInbox(bottles) {
  const container = $("foundBottles");
  if (!container) return;

  container.replaceChildren();

  if (!bottles.length) {
    const empty = document.createElement("p");
    empty.className = "empty-bottles";
    empty.textContent =
      "The ocean is quiet. No new bottles have arrived yet.";

    container.appendChild(empty);
    return;
  }

  bottles.forEach((bottle) => {
    const card = document.createElement("div");
    card.className = "found-bottle-card";

    const title = document.createElement("h3");
    title.textContent = "A message in a bottle";

    const sender = document.createElement("p");
    sender.textContent =
      `From: ${bottle.senderName || "A Worldly traveler"}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Claim Bottle";

    button.addEventListener("click", () => {
      claimBottle(bottle.id);
    });

    card.append(title, sender, button);
    container.appendChild(card);
  });
}

// ==========================================
// CLAIM BOTTLE
// ==========================================

async function claimBottle(bottleId) {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  if (claimingBottle) return;

  claimingBottle = true;

  try {
    const bottleRef = ref(
      database,
      `bottles/${bottleId}`
    );

    const result = await runTransaction(
      bottleRef,
      (bottle) => {
        if (!bottle) return;

        if (bottle.status !== "available") return;

        if (bottle.senderId === currentUser.uid) return;

        bottle.status = "claimed";
        bottle.claimedBy = currentUser.uid;
        bottle.claimedByName =
          currentUser.displayName || "Worldly User";
        bottle.claimedAt = Date.now();

        return bottle;
      }
    );

    if (!result.committed) {
      showToast("This bottle has already been claimed.");
      return;
    }

    const claimedData = result.snapshot.val();

    const messageSnapshot = await get(
      ref(database, `bottleMessages/${bottleId}`)
    );

    if (!messageSnapshot.exists()) {
      throw new Error(
        "Message not found. Check message permissions."
      );
    }

    const privateData = messageSnapshot.val();

    selectedBottle = {
      id: bottleId,
      ...claimedData,
      message: privateData.message || ""
    };

    openFoundMessage(selectedBottle);
    showToast("You found a message!");
  } catch (error) {
    console.error("Bottle claim error:", error);
    showToast("Could not claim bottle: " + error.message);
  } finally {
    claimingBottle = false;
  }
}

window.addEventListener(
  "worldly:bottle-selected",
  (event) => {
    const bottleId = event.detail?.bottleId;
    if (bottleId) claimBottle(bottleId);
  }
);

// ==========================================
// FOUND MESSAGE
// ==========================================

function openFoundMessage(bottle) {
  selectedBottle = bottle;

  if ($("foundMessageText")) {
    $("foundMessageText").textContent =
      bottle.message || "This bottle contains an empty message.";
  }

  $("messageModal")?.classList.add("active");
}

$("closeMessageModal")?.addEventListener("click", () => {
  $("messageModal")?.classList.remove("active");
});

// ==========================================
// BOTTLE COMPOSER
// ==========================================

const bottleComposer = $("bottleComposer");

$("writeBottleBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  bottleComposer?.classList.add("active");
  $("bottleMessage")?.focus();
});

$("closeBottleComposer")?.addEventListener("click", () => {
  bottleComposer?.classList.remove("active");
});

$("bottleMessage")?.addEventListener("input", () => {
  const message = $("bottleMessage").value;

  if ($("bottlePaper")) {
    $("bottlePaper").textContent =
      message || "Your message will appear here...";
  }

  if ($("messageCharCount")) {
    $("messageCharCount").textContent =
      `${message.length}/250`;
  }
});

// ==========================================
// THROW BOTTLE
// ==========================================

$("throwBottleBtn")?.addEventListener("click", async () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const message = $("bottleMessage")?.value.trim() || "";

  if (!message) {
    if ($("bottleStatus")) {
      $("bottleStatus").textContent =
        "Please write a message first.";
    }
    return;
  }

  if (message.length > 250) {
    if ($("bottleStatus")) {
      $("bottleStatus").textContent =
        "Message must be under 250 characters.";
    }
    return;
  }

  const button = $("throwBottleBtn");
  if (!button) return;

  button.disabled = true;

  if ($("bottleStatus")) {
    $("bottleStatus").textContent =
      "Sending your bottle into the ocean...";
  }

  try {
    const newBottleRef = push(ref(database, "bottles"));
    const bottleId = newBottleRef.key;

    if (!bottleId) {
      throw new Error("Could not create a bottle ID.");
    }

    const senderName =
      currentUser.displayName || "Worldly User";

    const publicMetadata = {
      senderId: currentUser.uid,
      senderName,
      createdAt: Date.now(),
      status: "available",
      claimedBy: null,
      claimedByName: null,
      claimedAt: null
    };

    const privateMessage = {
      message,
      senderId: currentUser.uid
    };

    const updates = {};

    updates[`bottles/${bottleId}`] = publicMetadata;
    updates[`bottleMessages/${bottleId}`] = privateMessage;

    await update(ref(database), updates);

    window.dispatchEvent(
      new CustomEvent("worldly:throw-bottle", {
        detail: {
          message,
          senderId: currentUser.uid,
          senderName
        }
      })
    );

    if ($("bottleMessage")) {
      $("bottleMessage").value = "";
    }

    if ($("bottlePaper")) {
      $("bottlePaper").textContent =
        "Your message will appear here...";
    }

    if ($("messageCharCount")) {
      $("messageCharCount").textContent = "0/250";
    }

    if ($("bottleStatus")) {
      $("bottleStatus").textContent =
        "Your bottle is travelling across the ocean!";
    }

    showToast("Your bottle has been sent!");

    setTimeout(() => {
      bottleComposer?.classList.remove("active");

      if ($("bottleStatus")) {
        $("bottleStatus").textContent = "";
      }
    }, 1500);
  } catch (error) {
    console.error("Bottle sending error:", error);

    if ($("bottleStatus")) {
      $("bottleStatus").textContent =
        "Bottle could not be sent: " + error.message;
    }

    showToast("Bottle sending failed.");
  } finally {
    button.disabled = false;
  }
});

// ==========================================
// AUTH STATE
// ==========================================

onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  const loggedIn = !!user;

  findElement("loginBtn", "navLogin")
    ?.classList.toggle("hidden", loggedIn);

  findElement("signupBtn", "navSignup")
    ?.classList.toggle("hidden", loggedIn);

  $("logoutBtn")?.classList.toggle("hidden", !loggedIn);
  $("signOutBtn")?.classList.toggle("hidden", !loggedIn);
  $("profileSection")?.classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    if ($("welcomeUser")) {
      $("welcomeUser").textContent =
        user.displayName || "Worldly User";
    }

    await loadUserProfile();
    await loadSavedAvatar();

    startBottleListener();
  } else {
    if (stopBottleListener) {
      stopBottleListener();
      stopBottleListener = null;
    }

    allBottles = {};
    selectedBottle = null;

    updateBottleCount(0);
    renderBottleInbox([]);

    window.dispatchEvent(
      new CustomEvent("worldly:bottles-update", {
        detail: []
      })
    );

    closeAuthModal();
  }
});

// ==========================================
// NAVIGATION
// ==========================================

document.querySelectorAll("[data-scroll]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = $(button.dataset.scroll);

    target?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

// ==========================================
// WORLDLY READY
// ==========================================

console.log("Worldly Secure System Initialized!");
