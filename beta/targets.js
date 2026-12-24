(() => {
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  if (!nav || !vsec) return;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const gt = () => window.gt;
  const V = () => window.__gtv || {};
  const img = (p) => { p = String(p || ''); return /^\/[\w./%-]*$/.test(p) ? 'https://www.bungie.net' + p : ''; };
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {   } };
  const uid = () => 't' + Math.random().toString(36).slice(2, 10);
  const STAT = ['Weapons', 'Health', 'Class', 'Grenade', 'Super', 'Melee'];
  const CLS = ['Titan', 'Hunter', 'Warlock'];
  const DEF = 'My list';
  const clean = (er) => String((er && er.message) || er).replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
  const freshArmor = () => ({ mode: 'any', gk: '', gq: '', ek: '', eq: '', cls: -1, min: [0, 0, 0, 0, 0, 0], tot: 0, sl: [], nm: '' });

  let T = [];
  let L = null, LERR = '';
  let seen = lsGet('gt.tf.seen', {});
  let order = lsGet('gt.sl.lists', []);
  if (!Array.isArray(order)) order = [];
  let ver = 0, loaded = false;
  const SLOTS = [[3448274439, 'Helmet'], [3551918588, 'Gauntlets'], [14239492, 'Chest'], [20886954, 'Legs'], [1585787867, 'Class item']];
  const slotName = (h) => (SLOTS.find((q) => q[0] === h) || [0, 'Armor'])[1];
  const st = { list: lsGet('gt.sl.cur', ''), add: '', q: '', type: '', pick: null, perks: null, sel: [], armor: freshArmor(), msg: '', open: {}, newl: false, ren: false, dell: '' };

  const lsOf = (t) => t.ls || DEF;
  function listsRaw() {
    const out = order.filter((n) => typeof n === 'string' && n);
    T.forEach((t) => { if (!out.includes(lsOf(t))) out.push(lsOf(t)); });
    return out;
  }
  const lists = () => { const out = listsRaw(); return out.length ? out : [DEF]; };
  const saveOrder = (a) => { order = a.slice(0, 40); lsSet('gt.sl.lists', order); };
  const curList = () => { const a = lists(); return a.includes(st.list) ? st.list : ''; };
  const addTo = () => curList() || lists()[0];
  const setCur = (n) => { st.list = n; lsSet('gt.sl.cur', n); };
  const cleanName = (v) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 40);

  const isW = (x) => V().WEAPON && V().WEAPON().has(x.b);
  const isA = (x) => V().ARMOR && V().ARMOR().has(x.b);
  function matches(t, x) {
    if (!t || t.on === false || !x) return false;
    if (t.k === 'w') {
      if (!isW(x) || String(x.n).toLowerCase() !== String(t.name).toLowerCase()) return false;
      if (!t.cols || !t.cols.length) return true;
      if (!x.pk) return false;
      const P = new Set(x.pk);
      return t.cols.every((alts) => alts.some((h) => P.has(h)));
    }
    if (!isA(x) || !x.st) return false;
    if (t.hs && t.hs.length && !(t._hs instanceof Set ? t._hs : (t._hs = new Set(t.hs))).has(x.h)) return false;
    if (t.cls >= 0 && x.c !== t.cls && x.c !== 3) return false;
    if (t.sl && t.sl.length && !t.sl.includes(x.b)) return false;
    for (let i = 0; i < 6; i++) if ((t.min[i] || 0) > (x.st[i] || 0)) return false;
    if (t.tot && x.st.reduce((a, b) => a + b, 0) < t.tot) return false;
    return true;
  }
  let hc = new WeakMap(), hcv = -1;
  function hit(x) {
    if (!T.length) return null;
    if (hcv !== ver) { hc = new WeakMap(); hcv = ver; }
    if (hc.has(x)) return hc.get(x);
    let r = null;
    for (const t of T) {
      if (!matches(t, x)) continue;
      r = r || { name: [], perks: new Set(), ids: [] };
      r.name.push(t.name); r.ids.push(t.id);
      if (t.k === 'w' && x.pk) { const P = new Set(x.pk); (t.cols || []).forEach((alts) => alts.forEach((h) => { if (P.has(h)) r.perks.add(h); })); }
    }
    if (r) r.name = [...new Set(r.name)].join(' / ');
    hc.set(x, r); return r;
  }
  const hitBy = (x, id) => T.some((t) => t.id.toLowerCase() === id && matches(t, x));
  const items = () => { const d = V().D && V().D(); return (d && d.items) || []; };
  const hitsOf = (t) => items().filter((x) => matches(t, x));
  const plain = (t, n) => t.k === 'w' && !(t.cols || []).length && String(t.name).toLowerCase() === n;
  const star = (w) => {
    const n = String(w.n || '').toLowerCase(); if (!n || !loaded) return false;
    if (T.some((t) => plain(t, n))) { T = T.filter((t) => !plain(t, n)); persist().then(() => draw()); } else addItem({ id: uid(), k: 'w', name: String(w.n).slice(0, 80), i: String(w.i || ''), on: true, at: Date.now(), note: '', cols: [], cn: [] });
    return true;
  };
  window.__gtt = { get ver() { return ver; }, hit, hitBy, count: () => T.length, star, names: () => new Set(T.filter((t) => t.k === 'w' && t.on !== false).map((t) => String(t.name).toLowerCase())) };

  const bump = () => { ver++; if (window.__gtRender) window.__gtRender(); };
  async function persist() {
    try { T = await gt().tfSet({ t: T }); st.msg = ''; window.dispatchEvent(new Event('gttf')); } catch (e) { st.msg = clean(e); }
    bump(); draw();
  }
  async function load() {
    try { T = (await gt().tfGet()) || []; } catch (e) { T = []; }
    T.forEach((t) => { t.id = String(t.id).toLowerCase(); });
    loaded = true; bump(); draw();
  }

  window.addEventListener('gtsynced', (e) => { if (e.detail.includes('gt.sl.lists')) order = lsGet('gt.sl.lists', []); if (e.detail.includes('shop')) load(); else if (e.detail.includes('gt.sl.lists')) draw(); });

  const s = document.createElement('section'); s.id = 'targets'; s.className = 'gdark'; vsec.parentNode.appendChild(s);
  const b = document.createElement('button'); b.textContent = 'Shopping'; b.dataset.t = 'targets';
  const anchor = nav.querySelector('[data-t=activity]') || nav.querySelector('[data-t=triumphs]'); nav.insertBefore(b, anchor ? anchor.nextSibling : null);
  const css = document.createElement('style');
  css.textContent = `
:root[data-gsec="targets"] main > #targets{max-width:none!important;margin:0!important;zoom:1!important;padding:0 12px}
#targets .tbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 0 4px}
#targets .tbar h2{margin:0 12px 0 0;font-size:14px;letter-spacing:0;text-transform:none;color:#cfd2d8;font-weight:600}
#targets button.tb{border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn,#202226);padding:6px 14px;cursor:pointer;letter-spacing:0;font-size:12px;text-transform:none}
#targets button.tb:hover{border-color:#8fb3d9;color:#fff}
#targets button.tb.pri{background:var(--g-accent2,#2b4a6b);border-color:#8fb3d9;color:var(--g-on-accent,#fff)}
#targets button.tb.sm{padding:3px 9px;letter-spacing:0;text-transform:none}
#targets button.tb.bad{border-color:#8a3b3b;color:#f0b3b3}
#targets button.tb:disabled{opacity:.45;cursor:default}
#targets input,#targets select{background:var(--g-inp,#0f1114);color:#e6e7ea;border:1px solid #3a3d43;padding:6px 9px;font:inherit;font-size:13px;border-radius:2px}
#targets #tfq,#targets #tfg,#targets #tfe,#targets #tfn,#targets #tfan{width:380px;max-width:100%;box-sizing:border-box}
#targets #tfc,#targets #tft,#targets #tfec{width:auto}
#targets .lbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 0 10px;border-bottom:1px solid var(--g-line,#2b2e33);margin-bottom:12px}
#targets button.lchip{display:inline-flex;gap:7px;align-items:center;border:1px solid #3a3d43;background:var(--g-btn,#202226);color:#cfd2d8;border-radius:16px;padding:5px 13px;cursor:pointer;font:inherit;font-size:13px;letter-spacing:0;text-transform:none}
#targets button.lchip:hover{border-color:#8fb3d9;color:#fff}
#targets button.lchip.on{border-color:#8fb3d9;background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff)}
#targets button.lchip i{font-style:normal;font-size:11.5px;color:#9fd3a8}
#targets button.lchip.on i{color:#cfe9d4}
#targets #tfln{width:200px}
#targets .tpn{background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:3px;padding:12px 14px;margin:0 0 12px}
#targets .tpn h3{margin:0 0 8px;font-size:13px;letter-spacing:0;text-transform:none;color:#cfd2d8}
#targets .lhd{display:flex;align-items:baseline;gap:10px;margin:16px 0 8px}
#targets .lhd h3{margin:0;font-size:13px;letter-spacing:0;text-transform:none;color:#cfd2d8}
#targets .lhd span{color:var(--mute,#9aa0a8);font-size:12.5px}
#targets .mute,#targets .note{color:var(--mute,#9aa0a8);font-size:12px}
#targets .msg{padding:22px;text-align:center;color:var(--mute,#9aa0a8)}
#targets .err{color:#e8a0a0;font-size:13px;margin:6px 0}
#targets .tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(400px,100%),1fr));gap:10px}
#targets .tcard{background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:3px;padding:12px 14px;min-width:0}
#targets .tcard.hit{border-color:#2f6b3a}
#targets .tcard.off{opacity:.55}
#targets .tth{display:flex;gap:10px;align-items:center}
#targets .tth img{width:48px;height:48px;border:1px solid #3a3d43;background:#0d0f12;object-fit:contain;flex:none}
#targets .tth>div:nth-child(2){flex:1;min-width:0}
#targets .tth b{color:#fff;font-weight:600;display:block;overflow:hidden;text-overflow:ellipsis}
#targets .tth small{color:var(--mute,#9aa0a8);display:block;font-size:12px}
#targets .stt{display:inline-block;border-radius:9px;padding:1px 9px;font-size:12px;white-space:nowrap}
#targets .stt.got{background:#18301d;border:1px solid #2f6b3a;color:#9fd3a8}
#targets .stt.look{border:1px solid #3a3d43;color:#9aa0a8}
#targets .tact{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:9px}
#targets .tact select{padding:3px 6px;font-size:12px}
#targets .crit{margin:8px 0 0;font-size:12.5px;color:#cfd2d8;line-height:1.5}
#targets .crit span{display:inline-block;border:1px solid #3a3d43;border-radius:9px;padding:1px 8px;margin:2px 4px 0 0;color:#b9bec6}
#targets .tnote{margin:6px 0 0;font-size:12.5px;color:#b9bec6;font-style:italic}
#targets .thits{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
#targets .thits .ht{position:relative;width:46px;height:46px;border:1px solid #3a3d43;background:#0d0f12;cursor:pointer}
#targets .thits .ht img{width:100%;height:100%;object-fit:cover;display:block}
#targets .thits .ht i{position:absolute;right:1px;bottom:0;font-size:10px;font-style:normal;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}
#targets .thits .ht.new{outline:2px solid #e0b64a}
#targets .plist{max-height:52vh;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(290px,100%),1fr));gap:8px;margin-top:10px}
#targets .pit,:root #targets button.pit{display:flex;gap:12px;align-items:center;padding:8px 10px!important;border:1px solid #2b2e33;background:#14161a;cursor:pointer;border-radius:6px!important;text-align:left;color:#e6e7ea;font:inherit;font-size:15px!important;letter-spacing:0!important;text-transform:none!important;height:auto!important;min-height:72px}
#targets .pit:hover{border-color:#8fb3d9}
#targets .pit.on{border-color:#4caf50;background:#18301d}
#targets .pit img{width:56px;height:56px;object-fit:contain;flex:none;background:#0d0f12;border-radius:4px}
#targets .pit span{min-width:0;line-height:1.25;font-weight:600}
#targets .pit small{color:var(--mute,#9aa0a8);display:block;font-size:12.5px;font-weight:400;margin-top:3px}
#targets .tfcols{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start;margin-top:8px}
#targets .tfcol{flex:1 1 200px;min-width:180px;max-width:300px}
#targets .tfcol h4{margin:0 0 6px;font-size:11px;letter-spacing:0;text-transform:none;color:var(--mute,#9aa0a8);font-weight:600}
#targets .tperk,:root #targets button.tperk{display:flex;gap:9px;align-items:center;width:100%;padding:6px 8px!important;margin:0 0 5px;border:1px solid #2b2e33;background:#14161a;cursor:pointer;border-radius:6px!important;color:#cfd2d8;font:inherit;font-size:14px!important;letter-spacing:0!important;text-transform:none!important;height:auto!important;text-align:left}
#targets .tperk img{width:38px;height:38px;border-radius:50%;background:#0d0f12;flex:none}
#targets .tperk:hover{border-color:#8fb3d9}
#targets .tperk.on{border-color:#4caf50;background:#18301d;color:#fff}
#targets .trow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}
#targets .tslots .tperk{width:auto;margin:0}
#targets .amode{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 10px}
#targets .tstats{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:8px}
#targets .tstats label{display:flex;flex-direction:column;gap:3px;font-size:11px;letter-spacing:0;text-transform:none;color:var(--mute,#9aa0a8)}
#targets .tstats input{width:100%;box-sizing:border-box}
#targets .confirm{border:1px solid #8a3b3b;background:#2a1717;border-radius:3px;padding:9px 12px;margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:13px}
#tftoast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9998;background:#1b3a22;border:1px solid #4caf50;color:#fff;padding:10px 16px;border-radius:4px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5);max-width:80vw;font-size:14px}
#tftoast[hidden]{display:none}
`;
  document.head.appendChild(css);

  const kindOf = (t) => (t.k === 'w' ? 'Weapon' : /^exo:/.test(t.src || '') ? 'Exotic armor' : t.src === 'any' ? 'Any armor' : 'Armor · ' + (t.group || ''));
  const sum = (t) => {
    if (t.k === 'w') return (t.cn && t.cn.length ? t.cn.map((n) => `<span>${esc(n)}</span>`).join('') : '<span>Any roll</span>');
    const exo = /^exo:/.test(t.src || '');
    const sls = !exo && t.sl && t.sl.length ? t.sl.map((h) => `<span>${slotName(h)}</span>`).join('') : '';
    const mins = STAT.map((n, i) => (t.min[i] ? `<span>${n} ${t.min[i]}+</span>` : '')).join('');
    return `${exo ? '' : `<span>${esc(t.cls >= 0 ? CLS[t.cls] : 'Any class')}</span>`}${sls}${mins}${t.tot ? `<span>Total ${t.tot}+</span>` : ''}${mins || t.tot ? '' : '<span>Any stats</span>'}`;
  };
  const card = (t) => {
    const h = t.on === false ? [] : hitsOf(t), sd = new Set(seen[t.id] || []), open = st.open[t.id], ls = lists();
    const tiles = h.slice(0, open ? 60 : 14).map((x) => `<div class="ht${sd.has(x.id) ? '' : ' new'}" data-go="${esc(x.id)}" title="${esc(x.n)}${x.p ? ' - ' + x.p : ''}${sd.has(x.id) ? '' : ' (new)'}"><img src="${esc(img(x.i))}" alt="">${x.p ? `<i>${x.p}</i>` : ''}</div>`).join('');
    const status = t.on === false ? '<span class="stt look">Paused</span>' : h.length ? `<span class="stt got">&#10003; Got ${h.length}</span>` : '<span class="stt look">Still looking</span>';
    const move = ls.length > 1 ? `<select data-mv="1" aria-label="Move to another list"><option value="">Move to…</option>${ls.filter((n) => n !== lsOf(t)).map((n) => `<option>${esc(n)}</option>`).join('')}</select>` : '';
    return `<div class="tcard${h.length ? ' hit' : ''}${t.on === false ? ' off' : ''}" data-id="${esc(t.id)}"><div class="tth">${t.i ? `<img src="${esc(img(t.i))}" alt="">` : '<img alt="">'}<div><b>${esc(t.name)}</b><small>${esc(kindOf(t))}</small></div>${status}</div><div class="crit">${sum(t)}</div>${t.note ? `<div class="tnote">${esc(t.note)}</div>` : ''}${tiles ? `<div class="thits">${tiles}${h.length > (open ? 60 : 14) ? `<button class="tb sm" data-a="more">+${h.length - (open ? 60 : 14)} more</button>` : ''}</div>` : ''}<div class="tact">${h.length ? '<button class="tb sm" data-a="show">Show in inventory</button>' : ''}<button class="tb sm" data-a="pause">${t.on === false ? 'Resume' : 'Pause'}</button><button class="tb sm" data-a="del">Remove</button>${move}</div></div>`;
  };

  function weaponPicker() {
    if (st.pick) return perkPicker();
    const q = st.q.toLowerCase();
    const types = [...new Set(L.weapons.map((w) => w.t))].sort();
    const ws = L.weapons.filter((w) => (!st.type || w.t === st.type) && (!q || gtLh(w.n).toLowerCase().includes(q)));
    return `<div class="tpn"><h3>Add a weapon to ${esc(addTo())}</h3><div class="trow"><input id="tfq" type="search" placeholder="Search weapons (for example: Yeartide Apex)" value="${esc(st.q)}"><select id="tft"><option value="">All types</option>${types.map((t) => `<option${t === st.type ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><span class="mute">${ws.length} weapons</span><button class="tb" data-a="cancel">Cancel</button></div><div class="plist">${ws.slice(0, 150).map((w) => `<button class="pit" data-pk="${L.weapons.indexOf(w)}"><img src="${esc(img(w.i))}" alt=""><span>${esc(w.n)}<small>${esc(w.r)} ${esc(w.t)}</small></span></button>`).join('')}</div>${ws.length > 150 ? '<p class="note">Showing the first 150. Type more of the name to narrow it down.</p>' : ''}</div>`;
  }
  function perkPicker() {
    const w = st.pick, cols = st.perks;
    let body;
    if (cols === null) body = '<div class="msg">Loading perks…</div>';
    else if (!cols.length) body = '<p class="note">This weapon has no random perk columns. Any copy of it will count.</p>';
    else body = `<div class="tfcols">${cols.map((c, ci) => `<div class="tfcol"><h4>Column ${ci + 1}</h4>${c.map((o, oi) => `<button class="tperk${(st.sel[ci] || []).includes(oi) ? ' on' : ''}" data-c="${ci}" data-o="${oi}" title="${esc(o.d)}"><img src="${esc(img(o.i))}" alt="">${esc(o.n)}</button>`).join('')}</div>`).join('')}</div>`;
    const chosen = cols ? cols.map((c, ci) => (st.sel[ci] || []).map((oi) => c[oi].n).join(' or ')).filter(Boolean) : [];
    return `<div class="tpn"><h3>${esc(w.n)}</h3><p class="note">Click the perks you want. Pick more than one in a column to accept either. Leave a column empty if you do not care about it. Enhanced and normal versions of a perk both count.</p>${body}<div class="trow" style="margin-top:12px"><b>${chosen.length ? esc(chosen.join(' + ')) : 'Any roll'}</b></div><div class="trow"><input id="tfn" placeholder="Note (optional)" maxlength="120" value="${esc(st.note || '')}"><button class="tb pri" data-a="savew"${cols === null ? ' disabled' : ''}>Add to ${esc(addTo())}</button><button class="tb" data-a="back">Back</button><button class="tb" data-a="cancel">Cancel</button></div></div>`;
  }
  function armorPicker() {
    const A = st.armor, ex = L.exotics || [];
    const tab = (m, n) => `<button class="lchip${A.mode === m ? ' on' : ''}" data-am="${m}">${n}</button>`;
    let pick = '', ready = true, title = '';
    if (A.mode === 'exo') {
      const q = A.eq.toLowerCase(), es = ex.filter((e) => (A.cls < 0 || e.c === A.cls || e.c === 3) && (!q || gtLh(e.n).toLowerCase().includes(q)));
      const cur = ex.find((e) => e.k === A.ek); ready = !!cur; title = cur ? cur.n : '';
      pick = `<div class="trow"><input id="tfe" type="search" placeholder="Search exotics (for example: Celestial Nighthawk)" value="${esc(A.eq)}"><select id="tfec"><option value="-1">Every class</option>${CLS.map((c, i) => `<option value="${i}"${A.cls === i ? ' selected' : ''}>${c}</option>`).join('')}</select><span class="mute">${es.length} exotics</span></div>${ex.length ? `<div class="plist">${es.slice(0, 150).map((e) => `<button class="pit${e.k === A.ek ? ' on' : ''}" data-ek="${esc(e.k)}"><img src="${esc(img(e.i))}" alt=""><span>${esc(e.n)}<small>${esc(CLS[e.c] || 'Any class')} ${esc(slotName(e.b).toLowerCase())}</small></span></button>`).join('')}</div>` : '<p class="note">The exotic list is still loading. Restart Pathfinder if it stays empty.</p>'}`;
    } else if (A.mode === 'set') {
      const q = A.gq.toLowerCase(), gs = L.groups.filter((g) => !q || gtLh(g.n).toLowerCase().includes(q));
      const cur = L.groups.find((g) => g.k === A.gk); ready = !!cur; title = cur ? cur.n : '';
      pick = `<div class="trow"><input id="tfg" type="search" placeholder="Search sets and raids (for example: Vault of Glass)" value="${esc(A.gq)}"><span class="mute">${gs.length} sets</span></div><div class="plist">${gs.slice(0, 120).map((g) => `<button class="pit${g.k === A.gk ? ' on' : ''}" data-gk="${esc(g.k)}"><span>${esc(g.n)}<small>${g.kind === 'Set' ? 'Armor set' : 'From this activity'} &middot; ${g.hs.length} pieces</small></span></button>`).join('')}</div>`;
    } else {
      ready = A.min.some((n) => n > 0) || A.tot > 0; title = 'Any armor';
      pick = '<p class="note">Any legendary or exotic armor piece with the stats below. Pick a class and pieces to narrow it down.</p>';
    }
    const exo = A.mode === 'exo';
    const why = !ready ? (A.mode === 'any' ? 'Set at least one stat or a total, or this would match every piece of armor.' : A.mode === 'exo' ? 'Pick an exotic first.' : 'Pick a set first.') : '';
    return `<div class="tpn"><h3>Add armor to ${esc(addTo())}</h3><div class="amode">${tab('any', 'Any armor')}${tab('exo', 'Exotic')}${tab('set', 'Set or activity')}</div>${pick}
    <h3 style="margin-top:14px">${title ? esc(title) + ': the stats you want' : 'Then set the stats you want'}</h3>
    ${exo ? '' : `<div class="trow"><select id="tfc"><option value="-1">Any class</option>${CLS.map((c, i) => `<option value="${i}"${A.cls === i ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="trow tslots"><span class="mute">Pieces:</span>${SLOTS.map(([h, n]) => `<button class="tperk${A.sl.includes(h) ? ' on' : ''}" data-sl="${h}">${n}</button>`).join('')}<span class="mute">${A.sl.length ? '' : 'None picked means every piece.'}</span></div>`}
    <p class="note">Minimum stat values. Leave a stat empty if you do not care about it.</p>
    <div class="tstats">${STAT.map((n, i) => `<label>${n}<input type="number" min="0" max="200" data-s="${i}" value="${A.min[i] || ''}" placeholder="0"></label>`).join('')}<label>Total (all stats)<input type="number" min="0" max="1000" data-s="t" value="${A.tot || ''}" placeholder="0"></label></div>
    <div class="trow" style="margin-top:12px">${A.mode === 'any' ? `<input id="tfan" placeholder="Name (optional, for example: Hunter grenade armor)" maxlength="80" value="${esc(A.nm)}">` : ''}<button class="tb pri" data-a="savea"${ready ? '' : ' disabled'}>Add to ${esc(addTo())}</button><button class="tb" data-a="cancel">Cancel</button>${why ? `<span class="mute" id="tfwhy">${esc(why)}</span>` : ''}</div></div>`;
  }

  function listBar() {
    const ls = lists(), cur = curList();
    const prog = (n) => { const its = T.filter((t) => lsOf(t) === n && t.on !== false), got = its.filter((t) => hitsOf(t).length).length; return its.length ? `<i>${got}/${its.length}</i>` : ''; };
    const chips = `<button class="lchip${cur ? '' : ' on'}" data-l="">All lists</button>` + ls.map((n) => `<button class="lchip${cur === n ? ' on' : ''}" data-l="${esc(n)}">${esc(n)} ${prog(n)}</button>`).join('');
    let tail;
    if (st.newl || st.ren) tail = `<input id="tfln" maxlength="40" placeholder="List name" value="${esc(st.ren ? cur : '')}"><button class="tb sm pri" data-a="${st.ren ? 'renok' : 'newok'}">${st.ren ? 'Rename' : 'Make list'}</button><button class="tb sm" data-a="lcancel">Cancel</button>`;
    else tail = `<button class="tb sm" data-a="newl">+ New list</button>${cur ? '<button class="tb sm" data-a="ren">Rename</button><button class="tb sm bad" data-a="dell">Delete list</button>' : ''}`;
    return `<div class="lbar">${chips}${tail}</div>`;
  }

  function draw() {
    const cur = curList();
    const head = `<div class="tbar"><h2>Shopping lists</h2><button class="tb pri" data-a="addw">+ Weapon</button><button class="tb pri" data-a="adda">+ Armor</button><span class="mute">Add the weapon rolls and armor stats you are after. When one drops it gets the thumbs up in your inventory and a pop-up tells you.</span></div>${loaded ? listBar() : ''}${st.msg ? `<div class="err">${esc(st.msg)}</div>` : ''}`;
    let conf = '';
    if (st.dell && st.dell === cur) {
      const n = T.filter((t) => lsOf(t) === cur).length;
      conf = `<div class="confirm">Delete the list <b>${esc(cur)}</b>${n ? ` and the ${n} item${n === 1 ? '' : 's'} on it` : ''}? This cannot be undone.<button class="tb sm bad" data-a="dellok">Delete</button><button class="tb sm" data-a="dellno">Keep it</button></div>`;
    }
    let picker = '';
    if (st.add) {
      if (!L) picker = `<div class="tpn">${LERR ? `<div class="msg">${esc(LERR)}</div>` : window.gtLoader ? window.gtLoader('Loading the weapon and armor lists', { size: 'sm' }) : '<div class="msg">Loading the weapon and armor lists…</div>'}<div class="trow"><button class="tb" data-a="cancel">Cancel</button></div></div>`;
      else picker = st.add === 'w' ? weaponPicker() : armorPicker();
    }
    let list;
    if (!loaded) list = '<div class="msg">Loading…</div>';
    else if (cur) {
      const its = T.filter((t) => lsOf(t) === cur);
      list = its.length ? `<div class="tgrid">${its.map(card).join('')}</div>` : (st.add ? '' : `<div class="msg">${esc(cur)} is empty. Add a weapon with the perks you want, or armor with the stats you want.</div>`);
    } else if (!T.length) list = st.add ? '' : '<div class="msg">Nothing on your shopping lists yet. Add a weapon with the perks you want, an exotic, or armor with the stats you want. When one drops, it gets the thumbs up in your inventory.</div>';
    else {
      list = lists().map((n) => {
        const its = T.filter((t) => lsOf(t) === n); if (!its.length) return '';
        const act = its.filter((t) => t.on !== false), got = act.filter((t) => hitsOf(t).length).length;
        return `<div class="lhd"><h3>${esc(n)}</h3><span>${act.length ? `${got} of ${act.length} got` : 'All paused'}</span></div><div class="tgrid">${its.map(card).join('')}</div>`;
      }).join('');
    }
    const fx = document.activeElement && document.activeElement.id, pos = document.activeElement && document.activeElement.selectionStart;
    s.innerHTML = head + conf + picker + list;
    if (fx) { const el = document.getElementById(fx); if (el && el.tagName === 'INPUT') { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {   } } }
  }

  async function ensureLists() {
    if (L) return;
    try { L = await gt().tfLists(); if (!Array.isArray(L.exotics)) L.exotics = []; LERR = ''; refreshHs(); } catch (e) { LERR = 'Could not load the list: ' + clean(e); }
    draw();
  }
  function refreshHs() {
    if (!L) return; let ch = false;
    T.forEach((t) => {
      if (t.k !== 'a' || !t.src || t.src === 'any') return;
      const g = /^exo:/.test(t.src) ? (L.exotics || []).find((q) => q.k === t.src) : L.groups.find((q) => q.k === t.src);
      if (g && g.hs.length !== (t.hs || []).length) { t.hs = g.hs.slice(0, 900); delete t._hs; ch = true; }
    });
    if (ch) persist();
  }
  const snapshot = (t) => { seen[t.id] = hitsOf(t).map((x) => x.id); lsSet('gt.tf.seen', seen); };
  const addItem = (t) => {
    t.ls = addTo(); if (!order.includes(t.ls)) saveOrder([...lists().filter((n) => n !== t.ls), t.ls].filter((n, i, a) => a.indexOf(n) === i));
    T.push(t); st.add = '';
    persist().then(() => { const tt = T.find((q) => q.id === t.id); if (tt) { snapshot(tt); draw(); } });
  };

  async function pickWeapon(i) {
    const w = L.weapons[i]; if (!w) return;
    st.pick = w; st.perks = null; st.sel = []; st.note = ''; draw();
    try { st.perks = await gt().tfPerks({ hs: w.hs }); } catch (e) { st.perks = []; st.msg = clean(e); }
    draw();
  }
  function saveWeapon() {
    const w = st.pick, cols = [], cn = [];
    (st.perks || []).forEach((c, ci) => { const sl = (st.sel[ci] || []).filter((oi) => c[oi]); if (!sl.length) return; cols.push([...new Set(sl.flatMap((oi) => c[oi].hs))].slice(0, 4)); cn.push(sl.map((oi) => c[oi].n).join(' or ')); });
    const n = document.getElementById('tfn'); const note = n ? n.value.slice(0, 180) : '';
    st.pick = null; st.perks = null; st.sel = [];
    addItem({ id: uid(), k: 'w', name: w.n, i: w.i, on: true, at: Date.now(), note, cols, cn });
  }
  function anyName(A) {
    const parts = [A.cls >= 0 ? CLS[A.cls] : '', A.sl.length === 1 ? slotName(A.sl[0]).toLowerCase() : 'armor'].filter(Boolean).join(' ');
    const top = STAT.map((n, i) => [n, A.min[i]]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map((q) => q[0] + ' ' + q[1] + '+');
    const nm = parts.charAt(0).toUpperCase() + parts.slice(1);
    return (top.length ? nm + ', ' + top.join(', ') : A.tot ? nm + ', total ' + A.tot + '+' : nm).slice(0, 80);
  }
  function saveArmor() {
    const A = st.armor; let t;
    const base = { id: uid(), k: 'a', on: true, at: Date.now(), note: '', min: A.min.slice(), tot: A.tot };
    if (A.mode === 'exo') {
      const e = (L.exotics || []).find((q) => q.k === A.ek); if (!e) return;
      t = { ...base, name: e.n, i: e.i, src: e.k, group: 'Exotic', hs: e.hs.slice(0, 900), cls: e.c >= 0 && e.c < 3 ? e.c : -1, sl: [] };
    } else if (A.mode === 'set') {
      const g = L.groups.find((q) => q.k === A.gk); if (!g) return;
      t = { ...base, name: g.n + ' armor', i: '', src: g.k, group: g.n, hs: g.hs.slice(0, 900), cls: A.cls, sl: A.sl.slice() };
      const df = items().find((x) => g.hs.includes(x.h)); if (df) t.i = df.i;
    } else {
      if (!(A.min.some((n) => n > 0) || A.tot > 0)) return;
      const nm = document.getElementById('tfan'); A.nm = nm ? nm.value : A.nm;
      t = { ...base, name: cleanName(A.nm).slice(0, 80) || anyName(A), i: '', src: 'any', group: 'Any armor', hs: [], cls: A.cls, sl: A.sl.slice() };
      const df = items().find((x) => isA(x) && (!A.sl.length || A.sl.includes(x.b)) && (A.cls < 0 || x.c === A.cls)); if (df) t.i = df.i;
    }
    st.armor = freshArmor();
    addItem(t);
  }

  function armorReady() {
    const A = st.armor, btn = s.querySelector('[data-a=savea]'); if (!btn || A.mode !== 'any') return;
    const ok = A.min.some((n) => n > 0) || A.tot > 0; btn.disabled = !ok;
    const w = document.getElementById('tfwhy'); if (w) w.hidden = ok;
  }
  s.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'tfq') { st.q = t.value; draw(); }
    else if (t.id === 'tfg') { st.armor.gq = t.value; draw(); }
    else if (t.id === 'tfe') { st.armor.eq = t.value; draw(); }
    else if (t.id === 'tfan') st.armor.nm = t.value;
    else if (t.dataset && t.dataset.s !== undefined) { const v = Math.max(0, Math.min(t.dataset.s === 't' ? 1000 : 200, parseInt(t.value, 10) || 0)); if (t.dataset.s === 't') st.armor.tot = v; else st.armor.min[+t.dataset.s] = v; armorReady(); }
  });
  s.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'tft') { st.type = t.value; draw(); }
    else if (t.id === 'tfc') st.armor.cls = +t.value;
    else if (t.id === 'tfec') { st.armor.cls = +t.value; draw(); }
    else if (t.dataset && t.dataset.mv && t.value) {
      const id = (t.closest('.tcard') || {}).dataset && t.closest('.tcard').dataset.id, it = id && T.find((q) => q.id === id);
      if (it) { it.ls = t.value; persist(); }
    }
  });
  s.addEventListener('keydown', (e) => {
    if (e.target.id !== 'tfln') return;
    if (e.key === 'Enter') { const ok = s.querySelector('[data-a=newok],[data-a=renok]'); if (ok) ok.click(); }
    else if (e.key === 'Escape') { st.newl = false; st.ren = false; draw(); }
  });
  s.addEventListener('click', (e) => {
    const f = e.target.closest('[data-a],[data-pk],[data-gk],[data-ek],[data-am],[data-l],[data-c],[data-go],[data-sl]'); if (!f || !s.contains(f)) return;
    if (f.dataset.l !== undefined) { setCur(f.dataset.l); st.dell = ''; st.newl = false; st.ren = false; return void draw(); }
    if (f.dataset.pk !== undefined) return void pickWeapon(+f.dataset.pk);
    if (f.dataset.am !== undefined) { const nm = st.armor.nm; st.armor = { ...freshArmor(), mode: f.dataset.am, nm }; return void draw(); }
    if (f.dataset.gk !== undefined) { st.armor.gk = f.dataset.gk; return void draw(); }
    if (f.dataset.ek !== undefined) { st.armor.ek = f.dataset.ek; return void draw(); }
    if (f.dataset.sl !== undefined) { const h = +f.dataset.sl, a = st.armor.sl; st.armor.sl = a.includes(h) ? a.filter((x) => x !== h) : [...a, h]; return void draw(); }
    if (f.dataset.c !== undefined) {
      const ci = +f.dataset.c, oi = +f.dataset.o, a = (st.sel[ci] = st.sel[ci] || []), i = a.indexOf(oi);
      if (i >= 0) a.splice(i, 1); else a.push(oi);
      const n = document.getElementById('tfn'); if (n) st.note = n.value;
      return void draw();
    }
    if (f.dataset.go !== undefined) { if (window.show) window.show('vault'); setTimeout(() => { try { V().open(f.dataset.go); } catch (er) {   } }, 60); return; }
    const a = f.dataset.a, id = (f.closest('.tcard') || {}).dataset && f.closest('.tcard').dataset.id, t = id && T.find((q) => q.id === id);
    if (a === 'addw') { st.add = 'w'; st.pick = null; st.perks = null; st.q = ''; st.msg = ''; draw(); ensureLists(); }
    else if (a === 'adda') { st.add = 'a'; st.armor = freshArmor(); st.msg = ''; draw(); ensureLists(); }
    else if (a === 'cancel') { st.add = ''; st.pick = null; st.perks = null; st.sel = []; draw(); }
    else if (a === 'back') { st.pick = null; st.perks = null; st.sel = []; draw(); }
    else if (a === 'savew') saveWeapon();
    else if (a === 'savea') saveArmor();
    else if (a === 'newl') { st.newl = true; st.ren = false; st.dell = ''; draw(); const i = document.getElementById('tfln'); if (i) i.focus(); }
    else if (a === 'ren') { st.ren = true; st.newl = false; st.dell = ''; draw(); const i = document.getElementById('tfln'); if (i) { i.focus(); i.select(); } }
    else if (a === 'lcancel') { st.newl = false; st.ren = false; draw(); }
    else if (a === 'newok' || a === 'renok') {
      const i = document.getElementById('tfln'), n = cleanName(i && i.value), ls = lists();
      if (!n) { if (i) i.focus(); return; }
      if (a === 'newok') { const raw = listsRaw(); if (!raw.includes(n)) saveOrder([...raw, n]); setCur(n); st.newl = false; draw(); return; }
      const old = curList(); if (!old) return;
      if (n !== old && ls.includes(n)) { st.msg = 'There is already a list called ' + n + '.'; draw(); return; }
      saveOrder(ls.map((q) => (q === old ? n : q))); T.forEach((q) => { if (lsOf(q) === old) q.ls = n; }); setCur(n); st.ren = false; st.msg = '';
      persist();
    }
    else if (a === 'dell') { st.dell = curList(); draw(); }
    else if (a === 'dellno') { st.dell = ''; draw(); }
    else if (a === 'dellok') {
      const n = st.dell; st.dell = ''; if (!n) return;
      T.filter((q) => lsOf(q) === n).forEach((q) => { delete seen[q.id]; }); lsSet('gt.tf.seen', seen);
      T = T.filter((q) => lsOf(q) !== n); saveOrder(lists().filter((q) => q !== n)); setCur('');
      persist();
    }
    else if (a === 'pause' && t) { t.on = t.on === false; persist().then(() => { if (t.on !== false) snapshot(t); draw(); }); }
    else if (a === 'del' && t) { T = T.filter((q) => q !== t); delete seen[t.id]; lsSet('gt.tf.seen', seen); persist(); }
    else if (a === 'more' && t) { st.open[t.id] = true; draw(); }
    else if (a === 'show' && t) {
      if (window.show) window.show('vault');
      setTimeout(() => { const qb = document.getElementById('vq'); if (qb) { qb.value = 'target:' + t.id; qb.dispatchEvent(new Event('input', { bubbles: true })); } }, 60);
    }
  });
  b.onclick = () => { if (window.show) window.show('targets'); draw(); markSeen(); };

  const toast = document.createElement('div'); toast.id = 'tftoast'; toast.hidden = true; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
  let tt = 0;
  toast.onclick = () => { toast.hidden = true; b.click(); };
  function markSeen() {
    let ch = false;
    T.forEach((t) => { const ids = hitsOf(t).map((x) => x.id); const old = new Set(seen[t.id] || []); if (ids.some((i) => !old.has(i)) || ids.length !== old.size) { seen[t.id] = ids; ch = true; } });
    if (ch) lsSet('gt.tf.seen', seen);
  }
  function check() {
    if (!T.length || !items().length) return;
    const fresh = [];
    for (const t of T) {
      if (t.on === false) continue;
      const ids = hitsOf(t).map((x) => x.id);
      if (!seen[t.id]) { seen[t.id] = ids; lsSet('gt.tf.seen', seen); continue; }
      const old = new Set(seen[t.id]), nw = ids.filter((i) => !old.has(i));
      if (nw.length) fresh.push(t.name + (nw.length > 1 ? ' (' + nw.length + ')' : ''));
      if (nw.length || ids.length !== old.size) { seen[t.id] = s.classList.contains('on') ? ids : [...old, ...nw].filter((i) => ids.includes(i)); lsSet('gt.tf.seen', seen); }
    }
    if (fresh.length) {
      toast.textContent = 'From your shopping list: ' + fresh.slice(0, 3).join(', ') + (fresh.length > 3 ? ' and more' : '') + '. Click to see it.';
      toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 12000);
      if (s.classList.contains('on')) draw();
    }
  }
  const F = window.__gtf;
  if (F && typeof F.after === 'function') { const prev = F.after; F.after = function () { const r = prev.apply(this, arguments); try { check(); if (s.classList.contains('on') && !st.add && !st.newl && !st.ren) draw(); } catch (e) { console.error('shopping: ' + (e && e.stack || e)); } return r; }; }

  async function migrateRT() {
    const old = lsGet('gt_wish', []); if (!Array.isArray(old) || !old.length || lsGet('gt.rt.moved', false)) return;
    try {
      const lists0 = await gt().tfLists(); if (!lists0 || !Array.isArray(lists0.weapons)) return;
      const bp = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\benhanced\b/g, '').trim();
      let added = 0;
      for (const w of old) {
        const wp = lists0.weapons.find((q) => String(q.n).toLowerCase() === String(w.n || '').toLowerCase());
        if (!wp || T.some((t) => t.k === 'w' && String(t.name).toLowerCase() === String(wp.n).toLowerCase())) continue;
        let cols = [], cn = [];
        try {
          const pc = await gt().tfPerks({ hs: wp.hs }), want = new Set((w.pk || []).map(bp));
          (pc || []).forEach((c) => { const sl = c.filter((o) => want.has(bp(o.n))); if (!sl.length) return; cols.push([...new Set(sl.flatMap((o) => o.hs))].slice(0, 4)); cn.push(sl.map((o) => o.n).join(' or ')); });
        } catch (e) { cols = []; cn = []; }
        T.push({ id: uid(), k: 'w', name: wp.n, i: wp.i, on: true, at: Date.now(), note: String(w.note || w.t || '').slice(0, 180), cols, cn, ls: DEF }); added++;
      }
      lsSet('gt.rt.moved', true);
      if (added) await persist();
    } catch (e) {   }
  }
  if (gt() && gt().tfGet) load().then(migrateRT); else { loaded = true; draw(); }
  draw();
})();
