/**
 * Pengontrol Utama Alur PAHAM HIV
 * Alur:
 *   1. Halaman 1: Formulir Registrasi
 *   2. Halaman 2: Jelajah 2D ("Perjalanan Pengetahuan": buku, 7 papan, 3 jembatan NPC + tebak-tebakan,
 *                 gerbang pencegahan + 5 papan ABCDE, notifikasi selesai, pertanyaan stigma + video,
 *                 dan 3 jalan pilihan game di ujung perjalanan)
 *   3. Halaman 3: Arena Game (Game 1 SHINFACT / Game 2 REQUIZ / Game 3 MINDRUSH + Skor Akhir)
 *   4. Halaman 4: Post-Test
 *   5. Halaman 5: Kalimat Penutup (satu-satunya halaman yang menampilkan footer)
 */
(() => {
  const DATA = window.PAHAM_DATA;
  const STORAGE = window.PAHAM_STORAGE;
  const GAMES = window.PAHAM_GAMES;
  const CONFIG = window.PAHAM_CONFIG;

  const mainEl = document.getElementById("app-main");
  const headerEl = document.getElementById("app-header");
  const footerEl = document.getElementById("app-footer");
  const avatarEl = document.getElementById("header-avatar");
  const userNameEl = document.getElementById("header-user-name");
  const themeBtn = document.getElementById("theme-toggle-btn");
  const resetSessionBtn = document.getElementById("reset-session-btn");

  let activeCleanup = null;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function avatarImgSrc(jk) {
    return jk === "Laki-laki" ? "assets/media/man.png" : "assets/media/woman.png";
  }

  function ribbonSvg(className = "ribbon-svg") {
    return `
      <svg class="${className}" viewBox="0 0 64 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 76L36.5 41C40.5 31.5 41 21 36.5 14C33 8.5 26 8.5 22.5 14C18 21 19 31.5 23.5 41L42 76" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M22 76L36.5 41C40.5 31.5 41 21 36.5 14C33 8.5 26 8.5 22.5 14C18 21 19 31.5 23.5 41L42 76" stroke="var(--brand)" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const routeAnnouncerEl = document.getElementById("route-announcer");
  let hasNavigated = false;

  function applyTheme(theme) {
    const isDark = theme !== "light";
    document.documentElement.classList.toggle("dark", isDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", isDark ? "#030304" : "#f8f5ef");
    if (themeBtn) {
      themeBtn.textContent = isDark ? "Terang" : "Gelap";
      themeBtn.setAttribute("aria-label", isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const nextTheme = STORAGE.getState().theme === "light" ? "dark" : "light";
      STORAGE.update((s) => {
        s.theme = nextTheme;
      });
      applyTheme(nextTheme);
    });
  }

  function confirmReset() {
    const ok = window.confirm(
      "Mulai sesi baru dari awal? Data identitas dan progres perjalanan di browser ini akan direset."
    );
    if (!ok) return;
    STORAGE.resetAll();
    navigateTo(1);
  }

  if (resetSessionBtn) {
    resetSessionBtn.addEventListener("click", confirmReset);
  }

  function navigateTo(pageNum, unlockIfNeeded = false, withTransition = false) {
    const TR = window.PAHAM_TRANSITION;
    if (TR && TR.isBusy()) return;
    const target = Math.max(1, Math.min(5, pageNum));
    if (withTransition && TR) {
      if (target > STORAGE.getState().maxUnlockedPage && !unlockIfNeeded) return;
      TR.swipeUp(() => goToPage(pageNum, unlockIfNeeded, true));
      return;
    }
    goToPage(pageNum, unlockIfNeeded, false);
  }

  function goToPage(pageNum, unlockIfNeeded, instant) {
    const resultPopup = document.getElementById("game-result-popup");
    if (resultPopup) resultPopup.remove();
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
    const state = STORAGE.getState();
    const target = Math.max(1, Math.min(5, pageNum));
    if (unlockIfNeeded && target > state.maxUnlockedPage) {
      STORAGE.update((s) => {
        s.maxUnlockedPage = target;
      });
    }
    if (target > STORAGE.getState().maxUnlockedPage) {
      return;
    }
    hasNavigated = true;
    STORAGE.update((s) => {
      s.currentPage = target;
    });
    if (instant) window.scrollTo(0, 0);
    renderChrome();
    renderCurrentPage();
    if (!instant) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    announceRoute(target);
  }

  function announceRoute(pageNum) {
    const page = DATA.PAGES.find((p) => p.id === pageNum);
    if (page) document.title = `${page.title} · PAHAM HIV`;
    if (!hasNavigated) return;
    mainEl.focus({ preventScroll: true });
    if (routeAnnouncerEl && page) {
      routeAnnouncerEl.textContent = `${page.title}`;
    }
  }

  window.PAHAM_APP_GO_POSTTEST = () => navigateTo(4, true, true);
  window.PAHAM_APP_RESET_GAME_CHOICE = () => {
    if (CONFIG.RESEARCH_MODE) return;
    STORAGE.update((s) => {
      s.selectedGame = null;
      s.gameCompleted = false;
    });
    renderCurrentPage();
  };
  window.PAHAM_APP_TOGGLE_THEME = () => {
    const nextTheme = STORAGE.getState().theme === "light" ? "dark" : "light";
    STORAGE.update((s) => {
      s.theme = nextTheme;
    });
    applyTheme(nextTheme);
    return nextTheme;
  };
  window.PAHAM_APP_RESET_SESSION = confirmReset;

  /* Halaman 3 (game) dan 5 (penutup) memakai tema cerah dan muat dalam satu layar (tanpa scroll). */
  function syncViewport() {
    const state = STORAGE.getState();
    const page = state.currentPage;
    const bright = page === 3 || page === 5;
    const fit = (page === 3 && Boolean(state.selectedGame)) || page === 5;
    document.body.classList.toggle("is-bright", bright);
    document.body.classList.toggle("is-fit", fit);
    document.body.classList.toggle("has-hdr", fit && page === 3);
    document.documentElement.classList.toggle("dark", bright ? false : state.theme !== "light");
    if (fit) window.scrollTo(0, 0);
  }

  function renderChrome() {
    const state = STORAGE.getState();
    const page = state.currentPage;

    /* Profil (avatar + nama) tampil di halaman game dan Post-Test. Halaman registrasi, jelajah,
       dan penutup tidak menampilkannya. */
    if (headerEl) {
      const showHeader = page === 3 || page === 4;
      headerEl.classList.toggle("hidden", !showHeader);
      if (showHeader && state.user && state.user.nama) {
        if (avatarEl) {
          avatarEl.innerHTML = `<img src="${avatarImgSrc(state.user.jk)}" alt="Avatar ${escapeHtml(state.user.nama)}" width="44" height="44">`;
        }
        if (userNameEl) {
          userNameEl.textContent = state.user.nama;
        }
      }
    }

    /* Footer hanya ditampilkan pada halaman Kalimat Penutup (page 5) */
    if (footerEl) {
      footerEl.classList.toggle("hidden", page !== 5);
    }
    syncViewport();
  }

  function renderCurrentPage() {
    const state = STORAGE.getState();
    const page = state.currentPage;
    document.body.dataset.page = String(page);
    if (window.PAHAM_AUDIO) {
      if (page === 2) window.PAHAM_AUDIO.playBgm("journey");
      else if (page === 3 && state.selectedGame) window.PAHAM_AUDIO.playBgm(state.selectedGame);
      else if (page === 5) window.PAHAM_AUDIO.playBgm("closing");
      else window.PAHAM_AUDIO.stopBgm();
    }
    switch (page) {
      case 1:
        renderPage1();
        break;
      case 2:
        renderPage2();
        break;
      case 3:
        renderPage3();
        break;
      case 4:
        renderPage4();
        break;
      case 5:
        renderPage5();
        break;
      default:
        renderPage1();
    }
  }

  /* =========================================================
   * HALAMAN 1: REGISTRASI
   * ========================================================= */
  function renderPage1() {
    window.PAHAM_JOURNEY_PAGES.renderRegistration(mainEl, {
      state: STORAGE.getState(),
      STORAGE,
      ribbonSvg,
      onSubmit: (user) => {
        const participantId = window.PAHAM_CLOUD ? window.PAHAM_CLOUD.newId() : null;
        STORAGE.update((s) => {
          s.user = user;
          s.participantId = participantId;
          s.userDraft = {};
        });
        if (window.PAHAM_CLOUD) window.PAHAM_CLOUD.saveParticipant(participantId, user);
        navigateTo(2, true, true);
      }
    });
  }

  /* =========================================================
   * HALAMAN 2: JELAJAH (DUNIA GAME PENGETAHUAN)
   * ========================================================= */
  function renderPage2() {
    const state = STORAGE.getState();
    mainEl.innerHTML = '<div id="adv-mount"></div>';
    activeCleanup = window.PAHAM_ADVENTURE.mount(mainEl.querySelector("#adv-mount"), {
      user: state.user,
      DATA,
      CONFIG,
      STORAGE,
      ribbonSvg,
      onSelectGame: (gameId) => {
        STORAGE.update((s) => {
          s.adventureDone = true;
          s.selectedGame = gameId;
        });
        navigateTo(3, true, true);
      }
    });
  }

  /* =========================================================
   * HALAMAN 3: ARENA GAME (1: SHINFACT / 2: REQUIZ / 3: MINDRUSH)
   * ========================================================= */
  function renderPage3() {
    const state = STORAGE.getState();
    const nama = escapeHtml(state.user.nama || "Peserta");
    const chosenGame = state.selectedGame;
    const savedResult = chosenGame ? state.gameResults[chosenGame] : null;

    if (chosenGame) {
      mainEl.innerHTML = `
        <section class="page-section fade">
          <div id="active-game-mount"></div>
        </section>
      `;

      const mount = mainEl.querySelector("#active-game-mount");
      if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playBgm(chosenGame);
      const onFinish = (gameId, result) => {
        if (window.PAHAM_LEADERBOARD) {
          result.leaderboardId = window.PAHAM_LEADERBOARD.add({
            name: state.user.nama,
            game: gameId,
            score: result.score,
            durationMs: result.durationMs,
            participantId: state.participantId,
            jk: state.user.jk
          });
        }
        STORAGE.update((s) => {
          s.gameCompleted = true;
          s.gameResults[gameId] = result;
        });
      };

      if (chosenGame === "shinfact") {
        activeCleanup = GAMES.mountShinfact(mount, savedResult, onFinish);
      } else if (chosenGame === "requiz") {
        activeCleanup = GAMES.mountRequiz(mount, savedResult, onFinish);
      } else {
        activeCleanup = GAMES.mountMindrush(mount, savedResult, onFinish);
      }
      return;
    }

    const gameCards = [
      {
        id: "shinfact",
        name: "SHINFACT",
        tag: "Game 1 · Cari Pita Merah",
        themeClass: "card-shinfact",
        desc: "Cari 10 pita merah tersembunyi di ilustrasi klinik kesehatan. Setiap pita membuka 1 soal Mitos atau Fakta.",
        meta: "10 Soal · Maksimal 100 Poin"
      },
      {
        id: "requiz",
        name: "REQUIZ",
        tag: "Game 2 · Quizilla Kartu 3D",
        themeClass: "card-requiz",
        desc: "Putar dan pilih 10 kartu pertanyaan interaktif dengan pilihan A, B, dan C seputar HIV/AIDS dan anti-stigma.",
        meta: "10 Soal · Maksimal 100 Poin"
      },
      {
        id: "mindrush",
        name: "MINDRUSH",
        tag: "Game 3 · Teka-Teki & Susun Kata",
        themeClass: "card-mindrush",
        desc: "Pecahkan 10 tantangan menyusun huruf acak, menyusun kata, dan menebak istilah kunci seputar HIV/AIDS.",
        meta: "10 Soal · Maksimal 100 Poin"
      }
    ];

    mainEl.innerHTML = `
      <section class="page-section fade">
        <div class="section-eyebrow">
          <span class="eyebrow text-muted-foreground">Ujung Perjalanan</span>
          <span class="eyebrow-line"></span>
          <span class="eyebrow text-brand">Pilih Games Kamu</span>
        </div>

        <h1 class="font-serif page-title">Silakan pilih salah satu games kamu, <span class="text-brand">${nama}</span>!</h1>
        <p class="page-subtitle">Pilih salah satu permainan di bawah ini untuk menguji pengetahuanmu setelah menyelesaikan perjalanan.</p>

        <div class="game-picker-grid">
          ${gameCards
            .map(
              (g) => `
            <article class="game-pick-card ${g.themeClass}">
              <div class="gp-top">
                <span class="eyebrow">${g.tag}</span>
                ${ribbonSvg("mini-ribbon")}
              </div>
              <h2 class="font-serif gp-title">${g.name}</h2>
              <p class="gp-desc">${g.desc}</p>
              <div class="gp-meta eyebrow text-muted-foreground">${g.meta}</div>
              <button type="button" class="btn-primary gp-start-btn" data-pick-game="${g.id}">
                Mulai ${g.name}
              </button>
            </article>
          `
            )
            .join("")}
        </div>
      </section>
    `;

    mainEl.querySelectorAll("[data-pick-game]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gameId = btn.dataset.pickGame;
        STORAGE.update((s) => {
          s.selectedGame = gameId;
        });
        syncViewport();
        renderPage3();
      });
    });
  }

  /* =========================================================
   * HALAMAN 4: POST-TEST
   * ========================================================= */
  function renderPage4() {
    const state = STORAGE.getState();
    const nama = escapeHtml(state.user.nama || "Peserta");
    const ptConfig = CONFIG.POSTTEST;
    const hasGform = Boolean(ptConfig.gformUrl && ptConfig.gformUrl.trim());
    const hasLocalQuiz = Array.isArray(ptConfig.questions) && ptConfig.questions.length > 0;
    const ptState = state.postTest;

    mainEl.innerHTML = `
      <section class="page-section fade">
        <div class="section-eyebrow">
          <span class="eyebrow text-muted-foreground">Evaluasi Akhir</span>
          <span class="eyebrow-line"></span>
          <span class="eyebrow text-brand">Post-Test</span>
        </div>

        <h1 class="font-serif page-title">POST-TEST</h1>
        <p class="page-subtitle">Halo, <strong>${nama}</strong>. Tahap ini mengukur pengetahuanmu setelah mengikuti seluruh perjalanan dan permainan PAHAM HIV.</p>

        <div id="posttest-body"></div>

        <div class="page-nav-footer page-nav-end">
          <button type="button" class="btn-primary btn-lg" id="p4-next" ${
            hasLocalQuiz && !ptState.submitted ? "disabled" : ""
          }>Lanjut ke Kalimat Penutup</button>
        </div>
      </section>
    `;

    const body = mainEl.querySelector("#posttest-body");
    const nextBtn = mainEl.querySelector("#p4-next");

    if (hasGform) {
      body.innerHTML = `
        <div class="posttest-card">
          <span class="eyebrow text-brand">Kuesioner Responden (Google Form)</span>
          <h2 class="font-serif posttest-subtitle">Isi Kuesioner Post-Test Penelitian</h2>
          <p class="posttest-desc">
            Klik tombol di bawah untuk membuka kuesioner Post-Test pada Google Form. Setelah mengirim jawaban, kembali ke halaman ini untuk melanjutkan ke kalimat penutup.
          </p>
          <div class="posttest-gform-actions">
            <a href="${escapeHtml(ptConfig.gformUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-lg" id="open-gform-link">
              ${escapeHtml(ptConfig.gformButtonLabel || "Buka Post-Test Google Form")}
            </a>
          </div>
          <label class="posttest-confirm-check">
            <input type="checkbox" id="gform-done-check" ${ptState.gformOpened ? "checked" : ""}>
            <span>Saya sudah mengisi dan mengirim Post-Test melalui Google Form.</span>
          </label>
        </div>
      `;

      const gformCheck = body.querySelector("#gform-done-check");
      nextBtn.disabled = !gformCheck.checked;
      body.querySelector("#open-gform-link").addEventListener("click", () => {
        STORAGE.update((s) => {
          s.postTest.gformOpened = true;
        });
      });
      gformCheck.addEventListener("change", () => {
        if (gformCheck.checked && window.PAHAM_CLOUD) {
          window.PAHAM_CLOUD.savePosttest(STORAGE.getState().participantId, { gformConfirmed: true });
        }
        STORAGE.update((s) => {
          s.postTest.gformOpened = gformCheck.checked;
        });
        nextBtn.disabled = !gformCheck.checked;
      });
    } else if (hasLocalQuiz) {
      const questionsHtml = ptConfig.questions
        .map(
          (q, idx) => `
          <fieldset class="pt-question-item">
            <legend class="pt-q-legend">${idx + 1}. ${escapeHtml(q.question)}</legend>
            <div class="pt-options">
              ${q.options
                .map(
                  (opt) => `
                <label class="pt-opt-label">
                  <input type="radio" name="pt_${escapeHtml(q.id)}" value="${escapeHtml(opt.key)}" ${
                    ptState.answers[q.id] === opt.key ? "checked" : ""
                  } ${ptState.submitted ? "disabled" : ""}>
                  <span><strong>${escapeHtml(opt.key)}.</strong> ${escapeHtml(opt.text)}</span>
                </label>
              `
                )
                .join("")}
            </div>
          </fieldset>
        `
        )
        .join("");

      body.innerHTML = `
        <form id="posttest-quiz-form" class="posttest-card">
          ${questionsHtml}
          <p class="field-err" id="pt-err"></p>
          ${
            ptState.submitted
              ? `<div class="guess-feedback is-correct">
                  <p class="fb-title">Post-Test Telah Tersimpan</p>
                  ${
                    ptState.score !== null
                      ? `<p>Skor Post-Test: <strong>${ptState.score} / 100</strong> (${ptState.correct} dari ${ptState.total} benar)</p>`
                      : "<p>Seluruh jawaban Anda telah tercatat.</p>"
                  }
                 </div>`
              : `<button type="submit" class="btn-primary btn-lg">Kirim Jawaban Post-Test</button>`
          }
        </form>
      `;

      const form = body.querySelector("#posttest-quiz-form");
      if (form && !ptState.submitted) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const collected = {};
          let missing = false;
          ptConfig.questions.forEach((q) => {
            const checked = form.querySelector(`input[name="pt_${q.id}"]:checked`);
            if (!checked) missing = true;
            else collected[q.id] = checked.value;
          });
          const errEl = form.querySelector("#pt-err");
          if (missing) {
            errEl.textContent = "Harap jawab seluruh pertanyaan Post-Test sebelum mengirim.";
            return;
          }
          errEl.textContent = "";

          const withKey = ptConfig.questions.filter((q) => Boolean(q.answer));
          let correct = 0;
          withKey.forEach((q) => {
            if (collected[q.id] === q.answer) correct += 1;
          });
          const score = withKey.length > 0 ? Math.round((correct / withKey.length) * 100) : null;

          if (window.PAHAM_CLOUD) {
            window.PAHAM_CLOUD.savePosttest(STORAGE.getState().participantId, {
              score,
              correct,
              total: withKey.length,
              answers: collected
            });
          }
          STORAGE.update((s) => {
            s.postTest.answers = collected;
            s.postTest.submitted = true;
            s.postTest.correct = correct;
            s.postTest.total = withKey.length;
            s.postTest.score = score;
          });
          renderPage4();
        });
      }
    } else {
      body.innerHTML = `
        <div class="posttest-card is-placeholder">
          <span class="eyebrow text-brand">Area Kuesioner Post-Test</span>
          <h2 class="font-serif posttest-subtitle">Instrumen Post-Test</h2>
          <p class="posttest-desc">
            Instrumen kuesioner atau tautan Google Form Post-Test dapat ditautkan melalui <code>POSTTEST.gformUrl</code> atau <code>POSTTEST.questions</code> di <code>assets/js/config.js</code>.
          </p>
        </div>
      `;
    }

    nextBtn.addEventListener("click", () => navigateTo(5, true, true));
  }

  /* =========================================================
   * HALAMAN 5: KALIMAT PENUTUP (FOOTER DITAMPILKAN DI SINI)
   * ========================================================= */
  function renderPage5() {
    const state = STORAGE.getState();
    const nama = escapeHtml(state.user.nama || "Sahabat");

    mainEl.innerHTML = `
      <section class="page-section page-closing fade">
        <div class="closing-card">
          <h1 class="font-serif closing-headline">
            Kita semua adalah <span class="text-brand">POPULASI BERISIKO</span>, mari periksakan diri kita di layanan HIV terdekat!
          </h1>

          <div class="closing-manifesto">
            <p class="font-serif">"Pengetahuan Adalah Perlindungan, Kepedulian Adalah Kekuatan."</p>
            <p>Cegah HIV/AIDS Dari Sekarang.</p>
            <p class="closing-slogan">BE SMART, DON'T JUDGE!</p>
            <div class="closing-ribbon-wrap">
              ${ribbonSvg("closing-ribbon")}
            </div>
          </div>

          <div class="closing-thanks">
            <h2 class="font-serif thanks-title">TERIMA KASIH, ${nama}!</h2>
            <p class="author-credit">
              <span class="eyebrow text-muted-foreground">Penyusun</span>
              <strong>REYVANA NATHALIE WAWORUNTU</strong>
            </p>
          </div>

          <ul class="closing-services" aria-label="Layanan HIV">
            <li>Kemenkes</li>
            <li>Pemeriksaan rumah sakit/puskes</li>
            <li>Komisi Penanggulangan AIDS (KPA)</li>
          </ul>

          <div class="closing-actions">
            <button type="button" class="btn-primary" id="p5-restart">Mulai Sesi Baru</button>
          </div>
        </div>
      </section>
    `;

    mainEl.querySelector("#p5-restart").addEventListener("click", () => {
      STORAGE.resetAll();
      navigateTo(1);
    });
  }

  /* Inisialisasi awal: jika state lama punya currentPage > 5, normalkan ke 1..5 */
  const initPage = STORAGE.getState().currentPage;
  if (initPage > 5) {
    STORAGE.update((s) => {
      s.currentPage = 1;
      s.maxUnlockedPage = 1;
    });
  }

  applyTheme(STORAGE.getState().theme);
  renderChrome();
  renderCurrentPage();
  announceRoute(STORAGE.getState().currentPage);
})();
