/* Chapter 10: Penrose's eons, and one history of the cosmos inside them. */
(function () {
  /* f = conformal-time fraction of the eon (light's reach), from a flat LambdaCDM model with Planck 2018 values */
  const STEPS = [
    { t: 'Bang', w: 'the first 10⁻³² seconds', f: 0, sc: 'bang', p: 'Space doubles in size some 90 times in a blink. Quantum jitters are stretched into the seeds of every galaxy.' },
    { t: 'The first three minutes', w: '3 minutes', f: .0002, sc: 'plasma', p: 'In the first three minutes, hydrogen and helium are forged.' },
    { t: 'The fog lifts', w: '380,000 years', f: .0146, sc: 'cmb', p: 'The fog lifts and light flies free. Some think they see faint rings in it, possibly echoes of black holes from the eon before.' },
    { t: 'The dark ages', w: 'about 1 to 100 million years', f: .07, sc: 'dark', p: 'The dark ages. Then gravity begins to gather.' },
    { t: 'First light', w: 'about 200 million years', f: .167, sc: 'stars', p: 'About 200 million years in, the first stars ignite.' },
    { t: 'The cosmic web', w: 'about 1 to 10 billion years', f: .30, sc: 'web', p: 'Galaxies string themselves along filaments of dark matter. Hundreds of billions of galaxies in a web.' },
    { t: 'Now', w: '13.8 billion years · 0.74 of the way to forever', f: .736, sc: 'now', p: 'And inside your head, a billion billion billion times smaller, similar patterns emerge. Matter arranged carefully enough begins to look back. In you, the universe opens an eye.' },
    { t: 'The last stars go dark', w: 'about 100 trillion years', f: .9999, sc: 'fade', p: 'One by one, the last stars go dark.' },
    { t: 'Black holes rule', w: 'up to about 10¹⁰⁰ years', f: .99999, sc: 'bh', p: 'Then black holes rule, until they too evaporate into light.' },
    { t: 'Only light', w: 'forever', f: 1, sc: 'light', p: 'What remains is light, only light. A photon has no mass, so it carries no clock. With no clocks and no rulers left, the vast and the tiny become the same shape.' },
    { t: 'The next bang', w: 'the edge of forever', f: 1.0001, sc: 'rescale', p: 'Every ending is a beginning rescaled. This is how the eon before ours ended too.' }
  ];
  let step = 0, prevStep = 0, blend = 1, lt = 0, auto = true, autoAcc = 0, cur = 0, inside = false, started = false;
  const R = U.rand;
  let web = null, specks = [], cmb = null, holes = [], photons = [];
  const inp = U.$('#eonStep');
  inp.max = STEPS.length - 1; inp.value = 0;

  function build(rw, rh) {
    /* nodes, filaments, and dots scattered along them */
    const nodes = [];
    for (let i = 0; i < 34; i++) nodes.push([.06 + R() * .88, .06 + R() * .88, .4 + R()]);
    const edges = [];
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => [j, Math.hypot((a[0] - b[0]) * rw, (a[1] - b[1]) * rh)]).filter(x => x[0] !== i).sort((x, y) => x[1] - y[1]).slice(0, 3);
      near.forEach(([j]) => { if (!edges.some(e => (e[0] === j && e[1] === i))) edges.push([i, j]); });
    });
    const dots = [];
    edges.forEach(([i, j]) => {
      const a = nodes[i], b = nodes[j], n = 40;
      const bend = (R() - .5) * .08;
      for (let k = 0; k < n; k++) {
        const t = R(), g = () => (R() + R() + R() - 1.5) * .012;
        const mx = -(b[1] - a[1]) * bend * Math.sin(t * Math.PI), my = (b[0] - a[0]) * bend * Math.sin(t * Math.PI);
        dots.push({ x: a[0] + (b[0] - a[0]) * t + mx + g(), y: a[1] + (b[1] - a[1]) * t + my + g(), r: .5 + R() * 1.1, ox: R(), oy: R(), tw: R() * 6 });
      }
    });
    nodes.forEach(a => { for (let k = 0; k < 26; k++) { const ang = R() * U.TAU, d = Math.pow(R(), 1.6) * .035; dots.push({ x: a[0] + Math.cos(ang) * d, y: a[1] + Math.sin(ang) * d, r: .6 + R() * 1.4, ox: R(), oy: R(), tw: R() * 6 }); } });
    web = { nodes, edges, dots };
    specks = []; for (let i = 0; i < 380; i++) { const a = R() * U.TAU, d = Math.sqrt(R()); specks.push([Math.cos(a) * d, Math.sin(a) * d, R()]); }
    /* microwave sky: smooth random field in blue and orange */
    cmb = document.createElement('canvas'); cmb.width = 180; cmb.height = 110;
    const c = cmb.getContext('2d'), im = c.createImageData(180, 110), waves = [];
    for (let i = 0; i < 46; i++) waves.push([R() * U.TAU, 3 + R() * 26, R() * U.TAU, .4 + R()]);
    for (let y = 0; y < 110; y++) for (let x = 0; x < 180; x++) {
      let v = 0; for (const [a, f, p, amp] of waves) v += amp * Math.sin((x * Math.cos(a) + y * Math.sin(a)) / 180 * f + p);
      v = U.clamp(v / 7 + .5, 0, 1); const o = (y * 180 + x) * 4;
      im.data[o] = 40 + 215 * v; im.data[o + 1] = 60 + 110 * v * (1 - v) * 3; im.data[o + 2] = 200 - 160 * v; im.data[o + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    holes = []; for (let i = 0; i < 6; i++) holes.push([.15 + R() * .7, .15 + R() * .7, .6 + R() * .6]);
    photons = []; for (let i = 0; i < 160; i++) photons.push([R(), R(), R() * U.TAU]);
  }

  function setStep(n, user) {
    n = (n + STEPS.length) % STEPS.length;
    if (n === step) return;
    prevStep = step; step = n; blend = 0; lt = 0; inp.value = n;
    if (user) auto = false;
    const s = STEPS[n];
    U.$('#eonLabel').textContent = `${n + 1} of ${STEPS.length}: ${s.t}`;
    U.$('#eonCard').innerHTML = `<h3>${s.t}</h3><p class="when">${s.w}</p><p>${s.p}</p>`;
    if (n === 0) U.audio.bell(196, .22);
  }

  function scene(ctx, sc, x0, w, h, t, k) {
    ctx.save(); ctx.globalAlpha = k;
    ctx.beginPath(); ctx.rect(x0, 0, w, h); ctx.clip();
    const X = u => x0 + u * w, Y = v => v * h, cx = x0 + w / 2, cy = h / 2, m = Math.min(w, h);
    const dotsAt = (pull, col, bright) => {
      for (const d of web.dots) {
        const x = U.lerp(d.ox, d.x, pull), y = U.lerp(d.oy, d.y, pull);
        const a = bright * (.55 + .45 * Math.sin(t * 1.5 + d.tw));
        ctx.fillStyle = col(a, d); ctx.beginPath(); ctx.arc(X(x), Y(y), d.r, 0, U.TAU); ctx.fill();
      }
    };
    ctx.fillStyle = U.C.bg; ctx.fillRect(x0, 0, w, h);
    if (sc === 'bang') {
      const r = m * .62 * (1 - Math.exp(-t * .9)) + 3;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(.35, 'rgba(255,200,140,.7)'); g.addColorStop(1, 'rgba(255,122,156,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, U.TAU); ctx.fill();
      for (const [sx, sy, b] of specks) { ctx.fillStyle = `rgba(255,255,255,${.25 + .5 * b * Math.abs(Math.sin(t * 3 + b * 9))})`; ctx.fillRect(cx + sx * r * .9, cy + sy * r * .9, 1.6, 1.6); }
    } else if (sc === 'plasma') {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * .9);
      g.addColorStop(0, '#5a2a1c'); g.addColorStop(1, '#25110f'); ctx.fillStyle = g; ctx.fillRect(x0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        const d = web.dots[i * 3 % web.dots.length], he = i % 4 === 0;
        const x = X(d.ox + .012 * Math.sin(t * 7 + i)), y = Y(d.oy + .012 * Math.cos(t * 6 + i * 1.3));
        ctx.fillStyle = he ? 'rgba(255,214,150,.9)' : 'rgba(255,240,225,.7)';
        ctx.beginPath(); ctx.arc(x, y, he ? 2.4 : 1.3, 0, U.TAU); ctx.fill();
      }
      ctx.fillStyle = U.C.ink; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('hydrogen about 75%, helium about 25%, by mass', x0 + 14, h - 14);
    } else if (sc === 'cmb') {
      ctx.imageSmoothingEnabled = true; ctx.globalAlpha = k * U.clamp(t * .6, 0, 1);
      ctx.drawImage(cmb, x0, 0, w, h); ctx.globalAlpha = k;
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
      holes.slice(0, 3).forEach(([u, v, s]) => { ctx.beginPath(); ctx.arc(X(u), Y(v), m * .08 * s, 0, U.TAU); ctx.stroke(); });
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(7,6,12,.7)'; ctx.fillRect(x0 + 10, h - 38, 230, 26);
      ctx.fillStyle = U.C.ink; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('dashed: the claimed rings (contested)', x0 + 18, h - 25);
    } else if (sc === 'dark') {
      dotsAt(.15 + .25 * U.clamp(t / 8, 0, 1), a => `rgba(150,140,170,${a * .35})`, 1);
    } else if (sc === 'stars') {
      dotsAt(.55, a => `rgba(150,140,170,${a * .3})`, 1);
      web.nodes.forEach((n, i) => {
        const on = U.clamp((t - i * .12) * 1.5, 0, 1); if (!on) return;
        const x = X(n[0]), y = Y(n[1]), r = (6 + 6 * n[2]) * on;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(200,230,255,.95)'); g.addColorStop(1, 'rgba(127,216,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, U.TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, U.TAU); ctx.fill();
      });
    } else if (sc === 'web' || sc === 'now') {
      if (inside) {
        ctx.strokeStyle = 'rgba(255,122,156,.35)'; ctx.lineWidth = 1.2;
        web.edges.forEach(([i, j]) => { const a = web.nodes[i], b = web.nodes[j]; ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.quadraticCurveTo(X((a[0] + b[0]) / 2 + .03), Y((a[1] + b[1]) / 2 - .03), X(b[0]), Y(b[1])); ctx.stroke(); });
        dotsAt(1, a => `rgba(255,150,180,${a * .5})`, 1);
        web.nodes.forEach(n => { ctx.fillStyle = 'rgba(255,200,215,.9)'; ctx.beginPath(); ctx.arc(X(n[0]), Y(n[1]), 3 + 3 * n[2], 0, U.TAU); ctx.fill(); });
        ctx.fillStyle = U.C.ink; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('the same pattern, styled as neurons', x0 + 14, h - 14);
      } else {
        dotsAt(1, (a, d) => d.r > 1.3 ? `rgba(255,243,214,${a})` : `rgba(127,216,255,${a * .8})`, 1);
      }
      if (sc === 'now') {
        const n = web.nodes.reduce((b, q) => Math.hypot(q[0] - .5, q[1] - .5) < Math.hypot(b[0] - .5, b[1] - .5) ? q : b);
        const ex = X(n[0]), ey = Y(n[1]), open = U.clamp((t - 1) * .5, 0, 1) * (.85 + .15 * Math.sin(t * .7)), ew = 26;
        ctx.fillStyle = 'rgba(7,6,12,.75)'; ctx.beginPath(); ctx.ellipse(ex, ey, ew + 8, ew * .7, 0, 0, U.TAU); ctx.fill();
        ctx.strokeStyle = U.C.star; ctx.lineWidth = 1.6; ctx.beginPath();
        ctx.moveTo(ex - ew, ey); ctx.quadraticCurveTo(ex, ey - ew * .9 * open, ex + ew, ey); ctx.quadraticCurveTo(ex, ey + ew * .9 * open, ex - ew, ey); ctx.stroke();
        if (open > .2) { ctx.save(); ctx.beginPath(); ctx.moveTo(ex - ew, ey); ctx.quadraticCurveTo(ex, ey - ew * .9 * open, ex + ew, ey); ctx.quadraticCurveTo(ex, ey + ew * .9 * open, ex - ew, ey); ctx.clip(); ctx.fillStyle = U.C.cyan; ctx.beginPath(); ctx.arc(ex, ey, ew * .38, 0, U.TAU); ctx.fill(); ctx.fillStyle = U.C.bg; ctx.beginPath(); ctx.arc(ex, ey, ew * .16, 0, U.TAU); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = U.C.ink; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('you are here', ex, ey + ew * .7 + 8);
      }
    } else if (sc === 'fade') {
      const f = U.clamp(1 - t / 7, .04, 1);
      dotsAt(1, (a, d) => `rgba(255,${Math.round(150 + 90 * f)},${Math.round(120 + 100 * f)},${a * f})`, 1);
    } else if (sc === 'bh') {
      holes.forEach(([u, v, s], i) => {
        const r = Math.max(0, m * .05 * s * (1 - t / 10)), x = X(u), y = Y(v);
        if (r <= .5) return;
        const g = ctx.createRadialGradient(x, y, r * .9, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,200,140,.8)'); g.addColorStop(1, 'rgba(255,122,156,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, U.TAU); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r, 0, U.TAU); ctx.fill();
        for (let j = 0; j < 6; j++) { const a = j + i + t * .3, d = r + ((t * 40 + j * 23) % (m * .2)); ctx.fillStyle = 'rgba(255,243,214,.7)'; ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5, 1.5); }
      });
    } else if (sc === 'light' || sc === 'rescale') {
      const conv = sc === 'rescale' ? U.clamp(t / 4, 0, 1) : 0;
      ctx.lineWidth = 1.2;
      photons.forEach(([u, v, a]) => {
        let x = (u + Math.cos(a) * t * .05) % 1, y = (v + Math.sin(a) * t * .05) % 1; if (x < 0) x += 1; if (y < 0) y += 1;
        const px = U.lerp(X(x), cx, U.ease(conv)), py = U.lerp(Y(y), cy, U.ease(conv));
        const L = 14 * (1 - conv) + 2;
        ctx.strokeStyle = `rgba(255,243,214,${.55 + .4 * conv})`;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * L, py - Math.sin(a) * L); ctx.stroke();
      });
      if (conv > .6) {
        const r = (conv - .6) / .4 * m * .3;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 1); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(1, 'rgba(255,250,235,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, U.TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  U.scene('eons', {
    show() { if (!started) { started = true; setStep(0); U.$('#eonCard').innerHTML = `<h3>${STEPS[0].t}</h3><p class="when">${STEPS[0].w}</p><p>${STEPS[0].p}</p>`; U.$('#eonLabel').textContent = `1 of ${STEPS.length}: ${STEPS[0].t}`; } },
    resize(s) { const dw = U.clamp(s.W * .26, 104, 220); build(s.W - dw, s.H); },
    frame(s, dt) {
      if (!web) return;
      lt += dt; blend = Math.min(1, blend + (dt === 0 ? 1 : dt * 1.2));
      if (auto) { autoAcc += dt; if (autoAcc > (step === 6 ? 11 : 7.5)) { autoAcc = 0; setStep(step + 1); } }
      const { ctx, W, H } = s, dw = U.clamp(W * .26, 104, 220);
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      /* the scene */
      if (blend < 1) scene(ctx, STEPS[prevStep].sc, dw, W - dw, H, lt + 7, 1 - blend);
      scene(ctx, STEPS[step].sc, dw, W - dw, H, lt, blend);
      /* Penrose's page: eons stacked, forever at each top edge */
      ctx.fillStyle = U.C.bg2; ctx.fillRect(0, 0, dw, H);
      const pad = 14, ew = dw - pad * 2 - 30, eh = H * .44, yb = H * .74, yt = yb - eh, x0 = pad + 30;
      for (let e = -1; e <= 1; e++) {
        const b = yb - e * eh, tp = b - eh;
        const g = ctx.createLinearGradient(0, b, 0, tp); g.addColorStop(0, 'rgba(255,200,140,.35)'); g.addColorStop(.25, 'rgba(127,216,255,.10)'); g.addColorStop(1, 'rgba(180,156,255,.04)');
        ctx.fillStyle = g; ctx.fillRect(x0, tp, ew, eh);
        ctx.save(); ctx.beginPath(); ctx.rect(x0, tp, ew, eh); ctx.clip();
        ctx.strokeStyle = 'rgba(239,233,222,.10)'; ctx.lineWidth = 1;
        for (let q = -eh; q < ew + eh; q += 18) { ctx.beginPath(); ctx.moveTo(x0 + q, b); ctx.lineTo(x0 + q + eh, tp); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0 + q, b); ctx.lineTo(x0 + q - eh, tp); ctx.stroke(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,220,170,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, b); ctx.lineTo(x0 + ew, b); ctx.stroke();
      }
      ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.save(); ctx.translate(pad + 8, (yb + yt) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('our eon', 0, 0); ctx.restore();
      ctx.textAlign = 'left';
      ctx.fillText('forever', x0 + 4, yt - 9); ctx.fillText('bang', x0 + 4, yb + 10);
      ctx.fillText('next eon', x0 + 4, Math.max(14, yt - eh * .5));
      ctx.fillText('eon before', x0 + 4, Math.min(H - 14, yb + eh * .5));
      /* now, fixed; the cursor follows the step */
      const nowY = yb - eh * .736;
      ctx.strokeStyle = U.C.cyan; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x0, nowY); ctx.lineTo(x0 + ew, nowY); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = U.C.cyan; ctx.fillText('now', x0 + 4, nowY - 10);
      const target = STEPS[step].f;
      cur += (target - cur) * Math.min(1, dt * 3 + (dt === 0 ? 1 : 0));
      if (step === 0 && cur > .5) cur = 0;
      const cy = yb - eh * Math.min(cur, 1.02);
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(x0 + ew - 8, cy, 5, 0, U.TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,214,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + ew - 8, cy); ctx.lineTo(dw, cy); ctx.stroke();
    }
  });
  inp.addEventListener('input', () => setStep(+inp.value, true));
  U.$('#eonPrev').addEventListener('click', () => setStep(step - 1, true));
  U.$('#eonNext').addEventListener('click', () => setStep(step + 1, true));
  U.$('#eonInside').addEventListener('change', e => { inside = e.target.checked; if (inside && step !== 5 && step !== 6) setStep(6, true); });
})();
