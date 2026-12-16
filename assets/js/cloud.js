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

  const headers = (extra = {}) => ({
    apikey: KEY,
    Authorization: `Bearer ${KEY}`,
    "Content-Type": "application/json",
    ...extra
  });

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
      headers: headers({ Prefer: "return=minimal,resolution=ignore-duplicates" }),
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
    send("participants", {
      id,
      nama: user.nama,
      jk: user.jk,
      umur: user.umur,
      status: user.status,
      domisili: user.domisili,
      tanggal: user.tanggal,
      consent: user.setuju === true,
      consent_at: user.setuju === true ? new Date().toISOString() : null
    });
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
    send("posttests", {
      participant_id: participantId || null,
      score: pt.score == null ? null : pt.score,
      correct: pt.correct == null ? null : pt.correct,
      total: pt.total == null ? null : pt.total,
      answers: pt.answers || null,
      gform_confirmed: Boolean(pt.gformConfirmed)
    });
  }

  /* Mengembalikan daftar skor terurut dari server, atau null bila gagal/tidak aktif. */
  async function fetchScores() {
    if (!enabled) return null;
    try {
      const url = `${BASE}/rest/v1/scores?select=id,name,jk,game,score,duration_ms&order=score.desc,duration_ms.asc,created_at.asc&limit=100`;
      const res = await fetch(url, { headers: headers() });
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

  if (enabled) {
    window.addEventListener("online", flush);
    setTimeout(flush, 1500);
  }

  return { enabled, newId, saveParticipant, saveScore, savePosttest, fetchScores, flush };
})();
