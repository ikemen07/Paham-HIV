/**
 * Dunia Game 2D "Perjalanan Pengetahuan" PAHAM HIV
 *
 * Alur interaktif dalam satu perjalanan side-scrolling:
 *  1. Respawn: buku pengetahuan + notifikasi "Selamat datang di perjalanan Pengetahuan".
 *     Tombol "Cari Pengetahuan" membalik lembar ke halaman buku baru; pengguna menekan apa saja
 *     agar kertas mengecil dan masuk ke buku yang dipegang karakter.
 *  2. Papan Pengetahuan 1-3: disalin ke halaman kiri buku. Setelah 3 terisi, buku tertutup dan muncul
 *     pop up "Apa sih HIV-AIDS itu?".
 *  3. Papan Pengetahuan 4-7: disalin ke halaman kanan buku. Setelah ke-7, lembar bergeser ke halaman
 *     baru (pencegahan); pengguna menekan apa saja untuk melanjutkan perjalanan.
 *  4. 3 Rumah pemukiman dengan NPC (Nina, Daniel, Oshin): dialog berupa pop up kecil di atas kepala + kuis 15 detik.
 *  5. Gerbang "Ayok cari tahu Pencegahan HIV" (MAU!!! / SKIPLAH) lalu 5 papan ABCDE.
 *  6. Notifikasi selesai -> pertanyaan stigma (YA/TIDAK) -> pop up respons -> video animasi.
 *  7. Ujung perjalanan dengan 3 jalan pilihan game (SHINFACT, REQUIZ, MINDRUSH).
 */
window.PAHAM_ADVENTURE = (() => {
  const reduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sfx = (name) => {
    if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.playSfx(name);
  };
  const normalizeText = (v) =>
    String(v || "")
      .toUpperCase()
      .replace(/[=.,!?()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  /* ---------- Ubin ilustrasi (SVG -> data URI), seamless horizontal ---------- */
  const uri = (w, h, inner) =>
    `url("data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`
    )}")`;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const conifer = (x, base, h, c1, c2) => {
    const w = h * 0.46;
    const tiers = [0, 1, 2]
      .map((i) => {
        const top = base - h + i * h * 0.27;
        const bot = top + h * 0.45;
        const ww = w * (0.58 + i * 0.24);
        return `<path d="M${x} ${top}L${x + ww / 2} ${bot}L${x - ww / 2} ${bot}Z" fill="${i % 2 ? c2 : c1}"/>`;
      })
      .join("");
    return `<rect x="${x - 3}" y="${base - h * 0.1}" width="6" height="${h * 0.1}" fill="#5b3a21"/>${tiers}`;
  };
  const roundTree = (x, base, r, c, hi, trunk = r * 0.9) =>
    `<rect x="${x - r * 0.12}" y="${base - trunk}" width="${r * 0.24}" height="${trunk}" rx="2" fill="#6b4526"/>` +
    `<circle cx="${x}" cy="${base - trunk - r * 0.7}" r="${r}" fill="${c}"/>` +
    `<circle cx="${x - r * 0.3}" cy="${base - trunk - r * 0.95}" r="${r * 0.55}" fill="${hi}"/>`;
  const bush = (x, base, s, c, hi) =>
    `<circle cx="${x - s * 0.7}" cy="${base - s * 0.5}" r="${s * 0.62}" fill="${c}"/>` +
    `<circle cx="${x + s * 0.7}" cy="${base - s * 0.5}" r="${s * 0.62}" fill="${c}"/>` +
    `<circle cx="${x}" cy="${base - s * 0.85}" r="${s * 0.8}" fill="${hi}"/>`;
  const flower = (x, y, c) =>
    `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><circle cx="${x}" cy="${y}" r="2" fill="#f4c23d"/>`;
  const rock = (x, base, s) =>
    `<path d="M${x - s} ${base}Q${x - s * 0.9} ${base - s * 0.8} ${x - s * 0.1} ${base - s * 0.85}Q${x + s * 0.9} ${base - s * 0.8} ${x + s} ${base}Z" fill="#8c929a"/>` +
    `<path d="M${x - s * 0.7} ${base - s * 0.45}Q${x - s * 0.3} ${base - s * 0.8} ${x + s * 0.1} ${base - s * 0.8}" stroke="#b5bac1" stroke-width="3" fill="none" stroke-linecap="round"/>`;

  function buildTiles() {
    const R = rng(1920);
    const tiles = {};

    tiles.mountains = uri(
      1400,
      320,
      `<path d="M0 250L110 190L190 232L300 120L420 250L520 205L650 140L790 255L910 205L1040 250L1160 170L1280 235L1400 250V320H0Z" fill="#a9c3dc"/>` +
        `<path d="M0 290L90 230L200 270L350 80L520 280L650 200L760 150L930 285L1060 220L1190 270L1320 190L1400 290V320H0Z" fill="#7d93ad"/>` +
        `<path d="M350 80L520 280L430 280L330 150Z" fill="#9bb0c8"/><path d="M760 150L930 285L850 285L740 190Z" fill="#93a8c1"/>` +
        `<path d="M350 80L318 140L350 128L372 148Z" fill="#dbe8f4"/>`
    );

    tiles.hills = uri(
      1400,
      160,
      `<path d="M0 90Q175 20 350 78T700 70T1050 84T1400 90V160H0Z" fill="#a6d173"/>` +
        `<path d="M0 120Q200 70 420 112T850 108T1400 120V160H0Z" fill="#8fc462"/>`
    );

    let far = "";
    [[60, 190, 130], [150, 190, 110], [205, 190, 150], [330, 190, 120], [470, 190, 140], [560, 190, 105], [690, 190, 150], [800, 190, 118], [930, 190, 135]].forEach(
      ([x, b, h], i) => (far += conifer(x, b, h, i % 2 ? "#2d5f4b" : "#2a5844", "#3a7358"))
    );
    far += roundTree(260, 190, 34, "#b9c64f", "#cfd96d") + roundTree(620, 190, 30, "#a9bb47", "#c3d160") + roundTree(870, 190, 32, "#b9c64f", "#cfd96d");
    tiles.far = uri(1000, 200, far);

    let mid = "";
    mid += conifer(90, 290, 250, "#24523f", "#2f6a50") + conifer(420, 290, 210, "#2a5b45", "#357357");
    mid += conifer(560, 290, 170, "#24523f", "#2f6a50") + conifer(880, 290, 230, "#2a5b45", "#357357") + conifer(1020, 290, 150, "#24523f", "#2f6a50");
    mid += roundTree(250, 290, 52, "#b3c04a", "#cbd868", 120) + roundTree(720, 290, 46, "#a7b844", "#c2d05f", 110);
    [[170, 6], [350, 5], [640, 7], [800, 5], [960, 6], [1100, 5]].forEach(([x, s]) => (mid += bush(x, 292, s * 6, "#4d9a3a", "#62b04a")));
    tiles.mid = uri(1200, 300, mid);

    tiles.fence = uri(
      220,
      130,
      `<rect x="0" y="30" width="220" height="20" rx="3" fill="#a8652d"/><rect x="0" y="78" width="220" height="20" rx="3" fill="#b2713a"/>` +
        `<rect x="0" y="36" width="220" height="4" fill="#c98a4b" opacity=".7"/><rect x="0" y="84" width="220" height="4" fill="#cf9455" opacity=".7"/>` +
        `<rect x="14" y="6" width="22" height="124" rx="4" fill="#94521f"/><rect x="14" y="6" width="22" height="9" rx="4" fill="#c98a4b"/><rect x="18" y="20" width="3" height="100" fill="#7a4217" opacity=".5"/>` +
        `<rect x="124" y="6" width="22" height="124" rx="4" fill="#9b5822"/><rect x="124" y="6" width="22" height="9" rx="4" fill="#cf9455"/><rect x="128" y="20" width="3" height="100" fill="#7a4217" opacity=".5"/>`
    );

    let path = `<rect width="480" height="140" fill="#e7bf79"/><rect y="104" width="480" height="36" fill="#dcae62"/>`;
    for (let i = 0; i < 26; i++) {
      path += `<ellipse cx="${(R() * 460 + 10).toFixed(0)}" cy="${(40 + R() * 90).toFixed(0)}" rx="${(3 + R() * 5).toFixed(1)}" ry="${(2 + R() * 2).toFixed(1)}" fill="${R() > 0.5 ? "#c99a52" : "#f0d095"}"/>`;
    }
    path += `<path d="M0 26Q30 8 60 26T120 26T180 26T240 26T300 26T360 26T420 26T480 26V0H0Z" fill="#74b34c"/>`;
    tiles.path = uri(480, 140, path);

    let fore = "";
    const cols = ["#ffffff", "#f6c344", "#f08aa0", "#ffffff"];
    [[70, 34], [260, 28], [470, 36], [700, 30], [940, 34]].forEach(([x, s], i) => (fore += bush(x, 140, s, i % 2 ? "#3f8f3a" : "#357f35", "#58ab48")));
    fore += rock(380, 140, 26) + rock(850, 140, 22);
    for (let i = 0; i < 16; i++) fore += flower(20 + i * 68 + R() * 30, 92 + R() * 36, cols[i % cols.length]);
    tiles.fore = uri(1100, 140, fore);

    return tiles;
  }
  let TILES = null;

  const cloud = (w) =>
    `<svg viewBox="0 0 160 70" width="${w}" aria-hidden="true"><g fill="#fff3d6"><ellipse cx="50" cy="48" rx="42" ry="20"/><ellipse cx="96" cy="44" rx="48" ry="24"/><circle cx="74" cy="28" r="24"/><circle cx="112" cy="34" r="18"/></g><ellipse cx="96" cy="60" rx="60" ry="8" fill="#f3d9a3" opacity=".7"/></svg>`;

  /* ---------- Rumah pemukiman (menggantikan jembatan) ---------- */
  const HOUSE_THEMES = {
    red: { roof: "#c4492f", roofDark: "#9a3320", emblem: "heart" },
    green: { roof: "#5a9a4e", roofDark: "#3f7439", emblem: "cross" },
    orange: { roof: "#e0903a", roofDark: "#b86f22", emblem: "ribbon" }
  };
  function houseSvg(theme) {
    const t = HOUSE_THEMES[theme] || HOUSE_THEMES.red;
    const emblems = {
      heart: `<path d="M150 104s-17-10-17-22a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z" fill="${t.roof}"/>`,
      cross: `<path d="M144 70h12v11h11v12h-11v11h-12V93h-11V81h11z" fill="${t.roof}"/>`,
      ribbon: `<path d="M142 106l8-17c3-7 3-13 0-17-3-3-8-1-9 5-1 6 2 12 6 17l9 12" fill="none" stroke="${t.roof}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
    };
    return `<svg viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg" role="presentation" aria-hidden="true">
      <rect x="196" y="30" width="24" height="46" fill="#b56a4a"/><rect x="192" y="24" width="32" height="10" rx="2" fill="#8c4f36"/>
      <rect x="34" y="198" width="232" height="22" rx="4" fill="#9a9a94"/>
      <path d="M34 209h232M80 198v22M126 198v22M174 198v22M222 198v22" stroke="#7d7d77" stroke-width="2"/>
      <rect x="44" y="112" width="212" height="88" fill="#fbf0d8"/>
      <polygon points="68,112 150,42 232,112" fill="#fbf0d8"/>
      <rect x="44" y="112" width="212" height="6" fill="#8a5a2b"/><rect x="44" y="194" width="212" height="6" fill="#8a5a2b"/>
      <rect x="44" y="112" width="6" height="88" fill="#8a5a2b"/><rect x="250" y="112" width="6" height="88" fill="#8a5a2b"/>
      <polygon points="36,122 150,18 264,122 244,122 150,44 56,122" fill="${t.roof}"/>
      <polygon points="150,18 264,122 244,122 150,44" fill="${t.roofDark}" opacity=".55"/>
      <path d="M62 112L150 36l88 76" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
      <circle cx="150" cy="88" r="25" fill="#fff8e6" stroke="#8a5a2b" stroke-width="4"/>
      ${emblems[t.emblem]}
      <rect x="126" y="138" width="48" height="62" rx="5" fill="#b06a35" stroke="#6b4018" stroke-width="3"/>
      <rect x="134" y="146" width="32" height="16" rx="3" fill="#f6d36a"/>
      <circle cx="165" cy="176" r="3" fill="#f3d9a3"/>
      <rect x="62" y="140" width="52" height="40" rx="3" fill="#f6d36a" stroke="#8a5a2b" stroke-width="4"/>
      <path d="M88 140v40M62 160h52" stroke="#8a5a2b" stroke-width="3"/>
      <rect x="186" y="140" width="52" height="40" rx="3" fill="#f6d36a" stroke="#8a5a2b" stroke-width="4"/>
      <path d="M212 140v40M186 160h52" stroke="#8a5a2b" stroke-width="3"/>
      <rect x="58" y="180" width="60" height="9" rx="2" fill="#8a5a2b"/><rect x="182" y="180" width="60" height="9" rx="2" fill="#8a5a2b"/>
      <circle cx="68" cy="177" r="4" fill="#f08aa0"/><circle cx="80" cy="175" r="4" fill="#fff"/><circle cx="104" cy="177" r="4" fill="#f6c344"/>
      <circle cx="192" cy="177" r="4" fill="#fff"/><circle cx="206" cy="175" r="4" fill="#f08aa0"/><circle cx="228" cy="177" r="4" fill="#f6c344"/>
    </svg>`;
  }

  /* ---------- Data papan pengetahuan & rumah ---------- */
  function buildWorldEvents(nama) {
    const u = nama || "Sahabat";
    return [
      /* 3 Papan pertama -> disalin ke HALAMAN KIRI buku */
      {
        id: "b1",
        kind: "board",
        g: 0.05,
        bookSide: "left",
        boardLabel: "Pengetahuan 1",
        title: `TAHUKAH ANDA ${u.toUpperCase()}`,
        shortBook: "HIV terjadi sejak tahun 1920, dan pada tahun 1981 ditemukan juga AIDS.",
        html: `<p>HIV terjadi sejak tahun 1920, dan pada tahun 1981 ditemukannya juga AIDS!</p>`
      },
      {
        id: "b2",
        kind: "board",
        g: 0.105,
        bookSide: "left",
        boardLabel: "Pengetahuan 2",
        title: "",
        shortBook: "UNAIDS (2026), data 2025: 35.3 - 47.5 juta hidup dengan HIV; 430.000 - 780.000 meninggal karena AIDS.",
        html: `
          <p class="j-lead">Menurut Joint United Nations Programme on HIV and AIDS (Unaids, 2026) pada tahun 2025:</p>
          <ul class="j-list">
            <li><strong>35.3 - 47.5 juta</strong> orang hidup dengan HIV</li>
            <li><strong>34.1 - 46.0 juta</strong> orang hidup dengan HIV di usia &gt;15 Tahun</li>
            <li><strong>1.0 - 1.7 juta</strong> orang hidup dengan HIV di usia 0-14 Tahun</li>
          </ul>
          <p class="j-warn">dan ya, <strong>430.000 - 780.000</strong> manusia meninggal karena aids.</p>`
      },
      {
        id: "b3",
        kind: "board",
        g: 0.16,
        bookSide: "left",
        boardLabel: "Pengetahuan 3",
        completesLeft: true,
        title: "",
        shortBook: "LALU? JIKA KASUS INI NANTI AKAN SEMAKIN NAIK,, BAGAIMANA CARA PENCEGAHANNYA?",
        html: `<p class="j-question">LALU? JIKA KASUS INI NANTI AKAN SEMAKIN NAIK,,<br>BAGAIMANA CARA PENCEGAHANNYA?</p>`
      },
      /* 4 Papan berikutnya -> disalin ke HALAMAN KANAN buku */
      {
        id: "b4",
        kind: "board",
        g: 0.215,
        bookSide: "right",
        boardLabel: "Pengetahuan 4",
        boardHeader: "PERBEDAAN HIV-AIDS",
        title: "PERBEDAAN HIV-AIDS",
        shortBook: "HIV (ODHIV): Human Immunodeficiency Virus, menyerang sel darah putih / CD4.",
        html: `
          <div class="j-badge-row"><span class="j-pill">HIV</span><span class="j-pill-sub">ODHIV · orang dengan HIV</span></div>
          <p><strong>HIV, Human Immunodeficiency Virus.</strong> Ini adalah virus yang menyerang kekebalan tubuh, terutama sel darah putih atau CD4. Kalau kekebalan tubuh melemah, tubuh menjadi gampang terinfeksi.</p>`
      },
      {
        id: "b5",
        kind: "board",
        g: 0.27,
        bookSide: "right",
        boardLabel: "Pengetahuan 5",
        boardHeader: "PERBEDAAN HIV-AIDS",
        title: "PERBEDAAN HIV-AIDS",
        shortBook: "AIDS (ODHA): Acquired Immunodeficiency Syndrome, tahap lanjut HIV saat imun rusak.",
        html: `
          <div class="j-badge-row"><span class="j-pill is-aids">AIDS</span><span class="j-pill-sub">ODHA · orang dengan HIV-AIDS</span></div>
          <p><strong>AIDS, Acquired Immunodeficiency Syndrome.</strong> AIDS ini adalah tahap lanjut dari HIV ketika sistem imun sudah sangat rusak.</p>`
      },
      {
        id: "b6",
        kind: "board",
        g: 0.325,
        bookSide: "right",
        boardLabel: "Pengetahuan 6",
        title: "",
        shortBook: "Pertanyaan: jika seseorang sudah terkena HIV atau ODHIV, apakah ada obatnya?",
        html: `<p class="j-question">Pertanyaannya, jika seseorang sudah terkena HIV atau ODHIV, apakah ada obatnya?</p>`
      },
      {
        id: "b7",
        kind: "board",
        g: 0.38,
        bookSide: "right",
        boardLabel: "Pengetahuan 7",
        title: "",
        shortBook: "Obat ARV (1x1 seumur hidup) menekan virus hingga tidak terdeteksi dan tidak menularkan.",
        triggersBookFlip: true,
        html: `
          <p><strong>Ya, ada. Ini namanya antiretroviral (ARV).</strong> Tapi obat ini bukan sepenuhnya untuk menyembuhkan ya, karena obat ini diminum sehari sekali (1x1) seumur hidup. Ya, seumur hidup meminum obat ini.</p>
          <p>Nah fungsi ARV ini untuk menekan virus agar tidak terdeteksi, jadi tidak akan menularkan namun jika diminum rutin sesuai ketentuan yah.</p>`
      },
      /* 3 Rumah dengan NPC di depannya + Kuis 15 detik */
      {
        id: "br1",
        kind: "bridge",
        g: 0.5,
        npcId: "nina",
        npcName: "Nina",
        houseTheme: "red",
        stageIndex: 0,
        introLines: [
          { speaker: "npc", text: `Hai ${u}!` },
          { speaker: "player", text: "Hai juga Nina!" },
          { speaker: "npc", text: `${u}, tau gak HIV itu menular melalui apa?` }
        ],
        winNpcLine: "Wih kamu hebat banget!",
        thanksPlayerLine: "Terima kasih Nina!",
        loseNpcLine: "Jawabannya Darah kan",
        losePlayerReply: "Iya",
        byePlayerLine: "Bye-bye Nina!"
      },
      {
        id: "br2",
        kind: "bridge",
        g: 0.595,
        npcId: "daniel",
        npcName: "Daniel",
        houseTheme: "green",
        stageIndex: 1,
        introLines: [
          { speaker: "npc", text: `Halo ${u}` },
          { speaker: "player", text: "Halo Daniel" },
          { speaker: "npc", text: "Boleh tanya sesuatu gak?" },
          { speaker: "player", text: "Bolehhhh" },
          { speaker: "npc", text: `Menurut ${u}, HIV juga menular melalui apa?` }
        ],
        winNpcLine: "Keren banget, jawabanmu tepat!",
        thanksPlayerLine: "Terima kasih Daniel!",
        loseNpcLine: "Jawabannya hubungan seksual tanpa pengaman kan",
        losePlayerReply: "Iya, sekarang aku ingat!",
        byePlayerLine: "Bye-bye Daniel!"
      },
      {
        id: "br3",
        kind: "bridge",
        g: 0.69,
        npcId: "oshin",
        npcName: "Oshin",
        houseTheme: "orange",
        stageIndex: 2,
        introLines: [
          { speaker: "npc", text: `Halo ${u}` },
          { speaker: "player", text: "Halo Oshin" },
          { speaker: "npc", text: "Boleh tanya sesuatu gak?" },
          { speaker: "player", text: "Bolehhhh" },
          { speaker: "npc", text: `Menurut ${u}, dari ibu kepada bayinya, HIV bisa menular melalui apa?` }
        ],
        winNpcLine: "Wah luar biasa, kamu paham banget!",
        thanksPlayerLine: "Terima kasih Oshin!",
        loseNpcLine: "Jawabannya Air Susu Ibu kan",
        losePlayerReply: "Iya!",
        byePlayerLine: "Bye-bye Oshin!"
      },
      /* Gerbang Pencegahan */
      {
        id: "prevGate",
        kind: "preventionGate",
        g: 0.765
      },
      /* 5 Papan ABCDE */
      {
        id: "a",
        kind: "board",
        g: 0.81,
        bookSide: "prevention",
        boardLabel: "A",
        title: "PENCEGAHAN HIV · A",
        shortBook: "A (ABSTINENCE): Tidak melakukan hubungan seksual sebelum menikah atau belum sah.",
        html: `<div class="j-badge-row"><span class="j-pill">A</span><span class="j-pill-sub">ABSTINENCE</span></div><p>Tidak melakukan hubungan seksual sebelum menikah atau belum sah.</p>`
      },
      {
        id: "b",
        kind: "board",
        g: 0.85,
        bookSide: "prevention",
        boardLabel: "B",
        title: "PENCEGAHAN HIV · B",
        shortBook: "B (BE FAITHFUL): Setialah pada satu pasangan.",
        html: `<div class="j-badge-row"><span class="j-pill">B</span><span class="j-pill-sub">BE FAITHFUL</span></div><p>Setialah pada satu pasangan.</p>`
      },
      {
        id: "c",
        kind: "board",
        g: 0.89,
        bookSide: "prevention",
        boardLabel: "C",
        title: "PENCEGAHAN HIV · C",
        shortBook: "C (CONDOM): Menggunakan kondom saat melakukan hubungan seksual yang berisiko.",
        html: `<div class="j-badge-row"><span class="j-pill">C</span><span class="j-pill-sub">CONDOM</span></div><p>Menggunakan kondom saat melakukan hubungan seksual yang berisiko.</p>`
      },
      {
        id: "d",
        kind: "board",
        g: 0.93,
        bookSide: "prevention",
        boardLabel: "D",
        title: "PENCEGAHAN HIV · D",
        shortBook: "D (DON'T USE DRUGS): Tidak menyalahgunakan napza/narkoba, terutama jarum suntik bergantian atau tidak steril.",
        html: `<div class="j-badge-row"><span class="j-pill">D</span><span class="j-pill-sub">DON'T USE DRUGS</span></div><p>Tidak menyalahgunakan napza atau narkoba, khususnya yang menggunakan jarum suntik secara bergantian atau tidak steril.</p>`
      },
      {
        id: "e",
        kind: "board",
        g: 0.97,
        bookSide: "prevention",
        boardLabel: "E",
        title: "PENCEGAHAN HIV · E",
        shortBook: "E (EDUCATION): Mempelajari informasi akurat terkait HIV AIDS.",
        triggersFinale: true,
        html: `<div class="j-badge-row"><span class="j-pill">E</span><span class="j-pill-sub">EDUCATION</span></div><p>Mempelajari informasi akurat terkait HIV AIDS.</p>`
      }
    ];
  }

  /* ---------- Mount Dunia Jelajah ---------- */
  function mount(container, { user, DATA, CONFIG, STORAGE, onSelectGame }) {
    const CHARS = window.PAHAM_CHARACTERS;
    if (!TILES) TILES = buildTiles();
    const nama = (user && user.nama) || "Sahabat";
    const isMale = user && user.jk === "Laki-laki";
    const avatarSrc = isMale ? "assets/media/man.png" : "assets/media/woman.png";
    const events = buildWorldEvents(nama);
    const boards = events.filter((e) => e.kind === "board");
    const bridges = events.filter((e) => e.kind === "bridge");
    const gateG = (events.find((e) => e.kind === "preventionGate") || { g: 0.765 }).g;

    const jp = STORAGE.getState().journeyProgress || {};
    const copiedSet = new Set(jp.copiedBoards || []);
    const clearedBridges = new Set(jp.bridgesCleared || []);
    let bookStarted = Boolean(jp.bookStarted);
    let prevChoice = jp.preventionChoice || null;
    let videoDone = Boolean(jp.videoCompleted);

    const playerSvg = isMale
      ? CHARS.man({ pose: "walk", holdBook: true, label: `Karakter ${nama}` })
      : CHARS.woman({ pose: "walk", holdBook: true, label: `Karakter ${nama}` });

    container.innerHTML = `
      <section class="adv" aria-label="Perjalanan Pengetahuan PAHAM HIV. Scroll ke bawah untuk berjalan maju.">
        <h1 class="sr-only">Perjalanan Pengetahuan PAHAM HIV</h1>
        <div class="adv-stage">
          <div class="adv-sky" aria-hidden="true"></div>
          <div class="adv-clouds" data-f="0.03" aria-hidden="true">
            <span class="adv-cloud c1">${cloud(190)}</span><span class="adv-cloud c2">${cloud(130)}</span>
            <span class="adv-cloud c3">${cloud(230)}</span><span class="adv-cloud c4">${cloud(110)}</span>
          </div>
          <div class="adv-layer" data-f="0.06" aria-hidden="true"><div class="adv-bg bg-mountains"></div></div>
          <div class="adv-layer" data-f="0.14" aria-hidden="true"><div class="adv-bg bg-hills"></div></div>
          <div class="adv-layer" data-f="0.3" aria-hidden="true"><div class="adv-bg bg-far"></div></div>
          <div class="adv-layer" data-f="0.55" aria-hidden="true"><div class="adv-bg bg-mid"></div></div>
          <div class="adv-meadow" aria-hidden="true"></div>

          <div class="adv-layer adv-world" data-f="1">
            <div class="adv-bg bg-fence" aria-hidden="true"></div>
            <div class="adv-bg bg-path" aria-hidden="true"></div>

            <div class="world-sign" data-role="start" aria-hidden="true"><span>Mulai</span><i aria-hidden="true">&#8594;</i></div>
            <div class="world-lantern" data-role="lantern" aria-hidden="true"><span></span></div>

            ${boards
              .map(
                (b) => `
              <div class="world-board-station ${copiedSet.has(b.id) ? "is-copied" : ""}" data-station="${b.id}" data-g="${b.g}">
                <div class="wb-popup ${copiedSet.has(b.id) ? "is-done" : ""}">
                  <span>${copiedSet.has(b.id) ? "Tersalin ✓" : "Ambil Pengetahuan"}</span>
                </div>
                <div class="wb-frame">
                  <div class="wb-paper">
                    <span class="wb-pin" aria-hidden="true"></span>
                    ${b.boardHeader ? `<strong class="wb-paper-top">${esc(b.boardHeader)}</strong>` : ""}
                    <span class="wb-paper-label">${esc(b.boardLabel)}</span>
                    <span class="wb-paper-lines" aria-hidden="true"><i></i><i></i><i></i></span>
                  </div>
                </div>
                <div class="wb-posts" aria-hidden="true"><i></i><i></i></div>
              </div>`
              )
              .join("")}

            ${bridges
              .map(
                (br) => `
              <div class="world-house-station ${clearedBridges.has(br.id) ? "is-cleared" : ""}" data-bridge="${br.id}" data-g="${br.g}">
                <div class="wh-house" aria-hidden="true">${houseSvg(br.houseTheme)}</div>
                <div class="wh-npc" aria-hidden="true">
                  ${CHARS.npc({ variant: br.npcId, label: br.npcName })}
                </div>
              </div>`
              )
              .join("")}

            <div class="world-gate-post ${prevChoice ? "is-cleared" : ""}" data-role="prev-gate" data-g="${gateG}" aria-hidden="true">
              <span>Pencegahan HIV</span>
            </div>

            <div class="world-fork" data-role="fork" data-g="1" aria-hidden="true">
              <div class="wf-post"></div>
              <div class="wf-signs">
                <span class="wf-s1">1. SHINFACT</span>
                <span class="wf-s2">2. REQUIZ</span>
                <span class="wf-s3">3. MINDRUSH</span>
              </div>
            </div>
          </div>

          <div class="adv-char" aria-hidden="true"><div class="adv-flip">${playerSvg}</div></div>
          <div class="adv-layer adv-fore" data-f="1.3" aria-hidden="true"><div class="adv-bg bg-fore"></div></div>

          <!-- HUD Kiri Atas: Avatar bulat + Nama User + Buku -->
          <div class="adv-hud-left">
            <div class="adv-avatar-wrap">
              <img src="${avatarSrc}" alt="Avatar ${esc(nama)}" width="48" height="48" class="adv-avatar-img">
            </div>
            <div class="adv-user-info">
              <strong class="adv-user-name">${esc(nama)}</strong>
              <button type="button" class="adv-book-pill" id="adv-open-book-btn" title="Lihat isi buku pengetahuan">
                Buku (<span id="adv-book-count">${copiedSet.size}</span>/${boards.length})
              </button>
            </div>
          </div>

          <p class="adv-hint" data-role="hint" aria-hidden="true"><span class="adv-hint-arrow"></span>Scroll ke bawah</p>
          <div class="adv-bubble-root" id="adv-bubble-root"></div>
          <div class="adv-overlay-root" id="adv-overlay-root"></div>
          <p class="sr-only" role="status" aria-live="polite" data-role="live"></p>
        </div>
      </section>`;

    const section = container.querySelector(".adv");
    const stage = container.querySelector(".adv-stage");
    Object.entries(TILES).forEach(([k, v]) => stage.style.setProperty(`--tile-${k}`, v));
    const q = (s) => stage.querySelector(s);
    const live = q('[data-role="live"]');
    const charEl = q(".adv-char");
    const flipEl = q(".adv-flip");
    const hint = q('[data-role="hint"]');
    const overlayRoot = q("#adv-overlay-root");
    const bubbleRoot = q("#adv-bubble-root");
    const bookCountEl = q("#adv-book-count");
    const openBookBtn = q("#adv-open-book-btn");
    const layers = [...stage.querySelectorAll(".adv-layer, .adv-clouds")].map((el) => ({ el, f: parseFloat(el.dataset.f) }));
    const world = q(".adv-world");

    let stageW = 0, stageH = 0, trackLen = 0, spanS = 0, startY = 0, charW = 0, stride = 60;
    let narrow = false;
    let gCur = 0, gTarget = 0, move = 0, phase = 0, facing = 1, lastX = 0;
    let raf = 0, visible = true, dirty = true;
    let modalActive = false;
    let activeTimers = [];
    let endShown = false;
    const triggeredIds = new Set([...copiedSet, ...clearedBridges, ...(prevChoice ? ["prevGate"] : [])]);

    const regTimer = (id) => {
      activeTimers.push(id);
      return id;
    };
    const clearAllTimers = () => {
      activeTimers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      activeTimers = [];
    };

    const CX = () => (narrow ? [0.08, 0.2] : [0.14, 0.34]);
    const charScreenX = (g) => stageW * (CX()[0] + (CX()[1] - CX()[0]) * g);

    /* Peta linear scroll -> g agar perjalanan panjang terasa konsisten */
    function computeSpanS() {
      return Math.max(stageH * 22, 11000);
    }
    const sToG = (s) => clamp(s / spanS, 0, 1);
    const gToS = (g) => clamp(g, 0, 1) * spanS;

    function getMaxAllowedG() {
      if (!bookStarted) return 0;
      for (const ev of events) {
        if (ev.kind === "board" && !copiedSet.has(ev.id)) return ev.g;
        if (ev.kind === "bridge" && !clearedBridges.has(ev.id)) return ev.g;
        if (ev.kind === "preventionGate" && !prevChoice) return ev.g;
      }
      return 1;
    }

    function saveJourneyProgress() {
      STORAGE.update((s) => {
        s.journeyProgress = {
          ...(s.journeyProgress || {}),
          bookStarted,
          copiedBoards: [...copiedSet],
          bridgesCleared: [...clearedBridges],
          preventionChoice: prevChoice,
          videoCompleted: videoDone
        };
      });
      if (bookCountEl) bookCountEl.textContent = String(copiedSet.size);
    }

    function layout() {
      const r = stage.getBoundingClientRect();
      stageW = r.width;
      stageH = r.height;
      narrow = stageW < 700;
      trackLen = Math.max(stageW * 11, 11500);
      stage.style.setProperty("--adv-top", "0px");
      layers.forEach(({ el, f }) => (el.style.width = `${stageW + trackLen * f}px`));
      world.style.width = `${stageW + trackLen}px`;
      charW = charEl.offsetWidth;
      stride = Math.max(44, charEl.offsetHeight * 0.58);
      spanS = computeSpanS();
      section.style.height = `${stageH + spanS}px`;
      startY = section.getBoundingClientRect().top + window.scrollY;

      const at = (g) => g * trackLen + charScreenX(g) + charW * 0.5;
      const sign = q('[data-role="start"]');
      sign.style.left = `${at(0) + stageW * 0.04}px`;
      q('[data-role="lantern"]').style.left = `${at(0) + stageW * 0.04 + sign.offsetWidth + 24}px`;

      stage.querySelectorAll("[data-station]").forEach((el) => {
        const g = parseFloat(el.dataset.g);
        el.style.left = `${at(g)}px`;
      });
      stage.querySelectorAll("[data-bridge]").forEach((el) => {
        const g = parseFloat(el.dataset.g);
        const houseW = el.offsetWidth || (narrow ? 230 : 340);
        const npcEl = el.querySelector(".wh-npc");
        const npcW = (npcEl && npcEl.offsetWidth) || charW || 80;
        const npcLeftRatio = narrow ? 0.14 : 0.2;
        const playerCenter = charScreenX(g) + charW * 0.5;
        const desiredGap = narrow
          ? Math.max(charW * 1.25, Math.min(stageW * 0.42, 155))
          : Math.max(charW * 1.6, Math.min(stageW * 0.22, 240));
        const maxNpcCenter = Math.max(playerCenter + charW * 1.05, stageW - npcW * 0.5 - 18);
        const targetNpcCenter = Math.min(maxNpcCenter, playerCenter + desiredGap);
        const gapFromPlayer = targetNpcCenter - playerCenter;
        const houseCenterOffset = gapFromPlayer + (0.5 - npcLeftRatio) * houseW - npcW * 0.5;
        el.style.left = `${at(g) + houseCenterOffset}px`;
      });
      q('[data-role="prev-gate"]').style.left = `${at(gateG)}px`;
      q('[data-role="fork"]').style.left = `${at(1) + stageW * 0.02}px`;

      dirty = true;
    }

    /* ---------- Helper Render Buku Pengetahuan ---------- */
    const leftBoards = boards.filter((b) => b.bookSide === "left");
    const rightBoards = boards.filter((b) => b.bookSide === "right");
    const prevBoards = boards.filter((b) => b.bookSide === "prevention");

    function entryHtml(b, targetId) {
      if (copiedSet.has(b.id)) {
        return `<div class="jbook-entry is-filled" data-entry="${b.id}"><p>${esc(b.shortBook)}</p></div>`;
      }
      if (b.id === targetId) {
        return `<div class="jbook-entry is-missing is-target" data-entry="${b.id}"><span>&nbsp;</span></div>`;
      }
      return `<div class="jbook-entry is-missing" data-entry="${b.id}"><span>[${esc(b.boardLabel)}] Pengetahuan belum disalin...</span></div>`;
    }

    /* Mengembalikan HTML halaman kiri & kanan agar bisa dipakai juga untuk animasi membalik halaman */
    function bookPages(mode, targetId = "") {
      if (mode === "welcome") {
        return {
          left: `<div class="jbook-page jbook-left">
              <p class="jbook-kicker">Buku Pengetahuan</p>
              <p class="jbook-quote">"Kumpulkan pengetahuan untuk menolong sesama"</p>
              <button type="button" class="jbtn jbtn-primary" id="jb-search-btn">Cari Pengetahuan</button>
            </div>`,
          right: `<div class="jbook-page jbook-right is-cover-inside">
              <p class="jbook-owner">Pemilik Buku</p>
              <h3 class="font-serif">${esc(nama)}</h3>
              <p class="jbook-sub">Mulai langkahmu di dunia PAHAM HIV dan catat setiap ilmu yang kamu temukan di perjalanan.</p>
            </div>`
        };
      }
      if (mode === "prevention") {
        return {
          left: `<div class="jbook-page jbook-left">
              <h3 class="jbook-head">PENCEGAHAN HIV (ABCDE)</h3>
              <div class="jbook-entries">${prevBoards.map((b) => entryHtml(b, targetId)).join("")}</div>
            </div>`,
          right: `<div class="jbook-page jbook-right is-blank" aria-hidden="true">
              <span class="jbook-blank-lines"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            </div>`
        };
      }
      return {
        left: `<div class="jbook-page jbook-left">
            <h3 class="jbook-head">TAHUKAH ANDA ${esc(nama.toUpperCase())}</h3>
            <div class="jbook-entries">${leftBoards.map((b) => entryHtml(b, targetId)).join("")}</div>
          </div>`,
        right: `<div class="jbook-page jbook-right">
            <h3 class="jbook-head">PERBEDAAN HIV-AIDS</h3>
            <div class="jbook-entries">${rightBoards.map((b) => entryHtml(b, targetId)).join("")}</div>
          </div>`
      };
    }

    function renderBookSpreadHtml(mode = "spread", targetId = "") {
      const pg = bookPages(mode, targetId);
      return `<div class="jbook">${pg.left}<div class="jbook-spine" aria-hidden="true"></div>${pg.right}</div>`;
    }

    const pageInner = (html) => {
      const t = document.createElement("template");
      t.innerHTML = html.trim();
      return t.content.firstElementChild ? t.content.firstElementChild.innerHTML : "";
    };
    const isNarrowBook = () => Boolean(window.matchMedia && window.matchMedia("(max-width: 720px)").matches);

    /* Animasi lembar bergeser (dibalik) ke halaman baru. Di layar sempit / reduced motion: geser halus biasa. */
    function flipBook(slotEl, fromMode, toMode, onDone) {
      sfx("paper");
      const from = bookPages(fromMode);
      const to = bookPages(toMode);
      const finalHtml = renderBookSpreadHtml(toMode);
      if (reduced() || isNarrowBook()) {
        slotEl.innerHTML = finalHtml;
        const bookEl = slotEl.querySelector(".jbook");
        if (bookEl && !reduced()) bookEl.classList.add("is-slide-in");
        regTimer(setTimeout(() => onDone && onDone(), reduced() ? 0 : 520));
        return;
      }
      slotEl.innerHTML = `
        <div class="jbook jbook-flipping">
          ${from.left}
          <div class="jbook-spine" aria-hidden="true"></div>
          ${to.right}
          <div class="jflip-leaf">
            <div class="jbook-page jflip-face jflip-front">${pageInner(from.right)}</div>
            <div class="jbook-page jflip-face jflip-back">${pageInner(to.left)}</div>
          </div>
        </div>`;
      const leaf = slotEl.querySelector(".jflip-leaf");
      leaf.getBoundingClientRect();
      leaf.classList.add("is-turned");
      regTimer(
        setTimeout(() => {
          slotEl.innerHTML = finalHtml;
          onDone && onDone();
        }, 1050)
      );
    }

    /* ---------- Overlay Manager ---------- */
    function closeOverlay() {
      modalActive = false;
      overlayRoot.innerHTML = "";
      overlayRoot.classList.remove("is-open");
      dirty = true;
      kick();
    }

    function openOverlay(html) {
      modalActive = true;
      overlayRoot.innerHTML = `<div class="adv-modal-backdrop fade">${html}</div>`;
      overlayRoot.classList.add("is-open");
      /* Jaga agar posisi scroll tidak terlanjur melewati checkpoint saat modal terbuka */
      const maxS = startY + gToS(getMaxAllowedG());
      if (window.scrollY > maxS) {
        window.scrollTo({ top: maxS, behavior: "auto" });
      }
    }

    /* Tunggu pengguna menekan apa saja (klik / sentuh / tombol keyboard) */
    let tapCleanup = null;
    function waitForAnyTap(cb) {
      let finished = false;
      const go = () => {
        if (finished) return;
        finished = true;
        detach();
        cb();
      };
      const detach = () => {
        overlayRoot.removeEventListener("click", go);
        window.removeEventListener("keydown", go, true);
        tapCleanup = null;
      };
      tapCleanup = detach;
      regTimer(
        setTimeout(() => {
          if (finished) return;
          overlayRoot.addEventListener("click", go);
          window.addEventListener("keydown", go, true);
        }, 400)
      );
    }

    /* Kertas/buku mengecil lalu terbang ke buku yang dipegang karakter */
    function shrinkCardToBook(onDone) {
      sfx("paper");
      const card = overlayRoot.querySelector(".jcard");
      const backdrop = overlayRoot.querySelector(".adv-modal-backdrop");
      const target = charEl.querySelector(".ch-held-book") || charEl;
      if (!card || reduced()) {
        onDone();
        return;
      }
      const s = card.getBoundingClientRect();
      const d = target.getBoundingClientRect();
      const dx = d.left + d.width / 2 - (s.left + s.width / 2);
      const dy = d.top + d.height / 2 - (s.top + s.height / 2);
      const sc = Math.max(0.04, Math.min(0.25, d.width / Math.max(1, s.width)));
      card.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 30}px) scale(${Math.max(sc, 0.3)})`, opacity: 0.9, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: 0.2 }
        ],
        { duration: 800, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" }
      );
      if (backdrop) backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, easing: "ease-in", fill: "forwards" });
      regTimer(
        setTimeout(() => {
          charEl.classList.add("is-book-flash");
          regTimer(setTimeout(() => charEl.classList.remove("is-book-flash"), 500));
          onDone();
        }, 820)
      );
    }

    /* ---------- 1. Respawn Overlay ---------- */
    function showRespawnIntro() {
      sfx("respawn");
      openOverlay(`
        <div class="jcard jcard-respawn pop" role="dialog" aria-modal="true" aria-labelledby="respawn-title">
          <h2 id="respawn-title" class="font-serif jcard-title">Selamat datang di perjalanan Pengetahuan</h2>
          <div id="respawn-book-slot">${renderBookSpreadHtml("welcome")}</div>
        </div>
      `);
      const btn = overlayRoot.querySelector("#jb-search-btn");
      if (btn) {
        btn.focus();
        btn.addEventListener("click", () => {
          btn.disabled = true;
          bookStarted = true;
          saveJourneyProgress();
          const slot = overlayRoot.querySelector("#respawn-book-slot");
          flipBook(slot, "welcome", "spread", () => {
            slot.insertAdjacentHTML(
              "beforeend",
              `<p class="jbook-hint-auto">Buku siap! Masih ada bagian yang hilang, ayo scroll ke bawah untuk mengumpulkan pengetahuan.</p>
               <p class="jtap-hint">Tekan di mana saja untuk melanjutkan</p>`
            );
            waitForAnyTap(() => shrinkCardToBook(closeOverlay));
          });
        });
      }
    }

    /* Pop up kecil bertuliskan kalimat singkat, hilang sendiri */
    function showQuestionPopup(text, then) {
      openOverlay(`
        <div class="jcard jcard-special jcard-mini pop" role="dialog" aria-modal="true" aria-label="${esc(text)}">
          <h2 class="font-serif jcard-title">${esc(text)}</h2>
        </div>
      `);
      regTimer(
        setTimeout(() => {
          const bd = overlayRoot.querySelector(".adv-modal-backdrop");
          if (bd) bd.classList.add("is-leaving");
        }, 1900)
      );
      regTimer(
        setTimeout(() => {
          closeOverlay();
          if (then) then();
        }, 2350)
      );
    }

    function markStationCopied(board) {
      const stationEl = stage.querySelector(`[data-station="${board.id}"]`);
      if (!stationEl) return;
      stationEl.classList.add("is-copied");
      const pop = stationEl.querySelector(".wb-popup");
      if (pop) {
        pop.classList.add("is-done");
        pop.innerHTML = "<span>Tersalin ✓</span>";
      }
    }

    /* ---------- 2 & 3. Modal Papan Pengetahuan (1-7 dan A-E) ---------- */
    function showBoardModal(board) {
      openOverlay(`
        <div class="jcard jcard-board pop" role="dialog" aria-modal="true" ${board.title ? 'aria-labelledby="jb-title"' : 'aria-label="Pengetahuan"'}>
          ${board.title ? `<h2 id="jb-title" class="font-serif jcard-title">${esc(board.title)}</h2>` : ""}
          <div class="jcard-body" id="jb-copy-source">${board.html}</div>
          <div class="jcard-actions">
            <button type="button" class="jbtn jbtn-copy" id="jb-copy-btn">Salin</button>
          </div>
        </div>
      `);
      const copyBtn = overlayRoot.querySelector("#jb-copy-btn");
      copyBtn.focus();
      copyBtn.addEventListener("click", () => {
        copyBtn.disabled = true;
        sfx("click");
        copyBoardToBook(board);
      });
    }

    /* Salin: teks terbang dari kertas ke halaman buku yang masih kosong, lalu terisi di sana */
    function copyBoardToBook(board) {
      const srcEl = overlayRoot.querySelector("#jb-copy-source") || overlayRoot.querySelector(".jcard");
      const srcRect = srcEl.getBoundingClientRect();
      let flyer = null;
      if (!reduced() && srcRect.width) {
        flyer = srcEl.cloneNode(true);
        flyer.removeAttribute("id");
        flyer.className = "jfly-card";
        flyer.style.left = `${srcRect.left}px`;
        flyer.style.top = `${srcRect.top}px`;
        flyer.style.width = `${srcRect.width}px`;
        document.body.appendChild(flyer);
      }

      const mode = board.bookSide === "prevention" ? "prevention" : "spread";
      openOverlay(`
        <div class="jcard jcard-respawn jcard-book" role="dialog" aria-modal="true" aria-label="Buku Pengetahuan ${esc(nama)}">
          <div id="copy-book-slot">${renderBookSpreadHtml(mode, board.id)}</div>
        </div>
      `);
      const slot = overlayRoot.querySelector("#copy-book-slot");

      const fillEntry = () => {
        if (flyer) flyer.remove();
        const entry = slot.querySelector(`[data-entry="${board.id}"]`);
        if (entry) {
          entry.className = "jbook-entry is-filled is-just-filled";
          entry.innerHTML = `<p>${esc(board.shortBook)}</p>`;
        }
        copiedSet.add(board.id);
        triggeredIds.add(board.id);
        saveJourneyProgress();
        markStationCopied(board);
        afterBoardCopied(board, slot);
      };

      if (!flyer) {
        fillEntry();
        return;
      }
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const entry = slot.querySelector(`[data-entry="${board.id}"]`);
          const dst = entry ? entry.getBoundingClientRect() : null;
          if (!dst || !dst.width) {
            fillEntry();
            return;
          }
          const sx = dst.width / srcRect.width;
          const sy = Math.max(0.1, dst.height / srcRect.height);
          flyer.style.transformOrigin = "top left";
          const anim = flyer.animate(
            [
              { transform: "translate(0,0) scale(1,1)", opacity: 1 },
              { transform: `translate(${(dst.left - srcRect.left) * 0.5}px, ${(dst.top - srcRect.top) * 0.5 - 24}px) scale(${(1 + sx) / 2},${(1 + sy) / 2})`, opacity: 1, offset: 0.5 },
              { transform: `translate(${dst.left - srcRect.left}px, ${dst.top - srcRect.top}px) scale(${sx},${sy})`, opacity: 0.35 }
            ],
            { duration: 850, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }
          );
          anim.onfinish = fillEntry;
        })
      );
    }

    /* Apa yang terjadi setelah sebuah pengetahuan tersalin ke buku */
    function afterBoardCopied(board, slot) {
      if (board.triggersBookFlip) {
        /* Pengetahuan 7: halaman kiri & kanan lengkap -> lembar bergeser ke halaman baru, tunggu tekan apa saja */
        regTimer(
          setTimeout(() => {
            flipBook(slot, "spread", "prevention", () => {
              slot.insertAdjacentHTML("beforeend", `<p class="jtap-hint">Tekan di mana saja untuk melanjutkan</p>`);
              waitForAnyTap(() => shrinkCardToBook(closeOverlay));
            });
          }, 1100)
        );
      } else if (board.completesLeft) {
        /* Halaman kiri terisi 3 pengetahuan -> buku tertutup -> pop up pertanyaan -> lanjut jalan */
        regTimer(
          setTimeout(() => {
            shrinkCardToBook(() => showQuestionPopup("Apa sih HIV-AIDS itu?"));
          }, 1200)
        );
      } else if (board.triggersFinale) {
        regTimer(setTimeout(showCompletionAndVideoSequence, 1100));
      } else {
        regTimer(setTimeout(closeOverlay, 1000));
      }
    }

    /* ---------- Dialog pop up kecil di atas kepala (gelembung ucapan) ---------- */
    let dialogAdvance = null;
    function runDialogue(lines, npcEl, done) {
      modalActive = true;
      let i = 0;
      const playerAnchor = () => charEl.querySelector(".ch") || charEl;
      const end = () => {
        dialogAdvance = null;
        bubbleRoot.innerHTML = "";
        bubbleRoot.classList.remove("is-open");
        if (done) done();
      };
      const showLine = () => {
        if (i >= lines.length) {
          end();
          return;
        }
        const line = lines[i];
        const anchor = line.speaker === "npc" ? npcEl : playerAnchor();
        const sr = stage.getBoundingClientRect();
        const ar = anchor.getBoundingClientRect();
        const ax = ar.left + ar.width / 2 - sr.left;
        const ay = ar.top - sr.top;
        bubbleRoot.classList.add("is-open");
        bubbleRoot.innerHTML = `<div class="adv-bubble"><span class="adv-bubble-text">${esc(line.text)}</span><i class="adv-bubble-tail" aria-hidden="true"></i><i class="adv-bubble-next" aria-hidden="true"></i></div>`;
        const bub = bubbleRoot.firstElementChild;
        const bw = bub.offsetWidth;
        const bh = bub.offsetHeight;
        const left = clamp(ax, bw / 2 + 10, Math.max(bw / 2 + 10, sr.width - bw / 2 - 10));
        const top = Math.max(bh + 12, ay - 14);
        bub.style.left = `${left}px`;
        bub.style.top = `${top}px`;
        bub.style.setProperty("--tail-x", `${clamp(ax - (left - bw / 2), 22, Math.max(22, bw - 22))}px`);
        if (live) live.textContent = line.text;
      };
      dialogAdvance = () => {
        i += 1;
        showLine();
      };
      showLine();
    }
    bubbleRoot.addEventListener("click", () => {
      if (dialogAdvance) dialogAdvance();
    });

    /* ---------- 4. Rumah NPC + Kuis 15 Detik ---------- */
    function showBridgeSequence(bridge) {
      const stg = DATA.GUESS_STAGES[bridge.stageIndex];
      const houseEl = stage.querySelector(`[data-bridge="${bridge.id}"]`);
      const npcEl = (houseEl && (houseEl.querySelector(".wh-npc .ch") || houseEl.querySelector(".wh-npc"))) || charEl;

      function renderBridgeQuiz() {
        let remaining = CONFIG.GUESS_TIMER_SECONDS || 15;
        let selected = [];
        let resolved = false;
        const isLetters = stg.type === "letters";

        openOverlay(`
          <div class="jcard jcard-quiz pop" role="dialog" aria-modal="true" aria-labelledby="jquiz-q">
            <div class="jquiz-head">
              <span class="jquiz-timer" id="jquiz-timer">${remaining} dtk</span>
            </div>
            <h2 id="jquiz-q" class="font-serif jcard-title">${esc(stg.question)}</h2>
            <div class="guess-answer-zone" id="jq-slots"></div>
            <div class="guess-tiles-zone ${isLetters ? "is-letters" : "is-words"}" id="jq-tiles"></div>
            <div class="jcard-actions" id="jq-actions">
              <button type="button" class="jbtn jbtn-ghost" id="jq-reset">Ulangi</button>
              <button type="button" class="jbtn jbtn-primary" id="jq-submit">Cek Jawaban</button>
            </div>
            <div class="jq-outcome hidden" id="jq-outcome"></div>
          </div>
        `);

        const timerEl = overlayRoot.querySelector("#jquiz-timer");
        const slotsEl = overlayRoot.querySelector("#jq-slots");
        const tilesEl = overlayRoot.querySelector("#jq-tiles");
        const actionsEl = overlayRoot.querySelector("#jq-actions");
        const outcomeEl = overlayRoot.querySelector("#jq-outcome");

        function paint() {
          if (selected.length === 0) {
            slotsEl.innerHTML = `<span class="guess-placeholder">${
              isLetters ? "Klik huruf di bawah untuk menyusun kata..." : "Klik kata secara berurutan..."
            }</span>`;
          } else {
            slotsEl.innerHTML = selected
              .map((ti, pos) => `<button type="button" class="guess-slot-chip ${isLetters ? "is-letter" : ""}" data-pos="${pos}">${esc(stg.tiles[ti])}</button>`)
              .join("");
          }
          tilesEl.innerHTML = stg.tiles
            .map((t, i) => {
              const used = selected.includes(i);
              return `<button type="button" class="guess-tile-btn ${isLetters ? "is-letter" : ""} ${used ? "is-used" : ""}" data-ti="${i}" ${used ? "disabled" : ""}>${esc(t)}</button>`;
            })
            .join("");

          slotsEl.querySelectorAll("[data-pos]").forEach((b) =>
            b.addEventListener("click", () => {
              if (resolved) return;
              selected.splice(Number(b.dataset.pos), 1);
              paint();
            })
          );
          tilesEl.querySelectorAll("[data-ti]").forEach((b) =>
            b.addEventListener("click", () => {
              if (resolved) return;
              const ti = Number(b.dataset.ti);
              if (!selected.includes(ti)) {
                selected.push(ti);
                paint();
              }
            })
          );
        }

        function resolveQuiz(won) {
          if (resolved) return;
          resolved = true;
          sfx(won ? "correct" : "wrong");
          clearInterval(iv);
          actionsEl.classList.add("hidden");
          slotsEl.innerHTML = `<div class="guess-resolved-answer">${esc(stg.answerDisplay)}</div>`;
          tilesEl.innerHTML = "";

          outcomeEl.innerHTML = `
            <p class="jq-explain">${esc(stg.explanation)}</p>
            <div class="jcard-actions">
              <button type="button" class="jbtn jbtn-primary" id="jq-bye-btn">Lanjut</button>
            </div>
          `;
          outcomeEl.classList.remove("hidden");
          const byeBtn = outcomeEl.querySelector("#jq-bye-btn");
          byeBtn.focus();
          byeBtn.addEventListener("click", () => {
            closeOverlay();
            const outro = won
              ? [
                  { speaker: "npc", text: bridge.winNpcLine },
                  { speaker: "player", text: bridge.thanksPlayerLine }
                ]
              : [
                  { speaker: "npc", text: bridge.loseNpcLine },
                  { speaker: "player", text: bridge.losePlayerReply }
                ];
            outro.push({ speaker: "player", text: bridge.byePlayerLine });
            runDialogue(outro, npcEl, () => {
              clearedBridges.add(bridge.id);
              triggeredIds.add(bridge.id);
              saveJourneyProgress();
              if (houseEl) houseEl.classList.add("is-cleared");
              closeOverlay();
            });
          });
        }

        paint();
        overlayRoot.querySelector("#jq-reset").addEventListener("click", () => {
          if (resolved) return;
          selected = [];
          paint();
        });
        overlayRoot.querySelector("#jq-submit").addEventListener("click", () => {
          if (resolved) return;
          const guess = normalizeText(selected.map((i) => stg.tiles[i]).join(isLetters ? "" : " "));
          if (!guess) return;
          resolveQuiz(guess === normalizeText(stg.answer));
        });

        const iv = regTimer(
          setInterval(() => {
            remaining -= 1;
            if (remaining <= 5 && remaining > 0) timerEl.classList.add("is-urgent");
            if (remaining <= 0) {
              timerEl.textContent = "0 dtk";
              resolveQuiz(false);
            } else {
              timerEl.textContent = `${remaining} dtk`;
            }
          }, 1000)
        );
      }

      /* Dialog pembuka sebagai pop up kecil, lalu kuis */
      runDialogue(bridge.introLines, npcEl, renderBridgeQuiz);
    }

    /* ---------- 5. Gerbang Pencegahan ("Ayok cari tahu Pencegahan HIV") ---------- */
    function showPreventionGate() {
      openOverlay(`
        <div class="jcard jcard-choice pop" role="dialog" aria-modal="true" aria-labelledby="jprev-title">
          <h2 id="jprev-title" class="font-serif jcard-title">Ayok cari tahu Pencegahan HIV</h2>
          <p class="jcard-sub">Mau tahu pencegahannya?</p>
          <div class="jcard-choice-row">
            <button type="button" class="jbtn jbtn-primary" id="jp-mau">MAU!!!</button>
            <button type="button" class="jbtn jbtn-ghost" id="jp-skip">skiplah</button>
          </div>
          <div class="jcard-auto-msg hidden" id="jp-msg"></div>
        </div>
      `);

      const msgEl = overlayRoot.querySelector("#jp-msg");
      const pick = (choice) => {
        prevChoice = choice;
        triggeredIds.add("prevGate");
        saveJourneyProgress();
        const gateEl = stage.querySelector('[data-role="prev-gate"]');
        if (gateEl) gateEl.classList.add("is-cleared");

        overlayRoot.querySelector("#jp-mau").disabled = true;
        overlayRoot.querySelector("#jp-skip").disabled = true;
        msgEl.className = `jcard-auto-msg ${choice === "skiplah" ? "is-alert" : "is-warm"}`;
        msgEl.innerHTML =
          choice === "skiplah"
            ? "<strong>JANGAN DI SKIP! KARENA KAMU BERESIKO.</strong><br>Ayo kumpulkan 5 langkah pencegahan di depan."
            : "<strong>Keren!</strong> Ayo kumpulkan 5 langkah pencegahan ABCDE di papan berikutnya.";
        msgEl.classList.remove("hidden");

        regTimer(
          setTimeout(() => {
            closeOverlay();
          }, 2100)
        );
      };

      overlayRoot.querySelector("#jp-mau").addEventListener("click", () => pick("mau"));
      overlayRoot.querySelector("#jp-skip").addEventListener("click", () => pick("skiplah"));
      overlayRoot.querySelector("#jp-mau").focus();
    }

    /* ---------- 6. Notifikasi Selesai -> Pertanyaan Stigma -> Video Auto-Play ---------- */
    function showCompletionAndVideoSequence() {
      openOverlay(`
        <div class="jcard jcard-special pop" role="dialog" aria-modal="true" aria-label="Perjalanan Pengetahuan Selesai">
          <h2 class="font-serif jcard-title">Selamat Kamu Telah Menyelesaikan Perjalanan Pengetahuan, Sekarang Waktunya untuk Membagikan kepada orang lain</h2>
        </div>
      `);

      regTimer(
        setTimeout(() => {
          showStigmaQuestion();
        }, 2800)
      );
    }

    function showStigmaQuestion() {
      openOverlay(`
        <div class="jcard jcard-choice pop" role="dialog" aria-modal="true" aria-labelledby="jstig-title">
          <h2 id="jstig-title" class="font-serif jcard-title">Jika seseorang hidup dengan HIV, apakah kamu akan menjauh?</h2>
          <div class="jcard-choice-row">
            <button type="button" class="jbtn jbtn-primary" id="jstig-ya">YA</button>
            <button type="button" class="jbtn jbtn-ghost" id="jstig-tidak">TIDAK</button>
          </div>
          <div class="jcard-auto-msg hidden" id="jstig-msg"></div>
        </div>
      `);

      const startVideoWithMessage = (choice) => {
        STORAGE.update((s) => {
          s.stigmaChoice = choice;
        });
        const isEmpathetic = choice === "tidak";
        const feedbackText = isEmpathetic
          ? "Kamu benar! Maka tonton video ini."
          : "KAMU SEPERTINYA HARUS MENONTON VIDEO INI.";

        /* Respons jawaban tampil sebagai pop up tersendiri, baru setelah itu video diputar */
        openOverlay(`
          <div class="jcard jcard-special jcard-mini pop ${isEmpathetic ? "is-warm" : "is-alert"}" role="dialog" aria-modal="true" aria-label="${esc(feedbackText)}">
            <h2 class="font-serif jcard-title">${esc(feedbackText)}</h2>
          </div>
        `);
        regTimer(
          setTimeout(() => {
            const bd = overlayRoot.querySelector(".adv-modal-backdrop");
            if (bd) bd.classList.add("is-leaving");
          }, 2200)
        );
        regTimer(setTimeout(playVideo, 2650));
      };

      const playVideo = () => {
        if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.pauseForVideo(true);
        /* Video di tengah layar, putar otomatis */
        openOverlay(`
          <div class="jvideo-modal pop" role="dialog" aria-modal="true" aria-label="Video edukasi bukan menular tapi peduli">
            <div class="jvideo-frame">
              <video id="adv-auto-video" class="jvideo-el" width="1280" height="720" ${CONFIG.VIDEO.poster ? `poster="${esc(CONFIG.VIDEO.poster)}"` : ""} autoplay playsinline controls preload="auto">
                <source src="${esc(CONFIG.VIDEO.src)}" type="video/mp4">
              </video>
              <button type="button" class="jvideo-unmute hidden" id="adv-video-unmute">Nyalakan Suara Video</button>
              <div class="jvideo-fallback hidden" id="adv-video-fb">
                <p class="font-serif jvideo-fb-title">Bukan Menular, Tapi Peduli</p>
                <p id="adv-fb-text"></p>
              </div>
            </div>
          </div>
        `);

        const vEl = overlayRoot.querySelector("#adv-auto-video");
        const unmuteBtn = overlayRoot.querySelector("#adv-video-unmute");
        const fbEl = overlayRoot.querySelector("#adv-video-fb");
        const fbText = overlayRoot.querySelector("#adv-fb-text");

        if (unmuteBtn) {
          unmuteBtn.addEventListener("click", () => {
            vEl.muted = false;
            unmuteBtn.classList.add("hidden");
            vEl.play().catch(() => {});
          });
        }
        vEl.addEventListener("volumechange", () => {
          if (!vEl.muted && unmuteBtn) unmuteBtn.classList.add("hidden");
        });

        const finishVideo = () => {
          videoDone = true;
          if (window.PAHAM_AUDIO) window.PAHAM_AUDIO.pauseForVideo(false);
          saveJourneyProgress();
          const modal = overlayRoot.querySelector(".jvideo-modal");
          if (modal) modal.classList.add("is-fading-out");
          regTimer(
            setTimeout(() => {
              closeOverlay();
              /* Antar karakter ke ujung perjalanan untuk memilih 1 dari 3 jalan game */
              const targetS = startY + gToS(1);
              window.scrollTo({ top: targetS, behavior: reduced() ? "auto" : "smooth" });
              showGameForkOverlay();
            }, 650)
          );
        };

        vEl.addEventListener("ended", finishVideo);

        const runFallbackStoryboard = () => {
          vEl.classList.add("hidden");
          fbEl.classList.remove("hidden");
          let i = 0;
          const scenes = DATA.VIDEO_STORYBOARD || [];
          const paintScene = () => {
            if (i < scenes.length) {
              fbText.textContent = scenes[i].text;
              i += 1;
            } else {
              clearInterval(sbIv);
              finishVideo();
            }
          };
          paintScene();
          const sbIv = regTimer(setInterval(paintScene, CONFIG.VIDEO.fallbackSceneDurationMs || 1400));
        };

        vEl.addEventListener("error", runFallbackStoryboard);
        const playPromise = vEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            /* Jika browser memblokir autoplay bersuara, putar mute otomatis + tampilkan tombol nyalakan suara */
            vEl.muted = true;
            if (unmuteBtn) unmuteBtn.classList.remove("hidden");
            vEl.play().catch(runFallbackStoryboard);
          });
        }
      };

      overlayRoot.querySelector("#jstig-ya").addEventListener("click", () => startVideoWithMessage("ya"));
      overlayRoot.querySelector("#jstig-tidak").addEventListener("click", () => startVideoWithMessage("tidak"));
      overlayRoot.querySelector("#jstig-ya").focus();
    }

    /* ---------- 7. Ujung Perjalanan: 3 Jalan Pilihan Game ---------- */
    function showGameForkOverlay() {
      if (endShown) return;
      endShown = true;
      openOverlay(`
        <div class="jcard jcard-fork pop" role="dialog" aria-modal="true" aria-labelledby="jfork-title">
          <p class="jcard-kicker">Ujung Perjalanan Pengetahuan</p>
          <h2 id="jfork-title" class="font-serif jcard-title">Silahkan pilih salah 1 games kamu</h2>
          <div class="jfork-paths">
            <button type="button" class="jfork-sign" data-game="shinfact">
              <span class="jfork-num">Jalan 1</span>
              <strong class="font-serif">SHINFACT</strong>
              <span class="jfork-desc">Cari 10 pita merah pada gambar klinik, lalu jawab 10 soal Mitos atau Fakta.</span>
            </button>
            <button type="button" class="jfork-sign" data-game="requiz">
              <span class="jfork-num">Jalan 2</span>
              <strong class="font-serif">REQUIZ</strong>
              <span class="jfork-desc">Putar 10 kartu 3D dan jawab pertanyaan pilihan ganda seputar HIV/AIDS.</span>
            </button>
            <button type="button" class="jfork-sign" data-game="mindrush">
              <span class="jfork-num">Jalan 3</span>
              <strong class="font-serif">MINDRUSH</strong>
              <span class="jfork-desc">Selesaikan 10 tebak-tebakan, susun huruf, dan susun kata kunci HIV/AIDS.</span>
            </button>
          </div>
        </div>
      `);

      overlayRoot.querySelectorAll("[data-game]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const gameId = btn.dataset.game;
          closeOverlay();
          onSelectGame(gameId);
        });
      });
    }

    /* Klik tombol buku di HUD untuk mengintip catatan kapan saja */
    let peekOpen = false;
    openBookBtn.addEventListener("click", () => {
      if (modalActive) return;
      peekOpen = true;
      let view = copiedSet.has("b7") ? "prevention" : "spread";
      const draw = () => {
        const canFlip = copiedSet.has("b7");
        openOverlay(`
          <div class="jcard jcard-respawn pop" role="dialog" aria-modal="true" aria-label="Isi Buku Pengetahuan">
            <div class="jbook-top-bar">
              <h2 class="font-serif jcard-title">Buku Pengetahuan ${esc(nama)}</h2>
              <span class="jbook-top-actions">
                ${canFlip ? `<button type="button" class="jbtn jbtn-ghost" id="jb-peek-flip">${view === "prevention" ? "Halaman sebelumnya" : "Halaman berikutnya"}</button>` : ""}
                <button type="button" class="jbtn jbtn-ghost" id="jb-close-peek">Tutup</button>
              </span>
            </div>
            ${renderBookSpreadHtml(view)}
          </div>
        `);
        const flipBtn = overlayRoot.querySelector("#jb-peek-flip");
        if (flipBtn) {
          flipBtn.addEventListener("click", () => {
            view = view === "prevention" ? "spread" : "prevention";
            draw();
          });
        }
        const closeBtn = overlayRoot.querySelector("#jb-close-peek");
        closeBtn.focus();
        closeBtn.addEventListener("click", () => {
          peekOpen = false;
          closeOverlay();
        });
      };
      draw();
    });

    const onKeydown = (e) => {
      if (dialogAdvance && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) {
        e.preventDefault();
        dialogAdvance();
        return;
      }
      if (e.key === "Escape" && peekOpen) {
        peekOpen = false;
        closeOverlay();
        openBookBtn.focus();
        return;
      }
      if (!modalActive && (e.key === "ArrowRight" || e.key === "ArrowDown")) {
        e.preventDefault();
        window.scrollBy({ top: 140, behavior: "smooth" });
      } else if (!modalActive && (e.key === "ArrowLeft" || e.key === "ArrowUp")) {
        e.preventDefault();
        window.scrollBy({ top: -140, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKeydown);

    /* Klik popup "Ambil Pengetahuan" di papan secara manual juga membuka papan jika sudah dekat */
    stage.querySelectorAll("[data-station]").forEach((el) => {
      el.addEventListener("click", () => {
        if (modalActive) return;
        const id = el.dataset.station;
        const b = boards.find((item) => item.id === id);
        if (b && !copiedSet.has(b.id) && Math.abs(gCur - b.g) < 0.03) {
          showBoardModal(b);
        }
      });
    });

    function snapToEvent(g) {
      gCur = g;
      gTarget = g;
      facing = 1;
      move = 0;
      const camera = gCur * trackLen;
      const cx = charScreenX(gCur);
      lastX = camera + cx;
      layers.forEach(({ el, f }) => (el.style.transform = `translate3d(${(-camera * f).toFixed(2)}px,0,0)`));
      charEl.style.transform = `translate3d(${cx.toFixed(2)}px,0,0)`;
      charEl.style.setProperty("--swing", "0");
      charEl.style.setProperty("--bob", "0");
      flipEl.style.transform = "scaleX(1)";
      const targetS = startY + gToS(g);
      if (Math.abs(window.scrollY - targetS) > 4) {
        window.scrollTo({ top: targetS, behavior: "auto" });
      }
    }

    /* ---------- Loop Animasi & Checkpoint ---------- */
    function checkTriggers(g) {
      if (modalActive) return;
      for (const ev of events) {
        if (triggeredIds.has(ev.id)) continue;
        const margin = ev.kind === "bridge" ? 0.006 : 0.012;
        if (Math.abs(g - ev.g) <= margin && g >= ev.g - margin) {
          triggeredIds.add(ev.id);
          if (ev.kind === "board") showBoardModal(ev);
          else if (ev.kind === "bridge") {
            snapToEvent(ev.g);
            showBridgeSequence(ev);
          } else if (ev.kind === "preventionGate") showPreventionGate();
          return;
        }
      }
      if (videoDone && g >= 0.985 && !endShown) {
        showGameForkOverlay();
      }
    }

    function updateProximityPopups(g) {
      stage.querySelectorAll("[data-station]").forEach((el) => {
        const bg = parseFloat(el.dataset.g);
        const near = Math.abs(g - bg) < 0.03;
        el.classList.toggle("is-near", near);
      });
    }

    function frame() {
      raf = 0;
      if (!visible) return;
      const s = clamp(window.scrollY - startY, 0, spanS);
      const maxG = getMaxAllowedG();
      gTarget = Math.min(sToG(s), maxG);
      if (modalActive) gTarget = gCur;

      gCur = reduced() ? gTarget : gCur + (gTarget - gCur) * 0.14;
      if (Math.abs(gTarget - gCur) < 0.00015) gCur = gTarget;

      const camera = gCur * trackLen;
      const cx = charScreenX(gCur);
      const worldX = camera + cx;
      const dx = worldX - lastX;
      lastX = worldX;
      const moving = Math.abs(dx) > 0.12;
      if (moving) {
        phase += dx / stride;
        if (Math.abs(gTarget - gCur) > 0.0004) facing = gTarget >= gCur ? 1 : -1;
        else if (dx !== 0) facing = dx > 0 ? 1 : -1;
      }
      move += ((moving ? 1 : 0) - move) * (moving ? 0.3 : 0.18);
      const amp = reduced() ? 9 : 26;
      const swing = Math.sin(phase * Math.PI) * amp * move;
      const bob = Math.abs(Math.cos(phase * Math.PI)) * 2.4 * move;

      layers.forEach(({ el, f }) => (el.style.transform = `translate3d(${(-camera * f).toFixed(2)}px,0,0)`));
      charEl.style.transform = `translate3d(${cx.toFixed(2)}px,0,0)`;
      charEl.style.setProperty("--swing", swing.toFixed(2));
      charEl.style.setProperty("--bob", bob.toFixed(2));
      flipEl.style.transform = `scaleX(${facing})`;

      updateProximityPopups(gCur);
      hint.classList.toggle("is-hidden", gCur > 0.02 || modalActive);
      checkTriggers(gCur);

      const settled = !moving && gCur === gTarget && move < 0.01;
      if (!settled || dirty) {
        dirty = false;
        raf = requestAnimationFrame(frame);
      }
    }

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const onScroll = () => kick();
    let rzTimer = 0;
    const onResize = () => {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(() => {
        layout();
        kick();
      }, 80);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const vv = window.visualViewport || null;
    if (vv) vv.addEventListener("resize", onResize);
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) kick();
      },
      { rootMargin: "20% 0px" }
    );
    io.observe(section);
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
    if (ro) ro.observe(stage);

    layout();
    document.fonts && document.fonts.ready && document.fonts.ready.then(() => { layout(); kick(); });
    const resumeG = Math.min(sToG(clamp(window.scrollY - startY, 0, spanS)), getMaxAllowedG());
    gCur = resumeG;
    lastX = gCur * trackLen + charScreenX(gCur);
    kick();

    if (!bookStarted) {
      showRespawnIntro();
    } else if (videoDone && gCur >= 0.985) {
      showGameForkOverlay();
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rzTimer);
      clearAllTimers();
      if (tapCleanup) tapCleanup();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (vv) vv.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeydown);
      io.disconnect();
      if (ro) ro.disconnect();
    };
  }

  return { mount };
})();
