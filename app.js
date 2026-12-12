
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

// WORLDLY ERROR CHECKING
console.log("APP JS STARTED");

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

// CHECK HTML ELEMENTS
function checkElement(id) {
  const element = $(id);

  if (!element) {
    console.error("Missing HTML element:", id);
  }

  return element;
}

// OPEN LOGIN / SIGNUP WINDOW
function showModal(type = "login") {
  if (!modal) {
    console.error("Auth modal not found!");
    return;
  }

  modal.classList.remove("hidden");

  setMode(type);

  if (message) {
    message.textContent = "";
  }
}

// CLOSE MODAL
function closeModal() {
  if (modal) {
    modal.classList.add("hidden");
  }
}

// CHANGE LOGIN / SIGNUP MODE
function setMode(type) {
  mode = type;

  const signup = mode === "signup";

  const loginTab = checkElement("loginTab");
  const signupTab = checkElement("signupTab");
  const nameLabel = checkElement("nameLabel");
  const nameInput = checkElement("nameInput");
  const modalTitle = checkElement("modalTitle");
  const modalSubtitle = checkElement("modalSubtitle");
  const submitBtn = checkElement("submitBtn");

  if (loginTab) {
    loginTab.classList.toggle("active", !signup);
  }

  if (signupTab) {
    signupTab.classList.toggle("active", signup);
  }

  if (nameLabel) {
    nameLabel.classList.toggle("hidden", !signup);
  }

  if (nameInput) {
    nameInput.classList.toggle("hidden", !signup);
    nameInput.required = signup;
  }

  if (modalTitle) {
    modalTitle.textContent = signup
      ? "Create your account"
      : "Welcome back";
  }

  if (modalSubtitle) {
    modalSubtitle.textContent = signup
      ? "Start making friends around the world."
      : "Your global friendships are waiting.";
  }

  if (submitBtn) {
    submitBtn.textContent = signup
      ? "Create account"
      : "Log in";
  }

  if (message) {
    message.textContent = "";
  }
}

// SHOW NOTIFICATION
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
if ($("navLogin")) {
  $("navLogin").onclick = () => {
    showModal("login");
  };
}

if ($("navSignup")) {
  $("navSignup").onclick = () => {
    showModal("signup");
  };
}

if ($("heroJoin")) {
  $("heroJoin").onclick = () => {
    showModal("signup");
  };
}

if ($("bottomJoin")) {
  $("bottomJoin").onclick = () => {
    showModal("signup");
  };
}

// LOGIN AND SIGNUP TABS
if ($("loginTab")) {
  $("loginTab").onclick = () => {
    setMode("login");
  };
}

if ($("signupTab")) {
  $("signupTab").onclick = () => {
    setMode("signup");
  };
}

// CLOSE BUTTONS
if ($("modalClose")) {
  $("modalClose").onclick = closeModal;
}

if ($("modalBackdrop")) {
  $("modalBackdrop").onclick = closeModal;
}

// THEME BUTTON
if ($("themeBtn")) {
  $("themeBtn").onclick = () => {
    document.body.classList.toggle("light");

    const light = document.body.classList.contains("light");

    $("themeBtn").textContent = light ? "☾" : "☀";

    localStorage.setItem(
      "worldly-theme",
      light ? "light" : "dark"
    );
  };
}

// LOAD SAVED THEME
if (localStorage.getItem("worldly-theme") === "light") {
  document.body.classList.add("light");

  if ($("themeBtn")) {
    $("themeBtn").textContent = "☾";
  }
}

// EMAIL LOGIN AND SIGNUP
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = $("emailInput")?.value.trim();
    const password = $("passwordInput")?.value;
    const name = $("nameInput")?.value.trim();

    if (!email || !password) {
      if (message) {
        message.textContent =
          "Please enter your email and password.";
      }

      return;
    }

    if (mode === "signup" && !name) {
      if (message) {
        message.textContent = "Please enter your name.";
      }

      return;
    }

    const submitBtn = $("submitBtn");

    if (message) {
      message.textContent = "Please wait...";
    }

    if (submitBtn) {
      submitBtn.disabled = true;
    }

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

      if (message) {
        message.textContent = friendlyError(error.code);
      }

    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });

} else {
  console.error("Auth form not found in index.html!");
}

// GOOGLE LOGIN
if ($("googleBtn")) {
  $("googleBtn").onclick = async () => {
    if (message) {
      message.textContent = "Connecting to Google...";
    }

    try {
      await signInWithPopup(auth, googleProvider);

      closeModal();

      showToast("Google login successful!");

    } catch (error) {
      console.error("Google login error:", error);

      if (message) {
        message.textContent = friendlyError(error.code);
      }
    }
  };
}

// AUTHENTICATION STATE
onAuthStateChanged(auth, (user) => {
  if (user) {
    if ($("navLogin")) {
      $("navLogin").textContent = "My account";

      $("navLogin").onclick = () => {
        const leave = confirm(
          "Logged in as " +
          (user.displayName || user.email) +
          ". Do you want to log out?"
        );

        if (leave) {
          signOut(auth);
        }
      };
    }

    if ($("navSignup")) {
      $("navSignup").textContent = "Log out";

      $("navSignup").onclick = async () => {
        try {
          await signOut(auth);
          showToast("You have logged out!");
        } catch (error) {
          console.error(error);
        }
      };
    }

  } else {
    if ($("navLogin")) {
      $("navLogin").textContent = "Log in";

      $("navLogin").onclick = () => {
        showModal("login");
      };
    }

    if ($("navSignup")) {
      $("navSignup").textContent = "Join Worldly ↗";

      $("navSignup").onclick = () => {
        showModal("signup");
      };
    }
  }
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

console.log("Worldly app is ready!");
