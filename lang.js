(() => {
  const NAMES = { en: 'English', es: 'Español', fr: 'Français' }, LOC = { es: 'es-MX', fr: 'fr-FR' };
  const SKIP = 'script,style,textarea,noscript,code,[contenteditable="true"],[data-notr],.admcard,#gthq,#gtse,#gtsechip,.gtse-ed,.gtwnd,.mur>div,.mufrow>div,.muupr>div,.mumbar>div,#gtmumini .mumt,[data-muv^="pl:"]';
  const ATT = ['title', 'placeholder', 'aria-label', 'data-tip', 'alt'];
  let cur = 'en', on = false, UI = null, LOW = null, GAME = null, PAT = null, cache = new Map(), obs = null;
  const got = {}, tn = new WeakMap(), ta = new WeakMap();
  const sq = (s) => s.replace(/\s+/g, ' ').trim();
  const flat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function build(l) {
    const g = got[l]; UI = new Map(); GAME = new Map(); PAT = new Map(); cache = new Map(); const pats = [];
    for (const k in g.ui || {}) { if (/\{\}/.test(k)) pats.push(k); else UI.set(k, g.ui[k]); }
    LOW = new Map(); UI.forEach((v, k) => { if (k.length < 60 && !LOW.has(k.toLowerCase())) LOW.set(k.toLowerCase(), v); });
    const game = g.game || {};
    for (const k in game) { const v = game[k]; GAME.set(/\s\s|\n/.test(k) ? sq(k) : k, v); }
    for (const k in game) if (k.includes('\n')) { const a = k.split('\n'), b = game[k].split('\n'); if (a.length === b.length) a.forEach((x, i) => { x = sq(x); if (x.length > 3 && b[i].trim() && !GAME.has(x)) GAME.set(x, b[i].trim()); }); }
    pats.forEach((k) => {
      const lit = k.replace(/\{\}/g, ' '), ws = lit.match(/[A-Za-z]{2,}/g) || []; if (!ws.length) return;
      const whole = (k.replace(/[A-Za-z]*\{\}[A-Za-z]*/g, ' ').match(/[A-Za-z]{2,}/g) || []).sort((a, b) => b.length - a.length)[0] || '';
      const p = { re: new RegExp('^' + k.split('{}').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$'), to: g.ui[k], n: lit.replace(/[^A-Za-z]/g, '').length, first: /^\W*\{\}/.test(k) };
      if (!PAT.has(whole)) PAT.set(whole, []); PAT.get(whole).push(p);
    });
    PAT.forEach((a) => a.sort((x, y) => y.n - x.n));
  }
  const look = (t) => { const v = UI.get(t); return v !== undefined ? v : GAME.get(t); };
  const plain = (c) => !/[A-Za-z]{2}/.test(c) || /\d/.test(c) || c === 'es';
  function fill(to, m) {
    let i = 1;
    return to.replace(/\{(\d*)(?:\|([^|{}]*)\|([^|{}]*))?\}/g, (a, n, x, y) => { const c = m[n ? +n : i++]; if (x !== undefined) return c === 's' || c === 'es' ? x : y; if (c === undefined) return ''; const t = c.trim(); if (!t) return c; const v = word(t); return v === null ? c : c.replace(t, () => v); });
  }
  function pattern(t, whole) {
    if (t.length > 900) return null; const ws = new Set(t.match(/[A-Za-z]{2,}/g) || []); ws.add(''); let best = null;
    for (const w of ws) for (const p of PAT.get(w) || []) {
      if (best && p.n <= best.p.n) break;
      const m = p.re.exec(t); if (!m) continue; let ok = true;
      for (let i = 1; i < m.length && ok; i++) { const c = m[i].trim(); if ((whole && c.includes(' · ')) || /^\d+ $/.test(m[i])) { ok = false; break; } if (!c || plain(c)) { if (c.length > 90) ok = word(c) !== null; continue; } if (c.length > 60 || /[.!?] /.test(c) || (p.n < 10 && p.first) || p.n < 5) ok = word(c) !== null; }
      if (ok) best = { p, m };
    }
    return best ? fill(best.p.to, best.m) : null;
  }
  const SEPS = ['\n', ' · ', ' | ', ' • ', ' → ', ' > ', ' / ', ': ', ', ', ' + ', ' - ', ' ('];
  function word(t) {
    if (!/[A-Za-z]{2}/.test(t)) return null; if (cache.has(t)) return cache.get(t); cache.set(t, null);
    const r = find(t); cache.set(t, r); return r;
  }
  function find(t) {
    const k = /\s\s|\n/.test(t) ? sq(t) : t; let v = look(k); if (v !== undefined) return v;
    if (k.length < 60) {
      if (/^[^a-z]+$/.test(k)) { const lo = k[0] + k.slice(1).toLowerCase(); v = look(lo); if (v === undefined) v = look(k.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())); if (v !== undefined) return v.toUpperCase(); }
      else if (/^[a-z]/.test(k)) { v = UI.get(k[0].toUpperCase() + k.slice(1)); if (v !== undefined) return v[0].toLowerCase() + v.slice(1); }
      v = LOW.get(k.toLowerCase()); if (v !== undefined) return v;
    }
    const m = /^([^A-Za-z0-9{]*)([\s\S]*?)([^A-Za-z0-9)%!?]*)$/.exec(k); if (m && m[2] && m[2] !== k) { v = look(m[2]); if (v !== undefined) return m[1] + v + m[3]; }
    v = pattern(k, true); if (v !== null) return v;
    const by = /^by (\S.{0,40})$/.exec(k); if (by && !k.includes(' · ') && UI.has('by')) return UI.get('by') + ' ' + by[1];
    for (const s of SEPS) {
      if (!t.includes(s)) continue; const a = t.split(s); if (a.length > 40) continue; let hit = 0, all = true;
      const b = a.map((x) => { const c = x.trim(); if (!c) return x; const w = word(c); if (w === null) { if (!plain(c)) all = false; return x; } hit++; return x.replace(c, () => w); });
      if (hit && (all || s === '\n' || s === ' · ' || s === ' | ' || s === ' • ' || s === ' → ')) return b.join(s);
    }
    return t.includes(' · ') ? pattern(k) : null;
  }
  const line = (s) => { const t = s.trim(); if (!t) return s; const v = word(t); return v === null ? s : s.replace(t, () => v); };

  const off = (el) => !el || !!(el.closest && el.closest(SKIP));
  function doText(n) {
    const s = n.nodeValue, r = tn.get(n); if (r && r.out === s) return; if (r) tn.delete(n);
    if (!/[A-Za-z]{2}/.test(s)) return; const v = line(s); if (v === s) return;
    const p = n.parentElement; if (p && p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', s.trim());
    tn.set(n, { en: s, out: v }); n.nodeValue = v;
  }
  function doAtt(el, a) {
    const s = el.getAttribute(a); if (!s) return; let m = ta.get(el); const r = m && m[a]; if (r && r.out === s) return;
    if (!/[A-Za-z]{2}/.test(s)) return; const v = line(s); if (v === s) return;
    if (!m) ta.set(el, m = {}); m[a] = { en: s, out: v }; el.setAttribute(a, v);
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!off(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 || off(root)) { if (root.nodeType === 1 && root.matches('textarea') && !root.closest('[data-notr],.admcard')) doAtt(root, 'placeholder'); return; }
    const w = document.createTreeWalker(root, 5, { acceptNode: (n) => { if (n.nodeType === 3) return 1; if (!n.matches(SKIP)) return 1; if (n.tagName === 'TEXTAREA') doAtt(n, 'placeholder'); return 2; } });
    for (let n = root; n; n = w.nextNode()) { if (n.nodeType === 3) doText(n); else if (n.attributes.length) for (const a of ATT) if (n.hasAttribute(a)) doAtt(n, a); }
  }
  function seen(ms) {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.isConnected) walk(n); });
      else if (m.type === 'characterData') { if (m.target.isConnected && !off(m.target.parentElement)) doText(m.target); }
      else if (!off(m.target) || (m.target.tagName === 'TEXTAREA' && m.attributeName === 'placeholder')) doAtt(m.target, m.attributeName);
    }
  }
  function restore() {
    const w = document.createTreeWalker(document.documentElement, 5);
    for (let n = w.currentNode; n; n = w.nextNode()) {
      if (n.nodeType === 3) { const r = tn.get(n); if (r) { tn.delete(n); if (r.out === n.nodeValue) n.nodeValue = r.en; } }
      else { const m = ta.get(n); if (m) { ta.delete(n); for (const a in m) if (n.getAttribute(a) === m[a].out) n.setAttribute(a, m[a].en); } }
    }
  }
  function show() {
    build(cur); on = true; document.documentElement.lang = cur; walk(document.documentElement);
    if (!obs) obs = new MutationObserver(seen); obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT });
    tell();
  }
  const tell = () => { window.dispatchEvent(new Event('gtlang')); requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))); };
  function set(l) {
    l = NAMES[l] ? l : 'en'; if (l === cur) return; cur = l;
    if (on) { on = false; obs.disconnect(); restore(); document.documentElement.lang = 'en'; UI = GAME = PAT = null; cache = new Map(); }
    if (l === 'en') { tell(); return; }
    if (got[l] && got[l].ui) { show(); if (!got[l].game) load(l); return; } load(l);
  }
  const ver = (() => { const s = document.currentScript, m = s && /\?v=[^&]*/.exec(s.src); return m ? m[0] : ''; })();
  function load(l) {
    got[l] = got[l] || {}; ['', '-game'].forEach((x) => { if (got[l][x ? 'game' : 'ui'] || got[l]['w' + x]) return; got[l]['w' + x] = 1; const s = document.createElement('script'); s.async = false; s.src = 'lang/' + l + x + '.js' + ver; s.onerror = () => { got[l]['w' + x] = 0; s.remove(); }; document.head.appendChild(s); });
  }
  window.gtLangIn = (l, kind, o) => { (got[l] = got[l] || {})[kind] = o; if (l !== cur || !got[l].ui) return; if (on) { on = false; obs.disconnect(); restore(); } show(); };

  ['toLocaleDateString', 'toLocaleTimeString', 'toLocaleString'].forEach((k) => { const f = Date.prototype[k]; Date.prototype[k] = function (loc, o) { return f.call(this, on && LOC[cur] && (loc === undefined || (Array.isArray(loc) && !loc.length)) ? LOC[cur] : loc, o); }; });

  window.gtEn = (n) => { if (!n) return ''; if (n.nodeType === 3) { const r = tn.get(n); return r && r.out === n.nodeValue ? r.en : n.nodeValue; } let s = ''; n.childNodes.forEach((c) => { if (c.nodeType === 1 || c.nodeType === 3) s += window.gtEn(c); }); return s; };
  window.gtLh = (s) => { if (!on || !s) return s; const v = word(String(s).trim()); return v === null ? s : s + ' ' + v + ' ' + flat(v); };
  const back = (q) => {
    const w = flat(String(q || '').trim().toLowerCase()); if (!on || w.length < 3) return ''; let best = '', bs = 1e9;
    for (const M of [UI, GAME]) M.forEach((v, k) => { if (k.length > 48 || v.length > 60 || v.includes('{')) return; const f = flat(v.toLowerCase()), i = f.indexOf(w); if (i < 0) return; const sc = f.length + (i ? 40 : 0) + (M === UI ? 30 : 0); if (sc < bs) { bs = sc; best = k; } });
    return best;
  };
  window.gtLang = { back, set, names: NAMES, get cur() { return cur; }, tr: (s) => (on ? line(String(s)) : s) };
  try { set((JSON.parse(localStorage.getItem('gt_settings') || '{}') || {}).lang || 'en'); } catch (e) {   }
})();
