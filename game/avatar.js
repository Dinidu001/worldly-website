
/* ==================================
   WORLDLY AVATAR CREATOR
================================== */

#avatarCreator {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(3, 8, 24, .82);
  backdrop-filter: blur(14px);
}

#avatarCreator.active {
  display: flex;
}

.avatar-panel {
  position: relative;
  width: min(100%, 460px);
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 25px;
  background: linear-gradient(145deg, #20213c, #111225);
  color: #fff;
  box-shadow: 0 25px 80px rgba(0,0,0,.5);
}

.avatar-panel h2 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 850;
}

.avatar-panel p {
  color: #aaa9c3;
  font-size: 13px;
}

#closeAvatarCreator {
  position: absolute;
  top: 15px;
  right: 16px;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255,255,255,.1);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
}

/* AVATAR PREVIEW */

#avatarPreview {
  position: relative;
  width: 100%;
  height: 190px;
  margin: 20px 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255,255,255,.1);
  border-radius: 20px;
  background: radial-gradient(circle at 50% 35%, #454879, #171a34 75%);
}

#avatarPreview canvas {
  display: block;
  width: 100%;
  height: 100%;
}

/* FORM GROUPS */

.avatar-option {
  margin: 18px 0;
}

.avatar-option label {
  display: block;
  margin-bottom: 9px;
  color: #e8e6ff;
  font-size: 13px;
  font-weight: 750;
}

#avatarNameInput,
#avatarSkin,
#avatarHair,
#avatarOutfit {
  width: 100%;
  padding: 13px 14px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 12px;
  outline: none;
  background: #101124;
  color: #fff;
  font: inherit;
  font-size: 14px;
}

#avatarNameInput:focus,
#avatarSkin:focus,
#avatarHair:focus,
#avatarOutfit:focus {
  border-color: #9270ff;
  box-shadow: 0 0 0 3px rgba(146,112,255,.13);
}

/* SELECT OPTIONS */

#avatarSkin option,
#avatarHair option,
#avatarOutfit option {
  background: #17182d;
  color: #fff;
}

/* SAVE AVATAR */

#saveAvatarBtn {
  width: 100%;
  margin-top: 15px;
  padding: 14px;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, #9365ff, #568dff);
  color: #fff;
  font-size: 15px;
  font-weight: 850;
  cursor: pointer;
  transition: transform .2s, filter .2s;
}

#saveAvatarBtn:hover {
  transform: translateY(-2px);
  filter: brightness(1.12);
}

#saveAvatarBtn:disabled {
  opacity: .6;
  cursor: not-allowed;
}

/* MOBILE */

@media (max-width: 600px) {
  .avatar-panel {
    padding: 22px 18px;
    border-radius: 20px;
  }

  #avatarPreview {
    height: 165px;
  }
}
