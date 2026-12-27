(function () {
  'use strict';
  const gt = window.gt, setEl = document.getElementById('settings');
  if (!setEl || !gt || !gt.ovCfg || document.documentElement.classList.contains('gtweb')) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = (s) => { try { return window.gtLang ? window.gtLang.tr(s) : s; } catch (e) { return s; } };
  const LSK = 'gt.ovl';
  const DEF = { on: false, key: 'Alt+P', corner: 'tr', mcorner: '', scale: 100, mscale: 100, op: 92, mop: 92, disp: '', pin: false, thru: false, lock: false, idle: 100,
    ppos: null, mpos: null, pw: 0, ph: 0, mw: 0, acc: '', edge: '', rad: 11, dens: '',
    d: true, dS: true, dA: true, dQ: true, dC: true, dE: true, dR: false, dW: true, dP: true, vPerks: true, vPower: true, vStats: true, vBest: true, vMini: false, secs: 9, maxp: 4, pause: false, snd: '', vol: 40,
    l: true, lR: true, lD: true, lX: true, lneed: true, lgod: false, lsecs: 15, lmax: 14, pUp: true, pDone: true, pm: true, win: false, tLoot: true, tRed: true, tDrops: true, first: '' };
  let CFG = (() => { try { const o = JSON.parse(localStorage.getItem(LSK) || '{}'); return { ...DEF, ...o, mscale: o.mscale || o.scale || 100, mop: o.mop || o.op || 92 }; } catch (e) { return { ...DEF }; } })();
  const GROUPS = [
    ['Drops', [
      ['d', 'Show new drops', 'A card for each new weapon with its grade and whether to keep it.'],
      ['dS', 'God rolls', '', 'd'], ['dA', 'Keepers', 'Rolls your wish lists like.', 'd'], ['dQ', 'Not yet rated', 'Weapons none of your lists cover.', 'd'],
      ['dC', 'Not keepers', 'Everything your lists would dismantle.', 'd'], ['dE', 'Exotics', '', 'd'], ['dR', 'Armor', 'Legendary and exotic armor, with its stats.', 'd'],
      ['dW', 'Anything on your Shopping list', 'Shows even if its kind is off above.', 'd'], ['dP', 'Red border weapons', 'Shows even if its kind is off above.', 'd']]],
    ['On the drop card', [
      ['vPerks', 'Perks', 'The roll, with the good perks marked.'], ['vPower', 'Power', ''], ['vStats', 'Armor stats', ''], ['vBest', 'Compare with what you have', 'Your copies of that weapon, or your best armor in that slot.'], ['vMini', 'Small cards', 'Just the name, the grade and whether to keep it.']]],
    ['Loot lists', [
      ['l', 'Show the loot when an activity starts', 'What it drops and what you still need.'],
      ['lR', 'Raids', '', 'l'], ['lD', 'Dungeons', '', 'l'], ['lX', 'Exotic missions', '', 'l'],
      ['lneed', 'Only what I still need', 'Leaves out what you already have.'], ['lgod', 'Keep a weapon on the list until I have a god roll', 'Off: owning any copy counts as done.'],
      ['lmax', 'Items on the pop-up', 'The rest are in the full list.', 'l', { r: [4, 30, 2, ''] }], ['lsecs', 'Loot list stays for', '', 'l', { r: [5, 60, 5, ' s'] }]]],
    ['Red borders and postmaster', [
      ['pUp', 'Pattern progress', 'When a red border counts toward a pattern, like 3 of 5.'], ['pDone', 'Pattern unlocked', 'When you can craft a new weapon.'],
      ['pm', 'Postmaster almost full', 'When a character has 18 or more items waiting.']]],
    ['Pop-ups', [
      ['pause', 'Pause pop-ups', 'Nothing pops up until you turn this off. Drops still land on the Drops page.'],
      ['secs', 'Pop-ups stay for', '', '', { r: [4, 30, 1, ' s'] }], ['maxp', 'Most at once', 'If more drop together, the rest are on the Drops page.', '', { r: [1, 6, 1, ''] }],
      ['snd', 'Sound', '', '', { o: [['', 'Off'], ['best', 'God rolls and unlocked patterns'], ['all', 'Every pop-up']] }], ['vol', 'Volume', '', 'snd', { r: [5, 100, 5, '%'] }],
      ['win', 'Windows notification too', 'Also sends the normal Windows alert.']]],
    ['While you play', [
      ['pin', 'Keep it open when I click back into the game', 'Off: it closes by itself.'],
      ['thru', 'Clicks go through it to the game', 'Press the key to use it again, and once more to close it.', 'pin'],
      ['idle', 'Fade it while I play', '100% is no fading.', 'pin', { r: [20, 100, 5, '%'] }]]],
    ['Pages', [
      ['first', 'Open it on', '', '', { o: [['', 'The page I had open last'], ['loot', 'Loot'], ['red', 'Red borders'], ['drops', 'Drops']] }],
      ['tLoot', 'Loot page', ''], ['tRed', 'Red borders page', ''], ['tDrops', 'Drops page', '']]],
    ['Size and see-through', [
      ['scale', 'Text size in the overlay', '', '', { r: [70, 160, 5, '%'] }], ['mscale', 'Text size in pop-ups', '', '', { r: [70, 160, 5, '%'] }],
      ['op', 'Overlay background', 'Lower lets more of the game through.', '', { r: [20, 100, 5, '%'] }], ['mop', 'Pop-up background', '', '', { r: [20, 100, 5, '%'] }]]],
    ['Style', [
      ['acc', 'Color', '', '', { c: 1 }], ['edge', 'Edges', '', '', { o: [['', 'Match my style'], ['acc', 'My color'], ['off', 'None']] }],
      ['rad', 'Rounded corners', '', '', { r: [0, 22, 1, ''] }], ['dens', 'Rows', '', '', { o: [['', 'Roomy'], ['c', 'Compact']] }]]],
    ['Where it sits', [
      ['corner', 'Overlay', 'Or drag it by the top. Pull any edge or corner to resize it.', '', { o: 'ppos' }], ['mcorner', 'Pop-ups', '', '', { o: 'mpos' }],
      ['disp', 'Screen', 'The one you play on.', '', { o: 'disp' }],
      ['lock', 'Lock the overlay in place', 'No dragging or resizing by accident.'],
      ['', 'Move and resize pop-ups', 'Shows one you can drag around and make wider.', '', { b: 'arr', t: 'Move pop-ups' }],
      ['', 'Put everything back in its place', 'Only the position and size. Your other choices stay.', '', { b: 'back', t: 'Put it back' }]]],
  ];
  const PAGES = [['drops', 'Drops', [0, 1]], ['loot', 'Loot', [2, 3]], ['pops', 'Pop-ups', [4]], ['panel', 'Overlay', [5, 6]], ['look', 'Look', [7, 8]], ['place', 'Position', [9]]];
  const CNS = [['tr', 'Top right'], ['tl', 'Top left'], ['tc', 'Top middle'], ['br', 'Bottom right'], ['bl', 'Bottom left'], ['bc', 'Bottom middle']];
  const SWS = ['#e8b84a', '#ff7a3c', '#ff5a5a', '#ff6fb5', '#b06bff', '#5b8cff', '#4fd0f0', '#4fd39a', '#dfe4ec'];
  const ROWS = Object.fromEntries(GROUPS.flatMap((g) => g[1]).filter((x) => x[0]).map((x) => [x[0], x]));
  const opts = (x) => { const o = x[4].o; return o === 'disp' ? [['', 'Main screen'], ...DISPS.map((d) => [d.id, d.n])] : o === 'ppos' || o === 'mpos' ? [...(CFG[o] ? [['*', 'Where I put it']] : []), ...(o === 'mpos' ? [['', 'Same corner as the overlay']] : []), ...CNS] : o; };
  const valOf = (x) => (x[4] && (x[4].o === 'ppos' || x[4].o === 'mpos') && CFG[x[4].o] ? '*' : CFG[x[0]]);
  const hexOk = (v) => /^#[0-9a-f]{6}$/i.test(v);
  function pick(k, v) {
    const x = ROWS[k], c = x && x[4]; if (!x) return;
    if (!c) setOpt(k, !!v);
    else if (c.r) { const n = Math.round(+v); if (n >= c.r[0] && n <= c.r[1]) setOpt(k, n); }
    else if (c.c) { if (v === '' || hexOk(v)) setOpt(k, v); }
    else if (c.o && v !== '*' && opts(x).some((o) => String(o[0]) === String(v))) setOpt(k, String(v));
  }
  let KEYOK = true, DISPS = [], hold = false, note = '', SG = 'drops';
  const save = () => { try { localStorage.setItem(LSK, JSON.stringify(CFG)); } catch (e) {   } };
  const GEO = ['pin', 'thru', 'lock', 'corner', 'mcorner', 'ppos', 'mpos', 'pw', 'ph', 'mw', 'scale', 'mscale', 'disp'];
  async function push() {
    try { const o = {}; GEO.forEach((k) => { o[k] = CFG[k]; }); const r = await gt.ovCfg({ ...o, on: CFG.on, scale: +CFG.scale || 100, mscale: +CFG.mscale || 100, disp: CFG.disp || '', key: CFG.key || '', hold }); KEYOK = r.keyOk !== false; DISPS = r.displays || []; } catch (e) { KEYOK = false; }
    draw();
  }
  function setOpt(k, v) {
    if (!(k in DEF)) return;
    CFG[k] = v; if (k === 'corner') CFG.ppos = null; if (k === 'mcorner') CFG.mpos = null; save();
    if (k === 'on' || k === 'key' || GEO.includes(k)) push(); else draw();
    if (k === 'on' && v) start();
    panelSoon();
  }

  const V = () => window.__gtv || {}, D = () => (V().D ? V().D() : null), GD2 = () => window.__gtdrop || {};
  const isW = (x) => !!(V().WEAPON && V().WEAPON().has(x.b)), isA = (x) => !!(V().ARMOR && V().ARMOR().has(x.b));
  const base = (n) => String(n || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/[\u2019\u2018]/g, "'").trim().toLowerCase();
  const total = (x) => (x.st || []).reduce((a, b) => a + (+b || 0), 0);
  const gname = (s) => String(s || '').toLowerCase().replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/^the /, '').trim();
  const GG = () => (window.GT_GUIDES || []).filter((g) => !g.base && ['Raid', 'Dungeon', 'Exotic mission'].includes(g.type));
  const KIND = { Raid: 'lR', Dungeon: 'lD', 'Exotic mission': 'lX' };
  const SLOT = { helmet: 3448274439, gauntlets: 3551918588, 'chest armor': 14239492, 'leg armor': 20886954, legs: 20886954, boots: 20886954, chest: 14239492, arms: 3551918588, gloves: 3551918588, helm: 3448274439, 'class item': 1585787867 };
  let ART = null, OWN = null, artP = null, ownAt = 0, PAT = null, patAt = 0, patBusy = false;
  const loadArt = () => artP || (artP = gt.guideArt(GG().map((g) => ({ n: g.id, k: g.k }))).then((r) => { ART = (r && r.loot) || {}; panelSoon(); }).catch(() => { artP = null; }));
  async function loadOwn(max) { if (Date.now() - ownAt < max) return; ownAt = Date.now(); try { const o = await gt.guideOwned(); if (Array.isArray(o) && o.length) { OWN = new Set(o); panelSoon(); } } catch (e) {   } }
  async function loadPat() {
    if (patBusy || Date.now() - patAt < 60000) return; patBusy = true; patAt = Date.now();
    try {
      const o = await gt.ovPatterns(), old = PAT, who = (D() || {}).name || '';
      if (old && old.who === who) for (const n in o) {
        const a = old.p[n], b = o[n]; if (!a || (a[0] >= b[0] && a[3] >= b[3])) continue;
        if (b[3] && !a[3] ? CFG.pDone : CFG.pUp) pop([{ k: 'p', n, i: b[2], p: b[0], m: b[1], ok: b[3] ? 1 : 0, s: b[3] ? T('Pattern unlocked') : T('Red border counted'), sub: b[3] ? T('You can craft it now.') : '' }], CFG.secs);
      }
      PAT = { who, p: o, by: Object.fromEntries(Object.keys(o).map((n) => [base(n), o[n]])) }; panelSoon();
    } catch (e) {   }
    patBusy = false;
  }
  let libD = null, LIB = new Map();
  function lib() { const d = D(); if (d !== libD) { libD = d; LIB = new Map(); ((d && d.items) || []).forEach((x) => { if (isW(x)) { const k = base(x.n); (LIB.get(k) || LIB.set(k, []).get(k)).push(x); } }); } return LIB; }
  const gradeOf = (x) => (x.r === 'Exotic' ? 'E' : GD2().info ? GD2().info(x).gr || '?' : '?');
  const word = (g) => { const w = GD2().words || {}; return g === 'E' ? ['Exotic', '#e8c24a'] : w[g] || ['', '#8b8f97']; };

  function lootItem(g, name, stars) {
    const L = (ART && ART[g.id]) || [], b = base(name), slot = SLOT[b];
    if (slot) {
      const its = L.filter((x) => x.b === slot), cls = new Set(its.map((x) => x.c)), got = new Set(its.filter((x) => OWN && OWN.has(x.h)).map((x) => x.c)), any = cls.has(3), tot = any ? 1 : cls.size;
      return { n: name, k: 'a', i: its[0] ? its[0].i : '', st: !tot || !OWN ? '' : (any ? got.size > 0 : got.size >= tot) ? 'have' : 'need', s: tot && OWN && !any ? got.size + ' / ' + tot + ' ' + T('classes') : '' };
    }
    const it = L.find((x) => base(x.n) === b) || L.find((x) => b.length > 5 && base(x.n).startsWith(b)), mine = lib().get(b) || [], p = PAT && PAT.by[b];
    const wpn = mine.length || p || (!it && g.type !== 'Exotic mission' && !/^any |armor|piece|key$|\(exotic,/i.test(name)) || (it && it.b && ![0, 3448274439, 3551918588, 14239492, 20886954, 1585787867].includes(it.b) && /rifle|cannon|gun|bow|sword|launcher|sidearm|glaive|sidearm|fusion/i.test(it.t || ''));
    const o = { n: it ? it.n : name.replace(/\s*\(.*\)$/, ''), k: wpn ? 'w' : 'o', i: (it && it.i) || (mine[0] && (mine[0].bi || mine[0].i)) || (p && p[2]) || '', st: '', s: '' };
    if (wpn) {
      const gs = mine.map(gradeOf), best = ['S', 'E', 'R', 'A', '?', 'C', 'D'].find((q) => gs.includes(q));
      o.st = !mine.length ? 'need' : best === 'S' || best === 'E' ? 'god' : 'have';
      o.s = !mine.length ? (it && OWN && OWN.has(it.h) ? T('Had it before, no copy now') : T("Don't have it")) : best === 'E' ? T('Have it') : T(word(best)[0]) + (mine.length > 1 ? ' \u00b7 ' + mine.length + ' ' + T('copies') : '');
      if (p) o.p = [p[0], p[1], p[3]];
      o.star = stars.has(String(o.n).toLowerCase()) ? 1 : 0; o.can = 1;
      o.c = mine.slice().sort((x, y) => 'SERA?CD'.indexOf(gradeOf(x)) - 'SERA?CD'.indexOf(gradeOf(y))).slice(0, 4).map((x) => { const w = word(gradeOf(x)); return { id: x.id, g: T(w[0]), c: w[1], p: x.p || 0, k: (x.ep || []).slice(1).slice(-4).join(', ') }; });
    } else if (it) { o.st = OWN ? (OWN.has(it.h) ? 'have' : 'need') : ''; o.s = o.st ? T(o.st === 'have' ? 'Have it' : "Don't have it") : ''; }
    return o;
  }
  const done = (x) => (x.st === 'god' ? true : x.st === 'have' ? !(CFG.lgod && x.k === 'w') : false);
  function lootOf(g) {
    const stars = window.__gtt && window.__gtt.names ? window.__gtt.names() : new Set();
    const clean = (l) => l.filter((n) => !/catalyst|weapons from|gear$| armor$|armor \(|armor set|timed version/i.test(n));
    let groups = g.loot ? Object.keys(g.loot).map((k) => [k, g.loot[k]]) : [];
    const listed = new Set(groups.flatMap((q) => q[1].map(base)));
    const rest = clean(g.lootAll || []).filter((n) => !listed.has(base(n)));
    if (!groups.length && ART && ART[g.id]) ART[g.id].forEach((x) => { if (!rest.some((n) => base(n) === base(x.n))) rest.push(x.n); });
    if (rest.length) groups.push([groups.length ? T('Anywhere') : T('Rewards'), rest]);
    const all = new Map(), enc = groups.map(([n, l]) => ({ n, it: l.map((x) => { const k = base(x); if (!all.has(k)) all.set(k, lootItem(g, x, stars)); return all.get(k); }) }));
    const cnt = [...all.values()].filter((x) => x.st);
    return { id: g.id, n: g.n, ty: g.type, enc, tot: cnt.length, got: cnt.filter(done).length };
  }
  function guideFor(name) {
    const n = gname(name); if (!n) return null;
    let best = null, len = 0;
    GG().forEach((g) => [g.n, ...(g.k || [])].forEach((k) => { const q = gname(k); if (q.length > len && (n === q || n.startsWith(q + ' ') || n.endsWith(' ' + q) || (q.length > 8 && n.includes(q)))) { best = g; len = q.length; } }));
    return best;
  }

  function theme(mini) {
    const cs = getComputedStyle(document.documentElement), a = (hexOk(CFG.acc) ? CFG.acc : cs.getPropertyValue('--g-accent').trim()) || '#e8b84a', ui = document.documentElement.dataset.uin || '';
    const ok = /^(#[0-9a-f]{3,8}|rgba?\([\d., %/]+\))$/i.test(a) ? a : '#e8b84a';
    return { acc: ok, bray: ui === 'bray' && !CFG.edge ? 1 : 0, ne: CFG.edge === 'off' ? 1 : 0, op: Math.max(20, Math.min(100, +(mini ? CFG.mop : CFG.op) || 92)), rad: +CFG.rad, den: CFG.dens === 'c' ? 1 : 0, idle: +CFG.idle || 100, sm: CFG.vMini ? 1 : 0, max: (+CFG.maxp || 4) + 1, key: keyTxt(CFG.key) };
  }
  const SHOWN = [];
  const kept = (cards) => { cards.forEach((c) => { if (c.k === 'd') SHOWN.unshift({ ...c, at: Date.now() }); }); SHOWN.length = Math.min(SHOWN.length, 40); };
  function pop(cards, secs, force) {
    if (!CFG.on || !cards.length) return;
    if (!force) { kept(cards); if (CFG.pause) return; }
    const snd = CFG.snd === 'all' || (CFG.snd === 'best' && cards.some((c) => c.gr === 'S' || c.ok)) ? +CFG.vol || 0 : 0;
    gt.ovMini({ t: 'mini', th: theme(1), cards, secs: +secs || 9, force: !!force, snd }).catch(() => {});
    if (!force && CFG.win && gt.notify && !document.hasFocus()) cards.slice(0, 3).forEach((c) => { if (c.k !== 'l') gt.notify({ title: String(c.n).slice(0, 80), body: String(c.g || c.s || '').slice(0, 200) }).catch(() => {}); });
  }
  const KEEP = { S: 'Keep it', R: 'Keep it', A: 'Keep it', C: "Don't need it", D: "Don't need it", '?': '', E: '' };
  function dropCard(x) {
    const f = GD2().info ? GD2().info(x) : { gr: '', perks: [] }, w = word(f.gr), arm = isA(x), d = D() || {}, p = PAT && PAT.by[base(x.n)];
    const c = { k: 'd', gr: arm ? '' : f.gr, id: x.id, n: x.n, i: x.i, ty: x.t || '', ex: x.r === 'Exotic' ? 1 : 0, col: arm ? (x.r === 'Exotic' ? '#e8c24a' : '#9a6bd0') : w[1], g: arm ? T(x.r === 'Exotic' ? 'Exotic' : 'New armor') : T(w[0]), v: arm ? '' : T(KEEP[f.gr] || ''), pw: x.p || 0 };
    const hit = window.__gtt && window.__gtt.hit ? window.__gtt.hit(x) : null; if (hit) c.want = 1;
    if (!arm) {
      const good = new Set((f.perks || []).filter((q) => typeof q === 'string').map((q) => q.toLowerCase())), pn = d.pn || {};
      (f.perks || []).forEach((q) => { if (pn[q]) good.add(String(pn[q]).toLowerCase()); });
      c.pk = (x.ep || []).slice(1).slice(0, 6).map((n) => [n, good.has(String(n).toLowerCase()) ? 1 : 0]);
      if (f.gr === '?' && f.pop) c.note = f.pop.have + ' ' + T('of 2 popular perks');
      const mates = (lib().get(base(x.n)) || []).filter((q) => q.id !== x.id), bg = ['S', 'E', 'R', 'A', '?', 'C', 'D'].find((g) => mates.some((q) => gradeOf(q) === g));
      c.best = !mates.length ? T('Your first copy') : T('You have') + ' ' + mates.length + ', ' + T('best:') + ' ' + T(word(bg)[0]);
      if (x.ds) { c.red = p ? [p[0], p[1], p[3]] : [0, 0, 0]; c.redT = p && p[3] ? T('Pattern already unlocked') : T('Red border') + (p ? ' ' + p[0] + ' / ' + p[1] : ''); }
      if (!CFG.vPerks) delete c.pk;
    } else if (x.st) {
      c.st = x.st.map((v, i) => [(d.sti || [])[i] || '', +v || 0]); c.tot = total(x); if (x.gt) c.tier = x.gt;
      const mates = (d.items || []).filter((q) => q.id !== x.id && q.b === x.b && (q.c === x.c) && q.st && q.r === x.r), m = Math.max(0, ...mates.map(total));
      if (!CFG.vStats) { delete c.st; }
      c.best = c.tot > m ? T('Your highest total for this slot') : T('Your best here is') + ' ' + m;
    }
    if (!CFG.vPower) c.pw = 0; if (!CFG.vBest) c.best = '';
    return c;
  }
  const wants = (x) => {
    if (!CFG.d) return false;
    if (CFG.dW && window.__gtt && window.__gtt.hit && window.__gtt.hit(x)) return true;
    if (CFG.dP && x.ds) return true;
    if (isA(x)) return CFG.dR && (x.r === 'Legendary' || x.r === 'Exotic');
    if (x.r === 'Exotic') return CFG.dE;
    const g = GD2().info ? GD2().info(x).gr : '?';
    return g === 'S' ? CFG.dS : g === 'R' || g === 'A' ? CFG.dA : g === '?' ? CFG.dQ : CFG.dC;
  };
  let SEEN = null, WHO = '', WHO0 = '', PMN = {};
  function items(n) {
    const its = n.items.filter((x) => x.id && (isW(x) || isA(x)) && (x.r === 'Legendary' || x.r === 'Exotic')), who = n.name || '';
    const fresh = !SEEN || WHO !== who ? null : its.filter((x) => !SEEN.has(x.id));
    if (!fresh) { SEEN = new Set(); WHO = who; PMN = {}; if (PAT && PAT.who !== who) { PAT = null; patAt = 0; } if (WHO0 && WHO0 !== who) { SHOWN.length = 0; OWN = null; ownAt = 0; loadOwn(0); } WHO0 = who; }
    its.forEach((x) => SEEN.add(x.id));
    const pmc = {}; (n.chars || []).forEach((c) => { pmc[c.id] = 0; }); n.items.concat(n.gen || []).forEach((x) => { if (x.pm && x.loc in pmc) pmc[x.loc]++; });
    if (CFG.on && fresh) {
      if (fresh.length && fresh.length <= 8) setTimeout(() => dropsOut(fresh.map((x) => x.id)), 0);
      if (CFG.pm) Object.keys(pmc).forEach((c) => { if (pmc[c] >= 18 && (PMN[c] || 0) < 18) { const ch = (n.chars || []).find((q) => q.id === c) || {}; pop([{ k: 'm', n: T('Postmaster almost full'), s: T(['Titan', 'Hunter', 'Warlock'][ch.c !== undefined ? ch.c : ch.cls] || '') + ' ' + pmc[c] + ' / 21' }], CFG.secs); } });
    }
    PMN = pmc; panelSoon();
  }
  async function dropsOut(ids) {
    const its = ids.map((id) => V().byId(id)).filter(Boolean); if (!its.length) return;
    await Promise.race([Promise.all(its.filter((x) => isW(x) && x.r === 'Legendary' && GD2().pop).map((x) => GD2().pop(x.h).catch(() => null))), new Promise((r) => setTimeout(r, 2500))]);
    const show = its.filter(wants); if (show.length) { const c = show.map(dropCard), n = +CFG.maxp || 4; kept(c.slice(n)); pop(c.slice(0, n), CFG.secs); panelSoon(); }
    if (its.some((x) => x.ds)) setTimeout(loadPat, 61000);
    if (its.length) setTimeout(() => loadOwn(5000), 3000);
  }

  let NOW = null, HERE = null;
  async function onNow(k) {
    if (!CFG.on || !k) return;
    if (!D() && k.play && V().load && Date.now() - (onNow.asked || 0) > 60000) { onNow.asked = Date.now(); V().load(); }
    if (GD2().now) GD2().now(k);
    const a = k.play ? k.act : null, key = a ? a.h + '|' + a.t : '';
    if (key === (NOW ? NOW.key : '')) return;
    const was = HERE, id0 = () => (HERE ? HERE.id : ''); NOW = a ? { key, n: a.n, t: a.t } : null; HERE = a ? guideFor(a.n) : null;
    if (HERE) { UI.sel = HERE.id; UI.open = ''; if (UI.tab !== 'opt' && CFG.tLoot) UI.tab = 'loot'; }
    panelSoon(); loadPat();
    if (!HERE || (was && was.id === HERE.id) || !CFG.l || !CFG[KIND[HERE.type]]) return;
    const mine = HERE.id;
    await Promise.all([loadArt(), loadOwn(60000)]);
    for (let i = 0; i < 40 && !D(); i++) await new Promise((r) => setTimeout(r, 500));
    if (id0() !== mine) return;
    if (!OWN) { ownAt = 0; await loadOwn(0); if (id0() !== mine) return; }
    if (HERE) pop([lootCard(HERE)], CFG.lsecs);
  }
  function lootCard(g) {
    const L = lootOf(g), it = [...new Set(L.enc.flatMap((e) => e.it))].filter((x) => (x.st || !L.tot) && (!CFG.lneed || !done(x))).map((x) => ({ n: x.n, i: x.i, k: x.k, star: x.star, ok: done(x) ? 1 : 0 })), o = (x) => (x.star ? 0 : x.k === 'w' ? 1 : x.k === 'o' ? 2 : 3);
    it.sort((a, b) => o(a) - o(b));
    return { k: 'l', n: L.n, s: T(L.ty), got: L.got, tot: L.tot, it, max: +CFG.lmax || 14, secs: +CFG.lsecs || 15, head: T(CFG.lneed ? 'Still needed' : 'Loot list'), all: T('You have everything here.'), more: T('more'), hint: CFG.key && KEYOK ? T('Press') + ' ' + keyTxt(CFG.key) + ' ' + T('for the full list') : '' };
  }

  const TABS = [['loot', 'tLoot'], ['red', 'tRed'], ['drops', 'tDrops']], tabOn = (t) => t === 'opt' || TABS.some((q) => q[0] === t && CFG[q[1]]);
  const UI = { tab: 'loot', sel: '', open: '', up: false };
  const cur = () => HERE || (NOW && NOW.n ? null : GG().find((x) => x.id === UI.sel) || null);
  let pT = 0;
  const panelSoon = () => { if (!CFG.on || !UI.up) return; clearTimeout(pT); pT = setTimeout(panel, 40); };
  const LBL = ['Loot', 'Red borders', 'Drops', 'Options', 'Playing now', 'Only what I still need', 'You have everything here.', 'Still needed', 'Add to your Shopping list', 'On your Shopping list', 'Open in Pathfinder', 'Open the guide', 'Nothing new yet. Drops show up here while you play.', 'Close', 'All settings', 'From this activity', 'Patterns you have started', 'Every raid, dungeon and exotic mission', 'Unlocked', 'No red borders left here.', 'Loading your red borders', 'Total', 'You still need', 'of', 'Red border', 'Press', 'for the full list', 'Tier', 'Power', 'On your list', 'Last played', 'No loot list for this one yet.', 'Load into a raid, dungeon or exotic mission and its loot shows up here by itself.', 'No copies yet.', 'Your copies', 'more', 'Loot list', 'Pause pop-ups', 'Pop-ups are paused', 'Keep it open while you play', 'Tracking', 'Star this pattern', 'Stop following it', 'Match my style', 'Drag to move, or pull the sides', 'Text size', 'Smaller text', 'Bigger text', 'Put it back', 'Done'];
  const LB = () => { const L = {}; LBL.forEach((s) => { L[s] = T(s); }); return L; };
  const PST = () => { try { return new Set(window.__gtPat ? window.__gtPat.names() : []); } catch (e) { return new Set(); } };
  function redList() {
    if (!PAT) return null;
    const by = {}, used = new Set(), stars = PST(), row = (n, p) => ({ n, i: p[2], p: [p[0], p[1], p[3]], t: stars.has(n) ? 1 : 0 });
    const names = Object.keys(PAT.p);
    GG().forEach((g) => {
      const S = new Set(((ART && ART[g.id]) || []).map((x) => base(x.n)).concat((g.lootAll || []).map(base), Object.values(g.loot || {}).flat().map(base)));
      const l = names.filter((n) => S.has(base(n))); if (!l.length) return; l.forEach((n) => used.add(n));
      by[g.id] = { id: g.id, n: g.n, ty: g.type, it: l.map((n) => row(n, PAT.p[n])).sort((a, b) => a.p[2] - b.p[2] || b.p[0] - a.p[0]), left: l.filter((n) => !PAT.p[n][3]).length };
    });
    return { can: window.__gtPat ? 1 : 0, track: names.filter((n) => stars.has(n) && !PAT.p[n][3]).map((n) => row(n, PAT.p[n])), here: HERE && by[HERE.id] ? by[HERE.id] : null, src: Object.values(by), started: names.filter((n) => !used.has(n) && !PAT.p[n][3] && PAT.p[n][0] > 0).sort((a, b) => PAT.p[b][0] - PAT.p[a][0]).map((n) => row(n, PAT.p[n])), got: names.filter((n) => PAT.p[n][3]).length, all: names.length };
  }
  const shown = (x) => x[0] !== 'disp' || DISPS.length > 1;
  function panel() {
    if (!CFG.on || !UI.up) return;
    const g = cur(), L = LB(); if (!tabOn(UI.tab)) UI.tab = (TABS.find((t) => CFG[t[1]]) || ['opt'])[0];
    const m = { t: 'panel', th: theme(), L, tab: UI.tab, tabs: TABS.filter((t) => CFG[t[1]]).map((t) => t[0]), pin: CFG.pin ? 1 : 0, pause: CFG.pause ? 1 : 0, open: UI.open, now: NOW ? { n: NOW.n, t: NOW.t } : null, last: g && !HERE ? 1 : 0, need: !!CFG.lneed, drops: SHOWN.slice(0, 25) };
    if (UI.tab === 'loot' && g) { m.loot = lootOf(g); m.loot.enc.forEach((e) => e.it.forEach((x) => { x.ok = done(x) ? 1 : 0; })); m.wait = !ART; }
    if (UI.tab === 'red') m.red = redList();
    if (UI.tab === 'opt') {
      m.sg = SG; m.pages = PAGES.map((p) => [p[0], T(p[1])]); m.sws = SWS;
      m.opt = PAGES.find((p) => p[0] === SG)[2].map((i) => [T(GROUPS[i][0]), GROUPS[i][1].filter(shown).map((x) => { const c = x[4] || {}; return { k: x[0], t: T(x[1]), s: T(x[2]), v: c.b ? '' : valOf(x), sub: x[3] ? 1 : 0, dis: x[3] && !CFG[x[3]] ? 1 : 0, r: c.r, o: c.o ? opts(x).map((o) => [o[0], T(o[1])]) : undefined, c: c.c, b: c.b, bt: c.b ? T(c.t) : undefined }; })]);
    }
    gt.ovPanel(m).catch(() => {});
  }
  function moved(m) {
    const p = m.k === 'mini' ? 'm' : 'p';
    if (m.corner) { CFG[p === 'm' ? 'mcorner' : 'corner'] = m.corner; CFG[p + 'pos'] = null; } else CFG[p + 'pos'] = m.pos;
    if (m.w) CFG[p + 'w'] = m.w; if (m.h && p === 'p') CFG.ph = m.h;
    CFG.disp = m.disp || ''; save(); push(); panelSoon();
  }
  function putBack() { ['ppos', 'mpos', 'pw', 'ph', 'mw', 'corner', 'mcorner', 'disp'].forEach((k) => { CFG[k] = DEF[k]; }); save(); push(); panelSoon(); }
  async function arrange() { gt.ovMini({ t: 'mini', edit: 1, th: theme(1), L: LB(), cards: await sampleCards(), secs: 9, force: true }).catch(() => {}); }
  function toApp(fn) { try { fn(); } catch (e) {   } }
  function onUi(m) {
    if (!m) return;
    if (m.a === 'open') { UI.up = true; if (CFG.first) UI.tab = CFG.first; loadArt(); loadOwn(60000); loadPat(); panel(); }
    else if (m.a === 'closed') UI.up = false;
    else if (m.a === 'tab' && ['loot', 'red', 'drops', 'opt'].includes(m.k)) { UI.tab = m.k; UI.open = ''; if (m.k === 'red' && !PAT) { patAt = 0; loadPat(); } panel(); }
    else if (m.a === 'row') { UI.open = UI.open === m.k ? '' : String(m.k); panel(); }
    else if (m.a === 'set') { pick(m.k, m.v); panel(); }
    else if (m.a === 'sec' && PAGES.some((p) => p[0] === m.k)) { SG = m.k; panel(); draw(); }
    else if (m.a === 'arr') arrange();
    else if (m.a === 'back') putBack();
    else if (m.a === 'pos') moved(m);
    else if (m.a === 'msize') pick('mscale', Math.max(70, Math.min(160, (+CFG.mscale || 100) + (m.v > 0 ? 5 : -5))));
    else if (m.a === 'mreset') { Object.assign(CFG, { mpos: null, mw: 0, mcorner: '' }); save(); push(); }
    else if (m.a === 'arranged') draw();
    else if (m.a === 'trk') { if (window.__gtPat && PAT && PAT.p[m.k]) { window.__gtPat.star(String(m.k)); panel(); } }
    else if (m.a === 'star') { const n = String(m.k); const g = cur(), it = g && lootOf(g).enc.flatMap((e) => e.it).find((x) => x.n === n); if (it && it.can && window.__gtt && window.__gtt.star) { window.__gtt.star({ n: it.n, i: it.i }); panel(); } }
    else if (m.a === 'app') toApp(() => {
      if (m.k === 'item') { window.show('vault'); const b = String(m.v); setTimeout(() => { const x = V().byId(b); if (x) V().open(b); }, 80); }
      else if (m.k === 'guide') { const g = GG().find((x) => x.id === m.v); if (g) { const nb = document.querySelector('nav button[data-t=guides]'); if (nb) nb.click(); else window.show('guides'); window.openGuide(g.b || g.n); } }
      else if (m.k === 'set') { window.show('settings'); setTimeout(() => { const n = setEl.querySelector('[data-ssec="Game overlay"]'); if (n) n.click(); }, 60); }
    });
  }

  const KN = { Control: 'Ctrl', Super: 'Win', PageUp: 'Page Up', PageDown: 'Page Down' };
  const keyTxt = (k) => (k ? k.split('+').map((q) => KN[q] || q).join(' + ') : T('No key'));
  function accel(e) {
    const c = e.code, m = [e.ctrlKey && 'Control', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Super'].filter(Boolean);
    const k = /^Key[A-Z]$/.test(c) ? c.slice(3) : /^Digit\d$/.test(c) ? c.slice(5) : /^Numpad\d$/.test(c) ? 'num' + c.slice(6) : /^F\d+$/.test(c) ? c : { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', Delete: 'Delete', Space: 'Space', Tab: 'Tab', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' }[c];
    if (!k) return ['', ''];
    const a = [...m, k].join('+'), lone = !m.length || (m.length === 1 && m[0] === 'Shift');
    if (lone && !/^(F\d+|Insert|Home|End|PageUp|PageDown|num\d)$/.test(k)) return ['', 'Add Ctrl or Alt to that key, or use a key like F9 or Insert, so you can still type with it.'];
    if (/^(Shift\+Tab|Alt\+Tab|Alt\+F4|Control\+[ACVXZSW]|Alt\+Space|Control\+Shift\+Escape)$/.test(a)) return ['', 'Windows or Steam already uses that one. Try another.'];
    return [a, ''];
  }
  const tgl = (k, dis) => `<label class="tgl"><input type="checkbox" data-ov="${k}"${CFG[k] ? ' checked' : ''}${dis ? ' disabled' : ''}><i></i></label>`;
  const row = (t, s, c, cls) => `<div class="sx${cls || ''}"><div class="sxt"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div><div class="sxc">${c}</div></div>`;
  function ctl(x) {
    const k = x[0], c = x[4], dis = x[3] && !CFG[x[3]] ? ' disabled' : ''; if (!c) return tgl(k, dis);
    if (c.b) return `<button class="g" data-ova="${c.b}">${c.t}</button>`;
    if (c.r) return `<input type="range" data-ov="${k}" aria-label="${esc(x[1])}" min="${c.r[0]}" max="${c.r[1]}" step="${c.r[2]}" value="${+CFG[k]}"${dis}><output data-u="${c.r[3]}">${+CFG[k]}${c.r[3]}</output>`;
    if (c.c) return `<span class="ovsw"><button class="g" data-ovc="" aria-pressed="${!CFG.acc}">Match my style</button>${SWS.map((q) => `<button data-ovc="${q}" aria-pressed="${CFG.acc === q}" aria-label="${q}" style="--c:${q}"></button>`).join('')}<input type="color" data-ov="${k}" aria-label="Any color" title="Any color" value="${hexOk(CFG.acc) ? CFG.acc : '#e8b84a'}"></span>`;
    const v = String(valOf(x)); return `<select data-ov="${k}" aria-label="${esc(x[1])}"${dis}>${opts(x).map((o) => `<option value="${esc(o[0])}"${v === String(o[0]) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  }
  function html() {
    let h = `<div class="card sc" id="gtovl"><h2>Game overlay</h2><p class="mute">Shows your drops, loot lists and red borders on top of Destiny while you play. Press a key to open it and click around. Set the game to Windowed Fullscreen for it to show. It uses Bungie's data only and never touches the game or reads your screen.</p>`;
    h += row('Turn on the game overlay', 'Off: no extra windows and no key. While it is on, it takes over from the small drop card in Reminders &amp; farming.', tgl('on'));
    if (CFG.on) {
      h += row('Key to open it', KEYOK ? 'Press it again or Esc to close.' : '<span class="ovbad">Another program is using this key. Pick a different one.</span>', `<button class="g" data-ova="key">${hold ? 'Press a key' : esc(keyTxt(CFG.key))}</button>`);
      if (note) h += `<p class="ovbad">${esc(note)}</p>`;
      h += `<p class="ovgo"><button class="b" data-ova="open">Open the overlay</button> <button class="g" data-ova="test">Show a sample pop-up</button> <button class="g" data-ova="arr">Move pop-ups</button></p>`;
      h += `<div class="ovpg" role="group" aria-label="Overlay options">${PAGES.map((p) => `<button data-ovp="${p[0]}" aria-pressed="${SG === p[0]}">${p[1]}</button>`).join('')}</div>`;
      PAGES.find((p) => p[0] === SG)[2].forEach((i) => { const g = GROUPS[i]; h += `<div class="thh">${g[0]}</div>` + g[1].filter(shown).map((x) => row(x[1], x[2], ctl(x), x[3] ? ' ovsub' + (CFG[x[3]] ? '' : ' ovoff') : '')).join(''); });
      h += '<p class="ovgo"><button class="g" data-ova="reset">Reset all overlay options</button></p>';
    }
    return h + '</div>';
  }
  let dragR = false;
  document.addEventListener('pointerup', () => { dragR = false; }, true);
  function draw() {
    const old = document.getElementById('gtovl'), tmp = document.createElement('div'); tmp.innerHTML = html(); const el = tmp.firstElementChild;
    if (!old) { if (setEl.querySelector('.card')) setEl.appendChild(el); return; }
    const ae = document.activeElement, f = old.contains(ae) ? ae.dataset.ov || '' : '';
    if (f && ae.type === 'range' && dragR) return;
    old.innerHTML = el.innerHTML; if (f) { const n = old.querySelector(`[data-ov="${f}"]`); if (n) n.focus({ preventScroll: true }); }
  }
  const css = document.createElement('style');
  css.textContent = '#gtovl .ovsub{margin-left:18px}#gtovl .ovoff{opacity:.5}#gtovl .ovbad{color:#ff9b8a}#gtovl .sxc{display:flex;align-items:center;gap:10px}#gtovl output{min-width:46px;text-align:right}#gtovl .ovgo{display:flex;flex-wrap:wrap;gap:8px}#gtovl .ovpg{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 4px}#gtovl .thh{margin-top:18px}#gtovl .ovpg button{font:inherit;font-size:14px;font-weight:600;color:var(--mute);background:transparent;border:1px solid var(--g-line);border-radius:8px;padding:7px 14px;cursor:pointer}#gtovl .ovpg button:hover{color:inherit}#gtovl .ovpg button[aria-pressed=true]{color:#fff!important;border-color:var(--g-accent)!important;background:color-mix(in srgb,var(--g-accent) 24%,transparent)!important}#gtovl .ovsw{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:7px}#gtovl .ovsw button[style]{width:26px;height:26px;padding:0;border-radius:50%;min-width:0;border:0!important;background:var(--c)!important;cursor:pointer}#gtovl .ovsw button[aria-pressed=true]{outline:2px solid var(--g-accent);outline-offset:2px}#gtovl .ovsw input{width:34px;height:28px;padding:0;border:0;background:none;cursor:pointer}@media (max-width:640px){#gtovl .ovsub{margin-left:8px}}';
  document.head.appendChild(css);
  new MutationObserver(() => { if (!document.getElementById('gtovl') && setEl.querySelector('.card')) draw(); }).observe(setEl, { childList: true });
  setEl.addEventListener('input', (e) => { const t = e.target; if (t.type === 'range' && t.dataset.ov && t.closest('#gtovl')) { const o = t.nextElementSibling; if (o) o.textContent = t.value + (o.dataset.u || ''); } });
  setEl.addEventListener('pointerdown', (e) => { if (e.target.type === 'range' && e.target.closest('#gtovl')) dragR = true; });
  setEl.addEventListener('change', (e) => { const t = e.target, k = t.dataset && t.dataset.ov; if (!k || !t.closest('#gtovl')) return; dragR = false; if (k === 'on') setOpt(k, t.checked); else pick(k, t.type === 'checkbox' ? t.checked : t.value); });
  setEl.addEventListener('click', (e) => {
    const q = e.target.closest('#gtovl [data-ovp],#gtovl [data-ovc]'); if (q) { if (q.dataset.ovp) { SG = q.dataset.ovp; draw(); const n = setEl.querySelector(`#gtovl [data-ovp="${SG}"]`); if (n) n.focus({ preventScroll: true }); } else pick('acc', q.dataset.ovc); return; }
    const b = e.target.closest('#gtovl [data-ova]'); if (!b) return;
    if (b.dataset.ova === 'key') { hold = !hold; note = ''; push(); }
    else if (b.dataset.ova === 'open') gt.ovToggle().catch(() => {});
    else if (b.dataset.ova === 'arr') arrange();
    else if (b.dataset.ova === 'back') putBack();
    else if (b.dataset.ova === 'reset') window.gtAsk('Reset all overlay options? It stays on and keeps its key.').then((y) => { if (y) { CFG = { ...DEF, on: CFG.on, key: CFG.key }; save(); push(); panelSoon(); } });
    else sample();
  });
  document.addEventListener('keydown', (e) => {
    if (!hold) return;
    e.preventDefault(); e.stopPropagation();
    if (['Control', 'Alt', 'Shift', 'Meta', 'AltGraph'].includes(e.key)) return;
    if (e.key === 'Escape') { hold = false; note = ''; push(); return; }
    const [a, why] = accel(e); note = why; if (!a) { draw(); return; }
    hold = false; CFG.key = a; save(); push();
  }, true);
  const unhold = () => { if (hold) { hold = false; note = ''; push(); } };
  document.addEventListener('pointerdown', (e) => { if (!(e.target.closest && e.target.closest('#gtovl [data-ova=key]'))) unhold(); }, true);
  window.addEventListener('blur', unhold);
  window.addEventListener('gt-out', () => { SHOWN.length = 0; PAT = null; patAt = 0; OWN = null; ownAt = 0; SEEN = null; WHO = ''; WHO0 = ''; PMN = {}; NOW = null; HERE = null; UI.open = ''; UI.sel = ''; panelSoon(); });
  async function sampleCards() {
    await loadArt(); const its = ((D() || {}).items || []), w = its.find((x) => isW(x) && x.r === 'Legendary' && gradeOf(x) === 'S') || its.find((x) => isW(x) && x.r === 'Legendary' && x.ep), g = GG().find((x) => x.type === 'Raid');
    const c = []; if (w) c.push(dropCard(w)); else c.push({ k: 'd', gr: 'S', n: 'Fatebringer', i: '', ty: 'Hand Cannon', col: '#e8b84a', g: T('God roll'), v: T('Keep it'), pw: CFG.vPower ? 550 : 0, pk: CFG.vPerks ? [['Explosive Payload', 1], ['Frenzy', 1]] : [], best: CFG.vBest ? T('Your first copy') : '' });
    if (g && CFG.l) c.push(lootCard(g)); return c;
  }
  async function sample() { pop(await sampleCards(), 10, true); }
  let started = false;
  function start() { if (started) return; started = true; setTimeout(() => { loadArt(); loadOwn(60000); loadPat(); }, 6000); }
  gt.onOvNow(onNow); gt.onOvUi(onUi);
  if (CFG.on) start();
  push();
  window.__gtOv = { on: () => !!CFG.on, items, now: onNow, ui: onUi, set: setOpt, pick, cfg: () => CFG, guideFor, lootOf, card: dropCard, sample, state: () => ({ UI, NOW, HERE: HERE && HERE.id, SHOWN, PAT: !!PAT, ART: !!ART, OWN: OWN && OWN.size }) };
})();
