/* REQUIZ (Quizilla): kartu 3D dan perilaku geser/ketuk diambil dari berkas asli (quizila.zip).
 * Yang disesuaikan hanya isi: soal & jawaban A/B/C dari PAHAM_DATA.REQUIZ_QUESTIONS.
 * Hasil dikirim ke halaman induk lewat postMessage; tidak ada fitur lain. */
(() => {
  const QUESTIONS = (window.PAHAM_DATA && window.PAHAM_DATA.REQUIZ_QUESTIONS) || [];
  const N = QUESTIONS.length;
  const answers = {};
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const wrap = k => ((((k + N / 2) % N) + N) % N) - N / 2;
  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Markup (sama dengan berkas asli) ---------- */
  const filterDefs = QUESTIONS.map((_, i) => `<filter id="ca-${i}" x="-45%" y="-30%" width="190%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="0 0" result="b"></feGaussianBlur><feOffset in="b" dx="0" result="ro"></feOffset><feColorMatrix in="ro" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"></feColorMatrix><feOffset in="b" dx="0" result="bo"></feOffset><feColorMatrix in="bo" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bl"></feColorMatrix><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"></feColorMatrix><feBlend in="r" in2="g" mode="screen" result="rg"></feBlend><feBlend in="rg" in2="bl" mode="screen"></feBlend></filter>`).join('');

  const cardHtml = QUESTIONS.map((q, i) => `<button data-card="${i}" type="button" aria-label="Pertanyaan ${i + 1} dari ${N}: ${esc(q.question)} Belum dijawab." class="absolute left-0 top-0 block p-0 opacity-0 outline-hidden focus-visible:ring-2 focus-visible:ring-card-ink bg-q${(i % 8) + 1}" style="will-change:transform, opacity;transform-origin:50% 50%"><div class="block h-full w-full" style="container-type:inline-size;filter:url(#ca-${i})"><div class="relative flex h-full w-full flex-col justify-between overflow-hidden text-left text-card-ink" style="padding:7cqw"><span aria-hidden="true" class="pointer-events-none absolute font-serif leading-none opacity-[0.09]" style="font-size:62cqw;bottom:-13cqw;right:-3cqw">${pad(i + 1)}</span><span aria-hidden="true" class="absolute left-0 top-0 h-full bg-brand" style="width:1.4cqw"></span><div class="relative flex items-start justify-between" style="gap:3cqw"><span class="uppercase leading-none tracking-[0.24em]" style="font-size:4.2cqw">No. ${pad(i + 1)}</span><span class="rounded-full uppercase leading-none tracking-[0.2em] ring-1 ring-card-ink/30 ring-inset" style="font-size:3.6cqw;padding:1.6cqw 3cqw">Belum</span></div><div class="relative"><p class="font-serif leading-[1.04] tracking-[-0.01em]" style="font-size:10cqw">${esc(q.short)}</p><p class="uppercase leading-none tracking-[0.22em] opacity-60" style="font-size:3.6cqw;margin-top:3.5cqw">Ketuk untuk menjawab</p></div></div></div><span aria-hidden="true" class="pointer-events-none absolute inset-0 ring-1 ring-card-ink/10 ring-inset"></span></button>`).join('');

  const root = document.getElementById('kartu');
  root.innerHTML = `<svg width="0" height="0" aria-hidden="true" class="pointer-events-none absolute"><defs>${filterDefs}</defs></svg><section aria-roledescription="carousel" aria-label="Kartu pertanyaan, ${esc(QUESTIONS[0] && QUESTIONS[0].short)}" class="absolute inset-0 select-none overflow-hidden md:cursor-none" style="perspective:1200px;touch-action:pan-y"><div class="absolute inset-0" style="transform-style:preserve-3d">${cardHtml}</div><div aria-hidden="true" class="pointer-events-none absolute left-0 top-0 z-[300] hidden size-[75px] items-center justify-center rounded-full bg-card-ink/5 opacity-0 shadow-[inset_0_1px_1.5px_color-mix(in_oklab,var(--card-ink)_70%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--card-ink)_28%,transparent),0_6px_20px_oklch(0_0_0/0.45)] backdrop-blur-[2px] backdrop-saturate-150 transition-opacity duration-300 md:flex"><span class="text-[9px] font-semibold uppercase tracking-[0.2em] text-card-ink">Jawab</span></div><div class="pointer-events-none absolute inset-x-0 bottom-0 z-[250] grid gap-6 px-6 pb-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:px-12"><div class="fade max-w-xl"><h3 class="font-serif text-2xl md:text-3xl">${esc(QUESTIONS[0] && QUESTIONS[0].short)}</h3><p class="mt-2 text-sm leading-relaxed text-muted-foreground">${esc(QUESTIONS[0] && QUESTIONS[0].question)}</p></div><div class="pointer-events-auto flex items-center gap-6 eyebrow text-muted-foreground"><button type="button" aria-label="Kartu sebelumnya" class="hover:text-foreground">←</button><span class="text-foreground">01 / ${pad(N)}</span><button type="button" aria-label="Kartu berikutnya" class="hover:text-foreground">→</button><span class="hidden sm:inline">Seret · Ketuk kartu</span></div></div></section>`;

  /* ---------- Carousel (logika asli) ---------- */
  const stage = document.querySelector('[aria-roledescription="carousel"]');
  const cards = [...stage.querySelectorAll('[data-card]')];
  const filters = [...document.querySelectorAll('filter')];
  const lens = stage.querySelector('[aria-hidden="true"].z-\\[300\\]');
  const caption = stage.querySelector('.fade');
  const controls = stage.querySelector('.pointer-events-auto');
  const prev = controls.querySelector('[aria-label="Kartu sebelumnya"]');
  const next = controls.querySelector('[aria-label="Kartu berikutnya"]');
  const counter = controls.querySelector('span');
  const st = { rot: 0, target: 0, vel: 0, intro: reduced ? 1 : -1, drag: null, introStart: 0 };
  let current = -1;
  /* Bingkai ini selalu tampil penuh, jadi animasi masuk langsung dimulai (berkas asli menunggu kartu terlihat). */
  setTimeout(() => { if (st.intro < 0) { st.intro = 0; st.introStart = performance.now(); } }, 250);

  function frame(now) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const cw = Math.max(150, Math.min(W * .155, 300)), ch = cw * .95;
    const gap = Math.max(cw * 1.12, W * .19);
    if (st.intro >= 0 && st.intro < 1) st.intro = Math.min(1, (now - st.introStart) / 2200);
    if (!st.drag) { const old = st.rot; st.rot += (st.target - st.rot) * (reduced ? 1 : .12); st.vel = st.rot - old; }
    const speed = Math.abs(st.vel);
    const centre = Math.round(wrap(st.target) + N) % N;
    if (centre !== current) {
      current = centre;
      const q = QUESTIONS[current];
      caption.querySelector('h3').textContent = q.short;
      caption.querySelector('p').textContent = q.question;
      caption.classList.remove('fade'); void caption.offsetWidth; caption.classList.add('fade');
      counter.textContent = `${pad(current + 1)} / ${pad(N)}`;
      stage.setAttribute('aria-label', `Kartu pertanyaan, ${q.short}`);
    }
    cards.forEach((c, i) => {
      c.style.width = `${cw}px`; c.style.height = `${ch}px`;
      const k = wrap(i - st.rot), a = Math.abs(k);
      const t = st.intro < 0 ? 0 : ease((st.intro * 2200 - (k + 4) * 70) / 1500);
      const x0 = W / 2 + k * W * .118, y0 = H / 2 + Math.sin(k * 1.1 + .6) * H * .14;
      const x1 = W / 2 + k * gap, y1 = H / 2;
      const sc0 = .31, sc1 = 1 + .1 * Math.min(a, 3.2);
      const x = x0 + (x1 - x0) * t - cw / 2, y = y0 + (y1 - y0) * t - ch / 2;
      const ry = -k * 24 * t, z = 22 * a * t, sc = sc0 + (sc1 - sc0) * t;
      c.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) scale(${sc})`;
      c.style.zIndex = String(100 + Math.round(a * 2));
      c.style.opacity = String(st.intro < 0 ? 0 : t < .98 ? 1 : Math.max(0, Math.min(1, 1 - (a - 2.4) / 1.4)));
      const amt = reduced ? 0 : Math.min(4, a * .35 + speed * 60 + (1 - t) * 2.2 * (st.intro >= 0 ? 1 : 0));
      const f = filters[i];
      f.querySelector('feGaussianBlur').setAttribute('stdDeviation', `${amt.toFixed(2)} 0`);
      f.querySelector('[result="ro"]').setAttribute('dx', (-amt * .8).toFixed(2));
      f.querySelector('[result="bo"]').setAttribute('dx', (amt * .8).toFixed(2));
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('.pointer-events-auto')) return;
    const hit = e.target.closest('[data-card]');
    st.drag = { x: e.clientX, rot: st.rot, moved: 0, hit: hit ? Number(hit.dataset.card) : null };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    if (lens) lens.style.transform = `translate3d(${e.clientX - r.left - 37}px, ${e.clientY - r.top - 37}px, 0)`;
    const d = st.drag; if (!d) return;
    const dx = e.clientX - d.x; d.moved = Math.max(d.moved, Math.abs(dx));
    const old = st.rot; st.rot = d.rot - dx / Math.max(stage.clientWidth * .19, 170); st.vel = st.rot - old;
  });
  stage.addEventListener('pointerup', () => {
    const d = st.drag; st.drag = null; if (!d) return;
    if (d.moved < 6) {
      if (d.hit !== null) { st.target = st.rot + wrap(d.hit - st.rot); openQuestion(d.hit); }
      st.target = Math.round(st.target); return;
    }
    st.target = Math.round(st.rot - st.vel * 2);
  });
  stage.addEventListener('pointercancel', () => { st.drag = null; });
  stage.addEventListener('pointerenter', () => { if (lens) lens.style.opacity = '1'; });
  stage.addEventListener('pointerleave', () => { if (lens) lens.style.opacity = '0'; });
  const go = dir => { st.target = Math.round(st.target) + dir; };
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  cards.forEach((card, i) => card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openQuestion(i); }
  }));

  /* ---------- Dialog pertanyaan (rupa asli, jawaban A/B/C) ---------- */
  const optBase = 'eyebrow rounded-full border py-5 px-6 text-left transition-colors border-current/30 bg-background/10 hover:bg-background/25';
  let dialog = null;
  function closeQuestion() { if (dialog) dialog.remove(); dialog = null; }
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeQuestion(); });

  function updateCard(i) {
    const q = QUESTIONS[i], a = answers[q.id], card = cards[i];
    if (!a) return;
    card.setAttribute('aria-label', `Pertanyaan ${i + 1} dari ${N}: ${q.question} ${a.correct ? 'Dijawab benar.' : 'Dijawab salah.'}`);
    const badge = card.querySelector('span.rounded-full');
    badge.textContent = a.correct ? 'Benar' : 'Salah';
    badge.classList.add('bg-card-ink', 'text-background');
    ['ring-1', 'ring-card-ink/30', 'ring-inset'].forEach(c => badge.classList.remove(c));
  }

  function finish() {
    const payload = {};
    QUESTIONS.forEach(q => { payload[q.id] = answers[q.id]; });
    closeQuestion();
    window.parent.postMessage({ type: 'quizila-done', answers: payload }, '*');
  }

  function openQuestion(index) {
    closeQuestion();
    const q = QUESTIONS[index]; if (!q) return;
    const done = answers[q.id];
    const opts = Object.entries(q.options).map(([key, text]) => `<button data-answer="${key}" class="${optBase}" style="letter-spacing:.08em;text-transform:none;font-size:.95rem;line-height:1.4"><strong style="margin-right:.6rem">${key}.</strong>${esc(text)}</button>`).join('');
    const wrapEl = document.createElement('div');
    wrapEl.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${esc(q.short)}" class="fade fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4 backdrop-blur-sm"><button data-close="true" class="absolute right-6 top-6 eyebrow rounded-full border border-input px-4 py-2 text-foreground md:right-12">Tutup</button><div data-dialog-content="true" class="pop flex w-full max-w-[720px] flex-col border-l-[6px] border-brand bg-q${(index % 8) + 1} p-8 md:p-10" style="color:oklch(0.96 0.015 85);min-height:min(560px,calc(100svh - 2rem));max-height:calc(100svh - 2rem);overflow:auto"><div class="flex justify-between eyebrow"><span>Pertanyaan ${pad(index + 1)} / ${pad(N)}</span><span class="opacity-70">${esc(q.short)}</span></div><div class="my-auto pb-8 pt-6"><p class="max-w-xl font-serif leading-tight" style="font-size:clamp(1.35rem,3.2vw,2rem)">${esc(q.question)}</p><p data-feedback class="mt-5 max-w-xl text-[15px] leading-relaxed opacity-90"></p></div><div data-options class="grid grid-cols-1 gap-3">${opts}</div><button data-next class="eyebrow mt-3 hidden rounded-full border py-5 transition-colors border-current bg-background/30"></button></div></div>`;
    dialog = wrapEl.firstElementChild;
    document.body.append(dialog);
    dialog.addEventListener('click', e => { if (e.target === dialog) closeQuestion(); });
    dialog.querySelector('[data-close]').addEventListener('click', closeQuestion);
    const fb = dialog.querySelector('[data-feedback]');
    const nextBtn = dialog.querySelector('[data-next]');
    const buttons = [...dialog.querySelectorAll('[data-answer]')];

    function reveal(chosen, correct) {
      buttons.forEach(b => {
        b.disabled = true;
        if (b.dataset.answer === q.answer) b.className = 'eyebrow rounded-full border py-5 px-6 text-left transition-colors border-current bg-background/30';
        else if (b.dataset.answer === chosen) b.style.opacity = '.55';
        else b.style.opacity = '.7';
      });
      fb.innerHTML = `<strong>${correct ? 'Jawaban benar.' : `Jawaban kurang tepat. Kuncinya ${esc(q.answer)}.`}</strong> ${esc(q.explanation)}`;
      const left = QUESTIONS.findIndex(x => !answers[x.id]);
      nextBtn.textContent = left === -1 ? 'Lihat hasil akhir' : 'Lanjut kartu berikutnya';
      nextBtn.classList.remove('hidden');
      nextBtn.focus();
    }
    nextBtn.addEventListener('click', () => {
      const idx = QUESTIONS.findIndex(x => !answers[x.id]);
      if (idx === -1) { finish(); return; }
      st.target = st.rot + wrap(idx - st.rot);
      openQuestion(idx);
    });
    if (done) reveal(done.chosen, done.correct);
    buttons.forEach(button => button.addEventListener('click', () => {
      if (answers[q.id]) return;
      const chosen = button.dataset.answer;
      answers[q.id] = { chosen, correct: chosen === q.answer };
      updateCard(index);
      reveal(chosen, answers[q.id].correct);
    }));
  }
})();
