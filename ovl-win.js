(function () {
  'use strict';
  const kind = new URLSearchParams(location.search).get('k') === 'panel' ? 'panel' : 'mini', R = document.documentElement;
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (p) => (/^\/common\/[\w./-]{1,220}$/.test(p || '') ? `<img src="https://www.bungie.net${p}" alt="">` : '');
  const col = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#8b8f97');
  const ic = (p, c) => `<div class="ic" style="--c:${col(c)}">${img(p)}</div>`;
  const pips = (p) => `<span class="pp${p[2] ? ' ok' : ''}">${Array.from({ length: Math.min(10, p[1] || 5) }, (q, i) => `<i class="${i < p[0] ? 'on' : ''}"></i>`).join('')}</span>`;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
  function theme(t, scale) {
    R.style.fontSize = 16 * (scale || 100) / 100 + 'px';
    if (!t) return;
    R.style.setProperty('--acc', t.acc); R.style.setProperty('--op', (t.op || 92) / 100); R.classList.toggle('bray', !!t.bray); R.classList.toggle('ne', !!t.ne); R.classList.toggle('den', !!t.den); R.classList.toggle('sm', !!t.sm);
    R.style.setProperty('--rad', (t.rad === undefined ? 11 : t.rad) + 'px'); R.style.setProperty('--idle', (t.idle || 100) / 100);
  }
  const root = document.createElement('div'); root.id = kind; document.body.appendChild(root);
  let drag = '', tick = 0;
  function handles(list) { list.forEach((k) => { const n = document.createElement('div'); n.className = 'rz ' + k; n.dataset.z = k; document.body.appendChild(n); }); }
  document.addEventListener('pointerdown', (e) => {
    const z = e.target.closest('[data-z]'); if (!z || e.button || e.target.closest('button,select,input')) return;
    drag = z.dataset.z; e.preventDefault(); try { R.setPointerCapture(e.pointerId); } catch (er) {   }
    R.classList.add('drag'); R.style.cursor = getComputedStyle(z).cursor; window.ov.ev({ a: 'drag', k: drag });
  });
  document.addEventListener('pointermove', () => { if (drag && !tick) tick = requestAnimationFrame(() => { tick = 0; if (drag) window.ov.ev({ a: 'dragm' }); }); });
  const drop = (e) => { if (!drag) return; drag = ''; R.classList.remove('drag'); R.style.cursor = ''; if (e.type === 'pointerup') window.ov.ev({ a: 'dragm' }); window.ov.ev({ a: 'drage' }); if (LATE) { const m = LATE; LATE = null; panel(m); } };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop); window.addEventListener('blur', () => drop({ type: 'blur' }));
  let LATE = null, hold = false;

  const dropHTML = (c) => `<div class="hd">${ic(c.i, c.col)}<div style="min-width:0"><h3 class="el">${c.want ? '<span class="star">\u2605</span> ' : ''}${E(c.n)}</h3><small>${E(c.ty)}</small></div>${c.pw && c.showPw !== 0 ? `<div class="pw">${+c.pw}</div>` : ''}</div>
<div class="vd">${c.g ? `<span class="pill" style="--c:${col(c.col)}">${E(c.g)}</span>` : ''}${c.v ? `<b>${E(c.v)}</b>` : ''}${c.note ? `<span class="mu">${E(c.note)}</span>` : ''}</div>
${c.pk && c.pk.length ? `<div class="pk">${c.pk.map((p) => `<span class="${p[1] ? 'g' : ''}">${E(p[0])}</span>`).join('')}</div>` : ''}
${c.st && c.st.length ? `<div class="st">${c.st.map((s) => `<div>${img(s[0])}${+s[1]}</div>`).join('')}<div class="t">${+c.tot || 0}</div></div>` : ''}
${c.red ? `<div class="rb">${pips(c.red[1] ? c.red : [0, 5, 0])}<span>${E(c.redT || '')}</span></div>` : ''}${c.best ? `<p class="bt">${E(c.best)}</p>` : ''}`;
  const lootHTML = (c) => {
    const l = c.it.slice(0, c.max || 14), rest = c.it.length - l.length;
    const parts = l.length ? `<div class="li">${l.map((x) => `<div class="${x.ok ? 'ok' : ''}">${img(x.i) || '<u></u>'}<span class="el">${x.star ? '<span class="star">\u2605</span> ' : ''}${E(x.n)}</span></div>`).join('')}</div>` : '';
    return `<div class="hd" style="grid-template-columns:1fr auto"><div style="min-width:0"><h3 class="el">${E(c.n)}</h3><small>${E(parts ? c.head : c.all)}</small></div><div class="cn">${+c.got} / ${+c.tot}</div></div><div class="lt">${parts}</div>${rest > 0 || c.hint ? `<p class="bt">${rest > 0 ? '+' + rest + ' ' + E(c.more) + '. ' : ''}${E(c.hint || '')}</p>` : ''}`;
  };
  const cardHTML = (c) => (c.k === 'l' ? lootHTML(c) : c.k === 'd' ? dropHTML(c)
    : `<div class="hd">${c.i ? ic(c.i, '#ff5a4a') : '<span></span>'}<div style="min-width:0"><h3 class="el">${E(c.n)}</h3><small>${E(c.s)}${c.sub ? '. ' + E(c.sub) : ''}</small></div>${c.m ? `<div class="cn">${+c.p} / ${+c.m}</div>` : ''}</div>${c.m ? `<div class="rb">${pips([c.p, c.m, c.p >= c.m ? 1 : 0])}</div>` : ''}`);
  function chime(v) {
    try {
      const A = chime.a || (chime.a = new AudioContext()), t = A.currentTime + 0.02;
      [[659, 0], [988, 0.11]].forEach(([f, d]) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.35 * v / 100, t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.55); o.connect(g).connect(A.destination); o.start(t + d); o.stop(t + d + 0.6); });
    } catch (e) {   }
  }
  let last = -1;
  const size = () => { const h = root.children.length ? Math.ceil(root.getBoundingClientRect().height) : 0; if (h !== last) { last = h; window.ov.ev({ a: 'size', h }); } };
  function off(n) { if (n.dataset.off) return; n.dataset.off = 1; n.classList.add('out'); setTimeout(() => { n.remove(); size(); }, 230); }
  function mini(m) {
    theme(m.th, m.scale); R.style.setProperty('--dx', /l/.test(m.corner) ? '-14px' : '14px');
    if (m.snd) chime(m.snd);
    if (m.edit) {
      const L = m.L || {}; R.classList.add('edit'); root.dataset.z = 'move'; root.innerHTML = '';
      root.innerHTML = m.cards.map((c) => `<div class="cd gl">${cardHTML(c)}</div>`).join('') + `<div class="tools"><p>${E(L['Drag to move, or pull the sides'])}</p><div><button data-e="msize" data-v="-1" title="${E(L['Smaller text'])}" aria-label="${E(L['Smaller text'])}">A\u2212</button><button data-e="msize" data-v="1" title="${E(L['Bigger text'])}" aria-label="${E(L['Bigger text'])}">A+</button><button data-e="mreset">${E(L['Put it back'])}</button><button class="go" data-e="done">${E(L.Done)}</button></div></div>`;
      handles(['e', 'w']); root.addEventListener('click', (e) => { const b = e.target.closest('[data-e]'); if (b) window.ov.ev({ a: b.dataset.e, v: +b.dataset.v || 0 }); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); window.ov.ev({ a: 'done' }); } });
      new ResizeObserver(size).observe(root); last = -1; size(); return;
    }
    m.cards.forEach((c) => {
      const n = document.createElement('div'); n.className = 'cd gl'; n.innerHTML = cardHTML(c); n.dataset.k = c.k;
      if (c.k === 'l') [...root.children].filter((x) => x.dataset.k === 'l').forEach((x) => x.remove());
      root.appendChild(n); setTimeout(() => off(n), Math.max(3, Math.min(90, (c.k === 'l' && c.secs) || m.secs || 9)) * 1000);
    });
    while (root.children.length > ((m.th && m.th.max) || 5)) root.firstElementChild.remove();
    last = -1; size();
  }

  let M = null;
  const rowHTML = (x, L, at) => { const ky = at + '|' + x.n, op = M.open === ky; return `<div class="rw ${x.st}${x.ok ? ' isok' : ''}"><button class="m" ${x.k === 'w' ? `data-a="row" data-k="${E(ky)}" aria-expanded="${op}"` : 'disabled style="cursor:default"'}>${ic(x.i, x.st === 'god' ? '#5fd39a' : x.st === 'need' ? '#f0a35c' : '#555c6a')}<div><b class="el">${E(x.n)}</b><small class="el">${E(x.s)}</small></div>${x.p ? pips(x.p) : ''}</button>${x.can ? `<button class="sb${x.star ? ' on' : ''}" data-a="star" data-k="${E(x.n)}" title="${E(x.star ? L['On your Shopping list'] : L['Add to your Shopping list'])}" aria-label="${E(x.star ? L['On your Shopping list'] : L['Add to your Shopping list'])}">${STAR}</button>` : ''}</div>${op && x.k === 'w' ? `<div class="sub">${x.p ? `<div class="mu" style="margin-bottom:.3rem">${E(L['Red border'])}: ${x.p[2] ? E(L.Unlocked) : +x.p[0] + ' / ' + +x.p[1]}</div>` : ''}${(x.c || []).length ? x.c.map((c) => `<button data-a="item" data-v="${E(c.id)}" title="${E(L['Open in Pathfinder'])}"><b style="color:${col(c.c)}">${E(c.g)}</b><span class="mu el">${E(c.k)}</span><span>${+c.p}</span></button>`).join('') : `<span class="mu">${E(L['No copies yet.'])}</span>`}</div>` : ''}`; };
  function loot(m, L) {
    const g = m.loot; if (!g) return `<p class="em">${E(L[m.now && m.now.n ? 'No loot list for this one yet.' : 'Load into a raid, dungeon or exotic mission and its loot shows up here by itself.'])}</p>`;
    let h = m.last ? `<div class="gp" style="margin-top:0">${E(L['Last played'])}<span>${E(g.n)}</span></div>` : '';
    if (g.tot) h += `<div class="bar" style="margin-top:.75rem"><i style="width:${Math.round(g.got / g.tot * 100)}%"></i></div>`;
    h += `<div class="sum" style="margin-top:.3rem"><b>${g.tot ? `${+g.got} / ${+g.tot}` : ''}</b><button class="chk${m.need ? ' on' : ''}" role="switch" aria-checked="${!!m.need}" data-a="set" data-k="lneed" data-v="${m.need ? '' : 1}">${E(L['Only what I still need'])}<span class="sw"></span></button></div>`;
    let any = 0;
    g.enc.forEach((e, ei) => { const l = m.need ? e.it.filter((x) => !x.ok) : e.it; if (!l.length) return; any = 1; h += `<div class="gp">${E(e.n)}</div>` + `<div class="cols">${l.map((x) => rowHTML(x, L, ei)).join('')}</div>`; });
    if (!any) h += `<p class="em">${E(L['You have everything here.'])}</p>`;
    return h + `<button class="btn" data-a="guide" data-v="${E(g.id)}">${E(L['Open the guide'])}</button>`;
  }
  const redRow = (x, L, can) => `<div class="rw"><div class="m">${ic(x.i, x.p[2] ? '#5fd39a' : '#ff5a4a')}<div><b class="el">${E(x.n)}</b></div>${pips(x.p)}<span style="min-width:2.4rem;text-align:right">${+x.p[0]} / ${+x.p[1]}</span></div>${can && !x.p[2] ? `<button class="sb${x.t ? ' on' : ''}" data-a="trk" data-k="${E(x.n)}" title="${E(x.t ? L['Stop following it'] : L['Star this pattern'])}" aria-label="${E(x.t ? L['Stop following it'] : L['Star this pattern'])}">${STAR}</button>` : ''}</div>`;
  function red(m, L) {
    const r = m.red; if (!r) return `<p class="em">${E(L['Loading your red borders'])}</p>`;
    let h = `<div class="sum" style="margin-top:0"><b>${E(L.Unlocked)}</b><b>${+r.got} / ${+r.all}</b></div><div class="bar"><i style="width:${r.all ? Math.round(r.got / r.all * 100) : 0}%"></i></div>`;
    const RR = (l) => `<div class="cols">${l.map((x) => redRow(x, L, r.can)).join('')}</div>`;
    if (r.here) h += `<div class="gp">${E(L['From this activity'])}<span>${E(r.here.n)}</span></div>` + RR(r.here.it);
    if (r.track.length) h += `<div class="gp">${E(L.Tracking)}</div>` + RR(r.track);
    if (r.started.length) h += `<div class="gp">${E(L['Patterns you have started'])}</div>` + RR(r.started.filter((x) => !r.track.some((t) => t.n === x.n)));
    if (!m.now || !m.now.n) h += `<div class="gp">${E(L['Every raid, dungeon and exotic mission'])}</div>` + r.src.slice().sort((a, b) => (b.left > 0) - (a.left > 0)).map((s) => `<div class="rw${s.left ? '' : ' isok'}"><button class="m" data-a="grp" data-k="${E(s.id)}" aria-expanded="${!!OPENG[s.id]}"><div><b class="el">${E(s.n)}</b></div><span class="${s.left ? '' : 'mu'}">${s.it.length - s.left} / ${s.it.length}</span></button></div>${OPENG[s.id] ? `<div class="sub" style="margin-left:.6rem">${RR(s.it)}</div>` : ''}`).join('');
    return h;
  }
  const OPENG = {};
  function optRow(x, L, m) {
    const tx = `<span>${E(x.t)}${x.s ? `<small>${E(x.s)}</small>` : ''}</span>`, cl = `op${x.sub ? ' s' : ''}${x.dis ? ' dis' : ''}`, dis = x.dis ? ' disabled' : '';
    if (x.b) return `<div class="${cl}">${tx}<button class="btn" data-a="${E(x.b)}" data-k="">${E(x.bt)}</button></div>`;
    if (x.r) return `<label class="${cl}">${tx}<span class="rg"><input type="range" data-c="${E(x.k)}" min="${+x.r[0]}" max="${+x.r[1]}" step="${+x.r[2]}" value="${+x.v}"${dis}><output data-u="${E(x.r[3])}">${+x.v}${E(x.r[3])}</output></span></label>`;
    if (x.c) return `<div class="${cl}">${tx}<span class="sws"><button data-a="set" data-k="${E(x.k)}" data-v="" class="btn" aria-pressed="${!x.v}">${E(L['Match my style'])}</button>${m.sws.map((c) => `<button data-a="set" data-k="${E(x.k)}" data-v="${E(c)}" class="cs" style="--c:${col(c)}" aria-pressed="${x.v === c}" aria-label="${E(c)}"></button>`).join('')}</span></div>`;
    if (x.o) return `<label class="${cl}">${tx}<select data-c="${E(x.k)}"${dis}>${x.o.map((o) => `<option value="${E(o[0])}"${String(o[0]) === String(x.v) ? ' selected' : ''}>${E(o[1])}</option>`).join('')}</select></label>`;
    return `<button class="${cl}${x.v ? ' on' : ''}" role="switch" aria-checked="${!!x.v}" data-a="tog" data-k="${E(x.k)}" data-v="${x.v ? '' : 1}"${dis}>${tx}<span class="sw"></span></button>`;
  }
  const optPage = (m, L) => `<div class="chips">${m.pages.map((p) => `<button data-a="sec" data-k="${E(p[0])}" aria-pressed="${p[0] === m.sg}">${E(p[1])}</button>`).join('')}</div>` + m.opt.map((g) => `<div class="gp">${E(g[0])}</div>` + g[1].map((x) => optRow(x, L, m)).join('')).join('') + `<button class="btn" data-a="allset">${E(L['All settings'])}</button>`;
  const BELL = (off) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>${off ? '<path d="M4 3l16 18"/>' : ''}</svg>`;
  const PINI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l-1 6 3 4H7l3-4z"/><path d="M12 13v8"/></svg>';
  const tbtn = (k, on, lab, svg) => `<button class="x${on ? ' lit' : ''}" data-a="tog" data-k="${k}" data-v="${on ? '' : 1}" aria-pressed="${!!on}" aria-label="${E(lab)}" title="${E(lab)}">${svg}</button>`;
  function panel(m) {
    if (drag || hold) { LATE = m; return; }
    M = m; R.classList.toggle('lock', !!m.lock); theme(m.th, m.scale); const L = m.L || {}, old = root.querySelector('.bd'), pg = m.tab + (m.tab === 'opt' ? m.sg : ''), y = old && root.dataset.tab === pg ? old.scrollTop : 0;
    const f = document.activeElement && document.activeElement.dataset, fk = f && f.a ? [f.a, f.k, f.v] : f && f.c ? ['', f.c] : null;
    const tabs = [['loot', 'Loot'], ['red', 'Red borders'], ['drops', 'Drops'], ['opt', 'Options']].filter((t) => t[0] === 'opt' || m.tabs.includes(t[0]));
    const body = m.tab === 'red' ? red(m, L) : m.tab === 'drops' ? (m.drops.length ? m.drops.map((c) => `<button class="dr" data-a="item" data-v="${E(c.id)}">${dropHTML(c)}</button>`).join('') : `<p class="em">${E(L['Nothing new yet. Drops show up here while you play.'])}</p>`)
      : m.tab === 'opt' ? optPage(m, L) : loot(m, L);
    root.className = 'gl'; root.dataset.tab = pg;
    root.innerHTML = `<div class="top"${m.lock ? '' : ' data-z="move"'}><div><h2 class="el">${E(m.now && m.now.n ? m.now.n : 'Pathfinder')}</h2>${m.pause ? `<small class="mu">${E(L['Pop-ups are paused'])}</small>` : m.now && m.now.n ? `<small class="mu">${E(L['Playing now'])}</small>` : ''}</div>${tbtn('pause', m.pause, L['Pause pop-ups'], BELL(m.pause))}${tbtn('pin', m.pin, L['Keep it open while you play'], PINI)}<button class="x" data-a="close" aria-label="${E(L.Close)}" title="${E(L.Close)} (Esc)"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div>
<div class="tabs">${tabs.map((t) => `<button data-a="tab" data-k="${t[0]}" class="${m.tab === t[0] ? 'on' : ''}"${m.tab === t[0] ? ' aria-current="page"' : ''}>${E(L[t[1]])}</button>`).join('')}</div><div class="bd">${body}</div>`;
    const bd = root.querySelector('.bd'); bd.scrollTop = y;
    if (fk) { const n = [...root.querySelectorAll('[data-a]')].find((q) => q.dataset.a === fk[0] && q.dataset.k === fk[1] && (fk[0] === 'tog' || fk[0] === 'set' && q.dataset.k === 'lneed' || q.dataset.v === fk[2])) || (!fk[0] && root.querySelector(`[data-c="${fk[1]}"]`)); if (n) n.focus({ preventScroll: true }); }
  }
  if (kind === 'panel') {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, k, v } = b.dataset;
      if (a === 'grp') { OPENG[k] = !OPENG[k]; panel(M); return; }
      if (a === 'item' || a === 'guide') window.ov.ev({ a: 'app', k: a, v }); else if (a === 'allset') window.ov.ev({ a: 'app', k: 'set', v: '' }); else if (a === 'tog') window.ov.ev({ a: 'set', k, v: !!v }); else window.ov.ev({ a, k, v: a === 'set' && k === 'lneed' ? !!v : v });
    });
    document.addEventListener('change', (e) => { const k = e.target.dataset.c; if (k) { hold = false; LATE = null; window.ov.ev({ a: 'set', k, v: e.target.value }); } });
    document.addEventListener('pointerdown', (e) => { if (e.target.type === 'range') hold = true; });
    document.addEventListener('pointerup', () => { if (hold) setTimeout(() => { hold = false; if (LATE) { const m = LATE; LATE = null; panel(m); } }, 0); });
    document.addEventListener('input', (e) => { const t = e.target; if (t.type !== 'range') return; const o = t.nextElementSibling; o.textContent = t.value + (o.dataset.u || ''); if (t.dataset.c === 'op') R.style.setProperty('--op', t.value / 100); else if (t.dataset.c === 'rad') R.style.setProperty('--rad', t.value + 'px'); });
    handles(['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.ov.ev({ a: 'close' }); });
  }
  window.ov.on((m) => { if (!m) return; if (m.t === 'scale') { theme(null, m.scale); return; } if (m.t === 'away') { R.classList.toggle('away', !!m.on); R.classList.toggle('thru', m.on === 2); return; } if (kind === 'panel' && m.t === 'panel') panel(m); else if (kind === 'mini' && m.t === 'mini') mini(m); });
})();
