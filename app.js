
// ==================================
// WORLDLY AVATAR CUSTOMIZATION
// ==================================

const avatarCreator = document.getElementById("avatarCreator");

const avatarSettings = {
  name: "Worldly User",
  skin: "medium",
  hair: "black",
  outfit: "purple"
};

function getElement(id) {
  return document.getElementById(id);
}

function openAvatarCreator() {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  if (!avatarCreator) return;

  avatarCreator.classList.add("active");

  try {
    const saved = localStorage.getItem(
      `worldlyAvatar_${currentUser.uid}`
    );

    if (saved) {
      Object.assign(avatarSettings, JSON.parse(saved));
    }
  } catch (error) {
    console.error("Avatar loading error:", error);
  }

  if (getElement("avatarNameInput")) {
    getElement("avatarNameInput").value = avatarSettings.name;
  }

  if (getElement("avatarSkin")) {
    getElement("avatarSkin").value = avatarSettings.skin;
  }

  if (getElement("avatarHair")) {
    getElement("avatarHair").value = avatarSettings.hair;
  }

  if (getElement("avatarOutfit")) {
    getElement("avatarOutfit").value = avatarSettings.outfit;
  }
}

getElement("avatarCustomizeBtn")?.addEventListener(
  "click",
  openAvatarCreator
);

getElement("closeAvatarCreator")?.addEventListener("click", () => {
  avatarCreator?.classList.remove("active");
});

getElement("saveAvatarBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  avatarSettings.name =
    getElement("avatarNameInput")?.value.trim() || "Worldly User";

  avatarSettings.skin =
    getElement("avatarSkin")?.value || "medium";

  avatarSettings.hair =
    getElement("avatarHair")?.value || "black";

  avatarSettings.outfit =
    getElement("avatarOutfit")?.value || "purple";

  try {
    localStorage.setItem(
      `worldlyAvatar_${currentUser.uid}`,
      JSON.stringify(avatarSettings)
    );
  } catch (error) {
    console.error("Avatar save error:", error);
    showToast("Could not save avatar.");
    return;
  }

  if (getElement("avatarName")) {
    getElement("avatarName").textContent = avatarSettings.name;
  }

  window.dispatchEvent(
    new CustomEvent("worldly:avatar-update", {
      detail: { ...avatarSettings }
    })
  );

  avatarCreator?.classList.remove("active");

  showToast("Avatar saved successfully!");
});

// ==================================
// WORLDLY BOTTLE COMPOSER
// ==================================

const bottleComposer = getElement("bottleComposer");

getElement("writeBottleBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  bottleComposer?.classList.add("active");
  getElement("bottleMessage")?.focus();
});

getElement("closeBottleComposer")?.addEventListener("click", () => {
  bottleComposer?.classList.remove("active");
});

getElement("bottleMessage")?.addEventListener("input", () => {
  const message = getElement("bottleMessage").value;

  if (getElement("bottlePaper")) {
    getElement("bottlePaper").textContent =
      message || "Your message will appear here...";
  }

  if (getElement("messageCharCount")) {
    getElement("messageCharCount").textContent =
      `${message.length}/250`;
  }
});

// ==================================
// THROW MESSAGE BOTTLE
// ==================================

getElement("throwBottleBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const message = getElement("bottleMessage")?.value.trim() || "";

  if (!message) {
    if (getElement("bottleStatus")) {
      getElement("bottleStatus").textContent =
        "Please write a message first.";
    }
    return;
  }

  if (message.length > 250) {
    if (getElement("bottleStatus")) {
      getElement("bottleStatus").textContent =
        "Message must be under 250 characters.";
    }
    return;
  }

  const button = getElement("throwBottleBtn");

  if (!button) return;

  button.disabled = true;

  if (getElement("bottleStatus")) {
    getElement("bottleStatus").textContent =
      "Preparing your bottle...";
  }

  window.dispatchEvent(
    new CustomEvent("worldly:throw-bottle", {
      detail: {
        message,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || "Worldly User"
      }
    })
  );

  getElement("bottleMessage").value = "";

  if (getElement("bottlePaper")) {
    getElement("bottlePaper").textContent =
      "Your message will appear here...";
  }

  if (getElement("messageCharCount")) {
    getElement("messageCharCount").textContent = "0/250";
  }

  if (getElement("bottleStatus")) {
    getElement("bottleStatus").textContent =
      "Your bottle is ready to travel!";
  }

  setTimeout(() => {
    bottleComposer?.classList.remove("active");

    if (getElement("bottleStatus")) {
      getElement("bottleStatus").textContent = "";
    }

    button.disabled = false;
  }, 1200);
});

console.log("Worldly Avatar and Bottle Controls Ready!");
