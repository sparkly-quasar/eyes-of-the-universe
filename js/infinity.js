/* Chapters 7-9: the Mandelbrot set, the point at infinity, the Hopf fibration. */

/* ---------- 7. Feed it back ---------- */
(function () {
  /* A period-49 minibrot in seahorse valley, found by Newton's method; about 5e-8 across. */
  const TARGET = [-0.7451108972429514, 0.11385392450043141];
  const HOME = { x: -0.6, y: 0, w: 3.2 };
  let view = { ...HOME }, mode = 'zoom', job = null, img = null, off = null, octx = null, orbit = null, dive = null, needs = true;
  const stops = [[7, 6, 12], [40, 20, 90], [127, 216, 255], [255, 243, 214], [255, 122, 156], [60, 20, 70], [7, 6, 12]];
  const pal = new Uint8Array(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const t = i / 1024 * (stops.length - 1), j = Math.floor(t), f = t - j, a = stops[j], b = stops[Math.min(j + 1, stops.length - 1)];
    for (let c = 0; c < 3; c++) pal[i * 3 + c] = a[c] + (b[c] - a[c]) * f;
  }
  const maxIt = w => Math.round(Math.min(4000, 160 + 70 * Math.max(0, Math.log2(3.2 / w))));
  function pixel(cr, ci, mi) {
    let zr = 0, zi = 0, zr2 = 0, zi2 = 0, n = 0, pr = 0, pi = 0, per = 8;
    while (n < mi && zr2 + zi2 < 256) {
      zi = 2 * zr * zi + ci; zr = zr2 - zi2 + cr; zr2 = zr * zr; zi2 = zi * zi; n++;
      if (zr === pr && zi === pi) return -1;
      if (n === per) { pr = zr; pi = zi; per *= 2; }
    }
    if (n >= mi) return -1;
    return n + 1 - Math.log2(Math.log2(zr2 + zi2) / 2);
  }
  function startJob(block) {
    if (!off) return;
    job = { y: 0, block: block || 1, mi: maxIt(view.w), v: { ...view } };
  }
  function runJob(budget) {
    if (!job) return;
    const t0 = performance.now(), { v, mi, block } = job, w = off.width, h = off.height, d = img.data;
    const px = v.w / w;
    while (job.y < h) {
      const y = job.y, ci = v.y + (y - h / 2) * px;
      for (let x = 0; x < w; x += block) {
        const m = pixel(v.x + (x - w / 2) * px, ci, mi);
        let r = 7, g = 6, b = 12;
        if (m >= 0) { const k = (Math.floor(Math.sqrt(m) * 90) % 1024) * 3; r = pal[k]; g = pal[k + 1]; b = pal[k + 2]; }
        for (let yy = y; yy < Math.min(h, y + block); yy++) for (let xx = x; xx < Math.min(w, x + block); xx++) { const o = (yy * w + xx) * 4; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; }
      }
      job.y += block;
      if (performance.now() - t0 > budget) break;
    }
    octx.putImageData(img, 0, 0);
    if (job.y >= h) { const b = job.block; job = null; if (b > 1 && !dive) startJob(1); }
  }
  function orbitOf(cr, ci) {
    const pts = []; let zr = 0, zi = 0, esc = -1;
    for (let n = 0; n < 400; n++) { const t = zr * zr - zi * zi + cr; zi = 2 * zr * zi + ci; zr = t; pts.push([zr, zi]); if (zr * zr + zi * zi > 16) { esc = n + 1; break; } }
    let period = 0;
    if (esc < 0) {
      const last = pts[pts.length - 1];
      for (let p = 1; p <= 64; p++) { const q = pts[pts.length - 1 - p]; if (q && Math.hypot(q[0] - last[0], q[1] - last[1]) < 1e-6) { period = p; break; } }
    }
    return { cr, ci, pts, esc, period };
  }
  function readout() {
    const depth = HOME.w / view.w;
    let s = `Depth ×${depth < 1000 ? depth.toFixed(depth < 10 ? 1 : 0) : U.fmt(Math.round(depth))}`;
    if (orbit) s += orbit.esc > 0 ? ` · this loop escaped after ${orbit.esc} steps` : orbit.period ? ` · this loop settled into a ${orbit.period}-step cycle` : ' · this loop is still wandering, bounded';
    U.$('#mRead').textContent = s;
  }
  const S = U.scene('mandel', {
    dpr: 1.25,
    resize(s) {
      off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(s.W * s.dpr)); off.height = Math.max(1, Math.round(s.H * s.dpr));
      octx = off.getContext('2d'); img = octx.createImageData(off.width, off.height);
      view.w = Math.max(view.w, 0) ; startJob(4);
      if (s.W < 600 && view.w === HOME.w) { view.w = 3.2 * Math.max(1, s.H / s.W * .62); }
      startJob(4);
    },
    frame(s, dt) {
      if (dive) {
        if (!job) {
          dive.p = Math.min(1, dive.p + (U.reduce ? 1 : Math.max(dt, .03) / 13));
          const e = U.ease(dive.p), lw = Math.log(dive.w0) + (Math.log(dive.w1) - Math.log(dive.w0)) * e, w = Math.exp(lw);
          const f = (w - dive.w1) / (dive.w0 - dive.w1);
          view = { x: TARGET[0] + (dive.x0 - TARGET[0]) * f, y: TARGET[1] + (dive.y0 - TARGET[1]) * f, w };
          if (dive.p >= 1) { view = { x: TARGET[0], y: TARGET[1], w: dive.w1 }; dive = null; startJob(3); }
          else startJob(6);
          readout();
        }
      }
      runJob(dive ? 30 : 14);
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      if (off) ctx.drawImage(off, 0, 0, W, H);
      if (orbit) {
        const toS = (x, y) => [W / 2 + (x - view.x) / view.w * W, H / 2 + (y - view.y) / view.w * W];
        ctx.strokeStyle = 'rgba(255,243,214,.75)'; ctx.lineWidth = 1.2; ctx.beginPath();
        let [x0, y0] = toS(orbit.cr, orbit.ci); ctx.moveTo(x0, y0);
        orbit.pts.forEach(([x, y]) => { const p = toS(x, y); ctx.lineTo(p[0], p[1]); }); ctx.stroke();
        ctx.fillStyle = U.C.star; orbit.pts.forEach(([x, y]) => { const p = toS(x, y); ctx.beginPath(); ctx.arc(p[0], p[1], 2.2, 0, U.TAU); ctx.fill(); });
        ctx.fillStyle = U.C.rose; ctx.beginPath(); ctx.arc(x0, y0, 5, 0, U.TAU); ctx.fill();
      }
    }
  });
  const cv = S.cv;
  const toC = e => { const p = S.pt(e); return [view.x + (p.x - S.W / 2) / S.W * view.w, view.y + (p.y - S.H / 2) / S.W * view.w]; };
  let pressT = 0, pressTimer = 0;
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (mode === 'zoom') { dive = null; view.w = Math.min(HOME.w * 1.5, view.w * 3); startJob(4); readout(); } });
  cv.addEventListener('pointerdown', e => {
    if (e.button !== 0) return; pressT = performance.now();
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => { pressT = 0; if (mode === 'zoom') { view.w = Math.min(HOME.w * 1.5, view.w * 3); startJob(4); readout(); } }, 600);
  });
  cv.addEventListener('pointerup', e => {
    clearTimeout(pressTimer); if (!pressT || e.button !== 0) return; pressT = 0;
    const [x, y] = toC(e); dive = null;
    if (mode === 'zoom') { view = { x, y, w: view.w / 3 }; orbit = null; startJob(4); }
    else orbit = orbitOf(x, y);
    readout();
  });
  cv.addEventListener('pointermove', e => { if (mode === 'trace' && e.pointerType === 'mouse' && !dive) { const [x, y] = toC(e); orbit = orbitOf(x, y); readout(); } });
  const setMode = m => { mode = m; U.$('#mZoomMode').classList.toggle('on', m === 'zoom'); U.$('#mTraceMode').classList.toggle('on', m === 'trace'); if (m === 'zoom') orbit = null; readout(); };
  U.$('#mZoomMode').addEventListener('click', () => setMode('zoom'));
  U.$('#mTraceMode').addEventListener('click', () => { setMode('trace'); if (!orbit) orbit = orbitOf(-0.12, 0.75); readout(); });
  U.$('#mDive').addEventListener('click', () => { orbit = null; setMode('zoom'); dive = { p: 0, x0: HOME.x, y0: HOME.y, w0: HOME.w, w1: HOME.w / 1.2e7 }; view = { ...HOME }; job = null; });
  U.$('#mReset').addEventListener('click', () => { dive = null; orbit = null; view = { ...HOME }; if (S.W < 600) view.w = 3.2 * Math.max(1, S.H / S.W * .62); startJob(4); readout(); });
  readout();
})();

/* ---------- 8. The point at infinity ---------- */
(function () {
  let mode = 'side', walk = 0, auto = true, at = 0, yaw = 0;
  const inp = U.$('#infWalk');
  const uOf = w => Math.tan(w * Math.PI / 2 * .9995);
  U.scene('infinity', {
    frame(s, dt) {
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      if (mode === 'side') {
        if (auto) { at += dt * .18; walk = Math.sin(at) * Math.min(1, .2 + Math.abs(Math.sin(at * .5))); inp.value = Math.round(walk * 1000); }
        const u = uOf(walk);
        U.$('#infDist').textContent = Math.abs(u) > 1e6 ? 'almost forever' : (u < 0 ? '← ' : u > 0 ? '→ ' : '') + U.fmt(Math.abs(Math.round(u * 100)) / 100);
        const D = Math.min(H * .5, W * .45), gy = H * .78, cx = W / 2;
        const toS = (x, y) => [cx + x * D, gy - y * D];
        ctx.strokeStyle = U.C.mute; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        const [ox, oy] = toS(0, .5);
        ctx.strokeStyle = U.C.star; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, D / 2, 0, U.TAU); ctx.stroke();
        const sh = 1 / (1 + u * u), sp = toS(sh * u, 1 - sh), wp = toS(u, 0), N = toS(0, 1);
        /* the ray */
        const far = Math.abs(u) * D > W;
        let ex = wp[0], ey = wp[1];
        if (far) { const k = (W * 1.2 / 2) / Math.abs(wp[0] - cx); ex = N[0] + (wp[0] - N[0]) * k; ey = N[1] + (wp[1] - N[1]) * k; }
        ctx.strokeStyle = 'rgba(255,243,214,.35)'; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(N[0], N[1]); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
        /* light */
        const g = ctx.createRadialGradient(N[0], N[1], 0, N[0], N[1], 40);
        g.addColorStop(0, 'rgba(255,243,214,.8)'); g.addColorStop(1, 'rgba(255,243,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(N[0], N[1], 40, 0, U.TAU); ctx.fill();
        ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(N[0], N[1], 5, 0, U.TAU); ctx.fill();
        /* shadow on the sphere */
        ctx.fillStyle = U.C.cyan; ctx.beginPath(); ctx.arc(sp[0], sp[1], 6, 0, U.TAU); ctx.fill();
        /* walker */
        ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textBaseline = 'top';
        if (!far) { ctx.fillStyle = U.C.rose; ctx.beginPath(); ctx.arc(wp[0], wp[1], 6, 0, U.TAU); ctx.fill(); ctx.textAlign = 'center'; ctx.fillText('you', wp[0], gy + 10); }
        else { ctx.fillStyle = U.C.rose; ctx.textAlign = u > 0 ? 'right' : 'left'; ctx.fillText(u > 0 ? 'you, far away →' : '← you, far away', u > 0 ? W - 12 : 12, gy + 10); }
        ctx.fillStyle = U.C.mute; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('the point at infinity', N[0] + 14, N[1] - 6);
      } else {
        yaw += dt * .25;
        const R = Math.min(W, H) * .3, cx = W / 2, cy = H * .5;
        const pitch = .42;
        const P = (x, y, z) => { /* sphere coords centered at (0,0,.5), unit = diameter */
          const X = x * Math.cos(yaw) - y * Math.sin(yaw), Y = x * Math.sin(yaw) + y * Math.cos(yaw), Z = z - .5;
          const yy = Y * Math.cos(pitch) - Z * Math.sin(pitch) * -1, zz = -Y * Math.sin(pitch) + Z * Math.cos(pitch);
          const f = 3 / (3 - yy);
          return [cx + X * 2 * R * f, cy - zz * 2 * R * f, yy];
        };
        /* plane grid */
        ctx.lineWidth = 1;
        for (let k = -4; k <= 4; k++) {
          ctx.strokeStyle = 'rgba(179,170,194,.18)';
          ctx.beginPath(); let a = P(k * .5, -2, 0), b = P(k * .5, 2, 0); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          ctx.beginPath(); a = P(-2, k * .5, 0); b = P(2, k * .5, 0); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        const o = P(0, 0, .5);
        ctx.fillStyle = 'rgba(15,13,25,.55)'; ctx.beginPath(); ctx.arc(o[0], o[1], R, 0, U.TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(239,233,222,.25)'; ctx.stroke();
        /* each straight line on the plane becomes a circle through the top */
        const lines = [];
        for (let k = -3; k <= 3; k++) { lines.push([k * .4, 0, 0, 1, 190]); lines.push([0, k * .4, 1, 0, 270]); }
        for (const [x0, y0, dx, dy, hue] of lines) {
          let prev = null;
          for (let i = 0; i <= 240; i++) {
            const tt = Math.tan((i / 240 - .5) * Math.PI * .999);
            const x = x0 + dx * tt, y = y0 + dy * tt, r2 = x * x + y * y, sv = 1 / (1 + r2);
            const p = P(sv * x, sv * y, 1 - sv);
            if (prev) { ctx.strokeStyle = U.hsl(hue, 90, 75, p[2] > 0 ? .9 : .3); ctx.lineWidth = p[2] > 0 ? 1.8 : 1; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
            prev = p;
          }
        }
        const N = P(0, 0, 1);
        const g = ctx.createRadialGradient(N[0], N[1], 0, N[0], N[1], 34);
        g.addColorStop(0, 'rgba(255,243,214,.9)'); g.addColorStop(1, 'rgba(255,243,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(N[0], N[1], 34, 0, U.TAU); ctx.fill();
        ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('every line passes through here', N[0] + 16, N[1] - 8);
      }
    }
  });
  inp.addEventListener('input', () => { auto = false; walk = +inp.value / 1000; });
  const setM = m => { mode = m; U.$('#infSide').classList.toggle('on', m === 'side'); U.$('#infWrap').classList.toggle('on', m === 'wrap'); U.$('#infWalkCtl').hidden = m !== 'side'; };
  U.$('#infSide').addEventListener('click', () => setM('side'));
  U.$('#infWrap').addEventListener('click', () => setM('wrap'));
})();

/* ---------- 9. Hopf fibration ---------- */
(function () {
  let beta = 0, auto = true, yaw = .6, pitch = .5, drag = null;
  const inp = U.$('#hopfB');
  /* base points on the 2-sphere: latitude a (0..pi/2 on the 3-sphere), longitude xi */
  const fibers = [];
  [[.22, 10], [.48, 14], [.74, 16], [.98, 12], [1.18, 8]].forEach(([a, n]) => {
    for (let i = 0; i < n; i++) fibers.push({ a, xi: U.TAU * i / n + a * 1.7 });
  });
  fibers.push({ a: 0, xi: 0 }, { a: Math.PI / 2, xi: 0 });
  const NS = 150;
  U.scene('hopf', {
    frame(s, dt) {
      if (auto) { beta = (beta + dt * 9) % 360; inp.value = Math.round(beta); }
      if (!drag) yaw += dt * .12;
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const b = beta * Math.PI / 180, cb = Math.cos(b), sb = Math.sin(b), c2 = Math.cos(b * .5), s2 = Math.sin(b * .5);
      const sc = Math.min(W, H) * .15, cx = W / 2, cy = H / 2;
      const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const segs = [];
      for (const f of fibers) {
        const ca = Math.cos(f.a), sa = Math.sin(f.a);
        let prev = null;
        const hue = (f.xi / U.TAU * 360 + 200) % 360, light = 55 + 25 * Math.sin(f.a);
        for (let i = 0; i <= NS; i++) {
          const t = U.TAU * i / NS;
          let x1 = ca * Math.cos(t), x2 = ca * Math.sin(t), x3 = sa * Math.cos(t + f.xi), x4 = sa * Math.sin(t + f.xi);
          /* turn through the fourth dimension: rotate in the (x1,x4) and (x2,x3) planes */
          let y1 = x1 * cb - x4 * sb, y4 = x1 * sb + x4 * cb;
          let y2 = x2 * c2 - x3 * s2, y3 = x2 * s2 + x3 * c2;
          const d = 1 - y4;
          if (d < 1e-3) { prev = null; continue; }
          let X = y1 / d, Y = y2 / d, Z = y3 / d;
          if (X * X + Y * Y + Z * Z > 64) { prev = null; continue; }
          const X2 = X * cy_ - Y * sy, Y2 = X * sy + Y * cy_;
          const Y3 = Y2 * cp - Z * sp, Z3 = Y2 * sp + Z * cp;
          const pz = 7 / (7 + Y3);
          if (pz <= 0) { prev = null; continue; }
          const p = [cx + X2 * sc * pz, cy - Z3 * sc * pz, Y3];
          if (prev) segs.push([prev[0], prev[1], p[0], p[1], (prev[2] + p[2]) / 2, hue, light]);
          prev = p;
        }
      }
      segs.sort((a, b) => b[4] - a[4]);
      for (const g of segs) {
        const k = U.clamp(1 - (g[4] + 3) / 8, .15, 1);
        ctx.strokeStyle = U.hsl(g[5], 85, g[6], .25 + .7 * k); ctx.lineWidth = .8 + 1.8 * k;
        ctx.beginPath(); ctx.moveTo(g[0], g[1]); ctx.lineTo(g[2], g[3]); ctx.stroke();
      }
    }
  });
  inp.addEventListener('input', () => { auto = false; beta = +inp.value; });
  const cv = U.$('#hopf canvas');

  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; yaw = drag.yaw + (e.clientX - drag.x) * .008; pitch = U.clamp(drag.pitch + (e.clientY - drag.y) * .008, -1.4, 1.4); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
})();
