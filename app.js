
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

console.log("WORLDLY APP STARTED");

window.addEventListener("error", (event) => {
  console.error("WORLDLY ERROR:", event.message);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("FIREBASE ERROR:", event.reason);
});

const $ = (id) => document.getElementById(id);

let mode = "login";
let currentUser = null;

const modal = $("authModal");
const form = $("authForm");
const message = $("authMessage");

// TOAST
function showToast(text) {
  const toast = $("toast");

  if (!toast) {
    console.log(text);
    return;
  }

  toast.textContent = text;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// AUTH MODAL
function showModal(type = "login") {
  if (!modal) return;

  modal.classList.remove("hidden");
  setMode(type);

  if (message) message.textContent = "";
}

function closeModal() {
  modal?.classList.add("hidden");
}

function setMode(type) {
  mode = type;

  const signup = mode === "signup";

  $("loginTab")?.classList.toggle("active", !signup);
  $("signupTab")?.classList.toggle("active", signup);

  $("nameLabel")?.classList.toggle("hidden", !signup);

  const nameInput = $("nameInput");

  if (nameInput) {
    nameInput.classList.toggle("hidden", !signup);
    nameInput.required = signup;
  }

  if ($("modalTitle")) {
    $("modalTitle").textContent = signup
      ? "Create your account"
      : "Welcome back";
  }

  if ($("modalSubtitle")) {
    $("modalSubtitle").textContent = signup
      ? "Start making friends around the world."
      : "Your global friendships are waiting.";
  }

  if ($("submitBtn")) {
    $("submitBtn").textContent = signup
      ? "Create account"
      : "Log in";
  }

  if (message) message.textContent = "";
}

// NAVIGATION
$("navLogin").onclick = () => showModal("login");
$("navSignup").onclick = () => showModal("signup");
$("heroJoin").onclick = () => showModal("signup");
$("bottomJoin").onclick = () => showModal("signup");

$("loginTab").onclick = () => setMode("login");
$("signupTab").onclick = () => setMode("signup");

$("modalClose").onclick = closeModal;
$("modalBackdrop").onclick = closeModal;

// THEME
$("themeBtn").onclick = () => {
  document.body.classList.toggle("light");

  const light = document.body.classList.contains("light");

  $("themeBtn").textContent = light ? "☾" : "☀";

  localStorage.setItem(
    "worldly-theme",
    light ? "light" : "dark"
  );
};

if (localStorage.getItem("worldly-theme") === "light") {
  document.body.classList.add("light");
  $("themeBtn").textContent = "☾";
}

// FRIENDLY ERRORS
function friendlyError(code) {
  const errors = {
    "auth/email-already-in-use":
      "This email is already registered.",

    "auth/invalid-email":
      "Please enter a valid email.",

    "auth/weak-password":
      "Password must be at least 6 characters.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/popup-blocked":
      "Please allow popups for Google login.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Internet connection problem."
  };

  return errors[code] || "Something went wrong. Please try again.";
}

// EMAIL LOGIN / SIGNUP
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("emailInput").value.trim();
  const password = $("passwordInput").value;
  const name = $("nameInput").value.trim();

  if (!email || !password) {
    message.textContent = "Enter your email and password.";
    return;
  }

  if (mode === "signup" && !name) {
    message.textContent = "Please enter your name.";
    return;
  }

  const submitBtn = $("submitBtn");

  submitBtn.disabled = true;
  message.textContent = "Please wait...";

  try {
    if (mode === "signup") {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      await saveNewProfile(result.user);

      showToast("Welcome to Worldly, " + name + "!");

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showToast("Successfully logged in!");
    }

    closeModal();
    form.reset();

  } catch (error) {
    console.error("Authentication error:", error);
    message.textContent = friendlyError(error.code);

  } finally {
    submitBtn.disabled = false;
  }
});

// GOOGLE LOGIN
$("googleBtn").onclick = async () => {
  message.textContent = "Connecting to Google...";

  try {
    const result = await signInWithPopup(auth, googleProvider);

    await saveNewProfile(result.user);

    closeModal();
    showToast("Google login successful!");

  } catch (error) {
    console.error("Google login error:", error);
    message.textContent = friendlyError(error.code);
  }
};

// CREATE DEFAULT PROFILE
async function saveNewProfile(user) {
  const profileRef = ref(database, "users/" + user.uid);
  const snapshot = await get(profileRef);

  if (!snapshot.exists()) {
    await set(profileRef, {
      name: user.displayName || "",
      email: user.email || "",
      photoURL: user.photoURL || "",
      country: "",
      bio: "",
      interests: "",
      createdAt: Date.now()
    });
  }
}

// LOAD PROFILE
async function loadProfile(user) {
  const profileRef = ref(database, "users/" + user.uid);
  const snapshot = await get(profileRef);

  let profile;

  if (snapshot.exists()) {
    profile = snapshot.val();
  } else {
    profile = {
      name: user.displayName || "",
      email: user.email || "",
      photoURL: user.photoURL || "",
      country: "",
      bio: "",
      interests: ""
    };

    await set(profileRef, profile);
  }

  $("profileName").value = profile.name || user.displayName || "";
  $("profilePhotoURL").value = profile.photoURL || "";
  $("profileCountry").value = profile.country || "";
  $("profileBio").value = profile.bio || "";
  $("profileInterests").value = profile.interests || "";

  displayProfile(profile);
}

// DISPLAY PROFILE
function displayProfile(profile) {
  $("profileDisplayName").textContent =
    profile.name || "Your Name";

  $("profileDisplayCountry").textContent =
    profile.country || "Add your country";

  $("profileDisplayBio").textContent =
    profile.bio || "Tell the world about yourself.";

  $("profileDisplayInterests").textContent =
    profile.interests || "Add your interests";

  const photo = $("profilePhoto");

  photo.src =
    profile.photoURL ||
    "https://placehold.co/150x150?text=Profile";

  photo.onerror = () => {
    photo.src = "https://placehold.co/150x150?text=Profile";
  };
}

// SAVE PROFILE
$("profileForm").addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showToast("Please log in first.");
    return;
  }

  const name = $("profileName").value.trim();
  const photoURL = $("profilePhotoURL").value.trim();
  const country = $("profileCountry").value.trim();
  const bio = $("profileBio").value.trim();
  const interests = $("profileInterests").value.trim();

  if (!name) {
    showToast("Please enter your name.");
    return;
  }

  if (photoURL) {
    try {
      const parsedURL = new URL(photoURL);

      if (
        parsedURL.protocol !== "https:" &&
        parsedURL.protocol !== "http:"
      ) {
        throw new Error("Invalid image URL");
      }
    } catch {
      showToast("Please enter a valid photo URL.");
      return;
    }
  }

  const saveBtn = $("saveProfileBtn");
  const profileMessage = $("profileMessage");

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  try {
    const profile = {
      name,
      photoURL,
      country,
      bio,
      interests,
      email: currentUser.email || ""
    };

    await set(
      ref(database, "users/" + currentUser.uid),
      profile
    );

    await updateProfile(currentUser, {
      displayName: name,
      photoURL: photoURL || null
    });

    displayProfile(profile);

    $("userNameDisplay").textContent = "👤 " + name;

    if (profileMessage) {
      profileMessage.textContent = "Profile saved successfully!";
    }

    showToast("Profile saved successfully!");

  } catch (error) {
    console.error("Profile save error:", error);

    if (profileMessage) {
      profileMessage.textContent =
        "Could not save profile. Please try again.";
    }

    showToast("Profile save failed.");

  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Profile";
  }
});

// OPEN MY PROFILE
function openMyProfile() {
  if (!currentUser) {
    showModal("login");
    return;
  }

  $("profileSection").classList.remove("hidden");

  $("profileSection").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  loadProfile(currentUser).catch((error) => {
    console.error("Profile loading error:", error);
    showToast("Could not load your profile.");
  });
}

// HIDE PROFILE WHEN VISITING OTHER SECTIONS
function hideMyProfile() {
  $("profileSection").classList.add("hidden");
}

// DISCOVER, ABOUT AND HOME NAVIGATION
document.querySelectorAll(
  'a[href="#discover"], a[href="#about"], a.brand[href="#"]'
).forEach((link) => {
  link.addEventListener("click", () => {
    hideMyProfile();
  });
});

// USER INTERFACE
function updateUserInterface(user) {
  const userNameDisplay = $("userNameDisplay");

  if (user) {
    currentUser = user;

    const displayName =
      user.displayName || user.email || "Worldly User";

    userNameDisplay.textContent = "👤 " + displayName;
    userNameDisplay.classList.remove("hidden");

    $("navLogin").textContent = "My Profile";
    $("navLogin").onclick = openMyProfile;

    $("navSignup").textContent = "Log out";

    $("navSignup").onclick = async () => {
      try {
        await signOut(auth);
        showToast("You have logged out!");

      } catch (error) {
        console.error("Logout error:", error);
        showToast("Logout failed.");
      }
    };

    loadProfile(user).catch((error) => {
      console.error("Profile loading error:", error);
    });

  } else {
    currentUser = null;

    userNameDisplay.textContent = "";
    userNameDisplay.classList.add("hidden");

    $("profileSection").classList.add("hidden");

    $("navLogin").textContent = "Log in";
    $("navLogin").onclick = () => showModal("login");

    $("navSignup").textContent = "Join Worldly ↗";
    $("navSignup").onclick = () => showModal("signup");
  }
}

// AUTH STATE
onAuthStateChanged(auth, (user) => {
  updateUserInterface(user);
});

console.log("WORLDLY APP READY");
