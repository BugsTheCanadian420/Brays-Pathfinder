// Slim top bar, like DIM: logo, tabs and the vault search sit on one row.
// Tabs are renamed and grouped so the bar stays short: the everyday ones stay on the bar,
// the rest live under "More". On a narrow window everything moves into one menu.
(() => {
  // Pop-ups close when you click the dark area around them. Selecting text in a pop-up and letting go outside it also counts as a
  // click on that dark area (the browser sends the click to the element both ends share), which closed the pop-up and lost what
  // was typed. Here a click only reaches a full-screen backdrop when the press started on the backdrop too.
  { let downOn = null;
    window.addEventListener('pointerdown', (e) => { downOn = e.target; }, true);
    window.addEventListener('click', (e) => {
      const t = e.target, d = downOn; downOn = null;
      if (!d || d === t || !(t instanceof Element) || !t.contains(d)) return;
      const cs = getComputedStyle(t); if (cs.position !== 'fixed') return;
      const r = t.getBoundingClientRect(); if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return;
      e.stopImmediatePropagation(); e.preventDefault();
    }, true); }
  const nav = document.getElementById('nav'), hd = document.querySelector('header');
  if (!nav || !hd) return;
  const html = document.documentElement;
  const NAME = { home: 'Home', vault: 'Inventory', loadouts: 'Loadouts', builds: 'Builds', organizer: 'Organizer', optimizer: 'Optimizer', triumphs: 'Triumphs', collections: 'Collections', activity: 'Activity', clan: 'Clan', targets: 'Shopping', check: 'Checklist', notes: 'Notes', wish: 'Roll Tracker', guides: 'Guides', hub: 'Hub', godrolls: 'God rolls', finder: 'Finder', wishmaker: 'Wish list maker', settings: 'Settings' };
  const TIP = { home: 'Resets, goals and season at a glance', vault: 'Your characters and vault', loadouts: 'Save and equip sets of gear', builds: 'Community builds: browse, vote and import', organizer: 'Sort and compare every weapon and armor piece', optimizer: 'Find the best armor for a build', triumphs: 'Records, seals and titles', collections: 'Every weapon, armor piece, ship and emblem you have collected', activity: 'What you have played lately', clan: 'Your clan: roster, ranks, who is online, clan XP and admin tools', targets: 'Shopping lists: the weapon rolls, exotics and armor stats you are after', reset: 'Daily and weekly reset timers, Xur', check: 'Weekly and daily to-do list', notes: 'Your own notes', wish: 'Track the weapon rolls you are hunting', guides: 'How-to guides for activities', hub: 'Light.gg, DIM and other Destiny sites inside the app', godrolls: 'Your weapons graded with your wish lists', finder: 'Every perk any weapon can roll, and every weapon that can roll a perk', wishmaker: 'Make wish list rolls for any weapon' };
  const PRIMARY = ['home', 'vault', 'loadouts', 'triumphs', 'activity', 'targets'];
  const GROUPS = [['Gear', ['home', 'vault', 'loadouts', 'builds']], ['Progress', ['triumphs', 'collections', 'activity', 'targets']], ['Clan', ['clan']], ['Learn', ['guides', 'hub']], ['Weekly', ['check']], ['Your lists', ['notes']], ['Gear tools', ['organizer', 'optimizer', 'godrolls', 'finder', 'wishmaker']]];
  const EXTRA = ['collections', 'builds', 'clan', 'guides', 'hub', 'check', 'notes', 'organizer', 'optimizer', 'godrolls', 'finder', 'wishmaker']; // join the bar one by one as the window gets wider

  // The old hamburger menu is replaced by the one below.
  ['gtmenu', 'gtmenup', 'gtcur'].forEach((id) => { const n = document.getElementById(id); if (n) n.remove(); });

  hd.classList.add('gtbar');
  hd.title = 'Pathfinder';
  const sub = hd.querySelector('h1 small'); if (sub) sub.remove();
  hd.appendChild(nav); // nav lives inside the bar now; its buttons are laid out by the bar itself
  const slot = document.createElement('div'); slot.id = 'gtsrch'; hd.appendChild(slot);
  // Phones: the search box is too narrow beside the bar's buttons, so a search button opens it across the whole bar.
  { const MG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    const sq = document.createElement('button'); sq.id = 'gtsq'; sq.type = 'button'; sq.title = 'Search'; sq.setAttribute('aria-label', 'Search your items'); sq.innerHTML = MG + '<i aria-hidden="true"></i>';
    const sx = document.createElement('button'); sx.id = 'gtsqx'; sx.type = 'button'; sx.title = 'Close search'; sx.setAttribute('aria-label', 'Close search'); sx.textContent = '\u00d7';
    hd.insertBefore(sq, slot); hd.appendChild(sx); // beside the slot, not in it: the vault replaces everything inside the slot when it redraws
    const mark = () => { const i = document.getElementById('vq'); sq.classList.toggle('on', !!(i && i.value.trim())); };
    const open = (on) => { html.classList.toggle('gtsq-open', on); if (on) { const i = document.getElementById('vq'); if (i) { i.focus(); try { i.select(); } catch (e) { /* not a text box */ } } } mark(); };
    sq.onclick = () => open(true); sx.onclick = () => open(false);
    document.addEventListener('input', (e) => {
      if (!e.target || e.target.id !== 'vq') return;
      mark();
      // The search box is on every tab now: typing in it from another page opens Inventory with the results, like DIM.
      if (html.dataset.gtab && html.dataset.gtab !== 'vault') {
        const vb = nav.querySelector('button[data-t="vault"]'); if (vb) vb.click();
        requestAnimationFrame(() => { const i = document.getElementById('vq'); if (i && document.activeElement !== i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (er) { /* not a text box */ } } });
      }
    }, true);
    document.addEventListener('keydown', (e) => { if (html.classList.contains('gtsq-open') && (e.key === 'Escape' || (e.key === 'Enter' && e.target && e.target.id === 'vq'))) { open(false); if (e.target && e.target.blur) e.target.blur(); } }, true);
    window.addEventListener('resize', () => { if (html.classList.contains('gtsq-open') && innerWidth > 560) open(false); });
    // Phones: the bar's other buttons (saved searches, farming, loadouts, reload...) go in a ⋮ menu beside the search button, each
    // with its icon and its name. The menu clicks the real button, so everything works as before.
    const vm = document.createElement('button'); vm.id = 'gtvm'; vm.type = 'button'; vm.title = 'More'; vm.setAttribute('aria-label', 'More actions'); vm.setAttribute('aria-haspopup', 'menu'); vm.setAttribute('aria-expanded', 'false');
    vm.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.5" r="1.9"/></svg><i aria-hidden="true"></i>';
    sq.after(vm);
    const VMN = { savq: 'Saved searches', farm: 'Farming mode', junk: 'Vault cleanup', bulk: 'Select several items', sets: 'Loadouts', refresh: 'Reload from Bungie', qrefresh: 'Reload from Bungie' };
    const vmBtns = () => [...document.querySelectorAll('#gtsrch .vbar .vtg button')].filter((b) => getComputedStyle(b).display !== 'none');
    const vmName = (b) => VMN[b.dataset.act] || VMN[b.dataset.f] || String(b.title || b.getAttribute('aria-label') || '').split(/[:(]/)[0].trim() || 'Action';
    const vmClose = () => { const m = document.getElementById('gtvmm'); if (m) m.remove(); vm.setAttribute('aria-expanded', 'false'); };
    const vmMark = () => { vm.classList.toggle('on', vmBtns().some((b) => b.classList.contains('on'))); };
    vm.onclick = (e) => {
      e.stopPropagation(); if (document.getElementById('gtvmm')) { vmClose(); return; }
      const list = vmBtns(); if (!list.length) return;
      const m = document.createElement('div'); m.id = 'gtvmm'; m.setAttribute('role', 'menu');
      list.forEach((b, i) => {
        const it = document.createElement('button'); it.type = 'button'; it.setAttribute('role', 'menuitem');
        const sv = b.querySelector('svg'); if (sv) { const c = sv.cloneNode(true); c.setAttribute('width', '18'); c.setAttribute('height', '18'); it.appendChild(c); }
        const t = document.createElement('span'); t.textContent = vmName(b); it.appendChild(t);
        if (b.classList.contains('on')) { const o = document.createElement('em'); o.textContent = 'On'; it.appendChild(o); }
        it.onclick = (ev) => { ev.stopPropagation(); vmClose(); b.click(); setTimeout(vmMark, 300); };
        m.appendChild(it);
      });
      document.body.appendChild(m);
      const r = vm.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 6) + 'px'; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
      vm.setAttribute('aria-expanded', 'true'); const f = m.querySelector('button'); if (f) f.focus({ preventScroll: true });
    };
    document.addEventListener('click', (e) => { const m = document.getElementById('gtvmm'); if (m && !m.contains(e.target) && e.target !== vm) vmClose(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('gtvmm')) { vmClose(); vm.focus(); } });
    window.addEventListener('resize', () => { if (innerWidth > 560) vmClose(); });
    new MutationObserver(vmMark).observe(slot, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); }
  // If the vault finished drawing before this file ran, its search bar is still in the page: move it up.
  { const ex = document.querySelector('#vault .vcard .vbar'), v = document.getElementById('vault');
    if (ex && v) { slot.appendChild(ex); ex.onclick = (e) => v.onclick(e); const c = v.querySelector('.vcard'); if (c) c.remove(); } }

  const btn = (id) => nav.querySelector('button[data-t="' + id + '"]');
  PRIMARY.slice().reverse().forEach((id) => { const b = btn(id); if (b) { nav.insertBefore(b, nav.firstChild); b.classList.add('gtp'); } });
  Object.keys(NAME).forEach((id) => { const b = btn(id); if (!b) return; if (id !== 'settings') b.textContent = NAME[id]; if (TIP[id]) b.title = TIP[id]; if (!PRIMARY.includes(id) && id !== 'settings') b.classList.add('gtx'); });
  { let ref = btn(PRIMARY[PRIMARY.length - 1]); EXTRA.forEach((id) => { const b = btn(id); if (b && ref) { ref.after(b); ref = b; } }); }
  const set = btn('settings');
  if (set) {
    set.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
    set.title = 'Settings'; set.setAttribute('aria-label', 'Settings'); set.classList.add('gtset'); nav.appendChild(set);
  }
  const more = document.createElement('button');
  more.id = 'gtmore'; more.type = 'button'; more.setAttribute('aria-haspopup', 'true'); more.setAttribute('aria-expanded', 'false');
  more.innerHTML = '<span id="gtml">More</span><svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>';
  nav.insertBefore(more, set || null);
  const pan = document.createElement('div'); pan.id = 'gtmp'; pan.setAttribute('role', 'menu'); document.body.appendChild(pan);

  // Everything moves into one menu only when the tabs really do not fit (a phone-width window, or a bar too full even with just the main tabs),
  // not just because a window is in portrait.
  const narrowMQ = window.matchMedia ? window.matchMedia('(max-width:640px)') : { matches: false, addEventListener() {} };
  let tight = false;
  const narrow = { get matches() { return narrowMQ.matches || tight; }, addEventListener: (t, f) => narrowMQ.addEventListener && narrowMQ.addEventListener(t, f) };
  const setNarrowCls = () => html.classList.toggle('gtnarrow', narrow.matches);
  // Tabs you hid in Settings > Tabs: gone from the bar, from More and from the phone menu.
  const HIDK = 'gt.nav.hide';
  const hidSet = () => { try { const a = JSON.parse(localStorage.getItem(HIDK)); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } };
  let HID = hidSet();
  // Also gone: tabs switched off on the admin page (or limited to developer accounts) for this account.
  const hidden = (id) => (HID.has(id) && id !== 'vault' && id !== 'settings') || !!(window.__gtTabLocked && window.__gtTabLocked(id));
  function applyHide() { nav.querySelectorAll('button[data-t]').forEach((b) => b.classList.toggle('gthide', hidden(b.dataset.t))); }
  applyHide();
  let nProm = 0;
  // Bar order: the main tabs, then the extras. Inventory is always on the bar; the rest join one by one while they fit.
  // Tab order (Settings > Appearance > Tabs). Tabs added in a later version slot in where they sit by default.
  const ORDK = 'gt.nav.order', DEF = [...PRIMARY, ...EXTRA];
  const order = () => {
    let a = []; try { const o = JSON.parse(localStorage.getItem(ORDK)); if (Array.isArray(o)) a = o.filter((id, i) => DEF.includes(id) && o.indexOf(id) === i); } catch (e) { a = []; }
    DEF.forEach((id, i) => { if (a.includes(id)) return; const prev = DEF.slice(0, i).reverse().find((x) => a.includes(x)); a.splice(prev ? a.indexOf(prev) + 1 : 0, 0, id); });
    return a;
  };
  let ORD = order();
  // The buttons themselves follow the order too, so the bar, More and the phone menu all match.
  function applyOrder() { const ref = more.isConnected ? more : null; ORD.forEach((id) => { const b = btn(id); if (b) nav.insertBefore(b, ref); }); }
  applyOrder();
  const shownAll = () => ORD.filter((id) => !hidden(id) && btn(id));
  const onBar = (n) => { const l = shownAll().slice(0, n); if (!l.includes('vault')) l.push('vault'); return new Set(l); };
  const barIds = () => (narrow.matches ? new Set() : onBar(nProm));
  function applyProm(n) {
    nProm = n;
    const bar = onBar(n);
    [...PRIMARY, ...EXTRA].forEach((id) => { const b = btn(id); if (!b) return; const on = bar.has(id); b.classList.toggle('gtx', !on); b.classList.toggle('gtp', on); });
    const anyInMore = GROUPS.some(([, ids]) => ids.some((id) => btn(id) && !hidden(id) && !bar.has(id)));
    more.classList.toggle('gtnone', !narrow.matches && !anyInMore); // a class: the bar's button rule uses !important, which beats an inline style
  }
  // Show as many tabs on the bar as fit while keeping room for the search box; the rest stay under "More".
  function fit() {
    applyHide();
    tight = false; setNarrowCls();
    const all = shownAll();
    if (narrow.matches) { applyProm(0); sync(); return; }
    // The bar is laid out the same on every tab: room for the search box and its buttons is always kept, so tabs never
    // stretch, shrink or move into More when you switch pages (they used to jump every time you left or opened Inventory).
    const nb = slot.querySelectorAll('.vbar button').length || 7, need = Math.min(240 + nb * 37, 420);
    html.classList.remove('gtwide');
    const fits = () => (!need || slot.getBoundingClientRect().width >= need) && hd.scrollWidth <= hd.clientWidth + 1;
    let best = -1;
    for (let n = all.length; n >= 1; n--) { applyProm(n); if (fits()) { best = n; break; } }
    if (best < 0) { tight = true; setNarrowCls(); applyProm(0); sync(); return; } // not even Inventory fits beside the search box: one menu
    applyProm(best); sync();
  }
  let fitq = 0;
  const fitSoon = () => { if (fitq) return; fitq = requestAnimationFrame(() => { fitq = 0; fit(); }); };
  const active = () => nav.querySelector('button.on[data-t]');
  function sync() {
    const a = active(), id = a ? a.dataset.t : '';
    if (html.dataset.gtab !== id) { html.dataset.gtab = id; fitSoon(); }
    { const sx = id && document.getElementById(id), dk = sx && sx.classList.contains('gdark') ? '1' : '0'; if (id && html.dataset.gsec !== id) html.dataset.gsec = id; if (html.dataset.dark !== dk) html.dataset.dark = dk; }
    const inMore = !!a && !barIds().has(id) && id !== 'settings';
    const label = narrow.matches && a ? (id === 'settings' ? 'Settings' : a.textContent) : 'More';
    const l = document.getElementById('gtml'); if (l && l.textContent !== label) l.textContent = label;
    if (more.classList.contains('has') !== (inMore || (narrow.matches && !!a))) more.classList.toggle('has', inMore || (narrow.matches && !!a));
  }
  new MutationObserver(sync).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
  sync();
  if (narrow.addEventListener) narrow.addEventListener('change', () => { close(); fit(); });
  const close = () => { pan.classList.remove('open'); more.classList.remove('open'); more.setAttribute('aria-expanded', 'false'); };
  function open() {
    const bar = barIds(), a = active();
    // With your own tab order, More lists the tabs in that order; otherwise in the usual groups.
    const own = !!localStorage.getItem(ORDK);
    const gs = (own ? [['More tabs', ORD]] : GROUPS).map(([label, ids]) => [label, ORD.filter((id) => ids.includes(id) && btn(id) && !bar.has(id) && !hidden(id))]).filter(([, ids]) => ids.length);
    pan.innerHTML = gs.map(([label, ids]) => `<div class="gl">${label}</div>` + ids.map((id) => `<div class="gi${a && a.dataset.t === id ? ' on' : ''}" role="menuitem" data-go="${id}"><b>${NAME[id]}</b>${TIP[id] ? `<small>${TIP[id]}</small>` : ''}</div>`).join('')).join('') + (narrow.matches ? '<div class="gl"></div><div class="gi" role="menuitem" data-go="settings"><b>Settings</b><small>Display, inventory and wish list options</small></div>' : '');
    const r = more.getBoundingClientRect();
    pan.style.top = Math.round(r.bottom + 4) + 'px';
    pan.style.left = Math.max(6, Math.min(Math.round(r.left), window.innerWidth - 300)) + 'px';
    pan.classList.add('open'); more.classList.add('open'); more.setAttribute('aria-expanded', 'true');
  }
  more.onclick = (e) => { e.stopPropagation(); if (pan.classList.contains('open')) close(); else open(); };
  pan.onclick = (e) => { const d = e.target.closest('[data-go]'); if (!d) return; const b = btn(d.dataset.go); close(); if (b) b.click(); };
  document.addEventListener('click', (e) => { if (!pan.contains(e.target) && !more.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', () => { close(); fitSoon(); });
  if (window.ResizeObserver) new ResizeObserver(fitSoon).observe(hd);
  // A switch changed on the admin page: refit the bar, and leave a tab that was just hidden.
  window.addEventListener('gtflags', () => { const a = active(); if (a && window.__gtTabLocked && window.__gtTabLocked(a.dataset.t)) { const v = btn('vault'); if (v) v.click(); } fit(); window.dispatchEvent(new Event('gtnavchange')); });
  window.__gtnav = {
    name: (id) => NAME[id] || '',
    // [id, name, hidden, always shown], in tab order. Tabs switched off for this account (admin page) are left out.
    list: () => ORD.filter((id) => btn(id) && NAME[id] && !(window.__gtTabLocked && window.__gtTabLocked(id))).map((id) => [id, NAME[id], hidden(id), id === 'vault']),
    // Move a tab to just before another one (or to the end), or reset to the usual order.
    move(id, before) {
      if (!DEF.includes(id)) return; const a = ORD.filter((x) => x !== id), i = before ? a.indexOf(before) : -1;
      a.splice(i < 0 ? a.length : i, 0, id); ORD = a;
      try { localStorage.setItem(ORDK, JSON.stringify(a)); } catch (e) { /* storage off */ }
      applyOrder(); fit(); window.dispatchEvent(new Event('gtnavchange'));
    },
    resetOrder() { try { localStorage.removeItem(ORDK); } catch (e) { /* storage off */ } ORD = order(); applyOrder(); fit(); window.dispatchEvent(new Event('gtnavchange')); },
    custom: () => { try { return !!localStorage.getItem(ORDK); } catch (e) { return false; } },
    set(id, hide) {
      const a = hidSet(); if (hide) a.add(id); else a.delete(id);
      try { localStorage.setItem(HIDK, JSON.stringify([...a])); } catch (e) { /* storage off */ }
      HID = a; applyHide(); fit(); window.dispatchEvent(new Event('gtnavchange'));
    },
  };
  // Drag a tab along the bar to reorder it (it saves the same order as Settings > Appearance > Tabs). Drop it on More to send it
  // to the end of the list. A short press is still a normal click.
  {
    let dg = null; const mark = document.createElement('div'); mark.id = 'gtnavmark'; document.body.appendChild(mark);
    const barBtns = () => [...nav.querySelectorAll('button[data-t].gtp')].filter((b) => b.offsetParent !== null);
    const target = (x) => {
      const bs = barBtns().filter((b) => b !== dg.b), mr = more.getBoundingClientRect();
      if (!more.classList.contains('gtnone') && x >= mr.left - 4) return { before: null, more: true, x: mr.left };
      for (const b of bs) { const r = b.getBoundingClientRect(); if (x < r.left + r.width / 2) return { before: b.dataset.t, x: r.left }; }
      const last = bs[bs.length - 1], lr = last ? last.getBoundingClientRect() : dg.b.getBoundingClientRect();
      // past the last tab on the bar: right after it, so it stays on the bar
      const ids = ORD.filter((id) => id !== dg.id), li = last ? ids.indexOf(last.dataset.t) : -1;
      return { before: ids[li + 1] || null, x: lr.right };
    };
    const end = (drop) => {
      if (!dg) return; const d = dg; dg = null;
      d.b.classList.remove('gtdrag'); d.b.style.transform = ''; html.classList.remove('gtnavdrag'); mark.classList.remove('on');
      if (!d.on) return;
      // the click that follows the drag must not open the tab
      const eat = (e) => { e.stopPropagation(); e.preventDefault(); }; window.addEventListener('click', eat, true); setTimeout(() => window.removeEventListener('click', eat, true), 0);
      if (drop && d.t && window.__gtnav) window.__gtnav.move(d.id, d.t.before);
    };
    nav.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button[data-t]');
      if (!b || e.button !== 0 || e.pointerType === 'touch' || narrow.matches || !b.classList.contains('gtp')) return;
      dg = { b, id: b.dataset.t, x0: e.clientX, on: false, t: null, pid: e.pointerId };
    });
    window.addEventListener('pointermove', (e) => {
      if (!dg || e.pointerId !== dg.pid) return;
      const dx = e.clientX - dg.x0;
      if (!dg.on) { if (Math.abs(dx) < 7) return; dg.on = true; dg.b.classList.add('gtdrag'); html.classList.add('gtnavdrag'); try { dg.b.setPointerCapture(e.pointerId); } catch (er) { /* fine without */ } }
      dg.b.style.transform = 'translateX(' + dx + 'px)';
      dg.t = target(e.clientX); const hr = hd.getBoundingClientRect();
      mark.style.left = Math.round(dg.t.x - 1) + 'px'; mark.style.top = Math.round(hr.top + 8) + 'px'; mark.style.height = Math.round(hr.height - 16) + 'px';
      mark.classList.add('on'); more.classList.toggle('gtdropto', !!dg.t.more);
    });
    window.addEventListener('pointerup', (e) => { if (dg && e.pointerId === dg.pid) { more.classList.remove('gtdropto'); end(true); } });
    window.addEventListener('pointercancel', () => { more.classList.remove('gtdropto'); end(false); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dg) { more.classList.remove('gtdropto'); end(false); } });
    window.addEventListener('blur', () => { more.classList.remove('gtdropto'); end(false); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);

  const st = document.createElement('style');
  st.textContent = `
:root header.gtbar,:root[data-dark="1"] header.gtbar{position:sticky!important;top:0;z-index:40;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;text-align:left!important;gap:4px!important;height:48px;max-width:none!important;margin:0!important;padding:0 10px!important;background:var(--g-panel,#1a1c20)!important;background-image:none!important;border-bottom:1px solid var(--g-line,#2b2e33)!important;box-shadow:0 2px 10px rgba(0,0,0,.35)}
:root header.gtbar::after,:root[data-dark="1"] header.gtbar::after{display:none!important}
header.gtbar>svg,header.gtbar>.plogo{width:30px!important;height:30px!important;flex:none;order:0;margin-right:4px}
header.gtbar>.plogo{content:url(logo-s.png);object-fit:contain;filter:drop-shadow(0 1px 3px rgba(0,0,0,.45))}
header.gtbar nav svg{width:auto!important;height:auto!important;color:inherit!important;filter:none!important}
header.gtbar nav button.gtset svg{width:18px!important;height:18px!important}
header.gtbar nav #gtmore svg{width:9px!important;height:9px!important}
header.gtbar h1{order:1;margin:0 10px 0 0!important;font-size:13px!important;letter-spacing:3px!important;font-weight:600;text-transform:uppercase;white-space:nowrap;color:#fff;display:none}
@media (min-width:2400px){header.gtbar h1{display:block}}
header.gtbar nav{display:contents!important}
header.gtbar nav button{order:2;flex:none;position:relative;height:48px;margin:0;padding:0 clamp(8px,.72vw,12px)!important;padding-top:0!important;padding-bottom:0!important;display:inline-flex!important;align-items:center;justify-content:center;line-height:1!important;border:0!important;border-radius:0!important;background:none!important;color:#9b9ea5!important;font-family:inherit;font-size:clamp(11px,.74vw,12.5px)!important;font-weight:600;letter-spacing:clamp(.8px,.1vw,1.6px)!important;text-transform:uppercase;cursor:pointer;white-space:nowrap;box-shadow:inset 0 -2px 0 transparent;transition:color .12s,background .12s}
header.gtbar nav button:hover{color:#fff!important;background:rgba(255,255,255,.05)!important}
header.gtbar nav button.on{color:#fff!important;background:rgba(255,255,255,.04)!important;box-shadow:inset 0 -2px 0 var(--g-accent,#7ab8e8)}
header.gtbar nav button.on::after{display:none!important}
header.gtbar nav button.gtx{display:none!important}
header.gtbar nav #gtmore{order:3;display:inline-flex;align-items:center;gap:6px}
header.gtbar nav #gtmore.has,header.gtbar nav #gtmore.open{color:#fff!important}
header.gtbar nav #gtmore.has{box-shadow:inset 0 -2px 0 var(--g-accent,#7ab8e8)}
header.gtbar nav #gtmore svg{opacity:.7;transition:transform .15s}
header.gtbar nav #gtmore.open svg{transform:rotate(180deg)}
header.gtbar nav button.gthide,header.gtbar nav #gtmore.gtnone{display:none!important}
html.gtwide header.gtbar nav button.gtp:not(.gthide),html.gtwide header.gtbar nav #gtmore{flex:1 1 0!important;max-width:210px}
html.gtwide #gtsrch{flex:1 1 0!important;margin-left:0!important}
header.gtbar nav button.gtset{order:6;width:42px;padding:0!important;display:inline-flex;align-items:center;justify-content:center;margin-left:2px}
#gtsrch{order:5;flex:1 1 200px;min-width:0;display:flex;justify-content:flex-end;align-items:center;margin-left:8px}
#gtsrch .vbar{display:flex;align-items:center;gap:5px;width:100%;max-width:680px}
html:not([data-gtab="vault"]) #gtsrch .vbar .vtg{display:none!important}
#gtsrch .vbar input{flex:1;min-width:70px;width:auto;margin:0;height:32px;padding:0 10px 0 32px;font-size:13.5px;color:#fff;background:var(--g-deep,#0f1012) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%239b9ea5' stroke-width='2.4' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5L21 21'/%3E%3C/svg%3E") no-repeat 10px center/15px;border:1px solid #3a3d43;border-radius:3px}
#gtsrch .vbar input:focus{outline:0;border-color:var(--g-accent,#7ab8e8)}
#gtsrch .vbar .vnm{display:none;flex:none;max-width:min(300px,16vw);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8d9097;margin-right:4px}
@media (min-width:2400px){#gtsrch .vbar .vnm{display:block}}
#gtsrch .vbar .vtg{display:inline-flex;flex:none;background:var(--g-btn,#1b1d21);border:1px solid #33363c;border-radius:6px;padding:2px;gap:2px}
#gtsrch .vbar button.g{flex:none;width:30px;height:28px;padding:0!important;display:inline-flex;align-items:center;justify-content:center;line-height:1;background:transparent!important;border:0!important;border-radius:4px!important;color:#b4b8bf!important;box-shadow:none!important;min-width:0!important;transition:background .12s,color .12s}
#gtsrch .vbar button.g svg{display:block;pointer-events:none;width:16px!important;height:16px!important;filter:none!important}
#gtsrch .vbar button.g:hover{background:rgba(255,255,255,.09)!important;color:#fff!important}
#gtsrch .vbar button.g.on{background:var(--g-accent2,#2b4a6b)!important;color:var(--g-on-accent,#fff)!important}
#gtsq,#gtsqx,#gtvm{display:none}
#gtvmm{position:fixed;z-index:9650;min-width:220px;max-width:calc(100vw - 16px);background:var(--g-panel,#1a1c20);border:1px solid #3d4047;border-radius:12px;box-shadow:0 14px 36px rgba(0,0,0,.6);padding:6px}
#gtvmm button{display:flex!important;align-items:center;gap:12px;width:100%;min-height:46px;padding:0 12px!important;margin:0!important;background:transparent!important;border:0!important;border-radius:8px!important;color:#e6e7ea!important;font-size:15px!important;letter-spacing:normal!important;text-transform:none!important;text-align:left;cursor:pointer;box-shadow:none!important}
#gtvmm button:hover,#gtvmm button:focus-visible{background:rgba(255,255,255,.08)!important;outline:0}
#gtvmm svg{flex:none;width:18px!important;height:18px!important;color:#b4b8bf}
#gtvmm span{flex:1}
#gtvmm em{font-style:normal;font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff)}
header.gtbar nav button.gtdrag{z-index:6;cursor:grabbing!important;opacity:.9;background:rgba(255,255,255,.08)!important;border-radius:6px;transition:none!important}
html.gtnavdrag,html.gtnavdrag *{cursor:grabbing!important;user-select:none!important}
#gtnavmark{position:fixed;width:3px;border-radius:2px;background:var(--g-accent,#7ab8e8);box-shadow:0 0 8px var(--g-accent,#7ab8e8);z-index:9700;pointer-events:none;display:none}#gtnavmark.on{display:block}
header.gtbar nav #gtmore.gtdropto{outline:2px dashed var(--g-accent,#7ab8e8);outline-offset:-4px;border-radius:6px}
@media (max-width:560px){
html[data-gtab="vault"] #gtsq{display:inline-flex;position:relative;flex:none;order:5;margin-left:auto;width:44px;height:40px;align-items:center;justify-content:center;padding:0!important;margin-right:0;background:var(--g-btn,#1b1d21)!important;border:1px solid #33363c!important;border-radius:8px!important;color:#cfd2d8!important;cursor:pointer}
html[data-gtab="vault"] #gtvm{display:inline-flex;position:relative;flex:none;order:5;width:44px;height:40px;align-items:center;justify-content:center;padding:0!important;margin:0 0 0 6px;background:var(--g-btn,#1b1d21)!important;border:1px solid #33363c!important;border-radius:8px!important;color:#cfd2d8!important;cursor:pointer}
#gtvm svg{width:20px!important;height:20px!important;flex:none;display:block;margin:0!important}#gtvm i{display:none;position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--g-accent,#7ab8e8)}#gtvm.on i{display:block}#gtvm[aria-expanded="true"]{border-color:var(--g-accent,#7ab8e8)!important;color:#fff!important}
html[data-gtab="vault"] #gtsrch .vbar .vtg{display:none!important}
#gtsq svg{width:21px!important;height:21px!important;flex:none;display:block;margin:0!important}html[data-gtab="vault"] #gtsrch{flex:0 0 auto;margin-left:0}
#gtsq i{display:none;position:absolute;top:6px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--g-accent,#7ab8e8)}#gtsq.on{color:var(--g-accent,#7ab8e8)!important;border-color:var(--g-accent,#7ab8e8)!important}#gtsq.on i{display:block}
html:not(.gtsq-open) #gtsrch .vbar input{display:none!important}
#gtsrch .vbar{justify-content:flex-end}
#gtsrch .vbar{gap:4px}#gtsrch .vbar button.g{width:30px;height:38px}#gtsrch .vbar button.g svg{width:18px!important;height:18px!important}
html.gtsq-open #gtsrch .vbar{position:fixed;left:0;right:0;top:var(--gt-sat,0px);height:58px;max-width:none!important;width:auto!important;z-index:9600;background:var(--g-solid,#14161b);padding:0 62px 0 10px;box-sizing:border-box;box-shadow:0 6px 18px rgba(0,0,0,.5)}
html.gtsq-open #gtsrch .vbar>*:not(input){display:none!important}
html.gtsq-open #gtsrch .vbar input{display:block!important;flex:1;height:46px;font-size:17px}
html.gtsq-open #gtsqx{display:inline-flex;position:fixed;right:8px;top:calc(var(--gt-sat,0px) + 6px);z-index:9601;width:46px;height:46px;align-items:center;justify-content:center;padding:0!important;font-size:22px;line-height:1;background:var(--g-btn,#1b1d21)!important;border:1px solid #33363c!important;border-radius:8px!important;color:#e6e7ea!important;cursor:pointer}
}
#gtmp{position:fixed;z-index:70;min-width:260px;max-width:320px;max-height:calc(100vh - 70px);overflow:auto;background:var(--g-panel,#1a1c20);border:1px solid #4a4d54;box-shadow:0 12px 34px rgba(0,0,0,.65);padding:4px 0 6px;display:none}
#gtmp.open{display:block}
#gtmp .gl{padding:10px 16px 3px;font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:#6f737b}
#gtmp .gl:empty{padding:0;margin:4px 12px;border-top:1px solid var(--g-line,#2b2e33)}
#gtmp .gi{padding:7px 16px;cursor:pointer;border-left:3px solid transparent}
#gtmp .gi:hover{background:rgba(255,255,255,.07)}
#gtmp .gi b{display:block;font-size:13.5px;font-weight:600;letter-spacing:1px;color:#dfe1e4}
#gtmp .gi small{display:block;font-size:11.5px;color:#8d9097;margin-top:1px}
#gtmp .gi.on{border-left-color:var(--g-accent,#7ab8e8);background:rgba(255,255,255,.04)}#gtmp .gi.on b{color:#fff}
html.gtnarrow header.gtbar nav button.gtp{display:none!important}html.gtnarrow header.gtbar nav #gtmore{margin-left:2px;border:1px solid #3a3d43!important;border-radius:3px!important;height:32px;padding:0 12px!important}
@media (max-width:760px){#gtsrch .vbar button.g[data-act=junk],#gtsrch .vbar button.g[data-f=bulk],#gtsrch .vbar button.g[data-act=help]{display:none}header.gtbar>svg,header.gtbar>.plogo{width:26px!important;height:26px!important}}
`;
  document.head.appendChild(st);
  sync(); fit(); setTimeout(fitSoon, 600);
})();
// The page stays hidden until the bar above is laid out, so the plain first draw never flashes on screen (index.html, #gtpre).
// The page is revealed by polish.js once the start tab is chosen (otherwise Inventory flashed first); this is the fallback
// for when polish.js is missing or failed.
setTimeout(() => document.documentElement.classList.add('gtready'), 1500);
