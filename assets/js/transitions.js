/**
 * Transisi swipe-up PAHAM HIV.
 * Urutan: lapisan teal naik menutup layar (halaman lama ikut terdorong ke atas),
 * konten baru dipasang saat layar tertutup penuh (tidak ada kilatan/layar putih),
 * lalu lapisan terus naik meninggalkan layar dan halaman baru muncul dari bawah.
 * Total sekitar 760 ms. Dengan prefers-reduced-motion berubah menjadi cross-fade singkat.
 */
window.PAHAM_TRANSITION = (() => {
  let busy = false;
  const reduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function buildLayer() {
    const layer = document.createElement("div");
    layer.className = "swipe-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `
      <span class="swipe-gold"></span>
      <svg class="swipe-ribbon" viewBox="0 0 64 84" fill="none" aria-hidden="true">
        <path d="M22 76L36.5 41C40.5 31.5 41 21 36.5 14C33 8.5 26 8.5 22.5 14C18 21 19 31.5 23.5 41L42 76" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    return layer;
  }

  /**
   * @param {() => void} swap  dipanggil saat layar tertutup penuh; pasang halaman baru di sini
   * @returns {Promise<void>}
   */
  async function swipeUp(swap, { label = "" } = {}) {
    if (busy) return;
    busy = true;
    const main = document.getElementById("app-main");
    const layer = buildLayer();
    document.body.appendChild(layer);
    document.documentElement.classList.add("is-transitioning");

    try {
      if (reduced() || !layer.animate) {
        layer.style.transform = "none";
        layer.style.opacity = "0";
        await layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, fill: "forwards" }).finished;
        swap();
        await layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" }).finished;
        return;
      }

      const cover = layer.animate(
        [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
        { duration: 380, easing: "cubic-bezier(.55,.05,.25,1)", fill: "forwards" }
      );
      if (main) {
        main.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-9vh)" }],
          { duration: 380, easing: "cubic-bezier(.55,.05,.25,1)", fill: "forwards" }
        );
      }
      await cover.finished;

      /* Batalkan transform pada #app-main SEBELUM swap() agar position:fixed (.adv-stage di Page 2)
         tidak terjebak containing-block bertansformasi dan startY terukur akurat = 0. */
      if (main) {
        main.getAnimations().forEach((a) => a.cancel());
        main.style.transform = "";
      }
      swap();
      if (main && document.body.dataset.page !== "2") {
        main.animate(
          [{ transform: "translateY(12vh)" }, { transform: "translateY(0)" }],
          { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" }
        );
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      await layer.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
        { duration: 400, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" }
      ).finished;
    } finally {
      layer.remove();
      document.documentElement.classList.remove("is-transitioning");
      busy = false;
    }
  }

  return { swipeUp, isBusy: () => busy };
})();
