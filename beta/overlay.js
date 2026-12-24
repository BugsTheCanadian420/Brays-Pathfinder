(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var P = (Q.get('p') || '').split('-'), MT = /^\d{1,2}$/.test(P[0] || '') ? P[0] : '', MID = /^\d{5,25}$/.test(P[1] || '') ? P[1] : '';
  var CH = /^\d{5,25}$/.test(Q.get('c') || '') ? Q.get('c') : 'last';
  var SHOW = Q.get('s') || 'gswkaxt', LAY = ({ bar: 1, col: 1, mini: 1 })[Q.get('l')] ? Q.get('l') : 'col';
  var Z = Math.min(200, Math.max(50, parseInt(Q.get('z'), 10) || 100)) / 100;
  var PREVIEW = Q.get('pv') === '1', LOOK = ({ solid: 1, clear: 1 })[Q.get('b')] ? Q.get('b') : '';
  var AL = ({ s: 1, c: 1, e: 1 })[Q.get('al')] ? Q.get('al') : 's';
  var AC = /^[0-9a-f]{6}$/i.test(Q.get('ac') || '') ? Q.get('ac').toLowerCase() : '';
  var HIDE = Q.get('h') === '1';
  if (PREVIEW) document.body.classList.add('pv');
  var wrap = document.getElementById('wrap'), ov = document.getElementById('ov'), msgEl = document.getElementById('msg');
  wrap.className = 'al-' + AL;
  ov.className = 'ov ' + LAY + (LOOK ? ' ' + LOOK : ''); ov.style.setProperty('--z', Z);
  if (AC) { var root = document.documentElement.style; root.setProperty('--ac', '#' + AC); root.setProperty('--acr', [0, 2, 4].map(function (i) { return parseInt(AC.substr(i, 2), 16); }).join(',')); }
  var on = function (k) { return SHOW.indexOf(k) >= 0; };
  var msg = function (t) { msgEl.textContent = t || ''; msgEl.classList.toggle('on', !!t); tell(); };
  function tell() { if (!PREVIEW || window.parent === window) return; try { window.parent.postMessage({ pfov: 1, cards: ov.children.length, msg: msgEl.textContent }, '*'); } catch (e) {   } }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var B = 'https://www.bungie.net', KEY = '';
  var BK = { sub: 3284755031, kin: 1498876634, en: 2465295065, pow: 953998645, arm: [3448274439, 3551918588, 14239492, 20886954, 1585787867] };
  var DMG = { 1: [232, 232, 232], 2: [121, 226, 242], 3: [242, 132, 58], 4: [185, 138, 230], 6: [93, 141, 255], 7: [63, 227, 138] };
  var PRISM = [214, 123, 255];
  var CLS = ['Titan', 'Hunter', 'Warlock'];
  var ORBIT = 82913930;
  var MODE_RAID = 4, MODE_DUNGEON = 82;

  if (!MT || !MID) { msg('This overlay link is missing the player. Make a new one in Pathfinder: Settings > Stream overlay.'); document.body.classList.add('pv'); return; }

  function timed(p, ms) { return Promise.race([p, new Promise(function (ok, no) { setTimeout(function () { no(new Error('timeout')); }, ms); })]); }
  async function api(path) {
    var r = await timed(fetch(B + '/Platform' + path, { headers: { 'X-API-Key': KEY }, cache: 'no-store' }), 15000);
    var j = await r.json().catch(function () { return {}; });
    if (j.ErrorCode && j.ErrorCode !== 1) { var e = new Error(j.Message || 'Bungie error'); e.code = j.ErrorCode; throw e; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return j.Response;
  }
  var DEF = {}, MV = '', DKEY = 'pfov_defs2';
  try { localStorage.removeItem('pfov_defs'); var sv = JSON.parse(localStorage.getItem(DKEY) || 'null'); if (sv && sv.v) { DEF = sv.d || {}; MV = sv.v; } } catch (e) {   }
  var saveT = 0;
  function saveDefs() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(DKEY, JSON.stringify({ v: MV, d: DEF })); } catch (e) { DEF = {}; } }, 500); }
  async function def(type, h) {
    var k = type.replace('Destiny', '').slice(0, 3) + h; if (DEF[k]) return DEF[k];
    var d = await api('/Destiny2/Manifest/' + type + '/' + (h >>> 0) + '/').catch(function () { return null; });
    if (!d) return null;
    var dp = d.displayProperties || {}, o = { n: dp.name || '', i: dp.icon || '' };
    if (type === 'DestinyInventoryItemDefinition') {
      o.t = d.itemTypeDisplayName || ''; o.x = d.inventory && d.inventory.tierType === 6 ? 1 : 0;
      o.c = (d.plug && d.plug.plugCategoryIdentifier) || '';
      o.dm = (d.talentGrid && d.talentGrid.hudDamageType) || d.defaultDamageType || 0;
    } else if (type === 'DestinyActivityDefinition') {
      o.n = (d.originalDisplayProperties && d.originalDisplayProperties.name) || o.n; o.pi = d.pgcrImage || '';
    } else if (type === 'DestinyRecordDefinition') {
      var tg = (d.titleInfo && d.titleInfo.titlesByGender) || {}; o.tm = tg.Male || ''; o.tf = tg.Female || tg.Male || '';
    }
    DEF[k] = o; saveDefs(); return o;
  }
  async function defs(type, list) { return Promise.all(list.map(function (h) { return def(type, h); })); }
  async function sockets(sk, want) {
    var hs = (sk || []).filter(function (s) { return s.plugHash && s.isEnabled !== false && s.isVisible !== false; }).map(function (s) { return s.plugHash; });
    var ds = await defs('DestinyInventoryItemDefinition', hs);
    return ds.filter(function (d) { return d && d.n && want(d.c); });
  }
  var isTrait = function (c) { return c === 'frames'; };

  var SKEY = 'pfov_sess:' + MID, SESS = { start: Date.now(), seen: Date.now() };
  try { var ss = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (ss && ss.start && Date.now() - ss.seen < 6 * 3600e3) SESS = ss; } catch (e) {   }
  function saveSess() { SESS.seen = Date.now(); try { localStorage.setItem(SKEY, JSON.stringify(SESS)); } catch (e) {   } }
  saveSess();
  var HIST = {}, histAt = 0, histOff = false;
  async function history(chars) {
    if (!on('t') || histOff || Date.now() - histAt < 120000) return;
    histAt = Date.now();
    var ids = Object.keys(chars).filter(function (id) { return new Date(chars[id].dateLastPlayed) >= SESS.start - 3600e3; });
    for (var i = 0; i < ids.length; i++) {
      var r;
      try { r = await api('/Destiny2/' + MT + '/Account/' + MID + '/Character/' + ids[i] + '/Stats/Activities/?count=25&mode=0&page=0'); }
      catch (e) { if (e.code === 1665) { histOff = true; return; } continue; }
      ((r && r.activities) || []).forEach(function (a) {
        if (new Date(a.period) < SESS.start) return;
        var v = a.values || {}, val = function (k) { return (v[k] && v[k].basic && v[k].basic.value) || 0; };
        var ad = a.activityDetails || {}, modes = ad.modes || [ad.mode];
        var clear = val('completed') === 1 && val('completionReason') === 0;
        HIST[ad.instanceId] = { k: val('kills'), d: val('deaths'), c: clear ? 1 : 0, r: clear && modes.indexOf(MODE_RAID) >= 0 ? 1 : 0, g: clear && modes.indexOf(MODE_DUNGEON) >= 0 ? 1 : 0 };
      });
    }
  }
  function sessTotals() {
    var t = { n: 0, k: 0, d: 0, c: 0, r: 0, g: 0 };
    Object.keys(HIST).forEach(function (id) { var h = HIST[id]; t.n++; t.k += h.k; t.d += h.d; t.c += h.c; t.r += h.r; t.g += h.g; });
    return t;
  }

  async function load() {
    if (!KEY) {
      var cfg = await timed(fetch('web-config.json', { cache: 'no-store' }), 10000).then(function (r) { return r.json(); }).catch(function () { return null; });
      KEY = (cfg && cfg.bungie && cfg.bungie.apiKey) || '';
      if (!KEY) throw new Error('Pathfinder is not set up on this site.');
      try { var mf = await api('/Destiny2/Manifest/'); if (mf && mf.version && mf.version !== MV) { MV = mf.version; DEF = {}; saveDefs(); } } catch (e) {   }
    }
    var pr = await api('/Destiny2/' + MT + '/Profile/' + MID + '/?components=100,200,204,205,300,305');
    var chars = (pr.characters && pr.characters.data) || {};
    var cid = CH;
    if (cid === 'last' || !chars[cid]) { cid = Object.keys(chars).sort(function (a, b) { return new Date(chars[b].dateLastPlayed) - new Date(chars[a].dateLastPlayed); })[0]; }
    if (!cid) throw new Error('No characters found for this player.');
    var ch = chars[cid], eq = ((pr.characterEquipment && pr.characterEquipment.data && pr.characterEquipment.data[cid]) || {}).items || [];
    if (!eq.length) throw new Error('Bungie is not sharing this player\'s gear. In Destiny or on bungie.net, privacy must allow others to see what you have equipped.');
    var inst = (pr.itemComponents && pr.itemComponents.instances && pr.itemComponents.instances.data) || {};
    var sock = (pr.itemComponents && pr.itemComponents.sockets && pr.itemComponents.sockets.data) || {};
    var bucket = function (b) { return eq.filter(function (i) { return i.bucketHash === b; })[0]; };
    var ui = (pr.profile && pr.profile.data && pr.profile.data.userInfo) || {};
    var out = { ch: ch, name: 'D2Pathfinder.com', gr: (pr.profile && pr.profile.data && pr.profile.data.currentGuardianRank) || 0 };

    if (on('g') && ch.titleRecordHash) { var td = await def('DestinyRecordDefinition', ch.titleRecordHash); if (td) out.title = ch.genderType === 1 ? td.tf : td.tm; }
    if (on('s')) {
      var sc = bucket(BK.sub);
      if (sc) {
        var sd = await def('DestinyInventoryItemDefinition', sc.itemHash);
        var sp = await sockets(sock[sc.itemInstanceId] && sock[sc.itemInstanceId].sockets, function (c) { return /\.(supers|aspects|totems|fragments)$/.test(c); });
        out.sub = { h: sc.itemHash, d: sd, sup: sp.filter(function (d) { return /supers$/.test(d.c); })[0], asp: sp.filter(function (d) { return /(aspects|totems)$/.test(d.c); }), fr: sp.filter(function (d) { return /fragments$/.test(d.c); }) };
      }
    }
    if (on('w')) {
      out.w = await Promise.all([BK.kin, BK.en, BK.pow].map(async function (b) {
        var it = bucket(b); if (!it) return null;
        var d = await def('DestinyInventoryItemDefinition', it.itemHash), ins = inst[it.itemInstanceId] || {};
        var dt = ins.damageTypeHash ? await def('DestinyDamageTypeDefinition', ins.damageTypeHash) : null;
        var all = await sockets(sock[it.itemInstanceId] && sock[it.itemInstanceId].sockets, function () { return true; });
        var pk = on('k') ? all.filter(function (p) { return isTrait(p.c) || (d && d.x && p.c === 'intrinsics'); }) : [];
        var mw = !!(it.state & 4);
        var cat = d && d.x ? all.filter(function (p) { return /masterwork$|exotic\.masterwork|masterworks\.exotic|catalyst/i.test(p.c) && !/\.stat\.|tracker|empty/i.test(p.c) && !/^(empty|upgrade masterwork)/i.test(p.n); })[0] || null : null;
        pk.sort(function (a, b2) { return (a.c === 'intrinsics' ? 0 : 1) - (b2.c === 'intrinsics' ? 0 : 1); });
        return { h: it.itemHash + ':' + it.itemInstanceId + (mw ? ':mw' : '') + (cat ? ':' + cat.n : ''), d: d, dm: ins.damageType || (d && d.dm) || 1, di: (dt && dt.i) || '', dn: (dt && dt.n) || '', pk: pk.slice(0, 3), mw: mw, cat: cat ? { n: cat.n, i: cat.i, off: !mw } : (d && d.x && mw ? { n: 'Catalyst', i: '' } : null) };
      }));
      out.w = out.w.filter(Boolean);
    }
    if (on('a')) {
      for (var i = 0; i < BK.arm.length; i++) {
        var a = bucket(BK.arm[i]); if (!a) continue;
        var ad = await def('DestinyInventoryItemDefinition', a.itemHash);
        if (ad && ad.x) { var ap = await sockets(sock[a.itemInstanceId] && sock[a.itemInstanceId].sockets, function (c) { return c === 'intrinsics'; }); out.arm = { h: a.itemHash, d: ad, pk: ap.filter(function (p) { return p.n !== ad.n; })[0] }; break; }
      }
    }
    var ca = pr.characterActivities && pr.characterActivities.data && pr.characterActivities.data[cid];
    out.orbit = !ca || !ca.currentActivityHash || ca.currentActivityHash === ORBIT;
    if (on('x') && ca && ca.currentActivityHash && ca.currentActivityHash !== ORBIT) {
      var adf = await def('DestinyActivityDefinition', ca.currentActivityHash), md = ca.currentActivityModeHash ? await def('DestinyActivityModeDefinition', ca.currentActivityModeHash) : null;
      if (adf && adf.n) out.act = { h: ca.currentActivityHash, n: adf.n, m: md && md.n && md.n !== adf.n ? md.n : '', at: ca.dateActivityStarted, pi: adf.pi };
    }
    if (on('t')) { try { await history(chars); } catch (e) {   } out.sess = histOff ? null : sessTotals(); }
    return out;
  }

  function img(i, cls) { var c = cls === undefined ? 'ic' : cls; return i ? '<img' + (c ? ' class="' + c + '"' : '') + ' src="' + B + esc(i) + '" alt="">' : (c ? '<span class="' + c + '"></span>' : ''); }
  var CATI = '<svg class="cti" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="currentColor"/></svg>';
  function perks(list, cat) { var l = (list || []).map(function (p) { return '<span>' + img(p.i, '') + esc(p.n) + '</span>'; }); if (cat) l.push('<span class="cat' + (cat.off ? ' off' : '') + '" title="' + (cat.off ? 'Catalyst not finished yet' : 'Catalyst') + '">' + CATI + (cat.i ? img(cat.i, '') : '') + esc(cat.n) + '</span>'); return l.length ? '<div class="pk">' + l.join('') + '</div>' : ''; }
  function frags(list) { return list && list.length ? '<div class="fr">' + list.map(function (p) { return img(p.i, '').replace('<img ', '<img title="' + esc(p.n) + '" '); }).join('') + '</div>' : ''; }
  function clock(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x;
  }
  function since(ms) { var m = Math.max(0, Math.floor(ms / 60000)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }
  var rgb = function (c) { return c.join(','); };
  function card(k, sig, cls, e, html, bg) { return { k: k, sig: sig, cls: cls, e: e, html: html, bg: bg || '' }; }

  function build(o) {
    var parts = [], mini = LAY === 'mini';
    if (on('g') && !mini) {
      var emb = o.ch.emblemBackgroundPath || '';
      var cls = CLS[o.ch.classType] || '';
      parts.push(card('g', [o.ch.characterId, o.name, o.ch.light, emb, o.title, o.gr].join('|'), 'g' + (emb ? '' : ' noemb'), null,
        '<div class="gin"><div class="tx"><div class="gn">' + esc(o.name) + '</div><div class="gs">' + esc(cls) + (o.title ? ' · <b>' + esc(o.title) + '</b>' : '') + '</div></div>' +
        '<div class="pw"><b>' + esc(o.ch.light) + '</b>' + (o.gr ? '<small>Rank ' + esc(o.gr) + '</small>' : '<small>Power</small>') + '</div></div>', emb ? B + emb : ''));
    }
    if (o.sub) {
      var s = o.sub, sd = s.d || {}, pr = /prismatic/i.test(sd.n), se = pr ? PRISM : (DMG[sd.dm] || DMG[1]);
      if (mini) parts.push(card('s', 's' + s.h + (s.sup ? s.sup.n : ''), '', se, '<div class="grp"><div class="mi">' + img(sd.i, 'ic sub') + '</div>' + (s.sup ? '<div class="mi">' + img(s.sup.i, 'ic sub') + '</div>' : '') + '</div>'));
      else parts.push(card('s', 's' + s.h + '|' + (s.sup ? s.sup.n : '') + '|' + (s.asp || []).concat(s.fr || []).map(function (x) { return x.n; }).join(','), '', se,
        '<div class="it">' + img(sd.i, 'ic sub') + '<div class="tx"><div class="lb">' + esc(sd.n) + (CLS[o.ch.classType] ? ' · ' + esc(CLS[o.ch.classType]) : '') + '</div><div class="nm">' + esc(s.sup ? s.sup.n : sd.n) + '</div>' + perks(s.asp) + frags(s.fr) + '</div></div>'));
    }
    (o.w || []).forEach(function (w, i) {
      var d = w.d || {}, e = DMG[w.dm] || DMG[1], ex = !!d.x;
      var lab = '<div class="lb' + (ex ? ' exo' : '') + '">' + (w.di ? img(w.di, '') : '') + esc(ex ? 'Exotic · ' + d.t : d.t) + '</div>';
      if (mini) parts.push(card('w' + i, w.h + '|' + w.pk.map(function (p) { return p.n; }).join(','), '', e, '<div class="mi"><div class="icw">' + img(d.i, 'ic' + (ex ? ' exo' : '') + (w.mw ? ' mw' : '')) + '</div>' + (w.pk.length ? '<div class="mp">' + w.pk.slice(-2).map(function (p) { return img(p.i, ''); }).join('') + '</div>' : '') + '</div>'));
      else parts.push(card('w' + i, w.h + '|' + w.pk.map(function (p) { return p.n; }).join(','), 'w', e,
        '<div class="it"><div class="icw">' + img(d.i, 'ic' + (ex ? ' exo' : '') + (w.mw ? ' mw' : '')) + '</div><div class="tx">' + lab + '<div class="nm">' + esc(d.n) + '</div>' + perks(w.pk, ex ? w.cat : null) + '</div></div>'));
    });
    if (o.arm) {
      var a = o.arm, ae = [240, 198, 74];
      if (mini) parts.push(card('a', 'a' + a.h, '', ae, '<div class="mi">' + img(a.d.i, 'ic exo') + '</div>'));
      else parts.push(card('a', 'a' + a.h + '|' + (a.pk ? a.pk.n : ''), '', ae,
        '<div class="it">' + img(a.d.i, 'ic exo') + '<div class="tx"><div class="lb exo">Exotic · ' + esc(a.d.t) + '</div><div class="nm">' + esc(a.d.n) + '</div>' + (a.pk ? '<div class="sb">' + esc(a.pk.n) + '</div>' : '') + '</div></div>'));
    }
    if (o.act && !mini) {
      var x = o.act;
      parts.push(card('x', 'x' + x.h + '|' + x.at, 'x', null,
        '<div class="tx"><div class="lb"><span class="live"></span>' + esc(x.m || 'Now playing') + (x.at ? ' · <span class="tm" data-from="' + esc(new Date(x.at).getTime()) + '"></span>' : '') + '</div><div class="nm">' + esc(x.n) + '</div></div>', x.pi ? B + x.pi : ''));
    }
    if (o.sess && !mini) {
      var t = o.sess, kd = t.d ? (t.k / t.d).toFixed(2) : String(t.k ? t.k.toFixed(2) : '0.00');
      var st = [['Clears', t.c, 1], t.r ? ['Raids', t.r, 1] : null, t.g ? ['Dungeons', t.g, 1] : null, ['Kills', t.k], ['K/D', kd]].filter(Boolean);
      parts.push(card('t', 't' + st.map(function (z) { return z[1]; }).join('|'), 't', null,
        '<div class="th"><div class="lb">This stream</div><span class="tm" data-since="' + esc(SESS.start) + '"></span></div><div class="st">' +
        st.map(function (z) { return '<div' + (z[2] ? ' class="hi"' : '') + '><b data-st="' + esc(z[0]) + '">' + esc(z[1]) + '</b><small>' + esc(z[0]) + '</small></div>'; }).join('') + '</div>'));
    }
    return parts;
  }

  var SLOTS = {}, first = true;
  function paint(el, p) {
    el.className = 'p ' + p.cls;
    el.style.cssText = (p.e ? '--e:rgb(' + rgb(p.e) + ');--er:' + rgb(p.e) + ';' : '') + (p.bg ? 'background-image:url("' + p.bg.replace(/["\\]/g, '') + '")' : '');
    var old = {}; el.querySelectorAll('[data-st]').forEach(function (b) { old[b.getAttribute('data-st')] = b.textContent; });
    el.innerHTML = p.html;
    if (!first) el.querySelectorAll('[data-st]').forEach(function (b) { var k = b.getAttribute('data-st'); if (old[k] !== undefined && old[k] !== b.textContent) b.classList.add('bump'); });
  }
  function draw(o) {
    var parts = build(o), keep = {}, prev = null;
    parts.forEach(function (p) {
      var s = SLOTS[p.k], el;
      if (!s) {
        el = document.createElement('div'); paint(el, p); if (!first) { el.classList.add('in'); setTimeout(function () { el.classList.remove('in'); }, 500); }
        SLOTS[p.k] = s = { sig: p.sig, el: el };
      } else if (s.sig !== p.sig) {
        var swap = p.k !== 't' && p.k !== 'x' && p.k !== 'g';
        paint(s.el, p); s.sig = p.sig;
        if (swap && !first) { void s.el.offsetWidth; s.el.classList.add('swap'); (function (e2) { setTimeout(function () { e2.classList.remove('swap'); }, 1900); })(s.el); }
      }
      el = s.el; keep[p.k] = 1;
      var want = prev ? prev.nextSibling : ov.firstChild;
      if (want !== el) ov.insertBefore(el, want);
      prev = el;
    });
    Object.keys(SLOTS).forEach(function (k) {
      if (keep[k]) return;
      var e = SLOTS[k].el; delete SLOTS[k];
      e.classList.add('out'); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 320);
    });
    ov.classList.toggle('away', HIDE && !!o.orbit && !PREVIEW);
    first = false; ticks(); fit(); setTimeout(fit, 400); tell();
  }
  function fit() {
    ov.style.setProperty('--z', Z);
    var r = ov.getBoundingClientRect(), f = Math.min(1, (innerWidth - 2) / Math.max(1, r.width), (innerHeight - 2) / Math.max(1, r.height));
    if (f < 1) ov.style.setProperty('--z', (Z * f).toFixed(3));
  }
  addEventListener('resize', fit);
  function ticks() {
    var now = Date.now();
    ov.querySelectorAll('[data-from]').forEach(function (e) { e.textContent = clock(now - (+e.getAttribute('data-from'))); });
    ov.querySelectorAll('[data-since]').forEach(function (e) { e.textContent = since(now - (+e.getAttribute('data-since'))); });
  }
  setInterval(ticks, 1000);

  var failN = 0;
  async function tick() {
    var wait = 20000;
    try { var o = await load(); draw(o); msg(''); failN = 0; saveSess(); }
    catch (e) {
      failN++;
      if (e.code === 51 || e.code === 36) wait = 60000;
      if (e.code === 5) { msg('Destiny is down for maintenance. The overlay comes back by itself.'); wait = 120000; }
      else msg(String(e.message || e));
      if (failN > 5) wait = Math.max(wait, 60000);
    }
    setTimeout(tick, wait);
  }
  tick();
})();
