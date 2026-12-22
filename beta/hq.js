(() => {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const N = (v) => (+v || 0).toLocaleString(), TZ = 'America/Edmonton', D = () => window.__gtHQd || {};
  const ago = (t) => { if (!t) return 'never'; const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? ' day ago' : ' days ago'); };
  const dayKey = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA', { timeZone: TZ });
  const did = (a) => String(a || '').replace(/ (of|for)$/, '');
  const dl = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString([], o || { month: 'short', day: 'numeric' });
  const still = () => D().still || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function days(u) {
    const per = {}; (u.days || []).forEach((x) => { per[x.day] = x; }); const out = [];
    for (let i = 29; i >= 0; i--) { const k = dayKey(i); if (u.since && k < u.since) continue; const x = per[k] || {}; out.push({ day: k, n: +x.n || 0, a: +x.a || 0, app: +x.app || 0, web: +x.web || 0, ph: +x.ph || 0, beta: +x.beta || 0 }); }
    return out;
  }
  function goals() {
    const u = D().use || {}, best = Math.max(0, ...(u.days || []).map((x) => +x.n || 0)), ac = (D().acc || []).length, L = [];
    [5, 10, 25, 50, 100, 250].forEach((n) => L.push([n + ' in a day', best, n]));
    [25, 50, 100, 250, 500, 1000].forEach((n) => L.push([N(n) + ' in 30 days', +u.month || 0, n]));
    [10, 25, 50, 100, 250].forEach((n) => L.push([n + ' accounts', ac, n]));
    return L.map(([n, v, g]) => ({ n, v, g, got: v >= g }));
  }

  const LOOK = {
    bray: { top: '#c22f33', hood: '#a3242b', hair: '#9a7449', skin: '#f0c8a4', style: 'nape', beard: '#b4682a', acc: 'backcap', eye: '#4c7fa8', chair: '#24242d' },
    manta: { top: '#1c93d0', hair: '#5d3f25', skin: '#efc19b', style: 'short', acc: 'cap', capc: '#2456dc', eye: '#5a7a3c' },
    reception: { top: '#d9549f', hair: '#7a4222', skin: '#f0c09a', style: 'long', acc: 'headset', eye: '#4d8a5c' },
    dj: { top: '#7c5cf0', hair: '#3a2519', skin: '#e2a87e', style: 'spiky', acc: 'headphones' },
    clerk: { top: '#3b78d8', hair: '#d6a955', skin: '#eab78f', style: 'bun', acc: 'glasses', eye: '#4c7fa8' },
    guard: { top: '#34548f', hair: '#1d1a22', skin: '#a8714a', style: 'short', acc: 'cap', capc: '#243a6b' },
    reporter: { top: '#c8324f', hair: '#8a4f24', skin: '#f0c7a5', style: 'bob', acc: 'glasses', eye: '#5a7a3c' },
    courier: { top: '#e0701c', hair: '#4a3222', skin: '#c68b5e', style: 'curly', acc: '' },
    analyst: { top: '#1f9d72', hair: '#2a2730', skin: '#f0cba8', style: 'short', acc: 'tie' },
    scout: { top: '#b5842a', hair: '#33211a', skin: '#b67a52', style: 'short', acc: 'beanie' },
    engineer: { top: '#6a7c96', hair: '#4a3020', skin: '#935f3e', style: 'short', acc: 'hardhat', beard: '#3a261a' },
  };
  const PR = { top: ['#2f6fdb', '#7c4fe0', '#c2417f', '#14877c', '#cf5f1a', '#6a8f28', '#1787a3', '#b0681c', '#8a45c9', '#b32c4d', '#5a6d8a'], hair: ['#33211a', '#5a3a26', '#8a6a45', '#c9a35c', '#25222b', '#7a4a24', '#a85a28'], skin: ['#f0cdb0', '#efc19b', '#e2a87e', '#c68b5e', '#a8714a', '#8d5a3b'], style: ['short', 'long', 'spiky', 'bob', 'curly', 'bun', 'crop', 'pony'], acc: ['', '', 'glasses', '', 'headset', '', 'beanie', ''], eye: ['#4a3020', '#4c7fa8', '#5a7a3c', '#4a3020'] };
  const look = (id) => { if (LOOK[id]) return LOOK[id]; let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const p = (a, k) => { let q = Math.imul(h ^ (k * 0x9e3779b1), 0x85ebca6b); q = Math.imul(q ^ (q >>> 13), 0xc2b2ae35); return a[((q ^ (q >>> 16)) >>> 0) % a.length]; }; const L = { top: p(PR.top, 0), hair: p(PR.hair, 5), skin: p(PR.skin, 9), style: p(PR.style, 13), acc: p(PR.acc, 17), eye: p(PR.eye, 21), hatc: p(['#2f9e63', '#c2413f', '#3f6fd0', '#d08a2a', '#7a56c8'], 25) }; if (/short|crop/.test(L.style) && p([1, 0, 0], 29)) L.beard = L.hair; return (LOOK[id] = L); };
  const mix = (a, b, k) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const dk = (c, k) => mix(c, '#000000', k), lt = (c, k) => mix(c, '#ffffff', k);
  const RAMP = {}, ramp = (c) => RAMP[c] || (RAMP[c] = [mix(c, '#1a0b2e', 0.58), mix(c, '#2a1240', 0.32), c, mix(c, '#ffe6b0', 0.2), mix(c, '#fff3d6', 0.44)]);
  const vgrad = (g, y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; const a = Math.round(x), b = Math.round(y); g.fillRect(a, b, Math.max(1, Math.round(x + w) - a), Math.max(1, Math.round(y + h) - b)); };
  const rr = (g, x, y, w, h, r, c) => { const a = Math.round(x), b = Math.round(y), W1 = Math.max(1, Math.round(x + w) - a), H1 = Math.max(1, Math.round(y + h) - b), q = Math.min(Math.round(r), W1 >> 1, H1 >> 1); g.fillStyle = c; for (let i = 0; i < q; i++) { const k = Math.round(q - Math.sqrt(q * q - (q - i - 0.5) ** 2)); g.fillRect(a + k, b + i, W1 - 2 * k, 1); g.fillRect(a + k, b + H1 - 1 - i, W1 - 2 * k, 1); } if (H1 > 2 * q) g.fillRect(a, b + q, W1, H1 - 2 * q); };
  const el = (g, x, y, a, b, c) => { g.fillStyle = c; for (let i = Math.floor(y - b); i <= y + b; i++) { const d = (i + 0.5 - y) / b; if (Math.abs(d) >= 1) continue; const h = a * Math.sqrt(1 - d * d), l = Math.round(x - h), r = Math.round(x + h); if (r > l) g.fillRect(l, i, r - l, 1); } };
  const pic = (g, x, y, rows, pal) => rows.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (pal[s[i]]) { g.fillStyle = pal[s[i]]; g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } });

  const PW = 64, PH = 96, OX = 32, OY = 66;
  const sheet = () => new Array(PW * PH).fill(0);
  const put = (S, x, y, c) => { const i = x + OX, j = y + OY; if (i >= 0 && j >= 0 && i < PW && j < PH) S[j * PW + i] = c; };
  const tone = (R, q) => R[q < -0.72 ? 4 : q < -0.22 ? 3 : q < 0.42 ? 2 : q < 0.86 ? 1 : 0];
  function solid(S, y0, rows, c, b, kx, ky) {
    const R = ramp(c), n = rows.length; rows.forEach((w, j) => { const l = w.length ? w[0] : -w, r = w.length ? w[1] : w - 1, m = (l + r + 1) / 2, h = Math.max(1, (r - l + 1) / 2); for (let x = l; x <= r; x++) put(S, x, y0 + j, tone(R, (kx || 0.62) * (x + 0.5 - m) / h + (ky || 0.5) * ((j + 0.5) / n * 2 - 1) + (b || 0))); });
  }
  function limb(S, pts, r, c, b) {
    const R = ramp(c), o = b || 0; for (const [q, d, t] of [[r, 0, 1], [r - 0.9, -0.5, 2], [r - 2, -1, 3]]) { if (q <= 0) continue; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) || 1; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n + d, y = ay + (by - ay) * k / n + d; for (let v = Math.floor(y - q); v <= y + q; v++) for (let u = Math.floor(x - q); u <= x + q; u++) if ((u - x) ** 2 + (v - y) ** 2 <= q * q) put(S, u, v, R[Math.max(0, t + o)]); } } }
  }
  const lay = (D1, S, c) => {
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const k = j * PW + i; if (S[k]) D1[k] = S[k]; else if (c && ((i && S[k - 1]) || (i < PW - 1 && S[k + 1]) || (j && S[k - PW]) || (j < PH - 1 && S[k + PW]))) D1[k] = c; }
  };
  const INK = (c) => mix(c, '#120a1e', 0.78);
  const FEM = /long|bob|bun|pony/, HAT = /cap|beanie|hardhat/;
  const FACE = [6, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 8, 7, 6, 5, 3];

  function backHair(D1, L, dy) {
    const S = sheet(), s = L.style, R = ramp(L.hair), y = -48 + dy;
    if (s === 'long') solid(S, y, [10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 14, 13, 13, 12], L.hair, 0.42);
    else if (s === 'bob') solid(S, y, [10, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 12, 12, 11, 9], L.hair, 0.42);
    else if (s === 'nape') solid(S, y, [10, 11, 11, 11, 11, 11, 12, 12, 11, 11, 12, 12, 12, 11, 11, 12, 12, 11, 10, 9, 8], L.hair, 0.3);
    else if (s === 'pony') { limb(S, [[15, -38 + dy], [14, -31 + dy], [11, -27 + dy]], 2.4, L.hair); limb(S, [[7, -51 + dy], [13, -47 + dy], [15, -37 + dy]], 3.6, L.hair); }
    else if (s === 'bun') { for (let v = -5; v <= 5; v++) { const w = Math.round(Math.sqrt(30 - v * v)); for (let u = -w; u < w; u++) put(S, u, v - 57 + dy, tone(R, (u + v) / 8)); } put(S, -3, -56 + dy, R[1]); put(S, -2, -55 + dy, R[1]); put(S, 1, -57 + dy, R[1]); put(S, 2, -56 + dy, R[1]); }
    else return;
    if (/long|bob|nape/.test(s)) for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) if (S[j * PW + i] && (i + (j >> 3)) % 4 === 0) S[j * PW + i] = R[0];
    lay(D1, S, INK(L.hair));
  }

  function headArt(D1, L, o, dy) {
    const K = ramp(L.skin), H = ramp(L.hair), s = L.style, fem = FEM.test(s), hat = HAT.test(L.acc), P = (S, x, y, c) => put(S, x, y + dy, c), S = sheet();
    if (!/long|bob|nape/.test(s)) for (const x of [-11, -10, 9, 10]) for (let y = -41; y <= -37; y++) if (!((x === -11 || x === 10) && (y === -41 || y === -37))) P(S, x, y, x === -10 || x === 9 ? K[1] : K[2]);
    solid(S, -49 + dy, fem ? FACE.map((w, i) => (i > 14 ? Math.max(2, w - 1) : w)) : FACE, L.skin, -0.12);
    if (!L.beard) for (const x of [-7, -6, 5, 6]) P(S, x, -37, mix(L.skin, '#e2584e', 0.28));
    P(S, -1, -39, K[3]); P(S, -1, -38, K[4]); P(S, 0, -39, K[1]); P(S, 0, -38, K[1]); P(S, 1, -37, K[1]); P(S, -1, -37, K[3]); P(S, 0, -37, K[2]); P(S, -1, -36, K[1]); P(S, 0, -36, K[1]);
    const ink = '#22141f', e = L.eye || '#4a3020';
    for (const x of [-7, 3]) {
      if (o.blink) { for (let i = 0; i < 4; i++) { P(S, x + i, -41, K[1]); P(S, x + i, -40, ink); } }
      else {
        for (let i = 0; i < 4; i++) { P(S, x + i, -42, ink); P(S, x + i, -41, '#f6f1ee'); P(S, x + i, -40, '#d9d3dc'); }
        for (const i of [1, 2]) { const q = x + i; P(S, q, -41, i === 1 ? '#17111b' : dk(e, 0.25)); P(S, q, -40, i === 1 ? dk(e, 0.35) : e); }
        if (o.alert) for (let i = 0; i < 4; i++) { P(S, x + i, -43, ink); P(S, x + i, -42, '#f6f1ee'); }
        for (const i of [1, 2]) P(S, x + i, -39, K[1]);
      }
      if (fem && !o.blink) P(S, x < 0 ? x - 1 : x + 4, -42, ink);
      const b = L.beard ? ramp(L.beard)[1] : H[1], by = o.alert ? -46 : -45; for (let i = 0; i < 5; i++) P(S, x + i - (x < 0 ? 1 : 0), by + ((x < 0 ? i === 0 : i === 4) ? 1 : 0), b);
      if (!fem) for (let i = 1; i < 4; i++) P(S, x + i - (x < 0 ? 1 : 0), by + 1, b);
    }
    if (L.beard) {
      const B = ramp(L.beard), top = [-34, -35, -35, -35, -34, -34, -35, -37, -39];
      for (let x = -9; x < 9; x++) { const a = x < 0 ? -x - 1 : x, bot = [-27, -27, -27, -28, -28, -29, -30, -31, -34][a]; for (let y = top[a]; y <= bot; y++) { const q = (x + 0.5) / 9 * 0.6 + (y + 32) / 6 * 0.55; let c = tone(B, q - (a < 4 && y > -32 ? 0.45 : 0)); if ((x * 3 + y * 5) % 7 === 0) c = B[1]; P(S, x, y, c); } }
      for (let x = -4; x < 4; x++) P(S, x, -35, B[3]); P(S, -1, -35, B[2]); P(S, 0, -35, B[2]);
      if (o.alert) for (let x = -2; x < 2; x++) { P(S, x, -33, '#4a1520'); P(S, x, -32, '#4a1520'); } else { for (let x = -3; x < 3; x++) P(S, x, x === -3 || x === 2 ? -34 : -33, '#6e2826'); for (let x = -2; x < 2; x++) P(S, x, -32, '#c9786a'); }
    } else if (o.alert) { for (let x = -2; x < 2; x++) for (let y = -34; y < -31; y++) P(S, x, y, y === -34 ? '#f6f1ee' : '#5a1a26'); }
    else if (fem) { for (let x = -2; x < 2; x++) { P(S, x, -33, '#a83a4c'); } P(S, -1, -32, '#d96a78'); P(S, 0, -32, '#d96a78'); P(S, -3, -34, '#b85a62'); P(S, 2, -34, '#b85a62'); }
    else { for (let x = -3; x < 3; x++) P(S, x, -33, mix(L.skin, '#5a1a26', 0.62)); P(S, -4, -34, mix(L.skin, '#5a1a26', 0.5)); P(S, 3, -34, mix(L.skin, '#5a1a26', 0.5)); P(S, -1, -31, K[1]); P(S, 0, -31, K[1]); }
    lay(D1, S, INK(L.skin));

    const F = sheet(), wide = s === 'curly' ? 13 : 11;
    for (let x = -wide; x < wide; x++) {
      const a = Math.abs(x + 0.5), u = (x + 0.5) / (wide + 0.2); let t = Math.round(-43 - 11.5 * Math.sqrt(1 - u * u)), b;
      if (s === 'spiky') { t -= [0, 2, 5, 4, 1][((x + 15) % 5 + 5) % 5]; b = a > 9 ? -42 : -46 + [0, 1, 2, 0, -1][((x + 15) % 5 + 5) % 5]; }
      else if (s === 'curly') { t -= [1, 3, 3, 1][((x + 13) >> 1) % 4]; b = a > 9 ? -37 - ((x + 13) >> 1) % 2 * 2 : -46 + [0, 1, 1, 0][((x + 12) >> 1) % 4]; }
      else if (s === 'long') b = a > 9 ? -31 : Math.round(-49 + a * a * 0.085);
      else if (s === 'bob') b = a > 9 ? -30 : a > 8 ? -39 : -45 - (x % 3 === 0 ? 1 : 0);
      else if (s === 'bun' || s === 'pony') b = a > 9 ? -42 : Math.round(-49 + a * a * 0.06);
      else if (s === 'crop') b = a > 9 ? -43 : -48;
      else if (s === 'nape') b = a > 10 ? -40 : a > 9 ? -38 : -46;
      else b = a > 9 ? -41 : x < -4 ? -45 : x < 2 ? -46 : -47;
      if (hat) { if (a <= 9 && !/bob/.test(s)) continue; t = -50; if (a <= 9) b = Math.min(b, -46); }
      for (let y = t; y <= b; y++) { let q = u * 0.7 + (y + 48) / 12; let c = tone(H, q); const h = y - t; if (!hat && h >= 3 && h <= 4 && x > -8 && x < 4) c = H[4]; if ((x * 2 + (y >> 2) + 40) % 5 === 0) c = c === H[4] ? H[3] : H[1]; if (y === b && a <= 9) c = H[1]; P(F, x, y, c); }
    }
    lay(D1, F, INK(L.hair));

    const A = sheet(), a = L.acc, C = L.capc || '#2456dc';
    if (a === 'backcap') {
      const c = '#30303b', R = ramp(c); solid(A, -58 + dy, [5, 8, 9, 10, 10, 11, 11, 11, 11, 11], c, -0.1); for (let y = -57; y < -52; y++) { P(A, -6, y, R[1]); P(A, 5, y, R[1]); }
      for (let y = -52; y < -49; y++) { const w = [2, 4, 4][y + 52]; for (let x = -w; x < w; x++) P(A, x, y, H[2 + (x & 1)]); } for (let x = -11; x < 11; x++) P(A, x, -49, x < 0 ? R[3] : R[2]); P(A, -1, -49, '#e8b84a'); P(A, 0, -49, '#e8b84a'); P(A, -1, -59, R[3]); P(A, 0, -59, R[2]); lay(D1, A, '#0b0a10');
    } else if (a === 'cap') {
      const R = ramp(C); solid(A, -58 + dy, [5, 8, 9, 10, 11, 11, 11, 11], C, -0.1); for (let y = -57; y < -50; y++) P(A, 5, y, R[1]);
      for (let x = -11; x < 11; x++) P(A, x, -50, R[0]); for (let x = -10; x < 10; x++) { P(A, x, -49, x < 0 && x > -8 ? R[3] : R[1]); P(A, x, -48, R[0]); } for (let x = -8; x < 8; x++) P(A, x, -47, INK(C));
      for (const [x, y, c] of [[-1, -56, '#ffe08a'], [0, -56, '#f2c14b'], [-2, -55, '#ffe08a'], [-1, -55, '#fff3c4'], [0, -55, '#f2c14b'], [1, -55, '#c98a1e'], [-2, -54, '#f2c14b'], [-1, -54, '#f2c14b'], [0, -54, '#c98a1e'], [1, -54, '#c98a1e'], [-1, -53, '#c98a1e'], [0, -53, '#a86c12']]) P(A, x, y, c); lay(D1, A, INK(C));
    } else if (a === 'beanie') {
      const c = L.hatc || '#2f9e63', R = ramp(c); solid(A, -58 + dy, [5, 8, 9, 10, 11, 11, 11], c, -0.1); for (let y = -57; y < -51; y++) for (let x = -10; x < 10; x += 3) P(A, x, y, R[1]);
      solid(A, -51 + dy, [12, 12, 12, 11], dk(c, 0.22)); for (let x = -11; x < 11; x += 2) for (let y = -50; y < -48; y++) P(A, x, y, dk(c, 0.42)); solid(A, -62 + dy, [2, 3, 3, 3, 2], '#e6f4ea'); lay(D1, A, INK(c));
    } else if (a === 'hardhat') {
      const c = '#f2b92c', R = ramp(c); solid(A, -59 + dy, [5, 8, 9, 10, 10, 11, 11, 11, 11], c, -0.1); for (let y = -60; y < -51; y++) { P(A, -2, y, R[4]); P(A, -1, y, R[4]); P(A, 0, y, R[3]); P(A, 1, y, R[1]); } solid(A, -50 + dy, [13, 13], '#d99a1c'); for (let x = -11; x < 11; x++) P(A, x, -48, '#7a5210'); lay(D1, A, '#38230a');
    } else if (a === 'headphones') {
      for (let x = -12; x < 12; x++) { const t = Math.round(-45 - 12.5 * Math.sqrt(1 - ((x + 0.5) / 12.6) ** 2)); for (let y = t; y < t + (Math.abs(x + 0.5) > 10 ? 5 : 2); y++) P(A, x, y, x < 0 ? '#4a4a5a' : '#2c2c38'); }
      for (const [l, k] of [[-14, 0], [10, 1]]) solid(A, -44 + dy, [[l + 1, l + 2], [l, l + 3], [l, l + 3], [l, l + 3], [l, l + 3], [l, l + 3], [l, l + 3], [l + 1, l + 2]], '#e0385a', k * 0.2); lay(D1, A, '#120c16');
    } else if (a === 'headset') {
      for (let x = -11; x < 11; x++) { const t = Math.round(-44 - 12 * Math.sqrt(1 - ((x + 0.5) / 11.6) ** 2)); P(A, x, t, x < 0 ? '#8c8ca4' : '#5a5a6e'); if (Math.abs(x + 0.5) > 9) for (let y = t; y < -43; y++) P(A, x, y, '#5a5a6e'); }
      solid(A, -43 + dy, [[-13, -11], [-13, -10], [-13, -10], [-13, -10], [-13, -10], [-13, -11]], '#3f3f4e'); for (const [x, y] of [[-11, -37], [-10, -36], [-9, -35], [-8, -34], [-7, -33], [-6, -33]]) P(A, x, y, '#3f3f4e'); P(A, -5, -33, '#8a8aa0'); P(A, -5, -32, '#5a5a6c'); lay(D1, A, '');
    } else if (a === 'glasses') {
      for (const x of [-8, 2]) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i === 0 || i === 5 || j === 0 || j === 5) && !((i === 0 || i === 5) && (j === 0 || j === 5))) P(A, x + i, -43 + j, '#2b2438');
      for (const x of [-2, -1, 0, 1]) P(A, x, -42, '#2b2438'); for (const x of [-9, 8]) P(A, x, -42, '#2b2438'); P(A, -7, -42, '#cfe6ff'); P(A, 3, -42, '#cfe6ff'); lay(D1, A, '');
    }
  }

  function draw(L, p, f, blink, sip) {
    const D1 = sheet(), fem = FEM.test(L.style), c = L.top, R = ramp(c), K = ramp(L.skin), hd = (p === 'idle' || p === 'stand') && f ? 1 : 0, ax = fem ? 13 : 15; let S;
    if (p === 'stand') {
      S = sheet(); for (const l of [-9, 1]) solid(S, -2, Array.from({ length: 23 }, (_, i) => [l + (i > 14 ? 1 : 0), l + 7]), '#3a4470'); lay(D1, S, '#12122a'); S = sheet(); for (const l of [-11, 1]) solid(S, 20, [[l + 2, l + 8], [l, l + 9], [l, l + 9], [l, l + 9]], '#3c3444'); lay(D1, S, '#0f0b14');
    }
    backHair(D1, L, hd);
    if (L.hood) { S = sheet(); solid(S, -32, [8, 11, 13, 14, 14, 14, 14, 13, 12, 12], L.hood, 0.35); for (let x = -8; x < 8; x++) for (let y = -31; y < -26; y++) put(S, x, y, ramp(L.hood)[0]); lay(D1, S, INK(L.hood)); }
    S = sheet(); solid(S, -31, [4, 4, 4, 4, 4, 5, 5, 6, 5, 3], L.skin, 0.1); for (let x = -4; x < 4; x++) { put(S, x, -29 + hd, K[0]); put(S, x, -28 + hd, K[1]); } lay(D1, S, INK(L.skin));
    S = sheet(); const bw = fem ? [6, 9, 12, 13, 14, 14, 14, 14, 13, 13, 13, 13, 12, 12, 12, 12] : [6, 10, 13, 15, 16, 16, 16, 16, 16, 16, 16, 15, 15, 15, 15, 15];
    solid(S, -26, Array.from({ length: 28 }, (_, i) => bw[Math.min(i, bw.length - 1)]), c, 0.12, 0.85, 0.22); const nk = fem ? [5, 5, 4, 3, 2, 1] : [5, 4, 3, 2]; nk.forEach((w, j) => { for (let x = -w; x < w; x++) put(S, x, -26 + j, 0); });
    for (const [x, y] of [[-6, -9], [-5, -8], [-4, -8], [6, -12], [5, -11], [4, -11], [-9, -4], [-8, -4], [8, -6], [7, -6]]) put(S, x, y, R[1]);
    lay(D1, S, INK(c)); S = sheet();
    if (L.hood) {
      const q = L.hood; limb(S, [[-11, -28], [-6, -23], [0, -19]], 2.4, q, 0); limb(S, [[10, -28], [5, -23], [0, -19]], 2.4, q, -1 + 1); lay(D1, S, INK(q)); S = sheet();
      for (const x of [-4, 3]) { const n = x < 0 ? 9 : 8; for (let i = 0; i < n; i++) put(S, x, -19 + i, i > n - 3 ? '#a89c90' : '#f3e9dc'); } lay(D1, S, ''); S = sheet(); for (let x = -9; x < 9; x++) put(S, x, -5, R[0]); for (let y = -4; y < 1; y++) { put(S, -10, y, R[0]); put(S, 9, y, R[0]); } lay(D1, S, '');
    } else { nk.forEach((w, j) => { put(S, -w - 1, -26 + j, R[4]); put(S, w, -26 + j, R[3]); }); for (let x = -nk[nk.length - 1]; x < nk[nk.length - 1]; x++) put(S, x, -26 + nk.length, R[3]); lay(D1, S, ''); }
    if (L.acc === 'tie') { S = sheet(); solid(S, -22, [2, 2, 1, 2, 2, 2, 2, 3, 3, 3, 3, 2, 1], '#f2b92c'); for (const [x, y] of [[-1, -17], [0, -16], [-2, -13], [-1, -12], [0, -11]]) put(S, x, y, '#a86c12'); lay(D1, S, '#4a2c0a'); }
    if (L.capc && L.top === '#34548f') { S = sheet(); solid(S, -19, [[6, 9], [6, 9], [6, 9], [7, 8]], '#f2c14b'); lay(D1, S, '#4a2c0a'); }
    headArt(D1, L, { blink, alert: p === 'alert', look: p === 'type' }, hd);
    const arm = (pts, hand) => { S = sheet(); limb(S, pts, fem ? 3.2 : 3.8, c); lay(D1, S, INK(c)); S = sheet(); limb(S, [hand, [hand[0] + 0.6, hand[1]]], 2.5, L.skin); lay(D1, S, INK(L.skin)); };
    if (p === 'stand') { const up = sip ? -8 : 0; arm([[-ax, -20], [-ax - 1, -11], [-ax, -4]], [-ax, -1]); arm([[ax - 1, -20], [ax + 1, -11], [11, -10 + up]], [9, -11 + up]); S = sheet(); solid(S, -17 + up, [[3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [4, 7]], '#f0ece4'); for (let x = 3; x < 9; x++) put(S, x, -17 + up, '#7a4a28'); lay(D1, S, '#2a2230'); }
    else if (p === 'alert') { arm([[-ax, -20], [-ax - 1, -10], [-8, -6]], [-5, -5]); arm([[ax - 1, -20], [ax + 5, -21], [ax + 5 + f, -31]], [ax + 5 + f * 2, -36]); }
    else { const k = p === 'type' ? f : 0; arm([[-ax, -20], [-ax - 1, -10], [-9, -6 - k]], [-5, -5 - k]); arm([[ax - 1, -20], [ax, -10], [8, -6 + k - (p === 'type' ? 1 : 0)]], [4, -5 + k - (p === 'type' ? 1 : 0)]); }
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d'); D1.forEach((q, i) => { if (q) { g.fillStyle = q; g.fillRect(i % PW, (i / PW) | 0, 1, 1); } }); return cv;
  }
  const KEEP = {};
  function person(g, id, x, y, o) {
    const p = o.stand ? 'stand' : o.alert ? 'alert' : o.type ? 'type' : 'idle', f = p === 'type' ? Math.floor(o.t * 7) & 1 : p === 'alert' ? Math.floor(o.t * 5) & 1 : Math.sin(o.t * 1.7) > 0 ? 1 : 0, sip = p === 'stand' && Math.sin(o.t * 0.8) > 0.75, k = [id, p, f, o.blink ? 1 : 0, sip ? 1 : 0].join('|');
    if (o.stand) el(g, x, y, 15, 2.5, 'rgba(0,0,0,.35)');
    g.drawImage(KEEP[k] || (KEEP[k] = draw(look(id), p, f, !!o.blink, sip)), Math.round(x) - OX, Math.round(y) - OY - (o.stand ? 23 : 0));
  }
  const chair = (g, x, y, c) => { const X = Math.round(x); rr(g, X - 20, y - 39, 40, 46, 9, '#0d0b13'); rr(g, X - 19, y - 38, 38, 44, 8, lt(c, 0.2)); rr(g, X - 17, y - 36, 35, 42, 7, c); rr(g, X - 14, y - 33, 28, 36, 5, dk(c, 0.22)); box(g, X - 13, y - 36, 14, 1, lt(c, 0.34)); };
  const CODE = Array.from({ length: 24 }, (_, i) => [3 + ((i * 7) % 11), (i * 5) % 4, ['#5ee7ff', '#7dffb3', '#ff9df0', '#ffd36e', '#c4d0ff'][(i * 3) % 5]]);
  function screen(g, x, y, w, t) {
    x = Math.round(x); y = Math.round(y); box(g, x + 10, y + 17, 5, 4, '#4a5068'); box(g, x + 6, y + 20, 13, 2, '#343950'); rr(g, x, y, 24, 17, 1, '#0b0c14'); box(g, x + 1, y, 22, 1, '#4a5068'); box(g, x + 2, y + 2, 20, 13, w.state === 'alert' ? '#4a0f1e' : '#0c2236');
    if (w.state === 'alert') { box(g, x + 11, y + 4, 2, 6, '#ff7382'); box(g, x + 11, y + 11, 2, 2, '#ff7382'); }
    else if (w.state === 'working') { const o = Math.floor(t * 3) % 24; for (let i = 0; i < 6; i++) { const q = CODE[(o + i) % 24]; box(g, x + 3 + q[1], y + 3 + i * 2, Math.min(q[0], 17 - q[1]), 1, q[2]); } }
    else for (let i = 0; i < 9; i++) box(g, x + 7 + i, y + (i < 3 ? 8 + i : 13 - i), 1, 2, '#4fd18d');
  }
  const PLANT = ['....a.......', '...ab..aa...', '.a.ab.ab..a.', 'aabab.abaab.', '.abbabbabb..', '..abbabbb...', '...cbbbc....', '..dddddddd..', '..eeeeeeee..', '...deeeef...', '...deeeff...', '....eeff....'];
  const plant = (g, x, y) => pic(g, x - 6, y - 8, PLANT, { a: '#5fd08a', b: '#2b8f58', c: '#1c6140', d: '#e39460', e: '#b8683a', f: '#7f4227' });
  function desk(g, x, y, w, t) {
    x = Math.round(x); y = Math.round(y);
    box(g, x - 34, y + 3, 68, 22, '#2a1710'); g.fillStyle = vgrad(g, y + 3, y + 25, '#85573a', '#5d3b27'); g.fillRect(x - 33, y + 4, 66, 20); for (const [a, b, n] of [[-30, 9, 14], [-8, 14, 20], [16, 11, 13], [-24, 21, 18], [4, 20, 16]]) box(g, x + a, y + b, n, 1, 'rgba(50,25,14,.4)');
    box(g, x - 30, y + 8, 18, 12, '#4e3020'); box(g, x - 29, y + 9, 16, 10, '#7a4e34'); box(g, x - 29, y + 9, 16, 1, '#96664a'); box(g, x - 23, y + 13, 4, 2, '#e2b684');
    box(g, x - 37, y - 1, 74, 6, '#2a1710'); box(g, x - 36, y - 1, 72, 2, '#eab27a'); box(g, x - 36, y + 1, 72, 2, '#c78a52'); box(g, x - 36, y + 3, 72, 1, '#9a6539');
    box(g, x - 9, y - 3, 18, 3, '#2c3042'); box(g, x - 8, y - 3, 16, 2, '#d5dbe6'); for (let i = 0; i < 8; i++) box(g, x - 7 + i * 2, y - 2, 1, 1, '#8d95ab');
    screen(g, x + 13, y - 22, w, t); box(g, x - 21, y - 6, 5, 6, '#1a1420'); box(g, x - 20, y - 6, 4, 5, w.mug || '#eef0f4'); box(g, x - 20, y - 6, 1, 5, lt(w.mug || '#eef0f4', 0.35)); plant(g, x - 29, y - 5);
  }

  let W = {}, ROOMS = [];
  function build() {
    const d = D(), u = d.use || {}, log = d.log || [], acc = d.acc || [], cat = d.cat || [], now = Date.now(); W = {};
    const add = (id, name, job, state, status, facts, go, x) => { W[id] = { id, name, job, state, status, facts: facts.filter(Boolean), go, ...(x || {}) }; return id; };
    const own = (id, name) => {
      const mine = log.filter((e) => String(e.by || '').toLowerCase().includes(id)), l = mine[0], fresh = l && now - l.t < 36e5;
      add(id, name, 'Owner', fresh ? 'working' : 'idle', l ? 'Last change ' + ago(l.t) : 'No changes in the list yet', [['Changes this week', mine.filter((e) => now - e.t < 6048e5).length], l && ['Last thing done', did(l.a)]], ['log', 'Open Recent actions'], { mug: id === 'bray' ? '#1b1b21' : '#1597d4' });
    };
    own('bray', 'Bray'); own('manta', 'Manta');
    const h = d.help; add('reception', 'Receptionist', 'Help requests', h ? 'alert' : h === null ? 'idle' : 'working', h === null ? 'Open the Help desk to load the requests' : h ? N(h) + (h === 1 ? ' request is' : ' requests are') + ' waiting' : 'Nobody is waiting', [h !== null && ['Waiting', h], ['Blocked from asking', (d.blocks || []).length]], ['godesk', 'Open Help desk']);
    const mu = cat.find((c) => c.k === 'opt-music'); add('dj', 'DJ', 'Music player', mu && mu.lv !== 'off' ? 'working' : 'idle', mu ? (mu.lv === 'off' ? 'The music player is switched off' : 'The music player is on') : 'Not set up yet', [mu && ['Who hears it', mu.who]], ['music', 'Open Music player']);
    const bk = log.find((e) => /backup/i.test(e.a || '')); add('clerk', 'Clerk', 'Backups', 'idle', bk ? 'Last backup downloaded ' + ago(bk.t) : 'No backup in the latest changes', [['Accounts to look after', acc.length]], ['log', 'Open Recent actions']);
    const lock = acc.filter((a) => a.locked).length, sus = acc.filter((a) => a.suspended).length; add('guard', 'Guard', 'Accounts and safety', lock ? 'alert' : 'working', lock ? N(lock) + (lock === 1 ? ' account is' : ' accounts are') + ' locked out' : 'Everyone can get in', [['Locked out', lock], ['Suspended', sus], ['Access keys', (d.keys || []).length]], ['acc', 'Open Accounts']);
    add('reporter', 'Reporter', 'Announcements', d.ann ? 'working' : 'idle', d.ann ? 'An announcement is showing now' : 'Nothing is being announced', [['Tab notes showing', d.notes || 0]], ['ann', 'Open Announcement']);
    const v = (u.vers || [])[0]; add('courier', 'Courier', 'Versions', v ? 'working' : 'idle', v ? 'Most people are on ' + v.v : 'No versions reported yet', (u.vers || []).slice(0, 5).map((x) => [x.v, N(x.n) + (+x.n === 1 ? ' person' : ' people')]), ['home', 'Open Overview']);
    const un = !d.use || u.off; add('analyst', 'Analyst', 'People using Pathfinder', un ? 'idle' : 'working', un ? 'No numbers right now' : N(u.today) + ' today, ' + N(u.week) + ' this week', un ? [] : [['Today', N(u.today)], ['Last 7 days', N(u.week)], ['Last 30 days', N(u.month)], ['Signed in this week', N(u.weekAcc)]], ['home', 'Open Overview']);
    const nw = acc.filter((a) => a.created && now - a.created < 6048e5).length; add('scout', 'Scout', 'New accounts', nw ? 'working' : 'idle', nw ? N(nw) + ' new this week' : 'Nobody new this week', [['All accounts', N(acc.length)], ['New this week', nw]], ['acc', 'Open Accounts']);
    const off = cat.filter((c) => c.lv === 'off'); add('engineer', 'Engineer', 'Feature switches', 'working', off.length ? N(off.length) + ' switched off' : 'Everything is switched on', [['Switches', cat.length], ['Not for everyone', cat.filter((c) => c.lv !== 'on').length], ['Switched off', off.length]], ['sw', 'Open Feature switches']);
    const cub = [], brk = [];
    cat.forEach((c) => { const id = 'f:' + c.k; add(id, String(c.name || c.k).replace(/ tab$/i, ''), 'Feature', c.lv === 'on' ? 'working' : 'idle', c.lv === 'off' ? 'Switched off, so on a break' : c.lv === 'on' ? 'On for everyone' : 'Not for everyone', [['Who can use it', c.who]], ['sw', 'Open Feature switches']); (c.lv === 'off' ? brk : cub).push(id); });
    ROOMS = [['boss', "Boss's office", ['bray', 'manta'], 5, 'shelf', 7], ['front', 'Front desk', ['reception'], 4, 'couch', 5], ['music', 'Music studio', ['dj'], 3, 'decks', 6], ['safe', 'Vault and security', ['guard', 'clerk'], 3, '', 6], ['news', 'Newsroom', ['reporter', 'courier'], 3, '', 6], ['stats', 'Analytics', ['analyst', 'scout'], 3, '', 6], ['server', 'Server room', ['engineer'], 3, 'racks', 5], ['cubes', 'Cubicles', cub, 9, '', 12], ['break', 'Break room', brk, 3, 'vend', 7]].map(([id, n, who, wide, prop, slim]) => ({ id, n, who, span: wide, wide, slim, prop }));
  }

  function sun() {
    const n = new Date(), day = (n - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5, dec = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365) * Math.PI / 180, la = 53.55 * Math.PI / 180, ha = Math.acos(Math.max(-1, Math.min(1, -Math.tan(la) * Math.tan(dec)))) * 12 / Math.PI;
    let r = n.getUTCHours() + n.getUTCMinutes() / 60 - 19.57; if (r < -12) r += 24; return ha - Math.abs(r);
  }
  const WALL = 74;
  function back(g, r) {
    const w = r.w, h = r.h, low = r.id === 'cubes' || r.id === 'break', wall = low ? 34 : WALL, e = sun(), sky = e > 1 ? ['#5b9be6', '#b9dcff'] : e > -0.7 ? ['#46366f', '#e8946b'] : ['#0a0f2b', '#2b2a5c'];
    g.fillStyle = vgrad(g, 0, wall, '#3a3358', '#2b2645'); g.fillRect(0, 0, w, wall); g.fillStyle = vgrad(g, wall, h, '#4b3427', '#2f2019'); g.fillRect(0, wall, w, h - wall);
    for (let y = wall, i = 0; y < h; y += 9, i++) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y, w, 1); for (let x = (i % 2) * 24; x < w; x += 48) g.fillRect(x, y, 1, 9); g.fillStyle = 'rgba(255,220,180,.05)'; g.fillRect(0, y + 1, w, 1); }
    rr(g, 0, wall - 3.5, w, 3.5, 0, '#1d1930');
    const win = (x, y, ww, wh) => {
      rr(g, x - 2, y - 2, ww + 4, wh + 4, 2.5, '#17142a'); g.save(); g.fillStyle = vgrad(g, y, y + wh, sky[0], sky[1]); g.fillRect(x, y, ww, wh);
      if (e < 0) for (let i = 0; i < 12; i++) box(g, x + ((i * 37 + x) % (ww - 1)), y + ((i * 13) % (wh * 0.6)), 1, 1, i % 3 ? 'rgba(255,255,255,.45)' : '#ffffff');
      for (let i = 0; i * 7 < ww; i++) { const bh = Math.round(wh * (0.22 + (((i * 31 + x) | 0) % 9) / 22)), bw = Math.min(6, ww - i * 7); g.fillStyle = e > 1 ? '#5d6f98' : '#12122c'; g.fillRect(x + i * 7, y + wh - bh, bw, bh); if (e < 1 && bw > 4) { g.fillStyle = '#ffd37a'; if (i % 3) g.fillRect(x + i * 7 + 1, y + wh - bh + 2, 1, 1); if (i % 2) g.fillRect(x + i * 7 + 4, y + wh - bh + 5, 1, 1); } }
      g.restore(); box(g, x + ww / 2 - 1, y, 2, wh, '#17142a'); box(g, x - 2, y + wh + 2, ww + 4, 1, '#4a4270');
    };
    if (low) for (let x = 12; x + 50 < w; x += 92) win(x, 7, 44, 17); else for (let x = 12; x + 54 < w; x += 74) win(x, 9, 48, 26);
    if (r.id === 'break') {
      let y = r.last + 46; const x = w / 2;
      for (let i = 0; y < h - 4; i++, y += 78) { rr(g, x - 56, y - 14, 112, 24, 8, i % 2 ? '#3b2f5c' : '#5a2530'); if (i % 2) { rr(g, x - 26, y - 20, 52, 5, 2.5, '#c98a4b'); rr(g, x - 20, y - 15, 3, 15, 1, '#7c5133'); rr(g, x + 17, y - 15, 3, 15, 1, '#7c5133'); rr(g, x - 9, y - 25, 5, 5, 1, '#f4f1ea'); rr(g, x + 5, y - 25, 5, 5, 1, '#f4f1ea'); } else prop(g, { prop: 'couch' }, x, y); plant(g, x - 58, y - 6); plant(g, x + 58, y - 6); }
    }
    for (const p of r.pos) {
      if (p.k === 'desk') { const q = g.createRadialGradient(p.x, 50, 4, p.x, 50, 52); q.addColorStop(0, 'rgba(255,205,140,.17)'); q.addColorStop(1, 'rgba(255,205,140,0)'); g.fillStyle = q; g.fillRect(p.x - 52, 0, 104, h); el(g, p.x, 116, 42, 4, 'rgba(0,0,0,.28)'); }
      else if (p.k === 'prop') prop(g, r, p.x, p.y);
      else if (p.k === 'cube') { rr(g, p.x - 30, p.y - 56, 60, 57, 2, '#262c40'); g.fillStyle = vgrad(g, p.y - 54, p.y, '#5f6c90', '#444f6e'); g.fillRect(Math.round(p.x) - 29, Math.round(p.y) - 53, 58, 53); box(g, p.x - 30, p.y - 56, 60, 2, '#aab5d2'); box(g, p.x - 30, p.y - 54, 60, 1, '#7d89ab'); box(g, p.x + 13, p.y - 49, 6, 7, '#f5e6a3'); box(g, p.x + 14, p.y - 47, 4, 1, '#b5a25a'); box(g, p.x + 14, p.y - 45, 3, 1, '#b5a25a'); box(g, p.x + 21, p.y - 48, 7, 5, '#bcd8f5'); box(g, p.x + 21, p.y - 45, 7, 2, '#5f9a6a'); }
    }
  }
  const CUP = ['.abbbbc.', 'cabbbbcc', 'c.abbc.c', '.cabbcc.', '..abbc..', '...bc...', '...bc...', '..abbc..', '..dddd..'];
  function prop(g, r, x, y) {
    if (r.prop === 'shelf') {
      rr(g, x - 32, y - 58, 64, 58, 3, '#4f3222'); rr(g, x - 29, y - 55, 58, 52, 2, '#1c1528'); for (let i = 0; i < 3; i++) rr(g, x - 29, y - 39.6 + i * 17, 58, 2, 0, '#7a5236');
      goals().filter((q) => q.got).slice(0, 12).forEach((q, i) => { const a = x - 21 + (i % 4) * 14, b = y - 40 + Math.floor(i / 4) * 17; pic(g, a - 4, b - 11, CUP, { a: '#ffe08a', b: '#f2c14b', c: '#c98a1e', d: '#8a5a14' }); });
    }
    if (r.prop === 'couch') { el(g, x, y + 1, 42, 4, 'rgba(0,0,0,.3)'); rr(g, x - 36, y - 27, 72, 22, 6, '#12726a'); rr(g, x - 32, y - 14, 31, 10, 3, '#1b9a8f'); rr(g, x + 1, y - 14, 31, 10, 3, '#1b9a8f'); rr(g, x - 40, y - 19, 9, 18, 4, '#0f5f58'); rr(g, x + 31, y - 19, 9, 18, 4, '#0f5f58'); }
    if (r.prop === 'decks') { for (const s of [-1, 1]) { rr(g, x + s * 27 - 9, y - 50, 18, 50, 3, '#17171f'); el(g, x + s * 27, y - 35, 5.4, 5.4, '#30303c'); el(g, x + s * 27, y - 15, 7, 7, '#30303c'); el(g, x + s * 27, y - 15, 3, 3, '#0d0d12'); } rr(g, x - 16, y - 22, 32, 22, 2, '#26222f'); el(g, x - 7.4, y - 22, 6.4, 2.2, '#0d0d12'); el(g, x + 7.4, y - 22, 6.4, 2.2, '#0d0d12'); }
    if (r.prop === 'racks') for (const s of [-1, 1]) { rr(g, x + s * 17 - 14, y - 62, 28, 62, 2.5, '#10131c'); for (let i = 0; i < 7; i++) rr(g, x + s * 17 - 11, y - 58 + i * 8, 22, 6, 1, '#212838'); }
    if (r.prop === 'vend') { rr(g, x - 17, y - 58, 34, 58, 3, vgrad(g, y - 58, y, '#c13038', '#8a1c24')); rr(g, x - 13, y - 53, 19, 34, 1.5, '#0c1220'); for (let i = 0; i < 12; i++) rr(g, x - 11 + (i % 3) * 5.6, y - 50 + Math.floor(i / 3) * 8, 3.6, 6, 1, ['#36c5e0', '#f2c14b', '#8fd14f', '#e86fa8'][(i * 5) % 4]); rr(g, x - 13, y - 14, 19, 6, 1.5, '#4a0d12'); rr(g, x + 9, y - 48, 5, 9, 1, '#f3b9bd'); }
  }
  function front(g, r, t) {
    for (const p of r.pos) {
      if (p.k === 'prop') {
        if (r.prop === 'racks') for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) box(g, p.x + s * 17 - 8 + k * 3, p.y - 56 + i * 8, 2, 1, Math.sin(t * (2 + k) + i * 5 + s) > 0 ? '#46dd93' : '#16402c');
        if (r.prop === 'decks' && W.dj.state === 'working') for (const s of [-1, 1]) { const a = t * 3; for (let i = 1; i < 6; i++) box(g, p.x + s * 7.4 + Math.cos(a) * i, p.y - 22 + Math.sin(a) * i * 0.3, 1, 1, '#ff5f7e'); }
        continue;
      }
      const w = W[p.id]; if (!w) continue; const L = look(p.id), y = p.y, o = { t: t + p.x * 0.37, type: w.state === 'working', alert: w.state === 'alert', blink: (t + p.x * 0.11) % 4.3 < 0.13 };
      if (p.k === 'stand') { person(g, p.id, p.x, y, { ...o, stand: true, type: false }); continue; }
      if (p.k === 'cube') { const x = Math.round(p.x) - 8; g.save(); g.beginPath(); g.rect(Math.round(p.x) - 31, 0, 62, y + 2); g.clip(); chair(g, x, y + 4, '#2c3040'); person(g, p.id, x, y + 6, o); g.restore(); screen(g, x + 13, y - 20, w, o.t); box(g, p.x - 32, y, 64, 13, '#20263a'); g.fillStyle = vgrad(g, y + 3, y + 13, '#6a7596', '#4b5573'); g.fillRect(Math.round(p.x) - 31, y + 3, 62, 9); box(g, p.x - 31, y, 62, 2, '#e4e9f3'); box(g, p.x - 31, y + 2, 62, 1, '#a3adc6'); box(g, x - 8, y - 2, 16, 2, '#cfd6e4'); continue; }
      chair(g, p.x, y, L.chair || '#343748'); person(g, p.id, p.x, y - 1, o); desk(g, p.x, y, w, o.t);
      if (o.alert) pic(g, p.x + 25, y - 63 + Math.round(Math.sin(t * 5)), ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwwwrrwwwk', 'kwwwrrwwwk', 'kwwwrrwwwk', 'kwwwwwwwwk', 'kwwwrrwwwk', 'kwwwwwwwwk', '.kkwkkkkk.', '..kk......'], { k: '#1a1020', w: '#ffffff', r: '#d8324a' });
    }
  }

  let root = null, raf = 0, last = 0, sel = null, RO = null, lastW = 0;
  const CSS = `#gthq{--l:rgba(255,255,255,.09);--dim:#a3a8b8;display:block;color:#eceef5}
#gthq *{box-sizing:border-box}
#gthq .hqs{display:flex;flex-wrap:wrap;gap:10px 30px;align-items:center;padding:12px 16px;margin:0 0 12px;border:1px solid var(--l);border-radius:12px;background:linear-gradient(100deg,rgba(124,92,240,.16),rgba(18,20,34,.7) 45%,rgba(230,160,60,.1))}
#gthq .hqs div{display:flex;flex-direction:column}#gthq .hqs b{font-size:21px;line-height:1.15;font-variant-numeric:tabular-nums}#gthq .hqs span{font-size:12.5px;color:var(--dim)}#gthq .hqs .bad b{color:#ff8b98}
#gthq .hqm{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px;align-items:start}
#gthq .hqr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:10px}
#gthq .hqrm{min-width:0;border:1px solid var(--l);border-radius:12px;overflow:hidden;background:#141626}
#gthq .hqrm h4{display:flex;align-items:center;gap:8px;margin:0;padding:7px 12px;font-size:13.5px;font-weight:650;color:#eceef5;border-bottom:1px solid var(--l)}
#gthq .hqrm h4 i{margin-left:auto;font-style:normal;font-size:12px;font-weight:500;color:var(--dim);white-space:nowrap}#gthq .hqrm h4 i.alert{color:#ff9aa5}#gthq .hqrm h4 i.working{color:#72dba4}
#gthq .hqc{position:relative;overflow:hidden}#gthq canvas{display:block;image-rendering:pixelated}
#gthq .hqp{position:absolute;transform:translateX(-50%);display:flex;align-items:flex-end;justify-content:center;border-radius:8px;cursor:pointer;outline:none}
#gthq .hqp span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 7px;border-radius:7px;font-size:11.5px;line-height:1.35;color:#eceef5;background:rgba(10,12,24,.86);border:1px solid rgba(255,255,255,.14)}
#gthq .hqp:hover span{border-color:#a08bff}#gthq .hqp.alert span{border-color:#ff7382}#gthq .hqp.on span{background:#e8b84a;border-color:#e8b84a;color:#181206}#gthq .hqp:focus-visible{box-shadow:0 0 0 2px #e8b84a}
#gthq .hqpn{display:flex;flex-direction:column;gap:12px}
#gthq .hqcd{border:1px solid var(--l);border-radius:12px;background:#141626;padding:14px 16px}
#gthq .hqcd h4{margin:0 0 2px;font-size:16px;color:#fff}#gthq .hqcd p{margin:0 0 10px;font-size:13px;color:var(--dim)}#gthq .hqcd p.st{color:#eceef5;font-size:14px}
#gthq .hqcd dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;margin:0 0 12px;font-size:13px}#gthq .hqcd dt{color:var(--dim)}#gthq .hqcd dd{margin:0;text-align:right;font-weight:600;overflow-wrap:anywhere}
#gthq .hqpt{border-radius:9px;overflow:hidden;margin:0 0 12px}
#gthq .hqf{display:flex;flex-direction:column;gap:7px;font-size:13px}#gthq .hqf div{display:flex;gap:10px;justify-content:space-between}#gthq .hqf small{flex:none;color:var(--dim);font-size:12px}
#gthq .hqg{display:flex;flex-direction:column;gap:9px;font-size:13px}#gthq .hqg div span{display:flex;justify-content:space-between;margin-bottom:4px}#gthq .hqg small{color:var(--dim);font-size:12px}#gthq .hqg em{display:block;height:5px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}#gthq .hqg em i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#8b7bff,#e8b84a)}
#gthq.mid .hqm{grid-template-columns:minmax(0,1fr)}#gthq.mid .hqpn{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}#gthq.sm .hqr{grid-template-columns:minmax(0,1fr)}#gthq.sm .hqrm{grid-column:auto!important}
#gtuse{--l:rgba(255,255,255,.09);--dim:#a3a8b8;color:#eceef5;display:flex;flex-direction:column;gap:12px;margin-top:14px}#gtuse *{box-sizing:border-box}
#gtuse .uc{position:relative;min-width:0;border:1px solid var(--l);border-radius:14px;background:#0f1220;overflow:hidden}
#gtuse .u3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}#gtuse .u4{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.5fr);gap:12px}
#gtuse .uh1{padding:14px 18px 62px}#gtuse .uh1 small{display:block;font-size:13px;color:var(--dim)}#gtuse .uh1 b{display:block;font-size:42px;line-height:1.1;font-weight:750;color:#fff}#gtuse .uh1 span{font-size:13px;color:#cfd3df}#gtuse .uh1 svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:54px;display:block}
#gtuse .uch1{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:13px 18px 0}#gtuse .uch1 h4,#gtuse .ud h4{margin:0;font-size:14.5px;color:#fff}#gtuse .key{display:flex;gap:14px;margin-left:auto;font-size:12.5px;color:#cfd3df}#gtuse .key i,#gtuse .ud li i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:var(--c)}
#gtuse .plot{position:relative;height:290px;margin:6px 10px 8px}#gtuse .plot svg{width:100%;height:100%;display:block;outline:none}#gtuse .plot text{font-size:12px;fill:#a3a8b8;font-family:inherit}
#gtuse .tip{position:absolute;pointer-events:none;transform:translate(-50%,-112%);padding:8px 11px;border-radius:9px;background:#1c2036;border:1px solid rgba(255,255,255,.18);font-size:12.5px;line-height:1.5;white-space:nowrap;color:#eceef5}#gtuse .tip[hidden]{display:none}
#gtuse .ud{padding:13px 18px 15px}#gtuse .dn{display:flex;gap:16px;align-items:center;margin-top:10px}#gtuse .dn svg{flex:none;width:96px;height:96px}#gtuse .ud ul{list-style:none;margin:0;padding:0;font-size:13px;display:grid;gap:5px}#gtuse .ud li b{margin-left:7px;color:#fff}
#gtuse .vb{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:7px 10px;align-items:center;margin-top:10px;font-size:12.5px}#gtuse .vb em{display:block;height:8px;border-radius:0 4px 4px 0;background:#8b7bff}#gtuse .vb b{color:#fff;text-align:right}
#gtuse details{font-size:13px}#gtuse table{width:100%;border-collapse:collapse;margin-top:8px}#gtuse th,#gtuse td{padding:5px 8px;text-align:left;border-bottom:1px solid var(--l);font-size:12.5px}
#gtuse.mid .u4{grid-template-columns:repeat(2,minmax(0,1fr))}#gtuse.sm .u3,#gtuse.sm .u4{grid-template-columns:minmax(0,1fr)}`;
  const big = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--br-big')) || 1;
  const sizeCls = (n, w, m) => { n.classList.toggle('mid', w < m); n.classList.toggle('sm', w < 640); };

  function plan(r, cssW, s) {
    r.w = cssW / s; r.pos = [];
    if (r.id === 'cubes') { const per = Math.max(1, Math.floor((r.w - 4) / 65)), st = r.w / per; r.who.forEach((id, i) => r.pos.push({ k: 'cube', id, x: st * (i % per) + st / 2, y: 96 + Math.floor(i / per) * 84, bw: st, bh: 83 })); r.need = 130 + Math.max(0, Math.ceil(r.who.length / per) - 1) * 84; }
    else if (r.id === 'break') { const per = Math.max(1, Math.floor((r.w - 42) / 50)), st = (r.w - 42) / per; r.per = per; r.pos.push({ k: 'prop', x: r.w - 22, y: 112 }); r.who.forEach((id, i) => r.pos.push({ k: 'stand', id, x: st * (i % per) + st / 2 + 2, y: 122 + Math.floor(i / per) * 106, bw: st, bh: 104 })); r.last = 122 + Math.max(0, Math.ceil(r.who.length / per) - 1) * 106; r.need = r.last + 22; }
    else { const L = [...r.who, ...(r.prop && r.w > (r.who.length + 1) * 72 ? [null] : [])], st = r.w / L.length; L.forEach((id, i) => r.pos.push(id ? { k: 'desk', id, x: st * i + st / 2, y: 90, bw: Math.min(84, st), bh: 90 } : { k: 'prop', x: st * i + st / 2, y: 114 })); r.need = 134; }
  }
  function rooms() {
    const box = root.querySelector('.hqr'), cw = box.clientWidth; if (!cw) return; const sm = root.classList.contains('sm'), dpr = Math.min(4, (window.devicePixelRatio || 1) * big()), s = Math.max(2, Math.round(1.5 * dpr)) / dpr, slim = cw / s < 620;
    box.textContent = ''; ROOMS.forEach((r) => { r.span = slim ? r.slim : r.wide; plan(r, sm ? cw - 2 : (cw - 110) / 12 * r.span + 10 * (r.span - 1) - 2, s); });
    if (!sm) { const a = ROOMS.find((r) => r.id === 'cubes'), b = ROOMS.find((r) => r.id === 'break'); if (!slim) a.need = b.need = Math.max(a.need, b.need); }
    ROOMS.forEach((r) => {
      r.h = r.need; const ws = r.who.map((id) => W[id]), al = ws.filter((w) => w.state === 'alert').length, wk = ws.filter((w) => w.state === 'working').length, n = document.createElement('div'); n.className = 'hqrm'; n.style.gridColumn = 'span ' + r.span;
      const lab = r.id === 'break' ? (ws.length ? ws.length + ' on a break' : 'Nobody on a break') : al ? 'Needs you' : wk ? wk + ' working' : 'All quiet';
      n.innerHTML = `<h4>${esc(r.n)}<i class="${al ? 'alert' : wk ? 'working' : ''}">${lab}</i></h4><div class="hqc" style="height:${(r.h * s).toFixed(1)}px"><canvas></canvas>${r.pos.filter((p) => p.id).map((p) => { const w = W[p.id], tb = p.k === 'desk' ? p.y + 38 : p.k === 'cube' ? p.y + 28 : p.y + 18; return `<div class="hqp ${w.state}${sel === p.id ? ' on' : ''}" role="button" tabindex="0" data-hq="${esc(p.id)}" title="${esc(w.name + ': ' + w.status)}" style="left:${(p.x * s).toFixed(1)}px;top:${((tb - p.bh) * s).toFixed(1)}px;width:${(p.bw * s - 4).toFixed(1)}px;height:${(p.bh * s).toFixed(1)}px"><span>${esc(w.name)}</span></div>`; }).join('')}</div>`;
      box.appendChild(n); const c = n.querySelector('canvas'); c.width = Math.ceil(r.w); c.height = r.h; c.style.width = c.width * s + 'px'; c.style.height = r.h * s + 'px'; r.cv = c; r.done = false;
      const b = document.createElement('canvas'); b.width = c.width; b.height = c.height; const g = b.getContext('2d'); back(g, r); r.bg = b;
    });
    paint(performance.now() / 1000);
  }
  function paint(t) {
    for (const r of ROOMS) { if (!r.cv) continue; const q = r.cv.getBoundingClientRect(); if (r.done && (q.bottom < 0 || q.top > innerHeight * big())) continue; r.done = true;
      const g = r.cv.getContext('2d'); g.drawImage(r.bg, 0, 0); front(g, r, t); }
    const c = root.querySelector('.hqcd canvas'), w = W[sel]; if (!c || !w) return;
    const dpr = (window.devicePixelRatio || 1) * big(), z = Math.max(2, Math.round(2.6 * dpr)) / dpr, cw = c.parentElement.clientWidth, W1 = Math.ceil(cw / z); if (c.width !== W1 || c.height !== 66) { c.width = W1; c.height = 66; c.style.width = W1 * z + 'px'; c.style.height = 66 * z + 'px'; }
    const g = c.getContext('2d'), x = W1 >> 1; g.fillStyle = vgrad(g, 0, 66, '#3a3358', '#231f3a'); g.fillRect(0, 0, W1, 66); chair(g, x, 64, look(sel).chair || '#343748'); person(g, sel, x, 66, { t, type: w.state === 'working', alert: w.state === 'alert', blink: t % 4.3 < 0.13 });
  }
  function side() {
    const w = W[sel], G = goals(), nx = G.filter((q) => !q.got).sort((a, b) => b.v / b.g - a.v / a.g).slice(0, 4), log = (D().log || []).slice(0, 6);
    root.querySelector('.hqpn').innerHTML = (w ? `<div class="hqcd"><div class="hqpt"><canvas aria-hidden="true"></canvas></div><h4>${esc(w.name)}</h4><p>${esc(w.job)}</p><p class="st">${esc(w.status)}</p>${w.facts.length ? `<dl>${w.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}<button type="button" class="g" ${w.go[0] === 'godesk' ? 'data-adm="godesk"' : `data-adm="view" data-v="${esc(w.go[0])}"`}>${esc(w.go[1])}</button></div>` : '')
      + `<div class="hqcd"><h4>Next goals</h4><p>${G.filter((q) => q.got).length} of ${G.length} reached. The cups are on the shelf in the Boss's office.</p><div class="hqg">${nx.map((q) => `<div><span>${esc(q.n)}<small>${N(q.v)} / ${N(q.g)}</small></span><em><i style="width:${Math.round(q.v / q.g * 100)}%"></i></em></div>`).join('')}</div></div>`
      + (log.length ? `<div class="hqcd"><h4>Latest changes</h4><p>Newest first</p><div class="hqf">${log.map((e) => `<div><span>${esc(e.by ? e.by + ' ' : '')}${esc(did(e.a))}</span><small>${esc(ago(e.t))}</small></div>`).join('')}</div></div>` : '');
  }
  function office(slot) {
    if (!root) {
      root = document.createElement('div'); root.innerHTML = '<div class="hqs"></div><div class="hqm"><div class="hqr"></div><aside class="hqpn"></aside></div>';
      const pick = (e) => { const b = e.target.closest('[data-hq]'); if (!b || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); sel = b.dataset.hq; root.querySelectorAll('.hqp').forEach((x) => x.classList.toggle('on', x.dataset.hq === sel)); side(); paint(performance.now() / 1000); };
      root.addEventListener('click', pick); root.addEventListener('keydown', pick);
      RO = new ResizeObserver(() => { const w = root.clientWidth; if (w && root.parentElement && Math.abs(w - lastW) > 3) { lastW = w; requestAnimationFrame(() => { if (!root.parentElement) return; sizeCls(root.parentElement, w, 980); sizeCls(root, w, 980); rooms(); }); } }); RO.observe(root);
    }
    if (root.parentElement !== slot) slot.appendChild(root);
    build(); if (!W[sel]) sel = 'bray'; const d = D(), u = d.use || {}, all = Object.values(W), al = all.filter((w) => w.state === 'alert').length;
    root.querySelector('.hqs').innerHTML = [[N(u.today), 'people today'], [N(u.week), 'this week'], [N((d.acc || []).length), 'accounts'], [all.filter((w) => w.state === 'working').length + ' of ' + all.length, 'working now'], [al, al === 1 ? 'needs you' : 'need you', al]].map(([b, s, x]) => `<div class="${x ? 'bad' : ''}"><b>${b}</b><span>${s}</span></div>`).join('');
    lastW = root.clientWidth; sizeCls(slot, lastW, 980); sizeCls(root, lastW, 980); side(); rooms(); wake();
  }
  function loop(now) { raf = 0; if (!root || !root.isConnected || document.hidden || !root.offsetParent || still()) return; raf = requestAnimationFrame(loop); if (now - last < 48) return; last = now; paint(now / 1000); }
  const wake = () => { if (root && root.isConnected && !raf && !still()) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', wake);

  const C1 = '#22a7c4', C2 = '#8b7bff', C3 = '#d9549f', OK = '#2fa86b', BT = '#c98a1e';
  let gid = 0, useRO = null;
  const smooth = (P) => P.map((p, i) => (i ? `C${((P[i - 1][0] + p[0]) / 2).toFixed(1)},${P[i - 1][1].toFixed(1)} ${((P[i - 1][0] + p[0]) / 2).toFixed(1)},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}` : `M${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join('');
  const fade = (id, c, o) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  function spark(v, c) { if (v.length < 2) return ''; const m = Math.max(1, ...v), l = smooth(v.map((n, i) => [i / (v.length - 1) * 300, 48 - n / m * 40])), id = 'hqs' + (++gid); return `<svg viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true"><defs>${fade(id, c, 0.4)}</defs><path d="${l}L300,54L0,54Z" fill="url(#${id})"/><path d="${l}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; }
  function donut(t, P) {
    const T = P.reduce((a, p) => a + p[1], 0), R = 38, C = 2 * Math.PI * R; let o = 0;
    const arcs = P.map(([l, n, c]) => { const q = T ? n / T * C : 0, s = q ? `<circle r="${R}" cx="50" cy="50" fill="none" stroke="${c}" stroke-width="11" stroke-dasharray="${Math.max(0.5, q - (q < C - 0.1 ? 2.5 : 0)).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-o).toFixed(2)}"><title>${l}: ${N(n)}</title></circle>` : ''; o += q; return s; }).join('');
    return `<div class="uc ud"><h4>${t}</h4><div class="dn"><svg viewBox="0 0 100 100" role="img" aria-label="${P.map((p) => p[0] + ' ' + N(p[1])).join(', ')}"><g transform="rotate(-90 50 50)">${T ? arcs : `<circle r="${R}" cx="50" cy="50" fill="none" stroke="#262b40" stroke-width="11"/>`}</g></svg><ul>${P.map(([l, n, c]) => `<li><i style="--c:${c}"></i>${l}<b>${T ? Math.round(n / T * 100) : 0}%</b></li>`).join('')}</ul></div></div>`;
  }
  function usage(slot) {
    const u = D().use; if (!u) return; const d = days(u), y = d.length > 1 ? d[d.length - 2].n : null, wk = u.prevWeek && u.since && u.since <= dayKey(14) ? Math.round((u.week - u.prevWeek) / u.prevWeek * 100) : null, sum = (f) => (u.kinds || []).filter(f).reduce((a, x) => a + (+x.n || 0), 0), vm = Math.max(1, ...(u.vers || []).map((v) => +v.n || 0));
    const card = (t, n, s, v, c) => `<div class="uc uh1"><small>${t}</small><b>${N(n)}</b><span>${s}</span>${spark(v, c)}</div>`;
    slot.innerHTML = `<div class="u3">${card('Today so far', u.today, N(u.todayAcc) + ' signed in' + (y === null ? '' : ', ' + N(y) + ' people yesterday'), d.slice(-14).map((x) => x.n), C1)}${card('Last 7 days', u.week, N(u.weekAcc) + ' signed in' + (wk === null ? '' : wk ? ', ' + (wk > 0 ? 'up ' : 'down ') + Math.abs(wk) + '% on the week before' : ', same as the week before'), d.slice(-21).map((x) => x.n), C2)}${card('Last 30 days', u.month, N(u.monthAcc) + ' signed in', d.map((x) => x.n), C3)}</div>
<div class="uc"><div class="uch1"><h4>People each day</h4><div class="key"><span><i style="--c:${C1}"></i>Everyone</span><span><i style="--c:${C3}"></i>Signed in</span></div></div><div class="plot"></div></div>
<div class="u4">${donut('App or website', [['App', sum((x) => x.k === 'app'), C1], ['Website', sum((x) => x.k !== 'app'), C3]])}${donut('Computer or phone', [['Computer', sum((x) => x.d !== 'phone'), C2], ['Phone', sum((x) => x.d === 'phone'), C1]])}${donut('Stable or beta', [['Stable', sum((x) => x.c !== 'beta'), OK], ['Beta', sum((x) => x.c === 'beta'), BT]])}<div class="uc ud"><h4>Versions this week</h4><div class="vb">${(u.vers || []).slice(0, 6).map((v) => `<span>${esc(v.v)}</span><em style="width:${Math.max(1.5, v.n / vm * 100).toFixed(1)}%"></em><b>${N(v.n)}</b>`).join('') || '<span>None yet</span>'}</div></div></div>
<details><summary>Show the numbers</summary><table><thead><tr><th>Day</th><th>People</th><th>Signed in</th><th>App</th><th>Website</th><th>Phone</th><th>Beta</th></tr></thead><tbody>${d.slice().reverse().map((x) => `<tr><td>${esc(dl(x.day, { weekday: 'short', month: 'short', day: 'numeric' }))}</td><td>${x.n}</td><td>${x.a}</td><td>${x.app}</td><td>${x.web}</td><td>${x.ph}</td><td>${x.beta}</td></tr>`).join('')}</tbody></table><p class="mute">Each copy of Pathfinder checks in once a day, with no names. Someone signed in counts once across their devices. Days start at midnight Edmonton time. The circles and versions cover the last 7 days.</p></details>`;
    const go = () => { sizeCls(slot, slot.clientWidth, 1100); plot(slot.querySelector('.plot'), d); }; go(); if (useRO) useRO.disconnect(); let w0 = slot.clientWidth; useRO = new ResizeObserver(() => { if (Math.abs(slot.clientWidth - w0) > 3) { w0 = slot.clientWidth; requestAnimationFrame(go); } }); useRO.observe(slot);
  }
  function plot(box, d) {
    const w = box.clientWidth, h = box.clientHeight; if (w < 80 || !d.length) return;
    const L = 38, R = 16, T = 14, B = 28, iw = w - L - R, ih = h - T - B, raw = Math.max(4, ...d.map((x) => x.n)) / 4, mg = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map((m) => m * mg).find((v) => v >= raw && v % 1 === 0) || Math.ceil(raw), mx = st * 4;
    const X = (i) => L + (d.length > 1 ? i / (d.length - 1) * iw : iw / 2), Y = (v) => T + ih - v / mx * ih, P = (k) => smooth(d.map((x, i) => [X(i), Y(x[k])])), ev = Math.max(1, Math.ceil(d.length / Math.max(2, Math.floor(w / 95))));
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" tabindex="0" role="img" aria-label="People each day. The table under the charts has every number."><defs>${fade('hqar', C1, 0.38)}</defs>${[0, 1, 2, 3, 4].map((i) => `<line x1="${L}" x2="${w - R}" y1="${Y(st * i)}" y2="${Y(st * i)}" stroke="rgba(255,255,255,.07)"/><text x="${L - 9}" y="${Y(st * i) + 4}" text-anchor="end">${N(st * i)}</text>`).join('')}${d.map((x, i) => ((d.length - 1 - i) % ev ? '' : `<text x="${X(i)}" y="${h - 7}" text-anchor="${i === d.length - 1 && d.length > 1 ? 'end' : 'middle'}">${i === d.length - 1 ? 'Today' : esc(dl(x.day))}</text>`)).join('')}<path d="${P('n')}L${X(d.length - 1)},${T + ih}L${X(0)},${T + ih}Z" fill="url(#hqar)"/><path d="${P('a')}" fill="none" stroke="${C3}" stroke-width="2"/><path d="${P('n')}" fill="none" stroke="${C1}" stroke-width="2.5"/><g class="cur" visibility="hidden"><line y1="${T}" y2="${T + ih}" stroke="rgba(255,255,255,.3)"/><circle r="5" fill="${C1}" stroke="#0f1220" stroke-width="2"/><circle r="5" fill="${C3}" stroke="#0f1220" stroke-width="2"/></g></svg><div class="tip" hidden></div>`;
    const sv = box.firstChild, tip = box.lastChild, cur = sv.querySelector('.cur'), [ln, c1, c2] = cur.children; let at = d.length - 1;
    const show = (i) => { at = Math.max(0, Math.min(d.length - 1, i)); const p = d[at], x = X(at); ln.setAttribute('x1', x); ln.setAttribute('x2', x); c1.setAttribute('cx', x); c1.setAttribute('cy', Y(p.n)); c2.setAttribute('cx', x); c2.setAttribute('cy', Y(p.a)); cur.setAttribute('visibility', 'visible'); tip.hidden = false; tip.innerHTML = `${esc(dl(p.day, { weekday: 'long', month: 'short', day: 'numeric' }))}<br><b>${N(p.n)}</b> people, <b>${N(p.a)}</b> signed in<br>${N(p.app)} app, ${N(p.web)} website, ${N(p.ph)} on phones`; tip.style.left = Math.max(110, Math.min(w - 110, x)) + 'px'; tip.style.top = Math.max(84, Y(p.n)) + 'px'; };
    const hide = () => { cur.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    sv.addEventListener('pointermove', (e) => { const r = sv.getBoundingClientRect(); show(Math.round(((e.clientX - r.left) / r.width * w - L) / iw * (d.length - 1))); }); sv.addEventListener('pointerleave', hide); sv.addEventListener('blur', hide);
    sv.addEventListener('focus', () => { if (sv.matches(':focus-visible')) show(at); }); sv.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(at + k); } });
  }

  const READY = ['Bungie is down for maintenance. Pathfinder works again when they are back.', 'Some things are slow after today\'s Destiny update. A fix is on the way.', 'A new version is out. Reopen Pathfinder to get it.', 'All fixed. Thanks for waiting!'];
  function preview(n) {
    const an = n.dataset.for === 'ann', t = document.getElementById(an ? 'admanntext' : 'admtntext'), lv = document.getElementById(an ? 'admannlv' : 'admtnlv'), tab = document.getElementById('admtntab'); if (!t) return;
    const v = t.value.trim(), w = lv && lv.value === 'warn';
    n.innerHTML = `<h4>What players will see</h4><div class="admpvw"><div class="admpvbar"><i></i><b>D2 Pathfinder</b><span>${an ? 'Every page' : esc(tab && tab.selectedOptions[0] ? tab.selectedOptions[0].textContent : 'One tab') + ' only'}</span></div><div class="admpvn${w ? ' warn' : ''}"><em>${w ? '!' : 'i'}</em><p class="${v ? '' : 'mt'}">${v ? esc(v) : 'Start typing and your message shows up here.'}</p></div><div class="admpvl"></div><div class="admpvl s"></div></div>${an ? `<h4>Quick messages</h4><div class="admpvq">${READY.map((x, i) => `<button type="button" class="g" data-pvq="${i}">${esc(x)}</button>`).join('')}</div>` : ''}`;
  }
  const again = (e) => { if (/^adm(ann|tn)/.test((e.target && e.target.id) || '')) document.querySelectorAll('#settings .admprev').forEach(preview); };
  document.addEventListener('input', again); document.addEventListener('change', again);
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pvq]'), t = b && document.getElementById('admanntext'); if (!t) return; t.value = READY[+b.dataset.pvq]; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); });

  const host = document.getElementById('settings'); if (!host) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const fill = () => { const a = document.getElementById('gthq'), b = document.getElementById('gtuse'); if (a && !a.firstChild) office(a); if (b && !b.firstChild) usage(b); document.querySelectorAll('#settings .admprev:empty').forEach(preview); };
  new MutationObserver(fill).observe(host, { childList: true, subtree: true }); new MutationObserver(wake).observe(host, { attributes: true, attributeFilter: ['class'] }); fill();
})();
