/* ==========================================================
   COCINAS MAREZA — script.js (vanilla, sin dependencias)
   Una sola rAF global · todo degrada a contenido visible
   ========================================================== */
(function () {
  'use strict';

  /* ---- Número de WhatsApp: UNA sola constante (formato 52 + 10 dígitos) ---- */
  const WHATSAPP_NUMBER = '524423711358';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutExpo = t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  let vw = window.innerWidth, vh = window.innerHeight;
  let dirty = true;

  if (reduced) {
    root.classList.add('rm');
    const st = document.createElement('style');
    st.textContent = 'html.rm .manifiesto,html.rm .showcase,html.rm .closet{height:auto!important}' +
      'html.rm .manifiesto .stage,html.rm .showcase .stage,html.rm .closet .stage{position:relative!important;height:auto!important}' +
      'html.rm .manifiesto__in{padding:5rem 0}html.rm .showcase .stage{height:90svh!important}' +
      'html.rm .closet{padding:5rem 0!important}html.rm .closet__escena{height:60svh}' +
      'html.rm .pasos3 li,html.rm .paso{opacity:1!important}html.rm .contadores{opacity:1!important;transform:none!important}';
    document.head.appendChild(st);
  }

  /* ---------------- WhatsApp ---------------- */
  const waOk = /^\d{11,15}$/.test(WHATSAPP_NUMBER);
  const waUrl = txt => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(txt);
  function enlazarWa() {
    if (!waOk) { root.classList.add('sin-wa'); return; }
    $$('[data-wa]').forEach(a => {
      a.setAttribute('href', waUrl(a.dataset.msg || 'Hola Cocinas Mareza, quiero cotizar.'));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
  }
  enlazarWa();

  /* ---------------- Cargador ---------------- */
  const cargador = $('#cargador');
  let reveladoIniciado = false;
  function abrirCargador() {
    if (!cargador || cargador.classList.contains('abierto')) return;
    cargador.classList.add('abierto');
    root.classList.add('listo');
    setTimeout(() => cargador.classList.add('fuera'), 800);
    iniciarReveal();
  }
  (function cargar() {
    if (!cargador) { root.classList.add('listo'); iniciarReveal(); return; }
    const num = $('#cargador-num'), barra = $('#cargador-barra');
    const dur = reduced ? 300 : clamp(1700 - performance.now(), 600, 1300);
    const t0 = performance.now();
    (function paso(now) {
      const t = clamp((now - t0) / dur);
      const n = Math.round(easeInOut(t) * 100);
      if (num) num.textContent = String(n).padStart(3, '0');
      if (barra) barra.style.transform = 'scaleX(' + easeInOut(t) + ')';
      if (t < 1) requestAnimationFrame(paso); else setTimeout(abrirCargador, 120);
    })(t0);
    setTimeout(abrirCargador, 2300); // tope de seguridad
  })();

  /* ---------------- Header y menú ---------------- */
  const header = $('#header'), burger = $('#burger'), menu = $('#menu');
  function menuToggle(abrir) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', abrir);
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', abrir);
    menu.setAttribute('aria-hidden', !abrir);
    root.style.overflow = abrir ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', () => menuToggle(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => menuToggle(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { menuToggle(false); cerrarLb(); } });
  }

  /* ---------------- Burbuja WhatsApp ---------------- */
  const burbuja = $('#wa-burbuja');
  if (burbuja && waOk) {
    setTimeout(() => { burbuja.classList.add('on'); setTimeout(() => burbuja.classList.remove('on'), 6000); }, 7000);
  }

  /* ---------------- Revelado con respaldo por geometría ---------------- */
  function revelarVisibles() {
    $$('[data-rv]:not(.visto)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0 && r.left < vw && r.right > 0) el.classList.add('visto');
    });
    $$('.cont__cab').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < vh * .9 && r.bottom > 0) el.classList.add('visto'); });
  }
  function iniciarReveal() {
    if (reveladoIniciado) return;
    reveladoIniciado = true;
    $$('.item').forEach((el, i) => el.style.setProperty('--d', i % 4));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
      }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
      $$('[data-rv]').forEach(el => io.observe(el));
      const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io2.unobserve(e.target); } }), { threshold: .2 });
      $$('.cont__cab').forEach(el => io2.observe(el));
    }
    revelarVisibles();
    setTimeout(revelarVisibles, 2000);
    setTimeout(revelarVisibles, 4500);
    dirty = true;
  }

  /* ---------------- Hero: palabra rotatoria ---------------- */
  (function rotar() {
    const cont = $('#rot'); if (!cont) return;
    const ws = $$('.rot__w', cont); const cota = $('#rot-cota');
    let i = 0;
    function redibujar() { if (!cota) return; cota.classList.remove('redibuja'); void cota.getBoundingClientRect(); cota.classList.add('redibuja'); }
    if (reduced) return;
    setInterval(() => {
      if (document.hidden) return;
      const viejo = ws[i]; i = (i + 1) % ws.length; const nuevo = ws[i];
      viejo.classList.remove('is-on'); viejo.classList.add('sale');
      nuevo.classList.add('is-on');
      redibujar();
      setTimeout(() => {
        viejo.style.transition = 'none'; viejo.classList.remove('sale'); void viejo.offsetWidth; viejo.style.transition = '';
      }, 900);
    }, 2800);
  })();

  /* ---------------- Hero: marco Plano ⇄ Obra ---------------- */
  const marco = $('#marco');
  let marcoP = .5, marcoVis = true, ptrActivo = false, ptrObj = .5, ultimoToque = -1e9;
  if (marco) {
    const mover = e => {
      const r = marco.getBoundingClientRect();
      ptrObj = clamp((e.clientX - r.left) / r.width);
      ptrActivo = true; ultimoToque = performance.now();
    };
    marco.addEventListener('pointermove', mover);
    marco.addEventListener('pointerdown', mover);
    marco.addEventListener('pointerleave', () => { ultimoToque = performance.now(); });
    marco.style.setProperty('--p', '.5');
  }
  function marcoAuto(t) {
    const pausa = 1200, mov = 3300, ciclo = 9000;
    const c = t % ciclo;
    if (c < pausa) return 0;
    if (c < pausa + mov) return easeInOut((c - pausa) / mov);
    if (c < 2 * pausa + mov) return 1;
    return 1 - easeInOut((c - 2 * pausa - mov) / mov);
  }
  function tickMarco(now) {
    if (!marco || !marcoVis || reduced) return;
    let obj;
    if (ptrActivo && now - ultimoToque < 3000) { obj = ptrObj; marcoP = lerp(marcoP, obj, .12); }
    else { ptrActivo = false; obj = marcoAuto(now); marcoP = lerp(marcoP, obj, .08); }
    marco.style.setProperty('--p', marcoP.toFixed(4));
  }

  /* ---------------- Hero: motas de aserrín/luz ---------------- */
  const canvas = $('#motas');
  let ctx = null, motas = [], cw = 0, ch = 0, heroVis = true;
  function initMotas() {
    if (!canvas || reduced) return;
    ctx = canvas.getContext('2d'); if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    cw = r.width; ch = r.height;
    canvas.width = cw * dpr; canvas.height = ch * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = vw < 700 ? 30 : 60;
    motas = Array.from({ length: n }, () => ({
      x: Math.random() * cw, y: Math.random() * ch, r: 1 + Math.random() * 2,
      v: 6 + Math.random() * 14, f: .4 + Math.random() * .8, ph: Math.random() * 6.28, tw: .8 + Math.random() * 1.6
    }));
  }
  let tPrev = performance.now();
  function tickMotas(now, dt) {
    if (!ctx || !heroVis) return;
    ctx.clearRect(0, 0, cw, ch);
    const t = now / 1000;
    for (const m of motas) {
      m.y -= m.v * dt; m.x += Math.sin(t * m.f + m.ph) * .12;
      if (m.y < -6) { m.y = ch + 6; m.x = Math.random() * cw; }
      const a = .2 + .6 * Math.abs(Math.sin(t * m.tw + m.ph));
      ctx.beginPath(); ctx.fillStyle = 'rgba(227,169,75,' + a.toFixed(3) + ')';
      ctx.arc(m.x, m.y, m.r, 0, 6.2832); ctx.fill();
    }
  }
  initMotas();

  if ('IntersectionObserver' in window) {
    const ioVis = new IntersectionObserver(es => es.forEach(e => {
      if (e.target.id === 'inicio') { heroVis = e.isIntersecting; marcoVis = e.isIntersecting; }
      if (e.target.id === 'cinta') cintaVis = e.isIntersecting;
      if (e.target.id === 'closet') closetVis = e.isIntersecting;
    }));
    ['inicio', 'cinta', 'closet'].forEach(id => { const el = document.getElementById(id); if (el) ioVis.observe(el); });
  }

  /* ---------------- Cinta gigante con velocidad de scroll ---------------- */
  const cinta = $('#cinta');
  let cintaVis = true, vel = 0, scrollPrev = window.scrollY;
  const filas = cinta ? $$('.cinta__fila', cinta).map(f => ({ pista: $('.cinta__pista', f), dir: parseFloat(f.dataset.dir), x: 0 })) : [];
  if (cinta && !reduced) {
    cinta.classList.add('cinta--js');
    filas.forEach(f => { f.x = f.dir > 0 ? -f.pista.scrollWidth / 4 * .5 : 0; });
  }
  function tickCinta(dt) {
    if (!cinta || reduced) return;
    const dy = window.scrollY - scrollPrev; scrollPrev = window.scrollY;
    vel = lerp(vel, dy, .12);
    if (!cintaVis) return;
    const skew = clamp(vel * -.45, -8, 8);
    filas.forEach(f => {
      const unit = f.pista.scrollWidth / 4; if (!unit) return;
      const v = (60 + Math.abs(vel) * 40) * f.dir;
      f.x += v * dt;
      if (f.dir < 0 && f.x <= -unit) f.x += unit;
      if (f.dir > 0 && f.x >= 0) f.x -= unit;
      f.pista.style.transform = 'translate3d(' + f.x.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    });
  }

  /* ---------------- Manifiesto ---------------- */
  const manifTxt = $('#manifiesto-txt');
  let palabras = [];
  if (manifTxt) {
    (function dividir(nodo) {
      Array.from(nodo.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); }
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) dividir(n);
      });
    })(manifTxt);
    palabras = $$('.w', manifTxt);
    if (reduced) palabras.forEach(w => w.classList.add('on'));
  }
  let contadoresHechos = false;
  function contar() {
    if (contadoresHechos) return; contadoresHechos = true;
    const cont = $('#contadores'); if (!cont) return;
    cont.classList.add('on');
    $$('.num', cont).forEach(el => {
      const fin = parseFloat(el.dataset.n), suf = el.dataset.suf || '';
      if (reduced) { el.textContent = fin + suf; return; }
      const t0 = performance.now();
      (function s(now) {
        const t = clamp((now - t0) / 1400);
        el.textContent = Math.round(fin * easeOutExpo(t)) + suf;
        if (t < 1) requestAnimationFrame(s);
      })(t0);
    });
  }

  /* ---------------- Servicios: pin horizontal o carrusel ---------------- */
  const serv = $('#servicios'), pista = $('#serv-pista'), vista = $('#serv-vista');
  function pinServ() {
    if (!serv || !pista || !vista) return;
    const usar = vw >= 1024 && !reduced;
    serv.classList.toggle('pin', usar);
    if (usar) {
      const gut = parseFloat(getComputedStyle(vista).paddingLeft) || 0;
      serv.style.setProperty('--shift', Math.max(0, pista.scrollWidth - (vw - 2 * gut)) + 'px');
    } else serv.style.removeProperty('--shift');
  }
  const puntos = $$('#serv-puntos i');
  if (vista) {
    let raf = 0;
    vista.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const cards = $$('.card', pista); if (!cards.length) return;
        const w = cards[0].offsetWidth + 17.6;
        const idx = clamp(Math.round(vista.scrollLeft / w), 0, puntos.length - 1);
        puntos.forEach((p, i) => p.classList.toggle('on', i === idx));
        revelarVisibles();
      });
    }, { passive: true });
  }

  /* ---------------- Closet 3D ---------------- */
  const c3d = $('#c3d'), pasos3 = $$('#pasos3 li');
  let closetVis = true, ryObj = -14, ry = -14, ptrX = 0, closetP = 0;
  const escena = $('#closet-escena');
  if (escena && finePointer) {
    escena.addEventListener('pointermove', e => { const r = escena.getBoundingClientRect(); ptrX = clamp((e.clientX - r.left) / r.width) * 2 - 1; });
    escena.addEventListener('pointerleave', () => { ptrX = 0; });
  } else if (escena) {
    escena.addEventListener('touchmove', e => { const r = escena.getBoundingClientRect(); ptrX = clamp((e.touches[0].clientX - r.left) / r.width) * 2 - 1; }, { passive: true });
  }
  function closetScrub(p) {
    closetP = p;
    if (!c3d || reduced) return;
    const open = easeInOut(clamp(p / .35));
    const cajon = easeInOut(clamp((p - .35) / .35));
    const zoom = 1 + .25 * easeInOut(clamp((p - .7) / .3));
    const led = .2 + .8 * clamp(p / .85);
    c3d.style.setProperty('--open', open.toFixed(4));
    c3d.style.setProperty('--cajon', cajon.toFixed(4));
    c3d.style.setProperty('--zoom', zoom.toFixed(4));
    c3d.style.setProperty('--led', led.toFixed(3));
    const idx = p < .35 ? 0 : p < .7 ? 1 : 2;
    pasos3.forEach((li, i) => li.classList.toggle('on', i === idx));
  }
  function tickCloset() {
    if (!c3d || reduced || !closetVis) return;
    ryObj = ptrX * 16 - 14 * (1 - closetP);
    ry = lerp(ry, ryObj, .08);
    c3d.style.setProperty('--ry', ry.toFixed(2) + 'deg');
  }

  /* ---------------- Showcase ---------------- */
  const showcase = $('#obras');
  function showScrub(p) {
    if (!showcase || reduced) return;
    showcase.style.setProperty('--e', easeInOut(clamp(p / .7)).toFixed(4));
    showcase.style.setProperty('--t', clamp((p - .7) / .2).toFixed(3));
  }

  /* ---------------- Proceso ---------------- */
  const procGrid = $('#proc-grid'), pasosEl = $$('#pasos .paso');
  const pg = { 1: $('#pg1'), 2: $('#pg2'), 3: $('#pg3'), 4: $('#pg4') };
  const pgEls = {
    1: pg[1] ? $$('path', pg[1]) : [], 2: pg[2] ? $$('path, rect', pg[2]) : [],
    3: pg[3] ? $$(':scope > path', pg[3]) : [], 4: pg[4] ? $$('.rel', pg[4]) : []
  };
  function procesoUpdate() {
    if (!procGrid || reduced) return;
    const q = [], centros = [];
    pasosEl.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      q[i] = clamp((vh * .78 - r.top) / (vh * .42));
      centros.push(Math.abs(r.top + r.height / 2 - vh * .5));
    });
    let act = 0; centros.forEach((c, i) => { if (c < centros[act]) act = i; });
    pasosEl.forEach((el, i) => el.classList.toggle('on', i === act));
    [1, 2, 3].forEach((n, k) => pgEls[n].forEach(el => { el.style.strokeDashoffset = (1 - q[k]).toFixed(3); }));
    pgEls[4].forEach(el => { el.style.fillOpacity = (q[3] * .9).toFixed(3); });
    if (pg[3]) pg[3].style.opacity = (q[2] * (1 - .92 * q[3])).toFixed(3);
  }

  /* ---------------- Fraccionamientos ---------------- */
  const casas = $$('#casas .casa');
  function casasScrub(p) {
    casas.forEach((c, i) => {
      const fila = Math.floor(i / 6), col = i % 6;
      const umbral = .14 + ((fila + col) / 9) * .42 + col * .004;
      c.classList.toggle('on', p > umbral || reduced);
    });
  }
  if (reduced) casas.forEach(c => c.classList.add('on'));

  /* ---------------- Barras, regla, secciones ---------------- */
  const barra = $('#progreso-barra'), reglaMarca = $('#regla-marca'), reglaTxt = $('#regla-txt');
  const scrubs = $$('[data-scrub]');
  const secciones = $$('[data-nombre]');
  const pieG = $('#pie-gigante');

  function update() {
    const y = window.scrollY, docH = Math.max(1, document.documentElement.scrollHeight - vh);
    const prog = clamp(y / docH);
    if (barra) barra.style.transform = 'scaleX(' + prog.toFixed(4) + ')';
    if (header) header.classList.toggle('scrolled', y > 24);
    if (reglaMarca) {
      root.style.setProperty('--rp', prog.toFixed(4));
      let nom = '01 / INICIO';
      for (const s of secciones) { const r = s.getBoundingClientRect(); if (r.top <= vh * .5 && r.bottom > vh * .5) { nom = s.dataset.nombre; break; } }
      if (reglaTxt && reglaTxt.textContent !== nom) reglaTxt.textContent = nom;
    }
    scrubs.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const modo = el.dataset.scrub;
      const p = modo === 'sticky' ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh - r.top) / (vh + r.height));
      el.style.setProperty('--p', p.toFixed(4));
      switch (el.id) {
        case 'manifiesto': {
          const n = palabras.length, q = clamp(p / .8) * n;
          palabras.forEach((w, i) => w.classList.toggle('on', q > i));
          if (p > .85) contar();
          break;
        }
        case 'closet': closetScrub(p); break;
        case 'obras': showScrub(p); break;
        case 'fraccionamientos': casasScrub(p); break;
      }
    });
    procesoUpdate();
    if (pieG) {
      const r = pieG.getBoundingClientRect();
      pieG.style.setProperty('--fill', (clamp((vh - r.top) / Math.max(1, r.height)) * 100).toFixed(1) + '%');
    }
    revelarVisibles();
  }

  /* ---------------- Bucle global (una sola rAF) ---------------- */
  function loop(now) {
    const dt = Math.min(.1, (now - tPrev) / 1000); tPrev = now;
    if (!document.hidden) {
      if (dirty) { dirty = false; update(); }
      tickMarco(now);
      tickMotas(now, dt);
      tickCinta(dt);
      tickCloset();
    }
    requestAnimationFrame(loop);
  }
  window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
  window.addEventListener('resize', () => {
    vw = window.innerWidth; vh = window.innerHeight;
    pinServ(); initMotas(); dirty = true;
  });
  window.addEventListener('load', () => { pinServ(); dirty = true; setTimeout(() => { pinServ(); dirty = true; }, 600); });
  pinServ();
  requestAnimationFrame(loop);
  update();

  /* ---------------- Tilt 3D + brillo ---------------- */
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ty', ((x - .5) * 12).toFixed(2) + 'deg');
        el.style.setProperty('--tx', ((.5 - y) * 12).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
    });
  }

  /* ---------------- Cursor ---------------- */
  const cursor = $('#cursor');
  if (cursor && finePointer) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY; cursor.classList.add('on');
      cursor.classList.toggle('big', !!e.target.closest('[data-cursor]'));
    }, { passive: true });
    (function c() { cx = lerp(cx, tx, .25); cy = lerp(cy, ty, .25); cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; requestAnimationFrame(c); })();
  }

  /* ---------------- Acabados ---------------- */
  const muestras = $$('#muestras .muestra'), panel = $('#panel');
  const panelImgs = panel ? $$('img', panel) : [];
  let acabIdx = 0, acabAuto = true, acabTimer = 0;
  function elegirAcabado(i, manual) {
    if (i === acabIdx && !manual) return;
    const btn = muestras[i]; if (!btn) return;
    if (manual) { acabAuto = false; clearInterval(acabTimer); }
    // el círculo nace desde la muestra
    const rp = panel.getBoundingClientRect(), rb = btn.getBoundingClientRect();
    const cx = clamp((rb.left + rb.width / 2 - rp.left) / rp.width * 100, -20, 120);
    const cy = clamp((rb.top + rb.height / 2 - rp.top) / rp.height * 100, -20, 120);
    panel.style.setProperty('--cx', cx.toFixed(1) + '%'); panel.style.setProperty('--cy', cy.toFixed(1) + '%');
    const viejo = panelImgs[acabIdx], nuevo = panelImgs[i];
    panelImgs.forEach(im => im.classList.remove('prev'));
    if (viejo && viejo !== nuevo) { viejo.classList.remove('on'); viejo.classList.add('prev'); }
    if (nuevo) { nuevo.style.clipPath = 'circle(0% at ' + cx + '% ' + cy + '%)'; void nuevo.offsetWidth; nuevo.style.clipPath = ''; nuevo.classList.add('on'); }
    setTimeout(() => { if (viejo && viejo !== nuevo) viejo.classList.remove('prev'); }, 950);
    muestras.forEach((m, k) => { m.classList.toggle('on', k === i); m.setAttribute('aria-selected', k === i); m.tabIndex = k === i ? 0 : -1; });
    $('#acab-nombre').textContent = btn.dataset.nombre;
    $('#acab-desc').textContent = btn.dataset.desc;
    const cta = $('#acab-cta');
    if (cta) { cta.dataset.msg = 'Hola Cocinas Mareza, quiero el acabado ' + btn.dataset.nombre + '.'; if (waOk) cta.href = waUrl(cta.dataset.msg); }
    acabIdx = i;
  }
  muestras.forEach((b, i) => {
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener('click', () => elegirAcabado(i, true));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); elegirAcabado((i + 1) % muestras.length, true); muestras[(i + 1) % muestras.length].focus(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); const k = (i + muestras.length - 1) % muestras.length; elegirAcabado(k, true); muestras[k].focus(); }
    });
  });
  if (muestras.length && !reduced) {
    acabTimer = setInterval(() => { if (acabAuto && !document.hidden) elegirAcabado((acabIdx + 1) % muestras.length, false); }, 4000);
  }

  /* ---------------- Galería: filtros + lightbox ---------------- */
  const items = $$('#masonry .item');
  $$('#filtros .chip').forEach(ch => ch.addEventListener('click', () => {
    const f = ch.dataset.f;
    $$('#filtros .chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
    items.forEach(it => it.classList.toggle('out', f !== 'todo' && it.dataset.cat !== f));
  }));
  const lb = $('#lb'), lbImg = $('#lb-img'), lbCont = $('#lb-cont'), lbCap = $('#lb-cap');
  let lbLista = [], lbIdx = 0, lbPrevFoco = null;
  function lbMostrar() {
    const im = $('img', lbLista[lbIdx]);
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbCap.textContent = im.alt;
    lbCont.textContent = String(lbIdx + 1).padStart(2, '0') + ' / ' + String(lbLista.length).padStart(2, '0');
  }
  function abrirLb(it) {
    lbLista = items.filter(x => !x.classList.contains('out')); lbIdx = Math.max(0, lbLista.indexOf(it));
    lbPrevFoco = document.activeElement; lbMostrar();
    lb.hidden = false; lb.setAttribute('aria-hidden', 'false'); root.style.overflow = 'hidden'; $('#lb-x').focus();
  }
  function cerrarLb() {
    if (!lb || lb.hidden) return;
    lb.hidden = true; lb.setAttribute('aria-hidden', 'true'); root.style.overflow = '';
    if (lbPrevFoco && lbPrevFoco.focus) lbPrevFoco.focus();
  }
  const lbNav = d => { lbIdx = (lbIdx + d + lbLista.length) % lbLista.length; lbMostrar(); };
  items.forEach(it => {
    it.tabIndex = 0; it.setAttribute('role', 'button');
    it.setAttribute('aria-label', 'Ampliar: ' + $('img', it).alt);
    it.addEventListener('click', () => abrirLb(it));
    it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirLb(it); } });
  });
  if (lb) {
    $('#lb-x').addEventListener('click', cerrarLb);
    $('#lb-prev').addEventListener('click', () => lbNav(-1));
    $('#lb-next').addEventListener('click', () => lbNav(1));
    lb.addEventListener('click', e => { if (e.target === lb) cerrarLb(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'ArrowLeft') lbNav(-1);
      if (e.key === 'ArrowRight') lbNav(1);
    });
    let sx = 0;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbNav(dx < 0 ? 1 : -1); }, { passive: true });
  }

  /* ---------------- Preguntas: acordeón animado ---------------- */
  $$('#faq-lista details').forEach(d => {
    const s = $('summary', d), resp = $('.resp', d);
    s.addEventListener('click', e => {
      if (reduced || !resp.animate) return;
      e.preventDefault();
      if (d.open) {
        const h = resp.offsetHeight;
        const a = resp.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 350, easing: 'cubic-bezier(.7,0,.2,1)' });
        a.onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = resp.scrollHeight;
        resp.animate([{ height: '0px' }, { height: h + 'px' }], { duration: 450, easing: 'cubic-bezier(.7,0,.2,1)' });
      }
    });
  });

  /* ---------------- Formulario → WhatsApp ---------------- */
  const form = $('#form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = $('#f-nombre').value.trim();
      const prods = $$('input[name="prod"]:checked', form).map(i => i.value);
      const tipo = ($('input[name="tipo"]:checked', form) || {}).value || 'mi proyecto';
      const msg = $('#f-msg').value.trim();
      const eN = $('[data-err="nombre"]', form), eP = $('[data-err="prod"]', form);
      eN.textContent = nombre ? '' : 'Dinos tu nombre para saludarte.';
      eP.textContent = prods.length ? '' : 'Elige al menos un producto.';
      if (!nombre || !prods.length) { (nombre ? $('input[name="prod"]', form) : $('#f-nombre')).focus(); return; }
      if (!waOk) return;
      const txt = 'Hola, soy ' + nombre + '. Busco cotizar: ' + prods.join(', ') + ' para ' + tipo + '.' + (msg ? ' ' + msg + '.' : '') + ' (enviado desde la página web)';
      window.open(waUrl(txt), '_blank', 'noopener');
    });
    $('#f-nombre').addEventListener('input', () => { $('[data-err="nombre"]', form).textContent = ''; });
    $$('input[name="prod"]', form).forEach(i => i.addEventListener('change', () => { $('[data-err="prod"]', form).textContent = ''; }));
  }

  /* ---------------- Varios ---------------- */
  const anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();
  window.addEventListener('pageshow', () => { dirty = true; });
})();
