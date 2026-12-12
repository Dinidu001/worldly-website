
import {
  auth,
  database,
  ref,
  set,
  get,
  update,
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile
} from "./firebase.js";

// ==========================================
// WORLDLY GLOBAL VARIABLES
// ==========================================

let currentUser = null;
let authMode = "login";

const $ = (id) => document.getElementById(id);

function showToast(message) {
  const toast = $("toast");

  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("active");

  setTimeout(() => {
    toast.classList.remove("active");
  }, 3000);
}

// ==========================================
// AUTH MODAL
// ==========================================

function showAuthModal(mode = "login") {
  authMode = mode;

  const modal = $("authModal");

  if (!modal) return;

  modal.classList.add("active");

  if (mode === "signup") {
    $("modalTitle").textContent = "Create Account";
    $("modalSubtitle").textContent = "Join the Worldly community";
    $("submitBtn").textContent = "Create Account";

    if ($("nameLabel")) {
      $("nameLabel").style.display = "block";
    }

    if ($("nameInput")) {
      $("nameInput").style.display = "block";
      $("nameInput").required = true;
    }

    $("signupTab")?.classList.add("active");
    $("loginTab")?.classList.remove("active");

  } else {
    $("modalTitle").textContent = "Welcome Back";
    $("modalSubtitle").textContent = "Login to your Worldly account";
    $("submitBtn").textContent = "Login";

    if ($("nameLabel")) {
      $("nameLabel").style.display = "none";
    }

    if ($("nameInput")) {
      $("nameInput").style.display = "none";
      $("nameInput").required = false;
    }

    $("loginTab")?.classList.add("active");
    $("signupTab")?.classList.remove("active");
  }

  if ($("authMessage")) {
    $("authMessage").textContent = "";
  }
}

function closeAuthModal() {
  $("authModal")?.classList.remove("active");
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
// AUTH MESSAGE
// ==========================================

function showAuthMessage(message, isError = true) {
  const element = $("authMessage");

  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#ff7777" : "#48d6c5";
}

// ==========================================
// EMAIL LOGIN / SIGNUP
// ==========================================

$("authForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("emailInput")?.value.trim();
  const password = $("passwordInput")?.value;
  const name = $("nameInput")?.value.trim();

  if (!email || !password) {
    showAuthMessage("Please enter your email and password.");
    return;
  }

  const button = $("submitBtn");

  if (button) {
    button.disabled = true;
    button.textContent = "Please wait...";
  }

  try {
    if (authMode === "signup") {

      if (!name) {
        throw new Error("Please enter your name.");
      }

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      await set(ref(database, `users/${result.user.uid}/profile`), {
        name,
        email,
        country: "",
        bio: "",
        interests: "",
        photoURL: ""
      });

      showToast("Account created successfully!");

    } else {

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showToast("Login successful!");
    }

    closeAuthModal();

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

// ==========================================
// GOOGLE LOGIN
// ==========================================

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

// ==========================================
// LOGOUT
// ==========================================

async function logoutUser() {
  try {
    await signOut(auth);
    showToast("Logged out successfully!");

  } catch (error) {
    console.error("Logout error:", error);
    showToast("Logout failed.");
  }
}

$("logoutBtn")?.addEventListener("click", logoutUser);
$("signOutBtn")?.addEventListener("click", logoutUser);

// ==========================================
// AUTH STATE
// ==========================================

onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  const loggedIn = !!user;

  $("loginBtn")?.classList.toggle("hidden", loggedIn);
  $("signupBtn")?.classList.toggle("hidden", loggedIn);

  $("logoutBtn")?.classList.toggle("hidden", !loggedIn);
  $("signOutBtn")?.classList.toggle("hidden", !loggedIn);

  $("profileSection")?.classList.toggle("hidden", !loggedIn);

  if (loggedIn) {
    $("welcomeUser") && (
      $("welcomeUser").textContent =
        user.displayName || "Worldly User"
    );

    await loadUserProfile();
    await loadSavedAvatar();

  } else {
    closeAuthModal();
  }
});

// ==========================================
// LOGIN BUTTONS
// ==========================================

$("loginBtn")?.addEventListener("click", () => {
  showAuthModal("login");
});

$("signupBtn")?.addEventListener("click", () => {
  showAuthModal("signup");
});

$("heroJoin")?.addEventListener("click", () => {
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
// WORLDLY PROFILE SYSTEM
// ==========================================

async function loadUserProfile() {
  if (!currentUser) return;

  try {
    const snapshot = await get(
      ref(database, `users/${currentUser.uid}/profile`)
    );

    let profile = {};

    if (snapshot.exists()) {
      profile = snapshot.val();
    }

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

    if ($("profileName")) {
      $("profileName").value = name;
    }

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

  } catch (error) {
    console.error("Profile loading error:", error);
  }
}

// ==========================================
// PROFILE PHOTO PREVIEW
// ==========================================

$("profilePhotoFile")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showToast("Please select an image.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    if ($("profilePhotoPreview")) {
      $("profilePhotoPreview").src = reader.result;
    }
  };

  reader.readAsDataURL(file);

  showToast("Preview updated. Add a hosted image URL to save it permanently.");
});

// ==========================================
// SAVE PROFILE
// ==========================================

$("profileForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const profile = {
    name: $("profileName")?.value.trim() || "Worldly User",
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

    await loadUserProfile();

    $("profileMessage") && (
      $("profileMessage").textContent = "Profile saved successfully!"
    );

    showToast("Profile updated!");

  } catch (error) {
    console.error("Profile save error:", error);

    if ($("profileMessage")) {
      $("profileMessage").textContent =
        "Could not save profile: " + error.message;
    }

    showToast("Profile save failed.");
  }
});

// ==========================================
// WORLDLY AVATAR CUSTOMIZATION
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
    } else {
      const saved = localStorage.getItem(
        `worldlyAvatar_${currentUser.uid}`
      );

      if (saved) {
        Object.assign(avatarSettings, JSON.parse(saved));
      }
    }

    $("avatarName") && (
      $("avatarName").textContent = avatarSettings.name
    );

    window.dispatchEvent(
      new CustomEvent("worldly:avatar-update", {
        detail: { ...avatarSettings }
      })
    );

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

  $("avatarNameInput") && (
    $("avatarNameInput").value = avatarSettings.name
  );

  $("avatarSkin") && (
    $("avatarSkin").value = avatarSettings.skin
  );

  $("avatarHair") && (
    $("avatarHair").value = avatarSettings.hair
  );

  $("avatarOutfit") && (
    $("avatarOutfit").value = avatarSettings.outfit
  );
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

  avatarSettings.skin =
    $("avatarSkin")?.value || "medium";

  avatarSettings.hair =
    $("avatarHair")?.value || "black";

  avatarSettings.outfit =
    $("avatarOutfit")?.value || "purple";

  try {
    await set(
      ref(database, `users/${currentUser.uid}/avatar`),
      avatarSettings
    );

    localStorage.setItem(
      `worldlyAvatar_${currentUser.uid}`,
      JSON.stringify(avatarSettings)
    );

    $("avatarName") && (
      $("avatarName").textContent = avatarSettings.name
    );

    window.dispatchEvent(
      new CustomEvent("worldly:avatar-update", {
        detail: { ...avatarSettings }
      })
    );

    avatarCreator?.classList.remove("active");

    showToast("Avatar saved successfully!");

  } catch (error) {
    console.error("Avatar save error:", error);
    showToast("Could not save avatar.");
  }
});

// ==========================================
// WORLDLY BOTTLE COMPOSER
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
// THROW MESSAGE BOTTLE
// ==========================================

$("throwBottleBtn")?.addEventListener("click", async () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const message = $("bottleMessage")?.value.trim() || "";

  if (!message) {
    $("bottleStatus") && (
      $("bottleStatus").textContent = "Please write a message first."
    );
    return;
  }

  if (message.length > 250) {
    $("bottleStatus") && (
      $("bottleStatus").textContent =
        "Message must be under 250 characters."
    );
    return;
  }

  const button = $("throwBottleBtn");

  if (!button) return;

  button.disabled = true;

  $("bottleStatus") && (
    $("bottleStatus").textContent = "Preparing your bottle..."
  );

  window.dispatchEvent(
    new CustomEvent("worldly:throw-bottle", {
      detail: {
        message,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || "Worldly User"
      }
    })
  );

  $("bottleMessage").value = "";

  $("bottlePaper") && (
    $("bottlePaper").textContent = "Your message will appear here..."
  );

  $("messageCharCount") && (
    $("messageCharCount").textContent = "0/250"
  );

  $("bottleStatus") && (
    $("bottleStatus").textContent = "Your bottle is ready to travel!"
  );

  setTimeout(() => {
    bottleComposer?.classList.remove("active");

    $("bottleStatus") && (
      $("bottleStatus").textContent = ""
    );

    button.disabled = false;
  }, 1200);
});

// ==========================================
// MESSAGE MODAL
// ==========================================

$("closeMessageModal")?.addEventListener("click", () => {
  $("messageModal")?.classList.remove("active");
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
// WORLDLY APP READY
// ==========================================

console.log("Worldly App Initialized Successfully!");
