/**
 * Manajer Audio PAHAM HIV (100% CC0 Public Domain)
 * - 4 BGM loop: journey, shinfact, requiz, mindrush
 * - 6 SFX: respawn, paper, click, correct, wrong, score
 * - Tombol Mute/Unmute mengambang di kanan atas + jeda otomatis saat tab tidak aktif / video diputar.
 */
window.PAHAM_AUDIO = (() => {
  const MUTE_KEY = "paham_hiv_muted_v1";
  const BGM_VOLUME = 0.26;
  const SFX_VOLUME = 0.62;

  const BGM_SRC = {
    journey: "assets/audio/bgm-journey.mp3",
    shinfact: "assets/audio/bgm-shinfact.mp3",
    requiz: "assets/audio/bgm-requiz.mp3",
    mindrush: "assets/audio/bgm-mindrush.mp3",
    closing: "assets/audio/bgm-closing.mp3"
  };

  const SFX_SRC = {
    respawn: "assets/audio/sfx-respawn.mp3",
    paper: "assets/audio/sfx-paper.mp3",
    click: "assets/audio/sfx-click.mp3",
    correct: "assets/audio/sfx-correct.mp3",
    wrong: "assets/audio/sfx-wrong.mp3",
    score: "assets/audio/sfx-score.mp3"
  };

  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch (_) {}

  let currentBgmKey = null;
  let bgmEl = null;
  let pausedByVideo = false;
  let unlocked = false;
  let toggleBtn = null;

  const sfxCache = {};
  function getSfxBase(name) {
    if (!SFX_SRC[name]) return null;
    if (!sfxCache[name]) {
      const a = new Audio(SFX_SRC[name]);
      a.preload = "auto";
      sfxCache[name] = a;
    }
    return sfxCache[name];
  }

  function playSfx(name) {
    if (muted || !SFX_SRC[name]) return;
    try {
      const base = getSfxBase(name);
      if (!base) return;
      const inst = base.cloneNode(true);
      inst.volume = SFX_VOLUME;
      const p = inst.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) {}
  }

  function tryStartBgm() {
    if (!bgmEl || muted || pausedByVideo || document.hidden) return;
    const p = bgmEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        /* Menunggu interaksi pengguna pertama (kebijakan autoplay browser) */
      });
    }
  }

  function playBgm(key) {
    if (!key || !BGM_SRC[key]) {
      stopBgm();
      return;
    }
    if (currentBgmKey === key && bgmEl) {
      if (bgmEl.paused) tryStartBgm();
      return;
    }
    stopBgm();
    currentBgmKey = key;
    bgmEl = new Audio(BGM_SRC[key]);
    bgmEl.loop = true;
    bgmEl.preload = "auto";
    bgmEl.volume = BGM_VOLUME;
    tryStartBgm();
  }

  function stopBgm() {
    if (bgmEl) {
      try {
        bgmEl.pause();
        bgmEl.currentTime = 0;
      } catch (_) {}
      bgmEl = null;
    }
    currentBgmKey = null;
  }

  function pauseForVideo(active) {
    pausedByVideo = Boolean(active);
    if (!bgmEl) return;
    if (pausedByVideo) {
      try { bgmEl.pause(); } catch (_) {}
    } else {
      tryStartBgm();
    }
  }

  function speakerSvg(isMuted) {
    return isMuted
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }

  function syncToggleUi() {
    if (!toggleBtn) return;
    toggleBtn.innerHTML = speakerSvg(muted);
    toggleBtn.setAttribute("aria-pressed", String(muted));
    toggleBtn.setAttribute("aria-label", muted ? "Nyalakan suara dan musik" : "Matikan suara dan musik");
    toggleBtn.title = muted ? "Nyalakan suara" : "Matikan suara";
    toggleBtn.classList.toggle("is-muted", muted);
  }

  function setMuted(val) {
    muted = Boolean(val);
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (_) {}
    if (bgmEl) {
      if (muted) {
        try { bgmEl.pause(); } catch (_) {}
      } else {
        tryStartBgm();
      }
    }
    syncToggleUi();
  }

  function mountToggle() {
    if (document.getElementById("paham-audio-toggle")) return;
    const style = document.createElement("style");
    style.textContent = `
      .paham-audio-btn {
        position: fixed;
        top: max(.75rem, env(safe-area-inset-top));
        right: max(.75rem, env(safe-area-inset-right));
        z-index: 160;
        width: 44px;
        height: 44px;
        border-radius: 999px;
        border: 2px solid rgba(10, 71, 67, .28);
        background: rgba(255, 252, 245, .92);
        color: #0a4743;
        display: grid;
        place-items: center;
        box-shadow: 0 4px 14px rgba(10, 40, 38, .18);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        cursor: pointer;
        transition: transform .15s ease, background-color .15s ease, color .15s ease;
      }
      .paham-audio-btn:hover { transform: scale(1.05); background: #fff; }
      .paham-audio-btn:active { transform: scale(.95); }
      .paham-audio-btn.is-muted { color: #b3261e; border-color: rgba(179, 38, 30, .35); }
    `;
    document.head.appendChild(style);

    toggleBtn = document.createElement("button");
    toggleBtn.id = "paham-audio-toggle";
    toggleBtn.type = "button";
    toggleBtn.className = "paham-audio-btn";
    toggleBtn.addEventListener("click", () => {
      setMuted(!muted);
      if (!muted) playSfx("click");
    });
    document.body.appendChild(toggleBtn);
    syncToggleUi();
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    tryStartBgm();
  }

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!bgmEl) return;
    if (document.hidden) {
      try { bgmEl.pause(); } catch (_) {}
    } else {
      tryStartBgm();
    }
  });

  /* Terima permintaan SFX dari iframe REQUIZ (assets/quizila) */
  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "paham-sfx" && typeof e.data.name === "string") {
      playSfx(e.data.name);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountToggle, { once: true });
  } else {
    mountToggle();
  }

  return {
    playBgm,
    stopBgm,
    pauseForVideo,
    playSfx,
    setMuted,
    isMuted: () => muted
  };
})();
