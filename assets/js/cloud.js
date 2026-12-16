/**
 * Penyimpanan online PAHAM HIV (Supabase REST, tanpa library tambahan).
 * - Identitas responden, skor game, dan Post-Test dikirim ke database.
 * - Leaderboard dibaca dari database sehingga dipakai bersama.
 * - Jika belum dikonfigurasi atau sedang offline, website tetap berjalan; kiriman yang gagal
 *   disimpan di antrean browser dan dicoba lagi otomatis.
 */
window.PAHAM_CLOUD = (() => {
  const CFG = (window.PAHAM_CONFIG && window.PAHAM_CONFIG.CLOUD) || {};
  const BASE = String(CFG.url || "").replace(/\/+$/, "");
  const KEY = String(CFG.anonKey || "");
  const enabled = Boolean(BASE && KEY);
  const QUEUE_KEY = "paham_hiv_outbox_v1";
  const LOCAL_ADMIN_KEY = "paham_hiv_admin_local_v1";

  const headers = (extra = {}) => ({
    apikey: KEY,
    Authorization: `Bearer ${KEY}`,
    "Content-Type": "application/json",
    ...extra
  });

  function readLocalAdmin() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(LOCAL_ADMIN_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        return {
          participants: Array.isArray(parsed.participants) ? parsed.participants : [],
          posttests: Array.isArray(parsed.posttests) ? parsed.posttests : []
        };
      }
    } catch {
      /* abaikan */
    }
    return { participants: [], posttests: [] };
  }

  function appendLocalAdmin(bucket, record) {
    try {
      const store = readLocalAdmin();
      const list = store[bucket];
      if (!Array.isArray(list)) return;
      if (record.id && list.some((x) => x.id === record.id)) return;
      list.unshift(record);
      store[bucket] = list.slice(0, 500);
      window.localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify(store));
    } catch {
      /* penyimpanan diblokir */
    }
  }

  function readQueue() {
    try {
      const q = JSON.parse(window.localStorage.getItem(QUEUE_KEY) || "[]");
      return Array.isArray(q) ? q : [];
    } catch {
      return [];
    }
  }
  function writeQueue(q) {
    try {
      window.localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-200)));
    } catch {
      /* penyimpanan diblokir */
    }
  }

  async function post(table, row) {
    const res = await fetch(`${BASE}/rest/v1/${table}`, {
      method: "POST",
      headers: headers({ Prefer: "return=minimal" }),
      body: JSON.stringify(row)
    });
    /* 409 = baris sama sudah ada: anggap berhasil */
    if (!res.ok && res.status !== 409) throw new Error(`HTTP ${res.status}`);
  }

  let flushing = false;
  async function flush() {
    if (!enabled || flushing) return;
    flushing = true;
    try {
      let q = readQueue();
      const rest = [];
      for (const item of q) {
        try {
          await post(item.table, item.row);
        } catch {
          rest.push(item);
        }
      }
      writeQueue(rest);
    } finally {
      flushing = false;
    }
  }

  function send(table, row) {
    if (!enabled) return;
    post(table, row).catch(() => {
      const q = readQueue();
      q.push({ table, row });
      writeQueue(q);
    });
  }

  function newId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }

  function saveParticipant(id, user) {
    const row = {
      id,
      nama: user.nama,
      jk: user.jk,
      umur: user.umur,
      status: user.status,
      domisili: user.domisili,
      tanggal: user.tanggal,
      consent: user.setuju === true,
      consent_at: user.setuju === true ? new Date().toISOString() : null
    };
    appendLocalAdmin("participants", { ...row, created_at: new Date().toISOString() });
    send("participants", row);
  }

  function saveScore(entry) {
    send("scores", {
      id: entry.id,
      participant_id: entry.participantId || null,
      name: entry.name,
      jk: entry.jk || null,
      game: entry.game,
      score: entry.score,
      duration_ms: entry.durationMs
    });
  }

  function savePosttest(participantId, pt) {
    const row = {
      participant_id: participantId || null,
      score: pt.score == null ? null : pt.score,
      correct: pt.correct == null ? null : pt.correct,
      total: pt.total == null ? null : pt.total,
      answers: pt.answers || null,
      gform_confirmed: Boolean(pt.gformConfirmed)
    };
    appendLocalAdmin("posttests", { ...row, id: newId(), created_at: new Date().toISOString() });
    send("posttests", row);
  }

  /* Mengembalikan daftar skor aktif (tidak diarsipkan) terurut dari server, atau null bila gagal/tidak aktif. */
  async function fetchScores() {
    if (!enabled) return null;
    try {
      let url = `${BASE}/rest/v1/scores?select=id,name,jk,game,score,duration_ms&hidden_from_leaderboard=eq.false&order=score.desc,duration_ms.asc,created_at.asc&limit=100`;
      let res = await fetch(url, { headers: headers() });
      /* Fallback sementara jika kolom hidden_from_leaderboard belum dimigrasi di Supabase */
      if (res.status === 400) {
        url = `${BASE}/rest/v1/scores?select=id,name,jk,game,score,duration_ms&order=score.desc,duration_ms.asc,created_at.asc&limit=100`;
        res = await fetch(url, { headers: headers() });
      }
      if (!res.ok) return null;
      const rows = await res.json();
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        jk: r.jk,
        game: r.game,
        score: r.score,
        durationMs: r.duration_ms
      }));
    } catch {
      return null;
    }
  }

  function deleteLocalAdminRecord(kind, id) {
    if (!id) return;
    try {
      const store = readLocalAdmin();
      if (kind === "participant") {
        store.participants = store.participants.filter((p) => p && p.id !== id);
        store.posttests = store.posttests.filter((pt) => pt && pt.participant_id !== id);
      }
      window.localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify(store));
    } catch {
      /* penyimpanan diblokir */
    }
  }

  async function callAdminRpc(fnName, payload) {
    if (!enabled) return { ok: false, reason: "offline" };
    try {
      const res = await fetch(`${BASE}/rest/v1/rpc/${fnName}`, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        return { ok: true, data };
      }
      let msg = "";
      try {
        const err = await res.json();
        msg = String((err && (err.message || err.hint || err.details)) || "");
      } catch {
        /* abaikan */
      }
      if (msg.includes("UNAUTHORIZED")) return { ok: false, reason: "unauthorized" };
      if (res.status === 404 || msg.toLowerCase().includes("could not find the function")) {
        return { ok: false, reason: "rpc_missing" };
      }
      return { ok: false, reason: "error", message: msg || `HTTP ${res.status}` };
    } catch {
      return { ok: false, reason: "network" };
    }
  }

  function adminFetchDashboard(passcode) {
    return callAdminRpc("admin_get_dashboard", { p_passcode: String(passcode || "") });
  }

  function adminResetLeaderboard(passcode) {
    return callAdminRpc("admin_reset_leaderboard", { p_passcode: String(passcode || "") });
  }

  function adminDeleteRecord(passcode, kind, id) {
    return callAdminRpc("admin_delete_record", {
      p_passcode: String(passcode || ""),
      p_kind: String(kind || ""),
      p_id: String(id || "")
    });
  }

  if (enabled) {
    window.addEventListener("online", flush);
    setTimeout(flush, 1500);
  }

  return {
    enabled,
    newId,
    saveParticipant,
    saveScore,
    savePosttest,
    fetchScores,
    flush,
    readLocalAdmin,
    deleteLocalAdminRecord,
    adminFetchDashboard,
    adminResetLeaderboard,
    adminDeleteRecord
  };
})();
