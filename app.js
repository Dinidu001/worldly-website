
import {
  auth,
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

// HTML ELEMENT SELECTOR
const $ = (id) => document.getElementById(id);

let mode = "login";

const modal = $("authModal");
const form = $("authForm");
const message = $("authMessage");

// OPEN LOGIN / SIGNUP
function showModal(type = "login") {
  if (!modal) return;

  modal.classList.remove("hidden");
  setMode(type);

  if (message) message.textContent = "";
}

// CLOSE MODAL
function closeModal() {
  modal?.classList.add("hidden");
}

// LOGIN / SIGNUP MODE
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

// TOAST NOTIFICATION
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

// NAVIGATION BUTTONS
$("navLogin").onclick = () => showModal("login");
$("navSignup").onclick = () => showModal("signup");
$("heroJoin").onclick = () => showModal("signup");
$("bottomJoin").onclick = () => showModal("signup");

// LOGIN / SIGNUP TABS
$("loginTab").onclick = () => setMode("login");
$("signupTab").onclick = () => setMode("signup");

// CLOSE MODAL
$("modalClose").onclick = closeModal;
$("modalBackdrop").onclick = closeModal;

// THEME BUTTON
$("themeBtn").onclick = () => {
  document.body.classList.toggle("light");

  const light = document.body.classList.contains("light");

  $("themeBtn").textContent = light ? "☾" : "☀";

  localStorage.setItem(
    "worldly-theme",
    light ? "light" : "dark"
  );
};

// LOAD SAVED THEME
if (localStorage.getItem("worldly-theme") === "light") {
  document.body.classList.add("light");
  $("themeBtn").textContent = "☾";
}

// EMAIL SIGNUP / LOGIN
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("emailInput").value.trim();
  const password = $("passwordInput").value;
  const name = $("nameInput").value.trim();

  if (!email || !password) {
    message.textContent = "Please enter your email and password.";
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
    await signInWithPopup(auth, googleProvider);

    closeModal();
    showToast("Google login successful!");

  } catch (error) {
    console.error("Google login error:", error);

    message.textContent = friendlyError(error.code);
  }
};

// SHOW USER NAME
function updateUserInterface(user) {
  const userNameDisplay = $("userNameDisplay");

  if (user) {
    const displayName =
      user.displayName || user.email || "Worldly User";

    // SHOW USER NAME
    if (userNameDisplay) {
      userNameDisplay.textContent = "👤 " + displayName;
      userNameDisplay.classList.remove("hidden");
    }

    // MY ACCOUNT BUTTON
    $("navLogin").textContent = "My account";

    $("navLogin").onclick = () => {
      alert("Welcome to Worldly, " + displayName + "!");
    };

    // LOGOUT BUTTON
    $("navSignup").textContent = "Log out";

    $("navSignup").onclick = async () => {
      try {
        await signOut(auth);
        showToast("You have logged out!");

      } catch (error) {
        console.error("Logout error:", error);
        showToast("Logout failed. Please try again.");
      }
    };

  } else {
    // HIDE USER NAME
    if (userNameDisplay) {
      userNameDisplay.textContent = "";
      userNameDisplay.classList.add("hidden");
    }

    // RESTORE LOGIN BUTTON
    $("navLogin").textContent = "Log in";
    $("navLogin").onclick = () => showModal("login");

    // RESTORE SIGNUP BUTTON
    $("navSignup").textContent = "Join Worldly ↗";
    $("navSignup").onclick = () => showModal("signup");
  }
}

// FIREBASE LOGIN STATUS
onAuthStateChanged(auth, (user) => {
  updateUserInterface(user);
});

// FRIENDLY FIREBASE ERRORS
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
      "Internet connection problem. Please try again."
  };

  return errors[code] ||
    "Something went wrong. Please check your internet connection.";
}

console.log("WORLDY APP READY");
