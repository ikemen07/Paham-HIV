/**
 * Modul Game Edukatif & Penilaian PAHAM HIV
 * Mengelola:
 * 1. Game Tebak-Tebakan (Halaman 4, 3 tahap dengan timer 15 detik)
 * 2. SHINFACT (Cari 10 pita merah tersembunyi + 10 soal Mitos/Fakta)
 * 3. REQUIZ (Carousel kartu 3D dari proyek awal dengan 10 soal A/B/C)
 * 4. MINDRUSH (10 soal susun huruf, susun kata, dan teka-teki kata)
 * 5. Sistem Evaluasi Skor (0-100)
 */
window.PAHAM_GAMES = (() => {
  const DATA = window.PAHAM_DATA;
  const STORAGE = window.PAHAM_STORAGE;


  /* Ikon hasil berbasis SVG (menggantikan emoji agar konsisten di semua perangkat) */
  function scoreIconSvg(tone) {
    const icons = {
      low: '<path d="M12 8v5"/><path d="M12 16.5h.01"/><circle cx="12" cy="12" r="9"/>',
      warm: '<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>',
      mid: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
      high: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
      top: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z"/>'
    };
    return `<svg class="result-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[tone] || icons.mid}</svg>`;
  }

  /* Perangkap fokus untuk dialog modal: fokus masuk, Tab berputar di dalam dialog,
   * dan fokus kembali ke pemicu saat ditutup. */
  function trapFocus(dialogEl, opener, fallbackFn) {
    const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const previouslyFocused = opener || document.activeElement;
    function onKeydown(e) {
      if (e.key !== "Tab") return;
      const nodes = [...dialogEl.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
      if (!nodes.length) {
        e.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    dialogEl.addEventListener("keydown", onKeydown);
    return function release() {
      dialogEl.removeEventListener("keydown", onKeydown);
      const canRestore =
        previouslyFocused && typeof previouslyFocused.focus === "function" && document.contains(previouslyFocused) && !previouslyFocused.disabled;
      if (canRestore) {
        previouslyFocused.focus({ preventScroll: true });
        return;
      }
      /* Pemicu sudah tidak ada/nonaktif: pindahkan fokus ke elemen logis berikutnya */
      const next = typeof fallbackFn === "function" ? fallbackFn() : null;
      if (next && document.contains(next)) next.focus({ preventScroll: true });
    };
  }

  function evaluateScore(score) {
    const s = Math.max(0, Math.min(100, Math.round(score)));
    if (s <= 30) {
      return {
        range: "0-30",
        tone: "low",
        message: "LAH KOK GITU? otak lagi cuti yah? 😭"
      };
    }
    if (s <= 39) {
      return {
        range: "31-39",
        tone: "warm",
        message: "MASIH PEMANASAN! Yuk, kuatkan lagi pemahamanmu."
      };
    }
    if (s <= 70) {
      return {
        range: "40-70",
        tone: "mid",
        message: "HAMPIR CONNECT, mulai ada hilal 🧠"
      };
    }
    if (s <= 79) {
      return {
        range: "71-79",
        tone: "high",
        message: "TINGGAL SELANGKAH LAGI! Pemahamanmu sudah sangat baik."
      };
    }
    return {
      range: "80-100",
      tone: "top",
      message: "No Debat, Paling Paham, SLAY OF KNOWLEDGE! 🔥"
    };
  }

  function normalizeText(value) {
    return String(value || "")
      .toUpperCase()
      .replace(/[=.,!?()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* =========================================================
   * HALAMAN 4: GAME TEBAK-TEBAKAN (3 TAHAP + TIMER 15 DETIK)
   * ========================================================= */
  function mountGuessGame(container, onAllCompleted) {
    let timerId = null;
    let remaining = window.PAHAM_CONFIG.GUESS_TIMER_SECONDS || 15;
    let selectedIndices = [];
    let stageResolved = false;

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function render() {
      stopTimer();
      const state = STORAGE.getState();
      const idx = Math.min(state.guessGame.stageIndex || 0, DATA.GUESS_STAGES.length - 1);
      const stage = DATA.GUESS_STAGES[idx];
      const savedResult = state.guessGame.results[stage.id];

      selectedIndices = [];
      stageResolved = Boolean(savedResult);
      remaining = window.PAHAM_CONFIG.GUESS_TIMER_SECONDS || 15;

      const isLetters = stage.type === "letters";
      const progressPct = ((idx + (stageResolved ? 1 : 0)) / DATA.GUESS_STAGES.length) * 100;

      container.innerHTML = `
        <div class="guess-shell">
          <div class="guess-topbar">
            <div class="guess-progress-wrap">
              <span class="eyebrow text-muted-foreground">Tahap ${idx + 1} dari ${DATA.GUESS_STAGES.length}</span>
              <div class="guess-progress-track" aria-hidden="true">
                <div class="guess-progress-fill" style="width:${progressPct}%"></div>
              </div>
            </div>
            <div class="guess-timer ${stageResolved ? "is-done" : ""}" id="guess-timer-box" role="timer" aria-live="off">
              <span class="eyebrow">Waktu</span>
              <strong id="guess-timer-val">${stageResolved ? "Selesai" : remaining + " dtk"}</strong>
            </div>
          </div>

          <div class="guess-card">
            <div class="guess-stage-label eyebrow text-brand">${stage.title}</div>
            <h3 class="guess-question font-serif">${stage.question}</h3>

            <div class="guess-answer-zone" id="guess-answer-zone" aria-label="Susunan jawaban"></div>

            <div class="guess-tiles-zone ${isLetters ? "is-letters" : "is-words"}" id="guess-tiles-zone"></div>

            <div class="guess-actions" id="guess-actions">
              <button type="button" class="btn-secondary" id="guess-reset-btn">Ulangi Susunan</button>
              <button type="button" class="btn-primary" id="guess-submit-btn">Cek Jawaban</button>
            </div>

            <div class="guess-feedback ${stageResolved ? "" : "hidden"}" id="guess-feedback" role="status"></div>
            <p class="sr-only" id="guess-timer-announce" role="status" aria-live="polite"></p>
          </div>
        </div>
      `;

      const answerZone = container.querySelector("#guess-answer-zone");
      const tilesZone = container.querySelector("#guess-tiles-zone");
      const actionsBox = container.querySelector("#guess-actions");
      const feedbackBox = container.querySelector("#guess-feedback");
      const timerBox = container.querySelector("#guess-timer-box");
      const timerVal = container.querySelector("#guess-timer-val");

      function getCurrentGuess() {
        const parts = selectedIndices.map((i) => stage.tiles[i]);
        return isLetters ? parts.join("") : parts.join(" ");
      }

      function paintSlotsAndTiles() {
        if (stageResolved) {
          answerZone.innerHTML = `<div class="guess-resolved-answer">${stage.answerDisplay}</div>`;
          tilesZone.innerHTML = "";
          actionsBox.classList.add("hidden");
          return;
        }

        if (selectedIndices.length === 0) {
          answerZone.innerHTML = `<span class="guess-placeholder">${
            isLetters
              ? "Klik huruf di bawah untuk menyusun kata jawaban..."
              : "Klik kata di bawah secara berurutan untuk menyusun jawaban..."
          }</span>`;
        } else {
          answerZone.innerHTML = selectedIndices
            .map(
              (tileIdx, slotPos) =>
                `<button type="button" class="guess-slot-chip ${isLetters ? "is-letter" : ""}" data-slot="${slotPos}" aria-label="Hapus ${stage.tiles[tileIdx]}">${stage.tiles[tileIdx]}</button>`
            )
            .join("");
        }

        tilesZone.innerHTML = stage.tiles
          .map((tile, i) => {
            const used = selectedIndices.includes(i);
            return `<button type="button" class="guess-tile-btn ${isLetters ? "is-letter" : ""} ${used ? "is-used" : ""}" data-tile="${i}" ${used ? "disabled" : ""}>${tile}</button>`;
          })
          .join("");

        answerZone.querySelectorAll("[data-slot]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (stageResolved) return;
            const pos = Number(btn.dataset.slot);
            selectedIndices.splice(pos, 1);
            paintSlotsAndTiles();
          });
        });

        tilesZone.querySelectorAll("[data-tile]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (stageResolved) return;
            const tileIdx = Number(btn.dataset.tile);
            if (!selectedIndices.includes(tileIdx)) {
              selectedIndices.push(tileIdx);
              paintSlotsAndTiles();
            }
          });
        });
      }

      function showResolution(status, userGuess) {
        stageResolved = true;
        stopTimer();
        timerBox.classList.add("is-done");
        timerVal.textContent = status === "timeout" ? "Waktu Habis" : "Selesai";

        STORAGE.update((s) => {
          s.guessGame.results[stage.id] = {
            status,
            userGuess,
            answeredAt: new Date().toISOString()
          };
          if (!s.guessGame.completedStages.includes(stage.id)) {
            s.guessGame.completedStages.push(stage.id);
          }
        });

        paintSlotsAndTiles();

        const isLast = idx === DATA.GUESS_STAGES.length - 1;
        const headingText =
          status === "correct"
            ? "Tepat sekali!"
            : status === "timeout"
            ? "Waktu habis! Jawaban yang benar ditampilkan:"
            : "Belum tepat. Ini jawaban yang benar:";

        feedbackBox.className = `guess-feedback ${status === "correct" ? "is-correct" : "is-info"}`;
        feedbackBox.innerHTML = `
          <p class="guess-fb-title">${headingText}</p>
          <p class="guess-fb-answer">${stage.answerDisplay}</p>
          <p class="guess-fb-desc">${stage.explanation}</p>
          <div class="guess-fb-next">
            <button type="button" class="btn-primary" id="guess-next-stage-btn">
              ${isLast ? "Lanjut ke Materi Pencegahan" : "Lanjut ke Tahap " + (idx + 2)}
            </button>
          </div>
        `;
        feedbackBox.classList.remove("hidden");

        feedbackBox.querySelector("#guess-next-stage-btn").addEventListener("click", () => {
          if (isLast) {
            if (typeof onAllCompleted === "function") onAllCompleted();
          } else {
            STORAGE.update((s) => {
              s.guessGame.stageIndex = idx + 1;
            });
            render();
          }
        });
      }

      if (savedResult) {
        paintSlotsAndTiles();
        showResolution(savedResult.status, savedResult.userGuess);
        return;
      }

      paintSlotsAndTiles();

      container.querySelector("#guess-reset-btn").addEventListener("click", () => {
        if (stageResolved) return;
        selectedIndices = [];
        paintSlotsAndTiles();
      });

      container.querySelector("#guess-submit-btn").addEventListener("click", () => {
        if (stageResolved) return;
        const guess = normalizeText(getCurrentGuess());
        const target = normalizeText(stage.answer);
        if (!guess) {
          feedbackBox.className = "guess-feedback is-warn";
          feedbackBox.textContent = "Susun huruf atau kata terlebih dahulu sebelum memeriksa jawaban.";
          feedbackBox.classList.remove("hidden");
          return;
        }
        const isCorrect = guess === target;
        showResolution(isCorrect ? "correct" : "wrong", guess);
      });

      const announceEl = container.querySelector("#guess-timer-announce");
      timerId = setInterval(() => {
        remaining -= 1;
        if (announceEl && (remaining === 10 || remaining === 5)) {
          announceEl.textContent = `Sisa waktu ${remaining} detik.`;
        }
        if (remaining <= 5 && remaining > 0) {
          timerBox.classList.add("is-urgent");
        }
        if (remaining <= 0) {
          timerVal.textContent = "0 dtk";
          showResolution("timeout", getCurrentGuess());
        } else {
          timerVal.textContent = `${remaining} dtk`;
        }
      }, 1000);
    }

    render();
    return () => stopTimer();
  }

  /* =========================================================
   * GAME 1: SHINFACT (10 Pita Merah Tersembunyi + 10 Soal)
   * ========================================================= */
  function mountShinfact(container, existingResult, onFinish) {
    if (existingResult) {
      renderGameResult(container, "SHINFACT", existingResult, onFinish);
      return () => {};
    }

    const TARGET_COUNT = DATA.SHINFACT_QUESTIONS.length; // 10
    const startedAt = Date.now();
    const foundHotspots = new Set();
    let answeredCount = 0;
    let correctCount = 0;
    const answersMap = {};
    let modalOpen = false;
    let activeDialog = null;

    container.innerHTML = `
      <div class="game-arena shinfact-arena">
        <div class="arena-header">
          <div>
            <span class="eyebrow text-brand">Game 01 · SHINFACT</span>
            <h1 class="font-serif arena-title">Temukan 10 Pita Merah Tersembunyi</h1>
            <p class="arena-sub">Ketuk atau klik 10 pita merah pada ilustrasi klinik di bawah. Setiap pita membuka 1 pertanyaan Mitos atau Fakta.</p>
          </div>
          <div class="arena-stats">
            <div class="stat-pill"><span>Ditemukan</span><strong id="sh-found">0 / ${TARGET_COUNT}</strong></div>
            <div class="stat-pill"><span>Skor Sementara</span><strong id="sh-score">0</strong></div>
          </div>
        </div>

        <div class="shinfact-toolbar">
          <span class="arena-tip" id="sh-status-msg">Cari pita HIV merah yang tersembunyi di berbagai sudut ruangan.</span>
          <div class="shinfact-zoom-controls" aria-label="Perbesar ilustrasi">
            <button type="button" class="sh-zoom-btn" id="sh-zoom-out" aria-label="Perkecil tampilan">−</button>
            <span class="sh-zoom-label" id="sh-zoom-label">100%</span>
            <button type="button" class="sh-zoom-btn" id="sh-zoom-in" aria-label="Perbesar tampilan">+</button>
          </div>
        </div>

        <div class="shinfact-viewport" id="sh-viewport">
          <div class="shinfact-board" id="sh-board">
            <img src="assets/media/shinfact-clinic.jpg" alt="Ilustrasi ruang klinik anak dengan pita HIV merah tersembunyi" width="1024" height="576" class="shinfact-img">
            <div class="shinfact-hotspots" id="sh-hotspots"></div>
          </div>
        </div>
      </div>
    `;

    const foundEl = container.querySelector("#sh-found");
    const scoreEl = container.querySelector("#sh-score");
    const msgEl = container.querySelector("#sh-status-msg");
    const hotspotsEl = container.querySelector("#sh-hotspots");
    const viewportEl = container.querySelector("#sh-viewport");
    const boardEl = container.querySelector("#sh-board");
    const zoomInBtn = container.querySelector("#sh-zoom-in");
    const zoomOutBtn = container.querySelector("#sh-zoom-out");
    const zoomLabel = container.querySelector("#sh-zoom-label");

    const isMobileScreen = window.innerWidth <= 768;
    let zoomPct = isMobileScreen ? 185 : 100;
    function applyZoom(centerScroll = false) {
      zoomPct = Math.max(100, Math.min(240, zoomPct));
      if (boardEl) {
        boardEl.style.setProperty("--sh-zoom", `${zoomPct}%`);
        boardEl.classList.toggle("is-zoomed", zoomPct > 100);
      }
      if (zoomLabel) zoomLabel.textContent = `${zoomPct}%`;
      if (zoomOutBtn) zoomOutBtn.disabled = zoomPct <= 100;
      if (zoomInBtn) zoomInBtn.disabled = zoomPct >= 240;
      if (centerScroll && viewportEl && zoomPct > 100) {
        requestAnimationFrame(() => {
          viewportEl.scrollLeft = Math.max(0, (viewportEl.scrollWidth - viewportEl.clientWidth) / 2);
          viewportEl.scrollTop = Math.max(0, (viewportEl.scrollHeight - viewportEl.clientHeight) / 2);
        });
      }
    }
    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => {
        zoomPct += 30;
        applyZoom(false);
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => {
        zoomPct -= 30;
        applyZoom(false);
      });
    }
    applyZoom(true);

    DATA.SHINFACT_HOTSPOTS.forEach((spot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shinfact-spot";
      btn.style.left = `${spot.x}%`;
      btn.style.top = `${spot.y}%`;
      btn.setAttribute("aria-label", `Pita merah: ${spot.label}`);
      btn.innerHTML = `<span class="spot-check" aria-hidden="true">✓</span>`;
      btn.addEventListener("click", () => handleSpotClick(spot, btn));
      hotspotsEl.appendChild(btn);
    });

    let releaseFocus = null;
    function closeModal() {
      if (activeDialog) {
        activeDialog.remove();
        activeDialog = null;
      }
      if (releaseFocus) {
        releaseFocus();
        releaseFocus = null;
      }
      modalOpen = false;
      document.body.style.overflow = "";
    }

    function onEsc(e) {
      if (e.key === "Escape" && modalOpen && activeDialog && activeDialog.dataset.canClose === "true") {
        closeModal();
      }
    }
    window.addEventListener("keydown", onEsc);

    function handleSpotClick(spot, btn) {
      if (modalOpen || foundHotspots.has(spot.id) || answeredCount >= TARGET_COUNT) return;
      const q = DATA.SHINFACT_QUESTIONS[answeredCount];
      if (!q) return;
      if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playSfx("click");

      modalOpen = true;
      const overlay = document.createElement("div");
      overlay.className = "game-modal-backdrop fade";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", `Pertanyaan SHINFACT ${answeredCount + 1}`);
      overlay.setAttribute("aria-describedby", "sh-modal-q");
      overlay.dataset.canClose = "false";

      overlay.innerHTML = `
        <div class="game-modal-card pop">
          <div class="game-modal-head">
            <span class="eyebrow text-brand">Pita Ditemukan · Soal ${answeredCount + 1} / ${TARGET_COUNT}</span>
            <span class="eyebrow text-muted-foreground">Mitos atau Fakta</span>
          </div>
          <p class="game-modal-q font-serif" id="sh-modal-q">${q.statement}</p>
          <div class="game-modal-options" id="sh-modal-opts">
            <button type="button" class="choice-btn" data-val="Mitos">Mitos</button>
            <button type="button" class="choice-btn" data-val="Fakta">Fakta</button>
          </div>
          <div class="game-modal-fb hidden" id="sh-modal-fb"></div>
        </div>
      `;

      document.body.appendChild(overlay);
      document.body.style.overflow = "hidden";
      activeDialog = overlay;

      const opts = overlay.querySelectorAll("[data-val]");
      const fb = overlay.querySelector("#sh-modal-fb");
      releaseFocus = trapFocus(overlay, btn, () => hotspotsEl.querySelector(".shinfact-spot:not(:disabled)"));
      opts[0].focus();

      opts.forEach((optBtn) => {
        optBtn.addEventListener("click", () => {
          const chosen = optBtn.dataset.val;
          const isCorrect = chosen === q.answer;
          if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playSfx(isCorrect ? "correct" : "wrong");
          foundHotspots.add(spot.id);
          btn.classList.add("is-found");
          btn.disabled = true;

          answeredCount += 1;
          if (isCorrect) correctCount += 1;
          answersMap[q.id] = { chosen, correct: isCorrect };

          foundEl.textContent = `${answeredCount} / ${TARGET_COUNT}`;
          scoreEl.textContent = `${correctCount * 10}`;
          msgEl.textContent = `Bagus! Kamu menemukan ${answeredCount} dari ${TARGET_COUNT} pita merah.`;

          opts.forEach((b) => {
            b.disabled = true;
            if (b.dataset.val === q.answer) b.classList.add("is-correct");
            else if (b.dataset.val === chosen && !isCorrect) b.classList.add("is-wrong");
          });

          overlay.dataset.canClose = "true";
          const isFinished = answeredCount >= TARGET_COUNT;
          fb.className = `game-modal-fb ${isCorrect ? "is-correct" : "is-wrong"}`;
          fb.innerHTML = `
            <p class="fb-heading">${isCorrect ? "Benar (+10 poin)" : "Kurang tepat (0 poin)"}</p>
            <p class="fb-body">${q.explanation}</p>
            <button type="button" class="btn-primary" id="sh-modal-continue">
              ${isFinished ? "Lihat Skor Akhir" : "Lanjut Cari Pita Berikutnya"}
            </button>
          `;
          fb.classList.remove("hidden");
          fb.querySelector("#sh-modal-continue").focus();

          fb.querySelector("#sh-modal-continue").addEventListener("click", () => {
            closeModal();
            if (isFinished) {
              const result = {
                score: correctCount * 10,
                correct: correctCount,
                wrong: TARGET_COUNT - correctCount,
                total: TARGET_COUNT,
                answers: answersMap,
                durationMs: Date.now() - startedAt,
                completedAt: new Date().toISOString()
              };
              renderGameResult(container, "SHINFACT", result, onFinish, true);
            }
          });
        });
      });
    }

    return () => {
      window.removeEventListener("keydown", onEsc);
      closeModal();
    };
  }

  /* =========================================================
   * GAME 2: REQUIZ (Quizilla). Kartu 3D memakai halaman asli dari quizila.zip
   * (assets/quizila/), dimuat dalam bingkai agar tampilannya sama persis.
   * Hanya soal & jawaban A/B/C yang disesuaikan.
   * ========================================================= */
  function mountRequiz(container, existingResult, onFinish) {
    if (existingResult) {
      renderGameResult(container, "REQUIZ", existingResult, onFinish);
      return () => {};
    }

    const QUESTIONS = DATA.REQUIZ_QUESTIONS;
    const N = QUESTIONS.length;
    const startedAt = Date.now();
    let finished = false;

    container.innerHTML = `<iframe class="quizila-frame" src="assets/quizila/index.html" width="1280" height="720" title="REQUIZ Quizilla: kartu pertanyaan"></iframe>`;
    const frame = container.querySelector("iframe");

    function onMessage(e) {
      if (finished || !frame || e.source !== frame.contentWindow) return;
      const msg = e.data;
      if (!msg || msg.type !== "quizila-done" || !msg.answers) return;
      finished = true;
      const answers = {};
      let correct = 0;
      QUESTIONS.forEach((q) => {
        const rec = msg.answers[q.id];
        const isCorrect = Boolean(rec && rec.chosen === q.answer);
        if (isCorrect) correct += 1;
        answers[q.id] = { chosen: rec ? rec.chosen : null, correct: isCorrect };
      });
      const result = {
        score: correct * 10,
        correct,
        wrong: N - correct,
        total: N,
        answers,
        durationMs: Date.now() - startedAt,
        completedAt: new Date().toISOString()
      };
      renderGameResult(container, "REQUIZ", result, onFinish, true);
    }
    window.addEventListener("message", onMessage);

    return () => {
      window.removeEventListener("message", onMessage);
    };
  }

  /* =========================================================
   * GAME 3: MINDRUSH (10 Soal Tebak-Tebakan, Susun Huruf, & Kata)
   * ========================================================= */
  function mountMindrush(container, existingResult, onFinish) {
    if (existingResult) {
      renderGameResult(container, "MINDRUSH", existingResult, onFinish);
      return () => {};
    }

    const QUESTIONS = DATA.MINDRUSH_QUESTIONS;
    const startedAt = Date.now();
    let currentIndex = 0;
    let correctCount = 0;
    const answers = {};
    let selectedTileIndices = [];
    let resolved = false;

    function renderQuestion() {
      const q = QUESTIONS[currentIndex];
      selectedTileIndices = [];
      resolved = false;

      container.innerHTML = `
        <div class="game-arena mindrush-arena">
          <div class="arena-header">
            <div>
              <span class="eyebrow text-brand">Game 03 · MINDRUSH</span>
              <h1 class="font-serif arena-title">Teka-Teki, Susun Huruf &amp; Kata</h1>
              <p class="arena-sub">Baca petunjuk dengan saksama, lalu susun ubin huruf/kata atau ketik jawaban yang paling tepat.</p>
            </div>
            <div class="arena-stats">
              <div class="stat-pill"><span>Soal</span><strong>${currentIndex + 1} / ${QUESTIONS.length}</strong></div>
              <div class="stat-pill"><span>Skor Sementara</span><strong>${correctCount * 10}</strong></div>
            </div>
          </div>

          <div class="mindrush-card">
            <div class="mindrush-meta">
              <span class="mindrush-mode-tag">${q.badge}</span>
              ${q.hint ? `<span class="eyebrow text-muted-foreground">Petunjuk: ${q.hint}</span>` : ""}
            </div>
            <p class="mindrush-prompt font-serif">${q.prompt}</p>

            <div id="mr-interaction"></div>

            <div class="mindrush-actions" id="mr-actions">
              ${
                q.mode !== "text"
                  ? `<button type="button" class="btn-secondary" id="mr-reset-btn">Ulangi Susunan</button>`
                  : ""
              }
              <button type="button" class="btn-primary" id="mr-submit-btn">Kirim Jawaban</button>
            </div>

            <div class="game-modal-fb hidden" id="mr-feedback" role="status"></div>
          </div>
        </div>
      `;

      const interactionEl = container.querySelector("#mr-interaction");
      const actionsEl = container.querySelector("#mr-actions");
      const feedbackEl = container.querySelector("#mr-feedback");

      function paintTileMode() {
        const isLetters = q.mode === "letters";
        const answerSlotHtml =
          selectedTileIndices.length === 0
            ? `<span class="guess-placeholder">${
                isLetters ? "Klik huruf acak di bawah..." : "Klik kata di bawah secara berurutan..."
              }</span>`
            : selectedTileIndices
                .map(
                  (tIdx, pos) =>
                    `<button type="button" class="guess-slot-chip ${isLetters ? "is-letter" : ""}" data-mr-slot="${pos}">${q.tiles[tIdx]}</button>`
                )
                .join("");

        const tilesHtml = q.tiles
          .map((tile, i) => {
            const used = selectedTileIndices.includes(i);
            return `<button type="button" class="guess-tile-btn ${isLetters ? "is-letter" : ""} ${used ? "is-used" : ""}" data-mr-tile="${i}" ${used ? "disabled" : ""}>${tile}</button>`;
          })
          .join("");

        interactionEl.innerHTML = `
          <div class="guess-answer-zone">${answerSlotHtml}</div>
          <div class="guess-tiles-zone ${isLetters ? "is-letters" : "is-words"}">${tilesHtml}</div>
        `;

        interactionEl.querySelectorAll("[data-mr-slot]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (resolved) return;
            selectedTileIndices.splice(Number(btn.dataset.mrSlot), 1);
            paintTileMode();
          });
        });

        interactionEl.querySelectorAll("[data-mr-tile]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (resolved) return;
            const tIdx = Number(btn.dataset.mrTile);
            if (!selectedTileIndices.includes(tIdx)) {
              selectedTileIndices.push(tIdx);
              paintTileMode();
            }
          });
        });
      }

      if (q.mode === "text") {
        interactionEl.innerHTML = `
          <div class="mr-text-wrap">
            <label for="mr-text-input" class="sr-only">Kolom jawaban teka-teki</label>
            <input id="mr-text-input" type="text" class="mr-input" autocomplete="off" placeholder="${q.placeholder || "Ketik jawabanmu..."}" />
          </div>
        `;
        const input = interactionEl.querySelector("#mr-text-input");
        input.focus();
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submitAnswer();
          }
        });
      } else {
        paintTileMode();
        const resetBtn = container.querySelector("#mr-reset-btn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            if (resolved) return;
            selectedTileIndices = [];
            paintTileMode();
          });
        }
      }

      function getSubmittedValue() {
        if (q.mode === "text") {
          return interactionEl.querySelector("#mr-text-input").value;
        }
        const parts = selectedTileIndices.map((idx) => q.tiles[idx]);
        return q.mode === "letters" ? parts.join("") : parts.join(" ");
      }

      function submitAnswer() {
        if (resolved) return;
        const rawVal = getSubmittedValue();
        const norm = normalizeText(rawVal);

        if (!norm) {
          feedbackEl.className = "game-modal-fb is-warn";
          feedbackEl.textContent = "Silakan isi atau susun jawaban terlebih dahulu.";
          feedbackEl.classList.remove("hidden");
          return;
        }

        resolved = true;
        const accepted = q.acceptedAnswers.map(normalizeText);
        const isCorrect = accepted.includes(norm);
        if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playSfx(isCorrect ? "correct" : "wrong");
        if (isCorrect) correctCount += 1;
        answers[q.id] = { chosen: rawVal, correct: isCorrect };

        actionsEl.classList.add("hidden");
        if (q.mode === "text") {
          interactionEl.querySelector("#mr-text-input").disabled = true;
        }

        const isLast = currentIndex === QUESTIONS.length - 1;
        feedbackEl.className = `game-modal-fb ${isCorrect ? "is-correct" : "is-wrong"}`;
        feedbackEl.innerHTML = `
          <p class="fb-heading">${
            isCorrect ? "Benar (+10 poin)" : `Kurang tepat (Jawaban benar: ${q.answer})`
          }</p>
          <p class="fb-body">${q.explanation}</p>
          <button type="button" class="btn-primary" id="mr-next-btn">
            ${isLast ? "Lihat Skor Akhir" : "Soal Berikutnya"}
          </button>
        `;
        feedbackEl.classList.remove("hidden");

        feedbackEl.querySelector("#mr-next-btn").addEventListener("click", () => {
          if (isLast) {
            const result = {
              score: correctCount * 10,
              correct: correctCount,
              wrong: QUESTIONS.length - correctCount,
              total: QUESTIONS.length,
              answers,
              durationMs: Date.now() - startedAt,
              completedAt: new Date().toISOString()
            };
            renderGameResult(container, "MINDRUSH", result, onFinish, true);
          } else {
            currentIndex += 1;
            renderQuestion();
          }
        });
      }

      container.querySelector("#mr-submit-btn").addEventListener("click", submitAnswer);
    }

    renderQuestion();
    return () => {};
  }

  /* =========================================================
   * HALAMAN HASIL GAME & KATEGORI EVALUASI
   * ========================================================= */
  function renderGameResult(container, gameName, result, onFinish, notifyCaller = false) {
    const state = STORAGE.getState();
    const userName = state.user.nama || "Peserta";
    const evalInfo = evaluateScore(result.score);

    if (notifyCaller && typeof onFinish === "function") {
      onFinish(gameName.toLowerCase(), result);
    }
    if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playSfx("score");

    /* Pop up hasil (tanpa halaman baru): kalimat evaluasi muncul lebih dulu, lalu skor di bawahnya */
    const old = document.getElementById("game-result-popup");
    if (old) old.remove();
    const pop = document.createElement("div");
    pop.id = "game-result-popup";
    pop.className = "gres-backdrop";
    pop.innerHTML = `
      <div class="gres-card" role="dialog" aria-modal="true" aria-labelledby="gres-msg">
        <p id="gres-msg" class="gres-msg font-serif">${evalInfo.message}</p>
        <div class="gres-score" aria-live="polite">
          <span class="gres-score-label">Skor ${escapeHtml(userName)}</span>
          <strong class="gres-score-num font-serif"><span id="gres-num">0</span><small> / 100</small></strong>
          ${
            result.durationMs
              ? `<span class="gres-time">Waktu pengerjaan ${formatDuration(result.durationMs)}</span>`
              : ""
          }
        </div>
        <button type="button" class="btn-primary btn-lg gres-btn" id="result-posttest-btn">Lihat Leaderboards</button>
      </div>
    `;
    document.body.appendChild(pop);

    const numEl = pop.querySelector("#gres-num");
    const target = Math.round(result.score);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target === 0) {
      numEl.textContent = String(target);
    } else {
      const start = performance.now() + 650;
      const dur = 900;
      const tick = (now) => {
        if (!document.body.contains(pop)) return;
        const t = Math.min(1, Math.max(0, (now - start) / dur));
        numEl.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    const btn = pop.querySelector("#result-posttest-btn");
    btn.focus({ preventScroll: true });
    btn.addEventListener("click", () => {
      pop.remove();
      if (window.PAHAM_LEADERBOARD) {
        window.PAHAM_LEADERBOARD.show({ highlightId: result.leaderboardId || null });
      } else if (typeof window.PAHAM_APP_GO_POSTTEST === "function") {
        window.PAHAM_APP_GO_POSTTEST();
      }
    });
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(total / 60);
    const sec = total % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  return {
    evaluateScore,
    mountGuessGame,
    mountShinfact,
    mountRequiz,
    mountMindrush,
    renderGameResult
  };
})();
