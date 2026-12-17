/**
 * Tampilan halaman perjalanan baru: Registrasi (halaman 1) dan Perbedaan HIV & AIDS (halaman 3).
 * Logika routing/state tetap di app.js dan storage.js; modul ini hanya membangun tampilan dan
 * validasi formulir, lalu memanggil callback yang diberikan app.js.
 */
window.PAHAM_JOURNEY_PAGES = (() => {
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Motif identitas: awan mega mendung (garis berlapis), diulang sebagai ornamen latar */
  const MEGA = `<svg viewBox="0 0 140 80" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M10 66c-8-12 2-26 16-24 2-16 22-22 34-10 12-12 34-4 34 14 16-2 26 14 16 26z"/><path d="M30 60c-4-8 2-14 10-13m24 13c-4-9 3-18 12-15m18 15c-3-7 2-13 9-11"/></svg>`;
  const I = {
    cross: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 4h12v14h14v12H30v14H18V30H4V18h14z" fill="currentColor"/></svg>`,
    heart: `<svg viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 52S6 36 6 18a13 13 0 0 1 26-3 13 13 0 0 1 26 3c0 18-26 34-26 34z"/><path d="M12 28h10l4-8 6 14 4-8h12"/></svg>`,
    steth: `<svg viewBox="0 0 56 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v18a12 12 0 0 0 24 0V6"/><path d="M10 6h6M32 6h6"/><path d="M24 36v8a10 10 0 0 0 20 0v-6"/><circle cx="44" cy="32" r="6"/></svg>`,
    pill: `<svg viewBox="0 0 56 56" aria-hidden="true"><g transform="rotate(-40 28 28)"><rect x="4" y="16" width="48" height="24" rx="12" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M28 16v24" stroke="currentColor" stroke-width="3.2"/></g></svg>`,
    leaf: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M8 56C8 30 24 10 56 8c0 32-18 48-42 46"/><path d="M8 56L38 26"/></svg>`
  };

  /* ================= HALAMAN 1: REGISTRASI ================= */
  function renderRegistration(mainEl, { state, STORAGE, ribbonSvg, onSubmit }) {
    const saved = state.user && state.user.nama ? state.user : { ...(state.user || {}), ...(state.userDraft || {}) };
    const d = new Date();
    const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    const val = (k) => esc(saved[k] || "");
    const statusOptions = ["Pelajar", "Mahasiswa", "Bekerja", "Belum / Tidak Bekerja", "Lainnya"];

    mainEl.innerHTML = `
      <section class="reg" aria-labelledby="reg-title">
        <div class="reg-bg" aria-hidden="true">
          <svg class="reg-wave" viewBox="0 0 1440 320" preserveAspectRatio="none"><path d="M0 220C260 120 520 150 760 200S1200 260 1440 150V320H0Z" fill="#7394AC"/><path d="M0 250C300 170 560 200 800 240S1220 290 1440 210V320H0Z" fill="#354B60"/><path d="M0 214C260 114 520 144 760 194S1200 254 1440 144" fill="none" stroke="#B8D0DE" stroke-width="5"/></svg>
          <svg class="reg-swoosh" viewBox="0 0 520 420" preserveAspectRatio="none"><path d="M120 0C220 90 330 120 520 110V420C400 340 300 250 120 0Z" fill="#7394AC" opacity=".88"/><path d="M80 0C190 100 320 140 520 130" fill="none" stroke="#F0F5F7" stroke-width="4"/></svg>
          <span class="mega m1">${MEGA}</span><span class="mega m2">${MEGA}</span><span class="mega m3">${MEGA}</span>
          <span class="ico i-cross">${I.cross}</span><span class="ico i-heart">${I.heart}</span><span class="ico i-steth">${I.steth}</span>
          <span class="ico i-pill">${I.pill}</span><span class="ico i-leaf">${I.leaf}</span>
        </div>

        <div class="reg-inner">
          <div class="reg-left">
            <div class="reg-logo">
              ${ribbonSvg("reg-ribbon")}
              <div><p class="reg-logo-name">Paham HIV</p><p class="reg-logo-tag">Pahami Ilmunya, Jaga sesamanya</p></div>
            </div>
            <div class="reg-chars">
              <div class="reg-char reg-woman">
                <img class="reg-char-img" src="assets/media/woman.png" alt="Ilustrasi karakter perempuan" width="864" height="1152" fetchpriority="high" />
              </div>
              <div class="reg-char reg-man">
                <img class="reg-char-img" src="assets/media/man.png" alt="Ilustrasi karakter laki-laki" width="864" height="1152" fetchpriority="high" />
              </div>
            </div>
          </div>

          <div class="reg-card">
            <header class="reg-card-head">
              <h1 id="reg-title">Formulir Registrasi</h1>
              <p>Program Edukasi HIV/AIDS</p>
            </header>
            <form id="identity-form" class="reg-form" novalidate>
              <div id="reg-error-summary" class="reg-err-summary hidden" role="alert" tabindex="-1"></div>
              <div class="rf">
                <label for="id-nama">Nama</label>
                <input id="id-nama" name="nama" type="text" required minlength="2" maxlength="80" autocomplete="nickname" aria-describedby="err-nama" value="${val("nama")}" />
                <p class="rf-err" id="err-nama" role="alert"></p>
              </div>

              <fieldset class="rf rf-radio" aria-describedby="err-jk">
                <legend>Jenis Kelamin</legend>
                <div class="rf-radio-row">
                  <label class="rf-opt"><input type="radio" name="jk" value="Laki-laki" ${saved.jk === "Laki-laki" ? "checked" : ""} required /><span>Laki-laki</span></label>
                  <label class="rf-opt"><input type="radio" name="jk" value="Perempuan" ${saved.jk === "Perempuan" ? "checked" : ""} /><span>Perempuan</span></label>
                </div>
                <p class="rf-err" id="err-jk" role="alert"></p>
              </fieldset>

              <div class="rf-pair">
                <div class="rf">
                  <label for="id-umur">Umur</label>
                  <input id="id-umur" name="umur" type="number" inputmode="numeric" min="10" max="100" required aria-describedby="err-umur" value="${val("umur")}" />
                  <p class="rf-err" id="err-umur" role="alert"></p>
                </div>
                <div class="rf">
                  <label for="id-status">Status</label>
                  <select id="id-status" name="status" required aria-describedby="err-status">
                    <option value="">Pilih</option>
                    ${statusOptions.map((o) => `<option value="${o}" ${saved.status === o ? "selected" : ""}>${o}</option>`).join("")}
                  </select>
                  <p class="rf-err" id="err-status" role="alert"></p>
                </div>
              </div>

              <div class="rf-pair">
                <div class="rf">
                  <label for="id-domisili">Domisili</label>
                  <input id="id-domisili" name="domisili" type="text" required minlength="2" maxlength="80" autocomplete="address-level2" aria-describedby="err-domisili" placeholder="Kota / Kabupaten" value="${val("domisili")}" />
                  <p class="rf-err" id="err-domisili" role="alert"></p>
                </div>
                <div class="rf">
                  <label for="id-tanggal">Tanggal Pengisian</label>
                  <input id="id-tanggal" name="tanggal" type="date" required aria-describedby="err-tanggal" value="${esc(saved.tanggal || today)}" />
                  <p class="rf-err" id="err-tanggal" role="alert"></p>
                </div>
              </div>

              <div class="rf rf-consent">
                <label class="rf-check" for="id-setuju">
                  <input id="id-setuju" name="setuju" type="checkbox" required aria-describedby="err-setuju" ${saved.setuju ? "checked" : ""} />
                  <span>Saya setuju data yang saya isi dipakai untuk kegiatan edukasi dan penelitian PAHAM HIV.</span>
                </label>
                <p class="rf-err" id="err-setuju" role="alert"></p>
              </div>

              <button type="submit" class="reg-btn">MARI JELAJAHI</button>
            </form>
          </div>
        </div>
      </section>`;

    const form = mainEl.querySelector("#identity-form");
    const summaryEl = form.querySelector("#reg-error-summary");
    const fieldTargetIds = {
      nama: "id-nama",
      jk: "jk-laki",
      umur: "id-umur",
      status: "id-status",
      domisili: "id-domisili",
      tanggal: "id-tanggal",
      setuju: "id-setuju"
    };
    const firstJk = form.querySelector('input[name="jk"]');
    if (firstJk) firstJk.id = "jk-laki";

    function syncSummary() {
      if (!summaryEl || summaryEl.classList.contains("hidden")) return;
      const items = Object.keys(validators)
        .map((f) => ({ f, msg: form.querySelector(`#err-${f}`).textContent }))
        .filter((x) => Boolean(x.msg));
      if (items.length === 0) {
        summaryEl.classList.add("hidden");
        summaryEl.innerHTML = "";
      } else {
        summaryEl.innerHTML = `<strong>Periksa kembali ${items.length} isian berikut:</strong><ul>${items
          .map((x) => `<li><a href="#${fieldTargetIds[x.f]}">${esc(x.msg)}</a></li>`)
          .join("")}</ul>`;
      }
    }
    const validators = {
      nama: (v) => (!v || v.length < 2 ? "Nama wajib diisi, minimal 2 karakter." : ""),
      jk: (v) => (!v ? "Pilih salah satu jenis kelamin." : ""),
      umur: (v) => {
        const n = Number(v);
        return !v || !Number.isInteger(n) || n < 10 || n > 100 ? "Masukkan umur berupa angka 10 sampai 100." : "";
      },
      status: (v) => (!v ? "Pilih status kamu saat ini." : ""),
      domisili: (v) => (!v || v.length < 2 ? "Domisili wajib diisi." : ""),
      tanggal: (v) => (!v || Number.isNaN(Date.parse(v)) ? "Tanggal pengisian belum valid." : ""),
      setuju: (v) => (v ? "" : "Centang kotak ini untuk melanjutkan.")
    };
    const read = (f) => (f === "setuju" ? form.setuju.checked : f === "jk" ? (form.querySelector('input[name="jk"]:checked') || { value: "" }).value : form[f].value.trim());
    const fieldEls = (f) => (f === "jk" ? [...form.querySelectorAll('input[name="jk"]')] : [form[f]]);

    function validate(f) {
      const msg = validators[f](read(f));
      form.querySelector(`#err-${f}`).textContent = msg;
      fieldEls(f).forEach((el) => {
        el.classList.toggle("is-invalid", Boolean(msg));
        if (msg) el.setAttribute("aria-invalid", "true");
        else el.removeAttribute("aria-invalid");
      });
      return Boolean(msg);
    }

    /* Simpan draf agar data tidak hilang saat halaman dimuat ulang */
    const saveDraft = () =>
      STORAGE.update((s) => {
        s.userDraft = {
          nama: form.nama.value.trim(),
          jk: read("jk"),
          umur: form.umur.value.trim(),
          status: form.status.value,
          domisili: form.domisili.value.trim(),
          tanggal: form.tanggal.value,
          setuju: form.setuju.checked
        };
      });

    Object.keys(validators).forEach((f) => {
      fieldEls(f).forEach((el) => {
        el.addEventListener("blur", () => {
          if (read(f) !== "" || el.classList.contains("is-invalid")) validate(f);
        });
        const onChange = () => {
          if (el.classList.contains("is-invalid")) {
            validate(f);
            syncSummary();
          }
          saveDraft();
        };
        el.addEventListener("input", onChange);
        el.addEventListener("change", onChange);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const failed = [];
      Object.keys(validators).forEach((f) => {
        if (validate(f)) failed.push({ f, msg: form.querySelector(`#err-${f}`).textContent });
      });
      if (failed.length > 0) {
        if (failed.length > 1 && summaryEl) {
          summaryEl.innerHTML = `<strong>Periksa kembali ${failed.length} isian berikut:</strong><ul>${failed
            .map((x) => `<li><a href="#${fieldTargetIds[x.f]}">${esc(x.msg)}</a></li>`)
            .join("")}</ul>`;
          summaryEl.classList.remove("hidden");
          summaryEl.focus();
        } else {
          if (summaryEl) {
            summaryEl.classList.add("hidden");
            summaryEl.innerHTML = "";
          }
          const first = form.querySelector(".is-invalid");
          if (first) first.focus();
        }
        return;
      }
      if (summaryEl) {
        summaryEl.classList.add("hidden");
        summaryEl.innerHTML = "";
      }
      onSubmit({
        nama: read("nama"),
        jk: read("jk"),
        umur: String(Number(read("umur"))),
        status: read("status"),
        domisili: read("domisili"),
        tanggal: read("tanggal"),
        setuju: true
      });
    });
  }

  /* ================= HALAMAN 3: PERBEDAAN HIV & AIDS ================= */
  function renderDifference(mainEl, { state, DATA, STORAGE, ribbonSvg, onBack, onNext }) {
    const CH = window.PAHAM_CHARACTERS;
    const { hiv, aids, arv } = DATA.HIV_VS_AIDS;
    const open = Boolean(state.arvRevealed);

    mainEl.innerHTML = `
      <section class="diff" aria-labelledby="diff-title">
        <div class="diff-bg" aria-hidden="true">
          <span class="mega m1">${MEGA}</span><span class="mega m2">${MEGA}</span>
          <span class="ico i-cross">${I.cross}</span><span class="ico i-heart">${I.heart}</span><span class="ico i-pill">${I.pill}</span><span class="ico i-leaf">${I.leaf}</span>
        </div>
        <div class="diff-inner">
          <header class="diff-head">
            ${ribbonSvg("diff-ribbon")}
            <h1 id="diff-title">PERBEDAAN HIV &amp; AIDS</h1>
            <p>Sebelum masuk ke pencegahannya, mari kita kenali dulu HIV-AIDS.</p>
          </header>

          <div class="diff-stage">
            <div class="diff-char diff-char-l">${CH.woman({ pose: "wave", label: "Ilustrasi perempuan" })}</div>
            <div class="diff-cards">
              <article class="dcard dcard-hiv">
                <p class="dcard-tag">Virus</p>
                <h2>${esc(hiv.code)}</h2>
                <p class="dcard-full">${esc(hiv.expansion)}</p>
                <p>${esc(hiv.summary)}</p>
                <p>Sel CD4 adalah sel darah putih yang membantu tubuh melawan infeksi. ${esc(hiv.impact)}</p>
                <p class="dcard-note"><strong>HIV adalah virusnya, bukan AIDS.</strong> Sebutan untuk orangnya: ${esc(hiv.personTerm)}.</p>
              </article>
              <article class="dcard dcard-aids">
                <p class="dcard-tag">Tahap lanjut</p>
                <h2>${esc(aids.code)}</h2>
                <p class="dcard-full">${esc(aids.expansion)}</p>
                <p>${esc(aids.summary)}</p>
                <p>${esc(aids.impact)}</p>
                <p class="dcard-note"><strong>AIDS bukan virus.</strong> Catatan istilah: ${esc(aids.personTerm)}.</p>
              </article>
            </div>
            <div class="diff-char diff-char-r">${CH.man({ label: "Ilustrasi laki-laki" })}</div>
          </div>

          <section class="qa" aria-labelledby="qa-title">
            <h2 id="qa-title">TANYA JAWAB EDUKASI</h2>
            <p class="qa-q">${esc(arv.question)}</p>
            <button type="button" class="qa-btn" id="arv-reveal-btn" aria-expanded="${open}" aria-controls="arv-content">${open ? "Jawaban terbuka" : "Lihat jawabannya"}</button>
            <div class="qa-a ${open ? "" : "hidden"}" id="arv-content">
              <p class="qa-head">${esc(arv.answerHeadline)}</p>
              <ul>${arv.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
              <p class="qa-uu"><strong>Prinsip U=U (Undetectable = Untransmittable):</strong> Tidak Terdeteksi = Tidak Menularkan melalui hubungan seksual bila terapi ARV dijalani rutin sesuai ketentuan medis.</p>
            </div>
          </section>

          <div class="diff-nav">
            <button type="button" class="diff-back" id="p3-back">Kembali ke perjalanan</button>
            <button type="button" class="reg-btn diff-next" id="p3-next">Lanjut ke Tebak-Tebakan</button>
          </div>
        </div>
      </section>`;

    const btn = mainEl.querySelector("#arv-reveal-btn");
    const panel = mainEl.querySelector("#arv-content");
    btn.addEventListener("click", () => {
      STORAGE.update((s) => {
        s.arvRevealed = true;
      });
      panel.classList.remove("hidden");
      panel.classList.add("pop");
      btn.textContent = "Jawaban terbuka";
      btn.setAttribute("aria-expanded", "true");
    });
    mainEl.querySelector("#p3-back").addEventListener("click", onBack);
    mainEl.querySelector("#p3-next").addEventListener("click", () => {
      if (!STORAGE.getState().arvRevealed) {
        btn.click();
        panel.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      onNext();
    });
  }

  return { renderRegistration, renderDifference };
})();
