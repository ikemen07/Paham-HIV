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
            <h3 class="font-serif arena-title">Temukan 10 Pita Merah Tersembunyi</h3>
            <p class="arena-sub">Ketuk atau klik 10 pita merah pada ilustrasi klinik di bawah. Setiap pita membuka 1 pertanyaan Mitos atau Fakta.</p>
          </div>
          <div class="arena-stats">
            <div class="stat-pill"><span>Ditemukan</span><strong id="sh-found">0 / ${TARGET_COUNT}</strong></div>
            <div class="stat-pill"><span>Skor Sementara</span><strong id="sh-score">0</strong></div>
          </div>
        </div>

        <div class="shinfact-toolbar">
          <button type="button" class="btn-secondary btn-sm" id="sh-hint-btn">Beri Petunjuk Lokasi</button>
          <span class="arena-tip" id="sh-status-msg">Cari pita merah yang tersembunyi di berbagai sudut ruangan.</span>
        </div>

        <div class="shinfact-board" id="sh-board">
          <img src="assets/media/shinfact-clinic.jpg" alt="Ilustrasi ruang klinik anak dengan pita merah tersembunyi" width="1024" height="576" class="shinfact-img">
          <div class="shinfact-hotspots" id="sh-hotspots"></div>
        </div>
      </div>
    `;

    const foundEl = container.querySelector("#sh-found");
    const scoreEl = container.querySelector("#sh-score");
    const msgEl = container.querySelector("#sh-status-msg");
    const hotspotsEl = container.querySelector("#sh-hotspots");
    const hintBtn = container.querySelector("#sh-hint-btn");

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

    hintBtn.addEventListener("click", () => {
      const unfound = [...hotspotsEl.querySelectorAll(".shinfact-spot:not(.is-found)")];
      if (!unfound.length) return;
      const pick = unfound[0];
      pick.classList.add("is-hinted");
      msgEl.textContent = "Perhatikan tanda lingkaran berkedip pada gambar untuk membantu menemukan pita merah.";
      setTimeout(() => pick.classList.remove("is-hinted"), 2600);
    });

    function handleSpotClick(spot, btn) {
      if (modalOpen || foundHotspots.has(spot.id) || answeredCount >= TARGET_COUNT) return;
      const q = DATA.SHINFACT_QUESTIONS[answeredCount];
      if (!q) return;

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
      releaseFocus = trapFocus(overlay, btn, () => hotspotsEl.querySelector(".shinfact-spot:not(:disabled)") || hintBtn);
      opts[0].focus();

      opts.forEach((optBtn) => {
        optBtn.addEventListener("click", () => {
          const chosen = optBtn.dataset.val;
          const isCorrect = chosen === q.answer;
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
   * GAME 2: REQUIZ (Carousel Kartu 3D Proyek Asli + 10 Soal A/B/C)
   * ========================================================= */
  function mountRequiz(container, existingResult, onFinish) {
    if (existingResult) {
      renderGameResult(container, "REQUIZ", existingResult, onFinish);
      return () => {};
    }

    const QUESTIONS = DATA.REQUIZ_QUESTIONS;
    const N = QUESTIONS.length;
    const answers = {};
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = null;
    let dialog = null;

    const wrap = (k) => ((((k + N / 2) % N) + N) % N) - N / 2;
    const ease = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

    const svgFilters = QUESTIONS.map(
      (_, i) => `
      <filter id="rq-ca-${i}" x="-45%" y="-30%" width="190%" height="160%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="0 0" result="b"></feGaussianBlur>
        <feOffset in="b" dx="0" result="ro"></feOffset>
        <feColorMatrix in="ro" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"></feColorMatrix>
        <feOffset in="b" dx="0" result="bo"></feOffset>
        <feColorMatrix in="bo" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bl"></feColorMatrix>
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"></feColorMatrix>
        <feBlend in="r" in2="g" mode="screen" result="rg"></feBlend>
        <feBlend in="rg" in2="bl" mode="screen"></feBlend>
      </filter>`
    ).join("");

    const cardButtons = QUESTIONS.map(
      (q, i) => `
      <button data-card="${i}" type="button" aria-label="Pertanyaan ${q.id} dari ${N}: ${q.question} Belum dijawab." class="requiz-card-btn ${q.color}">
        <div class="requiz-card-filter" style="filter:url(#rq-ca-${i})">
          <div class="requiz-card-face">
            <span aria-hidden="true" class="requiz-card-bgnum font-serif">${String(q.id).padStart(2, "0")}</span>
            <span aria-hidden="true" class="requiz-card-stripe"></span>
            <div class="requiz-card-top">
              <span>No. ${String(q.id).padStart(2, "0")}</span>
              <span class="requiz-badge">Belum</span>
            </div>
            <div class="requiz-card-bottom">
              <p class="requiz-card-title font-serif">${q.short}</p>
              <p class="requiz-card-tap">Ketuk untuk menjawab</p>
            </div>
          </div>
        </div>
        <span aria-hidden="true" class="requiz-card-ring"></span>
      </button>`
    ).join("");

    const progressBars = QUESTIONS.map(
      (q) => `
      <li aria-label="Pertanyaan ${String(q.id).padStart(2, "0")}: belum dijawab">
        <div class="rq-bar"></div>
        <p class="eyebrow">${String(q.id).padStart(2, "0")}</p>
      </li>`
    ).join("");

    container.innerHTML = `
      <div class="game-arena requiz-arena">
        <div class="arena-header">
          <div>
            <span class="eyebrow text-brand">Game 02 · REQUIZ (Quizilla)</span>
            <h3 class="font-serif arena-title">Pilih Kartu &amp; Jawab 10 Kuis</h3>
            <p class="arena-sub">Geser atau ketuk salah satu kartu 3D di bawah ini, lalu pilih jawaban A, B, atau C yang paling tepat.</p>
          </div>
          <div class="arena-stats">
            <div class="stat-pill"><span>Terjawab</span><strong id="rq-answered">0 / ${N}</strong></div>
            <div class="stat-pill"><span>Skor Sementara</span><strong id="rq-score">0</strong></div>
          </div>
        </div>

        <div id="requiz-carousel-wrap" class="requiz-stage-wrap">
          <svg width="0" height="0" aria-hidden="true" class="svg-defs"><defs>${svgFilters}</defs></svg>
          <section id="requiz-stage" aria-roledescription="carousel" aria-label="Kartu pertanyaan REQUIZ" tabindex="0" class="requiz-stage">
            <div class="requiz-track">${cardButtons}</div>
            <div aria-hidden="true" class="requiz-lens"><span class="requiz-lens-label">Jawab</span></div>
            <div class="requiz-hud">
              <div class="requiz-caption fade">
                <h4 class="font-serif">${QUESTIONS[0].short}</h4>
                <p>${QUESTIONS[0].question}</p>
              </div>
              <div class="requiz-controls">
                <button type="button" aria-label="Kartu sebelumnya" id="rq-prev">←</button>
                <span id="rq-counter">01 / ${N}</span>
                <button type="button" aria-label="Kartu berikutnya" id="rq-next">→</button>
                <span class="requiz-hint-drag">Seret · Ketuk kartu</span>
              </div>
            </div>
          </section>
        </div>

        <div class="requiz-progress-panel">
          <ol class="requiz-bars" id="rq-bars">${progressBars}</ol>
          <div class="requiz-finish-bar hidden" id="rq-finish-bar">
            <button type="button" class="btn-primary" id="rq-finish-btn">Lihat Hasil &amp; Evaluasi Skor</button>
          </div>
        </div>
      </div>
    `;

    const stage = container.querySelector("#requiz-stage");
    const cards = [...stage.querySelectorAll("[data-card]")];
    const filters = [...container.querySelectorAll("filter")];
    const lens = stage.querySelector(".requiz-lens");
    const caption = stage.querySelector(".requiz-caption");
    const prev = container.querySelector("#rq-prev");
    const next = container.querySelector("#rq-next");
    const counter = container.querySelector("#rq-counter");
    const answeredEl = container.querySelector("#rq-answered");
    const scoreEl = container.querySelector("#rq-score");
    const bars = [...container.querySelectorAll("#rq-bars li")];
    const finishBar = container.querySelector("#rq-finish-bar");
    const finishBtn = container.querySelector("#rq-finish-btn");

    const st = {
      rot: 0,
      target: 0,
      vel: 0,
      intro: reduced ? 1 : 0,
      drag: null,
      introStart: performance.now()
    };
    let current = -1;

    function frame(now) {
      const W = stage.clientWidth || 800;
      const H = stage.clientHeight || 520;
      const cw = Math.max(150, Math.min(W * 0.16, 260));
      const ch = cw * 0.96;
      const gap = Math.max(cw * 1.12, W * 0.185);

      if (st.intro >= 0 && st.intro < 1) {
        st.intro = Math.min(1, (now - st.introStart) / 1400);
      }
      if (!st.drag) {
        const old = st.rot;
        st.rot += (st.target - st.rot) * (reduced ? 1 : 0.12);
        st.vel = st.rot - old;
      }

      const speed = Math.abs(st.vel);
      const centre = ((Math.round(wrap(st.target)) % N) + N) % N;
      if (centre !== current) {
        current = centre;
        const q = QUESTIONS[current];
        caption.querySelector("h4").textContent = q.short;
        caption.querySelector("p").textContent = q.question;
        caption.classList.remove("fade");
        void caption.offsetWidth;
        caption.classList.add("fade");
        counter.textContent = `${String(current + 1).padStart(2, "0")} / ${N}`;
        stage.setAttribute("aria-label", `Kartu pertanyaan, ${q.short}`);
      }

      cards.forEach((c, i) => {
        c.style.width = `${cw}px`;
        c.style.height = `${ch}px`;
        const k = wrap(i - st.rot);
        const a = Math.abs(k);
        const t = st.intro < 0 ? 0 : ease((st.intro * 1400 - (k + 4) * 55) / 950);
        const x0 = W / 2 + k * W * 0.118;
        const y0 = H / 2 + Math.sin(k * 1.1 + 0.6) * H * 0.14;
        const x1 = W / 2 + k * gap;
        const y1 = H / 2 - 22;
        const sc0 = 0.35;
        const sc1 = 1 + 0.08 * Math.min(a, 3.2);
        const x = x0 + (x1 - x0) * t - cw / 2;
        const y = y0 + (y1 - y0) * t - ch / 2;
        const ry = -k * 22 * t;
        const z = 20 * a * t;
        const sc = sc0 + (sc1 - sc0) * t;
        c.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) scale(${sc})`;
        c.style.zIndex = String(100 + Math.round(a * 2));
        c.style.opacity = String(
          st.intro < 0 ? 0 : t < 0.98 ? 1 : Math.max(0, Math.min(1, 1 - (a - 2.4) / 1.4))
        );
        const amt = reduced ? 0 : Math.min(3.5, a * 0.3 + speed * 55 + (1 - t) * 1.8);
        const f = filters[i];
        if (f) {
          f.querySelector("feGaussianBlur").setAttribute("stdDeviation", `${amt.toFixed(2)} 0`);
          f.querySelector('[result="ro"]').setAttribute("dx", (-amt * 0.75).toFixed(2));
          f.querySelector('[result="bo"]').setAttribute("dx", (amt * 0.75).toFixed(2));
        }
      });

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".requiz-controls")) return;
      const hit = e.target.closest("[data-card]");
      st.drag = { x: e.clientX, rot: st.rot, moved: 0, hit: hit ? Number(hit.dataset.card) : null };
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      if (lens) {
        lens.style.transform = `translate3d(${e.clientX - r.left - 36}px, ${e.clientY - r.top - 36}px, 0)`;
      }
      const d = st.drag;
      if (!d) return;
      const dx = e.clientX - d.x;
      d.moved = Math.max(d.moved, Math.abs(dx));
      const old = st.rot;
      st.rot = d.rot - dx / Math.max(stage.clientWidth * 0.18, 160);
      st.vel = st.rot - old;
    });

    let lastPointerActionAt = 0;

    stage.addEventListener("pointerup", () => {
      const d = st.drag;
      st.drag = null;
      if (!d) return;
      if (d.moved < 6) {
        if (d.hit !== null) {
          lastPointerActionAt = Date.now();
          st.target = st.rot + wrap(d.hit - st.rot);
          openQuestion(d.hit);
        }
        st.target = Math.round(st.target);
        return;
      }
      lastPointerActionAt = Date.now();
      st.target = Math.round(st.rot - st.vel * 2);
    });

    stage.addEventListener("pointercancel", () => {
      st.drag = null;
    });
    stage.addEventListener("pointerenter", () => {
      if (lens) lens.style.opacity = "1";
    });
    stage.addEventListener("pointerleave", () => {
      if (lens) lens.style.opacity = "0";
    });

    const go = (dir) => {
      st.target = Math.round(st.target) + dir;
    };
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    });
    cards.forEach((card, i) => {
      card.addEventListener("click", () => {
        if (Date.now() - lastPointerActionAt < 300) return;
        st.target = st.rot + wrap(i - st.rot);
        openQuestion(i);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openQuestion(i);
        }
      });
    });

    let releaseQuestionFocus = null;
    let questionOpener = null;
    function closeQuestion() {
      if (dialog) dialog.remove();
      dialog = null;
      document.body.style.overflow = "";
      if (releaseQuestionFocus) {
        releaseQuestionFocus();
        releaseQuestionFocus = null;
      }
    }

    function onEsc(e) {
      if (e.key === "Escape") closeQuestion();
    }
    window.addEventListener("keydown", onEsc);

    function updateProgress() {
      const answeredKeys = Object.keys(answers);
      const correct = answeredKeys.filter((id) => answers[id].correct).length;
      answeredEl.textContent = `${answeredKeys.length} / ${N}`;
      scoreEl.textContent = `${correct * 10}`;

      QUESTIONS.forEach((q, i) => {
        const rec = answers[q.id];
        const card = cards[i];
        const badge = card.querySelector(".requiz-badge");
        const barDiv = bars[i].querySelector(".rq-bar");

        if (rec) {
          badge.textContent = rec.correct ? "Benar" : "Salah";
          badge.classList.add("is-answered");
          barDiv.className = `rq-bar ${rec.correct ? "is-correct" : "is-wrong"}`;
          card.setAttribute(
            "aria-label",
            `Pertanyaan ${q.id} dari ${N}: ${q.question} Dijawab ${rec.chosen}, ${rec.correct ? "Benar" : "Salah"}.`
          );
        }
      });

      if (answeredKeys.length === N) {
        finishBar.classList.remove("hidden");
      }
    }

    function finalizeRequiz() {
      closeQuestion();
      if (rafId) cancelAnimationFrame(rafId);
      const correct = Object.values(answers).filter((a) => a.correct).length;
      const result = {
        score: correct * 10,
        correct,
        wrong: N - correct,
        total: N,
        answers,
        completedAt: new Date().toISOString()
      };
      renderGameResult(container, "REQUIZ", result, onFinish, true);
    }

    finishBtn.addEventListener("click", finalizeRequiz);

    function openQuestion(index) {
      const opener = dialog ? questionOpener : document.activeElement;
      closeQuestion();
      questionOpener = opener;
      const q = QUESTIONS[index];
      if (!q) return;

      const existing = answers[q.id];
      const overlay = document.createElement("div");
      overlay.className = "game-modal-backdrop fade";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", q.short);
      overlay.setAttribute("aria-describedby", "rq-modal-q");

      const optionsHtml = Object.entries(q.options)
        .map(([key, text]) => {
          let cls = "requiz-opt-btn";
          if (existing) {
            if (key === q.answer) cls += " is-correct";
            else if (key === existing.chosen && !existing.correct) cls += " is-wrong";
          }
          return `
            <button type="button" class="${cls}" data-opt="${key}" ${existing ? "disabled" : ""}>
              <span class="opt-letter">${key}</span>
              <span class="opt-text">${text}</span>
            </button>`;
        })
        .join("");

      overlay.innerHTML = `
        <div class="requiz-modal-card ${q.color} pop">
          <div class="requiz-modal-top">
            <span class="eyebrow">Pertanyaan ${String(q.id).padStart(2, "0")} / ${N}</span>
            <button type="button" class="requiz-close-btn" data-close="true" aria-label="Tutup dialog">Tutup</button>
          </div>
          <p class="requiz-modal-q font-serif" id="rq-modal-q">${q.question}</p>
          <div class="requiz-modal-opts">${optionsHtml}</div>
          <div class="game-modal-fb ${existing ? (existing.correct ? "is-correct" : "is-wrong") : "hidden"}" id="rq-modal-fb">
            ${
              existing
                ? `<p class="fb-heading">${existing.correct ? "Jawaban Benar (+10 poin)" : `Jawaban Kurang Tepat (Kunci: ${q.answer})`}</p>
                   <p class="fb-body">${q.explanation}</p>
                   <button type="button" class="btn-primary" id="rq-next-card-btn">${
                     Object.keys(answers).length === N ? "Lihat Hasil Akhir" : "Lanjut Kartu Berikutnya"
                   }</button>`
                : ""
            }
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      document.body.style.overflow = "hidden";
      dialog = overlay;
      releaseQuestionFocus = trapFocus(overlay, opener);
      const firstFocus =
        overlay.querySelector("#rq-next-card-btn") || overlay.querySelector("[data-opt]:not(:disabled)") || overlay.querySelector("[data-close]");
      if (firstFocus) firstFocus.focus();

      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeQuestion();
      });
      overlay.querySelector("[data-close]").addEventListener("click", closeQuestion);

      const fb = overlay.querySelector("#rq-modal-fb");
      const attachNextListener = () => {
        const nextCardBtn = overlay.querySelector("#rq-next-card-btn");
        if (!nextCardBtn) return;
        nextCardBtn.addEventListener("click", () => {
          const nextIdx = QUESTIONS.findIndex((item) => !answers[item.id]);
          if (nextIdx === -1) {
            finalizeRequiz();
          } else {
            st.target = st.rot + wrap(nextIdx - st.rot);
            openQuestion(nextIdx);
          }
        });
      };
      attachNextListener();

      overlay.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answers[q.id]) return;
          const chosen = btn.dataset.opt;
          const isCorrect = chosen === q.answer;
          answers[q.id] = { chosen, correct: isCorrect };
          updateProgress();

          overlay.querySelectorAll("[data-opt]").forEach((b) => {
            b.disabled = true;
            if (b.dataset.opt === q.answer) b.classList.add("is-correct");
            else if (b.dataset.opt === chosen && !isCorrect) b.classList.add("is-wrong");
          });

          const doneAll = Object.keys(answers).length === N;
          fb.className = `game-modal-fb ${isCorrect ? "is-correct" : "is-wrong"}`;
          fb.innerHTML = `
            <p class="fb-heading">${
              isCorrect ? "Jawaban Benar (+10 poin)" : `Jawaban Kurang Tepat (Kunci: ${q.answer})`
            }</p>
            <p class="fb-body">${q.explanation}</p>
            <button type="button" class="btn-primary" id="rq-next-card-btn">${
              doneAll ? "Lihat Hasil Akhir" : "Lanjut Kartu Berikutnya"
            }</button>
          `;
          fb.classList.remove("hidden");
          attachNextListener();
          const nextFocus = overlay.querySelector("#rq-next-card-btn");
          if (nextFocus) nextFocus.focus();
        });
      });
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onEsc);
      closeQuestion();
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
              <h3 class="font-serif arena-title">Teka-Teki, Susun Huruf &amp; Kata</h3>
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
        </div>
        <button type="button" class="btn-primary btn-lg gres-btn" id="result-posttest-btn">POSTTEST</button>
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
      if (typeof window.PAHAM_APP_GO_POSTTEST === "function") {
        window.PAHAM_APP_GO_POSTTEST();
      }
    });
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
