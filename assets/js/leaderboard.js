/**
 * Leaderboards PAHAM HIV
 * - Menyimpan hasil tiap game (nama, game, skor, waktu pengerjaan) di localStorage perangkat ini.
 * - Urutan: skor tertinggi dulu; jika skor sama, waktu pengerjaan tercepat di atas.
 * - Tombol "Posttest" di papan mengarahkan ke halaman Post-Test.
 */
window.PAHAM_LEADERBOARD = (() => {
  const KEY = "paham_hiv_leaderboard_v1";
  const RESET_KEY = "paham_hiv_lb_reset_at_v1";
  
  const esc = (str) =>
    String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  function getResetAt() {
    try {
      return Number(window.localStorage.getItem(RESET_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  /* Hanya skor yang masih aktif di leaderboard publik (bukan arsip hasil reset admin) */
  function loadPublic() {
    const resetAt = getResetAt();
    return load().filter((e) => !e.hidden && (!resetAt || (Number(e.at) || 0) > resetAt));
  }

  /* Soft-reset lokal: sembunyikan dari leaderboard user tanpa menghapus data untuk admin */
  function softResetLocal() {
    const now = Date.now();
    const list = load();
    let count = 0;
    const updated = list.map((e) => {
      if (!e.hidden) count += 1;
      return { ...e, hidden: true };
    });
    save(updated);
    try {
      window.localStorage.setItem(RESET_KEY, String(now));
    } catch {
      /* abaikan */
    }
    return { archivedCount: count, resetAt: new Date(now).toISOString() };
  }

  function save(list) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 500)));
    } catch {
      /* penyimpanan diblokir: papan tetap tampil dari sesi ini */
    }
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function sorted(list) {
    return [...list].sort((a, b) => b.score - a.score || (a.durationMs || 0) - (b.durationMs || 0) || (a.at || 0) - (b.at || 0));
  }

  function add({ name, game, score, durationMs, participantId, jk }) {
    const entry = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      participantId: participantId || null,
      name: String(name || "Peserta").slice(0, 60),
      jk: String(jk || ""),
      game: String(game || ""),
      score: Math.round(Number(score) || 0),
      durationMs: Math.max(0, Math.round(Number(durationMs) || 0)),
      hidden: false,
      at: Date.now()
    };
    const list = load();
    list.push(entry);
    save(list);
    if (window.PAHAM_CLOUD) {
      window.PAHAM_CLOUD.saveScore({ ...entry, participantId });
    }
    return entry.id;
  }

  const GAMES = [
    { id: "shinfact", label: "Shinfact", tag: "SHINFACT" },
    { id: "requiz", label: "Quizilla", tag: "QUIZILLA" },
    { id: "mindrush", label: "Mindrush", tag: "MINDRUSH" }
  ];
  const labelOf = (id) => (GAMES.find((g) => g.id === id) || { label: id }).label;
  const avatarOf = (jk) => (jk === "Laki-laki" ? "assets/media/man.png" : "assets/media/woman.png");
  const TROPHY =
    '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h3a1 1 0 0 1 1 1v1a5 5 0 0 1-4.2 4.93A5.01 5.01 0 0 1 13 14.9V17h3v2h1v2H7v-2h1v-2h3v-2.1a5.01 5.01 0 0 1-3.8-2.97A5 5 0 0 1 3 7V6a1 1 0 0 1 1-1h3V3zm-2 4a3 3 0 0 0 2 2.82V7H5zm12 2.82A3 3 0 0 0 19 7h-2v2.82z"/></svg>';

  async function show({ highlightId = null } = {}) {
    const old = document.getElementById("lb-page");
    if (old) old.remove();

    const page = document.createElement("div");
    page.id = "lb-page";
    page.className = "lb-page";
    page.innerHTML = `
      <div class="lb-wrap" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <h1 id="lb-title" class="lb-title"><span class="lb-title-icon" aria-hidden="true">${TROPHY}</span>LEADERBOARD</h1>
        <p class="lb-state-msg" role="status">Memuat papan peringkat...</p>
      </div>`;
    document.body.appendChild(page);
    document.body.classList.add("lb-open");

    const local = loadPublic();
    let all = sorted(local);
    let remoteError = false;
    if (window.PAHAM_CLOUD && window.PAHAM_CLOUD.enabled) {
      const remote = await window.PAHAM_CLOUD.fetchScores();
      if (remote) {
        /* Skor milik sendiri yang belum sempat terkirim tetap ikut ditampilkan */
        const ids = new Set(remote.map((e) => e.id));
        const pending = local.filter((e) => !ids.has(e.id) && e.id === highlightId);
        all = sorted([...remote, ...pending]);
      } else {
        remoteError = true;
      }
    }

    if (!document.body.contains(page)) return;

    /* Peringkat dihitung per game: skor tertinggi, lalu waktu tercepat */
    const rankIn = new Map();
    const champs = {};
    GAMES.forEach((g) => {
      const list = all.filter((e) => e.game === g.id);
      list.forEach((e, i) => rankIn.set(e.id, i + 1));
      champs[g.id] = list[0] || null;
    });
    const champIds = new Set(Object.values(champs).filter(Boolean).map((e) => e.id));
    const me = highlightId ? all.find((e) => e.id === highlightId) : null;
    const rows = all.filter((e) => !champIds.has(e.id) && (!me || e.id !== me.id)).slice(0, 5);

    const time = (e) => `Waktu pengerjaan ${formatDuration(e.durationMs)}`;
    const podium = (g) => {
      const e = champs[g.id];
      return `
        <article class="lb-champ lb-g-${g.id}">
          <span class="lb-champ-tag">${TROPHY} JUARA 1 • ${g.tag}</span>
          ${
            e
              ? `<span class="lb-avatar lb-avatar-lg"><img src="${avatarOf(e.jk)}" alt="" width="72" height="72"></span>
                 <strong class="lb-champ-name">${esc(e.name)}</strong>
                 <span class="lb-champ-pts">${e.score} pts</span>
                 <small class="lb-time">${time(e)}</small>`
              : `<span class="lb-avatar lb-avatar-lg lb-avatar-empty" aria-hidden="true"></span>
                 <strong class="lb-champ-name lb-muted">Belum ada juara</strong>
                 <span class="lb-champ-pts lb-muted">– pts</span>`
          }
        </article>`;
    };
    const row = (e, isMe) => `
      <li class="lb-row ${isMe ? "is-me" : ""}">
        <span class="lb-rank">${rankIn.get(e.id) || "–"}</span>
        <span class="lb-avatar"><img src="${avatarOf(e.jk)}" alt="" width="40" height="40"></span>
        <span class="lb-who">
          <strong>${isMe ? `Kamu (${esc(e.name)})` : esc(e.name)}</strong>
          <span class="lb-meta"><em class="lb-pill lb-g-${e.game}">${esc(labelOf(e.game))}</em><small class="lb-time">${time(e)}</small></span>
        </span>
        <span class="lb-score">
          <b>${e.score} / 100</b>
          <span class="lb-bar" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, e.score))}%"></i></span>
        </span>
      </li>`;

    page.innerHTML = `
      <div class="lb-wrap" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <h1 id="lb-title" class="lb-title"><span class="lb-title-icon" aria-hidden="true">${TROPHY}</span>LEADERBOARD</h1>
        ${remoteError ? '<p class="lb-state-msg" role="status">Menampilkan skor tersimpan di perangkat ini karena server belum terjangkau.</p>' : ""}
        <div class="lb-podium">${GAMES.map(podium).join("")}</div>
        ${all.length === 0 ? '<p class="lb-state-msg">Belum ada skor tercatat di papan peringkat saat ini.</p>' : ""}
        ${rows.length ? `<ol class="lb-list">${rows.map((e) => row(e, false)).join("")}</ol>` : ""}
        ${me ? `<ol class="lb-list lb-list-me">${row(me, true)}</ol>` : ""}
        <button type="button" class="btn-primary btn-lg lb-posttest" id="lb-posttest-btn">Posttest</button>
      </div>`;

    const proceed = () => {
      window.removeEventListener("keydown", onEsc);
      page.remove();
      document.body.classList.remove("lb-open");
      if (typeof window.PAHAM_APP_GO_POSTTEST === "function") window.PAHAM_APP_GO_POSTTEST();
    };
    const onEsc = (e) => {
      if (e.key === "Escape") proceed();
    };
    window.addEventListener("keydown", onEsc);

    const btn = page.querySelector("#lb-posttest-btn");
    btn.focus({ preventScroll: true });
    btn.addEventListener("click", proceed);
  }

  /* Hapus permanen skor lokal berdasarkan id skor atau participantId (dipakai oleh Admin) */
  function deleteLocalEntry({ scoreId = null, participantId = null } = {}) {
    const list = load();
    const filtered = list.filter((e) => {
      if (!e) return false;
      if (scoreId && e.id === scoreId) return false;
      if (participantId && e.participantId === participantId) return false;
      return true;
    });
    save(filtered);
    return list.length - filtered.length;
  }

  return { add, show, load, loadPublic, softResetLocal, deleteLocalEntry, formatDuration };
})();
