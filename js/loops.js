/* Chapters 1-6: the loop, pi, the wave, epicycles, two loops, the loop you must run. */

/* ---------- 1. The oldest machine ---------- */
(function () {
  const LAP = 10;
  let ang = 0, laps = 0, boost = 0, breathe = false;
  U.scene('loop', {
    frame(s, dt) {
      const { ctx, W, H } = s, cx = W / 2, cy = H / 2, R = Math.min(W, H) * .32;
      const w = U.TAU / LAP * (1 + boost * 10);
      boost = Math.max(0, boost - dt * 1.1);
      const prev = ang; ang += w * dt;
      if (Math.floor(ang / U.TAU) > Math.floor(prev / U.TAU)) { laps++; U.audio.bell(294, .12); }
      if (U.reduce && dt === 0 && ang === 0) ang = U.TAU * .7;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = U.C.line; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, U.TAU); ctx.stroke();
      const a0 = -Math.PI / 2, a = a0 + (ang % U.TAU);
      /* trail */
      const segs = 90, span = Math.min(U.TAU * .98, ang + .001);
      for (let i = 0; i < segs; i++) {
        const t0 = a - span * (i / segs), t1 = a - span * ((i + 1) / segs);
        ctx.strokeStyle = `rgba(127,216,255,${(1 - i / segs) * .9})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, R, t1, t0); ctx.stroke();
      }
      /* start mark */
      ctx.fillStyle = U.C.mute; ctx.beginPath(); ctx.arc(cx, cy - R, 3, 0, U.TAU); ctx.fill();
      const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 22);
      g.addColorStop(0, 'rgba(255,243,214,.6)'); g.addColorStop(1, 'rgba(255,243,214,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, U.TAU); ctx.fill();
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(x, y, 4, 0, U.TAU); ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (breathe) {
        const ph = (ang % U.TAU) / U.TAU, inn = ph < .5;
        const k = inn ? ph * 2 : 2 - ph * 2;
        ctx.fillStyle = `rgba(255,243,214,${.06 + k * .1})`;
        ctx.beginPath(); ctx.arc(cx, cy, R * (.35 + .5 * k), 0, U.TAU); ctx.fill();
        ctx.fillStyle = U.C.ink; ctx.font = '300 30px Newsreader, serif';
        ctx.fillText(inn ? 'in' : 'out', cx, cy);
      } else {
        ctx.fillStyle = U.C.ink; ctx.font = '300 34px Newsreader, serif';
        ctx.fillText('again', cx, cy - 10);
        ctx.fillStyle = U.C.mute; ctx.font = '500 14px "Inter Tight", sans-serif';
        ctx.fillText(laps === 1 ? '1 time so far' : `${U.fmt(laps)} times so far`, cx, cy + 22);
      }
    }
  });
  U.$('#againBtn').addEventListener('click', () => { boost = 1; });
  U.$('#breathe').addEventListener('change', e => { breathe = e.target.checked; });
})();

/* ---------- 2. Fences around pi ---------- */
(function () {
  const PI = Math.PI;
  let k = 0, auto = true, acc = 0, shown = -1;
  const inp = U.$('#piK');
  const words = g => {
    const u = [[1e-1, 'tenths'], [1e-2, 'hundredths'], [1e-3, 'thousandths'], [1e-6, 'millionths'], [1e-9, 'billionths'], [1e-12, 'trillionths'], [1e-15, 'quadrillionths']];
    let best = u[0]; for (const x of u) if (g >= x[0]) { best = x; break; } else best = x;
    const v = g / best[0];
    return `${v >= 10 ? Math.round(v) : v.toFixed(1)} ${best[1]}`;
  };
  function read() {
    const n = 6 * Math.pow(2, k);
    const lo = n * Math.sin(PI / n), hi = n * Math.tan(PI / n), gap = hi - lo;
    U.$('#piN').textContent = U.fmt(n);
    const L = lo.toFixed(13), Hs = hi.toFixed(13), P = PI.toFixed(13);
    let m = 0; while (m < L.length && L[m] === Hs[m]) m++;
    const mark = str => `<span class="hi">${str.slice(0, m)}</span>${str.slice(m)}`;
    U.$('#piRead').innerHTML = `<table>
      <tr><td class="k">Outer fence</td><td class="mono">${mark(Hs)}</td></tr>
      <tr><td class="k">&pi;</td><td class="mono">${P}</td></tr>
      <tr><td class="k">Inner fence</td><td class="mono">${mark(L)}</td></tr>
      <tr><td class="k">Gap</td><td><span class="c">${gap.toExponential(2).replace('e-', ' &times; 10<sup>&minus;') + '</sup>'}</span><br><span class="k">about ${words(gap)}</span></td></tr></table>
      ${n === 96 ? '<p class="k" style="margin:.5em 0 0">This is where Archimedes stopped: 3.1408 &lt; &pi; &lt; 3.1429.</p>' : ''}`;
  }
  const S = U.scene('pi', {
    show() { },
    frame(s, dt) {
      if (auto && s.visible) { acc += dt; if (acc > 1.3 && k < 17) { acc = 0; k++; inp.value = k; } }
      if (shown !== k) { shown = k; read(); }
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const n = 6 * Math.pow(2, k), narrow = W < 560;
      const R = Math.min(W * (narrow ? .36 : .27), H * .36);
      const cx = narrow ? W / 2 : W * .36, cy = narrow ? H * .4 : H / 2;
      const poly = (rad, off, col, lw) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
        if (n > 3072) { ctx.arc(cx, cy, rad, 0, U.TAU); }
        else for (let i = 0; i <= n; i++) { const a = off + U.TAU * i / n - PI / 2; const x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      };
      poly(R / Math.cos(PI / n), PI / n, U.C.rose, 2);
      ctx.strokeStyle = U.C.star; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, U.TAU); ctx.stroke();
      poly(R, 0, U.C.cyan, 2);
      /* inset: magnify the fences around one edge until the gap shows */
      const iw = narrow ? W - 32 : W * .3, ih = narrow ? H * .26 : H * .34;
      const ix = narrow ? 16 : W * .66, iy = narrow ? H - ih - 16 : cy - ih / 2;
      ctx.fillStyle = U.C.bg2; ctx.strokeStyle = U.C.line; ctx.lineWidth = 1;
      ctx.fillRect(ix, iy, iw, ih); ctx.strokeRect(ix + .5, iy + .5, iw - 1, ih - 1);
      const a = PI / n, s2 = Math.sin(a / 2) ** 2, oc = 2 * s2;
      const gap = oc / Math.cos(a) + oc;
      const Z = ih * .55 / gap;
      const mx = ix + iw / 2, my = iy + ih * .5;
      const v2y = v => my - (v - (oc / Math.cos(a) - oc) / 2) * Z;
      ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
      const N = 60;
      const line = (fn, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= N; i++) { const px = ix + iw * i / N, u = (px - mx) / Z; const y = v2y(fn(u)); i ? ctx.lineTo(px, y) : ctx.moveTo(px, y); } ctx.stroke(); };
      line(u => (oc - Math.abs(u) * Math.sin(a)) / Math.cos(a), U.C.rose, 2);
      line(u => { const d = Math.asin(U.clamp(u, -1, 1)); return -2 * Math.sin(d / 2) ** 2; }, U.C.star, 1.5);
      line(() => -oc, U.C.cyan, 2);
      ctx.restore();
      ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(`Magnified ${Z / (Math.min(W, H) * .3) > 1e3 ? '×' + (Z * 1).toExponential(0).replace('e+', ' × 10^') : '×' + Math.round(Z / R)}`, ix + 10, iy + 8);
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = U.C.rose; ctx.textAlign = 'right'; ctx.fillText('outer', ix + iw - 10, v2y((oc) / Math.cos(a)) - 4); ctx.textAlign = 'left';
      ctx.fillStyle = U.C.cyan; ctx.textBaseline = 'top'; ctx.fillText('inner', ix + 10, v2y(-oc) + 4);
    }
  });
  inp.addEventListener('input', () => { auto = false; k = +inp.value; });
  U.$('#piArch').addEventListener('click', () => { auto = false; k = 4; inp.value = 4; });
  U.$('#piFar').addEventListener('click', () => { auto = false; k = 17; inp.value = 17; });
  if (U.reduce) { auto = false; k = 4; inp.value = 4; }
})();

/* ---------- 3. A loop unrolled ---------- */
(function () {
  let view = 0, target = 0, auto = true, autoT = 0;
  const inp = U.$('#waveA');
  U.scene('wave', {
    frame(s, dt) {
      if (auto) { autoT += dt; const p = (autoT % 24) / 24; target = p < .15 ? 0 : p < .45 ? U.ease((p - .15) / .3) * 52 : p < .6 ? 52 : p < .8 ? 52 + U.ease((p - .6) / .2) * 38 : 90 - U.ease(Math.max(0, (p - .9) / .1)) * 90; inp.value = Math.round(target); }
      view += (target - view) * Math.min(1, dt * 4 + (dt === 0 ? 1 : 0));
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const al = view * Math.PI / 180, R = Math.min(H * .26, W * .2);
      const ph = s.t * 1.6 + (U.reduce ? 2 : 0);
      const cx = W * .5, cy = H * .5;
      const span = W * .9;
      const proj = (X, Y, Z) => {
        const sx = X * Math.sin(al) + Z * Math.cos(al);
        const sz = -X * Math.cos(al) + Z * Math.sin(al);
        const p = 900 / (900 + sz * .6);
        return [cx + sx * p * (1 - .55 * Math.sin(al) * 0) , cy - Y * p, sz];
      };
      /* time axis */
      const pa = proj(-span * .5, 0, 0), pb = proj(span * .45, 0, 0);
      ctx.strokeStyle = U.C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
      /* helix: now sits at X = +0.4 span; the past trails to the left */
      const Xnow = span * .4, steps = 520, per = R * 2.2;
      let prevP = null;
      for (let i = steps; i >= 0; i--) {
        const back = i / steps * span * .9;
        const th = ph - back / per * U.TAU / 2;
        const P = proj(Xnow - back, R * Math.cos(th), R * Math.sin(th));
        if (prevP) {
          const k = 1 - i / steps;
          ctx.strokeStyle = `rgba(127,216,255,${.12 + .8 * k})`; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(prevP[0], prevP[1]); ctx.lineTo(P[0], P[1]); ctx.stroke();
        }
        prevP = P;
      }
      const P = proj(Xnow, R * Math.cos(ph), R * Math.sin(ph));
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(P[0], P[1], 5, 0, U.TAU); ctx.fill();
      ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left';
      const lbl = view < 12 ? 'From above: it goes nowhere' : view < 70 ? 'From the side: never the same moment twice' : 'Edge on: a wave';
      ctx.fillText(lbl, 16, H - 20);
      if (view > 30) { ctx.textAlign = 'right'; ctx.fillText('time →', W - 16, H - 20); }
    }
  });
  inp.addEventListener('input', () => { auto = false; target = +inp.value; });
  U.$$('[data-wave]').forEach(b => b.addEventListener('click', () => { auto = false; target = +b.dataset.wave; inp.value = target; }));
})();

/* ---------- 4. Circles on circles ---------- */
(function () {
  const NS = 256;
  let coefs = [], K = 41, trail = [], drawing = false, userPts = [], t = 0;
  function dft(pts) {
    const N = pts.length, out = [];
    for (let k = -N / 2; k < N / 2; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) { const a = -U.TAU * k * n / N; const [x, y] = pts[n]; re += x * Math.cos(a) - y * Math.sin(a); im += x * Math.sin(a) + y * Math.cos(a); }
      out.push({ k, re: re / N, im: im / N, amp: Math.hypot(re, im) / N });
    }
    return out.sort((a, b) => b.amp - a.amp);
  }
  function infinity() {
    const p = [];
    for (let i = 0; i < NS; i++) { const s = U.TAU * i / NS, d = 1 + Math.sin(s) ** 2; p.push([Math.cos(s) / d, Math.sin(s) * Math.cos(s) / d]); }
    coefs = dft(p); trail = [];
  }
  function resample(pts) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const close = Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
    const tot = L[L.length - 1] + close, out = []; let j = 0;
    for (let i = 0; i < NS; i++) {
      const d = tot * i / NS;
      while (j < L.length - 1 && L[j + 1] < d) j++;
      if (j >= L.length - 1) { const f = (d - L[L.length - 1]) / (close || 1), a = pts[pts.length - 1], b = pts[0]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
      else { const f = (d - L[j]) / ((L[j + 1] - L[j]) || 1), a = pts[j], b = pts[j + 1]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
    }
    return out;
  }
  infinity();
  const S = U.scene('circles', {
    frame(s, dt) {
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const sc = Math.min(W * .42, H * .7), cx = W / 2, cy = H / 2;
      if (drawing) {
        ctx.fillStyle = U.C.mute; ctx.font = '500 15px "Inter Tight", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(userPts.length ? 'Lift to let the circles take over' : 'Draw one closed shape here', cx, 36);
        ctx.strokeStyle = U.C.star; ctx.lineWidth = 2; ctx.beginPath();
        userPts.forEach((p, i) => { const x = cx + p[0] * sc, y = cy + p[1] * sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        return;
      }
      const per = 9; t += dt / per; if (U.reduce && t === 0) t = .63;
      let x = cx, y = cy;
      const use = coefs.slice(0, K);
      ctx.lineWidth = 1;
      for (let i = 0; i < use.length; i++) {
        const c = use[i], a = U.TAU * c.k * t;
        const r = c.amp * sc;
        const nx = x + (c.re * Math.cos(a) - c.im * Math.sin(a)) * sc, ny = y + (c.re * Math.sin(a) + c.im * Math.cos(a)) * sc;
        if (r > .4) { ctx.strokeStyle = `rgba(180,156,255,${.12 + .35 * (1 - i / use.length)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, U.TAU); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(239,233,222,.35)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        x = nx; y = ny;
      }
      trail.push([(x - cx) / sc, (y - cy) / sc]);
      const maxT = Math.round(per * 60);
      if (trail.length > maxT) trail.shift();
      if (U.reduce) { trail = []; for (let i = 0; i <= 240; i++) { const tt = i / 240; let X = 0, Y = 0; for (const c of use) { const a = U.TAU * c.k * tt; X += c.re * Math.cos(a) - c.im * Math.sin(a); Y += c.re * Math.sin(a) + c.im * Math.cos(a); } trail.push([X, Y]); } }
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        ctx.strokeStyle = `rgba(127,216,255,${.15 + .85 * i / trail.length})`;
        ctx.beginPath(); ctx.moveTo(cx + trail[i - 1][0] * sc, cy + trail[i - 1][1] * sc); ctx.lineTo(cx + trail[i][0] * sc, cy + trail[i][1] * sc); ctx.stroke();
      }
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(x, y, 4, 0, U.TAU); ctx.fill();
    }
  });
  const inp = U.$('#epiK');
  inp.addEventListener('input', () => { K = +inp.value; U.$('#epiN').textContent = K; trail = []; });
  const cv = S.cv;
  U.$('#epiDraw').addEventListener('click', () => { drawing = true; userPts = []; cv.style.touchAction = 'none'; U.$('#epiHint').textContent = 'Draw on the picture. The circles will learn your shape.'; });
  U.$('#epiInf').addEventListener('click', () => { drawing = false; cv.style.touchAction = ''; infinity(); U.$('#epiHint').textContent = 'Turn the circles down to 3 or 5 and watch forever lose its shape.'; });
  const toU = e => { const p = S.pt(e), sc = Math.min(S.W * .42, S.H * .7); return [(p.x - S.W / 2) / sc, (p.y - S.H / 2) / sc]; };
  let down = false;
  cv.addEventListener('pointerdown', e => { if (!drawing) return; down = true; userPts = [toU(e)]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drawing && down) userPts.push(toU(e)); });
  cv.addEventListener('pointerup', () => {
    if (!drawing || !down) return; down = false;
    if (userPts.length < 8) { userPts = []; return; }
    const mx = userPts.reduce((a, p) => a + p[0], 0) / userPts.length, my = userPts.reduce((a, p) => a + p[1], 0) / userPts.length;
    coefs = dft(resample(userPts.map(p => [p[0] - mx, p[1] - my])));
    drawing = false; cv.style.touchAction = ''; trail = []; t = 0;
    U.$('#epiHint').textContent = `Your shape, drawn by ${K} circles. Try 81 for more detail.`;
  });
})();

/* ---------- 5. Two loops ---------- */
(function () {
  const ratios = [[1, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 4], [5, 6]];
  let a = 3, b = 2, det = 0, t = 0, layer = null, lctx = null, last = null, closedDrawn = false, listen = false, osc = null;
  U.$('#ratios').innerHTML = [[3, 2], ...ratios.filter(r => !(r[0] === 3 && r[1] === 2))].map(([p, q]) => `<button class="btn${p === 3 && q === 2 ? ' on' : ''}" data-r="${p}:${q}" type="button">${p} : ${q}</button>`).join('');
  const reset = () => { t = 0; last = null; closedDrawn = false; if (lctx) { lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height); } read(); tone(); };
  function read() {
    const g = (x, y) => y ? g(y, x % y) : x, d = g(a, b);
    U.$('#twoRead').innerHTML = det === 0
      ? `<span class="hi">${a} : ${b}</span> <span class="k">closes after</span> ${b / d} ${b / d === 1 ? 'lap' : 'laps'} <span class="k">of one and</span> ${a / d} <span class="k">of the other, then traces the same path forever.</span>`
      : `<span class="r">Detuned by ${(det * 100).toFixed(2)}%.</span> <span class="k">The curve never quite closes. Every pass is a new line.</span>`;
  }
  function tone() {
    const A = U.audio;
    if (!listen || !A.on || !A.ensure()) { if (osc) { osc.forEach(o => { try { o.stop(); } catch (e) { } }); osc = null; } return; }
    const c = A.ctx, base = 110;
    if (!osc) {
      const g = c.createGain(); g.gain.value = .05; g.connect(A.master);
      osc = [c.createOscillator(), c.createOscillator()]; osc.forEach(o => { o.type = 'triangle'; o.connect(g); o.start(); });
    }
    osc[0].frequency.setTargetAtTime(base * a * (1 + det), c.currentTime, .05);
    osc[1].frequency.setTargetAtTime(base * b, c.currentTime, .05);
  }
  U.scene('two', {
    resize(s) { layer = document.createElement('canvas'); layer.width = s.cv.width; layer.height = s.cv.height; lctx = layer.getContext('2d'); reset(); },
    frame(s, dt) {
      const { ctx, W, H } = s, sc = Math.min(W, H) * .38, cx = W / 2, cy = H / 2;
      const pos = tt => [cx + sc * Math.sin(a * (1 + det) * tt + Math.PI / (4 * b)), cy + sc * Math.sin(b * tt)];
      lctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      if (det === 0) {
        if (!closedDrawn) {
          lctx.strokeStyle = 'rgba(127,216,255,.9)'; lctx.lineWidth = 2; lctx.beginPath();
          for (let i = 0; i <= 2000; i++) { const p = pos(U.TAU * i / 2000); i ? lctx.lineTo(p[0], p[1]) : lctx.moveTo(p[0], p[1]); }
          lctx.stroke(); closedDrawn = true;
        }
      } else {
        const steps = 12, sp = 1.1;
        if (U.reduce && t === 0) { t = 400; lctx.strokeStyle = 'rgba(255,122,156,.35)'; lctx.lineWidth = 1; lctx.beginPath(); for (let i = 0; i <= 40000; i++) { const p = pos(i / 100); i ? lctx.lineTo(p[0], p[1]) : lctx.moveTo(p[0], p[1]); } lctx.stroke(); }
        for (let i = 0; i < steps; i++) {
          t += dt * sp / steps; const p = pos(t);
          if (last) { lctx.strokeStyle = 'rgba(255,122,156,.55)'; lctx.lineWidth = 1.3; lctx.beginPath(); lctx.moveTo(last[0], last[1]); lctx.lineTo(p[0], p[1]); lctx.stroke(); }
          last = p;
        }
      }
      if (det === 0) t += dt * 1.1;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); ctx.restore();
      /* the two loops themselves, on the edges */
      const p = pos(t);
      ctx.strokeStyle = 'rgba(239,233,222,.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p[0], cy + sc + 14); ctx.lineTo(p[0], p[1]); ctx.lineTo(cx + sc + 14, p[1]); ctx.stroke();
      ctx.fillStyle = U.C.violet;
      ctx.beginPath(); ctx.arc(p[0], cy + sc + 14, 4, 0, U.TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + sc + 14, p[1], 4, 0, U.TAU); ctx.fill();
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, U.TAU); ctx.fill();
    }
  });
  U.$('#ratios').addEventListener('click', e => {
    const bt = e.target.closest('[data-r]'); if (!bt) return;
    U.$$('#ratios .btn').forEach(x => x.classList.toggle('on', x === bt));
    [a, b] = bt.dataset.r.split(':').map(Number); reset();
  });
  U.$('#detune').addEventListener('input', e => { det = +e.target.value / 100 * .02; U.$('#detuneN').textContent = det === 0 ? '0' : `${(det * 100).toFixed(2)}%`; reset(); });
  U.$('#twoListen').addEventListener('change', e => { listen = e.target.checked; if (listen && !U.audio.on) U.audio.set(true); tone(); });
  U.$('#sound').addEventListener('click', tone);
})();

/* ---------- 6. Some loops must be run ---------- */
(function () {
  let seq = [], shownN = 0, running = false, acc = 0, pc = 0, logS = false, peakI = 0, cyc = 0;
  const lines = U.$$('#prog span[data-l]');
  function compute(n0) {
    let n = n0; const out = [n];
    while (n !== 1n && out.length < 100000) { n = n % 2n === 0n ? n / 2n : 3n * n + 1n; out.push(n); }
    return out;
  }
  function start(str) {
    let n;
    try { n = BigInt(String(str).replace(/[,\s_]/g, '')); } catch (e) { n = 0n; }
    if (n < 1n) { U.$('#colRead').innerHTML = '<span class="r">Enter a whole number of 1 or more.</span>'; return; }
    if (String(n).length > 60) { U.$('#colRead').innerHTML = '<span class="r">Try a number under 60 digits.</span>'; return; }
    seq = compute(n); shownN = 1; running = true; acc = 0;
    U.$('#progN').textContent = U.fmt(n).length > 24 ? String(n).slice(0, 20) + '…' : n.toLocaleString('en-US');
    peakI = 0; seq.forEach((v, i) => { if (v > seq[peakI]) peakI = i; });
    const ratio = Number(seq[peakI]) / Number(seq[0]);
    if (ratio > 3e4) { logS = true; U.$('#colLog').checked = true; }
    read();
  }
  function read() {
    const cur = seq[shownN - 1], done = shownN >= seq.length;
    const pk = seq.slice(0, shownN).reduce((m, v) => v > m ? v : m, 0n);
    U.$('#colRead').innerHTML = `<table>
      <tr><td class="k">Now</td><td class="hi">${cur.toLocaleString('en-US')}</td></tr>
      <tr><td class="k">Jumps backward</td><td>${U.fmt(shownN - 1)}</td></tr>
      <tr><td class="k">Highest so far</td><td class="c">${pk.toLocaleString('en-US')}</td></tr></table>
      ${done ? `<p style="margin:.5em 0 0">It stops at 1. Let it keep looping and it can never leave: <span class="hi">4, 2, 1, 4, 2, 1</span>.</p>` : ''}`;
  }
  const S = U.scene('halt', {
    frame(s, dt) {
      if (!seq.length) start('27');
      if (running) {
        acc += dt * (seq.length > 400 ? 60 : 14);
        if (U.reduce) acc = 1e9;
        while (acc >= 1 && shownN < seq.length) { acc -= 1; shownN++; pc = (pc + 1) % 4; }
        if (shownN >= seq.length) running = false;
        read();
      }
      const cur = seq[shownN - 1];
      lines.forEach((l, i) => l.classList.toggle('pc', running ? (cur % 2n === 0n ? i === 2 : i === 3) : i === 1));
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      const m = { l: 56, r: 24, t: 64, b: 48 }, cw = W - m.l - m.r, ch = H - m.t - m.b;
      const nTot = seq.length, peak = Number(seq[peakI]);
      const yv = v => { const x = Number(v); return logS ? Math.log10(Math.max(1, x)) / Math.log10(Math.max(10, peak)) : x / peak; };
      const X = i => m.l + cw * (nTot > 1 ? i / (nTot - 1) : 0), Y = v => m.t + ch * (1 - yv(v));
      /* axis */
      ctx.strokeStyle = U.C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m.l, m.t + ch + .5); ctx.lineTo(m.l + cw, m.t + ch + .5); ctx.stroke();
      ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const ticks = logS ? [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e8, 1e10, 1e12, 1e15, 1e20, 1e30].filter(v => v <= peak) : [0, peak / 2, peak].map(Math.round);
      ticks.forEach(v => { const y = Y(BigInt(Math.round(Math.max(v, 1)))); if (y < m.t - 4) return; ctx.fillText(v >= 1e6 ? v.toExponential(0) : U.fmt(v), m.l - 8, logS ? y : m.t + ch * (1 - v / peak)); });
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(`step ${U.fmt(nTot - 1)}`, m.l + cw - 20, m.t + ch + 10); ctx.fillText('0', m.l, m.t + ch + 10);
      /* path */
      ctx.strokeStyle = U.C.cyan; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let i = 0; i < shownN; i++) { const x = X(i), y = logS ? Y(seq[i]) : m.t + ch * (1 - Number(seq[i]) / peak); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      const hy = i => logS ? Y(seq[i]) : m.t + ch * (1 - Number(seq[i]) / peak);
      const hx = X(shownN - 1), hY = hy(shownN - 1);
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(hx, hY, 4, 0, U.TAU); ctx.fill();
      if (shownN > peakI) {
        const px = X(peakI), py = hy(peakI);
        ctx.fillStyle = U.C.rose; ctx.beginPath(); ctx.arc(px, py, 4, 0, U.TAU); ctx.fill();
        ctx.textAlign = px > W * .6 ? 'right' : 'left'; ctx.textBaseline = 'bottom'; ctx.font = '600 14px "Inter Tight", sans-serif';
        ctx.fillText(`peak ${seq[peakI].toLocaleString('en-US').slice(0, 30)} at step ${U.fmt(peakI)}`, px + (px > W * .6 ? -8 : 8), py - 8);
      }
      /* the 4-2-1 loop */
      if (shownN >= nTot) {
        cyc += dt * 1.4;
        const r = Math.min(46, W * .08), lx = m.l + cw - r - 6, ly = m.t + r - 34;
        ctx.strokeStyle = U.C.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, r, 0, U.TAU); ctx.stroke();
        ctx.font = '600 14px "Inter Tight", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ['4', '2', '1'].forEach((t, i) => { const a = -Math.PI / 2 + i * U.TAU / 3; ctx.fillStyle = U.C.bg; ctx.beginPath(); ctx.arc(lx + r * Math.cos(a), ly + r * Math.sin(a), 12, 0, U.TAU); ctx.fill(); ctx.fillStyle = U.C.ink; ctx.fillText(t, lx + r * Math.cos(a), ly + r * Math.sin(a)); });
        const a = -Math.PI / 2 + cyc;
        ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(lx + r * Math.cos(a), ly + r * Math.sin(a), 4, 0, U.TAU); ctx.fill();
      }
    }
  });
  U.$('#colForm').addEventListener('submit', e => { e.preventDefault(); logS = U.$('#colLog').checked; start(U.$('#colIn').value); });
  U.$('#colFinish').addEventListener('click', () => { shownN = seq.length; running = false; read(); });
  U.$('#colLog').addEventListener('change', e => { logS = e.target.checked; });
})();
