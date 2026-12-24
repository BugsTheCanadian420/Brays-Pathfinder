(() => {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const N = (v) => (+v || 0).toLocaleString(), TZ = 'America/Edmonton', D = () => window.__gtHQd || {};
  const ago = (t) => { if (!t) return 'never'; const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? ' day ago' : ' days ago'); };
  const dayKey = (n) => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA', { timeZone: TZ });
  const DID = { 'changed the role of': "changed someone's role", renamed: 'renamed an account', unlocked: 'unlocked an account', suspended: 'suspended an account', 'deleted the account': 'deleted an account', 'lifted the suspension of': 'lifted a suspension', 'ended every sign-in of': 'signed someone out everywhere', 'set the password to 123456 for': 'reset a password', 'made an access key for': 'made an access key', 'took back the access key of': 'took back an access key' };
  const did = (a) => DID[a] || String(a || '').replace(/ (of|for)$/, '');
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
    const D1 = sheet(), fem = FEM.test(L.style), c = L.top, R = ramp(c), K = ramp(L.skin), hd = (p === 'idle' || p === 'stand' || p === 'sit') && f ? 1 : 0, ax = fem ? 13 : 15; let S;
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
    if (p === 'sit') {
      for (const l of [-10, 2]) { S = sheet(); solid(S, -3, Array.from({ length: 18 }, (_, i) => (i < 8 ? [l - 1, l + 8] : [l, l + 7])), '#3a4470', 0, 0.62, 0.7); lay(D1, S, '#12122a'); S = sheet(); solid(S, 14, [[l, l + 7], [l - 1, l + 8], [l - 1, l + 8], [l - 1, l + 8]], '#3c3444'); lay(D1, S, '#0f0b14'); }
    }
    headArt(D1, L, { blink, alert: p === 'alert', look: p === 'type' }, hd);
    const arm = (pts, hand) => { S = sheet(); limb(S, pts, fem ? 3.2 : 3.8, c); lay(D1, S, INK(c)); S = sheet(); limb(S, [hand, [hand[0] + 0.6, hand[1]]], 2.5, L.skin); lay(D1, S, INK(L.skin)); };
    if (p === 'stand') { const up = sip ? -8 : 0; arm([[-ax, -20], [-ax - 1, -11], [-ax, -4]], [-ax, -1]); arm([[ax - 1, -20], [ax + 1, -11], [11, -10 + up]], [9, -11 + up]); S = sheet(); solid(S, -17 + up, [[3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [4, 7]], '#f0ece4'); for (let x = 3; x < 9; x++) put(S, x, -17 + up, '#7a4a28'); lay(D1, S, '#2a2230'); }
    else if (p === 'sit') { arm([[-ax, -20], [-ax - 1, -12], [-8, -9]], [-5, -9]); arm([[ax - 1, -20], [ax, -12], [7, -9]], [4, -9]); S = sheet(); solid(S, -16, Array.from({ length: 9 }, () => [-3, 2]), '#181b28'); for (let x = -2; x < 2; x++) for (let y = -15; y < -9; y++) put(S, x, y, (x + y + f) & 3 ? '#6fd3ea' : '#eafcff'); lay(D1, S, '#0a0b12'); }
    else if (p === 'alert') { arm([[-ax, -20], [-ax - 1, -10], [-8, -6]], [-5, -5]); arm([[ax - 1, -20], [ax + 5, -21], [ax + 5 + f, -31]], [ax + 5 + f * 2, -36]); }
    else { const k = p === 'type' ? f : 0; arm([[-ax, -20], [-ax - 1, -10], [-9, -6 - k]], [-5, -5 - k]); arm([[ax - 1, -20], [ax, -10], [8, -6 + k - (p === 'type' ? 1 : 0)]], [4, -5 + k - (p === 'type' ? 1 : 0)]); }
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const g = cv.getContext('2d'); D1.forEach((q, i) => { if (q) { g.fillStyle = q; g.fillRect(i % PW, (i / PW) | 0, 1, 1); } }); return cv;
  }
  const KEEP = {};
  function person(g, id, x, y, o) {
    const p = o.sit ? 'sit' : o.stand ? 'stand' : o.alert ? 'alert' : o.type ? 'type' : 'idle', f = p === 'type' ? Math.floor(o.t * 7) & 1 : p === 'alert' ? Math.floor(o.t * 5) & 1 : Math.sin(o.t * 1.7) > 0 ? 1 : 0, sip = p === 'stand' && Math.sin(o.t * 0.8) > 0.75, k = [id, p, f, o.blink ? 1 : 0, sip ? 1 : 0].join('|');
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
  const mus = () => (window.__gtMusic && window.__gtMusic.now ? window.__gtMusic.now() : null);
  let NP = [], npAt = 0, npBusy = false;
  const playing = () => { const s = mus(), on = s && s.p, t = Date.now(); return [...(on ? [{ n: D().me || 'You', t: s.t, a: s.a, c: s.c, sec: s.sec }] : []), ...NP.filter((x) => x.till > t && !(x.me && on))]; };
  async function npLoad(force) {
    if (npBusy || !window.gt || !gt.muNow || (!force && Date.now() - npAt < 25e3)) return false; npBusy = true; npAt = Date.now(); const was = npKey();
    try { const r = await gt.muNow(); NP = r.map((x) => ({ ...x, c: x.id && window.__gtMusic && window.__gtMusic.cover ? window.__gtMusic.cover(x.id) : '' })); } catch (e) {   }
    npBusy = false; return npKey() !== was;
  }
  const npKey = () => playing().map((x) => x.n + '|' + x.t).join('/');
  const ver = (v) => String(v || '').split(/[.-]/).map((x) => (/^\d+$/.test(x) ? x.padStart(5, '0') : x === 'beta' ? '0' : x)).join('.') + (/-/.test(v) ? '' : '.9');
  const lvName = (lv) => (((D().lvs || []).find((x) => x[0] === lv) || [])[1]) || (lv === 'on' ? 'Everyone' : lv === 'off' ? 'Nobody' : 'A role that was removed');
  const V = (v, n) => ['view', v, n], PL = (n, a, b) => N(n) + ' ' + (+n === 1 ? a : b);
  function build() {
    const d = D(), u = d.use || {}, log = d.log || [], acc = d.acc || [], cat = d.cat || [], keys = d.keys || [], now = Date.now(), WK = 6048e5; W = {};
    const add = (id, name, job, state, status, facts, ops, x) => { W[id] = { id, name, job, state, status, facts: facts.filter(Boolean), ops: ops.filter(Boolean), ...(x || {}) }; return id; };
    const line = (e) => [did(e.a) + (e.a === 'changed switches' && e.d ? ': ' + e.d : ''), ago(e.t)];
    const own = (id, name) => {
      const mine = log.filter((e) => String(e.by || '').toLowerCase().includes(id)), l = mine[0], here = String(d.me || '').toLowerCase().includes(id), fresh = here || (l && now - l.t < 36e5);
      add(id, name, 'Owner', fresh ? 'working' : 'idle', here ? 'Here now, looking at this page' : l ? 'Last change ' + ago(l.t) : 'No changes in the list yet', [['Changes today', mine.filter((e) => now - e.t < 864e5).length], ['Changes this week', mine.filter((e) => now - e.t < WK).length]], [V('log', 'Recent actions'), V('roles', 'Roles'), V('keys', 'Access keys')], { listT: 'Last things done', list: mine.slice(0, 4).map(line) });
    };
    own('bray', 'Bray'); own('manta', 'Manta');
    const h = d.help; add('reception', 'Receptionist', 'Help requests and visitors', h ? 'alert' : h === null ? 'idle' : 'working', h === null ? 'The help requests have not loaded yet' : h ? PL(h, 'request is', 'requests are') + ' waiting for an answer' : 'Nobody is waiting for an answer', [h !== null && ['Waiting', h], ['Blocked from asking', (d.blocks || []).length], !u.off && d.use && ['In the lobby today', N(u.today)]], [['godesk', '', h ? 'Answer them' : 'Open Help desk'], V('help', 'Help requests')], { listT: 'Waiting', list: (d.asks || []).map((a) => [a.k + (a.t ? ': ' + a.t : ''), a.at ? ago(a.at) : '']) });
    const mu = cat.find((c) => c.k === 'opt-music'), np = mus(), pl = playing(); add('dj', 'DJ', 'Music for everyone', pl.length ? 'working' : 'idle', pl.length ? PL(pl.length, 'person is', 'people are') + ' listening right now' : mu && mu.lv === 'off' ? 'The music player is switched off' : np ? 'Your song is paused' : 'Nobody is listening right now', [], [['tab', 'music', 'Open Music'], V('music', 'Songs and uploads')], { fk: ['opt-music', 'opt-musicsecret'], dj: 1 });
    const bk = log.find((e) => /backup/i.test(e.a || '')), old = !bk || now - bk.t > 14 * 864e5; add('clerk', 'Clerk', 'Backups', bk && !old ? 'working' : 'idle', bk ? 'Last backup downloaded ' + ago(bk.t) + (old ? ', time for a new one' : '') : 'No backup in the latest changes, time for one', [['Accounts in it', N(acc.length)], ['Changes on record', N(log.length)]], [['backup', '', 'Download a backup'], ['logdl', '', 'Save the changes list'], V('log', 'Recent actions')], { note: 'This is the backup you download here. The automatic ones on the Linux PC are not shown.' });
    const lock = acc.filter((a) => a.locked).length, sus = acc.filter((a) => a.suspended).length, out = keys.filter((k) => k.exp && k.exp < now).length; add('guard', 'Guard', 'Accounts and safety', lock ? 'alert' : 'working', lock ? PL(lock, 'account is', 'accounts are') + ' locked out' : 'Nobody is locked out', [['Locked out', lock], ['Suspended', sus], ['Working access keys', keys.length - out], ['Keys that ran out', out]], [lock ? ['view', 'acc', 'See who is locked', 'locked'] : V('acc', 'Accounts'), sus ? ['view', 'acc', 'Suspended', 'sus'] : null, V('keys', 'Access keys')]);
    add('reporter', 'Reporter', 'Announcements and tab notes', d.ann || d.notes ? 'working' : 'idle', d.ann ? 'An announcement is showing now' : d.notes ? PL(d.notes, 'tab note is', 'tab notes are') + ' showing' : 'Nothing is being announced', [d.ann && ['Posted', ago(d.ann.at)], d.ann && ['Ends', d.ann.until ? new Date(d.ann.until).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'When you remove it'], ['Tab notes showing', d.notes || 0]], [V('ann', d.ann ? 'Change the announcement' : 'Post an announcement'), V('tabn', 'Tab notes')], d.ann ? { listT: 'On air', list: [[d.ann.text, '']] } : {});
    const vs = (u.vers || []).slice().sort((a, b) => (ver(a.v) < ver(b.v) ? 1 : -1)), top = vs.find((x) => !/-/.test(x.v)), kd = (f) => (u.kinds || []).filter(f).reduce((a, x) => a + (+x.n || 0), 0); add('courier', 'Courier', 'Updates', vs.length ? 'working' : 'idle', top ? 'Newest regular version in use: ' + top.v : vs.length ? 'Newest version in use: ' + vs[0].v : 'No versions reported yet', vs.length ? [['On the beta this week', N(kd((x) => x.c === 'beta'))], ['On the regular version', N(kd((x) => x.c !== 'beta'))]] : [], [['sec', "What's new", "What's new"]], { listT: 'People on each version this week', list: vs.slice(0, 5).map((x) => [x.v, N(x.n)]) });
    const un = !d.use || u.off, ds = un ? [] : days(u), full = ds.slice(0, -1).slice(-7), best = ds.reduce((a, x) => (!a || x.n > a.n ? x : a), null); add('analyst', 'Analyst', 'People using Pathfinder', un ? 'idle' : 'working', un ? 'No numbers right now' : N(u.today) + ' today, ' + N(u.week) + ' this week', un ? [] : [['Today', N(u.today)], ['Last 7 days', N(u.week)], ['Last 30 days', N(u.month)], full.length ? ['Average a day', N(Math.round(full.reduce((a, x) => a + x.n, 0) / full.length * 10) / 10)] : null, best && best.n ? ['Busiest day', dl(best.day) + ' (' + N(best.n) + ')'] : null], [V('home', 'Open Overview')]);
    const nw = (t) => acc.filter((a) => a.created && now - a.created < t).length, last = acc.reduce((a, x) => Math.max(a, x.created || 0), 0); add('scout', 'Scout', 'New accounts', nw(WK) ? 'working' : 'idle', nw(WK) ? N(nw(WK)) + ' new this week' : 'Nobody new this week', [['New today', nw(864e5)], ['New this week', nw(WK)], ['New in 30 days', nw(2592e6)], ['All accounts', N(acc.length)], last && ['Newest one', ago(last)]], [V('acc', 'Open Accounts')]);
    const off = cat.filter((c) => c.lv === 'off'), lim = cat.filter((c) => c.lv !== 'on'); add('engineer', 'Engineer', 'Feature switches', 'working', off.length ? N(off.length) + ' switched off' : 'Everything is switched on', [['Switches', cat.length], ['Not for everyone', lim.length], ['Switched off', off.length]], [V('sw', 'All the switches')], { picks: lim.map((c) => ['f:' + c.k, c.name, lvName(c.lv)]) });
    if (!un) add('visitors', 'Visitors', 'People who opened Pathfinder today', u.today ? 'working' : 'idle', u.today ? PL(u.today, 'person', 'people') + ' so far today' : 'Nobody yet today', [['Signed in', N(u.todayAcc)], ['Without an account', N(Math.max(0, u.today - u.todayAcc))], ...(() => { const t = ds[ds.length - 1] || {}; return [['On the app', N(t.app)], ['On the website', N(t.web)], ['On a phone', N(t.ph)], ['On the beta', N(t.beta)]]; })()], [V('home', 'Open Overview')], { crowd: 1, note: 'Each seat is one person who opened Pathfinder today. It checks in once a day with no name, so this is not who is on it this minute.' });
    const G = {}, brk = [], studio = ['dj'];
    cat.forEach((c) => {
      const id = 'f:' + c.k, nm = String(c.name || c.k), tab = /^tab-/.test(c.k), was = (e) => String(e.d || '').split(', ').find((x) => x.startsWith(nm + ': ')), hist = log.filter((e) => e.a === 'changed switches' && was(e));
      add(id, nm.replace(/ tab$/i, ''), tab ? 'Tab' : 'Feature', c.lv === 'off' ? 'idle' : 'working', c.lv === 'off' ? 'Switched off, so on a break' : c.lv === 'on' ? 'Working for everyone' : 'Working for: ' + lvName(c.lv), [], [tab ? ['tab', c.k.slice(4), 'Open this tab'] : c.k === 'opt-music' ? ['tab', 'music', 'Open Music'] : null, V('sw', 'All the switches')], { fk: [c.k], about: c.about, listT: 'Changes to it', list: hist.slice(0, 4).map((e) => [was(e).slice(nm.length + 2) + (e.by ? ', set by ' + e.by : ''), ago(e.t)]) });
      if (c.lv === 'off') brk.push(id); else if (c.k === 'opt-music') studio.push(id); else (G[c.lv] = G[c.lv] || []).push(id);
    });
    const ord = (d.lvs || []).map((x) => x[0]), gs = Object.keys(G).sort((a, b) => (ord.indexOf(a) + 1 || 99) - (ord.indexOf(b) + 1 || 99));
    const R = (id, n, who, wide, prop, slim, x) => ({ id, n, who, wide, prop, slim, ...(x || {}) });
    ROOMS = [R('front', 'Front desk and lobby', ['reception'], 12, '', 12, { kind: 'lobby' }), R('boss', "Boss's office", ['bray', 'manta'], 5, 'shelf', 7), R('server', 'Server room', ['engineer'], 3, 'racks', 5), R('music', 'Music studio', studio, 4, 'decks', 6), R('safe', 'Vault and security', ['guard', 'clerk'], 4, '', 6), R('news', 'Newsroom', ['reporter', 'courier'], 4, '', 6), R('stats', 'Analytics', ['analyst', 'scout'], 4, '', 6)];
    const lim2 = gs.filter((lv) => lv !== 'on'), bl = G.on ? [R('c:on', 'Everyone', G.on, 12, '', 12, { kind: 'cubes', low: 1, sub: 'open to everybody' })] : [];
    if (lim2.length) bl.push(R('c:lim', lim2.length === 1 ? lvName(lim2[0]) : 'Not for everyone yet', lim2.flatMap((lv) => G[lv]), 12, '', 12, { kind: 'cubes', low: 1, sub: lim2.length === 1 ? (lim2[0] === 'owner' ? 'just the owners' : 'and the roles above') : lim2.map((lv) => lvName(lv) + ' ' + N(G[lv].length)).join(', ') })); bl.push(R('break', 'Break room', brk, 12, 'vend', 12, { kind: 'break', low: 1, sub: 'switched off' }));
    const share = (L, per, min, key) => { for (let i = 0; i < L.length; i += per) { const row = L.slice(i, i + per); let left = 12 - min * row.length; row.forEach((x) => { x[key] = min; (x.row = x.row || {})[key] = row; }); while (left-- > 0) row.slice().sort((a, b) => b.who.length / b[key] - a.who.length / a[key])[0][key]++; } };
    const small = bl.filter((x) => x.id !== 'c:on'); share(small, 3, 3, 'wide'); share(small, 2, 4, 'slim'); ROOMS.push(...bl); ROOMS.forEach((x) => { x.span = x.wide; });
  }

  const VIS = { day: '', n: -1, at: [] }, DOOR = 28, WALK = 5200;
  function guests() {
    const n = Math.min(60, +((D().use || {}).today) || 0), k = dayKey(0), t = performance.now(); if (VIS.day !== k || n < VIS.n) { VIS.day = k; VIS.n = -1; VIS.at = []; }
    if (VIS.n < 0) VIS.at = Array.from({ length: n }, () => -1e9); else for (let i = VIS.n; i < n; i++) VIS.at[i] = t + (i - VIS.n) * 1500;
    VIS.n = n; return n;
  }

  function sun() {
    const n = new Date(), day = (n - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5, dec = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365) * Math.PI / 180, la = 53.55 * Math.PI / 180, ha = Math.acos(Math.max(-1, Math.min(1, -Math.tan(la) * Math.tan(dec)))) * 12 / Math.PI;
    let r = n.getUTCHours() + n.getUTCMinutes() / 60 - 19.57; if (r < -12) r += 24; return ha - Math.abs(r);
  }
  const WALL = 74;
  function back(g, r) {
    const w = r.w, h = r.h, low = !!r.low, wall = low ? 34 : WALL, e = sun(), sky = e > 1 ? ['#5b9be6', '#b9dcff'] : e > -0.7 ? ['#46366f', '#e8946b'] : ['#0a0f2b', '#2b2a5c'];
    g.fillStyle = vgrad(g, 0, wall, '#3a3358', '#2b2645'); g.fillRect(0, 0, w, wall); g.fillStyle = vgrad(g, wall, h, '#4b3427', '#2f2019'); g.fillRect(0, wall, w, h - wall);
    for (let y = wall, i = 0; y < h; y += 9, i++) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y, w, 1); for (let x = (i % 2) * 24; x < w; x += 48) g.fillRect(x, y, 1, 9); g.fillStyle = 'rgba(255,220,180,.05)'; g.fillRect(0, y + 1, w, 1); }
    rr(g, 0, wall - 3.5, w, 3.5, 0, '#1d1930');
    const win = (x, y, ww, wh) => {
      rr(g, x - 2, y - 2, ww + 4, wh + 4, 2.5, '#17142a'); g.save(); g.fillStyle = vgrad(g, y, y + wh, sky[0], sky[1]); g.fillRect(x, y, ww, wh);
      if (e < 0) for (let i = 0; i < 12; i++) box(g, x + ((i * 37 + x) % (ww - 1)), y + ((i * 13) % (wh * 0.6)), 1, 1, i % 3 ? 'rgba(255,255,255,.45)' : '#ffffff');
      for (let i = 0; i * 7 < ww; i++) { const bh = Math.round(wh * (0.22 + (((i * 31 + x) | 0) % 9) / 22)), bw = Math.min(6, ww - i * 7); g.fillStyle = e > 1 ? '#5d6f98' : '#12122c'; g.fillRect(x + i * 7, y + wh - bh, bw, bh); if (e < 1 && bw > 4) { g.fillStyle = '#ffd37a'; if (i % 3) g.fillRect(x + i * 7 + 1, y + wh - bh + 2, 1, 1); if (i % 2) g.fillRect(x + i * 7 + 4, y + wh - bh + 5, 1, 1); } }
      g.restore(); box(g, x + ww / 2 - 1, y, 2, wh, '#17142a'); box(g, x - 2, y + wh + 2, ww + 4, 1, '#4a4270');
    };
    if (low) for (let x = 12; x + 50 < w; x += 92) win(x, 7, 44, 17); else for (let x = r.kind === 'lobby' ? 58 : 12; x + 54 < w; x += 74) win(x, 9, 48, 26);
    if (r.kind === 'lobby') lobby(g, r);
    if (r.kind === 'break') {
      let y = r.last + 46; const x = w / 2;
      for (let i = 0; y < h - 4; i++, y += 78) { rr(g, x - 56, y - 14, 112, 24, 8, i % 2 ? '#3b2f5c' : '#5a2530'); if (i % 2) { rr(g, x - 26, y - 20, 52, 5, 2.5, '#c98a4b'); rr(g, x - 20, y - 15, 3, 15, 1, '#7c5133'); rr(g, x + 17, y - 15, 3, 15, 1, '#7c5133'); rr(g, x - 9, y - 25, 5, 5, 1, '#f4f1ea'); rr(g, x + 5, y - 25, 5, 5, 1, '#f4f1ea'); } else prop(g, { prop: 'couch' }, x, y); plant(g, x - 58, y - 6); plant(g, x + 58, y - 6); }
    }
    for (const p of r.pos) {
      if (p.k === 'desk') { const q = g.createRadialGradient(p.x, 50, 4, p.x, 50, 52); q.addColorStop(0, 'rgba(255,205,140,.17)'); q.addColorStop(1, 'rgba(255,205,140,0)'); g.fillStyle = q; g.fillRect(p.x - 52, 0, 104, h); el(g, p.x, 116, 42, 4, 'rgba(0,0,0,.28)'); }
      else if (p.k === 'prop') prop(g, r, p.x, p.y);
      else if (p.k === 'cube') { rr(g, p.x - 30, p.y - 56, 60, 57, 2, '#262c40'); g.fillStyle = vgrad(g, p.y - 54, p.y, '#5f6c90', '#444f6e'); g.fillRect(Math.round(p.x) - 29, Math.round(p.y) - 53, 58, 53); box(g, p.x - 30, p.y - 56, 60, 2, '#aab5d2'); box(g, p.x - 30, p.y - 54, 60, 1, '#7d89ab'); box(g, p.x + 13, p.y - 49, 6, 7, '#f5e6a3'); box(g, p.x + 14, p.y - 47, 4, 1, '#b5a25a'); box(g, p.x + 14, p.y - 45, 3, 1, '#b5a25a'); box(g, p.x + 21, p.y - 48, 7, 5, '#bcd8f5'); box(g, p.x + 21, p.y - 45, 7, 2, '#5f9a6a'); }
    }
  }
  function lobby(g, r) {
    rr(g, DOOR - 19, 14, 38, 60, 2, '#17142a'); rr(g, DOOR - 16, 24, 32, 50, 1, '#b98a4e'); for (const s of [-1, 1]) { g.fillStyle = vgrad(g, 26, 73, '#8fd0ea', '#3f6f94'); g.fillRect(DOOR + (s < 0 ? -14 : 1), 26, 13, 47); box(g, DOOR + (s < 0 ? -12 : 3), 28, 2, 40, 'rgba(255,255,255,.35)'); box(g, DOOR + (s < 0 ? -3 : 1), 48, 2, 9, '#ffe08a'); }
    rr(g, DOOR - 13, 16, 26, 6, 1, '#1f7a52'); box(g, DOOR - 8, 18, 16, 2, '#c9ffe3'); rr(g, DOOR - 20, 80, 40, 12, 3, '#4b2a52'); rr(g, DOOR - 17, 82, 34, 8, 2, '#7a4a86');
    if (r.h > 200) prop(g, { prop: 'vend' }, 62, 202);
    r.couch.forEach(({ x, y }, i) => { el(g, x, y + 21, 48, 4, 'rgba(0,0,0,.3)'); const c = ['#1b9a8f', '#7a5bd0', '#c4703a'][i % 3]; rr(g, x - 42, y - 33, 84, 42, 7, dk(c, 0.35)); rr(g, x - 39, y - 30, 38, 34, 5, dk(c, 0.16)); rr(g, x + 1, y - 30, 38, 34, 5, dk(c, 0.16)); rr(g, x - 38, y - 1, 37, 9, 3, lt(c, 0.12)); rr(g, x + 1, y - 1, 37, 9, 3, lt(c, 0.12)); rr(g, x - 40, y + 8, 80, 12, 3, dk(c, 0.3)); rr(g, x - 47, y - 14, 10, 34, 4, dk(c, 0.08)); rr(g, x + 37, y - 14, 10, 34, 4, dk(c, 0.08)); });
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
    if (r.kind === 'lobby') {
      const mv = !still(), now = performance.now(), at = (i) => (mv ? (now - VIS.at[i]) / WALK : 1);
      (r.seat || []).forEach((q, i) => { if (at(i) >= 1) person(g, 'v' + VIS.day + i, q.x, q.y, { t: t + i * 1.7, sit: true, blink: (t + i * 0.9) % 4.7 < 0.13 }); });
      (r.seat || []).forEach((q, i) => { const a = at(i); if (a >= 0 && a < 1) { const e = Math.min(1, a / 0.94); person(g, 'v' + VIS.day + i, DOOR + (q.x - DOOR) * e, 100 + Math.round((q.y - 99) * e) - (Math.sin(t * 11) > 0 ? 1 : 0), { t: 0, stand: true }); } });
    }
    for (const p of r.pos) {
      if (p.k === 'prop') {
        if (r.prop === 'racks') for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) box(g, p.x + s * 17 - 8 + k * 3, p.y - 56 + i * 8, 2, 1, Math.sin(t * (2 + k) + i * 5 + s) > 0 ? '#46dd93' : '#16402c');
        if (r.prop === 'decks' && W.dj.state === 'working') for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; g.globalAlpha = 1 - q; pic(g, p.x - 14 + i * 14 + Math.sin(t * 2 + i) * 3, p.y - 34 - q * 52, ['..kkkk', '..k..k', '..k..k', 'kkk.kk', 'kkk.kk'], { k: ['#ff8ad0', '#7fe3ff', '#ffd36e'][i] }); g.globalAlpha = 1; }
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
#gthq .hqs{position:relative;z-index:6;display:flex;flex-wrap:wrap;gap:10px 30px;align-items:center;padding:12px 16px;margin:0 0 12px;border:1px solid var(--l);border-radius:12px;background:linear-gradient(100deg,rgba(124,92,240,.16),rgba(18,20,34,.7) 45%,rgba(230,160,60,.1))}
#gthq .hqs>div,#gthq .hqs>.bad{display:flex;flex-direction:column;text-align:left}#gthq .hqs>.bad{background:none!important;border:0!important;padding:0!important;box-shadow:none!important;cursor:pointer;font:inherit}#gthq .hqs>*>b{font-size:21px;line-height:1.15;font-variant-numeric:tabular-nums}#gthq .hqs>*>span{font-size:12.5px;color:var(--dim)}#gthq .hqs .bad b{color:#ff8b98}
#gthq .hqs>.hqnv{display:flex;flex-direction:row;gap:8px;margin-left:auto;flex-wrap:wrap}#gthq .hqd{position:relative}
#gthq .hqd>button{display:flex;align-items:center;gap:8px;min-height:38px;padding:0 13px!important;border-radius:10px!important;border:1px solid rgba(255,255,255,.16)!important;background:rgba(10,12,24,.55)!important;color:#eceef5!important;font-size:13.5px;font-weight:600;cursor:pointer}#gthq .hqd>button:hover,#gthq .hqd.open>button{border-color:#e8b84a!important}
#gthq .hqd>button em{font-style:normal;font-size:12px;font-weight:600;color:#e8b84a}#gthq .hqd svg{width:11px;height:8px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .15s}#gthq .hqd.open svg{transform:rotate(180deg)}
#gthq .hqdp{position:absolute;top:calc(100% + 8px);right:0;width:min(400px,80vw);max-height:min(460px,60vh);overflow:auto;padding:14px 16px;border:1px solid rgba(255,255,255,.18);border-radius:12px;background:#171a2c;box-shadow:0 18px 50px rgba(0,0,0,.6);font-size:13px}#gthq .hqdp[hidden]{display:none}#gthq .hqdp p{margin:0 0 12px;font-size:13px;color:var(--dim)}#gthq .hqdp>button{margin-top:12px}
#gthq .hqm{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:12px;align-items:start}
#gthq .hqr{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:10px}
#gthq .hqrm{min-width:0;border:1px solid var(--l);border-radius:12px;overflow:hidden;background:#141626}
#gthq .hqrm h4{display:flex;align-items:center;gap:8px;margin:0;padding:7px 12px;font-size:13.5px;font-weight:650;color:#eceef5;border-bottom:1px solid var(--l)}
#gthq .hqrm h4 small{font-size:12px;font-weight:500;color:var(--dim)}#gthq .hqrm h4 i{margin-left:auto;overflow:hidden;text-overflow:ellipsis;font-style:normal;font-size:12px;font-weight:500;color:var(--dim);white-space:nowrap}#gthq .hqrm h4 i.alert{color:#ff9aa5}#gthq .hqrm h4 i.working{color:#72dba4}
#gthq .hqc{position:relative;overflow:hidden}#gthq canvas{display:block;image-rendering:pixelated}
#gthq .hqp{position:absolute;transform:translateX(-50%);display:flex;align-items:flex-end;justify-content:center;border-radius:8px;cursor:pointer;outline:none}
#gthq .hqp span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 7px;border-radius:7px;font-size:11.5px;line-height:1.35;color:#eceef5;background:rgba(10,12,24,.86);border:1px solid rgba(255,255,255,.14)}
#gthq .hqp span.pl{position:absolute;left:50%;transform:translateX(-50%);max-width:100%;height:20px;padding:0 5px;border-radius:3px;font-size:11.5px;line-height:18px;font-weight:700;color:#2b1806;background:linear-gradient(#fbe9bd,#dcb063 55%,#c1914a);border:1px solid #5c3d17;box-shadow:0 1px 0 rgba(255,255,255,.55) inset,0 2px 4px rgba(0,0,0,.5)}
#gthq .hqnow{position:absolute;left:8px;right:8px;top:6px;padding:3px 10px 4px;border-radius:7px;background:rgba(9,8,20,.92);border:1px solid #c06bff;box-shadow:0 0 14px rgba(192,107,255,.45);font-size:12px;line-height:17px;color:#eceef5;pointer-events:none}#gthq .hqnow span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gthq .hqnow em{font-style:normal;font-weight:700;color:#ffd36e}
#gthq .hqls{display:grid;gap:8px;margin:0 0 14px;max-height:270px;overflow:auto;scrollbar-width:thin}#gthq .hqls>div{display:grid;grid-template-columns:38px minmax(0,1fr);gap:10px;align-items:center}#gthq .hqls img,#gthq .hqls i{width:38px;height:38px;border-radius:7px;object-fit:cover}#gthq .hqls i{display:grid;place-items:center;font-style:normal;font-size:18px;background:linear-gradient(135deg,#7c5cf0,#e0385a)}#gthq .hqls b,#gthq .hqls small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gthq .hqls b{font-size:13.5px;color:#fff}#gthq .hqls small{font-size:12.5px;color:#cfd3df}
#gthq .hqp:hover span{border-color:#a08bff}#gthq .hqp.alert span{border-color:#ff7382}#gthq .hqp.alert span.pl{border-color:#8a1526;background:linear-gradient(#ffd0d5,#ef7482);color:#3b0610}#gthq .hqp.on span.pl{background:#fff;border-color:#e8b84a;box-shadow:0 0 0 2px #e8b84a}#gthq .hqp.on span:not(.pl){background:#e8b84a;border-color:#e8b84a;color:#181206}#gthq .hqp:focus-visible{box-shadow:0 0 0 2px #e8b84a}
#gthq .hqpn{position:sticky;top:calc(var(--hqt,0px) + 12px);max-height:calc(100vh / var(--br-big,1) - var(--hqt,0px) - 24px);overflow:auto;border-radius:12px;scrollbar-width:thin}#gthq .hqpn[hidden]{display:none}#gthq .hqx{position:absolute;top:20px;right:22px;z-index:1;display:none;width:32px;height:32px;padding:0!important;border-radius:50%!important;border:0!important;background:rgba(10,12,24,.7)!important;color:#fff!important;font-size:19px;line-height:1;cursor:pointer}
#gthq .hqcd{position:relative;border:1px solid var(--l);border-radius:12px;background:#141626;padding:14px 16px}
#gthq .hqcd h4{margin:0 0 2px;font-size:16px;color:#fff}#gthq .hqcd p{margin:0 0 10px;font-size:13px;color:var(--dim)}#gthq .hqcd p.st{color:#eceef5;font-size:14px}#gthq .hqcd p.st.alert{color:#ff9aa5}#gthq .hqcd p.nt{margin:12px 0 0;font-size:12.5px}#gthq .hqcd h5{margin:4px 0 8px;font-size:13px;font-weight:650;color:#fff}#gthq .hqo{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
#gthq .hqw{margin:0 0 14px}#gthq .hqw b{display:block;margin-bottom:7px;font-size:13px}#gthq .hqw>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#gthq .hqw button{min-height:34px;padding:4px 8px!important;border-radius:8px!important;border:1px solid var(--l)!important;background:rgba(255,255,255,.045)!important;color:#cfd3df!important;font-size:12.5px;cursor:pointer}#gthq .hqw button:hover{border-color:#a08bff!important}#gthq .hqw button.on{background:#e8b84a!important;border-color:#e8b84a!important;color:#181206!important;font-weight:650}
#gthq .hqk{display:grid;gap:6px}#gthq .hqk button{display:flex;justify-content:space-between;gap:10px;align-items:center;min-height:32px;padding:4px 10px!important;border-radius:8px!important;border:1px solid var(--l)!important;background:rgba(255,255,255,.045)!important;color:#eceef5!important;font-size:12.5px;cursor:pointer;text-align:left}#gthq .hqk small{color:var(--dim)}#gthq .hqk button:hover{border-color:#a08bff!important}
#gthq .hqnp{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px 12px;align-items:center;margin:0 0 14px;padding:12px;border-radius:10px;background:linear-gradient(120deg,rgba(124,92,240,.28),rgba(224,56,90,.16))}#gthq .hqnp img,#gthq .hqnp>i{width:58px;height:58px;border-radius:8px;object-fit:cover}#gthq .hqnp>i{display:grid;place-items:center;font-style:normal;font-size:26px;background:rgba(0,0,0,.35)}#gthq .hqnp b{display:block;font-size:14.5px;color:#fff;overflow-wrap:anywhere}#gthq .hqnp small{display:block;font-size:12.5px;color:#cfd3df}#gthq .hqnp em{font-style:normal;padding:1px 7px;border-radius:99px;background:#c06bff;color:#140a1c;font-size:11.5px;font-weight:650}
#gthq .hqnp>p,#gthq .hqpr,#gthq .hqnb{grid-column:1/-1;margin:0!important}#gthq .hqpr span{display:block;height:5px;margin-bottom:5px;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden}#gthq .hqpr i{display:block;height:100%;background:linear-gradient(90deg,#c06bff,#ffb23e)}#gthq .hqnb{display:flex;gap:8px}#gthq .hqnb button{flex:1}
#gthq .hqf span{overflow-wrap:anywhere;min-width:0}#gthq .hqcd dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;margin:0 0 12px;font-size:13px}#gthq .hqcd dt{color:var(--dim)}#gthq .hqcd dd{margin:0;text-align:right;font-weight:600;overflow-wrap:anywhere}
#gthq .hqpt{border-radius:9px;overflow:hidden;margin:0 0 12px}
#gthq .hqf{display:flex;flex-direction:column;gap:7px;font-size:13px}#gthq .hqf div{display:flex;gap:10px;justify-content:space-between}#gthq .hqf small{flex:none;color:var(--dim);font-size:12px}
#gthq .hqg{display:flex;flex-direction:column;gap:9px;font-size:13px}#gthq .hqg div span{display:flex;justify-content:space-between;margin-bottom:4px}#gthq .hqg small{color:var(--dim);font-size:12px}#gthq .hqg em{display:block;height:5px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}#gthq .hqg em i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#8b7bff,#e8b84a)}
#gthq.mid .hqm{display:block}#gthq.mid .hqpn{top:auto;bottom:12px;z-index:5;max-height:calc(52vh / var(--br-big,1));margin-top:12px;box-shadow:0 -10px 50px rgba(0,0,0,.65)}#gthq.mid .hqx{display:block}#gthq.mid .hqcd{padding-bottom:64px}#gthq.mid .hqpt{float:left;width:150px;margin:0 16px 10px 0}#gthq.mid .hqcd dl,#gthq.mid .hqw,#gthq.mid .hqnp,#gthq.mid .hqcd h5{clear:both}#gthq.sm .hqs>.hqnv{margin-left:0}#gthq.sm .hqdp{right:auto;left:0}#gthq.sm .hqr{grid-template-columns:minmax(0,1fr)}#gthq.sm .hqrm{grid-column:auto!important}
#gtuse{--l:rgba(255,255,255,.09);--dim:#a3a8b8;color:#eceef5;display:flex;flex-direction:column;gap:12px;margin-top:14px}#gtuse *{box-sizing:border-box}
#gtuse .uc{position:relative;min-width:0;border:1px solid var(--l);border-radius:14px;background:#0f1220;overflow:hidden}
#gtuse .u3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}#gtuse .u4{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.5fr);gap:12px}
#gtuse .uh1{padding:14px 18px 62px}#gtuse .uh1 small{display:block;font-size:13px;color:var(--dim)}#gtuse .uh1 b{display:block;font-size:42px;line-height:1.1;font-weight:750;color:#fff}#gtuse .uh1 span{font-size:13px;color:#cfd3df}#gtuse .uh1 svg{position:absolute;left:0;right:0;bottom:0;width:100%;height:54px;display:block}
#gtuse .uch1{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:13px 18px 0}#gtuse .uch1 h4,#gtuse .ud h4{margin:0;font-size:14.5px;color:#fff}#gtuse .key{display:flex;gap:14px;margin-left:auto;font-size:12.5px;color:#cfd3df}#gtuse .key i,#gtuse .ud li i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;background:var(--c)}
#gtuse .plot{position:relative;height:290px;margin:6px 10px 8px}#gtuse .plot svg{width:100%;height:100%;display:block;outline:none}#gtuse .plot text{font-size:12px;fill:#a3a8b8;font-family:inherit}
#gtuse .tip{position:absolute;pointer-events:none;transform:translate(-50%,-112%);padding:8px 11px;border-radius:9px;background:#1c2036;border:1px solid rgba(255,255,255,.18);font-size:12.5px;line-height:1.5;white-space:nowrap;color:#eceef5}#gtuse .tip[hidden]{display:none}
#gtuse .ud{padding:13px 18px 15px}#gtuse .dn{display:flex;gap:16px;align-items:center;margin-top:10px}#gtuse .dn svg{flex:none;width:96px;height:96px}#gtuse .ud ul{list-style:none;margin:0;padding:0;font-size:13px;display:grid;gap:5px}#gtuse .ud li b{margin-left:7px;color:#fff}
#gtuse .kn{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;margin:10px 0 0;font-size:13px}#gtuse .kn dt{color:#cfd3df}#gtuse .kn dd{margin:0;color:#fff;font-weight:650;text-align:right;white-space:nowrap}#gtuse .kn dd small{font-weight:400;font-size:12px;color:var(--dim);margin-left:6px}
#gtuse .plot svg{cursor:pointer}#gtuse .hint{margin:0;padding:0 18px 12px;font-size:12.5px;color:var(--dim)}
#gtuse .dy{padding:15px 18px 17px;border-color:rgba(232,184,74,.4)}#gtuse .dyh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#gtuse .dyh h4{margin:0 8px 0 0;font-size:16px;color:#fff}#gtuse .dyh button{min-width:36px;height:32px;padding:0 11px!important}#gtuse .dyh button:disabled{opacity:.35;cursor:default}#gtuse .dyh .r{margin-left:auto;display:flex;gap:6px}
#gtuse .dyg{display:grid;grid-template-columns:minmax(200px,.8fr) minmax(0,1.3fr) minmax(0,1.2fr);gap:14px 30px;margin-top:12px}#gtuse .dyb b{display:block;font-size:44px;line-height:1.05;color:#fff}#gtuse .dyb>span{font-size:13px;color:#cfd3df}#gtuse .dyg h5{margin:0 0 7px;font-size:13px;font-weight:600;color:var(--dim)}
#gtuse .up{color:#72dba4!important}#gtuse .dw{color:#ff9aa5!important}#gtuse .sp{display:grid;gap:11px}#gtuse .sp div span{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#cfd3df;margin-bottom:5px}#gtuse .sp div span b{color:#fff}#gtuse .sp em{display:flex;gap:2px;height:8px;border-radius:5px;overflow:hidden;background:#262b40}#gtuse .sp em i{display:block;background:var(--c)}
#gtuse .wh{list-style:none;margin:0;padding:0;display:grid;gap:7px;font-size:13px;color:#cfd3df;max-height:190px;overflow:auto}#gtuse .wh li{overflow-wrap:anywhere}#gtuse .wh b{color:#fff}#gtuse .wh small{color:var(--dim);font-size:12px;margin-left:6px}
#gtuse tbody tr{cursor:pointer}#gtuse tbody tr:hover{background:rgba(255,255,255,.05)}#gtuse tbody tr.on{background:rgba(232,184,74,.16)}#gtuse tbody tr:focus-visible{outline:2px solid #e8b84a;outline-offset:-2px}
#gtuse details{font-size:13px}#gtuse table{width:100%;border-collapse:collapse;margin-top:8px}#gtuse th,#gtuse td{padding:5px 8px;text-align:left;border-bottom:1px solid var(--l);font-size:12.5px}
#gtuse.mid .u4{grid-template-columns:repeat(2,minmax(0,1fr))}#gtuse.mid .dyg{grid-template-columns:repeat(2,minmax(0,1fr))}#gtuse.sm .u3,#gtuse.sm .u4,#gtuse.sm .dyg{grid-template-columns:minmax(0,1fr)}`;
  const big = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--br-big')) || 1;
  const sizeCls = (n, w, m) => { n.classList.toggle('mid', w < m); n.classList.toggle('sm', w < 640); };

  function plan(r, cssW, s) {
    r.w = cssW / s; r.pos = [];
    if (r.kind === 'cubes') { const per = Math.max(1, Math.floor((r.w - 4) / 65)), st = Math.min(110, r.w / per), x0 = (r.w - st * Math.min(per, r.who.length)) / 2; r.who.forEach((id, i) => r.pos.push({ k: 'cube', id, x: x0 + st * (i % per) + st / 2, y: 96 + Math.floor(i / per) * 80, bw: st, bh: 74 })); r.need = 120 + Math.max(0, Math.ceil(r.who.length / per) - 1) * 80; }
    else if (r.kind === 'lobby') {
      const x0 = 148, n = Math.max(0, Math.floor((r.w - x0) / 98)), st = n ? (r.w - x0) / n : 0; r.pos.push({ k: 'desk', id: 'reception', x: 100, y: 90, bw: 84, bh: 90 }); const rows = n ? Math.max(1, Math.min(3, Math.ceil(VIS.n / (n * 2)))) : 1; r.couch = Array.from({ length: n * rows }, (_, i) => ({ x: x0 + st * (i % n) + st / 2, y: 104 + Math.floor(i / n) * 84 })); r.seat = r.couch.flatMap((c) => [{ x: c.x - 18, y: c.y }, { x: c.x + 19, y: c.y }]).slice(0, Math.max(0, VIS.n)); r.need = 134 + (rows - 1) * 84;
    }
    else if (r.kind === 'break') { const per = Math.max(1, Math.floor((r.w - 42) / 50)), st = Math.min(96, (r.w - 42) / per); r.per = per; r.pos.push({ k: 'prop', x: r.w - 22, y: 112 }); r.who.forEach((id, i) => r.pos.push({ k: 'stand', id, x: st * (i % per) + st / 2 + 2, y: 122 + Math.floor(i / per) * 106, bw: st, bh: 104 })); r.last = 122 + Math.max(0, Math.ceil(r.who.length / per) - 1) * 106; r.need = r.last + 22; }
    else { const L = [...r.who, ...(r.prop && r.w > (r.who.length + 1) * 72 ? [null] : [])], st = r.w / L.length; L.forEach((id, i) => r.pos.push(id ? { k: 'desk', id, x: st * i + st / 2, y: 90, bw: Math.min(84, st), bh: 90 } : { k: 'prop', x: st * i + st / 2, y: 114 })); r.need = 134; }
  }
  function rooms() {
    const box = root.querySelector('.hqr'), cw = box.clientWidth; if (!cw) return; const sm = root.classList.contains('sm'), dpr = Math.min(4, (window.devicePixelRatio || 1) * big()), s = Math.max(2, Math.round(1.5 * dpr)) / dpr, slim = cw / s < 620;
    box.textContent = ''; ROOMS.forEach((r) => { r.span = slim ? r.slim : r.wide; plan(r, sm ? cw - 2 : (cw - 110) / 12 * r.span + 10 * (r.span - 1) - 2, s); });
    if (!sm) ROOMS.forEach((r) => { const row = r.row && r.row[slim ? 'slim' : 'wide']; if (row) { const m = Math.max(...row.map((x) => x.need)); row.forEach((x) => { x.need = m; }); } });
    ROOMS.forEach((r) => {
      r.h = r.need; const ws = r.who.map((id) => W[id]), al = ws.filter((w) => w.state === 'alert').length, wk = ws.filter((w) => w.state === 'working').length, n = document.createElement('div'); n.className = 'hqrm'; n.style.gridColumn = 'span ' + r.span;
      const np = r.id === 'music' ? playing() : [], over = r.kind === 'lobby' ? VIS.n - r.seat.length : 0;
      const lab = r.kind === 'break' ? (ws.length ? ws.length + ' on a break' : 'Nobody on a break') : al ? 'Needs you' : r.kind === 'lobby' ? (VIS.n > 0 ? N((D().use || {}).today) + ' in today' : 'Nobody in yet today') : np.length ? '\u266a ' + N(np.length) + ' listening' : r.kind === 'cubes' ? ws.length + (ws.length === 1 ? ' feature' : ' features') : wk ? wk + ' working' : 'All quiet';
      const hot = (id, st, x, top, w, h, nm, tip, pb) => `<div class="hqp ${st}${sel === id ? ' on' : ''}" role="button" tabindex="0" data-hq="${esc(id)}" title="${esc(tip)}" style="left:${(x * s).toFixed(1)}px;top:${(top * s).toFixed(1)}px;width:${(w * s - 4).toFixed(1)}px;height:${(h * s).toFixed(1)}px">${nm ? `<span${pb ? ` class="pl" style="bottom:${(pb * s - 10).toFixed(1)}px"` : ''}>${esc(nm)}</span>` : ''}</div>`;
      const crowd = r.kind === 'lobby' && W.visitors ? r.couch.filter((x, i) => r.seat.length > i * 2).map((c, i, L) => hot('visitors', '', c.x, c.y - 68, 92, 97, i === L.length - 1 && over > 0 ? '+' + N(over) + ' more today' : i ? '' : 'Visitors', 'Visitors: ' + W.visitors.status)).join('') : '';
      n.innerHTML = `<h4>${esc(r.n)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}<i class="${al ? 'alert' : wk && r.kind !== 'break' ? 'working' : ''}">${esc(lab)}</i></h4><div class="hqc" style="height:${(r.h * s).toFixed(1)}px"><canvas></canvas>${r.pos.filter((p) => p.id).map((p) => { const w = W[p.id], tb = p.k === 'desk' ? p.y + 28 : p.k === 'cube' ? p.y + 16 : p.y + 18, bh = p.k === 'desk' ? p.bh - 10 : p.bh; return hot(p.id, w.state, p.x, tb - bh, p.bw, bh, w.name, w.name + ': ' + w.status, p.k === 'desk' ? 13.5 : p.k === 'cube' ? 8 : 0); }).join('')}${crowd}${np.length ? `<div class="hqnow" data-notr>${np.slice(0, np.length > 3 ? 2 : 3).map((x) => `<span><em>${esc(x.n)}</em> ${esc(x.t)}</span>`).join('')}${np.length > 3 ? `<span>+${N(np.length - 2)}</span>` : ''}</div>` : ''}</div>`;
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
    const g = c.getContext('2d'), x = W1 >> 1; g.fillStyle = vgrad(g, 0, 66, '#3a3358', '#231f3a'); g.fillRect(0, 0, W1, 66); chair(g, x, 64, look(sel).chair || '#343748'); person(g, sel === 'visitors' ? 'v' + VIS.day + '0' : sel, x, 66, { t, type: !w.crowd && w.state === 'working', alert: w.state === 'alert', blink: t % 4.3 < 0.13 });
  }
  const mmss = (v) => Math.floor((v || 0) / 60) + ':' + String(Math.floor((v || 0) % 60)).padStart(2, '0');
  function who(k) { const c = (D().cat || []).find((x) => x.k === k); if (!c) return ''; return `<div class="hqw" data-fk="${esc(k)}"><b>${sel === 'dj' ? (k === 'opt-music' ? 'Who can use the player' : 'Who sees the secret songs') : 'Who can use it'}</b><div role="group">${(D().lvs || []).map(([v, l]) => `<button type="button" data-adm="flv" data-lv="${esc(v)}" class="${c.lv === v ? 'on' : ''}" aria-pressed="${c.lv === v}">${esc(l)}</button>`).join('')}</div></div>`; }
  function djH() {
    const l = playing(), them = `<h5>Playing right now</h5>${l.length ? `<div class="hqls" data-notr>${l.map((x) => `<div>${x.c ? `<img src="${esc(x.c)}" alt="">` : '<i aria-hidden="true">&#9834;</i>'}<span><b>${esc(x.n)}</b><small>${esc(x.t)}${x.a ? ' \u00b7 ' + esc(x.a) : ''}</small></span></div>`).join('')}</div>` : '<p>Nobody is listening right now.</p>'}`;
    return them + '<h5>Your player</h5>' + myH();
  }
  function myH() {
    const s = mus(); if (!s) return '<div class="hqnp"><p>Press play and the DJ puts something on.</p><div class="hqnb"><button type="button" class="b" data-hqm="pp">Play music</button></div></div>';
    return `<div class="hqnp">${s.c ? `<img src="${esc(s.c)}" alt="">` : '<i aria-hidden="true">&#9834;</i>'}<div><b>${esc(s.t)}</b><small>${esc(s.a)}</small>${s.sec ? '<small><em>Secret</em></small>' : ''}</div><div class="hqpr"><span><i style="width:${s.d ? Math.min(100, s.cur / s.d * 100).toFixed(1) : 0}%"></i></span><small>${mmss(s.cur)} / ${mmss(s.d)}</small></div><div class="hqnb"><button type="button" class="g" data-hqm="prev">Back</button><button type="button" class="b" data-hqm="pp">${s.p ? 'Pause' : 'Play'}</button><button type="button" class="g" data-hqm="next">Skip</button></div></div>`;
  }
  function side() {
    const w = W[sel], box = root.querySelector('.hqpn'); box.hidden = !w; if (!w) { box.innerHTML = ''; return; }
    const op = ([a, v, l, rf], i) => `<button type="button" class="${i ? 'g' : 'b'}" ${a === 'view' ? `data-adm="view" data-v="${esc(v)}"${rf ? ` data-rf="${rf}"` : ''}` : a === 'tab' ? `data-hqt="${esc(v)}"` : a === 'sec' ? `data-ssec="${esc(v)}"` : `data-adm="${a}"`}>${esc(l)}</button>`;
    const li = (w.list || []).filter((x) => x[0]);
    box.innerHTML = `<div class="hqcd"><button type="button" class="hqx" data-hqx aria-label="Close">&times;</button><div class="hqpt"><canvas aria-hidden="true"></canvas></div><h4>${esc(w.name)}</h4><p>${esc(w.job)}</p><p class="st ${w.state}">${esc(w.status)}</p>${w.dj ? djH() : ''}${w.about ? `<p>${esc(w.about)}</p>` : ''}${w.facts.length ? `<dl>${w.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}${(w.fk || []).map(who).join('')}${li.length ? `<h5>${esc(w.listT)}</h5><div class="hqf">${li.map(([a, b]) => `<div><span>${esc(a)}</span>${b ? `<small>${esc(b)}</small>` : ''}</div>`).join('')}</div>` : ''}${w.picks && w.picks.length ? `<h5>Not for everyone</h5><div class="hqk">${w.picks.map(([id, n, l]) => `<button type="button" data-hq="${esc(id)}"><span>${esc(String(n).replace(/ tab$/i, ''))}</span><small>${esc(l)}</small></button>`).join('')}</div>` : ''}<div class="hqo">${w.ops.filter((o) => o[0] !== 'tab' || document.querySelector('#nav button[data-t="' + window.CSS.escape(o[1]) + '"]')).map(op).join('')}</div>${w.note ? `<p class="nt">${esc(w.note)}</p>` : ''}</div>`;
  }
  let menu = '';
  function bar() {
    const d = D(), u = d.use || {}, all = Object.values(W).filter((w) => !w.crowd), al = all.filter((w) => w.state === 'alert'), G = goals(), nx = G.filter((q) => !q.got).sort((a, b) => b.v / b.g - a.v / a.g).slice(0, 5), log = (d.log || []).slice(0, 10);
    const dd = (id, t, n, h) => `<div class="hqd${menu === id ? ' open' : ''}"><button type="button" data-hqd="${id}" aria-expanded="${menu === id}">${t}<em>${n}</em><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5L6 6l4.5-4.5"/></svg></button><div class="hqdp"${menu === id ? '' : ' hidden'}>${h}</div></div>`;
    root.querySelector('.hqs').innerHTML = [[N(u.today), 'people today'], [N(u.week), 'this week'], [N((d.acc || []).length), 'accounts'], [all.filter((w) => w.state === 'working').length + ' of ' + all.length, 'working now']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')
      + (al.length ? `<button type="button" class="bad" data-hq="${esc(al[0].id)}" title="Show who"><b>${al.length}</b><span>${al.length === 1 ? 'needs you' : 'need you'}</span></button>` : '<div><b>0</b><span>need you</span></div>')
      + `<div class="hqnv">${dd('goals', 'Next goals', G.filter((q) => q.got).length + '/' + G.length, `<p>Each one you reach puts a cup on the shelf in the Boss's office.</p><div class="hqg">${nx.map((q) => `<div><span>${esc(q.n)}<small>${N(q.v)} / ${N(q.g)}</small></span><em><i style="width:${Math.round(q.v / q.g * 100)}%"></i></em></div>`).join('') || 'All of them reached.'}</div>`)}${dd('log', 'Latest changes', (d.log || []).filter((e) => Date.now() - e.t < 864e5).length + ' today', `<div class="hqf">${log.map((e) => `<div><span>${esc(e.by ? e.by + ' ' : '')}${esc(did(e.a))}${e.a === 'changed switches' && e.d ? ': ' + esc(e.d) : ''}</span><small>${esc(ago(e.t))}</small></div>`).join('') || 'Nothing yet.'}</div><button type="button" class="g" data-adm="view" data-v="log">See them all</button>`)}</div>`;
  }
  const under = () => { let b = 0; for (let n = document.elementFromPoint(innerWidth / 2, 4); n && n !== document.body; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) { const q = n.getBoundingClientRect(); if (q.top <= 4 && q.height < 160) b = Math.max(b, q.bottom); } root.style.setProperty('--hqt', Math.round(b / big()) + 'px'); };
  const mark = () => root.querySelectorAll('.hqp').forEach((x) => x.classList.toggle('on', x.dataset.hq === sel));
  function office(slot) {
    if (!root) {
      root = document.createElement('div'); root.innerHTML = '<div class="hqs"></div><div class="hqm"><div class="hqr"></div><aside class="hqpn"></aside></div>';
      const pick = (e) => {
        const key = e.type === 'keydown'; if (key && e.key === 'Escape' && menu) { menu = ''; bar(); return; }
        const t = e.target, q = (a) => t.closest('[' + a + ']'); if (key && ((e.key !== 'Enter' && e.key !== ' ') || t.tagName === 'BUTTON')) return;
        const m = q('data-hqd'); if (m) { e.stopPropagation(); menu = menu === m.dataset.hqd ? '' : m.dataset.hqd; bar(); const b = root.querySelector('[data-hqd="' + m.dataset.hqd + '"]'); if (b) b.focus({ preventScroll: true }); return; }
        if (q('data-hqx')) { sel = ''; side(); mark(); return; }
        const c = q('data-hqm'); if (c) { if (window.__gtMusic) window.__gtMusic.cmd(c.dataset.hqm); return; }
        const tb = q('data-hqt'); if (tb) { const n = document.querySelector('#nav button[data-t="' + window.CSS.escape(tb.dataset.hqt) + '"]'); if (n) n.click(); return; }
        const b = q('data-hq'); if (!b) return; e.preventDefault(); sel = b.dataset.hq; side(); mark(); paint(performance.now() / 1000); root.querySelector('.hqpn').scrollTop = 0;
      };
      root.addEventListener('click', pick); root.addEventListener('keydown', pick);
      document.addEventListener('click', (e) => { if (menu && !(e.target.closest && e.target.closest('#gthq .hqdp'))) { menu = ''; if (root.isConnected) bar(); } });
      const redo = () => { if (!root.isConnected || !root.offsetParent) return; build(); if (sel === 'dj') side(); bar(); rooms(); mark(); };
      window.addEventListener('gtmusic', redo);
      let shown = ''; setInterval(async () => { if (!root.isConnected || !root.offsetParent || document.hidden) return; await npLoad(); const k = npKey(); if (k !== shown) { shown = k; redo(); } }, 3000);
      setInterval(() => { if (sel !== 'dj' || !root.isConnected || !root.offsetParent || document.hidden) return; const s = mus(), p = root.querySelector('.hqpr'); if (s && p) { p.querySelector('i').style.width = (s.d ? Math.min(100, s.cur / s.d * 100) : 0).toFixed(1) + '%'; p.querySelector('small').textContent = mmss(s.cur) + ' / ' + mmss(s.d); } }, 1000);
      const fresh = () => window.__gtAdmUse().then(() => { if (!root.isConnected) return; const was = VIS.n; build(); if (guests() !== was) rooms(); bar(); if (['visitors', 'analyst', 'courier', 'reception'].includes(sel)) side(); wake(); }).catch(() => {   });
      root.addEventListener('hqfresh', fresh); setInterval(() => { if (root.isConnected && root.offsetParent && !document.hidden && window.__gtAdmUse) fresh(); }, 3e5);
      RO = new ResizeObserver(() => { const w = root.clientWidth; if (w && root.parentElement && Math.abs(w - lastW) > 3) { lastW = w; requestAnimationFrame(() => { if (!root.parentElement) return; sizeCls(root.parentElement, w, 980); sizeCls(root, w, 980); rooms(); }); } }); RO.observe(root);
    }
    if (root.parentElement !== slot) slot.appendChild(root);
    build(); guests(); lastW = root.clientWidth; if (sel === null) sel = lastW < 980 ? '' : 'bray'; if (sel && !W[sel]) sel = 'bray';
    bar(); sizeCls(slot, lastW, 980); sizeCls(root, lastW, 980); side(); under(); rooms(); wake();
  }
  function loop(now) { raf = 0; if (!root || !root.isConnected || document.hidden || !root.offsetParent || still()) return; raf = requestAnimationFrame(loop); if (now - last < 48) return; last = now; paint(now / 1000); }
  const wake = () => { if (root && root.isConnected && !raf && !still()) raf = requestAnimationFrame(loop); };
  document.addEventListener('visibilitychange', wake);

  const C1 = '#22a7c4', C2 = '#8b7bff', C3 = '#d9549f', OK = '#2fa86b', BT = '#c98a1e';
  let gid = 0, useRO = null, useDay = '';
  const smooth = (P) => P.map((p, i) => (i ? `C${((P[i - 1][0] + p[0]) / 2).toFixed(1)},${P[i - 1][1].toFixed(1)} ${((P[i - 1][0] + p[0]) / 2).toFixed(1)},${p[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}` : `M${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join('');
  const fade = (id, c, o) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  function spark(v, c) { if (v.length < 2) return ''; const m = Math.max(1, ...v), l = smooth(v.map((n, i) => [i / (v.length - 1) * 300, 48 - n / m * 40])), id = 'hqs' + (++gid); return `<svg viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true"><defs>${fade(id, c, 0.4)}</defs><path d="${l}L300,54L0,54Z" fill="url(#${id})"/><path d="${l}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; }
  function donut(t, P) {
    const T = P.reduce((a, p) => a + p[1], 0), R = 38, C = 2 * Math.PI * R; let o = 0;
    const arcs = P.map(([l, n, c]) => { const q = T ? n / T * C : 0, s = q ? `<circle r="${R}" cx="50" cy="50" fill="none" stroke="${c}" stroke-width="11" stroke-dasharray="${Math.max(0.5, q - (q < C - 0.1 ? 2.5 : 0)).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-o).toFixed(2)}"><title>${l}: ${N(n)}</title></circle>` : ''; o += q; return s; }).join('');
    return `<div class="uc ud"><h4>${t}</h4><div class="dn"><svg viewBox="0 0 100 100" role="img" aria-label="${P.map((p) => p[0] + ' ' + N(p[1])).join(', ')}"><g transform="rotate(-90 50 50)">${T ? arcs : `<circle r="${R}" cx="50" cy="50" fill="none" stroke="#262b40" stroke-width="11"/>`}</g></svg><ul>${P.map(([l, n, c]) => `<li><i style="--c:${c}"></i>${l}<b>${T ? Math.round(n / T * 100) : 0}%</b></li>`).join('')}</ul></div></div>`;
  }
  const dayOf = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: TZ });
  const wkago = (day, n) => new Date(Date.parse(day + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  function keyNums(d) {
    const u = D().use || {}, full = d.slice(0, -1), l7 = full.slice(-7), avg = (L, k) => (L.length ? L.reduce((a, x) => a + x[k], 0) / L.length : null), a7 = avg(l7, 'n'), a30 = avg(full, 'n'), best = d.slice().sort((a, b) => b.n - a.n)[0], acc = D().acc || [], since = (n) => acc.filter((a) => a.created && Date.now() - a.created < n * 864e5).length;
    const one = (v) => (v === null ? '-' : (Math.round(v * 10) / 10).toLocaleString());
    return { a30, rows: [['Average a day', one(a7), l7.length ? 'last ' + (l7.length === 1 ? 'full day' : l7.length + ' days') : '', 'Today is left out, because it isn\'t over yet.'], ['Busiest day', best && best.n ? N(best.n) : '-', best && best.n ? dl(best.day) : '', 'The most people in one day, in the last 30 days.'],
      ['Signed in', u.month ? Math.round((+u.monthAcc || 0) / u.month * 100) + '%' : '-', 'last 30 days', 'How many of the last 30 days\' people use a Pathfinder account.'], ['Here on a normal day', u.month && a30 !== null ? Math.min(100, Math.round(a30 / u.month * 100)) + '%' : '-', 'of the month', 'Out of everyone from the last 30 days, how many open Pathfinder on an average day. Higher means people keep coming back.'],
      ['New accounts', N(since(7)), 'last 7 days', ''], ['New accounts', N(since(30)), 'last 30 days', '']] };
  }
  function dayCard(d, avg) {
    const i = Math.max(0, d.findIndex((x) => x.day === useDay)) , at = useDay && d.some((x) => x.day === useDay) ? i : d.length - 1, x = d[at], today = at === d.length - 1, by = (k) => d.find((q) => q.day === k), pv = d[at - 1], pw = by(wkago(x.day, 7));
    const cmp = (l, v) => { if (v === null || v === undefined) return `<dt>${l}</dt><dd>-</dd>`; const q = Math.round((x.n - v) * 10) / 10; return `<dt>${l}</dt><dd>${(Math.round(v * 10) / 10).toLocaleString()}${today ? '' : `<small class="${q > 0 ? 'up' : q < 0 ? 'dw' : ''}">${q > 0 ? '\u25b2 ' + q.toLocaleString() + ' more' : q < 0 ? '\u25bc ' + (-q).toLocaleString() + ' fewer' : 'same'}</small>`}</dd>`; };
    const sp = (a, n, c, b, m, e) => { const T = n + m; return `<div><span><span><b>${N(n)}</b> ${a}</span><span><b>${N(m)}</b> ${b}</span></span><em>${T ? `<i style="--c:${c};flex:${n}"></i><i style="--c:${e};flex:${m}"></i>` : ''}</em></div>`; };
    const na = (D().acc || []).filter((a) => a.created && dayOf(a.created) === x.day).length, all = D().log || [], log = all.filter((e) => e.t && dayOf(e.t) === x.day), old = !log.length && all.length >= 200 && all[all.length - 1].t && x.day < dayOf(all[all.length - 1].t);
    const what = (e) => esc(did(e.a)) + (e.a === 'changed switches' && e.d ? ': ' + esc(e.d) : '');
    return `<div class="dyh"><h4>${esc(dl(x.day, { weekday: 'long', month: 'long', day: 'numeric' }))}${today ? ' (today so far)' : ''}</h4><div class="r">${today ? '' : '<button type="button" class="g" data-uday="today">Today</button>'}<button type="button" class="g" data-uday="-1" aria-label="The day before" title="The day before"${at ? '' : ' disabled'}>&#8592;</button><button type="button" class="g" data-uday="1" aria-label="The day after" title="The day after"${today ? ' disabled' : ''}>&#8594;</button></div></div>
<div class="dyg"><div class="dyb"><b>${N(x.n)}</b><span>${x.n === 1 ? 'person' : 'people'}</span><dl class="kn">${cmp(today ? 'Yesterday' : 'The day before', pv ? pv.n : null)}${cmp('Same day last week', pw ? pw.n : null)}${cmp('Average day', avg)}</dl></div>
<div><h5>Who they were</h5><div class="sp">${sp('signed in', x.a, C3, 'without an account', Math.max(0, x.n - x.a), '#59617e')}${sp('on the app', x.app, C1, 'on the website', x.web, C2)}${sp('on a computer', Math.max(0, x.n - x.ph), C2, 'on a phone', x.ph, C1)}${sp('on stable', Math.max(0, x.n - x.beta), OK, 'on the beta', x.beta, BT)}</div></div>
<div><h5>What happened</h5><ul class="wh"><li><b>${N(na)}</b> new ${na === 1 ? 'account' : 'accounts'}</li>${log.slice(0, 30).map((e) => `<li><b>${esc(e.by || 'Someone')}</b> ${what(e)}<small>${esc(new Date(e.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZone: TZ }))}</small></li>`).join('') || `<li>${old ? 'The list of changes doesn\'t go back this far.' : D().log ? 'No changes by the team.' : 'The list of changes isn\'t loaded.'}</li>`}</ul></div></div>`;
  }
  function usage(slot) {
    const u = D().use; if (!u) return; const d = days(u), y = d.length > 1 ? d[d.length - 2].n : null, wk = u.prevWeek && u.since && u.since <= dayKey(14) ? Math.round((u.week - u.prevWeek) / u.prevWeek * 100) : null, sum = (f) => (u.kinds || []).filter(f).reduce((a, x) => a + (+x.n || 0), 0), K = keyNums(d); if (!d.some((x) => x.day === useDay)) useDay = '';
    const card = (t, n, s, v, c) => `<div class="uc uh1"><small>${t}</small><b>${N(n)}</b><span>${s}</span>${spark(v, c)}</div>`;
    slot.innerHTML = `<div class="u3">${card('Today so far', u.today, N(u.todayAcc) + ' signed in' + (y === null ? '' : ', ' + N(y) + ' people yesterday'), d.slice(-14).map((x) => x.n), C1)}${card('Last 7 days', u.week, N(u.weekAcc) + ' signed in' + (wk === null ? '' : wk ? ', ' + (wk > 0 ? 'up ' : 'down ') + Math.abs(wk) + '% on the week before' : ', same as the week before'), d.slice(-21).map((x) => x.n), C2)}${card('Last 30 days', u.month, N(u.monthAcc) + ' signed in', d.map((x) => x.n), C3)}</div>
<div class="uc"><div class="uch1"><h4>People each day</h4><div class="key"><span><i style="--c:${C1}"></i>Everyone</span><span><i style="--c:${C3}"></i>Signed in</span></div></div><div class="plot"></div><p class="hint">Click a day to see everything about it.</p></div>
<div class="uc dy" aria-live="polite"></div>
<div class="u4">${donut('App or website', [['App', sum((x) => x.k === 'app'), C1], ['Website', sum((x) => x.k !== 'app'), C3]])}${donut('Computer or phone', [['Computer', sum((x) => x.d !== 'phone'), C2], ['Phone', sum((x) => x.d === 'phone'), C1]])}${donut('Stable or beta', [['Stable', sum((x) => x.c !== 'beta'), OK], ['Beta', sum((x) => x.c === 'beta'), BT]])}<div class="uc ud"><h4>Numbers to watch</h4><dl class="kn">${K.rows.map(([l, v, s, t]) => `<dt title="${esc(t)}">${l}</dt><dd title="${esc(t)}">${v}<small>${esc(s)}</small></dd>`).join('')}</dl></div></div>
<details><summary>Show the numbers</summary><table><thead><tr><th>Day</th><th>People</th><th>Signed in</th><th>App</th><th>Website</th><th>Phone</th><th>Beta</th></tr></thead><tbody>${d.slice().reverse().map((x) => `<tr tabindex="0" data-uday="${x.day}"><td>${esc(dl(x.day, { weekday: 'short', month: 'short', day: 'numeric' }))}</td><td>${x.n}</td><td>${x.a}</td><td>${x.app}</td><td>${x.web}</td><td>${x.ph}</td><td>${x.beta}</td></tr>`).join('')}</tbody></table><p class="mute">How people are counted: someone signed in to a Pathfinder account counts once, no matter how many devices they use. Someone without an account counts once for each device, because there is no way to tell it's the same person. No names are sent. Days start at midnight Edmonton time. The circles cover the last 7 days.</p></details>`;
    const mark = () => { const k = useDay || d[d.length - 1].day; slot.querySelector('.dy').innerHTML = dayCard(d, K.a30); slot.querySelectorAll('tr[data-uday]').forEach((r) => r.classList.toggle('on', r.dataset.uday === k)); const m = slot.querySelector('.plot'); if (m.mark) m.mark(d.findIndex((x) => x.day === k)); };
    const pickDay = (k) => { useDay = k === d[d.length - 1].day ? '' : k; mark(); };
    const press = (e) => { const b = e.target.closest('[data-uday]'); if (!b || b.disabled) return; if (e.type === 'keydown') { if (b.tagName !== 'TR' || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); } const v = b.dataset.uday, n = d.length - 1, at = useDay ? d.findIndex((x) => x.day === useDay) : n; if (v === 'today') pickDay(d[n].day); else if (v === '1' || v === '-1') { pickDay(d[Math.max(0, Math.min(n, at + +v))].day); const q = slot.querySelector('.dy [data-uday="' + v + '"]'); if (q && !q.disabled) q.focus({ preventScroll: true }); } else pickDay(v); };
    slot.onclick = press; slot.onkeydown = press;
    const go = () => { sizeCls(slot, slot.clientWidth, 1100); plot(slot.querySelector('.plot'), d, pickDay); mark(); }; go(); if (useRO) useRO.disconnect(); let w0 = slot.clientWidth; useRO = new ResizeObserver(() => { if (Math.abs(slot.clientWidth - w0) > 3) { w0 = slot.clientWidth; requestAnimationFrame(go); } }); useRO.observe(slot);
  }
  function plot(box, d, pickDay) {
    const w = box.clientWidth, h = box.clientHeight; if (w < 80 || !d.length) return;
    const L = 38, R = 16, T = 14, B = 28, iw = w - L - R, ih = h - T - B, raw = Math.max(4, ...d.map((x) => x.n)) / 4, mg = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map((m) => m * mg).find((v) => v >= raw && v % 1 === 0) || Math.ceil(raw), mx = st * 4;
    const X = (i) => L + (d.length > 1 ? i / (d.length - 1) * iw : iw / 2), Y = (v) => T + ih - v / mx * ih, P = (k) => smooth(d.map((x, i) => [X(i), Y(x[k])])), ev = Math.max(1, Math.ceil(d.length / Math.max(2, Math.floor(w / 95))));
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" tabindex="0" role="img" aria-label="People each day. The table under the charts has every number."><defs>${fade('hqar', C1, 0.38)}</defs>${[0, 1, 2, 3, 4].map((i) => `<line x1="${L}" x2="${w - R}" y1="${Y(st * i)}" y2="${Y(st * i)}" stroke="rgba(255,255,255,.07)"/><text x="${L - 9}" y="${Y(st * i) + 4}" text-anchor="end">${N(st * i)}</text>`).join('')}${d.map((x, i) => ((d.length - 1 - i) % ev ? '' : `<text x="${X(i)}" y="${h - 7}" text-anchor="${i === d.length - 1 && d.length > 1 ? 'end' : 'middle'}">${i === d.length - 1 ? 'Today' : esc(dl(x.day))}</text>`)).join('')}<path d="${P('n')}L${X(d.length - 1)},${T + ih}L${X(0)},${T + ih}Z" fill="url(#hqar)"/><path d="${P('a')}" fill="none" stroke="${C3}" stroke-width="2"/><path d="${P('n')}" fill="none" stroke="${C1}" stroke-width="2.5"/><g class="pk" visibility="hidden"><line y1="${T}" y2="${T + ih}" stroke="#e8b84a" stroke-width="2" stroke-dasharray="4 4"/><circle r="6.5" fill="#e8b84a" stroke="#0f1220" stroke-width="2.5"/></g><g class="cur" visibility="hidden"><line y1="${T}" y2="${T + ih}" stroke="rgba(255,255,255,.3)"/><circle r="5" fill="${C1}" stroke="#0f1220" stroke-width="2"/><circle r="5" fill="${C3}" stroke="#0f1220" stroke-width="2"/></g></svg><div class="tip" hidden></div>`;
    const sv = box.firstChild, tip = box.lastChild, cur = sv.querySelector('.cur'), [ln, c1, c2] = cur.children; let at = d.length - 1;
    const show = (i) => { at = Math.max(0, Math.min(d.length - 1, i)); const p = d[at], x = X(at); ln.setAttribute('x1', x); ln.setAttribute('x2', x); c1.setAttribute('cx', x); c1.setAttribute('cy', Y(p.n)); c2.setAttribute('cx', x); c2.setAttribute('cy', Y(p.a)); cur.setAttribute('visibility', 'visible'); tip.hidden = false; tip.innerHTML = `${esc(dl(p.day, { weekday: 'long', month: 'short', day: 'numeric' }))}<br><b>${N(p.n)}</b> people, <b>${N(p.a)}</b> signed in<br>${N(p.app)} app, ${N(p.web)} website, ${N(p.ph)} on phones`; tip.style.left = Math.max(110, Math.min(w - 110, x)) + 'px'; tip.style.top = Math.max(84, Y(p.n)) + 'px'; };
    const hide = () => { cur.setAttribute('visibility', 'hidden'); tip.hidden = true; };
    const pk = sv.querySelector('.pk'), near = (e) => { const r = sv.getBoundingClientRect(); return Math.max(0, Math.min(d.length - 1, Math.round(((e.clientX - r.left) / r.width * w - L) / iw * (d.length - 1)))); };
    box.mark = (i) => { if (!d[i]) return; at = i; pk.children[0].setAttribute('x1', X(i)); pk.children[0].setAttribute('x2', X(i)); pk.children[1].setAttribute('cx', X(i)); pk.children[1].setAttribute('cy', Y(d[i].n)); pk.setAttribute('visibility', 'visible'); };
    sv.addEventListener('click', (e) => pickDay(d[near(e)].day)); sv.addEventListener('pointermove', (e) => show(near(e))); sv.addEventListener('pointerleave', hide); sv.addEventListener('blur', hide);
    sv.addEventListener('focus', () => { if (sv.matches(':focus-visible')) show(at); }); sv.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(at + k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickDay(d[at].day); } });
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
