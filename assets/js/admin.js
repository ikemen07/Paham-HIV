/**
 * Portal Admin PAHAM HIV
 * - Hanya admin dengan kode akses yang dapat melihat data identitas responden,
 *   seluruh nilai game (aktif maupun yang sudah direset/diarsipkan), dan catatan Post-Test.
 * - Tombol "Reset Leaderboard Publik" menyembunyikan seluruh nilai dari leaderboard pengguna
 *   tanpa menghapus satu pun data dari database maupun penyimpanan lokal.
 */
(() => {
  const root = document.getElementById("admin-root");
  const modalRoot = document.getElementById("admin-modal-root");
  const liveEl = document.getElementById("admin-live");
  const CONFIG = window.PAHAM_CONFIG || {};
  const CLOUD = window.PAHAM_CLOUD || null;
  const LB = window.PAHAM_LEADERBOARD || null;
  const SESSION_KEY = "paham_hiv_admin_pass_v1";

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const ribbonSvg = () => `
    <svg class="adm-ribbon-svg" viewBox="0 0 64 84" fill="none" aria-hidden="true">
      <path d="M18 76L32 45L46 76" stroke="#b3261e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 40C14 25 20 8 32 8C44 8 50 25 44 40L32 54L20 40Z" stroke="#d9382e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const icons = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>'
  };

  const state = {
    passcode: "",
    sourceMode: "offline", // "supabase" | "local_fallback" | "offline"
    notice: null, // { kind: "warn" | "ok", title: string, body: string }
    tab: "combined", // "combined" | "scores" | "participants"
    search: "",
    gameFilter: "all",
    statusFilter: "all",
    loading: false,
    participants: [],
    scores: [],
    posttests: []
  };

  function announce(msg) {
    if (liveEl) liveEl.textContent = msg;
  }

  function formatDuration(ms) {
    const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  function formatDate(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function gameLabel(id) {
    const map = { shinfact: "SHINFACT", requiz: "REQUIZ (Quizilla)", mindrush: "MINDRUSH" };
    return map[String(id || "").toLowerCase()] || (id ? String(id).toUpperCase() : "-");
  }

  function gameBadgeClass(id) {
    const k = String(id || "").toLowerCase();
    if (k === "shinfact" || k === "requiz" || k === "mindrush") return `adm-badge-${k}`;
    return "adm-badge-none";
  }

  function readLocalDataset() {
    const localAdmin = CLOUD && typeof CLOUD.readLocalAdmin === "function"
      ? CLOUD.readLocalAdmin()
      : { participants: [], posttests: [] };
    const localScores = LB && typeof LB.load === "function" ? LB.load() : [];
    const scores = localScores.map((s) => ({
      id: s.id,
      participant_id: s.participantId || null,
      name: s.name || "Peserta",
      jk: s.jk || "",
      game: s.game || "",
      score: Number(s.score) || 0,
      duration_ms: Number(s.durationMs) || 0,
      hidden_from_leaderboard: Boolean(s.hidden),
      created_at: s.at ? new Date(s.at).toISOString() : null
    }));
    return {
      participants: localAdmin.participants || [],
      scores,
      posttests: localAdmin.posttests || []
    };
  }

  async function authenticateAndLoad(passcode, { silent = false } = {}) {
    const clean = String(passcode || "").trim();
    if (!clean) return { ok: false, error: "Masukkan kode akses admin terlebih dahulu." };

    const expectedLocal = (CONFIG.ADMIN && CONFIG.ADMIN.localPasscode) || "PAHAMHIV2026";

    if (CLOUD && CLOUD.enabled && typeof CLOUD.adminFetchDashboard === "function") {
      const res = await CLOUD.adminFetchDashboard(clean);
      if (res.ok && res.data) {
        state.passcode = clean;
        state.sourceMode = "supabase";
        state.participants = Array.isArray(res.data.participants) ? res.data.participants : [];
        state.scores = Array.isArray(res.data.scores) ? res.data.scores : [];
        state.posttests = Array.isArray(res.data.posttests) ? res.data.posttests : [];
        if (!silent) state.notice = null;
        try { window.sessionStorage.setItem(SESSION_KEY, clean); } catch (_) {}
        return { ok: true };
      }
      if (res.reason === "unauthorized") {
        return { ok: false, error: "Kode akses admin salah. Periksa kembali kode aksesmu." };
      }
      if (res.reason === "rpc_missing") {
        if (clean !== expectedLocal) {
          return { ok: false, error: "Kode akses admin salah." };
        }
        const local = readLocalDataset();
        state.passcode = clean;
        state.sourceMode = "local_fallback";
        state.participants = local.participants;
        state.scores = local.scores;
        state.posttests = local.posttests;
        state.notice = {
          kind: "warn",
          title: "Fungsi Admin Supabase belum diaktifkan",
          body: "Jalankan ulang isi file supabase-setup.sql di Supabase > SQL Editor agar seluruh data online dari semua perangkat muncul di sini dan tombol Reset Leaderboard berlaku ke semua pengguna. Saat ini menampilkan data dari perangkat ini."
        };
        try { window.sessionStorage.setItem(SESSION_KEY, clean); } catch (_) {}
        return { ok: true };
      }
      if (res.reason === "network") {
        if (clean !== expectedLocal) {
          return { ok: false, error: "Tidak dapat terhubung ke server Supabase dan kode lokal tidak cocok." };
        }
        const local = readLocalDataset();
        state.passcode = clean;
        state.sourceMode = "local_fallback";
        state.participants = local.participants;
        state.scores = local.scores;
        state.posttests = local.posttests;
        state.notice = {
          kind: "warn",
          title: "Sedang offline (menampilkan data lokal)",
          body: "Koneksi ke Supabase sedang tidak tersedia. Data yang tampil berasal dari penyimpanan browser ini."
        };
        try { window.sessionStorage.setItem(SESSION_KEY, clean); } catch (_) {}
        return { ok: true };
      }
      return { ok: false, error: res.message || "Gagal memuat data admin dari server." };
    }

    if (clean !== expectedLocal) {
      return { ok: false, error: "Kode akses admin salah." };
    }
    const local = readLocalDataset();
    state.passcode = clean;
    state.sourceMode = "offline";
    state.participants = local.participants;
    state.scores = local.scores;
    state.posttests = local.posttests;
    try { window.sessionStorage.setItem(SESSION_KEY, clean); } catch (_) {}
    return { ok: true };
  }

  /* ---------- Gabungkan Peserta + Nilai Game ---------- */
  function buildCombinedRows() {
    const pMap = new Map();
    state.participants.forEach((p) => {
      if (p && p.id) pMap.set(p.id, p);
    });
    const ptSet = new Set();
    state.posttests.forEach((pt) => {
      if (pt && pt.participant_id) ptSet.add(pt.participant_id);
    });

    const matchedPIds = new Set();
    const rows = [];

    state.scores.forEach((s) => {
      const p = s.participant_id ? pMap.get(s.participant_id) : null;
      if (p) matchedPIds.add(p.id);
      rows.push({
        participantId: p ? p.id : null,
        scoreId: s.id || null,
        deleteKind: p ? "participant" : "score",
        deleteId: p ? p.id : s.id,
        nama: (p && p.nama) || s.name || "Peserta",
        jk: (p && p.jk) || s.jk || "-",
        umur: (p && p.umur) || "-",
        status: (p && p.status) || "-",
        domisili: (p && p.domisili) || "-",
        game: s.game || "",
        score: s.score,
        duration_ms: s.duration_ms,
        hidden: Boolean(s.hidden_from_leaderboard),
        hasScore: true,
        posttestDone: Boolean(s.participant_id && ptSet.has(s.participant_id)),
        created_at: s.created_at || (p && p.created_at) || (p && p.tanggal) || ""
      });
    });

    state.participants.forEach((p) => {
      if (p && p.id && !matchedPIds.has(p.id)) {
        rows.push({
          participantId: p.id,
          scoreId: null,
          deleteKind: "participant",
          deleteId: p.id,
          nama: p.nama || "Peserta",
          jk: p.jk || "-",
          umur: p.umur || "-",
          status: p.status || "-",
          domisili: p.domisili || "-",
          game: "",
          score: null,
          duration_ms: null,
          hidden: false,
          hasScore: false,
          posttestDone: ptSet.has(p.id),
          created_at: p.created_at || p.tanggal || ""
        });
      }
    });

    rows.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    return rows;
  }

  function exportCsv() {
    const rows = buildCombinedRows();
    const header = [
      "Nama",
      "Jenis Kelamin",
      "Umur",
      "Status",
      "Domisili",
      "Game",
      "Skor",
      "Durasi",
      "Status Leaderboard",
      "Post-Test",
      "Waktu Tercatat"
    ];
    const cell = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [
      header.map(cell).join(","),
      ...rows.map((r) =>
        [
          r.nama,
          r.jk,
          r.umur,
          r.status,
          r.domisili,
          r.hasScore ? gameLabel(r.game) : "Belum main",
          r.hasScore ? r.score : "",
          r.hasScore ? formatDuration(r.duration_ms) : "",
          !r.hasScore ? "Belum ada skor" : r.hidden ? "Diarsipkan (Hanya Admin)" : "Aktif di Leaderboard",
          r.posttestDone ? "Tercatat" : "Belum",
          formatDate(r.created_at)
        ]
          .map(cell)
          .join(",")
      )
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paham-hiv-data-admin-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    announce("File CSV data responden berhasil diunduh.");
  }

  /* ---------- Modal Konfirmasi Soft-Reset Leaderboard ---------- */
  function openResetModal(openerEl = null) {
    const activeCount = state.scores.filter((s) => !s.hidden_from_leaderboard).length;
    modalRoot.innerHTML = `
      <div class="adm-modal-backdrop" id="adm-reset-bd" role="dialog" aria-modal="true" aria-labelledby="adm-reset-title">
        <div class="adm-modal">
          <h2 id="adm-reset-title">Reset Leaderboard Pengguna?</h2>
          <p>Tindakan ini akan menyembunyikan <strong>${activeCount} nilai aktif</strong> sehingga papan Leaderboard yang dilihat pengguna kembali kosong untuk sesi baru.</p>
          <div class="adm-modal-note">
            Semua data peserta dan nilai game TIDAK dihapus. Seluruh riwayat tetap tersimpan aman dan bertanda "Diarsipkan" agar hanya Admin yang bisa melihatnya.
          </div>
          <div class="adm-modal-actions">
            <button type="button" class="adm-btn adm-btn-outline" id="adm-reset-cancel">Batal</button>
            <button type="button" class="adm-btn adm-btn-danger" id="adm-reset-confirm">Ya, Reset Leaderboard</button>
          </div>
        </div>
      </div>`;

    const close = (restoreFocus = true) => {
      modalRoot.innerHTML = "";
      window.removeEventListener("keydown", onKey);
      if (restoreFocus && openerEl && typeof openerEl.focus === "function") openerEl.focus();
    };
    const onKey = (e) => {
      if (e.key === "Escape") close(true);
    };
    window.addEventListener("keydown", onKey);
    modalRoot.querySelector("#adm-reset-bd").addEventListener("click", (e) => {
      if (e.target.id === "adm-reset-bd") close(true);
    });
    modalRoot.querySelector("#adm-reset-cancel").addEventListener("click", () => close(true));

    const confirmBtn = modalRoot.querySelector("#adm-reset-confirm");
    confirmBtn.focus();
    confirmBtn.addEventListener("click", async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Memproses...";
      let archived = 0;

      if (LB && typeof LB.softResetLocal === "function") {
        const loc = LB.softResetLocal();
        archived = loc.archivedCount || 0;
      }

      if (state.sourceMode === "supabase" && CLOUD && typeof CLOUD.adminResetLeaderboard === "function") {
        const res = await CLOUD.adminResetLeaderboard(state.passcode);
        if (res.ok) {
          archived = (res.data && res.data.archived_count) || 0;
          state.notice = {
            kind: "ok",
            title: "Leaderboard pengguna berhasil direset",
            body: `${archived} nilai aktif telah disembunyikan dari tampilan Leaderboard pengguna. Semua data tetap tersimpan di database dan dapat dilihat pada tabel di bawah.`
          };
          close();
          await authenticateAndLoad(state.passcode, { silent: true });
          renderDashboard();
          announce("Leaderboard publik berhasil direset. Data tetap tersimpan untuk admin.");
          return;
        }
        state.notice = {
          kind: "warn",
          title: "Gagal mereset leaderboard di Supabase",
          body: res.message || "Periksa koneksi internet dan pastikan supabase-setup.sql versi terbaru sudah dijalankan."
        };
        close();
        renderDashboard();
        return;
      }

      const local = readLocalDataset();
      state.participants = local.participants;
      state.scores = local.scores;
      state.posttests = local.posttests;
      state.notice = {
        kind: "ok",
        title: "Leaderboard lokal berhasil direset",
        body: `${archived} nilai di perangkat ini telah diarsipkan dari Leaderboard pengguna dan tetap tersimpan di halaman Admin.`
      };
      close();
      renderDashboard();
      announce("Leaderboard lokal berhasil direset.");
    });
  }

  /* ---------- Modal Konfirmasi Hapus Permanen 1 Data ---------- */
  function openDeleteModal({ kind, id, label, openerEl = null }) {
    if (!kind || !id) return;
    const isParticipant = kind === "participant";
    const desc = isParticipant
      ? `Anda akan menghapus permanen data responden <strong>${esc(label)}</strong> beserta seluruh nilai game dan catatan Post-Test miliknya.`
      : `Anda akan menghapus permanen data nilai game milik <strong>${esc(label)}</strong>.`;

    modalRoot.innerHTML = `
      <div class="adm-modal-backdrop" id="adm-del-bd" role="dialog" aria-modal="true" aria-labelledby="adm-del-title">
        <div class="adm-modal">
          <h2 id="adm-del-title">Hapus Data Permanen?</h2>
          <p>${desc}</p>
          <div class="adm-modal-warn">
            Tindakan ini tidak dapat dibatalkan. Data akan terhapus dari database dan tampilan Admin.
          </div>
          <div class="adm-modal-actions">
            <button type="button" class="adm-btn adm-btn-outline" id="adm-del-cancel">Batal</button>
            <button type="button" class="adm-btn adm-btn-danger" id="adm-del-confirm">${icons.trash}<span>Ya, Hapus</span></button>
          </div>
        </div>
      </div>`;

    const close = (restoreFocus = true) => {
      modalRoot.innerHTML = "";
      window.removeEventListener("keydown", onKey);
      if (restoreFocus && openerEl && typeof openerEl.focus === "function") openerEl.focus();
    };
    const onKey = (e) => {
      if (e.key === "Escape") close(true);
    };
    window.addEventListener("keydown", onKey);
    modalRoot.querySelector("#adm-del-bd").addEventListener("click", (e) => {
      if (e.target.id === "adm-del-bd") close(true);
    });
    modalRoot.querySelector("#adm-del-cancel").addEventListener("click", () => close(true));

    const confirmBtn = modalRoot.querySelector("#adm-del-confirm");
    confirmBtn.focus();
    confirmBtn.addEventListener("click", async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Menghapus...";

      if (CLOUD && typeof CLOUD.deleteLocalAdminRecord === "function" && isParticipant) {
        CLOUD.deleteLocalAdminRecord("participant", id);
      }
      if (LB && typeof LB.deleteLocalEntry === "function") {
        LB.deleteLocalEntry(isParticipant ? { participantId: id } : { scoreId: id });
      }

      if (state.sourceMode === "supabase" && CLOUD && typeof CLOUD.adminDeleteRecord === "function") {
        const res = await CLOUD.adminDeleteRecord(state.passcode, kind, id);
        if (res.ok) {
          state.notice = {
            kind: "ok",
            title: "Data berhasil dihapus",
            body: `Data ${label} telah dihapus permanen dari database.`
          };
          close();
          await authenticateAndLoad(state.passcode, { silent: true });
          renderDashboard();
          announce(`Data ${label} berhasil dihapus.`);
          return;
        }
        state.notice = {
          kind: "warn",
          title: "Gagal menghapus data di Supabase",
          body: res.message || "Pastikan koneksi internet aktif dan fungsi admin_delete_record sudah terpasang."
        };
        close();
        renderDashboard();
        return;
      }

      const local = readLocalDataset();
      state.participants = local.participants;
      state.scores = local.scores;
      state.posttests = local.posttests;
      state.notice = {
        kind: "ok",
        title: "Data lokal berhasil dihapus",
        body: `Data ${label} telah dihapus dari penyimpanan perangkat ini.`
      };
      close();
      renderDashboard();
      announce(`Data ${label} berhasil dihapus.`);
    });
  }

  /* ---------- Render Halaman Login ---------- */
  function renderLogin(errorMsg = "") {
    root.innerHTML = `
      <main class="adm-login-wrap">
        <section class="adm-login-grid" aria-label="Masuk Portal Admin PAHAM HIV">
          <div class="adm-login-hero">
            <div class="adm-brand-row">
              ${ribbonSvg()}
              <div>
                <p class="adm-brand-title">PAHAM HIV</p>
                <p class="adm-brand-sub">Portal Admin &amp; Peneliti</p>
              </div>
            </div>
            <div class="adm-hero-copy">
              <h1>Kelola Data Responden &amp; Nilai Permainan</h1>
              <p>Halaman khusus pengelola untuk memantau identitas peserta, hasil skor game edukatif, serta mereset tampilan Leaderboard publik tanpa menghapus data penelitian.</p>
            </div>
            <ul class="adm-feature-list">
              <li>${icons.check}<span>Lihat daftar lengkap responden beserta skor SHINFACT, REQUIZ, dan MINDRUSH.</span></li>
              <li>${icons.check}<span>Reset Leaderboard pengguna kapan saja sementara seluruh data tetap tersimpan aman.</span></li>
              <li>${icons.check}<span>Unduh rekap data responden dan nilai dalam format CSV siap olah.</span></li>
            </ul>
          </div>

          <div class="adm-login-panel">
            <div>
              <h2>Masuk sebagai Admin</h2>
              <p>Masukkan kode akses admin untuk membuka dashboard pemantauan.</p>
            </div>

            <form id="adm-login-form" class="adm-field" novalidate>
              <label for="adm-passcode">Kode Akses Admin</label>
              <div class="adm-pass-wrap">
                <input id="adm-passcode" type="password" class="adm-input" autocomplete="current-password" placeholder="Masukkan kode akses..." required>
                <button type="button" class="adm-toggle-vis" id="adm-vis-btn" aria-label="Tampilkan atau sembunyikan kode akses">${icons.eye}</button>
              </div>
              <p class="adm-err" id="adm-login-err" role="alert">${esc(errorMsg)}</p>
              <button type="submit" class="adm-btn adm-btn-primary adm-btn-full" id="adm-login-btn">Masuk ke Dashboard</button>
            </form>

            <a href="index.html" class="adm-back-link">← Kembali ke Website PAHAM HIV</a>
          </div>
        </section>
      </main>`;

    const form = root.querySelector("#adm-login-form");
    const input = root.querySelector("#adm-passcode");
    const errEl = root.querySelector("#adm-login-err");
    const submitBtn = root.querySelector("#adm-login-btn");
    const visBtn = root.querySelector("#adm-vis-btn");

    visBtn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      visBtn.setAttribute("aria-pressed", String(show));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.textContent = "";
      submitBtn.disabled = true;
      submitBtn.textContent = "Memverifikasi...";
      const res = await authenticateAndLoad(input.value);
      if (res.ok) {
        renderDashboard();
        announce("Berhasil masuk ke Portal Admin PAHAM HIV.");
      } else {
        submitBtn.disabled = false;
        submitBtn.textContent = "Masuk ke Dashboard";
        errEl.textContent = res.error || "Gagal masuk.";
        input.focus();
      }
    });

    input.focus();
  }

  /* ---------- Render Isi Tabel Sesuai Tab & Filter ---------- */
  function renderTableMarkup() {
    const q = state.search.trim().toLowerCase();

    if (state.tab === "combined") {
      let rows = buildCombinedRows();
      if (state.gameFilter !== "all") {
        rows = rows.filter((r) => String(r.game || "").toLowerCase() === state.gameFilter);
      }
      if (state.statusFilter === "active") {
        rows = rows.filter((r) => r.hasScore && !r.hidden);
      } else if (state.statusFilter === "archived") {
        rows = rows.filter((r) => r.hasScore && r.hidden);
      }
      if (q) {
        rows = rows.filter((r) =>
          [r.nama, r.domisili, r.status, r.jk, r.game].some((v) => String(v || "").toLowerCase().includes(q))
        );
      }
      if (!rows.length) {
        return `<div class="adm-empty"><strong>Belum ada data yang sesuai</strong>Ubah filter pencarian atau tunggu responden menyelesaikan permainan.</div>`;
      }
      return `
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Responden</th>
                <th>Identitas</th>
                <th>Domisili</th>
                <th>Game</th>
                <th>Skor</th>
                <th>Durasi</th>
                <th>Status Leaderboard</th>
                <th>Waktu</th>
                <th class="adm-col-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r, i) => `
                <tr>
                  <td class="adm-num">${i + 1}</td>
                  <td><strong>${esc(r.nama)}</strong></td>
                  <td>${esc(r.jk)} · ${esc(r.umur)} thn<br><small style="color:var(--adm-muted)">${esc(r.status)}</small></td>
                  <td>${esc(r.domisili)}</td>
                  <td><span class="adm-badge ${gameBadgeClass(r.game)}">${r.hasScore ? esc(gameLabel(r.game)) : "Belum main"}</span></td>
                  <td class="adm-num">${r.hasScore ? `${r.score} / 100` : "-"}</td>
                  <td class="adm-num">${r.hasScore ? formatDuration(r.duration_ms) : "-"}</td>
                  <td>${
                    !r.hasScore
                      ? '<span class="adm-badge adm-badge-none">Belum ada skor</span>'
                      : r.hidden
                      ? '<span class="adm-badge adm-badge-archived">Diarsipkan (Hanya Admin)</span>'
                      : '<span class="adm-badge adm-badge-active">Aktif di Leaderboard</span>'
                  }</td>
                  <td>${esc(formatDate(r.created_at))}</td>
                  <td class="adm-col-action">
                    <button type="button" class="adm-icon-btn adm-icon-btn-danger" data-del-kind="${esc(r.deleteKind)}" data-del-id="${esc(r.deleteId)}" data-del-label="${esc(r.nama)}" aria-label="Hapus data ${esc(r.nama)}" title="Hapus permanen">${icons.trash}</button>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    }

    if (state.tab === "scores") {
      let rows = [...state.scores];
      if (state.gameFilter !== "all") {
        rows = rows.filter((s) => String(s.game || "").toLowerCase() === state.gameFilter);
      }
      if (state.statusFilter === "active") {
        rows = rows.filter((s) => !s.hidden_from_leaderboard);
      } else if (state.statusFilter === "archived") {
        rows = rows.filter((s) => Boolean(s.hidden_from_leaderboard));
      }
      if (q) {
        rows = rows.filter((s) =>
          [s.name, s.game, s.jk].some((v) => String(v || "").toLowerCase().includes(q))
        );
      }
      if (!rows.length) {
        return `<div class="adm-empty"><strong>Belum ada nilai game</strong>Nilai akan muncul otomatis setelah responden menyelesaikan SHINFACT, REQUIZ, atau MINDRUSH.</div>`;
      }
      return `
        <div class="adm-table-wrap">
          <table class="adm-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama</th>
                <th>JK</th>
                <th>Game</th>
                <th>Skor</th>
                <th>Waktu Main</th>
                <th>Status Leaderboard</th>
                <th>Tanggal</th>
                <th class="adm-col-action">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (s, i) => `
                <tr>
                  <td class="adm-num">${i + 1}</td>
                  <td><strong>${esc(s.name)}</strong></td>
                  <td>${esc(s.jk || "-")}</td>
                  <td><span class="adm-badge ${gameBadgeClass(s.game)}">${esc(gameLabel(s.game))}</span></td>
                  <td class="adm-num">${Number(s.score) || 0} / 100</td>
                  <td class="adm-num">${formatDuration(s.duration_ms)}</td>
                  <td>${
                    s.hidden_from_leaderboard
                      ? '<span class="adm-badge adm-badge-archived">Diarsipkan (Hanya Admin)</span>'
                      : '<span class="adm-badge adm-badge-active">Aktif di Leaderboard</span>'
                  }</td>
                  <td>${esc(formatDate(s.created_at))}</td>
                  <td class="adm-col-action">
                    <button type="button" class="adm-icon-btn adm-icon-btn-danger" data-del-kind="score" data-del-id="${esc(s.id)}" data-del-label="${esc(s.name)}" aria-label="Hapus nilai ${esc(s.name)}" title="Hapus nilai permanen">${icons.trash}</button>
                  </td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    }

    /* Tab: participants */
    let rows = [...state.participants];
    if (q) {
      rows = rows.filter((p) =>
        [p.nama, p.domisili, p.status, p.jk].some((v) => String(v || "").toLowerCase().includes(q))
      );
    }
    if (!rows.length) {
      return `<div class="adm-empty"><strong>Belum ada data responden</strong>Data identitas akan tercatat otomatis saat pengguna mengisi formulir awal.</div>`;
    }
    return `
      <div class="adm-table-wrap">
        <table class="adm-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>JK</th>
              <th>Umur</th>
              <th>Status</th>
              <th>Domisili</th>
              <th>Tanggal Isi</th>
              <th>Persetujuan</th>
              <th class="adm-col-action">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (p, i) => `
              <tr>
                <td class="adm-num">${i + 1}</td>
                <td><strong>${esc(p.nama)}</strong></td>
                <td>${esc(p.jk || "-")}</td>
                <td class="adm-num">${esc(p.umur || "-")}</td>
                <td>${esc(p.status || "-")}</td>
                <td>${esc(p.domisili || "-")}</td>
                <td>${esc(p.tanggal || formatDate(p.created_at))}</td>
                <td>${
                  p.consent
                    ? '<span class="adm-badge adm-badge-active">Setuju</span>'
                    : '<span class="adm-badge adm-badge-none">Tidak tercatat</span>'
                }</td>
                <td class="adm-col-action">
                  <button type="button" class="adm-icon-btn adm-icon-btn-danger" data-del-kind="participant" data-del-id="${esc(p.id)}" data-del-label="${esc(p.nama)}" aria-label="Hapus responden ${esc(p.nama)}" title="Hapus responden permanen">${icons.trash}</button>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
  }

  /* ---------- Render Dashboard Admin ---------- */
  function renderDashboard() {
    const totalParticipants = state.participants.length;
    const totalScores = state.scores.length;
    const activeScores = state.scores.filter((s) => !s.hidden_from_leaderboard).length;
    const archivedScores = totalScores - activeScores;
    const avgScore = totalScores
      ? Math.round(state.scores.reduce((acc, s) => acc + (Number(s.score) || 0), 0) / totalScores)
      : 0;
    const totalPosttests = state.posttests.length;

    const isCloud = state.sourceMode === "supabase";

    root.innerHTML = `
      <header class="adm-topbar">
        <div class="adm-topbar-inner">
          <div class="adm-topbar-brand">
            ${ribbonSvg()}
            <div>
              <h1 class="adm-topbar-title">Admin PAHAM HIV</h1>
              <span>Pemantauan Data Responden &amp; Nilai Game</span>
            </div>
          </div>
          <div class="adm-topbar-actions">
            <span class="adm-status-pill ${isCloud ? "" : "is-local"}">
              <span class="adm-status-dot" aria-hidden="true"></span>
              ${isCloud ? "Supabase Terhubung" : "Mode Lokal"}
            </span>
            <button type="button" class="adm-btn adm-btn-outline" id="adm-refresh-btn">${icons.refresh}<span>Muat Ulang</span></button>
            <button type="button" class="adm-btn adm-btn-outline" id="adm-export-btn">${icons.download}<span>Ekspor CSV</span></button>
            <button type="button" class="adm-btn adm-btn-outline" id="adm-logout-btn">${icons.logout}<span>Keluar</span></button>
          </div>
        </div>
      </header>

      <main class="adm-main">
        ${
          state.notice
            ? `<div class="adm-notice ${state.notice.kind === "ok" ? "is-ok" : ""}" role="status">
                 <div>
                   <strong>${esc(state.notice.title)}</strong>
                   <span>${esc(state.notice.body)}</span>
                 </div>
               </div>`
            : ""
        }

        <section class="adm-kpis" aria-label="Ringkasan statistik">
          <article class="adm-kpi">
            <span class="adm-kpi-label">Total Responden</span>
            <strong class="adm-kpi-val">${totalParticipants}</strong>
            <span class="adm-kpi-sub">Identitas tercatat</span>
          </article>
          <article class="adm-kpi">
            <span class="adm-kpi-label">Total Nilai Game</span>
            <strong class="adm-kpi-val">${totalScores}</strong>
            <span class="adm-kpi-sub">${activeScores} aktif · ${archivedScores} diarsipkan</span>
          </article>
          <article class="adm-kpi">
            <span class="adm-kpi-label">Rata-Rata Skor</span>
            <strong class="adm-kpi-val">${avgScore}<small style="font-size:.55em;color:var(--adm-muted)">/100</small></strong>
            <span class="adm-kpi-sub">Seluruh permainan</span>
          </article>
          <article class="adm-kpi">
            <span class="adm-kpi-label">Post-Test</span>
            <strong class="adm-kpi-val">${totalPosttests}</strong>
            <span class="adm-kpi-sub">Konfirmasi / jawaban masuk</span>
          </article>
        </section>

        <section class="adm-reset-banner" aria-label="Kelola Leaderboard Pengguna">
          <div class="adm-reset-copy">
            <h2>Reset Leaderboard Pengguna (Arsipkan Nilai)</h2>
            <p>Menghilangkan seluruh nilai aktif (${activeScores} skor) dari tampilan Leaderboard yang dilihat user. Semua data peserta dan nilai tetap tersimpan utuh dan hanya dapat dilihat di halaman Admin ini.</p>
          </div>
          <button type="button" class="adm-btn adm-btn-danger" id="adm-reset-lb-btn" ${activeScores === 0 ? "disabled" : ""}>
            ${icons.archive}<span>Reset Leaderboard Publik</span>
          </button>
        </section>

        <section class="adm-panel" aria-label="Tabel data responden dan nilai">
          <div class="adm-panel-head">
            <div class="adm-tabs" role="tablist" aria-label="Pilihan tampilan data">
              <button type="button" role="tab" class="adm-tab ${state.tab === "combined" ? "is-active" : ""}" aria-selected="${state.tab === "combined"}" data-tab="combined">Peserta &amp; Nilai</button>
              <button type="button" role="tab" class="adm-tab ${state.tab === "scores" ? "is-active" : ""}" aria-selected="${state.tab === "scores"}" data-tab="scores">Semua Nilai (${totalScores})</button>
              <button type="button" role="tab" class="adm-tab ${state.tab === "participants" ? "is-active" : ""}" aria-selected="${state.tab === "participants"}" data-tab="participants">Identitas (${totalParticipants})</button>
            </div>

            <div class="adm-filters">
              <label for="adm-search" class="sr-only">Cari responden</label>
              <input id="adm-search" type="search" class="adm-search" placeholder="Cari nama, domisili, status..." value="${esc(state.search)}">
              ${
                state.tab !== "participants"
                  ? `<label for="adm-game-filter" class="sr-only">Filter game</label>
                     <select id="adm-game-filter" class="adm-select">
                       <option value="all" ${state.gameFilter === "all" ? "selected" : ""}>Semua Game</option>
                       <option value="shinfact" ${state.gameFilter === "shinfact" ? "selected" : ""}>SHINFACT</option>
                       <option value="requiz" ${state.gameFilter === "requiz" ? "selected" : ""}>REQUIZ</option>
                       <option value="mindrush" ${state.gameFilter === "mindrush" ? "selected" : ""}>MINDRUSH</option>
                     </select>
                     <label for="adm-status-filter" class="sr-only">Filter status leaderboard</label>
                     <select id="adm-status-filter" class="adm-select">
                       <option value="all" ${state.statusFilter === "all" ? "selected" : ""}>Semua Status</option>
                       <option value="active" ${state.statusFilter === "active" ? "selected" : ""}>Aktif di Leaderboard</option>
                       <option value="archived" ${state.statusFilter === "archived" ? "selected" : ""}>Diarsipkan</option>
                     </select>`
                  : ""
              }
            </div>
          </div>

          <div id="adm-table-slot">${renderTableMarkup()}</div>
        </section>
      </main>`;

    const tableSlot = root.querySelector("#adm-table-slot");
    const refreshBtn = root.querySelector("#adm-refresh-btn");
    const exportBtn = root.querySelector("#adm-export-btn");
    const logoutBtn = root.querySelector("#adm-logout-btn");
    const resetLbBtn = root.querySelector("#adm-reset-lb-btn");
    const searchInput = root.querySelector("#adm-search");
    const gameSel = root.querySelector("#adm-game-filter");
    const statusSel = root.querySelector("#adm-status-filter");

    root.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        renderDashboard();
      });
    });

    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      tableSlot.innerHTML = renderTableMarkup();
    });

    if (gameSel) {
      gameSel.addEventListener("change", () => {
        state.gameFilter = gameSel.value;
        tableSlot.innerHTML = renderTableMarkup();
      });
    }
    if (statusSel) {
      statusSel.addEventListener("change", () => {
        state.statusFilter = statusSel.value;
        tableSlot.innerHTML = renderTableMarkup();
      });
    }

    refreshBtn.addEventListener("click", async () => {
      refreshBtn.disabled = true;
      const labelEl = refreshBtn.querySelector("span");
      if (labelEl) labelEl.textContent = "Memuat...";
      await authenticateAndLoad(state.passcode, { silent: true });
      renderDashboard();
      announce("Data dashboard diperbarui.");
    });

    exportBtn.addEventListener("click", exportCsv);

    logoutBtn.addEventListener("click", () => {
      state.passcode = "";
      state.notice = null;
      try { window.sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
      renderLogin();
      announce("Keluar dari Portal Admin.");
    });

    if (resetLbBtn) {
      resetLbBtn.addEventListener("click", () => openResetModal(resetLbBtn));
    }

    tableSlot.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-id]");
      if (!btn) return;
      openDeleteModal({
        kind: btn.dataset.delKind,
        id: btn.dataset.delId,
        label: btn.dataset.delLabel || "Responden",
        openerEl: btn
      });
    });
  }

  /* ---------- Init ---------- */
  (async function init() {
    let saved = "";
    try { saved = window.sessionStorage.getItem(SESSION_KEY) || ""; } catch (_) {}
    if (saved) {
      const res = await authenticateAndLoad(saved, { silent: true });
      if (res.ok) {
        renderDashboard();
        return;
      }
      try { window.sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
    }
    renderLogin();
  })();
})();
