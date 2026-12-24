(function () {
  const GG = window.GT_GUIDES || [];
  if (!GG.length || !document.getElementById('guides')) return;
  const $ = (id) => document.getElementById(id);
  const E = typeof esc === 'function' ? esc : (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const B = (p) => (!p ? '' : /^https?:/.test(p) ? p : p[0] === '/' ? 'https://www.bungie.net' + p : /^g\/[\w.-]+$/.test(p) ? p : '');
  const norm = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const CAT = { Raid: ['Raids', '--cr'], Dungeon: ['Dungeons', '--cd'], 'Exotic mission': ['Exotic missions', '--cx'], 'Low man': ['Low man', '--cl'], 'Secret triumph': ['Secret triumphs', '--cs'] };
  const ORDER = ['Raid', 'Dungeon', 'Exotic mission', 'Low man', 'Secret triumph'];
  const baseOf = (g) => (g.base && GG.find((x) => x.id === g.base)) || g;
  const lk = (g) => baseOf(g).id;
  const team = (g) => g.team || (g.players ? g.players + ' players' : '');
  const gd = () => { try { return Array.isArray(GD) ? GD : []; } catch (e) { return []; } };
  const full = (n) => { try { return FULL[n]; } catch (e) { return null; } };
  const built = (k) => { try { return BUILT[k]; } catch (e) { return ''; } };
  const extras = () => gd().filter((g) => !GG.some((x) => x.b === g[1] || norm(x.n) === norm(g[1])));
  const ART = { img: {}, loot: {}, own: null, state: 'idle' };
  let cat = 'All';
  const oldOpen = typeof openGuide === 'function' ? openGuide : null;

  const swap = (id) => { const o = $(id); if (!o) return null; const n = o.cloneNode(false); o.replaceWith(n); return n; };
  const list = swap('glist'), page = swap('gpage');
  page.classList.add('gx-page');
  const card0 = document.querySelector('#ghub>.card');
  if (card0) card0.outerHTML = '<div class="gx-top"><h2>Guides</h2><input id="gsearch" type="search" placeholder="Search raids, dungeons, missions, bosses" autocomplete="off" aria-label="Search guides"></div><div id="gchips" class="gx-seg" role="tablist" aria-label="Guide categories"></div>';
  let lb = $('gx-lb');
  if (!lb) { lb = document.createElement('div'); lb.id = 'gx-lb'; lb.hidden = true; document.body.appendChild(lb); }
  lb.innerHTML = '<div class="gx-lbv"><img alt="" draggable="false"></div><p></p><div class="gx-lbt" role="toolbar" aria-label="Zoom"><button type="button" data-z="-" title="Zoom out (−)" aria-label="Zoom out">−</button><span class="gx-lbp">100%</span><button type="button" data-z="+" title="Zoom in (+)" aria-label="Zoom in">+</button><button type="button" data-z="fit" title="Fit to screen (0)">Fit</button><button type="button" data-z="x" title="Close (Esc)" aria-label="Close">✕</button></div>';
  const LB = { s: 1, x: 0, y: 0, drag: null, moved: false };
  const lbImg = lb.querySelector('img');
  const lbBase = () => { const r = lbImg.getBoundingClientRect(); return { l: r.left - LB.x, t: r.top - LB.y }; };
  const lbApply = () => { lbImg.style.transform = `translate(${LB.x}px,${LB.y}px) scale(${LB.s})`; lb.classList.toggle('zoomed', LB.s > 1.001); lb.querySelector('.gx-lbp').textContent = Math.round(LB.s * 100) + '%'; };
  const lbZoom = (ns, cx, cy) => {
    ns = Math.max(1, Math.min(8, ns));
    if (ns <= 1.001) { LB.s = 1; LB.x = 0; LB.y = 0; lbApply(); return; }
    const b = lbBase(); if (cx === undefined) { const r = lbImg.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const u = (cx - b.l - LB.x) / LB.s, v = (cy - b.t - LB.y) / LB.s;
    LB.x = cx - b.l - u * ns; LB.y = cy - b.t - v * ns; LB.s = ns; lbApply();
  };
  const lbClose = () => { lb.hidden = true; LB.s = 1; LB.x = 0; LB.y = 0; lbApply(); };
  const lbOpen = (src, cap) => { LB.s = 1; LB.x = 0; LB.y = 0; lbApply(); lbImg.src = src; lbImg.alt = cap || ''; lb.querySelector('p').textContent = cap || ''; lb.hidden = false; };
  lb.addEventListener('wheel', (e) => { if (lb.hidden) return; e.preventDefault(); lbZoom(LB.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); }, { passive: false });
  lbImg.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; e.preventDefault(); LB.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: LB.x, oy: LB.y }; LB.moved = false; try { lbImg.setPointerCapture(e.pointerId); } catch (er) {   } });
  lbImg.addEventListener('pointermove', (e) => { const d = LB.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) LB.moved = true; if (LB.s > 1 && LB.moved) { LB.x = d.ox + dx; LB.y = d.oy + dy; lbApply(); } });
  const lbUp = (e) => { const d = LB.drag; if (!d || d.id !== e.pointerId) return; LB.drag = null; if (!LB.moved && LB.s <= 1.001) lbZoom(2.5, e.clientX, e.clientY); };
  lbImg.addEventListener('pointerup', lbUp); lbImg.addEventListener('pointercancel', () => { LB.drag = null; });
  lbImg.addEventListener('dblclick', (e) => { e.preventDefault(); if (LB.s > 1.001) lbZoom(1); else lbZoom(2.5, e.clientX, e.clientY); });
  lb.addEventListener('click', (e) => {
    const z = e.target.closest('[data-z]');
    if (z) { const k = z.dataset.z; if (k === 'x') lbClose(); else if (k === 'fit') lbZoom(1); else lbZoom(LB.s * (k === '+' ? 1.4 : 1 / 1.4)); return; }
    if (e.target === lbImg || e.target.closest('.gx-lbt')) return;
    lbClose();
  });
  document.addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); else if (e.key === '+' || e.key === '=') lbZoom(LB.s * 1.4); else if (e.key === '-') lbZoom(LB.s / 1.4); else if (e.key === '0') lbZoom(1); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) lb.hidden = true; });

  const art = (g) => { const o = baseOf(g); return ART.img[o.id] || (o.b && typeof thumbOf === 'function' ? thumbOf(o.b) : '') || ''; };
  const catVar = (t) => `var(${(CAT[t] || CAT.Raid)[1]})`;
  const blurb = (g) => E([team(g), g.enc.filter((e) => e.kind === 'enc').length + ' encounters'].filter(Boolean).join(' · ')) + `<i class="gx-loc"> · ${E(g.loc.split('(')[0].trim())}</i>`;

  const PT = { list: null, state: 'idle', err: '', f: 'need', by: {}, other: [] };
  const TKEY = () => { try { return 'gt.pat.track' + (localStorage.getItem('gt_acct_ns') || ''); } catch (e) { return 'gt.pat.track'; } };
  const trkRead = () => { try { const a = JSON.parse(localStorage.getItem(TKEY()) || '[]'); return new Set(Array.isArray(a) ? a.filter((n) => typeof n === 'string') : []); } catch (e) { return new Set(); } };
  let TRK = trkRead();
  window.addEventListener('gt-out', () => { PT.list = null; PT.by = {}; PT.other = []; PT.state = 'idle'; patAt = 0; ART.own = null; });
  window.addEventListener('gtsynced', (e) => { if (e.detail.includes('patterns')) { TRK = trkRead(); if (PT.list) patDraw(); } });
  const trkSave = () => { try { localStorage.setItem(TKEY(), JSON.stringify([...TRK].slice(0, 300))); } catch (e) {   } };
  window.__gtPat = { names: () => [...trkRead()], star: (n) => { TRK = trkRead(); if (TRK.has(n)) TRK.delete(n); else TRK.add(n); trkSave(); if (PT.list) patDraw(); } };
  const real = () => GG.filter((g) => !g.base && ['Raid', 'Dungeon', 'Exotic mission'].includes(g.type));
  function srcName(l) {
    const s = l.map((x) => String(x).replace(/["\u201c\u201d]/g, '').replace(/\.$/, '').trim()).filter((x) => x && !/^(random perks|into the light|pantheon$|unlocked by a special)/i.test(x))[0] || '';
    if (/menagerie/i.test(s)) return 'The Menagerie';
    if (/open legendary engrams/i.test(s)) return 'World drops';
    if (/^wellspring/i.test(s)) return 'The Wellspring';
    return s.replace(/^complete seasonal activities during /i, '').replace(/^exploring (the )?/i, '').replace(/ activities$/i, '').replace(/ (raid|exotic quest)$/i, '') || 'Other';
  }
  function patSort() {
    PT.by = {}; const oth = {};
    const names = real().map((g) => [g, new Set([...(ART.loot[g.id] || []).map((x) => x.n), ...(g.lootAll || []), ...Object.values(g.loot || {}).flat()].map((n) => norm(String(n).replace(/\s*\(.*\)$/, '')))), [g.n, ...(g.k || [])].map(norm)]);
    (PT.list || []).forEach((w) => {
      const n = norm(w.n), src = w.s.map(norm), hit = names.find((q) => src.some((s) => q[2].some((k) => s.includes(k)))) || names.find((q) => q[1].has(n));
      if (hit) (PT.by[hit[0].id] = PT.by[hit[0].id] || []).push(w); else { const k = srcName(w.s); (oth[k] = oth[k] || []).push(w); }
    });
    const o = (a, b) => a.ok - b.ok || b.p - a.p || a.n.localeCompare(b.n);
    Object.values(PT.by).forEach((l) => l.sort(o)); PT.other = Object.keys(oth).sort((a, b) => oth[b].length - oth[a].length || a.localeCompare(b)).map((k) => [k, oth[k].sort(o)]);
  }
  const patOf = (g) => (g.base ? null : PT.by[g.id]) || [];
  const patRow = (w) => `<div class="gx-pat${w.ok ? ' ok' : ''}"><button type="button" class="gx-pm" data-pf="${E(w.n)}" title="See where to get it"><img src="${E(B(w.i))}" alt="" loading="lazy"><span><b>${E(w.n)}</b><small>${w.ok ? 'Unlocked' : `${w.p} / ${w.m} red borders`}</small><i class="gx-pips" aria-hidden="true">${Array.from({ length: Math.min(10, w.m) }, (q, i) => `<u class="${i < w.p ? 'on' : ''}"></u>`).join('')}</i></span></button>${w.ok ? '' : `<button type="button" class="gx-trk${TRK.has(w.n) ? ' trk' : ''}" data-pt="${E(w.n)}" aria-pressed="${TRK.has(w.n)}" title="${TRK.has(w.n) ? 'Stop tracking' : 'Track this pattern'}" aria-label="${TRK.has(w.n) ? 'Stop tracking' : 'Track this pattern'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg></button>`}</div>`;
  const patGrid = (l) => `<div class="gx-pats">${l.map(patRow).join('')}</div>`;
  const patHead = (l) => `${l.filter((w) => w.ok).length} / ${l.length}`;
  function patSec(g) {
    const l = patOf(g); return l.length ? `<h3>Red borders <small class="gx-pn">${patHead(l)}</small></h3>${patGrid(l)}` : '';
  }
  function patHTML(q) {
    if (!PT.list) return PT.state === 'failed' ? `<div class="gx-empty">${E(PT.err)} <button type="button" class="g" data-pr>Try again</button></div>` : window.gtLoader ? window.gtLoader('Loading your red borders', { size: 'sm' }) : '<div class="gx-wait">Loading your red borders</div>';
    const all = PT.list, got = all.filter((w) => w.ok).length, trk = all.filter((w) => TRK.has(w.n) && !w.ok), hit = (w, where) => !q || norm(gtLh(w.n) + ' ' + where).includes(q);
    const pass = (l, where) => l.filter((w) => hit(w, where) && (q || PT.f === 'all' || (PT.f === 'got' ? w.ok : !w.ok)));
    let h = `<div class="gx-ptop"><div class="gx-pbar"><b>${got} <small>/ ${all.length} patterns unlocked</small></b><i><u style="width:${(got / Math.max(1, all.length) * 100).toFixed(1)}%"></u></i></div><div class="gx-lf" role="group" aria-label="Show">${[['need', 'Still needed'], ['got', 'Unlocked'], ['all', 'Everything']].map(([k, t]) => `<button type="button" class="${PT.f === k ? 'on' : ''}" data-ps="${k}" aria-pressed="${PT.f === k}">${t}</button>`).join('')}</div></div>`;
    if (!q && PT.f !== 'got') h += `<div class="gx-group"><h3>Tracking <small>${trk.length}</small></h3>${trk.length ? patGrid(trk.sort((a, b) => b.p / b.m - a.p / a.m || a.n.localeCompare(b.n))) : '<p class="gx-note">Tap a star to keep a pattern up here.</p>'}</div>`;
    let any = 0;
    ['Raid', 'Dungeon', 'Exotic mission'].forEach((t) => real().filter((g) => g.type === t).forEach((g) => { const all1 = PT.by[g.id] || [], l = pass(all1, g.n + ' ' + t); if (!l.length) return; any = 1; h += `<div class="gx-group" style="--cat:${catVar(t)}"><h3><button type="button" class="gx-pg" data-g="${E(g.id)}" title="Open the guide">${E(g.n)}</button> <small>${patHead(all1)}</small></h3>${patGrid(l)}</div>`; }));
    PT.other.forEach(([k, all1]) => { const l = pass(all1, k); if (!l.length) return; any = 1; h += `<div class="gx-group"><h3>${E(k)} <small>${patHead(all1)}</small></h3>${patGrid(l)}</div>`; });
    if (!any) h += `<div class="gx-empty">${q ? 'No pattern matches that.' : PT.f === 'got' ? 'No patterns unlocked yet.' : 'You have every pattern. Nice.'}</div>`;
    return h;
  }
  function patDraw() {
    if (!page.hidden && cur) { const b = $('gx-patsec'), g = GG.find((x) => x.id === cur); if (b && g) b.innerHTML = patSec(g); } else { const y = window.scrollY; draw(); if (cat === 'Patterns') window.scrollTo(0, y); }
  }
  let patAt = 0;
  async function loadPats(force) {
    if (!window.gt || !window.gt.patList || PT.state === 'loading' || (!force && Date.now() - patAt < 60000)) return;
    if (!PT.list) TRK = trkRead();
    PT.state = 'loading'; patAt = Date.now(); if (!PT.list && cat === 'Patterns') patDraw();
    const take = (r) => { if (!r || !Array.isArray(r.list) || !r.list.length) return; PT.list = r.list; TRK.forEach((n) => { if (r.list.some((w) => w.n === n && w.ok)) TRK.delete(n); }); patSort(); patDraw(); };
    if (!PT.list && window.gt.saved) { try { const o = await window.gt.saved({ ch: 'pat:list' }); if (o) take(o.v); } catch (e) {   } }
    try { take(await window.gt.patList()); PT.state = 'done'; trkSave(); }
    catch (e) { PT.state = 'failed'; const m = String((e && e.message) || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); PT.err = /sign|auth|token|login/i.test(m) ? 'Sign in to see your patterns.' : 'Your patterns did not load.'; if (!PT.list) patDraw(); }
  }
  function patClick(e) {
    const s = e.target.closest('[data-pt]'), f = e.target.closest('[data-pf]'), v = e.target.closest('[data-ps]');
    if (s) { const n = s.dataset.pt; if (TRK.has(n)) TRK.delete(n); else TRK.add(n); trkSave(); patDraw(); const b = [...document.querySelectorAll('#guides [data-pt]')].find((x) => x.dataset.pt === n && x.offsetParent); if (b) b.focus({ preventScroll: true }); return true; }
    if (v) { PT.f = v.dataset.ps; draw(); return true; }
    if (e.target.closest('[data-pr]')) { loadPats(true); return true; }
    if (f) { if (window.__gtFinderOpen) { const nb = document.querySelector('nav button[data-t=finder]'); if (nb) nb.click(); window.__gtFinderOpen(f.dataset.pf); } return true; }
    return false;
  }

  function cardHTML(g) {
    const a = art(g), pl = patOf(g);
    return `<div class="gx-card" role="button" tabindex="0" data-g="${E(g.id)}" style="--cat:${catVar(g.type)}"><div class="gx-art${a ? '' : ' ph'}"${a ? ` style="background-image:url('${E(B(a))}')"` : ''}></div><div class="gx-ct"><b>${E(g.n).replace(/\.(?=\w)/g, '.<wbr>')}</b><span>${blurb(g)}</span>${pl.length ? `<em class="gx-pc${pl.every((w) => w.ok) ? ' ok' : ''}" title="Red border patterns unlocked">${patHead(pl)}</em>` : ''}</div></div>`;
  }
  const oldCard = (g) => `<div class="gx-card gx-plain" role="button" tabindex="0" data-old="${E(g[1])}" style="--cat:${catVar(g[0])}"><div class="gx-ct"><b>${E(g[1])}</b><span>${E(String(g[2] || ''))}</span></div></div>`;
  function draw() {
    const q = norm(($('gsearch') || {}).value || '');
    const ex = extras();
    const count = (t) => GG.filter((g) => g.type === t).length + ex.filter((g) => g[0] === t).length;
    const cats = ORDER.filter((t) => count(t));
    $('gchips').innerHTML = ['All', ...cats].map((t) => `<button role="tab" aria-selected="${cat === t}" class="${cat === t ? 'on' : ''}" data-c="${E(t)}">${t === 'All' ? 'All' : CAT[t][0]}<small>${t === 'All' ? GG.length + ex.length : count(t)}</small></button>`).join('') + (window.gt && window.gt.patList ? `<button role="tab" aria-selected="${cat === 'Patterns'}" class="${cat === 'Patterns' ? 'on' : ''}" data-c="Patterns">Patterns${PT.list ? `<small>${patHead(PT.list)}</small>` : ''}</button>` : '');
    if (cat === 'Patterns') { list.className = 'gx-hub'; list.innerHTML = patHTML(q); return; }
    const hit = (g) => !q || norm([gtLh(g.n), gtLh(g.loc), g.intro, ...(g.k || []), ...g.enc.map((e) => e.n)].join(' ')).includes(q);
    const hitO = (g) => !q || norm(gtLh(g[1]) + ' ' + g[2] + ' ' + (g[3] || []).join(' ')).includes(q);
    let h = '';
    for (const t of cats) {
      if (!q && cat !== 'All' && cat !== t) continue;
      const a = GG.filter((g) => g.type === t && hit(g)), b = ex.filter((g) => g[0] === t && hitO(g));
      if (!a.length && !b.length) continue;
      h += `<div class="gx-group"><h3>${CAT[t][0]} <small>${a.length + b.length}</small></h3><div class="gx-grid">${a.map(cardHTML).join('')}${b.map(oldCard).join('')}</div></div>`;
    }
    list.className = 'gx-hub';
    list.innerHTML = h || `<div class="gx-empty">Nothing matches “${E(($('gsearch') || {}).value || '')}”. Try a boss or activity name.</div>`;
  }
  $('gchips').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; draw(); if (cat === 'Patterns') loadPats(); } };
  $('gsearch').oninput = draw;
  page.onkeydown = (e) => { const t = e.target.closest('.gx-shot, .gx-item[data-li]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); } };
  list.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.gx-card')) { e.preventDefault(); e.target.closest('.gx-card').click(); } };
  list.onclick = (e) => { if (patClick(e)) return; const c = e.target.closest('[data-g],[data-old]'); if (!c) return; if (c.dataset.g) show(c.dataset.g); else if (oldOpen) { oldOpen(c.dataset.old); page.classList.remove('in'); } };

  const WISHES = ['Ethereal key for the treasure room', 'Chest between the 3rd and 4th encounters', '"Numbers of Power" emblem', 'Warp to Shuro Chi', 'Warp to Morgeth', 'Warp to the Vault', 'Warp to Riven', 'Plays "Hope for the Future"', 'Failsafe voice lines', 'Drifter voice lines', 'Grunt birthday party', 'Effects on fireteam heads', '"Petra\'s Run" (flawless mode)', 'Ahamkara eggs', '"This one you shall cherish."'];
  const wishHTML = (all) => `<div class="gx-sec gx-wishsec"><h3>The Wall of Wishes</h3><p class="gx-sub">Each wish shows the plate pattern to enter on the wall, where its plate is and what it does. Tap one to enlarge it. Made by /u/Tiredness.</p><div class="gx-wishes">${WISHES.map((t, i) => { const n = i + 1, cap = 'Wish ' + n + ': ' + t, u = 'g/wish-' + String(n).padStart(2, '0') + '.webp'; return `<div class="gx-shot gx-wish" role="button" tabindex="0" data-full="${E(u)}" data-cap="${E(cap)}"><img src="${E(u)}" alt="${E(cap)}" loading="lazy"><span><b>Wish ${n}</b> ${E(t)}</span></div>`; }).join('')}${all ? `<div class="gx-shot gx-wish all" role="button" tabindex="0" data-full="${E(all)}" data-cap="The whole Wall of Wishes"><img src="${E(all)}" alt="The whole Wall of Wishes" loading="lazy"><span><b>The whole wall</b> All 15 in one picture</span></div>` : ''}</div></div>`;
  function shots(g) {
    const F = g.b && full(g.b); const out = { by: {}, top: [], loot: [], chest: [], rest: [], sym: [] }, seen = new Set(), pl = g.pl || {};
    if (!F || !F.sections) return out;
    F.sections.forEach((s, i) => {
      if (/still needs maps/i.test(s.t || '')) return;
      (s.img || []).forEach((cap, j) => {
        const key = i + '_' + j, u = built(g.b + '|' + key); if (!u || seen.has(u)) return;
        let to = pl[key];
        if (to === 'skip') return;
        if (g.b === 'Last Wish' && /wishing wall/i.test(cap)) { seen.add(u); out.wish = u; return; }
        if (to === undefined) to = /overview|loot/i.test(s.t) ? 'loot' : /chest/i.test(s.t) ? 'chest' : 'rest';
        seen.add(u);
        const x = { u, cap };
        if (typeof to === 'number' && g.enc[to]) (out.by[to] = out.by[to] || []).push(x); else (out[to] || out.rest).push(x);
      });
    });
    return out;
  }
  const shotHTML = (L) => (L && L.length ? `<div class="gx-shots">${L.map((x) => `<div class="gx-shot" role="button" tabindex="0" data-full="${E(x.u)}" data-cap="${E(x.cap)}"><img src="${E(x.u)}" alt="${E(x.cap)}" loading="lazy"><span>${E(x.cap)}</span></div>`).join('')}</div>` : '');

  const ul = (L) => `<ul>${L.map((t) => `<li>${E(t)}</li>`).join('')}</ul>`;
  const lootFor = (g, encName) => {
    if (!g.loot) return null;
    const k = Object.keys(g.loot).find((x) => norm(x) === norm(encName) || norm(encName).includes(norm(x)) || norm(x).includes(norm(encName)));
    return k ? g.loot[k] : null;
  };
  function wpHTML(g, e, i, S) {
    const isE = e.kind === 'enc', L = lootFor(g, e.n);
    let h = `<article class="gx-wp ${isE ? 'e' : 't'}" id="gx-e${i}" style="--i:${i}"><div class="gx-in"><div class="gx-wh"><h4>${E(e.n)}</h4><small>${isE ? 'Encounter' : 'Traversal'}</small></div>`;
    if (e.goal) h += `<p class="gx-goal">${E(e.goal)}</p>`;
    if (e.roles && e.roles.length) h += `<ul class="gx-roles" aria-label="Roles">${e.roles.map((r) => `<li>${E(r)}</li>`).join('')}</ul>`;
    if (e.steps && e.steps.length) h += `<ol class="gx-steps">${e.steps.map((s) => `<li>${E(s)}</li>`).join('')}</ol>`;
    if (e.dps) h += `<div class="gx-call gx-dps"><b>Damage phase</b>${E(e.dps)}</div>`;
    const lm = g.type === 'Low man';
    if (e.wipes && e.wipes.length) h += `<div class="gx-call gx-wipe"><b>${lm ? 'Ends a flawless run' : 'The team wipes or you die if'}</b>${ul(e.wipes)}</div>`;
    if (e.tips && e.tips.length) h += `<div class="gx-call gx-tip"><b>${lm ? 'Solo tip' : 'Tips'}</b>${ul(e.tips)}</div>`;
    if (e.chal) h += `<div class="gx-call gx-chal"><b>Challenge: ${E(e.chal.n)}</b>${E(e.chal.d)}</div>`;
    if (L) h += `<div class="gx-drops"><b>Drops</b>${L.map((n) => chip(g, n)).join('')}</div>`;
    h += shotHTML(S.by[i]);
    return h + '</div></article>';
  }
  function chip(g, n) {
    const base = String(n).replace(/\s*\(.*\)$/, '');
    const it = (ART.loot[lk(g)] || []).find((x) => norm(x.n) === norm(base));
    return `<span class="gx-chip">${it ? `<img src="${E(B(it.i))}" alt="" loading="lazy">` : ''}${E(n)}</span>`;
  }
  const ARMOR = new Set([3448274439, 3551918588, 14239492, 20886954, 1585787867]);
  const CLS = ['Titan', 'Hunter', 'Warlock'];
  let lootF = 'all';
  const V = () => window.__gtv;
  const inv = () => { try { const d = V() && V().D(); return d ? d.items || [] : []; } catch (e) { return []; } };
  function copiesOf(x) {
    const n = norm(x.n);
    return inv().filter((o) => !o.pm && (o.h === x.ih || norm(o.n) === n) && (ARMOR.has(x.b) ? o.c === x.c : true));
  }
  function wishUp(o) { try { const w = V() && V().wish ? V().wish(o) : null; return !!(w && w.v === 1); } catch (e) { return false; } }
  function lootHTML(g) {
    let h = '';
    const L = ART.loot[lk(g)] || [], own = ART.own;
    if (L.length) {
      const skip = (x) => /\((adept|timelost|harrowed)\)$/i.test(x.n);
      const W = L.filter((x) => !ARMOR.has(x.b) && !skip(x)).sort((a, b) => (b.r === 'Exotic') - (a.r === 'Exotic') || a.n.localeCompare(b.n));
      const A = L.filter((x) => ARMOR.has(x.b));
      const info = new Map(); W.concat(A).forEach((x) => { const cp = copiesOf(x); info.set(x, { cp, col: own ? own.has(x.h) : null, up: cp.filter(wishUp).length, best: cp.reduce((m, o) => Math.max(m, o.p || 0), 0) }); });
      const signed = inv().length > 0;
      const nCol = own ? W.concat(A).filter((x) => info.get(x).col).length : -1;
      const nInv = W.filter((x) => info.get(x).cp.length).length, nCopies = W.reduce((t, x) => t + info.get(x).cp.length, 0), nUp = W.reduce((t, x) => t + info.get(x).up, 0);
      const show = (x) => { const i = info.get(x); return lootF === 'all' || (lootF === 'miss' ? !i.cp.length && i.col !== true : lootF === 'have' ? i.cp.length > 0 : true); };
      h += `<div class="gx-lsum">${nCol >= 0 ? `<div><b>${nCol}<small>/${W.length + A.length}</small></b><span>in your collections</span></div>` : ''}${signed ? `<div><b>${nInv}<small>/${W.length}</small></b><span>weapons in your inventory${nCopies > nInv ? ` (${nCopies} copies)` : ''}</span></div>` : ''}${signed && nUp ? `<div><b>${nUp}</b><span>wish list rolls</span></div>` : ''}${!signed && nCol < 0 ? '<div><span>Sign in to see what you already have from here.</span></div>' : ''}</div>`;
      if (signed || own) h += `<div class="gx-lf" role="group" aria-label="Show">${[['all', 'Everything'], ['have', 'In my inventory'], ['miss', 'Still missing']].map(([k, t]) => `<button type="button" class="${lootF === k ? 'on' : ''}" data-lf="${k}">${t}</button>`).join('')}</div>`;
      const Wv = W.filter(show);
      if (Wv.length) h += `<div class="gx-loot">${Wv.map((x) => {
        const i = info.get(x), cp = i.cp.length;
        const tags = [i.col === true ? '<span class="gtg-own">✓ collected</span>' : i.col === false ? '<span class="gtg-no">Not collected</span>' : '', cp ? `<span class="gtg-inv">${cp} in inventory${i.best ? ` · ${i.best}` : ''}</span>` : '', i.up ? `<span class="gtg-up">${i.up} wish list roll${i.up > 1 ? 's' : ''}</span>` : ''].filter(Boolean).join('');
        return `<div class="gx-item${x.r === 'Exotic' ? ' ex' : ''}${i.col === false && !cp ? ' gx-miss' : ''}" role="button" tabindex="0" data-li="${E(x.n)}" data-lh="${x.ih}" title="${cp ? 'Open your best copy' : 'Search your inventory for ' + E(x.n)}"><img src="${E(B(x.i))}" alt="" loading="lazy"><div style="min-width:0"><b>${E(x.n)}</b><small>${E(x.r === 'Exotic' ? 'Exotic ' + String(x.t || '').toLowerCase() : x.t)}</small><div class="gx-tags">${tags}</div></div></div>`;
      }).join('')}</div>`;
      else h += `<div class="gx-empty">${lootF === 'miss' ? 'You have everything here. Nice.' : 'None of these are in your inventory right now.'}</div>`;
      if (A.length) {
        h += '<div class="gx-arm">' + [0, 1, 2].map((c) => {
          const l = A.filter((x) => x.c === c); if (!l.length) return '';
          const got = own ? l.filter((x) => info.get(x).col).length : -1, inInv = l.filter((x) => info.get(x).cp.length).length;
          return `<div class="gx-armc"><div class="gx-armh"><b>${CLS[c]}<span>armor</span></b><small>${got >= 0 ? `<span>${got}/${l.length} collected</span><span>${inInv} in inventory</span>` : `<span>${l.length} pieces</span>`}</small></div><div class="gx-armor">${l.map((x) => { const i = info.get(x); return `<img src="${E(B(x.i))}" alt="${E(x.n)}" title="${E(x.n)}${i.col === true ? ' (collected)' : i.col === false ? ' (not collected)' : ''}${i.cp.length ? ' · ' + i.cp.length + ' in inventory' : ''}" loading="lazy" class="${i.col ? 'own' : ''}${i.col === false ? ' miss' : ''}${i.cp.length ? ' gx-inv' : ''}" data-li="${E(x.n)}" data-lh="${x.ih}">`; }).join('')}</div></div>`;
        }).join('') + '</div>';
      }
      h += `<p class="gx-note">Bungie's own loot list for this activity, read live from the game's data. Tap a weapon to open your best copy, or to search your inventory for it.</p>`;
    } else if (ART.state === 'loading') h += window.gtLoader ? window.gtLoader('Loading the official loot list from Bungie', { size: 'sm' }) : '<div class="gx-wait">Loading the official loot list from Bungie…</div>';
    if (g.loot) h += `<div class="gx-dropsin"><table class="gx-table" style="margin-top:12px"><caption class="gx-note" style="text-align:left;caption-side:top;margin:0 0 6px">Drops by encounter</caption>${Object.keys(g.loot).map((k) => `<tr><th scope="row">${E(k)}</th><td>${g.loot[k].map((n) => chip(g, n)).join('')}</td></tr>`).join('')}</table></div>`;
    else if (!L.length && g.lootAll) h += `<div class="gx-drops">${g.lootAll.map((n) => chip(g, n)).join('')}</div>`;
    if (g.lootNote) h += `<p class="gx-note">${E(g.lootNote)}</p>`;
    return h;
  }
  const heroDrops = (g) => !g.loot ? '' : Object.keys(g.loot).map((k) => `<div class="gx-hdr"><span>${E(k)}</span><div>${g.loot[k].map((n) => chip(g, n)).join('')}</div></div>`).join('');
  function openLoot(name, ih) {
    const cp = inv().filter((o) => !o.pm && (o.h === ih || norm(o.n) === norm(name))).sort((a, b) => (b.p || 0) - (a.p || 0));
    const nb = document.querySelector('nav button[data-t=vault]'); if (nb) nb.click();
    setTimeout(() => {
      const box = document.getElementById('vq');
      if (box) { box.value = 'exactname:"' + String(name).toLowerCase().replace(/"/g, '') + '"'; box.dispatchEvent(new Event('input', { bubbles: true })); }
      if (cp[0] && V() && V().open) setTimeout(() => { const el = document.querySelector('#vgrid .vt[data-id="' + cp[0].id + '"]'); if (el) el.scrollIntoView({ block: 'center' }); V().open(cp[0].id, el || null); }, 250);
    }, 120);
  }
  let cur = null;
  function render(id, fresh) {
    const g = GG.find((x) => x.id === id); if (!g) return;
    cur = id; page.dataset.cur = g.b || g.n;
    const LM = g.type === 'Low man';
    const a = art(g), S = shots(g), save = window.__gth && window.__gth.btn ? window.__gth.btn('guide', g.b || g.n, g.n) : '';
    if (Array.isArray(g.symShots)) S.sym = S.sym.concat(g.symShots);
    const hd = !!g.loot && !(LM && baseOf(g) !== g);
    let h = `<button class="g gx-back" id="gback">← All guides</button>`;
    h += `<div class="gx-hero${a ? '' : ' ph'}" style="--cat:${catVar(g.type)}${a ? `;background-image:url('${E(B(a))}')` : ''}"><div class="gx-hc"><div class="gx-ht"><span class="gx-kind">${E(g.type)}</span><h2>${E(g.n)}</h2></div><div class="gx-facts">${(g.facts || [['Fireteam', team(g)], ['Location', g.loc], ['Released', g.rel]]).map((f) => `<div><small>${E(f[0])}</small>${E(f[1])}</div>`).join('')}</div></div>${save ? `<span class="gx-save">${save}</span>` : ''}${S.sym.length ? `<div class="gx-hsym"><b>Symbols</b><div class="gx-hsyml">${S.sym.map((x) => `<div class="gx-shot" role="button" tabindex="0" data-full="${E(x.u)}" data-cap="${E(x.cap)}" title="Open full screen (zoom with the mouse wheel)"><img src="${E(x.u)}" alt="${E(x.cap)}" loading="lazy"><span>${E(x.cap)}</span></div>`).join('')}</div></div>` : ''}${hd ? `<div class="gx-hdrops" aria-label="Loot by encounter"><b>Loot by encounter</b><div id="gx-hdbox">${heroDrops(g)}</div></div>` : ''}${LM && baseOf(g) !== g ? `<button type="button" class="gx-hfull" data-full-guide="${E(g.base)}" title="Every mechanic, explained for a full team">Full ${E(baseOf(g).n)} guide <span aria-hidden="true">→</span></button>` : ''}</div>`;
    h += `<p class="gx-intro">${E(g.intro)}</p>`;
    h += `<div class="gx-sec" id="gx-loot" style="--cat:${catVar(g.type)}"><h3>Loot</h3><div id="gx-lootbox">${lootHTML(g)}</div>${shotHTML(S.loot)}</div>`;
    if (!g.base) h += `<div class="gx-sec" id="gx-patsec" style="--cat:${catVar(g.type)}">${patSec(g)}</div>`;
    if (LM && g.basics && g.basics.length) h += `<div class="gx-lmrules" style="--cat:${catVar(g.type)}">${g.basics.map((b) => { const i = b.indexOf(': '); return i > 0 && i < 24 ? `<div><b>${E(b.slice(0, i))}</b><span>${E(b.slice(i + 2))}</span></div>` : `<div><span>${E(b)}</span></div>`; }).join('')}</div>`;
    else if (g.basics && g.basics.length) h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>General mechanics</h3><ul class="gx-basics">${g.basics.map((b) => `<li>${E(b)}</li>`).join('')}</ul>${shotHTML(S.top)}</div>`;
    else if (S.top.length) h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>Cheat sheets</h3>${shotHTML(S.top)}</div>`;
    if (S.sym.length) h += `<div class="gx-sec gx-symsec" style="--cat:${catVar(g.type)}"><h3>Symbols</h3>${shotHTML(S.sym)}</div>`;
    h += `<div class="gx-toc" role="navigation" aria-label="Jump to"><a href="#gx-loot" data-jump="loot">Loot</a>${g.enc.map((e, i) => `<a href="#gx-e${i}" data-jump="${i}" class="${e.kind === 'enc' ? 'e' : ''}"><i></i>${E(e.n)}</a>`).join('')}${g.chests && g.chests.length ? '<a href="#gx-chests" data-jump="chests">Hidden chests</a>' : ''}</div>`;
    h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>${LM ? 'Solo route' : 'The route'}</h3><div class="gx-route">${g.enc.map((e, i) => wpHTML(g, e, i, S)).join('')}</div></div>`;
    if (g.chests && g.chests.length) h += `<div class="gx-sec" id="gx-chests" style="--cat:${catVar(g.type)}"><h3>Hidden chests</h3><ul class="gx-list">${g.chests.map((c) => `<li>${E(c)}</li>`).join('')}</ul>${shotHTML(S.chest)}</div>`;
    if (g.extra) h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>${E(g.extra.t)}</h3><ul class="gx-list">${g.extra.b.map((c) => `<li>${E(c)}</li>`).join('')}</ul></div>`;
    if (S.wish) h += wishHTML(S.wish).replace('<div class="gx-sec gx-wishsec">', `<div class="gx-sec gx-wishsec" style="--cat:${catVar(g.type)}">`);
    if (S.rest.length) h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>More maps and cheat sheets</h3>${shotHTML(S.rest)}</div>`;
    if (S.loot.length || S.rest.length || Object.keys(S.by).length) h += '<p class="gx-note">Maps and cheat sheets are community-made; the creator credit is on each image. Tap one to enlarge it.</p>';
    h += `<div class="gx-sec" style="--cat:${catVar(g.type)}"><h3>Sources</h3><ol class="gx-src">${g.src.map((s) => `<li><a href="${E(s[1])}" target="_blank" rel="noopener">${E(s[0])}</a></li>`).join('')}</ol><p class="gx-note">${g.srcNote ? E(g.srcNote) : 'Every step above was checked against these sources. Where they disagreed, the guide only says what they agree on.'}</p></div>`;
    page.innerHTML = h; page.classList.toggle('gx-lm', LM); page.classList.toggle('gx-hd', hd); page.classList.toggle('gx-hs', S.sym.length > 0);
    if (fresh) { page.classList.remove('in'); void page.offsetWidth; page.classList.add('in'); }
  }
  function show(id) {
    const hub = $('ghub'); if (hub) hub.hidden = true; page.hidden = false;
    render(id, true); window.scrollTo(0, 0); loadArt();
  }
  page.onclick = (e) => {
    const t = e.target;
    if (t.closest('#gback')) { page.hidden = true; page.classList.remove('in'); const hub = $('ghub'); if (hub) hub.hidden = false; cur = null; window.scrollTo(0, 0); return; }
    const fg = t.closest('[data-full-guide]');
    if (fg) { show(fg.dataset.fullGuide); return; }
    const j = t.closest('[data-jump]');
    if (j) { e.preventDefault(); const el = $(j.dataset.jump === 'chests' ? 'gx-chests' : j.dataset.jump === 'loot' ? 'gx-loot' : 'gx-e' + j.dataset.jump); if (el) el.scrollIntoView({ behavior: document.documentElement.dataset.anim === 'off' ? 'auto' : 'smooth', block: 'start' }); return; }
    const lf = t.closest('[data-lf]');
    if (lf) { lootF = lf.dataset.lf; const g = GG.find((x) => x.id === cur), box = $('gx-lootbox'); if (g && box) box.innerHTML = lootHTML(g); return; }
    const li = t.closest('[data-li]');
    if (li) { openLoot(li.dataset.li, +li.dataset.lh); return; }
    const s = t.closest('.gx-shot');
    if (s) lbOpen(s.dataset.full, s.dataset.cap);
  };

  const MAS = '.gx-route,.gx-basics,.gx-lmrules,.gx-loot,.gx-arm';
  function packAll() {
    page.querySelectorAll(MAS).forEach((el) => {
      const cs = getComputedStyle(el), kids = [...el.children];
      if (cs.display !== 'grid') { el.classList.remove('gx-mason'); kids.forEach((k) => { k.style.gridRowEnd = ''; }); return; }
      el.classList.add('gx-mason');
      const gap = parseFloat(cs.columnGap) || 8;
      kids.forEach((k) => { const h = k.offsetHeight; k.style.gridRowEnd = 'span ' + Math.max(1, Math.ceil(h + gap)); });
    });
  }
  let packQ = 0;
  const schedulePack = () => { if (packQ) return; packQ = requestAnimationFrame(() => { packQ = 0; if (!page.hidden) packAll(); }); };
  try { let lastW = 0; new ResizeObserver((en) => { const w = Math.round(en[0].contentRect.width); if (w !== lastW) { lastW = w; schedulePack(); } }).observe(page); } catch (e) {   }
  try { new MutationObserver(schedulePack).observe(page, { childList: true, subtree: true }); } catch (e) {   }
  page.addEventListener('load', schedulePack, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedulePack);

  const find = (name) => GG.find((g) => g.id === name || g.b === name || g.n === name) || GG.find((g) => norm(g.n) === norm(name) || norm(g.b) === norm(name) || g.k.some((k) => norm(k) === norm(name)));
  const newOpen = function (name) {
    const g = find(name);
    if (g) { if ($('ghub')) $('ghub').hidden = true; show(g.id); return; }
    if (oldOpen) { oldOpen(name); page.classList.remove('in'); }
  };
  try { openGuide = newOpen; } catch (e) {   }
  window.openGuide = newOpen;

  page.addEventListener('click', patClick);

  async function loadArt() {
    if (ART.state !== 'idle' || !window.gt || !window.gt.guideArt) return;
    ART.state = 'loading';
    if (cur) { const lbx = $('gx-lootbox'), g = GG.find((x) => x.id === cur); if (lbx && g) lbx.innerHTML = lootHTML(g); }
    try {
      const r = await window.gt.guideArt(GG.filter((g) => !g.base).map((g) => ({ n: g.id, k: g.k })));
      ART.img = (r && r.img) || {}; ART.loot = (r && r.loot) || {}; ART.state = 'done'; patSort();
    } catch (e) { ART.state = 'failed'; }
    if (window.gt.guideOwned) { try { const o = await window.gt.guideOwned(); if (Array.isArray(o) && o.length) ART.own = new Set(o); } catch (e) {   } }
    if (!page.hidden && cur) { const y = window.scrollY; render(cur, false); window.scrollTo(0, y); }
    else draw();
  }
  draw();
  const nb = document.querySelector('nav button[data-t=guides]');
  if (nb) nb.addEventListener('click', () => { setTimeout(loadArt, 400); setTimeout(loadPats, 500); });
  if (document.querySelector('#guides.on')) { setTimeout(loadArt, 800); setTimeout(loadPats, 900); }
})();
