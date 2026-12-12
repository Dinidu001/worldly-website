
import {
  auth,
  database,
  ref,
  set,
  get,
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "./firebase.js";

const $ = (id) => document.getElementById(id);

let currentUser = null;

// ------------------------------
// UI HELPERS
// ------------------------------

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function showAuthModal(mode = "login") {
  $("authModal")?.classList.add("active");
  setAuthMode(mode);
}

function closeAuthModal() {
  $("authModal")?.classList.remove("active");
}

function setAuthMode(mode) {
  const signup = mode === "signup";

  $("modalTitle").textContent = signup ? "Create Account" : "Welcome Back";
  $("modalSubtitle").textContent = signup
    ? "Join Worldly and meet new friends."
    : "Login to continue your journey.";

  $("nameLabel").style.display = signup ? "block" : "none";
  $("nameInput").required = signup;
  $("nameInput").style.display = signup ? "block" : "none";

  $("loginTab")?.classList.toggle("active", !signup);
  $("signupTab")?.classList.toggle("active", signup);

  $("submitBtn").textContent = signup ? "Create Account" : "Login";
  $("authMessage").textContent = "";
}

// ------------------------------
// AUTH MODAL EVENTS
// ------------------------------

$("navLogin")?.addEventListener("click", () => showAuthModal("login"));
$("navSignup")?.addEventListener("click", () => showAuthModal("signup"));

$("modalClose")?.addEventListener("click", closeAuthModal);
$("loginTab")?.addEventListener("click", () => setAuthMode("login"));
$("signupTab")?.addEventListener("click", () => setAuthMode("signup"));

$("authModal")?.addEventListener("click", (event) => {
  if (event.target === $("authModal")) closeAuthModal();
});

// ------------------------------
// EMAIL LOGIN / SIGNUP
// ------------------------------

$("authForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = $("nameInput").value.trim();
  const email = $("emailInput").value.trim();
  const password = $("passwordInput").value;
  const isSignup = $("signupTab")?.classList.contains("active");

  const button = $("submitBtn");
  const message = $("authMessage");

  button.disabled = true;
  button.textContent = "Please wait...";
  message.textContent = "";

  try {
    if (isSignup) {
      if (name.length < 2) {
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
        photoURL: "",
        country: "",
        bio: "",
        interests: "",
        createdAt: Date.now()
      });

      showToast("Account created successfully!");
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      showToast("Welcome back!");
    }

    $("authForm").reset();
    closeAuthModal();

  } catch (error) {
    message.textContent = getFriendlyError(error);
  } finally {
    button.disabled = false;
    button.textContent = isSignup ? "Create Account" : "Login";
  }
});

// ------------------------------
// GOOGLE LOGIN
// ------------------------------

$("googleBtn")?.addEventListener("click", async () => {
  const button = $("googleBtn");
  const message = $("authMessage");

  button.disabled = true;
  message.textContent = "";

  try {
    await signInWithPopup(auth, googleProvider);
    closeAuthModal();
    showToast("Google login successful!");
  } catch (error) {
    message.textContent = getFriendlyError(error);
  } finally {
    button.disabled = false;
  }
});

// ------------------------------
// FRIENDLY ERROR MESSAGES
// ------------------------------

function getFriendlyError(error) {
  const errors = {
    "auth/email-already-in-use": "This email is already registered.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must contain at least 6 characters.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/user-not-found": "Account not found.",
    "auth/wrong-password": "Incorrect password.",
    "auth/popup-closed-by-user": "Google login was cancelled.",
    "auth/network-request-failed": "Network error. Please try again."
  };

  return errors[error.code] || error.message || "Something went wrong.";
}

// ------------------------------
// AUTH STATE
// ------------------------------

onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  if (user) {
    $("userNameDisplay").textContent =
      user.displayName || user.email?.split("@")[0] || "Worldly User";

    $("navLogin")?.classList.add("hidden");
    $("navSignup")?.classList.add("hidden");
    $("logoutBtn")?.classList.remove("hidden");

    await loadProfile();

  } else {
    $("userNameDisplay").textContent = "Guest";

    $("navLogin")?.classList.remove("hidden");
    $("navSignup")?.classList.remove("hidden");
    $("logoutBtn")?.classList.add("hidden");

    $("profileSection")?.classList.add("hidden");
  }

  updateConnectionStatus(user);
});

// ------------------------------
// LOGOUT
// ------------------------------

$("logoutBtn")?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    showToast("You have logged out.");
  } catch (error) {
    showToast(getFriendlyError(error));
  }
});

// ------------------------------
// PROFILE SECTION
// ------------------------------

$("closeProfileBtn")?.addEventListener("click", () => {
  $("profileSection")?.classList.add("hidden");
});

$("profileDisplayName")?.addEventListener("click", () => {
  openProfile();
});

async function openProfile() {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  $("profileSection")?.classList.remove("hidden");
  await loadProfile();
}

async function loadProfile() {
  if (!currentUser) return;

  try {
    const snapshot = await get(
      ref(database, `users/${currentUser.uid}/profile`)
    );

    if (!snapshot.exists()) return;

    const profile = snapshot.val();

    $("profileName").value = profile.name || "";
    $("profilePhotoURL").value = profile.photoURL || "";
    $("profileCountry").value = profile.country || "";
    $("profileBio").value = profile.bio || "";
    $("profileInterests").value = profile.interests || "";

    $("profileDisplayName").textContent =
      profile.name || currentUser.displayName || "Worldly User";

    $("profileDisplayCountry").textContent =
      profile.country || "Your country";

    $("profileDisplayBio").textContent =
      profile.bio || "Tell the world about yourself.";

    const photo = $("profilePhoto");

    if (photo) {
      if (profile.photoURL) {
        photo.src = profile.photoURL;
        photo.style.display = "block";
      } else {
        photo.removeAttribute("src");
      }
    }

  } catch (error) {
    console.error("Profile loading error:", error);
    showToast("Could not load your profile.");
  }
}

// ------------------------------
// SAVE PROFILE
// ------------------------------

$("profileForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const name = $("profileName").value.trim();
  const photoURL = $("profilePhotoURL").value.trim();
  const country = $("profileCountry").value.trim();
  const bio = $("profileBio").value.trim();
  const interests = $("profileInterests").value.trim();

  const message = $("profileMessage");

  if (name.length < 2) {
    message.textContent = "Please enter a valid name.";
    return;
  }

  try {
    message.textContent = "Saving profile...";

    await set(ref(database, `users/${currentUser.uid}/profile`), {
      name,
      photoURL,
      country,
      bio,
      interests,
      updatedAt: Date.now()
    });

    await updateProfile(currentUser, {
      displayName: name,
      photoURL: photoURL || null
    });

    await loadProfile();

    message.textContent = "Profile saved successfully!";
    showToast("Your profile has been updated!");

  } catch (error) {
    console.error("Profile save error:", error);
    message.textContent = getFriendlyError(error);
  }
});

// ------------------------------
// PROFILE PHOTO PREVIEW
// ------------------------------

$("profilePhotoURL")?.addEventListener("input", () => {
  const url = $("profilePhotoURL").value.trim();
  const photo = $("profilePhoto");

  if (!photo) return;

  if (url) {
    photo.src = url;
  } else {
    photo.removeAttribute("src");
  }
});

$("profilePhoto")?.addEventListener("error", () => {
  $("profilePhoto").removeAttribute("src");
});

// ------------------------------
// CONNECTION STATUS
// ------------------------------

function updateConnectionStatus(user) {
  const status = $("connectionStatus");
  if (!status) return;

  if (user) {
    status.textContent = "Connected to Worldly";
    status.classList.add("connected");
  } else {
    status.textContent = "Welcome to Worldly";
    status.classList.remove("connected");
  }
}

// ------------------------------
// INITIAL SETUP
// ------------------------------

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

$("avatarCustomizeBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  $("avatarCreator")?.classList.remove("hidden");
});

console.log("Worldly app initialized successfully!");
