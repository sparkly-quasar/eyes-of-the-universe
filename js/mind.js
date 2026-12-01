/* Chapters 11-14: the whirlpool, the thinker, Wheeler's eye, and here. */

/* ---------- 11. A process, not a substance ---------- */
(function () {
  const N = 1100, P = [];
  let drained = 0, follow = null, msg = '', readAcc = 0;
  const R = Math.random;
  function spawn(p, W, H, anywhere) {
    if (anywhere) { p.x = R() * W; p.y = R() * H; p.age = R() * 6; }
    else {
      const e = Math.floor(R() * 4);
      p.x = e === 0 ? 0 : e === 1 ? W : R() * W; p.y = e === 2 ? 0 : e === 3 ? H : R() * H; p.age = 0;
    }
    p.px = p.x; p.py = p.y; p.turn = 0; p.id = Math.random();
  }
  const S = U.scene('whirl', {
    resize(s) { P.length = 0; for (let i = 0; i < N; i++) { const p = {}; spawn(p, s.W, s.H, true); P.push(p); } follow = null; s.ctx.fillStyle = U.C.bg; s.ctx.fillRect(0, 0, s.W, s.H); },
    frame(s, dt) {
      const { ctx, W, H } = s, cx = W / 2, cy = H / 2, m = Math.min(W, H);
      const G = .09 * m * m, r0 = .05 * m, Q = .02 * m * m, drain = .03 * m;
      ctx.fillStyle = U.reduce ? U.C.bg : 'rgba(7,6,12,.14)'; ctx.fillRect(0, 0, W, H);
      const sub = U.reduce ? [0] : [dt / 2, dt / 2];
      let oldest = 0;
      for (const p of P) {
        p.px = p.x; p.py = p.y;
        for (const h of sub) {
          const dx = p.x - cx, dy = p.y - cy, r = Math.hypot(dx, dy) || 1e-3;
          const vt = G * r / (r * r + r0 * r0) / 3.2, vr = -Q / (r + .12 * m) / 3.2;
          const ux = dx / r, uy = dy / r;
          const vx = ux * vr - uy * vt, vy = uy * vr + ux * vt;
          p.x += vx * h; p.y += vy * h;
          p.turn += vt * h / r;
        }
        p.age += dt;
        if (Math.hypot(p.x - cx, p.y - cy) < drain) {
          drained++;
          if (follow === p) { msg = `That drop circled ${(p.turn / U.TAU).toFixed(1)} times in ${p.age.toFixed(1)} seconds, then it was gone. The whirlpool is still here.`; follow = null; U.$('#whirlFollow').disabled = false; }
          spawn(p, W, H, false);
          continue;
        }
        if (p.age > oldest) oldest = p.age;
        const sp = Math.hypot(p.x - p.px, p.y - p.py);
        ctx.strokeStyle = `rgba(127,216,255,${U.clamp(.25 + sp * .25, .25, .85)})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (U.reduce) { ctx.fillStyle = 'rgba(127,216,255,.6)'; ctx.fillRect(p.x, p.y, 1.5, 1.5); }
      }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, drain * 2.4);
      g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, drain * 2.4, 0, U.TAU); ctx.fill();
      if (follow) {
        follow.trail = follow.trail || []; follow.trail.push([follow.x, follow.y]);
        ctx.strokeStyle = 'rgba(255,243,214,.8)'; ctx.lineWidth = 2; ctx.beginPath();
        follow.trail.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
        ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(follow.x, follow.y, 5, 0, U.TAU); ctx.fill();
      }
      readAcc += dt;
      if (readAcc > .25 || dt === 0) {
        readAcc = 0;
        U.$('#whirlRead').innerHTML = `<table>
          <tr><td class="k">Drops that have passed through</td><td class="hi">${U.fmt(drained)}</td></tr>
          <tr><td class="k">Longest any drop has stayed</td><td>${oldest.toFixed(0)} s</td></tr></table>
          ${follow ? `<p class="k" style="margin:.5em 0 0">Following one drop: ${(follow.turn / U.TAU).toFixed(1)} turns, ${follow.age.toFixed(1)} s so far.</p>` : msg ? `<p style="margin:.5em 0 0">${msg}</p>` : ''}`;
      }
    }
  });
  U.$('#whirlFollow').addEventListener('click', () => {
    const cx = S.W / 2, cy = S.H / 2;
    let best = null, bd = -1;
    for (const p of P) { const d = Math.hypot(p.x - cx, p.y - cy); if (p.age < 1.5 && d > bd) { bd = d; best = p; } }
    if (!best) best = P[0];
    best.trail = []; best.turn = 0; best.age = 0; follow = best; msg = '';
    U.$('#whirlFollow').disabled = true;
  });
})();

/* ---------- 12. Looking for the thinker ---------- */
(function () {
  const WORDS = ['did I lock the door', 'what time is it', 'I should text them back', 'this is beautiful', 'am I doing this right', 'that song again', 'I am hungry', 'what did she mean by that', 'remember to breathe', 'who is thinking this', 'tomorrow', 'I am the one who', 'is this the point', 'my shoulders are tight', 'that was years ago', 'what if', 'I love them', 'not enough time', 'listen', 'where was I', 'I should be better at this', 'what is that sound', 'later', 'me', 'mine', 'I get it now', 'no, wait', 'it is so quiet', 'what comes next', 'I'];
  let T = [], state = 'thinking', acc = 0, lens = null, look = 0, open = 0, wi = 0;
  const btn = U.$('#thinkBtn'), hint = U.$('#thinkHint');
  function add(W, H) {
    const t = WORDS[wi++ % WORDS.length];
    let x = 0, y = 0;
    for (let k = 0; k < 14; k++) {
      x = 24 + Math.random() * Math.max(10, W - 48 - t.length * 11); y = 50 + Math.random() * (H - 100);
      if (!T.some(o => Math.abs(o.y - y) < 40 && x < o.x + (o.w || 200) + 20 && x + t.length * 11 > o.x - 20)) break;
    }
    T.push({ t, x, y, vx: (Math.random() - .5) * 10, vy: -4 - Math.random() * 6, age: 0, life: 5 + Math.random() * 3, dis: 0, size: 18 + Math.random() * 10 });
  }
  const S = U.scene('thinker', {
    init(s) { for (let i = 0; i < 6; i++) { add(s.W, s.H); T[i].age = i * .8; } },
    frame(s, dt) {
      const { ctx, W, H } = s;
      acc += dt;
      const rate = state === 'open' ? 2.6 : .85;
      if (acc > rate) { acc = 0; if (T.length < 14) add(W, H); }
      if (state === 'looking') {
        look += dt;
        if (!lens || lens.auto) { const tt = s.t * .5; lens = { x: W / 2 + Math.cos(tt) * W * .28, y: H / 2 + Math.sin(tt * 1.3) * H * .25, auto: true }; }
        if (look > 5 && btn.dataset.next !== 'open') { btn.dataset.next = 'open'; btn.textContent = 'Rest in what is left'; hint.textContent = 'Nothing holds still long enough to be one.'; }
      }
      open += ((state === 'open' ? 1 : 0) - open) * Math.min(1, dt * .6 + (dt === 0 ? 1 : 0));
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      if (open > .01) {
        const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * (.3 + .6 * open));
        g.addColorStop(0, `rgba(255,243,214,${.22 * open})`); g.addColorStop(.6, `rgba(180,156,255,${.08 * open})`); g.addColorStop(1, 'rgba(7,6,12,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      T = T.filter(o => o.age < o.life && o.dis < 1);
      for (const o of T) {
        o.age += dt; o.x += o.vx * dt; o.y += o.vy * dt;
        if (lens && state === 'looking' && Math.hypot(o.x + 40 - lens.x, o.y - lens.y) < 90 && !o.dis) o.dis = .001;
        if (o.dis) o.dis += dt * .8;
        const env = Math.min(1, o.age / 1.2, (o.life - o.age) / 1.6) * (1 - o.dis);
        ctx.font = `300 ${o.size}px Newsreader, serif`;
        const base = state === 'open' ? .55 : .9;
        let x = o.x;
        for (let i = 0; i < o.t.length; i++) {
          const ch = o.t[i], w = ctx.measureText(ch).width;
          const sp = o.dis * 60, a = i * 2.39;
          ctx.fillStyle = `rgba(239,233,222,${Math.max(0, env * base)})`;
          ctx.fillText(ch, x + Math.cos(a) * sp, o.y + Math.sin(a) * sp - o.dis * 20);
          x += w;
        }
        o.w = x - o.x;
      }
      if (state === 'looking' && lens) {
        ctx.strokeStyle = 'rgba(127,216,255,.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(lens.x, lens.y, 90, 0, U.TAU); ctx.stroke();
        ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(look > 5 ? 'no one here' : 'looking…', lens.x, lens.y);
      }
      if (state === 'open') {
        ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(W / 2, H / 2, 2.6, 0, U.TAU); ctx.fill();
      }
    }
  });
  const cv = S.cv;
  cv.addEventListener('pointermove', e => { if (state === 'looking' && e.pointerType === 'mouse') { const p = S.pt(e); lens = { x: p.x, y: p.y, auto: false }; } });
  cv.addEventListener('pointerleave', () => { if (lens) lens.auto = true; });
  cv.addEventListener('click', e => {
    const p = S.pt(e);
    for (const o of T) if (p.x > o.x - 10 && p.x < o.x + (o.w || 100) + 10 && Math.abs(p.y - o.y) < o.size) { o.dis = o.dis || .001; hint.textContent = 'It was gone before you could hold it.'; }
  });
  btn.addEventListener('click', () => {
    if (state === 'thinking') { state = 'looking'; look = 0; lens = null; btn.textContent = 'Still looking…'; btn.dataset.next = ''; hint.textContent = 'Move over the thoughts, looking for the one behind them.'; }
    else if (state === 'looking') { if (btn.dataset.next === 'open') { state = 'open'; btn.textContent = 'Back to thinking'; hint.textContent = 'Thoughts still come and go. They appear in it.'; } }
    else { state = 'thinking'; btn.textContent = 'Look for the thinker'; hint.textContent = 'Try to catch a thought. Tap one.'; }
  });
})();

/* ---------- 13. Wheeler: the U, the delayed choice, the linked pair ---------- */
(function () {
  let tab = 'u', ut = 0;
  let bsIn = true, ph = null, tally = { in: [0, 0], out: [0, 0] }, delayed = 0, autoFire = false, flash = 0;
  let ep = { a: 0, b: 0, n: 0, agree: 0, fly: null, last: null };
  const show = t => {
    tab = t; U.$$('[data-wh]').forEach(b => b.classList.toggle('on', b.dataset.wh === t));
    U.$('#whU').hidden = t !== 'u'; U.$('#whDC').hidden = t !== 'dc'; U.$('#whEP').hidden = t !== 'ep';
    if (t === 'u') ut = 0;
    readDC(); readEP();
  };
  function readDC() {
    const f = (a) => `${a[0]} at D1 · ${a[1]} at D2`;
    U.$('#dcRead').innerHTML = `<table>
      <tr><td class="k">Splitter in (looking at the wave)</td><td>${f(tally.in)}</td></tr>
      <tr><td class="k">Splitter out (asking which path)</td><td>${f(tally.out)}</td></tr>
      <tr><td class="k">Choices made after the photon left</td><td class="hi">${delayed}</td></tr></table>`;
  }
  function readEP() {
    const d = (ep.a - ep.b) * Math.PI / 180, pred = Math.cos(d) ** 2;
    U.$('#epAN').textContent = ep.a + '°'; U.$('#epBN').textContent = ep.b + '°';
    U.$('#epRead').innerHTML = `<table>
      <tr><td class="k">Pairs measured</td><td>${U.fmt(ep.n)}</td></tr>
      <tr><td class="k">Answers agreed</td><td class="hi">${ep.n ? (ep.agree / ep.n * 100).toFixed(1) + '%' : '·'}</td></tr>
      <tr><td class="k">Quantum prediction, cos² of the angle between</td><td class="c">${(pred * 100).toFixed(1)}%</td></tr></table>`;
  }
  function measure() {
    const d = (ep.a - ep.b) * Math.PI / 180;
    const l = Math.random() < .5 ? 1 : -1, same = Math.random() < Math.cos(d) ** 2;
    ep.n++; if (same) ep.agree++;
    return [l, same ? l : -l];
  }
  function drawU(ctx, W, H, dt) {
    ut += dt; if (U.reduce) ut = 20;
    const g = U.clamp(ut / 6, 0, 1), cx = W / 2, Rx = Math.min(W * .32, H * .45), Ry = H * .5, y0 = H * .22;
    const pt = s => [cx - Rx * Math.cos(Math.PI * s), y0 + Ry * Math.sin(Math.PI * s)];
    for (let i = 0; i <= 300 * g; i++) {
      const s = i / 300, [x, y] = pt(s), w = 1.5 + 22 * s;
      const hot = 1 - s;
      ctx.fillStyle = `rgba(${Math.round(255 - 128 * s)},${Math.round(200 + 16 * s)},${Math.round(140 + 115 * s)},${.18 + .1 * hot})`;
      ctx.beginPath(); ctx.arc(x, y, w / 2, 0, U.TAU); ctx.fill();
    }
    const [sx, sy] = pt(0); ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(sx, sy, 3, 0, U.TAU); ctx.fill();
    ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.fillStyle = U.C.mute; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText('the beginning', sx, sy - 12);
    if (g >= 1) {
      const [ex, ey] = pt(1), o = U.clamp((ut - 6.2) / 1.2, 0, 1), ew = 22;
      ctx.save(); ctx.translate(ex, ey - 22); ctx.rotate(Math.PI * .03);
      ctx.strokeStyle = U.C.star; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(ew, 0); ctx.quadraticCurveTo(0, -ew * .9 * o, -ew, 0); ctx.quadraticCurveTo(0, ew * .9 * o, ew, 0); ctx.stroke();
      if (o > .3) { ctx.fillStyle = U.C.cyan; ctx.beginPath(); ctx.arc(-ew * .3, 0, ew * .32 * o, 0, U.TAU); ctx.fill(); }
      ctx.restore();
      const s2 = U.clamp((ut - 7.4) / 2.2, 0, 1);
      if (s2 > 0) {
        ctx.strokeStyle = 'rgba(127,216,255,.75)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.beginPath();
        const N = 60; for (let i = 0; i <= N * s2; i++) { const t = i / N, x = U.lerp(ex - ew, sx, t), y = U.lerp(ey - 22, sy, t) - Math.sin(Math.PI * t) * H * .14; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = U.C.mute; ctx.textBaseline = 'top'; ctx.fillText('an observer, looking back', ex, ey + 8);
    }
  }
  function drawDC(ctx, W, H, dt) {
    const s = Math.min(W * .62, H * .55), a = W / 2 - s / 2, b = H / 2 + s / 2, c = a + s, d = b - s, e = s * .28;
    const P = { S: [a - e * 1.1, b], B1: [a, b], MR: [c, b], ML: [a, d], B2: [c, d], D1: [c + e, d], D2: [c, d - e] };
    if (autoFire && !ph) fire();
    if (ph) {
      ph.s += dt * .38;
      if (ph.s > 0.02 && ph.s < 1 && ph.bs !== bsIn) { delayed++; ph.bs = bsIn; readDC(); }
      if (ph.s >= 1 && ph.det == null) {
        if (bsIn) { ph.det = 0; ph.path = 'both'; tally.in[0]++; }
        else { ph.det = Math.random() < .5 ? 0 : 1; ph.path = ph.det === 0 ? 'B' : 'A'; tally.out[ph.det]++; }
        readDC(); U.audio.bell(ph.det ? 523 : 440, .08);
      }
      if (ph.s > 1.45) { flash = 1; ph = null; }
    }
    flash = Math.max(0, flash - dt);
    const seg = (p, q, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    const arm = 'rgba(239,233,222,.18)';
    seg(P.S, P.B1, arm, 2); seg(P.B1, P.MR, arm, 2); seg(P.MR, P.B2, arm, 2); seg(P.B1, P.ML, arm, 2); seg(P.ML, P.B2, arm, 2); seg(P.B2, P.D1, arm, 2); seg(P.B2, P.D2, arm, 2);
    if (ph && ph.path) {
      const hl = 'rgba(255,243,214,.8)';
      if (ph.path !== 'B') { seg(P.B1, P.MR, hl, 3); seg(P.MR, P.B2, hl, 3); }
      if (ph.path !== 'A') { seg(P.B1, P.ML, hl, 3); seg(P.ML, P.B2, hl, 3); }
    }
    const plate = (p, on) => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-Math.PI / 4); ctx.fillStyle = on ? 'rgba(127,216,255,.55)' : 'rgba(0,0,0,0)'; ctx.strokeStyle = on ? U.C.cyan : 'rgba(127,216,255,.35)'; ctx.setLineDash(on ? [] : [3, 3]); ctx.lineWidth = 1.5; ctx.fillRect(-16, -3, 32, 6); ctx.strokeRect(-16, -3, 32, 6); ctx.restore(); ctx.setLineDash([]); };
    const mirror = p => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-Math.PI / 4); ctx.fillStyle = U.C.mute; ctx.fillRect(-16, -2, 32, 4); ctx.restore(); };
    plate(P.B1, true); plate(P.B2, bsIn); mirror(P.MR); mirror(P.ML);
    const det = (p, i) => { const lit = ph && ph.det === i; ctx.fillStyle = lit ? (i ? U.C.rose : U.C.cyan) : U.C.bg2; ctx.strokeStyle = i ? U.C.rose : U.C.cyan; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, U.TAU); ctx.fill(); ctx.stroke(); };
    det(P.D1, 0); det(P.D2, 1);
    ctx.fillStyle = U.C.ink; ctx.font = '600 13px "Inter Tight", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('D1', P.D1[0] + 20, P.D1[1]); ctx.textAlign = 'center'; ctx.fillText('D2', P.D2[0], P.D2[1] - 24);
    ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif';
    ctx.fillText('source', P.S[0], P.S[1] + 20);
    ctx.fillText(bsIn ? 'second splitter in' : 'second splitter out', P.B2[0] - e * .2, P.B2[1] + 30);
    ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(P.S[0], P.S[1], 5, 0, U.TAU); ctx.fill();
    if (ph) {
      const L = (p, q, t) => [U.lerp(p[0], q[0], t), U.lerp(p[1], q[1], t)];
      const dot = (p, al) => { const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 14); g.addColorStop(0, `rgba(255,243,214,${al})`); g.addColorStop(1, 'rgba(255,243,214,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, U.TAU); ctx.fill(); };
      const s = ph.s;
      if (s < 0) dot(L(P.S, P.B1, s + 1), 1);
      else if (s < 1) {
        if (s < .5) { dot(L(P.B1, P.MR, s * 2), .6); dot(L(P.B1, P.ML, s * 2), .6); }
        else { dot(L(P.MR, P.B2, s * 2 - 1), .6); dot(L(P.ML, P.B2, s * 2 - 1), .6); }
        ctx.fillStyle = U.C.mute; ctx.textAlign = 'center'; ctx.fillText('both ways at once', (a + c) / 2, (b + d) / 2);
      } else if (s < 1.45) dot(L(P.B2, ph.det ? P.D2 : P.D1, Math.min(1, (s - 1) / .4)), 1);
    }
  }
  function fire() { if (ph) return; ph = { s: -1, bs: bsIn, det: null, path: null }; }
  function drawEP(ctx, W, H, dt) {
    const cx = W / 2, cy = H / 2, L = Math.min(W * .38, 280);
    if (ep.fly) { ep.fly.t += dt * .9; if (ep.fly.t >= 1 && !ep.fly.res) { ep.fly.res = measure(); ep.last = ep.fly.res; readEP(); } if (ep.fly.t > 1.6) ep.fly = null; }
    ctx.strokeStyle = 'rgba(239,233,222,.15)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - L, cy); ctx.lineTo(cx + L, cy); ctx.stroke();
    ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, U.TAU); ctx.fill();
    const dets = [[cx - L, ep.a, 0], [cx + L, ep.b, 1]];
    dets.forEach(([x, ang, i]) => {
      const res = ep.last ? ep.last[i] : 0;
      ctx.fillStyle = res > 0 ? 'rgba(127,216,255,.85)' : res < 0 ? 'rgba(255,122,156,.85)' : U.C.bg2;
      ctx.strokeStyle = U.C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, cy, 34, 0, U.TAU); ctx.fill(); ctx.stroke();
      const r = ang * Math.PI / 180; ctx.strokeStyle = U.C.ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x - Math.sin(r) * 26, cy - Math.cos(r) * 26); ctx.lineTo(x + Math.sin(r) * 26, cy + Math.cos(r) * 26); ctx.stroke();
      ctx.fillStyle = U.C.ink; ctx.font = '600 14px "Inter Tight", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(res > 0 ? 'yes' : res < 0 ? 'no' : '', x, cy + 44);
      ctx.fillStyle = U.C.mute; ctx.font = '500 13px "Inter Tight", sans-serif';
      ctx.fillText(i ? 'far away, right' : 'far away, left', x, cy - 58);
    });
    if (ep.fly && ep.fly.t < 1) {
      const x = L * ep.fly.t;
      [cx - x, cx + x].forEach(px => { ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(px, cy, 5, 0, U.TAU); ctx.fill(); });
      ctx.strokeStyle = 'rgba(180,156,255,.5)'; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(cx - x, cy); ctx.quadraticCurveTo(cx, cy - 40, cx + x, cy); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  U.scene('wheeler', {
    frame(s, dt) {
      const { ctx, W, H } = s;
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      if (tab === 'u') drawU(ctx, W, H, dt); else if (tab === 'dc') drawDC(ctx, W, H, dt); else drawEP(ctx, W, H, dt);
    }
  }).forceMotion = true;
  U.$$('[data-wh]').forEach(b => b.addEventListener('click', () => show(b.dataset.wh)));
  U.$('#dcFire').addEventListener('click', fire);
  U.$('#dcBS').addEventListener('click', e => { bsIn = !bsIn; e.target.textContent = `Second splitter: ${bsIn ? 'in' : 'out'}`; e.target.setAttribute('aria-pressed', bsIn); });
  U.$('#dcAuto').addEventListener('change', e => { autoFire = e.target.checked; });
  U.$('#epA').addEventListener('input', e => { ep.a = +e.target.value; ep.n = 0; ep.agree = 0; ep.last = null; readEP(); });
  U.$('#epB').addEventListener('input', e => { ep.b = +e.target.value; ep.n = 0; ep.agree = 0; ep.last = null; readEP(); });
  U.$('#epFire').addEventListener('click', () => { if (!ep.fly) ep.fly = { t: 0 }; });
  U.$('#epMany').addEventListener('click', () => { for (let i = 0; i < 500; i++) ep.last = measure(); readEP(); });
  readDC(); readEP();
})();

/* ---------- 14. It is here ---------- */
(function () {
  let beta = 0, auto = true, at = 0, hold = 0, holding = false;
  const inp = U.$('#hereB'), stars = [];
  for (let i = 0; i < 700; i++) stars.push({ r: Math.pow(10, -1.6 + U.rand() * 5.6), a: U.rand() * U.TAU, s: .5 + U.rand() * 1.4, h: U.rand() });
  const veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:15;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,250,235,.95),rgba(255,243,214,.55) 40%,rgba(180,156,255,.25) 75%,rgba(7,6,12,0) 100%)';
  document.body.appendChild(veil);
  const map = (r, c) => 2 * r / ((1 - c) * r * r + (1 + c));
  U.scene('here', {
    frame(s, dt) {
      if (auto) { at += dt; const p = (at % 30) / 30; beta = p < .1 ? 0 : p < .55 ? U.ease((p - .1) / .45) * 180 : p < .85 ? 180 : 180 - U.ease((p - .85) / .15) * 180; inp.value = Math.round(beta); }
      U.$('#hereN').textContent = Math.round(beta) + '°';
      hold += ((holding ? 1 : 0) - hold) * Math.min(1, dt * (holding ? .7 : 1.6));
      veil.style.opacity = (hold * .92).toFixed(3);
      const { ctx, W, H } = s, cx = W / 2, cy = H / 2, S = Math.min(W, H) * .36;
      const b = beta * Math.PI / 180, c = Math.cos(b), sb = Math.sin(b);
      ctx.fillStyle = U.C.bg; ctx.fillRect(0, 0, W, H);
      /* every direction stays where it was */
      ctx.strokeStyle = 'rgba(179,170,194,.13)'; ctx.lineWidth = 1;
      for (let i = 0; i < 12; i++) { const a = i * U.TAU / 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W); ctx.stroke(); }
      [.25, .5, 1, 2, 4, 8].forEach(r => { const rr = map(r, c) * S; if (rr > 2 && rr < W * 2) { ctx.strokeStyle = r === 1 ? 'rgba(127,216,255,.35)' : 'rgba(179,170,194,.16)'; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, U.TAU); ctx.stroke(); } });
      for (const st of stars) {
        const rr = map(st.r, c) * S; const x = cx + Math.cos(st.a) * rr, y = cy + Math.sin(st.a) * rr;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const x4 = (st.r * st.r - 1) / (st.r * st.r + 1), x3 = -x4 * sb / (1 - x4 * c + 1e-9);
        const front = x3 >= 0;
        ctx.fillStyle = front ? `rgba(255,243,214,${.5 + .4 * st.h})` : `rgba(127,216,255,${.45 + .4 * st.h})`;
        ctx.beginPath(); ctx.arc(x, y, st.s, 0, U.TAU); ctx.fill();
      }
      const k = (1 - c) / 2;
      const gr = 14 + 50 * k + hold * Math.max(W, H);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
      g.addColorStop(0, `rgba(255,250,235,${.5 + .5 * k})`); g.addColorStop(1, 'rgba(255,243,214,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, gr, 0, U.TAU); ctx.fill();
      ctx.fillStyle = U.C.star; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, U.TAU); ctx.fill();
      ctx.font = '500 13px "Inter Tight", sans-serif'; ctx.fillStyle = U.C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(beta > 170 ? 'everything infinitely far away is here' : 'here', cx, cy + 18 + 30 * k);
      ctx.fillStyle = U.C.mute; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('gold: in front of you · blue: behind', 16, H - 16);
    }
  });
  inp.addEventListener('input', () => { auto = false; beta = +inp.value; });
  const hb = U.$('#holdBtn');
  hb.addEventListener('pointerdown', e => { holding = true; hb.setPointerCapture(e.pointerId); hb.textContent = 'No edge'; U.audio.bell(196, .14); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => hb.addEventListener(n, () => { holding = false; hb.textContent = 'Press and hold the point'; }));
  hb.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holding = true; } });
  hb.addEventListener('keyup', () => { holding = false; });
  U.$('#againTop').addEventListener('click', () => { U.audio.bell(392, .3); document.getElementById('point').scrollIntoView({ behavior: U.reduce ? 'auto' : 'smooth' }); });
})();

/* ---------- the narration, kept whole ---------- */
(function () {
  const T = [
    'This is a point. It has no size, so there is no telling how far away it is.',
    'Send it all the way around and it comes back to where it started. A loop is the oldest machine. There is only one instruction. Again.',
    'Track it between polygons doubling their sides and it gives up pi, digit by digit. Archimedes stopped at 96 sides around 250 BC. These keep going. At 786,432 sides, the two fences are 25 trillionths apart.',
    'From above, a loop goes nowhere. From the side, it never passes the same moment twice. Seen edge on, it is a wave. A wave is only a loop unrolled through time.',
    'Stack circles on circles, each one turning faster, and their shadows add up to almost any shape you like. 41 circles, every one of them a loop. Together they draw the symbol for forever.',
    'Two loops running at once. When their speeds form a simple ratio, the curve closes and it traces that same path forever. Detune one loop by a hair and the curve never quite closes. It keeps drawing forever, and it never draws the same line twice.',
    'To a computer, a loop is a single jump backward. It can make that jump billions of times a second and never tire. In 1936, Alan Turing proved no program can always tell if a loop will finish or run forever. Some loops can only be understood by running them.',
    'Take a number. Even, halve it. Odd, triple it and add one. Start at 27 and it climbs as high as 9,232, then falls into a loop it can never leave. 4, 2, 1, 4, 2, 1. Every number ever checked, past 295 quintillion of them, ends in that same loop. No one has ever proved that every number must.',
    'Now feed a number back into itself, again and again. For some values of c, the loop settles into a cycle. For others, it runs away to infinity. Color every c by how long its loop takes to escape, and the loops that never escape draw this. Its edge never runs out of detail. Spirals made of spirals made of smaller spirals, each one drawn by the same one-line loop. 12 million times deeper, the loop finds a copy of itself.',
    'A loop that runs away runs off toward infinity. But where is that? Stand a sphere on the plane, a light at its top. Walk along a line and its shadow climbs the sphere toward the light. Walk forever in either direction and you arrive at the same point. Wrap the whole plane around the sphere and every straight line closes into a circle. They all pass through one extra point at the top, the point at infinity. Every loop that escapes the set climbs to that same point. And infinity is a loop of its own. Square it, add c, and you are back at infinity.',
    'One dimension up, space and its point at infinity make a sphere too. In 1931, Heinz Hopf filled it entirely with circles. No two of them touch, yet every one is linked with every other exactly once. One of them runs through the point at infinity, so from here it looks like a straight line. Turn the sphere through the fourth dimension and each circle takes its turn as the line. Einstein\'s first universe had this shape, finite with no edge anywhere. And Roger Penrose found the same twisting circles in rays of light. Nothing here exists on its own. Every loop is threaded through all the others.',
    'Penrose drew all of time on one page. Forever is just the top edge. Count time by light\'s reach and we are three quarters of the way to forever. He proposes that forever\'s edge is the next eon\'s big bang. Follow the eons back down and there may be no first floor at all.',
    'An eon is ending, the one before ours. One by one, the last stars go dark. Then black holes rule, until they too evaporate into light. What remains is light, only light. A photon has no mass, so it carries no clock. With no clocks and no rulers left, the vast and the tiny become the same shape. Every ending is a beginning rescaled.',
    'Bang. Space doubles in size some 90 times in a blink. Quantum jitters are stretched into the seeds of every galaxy. In the first three minutes, hydrogen and helium are forged. 380,000 years: the fog lifts and light flies free. Some think they see faint rings in it, possibly echoes of black holes from the eon before. The dark ages. Then gravity begins to gather. About 200 million years in, the first stars ignite. Galaxies string themselves along filaments of dark matter. Hundreds of billions of galaxies in a web.',
    'And inside your head, a billion billion billion times smaller, similar patterns emerge. Matter arranged carefully enough begins to look back. In you, the universe opens an eye.',
    'Space and time are one fabric. Matter and energy are one substance. Matter and mind, perhaps one thing seen from outside and from within. Space, time, matter, mind.',
    'A whirlpool looks like a thing, but not one drop of water stays in it. It is a loop. The water runs through, a process, not a substance. So is a flame, a wave, a living cell, a galaxy.',
    'Look for the one who thinks and you find thoughts arising and passing. Look behind them for a thinker and nothing holds still long enough to be one. What is left is not nothing. It is open, aware, and everything appears in it. The point is like that too. Everything passes through it. It is not a thing in the world. It is where the loop closes.',
    'John Wheeler drew the whole universe as a letter U. It starts small, grows, and at the far end, an eye looks back at its start. Until it is measured, quantum theory gives the light no single path, only both at once. Choose how to look after the light has set out, and you choose which history it shows. Two particles that met once stay linked. Measure both, however far apart, and their answers agree. No phenomenon is a phenomenon, Wheeler said, until it is an observed phenomenon.',
    'Then the universe does not just hold observers. Through them, it looks back at itself. Seeing and what is seen arise together. Neither comes first. A loop that sees itself. That is what this film has been drawing all along.',
    'Everything in this film that went on forever came back. A circle through its first point. A line through infinity. A universe through its own end. A mind through itself.',
    'Now turn all of space through the fourth dimension. Everything infinitely far away, in every direction, is one point there. Keep turning and that point comes to where you are. Here, every direction stays where it was. Your sky cannot tell inside from outside.',
    'Our eon will end as the last one did, in light that does not age. At the start, there was a point, and no telling how far away it was. It was never far away. It is here. From outside, a point has no size. From inside, it has no edge.',
    'You are not a small thing inside an endless universe. You are the point where it comes back to itself.'
  ];
  const box = U.$('#transcript');
  T.forEach(t => { const p = document.createElement('p'); p.textContent = t; box.appendChild(p); });
})();
