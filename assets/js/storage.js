/**
 * Modul Penyimpanan Data Lokal PAHAM HIV
 * Menyimpan identitas responden, progres halaman, status game, skor, dan post-test
 * menggunakan localStorage dan sessionStorage agar aman dijalankan secara lokal.
 */
window.PAHAM_STORAGE = (() => {
  const STORAGE_KEY = "paham_hiv_session_v1";

  const systemTheme = () => {
    try {
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    } catch {
      return "dark";
    }
  };

  const defaultState = () => ({
    currentPage: 1,
    maxUnlockedPage: 1,
    theme: systemTheme(),
    user: {
      nama: "",
      jk: "",
      umur: "",
      status: "",
      domisili: "",
      tanggal: ""
    },
    userDraft: {},
    adventureDone: false,
    journeyProgress: {
      bookStarted: false,
      copiedBoards: [], // id papan yg sudah disalin ke buku
      bookClosedIntro: false,
      bridgesCleared: [], // 1, 2, 3
      preventionChoice: null, // "mau" | "skiplah"
      stigmaChoice: null, // "ya" | "tidak"
      videoCompleted: false
    },
    arvRevealed: false,
    guessGame: {
      stageIndex: 0,
      completedStages: [],
      results: {}
    },
    preventionChoice: null, // "mau" | "skiplah"
    preventionSeen: false,
    stigmaChoice: null, // "ya" | "tidak"
    videoCompleted: false,
    selectedGame: null, // "shinfact" | "requiz" | "mindrush"
    gameCompleted: false,
    gameResults: {
      // [gameId]: { score, correct, wrong, total, answers: {}, completedAt }
    },
    postTest: {
      gformOpened: false,
      answers: {},
      submitted: false,
      score: null,
      correct: 0,
      total: 0
    }
  });

  let state = load();

  function load() {
    const base = defaultState();
    try {
      const raw =
        window.localStorage.getItem(STORAGE_KEY) ||
        window.sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        ...base,
        ...parsed,
        user: { ...base.user, ...(parsed.user || {}) },
        journeyProgress: { ...base.journeyProgress, ...(parsed.journeyProgress || {}) },
        guessGame: { ...base.guessGame, ...(parsed.guessGame || {}) },
        gameResults: { ...(parsed.gameResults || {}) },
        postTest: { ...base.postTest, ...(parsed.postTest || {}) }
      };
    } catch {
      return base;
    }
  }

  function persist() {
    const serialized = JSON.stringify(state);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Abaikan jika storage diblokir oleh mode privat browser
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Abaikan
    }
  }

  function getState() {
    return state;
  }

  function update(mutator) {
    mutator(state);
    persist();
    return state;
  }

  function resetAll() {
    const preservedTheme = state.theme;
    state = defaultState();
    state.theme = preservedTheme;
    persist();
    return state;
  }

  function exportSummaryJSON() {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        researchMode: Boolean(window.PAHAM_CONFIG && window.PAHAM_CONFIG.RESEARCH_MODE),
        user: state.user,
        adventureDone: state.adventureDone,
        preventionChoice: state.preventionChoice,
        stigmaChoice: state.stigmaChoice,
        videoCompleted: state.videoCompleted,
        guessGame: state.guessGame,
        selectedGame: state.selectedGame,
        gameResults: state.gameResults,
        postTest: state.postTest
      },
      null,
      2
    );
  }

  return {
    getState,
    update,
    resetAll,
    exportSummaryJSON
  };
})();
