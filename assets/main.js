/* Website mandiri: HTML, CSS, JavaScript biasa. Tidak membutuhkan React atau proses build. */
(() => {
  const answers = {};
  const N = QUESTIONS.length;
  const wrap = k => ((((k + N / 2) % N) + N) % N) - N / 2;
  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('header');
  const nav = [...header.querySelectorAll('nav a')];
  const theme = header.querySelector('button');
  let light = false;
  theme.addEventListener('click', () => {
    light = !light;
    document.documentElement.classList.toggle('dark', !light);
    theme.textContent = light ? 'Gelap' : 'Terang';
  });
  function onScroll() {
    const scrolled = window.scrollY > 20;
    header.classList.toggle('border-transparent', !scrolled);
    ['border-border', 'bg-background/90', 'backdrop-blur-md'].forEach(c => header.classList.toggle(c, scrolled));
    let active = 'home';
    for (const id of ['home', 'cek-penularan', 'pencegahan']) {
      if (document.getElementById(id).getBoundingClientRect().top < window.innerHeight * .4) active = id;
    }
    nav.forEach(a => {
      const selected = a.hash === '#' + active;
      ['border-foreground','text-foreground'].forEach(c => a.classList.toggle(c, selected));
      ['border-transparent','text-muted-foreground','hover:text-foreground'].forEach(c => a.classList.toggle(c, !selected));
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  const reveals = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); reveals.unobserve(e.target); }
  }), {threshold:.15});
  document.querySelectorAll('.reveal').forEach(el => reveals.observe(el));
  const stage = document.querySelector('[aria-roledescription="carousel"]');
  const cards = [...stage.querySelectorAll('[data-card]')];
  const filters = [...document.querySelectorAll('filter')];
  const lens = stage.querySelector('[aria-hidden="true"].z-\\[300\\]');
  const caption = stage.querySelector('.fade');
  const controls = stage.querySelector('.pointer-events-auto');
  const prev = controls.querySelector('[aria-label="Kartu sebelumnya"]');
  const next = controls.querySelector('[aria-label="Kartu berikutnya"]');
  const counter = controls.querySelector('span');
  const st = {rot:0,target:0,vel:0,intro:reduced ? 1 : -1,drag:null,introStart:0};
  let current = -1;
  const introObserver = new IntersectionObserver(([e]) => {
    if (e && e.isIntersecting && st.intro < 0) {st.intro=0;st.introStart=performance.now();}
  }, {threshold:.55});
  introObserver.observe(stage);
  function frame(now) {
    const W=stage.clientWidth,H=stage.clientHeight;
    const cw=Math.max(150,Math.min(W*.155,300)),ch=cw*.95;
    const gap=Math.max(cw*1.12,W*.19);
    if(st.intro>=0 && st.intro<1) st.intro=Math.min(1,(now-st.introStart)/2200);
    if(!st.drag) {const old=st.rot;st.rot+=(st.target-st.rot)*(reduced?1:.12);st.vel=st.rot-old;}
    const speed=Math.abs(st.vel);
    const centre=Math.round(wrap(st.target)+N)%N;
    if(centre!==current) {
      current=centre;
      const q=QUESTIONS[current];
      caption.querySelector('h3').textContent=q.short;
      caption.querySelector('p').textContent=q.text;
      caption.classList.remove('fade');void caption.offsetWidth;caption.classList.add('fade');
      counter.textContent=`0${current+1} / 08`;
      stage.setAttribute('aria-label',`Kartu pertanyaan, ${q.short}`);
    }
    cards.forEach((c,i)=>{
      c.style.width=`${cw}px`;c.style.height=`${ch}px`;
      const k=wrap(i-st.rot),a=Math.abs(k);
      const t=st.intro<0?0:ease((st.intro*2200-(k+4)*70)/1500);
      const x0=W/2+k*W*.118,y0=H/2+Math.sin(k*1.1+.6)*H*.14;
      const x1=W/2+k*gap,y1=H/2;
      const sc0=.31,sc1=1+.1*Math.min(a,3.2);
      const x=x0+(x1-x0)*t-cw/2,y=y0+(y1-y0)*t-ch/2;
      const ry=-k*24*t,z=22*a*t,sc=sc0+(sc1-sc0)*t;
      c.style.transform=`translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) scale(${sc})`;
      c.style.zIndex=String(100+Math.round(a*2));
      c.style.opacity=String(st.intro<0?0:t<.98?1:Math.max(0,Math.min(1,1-(a-2.4)/1.4)));
      const amt=reduced?0:Math.min(4,a*.35+speed*60+(1-t)*2.2*(st.intro>=0?1:0));
      const f=filters[i];
      f.querySelector('feGaussianBlur').setAttribute('stdDeviation',`${amt.toFixed(2)} 0`);
      f.querySelector('[result="ro"]').setAttribute('dx',(-amt*.8).toFixed(2));
      f.querySelector('[result="bo"]').setAttribute('dx',(amt*.8).toFixed(2));
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  stage.addEventListener('pointerdown',e=>{
    if(e.target.closest('.pointer-events-auto'))return;
    const hit=e.target.closest('[data-card]');
    st.drag={x:e.clientX,rot:st.rot,moved:0,hit:hit?Number(hit.dataset.card):null};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();
    if(lens)lens.style.transform=`translate3d(${e.clientX-r.left-37}px, ${e.clientY-r.top-37}px, 0)`;
    const d=st.drag;if(!d)return;
    const dx=e.clientX-d.x;d.moved=Math.max(d.moved,Math.abs(dx));
    const old=st.rot;st.rot=d.rot-dx/Math.max(stage.clientWidth*.19,170);st.vel=st.rot-old;
  });
  stage.addEventListener('pointerup',()=>{
    const d=st.drag;st.drag=null;if(!d)return;
    if(d.moved<6) {
      if(d.hit!==null){st.target=st.rot+wrap(d.hit-st.rot);openQuestion(d.hit);}
      st.target=Math.round(st.target);return;
    }
    st.target=Math.round(st.rot-st.vel*2);
  });
  stage.addEventListener('pointercancel',()=>{st.drag=null;});
  stage.addEventListener('pointerenter',()=>{if(lens)lens.style.opacity='1';});
  stage.addEventListener('pointerleave',()=>{if(lens)lens.style.opacity='0';});
  const go=dir=>{st.target=Math.round(st.target)+dir;};
  prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);});
  cards.forEach((card,i)=>card.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openQuestion(i);}
  }));
  let dialog=null;
  function closeQuestion(){if(dialog)dialog.remove();dialog=null;document.body.style.overflow='';}
  window.addEventListener('keydown',e=>{if(e.key==='Escape')closeQuestion();});
  function openQuestion(index){
    closeQuestion();const q=QUESTIONS[index];if(!q)return;
    dialog=document.getElementById(`question-${q.id}`).content.firstElementChild.cloneNode(true);
    document.body.append(dialog);document.body.style.overflow='hidden';
    dialog.addEventListener('click',e=>{if(e.target===dialog)closeQuestion();});
    dialog.querySelector('[data-close]').addEventListener('click',closeQuestion);
    dialog.querySelectorAll('[data-answer]').forEach(button=>{
      if(answers[q.id]===button.dataset.answer)button.className='eyebrow rounded-full border py-5 transition-colors border-current bg-background/30';
      button.addEventListener('click',()=>{
        answers[q.id]=button.dataset.answer;updateResults();
        const nextIdx=QUESTIONS.findIndex(x=>!answers[x.id]);
        if(nextIdx===-1){closeQuestion();setTimeout(()=>document.getElementById('hasil').scrollIntoView({behavior:'smooth'}),200);}
        else openQuestion(nextIdx);
      });
    });
  }
  const results={
    rendah:{title:'Risiko Anda tergolong rendah.',body:'Tetap jaga diri dengan langkah ABCDE. Tes HIV tetap dianjurkan sebagai bagian dari pemeriksaan kesehatan rutin.'},
    sedang:{title:'Ada beberapa faktor risiko.',body:'Sebaiknya lakukan tes HIV di puskesmas atau klinik terdekat. Layanan konseling dan tes umumnya tanpa biaya.'},
    tinggi:{title:'Risiko Anda cukup tinggi.',body:'Segera lakukan tes HIV dan konsultasikan dengan tenaga kesehatan. Bila paparan baru terjadi dalam 72 jam, tanyakan tentang PEP.'}
  };
  function updateResults(){
    const result=document.getElementById('hasil');
    result.querySelector('.mt-2.eyebrow').textContent=`${Object.keys(answers).length} / 8 dijawab`;
    const indicators=[...result.querySelectorAll('ol li')];
    QUESTIONS.forEach((q,i)=>{
      const a=answers[q.id];const card=cards[i];
      card.setAttribute('aria-label',`Pertanyaan ${q.id} dari 8: ${q.text} ${a?(a==='ya'?'Dijawab Ya.':'Dijawab Tidak.'):'Belum dijawab.'}`);
      const badge=card.querySelector('span.rounded-full');
      badge.textContent=a?(a==='ya'?'Ya':'Tidak'):'Belum';
      badge.classList.toggle('bg-card-ink',!!a);badge.classList.toggle('text-background',!!a);
      ['ring-1','ring-card-ink/30','ring-inset'].forEach(c=>badge.classList.toggle(c,!a));
      indicators[i].setAttribute('aria-label',`Pertanyaan 0${q.id}: ${a?(a==='ya'?'Ya':'Tidak'):'belum dijawab'}`);
      indicators[i].querySelector('div').className=`h-1 transition-colors duration-500 ${a==='ya'?'bg-brand':a?'bg-foreground/60':'bg-secondary'}`;
    });
    const vals=Object.values(answers);if(vals.length<N)return;
    const yes=vals.filter(v=>v==='ya').length;
    const level=yes===0?'rendah':yes<=2?'sedang':'tinggi';
    const block=result.querySelector('.fade');block.querySelector('h3').textContent=results[level].title;block.querySelector('p').textContent=results[level].body;
    block.classList.remove('fade');void block.offsetWidth;block.classList.add('fade');
  }
})();
