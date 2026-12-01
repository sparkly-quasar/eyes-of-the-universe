/* Core: canvas scenes driven by one shared loop, sound, chapter ring. */
window.U = (function () {
  const U = {};
  U.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.TAU = Math.PI * 2;
  U.C = { bg: '#07060c', bg2: '#0f0d19', ink: '#efe9de', mute: '#b3aac2', star: '#fff3d6', cyan: '#7fd8ff', rose: '#ff7a9c', violet: '#b49cff', line: '#2a2540' };
  U.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  U.fmt = n => n.toLocaleString('en-US');
  U.rand = (seed => () => (seed = seed * 16807 % 2147483647) / 2147483647)(9301);
  U.hsl = (h, s, l, a) => `hsla(${h},${s}%,${l}%,${a == null ? 1 : a})`;

  const scenes = [];
  /* A scene owns one canvas. opts: init(s), resize(s), frame(s,dt), dpr */
  U.scene = function (id, opts) {
    const sec = document.getElementById(id);
    const cv = sec.querySelector('canvas');
    const ctx = cv.getContext('2d');
    const s = { id, sec, cv, ctx, W: 0, H: 0, t: 0, visible: false, dpr: 1, ready: false, opts };
    const fit = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      s.dpr = Math.min(window.devicePixelRatio || 1, opts.dpr || 2);
      s.W = r.width; s.H = r.height;
      cv.width = Math.round(r.width * s.dpr); cv.height = Math.round(r.height * s.dpr);
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      if (!s.ready) { s.ready = true; opts.init && opts.init(s); }
      opts.resize && opts.resize(s);
      if (opts.frame) opts.frame(s, 0);
    };
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const io = new IntersectionObserver(es => { es.forEach(e => { s.visible = e.isIntersecting; if (s.visible && opts.show) opts.show(s); }); }, { threshold: 0.05 });
    io.observe(sec);
    s.pt = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    scenes.push(s);
    return s;
  };

  let last = performance.now();
  function tick(now) {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (const s of scenes) {
      if (!s.visible || !s.ready || !s.opts.frame) continue;
      const d = U.reduce && !s.forceMotion ? 0 : dt;
      s.t += d;
      try { s.opts.frame(s, d); } catch (e) { console.error(s.id, e); s.opts.frame = null; }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- sound ---------- */
  const A = U.audio = { on: false, ctx: null, master: null, drone: null };
  A.ensure = function () {
    if (A.ctx) return A.ctx;
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.master = A.ctx.createGain(); A.master.gain.value = 0.0;
      const comp = A.ctx.createDynamicsCompressor();
      A.master.connect(comp); comp.connect(A.ctx.destination);
    } catch (e) { A.ctx = null; }
    return A.ctx;
  };
  A.set = function (on) {
    A.on = on;
    const b = U.$('#sound');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? 'Sound on' : 'Sound off';
    if (!A.ensure()) return;
    if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
    const t = A.ctx.currentTime;
    A.master.gain.cancelScheduledValues(t);
    A.master.gain.setTargetAtTime(on ? 0.9 : 0, t, 0.3);
    if (on && !A.drone) A.startDrone();
  };
  /* The drone is two loops a hair apart: you hear them beat, slowly. */
  A.startDrone = function () {
    const c = A.ctx, g = c.createGain(); g.gain.value = 0.035;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    g.connect(lp); lp.connect(A.master);
    [[110, 0], [110.18, 0], [164.81, -0.4], [220.07, -0.6]].forEach(([f, db]) => {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const og = c.createGain(); og.gain.value = Math.pow(10, db);
      o.connect(og); og.connect(g); o.start();
    });
    A.drone = g;
  };
  A.bell = function (f, vol) {
    if (!A.on || !A.ctx) return;
    const c = A.ctx, t = c.currentTime;
    f = f || 392; vol = vol == null ? 0.25 : vol;
    [[1, 1, 6], [2.756, .5, 3.5], [5.404, .25, 2], [8.933, .12, 1.2], [0.5, .3, 7]].forEach(([m, a, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f * m; o.type = 'sine';
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(A.master); o.start(t); o.stop(t + d + 0.1);
    });
  };
  U.$('#sound').addEventListener('click', () => { A.set(!A.on); if (A.on) A.bell(392, .18); });

  /* ---------- chapter ring ---------- */
  const secs = U.$$('main > section');
  const list = U.$('#menuList');
  list.innerHTML = secs.map((s, i) => `<li><a href="#${s.id}"><span>${i}</span>${s.dataset.title}</a></li>`).join('');
  const menu = U.$('#menu');
  U.$('#ringBtn').addEventListener('click', () => { menu.hidden = false; U.$('a', menu).focus(); });
  U.$('#menuClose').addEventListener('click', () => { menu.hidden = true; });
  menu.addEventListener('click', e => { if (e.target.closest('a') || e.target === menu) menu.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.hidden = true; });
  const arc = U.$('#ringArc'), dot = U.$('#ringDot');
  const L = 2 * Math.PI * 15; arc.style.strokeDasharray = L;
  function prog() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? U.clamp(scrollY / max, 0, 1) : 0;
    arc.style.strokeDashoffset = L * (1 - p);
    const a = -Math.PI / 2 + p * U.TAU;
    dot.setAttribute('cx', 20 + 15 * Math.cos(a)); dot.setAttribute('cy', 20 + 15 * Math.sin(a));
  }
  addEventListener('scroll', prog, { passive: true }); prog();

  return U;
})();

/* ---------- Chapter 0: the point ---------- */
(function () {
  const N = 700, stars = [];
  let travel = 0, holding = false, speed = 0;
  const S = U.scene('point', {
    init() { for (let i = 0; i < N; i++) stars.push({ x: (U.rand() - .5) * 2, y: (U.rand() - .5) * 2, z: U.rand(), b: .3 + U.rand() * .7 }); },
    frame(s, dt) {
      const { ctx, W, H } = s;
      const target = holding ? 0.55 : 0.035;
      speed += (target - speed) * Math.min(1, dt * 2);
      const mv = speed * dt;
      travel += mv;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H * .42, f = Math.max(W, H) * .5;
      for (const p of stars) {
        p.z -= mv * .5;
        if (p.z <= 0.02) { p.z += 1; p.x = (U.rand() - .5) * 2; p.y = (U.rand() - .5) * 2; }
        const x = cx + p.x / p.z * f * .5, y = cy + p.y / p.z * f * .5;
        if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
        const r = Math.min(2.2, .35 / p.z);
        const a = Math.min(1, (1 - p.z) * 1.4) * p.b * .8;
        ctx.fillStyle = `rgba(239,233,222,${a})`;
        if (holding && speed > .2) {
          ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = r;
          const k = 1 + mv * 3 / p.z;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx + (x - cx) / k, cy + (y - cy) / k); ctx.stroke();
        } else { ctx.beginPath(); ctx.arc(x, y, r, 0, U.TAU); ctx.fill(); }
      }
      /* the point: same size, however far you go */
      const pulse = 1 + .08 * Math.sin(s.t * 1.3);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26 * pulse);
      g.addColorStop(0, 'rgba(255,243,214,.55)'); g.addColorStop(1, 'rgba(255,243,214,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 26 * pulse, 0, U.TAU); ctx.fill();
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, U.TAU); ctx.fill();
      if (travel > 0.4) {
        U.$('#travelRead').textContent = `You have travelled ${U.fmt(Math.round(travel * 1000))} units toward it. It looks exactly the same.`;
      }
    }
  });
  S.forceMotion = true;
  const st = S.sec.querySelector('.stage');
  st.addEventListener('pointerdown', e => { holding = true; st.setPointerCapture(e.pointerId); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => st.addEventListener(n, () => { holding = false; }));
  const go = () => document.getElementById('loop').scrollIntoView({ behavior: U.reduce ? 'auto' : 'smooth' });
  U.$('#beginSound').addEventListener('click', () => { U.audio.set(true); setTimeout(() => U.audio.bell(392, .3), 60); go(); });
  U.$('#beginQuiet').addEventListener('click', go);
})();
