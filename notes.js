(() => {
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  if (!nav || !vsec) return;
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {   } };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 'n' + Math.random().toString(36).slice(2, 9);
  const LI = /^(\s*)[-*]\s\[( |x|X)\]\s?(.*)$/;
  const MAXB = 200000, MAXP = 60;

  const norm = (D, first) => {
    if (!D || !Array.isArray(D.pages)) D = { pages: [], cur: '' };
    D.pages = D.pages.filter((p) => p && typeof p.id === 'string' && typeof p.b === 'string').slice(0, MAXP).map((p) => ({ id: p.id.slice(0, 20), t: String(p.t || 'Untitled').slice(0, 60), b: p.b.slice(0, MAXB), at: +p.at || Date.now(), ...(p.k === 'list' || p.k === 'text' ? { k: p.k } : {}) }));
    if (!D.pages.length) D.pages.push({ id: uid(), t: first, b: '', at: Date.now() });
    if (!D.pages.some((p) => p.id === D.cur)) D.cur = D.pages[0].id;
    return D;
  };
  function book(D0, first, persist, foot) {
    const B = { D: norm(D0, first), first, insts: [], foot };
    B.cur = () => B.D.pages.find((p) => p.id === B.D.cur) || B.D.pages[0];
    B.save = () => persist(B, false); B.flush = () => persist(B, true);
    B.sync = (from, remote) => B.insts.forEach((i) => { if (i !== from) i.pull(remote); });
    B.stat = () => B.insts.forEach((i) => i.stat());
    return B;
  }
  let saveT = 0;
  const LB = book(lsGet('gt.notes', null), 'My notes', (B, now) => { clearTimeout(saveT); if (now) lsSet('gt.notes', B.D); else saveT = setTimeout(() => lsSet('gt.notes', B.D), 250); }, () => 'saved on this computer');
  window.addEventListener('beforeunload', () => LB.flush());

  function mk(root, side, key, B) {
    let delT = 0;
    const kindOf = (p) => p.k === 'list' || p.k === 'text' ? p.k : (() => { const l = p.b.split('\n').filter((x) => x.trim()); return l.length && l.every((x) => LI.test(x)) ? 'list' : 'text'; })();
    root.innerHTML = `<div class="nt-wrap${side ? ' side' : ''}">${side ? '<div class="nt-pages"></div>' : ''}<div class="nt-main"><div class="nt-top">${side ? '' : '<select class="nt-sel" aria-label="Page"></select>'}<input class="nt-title" maxlength="60" aria-label="Page title" placeholder="Page title"><button data-n="new" data-k="text" title="New note">+ Note</button><button data-n="new" data-k="list" title="New checklist">+ Checklist</button></div><div class="nt-bar"><span class="nt-kind"><button data-n="kind" data-k="text">Note</button><button data-n="kind" data-k="list">Checklist</button></span><span class="sp"></span><button data-n="clean" title="Remove ticked items">Clear done</button><button data-n="copy" title="Copy this page">Copy</button><button data-n="del" title="Delete this page">Delete</button></div><textarea class="nta" spellcheck="true" placeholder="Write anything here."></textarea><div class="ntck" hidden></div><div class="nt-foot"></div></div></div>`;
    const q = (s) => root.querySelector(s), ta = q('.nta'), ck = q('.ntck'), title = q('.nt-title'), foot = q('.nt-foot'), sel = q('.nt-sel'), pages = q('.nt-pages');
    const api = {};
    const lines = () => B.cur().b.split('\n');
    const setLines = (l) => { B.cur().b = l.join('\n').slice(0, MAXB); };
    const touch = () => { B.cur().at = Date.now(); B.save(); B.sync(api); stat(); };
    const stat = () => { const b = B.cur().b, w = (b.match(/\S+/g) || []).length, tot = lines().filter((l) => LI.test(l)).length, done = lines().filter((l) => /^\s*[-*]\s\[[xX]\]/.test(l)).length; foot.textContent = `${tot ? `${done}/${tot} done` : `${w} words`} · ${B.foot()}`; };
    function drawList() {
      const rows = [];
      lines().forEach((l, i) => {
        const m = LI.exec(l);
        if (m) rows.push(`<div class="nck-r${m[2] !== ' ' ? ' done' : ''}" style="padding-left:${Math.min(m[1].length, 8) * 8}px"><input type="checkbox" data-ci="${i}"${m[2] !== ' ' ? ' checked' : ''} aria-label="Done"><input class="nck-t" data-ti="${i}" value="${esc(m[3])}" maxlength="300" aria-label="Item"><button class="nck-x" data-cx="${i}" title="Remove" aria-label="Remove">&times;</button></div>`);
        else if (l.trim()) rows.push(`<div class="nck-h"><input class="nck-t" data-hi="${i}" value="${esc(l)}" aria-label="Heading"><button class="nck-x" data-cx="${i}" title="Remove" aria-label="Remove">&times;</button></div>`);
      });
      ck.innerHTML = rows.join('') + '<div class="nck-add"><span>+</span><input class="nck-new" placeholder="Add an item (Enter)" maxlength="300" aria-label="Add an item"></div>';
    }
    const focusItem = (i, end) => { const f = ck.querySelector(`[data-ti="${i}"],[data-hi="${i}"]`); if (f) { f.focus(); const n = end ? f.value.length : 0; f.setSelectionRange(n, n); } else { const a = ck.querySelector('.nck-new'); if (a) a.focus(); } };
    function draw() {
      const p = B.cur(), k = kindOf(p);
      if (document.activeElement !== title) title.value = p.t;
      if (document.activeElement !== ta && ta.value !== p.b) ta.value = p.b;
      ta.hidden = k !== 'text'; ck.hidden = k !== 'list';
      root.querySelectorAll('[data-n=kind]').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
      q('[data-n=clean]').hidden = !lines().some((l) => /^\s*[-*]\s\[[xX]\]/.test(l));
      if (k === 'list' && !ck.contains(document.activeElement)) drawList();
      if (sel) { sel.innerHTML = B.D.pages.map((x) => `<option value="${esc(x.id)}"${x.id === B.D.cur ? ' selected' : ''}>${kindOf(x) === 'list' ? '☑ ' : ''}${esc(x.t)}</option>`).join(''); }
      if (pages) { pages.innerHTML = B.D.pages.map((x) => `<button data-p="${esc(x.id)}" class="${x.id === B.D.cur ? 'on' : ''}"><b>${kindOf(x) === 'list' ? '☑ ' : ''}${esc(x.t)}</b><small>${esc((x.b.split('\n').find((l) => l.trim()) || 'Empty').replace(LI, '$3').slice(0, 40))}</small></button>`).join(''); }
      const dl = q('[data-n=del]'); dl.textContent = delT ? 'Really delete?' : 'Delete'; dl.classList.toggle('warn', !!delT);
      stat();
    }
    api.pull = (remote) => {
      if (remote && document.activeElement === ta && ta.value !== B.cur().b) { const a = ta.selectionStart, z = ta.selectionEnd; ta.value = B.cur().b; ta.setSelectionRange(Math.min(a, ta.value.length), Math.min(z, ta.value.length)); }
      if (remote && ck.contains(document.activeElement)) { const f = document.activeElement, i = f.dataset.ti || f.dataset.hi; drawList(); if (i !== undefined) focusItem(i, true); else focusItem(-1); }
      if (remote || (document.activeElement !== ta && document.activeElement !== title && !ck.contains(document.activeElement))) draw(); else stat();
    };
    api.stat = stat;
    api.draw = draw; api.focus = () => { if (kindOf(B.cur()) === 'list') focusItem(-1); else ta.focus(); };
    ta.addEventListener('input', () => { B.cur().b = ta.value.slice(0, MAXB); touch(); });
    title.addEventListener('input', () => { B.cur().t = title.value.slice(0, 60) || 'Untitled'; touch(); if (sel) sel.querySelector('option:checked').textContent = (kindOf(B.cur()) === 'list' ? '☑ ' : '') + B.cur().t; if (pages) { const b = pages.querySelector('button.on b'); if (b) b.textContent = (kindOf(B.cur()) === 'list' ? '☑ ' : '') + B.cur().t; } });
    ta.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.isComposing) return;
      const v = ta.value, s = ta.selectionStart, ls = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(ls, s), m = LI.exec(line);
      if (!m || ta.selectionEnd !== s) return;
      e.preventDefault();
      if (!m[3].trim()) { ta.setRangeText('', ls, s, 'end'); }
      else { ta.setRangeText('\n' + m[1] + '- [ ] ', s, s, 'end'); }
      ta.dispatchEvent(new Event('input'));
    });
    ck.addEventListener('input', (e) => {
      const t = e.target, l = lines();
      if (t.dataset.ti !== undefined) { const i = +t.dataset.ti, m = LI.exec(l[i] || ''); if (m) { l[i] = m[1] + '- [' + m[2] + '] ' + t.value; setLines(l); touch(); } }
      else if (t.dataset.hi !== undefined) { l[+t.dataset.hi] = t.value; setLines(l); touch(); }
    });
    ck.addEventListener('keydown', (e) => {
      const t = e.target; if (e.isComposing) return;
      if (t.classList.contains('nck-new') && e.key === 'Enter') {
        e.preventDefault(); const v = t.value.trim(); if (!v) return;
        const l = lines().filter((x, i, a) => !(i === a.length - 1 && !x.trim())); l.push('- [ ] ' + v); setLines(l); touch(); drawList(); draw(); const a = ck.querySelector('.nck-new'); if (a) a.focus(); return;
      }
      if (t.dataset.ti === undefined) return;
      const i = +t.dataset.ti, l = lines(), m = LI.exec(l[i] || ''); if (!m) return;
      if (e.key === 'Enter') { e.preventDefault(); l.splice(i + 1, 0, m[1] + '- [ ] '); setLines(l); touch(); drawList(); focusItem(i + 1); }
      else if (e.key === 'Backspace' && !t.value) { e.preventDefault(); l.splice(i, 1); setLines(l); touch(); drawList(); let j = i - 1; while (j >= 0 && !lines()[j].trim()) j--; focusItem(j, true); }
    });
    ck.addEventListener('focusout', () => setTimeout(() => { if (!ck.contains(document.activeElement)) draw(); }, 0));
    root.addEventListener('click', (e) => {
      const pb = e.target.closest('[data-p]'); if (pb) { B.D.cur = pb.dataset.p; B.flush(); B.sync(null); draw(); return; }
      const cb = e.target.closest('.ntck input[type=checkbox]');
      if (cb) { const l = lines(), i = +cb.dataset.ci, m = LI.exec(l[i] || ''); if (m) { l[i] = m[1] + '- [' + (cb.checked ? 'x' : ' ') + '] ' + m[3]; setLines(l); touch(); const r = cb.closest('.nck-r'); if (r) r.classList.toggle('done', cb.checked); q('[data-n=clean]').hidden = !lines().some((x) => /^\s*[-*]\s\[[xX]\]/.test(x)); } return; }
      const cx = e.target.closest('[data-cx]'); if (cx) { const l = lines(); l.splice(+cx.dataset.cx, 1); setLines(l); touch(); drawList(); draw(); return; }
      const b = e.target.closest('[data-n]'); if (!b) return;
      const n = b.dataset.n;
      if (n !== 'del') { clearTimeout(delT.t); delT = 0; }
      if (n === 'new') {
        if (B.D.pages.length >= MAXP) return;
        const list = b.dataset.k === 'list', p = { id: uid(), t: list ? 'Checklist' : 'Untitled', b: '', k: list ? 'list' : 'text', at: Date.now() }; B.D.pages.push(p); B.D.cur = p.id; B.flush(); B.sync(null); draw(); title.focus(); title.select();
      } else if (n === 'kind') {
        const p = B.cur(), to = b.dataset.k; if (kindOf(p) === to) return;
        if (to === 'list') setLines(lines().filter((l) => l.trim()).map((l) => (LI.test(l) ? l : '- [ ] ' + l.trim())));
        p.k = to; touch(); draw(); api.focus();
      } else if (n === 'del') {
        if (!delT) { delT = { t: setTimeout(() => { delT = 0; draw(); }, 3000) }; draw(); return; }
        clearTimeout(delT.t); delT = 0;
        B.D.pages = B.D.pages.filter((p) => p.id !== B.D.cur);
        if (!B.D.pages.length) B.D.pages.push({ id: uid(), t: B.first, b: '', at: Date.now() });
        B.D.cur = B.D.pages[0].id; B.flush(); B.sync(null); draw();
      } else if (n === 'clean') {
        setLines(lines().filter((l) => !/^\s*[-*]\s\[[xX]\]/.test(l))); touch(); drawList(); draw();
      } else if (n === 'copy') {
        const t = B.cur().b, g = window.gt;
        const done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1200); };
        if (g && g.writeClipboard) g.writeClipboard(t).then(done).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(done).catch(() => {});
      }
    });
    if (sel) sel.addEventListener('change', () => { B.D.cur = sel.value; B.flush(); B.sync(null); draw(); });
    B.insts.push(api); draw();
    return api;
  }

  const sec = document.createElement('section'); sec.id = 'notes'; sec.className = 'gdark'; vsec.parentNode.appendChild(sec);
  const nb = document.createElement('button'); nb.textContent = 'Notes'; nb.dataset.t = 'notes';
  const anchor = nav.querySelector('[data-t=check]'); nav.insertBefore(nb, anchor ? anchor.nextSibling : null);
  let tab = null;
  nb.onclick = () => { show('notes'); if (!tab) tab = mk(sec, true, 'tab', LB); else tab.draw(); setTimeout(() => tab.focus(), 30); };

  const pop = document.createElement('div'); pop.id = 'gtnp'; pop.hidden = true;
  pop.innerHTML = '<div class="nph"><b>Notes</b><span class="sp"></span><button data-pp="tab" title="Open the Notes tab">Open tab</button><button data-pp="x" title="Close (Shift+N)" aria-label="Close">&times;</button></div><div class="npb"></div>';
  document.body.appendChild(pop);
  let pp = lsGet('gt.notes.pop', null);
  if (!pp || typeof pp !== 'object') pp = {};
  pp = { open: !!pp.open, x: Number.isFinite(pp.x) ? pp.x : -1, y: Number.isFinite(pp.y) ? pp.y : 90, w: Math.min(900, Math.max(260, +pp.w || 330)), h: Math.min(900, Math.max(240, +pp.h || 400)) };
  const fab = document.createElement('button'); fab.id = 'gtnfab'; fab.type = 'button'; fab.title = 'Notepad (Shift+N)'; fab.innerHTML = '&#9998; Notes'; document.body.appendChild(fab);
  let pe = null;
  const place = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    pp.w = Math.min(pp.w, vw - 10); pp.h = Math.min(pp.h, vh - 10);
    if (pp.x < 0) pp.x = vw - pp.w - 16;
    pp.x = Math.max(0, Math.min(pp.x, vw - 80)); pp.y = Math.max(0, Math.min(pp.y, vh - 40));
    Object.assign(pop.style, { left: pp.x + 'px', top: pp.y + 'px', width: pp.w + 'px', height: pp.h + 'px' });
  };
  const savePop = () => lsSet('gt.notes.pop', pp);
  function setOpen(on) {
    pp.open = !!on; pop.hidden = !on; fab.classList.toggle('on', !!on);
    if (on) { if (!pe) pe = mk(pop.querySelector('.npb'), false, 'pop', LB); else pe.draw(); place(); setTimeout(() => pe.focus(), 30); }
    savePop();
  }
  fab.onclick = () => setOpen(pop.hidden);
  pop.addEventListener('click', (e) => { const b = e.target.closest('[data-pp]'); if (!b) return; if (b.dataset.pp === 'x') setOpen(false); else nb.onclick(); });
  const typing = (t) => !!(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable));
  const keysOn = () => !(window.__gtget && window.__gtget('keyson') === false);
  document.addEventListener('keydown', (e) => { if (e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'N' || e.key === 'n') && !typing(e.target) && keysOn()) { e.preventDefault(); setOpen(pop.hidden); } else if (e.key === 'Escape' && !pop.hidden && pop.contains(document.activeElement)) { setOpen(false); } });
  pop.querySelector('.nph').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const sx = e.clientX, sy = e.clientY, ox = pp.x, oy = pp.y; const h = e.currentTarget;
    try { h.setPointerCapture(e.pointerId); } catch (er) {   }
    const mv = (m) => { pp.x = ox + m.clientX - sx; pp.y = oy + m.clientY - sy; place(); };
    const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); savePop(); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
  });
  if (window.ResizeObserver) { let t = 0; new ResizeObserver(() => { if (pop.hidden) return; clearTimeout(t); t = setTimeout(() => { const r = pop.getBoundingClientRect(); if (r.width > 100) { pp.w = Math.round(r.width); pp.h = Math.round(r.height); savePop(); } }, 300); }).observe(pop); }
  window.addEventListener('resize', () => { if (!pop.hidden) place(); });
  if (pp.open) setOpen(true);

  const g = window.gt;
  if (g && g.fnotesGet && g.fnotesPut && g.pfaStatus) {
    const FN = { open: false, loaded: false, v: '', last: {}, lastS: '', busy: false, again: false, t: 0, by: '', at: 0, err: '', note: '', tries: 0 };
    const plain = (pages) => (pages || []).map((p) => ({ id: p.id, t: p.t, b: p.b, at: p.at }));
    const snap = (pages) => { const o = {}; (pages || []).forEach((p) => { o[p.id] = { t: p.t, b: p.b }; }); return o; };
    const when = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const errText = (er) => String((er && er.message) || er || 'Could not reach Pathfinder.').replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
    const FB = book({ pages: [], cur: lsGet('gt.fnotes.cur', '') }, 'Founder notes', (B, now) => { lsSet('gt.fnotes.cur', B.D.cur); clearTimeout(FN.t); FN.t = setTimeout(push, now ? 0 : 1200); B.stat(); },
      () => (FN.err ? 'not saved: ' + FN.err : FN.busy ? 'saving…' : JSON.stringify(plain(FB.D.pages)) !== FN.lastS ? 'not saved yet' : 'shared with founders and the owner' + (FN.at ? ' · last saved by ' + (FN.by || 'someone') + ', ' + when(FN.at) : '')) + (FN.note ? ' · ' + FN.note : ''));
    const take = (r) => { FB.D = norm({ pages: r.pages, cur: FB.D.cur }, 'Founder notes'); FN.v = r.v || ''; FN.by = r.by || ''; FN.at = r.at || 0; FN.last = snap(FB.D.pages); FN.lastS = JSON.stringify(plain(FB.D.pages)); };
    const merge = (r) => {
      const base = FN.last, T = r.pages || [], mine = new Map(FB.D.pages.map((p) => [p.id, p])), theirs = new Map(T.map((p) => [p.id, p]));
      const changed = (p, q) => !q || p.t !== q.t || p.b !== q.b, who = r.by || 'another founder';
      const out = []; let both = 0;
      [...T.map((p) => p.id), ...FB.D.pages.map((p) => p.id).filter((id) => !theirs.has(id))].forEach((id) => {
        const m = mine.get(id), t = theirs.get(id), b = base[id];
        if (m && t) { const mc = changed(m, b), tc = changed(t, b); if (mc && tc && (m.t !== t.t || m.b !== t.b)) { both++; out.push(m, { id: uid(), t: (t.t + ' (' + who + ')').slice(0, 60), b: t.b, at: t.at || Date.now() }); } else out.push(mc ? m : t); }
        else if (m) { if (!b || changed(m, b)) out.push(m); }
        else if (t && (!b || changed(t, b))) out.push(t);
      });
      FB.D = norm({ pages: out, cur: FB.D.cur }, 'Founder notes');
      FN.v = r.v || ''; FN.by = r.by || ''; FN.at = r.at || 0; FN.last = snap(T); FN.lastS = JSON.stringify(plain(T));
      FN.note = both ? who + ' changed the same page, so their version was added as a new page' : who + ' saved changes too; both kept';
      FB.sync(null, true);
    };
    async function push() {
      if (!FN.loaded) return;
      if (FN.busy) { FN.again = true; return; }
      const pages = plain(FB.D.pages), sNow = JSON.stringify(pages);
      if (sNow === FN.lastS) { FB.stat(); return; }
      if (sNow.length > 1000000) { FN.err = 'founder notes are full (about 1 MB). Delete a page or shorten one.'; FB.stat(); return; }
      FN.busy = true; FN.err = ''; FB.stat();
      try {
        const r = await g.fnotesPut({ pages, base: FN.v });
        if (r && r.conflict) { merge(r); FN.again = true; }
        else { FN.v = r.v || ''; FN.by = r.by || ''; FN.at = r.at || 0; FN.last = snap(pages); FN.lastS = sNow; FN.tries = 0; }
      } catch (er) { FN.err = errText(er); clearTimeout(FN.t); FN.t = setTimeout(push, 15000); }
      FN.busy = false; FB.stat();
      if (FN.again) { FN.again = false; if (++FN.tries < 6) push(); }
    }
    async function pull(asked) {
      if (FN.busy) return;
      try {
        const r = await g.fnotesGet(); FN.err = '';
        if (asked && FN.loaded) FN.note = r.v === FN.v ? 'up to date' : 'refreshed';
        if (!FN.loaded) { take(r); FN.loaded = true; body(); return; }
        if (r.v !== FN.v) { if (JSON.stringify(plain(FB.D.pages)) === FN.lastS) { take(r); if (!asked) FN.note = ''; FB.sync(null, true); } else { merge(r); push(); } }
      } catch (er) { FN.err = errText(er); if (!FN.loaded) { body(); return; } }
      FB.stat();
    }

    const fp = document.createElement('div'); fp.id = 'gtfnp'; fp.hidden = true;
    const SHIELD = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
    fp.innerHTML = '<div class="nph">' + SHIELD + '<b>Founder notes</b><span class="sp"></span><button data-fp="refresh" title="Get the latest changes from the other founders">&#8635; Refresh</button><button data-fp="x" title="Close" aria-label="Close">&times;</button></div><div class="npb"></div>';
    document.body.appendChild(fp);
    const fbody = fp.querySelector('.npb');
    let fe = null;
    function body() {
      if (FN.loaded) { if (!fe) { fbody.textContent = ''; fe = mk(fbody, false, 'fpop', FB); } else fe.draw(); return; }
      fbody.innerHTML = FN.err ? `<div class="fnload"><p>Could not open founder notes: ${esc(FN.err)}</p><button data-fp="retry">Try again</button></div>` : '<div class="fnload"><p>Loading founder notes…</p></div>';
    }
    let fq = lsGet('gt.fnotes.pop', null); if (!fq || typeof fq !== 'object') fq = {};
    fq = { x: Number.isFinite(fq.x) ? fq.x : -1, y: Number.isFinite(fq.y) ? fq.y : 130, w: Math.min(900, Math.max(260, +fq.w || 360)), h: Math.min(900, Math.max(240, +fq.h || 420)) };
    const fplace = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      fq.w = Math.min(fq.w, vw - 10); fq.h = Math.min(fq.h, vh - 10);
      if (fq.x < 0) fq.x = vw - fq.w - 40;
      fq.x = Math.max(0, Math.min(fq.x, vw - 80)); fq.y = Math.max(0, Math.min(fq.y, vh - 40));
      Object.assign(fp.style, { left: fq.x + 'px', top: fq.y + 'px', width: fq.w + 'px', height: fq.h + 'px' });
    };
    const fsave = () => lsSet('gt.fnotes.pop', fq);
    const ffab = document.createElement('button'); ffab.id = 'gtfnfab'; ffab.type = 'button'; ffab.hidden = true; ffab.title = 'Founder notes: one notepad shared by founders and the owner'; ffab.setAttribute('aria-label', 'Founder notes'); ffab.innerHTML = SHIELD; document.body.appendChild(ffab);
    let pollT = 0;
    function fOpen(on) {
      FN.open = !!on; fp.hidden = !on; ffab.classList.toggle('on', !!on); clearInterval(pollT);
      if (on) { body(); fplace(); pull(); pollT = setInterval(() => { if (!document.hidden) pull(); }, 20000); if (fe) setTimeout(() => fe.focus(), 30); }
      else { clearTimeout(FN.t); push(); }
    }
    ffab.onclick = () => fOpen(fp.hidden);
    fp.addEventListener('click', (e) => { const b = e.target.closest('[data-fp]'); if (!b) return; if (b.dataset.fp === 'x') { fOpen(false); return; }
      FN.err = ''; if (!FN.loaded) body();
      b.disabled = true; clearTimeout(FN.t);
      (FN.loaded ? push() : Promise.resolve()).then(() => pull(true)).finally(() => { b.disabled = false; FB.stat(); clearTimeout(FN.nt); FN.nt = setTimeout(() => { if (/^(up to date|refreshed)$/.test(FN.note)) { FN.note = ''; FB.stat(); } }, 4000); });
    });
    fp.addEventListener('keydown', (e) => { if (e.key === 'Escape') fOpen(false); });
    fp.querySelector('.nph').addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const sx = e.clientX, sy = e.clientY, ox = fq.x, oy = fq.y; const h = e.currentTarget;
      try { h.setPointerCapture(e.pointerId); } catch (er) {   }
      const mv = (m) => { fq.x = ox + m.clientX - sx; fq.y = oy + m.clientY - sy; fplace(); };
      const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); fsave(); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
    });
    if (window.ResizeObserver) { let t = 0; new ResizeObserver(() => { if (fp.hidden) return; clearTimeout(t); t = setTimeout(() => { const r = fp.getBoundingClientRect(); if (r.width > 100) { fq.w = Math.round(r.width); fq.h = Math.round(r.height); fsave(); } }, 300); }).observe(fp); }
    window.addEventListener('resize', () => { if (!fp.hidden) fplace(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { chk(); if (FN.open) pull(); } });
    window.addEventListener('beforeunload', () => { if (FN.loaded && JSON.stringify(plain(FB.D.pages)) !== FN.lastS) push(); });
    const setF = (st) => { const on = !!(st && st.founder); ffab.hidden = !on; document.body.classList.toggle('gtfn', on); if (!on && FN.open) fOpen(false); if (!on) { FN.loaded = false; fe = null; fbody.textContent = ''; } };
    const chk = () => g.pfaStatus().then(setF).catch(() => {});
    window.addEventListener('gtrole', (e) => setF(e.detail));
    setTimeout(chk, 1200);
  }

  const css = document.createElement('style');
  css.textContent = `
:root[data-gsec="notes"] main > #notes{max-width:none!important;margin:0!important;zoom:1!important;padding:8px 12px}
#notes .nt-wrap.side{display:grid;grid-template-columns:230px minmax(0,1fr);gap:12px;align-items:stretch;min-height:calc(100vh - 170px)}
.nt-wrap{display:flex;flex-direction:column;min-height:0;height:100%;color:#e6e7ea}
.nt-pages{display:flex;flex-direction:column;gap:6px;overflow:auto;max-height:calc(100vh - 170px)}
@media (max-width:760px){#notes .nt-wrap.side,.nt-wrap.side{grid-template-columns:minmax(0,1fr);min-height:0;gap:10px}.nt-wrap.side .nt-pages{flex-direction:row;max-height:none;overflow-x:auto;overflow-y:hidden;padding-bottom:2px;scrollbar-width:none}.nt-wrap.side .nt-pages::-webkit-scrollbar{display:none}.nt-wrap.side .nt-pages button{flex:0 0 auto;max-width:62vw;min-width:120px}.nt-wrap.side .nta{min-height:50vh}}
.nt-pages button{text-align:left;background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);color:#e6e7ea;padding:8px 10px;cursor:pointer;display:flex;flex-direction:column;gap:2px;font:inherit;border-radius:3px}
.nt-pages button b{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nt-pages button small{color:var(--mute,#9aa0a8);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nt-pages button.on{border-color:#8fb3d9;background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff)}.nt-pages button.on small{color:inherit;opacity:.8}
.nt-main{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0;flex:1}
.nt-top,.nt-bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.nt-bar .sp{flex:1}
.nt-wrap button{border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn,#202226);padding:5px 11px;cursor:pointer;font:inherit;font-size:12px}
.nt-wrap button:hover{border-color:#cfd2d8}
.nt-wrap button.warn{background:#4a2020;border-color:#b05050;color:#fff}
.nt-title,.nt-sel{background:var(--g-inp,#0f1114);color:#fff;border:1px solid #3a3d43;padding:6px 9px;font:inherit;font-size:14px;font-weight:600;border-radius:2px;min-width:0;flex:1}
.nt-sel{flex:0 1 150px;font-weight:500}
.nta,.ntv{flex:1;min-height:160px;width:100%;box-sizing:border-box;background:var(--g-inp,#0f1114);color:#e6e7ea;border:1px solid #3a3d43;border-radius:2px;padding:10px 12px;font:inherit;font-size:14px;line-height:1.55;resize:none;outline:none}
.nta:focus{border-color:#8fb3d9}
.ntv{overflow:auto}
.ntv[hidden],.nta[hidden]{display:none}
.ntl{white-space:pre-wrap;word-break:break-word}
.ntl.li{display:flex;gap:9px;align-items:flex-start;cursor:pointer;padding:2px 0}
.ntl.li input{width:17px;height:17px;margin:3px 0 0;flex:none;accent-color:#4caf50;cursor:pointer}
.ntl.li.done span{text-decoration:line-through;color:#7b8089}
.nt-foot{color:var(--mute,#9aa0a8);font-size:11px}
.nt-kind{display:inline-flex;border:1px solid #3a3d43;border-radius:6px;overflow:hidden}
.nt-wrap .nt-kind button{border:0;border-radius:0;background:transparent;padding:5px 12px}
.nt-wrap .nt-kind button.on{background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff)}
.nt-wrap button[hidden]{display:none}
.ntck{flex:1;min-height:160px;overflow:auto;background:var(--g-inp,#0f1114);border:1px solid #3a3d43;border-radius:2px;padding:6px 6px 10px}
.ntck[hidden]{display:none}
.nck-r,.nck-h,.nck-add{display:flex;align-items:center;gap:8px;padding:3px 6px;border-radius:6px}
.nck-r:hover,.nck-h:hover{background:rgba(255,255,255,.04)}
.nck-r input[type=checkbox]{width:18px;height:18px;margin:0;flex:none;accent-color:var(--g-accent,#4caf50);cursor:pointer}
.nck-t,.nck-new{flex:1;min-width:0;background:transparent;border:0;border-bottom:1px solid transparent;color:#e6e7ea;font:inherit;font-size:14px;padding:5px 2px;outline:none}
.nck-t:focus,.nck-new:focus{border-bottom-color:var(--g-accent,#8fb3d9)}
.nck-r.done .nck-t{color:#7d828a;text-decoration:line-through}
.nck-h .nck-t{font-weight:700;color:#fff;font-size:13px}
.nck-add{margin-top:4px;color:#8b929c}.nck-add span{width:18px;text-align:center;font-size:18px;line-height:1}
.nt-wrap .nck-x{visibility:hidden;border:0;background:none;color:#8b929c;font-size:18px;line-height:1;padding:2px 6px}
.nck-r:hover .nck-x,.nck-h:hover .nck-x,.nck-r:focus-within .nck-x{visibility:visible}
.nt-wrap .nck-x:hover{color:#ff7b7b}
#gtnfab{position:fixed;right:14px;bottom:14px;z-index:44;background:#1d2026;color:#e6e7ea;border:1px solid #4a4d54;border-radius:18px;padding:7px 14px;font:inherit;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#gtnfab:hover,#gtnfab.on{border-color:#8fb3d9;background:#26324a}
:is(#gtnp,#gtfnp){position:fixed;z-index:45;display:flex;flex-direction:column;background:var(--g-panel,#16181c);border:1px solid #4a4d54;box-shadow:0 14px 40px rgba(0,0,0,.65);resize:both;overflow:hidden;min-width:260px;min-height:240px;border-radius:4px}
:is(#gtnp,#gtfnp)[hidden]{display:none}
:is(#gtnp,#gtfnp) .nph{display:flex;align-items:center;gap:6px;padding:6px 8px 6px 12px;background:#1d2026;border-bottom:1px solid #2b2e33;cursor:move;user-select:none;touch-action:none}
:is(#gtnp,#gtfnp) .nph b{font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8;font-weight:600}
:is(#gtnp,#gtfnp) .nph .sp{flex:1}
:is(#gtnp,#gtfnp) .nph button{background:none;border:1px solid #3a3d43;color:#cfd2d8;border-radius:3px;padding:2px 9px;cursor:pointer;font:inherit;font-size:12px}
:is(#gtnp,#gtfnp) .nph button:hover{border-color:#cfd2d8}
:is(#gtnp,#gtfnp) .npb{flex:1;min-height:0;padding:8px;display:flex;flex-direction:column}
:is(#gtnp,#gtfnp) .npb .nt-wrap{height:100%}
:is(#gtnp,#gtfnp) .nt-title{display:none}
:is(#gtnp,#gtfnp) .nt-sel{flex:1 1 110px}
:is(#gtnp,#gtfnp) .nt-wrap button{padding:4px 8px;font-size:11px}
:is(#gtnp,#gtfnp) .nt-top,:is(#gtnp,#gtfnp) .nt-bar{gap:5px;flex-wrap:nowrap}
:is(#gtnp,#gtfnp) .nt-main{gap:6px}
:is(#gtnp,#gtfnp) .nt-bar{flex-wrap:wrap}:is(#gtnp,#gtfnp) .nck-t,:is(#gtnp,#gtfnp) .nck-new{font-size:13px}
body.ovl #gtnfab,body.ovl #gtfnfab{display:none}
#gtfnfab{position:fixed;right:14px;bottom:14px;z-index:44;width:36px;height:34px;display:flex;align-items:center;justify-content:center;background:#1d2026;color:var(--g-accent,#e6e7ea);border:1px solid #4a4d54;border-radius:18px;padding:0;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#gtfnfab[hidden]{display:none}
#gtfnfab:hover,#gtfnfab.on{border-color:var(--g-accent,#8fb3d9);background:#26324a}
body.gtfn #gtnfab{right:58px}
body:has(#vsheet .dp) #gtfnfab{visibility:hidden}
#gtfnp{z-index:46}
#gtfnp .nph{border-bottom-color:color-mix(in srgb,var(--g-accent,#8fb3d9) 45%,#2b2e33)}
#gtfnp .nph svg{color:var(--g-accent,#8fb3d9);flex:none}
#gtfnp .fnload{padding:14px;color:#cfd2d8;font-size:13px}
#gtfnp .fnload button{background:none;border:1px solid #3a3d43;color:#cfd2d8;border-radius:3px;padding:4px 10px;cursor:pointer;font:inherit}
`;
  document.head.appendChild(css);
})();
