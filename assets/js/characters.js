/**
 * Karakter PAHAM HIV (SVG vektor dengan anggota tubuh terpisah untuk animasi jalan).
 * Visual diselaraskan dengan ilustrasi registrasi (man.png & woman.png):
 *  - Perempuan: rambut cepol ikal coklat, kardigan rajut kuning mustard, kaus garis, celana jins gulung, tas selempang coklat.
 *  - Laki-laki: rambut ikal gelap, kacamata bulat coklat, jaket kerah hijau teal, kaus abu-abu, celana kargo zaitun, sepatu biru tua.
 * Keduanya memiliki kelas .ch-leg-a/.ch-leg-b/.ch-arm-a/.ch-arm-b/.ch-body serta opsi holdBook untuk memegang buku pengetahuan.
 */
window.PAHAM_CHARACTERS = (() => {
  const SKIN = "#f0c3a0";
  const SKIN_SHADE = "#dfa67f";

  function heldBookSvg(x, y) {
    return `
      <g class="ch-held-book" transform="translate(${x}, ${y}) rotate(-10)">
        <rect x="0" y="0" width="28" height="34" rx="4" fill="#0d6f69" stroke="#083d3a" stroke-width="2.2"/>
        <rect x="3" y="2" width="5" height="30" rx="1.5" fill="#d2ab52"/>
        <rect x="10" y="6" width="14" height="22" rx="2" fill="#fbf1d9"/>
        <path d="M13 11h8M13 16h8M13 21h6" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>
      </g>`;
  }

  /* Perempuan: kardigan mustard, kaus bergaris, jins gulung, tas selempang. viewBox 128 x 256 */
  function woman({ pose = "walk", holdBook = false, label = "Karakter perempuan" } = {}) {
    const wave = pose === "wave";
    return `
<svg class="ch ch-woman ch-pose-${pose}" viewBox="0 0 128 256" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="62" cy="249" rx="38" ry="5" fill="#183028" opacity=".18"/>
  <g class="ch-leg-b" style="transform-origin:72px 152px">
    <rect x="63" y="150" width="18" height="82" rx="8" fill="#325782"/>
    <rect x="62" y="222" width="20" height="10" rx="3" fill="#4f79aa"/>
    <path d="M61 232h26c4 0 7 3 7 7v4H61z" fill="#f7f1e8"/>
    <path d="M61 240h33v3H61z" fill="#e5978e"/>
  </g>
  <g class="ch-leg-a" style="transform-origin:52px 152px">
    <rect x="43" y="150" width="18" height="82" rx="8" fill="#3e6b9f"/>
    <rect x="42" y="222" width="20" height="10" rx="3" fill="#5b88be"/>
    <path d="M41 232h26c4 0 7 3 7 7v4H41z" fill="#fffaf0"/>
    <path d="M41 240h33v3H41z" fill="#e5978e"/>
  </g>
  <g class="ch-arm-b" style="transform-origin:84px 78px">
    <rect x="78" y="72" width="13" height="60" rx="6.5" fill="#c7902b"/>
    <circle cx="84.5" cy="134" r="7" fill="${SKIN}"/>
  </g>
  <g class="ch-body">
    <rect x="35" y="68" width="54" height="88" rx="14" fill="#d9a23b"/>
    <rect x="51" y="68" width="22" height="80" rx="3" fill="#f6f0e6"/>
    ${[76, 86, 96, 106, 116, 126, 136].map((y) => `<rect x="51" y="${y}" width="22" height="3.2" fill="#2c3550"/>`).join("")}
    <path d="M47 68l15 14 15-14" fill="none" stroke="#b6821f" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M44 74l36 70" stroke="#7a4a2a" stroke-width="4.2" stroke-linecap="round"/>
    <rect x="68" y="128" width="28" height="22" rx="5" fill="#8b5a33"/>
    <rect x="68" y="134" width="28" height="3" fill="#6d4426"/>
    <circle cx="82" cy="138" r="2.4" fill="#e3b562"/>
    <rect x="56.5" y="57" width="11" height="14" rx="4" fill="${SKIN_SHADE}"/>
    <circle cx="62" cy="14" r="11" fill="#683a25"/>
    <path d="M37 45c0-18 11-28 25-28s25 10 25 28v22c0 5-5 8-9 5-3-5-3-12-3-20H49c0 8 0 15-3 20-4 3-9 0-9-5z" fill="#683a25"/>
    <ellipse cx="62" cy="43" rx="22" ry="24" fill="${SKIN}"/>
    <path d="M40 39c4-14 14-19 22-19s18 5 22 19c-8-4-14-10-22-10s-14 6-22 10z" fill="#683a25"/>
    <ellipse cx="53.5" cy="45" rx="3.2" ry="4.2" fill="#2a1a14"/>
    <ellipse cx="70.5" cy="45" rx="3.2" ry="4.2" fill="#2a1a14"/>
    <circle cx="54.6" cy="43.6" r="1.1" fill="#fff"/>
    <circle cx="71.6" cy="43.6" r="1.1" fill="#fff"/>
    <path d="M54 55c4 5 12 5 16 0" fill="none" stroke="#9a4a3a" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="47" cy="53" r="3.6" fill="#ee9a86" opacity=".55"/>
    <circle cx="77" cy="53" r="3.6" fill="#ee9a86" opacity=".55"/>
    ${holdBook ? heldBookSvg(82, 100) : ""}
  </g>
  <g class="ch-arm-a" style="transform-origin:42px 78px${wave ? ";transform:rotate(150deg)" : ""}">
    <rect x="35" y="72" width="13" height="60" rx="6.5" fill="#d9a23b"/>
    <circle cx="41.5" cy="134" r="7" fill="${SKIN}"/>
  </g>
</svg>`;
  }

  /* Laki-laki: jaket hijau teal, kaus abu, celana kargo, kacamata bulat. viewBox 132 x 270 */
  function man({ pose = "walk", holdBook = false, label = "Karakter laki-laki" } = {}) {
    return `
<svg class="ch ch-man ch-pose-${pose}" viewBox="0 0 132 270" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="66" cy="264" rx="40" ry="5" fill="#183028" opacity=".18"/>
  <g class="ch-leg-b" style="transform-origin:77px 160px">
    <rect x="67" y="158" width="21" height="94" rx="9" fill="#6b6940"/>
    <rect x="72" y="196" width="14" height="20" rx="3" fill="#595734"/>
    <path d="M65 248h30c4 0 7 3 7 8v4H65z" fill="#3a4a68"/>
    <path d="M65 256h37v4H65z" fill="#d4b587"/>
  </g>
  <g class="ch-leg-a" style="transform-origin:53px 160px">
    <rect x="42" y="158" width="21" height="94" rx="9" fill="#777648"/>
    <rect x="45" y="196" width="14" height="20" rx="3" fill="#62613a"/>
    <path d="M39 248h28c4 0 7 3 7 8v4H39z" fill="#32405a"/>
    <path d="M39 256h35v4H39z" fill="#d4b587"/>
  </g>
  <g class="ch-arm-b" style="transform-origin:92px 86px">
    <rect x="85" y="80" width="15" height="66" rx="7.5" fill="#275c47"/>
    <circle cx="92.5" cy="148" r="7.5" fill="${SKIN}"/>
  </g>
  <g class="ch-body">
    <rect x="37" y="76" width="58" height="92" rx="14" fill="#9ea3a8"/>
    <path d="M37 89c0-9 6-13 14-13h7l-6 92H45c-5 0-8-3-8-8z" fill="#2f6b52"/>
    <path d="M95 89c0-9-6-13-14-13h-7l6 92h11c5 0 8-3 8-8z" fill="#2f6b52"/>
    <path d="M57 76h18v6l-9 8-9-8z" fill="#84898f"/>
    <path d="M47 76l9 14M85 76l-9 14" stroke="#1e4937" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="59" y="65" width="14" height="14" rx="4" fill="${SKIN_SHADE}"/>
    <ellipse cx="66" cy="48" rx="23" ry="25" fill="${SKIN}"/>
    <path d="M42 44c-4-18 6-32 24-32s28 12 24 32c-3-8-8-12-12-14-9 4-21 4-30 0-3 3-5 8-6 14z" fill="#3a2418"/>
    ${[[44, 22], [54, 14], [66, 11], [78, 14], [88, 22], [48, 30], [84, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#3a2418"/>`).join("")}
    <circle cx="57" cy="50" r="8.2" fill="none" stroke="#8f5524" stroke-width="2.8"/>
    <circle cx="76" cy="50" r="8.2" fill="none" stroke="#8f5524" stroke-width="2.8"/>
    <path d="M65 50h3" stroke="#8f5524" stroke-width="2.4"/>
    <circle cx="57" cy="50" r="2.8" fill="#2a1a14"/>
    <circle cx="76" cy="50" r="2.8" fill="#2a1a14"/>
    <path d="M57 63c5 5 14 5 19 0" fill="none" stroke="#9a4a3a" stroke-width="2.6" stroke-linecap="round"/>
    ${holdBook ? heldBookSvg(86, 108) : ""}
  </g>
  <g class="ch-arm-a" style="transform-origin:38px 86px">
    <rect x="31" y="80" width="15" height="66" rx="7.5" fill="#2f6b52"/>
    <circle cx="38.5" cy="148" r="7.5" fill="${SKIN}"/>
  </g>
</svg>`;
  }

  /* NPC untuk 3 jembatan (warna pakaian berbeda agar mudah dibedakan di dunia game) */
  function npc({ variant = "nina", label = "Teman penanya" } = {}) {
    const palettes = {
      nina: { jacket: "#c9584a", hair: "#42271b", pants: "#394867", bun: true },
      daniel: { jacket: "#2e6f95", hair: "#2b1d14", pants: "#4a4e58", bun: false },
      oshin: { jacket: "#7a5195", hair: "#3d2419", pants: "#2f4858", bun: true }
    };
    const p = palettes[variant] || palettes.nina;
    const tag = variant.charAt(0).toUpperCase() + variant.slice(1);
    const tagW = Math.round(12 + tag.length * 5.8);
    return `
<svg class="ch ch-npc" viewBox="0 0 120 250" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="60" cy="244" rx="34" ry="5" fill="#183028" opacity=".18"/>
  <rect x="42" y="148" width="16" height="84" rx="7" fill="${p.pants}"/>
  <rect x="62" y="148" width="16" height="84" rx="7" fill="${p.pants}"/>
  <path d="M39 230h24c4 0 6 3 6 7v4H39z" fill="#f4efe6"/>
  <path d="M60 230h24c4 0 6 3 6 7v4H60z" fill="#f4efe6"/>
  <rect x="33" y="72" width="12" height="58" rx="6" fill="${p.jacket}"/>
  <circle cx="39" cy="132" r="6.5" fill="${SKIN}"/>
  <rect x="75" y="72" width="12" height="58" rx="6" fill="${p.jacket}"/>
  <circle cx="81" cy="132" r="6.5" fill="${SKIN}"/>
  <rect x="37" y="68" width="46" height="84" rx="13" fill="${p.jacket}"/>
  <rect x="52" y="68" width="16" height="76" rx="3" fill="#fff8ec"/>
  <g class="ch-nametag">
    <rect x="${60 - tagW / 2}" y="88" width="${tagW}" height="16" rx="5" fill="#fffaf0" stroke="#3a2410" stroke-width="1.6"/>
    <text x="60" y="99.4" text-anchor="middle" font-size="9" font-weight="800" fill="#3a2410" style="font-family:var(--font-ui, system-ui, sans-serif)">${tag}</text>
  </g>
  <rect x="54" y="56" width="12" height="14" rx="4" fill="${SKIN_SHADE}"/>
  ${p.bun ? `<circle cx="60" cy="14" r="10" fill="${p.hair}"/>` : ""}
  <path d="M37 44c0-17 10-27 23-27s23 10 23 27v18c0 5-5 8-8 5-3-5-3-11-3-18H48c0 7 0 13-3 18-3 3-8 0-8-5z" fill="${p.hair}"/>
  <ellipse cx="60" cy="43" rx="20" ry="22" fill="${SKIN}"/>
  <path d="M40 38c4-13 13-17 20-17s16 4 20 17c-7-4-13-9-20-9s-13 5-20 9z" fill="${p.hair}"/>
  <circle cx="52" cy="44" r="2.9" fill="#2a1a14"/>
  <circle cx="68" cy="44" r="2.9" fill="#2a1a14"/>
  <path d="M53 54c4 4 10 4 14 0" fill="none" stroke="#9a4a3a" stroke-width="2.3" stroke-linecap="round"/>
</svg>`;
  }

  return { woman, man, npc };
})();
