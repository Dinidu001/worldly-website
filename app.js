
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

function openAvatarCreator() {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  avatarCreator?.classList.add("active");

  const saved = localStorage.getItem(
    `worldlyAvatar_${currentUser.uid}`
  );

  if (saved) {
    Object.assign(avatarSettings, JSON.parse(saved));
  }

  $("avatarNameInput").value = avatarSettings.name;
  $("avatarSkin").value = avatarSettings.skin;
  $("avatarHair").value = avatarSettings.hair;
  $("avatarOutfit").value = avatarSettings.outfit;
}

$("avatarCustomizeBtn")?.addEventListener(
  "click",
  openAvatarCreator
);

$("closeAvatarCreator")?.addEventListener("click", () => {
  avatarCreator?.classList.remove("active");
});

$("saveAvatarBtn")?.addEventListener("click", async () => {
  if (!currentUser) return;

  avatarSettings.name =
    $("avatarNameInput").value.trim() || "Worldly User";

  avatarSettings.skin = $("avatarSkin").value;
  avatarSettings.hair = $("avatarHair").value;
  avatarSettings.outfit = $("avatarOutfit").value;

  localStorage.setItem(
    `worldlyAvatar_${currentUser.uid}`,
    JSON.stringify(avatarSettings)
  );

  $("avatarName").textContent = avatarSettings.name;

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

const bottleComposer = $("bottleComposer");

$("writeBottleBtn")?.addEventListener("click", () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  bottleComposer?.classList.add("active");
  $("bottleMessage").focus();
});

$("closeBottleComposer")?.addEventListener("click", () => {
  bottleComposer?.classList.remove("active");
});

$("bottleMessage")?.addEventListener("input", () => {
  const message = $("bottleMessage").value;

  $("bottlePaper").textContent =
    message || "Your message will appear here...";

  $("messageCharCount").textContent =
    `${message.length}/250`;
});

// ==================================
// THROW MESSAGE BOTTLE
// ==================================

$("throwBottleBtn")?.addEventListener("click", async () => {
  if (!currentUser) {
    showAuthModal("login");
    return;
  }

  const message = $("bottleMessage").value.trim();

  if (!message) {
    $("bottleStatus").textContent =
      "Please write a message first.";
    return;
  }

  if (message.length > 250) {
    $("bottleStatus").textContent =
      "Message must be under 250 characters.";
    return;
  }

  const button = $("throwBottleBtn");

  button.disabled = true;
  $("bottleStatus").textContent = "Preparing your bottle...";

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
  $("bottlePaper").textContent =
    "Your message will appear here...";

  $("messageCharCount").textContent = "0/250";

  $("bottleStatus").textContent =
    "Your bottle is ready to travel!";

  setTimeout(() => {
    bottleComposer?.classList.remove("active");
    $("bottleStatus").textContent = "";
    button.disabled = false;
  }, 1200);
});

console.log("Worldly Avatar and Bottle Controls Ready!");
