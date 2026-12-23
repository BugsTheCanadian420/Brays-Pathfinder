(function () {
  'use strict';
  const V = () => window.__gtv;
  const gt = window.gt;
  if (!gt) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {   } };

  const TG = [['favorite', '★'], ['keep', '✔'], ['infuse', '⚡'], ['junk', '✖'], ['archive', '▣']];
  const st = { bulk: false, sel: new Set(), feedOpen: true, inf: null, infMode: 'target', wm: {}, msg: '', lastD: null, pmNote: {}, farm: { on: false, moved: 0, last: '' }, ovl: false, mine: null, mineMsg: '' };

  const css = document.createElement('style');
  css.textContent = `
#vfx{display:flex;flex-direction:column;gap:6px;margin:6px 0 0}
header{position:relative}
:root[data-dark="1"] header{justify-content:center!important;padding-bottom:10px!important}
:root[data-dark="1"] header::after{position:absolute!important;left:50%;bottom:2px;transform:translateX(-50%);margin:0!important}
:root[data-dark="1"] header h1{white-space:nowrap}
/* full-width pages: Resets, Checklist, Wishlist, Helpful follow the window */
:root[data-dark="1"] main>#reset,:root[data-dark="1"] main>#check,:root[data-dark="1"] main>#wish,:root[data-dark="1"] main>#guides{max-width:none!important;margin-left:0!important;margin-right:0!important}
:root[data-gsec="reset"] main,:root[data-gsec="check"] main,:root[data-gsec="wish"] main,:root[data-gsec="guides"] main{max-width:none!important;margin:0!important;padding:10px 12px 30px!important}
#reset.on{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))!important;align-items:stretch}
#check.on #clist{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:8px 12px;margin-top:8px}
#check.on #clist .row{border:1px solid var(--g-line,#2b2e33);padding:10px 12px;background:rgba(255,255,255,.02)}
#check.on #clist .mute:only-child{grid-column:1/-1}
#check.on .card>div:last-child{max-width:720px}
#wish.on{display:grid;grid-template-columns:minmax(320px,440px) minmax(0,1fr);grid-template-rows:auto 1fr;gap:12px;align-items:start}
#wish.on>.card:first-child{grid-column:1;grid-row:1/span 2;margin:0}
#wish.on>#wsearch{grid-column:2;grid-row:1;margin:0}
#wish.on>#wlist{grid-column:2;grid-row:2;display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px;align-items:start}
#wish.on>#wlist>.card{margin:0}
#wish.on>#wlist>.mute,#wish.on>#wlist>:not(.card){grid-column:1/-1}
@media(max-width:820px){#wish.on{display:block}#wish.on>#wsearch{margin-bottom:12px}#wish.on>#wlist{display:block}#wish.on>#wlist>.card{margin-bottom:10px}}
#guides #ghub>.card{margin-bottom:12px}
#guides #glist.hubgrid{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))!important}#guides #glist.hubgrid>.gcard{min-height:170px;border-radius:6px!important}#gall{margin-top:16px}#gall h3{margin:4px 0 8px;font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8}#gall .gac{margin-bottom:12px}#gall h4{margin:0 0 6px;font-size:13px;color:#e5c158;font-weight:600}#gall h4 small{color:#8b8f97;font-weight:400}#gall .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px}#gall .gai{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;background:var(--g-panel,#1a1c20)!important;border:1px solid var(--g-line,#2b2e33)!important;border-radius:4px!important;padding:9px 12px!important;cursor:pointer;color:inherit;letter-spacing:0!important;text-transform:none!important;font:inherit}#gall .gai:hover{border-color:#e5c158!important}#gall .gai b{color:#fff;font-size:13.5px}#gall .gai span{color:#9aa0a8;font-size:12px;line-height:1.35}#gfeat{margin:0 0 12px}#gfeat h3{margin:4px 0 8px;font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8}#gfeat .gfl{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}#gfeat .gfc{position:relative;min-height:96px;border:1px solid var(--g-line,#2b2e33);border-radius:4px;background:#14161a center/cover no-repeat;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden}#gfeat .gfc::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.8),rgba(0,0,0,.2))}#gfeat .gfc>*{position:relative}#gfeat .gfc b{color:#fff;font-size:16px}#gfeat .gfc small{color:#e5c158;font-size:11.5px;letter-spacing:0;text-transform:none}#gfeat .gfc:hover{border-color:#e5c158}
#guides #gpage{max-width:1200px}

#vfx:empty{display:none}
.fxbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:#17181b;border:1px solid #2f3238;padding:6px 8px;font-size:13px;color:#d6d8dc}
.fxbar b{color:#fff}.fxbar .sp{flex:1}
.fxbar button{padding:4px 9px;font-size:12px}
.fxbar.warn{border-color:#8a6a20;background:#221d10;color:#f0d79a}
.fxbar.bulk{border-color:#3f6c93;background:#101b25}
.fxfeed{background:#17181b;border:1px solid #2f3238;padding:6px 8px}
.fxfeed h4{margin:0;font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8;display:flex;align-items:center;gap:8px;cursor:pointer}
.fxfeed h4 small{color:#8b8f97;letter-spacing:0;text-transform:none}
.fxfeed .fxrow{display:flex;flex-wrap:wrap;gap:calc(var(--t,44px)*.12);margin-top:8px}
.vt.bsel{outline:2px solid #7ab8e8;outline-offset:-2px}
.vt.bsel::after{content:"\\2713";position:absolute;left:2px;top:2px;width:15px;height:15px;border-radius:50%;background:#7ab8e8;color:#08141f;font-size:11px;font-weight:700;line-height:15px;text-align:center;z-index:2}
body.fxbulk .vt{cursor:copy}
.pfx{margin:6px 12px;display:flex;flex-direction:column;gap:6px}
.pfx .pfb{display:flex;flex-wrap:wrap;gap:6px}
.pfx .pfb button{padding:4px 9px;font-size:12px}
.pfx .pfb button.on{border-color:#fff;color:#fff}
.pfx .pfp{background:#101114;border:1px solid #2b2e33;padding:8px;font-size:12px;color:#c9ccd2}
.pfx .pfp h5{margin:0 0 6px;font-size:11px;letter-spacing:0;text-transform:none;color:#9da1a8;font-weight:600}
.pfx .infrow{display:flex;align-items:center;gap:8px;padding:4px 0;border-top:1px solid #1d1f23}
.pfx .infrow:first-of-type{border-top:0}
.pfx .infrow .vt{--t:36px;flex:none}
.pfx .infrow .nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pfx .infrow .df{color:#7ad98f;font-weight:700}
.pfx .infrow small{color:#8b8f97;display:block}
.pfx label.wmc{display:flex;gap:6px;align-items:center;padding:2px 0}
.pfx input[type=text]{width:100%;background:#0b0c0e;border:1px solid #33363c;color:#fff;padding:4px 6px;font-size:12px}
.pfx p,.pfx .mute{font-size:12px;line-height:1.4}.pfx label.wmc{justify-content:flex-start;font-size:12px}.pfx label.wmc input{width:auto;margin:0}.pfx select{font-size:12px;padding:3px 6px;height:auto}.pfx .pfb button.b{font-size:11px}
.pfx .wmmsg{color:#9ecb9e}.pfx .wmmsg.bad{color:#ef8a8a}
.fxcard .wr{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #23252a;font-size:13px}
.fxcard .wr:first-of-type{border-top:0}
.fxcard .wr .nm{flex:1;min-width:0}.fxcard .wr label{white-space:nowrap}@media (max-width:560px){.fxcard .wr{flex-wrap:wrap}.fxcard .wr .nm{flex:1 1 100%}}
.fxcard .wr small{display:block;color:#8b8f97}
.fxcard .wr .tr{color:#e05b5b;font-weight:700}
body.ovl header{display:none}
`;
  document.head.appendChild(css);

  const gear = () => { const v = V(), D = v && v.D(); return D ? D.items.filter((x) => !x.pm) : []; };
  const byId = (id) => V().byId(id);
  const moveable = (x) => x && !x.ro && !x.pm && !x.e && x.id && /^\d+$/.test(x.id);

  function warnHTML() {
    const D = V().D(), thr = lsGet('gt.pmwarn', 18); if (!thr || thr > 21) return '';
    let h = '';
    for (const c of D.chars) {
      const its = D.items.filter((x) => x.loc === c.id && x.pm), n = its.length;
      if (n >= thr) {
        h += `<div class="fxbar warn"><span>&#9888; <b>${esc(V().CL()[c.cls] || 'Guardian')}</b> postmaster is ${n}/21. Items at the back get deleted when it is full.</span><span class="sp"></span>${its.some((x) => !x.eg) ? `<button class="g" data-act="collect" data-c="${esc(c.id)}">Collect postmaster</button>` : ''}</div>`;
        if (lsGet('gt.pmnotify', true) && !st.pmNote[c.id]) { st.pmNote[c.id] = 1; gt.notify({ title: 'Postmaster almost full', body: (V().CL()[c.cls] || 'Guardian') + ' postmaster is ' + n + '/21.' }).catch(() => {}); }
      } else st.pmNote[c.id] = 0;
    }
    return h;
  }

  function bulkHTML() {
    const n = st.sel.size;
    if (!st.bulk && !n) return st.msg ? `<div class="fxbar"><span>${esc(st.msg)}</span></div>` : '';
    const D = V().D(), CLs = V().CL();
    const tg = ((V() && V().TG) || TG).map((t) => `<button class="g" data-f="btag" data-v="${t[0]}" title="Tag ${t[0]}" style="${t[2] ? 'color:' + t[2] : ''}">${t[1]}</button>`).join('') + '<button class="g" data-f="btag" data-v="" title="Remove tags">No tag</button>';
    const mv = ['vault', ...D.chars.map((c) => c.id)].map((t) => `<button class="g" data-f="bmove" data-t="${esc(t)}">${t === 'vault' ? 'Vault' : esc(CLs[(D.chars.find((c) => c.id === t) || {}).cls] || 'Guardian')}</button>`).join('');
    return `<div class="fxbar bulk"><b>${n} selected</b><button class="g" data-f="ball" title="Select everything matching the current search">Select search results</button><span>Tag:</span>${tg}<span>Lock:</span><button class="g" data-f="block">Lock</button><button class="g" data-f="bunlock">Unlock</button><span>Move to:</span>${mv}<span class="sp"></span>${st.msg ? `<span>${esc(st.msg)}</span>` : ''}<button class="g" data-f="bdone">${n ? 'Clear' : 'Done'}</button></div>`;
  }
  function toggleSel(id) { if (st.sel.has(id)) st.sel.delete(id); else st.sel.add(id); st.msg = ''; V().render(); }
  const selItems = () => [...st.sel].map(byId).filter(Boolean);

  async function bulkAct(kind, arg) {
    const v = V(), D = v.D(), items = selItems();
    if (!items.length) { st.msg = 'Select some items first.'; v.render(); return; }
    if (kind === 'tag') {
      const o = v.TAGS(); items.forEach((x) => { if (arg) o[x.id] = arg; else delete o[x.id]; }); v.saveTAGS(o); st.msg = 'Tagged ' + items.length + '.'; v.render(); return;
    }
    if (kind === 'lock') {
      const want = arg, its = items.filter((x) => !x.ro && !x.pm && /^\d+$/.test(x.id) && !!x.lk !== want);
      if (!its.length) { st.msg = want ? 'Those are already locked.' : 'Those are already unlocked.'; v.render(); return; }
      v.act((want ? 'lock ' : 'unlock ') + its.length + ' items', () => its.forEach((o) => { o.lk = want ? 1 : 0; }), async () => { for (const x of its) await gt.itemLock({ id: x.id, state: want, char: v.charFor(x) }); }, false);
      return;
    }
    if (kind === 'move') {
      const to = arg, ch = D.chars.find((c) => c.id === to);
      const its = items.filter((x) => moveable(x) && x.loc !== to && (to === 'vault' || (ch && (x.c === 3 || x.c === undefined || x.c === ch.cls))));
      const skipped = items.length - its.length;
      if (!its.length) { st.msg = 'Nothing to move (equipped items, postmaster items and other-class armor are skipped).'; v.render(); return; }
      const snaps = its.map(v.slim);
      v.act('move ' + its.length + ' items', () => its.forEach((o) => { o.loc = to; }), () => v.pmap(snaps, (s) => gt.move({ item: s, from: s.loc, to })), true);
      st.msg = skipped ? skipped + ' skipped.' : '';
      st.sel.clear();
    }
  }

  function feedUpdate() {
    const v = V(), D = v.D(); if (!D || st.lastD === D) return; st.lastD = D;
    const key = 'gt.seen.' + (D.name || 'x'), fkey = 'gt.feed.' + (D.name || 'x');
    const ids = D.items.filter((x) => !x.pm && x.id && /^\d+$/.test(x.id)).map((x) => x.id);
    const seen = lsGet(key, null);
    let feed = lsGet(fkey, []);
    if (seen) { const s = new Set(seen); const now = Date.now(); ids.forEach((id) => { if (!s.has(id)) feed.unshift({ id, at: now }); }); }
    const have = new Set(ids);
    feed = feed.filter((f) => have.has(f.id)).slice(0, 40);
    lsSet(key, seen ? [...new Set([...seen, ...ids])].slice(-8000) : ids); lsSet(fkey, feed);
  }
  function feedHTML() {
    const D = V().D(), fkey = 'gt.feed.' + (D.name || 'x');
    const feed = lsGet(fkey, []).map((f) => byId(f.id)).filter(Boolean);
    return '';
    return `<div class="fxfeed"><h4 data-f="feedt">${st.feedOpen ? '&#9662;' : '&#9656;'} New items <small>${feed.length} since you last looked</small><span style="flex:1"></span><button class="g" data-f="feedx" style="padding:2px 8px;font-size:11px">Dismiss all</button></h4>${st.feedOpen ? `<div class="fxrow">${feed.map((x) => V().tile(x)).join('')}</div>` : ''}</div>`;
  }

  function after() {
    const box = document.getElementById('vfx'); if (!box || !V() || !V().D()) return;
    feedUpdate();
    box.innerHTML = warnHTML() + bulkHTML() + feedHTML();
    document.body.classList.toggle('fxbulk', st.bulk);
    document.querySelectorAll('[data-f=bulk]').forEach((b) => b.classList.toggle('on', st.bulk || st.sel.size > 0));
  }

  function infusionHTML(x) {
    const v = V(), D = v.D(), all = gear().filter((o) => o.id !== x.id && o.b === x.b && /^\d+$/.test(o.id));
    const ok = (o) => (x.fc && o.fc ? x.fc === o.fc : ((o.c === x.c) || o.c === 3 || x.c === 3));
    const fuelMode = st.infMode === 'fuel';
    const list = all.filter(ok).filter((o) => fuelMode ? (o.p || 0) < (x.p || 0) : (o.p || 0) > (x.p || 0))
      .sort((a, b) => fuelMode ? (b.p || 0) - (a.p || 0) : (b.p || 0) - (a.p || 0)).slice(0, 10);
    const where = (o) => o.loc === 'vault' ? 'Vault' : (v.CL()[(D.chars.find((c) => c.id === o.loc) || {}).cls] || 'Character') + (o.e ? ' (equipped)' : '');
    const rows = list.map((o) => {
      const d = (o.p || 0) - (x.p || 0);
      return `<div class="infrow">${v.tile(o)}<div class="nm"><b>${esc(o.n)}</b><small>${esc(o.t || '')} &middot; ${esc(where(o))}${o.r === 'Exotic' ? ' &middot; exotic' : ''}</small></div><span class="df">${d > 0 ? '+' : ''}${d}</span>${moveable(o) ? `<button class="g" data-f="infmove" data-id="${esc(o.id)}" title="Bring it next to ${esc(x.n)} so you can infuse in game">Move here</button>` : ''}</div>`;
    }).join('');
    return `<div class="pfp"><h5>Infusion finder</h5><div class="pfb" style="margin-bottom:6px"><button class="g${fuelMode ? '' : ' on'}" data-f="infmode" data-v="target">Raise this item</button><button class="g${fuelMode ? ' on' : ''}" data-f="infmode" data-v="fuel">Use this as fuel</button></div>${rows || `<span class="mute">${fuelMode ? 'Nothing lower than this to raise.' : 'Nothing in your inventory or vault has higher power than this.'}</span>`}<p class="mute" style="margin:6px 0 0">Bungie does not let apps press the infuse button. Move the fuel next to the item, then infuse in game.</p></div>`;
  }

  function perkCols(x) {
    const v = V(), d = v.det(x.id); if (!d || !d.groups) return [];
    const ps = v.psel();
    const out = [];
    d.groups.forEach((gr, gi) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col, ci) => {
      const k = gi + '-' + ci, on = col.find((p) => p.on) || col[0], si = ps[k] !== undefined ? ps[k] : col.indexOf(on), p = col[si] || on;
      if (p && p.h) out.push({ k, p, opts: col.length });
    }); });
    return out;
  }
  function makerHTML(x) {
    const cols = perkCols(x), w = st.wm[x.id] || (st.wm[x.id] = { chk: null, note: '', tag: '' });
    if (!cols.length) return '<div class="pfp"><h5>Wish list maker</h5><span class="mute">Open the item first so its perks load.</span></div>';
    if (!w.chk) { const n = cols.length; w.chk = cols.map((c, i) => (n >= 5 ? i === n - 3 || i === n - 2 : n >= 3 ? i >= n - 2 : true)); }
    const mine = ((st.mine && st.mine[x.h]) || []).length;
    return `<div class="pfp"><h5>Wish list maker</h5><p class="mute" style="margin:0 0 6px">Tick the perks that make this roll. Click a perk in the columns below to try another option, then add it. It goes in "My wish list" and shows a thumbs up right away.</p>
${cols.map((c, i) => `<label class="wmc"><input type="checkbox" data-f="wmchk" data-i="${i}"${w.chk[i] ? ' checked' : ''}> <span>${esc(c.p.n)}</span></label>`).join('')}
<input type="text" id="fxnote" maxlength="200" placeholder="Note (optional), for example PvE god roll" value="${esc(w.note)}">
<div class="pfb" style="margin-top:6px"><select id="fxtag" style="width:auto"><option value="">No tag</option><option value="pve"${w.tag === 'pve' ? ' selected' : ''}>PvE</option><option value="pvp"${w.tag === 'pvp' ? ' selected' : ''}>PvP</option><option value="pve,pvp"${w.tag === 'pve,pvp' ? ' selected' : ''}>PvE + PvP</option></select>
<button class="b" data-f="wmadd">&#128077; Add as wish list roll</button><button class="g" data-f="wmtrash">&#128078; Add as trash roll</button></div>
${mine ? `<div class="mute" style="margin-top:4px">You have ${mine} roll${mine === 1 ? '' : 's'} saved for this weapon. Manage them in Settings.</div>` : ''}${st.wmMsg ? `<div class="wmmsg${/^Could not|^Pick/.test(st.wmMsg) ? ' bad' : ''}">${esc(st.wmMsg)}</div>` : ''}</div>`;
  }
  async function wmAdd(x, trash) {
    const v = V(), cols = perkCols(x), w = st.wm[x.id]; if (!w || !w.chk) return;
    const perks = cols.filter((c, i) => w.chk[i]).map((c) => c.p.h);
    try {
      const o = await gt.wlAddRoll({ h: x.h, perks, note: w.note || '', tags: w.tag || '', trash: !!trash, name: x.n });
      st.wmMsg = trash ? 'Saved as a trash roll.' : 'Saved to ' + (window.__gtWlName ? window.__gtWlName() : 'My wish list') + '.';
      st.mine = (await gt.wlMine()).rolls; v.wlReload(); void o; window.dispatchEvent(new Event('gtwl'));
    } catch (er) { st.wmMsg = 'Could not save: ' + String((er && er.message) || er).replace(/^Error invoking remote method '[^']*': (Error: )?/, ''); }
    v.pop();
  }

  function pop(x) {
    if (!x || x.ro || x.pm || !x.id || !/^\d+$/.test(x.id)) return '';
    const v = V(), isW = v.WEAPON().has(x.b), open = st.inf === x.id, mk = st.wmOpen === x.id;
    let h = `<div class="pfx"><div class="pfb"><button class="g${open ? ' on' : ''}" data-f="inf" data-id="${esc(x.id)}">Infusion finder</button>${isW ? `<button class="g${mk ? ' on' : ''}" data-f="wm" data-id="${esc(x.id)}">Wish list maker</button>` : ''}</div>`;
    if (open) h += infusionHTML(x);
    if (mk && isW) h += makerHTML(x);
    return h + '</div>';
  }

  function onClick(e) {
    const v = V(); if (!v || !v.D()) return false;
    const vt = e.target.closest('.vt');
    if (vt && !e.target.closest('.pfx') && (e.ctrlKey || e.metaKey || e.shiftKey || st.bulk)) {
      const o = byId(vt.dataset.id); if (o && !o.ro) { toggleSel(vt.dataset.id); return true; }
    }
    const f = e.target.closest('[data-f]'); if (!f) return false;
    const a = f.dataset.f, x = v.sel() ? byId(v.sel()) : null;
    if (a === 'feedx' || a === 'feedt') {
      if (a === 'feedx') { const D = v.D(); lsSet('gt.feed.' + (D.name || 'x'), []); } else st.feedOpen = !st.feedOpen;
      e.stopPropagation(); v.render(); return true;
    }
    if (a === 'bulk') { st.bulk = !st.bulk; v.render(); return true; }
    if (a === 'bdone') { st.sel.clear(); st.bulk = false; st.msg = ''; v.render(); return true; }
    if (a === 'ball') { if (!v.q()) { st.msg = 'Type a search first, then select the results.'; } else { gear().filter((o) => v.match(o) && !o.ro).forEach((o) => st.sel.add(o.id)); st.msg = ''; } v.render(); return true; }
    if (a === 'btag') { bulkAct('tag', f.dataset.v); return true; }
    if (a === 'block') { bulkAct('lock', true); return true; }
    if (a === 'bunlock') { bulkAct('lock', false); return true; }
    if (a === 'bmove') { bulkAct('move', f.dataset.t); return true; }
    if (a === 'inf') { st.inf = st.inf === f.dataset.id ? null : f.dataset.id; v.pop(); return true; }
    if (a === 'infmode') { st.infMode = f.dataset.v; v.pop(); return true; }
    if (a === 'infmove' && x) {
      const o = byId(f.dataset.id); if (!o) return true;
      const to = x.loc === 'vault' ? (v.D().chars.find((c) => c.cls === o.c || o.c === 3 || o.c === undefined) || v.D().chars[0]).id : x.loc;
      if (!moveable(o)) { v.PMSG('That item is equipped or in the postmaster, so it cannot be moved.'); return true; }
      if (o.loc === to) { v.PMSG('Already there.'); return true; }
      const s = v.slim(o), keep = x.id; Promise.resolve(v.act('move ' + o.n, () => { o.loc = to; }, () => gt.move({ item: s, from: s.loc, to }), true)).then(() => { if (st.inf === keep) v.open(keep); }); return true;
    }
    if (a === 'wm') { st.wmOpen = st.wmOpen === f.dataset.id ? null : f.dataset.id; st.wmMsg = ''; gt.wlMine().then((m) => { st.mine = m.rolls; v.pop(); }).catch(() => {}); v.pop(); return true; }
    if (a === 'wmchk') { const w = st.wm[x && x.id]; if (w && w.chk) { w.chk[+f.dataset.i] = f.checked; } return true; }
    if (a === 'wmadd' && x) { wmAdd(x, false); return true; }
    if (a === 'wmtrash' && x) { wmAdd(x, true); return true; }
    return false;
  }
  document.addEventListener('input', (e) => {
    const v = V(); if (!v || !v.sel()) return;
    const w = st.wm[v.sel()]; if (!w) return;
    if (e.target.id === 'fxnote') w.note = e.target.value; else if (e.target.id === 'fxtag') w.tag = e.target.value;
  });
  document.addEventListener('change', (e) => {
    const v = V(); if (!v) return;
    if (e.target.dataset && e.target.dataset.f === 'wmchk') { const w = st.wm[v.sel()]; if (w && w.chk) w.chk[+e.target.dataset.i] = e.target.checked; }
    if (e.target.id === 'fxtag') { const w = st.wm[v.sel()]; if (w) w.tag = e.target.value; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && st.sel.size && V() && !V().sel()) { st.sel.clear(); st.bulk = false; V().render(); }
  });

  window.__gtf = { isSel: (id) => st.sel.has(id), onClick, pop, after, newCount: () => { const D = V() && V().D(); return D ? lsGet('gt.feed.' + (D.name || 'x'), []).length : 0; } };
  setTimeout(() => { try { if (V() && V().D()) V().render(); } catch (e) {   } }, 0);

  const setEl = document.getElementById('settings');
  async function setOverlay(on) { try { st.ovl = !!(await gt.overlay({ on })); document.body.classList.toggle('ovl', st.ovl); } catch (er) {   } drawFx(); }
  function mineRows() {
    const rolls = st.mine || {}, v = V(), pn = (v && v.pn()) || {}, D = v && v.D();
    const rows = [];
    Object.keys(rolls).forEach((h) => rolls[h].forEach((r, i) => {
      const own = D && D.items.find((o) => String(o.h) === h);
      const name = r[4] || (own && own.n) || (h === '*' ? 'Any weapon' : 'Item ' + h);
      rows.push(`<div class="wr"><div class="nm"><b>${r[2] ? '<span class="tr">&#128078;</span> ' : '&#128077; '}${esc(name)}</b><small>${esc(r[0].map((p) => pn[p] || '#' + p).join(', '))}${r[1] ? ' &middot; ' + esc(r[1]) : ''}${r[3] ? ' &middot; ' + esc(r[3]) : ''}</small></div><button class="g" data-fs="delroll" data-h="${esc(h)}" data-i="${i}">Remove</button></div>`);
    }));
    return rows.join('') || '<p class="mute">No rolls yet. Open a weapon in the vault and use <b>Wish list maker</b>.</p>';
  }
  function fxCard() {
    const thr = lsGet('gt.pmwarn', 18), fm = st.farm;
    const rt = (() => { const d = new Date(); d.setUTCHours(17, 0, 0, 0); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); })();
    let gs = {}; try { gs = JSON.parse(localStorage.getItem('gt_settings') || '{}') || {}; } catch (er) {   }
    const fsp = +gs.farmspaces || 3;
    const rem = (k, title, desc) => `<div class="wr"><div class="nm"><b>${title}</b><small>${desc}</small></div><label class="tgl"><input type="checkbox" data-fs="rem" data-k="${k}"${lsGet('gt.rem.' + k, false) ? ' checked' : ''}><i></i></label></div>`;
    return `<div class="card fxcard" id="gtfx"><h2>Reminders &amp; farming</h2>
<div class="thh">Farming</div>
<div class="wr"><div class="nm"><b>Farming mode</b><small>${fm.on ? esc(fm.last || 'Watching…') + ' &middot; ' + fm.moved + ' moved' : 'Every 20 seconds, moves unequipped, unlocked weapons and armor to the vault so your inventory never fills. Also on the Farming button in Inventory.'}</small></div><button class="${fm.on ? 'g' : 'b'}" data-fs="farm">${fm.on ? 'Stop' : 'Start'}</button></div>
<div class="wr"><div class="nm"><b>Empty spaces to keep</b><small>Farming mode keeps this many slots free in each slot on every character.</small></div><select data-sk="farmspaces" data-num="1" style="width:auto;flex:none;min-width:130px">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}"${n === fsp ? ' selected' : ''}>${n} space${n > 1 ? 's' : ''}</option>`).join('')}</select></div>
<div class="wr"><div class="nm"><b>Postmaster warning</b><small>A banner in Inventory when a postmaster reaches this many items (0 turns it off).</small></div><input type="number" min="0" max="21" value="${thr}" data-fs="pmthr" style="width:64px"><label class="wr" style="border:0;padding:0"><input type="checkbox" data-fs="pmnot"${lsGet('gt.pmnotify', false) ? ' checked' : ''}> Desktop alert</label></div>
<div class="thh">New drops</div>
<div class="wr"><div class="nm"><b>New drop alerts</b><small>While you are in the game, Pathfinder checks Bungie every 10 seconds and pops up each new weapon as God roll, Keeper, Not a keeper or Not yet rated (plus a Windows notification when the game is in front). Bungie's API only; nothing touches the game.</small></div><label class="tgl"><input type="checkbox" data-sk="dropalert"${gs.dropalert !== false ? ' checked' : ''}><i></i></label></div>
${window.gt && window.gt.dropShow && !document.documentElement.classList.contains('gtweb') ? `<div class="wr"><div class="nm"><b>Show new drops over the game</b><small>A small card in the bottom-right corner for a few seconds while the game is in front. Works with windowed and borderless games; in exclusive fullscreen only the Windows notification can show. It is a normal window of this app and never touches the game.</small></div><label class="tgl"><input type="checkbox" data-sk="dropover"${gs.dropover !== false ? ' checked' : ''}><i></i></label></div>` : ''}
${window.__gtRules ? `<div class="thh">Rules for new drops</div><div id="gtrules">${window.__gtRules.html()}</div>` : ''}
<div class="thh">Reminders <span class="mute" style="text-transform:none;letter-spacing:0;font-weight:400">all off until you turn them on</span></div>
${rem('w', 'Weekly reset', 'When the weekly reset happens (Tuesdays ' + rt + '), with this week\'s featured raid and dungeon.')}
${rem('w1', 'Weekly reset in 1 hour', 'An hour before the weekly reset, to finish weekly challenges and pinnacles.')}
${rem('d', 'Daily reset', 'At every daily reset (' + rt + ').')}
${rem('x', 'X&ucirc;r', 'When X&ucirc;r arrives on Friday.')}
${rem('v', 'Vault almost full', 'When your vault has fewer than 25 free spaces (checked when Inventory loads).')}
${rem('m', 'Bungie maintenance', 'When Bungie posts maintenance or downtime for Destiny 2.')}
</div>
<div class="card fxcard" id="gtfx4"><h2>Backup</h2><p class="mute">Saves your loadouts, tags, notes, searches, settings, Shopping list and wish list rolls to a file you can restore anywhere. Your Bungie sign-in isn't included.</p>
<p><button class="b" data-fs="bkexp">Save a backup…</button> <button class="g" data-fs="bkimp">Restore from a backup…</button> <span class="mute">${esc(st.bkMsg || '')}</span></p>
<div class="thh">Start over</div>
<p><button class="g" data-sa="reset">Reset all settings</button> <span class="mute">Puts the look, item, inventory, wish list, drop alert, farming space and shortcut settings back to their defaults. Your accounts, tags, notes, loadouts, wish lists, reminders and tab order stay.</span></p></div>
<div class="fxsub" id="gtfx2"><div class="thh">${esc((window.__gtWlName ? window.__gtWlName() : 'My wish list'))}</div><p class="mute">Your own rolls, kept with your other lists. To add one, open a weapon in Inventory and press <b>Wish list maker</b> at the bottom of its pop-up, then pick the perks you want. They work like any other list: a thumbs up in the vault and on the perks.</p>${mineRows()}<p style="margin-top:8px"><button class="g" data-fs="copy">Copy as DIM wish list</button> <button class="g" data-fs="wipe">Remove all my rolls</button> <span class="mute">${esc(st.mineMsg)}</span></p></div>`;
  }
  function drawFx() {
    if (!setEl) return;
    setEl.querySelectorAll('#gtfx, #gtfx2, #gtfx3, #gtfx4').forEach((n) => n.remove());
    const tmp = document.createElement('div'); tmp.innerHTML = fxCard();
    const mine = tmp.querySelector('#gtfx2'), wlc = [...setEl.querySelectorAll('.card')].find((c) => /^Wish lists$/i.test(((c.querySelector('h2') || {}).textContent || '').trim()));
    if (mine) { if (wlc) wlc.appendChild(mine); else { const c = document.createElement('div'); c.className = 'card fxcard'; c.innerHTML = '<h2>' + (window.__gtWlName ? window.__gtWlName() : 'My wish list') + '</h2>'; c.appendChild(mine); setEl.appendChild(c); } }
    while (tmp.firstChild) setEl.appendChild(tmp.firstChild);
  }
  if (setEl) {
    new MutationObserver(() => { if (!setEl.querySelector('#gtfx')) { drawFx(); } }).observe(setEl, { childList: true });
    setEl.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-fs]'); if (!b) return;
      if (b.matches('input')) return;
      const a = b.dataset.fs;
      try {
        if (a === 'farm') { const r = await gt.farmSet({ on: !st.farm.on }); st.farm = r; }
        else if (a === 'ovl') { await setOverlay(!st.ovl); return; }
        else if (a === 'delroll') { await gt.wlDelRoll({ h: +b.dataset.h, i: +b.dataset.i }); st.mine = (await gt.wlMine()).rolls; V() && V().wlReload(); window.dispatchEvent(new Event('gtwl')); }
        else if (a === 'wipe') { if (!confirm('Remove every roll in ' + (window.__gtWlName ? window.__gtWlName() : 'My wish list') + '?')) return; for (const h of Object.keys(st.mine || {})) { while ((st.mine[h] || []).length) { await gt.wlDelRoll({ h: +h, i: 0 }); st.mine = (await gt.wlMine()).rolls; } } V() && V().wlReload(); window.dispatchEvent(new Event('gtwl')); }
        else if (a === 'bkexp') {
          const ls = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^gt[._]/.test(k)) ls[k] = localStorage.getItem(k); } } catch (er) {   }
          const r = await gt.bkExport({ ls }); st.bkMsg = r && r.ok ? 'Saved ' + r.file + '.' : '';
        }
        else if (a === 'bkimp') {
          const r = await gt.bkImport(); if (!r || !r.ok) return;
          if (!(await (window.gtAsk || ((m) => Promise.resolve(confirm(m))))('Restore this backup? Your current loadouts, tags, notes and settings are replaced by the ones in the file.'))) return;
          try { Object.keys(r.ls).forEach((k) => localStorage.setItem(k, r.ls[k])); } catch (er) { st.bkMsg = 'Could not write the restored data.'; drawFx(); return; }
          location.reload(); return;
        }
        else if (a === 'copy') { const t = await gt.wlExport({ id: 'mine' }); await gt.writeClipboard(t); st.mineMsg = 'Copied. Paste it into a .txt file or DIM.'; }
      } catch (er) { st.mineMsg = String((er && er.message) || er).replace(/^Error invoking remote method '[^']*': (Error: )?/, ''); if (/^bk/.test(a)) st.bkMsg = st.mineMsg; if (a === 'farm') st.farm = { ...st.farm, last: st.mineMsg }; }
      drawFx();
    });
    setEl.addEventListener('change', (e) => {
      const b = e.target.closest('[data-fs]'); if (!b) return;
      if (b.dataset.fs === 'pmthr') lsSet('gt.pmwarn', Math.max(0, Math.min(21, parseInt(e.target.value, 10) || 0)));
      if (b.dataset.fs === 'pmnot') lsSet('gt.pmnotify', e.target.checked);
      if (b.dataset.fs === 'rem' && /^(w|w1|d|x|v|m)$/.test(b.dataset.k)) lsSet('gt.rem.' + b.dataset.k, e.target.checked);
      if (V() && V().D()) V().render();
    });
    const remTick = async () => {
      if (typeof lastReset !== 'function') return;
      const now = Date.now(), w = lastReset(true), d = lastReset(false), x = w + 3 * 864e5;
      if (!lsGet('gt.rem.lx', 0)) lsSet('gt.rem.lx', now >= x ? x : x - 7 * 864e5);
      const once = async (key, at, on, title, body) => {
        const last = lsGet(key, 0);
        if (!last) { lsSet(key, at); return; }
        if (last >= at) return;
        lsSet(key, at);
        if (!on || now - at > 12 * 3600e3) return;
        let b = body; if (typeof b === 'function') { try { b = await b(); } catch (er) { b = ''; } }
        gt.notify({ title, body: String(b || ' ').slice(0, 190) }).catch(() => {});
      };
      await once('gt.rem.lw', w, lsGet('gt.rem.w', false), 'Weekly reset', async () => { const r = await gt.actRot({}); const f = ((r && r.feat) || []).map((q) => q.n).slice(0, 3); return f.length ? 'Featured this week: ' + f.join(', ') : 'New weekly rotations are live.'; });
      if (now >= x) await once('gt.rem.lx', x, lsGet('gt.rem.x', false), 'Xûr has arrived', 'Open Activity > Xûr to see what he is selling this week.');
      if (d !== w) await once('gt.rem.ld', d, lsGet('gt.rem.d', false), 'Daily reset', 'New daily rotations are live.');
      const nw = w + 7 * 864e5, h1 = nw - 3600e3;
      if (now >= h1 && now < nw) await once('gt.rem.lw1', h1, lsGet('gt.rem.w1', false), 'Weekly reset in 1 hour', 'Last chance for this week\'s challenges and pinnacles.');
      if (lsGet('gt.rem.v', false) && V() && V().D()) {
        const D = V().D(), n = (D.items || []).filter((o) => o.loc === 'vault').length;
        if (n >= 1275 && Date.now() - lsGet('gt.rem.lv', 0) > 12 * 3600e3) { lsSet('gt.rem.lv', Date.now()); gt.notify({ title: 'Vault almost full', body: n + ' of 1,300 spaces used. Vault cleanup in Inventory shows what you could dismantle.' }).catch(() => {}); }
      }
      if (lsGet('gt.rem.m', false) && gt.bungieStatus && now - lsGet('gt.rem.lmc', 0) > 15 * 60e3) {
        lsSet('gt.rem.lmc', now);
        try {
          const j = await gt.bungieStatus(), ev = ((j && j.events) || []).filter((q) => q && q.title && Array.isArray(q.rows) && q.rows.length);
          const seen = lsGet('gt.rem.lm', []), fresh = ev.filter((q) => !seen.includes(String(q.title).slice(0, 80)));
          if (!lsGet('gt.rem.lm0', false)) { lsSet('gt.rem.lm0', true); lsSet('gt.rem.lm', ev.map((q) => String(q.title).slice(0, 80)).slice(-40)); }
          else if (fresh.length) { lsSet('gt.rem.lm', [...seen, ...fresh.map((q) => String(q.title).slice(0, 80))].slice(-40)); const r0 = fresh[0].rows[0] || {}; gt.notify({ title: 'Bungie maintenance: ' + String(fresh[0].title).slice(0, 60), body: ((r0.time ? r0.time + ': ' : '') + ((r0.items || [])[0] || 'Bungie posted a maintenance update.')).slice(0, 190) }).catch(() => {}); }
        } catch (er) {   }
      }
    };
    setTimeout(remTick, 20000); setInterval(remTick, 60000);
    gt.onFarm((m) => { st.farm = m; drawFx(); });
    gt.farmGet().then((m) => { st.farm = m; drawFx(); }).catch(() => {});
    const mineLoad = () => gt.wlMine().then((m) => { st.mine = m.rolls; drawFx(); }).catch(() => {});
    if (window.__gtAfterVault) window.__gtAfterVault(mineLoad); else setTimeout(mineLoad, 3000);
    drawFx();
  }
})();
