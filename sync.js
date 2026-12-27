(() => {
  'use strict';
  const gt = window.gt; if (!gt || !gt.syncGet) return;
  const raw = { get: Storage.prototype.getItem, set: Storage.prototype.setItem, rm: Storage.prototype.removeItem, key: Storage.prototype.key };
  const ls = {
    get: (k) => { try { return raw.get.call(localStorage, k); } catch (e) { return null; } },
    set: (k, v) => { try { raw.set.call(localStorage, k, v); } catch (e) {   } },
    rm: (k) => { try { raw.rm.call(localStorage, k); } catch (e) {   } },
  };
  const ns = () => ls.get('gt_acct_ns') || '';
  const ONK = () => 'gt.sync.on' + ns(), METAK = () => 'gt.sync.meta' + ns(), STK = () => 'gt.sync.st' + ns(), SKTK = () => 'gt.sync.skt' + ns();
  const SHARED = ['gt_tags', 'gt_notes', 'gt_settings', 'gt_tpin', 'gt_savedq', 'gt.home.pins', 'gt.nav.hide', 'gt.tplan', 'gt.mu.lib', 'gt.nav.order', 'gt.report.fav', 'gt_chk2', 'gt.sl.lists'];
  const OWN = ['loadouts', 'patterns'];
  const toRemote = (k) => (k === 'gt_dimlo2' + ns() ? 'loadouts' : k === 'gt.pat.track' + ns() ? 'patterns' : SHARED.includes(k) ? k : '');
  const toLocal = (r) => (r === 'loadouts' ? 'gt_dimlo2' + ns() : r === 'patterns' ? 'gt.pat.track' + ns() : SHARED.includes(r) ? r : '');
  const arr = (s) => { try { const a = JSON.parse(s); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const both = (key) => (a, b) => { const have = new Set(b.map(key)); return [...b, ...a.filter((x) => x && !have.has(key(x)))]; };
  const STD = /^(play a few ops|complete bounties|clear out the postmaster|featured raid|featured dungeon|pinnacle challenges|check x\u00fbr)$/i;
  const COMBINE = {
    patterns: (l, r) => JSON.stringify(both(String)(arr(l), arr(r))),
    'gt.sl.lists': (l, r) => JSON.stringify(both(String)(arr(l), arr(r))),
    'gt.report.fav': (l, r) => JSON.stringify(both((x) => x && x.mid)(arr(l), arr(r)).slice(0, 16)),
    shop: (l, r) => JSON.stringify(both((x) => JSON.stringify({ ...x, id: 0, at: 0, i: 0 }))(arr(l), arr(r)).slice(0, 200)),
    gt_chk2: (l, r) => {
      const a = parse(l), b = parse(r); if (!b || !Array.isArray(b.items) || !Array.isArray(b.secs)) return l; if (!a || !Array.isArray(a.items) || !Array.isArray(a.secs)) return r;
      const have = new Set(b.items.map((i) => String(i.t).toLowerCase())), add = a.items.filter((i) => i && !i.a && !STD.test(i.t) && !have.has(String(i.t).toLowerCase()));
      add.forEach((i) => { if (!b.secs.some((q) => q.id === i.s)) { const q = a.secs.find((z) => z.id === i.s); if (q) b.secs.push(q); else i.s = (b.secs[0] || {}).id; } b.items.push(i); });
      return JSON.stringify(b);
    },
  };
  const meta = () => { try { return JSON.parse(ls.get(METAK())) || {}; } catch (e) { return {}; } };
  const saveMeta = (m) => ls.set(METAK(), JSON.stringify(m));
  const on = () => ls.get(ONK()) !== '0';
  try { if (ls.get('gt.sync.def1') !== '1') { for (let i = localStorage.length - 1; i >= 0; i--) { const k = raw.key.call(localStorage, i); if (k && k.startsWith('gt.sync.on') && ls.get(k) === '0') ls.rm(k); } ls.set('gt.sync.def1', '1'); } } catch (e) {   }
  const status = () => { try { return JSON.parse(ls.get(STK())) || {}; } catch (e) { return {}; } };
  const setStatus = (o) => { ls.set(STK(), JSON.stringify(o)); window.dispatchEvent(new Event('gtsync')); };
  let pushT = 0, applying = false, busy = null;
  const skt = () => { try { const o = JSON.parse(ls.get(SKTK())); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const parse = (s) => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function noteKeys(oldS, newS) {
    const a = parse(oldS), b = parse(newS); if (!a || !b) return;
    const kt = skt(), now = Date.now(); let n = 0;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!same(a[k], b[k])) { kt[k] = now; n++; }
    if (n) raw.set.call(localStorage, SKTK(), JSON.stringify(kt));
  }

  function send(ms) {
    clearTimeout(pushT);
    pushT = setTimeout(() => { pushT = 0; const go = () => now().catch(() => {}); if (busy) busy.then(go, go); else go(); }, ms);
  }
  window.__gtQuiet = (k, v) => ls.set(k, v);
  function touched(k) {
    if (applying || !toRemote(k)) return;
    const m = meta(); m[toRemote(k)] = Date.now(); saveMeta(m);
    if (on()) send(8000);
  }
  Storage.prototype.setItem = function (k, v) {
    const old = this === localStorage && k === 'gt_settings' && !applying ? raw.get.call(this, k) : null;
    raw.set.call(this, k, v);
    if (this === localStorage) { if (old != null) noteKeys(old, String(v)); touched(String(k)); }
  };
  Storage.prototype.removeItem = function (k) { raw.rm.call(this, k); if (this === localStorage) touched(String(k)); };

  const clean = (e) => {
    const m = String((e && e.message) || e || '').replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
    if (/sync_not_configured/.test(m)) return 'Sync is not set up in your token service yet (see SYNC-SETUP.txt).';
    if (/sync_unavailable/.test(m)) return 'This copy of the app has no token service, so it cannot sync.';
    if (/not signed in|session expired|unauthorized/i.test(m)) return 'Sign in to sync.';
    if (/too_big/.test(m)) return 'Too much to sync (over about 800 KB).';
    return m || 'unknown error';
  };
  async function wlUrls() { try { const o = await gt.wlGet(); return ((o && o.lists) || []).map((l) => l.url).filter((u) => typeof u === 'string' && /^https:\/\//.test(u)); } catch (e) { return []; } }

  const wlOk = () => !!(gt.wlSyncGet && gt.wlSyncApply);
  async function wlLocal() { try { return wlOk() ? await gt.wlSyncGet() : null; } catch (e) { return null; } }
  const shopOk = () => !!(gt.tfGet && gt.tfSet);
  async function shopLocal() { try { return shopOk() ? JSON.stringify((await gt.tfGet()) || []) : null; } catch (e) { return null; } }
  window.addEventListener('gttf', () => { const m = meta(); m.shop = Date.now(); saveMeta(m); if (on()) send(8000); });
  let extra = {};
  async function localDoc() {
    const m = meta(), data = { ...extra };
    [...OWN, ...SHARED].forEach((r) => { const v = ls.get(toLocal(r)); const t = m[r] || (v != null ? 1 : 0); if (t) data[r] = r === 'gt_settings' ? { v, t, kt: skt() } : { v, t }; });
    const sh = await shopLocal(); if (sh && (m.shop || sh !== '[]')) data.shop = { v: sh, t: m.shop || 1 };
    const w = await wlLocal(); if (w && w.t) data.wishlists = { v: w.doc, t: w.t };
    return data;
  }
  window.addEventListener('gtwl', () => { if (on()) send(8000); });
  async function push() {
    if (!on()) return;
    clearTimeout(pushT);
    const r = await gt.syncPut({ data: await localDoc(), wl: await wlUrls() }).catch((e) => { setStatus({ ...status(), err: clean(e) }); throw e; });
    setStatus({ at: (r && r.at) || Date.now(), err: '' });
  }
  function mergeSettings(rv, lv, lt) {
    const L = parse(lv) || {}, R = parse(rv.v), lk = skt(), rk = rv.kt && typeof rv.kt === 'object' ? rv.kt : {}, out = { ...L };
    const first = !status().at;
    let took = 0, kept = 0;
    for (const key of new Set([...Object.keys(L), ...Object.keys(R)])) {
      const a = +lk[key] || 0, b = +rk[key] || 0, useR = first ? key in R : a || b ? b > a : rv.t > lt;
      if (useR) { if (!same(L[key], R[key])) { if (key in R) out[key] = R[key]; else delete out[key]; took++; } if (b > a || first) lk[key] = b; }
      else if (!same(L[key], R[key]) || a > b) kept++;
    }
    if (took) ls.set('gt_settings', JSON.stringify(out));
    raw.set.call(localStorage, SKTK(), JSON.stringify(lk));
    return { changed: took > 0, push: kept > 0 || lt > rv.t, t: kept ? Date.now() : Math.max(lt, rv.t) };
  }
  async function pull() {
    const doc = await gt.syncGet();
    const rd = (doc && doc.data) || {}, m = meta();
    let changed = 0, needPush = false; const keys = [], sd = new Set(m.sd || []);
    extra = {}; for (const r in rd) if (!toLocal(r) && r !== 'shop' && r !== 'wishlists') extra[r] = rd[r];
    applying = true;
    try {
      for (const r of new Set([...OWN, ...SHARED, ...Object.keys(rd)])) {
        const k = toLocal(r); if (!k) continue;
        const rv = rd[r], lv = ls.get(k), lt = m[r] || (lv != null ? 1 : 0);
        if (r === 'gt_settings' && rv && typeof rv.v === 'string' && parse(rv.v) && (lv == null || parse(lv))) {
          const g = mergeSettings(rv, lv, lt); if (g.changed) { changed++; keys.push(r); } if (g.push) needPush = true; m[r] = g.t; continue;
        }
        if (COMBINE[r] && !sd.has(r) && rv) {
          sd.add(r);
          if (lv != null && typeof rv.v === 'string' && rv.v !== lv) { const v = COMBINE[r](lv, rv.v); if (v !== lv) { ls.set(k, v); changed++; keys.push(r); } if (v !== rv.v) { m[r] = Date.now(); needPush = true; } else m[r] = rv.t; continue; }
        } else if (COMBINE[r] && lt) sd.add(r);
        if (rv && typeof rv.t === 'number' && (rv.t > lt || (rv.t === lt && lt === 1 && /^gt\.nav\./.test(r) && rv.v !== lv))) {
          if (rv.v !== lv) { if (rv.v == null) ls.rm(k); else ls.set(k, String(rv.v)); changed++; keys.push(r); }
          m[r] = rv.t;
        } else if (lt && (!rv || rv.t < lt || (rv.v !== lv && r !== 'gt_chk2'))) needPush = true;
      }
    } finally { applying = false; }
    m.sd = [...sd]; saveMeta(m);
    if (shopOk()) {
      const rv = rd.shop && typeof rd.shop.v === 'string' ? rd.shop : null, lv = await shopLocal(), m2 = meta(), lt = m2.shop || (lv && lv !== '[]' ? 1 : 0), fresh = !(m2.sd || []).includes('shop');
      let v = null;
      if (lv != null && rv && fresh && lt) { v = COMBINE.shop(lv, rv.v); if (v !== rv.v) { m2.shop = Date.now(); needPush = true; } else m2.shop = rv.t; }
      else if (lv != null && rv && rv.t > lt) { v = rv.v; m2.shop = rv.t; }
      else if (lt && (!rv || rv.t < lt)) needPush = true;
      try { if (v != null && v !== lv) { await gt.tfSet({ t: arr(v) }); changed++; keys.push('shop'); } const m3 = meta(); if (m2.shop) m3.shop = m2.shop; if (rv || lt) m3.sd = [...new Set([...(m3.sd || []), 'shop'])]; saveMeta(m3); } catch (e) {   }
    }
    const rw = rd.wishlists;
    if (wlOk() && rw && typeof rw.t === 'number' && typeof rw.v === 'string') {
      const lw = await wlLocal(), lt = (lw && lw.t) || 0;
      const first = !!(lw && !lw.synced);
      const none = (d) => { try { const o = JSON.parse(d || '{}'); return !(o.links && o.links.length) && !(o.pasted && o.pasted.length) && !(o.mine && Object.keys(o.mine).length); } catch (e) { return true; } };
      const empty = !!lw && none(lw.doc) && !none(rw.v);
      if (rw.t > lt || empty || (first && rw.v !== lw.doc)) {
        const merge = first || empty;
        try { const r = await gt.wlSyncApply({ t: rw.t, doc: rw.v, merge }); if (r && r.changed) { changed++; keys.push('wishlists'); } if (merge) needPush = true; } catch (e) {   }
      } else if (lt > rw.t) needPush = true;
      return { changed, needPush, keys };
    }
    if (wlOk()) { const lw = await wlLocal(); if (lw && lw.t) needPush = true; }
    const have = await wlUrls();
    for (const u of (Array.isArray(doc && doc.wl) ? doc.wl : []).filter((x) => typeof x === 'string' && /^https:\/\//.test(x) && !have.includes(x)).slice(0, 10)) {
      try { await gt.wlSet({ url: u }); changed++; keys.push('wishlists'); } catch (e) {   }
    }
    if (!(Array.isArray(doc && doc.wl) ? doc.wl : []).every((u) => have.includes(u)) || have.some((u) => !((doc && doc.wl) || []).includes(u))) needPush = true;
    return { changed, needPush, keys };
  }
  async function now(opts) {
    if (busy) return busy;
    busy = (async () => {
      try {
        const r = await pull();
        if (r.needPush) await push(); else setStatus({ at: Date.now(), err: '' });
        if (r.changed && opts && opts.reload) r.reloading = reloadOnce();
        if (r.changed && !r.reloading) window.dispatchEvent(new CustomEvent('gtsynced', { detail: r.keys }));
        return r;
      } catch (e) { setStatus({ ...status(), err: clean(e) }); throw e; } finally { busy = null; }
    })();
    return busy;
  }
  function reloadOnce() {
    let done = false; try { done = sessionStorage.getItem('gt.sync.rl') === '1'; sessionStorage.setItem('gt.sync.rl', '1'); } catch (e) { done = true; }
    if (!done && performance.now() > 20000) done = true;
    if (!done) location.reload();
    return !done;
  }
  let firstR = null; const first = new Promise((res) => { firstR = res; });
  window.__gtsync = {
    on,
    first,
    status,
    async set(v) {
      ls.set(ONK(), v ? '1' : '0'); window.dispatchEvent(new Event('gtsync'));
      if (v) { try { const r = await now(); if (r && r.changed) location.reload(); } catch (e) {   } }
    },
    now: () => now({ reload: true }),
  };
  let lastA = Date.now();
  const auto = () => { if (!on() || document.hidden || Date.now() - lastA < 60000) return; lastA = Date.now(); now({ reload: true }).catch(() => {}); };
  window.addEventListener('focus', auto);
  setTimeout(() => {
    if (!on()) { firstR({}); return; }
    const go = (again) => now({ reload: true }).then((r) => firstR(r || {}), (e) => { if (again && !/Not signed in|sync_unavailable/i.test(String((e && e.message) || e))) setTimeout(() => go(false), 1200); else firstR({}); });
    go(true);
  }, 150);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (on() && pushT) send(0); } else auto(); });
  setInterval(auto, 600000);
})();
