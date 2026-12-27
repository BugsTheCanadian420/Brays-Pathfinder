(() => {
  const X = window.__gtx; if (!X) return;
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault'); if (!nav || !vsec) return;
  const { esc, icon } = X;
  const mk = (id, label) => {
    const s = document.createElement('section'); s.id = id; s.className = 'gdark'; vsec.parentNode.appendChild(s);
    const b = document.createElement('button'); b.textContent = label; b.dataset.t = id;
    const lo = nav.querySelector('[data-t=loadouts]'); nav.insertBefore(b, lo ? lo.nextSibling : null);
    return { s, b };
  };
  const opt = mk('optimizer', 'Optimizer'), org = mk('organizer', 'Organizer');
  const st = document.createElement('style');
  st.textContent = `
#optimizer .oset-b{font-size:11.5px;border:1px solid #6a5a2a;color:#f0d58a;border-radius:9px;padding:1px 8px;cursor:help}#optimizer .osetp{margin:4px 0 8px;font-size:12.5px;display:flex;flex-direction:column;gap:3px}
#organizer,#optimizer{zoom:var(--gt-z,1);--t:var(--gt-t,44px)}
#organizer .card,#optimizer .card{background:var(--g-panel);border:1px solid var(--g-line);border-radius:3px;box-shadow:none;margin-bottom:8px;padding:10px 12px}
#organizer .card::before,#organizer .card::after,#optimizer .card::before,#optimizer .card::after{display:none!important}
#organizer button,#optimizer button,#cmpm button{border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn);padding:4px 10px;cursor:pointer}
#organizer button.on,#optimizer button.on{background:var(--g-accent2);color:var(--g-on-accent,#fff)}
#organizer input,#organizer select,#optimizer select,#optimizer input[type=number]{background:var(--g-deep);border:1px solid #3a3d43;border-radius:3px;padding:5px 8px;color:#fff}
.otools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#optimizer .orun{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:14px 0 6px;padding-top:12px;border-top:1px solid var(--g-line,#2b2e33)}#optimizer .omods{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#optimizer .olbl{font-size:13px;color:#cfd2d8;white-space:nowrap}#optimizer .omods select{width:auto!important;min-width:150px}@media (max-width:760px){.omods select{min-width:0;flex:1 1 140px;max-width:100%}.otbl td.pk{min-width:220px}.otools input[type=text]{min-width:0}}#optimizer button.orbtn{padding:8px 22px!important;font-weight:700;font-size:14px;border-radius:4px}.otools input[type=text]{flex:1;min-width:220px}
.otbl{width:100%;border-collapse:collapse;font-size:13px}.otbl th{position:sticky;top:0;background:var(--g-solid);text-align:left;padding:5px 6px;cursor:pointer;color:var(--mute);font-weight:600;white-space:nowrap;border-bottom:1px solid var(--g-line)}
.otbl td{padding:3px 6px;border-bottom:1px solid #26282d;white-space:nowrap;color:#e6e7ea}.otbl tr.r{cursor:pointer}.otbl tr.r:hover{background:#26282d}
.otbl td.n{display:flex;align-items:center;gap:6px}.otbl td.n>img{width:28px;height:28px;border:1px solid #4a4d54}.otbl td.pk{white-space:normal;max-width:420px;color:#b9bcc4;font-size:12px}
.otbl .ex{color:#ceae33}.otbl .hi{color:#7fd17f;font-weight:700}
.otgt{display:flex;flex-direction:column;gap:4px;margin:10px 0;max-width:680px}.otr{display:grid;grid-template-columns:52px 80px 1fr 64px 28px 112px;gap:8px;align-items:center}.otr select{padding:3px 6px!important;font-size:12px}.ostats em.of{color:#7ab8e8}@media (max-width:560px){.otr{grid-template-columns:52px 70px 1fr 56px 24px;row-gap:2px}.otr select{grid-column:2/-1}}.otr b{color:#fff;font-size:13px}.otr input[type=range]{width:100%;margin:0}.otr input[type=number]{width:64px;padding:3px 6px!important}.otr .ord{display:flex;gap:2px}.otr .ord button{padding:0!important;font-size:10px;width:24px;height:24px;line-height:22px;min-width:0}.otr .ord button[disabled]{opacity:.3}.ostats span.ok b{color:#7fd48a}.ostats span.short b{color:#ff9a8f}.ostats i{font-style:normal;color:#ff9a8f;font-size:11px;margin-left:3px}.oset.near{border-left:2px solid rgba(255,154,143,.5);padding-left:8px}.ostats em{font-style:normal;color:#e0b64a;font-size:11px;margin-left:3px}.owgt{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:8px 0}.owgt label{display:flex;flex-direction:column;font-size:12px;color:var(--mute);text-transform:capitalize}
.oset{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--g-line)}
.oset .tiles{display:flex;gap:3px}.oset .tiles>img{width:var(--t);height:var(--t);border:1px solid #4a4d54;background:var(--g-line)}
.oset .tiles .ex>img{border-color:#ceae33}.ostats{display:grid;grid-template-columns:repeat(3,auto);gap:2px 12px;font-size:12px;color:#e6e7ea}.ostats b{color:#fff}
#cmpm{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}
#cmpm .box{background:var(--g-panel,#1d2026);color:#e6e7ea;border:1px solid #4a4d54;max-width:96vw;max-height:92vh;overflow:auto;padding:12px}
`;
  document.head.appendChild(st);
  const D = () => X.D(), WEAPON = X.WEAPON, ARMOR = X.ARMOR;
  const mt = (x) => (X.tile ? X.tile(x).replace(' draggable="true"', '') : `<img src="${esc(icon(x.i))}" alt="">`);
  const stn = X.STN.map((n) => n[0].toUpperCase() + n.slice(1));
  const where = (x) => (x.loc === 'vault' ? 'Vault' : (X.CL[(X.ent(x.loc) || {}).cls] || '?') + (x.e ? ' (eq)' : '') + (x.pm ? ' PM' : ''));
  const tagOf = (x) => { const t = X.TAGS()[x.id]; const r = X.TG.find((q) => q[0] === t); return r ? `<span style="color:${r[2]}">${r[1]}</span>` : ''; };
  const ELn = (x) => (X.ELEM[x.el] ? X.ELEM[x.el][0] : '');

  const O = { kind: 'w', cls: 'all', q: '', sort: 'p', dir: -1 };
  const total = (x) => (x.st ? x.st.reduce((a, b) => a + b, 0) : 0);
  const keys = {
    n: (x) => x.n.toLowerCase(), p: (x) => x.p, el: (x) => ELn(x), t: (x) => x.t, r: (x) => x.r, loc: (x) => where(x), tag: (x) => X.TAGS()[x.id] || '', tot: total,
    w: (x) => X.wish(x).v, s0: (x) => (x.st || [])[0] || 0, s1: (x) => (x.st || [])[1] || 0, s2: (x) => (x.st || [])[2] || 0, s3: (x) => (x.st || [])[3] || 0, s4: (x) => (x.st || [])[4] || 0, s5: (x) => (x.st || [])[5] || 0,
  };
  function drawOrg() {
    const d = D();
    if (!d) { org.s.innerHTML = '<div class="card"><p class="mute">Open the Vault tab and load your vault first.</p></div>'; return; }
    const W = O.kind === 'w';
    let rows = d.items.filter((x) => !x.pm && (W ? WEAPON.has(x.b) : ARMOR.has(x.b)) && (W || O.cls === 'all' || x.c === +O.cls) && X.match(x, O.q));
    const kf = keys[O.sort] || keys.p;
    rows.sort((a, b) => { const A = kf(a), B = kf(b); return (A < B ? -1 : A > B ? 1 : 0) * O.dir; });
    const cap = 700, more = rows.length - cap; rows = rows.slice(0, cap);
    const th = (k, l) => `<th data-s="${k}">${l}${O.sort === k ? (O.dir > 0 ? ' &#9650;' : ' &#9660;') : ''}</th>`;
    const head = W ? th('n', 'Name') + th('p', 'Power') + th('el', 'Element') + th('t', 'Type') + th('r', 'Rarity') + th('w', 'Wish') + '<th>Perks</th>' + th('tag', 'Tag') + th('loc', 'Where')
      : th('n', 'Name') + th('p', 'Power') + th('t', 'Slot') + stn.map((n, i) => th('s' + i, n)).join('') + th('tot', 'Total') + th('tag', 'Tag') + th('loc', 'Where');
    const body = rows.map((x) => {
      const w = X.wish(x).v, ex = x.r === 'Exotic' ? ' ex' : '';
      const nm = `<td class="n${ex}"><span class="mtile" style="--t:34px">${mt(x)}</span>${esc(x.n)}</td>`;
      if (W) return `<tr class="r" data-id="${esc(x.id)}">${nm}<td>${x.p}</td><td>${esc(ELn(x))}</td><td>${esc(x.t)}</td><td>${esc(x.r)}</td><td>${w > 0 ? '&#128077;' : w < 0 ? '&#128078;' : ''}</td><td class="pk">${esc((x.ep || []).join(' · '))}</td><td>${tagOf(x)}</td><td>${esc(where(x))}</td></tr>`;
      const t = total(x);
      return `<tr class="r" data-id="${esc(x.id)}">${nm}<td>${x.p}</td><td>${esc(x.t)}</td>${(x.st || [0, 0, 0, 0, 0, 0]).map((v) => `<td${v >= 30 ? ' class="hi"' : ''}>${v}</td>`).join('')}<td><b>${t}</b></td><td>${tagOf(x)}</td><td>${esc(where(x))}</td></tr>`;
    }).join('');
    org.s.innerHTML = `<div class="card"><div class="otools"><button data-k="w" class="${W ? 'on' : ''}">Weapons</button><button data-k="a" class="${W ? '' : 'on'}">Armor</button>${W ? '' : `<select id="ocls"><option value="all">All classes</option>${X.CL.map((c, i) => `<option value="${i}"${O.cls === String(i) ? ' selected' : ''}>${c}</option>`).join('')}</select>`}<input type="text" id="oq" placeholder="Filter like the vault search: is:exotic, perk:outlaw, stat:grenade:>=20, tag:junk, is:wishlist" value="${esc(O.q)}"><span class="mute">${rows.length}${more > 0 ? '+' : ''} items</span></div></div><div class="card" style="overflow:auto"><table class="otbl"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    const oq = document.getElementById('oq'); if (oq && O.focus) { oq.focus(); oq.setSelectionRange(oq.value.length, oq.value.length); }
  }
  org.s.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]'); if (k) { O.kind = k.dataset.k; O.sort = k.dataset.k === 'w' ? 'p' : 'tot'; O.dir = -1; O.focus = 0; drawOrg(); return; }
    const h = e.target.closest('[data-s]'); if (h) { if (O.sort === h.dataset.s) O.dir *= -1; else { O.sort = h.dataset.s; O.dir = h.dataset.s === 'n' || h.dataset.s === 'loc' ? 1 : -1; } O.focus = 0; drawOrg(); return; }
    const r = e.target.closest('tr.r'); if (r) { window.show('vault'); X.open(r.dataset.id); }
  });
  org.s.addEventListener('input', (e) => { if (e.target.id === 'oq') { O.q = e.target.value.toLowerCase(); O.focus = 1; clearTimeout(O.t); O.t = setTimeout(drawOrg, 250); } });
  org.s.addEventListener('change', (e) => { if (e.target.id === 'ocls') { O.cls = e.target.value; O.focus = 0; drawOrg(); } });
  org.b.onclick = () => { O.focus = 0; const had = org.s.firstChild; if (!had) drawOrg(); window.show('organizer'); if (had) requestAnimationFrame(() => setTimeout(drawOrg, 0)); };

  const st2 = document.createElement('style');
  st2.textContent = `
#optimizer .o2help{margin:0 0 10px;max-width:980px;font-size:13px}
#optimizer .o2opts{margin-top:8px}
#optimizer .o2ck{display:inline-flex;gap:6px;align-items:center;font-size:13px;white-space:nowrap}
#optimizer .o2q{display:inline-flex;gap:6px;align-items:center;font-size:13px;flex:1 1 260px}
#optimizer .o2q input{flex:1;min-width:160px;background:var(--g-deep);border:1px solid #3a3d43;border-radius:3px;padding:5px 8px;color:#fff}
#optimizer .o2grid{display:flex;flex-direction:column;gap:4px;margin:12px 0 6px;max-width:860px}
#optimizer .o2h,#optimizer .o2row{display:grid;grid-template-columns:52px 120px 70px 70px minmax(120px,1fr) 92px 70px;gap:8px;align-items:center}
#optimizer .o2h{font-size:11.5px;color:#9aa0a8;text-transform:none}
#optimizer .o2row.off .o2n{color:#7d828a}
#optimizer .o2row .ord{display:flex;gap:2px}
#optimizer .o2row .ord button{padding:0!important;font-size:10px;width:24px;height:24px;line-height:22px;min-width:0}
#optimizer .o2row .ord button[disabled]{opacity:.3}
#optimizer .o2row input[type=number]{width:100%;padding:4px 6px!important}
#optimizer .o2row select{width:100%;padding:3px 4px!important;font-size:12px}
#optimizer .o2f{display:block;min-width:0}#optimizer .o2f small{display:none;font-size:10.5px;color:#9aa0a8;margin-bottom:1px}
#optimizer .o2n{display:flex;gap:6px;align-items:center;font-weight:700;font-size:13.5px;cursor:pointer}
#optimizer .o2goal{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;margin:10px 0 12px}#optimizer .o2gl{font-weight:600;font-size:13.5px}#optimizer .o2seg{display:inline-flex;border:1px solid #2c2f35;border-radius:8px;overflow:hidden;background:#15171b}#optimizer .o2seg button{background:none;border:0;border-right:1px solid #2c2f35;color:inherit;padding:6px 16px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;border-radius:0}#optimizer .o2seg button:last-child{border-right:0}#optimizer .o2seg button:hover{background:#1f2227}#optimizer .o2seg button.on{background:var(--accent,#f0be46);color:#16130a}#optimizer .o2seg button:focus-visible{outline:2px solid var(--accent,#f0be46);outline-offset:-2px}#optimizer .o2gt{font-size:12.5px;flex:1 1 260px}#optimizer .o2why{margin:10px 0 2px;padding:8px 12px;border:1px solid #2c2f35;border-radius:8px;background:rgba(255,255,255,.02);font-size:13px}#optimizer .o2why summary{cursor:pointer;font-weight:600}#optimizer .o2why ol{margin:6px 0 2px;padding-left:20px}#optimizer .o2why li{margin:3px 0;line-height:1.45;color:var(--mute,#aab1bb)}#optimizer .o2why li b{color:var(--text,#e8ecf2)}#optimizer .o2wt{display:inline-block;font-size:11px;padding:0 6px;border-radius:9px;background:#24272d;color:var(--text,#e8ecf2);margin-left:2px}
#optimizer .o2bar{position:relative;height:16px;background:#1b1d22;border:1px solid #2c2f35;border-radius:3px;overflow:visible;cursor:pointer;touch-action:none;user-select:none}
#optimizer .o2bar.off{cursor:default;opacity:.55}
#optimizer .o2bar b{position:absolute;top:-3px;bottom:-3px;width:8px;margin-left:-4px;background:#f0be46;border-radius:3px;box-shadow:0 0 0 1px #000;pointer-events:none}
#optimizer .o2bar i{position:absolute;top:0;bottom:0}
#optimizer .o2bar i.want{background:rgba(240,190,70,.16);border-left:1px solid rgba(240,190,70,.5);border-right:1px solid rgba(240,190,70,.5)}
#optimizer .o2bar i.can{top:4px;bottom:4px;background:#e6e7ea;border-radius:2px}
#optimizer .o2bar em{position:absolute;right:4px;top:0;font-size:10.5px;line-height:14px;font-style:normal;color:#c9ccd2;text-shadow:0 0 3px #000}
#optimizer .o2pins{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#optimizer .o2chip{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;border:1px solid #3a3d43;border-radius:12px;padding:2px 4px 2px 10px}
#optimizer .o2chip.pin{border-color:#6a5a2a;color:#f0d58a}
#optimizer .o2chip.exc{border-color:#6b3434;color:#f0a0a0}
#optimizer .o2chip button{padding:0 6px!important;border:0!important;background:none!important;color:inherit!important;font-size:15px;line-height:1}
#optimizer .o2list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
#optimizer .oset2{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;border:1px solid var(--g-line,#2b2e33);border-radius:4px;padding:8px 10px;background:rgba(255,255,255,.015)}
#optimizer .oset2.near{border-color:#5a4520}
#optimizer .o2l{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1 1 520px}
#optimizer .oset2 .tiles{display:flex;gap:4px;flex-wrap:wrap}
#optimizer .o2t{padding:0!important;border:2px solid transparent!important;background:none!important;border-radius:4px!important;--t:50px;line-height:0}
#optimizer .o2t.pin{border-color:#e8b84a!important}
#optimizer .o2t:hover{border-color:#8a8f98!important}
#optimizer .o2st{display:flex;gap:4px 14px;flex-wrap:wrap;font-size:13px}
#optimizer .o2st span{color:#c9ccd2;cursor:help;white-space:nowrap}
#optimizer .o2st span b{color:#fff;font-size:14px}
#optimizer .o2st span.ok b{color:#7ed99a}
#optimizer .o2st span.short b{color:#ff8a7a}
#optimizer .o2st span.off{opacity:.55}
#optimizer .o2st i{font-style:normal;color:#ff8a7a;font-size:11.5px;margin-left:4px}
#optimizer .o2m{font-size:12.5px}
#optimizer .o2m b{color:#fff}
#optimizer .o2m .up{color:#7ed99a}#optimizer .o2m .dn{color:#ff8a7a}
#optimizer .o2mods{display:flex;gap:4px 16px;flex-wrap:wrap;font-size:12px;color:#aeb3bb}
#optimizer .o2mods b{color:#d5d8de;font-weight:600}
#optimizer .o2r{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.o2menu{position:fixed;z-index:9999;display:none;flex-direction:column;min-width:200px;background:#16181c;border:1px solid #3a3d43;border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.6);padding:4px}
.o2menu.on{display:flex}
.o2menu .o2mt{font-size:12px;color:#9aa0a8;padding:4px 8px;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.o2menu button{text-align:left;background:none;border:0;color:#e6e7ea;padding:7px 10px;border-radius:3px;cursor:pointer;font-size:13px}
.o2menu button:hover{background:#262931}
@media (max-width:640px){
#optimizer .o2h{display:none}
#optimizer .o2row{grid-template-columns:44px 1fr 62px 62px;row-gap:4px;padding:6px 0;border-bottom:1px solid #24262b}
#optimizer .o2row .o2bar{grid-column:1/-1}
#optimizer .o2f small{display:block}
#optimizer .o2row .o2f:nth-of-type(4){grid-column:1/3}
#optimizer .o2row .o2f:nth-of-type(5){grid-column:3/5}
#optimizer .o2l{flex-basis:100%}
}`;
  document.head.appendChild(st2);
  const OPS = (() => { try { return JSON.parse(localStorage.getItem('gt.opt2')) || {}; } catch (e) { return {}; } })();
  const arr6 = (a, f, lo, hi) => (Array.isArray(a) && a.length === 6 ? a.map((v) => Math.max(lo, Math.min(hi, Math.round(+v || 0)))) : [0, 0, 0, 0, 0, 0].map(() => f));
  const OP = {
    cls: 0, pri: Array.isArray(OPS.pri) && OPS.pri.length === 6 && [0, 1, 2, 3, 4, 5].every((k) => OPS.pri.includes(k)) ? OPS.pri : [1, 5, 3, 4, 2, 0],
    mn: arr6(OPS.mn, 0, 0, 200), mx: arr6(OPS.mx, 200, 0, 200), on: Array.isArray(OPS.on) && OPS.on.length === 6 ? OPS.on.map((v) => !!v) : [true, true, true, true, true, true],
    font: arr6(OPS.font, 0, 0, 3), bon: arr6(OPS.bon, 0, -100, 100),
    goal: OPS.goal === 'pve' || OPS.goal === 'pvp' ? OPS.goal : '',
    auto: OPS.auto !== false, tune: OPS.tune !== false, art: OPS.art !== false, mwa: !!OPS.mwa, junk: OPS.junk !== false, q: typeof OPS.q === 'string' ? OPS.q.slice(0, 200) : '',
    ex: '', sets: [], pin: {}, exc: new Set(),
    res: null, near: false, msg: '', busy: false, run: 0, rng: null, shown: 30, SI: null, SD: {}, sLoad: false,
  };
  const saveOP = () => { try { localStorage.setItem('gt.opt2', JSON.stringify({ goal: OP.goal, pri: OP.pri, mn: OP.mn, mx: OP.mx, on: OP.on, font: OP.font, bon: OP.bon, auto: OP.auto, tune: OP.tune, art: OP.art, mwa: OP.mwa, junk: OP.junk, q: OP.q })); } catch (e) {   } };
  const GOALS = {
    pve: { n: 'PvE', pri: [0, 4, 3, 2, 5, 1], mn: [0, 0, 0, 0, 0, 0], mx: [200, 200, 200, 200, 200, 200],
      why: ['Reload, handling and damage against enemies; above 100, more boss damage and a chance of extra ammo. The best PvE stat.', 'Orb healing and flinch resistance: little use in PvE, so it is the stat Tier 5 tuning takes from.', 'Faster class ability; above 100, an overshield when you use it.', 'Faster grenades (the gain slows after 70); above 100, up to 65% more grenade damage.', 'More Super energy; above 100, up to 45% more Super damage. Key for raids and endgame.', 'Faster melee (the gain slows after 70); above 100, up to 30% more melee damage.'] },
    pvp: { n: 'PvP', pri: [1, 4, 2, 3, 5, 0], mn: [0, 150, 0, 0, 0, 0], mx: [200, 200, 200, 100, 100, 100],
      why: ['Small gains below 100 and only about 6% more damage against players above it, so it comes last.', 'Above 100 your shields start recharging sooner and refill faster: the stat that wins fights. Aim for 150 or more.', 'Faster dodge, barricade or rift; around 100 is a good target.', 'Faster grenades; the gain slows after 70, so it is capped at 100.', 'Supers decide close games: 70 to 100. Above 100 adds almost nothing in PvP, so it is capped there.', 'Faster melee; the gain slows after 70, so it is capped at 100.'] },
  };
  function setGoal(g) {
    const G = GOALS[g]; OP.goal = G ? g : '';
    if (G) { OP.pri = G.pri.slice(); OP.mn = G.mn.slice(); OP.mx = G.mx.slice(); OP.on = [true, true, true, true, true, true]; }
    saveOP(); OP.res = null; OP.msg = '';
  }
  function goalHTML() {
    const G = GOALS[OP.goal];
    const btns = [['pve', 'PvE'], ['pvp', 'PvP'], ['', 'Custom']].map(([g, n]) => `<button type="button" data-goal="${g}" class="${OP.goal === g ? 'on' : ''}" aria-pressed="${OP.goal === g}">${n}</button>`).join('');
    return `<div class="o2goal"><span class="o2gl">Build for</span><span class="o2seg" role="group" aria-label="Build for">${btns}</span><span class="mute o2gt">${G ? `Stat order, minimums and caps set for ${G.n}. Change anything to make it your own.` : 'Your own stat order, minimums and caps. Pick PvE or PvP to start from a recommended setup.'}</span></div>`;
  }
  function whyHTML() {
    const G = GOALS[OP.goal]; if (!G) return '';
    return `<details class="o2why" open><summary>Why this order for ${G.n}</summary><ol>${G.pri.map((k) => `<li><b>${stn[k]}</b>${G.mn[k] ? ` <span class="o2wt">min ${G.mn[k]}</span>` : ''}${G.mx[k] < 200 ? ` <span class="o2wt">max ${G.mx[k]}</span>` : ''} &ndash; ${G.why[k]}</li>`).join('')}</ol></details>`;
  }
  const FONTV = [0, 20, 40, 50];
  const SLOTS = [3448274439, 3551918588, 14239492, 20886954, 1585787867];
  const SLN = ['Helmet', 'Arms', 'Chest', 'Legs', 'Class item'];
  const FONTSLOT = [3, 2, 4, 1, 0, 1];
  const MAXS = 200;
  async function loadSets() {
    const d = D(); if (!d || OP.sLoad || !window.gt.armSets) return; OP.sLoad = true;
    try { const r = await window.gt.armSets({ h: [...new Set(d.items.filter((x) => ARMOR.has(x.b) && !x.pm).map((x) => x.h))] }); OP.SI = r.items || {}; OP.SD = r.sets || {}; }
    catch (e) { OP.SI = {}; OP.setErr = 1; }
    if (opt.s.classList.contains('on')) drawOpt();
  }
  const setOf = (x) => (OP.SI && OP.SI[x.h]) || 0;
  const setsOf = (its) => { const c = {}; its.forEach((x) => { const sh = setOf(x); if (sh) c[sh] = (c[sh] || 0) + 1; }); return Object.keys(c).filter((sh) => c[sh] >= 2).map((sh) => ({ sh: +sh, n: c[sh], d: OP.SD[sh] })); };
  const classArmor = (d) => d.items.filter((x) => !x.pm && x.st && SLOTS.includes(x.b) && (x.c === OP.cls || x.c === 3));
  function assumeMw(st, x) {
    if (!OP.mwa || x.mw || !x.gt) return st;
    const o = st.slice(), low = [0, 1, 2, 3, 4, 5].sort((a, b) => o[a] - o[b]).slice(0, 3), have = Math.max(0, Math.min(5, Math.min(...low.map((k) => o[k]))));
    low.forEach((k) => { o[k] += 5 - have; });
    return o;
  }
  function procItems(d) {
    const T = X.TAGS ? X.TAGS() : {}, all = classArmor(d), q = OP.q.trim();
    const offs = OP.pri.filter((k) => !OP.on[k]);
    const DUMP = offs.length ? offs[offs.length - 1] : [...OP.pri].reverse().reduce((b, k) => (OP.mx[k] < OP.mx[b] ? k : b), OP.pri[5]);
    const per = SLOTS.map(() => []);
    SLOTS.forEach((b, si) => {
      let pool = all.filter((x) => x.b === b && !OP.exc.has(x.id));
      const pinned = OP.pin[si] && pool.find((x) => x.id === OP.pin[si]);
      if (pinned) pool = [pinned];
      else {
        if (OP.junk) pool = pool.filter((x) => T[x.id] !== 'junk');
        if (q && X.match) { const m = pool.filter((x) => X.match(x, q)); if (m.length) pool = m; }
      }
      pool.forEach((x) => {
        const base0 = (x.op && x.op.sb) || x.st, base = assumeMw(base0, x);
        const cap = Math.min(11, Math.max(OP.mwa && !x.mw ? 10 : 0, x.en || 10));
        const art = OP.art && x.op && x.op.ai !== undefined ? 1 : 0;
        const exo = x.r === 'Exotic' ? 1 : 0;
        const vs = [{ st: base, tu: null }];
        if (OP.tune && OP.auto && x.op && x.op.tu) x.op.tu.forEach(([h, dl0, n, ic]) => {
          const neg = dl0 ? dl0.findIndex((q) => q < 0) : -1;
          if (neg >= 0 && neg !== DUMP && !(OP.mx[neg] > 0 && OP.mx[neg] <= 175)) return;
          const dl = dl0 || (() => { const o = [0, 0, 0, 0, 0, 0]; [0, 1, 2, 3, 4, 5].sort((a, b) => base[a] - base[b]).slice(0, 3).forEach((k) => { o[k] = 1; }); return o; })();
          vs.push({ st: base.map((v, k) => Math.min(MAXS, v + dl[k])), tu: [h, n, dl, ic] });
        });
        vs.forEach((v) => per[si].push({ x, si, st: v.st, tu: v.tu, cap, art, exo, eh: exo ? x.h : 0, set: setOf(x) }));
      });
    });
    return per;
  }
  function prune(list, en, keyOf) {
    const groups = {};
    list.forEach((e) => { const k = keyOf(e); (groups[k] = groups[k] || []).push(e); });
    const out = [];
    Object.values(groups).forEach((g) => {
      g.sort((a, b) => en.reduce((t, k) => t + b.st[k] - a.st[k], 0) || (b.art - a.art) || (b.cap - a.cap) || ((a.tu ? 1 : 0) - (b.tu ? 1 : 0)));
      const keep = [];
      g.forEach((e) => {
        const dom = keep.some((o) => o.art >= e.art && Math.min(o.cap, 6) >= Math.min(e.cap, 6) && en.every((k) => o.st[k] >= e.st[k]));
        if (!dom) keep.push(e);
      });
      out.push(...keep);
    });
    return out;
  }
  const fontCost = (si) => OP.font.reduce((t, n, k) => t + (FONTSLOT[k] === si ? n : 0), 0);
  const cmpRes = (a, b) => (b.tot - a.tot) || (() => { for (const k of OP.pri) { if (!OP.on[k]) continue; const d = Math.min(b.v[k], OP.mx[k]) - Math.min(a.v[k], OP.mx[k]); if (d) return d; } return 0; })();
  const canBeat = (ubT, ub, w) => { if (ubT !== w.tot) return ubT > w.tot; for (const k of OP.pri) { if (!OP.on[k]) continue; const a = Math.min(ub[k], OP.mx[k]), b = Math.min(w.v[k], OP.mx[k]); if (a !== b) return a > b; } return false; };
  async function optimize(token, onStep) {
    const d = D(); if (!d) return { sets: [] };
    const en = [0, 1, 2, 3, 4, 5].filter((k) => OP.on[k]);
    const exSel = OP.ex, exHash = /^\d+$/.test(exSel) ? +exSel : 0;
    const req = OP.sets.filter((s) => s.sh);
    let per = procItems(d);
    per = per.map((l) => l.filter((e) => !(exSel === 'none' && e.exo) && !(exHash && e.exo && e.eh !== exHash)));
    if (exHash) {
      const si = per.findIndex((l) => l.some((e) => e.eh === exHash));
      if (si < 0) return { sets: [], why: 'You do not have that exotic for this class.' };
      per[si] = per[si].filter((e) => e.eh === exHash);
    }
    const reqSet = new Set(req.map((s) => s.sh));
    per = per.map((l) => prune(l, en.length ? en : [0, 1, 2, 3, 4, 5], (e) => (e.exo ? 'E' + (exHash ? e.eh : '') : 'L') + '|' + (reqSet.has(e.set) ? e.set : 0)));
    if (per.some((l) => !l.length)) return { sets: [], why: 'No armor left in the ' + SLN[per.findIndex((l) => !l.length)] + ' slot (check the search, junk and excluded pieces).' };
    const F = [0, 1, 2, 3, 4, 5].map((k) => FONTV[OP.font[k]] + OP.bon[k]);
    const fc = SLOTS.map((b, si) => fontCost(si));
    const etot = (e) => en.reduce((t, k) => t + e.st[k], 0);
    per.forEach((l) => l.sort((a, b) => etot(b) - etot(a)));
    const order = [0, 1, 2, 3, 4].sort((a, b) => per[a].length - per[b].length);
    const P = order.map((i) => per[i]);
    const suf = []; for (let i = 5; i >= 0; i--) suf[i] = i === 5 ? [0, 0, 0, 0, 0, 0] : suf[i + 1].map((v, k) => v + Math.max(...P[i].map((e) => e.st[k])));
    const sufArt = []; for (let i = 5; i >= 0; i--) sufArt[i] = i === 5 ? 0 : sufArt[i + 1] + (P[i].some((e) => e.art) ? 1 : 0);
    const sufT = []; for (let i = 5; i >= 0; i--) sufT[i] = i === 5 ? 0 : sufT[i + 1] + Math.max(...P[i].map(etot));
    const N = 100, best = [], near = []; let checked = 0, valid = 0;
    const total = P.reduce((t, l) => t * l.length, 1);
    const rmin = [MAXS, MAXS, MAXS, MAXS, MAXS, MAXS].map((v) => v + 999), rmax = [0, 0, 0, 0, 0, 0].map(() => -999);
    const anyMin = en.some((k) => OP.mn[k] > 0);
    const modMax = (OP.auto ? 50 : 0);
    const cur = [0, 0, 0, 0, 0, 0], pick = [];
    const finish = (setEntries) => {
      const v = cur.map((q, k) => q + F[k]);
      const plan = [];
      const budget = setEntries.map((e) => (OP.auto ? e.cap - fc[e.si] : -1));
      const artFree = setEntries.filter((e) => e.art).map((e) => e.si);
      const def = [0, 1, 2, 3, 4, 5].map((k) => (OP.on[k] ? Math.max(0, OP.mn[k] - v[k]) : 0));
      const useArt = (k) => { const si = artFree.shift(); plan.push([si, 'a', k, 3]); v[k] += 3; def[k] = Math.max(0, def[k] - 3); };
      [0, 1, 2, 3, 4, 5].filter((k) => def[k] > 0 && def[k] % 5 > 0 && def[k] % 5 <= 3).sort((a, b) => OP.pri.indexOf(a) - OP.pri.indexOf(b)).forEach((k) => { if (artFree.length) useArt(k); });
      const big = [], small = [];
      setEntries.forEach((e, j) => { if (budget[j] >= 3) big.push(e.si); else if (budget[j] >= 1) small.push(e.si); });
      for (const k of OP.pri) {
        while (def[k] > 0) {
          if (def[k] <= 3 && artFree.length) { useArt(k); continue; }
          if (def[k] <= 5 && small.length) { const si = small.shift(); plan.push([si, 'm', k, 5]); v[k] += 5; def[k] = Math.max(0, def[k] - 5); continue; }
          if (big.length) { const si = big.shift(); plan.push([si, 'M', k, 10]); v[k] += 10; def[k] = Math.max(0, def[k] - 10); continue; }
          if (small.length) { const si = small.shift(); plan.push([si, 'm', k, 5]); v[k] += 5; def[k] = Math.max(0, def[k] - 5); continue; }
          if (artFree.length) { useArt(k); continue; }
          return { v, plan, short: def.slice() };
        }
      }
      const ordr = [...OP.pri.filter((k) => OP.on[k]), ...OP.pri.filter((k) => !OP.on[k])];
      const room = (k, a) => v[k] + a <= (OP.on[k] ? OP.mx[k] : MAXS);
      if (OP.auto) {
        for (const k of ordr) { while (big.length && room(k, 10)) { const si = big.shift(); plan.push([si, 'M', k, 10]); v[k] += 10; } while (small.length && room(k, 5)) { const si = small.shift(); plan.push([si, 'm', k, 5]); v[k] += 5; } }
        for (const k of ordr) { while (big.length && room(k, 5)) { const si = big.shift(); plan.push([si, 'm', k, 5]); v[k] += 5; } }
      }
      for (const k of ordr) while (artFree.length && room(k, 3)) useArt(k);
      for (let k = 0; k < 6; k++) if (v[k] < 0) v[k] = 0;
      return { v, plan };
    };
    let last = performance.now();
    let nearMode = false;
    const reqH = req.map((r) => r.sh), reqN = req.map((r) => r.n), rc = req.map(() => 0);
    const sufExo = []; for (let i = 5; i >= 0; i--) sufExo[i] = i === 5 ? 0 : sufExo[i + 1] + (P[i].some((e) => e.exo) ? 1 : 0);
    let artN = 0; const ubv = [0, 0, 0, 0, 0, 0], mxT = en.reduce((t, k) => t + OP.mx[k], 0);
    const mv = (e) => (OP.auto ? (e.cap - fc[e.si] >= 3 ? 10 : e.cap - fc[e.si] >= 1 ? 5 : 0) : 0);
    const leaf = (exo) => {
      checked++;
      if (OP.ex === 'req' && !exo) return;
      for (let q = 0; q < reqH.length; q++) if (rc[q] < reqN[q]) return;
      if (!nearMode && best.length >= N) {
        let ubL = artN * 3; for (let j = 0; j < 5; j++) ubL += mv(pick[j]);
        let u = 0; for (const k of en) { ubv[k] = cur[k] + F[k] + ubL; u += Math.min(OP.mx[k], cur[k] + F[k]); }
        if (!canBeat(Math.min(u + ubL, mxT), ubv, best[best.length - 1])) return;
      }
      const ents = pick.slice();
      const r = finish(ents);
      if (r.short) {
        if (!nearMode) return;
        const sh = r.short.reduce((x, y) => x + y, 0), tot = en.reduce((t, k) => t + Math.min(r.v[k], OP.mx[k]), 0);
        if (near.length < 8 || sh < near[near.length - 1].sh || (sh === near[near.length - 1].sh && tot > near[near.length - 1].tot)) {
          near.push({ ents, v: r.v, plan: r.plan, short: r.short, sh, tot }); near.sort((x, y) => x.sh - y.sh || y.tot - x.tot); if (near.length > 8) near.length = 8;
        }
        return;
      }
      if (nearMode) return;
      valid++;
      for (let k = 0; k < 6; k++) { const q = Math.min(MAXS, r.v[k]); if (q < rmin[k]) rmin[k] = q; if (q > rmax[k]) rmax[k] = q; }
      const tot = en.reduce((t, k) => t + Math.min(r.v[k], OP.mx[k]), 0);
      const res = { ents, v: r.v, plan: r.plan, tot };
      if (best.length >= N && cmpRes(res, best[best.length - 1]) >= 0) return;
      const key = ents.map((e) => e.x.h + ':' + e.st.join('.')).sort().join('|');
      if (best.some((o) => o.key === key)) return;
      res.key = key;
      let lo = 0, hi = best.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (cmpRes(res, best[mid]) < 0) hi = mid; else lo = mid + 1; }
      best.splice(lo, 0, res); if (best.length > N) best.length = N;
    };
    const skipCount = (i) => { let t = 1; for (let q = i + 1; q < 5; q++) t *= P[q].length; return t; };
    const enter = (i, e, exo) => {
      if (e.exo && exo) return false;
      for (let k = 0; k < 6; k++) cur[k] += e.st[k];
      const sf = suf[i + 1], art = artN + (e.art ? 1 : 0) + sufArt[i + 1];
      let need = 0, ub = 0, raw = sufT[i + 1];
      for (const k of en) { const top = cur[k] + F[k] + sf[k]; if (OP.mn[k] > top) need += OP.mn[k] - top; ub += Math.min(OP.mx[k], top); raw += cur[k] + F[k]; }
      if (raw < ub) ub = raw;
      let ok;
      if (nearMode) ok = !(near.length >= 8 && Math.max(0, need - modMax - art * 3) > near[near.length - 1].sh);
      else if (need > modMax + art * 3) ok = false;
      else if (best.length >= N) { for (const k of en) ubv[k] = cur[k] + F[k] + sf[k] + modMax + art * 3; ok = canBeat(Math.min(ub + modMax + art * 3, mxT), ubv, best[best.length - 1]); }
      else ok = true;
      if (ok && OP.ex === 'req' && !exo && !e.exo && !sufExo[i + 1]) ok = false;
      if (ok && reqH.length) { for (let q = 0; q < reqH.length; q++) { const c = rc[q] + (e.set === reqH[q] ? 1 : 0); if (c + (4 - i) < reqN[q]) { ok = false; break; } } }
      if (!ok) { for (let k = 0; k < 6; k++) cur[k] -= e.st[k]; checked += skipCount(i); return false; }
      pick[i] = e; if (e.art) artN++; for (let q = 0; q < reqH.length; q++) if (e.set === reqH[q]) rc[q]++;
      return true;
    };
    const leave = (e) => { for (let k = 0; k < 6; k++) cur[k] -= e.st[k]; if (e.art) artN--; for (let q = 0; q < reqH.length; q++) if (e.set === reqH[q]) rc[q]--; };
    const recS = (i, exo) => {
      if (i === 5) { leaf(exo); return; }
      const L = P[i];
      for (let j = 0; j < L.length; j++) { const e = L[j]; if (!enter(i, e, exo)) continue; recS(i + 1, exo || e.exo); leave(e); }
    };
    const pass = async () => {
      for (const e0 of P[0]) {
        if (token !== OP.run) return;
        if (!enter(0, e0, 0)) continue;
        for (const e1 of P[1]) {
          if (!enter(1, e1, e0.exo)) continue;
          recS(2, e0.exo || e1.exo);
          leave(e1);
          if (performance.now() - last > 40) { last = performance.now(); if (onStep) onStep(checked / total); await new Promise((ok2) => setTimeout(ok2, 0)); if (token !== OP.run) { leave(e0); return; } }
        }
        leave(e0);
      }
    };
    await pass();
    if (!best.length && anyMin && token === OP.run) { nearMode = true; checked = 0; await pass(); }
    const toSet = (r) => { const ents = order.map((i, oi) => r.ents[oi]); const bySlot = []; ents.forEach((e) => { bySlot[e.si] = e; }); return Object.assign({}, r, { ents: bySlot }); };
    return { sets: best.map(toSet), near: best.length ? [] : near.map(toSet), valid, checked, total, rng: best.length ? { lo: [0, 1, 2, 3, 4, 5].map((k) => Math.min(...best.map((b) => Math.min(MAXS, b.v[k])))), hi: [0, 1, 2, 3, 4, 5].map((k) => Math.max(...best.map((b) => Math.min(MAXS, b.v[k])))) } : null, counts: per.map((l) => l.length) };
  }
  const setSlots = (sh) => { const d = D(); if (!d || !OP.SI) return 0; return new Set(classArmor(d).filter((x) => OP.SI[x.h] === sh).map((x) => x.b)).size; };
  function setOpts(cur) {
    const d = D(); if (!d || !OP.SI) return '';
    const cnt = {}; classArmor(d).forEach((x) => { const sh = OP.SI[x.h]; if (sh) { cnt[sh] = cnt[sh] || new Set(); cnt[sh].add(x.b); } });
    return Object.keys(cnt).filter((sh) => cnt[sh].size >= 2).map((sh) => [+sh, (OP.SD[sh] && OP.SD[sh].n) || 'Set', cnt[sh].size]).sort((a, b) => a[1].localeCompare(b[1]))
      .map(([sh, n, k]) => `<option value="${sh}"${cur === sh ? ' selected' : ''}>${esc(n)} (${k} slot${k === 1 ? '' : 's'})</option>`).join('');
  }
  const modName = (kind, k, amt) => (kind === 'a' ? stn[k] + ' Forged (artifice +3)' : (amt === 10 ? stn[k] + ' Mod (+10)' : 'Minor ' + stn[k] + ' Mod (+5)'));
  function resHTML(r, i, d, near) {
    const its = r.ents.map((e) => e.x);
    const chars = d.chars.filter((c) => c.cls === OP.cls);
    const base = [0, 1, 2, 3, 4, 5].map((k) => r.ents.reduce((t, e) => t + e.st[k], 0));
    const add = { M: [0, 0, 0, 0, 0, 0], a: [0, 0, 0, 0, 0, 0] }; r.plan.forEach(([si, kind, k, amt]) => { (kind === 'a' ? add.a : add.M)[k] += amt; });
    const tun = r.ents.filter((e) => e.tu);
    const eqC = chars[0] && d.items.filter((x) => x.loc === chars[0].id && x.e && SLOTS.includes(x.b) && x.st);
    const eqT = eqC && eqC.length === 5 ? [0, 1, 2, 3, 4, 5].filter((k) => OP.on[k]).reduce((t, k) => t + Math.min(OP.mx[k], eqC.reduce((s, x) => s + x.st[k], 0)), 0) : null;
    const tot = r.tot !== undefined ? r.tot : [0, 1, 2, 3, 4, 5].filter((k) => OP.on[k]).reduce((t, k) => t + Math.min(r.v[k], OP.mx[k]), 0);
    const mods = [];
    r.ents.forEach((e) => { const m = r.plan.filter((p) => p[0] === e.si).map((p) => modName(p[1], p[2], p[3])); if (e.tu) m.push(/^balanced/i.test(e.tu[1]) ? e.tu[1] : 'Tuning ' + e.tu[1]); const f = OP.font.map((n, k) => (n && FONTSLOT[k] === e.si ? n + '&times; ' + stn[k] + ' Font' : '')).filter(Boolean); if (m.length || f.length) mods.push(`<span><b>${SLN[e.si]}:</b> ${[...m.map(esc), ...f].join(', ')}</span>`); });
    return `<div class="oset2${near ? ' near' : ''}" data-ri="${i}"><div class="o2l"><div class="tiles">${its.map((x, si) => `<button class="o2t${OP.pin[si] === x.id ? ' pin' : ''}" data-it="${esc(x.id)}" data-si="${si}" title="${esc(x.n)} (${esc(where(x))}). Click to pin or exclude it.">${mt(x)}</button>`).join('')}</div>
<div class="o2st">${OP.pri.map((k) => { const sv = Math.min(MAXS, r.v[k]), cls = !OP.on[k] ? 'off' : near && r.short && r.short[k] ? 'short' : OP.mn[k] && sv >= OP.mn[k] ? 'ok' : ''; const parts = [`armor ${base[k]}`]; if (add.M[k]) parts.push(`mods +${add.M[k]}`); if (add.a[k]) parts.push(`artifice +${add.a[k]}`); const tk = tun.reduce((t, e) => t + e.tu[2][k], 0); if (tk) parts.push(`tuning ${tk > 0 ? '+' : ''}${tk}`); if (FONTV[OP.font[k]]) parts.push(`fonts +${FONTV[OP.font[k]]}`); if (OP.bon[k]) parts.push(`bonus ${OP.bon[k] > 0 ? '+' : ''}${OP.bon[k]}`); return `<span class="${cls}" title="${esc(stn[k] + ': ' + parts.join(', ') + (r.v[k] > OP.mx[k] && OP.on[k] ? ' (above your maximum of ' + OP.mx[k] + ', the rest does not count)' : ''))}">${stn[k]} <b>${sv}</b>${near && r.short && r.short[k] ? ` <i>(${r.short[k]} short)</i>` : ''}</span>`; }).join('')}</div>
<div class="o2m mute">Total <b>${tot}</b>${eqT !== null ? ` <span class="${tot - eqT > 0 ? 'up' : tot - eqT < 0 ? 'dn' : ''}" title="Compared with the armor ${esc(X.CL[OP.cls])} has on now">(${tot - eqT >= 0 ? '+' : ''}${tot - eqT} vs equipped)</span>` : ''}${setsOf(its).map((q) => ` <span class="oset-b" title="${esc(((q.d && q.d.p) || []).filter((p) => p.rc <= q.n).map((p) => p.rc + '-piece: ' + p.n + (p.d ? ' - ' + p.d : '')).join('\n'))}">${esc((q.d && q.d.n) || 'Set')} ${q.n >= 4 ? '4' : '2'}-piece</span>`).join('')}</div>
${mods.length ? `<div class="o2mods">${mods.join('')}</div>` : ''}</div>
<div class="o2r">${chars.map((c) => `<button data-eq="${esc(c.id)}" data-ri="${i}">Equip on ${esc(X.CL[c.cls])} ${c.light}</button>`).join('')}<button data-save="${i}" title="Open the loadout editor with this armor and its mods">Save as loadout</button></div></div>`;
  }
  function drawOpt() {
    const d = D();
    if (d && !OP.SI && !OP.sLoad) setTimeout(loadSets, 0);
    if (!d) { opt.s.innerHTML = '<div class="card"><p class="mute">Open the Vault tab and load your vault first.</p></div>'; return; }
    const arm = classArmor(d);
    const exs = arm.filter((x) => x.r === 'Exotic'); const seen = new Set();
    const exo = SLOTS.map((b, si) => ({ si, l: exs.filter((x) => x.b === b && (seen.has(x.h) ? false : seen.add(x.h))).sort((a, c) => a.n.localeCompare(c.n)) })).filter((g) => g.l.length);
    const R = OP.res, list = R ? (R.sets.length ? R.sets : R.near || []) : [];
    const rng = R && R.rng;
    const pinned = Object.keys(OP.pin).map((si) => arm.find((x) => x.id === OP.pin[si])).filter(Boolean);
    const excl = [...OP.exc].map((id) => d.items.find((x) => x.id === id)).filter(Boolean);
    const set0 = OP.sets[0] || { sh: 0, n: 2 }, set1 = OP.sets[1] || { sh: 0, n: 2 };
    opt.s.innerHTML = `<div class="card lo2"><h2 style="margin:0 0 4px">Loadout Optimizer</h2>
<p class="mute o2help">Finds the best armor sets from everything you own for one class. Each piece counts with its own stats (mods in it now are left out). Set a minimum and maximum for each stat, switch off stats you do not care about, and use the arrows to put them in order: the best total of the stats you switched on wins, ties go to the stat nearer the top. Stat mods, artifice (+3) and Tier 5 tuning are picked for each set.</p>
${goalHTML()}
<div class="otools"><label>Class <select id="pcls">${X.CL.map((c, i) => `<option value="${i}"${OP.cls === i ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
<label>Exotic <select id="pex"><option value=""${!OP.ex ? ' selected' : ''}>Any (at most one)</option><option value="req"${OP.ex === 'req' ? ' selected' : ''}>Must have an exotic</option><option value="none"${OP.ex === 'none' ? ' selected' : ''}>No exotic</option>${exo.map((g) => `<optgroup label="${SLN[g.si]}">${g.l.map((x) => `<option value="${x.h}"${OP.ex === String(x.h) ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
<label>Set bonus <select id="pset0"${OP.SI ? '' : ' disabled'}><option value="0">${OP.SI ? 'None' : OP.setErr ? 'Could not load armor sets' : 'Loading armor sets…'}</option>${setOpts(set0.sh)}</select></label>${set0.sh ? `<select id="pneed0" aria-label="Pieces"><option value="2"${set0.n === 2 ? ' selected' : ''}>2-piece</option><option value="4"${set0.n === 4 ? ' selected' : ''}${setSlots(set0.sh) < 4 ? ' disabled' : ''}>4-piece</option></select>${set0.n === 2 ? `<label>and <select id="pset1"><option value="0">no second set</option>${setOpts(set1.sh)}</select></label>` : ''}` : ''}</div>
<div class="otools o2opts"><label class="o2ck"><input type="checkbox" id="pauto"${OP.auto ? ' checked' : ''}> Auto stat mods</label><label class="o2ck"><input type="checkbox" id="ptune"${OP.tune ? ' checked' : ''}${OP.auto ? '' : ' disabled'}> Tier 5 tuning</label><label class="o2ck"><input type="checkbox" id="part"${OP.art ? ' checked' : ''}> Artifice +3</label><label class="o2ck" title="Counts every piece as masterworked (Armor 3.0: +5 to its three lowest stats). You have to masterwork them to get these stats."><input type="checkbox" id="pmwa"${OP.mwa ? ' checked' : ''}> Assume masterworked</label><label class="o2ck"><input type="checkbox" id="pjunk"${OP.junk ? ' checked' : ''}> Skip junk</label><label class="o2q">Only armor matching <input type="text" id="pq" value="${esc(OP.q)}" placeholder="For example tag:favorite or -is:locked" spellcheck="false"></label></div>
${OP.sets.some((s) => s.sh) ? `<div class="osetp">${OP.sets.filter((s) => s.sh && OP.SD[s.sh]).map((s) => (OP.SD[s.sh].p || []).filter((p) => p.rc <= s.n).map((p) => `<div><b>${esc(OP.SD[s.sh].n)} ${p.rc}-piece: ${esc(p.n)}</b> <span class="mute">${esc(p.d)}</span></div>`).join('')).join('')}</div>` : ''}
<div class="o2grid"><div class="o2h"><span></span><span>Stat</span><span>Min</span><span>Max</span><span title="The lowest and highest each stat gets in the sets found">In the sets found</span><span>Fonts</span><span title="Fragments, the artifact or anything else that adds to or takes from a stat">Bonus</span></div>
${OP.pri.map((k, r) => `<div class="o2row${OP.on[k] ? '' : ' off'}"><span class="ord"><button data-up="${r}"${r ? '' : ' disabled'} title="Matters more" aria-label="${stn[k]} matters more">&#9650;</button><button data-dn="${r}"${r < 5 ? '' : ' disabled'} title="Matters less" aria-label="${stn[k]} matters less">&#9660;</button></span>
<label class="o2n"><input type="checkbox" data-on="${k}"${OP.on[k] ? ' checked' : ''} aria-label="Count ${stn[k]}"> ${stn[k]}</label>
<label class="o2f"><small>Min</small><input type="number" min="0" max="200" step="5" value="${OP.mn[k]}" data-mn="${k}" aria-label="${stn[k]} minimum"${OP.on[k] ? '' : ' disabled'}></label>
<label class="o2f"><small>Max</small><input type="number" min="0" max="200" step="5" value="${OP.mx[k]}" data-mx="${k}" aria-label="${stn[k]} maximum"${OP.on[k] ? '' : ' disabled'}></label>
<span class="o2bar${OP.on[k] ? '' : ' off'}" data-bar="${k}" title="Drag the gold handles to set the ${stn[k]} minimum and maximum.${rng ? ` In the sets found it goes from ${rng.lo[k]} to ${rng.hi[k]} (the white bar).` : ''}"><i style="left:${(OP.mn[k] / 2)}%;width:${Math.max(0, (OP.mx[k] - OP.mn[k]) / 2)}%" class="want"></i><b data-h="mn" style="left:${OP.mn[k] / 2}%"></b><b data-h="mx" style="left:${OP.mx[k] / 2}%"></b>${rng ? `<i class="can" style="left:${rng.lo[k] / 2}%;width:${Math.max(1, (rng.hi[k] - rng.lo[k]) / 2)}%"></i><em>${rng.lo[k]}-${rng.hi[k]}</em>` : ''}</span>
<label class="o2f"><small>Fonts</small><select data-font="${k}" aria-label="${stn[k]} Font mods" title="${stn[k]} Font mods: count only while you have Armor Charge">${FONTV.map((v, n) => `<option value="${n}"${OP.font[k] === n ? ' selected' : ''}>${n ? n + ' (+' + v + ')' : 'None'}</option>`).join('')}</select></label>
<label class="o2f"><small>Bonus</small><input type="number" min="-100" max="100" step="1" value="${OP.bon[k]}" data-bon="${k}" aria-label="${stn[k]} bonus"></label></div>`).join('')}</div>
${whyHTML()}
${pinned.length || excl.length ? `<div class="o2pins">${pinned.map((x) => `<span class="o2chip pin" title="${esc(x.n)}">Pinned: ${esc(x.n)} <button data-unpin="${esc(x.id)}" aria-label="Unpin">&times;</button></span>`).join('')}${excl.map((x) => `<span class="o2chip exc" title="${esc(x.n)}">Excluded: ${esc(x.n)} <button data-unexc="${esc(x.id)}" aria-label="Stop excluding">&times;</button></span>`).join('')}${excl.length > 1 ? '<button data-unexc="*">Clear excluded</button>' : ''}</div>` : ''}
<div class="orun"><button class="on orbtn" id="prun"${OP.busy ? ' disabled' : ''}>${OP.busy ? 'Searching…' : 'Find best sets'}</button>${OP.busy ? '<button id="pstop">Stop</button>' : ''}<span class="mute" id="pmsg">${esc(OP.msg)}</span></div>
${list.length ? `<div class="o2list">${list.slice(0, OP.shown).map((r, i) => resHTML(r, i, d, !R.sets.length)).join('')}</div>${list.length > OP.shown ? `<button id="pmore">Show more (${list.length - OP.shown} left)</button>` : ''}` : ''}</div>`;
  }
  const num = (t, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+t.value || 0)));
  opt.s.addEventListener('change', (e) => {
    const t = e.target, id = t.id;
    const reset = () => { OP.res = null; OP.msg = ''; };
    if (id === 'pcls') { OP.cls = +t.value; OP.ex = ''; OP.sets = []; OP.pin = {}; reset(); }
    else if (id === 'pex') { OP.ex = t.value; reset(); }
    else if (id === 'pset0') { const sh = +t.value || 0; OP.sets = sh ? [{ sh, n: (OP.sets[0] && OP.sets[0].n) || 2 }] : []; reset(); }
    else if (id === 'pneed0') { OP.sets[0].n = +t.value === 4 ? 4 : 2; if (OP.sets[0].n === 4) OP.sets.length = 1; reset(); }
    else if (id === 'pset1') { const sh = +t.value || 0; OP.sets = [OP.sets[0]].concat(sh && sh !== OP.sets[0].sh ? [{ sh, n: 2 }] : []); reset(); }
    else if (id === 'pauto') { OP.auto = t.checked; saveOP(); reset(); }
    else if (id === 'ptune') { OP.tune = t.checked; saveOP(); reset(); }
    else if (id === 'part') { OP.art = t.checked; saveOP(); reset(); }
    else if (id === 'pmwa') { OP.mwa = t.checked; saveOP(); reset(); }
    else if (id === 'pjunk') { OP.junk = t.checked; saveOP(); reset(); }
    else if (id === 'pq') { OP.q = t.value.slice(0, 200); saveOP(); reset(); }
    else if (t.dataset.on !== undefined) { OP.goal = ''; OP.on[+t.dataset.on] = t.checked; if (!OP.on.some(Boolean)) OP.on[+t.dataset.on] = true; saveOP(); reset(); }
    else if (t.dataset.mn !== undefined) { OP.goal = ''; const k = +t.dataset.mn; OP.mn[k] = num(t, 0, 200); if (OP.mx[k] < OP.mn[k]) OP.mx[k] = OP.mn[k]; saveOP(); reset(); }
    else if (t.dataset.mx !== undefined) { OP.goal = ''; const k = +t.dataset.mx; OP.mx[k] = num(t, 0, 200); if (OP.mn[k] > OP.mx[k]) OP.mn[k] = OP.mx[k]; saveOP(); reset(); }
    else if (t.dataset.font !== undefined) { OP.font[+t.dataset.font] = num(t, 0, 3); saveOP(); reset(); }
    else if (t.dataset.bon !== undefined) { OP.bon[+t.dataset.bon] = num(t, -100, 100); saveOP(); reset(); }
    else return;
    setTimeout(drawOpt, 0);
  });
  opt.s.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'pq') { e.target.blur(); } });
  opt.s.addEventListener('pointerdown', (e) => {
    const bar = e.target.closest('.o2bar[data-bar]'); if (!bar || e.button > 0) return;
    const k = +bar.dataset.bar; if (!OP.on[k]) return;
    e.preventDefault();
    const row = bar.closest('.o2row') || opt.s, inMn = row.querySelector(`[data-mn="${k}"]`), inMx = row.querySelector(`[data-mx="${k}"]`);
    const want = bar.querySelector('i.want'), hMn = bar.querySelector('b[data-h="mn"]'), hMx = bar.querySelector('b[data-h="mx"]');
    const at = (x) => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(200, Math.round(((x - r.left) / r.width) * 40) * 5)); };
    const v0 = at(e.clientX), which = Math.abs(v0 - OP.mn[k]) <= Math.abs(v0 - OP.mx[k]) && !(v0 > OP.mx[k]) ? 'mn' : 'mx';
    const put = (v) => {
      if (which === 'mn') { OP.mn[k] = Math.min(v, OP.mx[k]); } else { OP.mx[k] = Math.max(v, OP.mn[k]); }
      if (inMn) inMn.value = OP.mn[k]; if (inMx) inMx.value = OP.mx[k];
      if (want) { want.style.left = OP.mn[k] / 2 + '%'; want.style.width = Math.max(0, (OP.mx[k] - OP.mn[k]) / 2) + '%'; }
      if (hMn) hMn.style.left = OP.mn[k] / 2 + '%'; if (hMx) hMx.style.left = OP.mx[k] / 2 + '%';
    };
    put(v0);
    try { bar.setPointerCapture(e.pointerId); } catch (er) {   }
    const mv = (ev) => put(at(ev.clientX));
    const up = () => { OP.goal = ''; bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); saveOP(); OP.res = null; OP.msg = ''; drawOpt(); };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  });
  const pmenu = document.createElement('div'); pmenu.className = 'o2menu'; document.body.appendChild(pmenu);
  document.addEventListener('click', (e) => { if (!pmenu.contains(e.target) && !e.target.closest('.o2t')) pmenu.classList.remove('on'); });
  pmenu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const id = pmenu.dataset.id, si = +pmenu.dataset.si; pmenu.classList.remove('on');
    if (b.dataset.a === 'pin') { OP.pin[si] = id; OP.exc.delete(id); }
    else if (b.dataset.a === 'unpin') delete OP.pin[si];
    else if (b.dataset.a === 'exc') { OP.exc.add(id); if (OP.pin[si] === id) delete OP.pin[si]; }
    else if (b.dataset.a === 'info') { if (X.open) X.open(id); return; }
    OP.msg = 'Changed: press Find best sets again.'; drawOpt();
  });
  function curList() { const R = OP.res; return R ? (R.sets.length ? R.sets : R.near || []) : []; }
  opt.s.addEventListener('click', async (e) => {
    const t = e.target;
    const gb = t.closest('[data-goal]'); if (gb) { setGoal(gb.dataset.goal); drawOpt(); return; }
    if (t.id === 'prun') {
      const token = ++OP.run; OP.busy = true; OP.msg = 'Searching…'; OP.shown = 30; drawOpt();
      const t0 = performance.now();
      let R;
      try { R = await optimize(token, (f) => { const m = document.getElementById('pmsg'); if (m) m.textContent = 'Searching… ' + Math.min(99, Math.round(f * 100)) + '%'; }); }
      catch (er) { R = { sets: [], why: 'Something went wrong: ' + (er && er.message) }; }
      if (token !== OP.run) return;
      OP.busy = false; OP.res = R;
      const secs = ((performance.now() - t0) / 1000).toFixed(1), set = OP.sets.some((s) => s.sh) ? ' with that set bonus' : '';
      OP.msg = R.why ? R.why : R.sets.length ? `Best ${R.sets.length} of ${R.total.toLocaleString()} combinations${+secs >= 1 ? ` (${secs} s)` : ''}.` : R.near && R.near.length ? `No set reaches every minimum${set}. The ${R.near.length} closest:` : `No set fits those settings${set}.`;
      drawOpt(); return;
    }
    if (t.id === 'pstop') { OP.run++; OP.busy = false; OP.msg = 'Stopped.'; drawOpt(); return; }
    if (t.id === 'pmore') { OP.shown += 30; drawOpt(); return; }
    const up = t.closest('[data-up]'), dn = t.closest('[data-dn]');
    if (up || dn) { const r = +(up || dn).dataset[up ? 'up' : 'dn'], o = up ? r - 1 : r + 1; if (o >= 0 && o < 6) { OP.goal = ''; const a = OP.pri; [a[r], a[o]] = [a[o], a[r]]; saveOP(); OP.res = null; OP.msg = ''; drawOpt(); } return; }
    const unp = t.closest('[data-unpin]'); if (unp) { Object.keys(OP.pin).forEach((si) => { if (OP.pin[si] === unp.dataset.unpin) delete OP.pin[si]; }); OP.res = null; drawOpt(); return; }
    const une = t.closest('[data-unexc]'); if (une) { if (une.dataset.unexc === '*') OP.exc.clear(); else OP.exc.delete(une.dataset.unexc); OP.res = null; drawOpt(); return; }
    const tile = t.closest('.o2t');
    if (tile) {
      const id = tile.dataset.it, si = +tile.dataset.si, x = D().items.find((o) => o.id === id); if (!x) return;
      const rc = tile.getBoundingClientRect();
      pmenu.dataset.id = id; pmenu.dataset.si = si;
      pmenu.innerHTML = `<div class="o2mt">${esc(x.n)}</div>${OP.pin[si] === id ? '<button data-a="unpin">Unpin</button>' : '<button data-a="pin">Pin (always use it)</button>'}<button data-a="exc">Exclude (never use it)</button><button data-a="info">Show details</button>`;
      pmenu.style.left = Math.min(innerWidth - 220, rc.left) + 'px'; pmenu.style.top = (rc.bottom + 4) + 'px'; pmenu.classList.add('on');
      return;
    }
    const q = t.closest('[data-eq]');
    if (q) {
      const r = curList()[+q.dataset.ri]; if (!r) return;
      q.disabled = true; OP.msg = 'Equipping… (only works in orbit, a social space or offline)'; const m = document.getElementById('pmsg'); if (m) m.textContent = OP.msg;
      await X.equip(r.ents.map((e) => e.x.id), q.dataset.eq);
      const n = document.getElementById('vnote'); OP.msg = (n && n.textContent) || 'Done'; drawOpt(); return;
    }
    const sv = t.closest('[data-save]');
    if (sv) {
      const r = curList()[+sv.dataset.save]; if (!r || !window.__gtlo || !window.__gtlo.fromOptimizer) return;
      const d = D(), opm = d.opm || { g: [], a: [] };
      const items = r.ents.map((e) => {
        const m = [];
        r.plan.filter((p) => p[0] === e.si).forEach(([si, kind, k, amt]) => {
          if (kind === 'a') { const h = opm.a && opm.a[k]; if (h && e.x.op && e.x.op.ai !== undefined) m.push([e.x.op.ai, h, (opm.ic || {})[h] || '', stn[k] + ' Forged']); }
          else { const h = opm.g && opm.g[k] && opm.g[k][amt === 10 ? 0 : 1]; if (h && e.x.op && e.x.op.gi !== undefined) m.push([e.x.op.gi, h, (opm.ic || {})[h] || '', (amt === 10 ? '' : 'Minor ') + stn[k] + ' Mod']); }
        });
        if (e.tu && e.x.op && e.x.op.ti !== undefined) m.push([e.x.op.ti, e.tu[0], e.tu[3] || '', e.tu[1]]);
        return { x: e.x, m };
      });
      const notes = 'Made with the Loadout Optimizer: ' + OP.pri.filter((k) => OP.on[k]).map((k) => stn[k] + ' ' + Math.min(MAXS, r.v[k])).join(', ') + (OP.font.some(Boolean) ? '. Fonts: ' + OP.font.map((n, k) => (n ? n + 'x ' + stn[k] : '')).filter(Boolean).join(', ') : '') + '.';
      window.__gtlo.fromOptimizer({ c: OP.cls, items, o: notes });
    }
  });
  opt.b.onclick = () => { window.show('optimizer'); drawOpt(); };
  window.__gtopt = { OP, optimize: () => optimize(++OP.run) };

  async function compare(id) {
    const d = D(), base = d.items.find((x) => x.id === id); if (!base) return;
    const W = WEAPON.has(base.b);
    let list = d.items.filter((x) => !x.pm && x.b === base.b && x.id !== id && (W ? x.t === base.t : (x.c === base.c || x.c === 3)));
    list = [base, ...list.sort((a, b) => b.p - a.p).slice(0, 11)];
    const box = document.createElement('div'); box.id = 'cmpm'; document.body.appendChild(box);
    box.onclick = (e) => { if (e.target === box || e.target.dataset.x) box.remove(); };
    box.innerHTML = '<div class="box">' + (window.gtLoader ? window.gtLoader('Loading stats', { size: 'sm' }) : '<p>Loading stats…</p>') + '</div>';
    let cols, vals;
    if (W) {
      const det = await Promise.all(list.map((x) => X.detail(x).catch(() => null)));
      cols = []; det.forEach((dt) => ((dt && dt.stats) || []).forEach((s) => { if (!cols.includes(s.n)) cols.push(s.n); }));
      vals = det.map((dt) => cols.map((c) => { const s = ((dt && dt.stats) || []).find((q) => q.n === c); return s ? s.v : null; }));
    } else { cols = [...stn, 'Total']; vals = list.map((x) => (x.st ? [...x.st, total(x)] : cols.map(() => null))); }
    const bestOf = cols.map((c, j) => Math.max(...vals.map((v) => (v[j] == null ? -1 : v[j]))));
    box.innerHTML = `<div class="box"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Compare ${esc(base.t)}</b><button data-x="1">Close</button></div><table class="otbl"><thead><tr><th>Item</th><th>Power</th>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}<th>Where</th></tr></thead><tbody>${list.map((x, i) => `<tr${i ? '' : ' style="background:#2a2d33"'}><td class="n"><span class="mtile" style="--t:34px">${mt(x)}</span>${esc(x.n)}</td><td>${x.p}</td>${vals[i].map((v, j) => `<td${v != null && v === bestOf[j] && v > 0 ? ' class="hi"' : ''}>${v == null ? '' : v}</td>`).join('')}<td>${esc(where(x))}</td></tr>`).join('')}</tbody></table><p class="mute">First row is the item you picked. Green is the best value in that column.</p></div>`;
  }
  X.compare = compare;
})();

(() => {
  const X = window.__gtx; if (!X || !window.gt || !window.gt.trDefs) return;
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  const s = document.createElement('section'); s.id = 'triumphs'; s.className = 'gdark'; vsec.parentNode.appendChild(s);
  const b = document.createElement('button'); b.textContent = 'Triumphs'; b.dataset.t = 'triumphs';
  const anchor = nav.querySelector('[data-t=optimizer]'); nav.insertBefore(b, anchor ? anchor.nextSibling : null);
  const st = document.createElement('style');
  st.textContent = `
#triumphs{zoom:var(--gt-z,1)}
#triumphs .card{background:var(--g-panel);border:1px solid var(--g-line);border-radius:6px;box-shadow:none;margin-bottom:10px;padding:12px 14px}
#triumphs .card::before,#triumphs .card::after{display:none!important}
#triumphs button,#triumphs input,#triumphs select{border-radius:5px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn);padding:5px 12px;cursor:pointer;font-size:13px}
#triumphs input[type=text]{background:var(--g-deep);color:#fff;cursor:text;flex:1;min-width:200px}
#triumphs button:hover{border-color:#6a6e76;color:#fff}
#triumphs button.on{background:var(--g-accent2);border-color:var(--g-accent);color:var(--g-on-accent,#fff)}
.tsum{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.tsum div{background:linear-gradient(160deg,#1f2227,#17191d);border:1px solid #2c2f35;border-radius:6px;padding:10px 14px;display:flex;flex-direction:column;gap:2px}
.tsum b{font-size:26px;font-weight:600;color:#fff;line-height:1.1}.tsum b.gold{color:#f5dc7a}.tsum b.grn{color:#7fd48a}
.tsum span{color:var(--mute);font-size:11px;letter-spacing:0;text-transform:none}
.ttools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.tseg{display:inline-flex;border:1px solid #3a3d43;border-radius:6px;overflow:hidden}
.tseg button{border:0!important;border-radius:0!important;border-right:1px solid #3a3d43!important}.tseg button:last-child{border-right:0!important}
.tn{border:1px solid #2b2e33;border-radius:6px;margin-top:8px;background:#16181b;overflow:hidden}
.tnh{display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer;color:#e6e7ea;position:relative}.tnh:hover{background:#1f2227}
.tnh img{width:28px;height:28px}.tnh .ct{margin-left:auto;color:var(--mute);font-size:12px;white-space:nowrap}.tnh .ar{width:12px;color:var(--mute)}
.tnh .nb{position:absolute;left:0;bottom:0;height:2px;background:linear-gradient(90deg,#6fa3d6,#7fd48a)}
.tnc{padding:2px 10px 10px 14px;border-top:1px solid #23262a}
.tr{display:flex;gap:12px;padding:10px 8px;border-top:1px solid #23262a;align-items:flex-start}.tr:first-child{border-top:0}.tr.done{opacity:.62}
.tr .ti{width:44px;height:44px;flex:none;background:#1c1e22;border:1px solid #3a3d43;border-radius:5px;overflow:hidden}.tr .ti img{width:100%;height:100%;display:block}
.tr .tb{flex:1;min-width:0}.tr .tt{color:#fff;font-weight:600;font-size:14px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.tr .pts{background:#2a2517;border:1px solid #5b4b1c;color:#f5dc7a;border-radius:10px;padding:0 8px;font-size:11px;font-weight:600}
.tr .td{color:#a3a6ad;font-size:12px;line-height:1.35;margin-top:2px}
.cwx{margin:6px 0 2px;display:grid;gap:4px;font-size:12px;line-height:1.4;color:#b9bec6}.cwx>div{padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.035);border-left:2px solid rgba(255,255,255,.18)}.cwx>div.on{border-left-color:#e8c74a}.cwx b{color:#e9ecf1;font-weight:600}.cwx em{font-style:normal;color:#e8c74a}.cwx small{display:block;color:#8f949c;margin-top:2px}
.tr .to{margin-top:6px;display:grid;gap:5px}.tr .ob{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:10px;align-items:center;font-size:12px;color:#b9bcc4}
.tr .bar,.seal .sbar{height:7px;background:#2c2f34;border-radius:4px;position:relative;overflow:hidden}.tr .bar i,.seal .sbar i{display:block;height:100%;background:linear-gradient(90deg,#5d93c9,#8cb4d6);border-radius:4px}.tr.done .bar i,.seal .sbar i.dn{background:linear-gradient(90deg,#4fa85a,#7fd48a)}
.tr .pin{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:4px 10px!important;font-size:12px!important}.tr .pin .tkd,.trd .tkb .tkd{width:9px;height:9px;border-radius:50%;border:1.5px solid #6fcf7a;flex:none}.tr .pin.on,.trd .tkb.on{color:#bff0c4!important;background:#1d3322!important;border-color:#3f8f4c!important}.tr .pin.on .tkd,.trd .tkb.on .tkd{background:#6fcf7a;box-shadow:0 0 6px #6fcf7a}
.tr{cursor:pointer}.tr:hover{background:rgba(255,255,255,.025)}
.tr .ck{color:#7fd48a;font-weight:700}
.tr .how{flex:none;font-size:11px!important;padding:3px 9px!important;white-space:nowrap}.tr .how.on{background:var(--g-accent2)!important;border-color:var(--g-accent)!important;color:var(--g-on-accent,#fff)!important}
.tr .acts2{display:flex;flex-direction:column;gap:5px;align-items:stretch}
.howp{margin-top:8px;padding:8px 10px;background:#14161a;border:1px solid #2b2e33;border-left:3px solid var(--g-accent,#7ab8e8);border-radius:4px;font-size:12px;color:#c9ccd2;line-height:1.45}
.howp h5{margin:8px 0 3px;font-size:10px;letter-spacing:0;text-transform:none;color:#8d9097;font-weight:600}.howp h5:first-child{margin-top:0}
.howp ol,.howp ul{margin:0;padding-left:18px}.howp li{margin:1px 0}
.howp .hwp{color:#9da1a8}.howp .hwl{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.howp .hwl button{font-size:11px!important;padding:3px 9px!important}
.howp .hwr{display:flex;align-items:center;gap:6px}.howp .hwr img{width:24px;height:24px;border:1px solid #3a3d43}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.seal{--sc:#6a8fb5;display:grid;grid-template-columns:76px minmax(0,1fr);gap:12px;align-items:center;padding:12px;border:1px solid #2c2f35;border-left:4px solid var(--sc);border-radius:8px;background:linear-gradient(135deg,color-mix(in srgb,var(--sc) 16%,#17191d),#17191d 70%);cursor:pointer;position:relative;transition:transform .08s,border-color .15s}
.seal:hover{transform:translateY(-1px);border-color:var(--sc)}
.seal .ring{position:relative;width:76px;height:76px}.seal .ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.seal .ring circle{fill:none;stroke-width:5}
.seal .ring .bg{stroke:#2a2d33}.seal .ring .fg{stroke:var(--sc);stroke-linecap:round}
.seal .ring img{position:absolute;inset:11px;width:54px;height:54px;object-fit:contain}
.seal:not(.done) .ring img{filter:saturate(.6) brightness(.85)}
.seal b{display:block;color:#fff;font-size:15px;line-height:1.2}
.seal .ttl{color:var(--sc);font-size:12px;font-style:italic;margin-top:1px;filter:brightness(1.35)}
.seal .meta{display:flex;gap:6px;align-items:center;margin-top:6px;font-size:11px;color:#9da1a8;text-transform:none;letter-spacing:0}
.seal .chip{border:1px solid currentColor;border-radius:10px;padding:0 7px;font-size:10px;letter-spacing:1px}
.seal .chip.ok{color:#7fd48a}.seal .chip.gd{color:#f5dc7a;background:#2a2517}
.seal.gild{border-color:#d9b44a;box-shadow:0 0 0 1px #d9b44a55,0 0 18px #d9b44a22}
.seal .sbar{margin-top:7px}
.tdet{display:flex;align-items:center;gap:12px;margin-bottom:8px}.tdet h3{margin:0;font-size:18px;color:#fff;font-weight:600}.tdet .ttl{font-style:italic;color:#c9cdd4}
.exo[data-exi]{cursor:pointer}.exo[data-exi]:hover{border-color:var(--g-accent,#7ab8e8)}
.exg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px}.exo{display:flex;gap:10px;align-items:flex-start;background:var(--g-panel);border:1px solid var(--g-line);padding:8px;border-radius:3px}.exo img{width:48px;height:48px;border:1px solid #ceae33;flex:none}.exo.miss img{filter:grayscale(1) brightness(.6);border-color:#555}.exo b{color:#fff;display:block}.exo small{display:block;color:#9da1a8;font-size:12px}.exo small.src{color:#cfd2d8;margin-top:3px}.exc{display:flex;align-items:center;gap:6px;margin-top:5px;font-size:11.5px;color:#9da1a8;cursor:pointer}.exc .ebar{width:80px;display:inline-block;height:5px;margin:0}.exc b{color:#cfd2d8;font-weight:500}.exc.ok b{color:#7fd48a}.tfl{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.twrap{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;align-items:start}.twrap.side{grid-template-columns:minmax(0,1fr) 340px}.twrap>.card{margin:0}.tside{display:flex;flex-direction:column;gap:8px;position:sticky;top:60px}.tside .card{margin:0}.tsr{display:grid;grid-template-columns:30px minmax(0,1fr) 38px;gap:8px;align-items:center;padding:5px 0;cursor:pointer;border-top:1px solid rgba(255,255,255,.04)}.tsr:hover b{color:#9fc4ee}.tsr img,.tsr>i{width:30px;height:30px;border:1px solid #3a3d43;background:#0d0f12}.tsr b{display:block;color:#e6e7ea;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tsr .sbar{margin-top:4px;height:5px}.tsr em{font-style:normal;font-size:11.5px;color:#9da1a8;text-align:right}
.tclose{color:var(--mute);font-size:12px;margin:0 0 6px}
.tcol{display:flex;gap:8px;align-items:center;margin:8px 0 2px;color:#9da1a8;font-size:11px;letter-spacing:0;text-transform:none}
`;
  document.head.appendChild(st);
  const { esc } = X, icon = X.icon;
  const hw = {}, RW = {};
  function fillIcons() {
    try {
      const par = {}; for (const k in DEF.node) (DEF.node[k].c || []).forEach((c) => { par[c] = k; });
      const ni = (k, d) => { const n = DEF.node[k]; if (!n || d > 6) return ''; return n.i || ni(par[k], d + 1); };
      for (const k in DEF.node) (DEF.node[k].r || []).forEach((h) => { const r = DEF.rec[h]; if (r && !r.i) { const i = ni(k, 0); if (i) r.i = i; } });
    } catch (e) {   }
  }
  let DEF = null, S = null, tab = 'seal', filt = 'all', q = '', open = {}, loading = false, err = '', sortM = 'game', sealOpen = 0;
  const PIN = () => { try { return JSON.parse(localStorage.getItem('gt_tpin')) || []; } catch (e) { return []; } };
  const savePIN = (a) => { try { localStorage.setItem('gt_tpin', JSON.stringify(a)); } catch (e) {   } };
  const COL = () => { try { return JSON.parse(localStorage.getItem('gt_sealcol')) || {}; } catch (e) { return {}; } };
  const saveCOL = (o) => { try { localStorage.setItem('gt_sealcol', JSON.stringify(o)); } catch (e) {   } };
  const state = (h) => (S && S.recs[h]) || null;
  const isDone = (h) => { const r = state(h); return !!r && !(r[0] & 4); };
  const hidden = (h) => { const r = state(h); return !r || !!(r[0] & 16); };
  const memo = {};
  function counts(nh) {
    if (memo[nh]) return memo[nh];
    const n = DEF.node[nh]; if (!n) return (memo[nh] = [0, 0]);
    memo[nh] = [0, 0];
    let d = 0, t = 0;
    n.r.forEach((h) => { if (!DEF.rec[h] || hidden(h)) return; t++; if (isDone(h)) d++; });
    n.c.forEach((c) => { const x = counts(c); d += x[0]; t += x[1]; });
    return (memo[nh] = [d, t]);
  }
  function obFrac(h, ob) {
    if (isDone(h)) return 1;
    const [oh, p, m, c] = ob, mm = m || (DEF.obj[oh] && DEF.obj[oh].m) || 1, f = Math.min(1, Math.max(0, p || 0) / mm);
    return f >= 1 ? 1 : f;
  }
  function pct(h) {
    if (isDone(h)) return 1;
    const r = state(h); if (!r || !r[1].length) return 0;
    let a = 0; r[1].forEach((ob) => { a += obFrac(h, ob); });
    return a / r[1].length;
  }
  const sortRecs = (arr) => (sortM === 'close' ? arr.slice().sort((x, y) => { const dx = isDone(x), dy = isDone(y); if (dx !== dy) return dx ? 1 : -1; return pct(y) - pct(x); }) : arr);
  let RPAR = null, NPAR = null;
  function crumbs(h) {
    if (!RPAR) {
      RPAR = {}; NPAR = {};
      for (const k in DEF.node) { const n = DEF.node[k]; n.r.forEach((rh) => { if (!RPAR[rh]) RPAR[rh] = k; }); n.c.forEach((c) => { if (!NPAR[c]) NPAR[c] = k; }); }
    }
    const out = []; let k = RPAR[h], guard = 0;
    while (k && guard++ < 8) { const n = DEF.node[k]; if (!n) break; if (n.n) out.unshift(n.n); k = NPAR[k]; }
    return out.filter((x, i) => i > 0 || !/^(triumphs|records|seals|legacy triumphs)$/i.test(x) || out.length === 1);
  }
  let CATX;
  function catWhat(r) {
    if (!r || !/catalyst/i.test(r.n)) return '';
    if (CATX === undefined) { CATX = null; if (window.gt && window.gt.catAll) window.gt.catAll().then((o) => { CATX = o || {}; draw(); if (dOpen) drawDet(); }).catch(() => { CATX = {}; }); return ''; }
    const c = CATX && CATX[r.n.replace(/\s*catalyst\s*$/i, '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim()]; if (!c) return '';
    const cat = c.cat || {}, pk = (cat.pk || []).length ? cat.pk : cat.d ? [[cat.n, cat.d]] : [];
    if (!c.fr && !pk.length && !(cat.st || []).length) return '';
    return `<div class="cwx">${c.fr ? `<div><b>Without the catalyst</b><small>${esc(c.fr.n)}${c.fr.d ? ': ' + esc(c.fr.d) : ''}</small></div>` : ''}<div class="on"><b>With the catalyst</b>${pk.map(([n, d]) => `<small><em>${esc(n)}</em>${d ? ': ' + esc(d) : ''}</small>`).join('')}${(cat.st || []).length ? `<small>Also ${esc(cat.st.join(', '))}</small>` : ''}${!pk.length && !(cat.st || []).length ? '<small>Bungie gives no details for this catalyst.</small>' : ''}</div></div>`;
  }
  function ensureRw(h) {
    const r = DEF.rec[h]; if (!r || !r.rw || !window.gt || !window.gt.itemInfo) return;
    r.rw.forEach(([ih]) => { if (RW[ih] === undefined) { RW[ih] = null; window.gt.itemInfo({ h: ih }).then((o) => { RW[ih] = o || {}; draw(); if (dOpen) drawDet(); }).catch(() => { RW[ih] = {}; }); } });
  }
  function howHTML(h) {
    const r = DEF.rec[h]; if (!r) return '';
    const st = state(h), cat = /catalyst/i.test(r.n), wname = r.n.replace(/\s*catalyst\s*$/i, '').trim();
    if (st && (st[0] & 8)) return '<div class="howp"><p>This one is hidden. Keep playing: it shows its details once the game reveals it.</p></div>';
    const hashes = (r.o && r.o.length ? r.o : (st ? st[1].map((q) => q[0]) : []));
    const steps = hashes.map((oh) => { const od = DEF.obj[oh] || {}, mm = (od.m || 1), cur = st && st[1].find((q) => q[0] === oh); const left = cur ? Math.max(0, mm - cur[1]) : mm; return (od.d || 'Complete the objective') + (mm > 1 ? ' (' + mm.toLocaleString() + ' needed' + (cur && !cur[3] ? ', ' + left.toLocaleString() + ' to go' : '') + ')' : ''); });
    const path = crumbs(h);
    ensureRw(h);
    const rw = (r.rw || []).map(([ih, n]) => { const o = RW[ih]; return `<div class="hwr">${o && o.i ? `<img src="${esc(icon(o.i))}" alt="">` : ''}<span>${o ? esc(o.n || 'Reward') : 'Loading…'}${n > 1 ? ' x' + n : ''}</span></div>`; }).join('');
    const q1 = encodeURIComponent('destiny 2 ' + (cat ? wname + ' exotic catalyst how to get and complete' : r.n + ' triumph how to complete'));
    return `<div class="howp">`
      + (r.d ? `<h5>What it asks</h5><p>${esc(r.d)}</p>` : '')
      + (steps.length ? `<h5>Steps</h5><ol>${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '')
      + (cat ? `<h5>Getting the catalyst</h5><p>This is the catalyst for <b>${esc(wname)}</b>. You first need the weapon, and the catalyst itself comes from that weapon's own quest or a drop (it differs per weapon, see the guide below). Once the catalyst is in your inventory, apply it to the weapon and complete the objective above to finish it.</p>` : '')
      + (r.ex ? `<h5>Time limit</h5><p>${esc(r.ex)}</p>` : '')
      + (r.t && r.ti ? `<h5>Title</h5><p>Finishing this unlocks the title <b>${esc(r.ti)}</b>.</p>` : '')
      + (rw ? `<h5>Reward</h5>${rw}` : '')
      + (path.length ? `<h5>Where it is</h5><p class="hwp">Triumphs &rsaquo; ${path.map(esc).join(' &rsaquo; ')}</p>` : '')
      + `<div class="hwl"><button data-g="${q1}">Search a guide</button><button data-g2="${esc(encodeURIComponent('destiny 2 ' + (cat ? wname + ' catalyst' : r.n + ' triumph') + ' guide'))}">Find a video</button></div></div>`;
  }
  function recHTML(h) {
    const r = DEF.rec[h]; if (!r) return '';
    const st = state(h), done = isDone(h), obs = (st && (st[0] & 8)) || (!st && /catalyst/i.test(r.n)), pins = PIN().includes(+h);
    const obj = (st ? st[1] : []).map((ob) => {
      const [oh, p, m] = ob, od = DEF.obj[oh] || {}, mm = m || od.m || 1, pc = Math.round(obFrac(h, ob) * 100);
      return `<div class="ob"><span>${esc(od.d || '')} ${mm > 1 ? esc(p + ' / ' + mm) : ''}</span><div class="bar"><i style="width:${pc}%"></i></div></div>`;
    }).join('');
    return `<div class="tr${done ? ' done' : ''}" data-r="${h}"><div class="ti">${r.i ? `<img src="${esc(icon(r.i))}" alt="">` : ''}</div><div class="tb"><div class="tt">${obs && !/catalyst/i.test(r.n) ? '???' : esc(r.n)}${r.s ? `<span class="pts">${r.s} pts</span>` : ''}${done ? '<span class="ck">&#10003;</span>' : ''}</div><div class="td">${obs ? (/catalyst/i.test(r.n) ? 'Not found yet: the catalyst first has to drop, or come from the weapon\'s quest.' : 'Hidden until unlocked.') : esc(r.d)}</div>${catWhat(r)}${obj ? `<div class="to">${obj}</div>` : ''}${hw[h] ? howHTML(h) : ''}</div><div class="acts2">${done && !pins ? '' : `<button class="pin${pins ? ' on' : ''}" data-pin="${h}" title="${pins ? 'Stop tracking' : 'Track: keeps it in Tracked, the side column and the Inventory page'}"><i class="tkd"></i>${pins ? 'Tracked' : 'Track'}</button>`}<button class="how${hw[h] ? ' on' : ''}" data-how="${h}" title="What you have to do to get this">How to get</button></div></div>`;
  }
  const pass = (h) => { const r = DEF.rec[h]; if (!r || hidden(h)) return false; const d = isDone(h); if (filt === 'todo' && d) return false; if (filt === 'done' && !d) return false; return true; };
  function nodeHTML(nh, depth) {
    const n = DEF.node[nh]; if (!n) return '';
    const [d, t] = counts(nh); if (!t) return '';
    const o = open[nh];
    let inner = '';
    if (o) inner = `<div class="tnc">${n.c.map((c) => nodeHTML(c, depth + 1)).join('')}${sortRecs(n.r.filter(pass)).map(recHTML).join('')}</div>`;
    return `<div class="tn"><div class="tnh" data-n="${nh}"><span class="ar">${o ? '&#9662;' : '&#9656;'}</span>${n.i ? `<img src="${esc(icon(n.i))}" alt="">` : ''}<b>${esc(n.n)}</b><span class="ct">${d} / ${t}</span><i class="nb" style="width:${t ? Math.round(d * 100 / t) : 0}%"></i></div>${inner}</div>`;
  }
  function allRecs(nh, out, seen) {
    const n = DEF.node[nh]; if (!n || seen.has(nh)) return out; seen.add(nh);
    n.r.forEach((h) => out.add(h)); n.c.forEach((c) => allRecs(c, out, seen)); return out;
  }
  const hue = (str) => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360; return `hsl(${h} 45% 58%)`; };
  function sealInfo(nh) {
    const n = DEF.node[nh], rec = DEF.rec[n.cr] || {}, [d, t] = counts(nh);
    const done = n.cr ? isDone(n.cr) : (t > 0 && d >= t);
    let gilded = 0, gcount = 0;
    if (rec.gl && state(rec.gl)) { const r = state(rec.gl); gcount = r[2] || 0; gilded = isDone(rec.gl) || gcount > 0 ? 1 : 0; if (gilded && !gcount) gcount = 1; }
    return { nh, n, rec, d, t, done, gilded, gcount, title: rec.ti || '' };
  }
  function sealCard(nh) {
    const z = sealInfo(nh); if (!z.t) return '';
    const p = z.t ? z.d / z.t : 0, C = 2 * Math.PI * 33, col = COL()[z.n.i || z.n.n] || hue(z.n.n);
    return `<div class="seal${z.done ? ' done' : ''}${z.gilded ? ' gild' : ''}" data-seal="${nh}" data-ic="${esc(z.n.i || '')}" style="--sc:${col}"><div class="ring"><svg viewBox="0 0 76 76"><circle class="bg" cx="38" cy="38" r="33"/><circle class="fg" cx="38" cy="38" r="33" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}"/></svg>${z.n.i ? `<img src="${esc(icon(z.n.i))}" alt="">` : ''}</div><div><b>${esc(z.n.n)}</b>${z.title ? `<div class="ttl">&ldquo;${esc(z.title)}&rdquo;</div>` : ''}<div class="meta"><span>${z.d} / ${z.t}</span>${z.gilded ? `<span class="chip gd">&#10022; Gilded${z.gcount > 1 ? ' x' + z.gcount : ''}</span>` : z.done ? '<span class="chip ok">Complete</span>' : `<span>${Math.round(p * 100)}%</span>`}</div><div class="sbar"><i class="${z.done ? 'dn' : ''}" style="width:${Math.round(p * 100)}%"></i></div></div></div>`;
  }
  function sealsHTML() {
    const root = DEF.node[S.seals]; if (!root) return '<p class="mute">Seal list not found.</p>';
    if (sealOpen && DEF.node[sealOpen]) {
      const z = sealInfo(sealOpen);
      return `<div class="tdet"><button data-sealback="1">&#8592; All seals</button>${z.n.i ? `<img src="${esc(icon(z.n.i))}" alt="" width="40" height="40">` : ''}<div><h3>${esc(z.n.n)}</h3>${z.title ? `<div class="ttl">&ldquo;${esc(z.title)}&rdquo;</div>` : ''}</div><span class="ct" style="margin-left:auto;color:var(--mute)">${z.d} / ${z.t}</span></div>${sortRecs([...allRecs(sealOpen, new Set(), new Set())].filter(pass)).map(recHTML).join('') || '<p class="mute">Nothing in this filter.</p>'}`;
    }
    let ids = root.c.slice().filter((c) => DEF.node[c] && counts(c)[1]);
    const prog = (c) => { const z = sealInfo(c); return z.done ? 2 : z.d / z.t; };
    if (sortM === 'close') ids = ids.sort((x, y) => { const px = prog(x), py = prog(y); return px === 2 && py !== 2 ? 1 : py === 2 && px !== 2 ? -1 : py - px; });
    if (filt === 'todo') ids = ids.filter((c) => !sealInfo(c).done); else if (filt === 'done') ids = ids.filter((c) => sealInfo(c).done);
    return `<div class="sgrid">${ids.map(sealCard).join('')}</div>` || '';
  }
  const colTried = {};
  function tint(src, key, el) {
    if (!src || colTried[key]) return; colTried[key] = 1;
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 24, 24);
        const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gg = 0, bb = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255, mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), sat = mx ? (mx - mn) / mx : 0, wt = a * sat * sat * (mx / 255); r += d[i] * wt; gg += d[i + 1] * wt; bb += d[i + 2] * wt; w += wt; }
        if (w < 1) return;
        const col = `rgb(${Math.round(r / w)},${Math.round(gg / w)},${Math.round(bb / w)})`, o = COL(); o[key] = col; saveCOL(o);
        s.querySelectorAll('.seal').forEach((n) => { if ((n.dataset.ic || gtEn(n.querySelector('b'))) === key) n.style.setProperty('--sc', col); });
      } catch (e) {   }
    };
    img.src = src;
  }
  const PACT = [
    ['crucible', 'Crucible', /crucible|pvp|guardians? (defeated|in)|opponents?|trials of osiris|iron banner|competitive|control|clash|rumble|elimination/i],
    ['strike', 'Strikes and Nightfalls', /strikes?\b|nightfall|vanguard|grandmaster|vanguard ops/i],
    ['gambit', 'Gambit', /gambit|motes?\b|invad|primeval/i],
    ['raid', 'Raids', /\braids?\b|vault of glass|deep stone|king's fall|garden of salvation|last wish|root of nightmares|crota's end|salvation's edge|desert perpetual|vow of the disciple/i],
    ['dungeon', 'Dungeons', /dungeons?|shattered throne|pit of heresy|prophecy|grasp of avarice|duality|spire of the watcher|ghosts of the deep|warlord's ruin|vesper's host|sundered doctrine|equilibrium/i],
    ['patrol', 'Patrol and events', /patrol|public events?|lost sectors?|heroic|destination|bounties/i],
    ['season', 'Seasonal activities', /season|episode/i],
    ['exotic', 'Exotic missions', /exotic missions?|presage|harbinger|vox obscura|zero hour|the whisper|starcrossed|kell's fall|encore/i],
    ['weapon', 'Weapon kills', /(final blows?|kills?|defeat\w*)[^.]{0,40}\b(with|using)\b[^.]{0,30}(auto rifles?|hand cannons?|scout rifles?|pulse rifles?|sniper rifles?|shotguns?|swords?|bows?|grenade launchers?|rocket launchers?|fusion rifles?|machine guns?|sidearms?|submachine guns?|trace rifles?|glaives?|weapons?)/i],
    ['ability', 'Ability kills', /(final blows?|kills?|defeat\w*)[^.]{0,40}\b(with|using)\b[^.]{0,30}(grenades?|melee|supers?|abilit|arc|solar|void|stasis|strand|prismatic)/i],
  ];
  const PLS = () => { try { const a = JSON.parse(localStorage.getItem('gt.tplan')); return Array.isArray(a) ? a : ['strike', 'patrol']; } catch (e) { return ['strike', 'patrol']; } };
  let PTXT = null;
  const recTxt = (h) => { PTXT = PTXT || {}; if (PTXT[h] === undefined) { const r = DEF.rec[h]; PTXT[h] = r.n + ' ' + r.d + ' ' + crumbs(h).join(' ') + ' ' + (r.o || []).map((o) => (DEF.obj[o] || {}).d || '').join(' '); } return PTXT[h]; };
  function planHTML() {
    const on = PLS(), acts = PACT.filter((a) => on.includes(a[0]));
    const all = [...allRecs(S.cat, new Set(), new Set()), ...allRecs(S.seals, new Set(), new Set())].filter((h) => DEF.rec[h] && !hidden(h) && !isDone(h) && !((state(h) || [0])[0] & 8));
    const fits = acts.length ? all.filter((h) => acts.some((a) => a[2].test(recTxt(h)))) : [];
    const score = (h) => pct(h) * 100 + Math.min(20, (DEF.rec[h].s || 0) / 5);
    const pick = fits.sort((a, b) => score(b) - score(a)).slice(0, 40);
    const quick = all.filter((h) => pct(h) >= 0.75 && !pick.includes(h)).sort((a, b) => pct(b) - pct(a)).slice(0, 12);
    const pts = pick.reduce((t, h) => t + (DEF.rec[h].s || 0), 0);
    return `<div class="tcol">Activities you play</div><div class="tfl">${PACT.map(([k, l]) => `<button data-pl="${k}" class="${on.includes(k) ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
<p class="mute" style="margin:0 0 8px">Pick what you usually play. The planner shows unfinished triumphs that fit those activities, closest to done first, so progress comes from things you were going to do anyway. Pin any of them to see them on the Inventory page.</p>
${acts.length ? `<div class="tcol">Fits what you play: ${fits.length} triumph${fits.length === 1 ? '' : 's'}${pts ? ' &middot; ' + pts.toLocaleString() + ' score in the top ' + pick.length : ''}</div>${pick.map(recHTML).join('') || '<p class="mute">Nothing unfinished matches those activities.</p>'}` : '<p class="mute">Pick at least one activity above.</p>'}
${quick.length ? `<div class="tcol" style="margin-top:14px">Quick wins: almost done</div>${quick.map(recHTML).join('')}` : ''}`;
  }

  let EXO = null, exoErr = '', exoBusy = false;
  const exoF = { show: 'missing', kind: 'all' };
  const WBK = new Set([1498876634, 2465295065, 953998645]);
  function exoLoad() {
    if (exoBusy || !window.gt.actExotics) return; exoBusy = true; exoErr = '';
    let fresh = false; if (!EXO && window.gt.saved) window.gt.saved({ ch: 'act:exotics' }).then((o) => { if (o && !fresh && !EXO) { EXO = o.v.items || []; if (tab === 'exo') draw(); } }, () => {});
    window.gt.actExotics().then((r) => { fresh = true; EXO = r.items || []; }).catch((e) => { fresh = true; if (!EXO) exoErr = String((e && e.message) || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, ''); }).finally(() => { exoBusy = false; if (tab === 'exo') draw(); });
  }
  let EXI = {};
  function exoClose() { const m = document.getElementById('exom'); if (m) m.remove(); document.removeEventListener('keydown', exoKey, true); }
  function exoKey(e) { if (e.key === 'Escape') { e.stopPropagation(); exoClose(); } }
  function exoDraw(h) {
    const m = document.getElementById('exom'); if (!m) return;
    const x = (EXO || []).find((q) => q.ih === h) || {}, o = EXI[h];
    const row = (n, d, gold) => `<div class="exr${gold ? ' on' : ''}"><b>${esc(n)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div>`;
    let body;
    if (o === undefined || o === null) body = '<p class="mute">Loading…</p>';
    else if (o.err) body = `<p class="mute">${esc(o.err)}</p>`;
    else {
      const cat = o.cat, pk = cat ? ((cat.pk || []).length ? cat.pk : cat.d ? [[cat.n, cat.d]] : []) : [];
      body = (o.perks.length ? `<h5>${o.w ? 'What it does' : 'Exotic perk'}</h5>${o.perks.map((p) => row(p.n, p.d)).join('')}` : (o.d ? `<p>${esc(o.d)}</p>` : '<p class="mute">Bungie gives no perk text for this one.</p>'))
        + (o.w && cat ? `<h5>With the catalyst</h5>${pk.map(([n, d]) => row(n, d, 1)).join('')}${(cat.st || []).length ? `<p class="mute">Also ${esc(cat.st.join(', '))}</p>` : ''}${!pk.length && !(cat.st || []).length ? '<p class="mute">Bungie gives no details for this catalyst.</p>' : ''}` : o.w ? '<p class="mute">No catalyst.</p>' : '');
    }
    m.innerHTML = `<div class="exp" role="dialog" aria-label="${esc(x.n || (o && o.n) || 'Exotic')}"><button class="dx" data-exx title="Close (Esc)">&times;</button>
      <div class="exh">${x.i ? `<img src="${esc(icon(x.i))}" alt="">` : ''}<div><h3>${esc(x.n || (o && o.n) || '')}</h3><small>${esc(x.t || '')}${x.got ? ' &middot; unlocked' : ' &middot; not unlocked yet'}</small></div></div>
      ${body}${x.src ? `<h5>Where it comes from</h5><p>${esc(x.src)}</p>` : ''}
      ${o && o.w && window.__gtFinderOpen ? '<p style="margin-top:14px"><button class="b" data-exf>See its perks and stats in Finder</button></p>' : ''}</div>`;
  }
  function openExo(h) {
    if (!h) return;
    let m = document.getElementById('exom');
    if (!m) {
      m = document.createElement('div'); m.id = 'exom'; document.body.appendChild(m); document.addEventListener('keydown', exoKey, true);
      m.addEventListener('click', (e) => {
        if (e.target === m || e.target.closest('[data-exx]')) { exoClose(); return; }
        if (e.target.closest('[data-exf]')) { const o = EXI[m.dataset.h]; exoClose(); if (o && window.__gtFinderOpen) window.__gtFinderOpen(o.n); }
      });
    }
    m.dataset.h = h; exoDraw(h);
    if (EXI[h] === undefined) { EXI[h] = null; window.gt.exoInfo({ h }).then((o) => { EXI[h] = o; }).catch((er) => { EXI[h] = { err: 'Could not load it: ' + String((er && er.message) || er).replace(/^Error invoking remote method '[^']*': (Error: )?/, '') }; }).finally(() => exoDraw(h)); }
  }
  { const ec = document.createElement('style'); ec.textContent = `
#exom{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px;overscroll-behavior:contain}
#exom .exp{position:relative;background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:12px;width:min(560px,100%);max-height:84vh;overflow:auto;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#exom .dx{position:absolute;right:12px;top:10px;background:none;border:0;color:#9aa0a8;font-size:24px;cursor:pointer}
#exom .exh{display:flex;gap:12px;align-items:center;margin:0 30px 6px 0}#exom .exh img{width:56px;height:56px;border-radius:6px}
#exom h3{margin:0;font-size:18px;color:#fff}#exom small{color:#9aa0a8}
#exom h5{margin:16px 0 6px;font-size:12px;letter-spacing:0;text-transform:none;color:#9aa0a8}
#exom .exr{padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.035);border-left:2px solid rgba(255,255,255,.18);margin-bottom:6px}
#exom .exr.on{border-left-color:#e8c74a}#exom .exr b{color:#e9ecf1}#exom .exr p,#exom p{margin:3px 0 0;font-size:13px;line-height:1.45;color:#c4c8cf}
html:has(#exom){overflow:hidden}
`; document.head.appendChild(ec); }
  let CATI = null;
  function catOf(name) {
    if (!CATI) { CATI = {}; for (const h in DEF.rec) { const n = DEF.rec[h].n; if (/\scatalyst$/i.test(n)) { const k = n.replace(/\s*catalyst$/i, '').trim().toLowerCase(); if (!CATI[k] || !hidden(h)) CATI[k] = +h; } } }
    return CATI[String(name).toLowerCase()] || 0;
  }
  function exoHTML() {
    if (exoErr) return `<p class="mute">Could not load your collection: ${esc(exoErr)}</p><button id="exor">Try again</button>`;
    if (!EXO) { exoLoad(); return window.gtLoader ? window.gtLoader('Loading your exotic collection', { slow: 'The first time, this downloads the collections list, so it can take a minute.' }) : '<p class="mute">Loading your exotic collection… the first time this downloads the collections list.</p>'; }
    const d = X.D(), owned = new Set(((d && d.items) || []).map((x) => x.n + '|' + (WBK.has(x.b) ? 3 : x.c)));
    const CL = X.CL || ['Titan', 'Hunter', 'Warlock'];
    const kinds = [['all', 'All'], ['w', 'Weapons'], ['0', CL[0]], ['1', CL[1]], ['2', CL[2]]];
    const list0 = EXO.filter((x) => exoF.kind === 'all' || (exoF.kind === 'w' ? WBK.has(x.b) : !WBK.has(x.b) && String(x.cl) === exoF.kind));
    const got = list0.filter((x) => x.got).length;
    const list = list0.filter((x) => (q || exoF.show === 'all' || (exoF.show === 'missing' ? !x.got : x.got)) && (!q || (gtLh(x.n) + ' ' + gtLh(x.t || '')).toLowerCase().includes(q)));
    const card = (x) => {
      const w = WBK.has(x.b), have = owned.has(x.n + '|' + (w ? 3 : x.cl));
      let cat = '';
      if (w && x.got) {
        const ch = catOf(x.n);
        if (ch && !hidden(ch)) { const p = pct(ch), dn = isDone(ch); cat = `<div class="exc${dn ? ' ok' : ''}" data-how="${ch}" title="Catalyst"><span>Catalyst</span>${dn ? '<b>Done</b>' : `<span class="sbar ebar"><i style="width:${Math.round(p * 100)}%"></i></span><b>${Math.round(p * 100)}%</b>`}</div>`; }
        else if (ch) cat = '<div class="exc"><span>Catalyst</span><b class="mute">Not found yet</b></div>';
      }
      return `<div class="exo${x.got ? '' : ' miss'}" data-exi="${x.ih}" role="button" tabindex="0" title="What ${esc(x.n)} does"><img src="${esc(icon(x.i))}" alt="" loading="lazy"><div><b>${esc(x.n)}</b><small>${esc(x.t)}${w ? '' : ' &middot; ' + esc(CL[x.cl] || '')}${x.got ? (have ? ' &middot; in your inventory' : ' &middot; unlocked, pull it from Collections') : ''}</small>${!x.got && x.src ? `<small class="src">${esc(x.src)}</small>` : ''}${cat}</div></div>`;
    };
    return `<div class="tcol">Exotic collection: ${got} of ${list0.length} unlocked</div><div class="sbar" style="margin:4px 0 10px"><i style="width:${list0.length ? Math.round(got / list0.length * 100) : 0}%"></i></div>
<div class="tfl">${[['missing', 'Missing'], ['got', 'Unlocked'], ['all', 'All']].map(([k, l]) => `<button data-exs="${k}" class="${exoF.show === k ? 'on' : ''}">${l}</button>`).join('')}<span style="width:12px"></span>${kinds.map(([k, l]) => `<button data-exk="${k}" class="${exoF.kind === k ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>
<div class="exg">${list.map(card).join('') || `<p class="mute">${exoF.show === 'missing' ? 'Nothing missing here. Nice.' : 'Nothing here.'}</p>`}</div>${hwOpen()}`;
  }
  const hwOpen = () => Object.keys(hw).filter((k) => hw[k] && DEF.rec[k] && catOf(DEF.rec[k].n.replace(/\s*catalyst$/i, '')) === +k).map((k) => `<div class="card" style="margin-top:8px"><b>${esc(DEF.rec[k].n)}</b>${howHTML(+k)}</div>`).join('');
  let SIDEC = null, sideW = window.innerWidth >= 1500;
  window.addEventListener('resize', () => { const w = window.innerWidth >= 1500; if (w !== sideW) { sideW = w; if (s.classList.contains('on') && DEF && S) draw(); } });
  function sideHTML() {
    if (window.innerWidth < 1500 || q) return '';
    if (!SIDEC || SIDEC.s !== S) {
      const all = [...allRecs(S.cat, new Set(), new Set()), ...allRecs(S.seals, new Set(), new Set())].filter((h) => DEF.rec[h] && !hidden(h) && !isDone(h) && !((state(h) || [0])[0] & 8));
      const seen = new Set();
      SIDEC = { s: S, near: [...new Set(all)].map((h) => [h, pct(h)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).filter((x) => { const n = String(DEF.rec[x[0]].n || '').toLowerCase(); if (seen.has(n)) return false; seen.add(n); return true; }).slice(0, 10).map((x) => x[0]) };
    }
    const trk = [...new Set([...[...PIN()].reverse(), ...S.tracked])].filter((h) => DEF.rec[h]).sort((a, b) => (isDone(a) ? 1 : 0) - (isDone(b) ? 1 : 0)).slice(0, 12);
    const row = (h) => { const r = DEF.rec[h], p = isDone(h) ? 1 : pct(h); return `<div class="tsr" data-rd="${h}" title="${esc(r.d)}">${r.i ? `<img src="${esc(icon(r.i))}" alt="">` : '<i></i>'}<div><b>${esc(r.n)}</b><div class="sbar"><i class="${p >= 1 ? 'dn' : ''}" style="width:${Math.round(p * 100)}%"></i></div></div><em>${Math.round(p * 100)}%</em></div>`; };
    return `<aside class="tside"><div class="card"><div class="tcol">Tracked</div>${trk.length ? trk.map(row).join('') : '<p class="mute">Press Track on any triumph to keep it here and on the Inventory page.</p>'}</div><div class="card"><div class="tcol">Closest to done</div>${SIDEC.near.map(row).join('') || '<p class="mute">Nothing in progress.</p>'}</div></aside>`;
  }
  let dOpen = 0, WHOR = null, whoTab = 'friend', whoT = 0;
  const cleanE = (e) => String((e && e.message) || e || '').replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
  async function whoFetch(h, reload) {
    clearTimeout(whoT);
    try { WHOR = await window.gt.trWho({ h, reload: !!reload }); } catch (e) { WHOR = { st: 'error', err: { all: cleanE(e) } }; }
    if (dOpen !== h) return;
    drawDet();
    if (WHOR && WHOR.st === 'loading') whoT = setTimeout(() => whoFetch(h), 900);
  }
  function openDet(h) { if (!DEF || !DEF.rec[h]) return; dOpen = h; WHOR = null; drawDet(); if (window.gt.trWho) whoFetch(h); }
  function closeDet() { dOpen = 0; clearTimeout(whoT); const m = document.getElementById('trd'); if (m) m.remove(); }
  function whoHTML() {
    if (!window.gt.trWho) return '<p class="mute">Friends and clan need the desktop app or website signed in.</p>';
    const W = WHOR;
    if (!W) return '<p class="mute">Looking up your friends and clan…</p>';
    if (W.st === 'loading') { const p = W.total ? Math.round((W.done / W.total) * 100) : 5; return `<p class="mute">Looking up your friends and clan${W.total ? ': ' + W.done + ' of ' + W.total : '...'}<br><small>This happens once. After that every triumph opens instantly.</small></p><div class="wbar"><i style="width:${p}%"></i></div>`; }
    if (W.st === 'error') return `<p class="mute">Could not look up your friends and clan: ${esc((W.err && W.err.all) || 'unknown error')}</p><button data-who="reload">Try again</button>`;
    const ppl = (W.people || []).filter((p) => p.s.includes(whoTab));
    const nF = (W.people || []).filter((p) => p.s.includes('friend')), nC = (W.people || []).filter((p) => p.s.includes('clan'));
    const cnt = (l) => l.filter((p) => p.d).length + ' / ' + l.length;
    const tabs = `<div class="wtabs"><button data-wt="friend" class="${whoTab === 'friend' ? 'on' : ''}">Friends <small>${cnt(nF)}</small></button><button data-wt="clan" class="${whoTab === 'clan' ? 'on' : ''}">Clan${W.clan ? ' &middot; ' + esc(W.clan) : ''} <small>${cnt(nC)}</small></button><button class="wrl" data-who="reload" title="Look everyone up again">&#8635;</button></div>`;
    const er = whoTab === 'friend' ? W.err && W.err.friends : W.err && W.err.clan;
    let note = '';
    if (er === 'scope') note = 'Bungie did not let Pathfinder read your friends list. Your clan still works.';
    else if (er === 'none') note = 'You are not in a clan.';
    else if (er) note = 'Could not load: ' + esc(er);
    const name = (p) => `<div class="wp${p.d ? ' wdn' : ''}${p.priv ? ' wpv' : ''}" title="${p.priv ? 'Private profile: Bungie does not share their triumphs' : ''}"><b>${esc(p.n)}</b>${p.c ? `<span>#${esc(p.c)}</span>` : ''}</div>`;
    const by = (a, b) => a.n.localeCompare(b.n);
    const dn = ppl.filter((p) => p.d).sort(by), nd = ppl.filter((p) => !p.d && !p.priv).sort(by), pv = ppl.filter((p) => !p.d && p.priv).sort(by);
    const grp = (t, l) => l.length ? `<h5>${t} <small>${l.length}</small></h5><div class="wgrid">${l.map(name).join('')}</div>` : '';
    return tabs + (note ? `<p class="mute">${note}</p>` : '') + (ppl.length ? grp('Completed', dn) + grp('Not completed', nd) + grp('Private profiles', pv) : (note ? '' : '<p class="mute">Nobody here yet.</p>'));
  }
  function drawDet() {
    let m = document.getElementById('trd');
    if (!dOpen) { if (m) m.remove(); return; }
    const h = dOpen, r = DEF.rec[h]; if (!r) { closeDet(); return; }
    if (!m) {
      m = document.createElement('div'); m.id = 'trd'; m.className = 'trd'; document.body.appendChild(m);
      m.addEventListener('click', (e) => {
        if (e.target === m || e.target.closest('[data-dx]')) { closeDet(); return; }
        const wt = e.target.closest('[data-wt]'); if (wt) { whoTab = wt.dataset.wt; drawDet(); return; }
        if (e.target.closest('[data-who]')) { WHOR = null; drawDet(); whoFetch(dOpen, true); return; }
        const tk = e.target.closest('[data-tk]'); if (tk) { const k = +tk.dataset.tk, a = PIN(); savePIN(a.includes(k) ? a.filter((x) => x !== k) : [...a, k]); drawDet(); draw(); }
      });
    }
    const st = state(h), done = isDone(h), obs = st && (st[0] & 8), on = PIN().includes(+h);
    ensureRw(h);
    const obj = (st ? st[1] : []).map((ob) => { const [oh, p, mx] = ob, od = DEF.obj[oh] || {}, mm = mx || od.m || 1, f = obFrac(h, ob), c = f >= 1, pc = Math.round(f * 100); return `<div class="dob${c ? ' ok' : ''}"><i class="bx"></i><div class="db"><i style="width:${pc}%"></i><span>${esc(od.d || 'Progress')}</span><em>${esc((p || 0).toLocaleString() + (mm > 1 ? ' / ' + mm.toLocaleString() : ''))}</em></div></div>`; }).join('');
    const rw = (r.rw || []).map(([ih, n]) => { const o = RW[ih]; return `<div class="drw">${o && o.i ? `<img src="${esc(icon(o.i))}" alt="">` : '<i></i>'}<span>${o ? esc(o.n || 'Reward') : 'Loading…'}${n > 1 ? ' x' + n : ''}</span></div>`; }).join('');
    const path = crumbs(h);
    m.innerHTML = `<div class="trdp" role="dialog" aria-label="${esc(r.n)}"><button class="dx" data-dx="1" title="Close (Esc)">&times;</button>
      <div class="dl"><div class="dhd">${r.i ? `<img src="${esc(icon(r.i))}" alt="">` : ''}<div><h3>${obs && !/catalyst/i.test(r.n) ? '???' : esc(r.n)}</h3>${path.length ? `<small>${path.map(esc).join(' &rsaquo; ')}</small>` : ''}</div></div>
        <p class="dd">${obs ? (/catalyst/i.test(r.n) ? 'Not found yet: the catalyst first has to drop, or come from the weapon\'s quest.' : 'Hidden until the game reveals it.') : esc(r.d)}</p>
        ${catWhat(r)}
        <div class="dmeta">${r.s ? `<span>${r.s} points</span>` : ''}${done ? '<span class="ok">&#10003; Completed</span>' : '<span>Not completed yet</span>'}</div>
        ${obj ? `<h5>Objectives</h5>${obj}` : ''}
        ${r.t && r.ti ? `<h5>Title</h5><p class="dd">Unlocks the title <b>${esc(r.ti)}</b>.</p>` : ''}
        ${rw ? `<h5>Rewards</h5>${rw}` : ''}
        <button class="tkb${on ? ' on' : ''}" data-tk="${h}"><i class="tkd"></i>${on ? 'Tracked' : 'Track this triumph'}</button>
      </div>
      <div class="dr"><div class="dme"><b>You</b>${done ? '<span class="ok">Completed</span>' : '<span>Not completed</span>'}</div>${whoHTML()}</div></div>`;
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dOpen) closeDet(); });
  { const ds = document.createElement('style'); ds.textContent = `
.trd{position:fixed;inset:0;z-index:9600;background:rgba(5,6,9,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:5vh 16px;overflow:auto}
.trdp{position:relative;display:grid;grid-template-columns:minmax(0,380px) minmax(0,1fr);gap:0;width:min(1100px,100%);background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:8px;box-shadow:0 20px 60px rgba(0,0,0,.6);color:#e6e7ea;overflow:hidden}
.trdp .dx{position:absolute;top:8px;right:10px;background:none;border:0;color:#9aa0a8;font-size:26px;line-height:1;cursor:pointer;padding:2px 8px}.trdp .dx:hover{color:#fff}
@media (max-width:760px){.trdp .dhd{padding-right:44px}.trd{padding:calc(env(safe-area-inset-top,0px) + 56px) 10px calc(env(safe-area-inset-bottom,0px) + 80px)}.trdp .dx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:12px;z-index:2;width:42px;height:42px;padding:0;border-radius:50%;background:rgba(20,22,28,.92);border:1px solid #3a3d43;color:#fff;display:flex;align-items:center;justify-content:center}}
.trdp .dl{padding:20px 22px;border-right:1px solid var(--g-line,#2b2e33);background:linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,0))}
.trdp .dr{padding:20px 22px;min-height:320px}
.trdp .dhd{display:flex;gap:12px;align-items:center}.trdp .dhd img{width:56px;height:56px;flex:none;border-radius:6px;background:#111}
.trdp h3{margin:0;font-size:20px;color:#fff;font-weight:600}.trdp .dhd small{display:block;color:#8b8f97;font-size:11.5px;margin-top:3px}
.trdp .dd{color:#c3c7cd;font-size:13.5px;line-height:1.5;margin:12px 0}
.trdp h5{margin:16px 0 8px;font-size:11px;letter-spacing:0;text-transform:none;color:#8b8f97;font-weight:700}.trdp h5 small{color:#6a6f77;margin-left:4px}
.trdp .dmeta{display:flex;gap:8px;flex-wrap:wrap}.trdp .dmeta span,.trdp .dme span{font-size:12px;padding:2px 8px;border:1px solid #3a3d43;border-radius:10px;color:#b9bec6}.trdp .ok{color:#9fe3a8!important;border-color:#3f8f4c!important}
.trdp .dob{display:flex;gap:8px;align-items:center;margin-bottom:6px}.trdp .dob .bx{width:14px;height:14px;border:1px solid #6a6f77;flex:none}.trdp .dob.ok .bx{background:#5fbf6c;border-color:#5fbf6c}
.trdp .db{position:relative;flex:1;height:24px;background:#23262b;overflow:hidden;border-radius:2px}.trdp .db i{position:absolute;inset:0 auto 0 0;background:#3f8f4c}.trdp .dob.ok .db i{background:#4b9e58}
.trdp .db span,.trdp .db em{position:absolute;top:0;line-height:24px;font-size:12.5px;color:#fff;font-style:normal}.trdp .db span{left:8px;right:80px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.trdp .db em{right:8px}
.trdp .drw{display:flex;gap:8px;align-items:center;margin-bottom:6px;font-size:13px}.trdp .drw img,.trdp .drw i{width:28px;height:28px;border-radius:3px;background:#111;flex:none}
.trdp .tkb{margin-top:18px;display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border:1px solid #3a3d43;border-radius:5px;background:var(--g-btn);color:#e6e7ea;cursor:pointer;font-size:13px}
.trdp .dme{display:flex;align-items:center;gap:10px;margin:0 0 12px}.trdp .dme b{color:#fff}
.trdp .wtabs{display:flex;gap:6px;align-items:center;border-bottom:1px solid var(--g-line,#2b2e33);margin-bottom:6px;padding-bottom:8px}
.trdp .wtabs button{background:none;border:0;border-bottom:2px solid transparent;color:#9aa0a8;padding:6px 4px;margin-right:10px;cursor:pointer;font-size:14px;font-weight:600}.trdp .wtabs button small{color:#6a6f77;font-weight:400;margin-left:3px}
.trdp .wtabs button.on{color:#fff;border-bottom-color:var(--g-accent,#7ab8e8)}.trdp .wtabs .wrl{margin-left:auto;margin-right:0;font-size:16px}
.trdp .wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px}
.trdp .wp{display:flex;align-items:baseline;gap:2px;min-width:0;padding:7px 10px;background:#24272c;border-left:3px solid #3a3d43;font-size:13px}.trdp .wp b{font-weight:600;color:#e6e7ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.trdp .wp span{color:#7d828a;font-size:11.5px;flex:none}.trdp .wp b{display:inline!important;min-width:0}
.trdp .wp.wdn{background:#2d2333;border-left-color:#c79bdc}.trdp .wp.wpv{opacity:.5}
.trdp .wbar{height:6px;background:#23262b;border-radius:3px;overflow:hidden;max-width:360px}.trdp .wbar i{display:block;height:100%;background:var(--g-accent,#7ab8e8);transition:width .3s}
@media (max-width:760px){.trdp{grid-template-columns:1fr;align-content:start}.trdp .dl{border-right:0;border-bottom:1px solid var(--g-line,#2b2e33)}.trd{padding:0}.trdp{border-radius:0;min-height:100%}}
`; document.head.appendChild(ds); }
  function draw() {
    if (!window.gt) return;
    if (err) { s.innerHTML = `<div class="card"><p class="mute">${esc(err)}</p><button id="tre">Try again</button></div>`; return; }
    if (!DEF || !S) {
      if (loading && s.querySelector('.gtld')) return;
      s.innerHTML = loading ? (window.gtLoader ? window.gtLoader('Loading your triumphs', { slow: 'The first time, this downloads the triumph list, so it can take a minute.' }) : '<div class="card"><p class="mute">Loading your triumphs…</p></div>') : '<div class="card"><p class="mute">Sign in on the Vault tab first.</p></div>'; return;
    }
    let body = '';
    const root = tab === 'seal' ? S.seals : S.cat;
    const sealIds = (DEF.node[S.seals] ? DEF.node[S.seals].c : []).filter((c) => DEF.node[c] && counts(c)[1]);
    const sealDone = sealIds.filter((c) => sealInfo(c).done).length, gilded = sealIds.filter((c) => sealInfo(c).gilded).length;
    const qm = (h) => !q || ((gtLh(DEF.rec[h].n) + ' ' + gtLh(DEF.rec[h].d)).toLowerCase().includes(q));
    const catIds = () => { const hit = Object.keys(DEF.node).filter((k) => /catalyst/i.test(DEF.node[k].n) && (DEF.node[k].r.length || DEF.node[k].c.length)); return [...new Set(hit.flatMap((k) => [...allRecs(+k, new Set(), new Set())]))].filter((h) => DEF.rec[h] && /catalyst/i.test(DEF.rec[h].n)); };
    if (q && !['cat', 'exo', 'trk', 'near', 'plan'].includes(tab)) {
      const ids = [...new Set([...allRecs(S.cat, new Set(), new Set()), ...allRecs(S.seals, new Set(), new Set()), ...catIds()])].filter((h) => pass(h) && qm(h));
      body = sortRecs(ids).slice(0, 80).map(recHTML).join('') || '<p class="mute">Nothing matches.</p>';
    } else if (tab === 'trk') {
      const ids = [...new Set([...S.tracked, ...PIN()])].filter((h) => DEF.rec[h] && qm(h));
      body = sortRecs(ids).map(recHTML).join('') || '<p class="mute">Nothing tracked yet. Press Track on any triumph to keep it here. Triumphs you track in the game show up here too.</p>';
    } else if (tab === 'near') {
      const all = [...allRecs(S.cat, new Set(), new Set()), ...allRecs(S.seals, new Set(), new Set())].filter((h) => DEF.rec[h] && !hidden(h) && !isDone(h) && pct(h) > 0 && qm(h));
      body = all.sort((x, y) => pct(y) - pct(x)).slice(0, 60).map(recHTML).join('') || '<p class="mute">Nothing in progress yet.</p>';
    } else if (tab === 'cat') {
      const passC = (h) => { const dn = isDone(h); return !(filt === 'todo' && dn) && !(filt === 'done' && !dn); };
      const ids = catIds().filter((h) => passC(h) && qm(h));
      const hid = (h) => { const st = state(h); return !st || st[0] & 24 ? 1 : 0; };
      body = sortRecs(ids).sort((a, b) => hid(a) - hid(b)).map(recHTML).join('') || `<p class="mute">${q ? 'No catalyst matches that search.' : 'No catalyst triumphs found.'}</p>`;
    } else if (tab === 'exo') body = exoHTML();
    else if (tab === 'plan') body = planHTML();
    else if (tab === 'seal') body = sealsHTML();
    else {
      const n = DEF.node[root];
      body = n ? n.c.map((c) => nodeHTML(c, 0)).join('') : '<p class="mute">Triumph list not found.</p>';
    }
    const tb = (k, l) => `<button data-tab="${k}" class="${tab === k && !q ? 'on' : ''}">${l}</button>`;
    const fb = (k, l) => `<button data-f="${k}" class="${filt === k ? 'on' : ''}">${l}</button>`;
    const sb = (k, l) => `<button data-sort="${k}" class="${sortM === k ? 'on' : ''}">${l}</button>`;
    const side = sideHTML();
    s.innerHTML = `<div class="card"><div class="tsum tscore"><div><b class="gold">${S.score.active.toLocaleString()}</b><span>Active score</span></div><div><b>${S.score.lifetime.toLocaleString()}</b><span>Lifetime</span></div><div><b class="grn">${sealDone}<small style="font-size:14px;color:var(--mute)"> / ${sealIds.length}</small></b><span>Seals complete</span></div><div><b class="gold">${gilded}</b><span>Gilded seals</span></div></div><div class="ttools"><span class="tseg">${tb('seal', 'Seals')}${tb('all', 'Triumphs')}${tb('trk', 'Tracked')}${tb('near', 'Closest to done')}${tb('cat', 'Catalysts')}${tb('exo', 'Exotics')}${tb('plan', 'Planner')}</span><input type="text" id="tq" placeholder="Search triumphs" value="${esc(q)}"><span class="tseg">${fb('all', 'All')}${fb('todo', 'Incomplete')}${fb('done', 'Complete')}</span><span class="tseg">${sb('game', 'Game order')}${sb('close', 'Closest first')}</span><button id="trf" title="Reload from Bungie">&#8635;</button></div></div><div class="twrap${side ? ' side' : ''}"><div class="card tmain">${body}</div>${side}</div>`;
    if (document.activeElement === document.body && q) { const t = document.getElementById('tq'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
    if (tab === 'seal' && !sealOpen && !q) s.querySelectorAll('.seal').forEach((n) => { const ic = n.dataset.ic; if (ic && !COL()[ic]) tint(icon(ic), ic, n); });
  }
  async function load(force) {
    if (loading) return; loading = true; err = ''; draw();
    let quick = false;
    try {
      const fr = window.gt.trState(); fr.catch(() => {});
      const sv = !S && window.gt.saved ? window.gt.saved({ ch: 'tr:state' }).catch(() => null) : null;
      if (!DEF) { DEF = await window.gt.trDefs(); fillIcons(); }
      const o = sv && (await sv); if (o) { S = o.v; quick = true; draw(); }
      S = await fr; Object.keys(memo).forEach((k) => delete memo[k]);
    } catch (e) { if (!quick) err = 'Could not load triumphs: ' + String((e && e.message) || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, ''); }
    loading = false; draw();
  }
  s.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#tre') || t.closest('#trf')) { load(true); return; }
    const hb = t.closest('[data-how]'); if (hb) { const k = hb.dataset.how; hw[k] = !hw[k]; draw(); return; }
    const ex = t.closest('[data-exi]'); if (ex) { openExo(+ex.dataset.exi); return; }
    const gg = t.closest('[data-g]'); if (gg) { window.open('https://www.google.com/search?q=' + gg.dataset.g); return; }
    const g2 = t.closest('[data-g2]'); if (g2) { window.open('https://www.youtube.com/results?search_query=' + g2.dataset.g2); return; }
    const pn = t.closest('[data-pin]'); if (pn) { const h = +pn.dataset.pin, a = PIN(); savePIN(a.includes(h) ? a.filter((x) => x !== h) : [...a, h]); draw(); return; }
    const rdb = t.closest('[data-rd]'); if (rdb) { openDet(+rdb.dataset.rd); return; }
    const sq = t.closest('[data-sq]'); if (sq) { q = sq.dataset.sq.toLowerCase(); const ti = document.getElementById('tq'); if (ti) ti.value = sq.dataset.sq; draw(); return; }
    const plb = t.closest('[data-pl]'); if (plb) { const k = plb.dataset.pl, a = PLS(); try { localStorage.setItem('gt.tplan', JSON.stringify(a.includes(k) ? a.filter((z) => z !== k) : [...a, k])); } catch (er) {   } draw(); return; }
    if (t.closest('#exor')) { exoLoad(); draw(); return; }
    const exs = t.closest('[data-exs]'); if (exs) { exoF.show = exs.dataset.exs; draw(); return; }
    const exk = t.closest('[data-exk]'); if (exk) { exoF.kind = exk.dataset.exk; draw(); return; }
    const tb = t.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; q = ''; sealOpen = 0; draw(); return; }
    const f = t.closest('[data-f]'); if (f) { filt = f.dataset.f; draw(); return; }
    const so = t.closest('[data-sort]'); if (so) { sortM = so.dataset.sort; draw(); return; }
    if (t.closest('[data-sealback]')) { sealOpen = 0; draw(); return; }
    const sl = t.closest('[data-seal]'); if (sl) { sealOpen = +sl.dataset.seal; draw(); window.scrollTo(0, 0); return; }
    const rr = t.closest('.tr[data-r]'); if (rr && !t.closest('button,a,input,select,.howp')) { openDet(+rr.dataset.r); return; }
    const nh = t.closest('[data-n]'); if (nh) { const k = nh.dataset.n; open[k] = !open[k]; draw(); }
  });
  s.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-exi]')) { e.preventDefault(); openExo(+e.target.dataset.exi); } });
  s.addEventListener('input', (e) => { if (e.target.id === 'tq') { q = e.target.value.toLowerCase().trim(); clearTimeout(s._t); s._t = setTimeout(draw, 250); } });
  b.onclick = () => { window.show('triumphs'); if (!S) load(); else draw(); };
})();

(() => {
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  if (!nav || !vsec) return;
  const s = document.createElement('section'); s.id = 'hub'; s.className = 'gdark'; vsec.parentNode.appendChild(s);
  const b = document.createElement('button'); b.textContent = 'Hub'; b.dataset.t = 'hub';
  const anchor = nav.querySelector('[data-t=triumphs]'); nav.insertBefore(b, anchor ? anchor.nextSibling : null);
  const st = document.createElement('style');
  st.textContent = `
:root[data-gsec="hub"] main > #hub{max-width:none!important;margin:0!important;zoom:1!important;padding:0 12px}
#hub .hbar{display:flex;align-items:center;gap:6px;padding:8px 0;flex-wrap:wrap}
#hub .hbar button{border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn);padding:6px 14px;cursor:pointer;letter-spacing:0;text-transform:none;font-size:12px}
#hub .hbar button.on{background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff);border-color:#8fb3d9}
#hub .hbar .sp{margin-left:auto;display:flex;gap:6px}
#hub .hbar .sp button{letter-spacing:0;text-transform:none;font-size:12px;padding:4px 10px}
#hub .hhero{position:relative;overflow:hidden;margin:6px 0 4px;padding:22px 24px;border:1px solid var(--g-line);border-radius:8px;background:radial-gradient(120% 140% at 100% 0,var(--g-accent-soft,rgba(122,184,232,.16)),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0)),var(--g-panel)}
#hub .hhero small{font-size:11px;letter-spacing:0;text-transform:none;color:var(--g-accent,#7ab8e8);font-weight:700}#hub .hhero h2{border:0!important;padding:0!important;margin:4px 0 6px;font-size:24px;color:#fff;font-weight:600;letter-spacing:.5px}#hub .hhero p{margin:0;color:#aeb3bb;font-size:13.5px;max-width:560px}
.hhero{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.hdisc{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:#5865f2;color:#fff!important;font-weight:700;font-size:14px;text-decoration:none!important;box-shadow:0 6px 18px rgba(88,101,242,.35)}.hdisc:hover{background:#4752c4}
#hub .hsec{display:flex;align-items:baseline;gap:10px;margin:20px 0 0}#hub .hsec h4{margin:0;font-size:12px;letter-spacing:0;text-transform:none;color:#d9dce1;font-weight:700}#hub .hsec span{color:#8b8f97;font-size:12.5px}
#hub .hgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:10px}#hub .hcard{min-height:140px}
#hub .hcard{position:relative;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--hc) 10%,transparent),transparent 55%),var(--g-panel);border:1px solid color-mix(in srgb,var(--hc) 28%,var(--g-line,#2b2e33));border-radius:8px;padding:16px 18px;cursor:pointer;display:flex;flex-direction:column;gap:8px;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}
#hub .hcard::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--hc)}
#hub .hcard:hover{border-color:color-mix(in srgb,var(--hc) 60%,transparent);box-shadow:0 10px 26px rgba(0,0,0,.35),0 0 calc(26px * var(--gt-glow,.55)) calc(-8px) var(--hc);transform:translateY(-2px)}
#hub .hct{display:flex;align-items:center;gap:10px;min-width:0}#hub .hct h3{flex:1;min-width:0;overflow-wrap:anywhere}#hub .hct .hmpin{margin-left:auto;flex:none}
#hub .hmono{flex:none;width:34px;height:34px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:800 13px/1 'Open Sans',system-ui,sans-serif;letter-spacing:.5px;color:#fff;background:linear-gradient(145deg,color-mix(in srgb,var(--hc) 75%,#fff 0%),color-mix(in srgb,var(--hc) 55%,#000));box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
#hub .hcard h3{margin:0;font-size:14px;letter-spacing:0;line-height:1.25;text-transform:none;color:#fff;font-weight:600}
#hub .hcard p{margin:0;color:var(--mute);font-size:13px;line-height:1.45}
#hub .hcard .go{margin-top:auto;font-size:12px;letter-spacing:0;text-transform:none;color:var(--hc);transition:letter-spacing .18s}#hub .hcard:hover .go{letter-spacing:2.6px}
#hub .hnote{color:var(--mute);font-size:12px;margin-top:14px}
#hub .cpbox{height:calc(100vh - 190px);min-height:360px;border:1px solid var(--g-line);background:#0b0c0f}
#hub webview{width:100%;height:100%;display:flex}
#hub .cpmsg{padding:30px;text-align:center;color:var(--mute)}
#hub .hcard .go .nt{display:inline-block;margin-left:4px;font-size:13px}
#hub.webm .hbar .sp{display:none!important}
#hub.webm .hcard:hover .go{color:#fff}
#hub{padding-bottom:28px!important}
#hub .hhero{display:flex;align-items:center;gap:22px;flex-wrap:wrap}
#hub .hhero>div:first-child{flex:1 1 300px;min-width:0}
#hub .hlive{display:flex;gap:10px;flex:2 1 420px;flex-wrap:wrap}
#hub .hlv{flex:1 1 130px;min-width:0;text-align:left;cursor:pointer;background:rgba(0,0,0,.28);border:1px solid var(--g-line);border-radius:8px;padding:10px 14px;color:inherit;font:inherit;transition:border-color .15s}
#hub .hlv:hover{border-color:var(--g-accent,#7ab8e8)}
#hub .hlv .hlk{display:block;font-style:normal;font-size:11px;letter-spacing:0;text-transform:none;color:#9aa0a8;font-weight:700}
#hub .hlv b{display:block;margin-top:3px;font-size:20px;color:#fff;font-weight:700;white-space:nowrap}
#hub .hlv span{display:block;font-size:12px;color:var(--mute)}
#hub .hlv.hxon{border-color:rgba(232,199,74,.5)}#hub .hlv.hxon b{color:#e8c74a}
#hub .hcard{cursor:pointer;min-height:122px}
#hub .hshow{margin-left:auto;flex:none;font-size:11px;padding:4px 9px;border-radius:6px;border:1px solid var(--g-line);background:rgba(255,255,255,.05);color:#cfd2d8;cursor:pointer}
#hub .hshow:hover{border-color:var(--hc);color:#fff}
#hub .hempty{margin-top:10px;padding:14px 16px;border:1px dashed var(--g-line);border-radius:8px;color:var(--mute);font-size:13px}
#hub .hhid .hcard{border-style:dashed}`;
  document.head.appendChild(st);
  const DESC = {
    home: 'Your dashboard: pinned items, loadouts and what is happening this week.',
    vault: 'All your gear across characters and the vault. Move, equip, search and tag.',
    guides: 'Raid, dungeon and exotic mission guides, encounter by encounter.',
    loadouts: 'Save full loadouts with subclass, mods and armor, then equip them in one click.',
    builds: 'Community builds you can import straight into your loadouts.',
    weapons: 'God rolls, the Finder and the Wish list maker in one place.',
    godrolls: 'God rolls for every weapon and how close your copies are.',
    activity: 'Rotations, lost sectors, Xûr, bounties, vendors and your activity history.',
    finder: 'Look up any weapon or armor: perks, stats and where it drops.',
    clan: 'Your clan roster with Bungie names, weekly clan rewards and who is online.',
    triumphs: 'Triumphs, seals, catalysts and your exotic collection.',
    collections: 'Every weapon, armor piece, ship, sparrow, ghost and emblem, and which ones you have.',
    report: 'Look up anyone by Bungie name: raid and dungeon clears, fastest times, lowmans and flawless runs.',
    targets: 'What to farm and buy next for the gear and upgrades you want.',
    check: 'Your weekly checklist: pinnacles, vendors and the things you do every reset.',
    notes: 'Your own notes, kept with your account.',
    organizer: 'Every weapon and armor piece in one sortable table.',
    optimizer: 'Find the armor sets that hit the stats you want, with set bonuses and exotics.',
    wishmaker: 'Make your own wish lists of the rolls you want and share them.',
  };
  const COL = { home: '#7ab8e8', vault: '#ceae33', guides: '#e8a53a', loadouts: '#7fb6e8', builds: '#e2675c', godrolls: '#b98cf0', weapons: '#b98cf0', activity: '#4fb6c9', finder: '#6aa6e0', clan: '#5fbf8f', triumphs: '#e8c74a', collections: '#5fb0d9', report: '#e5c158', targets: '#d36b8f', check: '#8fd16a', notes: '#c9a37a', organizer: '#9aa6b8', optimizer: '#7d8cf0', wishmaker: '#e07ab8' };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mono = (n) => String(n).split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const span = (ms) => { const m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60; return d ? `${d}d ${h}h` : h ? `${h}h ${mm}m` : `${mm}m`; };
  const nextAt = (dow) => { const n = new Date(), t = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), 17)); if (dow == null) { if (t <= n) t.setUTCDate(t.getUTCDate() + 1); return t; } let add = (dow - t.getUTCDay() + 7) % 7; if (add === 0 && t <= n) add = 7; t.setUTCDate(t.getUTCDate() + add); return t; };
  const live = () => {
    const now = Date.now(), day = nextAt(), wk = nextAt(2), fri = nextAt(5), xur = fri > wk;
    return `<div class="hlive"><button class="hlv" data-hgo="rot" title="Open Rotations"><i class="hlk">Daily reset</i><b>${span(day - now)}</b><span>New lost sectors and bounties</span></button>`
      + `<button class="hlv" data-hgo="rot" title="Open Rotations"><i class="hlk">Weekly reset</i><b>${span(wk - now)}</b><span>Featured raids, dungeons and Pantheon</span></button>`
      + `<button class="hlv${xur ? ' hxon' : ''}" data-hgo="xur" title="Open Xûr"><i class="hlk">Xûr</i><b>${xur ? 'Here now' : span(fri - now)}</b><span>${xur ? 'Leaves in ' + span(wk - now) : 'Until he arrives'}</span></button></div>`;
  };
  const barN = () => (document.documentElement.dataset.uin === 'orbit' ? 'menu' : 'top bar');
  const card = (id, n, hid) => `<div class="hcard" data-ht="${esc(id)}" role="button" tabindex="0" style="--hc:${COL[id] || '#9aa6b8'}"><div class="hct"><span class="hmono">${esc(mono(n))}</span><h3>${esc(n)}</h3>${hid ? `<button type="button" class="hshow" data-hshow="${esc(id)}" title="Put ${esc(n)} back on the ${barN()}">Show on ${barN()}</button>` : ''}</div><p>${esc(DESC[id] || '')}</p><span class="go">Open &rsaquo;</span></div>`;
  const draw = () => {
    const L = (window.__gtnav && window.__gtnav.list ? window.__gtnav.list() : []).filter(([id]) => id !== 'hub' && id !== 'settings');
    const hid = L.filter((x) => x[2]), rest = L.filter((x) => !x[2]);
    s.innerHTML = `<div class="hhero"><div><h2>Pathfinder Tools</h2><p>Every tab, including the ones you've hidden.</p></div>${live()}<a class="hdisc" href="https://discord.gg/rJXsgHdcMY" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M19.5 5.3A17 17 0 0 0 15.3 4l-.5 1a15.6 15.6 0 0 0-5.6 0l-.5-1a17 17 0 0 0-4.2 1.3C1.9 9.3 1.2 13.2 1.6 17a17 17 0 0 0 5.2 2.6l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12.2 12.2 0 0 0 10.8 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a17 17 0 0 0 5.2-2.6c.5-4.4-.8-8.3-2.9-11.7zM8.7 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1zm6.6 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1z"/></svg>Join our Discord</a></div>`
      + `<div class="hhid"><div class="hsec"><h4>Hidden from your ${barN()}</h4></div>${hid.length ? `<div class="hgrid">${hid.map(([id, n]) => card(id, n, 1)).join('')}</div>` : '<div class="hempty">Nothing hidden. Tabs you hide in Settings, Appearance, Tabs end up here.</div>'}</div>`
      + `<div class="hsec"><h4>On your ${barN()}</h4></div><div class="hgrid">${rest.map(([id, n]) => card(id, n, 0)).join('')}</div>`;
  };
  const openTab = (id) => { const nb = nav.querySelector('button[data-t="' + CSS.escape(id) + '"]'); if (nb) nb.click(); else if (window.show) window.show(id); window.scrollTo(0, 0); };
  s.addEventListener('click', (e) => {
    const sh = e.target.closest('[data-hshow]'); if (sh) { e.stopPropagation(); if (window.__gtnav) window.__gtnav.set(sh.dataset.hshow, false); return; }
    const g = e.target.closest('[data-hgo]'); if (g) { const A = window.__gta; if (A && A.open) A.open(g.dataset.hgo); else openTab('activity'); return; }
    const c = e.target.closest('[data-ht]'); if (c) openTab(c.dataset.ht);
  });
  s.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-ht]')) { e.preventDefault(); openTab(e.target.dataset.ht); } });
  window.addEventListener('gtnavchange', () => { if (s.firstChild) draw(); });
  setInterval(() => { if (s.classList.contains('on') || s.offsetParent) { const l = s.querySelector('.hlive'); if (l) l.outerHTML = live(); } }, 60000);
  window.__gthub = { url: () => '', web: false };
  b.onclick = () => { show('hub'); draw(); };
})();

(() => {
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  if (!nav || !vsec || !window.gt || !window.gt.colDefs) return;
  const s = document.createElement('section'); s.id = 'collections'; s.className = 'gdark'; vsec.parentNode.appendChild(s);
  const b = document.createElement('button'); b.textContent = 'Collections'; b.dataset.t = 'collections';
  const anchor = nav.querySelector('[data-t=triumphs]'); nav.insertBefore(b, anchor ? anchor.nextSibling : null);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (p) => (/^\/[\w./%-]{1,300}$/.test(String(p || '')) ? 'https://www.bungie.net' + p : '');
  const clean = (e) => String((e && e.message) || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
  const st = { D: null, S: null, err: '', busy: 0, path: [], q: '', f: 'all' };
  let CNT = {};
  const css = document.createElement('style');
  css.textContent = `
:root[data-gsec="collections"] main > #collections{max-width:none!important;margin:0!important;zoom:1!important;padding:12px 16px 28px}
#collections .clh{display:flex;align-items:flex-end;gap:20px;flex-wrap:wrap;padding:20px 24px;border:1px solid var(--g-line,#2b2e33);border-radius:16px;background:radial-gradient(70% 140% at 100% 0,color-mix(in srgb,#5fb0d9 14%,transparent),transparent 60%),var(--g-panel,#1a1c20)}
#collections .clh>div:first-child{flex:1 1 320px;min-width:0}
#collections .clh h2{margin:0 0 4px;font-size:26px;color:#fff;border:0!important;padding:0!important}
#collections .clh p{margin:0;color:#aeb4bd;font-size:14px}
#collections .clbig{flex:0 1 340px;min-width:220px}
#collections .clbig b{font-size:28px;color:#fff}#collections .clbig span{color:#9aa1ab;font-size:13px;margin-left:6px}
#collections .clbar{height:8px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:6px}#collections .clbar i{display:block;height:100%;background:#5fb0d9;border-radius:4px}
#collections .cltools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0 4px}
#collections .cltools input{flex:1 1 260px;min-width:0;padding:9px 12px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:rgba(0,0,0,.25);color:#fff;font:inherit}
#collections .clseg{display:flex;border:1px solid var(--g-line,#2b2e33);border-radius:10px;overflow:hidden}
#collections .clseg button{border:0;background:none;color:#cfd2d8;padding:8px 14px;cursor:pointer;font:inherit;font-size:13px}
#collections .clseg button.on{background:#f2b441;color:#16181b;font-weight:700}
#collections .clcats{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#collections .clcats button{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:var(--g-panel,#1a1c20);color:#e3e6ea;cursor:pointer;font:inherit;font-size:13px}
#collections .clcats button img{width:20px;height:20px}#collections .clcats button small{color:#8b929c}
#collections .clcats button.on{border-color:#5fb0d9;box-shadow:0 0 0 1px #5fb0d9}
#collections .clcrumb{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0 10px;font-size:13px;color:#8b929c}
#collections .clcrumb button{border:0;background:none;color:#7ab8e8;cursor:pointer;font:inherit;padding:0}
#collections .clnodes{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:16px}
#collections .clnode{display:flex;gap:12px;align-items:center;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid var(--g-line,#2b2e33);background:var(--g-panel,#1a1c20);color:inherit;cursor:pointer;font:inherit}
#collections .clnode:hover{border-color:#5fb0d9}
#collections .clnode img{width:40px;height:40px;flex:none}
#collections .clnode div{flex:1;min-width:0}#collections .clnode b{display:block;color:#fff;font-size:14px}
#collections .clnode small{color:#9aa1ab;font-size:12px}#collections .clnode.done small{color:#5fd38a}
#collections .clgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#collections .clit{display:flex;gap:10px;align-items:center;text-align:left;padding:8px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:rgba(255,255,255,.025);color:inherit;cursor:pointer;font:inherit;min-width:0}
#collections .clit:hover{border-color:#5fb0d9}
#collections .clit .ci{position:relative;flex:none;width:48px;height:48px;border-radius:6px;overflow:hidden;background:#0d0f13}
#collections .clit .ci img{width:100%;height:100%;display:block}
#collections .clit.miss .ci img{filter:grayscale(1) brightness(.45)}
#collections .clit.got .ci::after{content:'✓';position:absolute;right:2px;bottom:2px;width:16px;height:16px;border-radius:50%;background:#5fd38a;color:#0d1a12;font:700 11px/16px system-ui,sans-serif;text-align:center}
#collections .clit div{min-width:0}#collections .clit b{display:block;font-size:13px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#collections .clit.miss b{color:#9aa1ab}
#collections .clit small{display:block;font-size:11.5px;color:#8b929c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#collections .clempty{padding:24px;text-align:center;color:#9aa1ab;border:1px dashed var(--g-line,#2b2e33);border-radius:12px}
#clm{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:flex;align-items:flex-start;justify-content:center;padding:10vh 16px}
#clm .clp{position:relative;width:min(460px,100%);background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:14px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#clm .clph{display:flex;gap:14px;align-items:center;margin-right:28px}#clm .clph img{width:64px;height:64px;border-radius:8px}
#clm h3{margin:0;color:#fff;font-size:18px}#clm small{color:#9aa1ab}#clm p{color:#c4c9d1;font-size:13.5px;line-height:1.5;margin:12px 0 0}
#clm .x{position:absolute;right:12px;top:8px;border:0;background:none;color:#9aa1ab;font-size:24px;cursor:pointer}
#clm .ok{color:#5fd38a;font-weight:700}#clm .no{color:#e8c74a;font-weight:700}
@media (max-width:560px){#collections .clgrid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}#collections .clh{padding:16px}}
/* Redesign: categories down the side, richer cards, less empty space */
#collections .clh{padding:16px 20px;align-items:center}#collections .clh h2{font-size:22px}
#collections .clwrap{display:grid;grid-template-columns:230px minmax(0,1fr);gap:14px;align-items:start;margin-top:12px}
#collections .clwrap .clcats{position:sticky;top:12px;flex-direction:column;flex-wrap:nowrap;gap:4px;margin:0;padding:8px;border:1px solid var(--g-line,#2b2e33);border-radius:14px;background:var(--g-panel,#1a1c20)}
#collections .clwrap .clcats button{position:relative;display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:10px;width:100%;padding:9px 10px;border:1px solid transparent;border-radius:10px;background:none;text-align:left;overflow:hidden}
#collections .clwrap .clcats button img{width:28px;height:28px}
#collections .clwrap .clcats button small{font-weight:700;color:#cfd2d8;font-size:12px}
#collections .clwrap .clcats button i{position:absolute;left:10px;right:10px;bottom:4px;height:2px;border-radius:2px;background:rgba(255,255,255,.07)}#collections .clwrap .clcats button i u{display:block;height:100%;border-radius:2px;background:#5fb0d9}
#collections .clwrap .clcats button:hover{background:rgba(255,255,255,.04)}
#collections .clwrap .clcats button.on{background:color-mix(in srgb,#5fb0d9 14%,transparent);border-color:color-mix(in srgb,#5fb0d9 55%,transparent);box-shadow:none}
#collections .clmain{min-width:0}
#collections .clsub{display:flex;align-items:center;gap:12px;margin:0 0 10px}#collections .clsub h3{margin:0;font-size:18px;color:#fff}#collections .clsub span{color:#9aa1ab;font-size:13px}
#collections .clnodes{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
#collections .clnode{position:relative;flex-direction:column;align-items:stretch;gap:10px;padding:14px;border-radius:14px;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,#5fb0d9 9%,transparent),transparent 55%),var(--g-panel,#1a1c20);transition:border-color .15s,transform .15s}
#collections .clnode:hover{transform:translateY(-2px)}
#collections .clnode .cnt{display:flex;gap:12px;align-items:center}
#collections .clnode .cnt img{width:44px;height:44px;padding:4px;border-radius:10px;background:rgba(0,0,0,.35)}
#collections .clnode .cnt em{margin-left:auto;font-style:normal;font-weight:800;font-size:18px;color:#fff}#collections .clnode.done .cnt em{color:#5fd38a}
#collections .clnode .clbar{margin-top:0}#collections .clnode.done .clbar i{background:#5fd38a}
#collections .clnode.done{border-color:color-mix(in srgb,#5fd38a 45%,transparent)}
#collections .clpv{display:flex;gap:4px;min-height:34px}#collections .clpv img{width:34px;height:34px;border-radius:5px;background:#0d0f13;object-fit:cover}#collections .clpv img.m{filter:grayscale(1) brightness(.45)}#collections .clpv span{align-self:center;color:#8b929c;font-size:12px;margin-left:2px}
#collections .clgrid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
#collections .clit{padding:8px 10px 8px 8px;border-radius:12px;background:var(--g-panel,#1a1c20);border-left:3px solid #5fd38a;transition:border-color .15s,transform .15s}
#collections .clit.miss{border-left-color:#4a4f57;background:rgba(255,255,255,.02)}
#collections .clit:hover{transform:translateY(-1px)}
#collections .clit .ci{width:52px;height:52px;border-radius:8px;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
@media (max-width:820px){#collections .clwrap{grid-template-columns:1fr}#collections .clwrap .clcats{position:static;flex-direction:row;flex-wrap:wrap}#collections .clwrap .clcats button{width:auto;grid-template-columns:22px auto auto}#collections .clwrap .clcats button img{width:22px;height:22px}}`;
  document.head.appendChild(css);
  function cnt(h, depth) {
    if (CNT[h]) return CNT[h];
    const n = st.D.node[h], S = st.S.st; let t = 0, g = 0;
    if (n && (depth || 0) < 10) {
      n.k.forEach((k) => { if (S[k] !== undefined) { t++; if (S[k]) g++; } });
      n.c.forEach((c) => { const r = cnt(c, (depth || 0) + 1); t += r[0]; g += r[1]; });
    }
    return (CNT[h] = [t, g]);
  }
  const pct = (r) => (r[0] ? Math.floor((r[1] / r[0]) * 100) : 0);
  const peek = (h) => { const out = [], walk = (x, d) => { const n = st.D.node[x]; if (!n || d > 4 || out.length >= 24) return; n.k.forEach((k) => { if (st.S.st[k] !== undefined && st.D.col[k] && st.D.col[k].i) out.push(k); }); n.c.forEach((c) => walk(c, d + 1)); }; walk(h, 0); return out.sort((p, q) => (st.S.st[p] || 0) - (st.S.st[q] || 0)); };
  const roots = () => { const R = st.D.node[st.S.root], out = R ? R.c.filter((h) => st.D.node[h] && cnt(h)[0]) : []; if (st.D.node[st.S.badges] && cnt(st.S.badges)[0]) out.push(st.S.badges); return out; };
  const item = (k) => { const c = st.D.col[k]; if (!c) return ''; const got = st.S.st[k] === 1; return `<button type="button" class="clit ${got ? 'got' : 'miss'}" data-ck="${k}" title="${esc(c.n)}${c.f ? ', for ' + esc(c.f) : ''}${c.s ? ': ' + esc(c.s) : ''}"><span class="ci">${img(c.i) ? `<img src="${esc(img(c.i))}" alt="" loading="lazy">` : ''}</span><div><b>${esc(c.n)}</b><small>${c.f ? `For ${esc(c.f)}${c.s ? ', ' + esc(c.s) : ''}` : esc(c.s || (got ? 'Collected' : 'Not collected yet'))}</small></div></button>`; };
  const keep = (k) => st.S.st[k] !== undefined && (st.f === 'all' || (st.f === 'got' ? st.S.st[k] === 1 : st.S.st[k] === 0));
  function body() {
    if (st.err) return `<div class="clempty">${esc(st.err)}</div>`;
    if (!st.D || !st.S) return window.gtLoader ? window.gtLoader('Loading your collections', { slow: 'The first time, this downloads the collections list, so it can take a minute.' }) : '<div class="clempty">Loading your collections… the first time this downloads the collections list.</div>';
    const q = st.q.trim().toLowerCase();
    if (q.length >= 2) {
      const all = []; const walk = (h, d, trail) => { const n = st.D.node[h]; if (!n || d > 10) return; n.k.forEach((k) => { const c = st.D.col[k]; if (c && keep(k) && gtLh(c.n).toLowerCase().includes(q)) all.push(k); }); n.c.forEach((c) => walk(c, d + 1)); };
      walk(st.S.root, 0); walk(st.S.badges, 0);
      const list = [...new Set(all)].slice(0, 400);
      return list.length ? `<div class="clcrumb">${list.length}${list.length >= 400 ? '+' : ''} matching "${esc(st.q)}"</div><div class="clgrid">${list.map(item).join('')}</div>` : `<div class="clempty">Nothing in your collections matches "${esc(st.q)}".</div>`;
    }
    const R = roots(); if (!R.length) return '<div class="clempty">Bungie sent no collections for this account.</div>';
    if (!st.path.length || !R.includes(st.path[0])) st.path = [R[0]];
    const cur = st.path[st.path.length - 1], n = st.D.node[cur] || { c: [], k: [] };
    const cats = `<div class="clcats">${R.map((h) => { const x = st.D.node[h], r = cnt(h); return `<button type="button" data-cr="${h}" class="${st.path[0] === h ? 'on' : ''}">${img(x.i) ? `<img src="${esc(img(x.i))}" alt="">` : '<span></span>'}<span>${esc(x.n || 'Badges')}</span><small>${pct(r)}%</small><i><u style="width:${pct(r)}%"></u></i></button>`; }).join('')}</div>`;
    const crumb = st.path.length > 1 ? `<div class="clcrumb">${st.path.map((h, i) => { const x = st.D.node[h] || {}; return i === st.path.length - 1 ? `<span>${esc(x.n)}</span>` : `<button type="button" data-cp="${i}">${esc(x.n)}</button><span>&rsaquo;</span>`; }).join('')}</div>` : '';
    const kids = n.c.filter((h) => st.D.node[h] && cnt(h)[0]);
    const nodes = kids.length ? `<div class="clnodes">${kids.map((h) => { const x = st.D.node[h], r = cnt(h); const pv = peek(h); return `<button type="button" class="clnode${r[1] === r[0] ? ' done' : ''}" data-cn="${h}"><div class="cnt">${img(x.i) ? `<img src="${esc(img(x.i))}" alt="" loading="lazy">` : ''}<div><b>${esc(x.n)}</b><small>${r[1]} of ${r[0]}${r[1] === r[0] ? ' &middot; complete' : ''}</small></div><em>${pct(r)}%</em></div><div class="clbar"><i style="width:${pct(r)}%"></i></div>${pv.length ? `<div class="clpv">${pv.slice(0, 6).map((k) => { const c = st.D.col[k]; return img(c.i) ? `<img src="${esc(img(c.i))}" alt="" loading="lazy" class="${st.S.st[k] === 1 ? '' : 'm'}">` : ''; }).join('')}${r[0] > 6 ? `<span>+${r[0] - 6}</span>` : ''}</div>` : ''}</button>`; }).join('')}</div>` : '';
    const its = n.k.filter(keep);
    const grid = its.length ? `<div class="clgrid">${its.map(item).join('')}</div>` : (!kids.length ? `<div class="clempty">${st.f === 'miss' ? 'You have everything here.' : st.f === 'got' ? 'Nothing collected here yet.' : 'Nothing here.'}</div>` : '');
    const rr = cnt(cur), sub = `<div class="clsub"><h3>${esc(n.n || 'Badges')}</h3><span>${rr[1].toLocaleString()} of ${rr[0].toLocaleString()} &middot; ${pct(rr)}%</span></div>`;
    return `<div class="clwrap">${cats}<div class="clmain">${sub}${crumb}${nodes}${grid}</div></div>`;
  }
  function draw() {
    const tot = st.D && st.S ? cnt(st.S.root) : null;
    const head = `<div class="clh"><div><h2>Collections</h2><p>What you have, what you're missing, and where to get it.</p></div>${tot ? `<div class="clbig"><b>${tot[1].toLocaleString()}</b><span>of ${tot[0].toLocaleString()} collected (${pct(tot)}%)</span><div class="clbar"><i style="width:${pct(tot)}%"></i></div></div>` : ''}</div>
<div class="cltools"><input id="clq" type="search" placeholder="Search your collections (for example Gjallarhorn, sparrow, ghost shell)" value="${esc(st.q)}" autocomplete="off" spellcheck="false" aria-label="Search collections"><div class="clseg">${[['all', 'All'], ['miss', 'Missing'], ['got', 'Collected']].map(([k, l]) => `<button type="button" data-cf="${k}" class="${st.f === k ? 'on' : ''}">${l}</button>`).join('')}</div><button type="button" class="b" data-crl>Refresh</button></div>`;
    const inp = document.getElementById('clq'), bd = s.querySelector('.clbody');
    if (inp && bd && document.activeElement === inp) { bd.innerHTML = body(); s.querySelectorAll('[data-cf]').forEach((x) => x.classList.toggle('on', x.dataset.cf === st.f)); return; }
    s.innerHTML = head + `<div class="clbody">${body()}</div>`;
  }
  async function load(force) {
    if (st.busy) return; st.busy = 1; st.err = ''; if (force) st.S = null; draw();
    let quick = false;
    try {
      const fr = window.gt.colState(); fr.catch(() => {});
      const sv = !force && !st.S && window.gt.saved ? window.gt.saved({ ch: 'col:state' }).catch(() => null) : null;
      const D = st.D || (await window.gt.colDefs()); st.D = D;
      const o = sv && (await sv); if (o) { st.S = o.v; CNT = {}; quick = true; draw(); }
      st.S = await fr; CNT = {};
    }
    catch (e) { if (!quick) st.err = 'Could not load your collections: ' + clean(e); }
    st.busy = 0; draw();
  }
  const GEAR = /rifle|cannon|pistol|shotgun|bow|sword|glaive|launcher|machine gun|sidearm|submachine|trace|helmet|gauntlets|chest armor|leg armor|cloak|bond|mark|ornament/i;
  function openItem(k) {
    const c = st.D && st.D.col[k]; if (!c) return;
    const got = st.S.st[k] === 1;
    if (c.t && GEAR.test(c.t) && window.__gtFinderOpen) { window.__gtFinderOpen(c.n); return; }
    let m = document.getElementById('clm');
    if (!m) { m = document.createElement('div'); m.id = 'clm'; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.x')) { m.remove(); return; } const f = e.target.closest('[data-cfo]'); if (f) { const n = f.dataset.cfo; m.remove(); const nb = nav.querySelector('button[data-t=finder]'); if (nb) nb.click(); setTimeout(() => { if (window.__gtFinderOpen) window.__gtFinderOpen(n); }, 120); } }); }
    const finder = window.__gtFinderOpen && /weapon|armor|helmet|gauntlet|chest|leg|cloak|bond|mark|exotic|rifle|cannon|bow|sword|launcher|shotgun|pistol|machine|glaive/i.test(c.s + ' ' + c.n) ? `<p><button type="button" class="b" data-cfo="${esc(c.n)}">Open in Finder</button></p>` : '';
    m.innerHTML = `<div class="clp" role="dialog" aria-label="${esc(c.n)}"><button type="button" class="x" aria-label="Close">&times;</button><div class="clph">${img(c.i) ? `<img src="${esc(img(c.i))}" alt="">` : ''}<div><h3>${esc(c.n)}</h3>${c.f ? `<small>Ornament for ${esc(c.f)}</small><br>` : ''}<small class="${got ? 'ok' : 'no'}">${got ? '✓ Collected' : 'Not collected yet'}</small></div></div><p><b>Where it comes from:</b> ${esc(c.s || 'Bungie does not say.')}</p>${(() => { const vp = window.__gtVaulted ? window.__gtVaulted(c.s) : ''; return vp ? `<p class="no">${esc(vp.charAt(0).toUpperCase() + vp.slice(1))} is no longer in the game, so this can't be earned right now${got ? '' : ' unless Bungie brings it back'}.</p>` : ''; })()}${(() => { const l = window.__gtEnc ? window.__gtEnc(c.n, c.t, c.s) : []; return l.length ? `<p><b>Drops from:</b> ${l.map(esc).join('; ')}</p>` : ''; })()}${finder}</div>`;
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('clm')) { document.getElementById('clm').remove(); } });
  let qT = 0;
  s.addEventListener('input', (e) => { if (e.target.id === 'clq') { st.q = e.target.value; clearTimeout(qT); qT = setTimeout(draw, 200); } });
  s.addEventListener('click', (e) => {
    const t = e.target;
    const cf = t.closest('[data-cf]'); if (cf) { st.f = cf.dataset.cf; draw(); return; }
    if (t.closest('[data-crl]')) { load(true); return; }
    const cr = t.closest('[data-cr]'); if (cr) { st.path = [+cr.dataset.cr]; st.q = ''; const i = document.getElementById('clq'); if (i) i.value = ''; draw(); return; }
    const cp = t.closest('[data-cp]'); if (cp) { st.path = st.path.slice(0, +cp.dataset.cp + 1); draw(); return; }
    const cn = t.closest('[data-cn]'); if (cn) { st.path.push(+cn.dataset.cn); draw(); window.scrollTo(0, 0); return; }
    const ck = t.closest('[data-ck]'); if (ck) openItem(+ck.dataset.ck);
  });
  b.onclick = () => { show('collections'); if (!st.D || !st.S) load(); else draw(); };
})();

(() => {
  if (!window.gt || !window.gt.muList) return;
  const gt = window.gt;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = (e) => String((e && e.message) || e || 'unknown error').replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '').slice(0, 220);
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const mb = (b) => (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + ' MB';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, String(v)); } catch (e) { return null; } return null; };
  const allowed = () => !!(window.__gtFlag && window.__gtFlag('opt-music', false)) && (!window.__gtPfaOn || window.__gtPfaOn());
  const M = { songs: [], tk: '', base: '', used: 0, max: 0, per: 0, at: 0, err: '', busy: 0, cur: '', open: false, shuffle: ls('gt.mu.sh') === '1', rep: ls('gt.mu.rp') || 'off', hist: [], seek: false };
  const A = new Audio(); A.preload = 'metadata';
  A.volume = Math.max(0, Math.min(1, Number(ls('gt.mu.vol') || 0.6)));
  let muted = false;
  const canPop = () => !window.__GT_WEB__ && !!(window.gt && gt.muPop);
  const popH = (sz) => canPop() ? `<button type="button" class="mub mupop${M.popped ? ' on' : ''}" data-mua="popout" aria-pressed="${!!M.popped}" aria-label="${M.popped ? 'Close the pop-out player' : 'Pop out the player'}" title="${M.popped ? 'Close the pop-out player' : 'Pop out the player (stays on top of other windows)'}">${ic('popout', sz)}</button>` : '';
  const src = (s) => `${M.base}/music/${s.id}?tk=${encodeURIComponent(M.tk)}`;
  const cov = (s) => (s && s.c ? `${M.base}/music/c/${s.id}?tk=${encodeURIComponent(M.tk)}&v=${s.c}` : '');
  const offH = () => (M.off ? '<p class="muoff">🔴 Music server offline. Playing the backup songs.</p>' : '');
  const song = () => M.songs.find((x) => x.id === M.cur) || null;
  const hue = (s) => { let h = 0; for (const c of String((s && s.t) || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const art = (s, cls) => { const u = cov(s); return u ? `<img class="${cls}" src="${esc(u)}" alt="" loading="lazy">` : `<span class="${cls} mufake" style="--h:${hue(s)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg></span>`; };
  const IC = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>', pause: '<rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/>',
    prev: '<path d="M18 5v14L8 12z" fill="currentColor" stroke="none"/><path d="M6 5v14"/>', next: '<path d="M6 5v14l10-7z" fill="currentColor" stroke="none"/><path d="M18 5v14"/>',
    sh: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', rp: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    eq: '<path d="M5 21v-7M5 10V3M12 21v-9M12 8V3M19 21v-5M19 12V3M2.5 14h5M9.5 8h5M16.5 16h5"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>', mute: '<path d="M11 5 6 9H2v6h4l5 4z" fill="currentColor" stroke="none"/><path d="M22 9l-6 6M16 9l6 6"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>', up: '<path d="M7 14l5-5 5 5"/>', popout: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="12" y="12" width="6" height="5" rx="1" fill="currentColor" stroke="none"/>', grip: '<circle cx="9" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.4" fill="currentColor" stroke="none"/>', heart: '<path d="M12 20s-7-4.4-9.2-8.6C1.2 8.3 3 4.5 6.6 4.5c2.1 0 3.4 1.2 4.4 2.6.1.2.4.2.5 0 1-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.8 3.8 6.9C19 15.6 12 20 12 20z"/>', heartf: '<path d="M12 20s-7-4.4-9.2-8.6C1.2 8.3 3 4.5 6.6 4.5c2.1 0 3.4 1.2 4.4 2.6.1.2.4.2.5 0 1-1.4 2.3-2.6 4.4-2.6 3.6 0 5.4 3.8 3.8 6.9C19 15.6 12 20 12 20z" fill="currentColor"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', list: '<path d="M4 6h12M4 12h12M4 18h8"/><circle cx="19" cy="17" r="2"/><path d="M21 17V8"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', down: '<path d="M6 9l6 6 6-6"/>', note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  };
  const ic = (k, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;

  const css = document.createElement('style');
  css.textContent = `
#gtmu{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;background:rgba(4,6,10,.6);backdrop-filter:blur(3px);padding:16px}
:is(#gtmu,#music) .mup{position:relative;display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);width:min(980px,100%);height:min(620px,calc(100vh - 32px));border-radius:18px;overflow:hidden;background:#121418;border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.6)}
:is(#gtmu,#music) .munow{position:relative;display:flex;flex-direction:column;gap:14px;padding:24px;background:linear-gradient(180deg,hsla(var(--h,210),55%,32%,.85),#121418 85%);overflow:hidden}
:is(#gtmu,#music) .mucovl{position:relative;display:block;cursor:pointer}:is(#gtmu,#music) .mucovl span{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:rgba(0,0,0,.7);color:#fff;font-size:12.5px;font-weight:600;opacity:0;transition:opacity .15s;white-space:nowrap}:is(#gtmu,#music) .mucovl:hover span,:is(#gtmu,#music) .mucovl:focus-within span{opacity:1}
:is(#gtmu,#music) .munow .mubig{width:100%;aspect-ratio:1;border-radius:12px;object-fit:cover;box-shadow:0 18px 40px rgba(0,0,0,.5);display:block}
:is(#gtmu,#music) .munow h3{margin:2px 0 0;font-size:20px;line-height:1.2;color:#fff;border:0!important;padding:0!important}:is(#gtmu,#music) .munow small{color:#c9cdd4;font-size:13.5px}
:is(#gtmu,#music) .mubar{display:grid;grid-template-columns:38px 1fr 38px;align-items:center;gap:8px;font-size:11.5px;color:#aeb4bd;font-variant-numeric:tabular-nums}:is(#gtmu,#music) .mubar span:last-child{text-align:right}
input.mu-rng{background:linear-gradient(90deg,#fff var(--p,0%),rgba(255,255,255,.2) var(--p,0%))!important;height:4px!important;min-height:0!important;padding:0!important;border:0!important;border-radius:4px!important;box-shadow:none!important;margin:0!important;flex:1 1 auto}
.mu-rng{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:4px;background:linear-gradient(90deg,#fff var(--p,0%),rgba(255,255,255,.2) var(--p,0%));outline:none;margin:0;cursor:pointer}
.mu-rng::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff;opacity:0;transition:opacity .12s}.mu-rng:hover::-webkit-slider-thumb,.mu-rng:focus-visible::-webkit-slider-thumb{opacity:1}
input.mu-rng:hover{background:linear-gradient(90deg,var(--g-accent,#1ed760) var(--p,0%),rgba(255,255,255,.2) var(--p,0%))!important}
:is(#gtmu,#music) .muctl{display:flex;align-items:center;justify-content:center;gap:14px}
.mub{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;color:#c9cdd4}.mub:hover{color:#fff;transform:scale(1.06)}.mub:focus-visible{outline:2px solid var(--g-accent,#1ed760)}.mub.on{color:var(--g-accent,#1ed760)}.mub.on1::after{content:"1";position:absolute;font-size:8px;font-weight:800;margin:14px 0 0 14px}
.mub.mupp{width:52px;height:52px;background:#fff;color:#111}.mub.mupp:hover{transform:scale(1.06);color:#000}
:is(#gtmu,#music) .muvol{display:flex;align-items:center;gap:8px;margin-top:auto}:is(#gtmu,#music) .muvol .mu-rng{max-width:160px}
:is(#gtmu,#music) .mulist{display:flex;flex-direction:column;min-width:0;overflow:hidden}
#gtmuadm .musecpick{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 10px}#gtmuadm .musecpick small{color:#8b8f97;font-size:12px;flex-basis:100%}#gtmuadm .musecb{display:inline-flex;vertical-align:-1px;margin-right:5px;color:#e8b84a}
:is(#gtmu,#music) .muoff{margin:0 22px 8px;padding:6px 10px;border-radius:8px;background:rgba(220,60,60,.14);color:#ffb4b4;font-size:12.5px}:is(#gtmu,#music) .muhd{display:flex;align-items:center;gap:12px;padding:20px 22px 12px}:is(#gtmu,#music) .muhd h2{margin:0;font-size:22px;color:#fff;border:0!important;padding:0!important}:is(#gtmu,#music) .muhd small{color:#8b929c}:is(#gtmu,#music) .muhd .mub{margin-left:auto}
:is(#gtmu,#music) .muq{padding:0 12px 16px;overflow:auto;flex:1}
:is(#gtmu,#music) .mur{display:grid;grid-template-columns:28px 40px minmax(0,1fr) auto 54px;align-items:center;gap:12px;padding:6px 10px;border-radius:8px;cursor:pointer;color:#c9cdd4}
:is(#gtmu,#music) .mur:hover{background:rgba(255,255,255,.06)}:is(#gtmu,#music) .mur.on{background:color-mix(in srgb,var(--g-accent,#1ed760) 8%,transparent)}:is(#gtmu,#music) .mur.on b{color:var(--g-accent,#1ed760)}
:is(#gtmu,#music) .mur i{font-style:normal;text-align:right;font-size:13px;color:#8b929c;font-variant-numeric:tabular-nums}:is(#gtmu,#music) .mur em{font-style:normal;text-align:right;font-size:12.5px;color:#8b929c;font-variant-numeric:tabular-nums}
:is(#gtmu,#music) .mur .muth{width:40px;height:40px;border-radius:5px;object-fit:cover}:is(#gtmu,#music) .mur b{display:block;color:#fff;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}:is(#gtmu,#music) .mur small{display:block;font-size:12.5px;color:#8b929c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:is(#gtmu,#music) .mur:hover i span{display:none}:is(#gtmu,#music) .mur i svg{display:none}:is(#gtmu,#music) .mur:hover i svg,:is(#gtmu,#music) .mur.on.pl i svg{display:inline}:is(#gtmu,#music) .mur.on.pl i span{display:none}
:is(#gtmu,#music) .muempty{padding:40px 20px;text-align:center;color:#8b929c}
#music .mufind{margin:18px 12px 24px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08)}
#music .mufind h3{margin:0 0 10px;font-size:18px;color:#fff}
#music .mufind .muqs{width:min(360px,100%);margin:0 0 10px!important}
#music .mufrow{display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;padding:6px 8px;border-radius:6px}
#music .mufrow:hover{background:rgba(255,255,255,.06)}
#music .mufrow .muth{width:40px;height:40px;border-radius:4px}
#music .mufrow b{display:block;color:#fff;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#music .mufrow small{color:#a0a6af}
#music .mufrow .g{border-radius:999px!important;padding:5px 16px!important;background:transparent!important;border:1px solid #8b929c!important;color:#fff!important}
#music .mufrow .g:hover{border-color:#fff!important;transform:scale(1.04)}
#music .mufnone{color:#8b929c;padding:6px 8px}
.mufake{display:grid;place-items:center;background:linear-gradient(135deg,hsl(var(--h),55%,38%),hsl(calc(var(--h) + 50),60%,22%));color:rgba(255,255,255,.75)}.mufake svg{width:42%;height:42%;fill:none;stroke:currentColor;stroke-width:1.6}
#gtmumini{position:fixed;left:14px;bottom:14px;z-index:9300;display:flex;align-items:center;gap:10px;width:min(420px,calc(100vw - 150px));padding:8px 10px 8px 8px;border-radius:14px;background:rgba(18,20,24,.96);border:1px solid rgba(255,255,255,.09);box-shadow:0 10px 30px rgba(0,0,0,.5);color:#fff}
/* row buttons (heart, add to playlist, remove): shown on hover; a heart that is on always shows */
.muacts{display:flex;align-items:center;gap:2px}.muacts .mub{width:30px;height:30px;opacity:0;transition:opacity .12s}.mur:hover .muacts .mub,.mur:focus-within .muacts .mub,.muacts .mub.muhf.on{opacity:1}
.mub.muhf.on{color:var(--g-accent,#1ed760)}
/* up next, under the controls */
.muup2{flex:1 1 auto;min-height:0;overflow:auto;margin:2px -6px 0;padding:0 6px}.muup2 h4{margin:4px 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#aeb4bd}.muup2 h4 small{text-transform:none;letter-spacing:0;color:#7d8590;font-size:12px;margin-left:4px}.muup2 p{margin:0;color:#8b929c;font-size:13px}
.muupr{display:grid;grid-template-columns:36px minmax(0,1fr);gap:10px;align-items:center;padding:5px 6px;border-radius:8px;cursor:pointer}.muupr:hover{background:rgba(255,255,255,.06)}.muupr .muth{width:36px;height:36px;border-radius:5px;object-fit:cover}.muupr b{display:block;color:#fff;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.muupr small{display:block;color:#8b929c;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* the Music tab: now playing | list | your library, filling the page */
#music{max-width:none!important;margin:0!important;zoom:1!important;padding:12px 16px 16px;box-sizing:border-box}
#music .mut{display:grid;grid-template-columns:clamp(240px,var(--mul,26%),42%) 14px minmax(320px,1fr) 14px clamp(200px,var(--mur,22%),34%);gap:0;width:100%;height:calc(100vh - 108px);min-height:520px;box-sizing:border-box}
#music .mut>div{max-height:100%;border-radius:16px;overflow:hidden;background:#121418;border:1px solid rgba(255,255,255,.08);min-height:0}
#music .mutn{display:flex;flex-direction:column;gap:14px;padding:22px}
#music .mutn .mubig{width:min(100%,58vh);max-width:100%;height:auto;align-self:center}
#music .musplit{position:relative;cursor:col-resize;touch-action:none}#music .musplit::after{content:'';position:absolute;top:50%;left:50%;width:4px;height:44px;margin:-22px 0 0 -2px;border-radius:4px;background:rgba(255,255,255,.14);transition:background .12s,height .12s}#music .musplit:hover::after,#music .musplit.on::after{background:var(--g-accent,#1ed760);height:80px;margin-top:-40px}#music .mut.musz{user-select:none;cursor:col-resize}
#music .mutc{display:flex;flex-direction:column}
#music .mutlh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 22px 10px}
#music .mutlt{display:flex;align-items:center;gap:12px;flex-wrap:wrap;flex:1;min-width:0}#music .mutlt h2{margin:0;font-size:22px;color:#fff;border:0!important;padding:0!important}#music .mutlt small{color:#8b929c}
#music .mutlb{display:flex;gap:6px;flex-wrap:nowrap}#music .mutlb .g{display:inline-flex;align-items:center;gap:6px;height:32px}#music .mutlb .g.bad{border-color:#ff6b61;color:#ff9b93}
#music .muqs{width:220px;max-width:100%;height:34px;margin:0!important}
#music .mutl{flex:1;overflow:auto;padding:0 12px 16px}
#music .mutsd{display:flex;flex-direction:column;gap:6px;padding:18px 14px}#music .mutsd h3{margin:0 6px 6px;font-size:16px;color:#fff;border:0!important;padding:0!important}
#music .mutsdl{display:flex;flex-direction:column;gap:2px;overflow:auto;min-height:0;flex:0 1 auto}
.mulib{all:unset;box-sizing:border-box;display:grid;grid-template-columns:18px minmax(0,1fr) auto;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;cursor:pointer;color:#c9cdd4;font-size:14px}.mulib:hover{background:rgba(255,255,255,.06)}.mulib.on{background:color-mix(in srgb,var(--g-accent,#1ed760) 10%,transparent);color:#fff}.mulib.pl svg{color:var(--g-accent,#1ed760)}.mulib span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mulib small{color:#7d8590;font-size:12px}.mulib:focus-visible{outline:2px solid var(--g-accent,#1ed760)}
.mulibh{margin:12px 10px 4px;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#7d8590}.mulibn{margin:6px 10px;font-size:12.5px;color:#7d8590;line-height:1.45}
.mupf{display:flex;gap:6px;margin:10px 4px 0}.mupf input{flex:1;min-width:0;height:34px;margin:0!important}.mupf .g{height:34px}
@media (max-width:1180px){#music .musplit{display:none}#music .mut{grid-template-columns:minmax(260px,320px) minmax(0,1fr);gap:14px;height:auto}#music .mutn,#music .mutc{height:calc(100vh - 110px)}#music .mutsd{grid-column:1/-1}}
@media (max-width:760px),(max-height:520px){#music .mut{grid-template-columns:1fr!important}#music .mutn{height:auto}#music .mutn .mubig{max-height:200px}#music .mutc{height:70vh}#music .muqs{width:100%}}
/* add to a playlist */
#mupop{position:fixed;z-index:9700;width:240px;max-height:60vh;overflow:auto;padding:10px;border-radius:12px;background:#171a1f;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 50px rgba(0,0,0,.6);color:#c9cdd4;font-size:13.5px}
#mupop b{display:block;margin:2px 4px 8px;color:#fff;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#mupop p{margin:4px;color:#8b929c}
#mupop button[data-mupt]{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;padding:7px 8px;border-radius:8px;cursor:pointer}#mupop button[data-mupt]:hover{background:rgba(255,255,255,.07)}#mupop button[data-mupt].on{color:var(--g-accent,#1ed760)}#mupop button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mupop form{display:flex;gap:6px;margin-top:8px}#mupop input{flex:1;min-width:0;height:32px;margin:0!important}#mupop .g{height:32px}
#gtmufab{position:fixed;right:110px;bottom:14px;z-index:44;width:36px;height:34px;display:flex;align-items:center;justify-content:center;background:#1d2026;color:#e6e7ea;border:1px solid #4a4d54;border-radius:18px;padding:0!important;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}#gtmufab:hover,#gtmufab.on{border-color:var(--g-accent,#8fb3d9);background:#26324a;color:var(--g-accent,#e6e7ea)}body.ovl #gtmufab{display:none}body:has(#vsheet .dp) #gtmufab{visibility:hidden}@media (max-width:760px),(max-height:520px){html.gtweb #gtmufab{bottom:calc(62px + env(safe-area-inset-bottom,0px));width:44px;height:44px;border-radius:50%}}
#gtmumini .mumart{width:44px;height:44px;border-radius:7px;object-fit:cover;flex:none;cursor:pointer}
#gtmumini .mumt{flex:1;min-width:0;cursor:pointer}#gtmumini .mumt b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gtmumini .mumt small{display:block;font-size:11.5px;color:#9aa1ab;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gtmumini .mub{width:32px;height:32px}#gtmumini .mupop.on,#music .mupop.on,#gtmu .mupop.on{color:#c06bff}#gtmumini .mub.mupp{width:36px;height:36px}
#gtmumini .mumv{display:flex;align-items:center;gap:4px;width:110px}
#gtmumini .mumprog::before{content:'';position:absolute;left:0;right:0;bottom:-4px;height:14px}#gtmumini .mumprog{cursor:pointer;touch-action:none;z-index:1;transition:height .1s}#gtmumini .mumprog:hover,#gtmumini .mumprog.on{height:5px!important}#gtmumini .mumprog{position:absolute;left:12px;right:18px;bottom:3px;height:2px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden}#gtmumini .mumprog i{display:block;height:100%;background:var(--g-accent,#1ed760);width:0}
#gtmumini{overflow:hidden;user-select:none;padding-left:4px!important;box-sizing:border-box}#gtmumini.mudrag,#gtmumini.muresz{box-shadow:0 14px 40px rgba(0,0,0,.6)}#gtmumini.mudrag .mumgrip{cursor:grabbing}
#gtmumini .mumgrip{flex:none;display:grid;place-items:center;width:18px;align-self:stretch;cursor:grab;color:#6f7680;touch-action:none;border-radius:6px}#gtmumini .mumgrip:hover{color:#fff;background:rgba(255,255,255,.06)}
#gtmumini .mumrs{position:absolute;touch-action:none;z-index:2}#gtmumini .mumrs.e{top:0;right:0;width:7px;height:100%;cursor:ew-resize}#gtmumini .mumrs.c{right:0;bottom:0;width:14px;height:14px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,rgba(255,255,255,.28) 50%,rgba(255,255,255,.28) 60%,transparent 60%,transparent 72%,rgba(255,255,255,.28) 72%,rgba(255,255,255,.28) 82%,transparent 82%)}
#gtmumini.sized .mumart{width:calc(var(--mh,60px) - 16px);height:calc(var(--mh,60px) - 16px)}#gtmumini.sized .mumt b{font-size:clamp(13px,calc(var(--mh,60px) / 4.2),18px)}#gtmumini.tight .mumv{display:none}
@media (max-width:760px),(max-height:520px){:is(#gtmu,#music) .mup{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);height:calc(100vh - 32px)}:is(#gtmu,#music) .munow{flex-direction:row;flex-wrap:wrap;padding:16px}:is(#gtmu,#music) .munow .mubig{width:96px}:is(#gtmu,#music) .muvol{display:none}#gtmumini .mumv{display:none}}
:root[data-anim="off"] .mub:hover{transform:none}
/* Founder > Music player */
#gtmuadm .mudz{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:26px;border:2px dashed rgba(255,255,255,.18);border-radius:14px;text-align:center;cursor:pointer;color:#c9cdd4;transition:border-color .15s,background .15s}
#gtmuadm .mudz b{color:#fff;font-size:15px}#gtmuadm .mudz small{color:#8b929c}#gtmuadm .mudz svg{width:30px;height:30px;color:var(--g-accent,#1ed760)}
#gtmuadm .mudz.over,#gtmuadm .mudz:hover{border-color:var(--g-accent,#1ed760);background:color-mix(in srgb,var(--g-accent,#1ed760) 6%,transparent)}
#gtmuadm .mumeter{margin:12px 0;font-size:12.5px;color:#9aa1ab}#gtmuadm .mumeter div{height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:5px}#gtmuadm .mumeter i{display:block;height:100%;background:var(--g-accent,#1ed760)}
#gtmuadm .muup{display:flex;flex-direction:column;gap:4px;margin:8px 0}#gtmuadm .muup div{font-size:12.5px;color:#c9cdd4}#gtmuadm .muup .bad{color:#ff9b93}#gtmuadm .muup .ok{color:#7fe0a3}
#gtmuadm .muar{display:grid;grid-template-columns:18px 40px minmax(0,1fr) minmax(0,.8fr) auto auto auto auto auto;gap:10px;align-items:center;padding:6px 8px;border:1px solid var(--g-line,#2b2e33);border-radius:10px;margin-bottom:6px;background:rgba(255,255,255,.02)}
#gtmuadm .muar.dragging{opacity:.4}#gtmuadm .muar.over{outline:2px dashed var(--g-accent,#1ed760)}
#gtmuadm .muar .grip{cursor:grab;color:#6f7680;letter-spacing:-2px}#gtmuadm .muar .muth{width:40px;height:40px;border-radius:5px;object-fit:cover;cursor:pointer}
#gtmuadm .muar input{height:32px;margin:0!important;font-size:13px;min-width:0}
#gtmuadm .mucovb{display:inline-flex;align-items:center;cursor:pointer;white-space:nowrap}#gtmuadm .muar.covover{outline:2px dashed var(--g-accent,#1ed760);background:color-mix(in srgb,var(--g-accent,#1ed760) 6%,transparent)}#gtmuadm .muok{color:#7fe0a3}
#gtmuadm .muar small{color:#8b929c;font-size:12px;white-space:nowrap}
#gtmuadm .muupb{display:flex;gap:8px;margin-top:4px}#gtmuadm .mumore{height:28px;padding:0 12px;font-size:12.5px}#gtmuadm .muar~.mumore{display:block;margin:4px auto 0}#gtmuadm .muar .grip{cursor:grab;padding:6px 2px}#gtmuadm .muedbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 10px}#gtmuadm .muedbar .g.on{border-color:var(--g-accent,#1ed760);color:var(--g-accent,#1ed760)}
#gtmuadm .muar.ro .mut{color:#fff;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gtmuadm .muar.ro .mua{color:#b3b9c2;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gtmuadm .muar.ro .muth{cursor:default}
/* ---- phones (760px and under): laid out like Spotify / Kindred, in the app's own colours (--g-accent, --g-solid) ----
   the list fills the screen, your library is a row of chips, a now-playing bar sits at the bottom, and tapping it opens the
   full-screen player (big cover, seek, controls, up next). The phone-only parts are hidden on bigger screens. */
:is(#gtmu,#music) .munow .mubig.mufake{display:grid!important;place-items:center}
.mumbar,.mumchips,.mufullh,.mumnew{display:none}.mumbarw{display:contents}
/* library chips (All songs, Favourites, playlists, + New) */
.mumchips{gap:8px;overflow-x:auto;scrollbar-width:none!important;margin:2px -14px 0;padding:2px 24px 6px 14px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}.mumchips::-webkit-scrollbar{display:none!important}
.mumchip{all:unset;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.08);color:#e6e7ea;font-size:13.5px;font-weight:500;white-space:nowrap;cursor:pointer;max-width:200px}
.mumchip span{overflow:hidden;text-overflow:ellipsis}.mumchip svg{flex:none}.mumchip.on{background:var(--mua);color:var(--muon)}.mumchip:focus-visible{outline:2px solid var(--mua)}
.mumnew{gap:8px;margin:2px 0 4px}.mumnew input{flex:1;min-width:0;height:38px;margin:0!important}.mumnew .g{height:38px}
@media (max-width:1180px),(max-height:520px){.mumchips{display:flex}.mumnew:not([hidden]){display:flex}}
/* tablets and small windows: the library is the row of buttons above the songs (it used to sit below the page, out of sight) */
@media (min-width:761px) and (min-height:521px) and (max-width:1180px){#music .mutsd{display:none}#music .mumchips{margin:0;padding:2px 28px 10px 22px;flex:none}#music .mumnew{padding:0 22px 8px}#music .muctl{gap:4px}#music .muctl .mub{flex:none}#music .muctl .mub:not(.mupp){width:32px}}
#music .mutlb .g{white-space:nowrap;flex:none}#music .mutlb{flex-wrap:wrap}
/* list or grid: the two buttons next to the search box (gt.mu.vw, kept on this device) */
#music .musrow{display:flex;align-items:center;gap:8px}#music .musrow .muqs{flex:0 1 auto;min-width:0}
#music .muvw{flex:none;display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:rgba(255,255,255,.07)}
#music .muvw button{all:unset;box-sizing:border-box;display:grid!important;place-items:center;width:32px;height:28px;border-radius:7px!important;color:#9aa1ab;cursor:pointer}#music .muvw button:hover{color:#fff}#music .muvw button[aria-pressed="true"]{background:rgba(255,255,255,.16)!important;color:#fff}#music .muvw button:focus-visible{outline:2px solid var(--mua,var(--g-accent,#1ed760))}
@media (max-width:760px),(max-height:520px){
:is(#gtmu,#music,#gtmumini){--mua:var(--g-accent,#1ed760);--muon:var(--g-on-accent,#0a0d12)}
input.mu-rng:hover{background:linear-gradient(90deg,var(--mua) var(--p,0%),rgba(255,255,255,.2) var(--p,0%))!important}
:is(#gtmu,#music) .mu-rng::-webkit-slider-thumb{opacity:1}
:is(#gtmu,#music) .mub:focus-visible{outline-color:var(--mua)}:is(#gtmu,#music) .mub.on,:is(#gtmu,#music) .mub.muhf.on{color:var(--mua)}
/* song rows: cover | title | heart and +, always visible (no hover on a phone); number and length hidden */
:is(#gtmu,#music) .mur{grid-template-columns:48px minmax(0,1fr) auto;gap:12px;padding:6px 4px;border-radius:6px}
:is(#gtmu,#music) .mur>i,:is(#gtmu,#music) .mur>em{display:none}
:is(#gtmu,#music) .mur .muth{width:48px;height:48px;border-radius:4px}
:is(#gtmu,#music) .mur b{font-size:15px;font-weight:500}:is(#gtmu,#music) .mur.on b{color:var(--mua)}
:is(#gtmu,#music) .mur.on{background:transparent}:is(#gtmu,#music) .mur:hover{background:transparent}:is(#gtmu,#music) .mur:active{background:rgba(255,255,255,.07)}
:is(#gtmu,#music) .muacts .mub{opacity:1;width:38px;height:38px;color:#9aa1ab}:is(#gtmu,#music) .muacts .mub.muhf.on{color:var(--mua)}
/* the Music tab: one column that scrolls with the page */
#music{padding:6px 14px calc(92px + env(safe-area-inset-bottom,0px))!important}
#music .mut{display:block!important;height:auto!important;min-height:0}
#music .mut>div{border:0;background:transparent;border-radius:0;overflow:visible}
#music .musplit,#music .mutsd{display:none!important}
#music .mutc{height:auto!important}
#music .mutl{overflow:visible;padding:0 0 8px}
#music .mutlh{padding:10px 0 6px;flex-direction:column;align-items:stretch;gap:12px}
#music .mutlt{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 10px}
#music .mutlt h2{font-size:26px;font-weight:700;letter-spacing:-.01em;grid-column:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#music .mutlt>small{grid-column:1;grid-row:2;font-size:13px}
#music .mutlb{grid-column:2;grid-row:1/span 2;flex-wrap:nowrap;align-items:center;gap:10px}
#music .mutlb .g{height:auto;border:0!important;background:none!important;padding:0!important;font-size:0;gap:0}
#music .mutlb .g svg{width:24px;height:24px}
#music .mutlb .g[data-muplay=shuffle]{color:#c9cdd4}
#music .mutlb .g[data-muplay=list]{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--mua)!important;color:var(--muon)!important;box-shadow:0 8px 22px rgba(0,0,0,.45)}
#music .mutlb .g[data-muplay=list] svg{width:22px;height:22px;margin-left:2px}
#music .mutlb .g[data-mupdel]{font-size:12px;padding:6px 10px!important;border:1px solid rgba(255,255,255,.18)!important;border-radius:999px;color:#c9cdd4}
#music .mutlb .g[data-mupdel].bad{border-color:#ff6b61!important;color:#ff9b93}
#music .muqs{width:100%;height:40px;border-radius:8px!important}
/* the bottom bar: what is playing, tap it for the full player */
.mumbar{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9300;display:grid;grid-template-columns:42px minmax(0,1fr) auto auto;align-items:center;gap:10px;height:58px;padding:0 6px 0 8px;border-radius:10px;overflow:hidden;cursor:pointer;color:#fff;background:linear-gradient(90deg,hsl(var(--h,210) 38% 22%),hsl(var(--h,210) 30% 15%));box-shadow:0 10px 30px rgba(0,0,0,.55);-webkit-tap-highlight-color:transparent}
.mumbar .mumart{width:42px;height:42px;border-radius:5px;object-fit:cover}
.mumbar b{display:block;font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mumbar small{display:block;font-size:12px;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mumbar .mub{width:40px;height:40px;color:#fff}.mumbar .mub.muhf.on{color:var(--mua)}.mumbar .mub.mupp{width:40px;height:40px;background:none;color:#fff}
.mumbp{position:absolute;left:8px;right:8px;bottom:0;height:2px;border-radius:2px;background:rgba(255,255,255,.2);overflow:hidden}.mumbp i{display:block;height:100%;width:0;background:var(--mua)}
/* the full-screen player: shown only after tapping the bar */
:is(#gtmu,#music) :is(.mut,.mup):not(.mufull) .munow{display:none!important}
:is(#gtmu,#music) .mufull .mumbar{display:none}
:is(#gtmu,#music) .mufull .munow{display:flex!important;position:fixed;inset:0;z-index:9600;height:auto!important;flex-direction:column;flex-wrap:nowrap;gap:16px;padding:calc(10px + env(safe-area-inset-top,0px)) 22px calc(24px + env(safe-area-inset-bottom,0px));overflow-y:auto;border-radius:0;background:linear-gradient(180deg,hsl(var(--h,210) 42% 30%) 0%,var(--g-solid,#0f1319) 72%),#0f1319!important;animation:muup .22s ease-out}
@keyframes muup{from{transform:translateY(24px);opacity:.4}to{transform:none;opacity:1}}
:root[data-anim="off"] :is(#gtmu,#music) .mufull .munow{animation:none}
.mufull .mufullh{display:grid;grid-template-columns:40px minmax(0,1fr) 40px;align-items:center;text-align:center;flex:none}
.mufullh .mub{width:40px;height:40px;color:#fff}.mufullh small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}.mufullh b{display:block;font-size:13.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:is(#gtmu,#music) .mufull .munow .mubig{width:min(100%,46vh)!important;max-width:100%;max-height:none!important;align-self:center;border-radius:8px;flex:none;margin-top:4px}
:is(#gtmu,#music) .mufull .munow h3{font-size:22px;font-weight:700}:is(#gtmu,#music) .mufull .munow small{font-size:15px}
:is(#gtmu,#music) .mufull .muctl{justify-content:space-between;gap:4px}:is(#gtmu,#music) .mufull .muctl .mub{width:44px;height:44px}
:is(#gtmu,#music) .mufull .muctl .mub.mupp{width:64px;height:64px;background:#fff;color:#111}
:is(#gtmu,#music) .mufull .mubar{grid-template-columns:1fr 1fr;row-gap:6px}:is(#gtmu,#music) .mufull .mubar .mu-rng{grid-column:1/-1;grid-row:1}:is(#gtmu,#music) .mufull .mubar span{grid-row:2}
:is(#gtmu,#music) .mufull .muup2{flex:none;overflow:visible;margin-top:6px;padding:14px;border-radius:12px;background:rgba(0,0,0,.25)}
:is(#gtmu,#music) .mufull .muvol{display:none}
/* the pop-up player (menu > Music) fills the phone */
#gtmu{padding:0;backdrop-filter:none;background:var(--g-solid,#0f1319)}
#gtmu .mup{display:block;width:100%;height:100%;height:100dvh;border-radius:0;border:0;box-shadow:none;background:var(--g-solid,#0f1319)}
#gtmu .mulist{height:100%}#gtmu .muhd{padding:calc(14px + env(safe-area-inset-top,0px)) 14px 10px}
#gtmu .muq{padding:0 14px calc(84px + env(safe-area-inset-bottom,0px))}
/* the mini player on other tabs: docked along the bottom like the bar */
#gtmumini{left:8px!important;right:8px!important;top:auto!important;bottom:calc(8px + env(safe-area-inset-bottom,0px))!important;width:auto!important;height:58px!important;padding:0 4px 0 8px!important;border-radius:10px}
#gtmumini .mumgrip,#gtmumini .mumrs,#gtmumini .mumv,#gtmumini .mub[data-mua=prev]{display:none!important}
#gtmumini .mumart,#gtmumini.sized .mumart{width:42px;height:42px;border-radius:5px}#gtmumini.sized .mumt b{font-size:13.5px}
#gtmumini .mub.mupp{background:none;color:#fff;width:40px;height:40px}#gtmumini .mub{width:38px;height:38px}
#gtmumini .mumprog{left:8px;right:8px;bottom:0;height:2px}#gtmumini .mumprog i{background:var(--mua)}
/* the corner buttons move up out of the bar's way */
body:has(#gtmumini,#music.on .mumbar,#gtmu .mumbar) :is(#gtnfab,#gthfab,#gtfnfab,#gtmufab){transform:translateY(-66px)}
body:has(#gtmu) :is(#gtnfab,#gtmufab,#gthfab,#gtfnfab){visibility:hidden}
}
/* ---- Pathfinder gradient in the music player (the same solar / void / arc colours as the ring around the selected tab).
   Only colours change: the playing song, progress and volume bars, the big play button, switched-on buttons and the selected
   library item. --pf-ring is the tab ring (beta.css); the copies here keep it working in the Classic look too. ---- */
:is(#gtmu,#music,#gtmumini,#mupop){--mupg:linear-gradient(90deg,#7b4dff 0%,#c06bff 20%,#ffb23e 40%,#ff6a2b 55%,#3a7bff 78%,#5cd6f5 100%);--mupr:var(--pf-ring,conic-gradient(from 225deg,#7b4dff 0deg,#c06bff 60deg,#ffb23e 100deg,#ff6a2b 165deg,#3a7bff 230deg,#5cd6f5 300deg,#7b4dff 360deg))}
:is(#gtmu,#music,#mupop,#gtmumini) input.mu-rng,:is(#gtmu,#music,#mupop,#gtmumini) input.mu-rng:hover{background:linear-gradient(90deg,transparent var(--p,0%),#3a3d45 var(--p,0%)),var(--mupg)!important}
:is(#gtmu,#music,#mupop) .mu-rng::-webkit-slider-thumb{background:#fff;box-shadow:0 0 0 2px rgba(123,77,255,.55)}
#gtmumini .mumprog i,.mumbp i{background:var(--mupg)!important}
:is(#gtmu,#music) .mur.on{background:linear-gradient(90deg,rgba(123,77,255,.16),rgba(255,138,43,.08) 55%,rgba(58,123,255,.10))!important}
:is(#gtmu,#music) .mur.on b{background:var(--mupg);-webkit-background-clip:text;background-clip:text;color:transparent!important}
:is(#gtmu,#music) .mur.on .muth{box-shadow:0 0 0 1.5px rgba(192,107,255,.7),0 0 12px -2px rgba(255,138,43,.5)}
:is(#gtmu,#music) .munow .mupp,:is(#gtmu,#music) .mufull .munow .mupp{background:linear-gradient(#fff,#fff) padding-box,var(--mupr) border-box!important;border:2px solid transparent!important;color:#111!important;box-shadow:0 0 16px -4px rgba(123,77,255,.6),0 0 20px -8px rgba(255,138,43,.55)}
:is(#gtmu,#music,#gtmumini,#mupop) .mub.on,:is(#gtmu,#music) .muctl .mub.on{color:#fff!important;border:1.5px solid transparent!important;background:linear-gradient(rgba(22,24,34,.96),rgba(22,24,34,.96)) padding-box,var(--mupr) border-box!important;box-shadow:0 0 12px -4px rgba(123,77,255,.55),0 0 14px -6px rgba(255,138,43,.45)!important}
:is(#gtmu,#music) .mub.muhf.on{border:0!important;background:none!important;box-shadow:none!important;color:#ff6a2b!important}
:is(#gtmu,#music) .mulib.on,:is(#gtmu,#music) button.mulib.on{color:#fff!important;border:1.5px solid transparent!important;background:linear-gradient(rgba(22,24,34,.96),rgba(22,24,34,.96)) padding-box,var(--mupr) border-box!important;box-shadow:0 0 14px -4px rgba(123,77,255,.5),0 0 18px -8px rgba(255,138,43,.45)!important}
:is(#gtmu,#music) .mulib.on svg{color:#ffb23e!important}
.mumchip.on{color:#fff!important;border:1.5px solid transparent;background:linear-gradient(rgba(22,24,34,.96),rgba(22,24,34,.96)) padding-box,var(--mupr) border-box!important}
#music .mutlb .g[data-muplay=list]{background:linear-gradient(#fff,#fff) padding-box,var(--mupr) border-box!important;border:2px solid transparent!important;color:#111!important}/* ---- the player bar along the bottom (replaces the old floating mini player) ---- */
#gtmumini .mbl{display:flex;align-items:center;gap:10px;min-width:0}
#gtmumini .mbart{flex:none;display:block;cursor:pointer;line-height:0}#gtmumini .mbart .mumart{width:48px;height:48px;border-radius:6px}
#gtmumini .mumt{flex:0 1 auto;min-width:0;cursor:pointer}#gtmumini .mumt:hover b{text-decoration:underline}
#gtmumini .mbc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0}
#gtmumini .mbb{display:flex;align-items:center;gap:8px}
#gtmumini .mbp{display:flex;align-items:center;gap:8px;width:100%;max-width:620px;font-size:11px;color:#9aa1ab;font-variant-numeric:tabular-nums}
#gtmumini .mbp span{flex:none;min-width:34px;text-align:center}
#gtmumini .mbp .mumprog{position:relative;left:auto;right:auto;bottom:auto;flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.16);overflow:visible}
#gtmumini .mbp .mumprog:hover,#gtmumini .mbp .mumprog.on{height:6px!important}
#gtmumini .mbp .mumprog i{border-radius:2px}
#gtmumini .mbr{display:flex;align-items:center;justify-content:flex-end;gap:4px;min-width:0}
#gtmumini .mbr .mumv{display:flex;align-items:center;gap:4px;width:130px}
#gtmumini .mub.muhf.on{color:#ff6a2b!important;border:0!important;background:none!important;box-shadow:none!important}
#gtmumini .mub.on1{position:relative}#gtmumini .mub.on1::after{content:'1';position:absolute;top:1px;right:2px;font-size:9px;font-weight:800;line-height:1}
@media (min-width:761px) and (min-height:521px){
/* a floating bar with round ends; each style draws its own edge and colours (beta.css) */
#gtmumini{left:14px!important;right:14px!important;top:auto!important;bottom:12px!important;width:auto!important;height:72px!important;box-sizing:border-box;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(300px,1.6fr) minmax(0,1fr);gap:16px;padding:0 20px 0 12px!important;border-radius:26px!important;border:1px solid rgba(255,255,255,.12);background:rgba(12,14,19,.94);box-shadow:0 18px 44px -10px rgba(0,0,0,.75),0 4px 14px rgba(0,0,0,.35)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);animation:mbin .22s ease-out}
#gtmumini .mbart .mumart{border-radius:15px!important}
@keyframes mbin{from{transform:translateY(calc(100% + 12px))}to{transform:none}}
:root[data-anim=off] #gtmumini{animation:none}
body:has(#gtmumini) main{padding-bottom:94px}
body:has(#gtmumini) #vnote#vnote{bottom:96px!important}
/* Orbit: the music player is the top row of the tab dock, so the two are one piece. It takes its width from the dock (anchor);
   a browser that can't do that gets a separate rounded bar just above the tabs. The corner buttons stay down beside the dock. */
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini):not(.ovl){padding-bottom:calc(186px * var(--dk))}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini):not(.ovl)::after{height:calc(200px * var(--dk))}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) #gtmumini{left:0!important;right:0!important;margin:0 auto;bottom:calc(106px * var(--dk))!important;width:min(1180px,calc(100vw - 64px))!important;height:calc(64px * var(--dk))!important;padding:0 calc(16px * var(--dk)) 0 calc(10px * var(--dk))!important;border:1px solid var(--b-line2);background:var(--dockbg);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);animation-name:mbor}
@keyframes mbor{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) #gtmumini>div{zoom:var(--dk)}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) :is(#gtmp,#gtpfm,#vnote#vnote,#gtse){bottom:calc(180px * var(--dk))!important}
@supports (width:anchor-size(--pfdock width)){
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) header.gtbar{anchor-name:--pfdock;min-width:calc(min(820px,100vw - 64px) / var(--dk))!important}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) header.gtbar::before{border-radius:0 0 26px 26px;border-top-color:rgba(255,255,255,.07);box-shadow:0 26px 60px -12px rgba(0,0,0,.8)}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) #gtmumini{width:anchor-size(--pfdock width)!important;bottom:calc(96px * var(--dk))!important;border-bottom:0;border-radius:calc(26px * var(--dk)) calc(26px * var(--dk)) 0 0!important;box-shadow:0 1px 0 rgba(255,255,255,.1) inset!important}
}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) :is(#gtnfab,#gthfab,#gtfnfab){transform:none}
body:has(#gtmumini) :is(#gtnfab,#gthfab,#gtfnfab){transform:translateY(-84px)}
}
/* a small window: Orbit's dock needs the width, so the corner buttons go above it */
@media (min-width:761px) and (min-height:521px) and (max-width:1250px){
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) header.gtbar{max-width:calc(100vw - 64px)!important}
:root[data-ui="beta"][data-uin="orbit"]:not(.gtnarrow) body:has(#gtmumini) :is(#gtnfab,#gthfab,#gtfnfab){transform:translateY(-156px)}
}
@media (min-width:761px) and (min-height:521px) and (max-width:1000px){#gtmumini .mbr .mumv{width:90px}#gtmumini .mbb{gap:2px}}
/* phones and small windows: the same floating bar with round ends and each style's own colours and edge (beta.css), with fewer
   buttons. The whole bar opens the full player; the progress is a thin line along its bottom edge */
@media (max-width:760px),(max-height:520px){
#gtmumini{touch-action:pan-x;display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px;height:68px!important;padding:0 14px 0 10px!important;border-radius:26px!important;border:1px solid rgba(255,255,255,.12);cursor:pointer;background:rgba(12,14,19,.96);box-shadow:0 18px 44px -10px rgba(0,0,0,.75),0 4px 14px rgba(0,0,0,.35)!important;-webkit-tap-highlight-color:transparent;animation:mbup .2s ease-out}
:root[data-ui="beta"][data-uin="orbit"] :is(#gtmumini,#music .mumbar,#gtmu .mumbar){border:1px solid var(--b-line2);background:var(--dockbg);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3)}
@keyframes mbup{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
:root[data-anim=off] #gtmumini{animation:none}
#gtmumini:active{filter:brightness(.92)}
#gtmumini .mbl{gap:12px}#gtmumini .mbart .mumart{width:46px!important;height:46px!important;border-radius:15px}
#gtmumini .mumt{flex:1}#gtmumini .mumt b{font-size:14.5px;font-weight:600;line-height:1.3}#gtmumini .mumt small{font-size:12.5px;line-height:1.35;margin-top:1px;color:rgba(255,255,255,.72)}#gtmumini .mumt:hover b{text-decoration:none}
#gtmumini .mbl .muhf{flex:none;width:40px!important;height:40px!important;color:#fff}
#gtmumini .mbb{gap:2px}#gtmumini .mbb :is([data-mua=sh],[data-mua=rp]),#gtmumini .mbp span,#gtmumini .mbr{display:none!important}#gtmumini .mub[data-mua=prev]{display:grid!important}
#gtmumini .mub.mupp{width:40px!important;height:40px!important;background:#fff!important;color:#111!important;border:0!important;box-shadow:none!important}#gtmumini .mub.mupp svg{width:18px;height:18px}
#gtmumini .mbp{position:absolute;left:26px;right:26px;width:auto;bottom:4px;max-width:none;pointer-events:none}
#gtmumini .mbp .mumprog,#gtmumini .mbp .mumprog:hover{height:2px!important;border-radius:1px;background:rgba(255,255,255,.18)}
/* the website's tab bar along the bottom: the player bars sit just above it instead of on top of it */
body:has(#gtw-tabs) #gtmumini,body:has(#gtw-tabs) #music .mumbar{bottom:calc(62px + env(safe-area-inset-bottom,0px))!important}
#music .mumbar{height:68px;box-sizing:border-box;padding:0 14px 0 10px;border-radius:26px;gap:2px;grid-template-columns:46px minmax(0,1fr) repeat(4,auto)}#music .mumbar .mumart{width:46px;height:46px;border-radius:15px}#music .mumbar .mumart+div{padding:0 6px 0 10px;min-width:0}#music .mumbar .mumbp{left:26px;right:26px;bottom:4px}#music .mumbar b{font-size:14.5px;line-height:1.3}#music .mumbar small{font-size:12.5px}
body:has(#gtw-tabs):has(#gtmumini,#music.on .mumbar) :is(#gtnfab,#gthfab,#gtfnfab){transform:translateY(-80px)!important}
body:has(#gtmumini) main{padding-bottom:84px}
:is(#music,#gtmu) .mumbar .mub.mupp{background:#fff!important;color:#111!important;border:0!important;box-shadow:none!important}:is(#music,#gtmu) .mumbar .mub.mupp svg{width:18px;height:18px}
:is(#music,#gtmu) .mumbar .mub{border-radius:50%!important;padding:0!important;min-width:0!important}:is(#music,#gtmu) .mumbar .mub:not(.mupp){width:38px;border:0!important;background:none!important;box-shadow:none!important}
/* the website's "Install Pathfinder" card (install.js) stacks above the player bar, and Notes/Help above both */
body:has(#gtw-tabs):has(#gtmumini,#music.on .mumbar) #gtinstb{bottom:calc(136px + env(safe-area-inset-bottom,0px))!important}
body:has(#gtw-tabs):has(#gtinstb):has(#gtmumini,#music.on .mumbar) :is(#gtnfab,#gthfab,#gtfnfab){transform:translateY(-172px)!important}
}
/* a small window with a bit more room gets shuffle, repeat, the equalizer, the pop-out and stop back */
@media (min-width:600px) and (max-width:760px),(min-width:600px) and (max-height:520px){
#gtmumini{grid-template-columns:minmax(0,1fr) auto auto!important;gap:10px!important}
#gtmumini .mbb :is([data-mua=sh],[data-mua=rp]){display:grid!important}#gtmumini .mbr{display:flex!important}
}
/* the grid view: cover tiles */
#music .mut[data-vw="grid"] .mutl{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px;align-content:start}
#music .mut[data-vw="grid"] .mutl>:is(.mufind,.muempty){grid-column:1/-1}
#music .mut[data-vw="grid"] .mur{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:8px 8px 10px;border-radius:12px;background:rgba(255,255,255,.045);min-width:0}
#music .mut[data-vw="grid"] .mur .muth{width:100%;height:auto;aspect-ratio:1;border-radius:8px}
#music .mut[data-vw="grid"] .mur .muth.mufake svg{width:34%;height:34%}
#music .mut[data-vw="grid"] .mur>div{min-width:0}#music .mut[data-vw="grid"] .mur>div small{padding-right:40px}
#music .mut[data-vw="grid"] .mur>i{display:none}#music .mut[data-vw="grid"] .mur>em{display:block;position:absolute;right:10px;bottom:11px;font-size:12px}
#music .mut[data-vw="grid"] .muacts{position:absolute;top:13px;right:13px;padding:2px;border-radius:999px;background:rgba(10,11,20,.72);opacity:0;transition:opacity .15s}
#music .mut[data-vw="grid"] .mur:is(:hover,:focus-visible,:focus-within) .muacts,#music .mut[data-vw="grid"] .muacts:has(.muhf.on){opacity:1}
@media (max-width:760px),(max-height:520px),(hover:none){#music .mut[data-vw="grid"] .muacts{opacity:1}#music .mut[data-vw="grid"] .muacts .mub{opacity:1;width:32px;height:32px}}
/* the full-screen player covers the whole phone: the app's top bar sat over its Close button */
@media (max-width:760px),(max-height:520px){body:has(#music.on .mufull) :is(header.gtbar,#gtw-tabs,#gtinstb,#gtnfab,#gthfab,#gtfnfab,#gtmufab){visibility:hidden!important}}
/* phones: search box full width with the switch beside it, a round play button, and a sideways full-screen player */
@media (max-width:760px),(max-height:520px){#music .mutlh{flex-wrap:nowrap}#music .musrow .muqs{flex:1;width:auto}#music .muvw button{width:36px;height:34px}#music .mutlb .g[data-muplay=list]{border-radius:50%!important;align-content:center;justify-content:center;line-height:0}}
@media (max-height:520px) and (min-width:600px){:is(#gtmu,#music) .mufull .munow{display:grid!important;grid-template-columns:min(52vh,260px) minmax(0,1fr);gap:8px 22px;align-content:start}:is(#gtmu,#music) .mufull .munow>:is(.mufullh,.muup2){grid-column:1/-1}:is(#gtmu,#music) .mufull .munow .mubig{width:100%!important;grid-row:2/span 3;margin:0}:is(#gtmu,#music) .mufull .munow>:is(.mubar,.muctl){grid-column:2}}
/* the equalizer (EQ button in the player) */
.mub.mueqb{flex:none}#music .muvol .mueqb,#gtmu .muvol .mueqb{margin-left:auto;display:inline-flex;align-items:center;gap:7px;width:auto;height:34px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:600;background:rgba(255,255,255,.07)}:is(#music,#gtmu) .muvol .mueqb:hover{transform:none;background:rgba(255,255,255,.13)}
:is(#gtmu,#music) .mufullh .mueqb{justify-self:end}
#mueq{position:fixed;z-index:9710;box-sizing:border-box;width:min(560px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow:auto;padding:16px 18px 14px;border-radius:18px;border:1px solid color-mix(in srgb,var(--b-acc,#7ab8e8) 40%,rgba(255,255,255,.12));background:linear-gradient(160deg,color-mix(in srgb,var(--b-acc,#7ab8e8) 13%,#14161c),#111319 55%);box-shadow:0 26px 70px rgba(0,0,0,.7),0 0 40px -14px var(--b-acc,#7ab8e8);color:#c9cdd4;font-size:13.5px}
#mueq .eqh{display:flex;align-items:center;gap:10px;margin:0 0 12px}#mueq .eqh h3{margin:0;padding:0!important;border:0!important;font-size:18px;color:#fff}#mueq .eqh small{flex:1;min-width:0;color:#9aa1ab;font-size:12.5px}
#mueq .eqx{all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;color:#cfd3da;cursor:pointer}#mueq .eqx:hover{background:rgba(255,255,255,.1);color:#fff}
#mueq .eqsw{all:unset;box-sizing:border-box;flex:none;position:relative;width:46px;height:26px;border-radius:99px;background:rgba(255,255,255,.18);cursor:pointer;transition:background .15s}#mueq .eqsw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .15s}#mueq .eqsw[aria-checked=true]{background:var(--b-acc,#7ab8e8)}#mueq .eqsw[aria-checked=true]::after{transform:translateX(20px)}#mueq :is(.eqsw,.eqp,.eqx):focus-visible{outline:2px solid #fff;outline-offset:2px}
#mueq .eqps{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#mueq .eqp{all:unset;box-sizing:border-box;padding:6px 12px;border-radius:99px;font-size:13px;font-weight:600;color:#cfd3da;background:rgba(255,255,255,.07);cursor:pointer}#mueq .eqp:hover{background:rgba(255,255,255,.14);color:#fff}#mueq .eqp.on{background:var(--b-acc,#7ab8e8);color:var(--g-on-accent,#15171b)}
#mueq .eqg{position:relative;height:96px;margin:0 0 6px;border-radius:12px;overflow:hidden;background:linear-gradient(rgba(255,255,255,.09),rgba(255,255,255,.09)) 0 50%/100% 1px no-repeat,rgba(0,0,0,.3)}#mueq .eqg :is(canvas,svg){position:absolute;inset:0;width:100%;height:100%;display:block}
#mueq .eqb{display:grid;grid-template-columns:repeat(10,minmax(0,1fr))}#mueq .eqb label{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;font-size:11.5px;color:#9aa1ab;font-variant-numeric:tabular-nums}#mueq .eqb b{font-size:12px;font-weight:650;color:#fff}
#mueq .eqb input{-webkit-appearance:none;appearance:none;writing-mode:vertical-lr;direction:rtl;box-sizing:border-box;width:26px!important;height:140px!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;background:linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,.35)) 50% 50%/14px 2px no-repeat,linear-gradient(0deg,var(--b-acc,#7ab8e8) var(--p,50%),rgba(255,255,255,.17) var(--p,50%)) 50% 0/4px 100% no-repeat!important;cursor:ns-resize;touch-action:none;outline:none}
#mueq .eqb input::-webkit-slider-runnable-track{background:none;border:0}#mueq .eqb input::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;border:0;box-shadow:0 0 0 3px color-mix(in srgb,var(--b-acc,#7ab8e8) 60%,transparent),0 3px 8px rgba(0,0,0,.6)}#mueq .eqb input::-moz-range-track{background:none}#mueq .eqb input::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:#fff}#mueq .eqb input:focus-visible::-webkit-slider-thumb{outline:2px solid #fff;outline-offset:3px}
#mueq.off :is(.eqg,.eqb){opacity:.5}#mueq .eqf{margin:12px 0 0;color:#8f96a1;font-size:12.5px;line-height:1.45}
@media (max-width:760px),(max-height:520px){#mueq{left:0!important;right:0;top:auto!important;bottom:0;width:100%;max-height:92vh;border-radius:20px 20px 0 0;padding:16px 12px calc(16px + env(safe-area-inset-bottom,0px))}#mueq .eqps{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -12px 12px;padding:0 12px}#mueq .eqp{flex:none;padding:9px 14px}#mueq .eqb label{font-size:10.5px}#mueq .eqb b{font-size:11px}}
@media (max-height:520px){#mueq .eqg{display:none}#mueq .eqb input{height:96px!important}}
`;
  document.head.appendChild(css);

  async function load(force) {
    if (M.busy || (!force && M.songs.length && Date.now() - M.at < 6e5)) return;
    M.busy = 1;
    try { const r = await gt.muList(); Object.assign(M, r, { at: Date.now(), err: '' }); } catch (e) { M.err = clean(e); }
    M.busy = 0; draw(); admFill();
  }
  function order() { return M.songs.map((s) => s.id); }
  function play(id) {
    const s = M.songs.find((x) => x.id === id); if (!s) return;
    if (M.cur && M.cur !== id) M.hist.push(M.cur);
    M.cur = id; A.src = src(s); A.play().catch((e) => { M.err = 'Could not play it: ' + clean(e); draw(); });
    ls('gt.mu.last', id); media(); draw();
  }
  function toggle() { if (!song()) { const ids = playOrder(); if (ids.length) play(M.shuffle ? ids[Math.floor(Math.random() * ids.length)] : ids[0]); return; } if (A.paused) A.play().catch(() => {}); else A.pause(); }
  function next(auto) {
    const ids = playOrder(); if (!ids.length) return;
    if (auto && M.rep === 'one') { A.currentTime = 0; A.play().catch(() => {}); return; }
    let i = ids.indexOf(M.cur);
    if (M.shuffle && ids.length > 1) { let j; do { j = Math.floor(Math.random() * ids.length); } while (j === i); play(ids[j]); return; }
    i += 1; if (i >= ids.length) { if (auto && M.rep !== 'all') { A.pause(); A.currentTime = 0; draw(); return; } i = 0; }
    play(ids[i]);
  }
  function prev() {
    if (A.currentTime > 3) { A.currentTime = 0; return; }
    const h = M.hist.pop(); if (h && M.songs.some((x) => x.id === h)) { M.cur = ''; play(h); return; }
    const ids = playOrder(), i = ids.indexOf(M.cur); if (ids.length) play(ids[(i - 1 + ids.length) % ids.length]);
  }
  function setVol(v) { A.volume = Math.max(0, Math.min(1, v)); muted = A.volume === 0; ls('gt.mu.vol', A.volume); A.muted = false; draw(); }
  A.addEventListener('ended', () => next(true));
  A.addEventListener('play', draw); A.addEventListener('pause', draw);
  A.addEventListener('error', () => { if (M.cur) { M.err = 'That song could not be loaded. The play link may have run out: reopen the player.'; M.at = 0; draw(); } });
  let tT = 0; A.addEventListener('timeupdate', () => { if (Date.now() - tT < 250) return; tT = Date.now(); prog(); });
  A.addEventListener('loadedmetadata', prog);
  function media() {
    const s = song(); if (!s || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: s.t, artist: s.a || 'Pathfinder', album: 'Pathfinder', artwork: cov(s) ? [{ src: cov(s), sizes: '300x300' }] : [] });
      navigator.mediaSession.setActionHandler('play', () => A.play()); navigator.mediaSession.setActionHandler('pause', () => A.pause());
      navigator.mediaSession.setActionHandler('previoustrack', prev); navigator.mediaSession.setActionHandler('nexttrack', () => next(false));
    } catch (e) {   }
  }
  const EQF = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000], EQL = ['32', '64', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'], EQQ = 1.1;
  const EQP = [['flat', 'Flat', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], ['bass', 'Bass boost', [6, 6, 4.5, 2, 0, 0, 0, 0, 0, 0]], ['deep', 'Deep bass', [8, 5, 1.5, -1, -1, 0, 0, 0, 0, 0]], ['treble', 'Treble boost', [0, 0, 0, 0, 0, 0.5, 2, 4, 5, 5.5]],
    ['vocal', 'Vocals', [-3, -2, -1, 1, 3, 4, 3.5, 2, 0, -1]], ['rock', 'Rock', [4.5, 3.5, 2, 0, -1.5, -1, 1, 3, 4, 4]], ['hip', 'Hip-hop', [6, 5, 2, 2.5, -1, -1, 1, 0, 2, 3]], ['edm', 'Electronic', [5, 4.5, 1, 0, -2, 1, 0.5, 1.5, 4, 5]],
    ['ac', 'Acoustic', [3, 3, 2, 1, 1.5, 1.5, 2.5, 2.5, 2, 1]], ['small', 'Small speakers', [-6, -2, 4, 4, 1.5, 0, 1, 2.5, 3, 2]], ['night', 'Late night', [-5, -4, -2, 0, 1.5, 2, 1.5, 0, -2, -3]]];
  const eqN = (a) => (Array.isArray(a) && a.length === 10 ? a.map((x) => Math.max(-12, Math.min(12, Math.round((Number(x) || 0) * 2) / 2))) : null);
  const EQ = (() => { let o = {}; try { o = JSON.parse(ls('gt.mu.eq') || '{}') || {}; } catch (e) {   } const c = eqN(o.c), p = EQP.find((x) => x[0] === o.p); return { on: !!o.on, c, p: p ? p[0] : c ? 'own' : 'flat' }; })();
  const eqG = () => (EQ.p === 'own' && EQ.c ? EQ.c : (EQP.find((x) => x[0] === EQ.p) || EQP[0])[2]);
  const eqSave = () => ls('gt.mu.eq', JSON.stringify({ on: EQ.on ? 1 : 0, p: EQ.p, c: EQ.c }));
  let EC = null;
  if (EQ.on) A.crossOrigin = 'anonymous';
  function eqDb(f, g) {
    let db = 0; const w = (2 * Math.PI * f) / 48000, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    g.forEach((v, i) => {
      if (!v) return; const K = 10 ** (v / 40), w0 = (2 * Math.PI * EQF[i]) / 48000, al = Math.sin(w0) / (2 * EQQ), b = -2 * Math.cos(w0);
      const m = (x, z) => (x + b * c1 + z * c2) ** 2 + (b * s1 + z * s2) ** 2;
      db += 10 * Math.log10(m(1 + al * K, 1 - al * K) / m(1 + al / K, 1 - al / K));
    });
    return db;
  }
  const eqX = (t) => 25 * 720 ** t;
  function eqPeak(g) { let m = 0; for (let i = 0; i <= 90; i++) m = Math.max(m, eqDb(eqX(i / 90), g)); return m; }
  function eqApply() {
    if (!EC) return; const g = EQ.on ? eqG() : EQP[0][2], t = EC.x.currentTime;
    EC.f.forEach((n, i) => n.gain.setTargetAtTime(g[i], t, 0.03));
    EC.pre.gain.setTargetAtTime(10 ** ((-0.6 * eqPeak(g) - EC.mk) / 20), t, 0.03);
  }
  function eqBuild() {
    if (EC) return true; const AC = window.AudioContext || window.webkitAudioContext; if (!AC || A.crossOrigin !== 'anonymous') return false;
    try {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {   }
      const x = new AC({ latencyHint: 'playback' }), s = x.createMediaElementSource(A), pre = x.createGain(), an = x.createAnalyser(), lim = x.createDynamicsCompressor();
      const f = EQF.map((h) => { const n = x.createBiquadFilter(); n.type = 'peaking'; n.frequency.value = h; n.Q.value = EQQ; return n; });
      lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.003; lim.release.value = 0.15;
      an.fftSize = 2048; an.smoothingTimeConstant = 0.8;
      [s, pre, ...f, lim, an, x.destination].reduce((a, b) => { a.connect(b); return b; });
      EC = { x, pre, f, an, mk: 1.14 };
      eqApply();
    } catch (e) { return false; }
    return true;
  }
  const eqWake = () => { if (EC && EC.x.state !== 'running') EC.x.resume().catch(() => {}); };
  A.addEventListener('play', () => { if (EQ.on) eqBuild(); eqWake(); eqDraw0(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !A.paused) eqWake(); if (!document.hidden) eqDraw0(); });
  document.addEventListener('pointerdown', () => { if (EC && !A.paused) eqWake(); }, true);
  function eqOn(on) {
    EQ.on = on; eqSave();
    if (on && A.crossOrigin !== 'anonymous') {
      A.crossOrigin = 'anonymous'; const s = song();
      if (s && A.src) { const at = A.currentTime, was = !A.paused; A.addEventListener('loadedmetadata', () => { if (at > 0.5) A.currentTime = at; }, { once: true }); A.src = src(s); if (was) A.play().catch(() => {}); }
    } else if (on && !A.paused) { eqBuild(); eqWake(); }
    eqApply();
  }
  const eqBtn = (label, sz) => `<button type="button" class="mub mueqb${EQ.on ? ' on' : ''}" data-mua="eq" aria-haspopup="dialog" aria-expanded="${!!document.getElementById('mueq')}" aria-label="Equalizer" title="Equalizer">${ic('eq', sz || 16)}${label ? '<span>Equalizer</span>' : ''}</button>`;
  const eqV = (v) => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + String(Math.abs(v));
  function eqCurve() {
    const g = eqG(), pt = []; for (let i = 0; i <= 80; i++) pt.push((i * 5) + ',' + (48 - Math.max(-14, Math.min(14, eqDb(eqX(i / 80), g))) * 3.1).toFixed(1));
    return `<path d="M0,48 L${pt.join(' L')} L400,48 Z" style="fill:var(--b-acc,#7ab8e8);fill-opacity:.2"/><polyline points="${pt.join(' ')}" style="fill:none;stroke:var(--b-acc,#7ab8e8);stroke-width:2.5px" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  }
  function eqRef() {
    const p = document.getElementById('mueq'); if (!p) return; const g = eqG();
    p.classList.toggle('off', !EQ.on); const sw = p.querySelector('.eqsw'); sw.setAttribute('aria-checked', EQ.on);
    p.querySelector('.eqg svg').innerHTML = eqCurve();
    p.querySelectorAll('[data-eqb]').forEach((r, i) => { if (Number(r.value) !== g[i]) r.value = g[i]; r.style.setProperty('--p', ((g[i] + 12) / 24) * 100 + '%'); r.setAttribute('aria-valuetext', eqV(g[i]) + ' dB'); r.parentElement.querySelector('b').textContent = eqV(g[i]); });
    p.querySelectorAll('[data-eqp]').forEach((b) => { const on = b.dataset.eqp === EQ.p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    document.querySelectorAll('.mueqb').forEach((b) => b.classList.toggle('on', EQ.on));
    eqDraw0();
  }
  function eqClose(back) { const p = document.getElementById('mueq'); if (!p) return; p.remove(); document.querySelectorAll('.mueqb').forEach((b) => b.setAttribute('aria-expanded', 'false')); if (back) { const b = [...document.querySelectorAll('.mueqb')].find((x) => x.offsetParent); if (b) b.focus(); } }
  function eqOpen(btn) {
    if (document.getElementById('mueq')) { eqClose(); return; }
    const p = document.createElement('div'); p.id = 'mueq'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Equalizer');
    p.innerHTML = `<div class="eqh"><h3>Equalizer</h3><small>Saved on this device</small><button type="button" class="eqsw" role="switch" data-mua="eqsw" aria-checked="${EQ.on}" aria-label="Equalizer on or off"></button><button type="button" class="eqx" data-mua="eqx" aria-label="Close" title="Close">${ic('x', 16)}</button></div>
<div class="eqps" role="group" aria-label="Ready-made sounds">${EQP.map((x) => `<button type="button" class="eqp" data-eqp="${x[0]}">${x[1]}</button>`).join('')}<button type="button" class="eqp" data-eqp="own">My sound</button></div>
<div class="eqg" aria-hidden="true"><canvas></canvas><svg viewBox="0 0 400 96" preserveAspectRatio="none"></svg></div>
<div class="eqb">${EQL.map((l, i) => `<label data-notr><b>0</b><input type="range" data-eqb="${i}" min="-12" max="12" step="0.5" aria-orientation="vertical" aria-label="${l} Hz"><span>${l}</span></label>`).join('')}</div>
<p class="eqf">Bass is on the left, treble on the right. Move any slider and it's kept as My sound. Double-click a slider to put it back to 0.</p>`;
    document.body.appendChild(p); eqRef(); eqPlace(btn); document.querySelectorAll('.mueqb').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    p.querySelector('.eqsw').focus({ preventScroll: true });
  }
  function eqPlace(btn) {
    const p = document.getElementById('mueq'), r = btn && btn.getBoundingClientRect(); if (!p || !r) return; const w = p.offsetWidth, h = p.offsetHeight;
    const bar = btn.closest('#gtmumini');
    const m = btn.closest('.munow'), q = m && m.getBoundingClientRect();
    if (q && q.right + 12 + w < innerWidth - 8) { p.style.left = q.right + 12 + 'px'; p.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.bottom - h)) + 'px'; return; }
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    p.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top > h + 18 ? (bar ? bar.getBoundingClientRect().top : r.top) - h - 10 : r.bottom + 10)) + 'px';
  }
  window.addEventListener('resize', () => { const b = [...document.querySelectorAll('.mueqb')].find((x) => x.offsetParent); if (document.getElementById('mueq')) { if (b) eqPlace(b); else eqClose(); } });
  let eqR = 0;
  function eqDraw0() { if (!eqR) eqR = requestAnimationFrame(eqTick); }
  function eqTick() {
    eqR = 0; const c = document.querySelector('#mueq canvas'); if (!c) return; const g = c.getContext('2d'), W = c.clientWidth, H = c.clientHeight;
    if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.clearRect(0, 0, W, H);
    if (!EC || !EQ.on || A.paused || document.hidden || document.documentElement.dataset.anim === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const d = EC.d || (EC.d = new Uint8Array(EC.an.frequencyBinCount)), n = 48, hz = EC.x.sampleRate / EC.an.fftSize; EC.an.getByteFrequencyData(d);
    g.fillStyle = 'rgba(255,255,255,.17)';
    for (let i = 0; i < n; i++) { const a = Math.max(1, Math.floor(eqX(i / n) / hz)), b = Math.max(a + 1, Math.ceil(eqX((i + 1) / n) / hz)); let m = 0; for (let j = a; j < b && j < d.length; j++) m = Math.max(m, d[j]); const y = (m / 255) * H * 0.95; g.fillRect((i * W) / n + 1, H - y, W / n - 2, y); }
    eqDraw0();
  }
  function eqSet(i, v) { const g = eqG().slice(); g[i] = v; EQ.c = eqN(g); EQ.p = 'own'; if (!EQ.on) eqOn(true); else { eqSave(); eqApply(); } eqRef(); }
  document.addEventListener('dblclick', (e) => { const r = e.target.closest && e.target.closest('#mueq [data-eqb]'); if (r) eqSet(Number(r.dataset.eqb), 0); });
  function prog() {
    const d = A.duration || (song() && song().d) || 0, t = A.currentTime || 0, p = d ? (t / d) * 100 : 0;
    document.querySelectorAll('[data-museek]').forEach((r) => { if (!M.seek) { r.max = String(d || 1); r.value = String(t); r.style.setProperty('--p', p + '%'); } });
    document.querySelectorAll('[data-mut]').forEach((x) => { x.textContent = fmt(t); });
    document.querySelectorAll('[data-mud]').forEach((x) => { x.textContent = fmt(d); });
    const mp = document.querySelector('#gtmumini .mumprog i'); if (mp) mp.style.width = p + '%';
    document.querySelectorAll('.mumbp i').forEach((x) => { x.style.width = p + '%'; });
  }
  const LIBK = 'gt.mu.lib', SID = /^[a-f0-9]{12}$/;
  const rid = () => Math.random().toString(36).slice(2, 10);
  function lib() {
    try {
      const o = JSON.parse(localStorage.getItem(LIBK) || '{}') || {};
      return {
        fav: Array.isArray(o.fav) ? o.fav.filter((x) => SID.test(x)) : [],
        sa: o.sa ? 1 : 0,
        pl: Array.isArray(o.pl) ? o.pl.filter((p) => p && typeof p.n === 'string' && Array.isArray(p.s)).slice(0, 50).map((p) => ({ id: /^[a-z0-9]{4,12}$/.test(p.id) ? p.id : rid(), n: p.n.slice(0, 40), s: p.s.filter((x) => SID.test(x)) })) : [],
      };
    } catch (e) { return { fav: [], pl: [], sa: 0 }; }
  }
  const saveLib = (L) => { try { localStorage.setItem(LIBK, JSON.stringify(L)); } catch (e) {   } };
  const isFav = (id) => lib().fav.includes(id);
  function viewIds(v) {
    const L = lib(), have = new Set(M.songs.map((x) => x.id));
    if (v === 'fav') return L.fav.filter((id) => have.has(id));
    if (v && v.startsWith('pl:')) { const p = L.pl.find((x) => x.id === v.slice(3)); return p ? p.s.filter((id) => have.has(id)) : []; }
    if (v === 'sec') return M.songs.filter((x) => x.sec).map((x) => x.id);
    return (L.sa ? M.songs : M.songs.filter((x) => !x.sec)).map((x) => x.id);
  }
  const viewName = (v) => (v === 'fav' ? 'Favourites' : v === 'sec' ? 'Secret' : v && v.startsWith('pl:') ? ((lib().pl.find((x) => x.id === v.slice(3)) || {}).n || 'Playlist') : 'All songs');
  function playOrder() { const ids = viewIds(M.ctx || 'all'); return ids.length && (!M.cur || ids.includes(M.cur)) ? ids : order(); }
  M.view = 'all'; M.ctx = 'all'; M.q = ''; M.fq = '';
  const volH = () => `<button type="button" class="mub" data-mua="mute" aria-label="${muted || A.volume === 0 ? 'Unmute' : 'Mute'}">${ic(muted || A.volume === 0 ? 'mute' : 'vol')}</button><input type="range" class="mu-rng" data-muvol min="0" max="1" step="0.01" value="${muted ? 0 : A.volume}" style="--p:${(muted ? 0 : A.volume) * 100}%" aria-label="Volume">`;
  const ppH = (big) => `<button type="button" class="mub mupp" data-mua="pp" aria-label="${A.paused ? 'Play' : 'Pause'}">${ic(A.paused ? 'play' : 'pause', big ? 22 : 16)}</button>`;
  const emptyH = () => (M.err && !M.songs.length ? `<div class="muempty">${esc(M.err)}</div>` : `<div class="muempty">${M.busy || !M.at ? 'Loading…' : 'No songs yet.' + (['owner', 'founder'].includes((window.__gtRole && window.__gtRole()) || '') ? ' Add some in Settings > Founder > Music player.' : '')}</div>`);
  function rowH(x, i, v) {
    const playing = !A.paused, on = x.id === M.cur, fav = isFav(x.id);
    return `<div class="mur${on ? ' on' + (playing ? ' pl' : '') : ''}" data-mup="${x.id}" data-muv0="${esc(v)}" role="button" tabindex="0"><i><span>${i + 1}</span>${ic(on && playing ? 'pause' : 'play', 14)}</i>${art(x, 'muth')}<div><b>${esc(x.t)}</b><small>${esc(x.a || 'Unknown artist')}</small></div>`
      + `<span class="muacts"><button type="button" class="mub muhf${fav ? ' on' : ''}" data-mufav="${x.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from favourites' : 'Add to favourites'}" title="${fav ? 'Remove from favourites' : 'Add to favourites'}">${ic(fav ? 'heartf' : 'heart', 16)}</button><button type="button" class="mub" data-muadd="${x.id}" aria-label="Add to a playlist" title="Add to a playlist">${ic('plus', 16)}</button>${v.startsWith('pl:') ? `<button type="button" class="mub" data-murm="${x.id}" aria-label="Remove from this playlist" title="Remove from this playlist">${ic('minus', 16)}</button>` : ''}</span><em>${x.d ? fmt(x.d) : ''}</em></div>`;
  }
  function upNextH() {
    const s = song(); if (!s) return '';
    if (M.rep === 'one') return `<div class="muup2"><h4>Up next</h4><p>Repeating this song.</p></div>`;
    if (M.shuffle) return `<div class="muup2"><h4>Up next</h4><p>Shuffle is on: a random song from ${esc(viewName(M.ctx))} plays next.</p></div>`;
    const ids = playOrder(), i = ids.indexOf(M.cur), nx = [];
    for (let k = 1; k <= Math.min(5, ids.length - 1); k++) { const j = i + k; if (j >= ids.length && M.rep !== 'all') break; nx.push(ids[j % ids.length]); }
    const rows = nx.map((id) => { const x = M.songs.find((y) => y.id === id); return x ? `<div class="muupr" data-mup="${x.id}" data-muv0="${esc(M.ctx)}" role="button" tabindex="0">${art(x, 'muth')}<div><b>${esc(x.t)}</b><small>${esc(x.a || 'Unknown artist')}</small></div></div>` : ''; }).join('');
    return `<div class="muup2"><h4>Up next <small>from ${esc(viewName(M.ctx))}</small></h4>${rows || '<p>Nothing after this song.</p>'}</div>`;
  }
  function nowH() {
    const s = song(), d = A.duration || (s && s.d) || 0;
    return `<div class="mufullh"><button type="button" class="mub" data-mua="unfull" aria-label="Close the player">${ic('down', 26)}</button><span><small>Playing from</small><b>${esc(viewName(M.ctx || 'all'))}</b></span>${eqBtn(0, 20)}</div>${s ? art(s, 'mubig') : `<span class="mubig mufake" style="--h:210">${ic('note', 64)}</span>`}
<div${s ? ' data-notr' : ''}><h3>${s ? esc(s.t) : 'Nothing playing'}</h3><small>${s ? esc(s.a || 'Unknown artist') : M.songs.length ? 'Pick a song, or press play' : ''}</small></div>
<div class="mubar"><span data-mut>${fmt(A.currentTime)}</span><input type="range" class="mu-rng" data-museek min="0" max="${d || 1}" step="0.5" value="${A.currentTime || 0}" style="--p:${d ? (A.currentTime / d) * 100 : 0}%" aria-label="Song position"><span data-mud>${fmt(d)}</span></div>
<div class="muctl"><button type="button" class="mub${M.shuffle ? ' on' : ''}" data-mua="sh" aria-label="Shuffle" aria-pressed="${M.shuffle}" title="Shuffle">${ic('sh')}</button><button type="button" class="mub" data-mua="prev" aria-label="Back">${ic('prev')}</button>${ppH(1)}<button type="button" class="mub" data-mua="next" aria-label="Skip">${ic('next')}</button><button type="button" class="mub${M.rep !== 'off' ? ' on' : ''}${M.rep === 'one' ? ' on1' : ''}" data-mua="rp" aria-label="Repeat: ${M.rep === 'one' ? 'this song' : M.rep === 'all' ? 'all songs' : 'off'}" title="Repeat: ${M.rep === 'one' ? 'this song' : M.rep === 'all' ? 'all songs' : 'off'}">${ic('rp')}</button>${s ? `<button type="button" class="mub muhf${isFav(s.id) ? ' on' : ''}" data-mufav="${s.id}" aria-label="${isFav(s.id) ? 'Remove from favourites' : 'Add to favourites'}" title="${isFav(s.id) ? 'Remove from favourites' : 'Add to favourites'}">${ic(isFav(s.id) ? 'heartf' : 'heart')}</button>` : ''}${popH()}</div>
${upNextH()}<div class="muvol">${volH()}${eqBtn(1)}</div>`;
  }
  const mob = () => window.matchMedia('(max-width:760px),(max-height:520px)').matches;
  function barH() {
    const s = song(); if (!s) return '';
    const d = A.duration || s.d || 0, p = d ? (A.currentTime / d) * 100 : 0, fav = isFav(s.id);
    return `<div class="mumbar" data-mua="full" role="button" tabindex="0" aria-label="Open the player" style="--h:${hue(s)}">${art(s, 'mumart')}<div><b>${esc(s.t)}</b><small>${esc(s.a || 'Unknown artist')}</small></div><button type="button" class="mub muhf${fav ? ' on' : ''}" data-mufav="${s.id}" aria-label="${fav ? 'Remove from favourites' : 'Add to favourites'}">${ic(fav ? 'heartf' : 'heart', 18)}</button><button type="button" class="mub" data-mua="prev" aria-label="Back">${ic('prev', 16)}</button>${ppH(0)}<button type="button" class="mub" data-mua="next" aria-label="Skip">${ic('next', 16)}</button><div class="mumbp"><i style="width:${p}%"></i></div></div>`;
  }
  function chipsH() {
    const L = lib(), c = (v, name, icon) => `<button type="button" class="mumchip${M.view === v ? ' on' : ''}" data-muv="${esc(v)}">${icon ? ic(icon, 14) : ''}<span>${esc(name)}</span></button>`;
    return c('all', 'All songs') + (M.songs.some((x) => x.sec) ? c('sec', 'Secret', 'lock') : '') + c('fav', 'Favourites', 'heartf') + L.pl.map((p) => c('pl:' + p.id, p.n, 'list')).join('')
      + `<button type="button" class="mumchip${M.newPl ? ' on' : ''}" data-mua="newpl" aria-expanded="${!!M.newPl}">${ic('plus', 14)}<span>New playlist</span></button>`;
  }
  const newPlH = () => `<form class="mumnew" data-muplnew${M.newPl ? '' : ' hidden'}><input type="text" maxlength="40" placeholder="New playlist name" aria-label="New playlist name"><button type="submit" class="g">Create</button></form>`;
  function panel() {
    const s = song();
    const pub = lib().sa ? M.songs : M.songs.filter((x) => !x.sec), list = !pub.length ? emptyH() : pub.map((x, i) => rowH(x, i, 'all')).join('');
    return `<div class="mup${M.full ? ' mufull' : ''}" role="dialog" aria-modal="true" aria-label="Music player"><div class="munow" style="--h:${hue(s)}">${nowH()}</div>
<div class="mulist"><div class="muhd"><h2>Pathfinder music</h2><small>${pub.length} song${pub.length === 1 ? '' : 's'}</small><button type="button" class="mub" data-mua="close" aria-label="Close">${ic('x')}</button></div>${offH()}${M.err && M.songs.length ? `<p class="muempty" style="padding:6px 20px">${esc(M.err)}</p>` : ''}<div class="muq">${list}</div></div>${barH()}</div>`;
  }
  function tabListH() {
    if (!M.songs.length) return emptyH();
    const v = M.view, q = M.q.trim().toLowerCase(), ids = viewIds(v);
    let xs = ids.map((id) => M.songs.find((x) => x.id === id)).filter(Boolean);
    if (q) xs = xs.filter((x) => (x.t + ' ' + (x.a || '')).toLowerCase().includes(q));
    const fnd = v.startsWith('pl:') ? findH(ids) : '';
    if (!ids.length) return v === 'fav' ? '<div class="muempty">No favourites yet. Press the heart on a song to add it here.</div>' : fnd;
    if (!xs.length) return `<div class="muempty">No songs match "${esc(M.q.trim())}".</div>` + fnd;
    return xs.map((x, i) => rowH(x, i, v)).join('') + fnd;
  }
  function findRowsH(ids) {
    const have = new Set(ids), q = M.fq.trim().toLowerCase();
    let xs = M.songs.filter((x) => !have.has(x.id));
    if (q) xs = xs.filter((x) => (x.t + ' ' + (x.a || '')).toLowerCase().includes(q));
    if (!xs.length) return `<p class="mufnone">${q ? `No songs match "${esc(M.fq.trim())}".` : 'Every song is already in this playlist.'}</p>`;
    return xs.slice(0, q ? 30 : 8).map((x) => `<div class="mufrow">${art(x, 'muth')}<div><b>${esc(x.t)}</b><small>${esc(x.a || 'Unknown artist')}</small></div><button type="button" class="g" data-mupladd="${x.id}">Add</button></div>`).join('');
  }
  const findH = (ids) => `<div class="mufind"><h3>${ids.length ? 'Find more for this playlist' : "Let's find something for your playlist"}</h3><input type="search" class="muqs" data-mufq placeholder="Search for songs or artists" value="${esc(M.fq)}" aria-label="Search songs to add"><div class="mufr">${findRowsH(ids)}</div></div>`;
  function tabHeadH() {
    const v = M.view, n = viewIds(v).length, pl = v.startsWith('pl:');
    return `<h2>${esc(viewName(v))}</h2><small>${n} song${n === 1 ? '' : 's'}</small><span class="mutlb"><button type="button" class="g" data-muplay="list"${n ? '' : ' disabled'}>${ic('play', 14)} Play</button><button type="button" class="g" data-muplay="shuffle"${n > 1 ? '' : ' disabled'}>${ic('sh', 14)} Shuffle</button>${v === 'all' && M.songs.some((x) => x.sec) ? `<button type="button" class="g${lib().sa ? ' on' : ''}" data-musa aria-pressed="${!!lib().sa}" title="Show your secret songs in All songs too (just for you)">${ic('lock', 14)} Secret: ${lib().sa ? 'shown' : 'hidden'}</button>` : ''}${pl ? `<button type="button" class="g${M.delArm === v ? ' bad' : ''}" data-mupdel="${esc(v.slice(3))}">${M.delArm === v ? 'Press again to delete' : 'Delete playlist'}</button>` : ''}</span>`;
  }
  function tabSideH() {
    const L = lib(), item = (v, name, n, icon) => `<button type="button" class="mulib${M.view === v ? ' on' : ''}${M.ctx === v && song() ? ' pl' : ''}" data-muv="${esc(v)}">${ic(icon, 16)}<span>${esc(name)}</span><small>${n}</small></button>`;
    return item('all', 'All songs', viewIds('all').length, 'note') + (M.songs.some((x) => x.sec) ? item('sec', 'Secret', viewIds('sec').length, 'lock') : '') + item('fav', 'Favourites', viewIds('fav').length, 'heartf')
      + (L.pl.length ? '<div class="mulibh">Playlists</div>' + L.pl.map((p) => item('pl:' + p.id, p.n, viewIds('pl:' + p.id).length, 'list')).join('') : '<p class="mulibn">No playlists yet. Make one below, then add songs with +.</p>');
  }
  const vw = () => { const v = ls('gt.mu.vw'); return v === 'grid' || v === 'list' ? v : /^(bray|manta|beta)$/.test(document.documentElement.dataset.uin) && innerWidth > 1180 && innerHeight > 520 ? 'grid' : 'list'; };
  const vwH = () => `<span class="muvw" role="group" aria-label="How songs are shown">${[['list', 'List view', 'list'], ['grid', 'Grid view', 'grid']].map(([k, n, i]) => `<button type="button" data-muvw="${k}" aria-pressed="${vw() === k}" aria-label="${n}" title="${n}">${ic(i, 17)}</button>`).join('')}</span>`;
  function tabHTML() {
    const s = song();
    let cw = null; try { cw = JSON.parse(localStorage.getItem('gt.mu.cols') || 'null'); } catch (e) {   }
    const cst = cw && cw.f && cw.l > 0 && cw.r > 0 ? ` style="--mul:${(cw.l * 100).toFixed(2)}%;--mur:${(cw.r * 100).toFixed(2)}%"` : '';
    return `<div class="mut${M.full ? ' mufull' : ''}" data-vw="${vw()}"${cst}><div class="munow mutn" style="--h:${hue(s)}">${nowH()}</div><span class="musplit" data-musp="l" title="Drag to resize (double-click: back to normal)" aria-hidden="true"></span>
<div class="mutc"><div class="mutlh"><div class="mutlt">${tabHeadH()}</div><div class="musrow"><input type="search" class="muqs" data-muq placeholder="Search songs or artists" value="${esc(M.q)}" aria-label="Search songs">${vwH()}</div></div>${offH()}<div class="mumchips">${chipsH()}</div>${newPlH()}${M.err && M.songs.length ? `<p class="muempty" style="padding:6px 20px">${esc(M.err)}</p>` : ''}<div class="muq mutl">${tabListH()}</div></div><span class="musplit" data-musp="r" title="Drag to resize (double-click: back to normal)" aria-hidden="true"></span>
<div class="mutsd"><h3>Your library</h3><div class="mutsdl">${tabSideH()}</div><form class="mupf" data-muplnew><input type="text" maxlength="40" placeholder="New playlist name" aria-label="New playlist name"><button type="submit" class="g">Create</button></form><p class="mulibn">Favourites and playlists are yours. With Sync on (Settings > Accounts), they follow you to your other devices.</p></div><div class="mumbarw">${barH()}</div></div>`;
  }
  function tabDraw(tb) {
    const s = song(), root = tb.querySelector('.mut');
    if (!root) { tb.innerHTML = tabHTML(); return; }
    const n = root.querySelector('.mutn'); if (n) { const fy = n.scrollTop; n.style.setProperty('--h', hue(s)); n.innerHTML = nowH(); n.scrollTop = fy; }
    const h = root.querySelector('.mutlt'); if (h) h.innerHTML = tabHeadH();
    const l = root.querySelector('.mutl'); if (l) { const y = l.scrollTop, fq = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-mufq]'); l.innerHTML = tabListH(); l.scrollTop = y; if (fq) { const f = l.querySelector('[data-mufq]'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } } }
    const sd = root.querySelector('.mutsdl'); if (sd) sd.innerHTML = tabSideH();
    root.classList.toggle('mufull', !!M.full);
    root.dataset.vw = vw(); root.querySelectorAll('[data-muvw]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.muvw === vw()));
    const ch = root.querySelector('.mumchips'); if (ch) { const x = ch.scrollLeft; ch.innerHTML = chipsH(); ch.scrollLeft = x; const on = ch.querySelector('.mumchip.on[data-muv]'); if (on && ch.dataset.v !== M.view) { const p = on.offsetLeft - ch.offsetLeft; if (p < x || p + on.offsetWidth > x + ch.clientWidth - 30) ch.scrollLeft = Math.max(0, p - 14); } ch.dataset.v = M.view; }
    const nf = root.querySelector('.mumnew'); if (nf) nf.hidden = !M.newPl;
    const bw = root.querySelector('.mumbarw'); if (bw) bw.innerHTML = barH();
  }
  let popFor = '', popAt = null;
  function popClose() { const p = document.getElementById('mupop'); if (p) p.remove(); popFor = ''; }
  function popDraw() {
    if (!popFor) return; let p = document.getElementById('mupop');
    if (!p) { p = document.createElement('div'); p.id = 'mupop'; p.setAttribute('role', 'menu'); document.body.appendChild(p); }
    const L = lib(), x = M.songs.find((y) => y.id === popFor);
    p.innerHTML = `<b>Add "${esc(x ? x.t : '')}" to</b>${L.pl.map((q) => { const has = q.s.includes(popFor); return `<button type="button" role="menuitemcheckbox" aria-checked="${has}" class="${has ? 'on' : ''}" data-mupt="${esc(q.id)}">${ic(has ? 'check' : 'plus', 14)}<span>${esc(q.n)}</span></button>`; }).join('') || '<p>No playlists yet.</p>'}<form data-mupnew><input type="text" maxlength="40" placeholder="New playlist" aria-label="New playlist name"><button type="submit" class="g">Add</button></form>`;
    if (popAt) { const w = 240, h = p.offsetHeight || 200; p.style.left = Math.max(8, Math.min(innerWidth - w - 8, popAt.x - w + 20)) + 'px'; p.style.top = Math.max(8, Math.min(innerHeight - h - 8, popAt.y + 14)) + 'px'; }
  }
  function newList(name, withSong) {
    const n = String(name || '').trim().slice(0, 40); if (!n) return null;
    const L = lib(); if (L.pl.length >= 50) return null;
    const p = { id: rid(), n, s: withSong ? [withSong] : [] }; L.pl.push(p); saveLib(L); return p;
  }
  function mini() {
    const s = song(); if (!s) return '';
    const fav = isFav(s.id), rpL = M.rep === 'one' ? 'Repeat: this song' : M.rep === 'all' ? 'Repeat: all songs' : 'Repeat: off';
    return `<div class="mbl"><span class="mbart" data-mua="show" title="Go to it in Music">${art(s, 'mumart')}</span><div class="mumt" data-mua="show" title="Go to it in Music"><b>${esc(s.t)}</b><small>${esc(s.a || 'Unknown artist')}</small></div>`
      + `<button type="button" class="mub muhf${fav ? ' on' : ''}" data-mufav="${s.id}" aria-label="${fav ? 'Remove from favourites' : 'Add to favourites'}" title="${fav ? 'Remove from favourites' : 'Add to favourites'}">${ic(fav ? 'heartf' : 'heart', 16)}</button></div>`
      + `<div class="mbc"><div class="mbb"><button type="button" class="mub${M.shuffle ? ' on' : ''}" data-mua="sh" aria-label="Shuffle" aria-pressed="${M.shuffle}" title="Shuffle">${ic('sh', 16)}</button>`
      + `<button type="button" class="mub" data-mua="prev" aria-label="Back" title="Back">${ic('prev', 16)}</button>${ppH(0)}<button type="button" class="mub" data-mua="next" aria-label="Skip" title="Skip">${ic('next', 16)}</button>`
      + `<button type="button" class="mub${M.rep !== 'off' ? ' on' : ''}${M.rep === 'one' ? ' on1' : ''}" data-mua="rp" aria-label="${rpL}" title="${rpL}">${ic('rp', 16)}</button></div>`
      + `<div class="mbp"><span data-mut>${fmt(A.currentTime)}</span><div class="mumprog" data-museek2 title="Click or drag to jump"><i></i></div><span data-mud>${fmt(A.duration || s.d || 0)}</span></div></div>`
      + `<div class="mbr"><div class="mumv">${volH()}</div>${eqBtn(0)}${popH(16)}<button type="button" class="mub" data-mua="stop" aria-label="Stop" title="Stop">${ic('x', 15)}</button></div>`;
  }
  const tabOn = () => { const t = document.getElementById('music'); return !!(t && t.classList.contains('on')); };
  function draw() {
    pushState(true);
    const tb = document.getElementById('music');
    if (tb && tabOn() && allowed()) tabDraw(tb);
    let p = document.getElementById('gtmu');
    if (M.open && allowed()) { if (!p) { p = document.createElement('div'); p.id = 'gtmu'; document.body.appendChild(p); } const y = (p.querySelector('.muq') || {}).scrollTop || 0; const fy = (p.querySelector('.munow') || {}).scrollTop || 0; p.innerHTML = panel(); const q = p.querySelector('.muq'); if (q) q.scrollTop = y; const fn = p.querySelector('.munow'); if (fn) fn.scrollTop = fy; }
    else if (p) p.remove();
    let m = document.getElementById('gtmumini');
    if (!A.paused) M.played = true;
    if (!M.open && !M.popped && !tabOn() && song() && M.played && allowed() && barOn()) { if (!m) { m = document.createElement('div'); m.id = 'gtmumini'; m.setAttribute('role', 'region'); m.setAttribute('aria-label', 'Now playing'); document.body.appendChild(m); } m.innerHTML = mini(); m.style.setProperty('--h', hue(song())); if (mob()) m.dataset.mua = 'show'; else delete m.dataset.mua; }
    else if (m) m.remove();
    if (!allowed() && !A.paused) A.pause();
    prog(); noFab();
  }
  const barOn = () => ls('gt.mu.bar') !== '0';
  function barSet(on) { ls('gt.mu.bar', on ? '1' : '0'); if (on && !song() && !tabOn()) M.open = true; draw(); }
  try { localStorage.removeItem('gt.mu.mini'); sessionStorage.removeItem('gt.mu.mini'); localStorage.removeItem('gt.mu.pos'); localStorage.removeItem('gt.mu.size'); } catch (e) {   }
  function noFab() { const f = document.getElementById('gtmufab'); if (f) { f.remove(); const n = document.getElementById('gtnfab'); if (n) n.style.right = ''; } }
  function stopAll() { A.pause(); A.removeAttribute('src'); A.load(); M.cur = ''; M.played = false; draw(); }
  { let sw = null;
    document.addEventListener('pointerdown', (e) => { const m = e.target.closest && e.target.closest('#gtmumini'); if (!m || !mob() || e.target.closest('button')) return; sw = { m, id: e.pointerId, y: e.clientY, dy: 0 }; });
    document.addEventListener('pointermove', (e) => { if (!sw || e.pointerId !== sw.id) return; sw.dy = Math.max(0, e.clientY - sw.y); if (sw.dy > 6) { sw.m.style.transition = 'none'; sw.m.style.transform = 'translateY(' + sw.dy + 'px)'; sw.m.style.opacity = String(Math.max(.2, 1 - sw.dy / 120)); } });
    const end = (e) => {
      if (!sw || e.pointerId !== sw.id) return; const { m, dy } = sw; sw = null;
      if (dy > 6) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, true), 300); }
      if (dy > 50) { m.style.transition = 'transform .15s,opacity .15s'; m.style.transform = 'translateY(110%)'; m.style.opacity = '0'; setTimeout(stopAll, 150); return; }
      m.style.transition = 'transform .15s,opacity .15s'; m.style.transform = ''; m.style.opacity = '';
    };
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  }
  const seekTo = (f) => { const d = A.duration || (song() && song().d) || 0; if (!d || !song()) return; A.currentTime = Math.max(0, Math.min(d - 0.25, f * d)); prog(); pushState(true); };
  { let sk = null;
    const at = (e) => { const r = sk.b.getBoundingClientRect(); return (e.clientX - r.left) / Math.max(1, r.width); };
    document.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('#gtmumini [data-museek2]'); if (!b || e.button !== 0) return; e.preventDefault(); e.stopPropagation(); sk = { b, id: e.pointerId }; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (er) {   } seekTo(at(e)); }, true);
    document.addEventListener('pointermove', (e) => { if (sk && e.pointerId === sk.id) seekTo(at(e)); });
    const skEnd = (e) => { if (sk && e.pointerId === sk.id) { sk.b.classList.remove('on'); sk = null; } };
    document.addEventListener('pointerup', skEnd); document.addEventListener('pointercancel', skEnd);
  }
  var stT = 0, stK = '';
  function pushState(force) {
    if (window.__GT_WEB__ || !gt.muState) return;
    const s = allowed() ? song() : null;
    const st = s ? { t: s.t, a: s.a || 'Unknown artist', c: cov(s), h: hue(s), p: !A.paused, cur: A.currentTime || 0, d: A.duration || s.d || 0,
      f: isFav(s.id), sh: !!M.shuffle, rp: M.rep, v: A.volume, m: !!(muted || A.muted) } : null;
    const k = st ? [st.t, st.c, st.p, st.f, st.sh, st.rp, st.v.toFixed(2), st.m].join('|') : '';
    if (!force && k === stK && Date.now() - stT < 1000) return;
    stK = k; stT = Date.now(); try { gt.muState(st); } catch (e) {   }
  }
  let volT = 0;
  const muCmd = (a) => {
    if (a === 'pp') toggle(); else if (a === 'next') next(false); else if (a === 'prev') prev();
    else if (a === 'show') { const nb = document.querySelector('nav button[data-t=music]'); if (nb && nb.offsetParent) nb.click(); else open(); }
    else if (/^seek:(0|1|0\.\d{1,6})$/.test(a)) seekTo(Number(a.slice(5)));
    else if (a === 'fav') { const s = song(); if (!s) return; const L = lib(), k = L.fav.indexOf(s.id); if (k < 0) L.fav.unshift(s.id); else L.fav.splice(k, 1); saveLib(L); draw(); }
    else if (a === 'sh') { M.shuffle = !M.shuffle; ls('gt.mu.sh', M.shuffle ? 1 : 0); draw(); }
    else if (a === 'rp') { M.rep = M.rep === 'off' ? 'all' : M.rep === 'all' ? 'one' : 'off'; ls('gt.mu.rp', M.rep); draw(); }
    else if (a === 'mute') { if (muted || A.volume === 0) { muted = false; if (A.volume === 0) A.volume = 0.5; A.muted = false; } else { muted = true; A.muted = true; } draw(); }
    else if (/^vol:(0|1|0\.\d{1,6})$/.test(a)) {
      A.volume = Math.max(0, Math.min(1, Number(a.slice(4)))); muted = false; A.muted = false; ls('gt.mu.vol', A.volume);
      document.querySelectorAll('[data-muvol]').forEach((x) => { x.value = A.volume; x.style.setProperty('--p', A.volume * 100 + '%'); });
      clearTimeout(volT); volT = setTimeout(draw, 250); pushState(true);
    }
  };
  if (!window.__GT_WEB__ && gt.onMuCmd) gt.onMuCmd(muCmd);
  if (canPop() && gt.onMuPop) gt.onMuPop((on) => { M.popped = on; draw(); });
  A.addEventListener('volumechange', () => pushState(false));
  A.addEventListener('timeupdate', () => pushState(false));
  function open() { M.open = true; draw(); load(); }
  function close() { M.open = false; M.full = false; draw(); }
  { let t = 0, sent = '';
    const tell = (jump) => { clearTimeout(t); t = setTimeout(() => {
      const s = song(), on = !!s && !A.paused && allowed(), k = on ? s.id : ''; if (!gt.muNow || (k === sent && !(jump && on)) ) return; sent = k;
      Promise.resolve(gt.muNow(on ? { id: s.id, left: Math.max(0, Math.round((A.duration || s.d || 0) - A.currentTime)) } : { id: '' })).catch(() => { sent = '?'; });
    }, 1500); };
    ['play', 'pause', 'emptied'].forEach((n) => A.addEventListener(n, () => tell(n === 'play'))); A.addEventListener('seeked', () => tell(true)); }
  window.__gtMusic = { open, reload: async (n) => { M.busy = 0; await load(true); if (!M.sec && (n || 0) < 3) setTimeout(() => window.__gtMusic.reload((n || 0) + 1), 25000); }, cover: (id) => { const s = M.songs.find((x) => x.id === id); return s ? cov(s) : ''; }, can: allowed, barOn, barSet, cmd: muCmd, now: () => { const s = allowed() ? song() : null; return s ? { t: s.t, a: s.a || 'Unknown artist', c: cov(s), p: !A.paused, sec: !!s.sec, cur: A.currentTime || 0, d: A.duration || s.d || 0 } : null; } };
  ['play', 'pause', 'emptied'].forEach((n) => A.addEventListener(n, () => setTimeout(() => window.dispatchEvent(new Event('gtmusic')), 0)));
  {
    const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
    if (nav && vsec) {
      const sec = document.createElement('section'); sec.id = 'music'; sec.className = 'gdark'; vsec.parentNode.appendChild(sec);
      const tb = document.createElement('button'); tb.textContent = 'Music'; tb.dataset.t = 'music'; nav.appendChild(tb);
      tb.onclick = () => { M.full = false; window.show('music'); draw(); load(); };
      new MutationObserver(() => draw()).observe(sec, { attributes: true, attributeFilter: ['class'] });
      let sp = null;
      sec.addEventListener('pointerdown', (e) => {
        const b = e.target.closest('.musplit'); if (!b || e.button !== 0) return; e.preventDefault();
        const g = sec.querySelector('.mut'); if (!g) return; const kids = g.children;
        sp = { b, g, side: b.dataset.musp, id: e.pointerId, L: kids[0].getBoundingClientRect().width, R: kids[4].getBoundingClientRect().width };
        b.classList.add('on'); g.classList.add('musz'); try { b.setPointerCapture(e.pointerId); } catch (er) {   }
      });
      sec.addEventListener('pointermove', (e) => {
        if (!sp || e.pointerId !== sp.id) return; const r = sp.g.getBoundingClientRect(), room = r.width - 28 - 320;
        if (sp.side === 'l') sp.L = Math.max(240, Math.min(room - sp.R, r.width * 0.42, e.clientX - r.left - 7)); else sp.R = Math.max(200, Math.min(room - sp.L, r.width * 0.34, r.right - e.clientX - 7));
        sp.W = r.width; sp.g.style.setProperty('--mul', (sp.L / r.width * 100).toFixed(2) + '%'); sp.g.style.setProperty('--mur', (sp.R / r.width * 100).toFixed(2) + '%');
      });
      const spEnd = (e) => { if (!sp || e.pointerId !== sp.id) return; sp.b.classList.remove('on'); sp.g.classList.remove('musz'); try { const W = sp.W || sp.g.getBoundingClientRect().width || 1; localStorage.setItem('gt.mu.cols', JSON.stringify({ f: 1, l: +(sp.L / W).toFixed(4), r: +(sp.R / W).toFixed(4) })); } catch (er) {   } sp = null; };
      sec.addEventListener('pointerup', spEnd); sec.addEventListener('pointercancel', spEnd);
      sec.addEventListener('dblclick', (e) => { if (!e.target.closest('.musplit')) return; try { localStorage.removeItem('gt.mu.cols'); } catch (er) {   } const g = sec.querySelector('.mut'); if (g) { g.style.removeProperty('--mul'); g.style.removeProperty('--mur'); } });
      const prevLock = window.__gtTabLocked;
      window.__gtTabLocked = (id) => (id === 'music' ? !allowed() : !!(prevLock && prevLock(id)));
    }
  }
  document.addEventListener('click', (e) => {
    if (popFor && !e.target.closest('#mupop,[data-muadd]')) popClose();
    if (!e.target.closest('#mueq,.mueqb,.munow,.mumbar,#gtmumini')) eqClose();
    const r = e.target.closest('#gtmu,#gtmumini,#music,#mupop,#mueq'); if (!r) return;
    const ep = e.target.closest('[data-eqp]'); if (ep) { if (ep.dataset.eqp === 'own' && !EQ.c) EQ.c = eqG().slice(); EQ.p = ep.dataset.eqp;
      if (!EQ.on) eqOn(true); else { eqSave(); eqApply(); } eqRef(); return; }
    if (e.target.id === 'gtmu') { close(); return; }
    const fv = e.target.closest('[data-mufav]'); if (fv) { const id = fv.dataset.mufav, L = lib(), k = L.fav.indexOf(id); if (k < 0) L.fav.unshift(id); else L.fav.splice(k, 1); saveLib(L); draw(); return; }
    const ad = e.target.closest('[data-muadd]'); if (ad) { if (popFor === ad.dataset.muadd) { popClose(); return; } popFor = ad.dataset.muadd; const b = ad.getBoundingClientRect(); popAt = { x: b.right, y: b.bottom }; popDraw(); popDraw(); return; }
    const pt = e.target.closest('[data-mupt]'); if (pt) { const L = lib(), p = L.pl.find((x) => x.id === pt.dataset.mupt); if (p) { const k = p.s.indexOf(popFor); if (k < 0) p.s.push(popFor); else p.s.splice(k, 1); saveLib(L); } popDraw(); draw(); return; }
    const pa2 = e.target.closest('[data-mupladd]'); if (pa2) { const L = lib(), p = L.pl.find((x) => 'pl:' + x.id === M.view); if (p && !p.s.includes(pa2.dataset.mupladd)) { p.s.push(pa2.dataset.mupladd); saveLib(L); } draw(); return; }
    const rm = e.target.closest('[data-murm]'); if (rm) { const L = lib(), p = L.pl.find((x) => 'pl:' + x.id === M.view); if (p) { p.s = p.s.filter((x) => x !== rm.dataset.murm); saveLib(L); } draw(); return; }
    if (e.target.closest('[data-musa]')) { const L = lib(); L.sa = L.sa ? 0 : 1; saveLib(L); draw(); return; }
    const lv = e.target.closest('[data-muv]'); if (lv) { M.view = lv.dataset.muv; M.fq = ''; M.delArm = ''; const l = document.querySelector('#music .mutl'); if (l) l.scrollTop = 0; draw(); return; }
    const pd = e.target.closest('[data-mupdel]'); if (pd) { const v = 'pl:' + pd.dataset.mupdel; if (M.delArm !== v) { M.delArm = v; draw(); return; } const L = lib(); L.pl = L.pl.filter((x) => x.id !== pd.dataset.mupdel); saveLib(L); M.delArm = ''; if (M.ctx === v) M.ctx = 'all'; M.view = 'all'; draw(); return; }
    const pa = e.target.closest('[data-muplay]'); if (pa) { const ids = viewIds(M.view); if (!ids.length) return; M.ctx = M.view; if (pa.dataset.muplay === 'shuffle') { M.shuffle = true; ls('gt.mu.sh', 1); play(ids[Math.floor(Math.random() * ids.length)]); } else { if (M.shuffle) { M.shuffle = false; ls('gt.mu.sh', 0); } play(ids[0]); } return; }
    const p = e.target.closest('[data-mup]'); if (p) { if (p.dataset.muv0) M.ctx = p.dataset.muv0; if (p.dataset.mup === M.cur) { if (e.detail < 2) toggle(); } else play(p.dataset.mup); return; }
    const vb = e.target.closest('[data-muvw]'); if (vb) { ls('gt.mu.vw', vb.dataset.muvw); draw(); return; }
    const b = e.target.closest('[data-mua]'); if (!b) return; const a = b.dataset.mua;
    if (a === 'pp') toggle(); else if (a === 'next') next(false); else if (a === 'prev') prev();
    else if (a === 'eq') eqOpen(b); else if (a === 'eqx') eqClose(true); else if (a === 'eqsw') { eqOn(!EQ.on); eqRef(); }
    else if (a === 'popout') { if (!canPop()) return; if (!M.popped && !song()) { M.err = 'Play a song first, then pop the player out.'; draw(); return; } pushState(true); gt.muPop(!M.popped); }
    else if (a === 'sh') { M.shuffle = !M.shuffle; ls('gt.mu.sh', M.shuffle ? 1 : 0); draw(); }
    else if (a === 'rp') { M.rep = M.rep === 'off' ? 'all' : M.rep === 'all' ? 'one' : 'off'; ls('gt.mu.rp', M.rep); draw(); }
    else if (a === 'mute') { if (muted || A.volume === 0) { muted = false; if (A.volume === 0) A.volume = 0.5; A.muted = false; } else { muted = true; A.muted = true; } draw(); }
    else if (a === 'close') close(); else if (a === 'open') { if (mob()) M.full = true; open(); }
    else if (a === 'show') { const nb = document.querySelector('nav button[data-t=music]'); if (nb && nb.offsetParent && !mob()) nb.click(); else { if (mob()) M.full = true; open(); } }
    else if (a === 'full') { M.full = true; draw(); } else if (a === 'unfull') { M.full = false; draw(); }
    else if (a === 'newpl') { M.newPl = !M.newPl; draw(); if (M.newPl) { const f = document.querySelector('#music .mumnew input'); if (f) f.focus(); } }
    else if (a === 'stop') stopAll();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popFor) { popClose(); return; }
    if (e.key === 'Escape' && document.getElementById('mueq')) { eqClose(true); return; }
    if (e.key === 'Escape' && M.full) { M.full = false; draw(); return; }
    if (e.key === 'Escape' && M.open) { close(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mumbar')) { e.preventDefault(); M.full = true; draw(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest(':is(#gtmu,#music) [data-mup]') && e.target.matches('[data-mup]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest && e.target.closest('[data-muplnew],[data-mupnew]'); if (!f) return; e.preventDefault();
    const inp = f.querySelector('input'), p = newList(inp && inp.value, f.hasAttribute('data-mupnew') ? popFor : '');
    if (!p) return; if (inp) inp.value = '';
    if (f.hasAttribute('data-mupnew')) popDraw(); else { M.view = 'pl:' + p.id; M.newPl = false; }
    draw();
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.eqb !== undefined) { eqSet(Number(t.dataset.eqb), Number(t.value)); return; }
    if (t.dataset && t.dataset.mufq !== undefined) { M.fq = t.value; const r = document.querySelector('#music .mufr'); if (r) r.innerHTML = findRowsH(viewIds(M.view)); return; }
    if (t.dataset && t.dataset.muq !== undefined) { M.q = t.value; const l = document.querySelector('#music .mutl'); if (l) l.innerHTML = tabListH(); return; }
    if (t.dataset && t.dataset.muvol !== undefined) { A.volume = Number(t.value); muted = false; A.muted = false; ls('gt.mu.vol', A.volume); document.querySelectorAll('[data-muvol]').forEach((x) => { if (x !== t) x.value = t.value; x.style.setProperty('--p', Number(t.value) * 100 + '%'); }); return; }
    if (t.dataset && t.dataset.museek !== undefined) { M.seek = true; t.style.setProperty('--p', (Number(t.value) / Number(t.max || 1)) * 100 + '%'); document.querySelectorAll('[data-mut]').forEach((x) => { x.textContent = fmt(Number(t.value)); }); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.mucov2 && t.files && t.files[0]) { const f = t.files[0]; t.value = ''; setCover(t.dataset.mucov2, f); return; }
    if (t.dataset && t.dataset.museek !== undefined) { A.currentTime = Number(t.value); M.seek = false; prog(); }
    if (t.dataset && t.dataset.muvol !== undefined) draw();
  });
  window.addEventListener('gtflags', () => { draw(); if (allowed() && !M.at) load(); });

  const UP = []; let upBusy = false;
  const picType = (b) => (b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b[0] === 0x47 && b[1] === 0x49 ? 'image/gif' : b[0] === 0x52 && b[8] === 0x57 ? 'image/webp' : b[0] === 0x42 && b[1] === 0x4D ? 'image/bmp' : '');
  const pic = (b) => { const t = picType(b); return t && b.length > 64 ? new Blob([b], { type: t }) : null; };
  const unsync = (b) => { const o = new Uint8Array(b.length); let n = 0; for (let i = 0; i < b.length; i++) { o[n++] = b[i]; if (b[i] === 0xFF && b[i + 1] === 0x00) i++; } return o.subarray(0, n); };
  function id3(u) {
    const out = {}; if (u.length < 10 || u[0] !== 0x49 || u[1] !== 0x44 || u[2] !== 0x33) return out;
    const ver = u[3], ss = (b, i) => ((b[i] & 0x7f) << 21) | ((b[i + 1] & 0x7f) << 14) | ((b[i + 2] & 0x7f) << 7) | (b[i + 3] & 0x7f);
    let body = u.subarray(10, Math.min(u.length, 10 + ss(u, 6)));
    if ((u[5] & 0x80) && ver < 4) body = unsync(body);
    const dec = (e, d) => { try { let t; if (e === 1) t = new TextDecoder(d[0] === 0xFE && d[1] === 0xFF ? 'utf-16be' : 'utf-16le').decode(d[0] === 0xFE || d[0] === 0xFF ? d.subarray(2) : d); else if (e === 2) t = new TextDecoder('utf-16be').decode(d); else t = new TextDecoder(e === 3 ? 'utf-8' : 'latin1').decode(d); return t.split('\0').filter(Boolean)[0] || ''; } catch (er) { return ''; } };
    const skipStr = (d, i, e) => { if (e === 1 || e === 2) { while (i + 1 < d.length && (d[i] || d[i + 1])) i += 2; return i + 2; } while (i < d.length && d[i]) i++; return i + 1; };
    let i = 0;
    if ((u[5] & 0x40) && ver >= 3) i = ver === 4 ? ss(body, 0) : ((body[0] << 24) | (body[1] << 16) | (body[2] << 8) | body[3]) + 4;
    const pics = [];
    while (i + (ver === 2 ? 6 : 10) < body.length) {
      let id, sz, fl = 0, h;
      if (ver === 2) { id = String.fromCharCode(body[i], body[i + 1], body[i + 2]); sz = (body[i + 3] << 16) | (body[i + 4] << 8) | body[i + 5]; h = 6; }
      else { id = String.fromCharCode(body[i], body[i + 1], body[i + 2], body[i + 3]); sz = ver === 4 ? ss(body, i + 4) : ((body[i + 4] << 24) | (body[i + 5] << 16) | (body[i + 6] << 8) | body[i + 7]) >>> 0; fl = body[i + 9]; h = 10; }
      if (!/^[A-Z0-9]{3,4}$/.test(id) || !sz) break;
      let d = body.subarray(i + h, Math.min(body.length, i + h + sz)); i += h + sz;
      if (ver === 4) { if (fl & 0x0C) continue; if (fl & 0x01) d = d.subarray(4); if (fl & 0x02) d = unsync(d); }
      else if (ver === 3) { if (fl & 0xC0) continue; if (fl & 0x20) d = d.subarray(1); }
      if (!d.length) continue;
      if ((id === 'TIT2' || id === 'TT2') && !out.t) out.t = dec(d[0], d.subarray(1)).trim();
      else if ((id === 'TPE1' || id === 'TP1') && !out.a) out.a = dec(d[0], d.subarray(1)).trim();
      else if ((id === 'TPE2' || id === 'TP2') && !out.a2) out.a2 = dec(d[0], d.subarray(1)).trim();
      else if (id === 'APIC' || id === 'PIC') {
        const e = d[0]; let j;
        if (id === 'PIC') j = 4; else { j = 1; while (j < d.length && d[j]) j++; j++; }
        const type = d[j]; j = skipStr(d, j + 1, e);
        let data = d.subarray(j); if (!picType(data)) { const k = data.findIndex((x, n) => x === 0xFF && data[n + 1] === 0xD8 && data[n + 2] === 0xFF); if (k > 0 && k < 64) data = data.subarray(k); }
        const b = pic(data); if (b) pics.push([type === 3 ? 0 : 1, b]);
      }
    }
    if (pics.length) out.pic = pics.sort((p, q) => p[0] - q[0])[0][1];
    if (!out.a && out.a2) out.a = out.a2;
    return out;
  }
  const find = (u, s, from) => { const c = [...s].map((x) => x.charCodeAt(0)); outer: for (let i = from || 0; i <= u.length - c.length; i++) { for (let k = 0; k < c.length; k++) if (u[i + k] !== c[k]) continue outer; return i; } return -1; };
  function mp4tags(u) {
    const out = {}; if (u.length < 12 || String.fromCharCode(u[4], u[5], u[6], u[7]) !== 'ftyp') return out;
    const atom = (name) => { const i = find(u, name); if (i < 4) return null; const d = find(u, 'data', i); if (d < 0 || d - i > 16) return null; const len = ((u[d - 4] << 24) | (u[d - 3] << 16) | (u[d - 2] << 8) | u[d - 1]) >>> 0; return u.subarray(d + 12, Math.min(u.length, d - 4 + len)); };
    const txt = (n) => { const d = atom(n); try { return d ? new TextDecoder('utf-8').decode(d).trim() : ''; } catch (e) { return ''; } };
    out.t = txt('©nam'); out.a = txt('©ART') || txt('aART'); const c = atom('covr'); if (c) out.pic = pic(c);
    return out;
  }
  function flactags(u) {
    const out = {}; if (u.length < 8 || String.fromCharCode(u[0], u[1], u[2], u[3]) !== 'fLaC') return out;
    let i = 4; const be = (k) => ((u[k] << 24) | (u[k + 1] << 16) | (u[k + 2] << 8) | u[k + 3]) >>> 0, le = (k) => (u[k] | (u[k + 1] << 8) | (u[k + 2] << 16) | (u[k + 3] << 24)) >>> 0;
    for (let n = 0; n < 64 && i + 4 <= u.length; n++) {
      const last = u[i] & 0x80, type = u[i] & 0x7f, len = (u[i + 1] << 16) | (u[i + 2] << 8) | u[i + 3], d = u.subarray(i + 4, i + 4 + len);
      if (type === 4) { let k = 4 + le(0 + i + 4); const cnt = le(i + 4 + k); k += 4; for (let c = 0; c < cnt && k + 4 <= len; c++) { const l = le(i + 4 + k); const s = new TextDecoder('utf-8').decode(d.subarray(k + 4, k + 4 + l)); k += 4 + l; const m = /^(TITLE|ARTIST|ALBUMARTIST)=(.*)$/i.exec(s); if (m) { const key = m[1].toUpperCase(); if (key === 'TITLE' && !out.t) out.t = m[2].trim(); else if (key === 'ARTIST' && !out.a) out.a = m[2].trim(); else if (!out.a2) out.a2 = m[2].trim(); } } }
      if (type === 6 && !out.pic) { let k = 4; const ml = be(i + 4 + k); k += 4 + ml; const dl = be(i + 4 + k); k += 4 + dl + 16; const pl = be(i + 4 + k); k += 4; out.pic = pic(d.subarray(k, k + pl)); }
      i += 4 + len; if (last) break;
    }
    if (!out.a && out.a2) out.a = out.a2;
    return out;
  }
  const tailId3 = (u) => { for (const end of [u.length, u.length - 128]) { const f = end - 10; if (f > 10 && u[f] === 0x33 && u[f + 1] === 0x44 && u[f + 2] === 0x49) { const n = ((u[f + 6] & 0x7f) << 21) | ((u[f + 7] & 0x7f) << 14) | ((u[f + 8] & 0x7f) << 7) | (u[f + 9] & 0x7f), st = f - n - 10; if (st >= 0) return id3(u.subarray(st, end)); } } return {}; };
  const readTags = (u) => (u[0] === 0x49 && u[1] === 0x44 && u[2] === 0x33 ? id3(u) : u[0] === 0x66 && u[1] === 0x4C ? flactags(u) : u[4] === 0x66 && u[5] === 0x74 ? mp4tags(u) : tailId3(u));
  async function coverFrom(blob) { const bm = await createImageBitmap(blob); const n = Math.min(400, bm.width, bm.height), c = document.createElement('canvas'); c.width = n; c.height = n; const s = Math.min(bm.width, bm.height); c.getContext('2d').drawImage(bm, (bm.width - s) / 2, (bm.height - s) / 2, s, s, 0, 0, n, n); let d = c.toDataURL('image/webp', 0.85); if (!/^data:image\/webp/.test(d)) d = c.toDataURL('image/jpeg', 0.85); return d; }
  function muGenCover(t, a, seed) {
    let h = 2166136261 >>> 0; for (const ch of String(t) + '|' + String(a) + '|' + seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const R = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const N = 400, c = document.createElement('canvas'); c.width = N; c.height = N; const g = c.getContext('2d');
    const h0 = Math.floor(R() * 360), sp = 30 + R() * 140, hs = [h0, (h0 + sp) % 360, (h0 + sp * 2) % 360];
    const bg = g.createLinearGradient(0, 0, N, N); bg.addColorStop(0, `hsl(${hs[0]},45%,9%)`); bg.addColorStop(1, `hsl(${hs[1]},50%,16%)`); g.fillStyle = bg; g.fillRect(0, 0, N, N);
    g.globalCompositeOperation = 'screen'; g.filter = 'blur(38px)';
    for (let i = 0, n = 4 + Math.floor(R() * 3); i < n; i++) { const x = R() * N, y = R() * N, r = 70 + R() * 150, hh = hs[i % 3]; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `hsla(${hh},${75 + R() * 20}%,${50 + R() * 12}%,.95)`); rg.addColorStop(1, `hsla(${hh},80%,50%,0)`); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.filter = 'none';
    const style = Math.floor(R() * 4);
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.4;
    if (style === 0) { const cx = R() * N, cy = R() * N; for (let r = 20; r < 560; r += 14 + R() * 10) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } }
    else if (style === 1) { const f = 0.01 + R() * 0.02, amp = 10 + R() * 30, ph = R() * 6; for (let y = -40; y < N + 40; y += 12) { g.beginPath(); for (let x = 0; x <= N; x += 8) g.lineTo(x, y + Math.sin(x * f + ph + y * 0.02) * amp); g.stroke(); } }
    else if (style === 2) { g.globalCompositeOperation = 'overlay'; for (let i = 0; i < 7; i++) { g.fillStyle = `hsla(${hs[i % 3]},90%,${R() < .5 ? 70 : 30}%,.35)`; g.save(); g.translate(R() * N, R() * N); g.rotate(R() * 6.3); const w = 60 + R() * 220; g.fillRect(-w / 2, -6 - R() * 30, w, 12 + R() * 60); g.restore(); } }
    else { const cx = N / 2 + (R() - .5) * 120, cy = N * .42 + (R() - .5) * 80, r = 70 + R() * 50; g.globalCompositeOperation = 'source-over'; const sg = g.createLinearGradient(0, cy - r, 0, cy + r); sg.addColorStop(0, `hsl(${hs[2]},90%,68%)`); sg.addColorStop(1, `hsl(${hs[0]},85%,45%)`); g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = `hsla(${hs[0]},45%,9%,.9)`; for (let i = 0; i < 6; i++) g.fillRect(cx - r, cy + r * (0.15 + i * 0.15), r * 2, 3 + i * 1.6); }
    g.globalCompositeOperation = 'source-over';
    const id = g.getImageData(0, 0, N, N), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0);
    const vg = g.createRadialGradient(N / 2, N / 2, N * .35, N / 2, N / 2, N * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, N, N);
    const sh = g.createLinearGradient(0, N * .55, 0, N); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = sh; g.fillRect(0, N * .55, N, N * .45);
    const title = String(t || 'Untitled').trim(), words = title.split(/\s+/), lines = []; let fs = 46;
    g.textBaseline = 'alphabetic';
    for (; fs >= 22; fs -= 2) { g.font = `800 ${fs}px system-ui, "Segoe UI", sans-serif`; lines.length = 0; let ln = ''; for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (g.measureText(tt).width > N - 56 && ln) { lines.push(ln); ln = w; } else ln = tt; } lines.push(ln); if (lines.length <= 3 && lines.every((l) => g.measureText(l).width <= N - 56)) break; }
    g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14;
    const ah = a ? 30 : 0; let y = N - 30 - ah - (lines.length - 1) * fs * 1.05;
    for (const l of lines.slice(0, 3)) { g.fillText(l, 28, y); y += fs * 1.05; }
    if (a) { g.font = `600 18px system-ui, "Segoe UI", sans-serif`; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(String(a).toUpperCase().split('').join('\u200a'), 29, N - 28); }
    g.shadowBlur = 0; return c;
  }
  const genBlob = (s) => new Promise((ok) => muGenCover(s.t, s.a, Date.now() + Math.random()).toBlob(ok, 'image/png'));
  const dur = (blob) => new Promise((ok) => { const u = URL.createObjectURL(blob), a = new Audio(); a.preload = 'metadata'; const done = (v) => { URL.revokeObjectURL(u); ok(v); }; a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0); a.onerror = () => done(0); setTimeout(() => done(0), 8000); a.src = u; });
  async function addFiles(files) {
    for (const f of files) UP.push({ f, n: f.name, st: 'Waiting', cls: '' });
    admFill(); if (upBusy) return; upBusy = true;
    for (const it of UP) {
      if (it.cls) continue;
      const f = it.f;
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|aac|ogg|opus|flac|wav)$/i.test(f.name)) { it.st = 'Not a song file'; it.cls = 'bad'; admFill(); continue; }
      if (f.size > (M.per || 15728640)) { it.st = 'Too big (songs can be up to ' + mb(M.per || 15728640) + ')'; it.cls = 'bad'; admFill(); continue; }
      it.st = 'Uploading…'; admFill();
      try {
        const buf = await f.arrayBuffer(); let tag = {}; try { tag = readTags(new Uint8Array(buf)); } catch (er) { tag = {}; }
        const base = f.name.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ').trim(), m = /^(.+?)\s+-\s+(.+)$/.exec(base);
        const t = (tag.t || (m ? m[2] : base) || 'Untitled').slice(0, 80), a = (tag.a || (m ? m[1] : '')).slice(0, 60), d = await dur(f);
        const r = await gt.muAdd({ buf, t, a, d, s: UPSEC && M.sec ? 1 : 0 }); Object.assign(M, r, { at: Date.now(), err: '' });
        let cv = tag.pic ? 'cover from the file' : 'no cover in the file: add one with Change cover';
        if (tag.pic) { try { const ns = r.songs[r.songs.length - 1]; Object.assign(M, await gt.muCover({ id: ns.id, img: await coverFrom(tag.pic) })); } catch (er) { cv = 'the cover in the file could not be used (' + clean(er) + ')'; } }
        it.st = 'Added (' + cv + ')'; it.cls = 'ok';
      } catch (e) { it.st = clean(e); it.cls = 'bad'; }
      admFill(); draw();
    }
    upBusy = false;
  }
  let MUOK = '';
  async function setCover(id, f) {
    const s = M.songs.find((x) => x.id === id); if (!s || !f) return;
    if (!/^image\//.test(f.type || '') && !/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name || '')) { M.err = 'That is not a picture.'; admFill(); return; }
    MUOK = 'Saving the cover for "' + s.t + '"…'; M.err = ''; admFill();
    try { Object.assign(M, await gt.muCover({ id, img: await coverFrom(f) })); MUOK = 'Cover saved for "' + s.t + '".'; }
    catch (er) { MUOK = ''; M.err = 'Cover not saved: ' + (/decode|source image|bitmap/i.test(clean(er)) ? 'that picture could not be opened (try a JPG or PNG).' : clean(er)); }
    admFill(); draw(); media();
  }
  window.__gtMusicCover = setCover;
  let dragId = '';
  let genBusy = false;
  let aiT = 0;
  function aiWatch() { clearTimeout(aiT); aiT = setTimeout(async () => { try { const r = await gt.muAi({}); await load(true); if (r.queued) { MUOK = 'Deki is making covers: ' + r.queued + ' to go.' + (r.last ? ' ' + r.last : ''); aiWatch(); } else MUOK = r.last || 'Covers done.'; admFill(); } catch (e) {   } }, 20000); }
  let MVS = null, mvBusy = false;
  const mvLoad = async () => { if (!gt.muMove || !M.sec || M.host !== 'deki') { MVS = null; admFill(); return; } try { MVS = await gt.muMove({}); } catch (e) { MVS = null; } admFill(); };
  const mvHTML = () => (!MVS || MVS.ready ? '' : `<div class="muedbar"><span class="mute">${mvBusy ? `Copying songs: ${MVS.have} of ${MVS.total} done. Keep this open.` : `Move the music from Deki's PC to Cloudflare: ${MVS.have} of ${MVS.total} songs copied. Nothing changes for players until every song is there.`}</span><button type="button" class="b" data-mumove="go"${mvBusy ? ' disabled' : ''}>${mvBusy ? 'Copying…' : MVS.have ? 'Carry on' : 'Start the move'}</button></div>`);
  async function mvRun(back) {
    if (mvBusy) return; mvBusy = true; M.err = ''; MUOK = ''; let bad = ''; admFill();
    try {
      if (back) { await gt.muMove({ back: 1 }); MUOK = 'Music plays from Deki\'s PC again.'; }
      else { let n = 0; do { MVS = await gt.muMove({ go: 1 }); admFill(); } while (!MVS.ready && ++n < 2000); if (MVS.ready) MUOK = 'All ' + MVS.total + ' songs are on Cloudflare and playing from there.'; }
    } catch (er) { bad = 'The move stopped: ' + clean(er); }
    mvBusy = false; await load(true); await mvLoad(); if (bad) M.err = bad; admFill(); draw();
  }
  let UPSEC = false;
  const gb = (b) => (b >= 1073741824 ? (b / 1073741824).toFixed(b >= 10737418240 ? 0 : 1) + ' GB' : mb(b));
  let MUED = false, MUALL = false, UPALL = false;
  function admHTML() {
    const used = M.used || 0, max = M.max || 419430400;
    const ro = (MUALL ? M.songs : M.songs.slice(0, 5)).map((s) => `<div class="muar ro" data-murow="${s.id}"><span></span>${art(s, 'muth')}<b class="mut">${s.sec ? '<span class="musecb" title="Secret: only people the Secret music switch allows see it">' + ic('lock', 12) + '</span>' : ''}${esc(s.t)}</b><span class="mua">${esc(s.a || 'Unknown artist')}</span><small>${s.d ? fmt(s.d) + ' · ' : ''}${mb(s.sz || 0)}${s.by ? ' · ' + esc(s.by) : ''}</small><span></span><span></span></div>`).join('');
    const SH = MUALL ? M.songs : M.songs.slice(0, 5), more = M.songs.length > 5 ? `<button type="button" class="g mumore" data-mumore="songs">${MUALL ? 'Show fewer' : 'Show all ' + M.songs.length + ' songs'}</button>` : '';
    const rows = (!MUED ? ro : SH.map((s) => `<div class="muar" data-muid="${s.id}"><span class="grip" draggable="true" title="Drag to reorder">&#8942;&#8942;</span><label title="Click to change the cover" style="cursor:pointer">${art(s, 'muth')}<input type="file" accept="image/*" data-mucov="${s.id}" hidden></label><input type="text" maxlength="80" value="${esc(s.t)}" data-mut1="${s.id}" aria-label="Title"><input type="text" maxlength="60" value="${esc(s.a)}" placeholder="Artist" data-mua1="${s.id}" aria-label="Artist"><small>${s.d ? fmt(s.d) + ' · ' : ''}${mb(s.sz || 0)}${s.by ? ' · ' + esc(s.by) : ''}</small><label class="g mucovb" title="Pick a picture, or drop one on this row">Change cover<input type="file" accept="image/*" data-mucov="${s.id}" hidden></label><button type="button" class="g" data-mugen="${s.id}" title="${M.host === 'deki' && M.where !== 'cf' ? 'Deki makes an AI picture for this song (press again later for a different one)' : 'Make a pattern cover for this song (press again for a different one)'}">Generate cover</button>${M.sec ? `<button type="button" class="g" data-musect="${s.id}" title="${s.sec ? 'Secret now: only people the Secret music switch allows see it' : 'Public now: everyone who can use the player sees it'}">${s.sec ? ic('lock', 12) + ' Make public' : 'Make secret'}</button>` : ''}<button type="button" class="g" data-mudel="${s.id}" aria-label="Remove ${esc(s.t)}">Remove</button></div>`).join('')) + more;
    return `<p class="mute">Everyone the switch above allows can play these from the top-right menu (Music). Only founders and the owner can add or change songs.</p>
${M.sec ? `<div class="musecpick"><span>Add new songs as</span><div class="admseg" role="group" aria-label="Add new songs as"><button type="button" data-musecup="0" class="${UPSEC ? '' : 'on'}" aria-pressed="${!UPSEC}">Public</button><button type="button" data-musecup="1" class="${UPSEC ? 'on' : ''}" aria-pressed="${UPSEC}">${ic('lock', 12)} Secret</button></div><small>${UPSEC ? 'Only people the Secret music switch allows will see them (in Music &gt; Secret).' : 'Everyone who can use the player will see them.'}</small></div>` : ''}<label class="mudz" data-mudz><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><b>Drag songs here, or click to choose</b><small>MP3, M4A, OGG, FLAC or WAV, up to ${mb(M.per || 15728640)} each. Title, artist and cover come from the file's tags.</small><input type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.flac,.wav" multiple data-mufile hidden></label>
${UP.length ? `<div class="muup">${(UPALL ? UP.slice().reverse() : UP.slice(-5).reverse()).map((u) => `<div class="${u.cls}">${esc(u.n)}: ${esc(u.st)}</div>`).join('')}<div class="muupb">${UP.length > 5 ? `<button type="button" class="g mumore" data-mumore="up">${UPALL ? 'Show fewer' : 'Show all ' + UP.length}</button>` : ''}${UP.some((u) => u.cls) && !upBusy ? '<button type="button" class="g mumore" data-mumore="clr">Clear</button>' : ''}</div></div>` : ''}
<div class="mumeter">${M.host === 'deki' ? `${M.songs.length} song${M.songs.length === 1 ? '' : 's'}${M.songs.some((x) => x.sec) ? ' (' + M.songs.filter((x) => x.sec).length + ' secret)' : ''} · ${gb(used)} of ${gb(max)} used (on ${M.where === 'cf' ? 'Cloudflare' : 'Deki\'s PC'})` : `${M.songs.length} of 80 songs · ${mb(used)} of ${mb(max)} used (kept inside Cloudflare's free plan)`}<div><i style="width:${Math.min(100, (used / max) * 100)}%"></i></div></div>${mvHTML()}
${M.err ? `<p class="bad">${esc(M.err)}</p>` : MUOK ? `<p class="muok">${esc(MUOK)}</p>` : ''}${M.songs.length ? `<div class="muedbar"><span class="mute">${MUED ? 'Editing: rename, drag to reorder, change covers or remove.' : 'Songs are locked so nothing changes by accident.'}</span>${MUED && M.songs.some((x) => !x.c) ? `<button type="button" class="g" data-mugenall>Generate covers for ${M.songs.filter((x) => !x.c).length} without one</button>` : ''}<button type="button" class="g${MUED ? ' on' : ''}" data-mued aria-pressed="${MUED}">${MUED ? 'Done editing' : 'Edit songs'}</button></div>` : ''}${rows || (M.at ? '<p class="mute">No songs yet.</p>' : '<p class="mute">Loading…</p>')}`;
  }
  function admFill() { const el = document.getElementById('gtmuadm'); if (el) { const ae = document.activeElement; if (ae && el.contains(ae) && ae.tagName === 'INPUT' && ae.type === 'text') return; el.innerHTML = admHTML(); el.dataset.f = '1'; } }
  let bfBusy = false;
  async function backfill() {
    if (bfBusy || !gt.muRaw || !M.tk) return; bfBusy = true;
    let tried = []; try { tried = JSON.parse(ls('gt.mu.cv') || '[]'); } catch (e) { tried = []; }
    for (const s of M.songs.filter((x) => !x.c && !tried.includes(x.id)).slice(0, 10)) {
      tried.push(s.id); ls('gt.mu.cv', JSON.stringify(tried.slice(-200)));
      MUOK = 'Looking for a cover in "' + s.t + '"…'; admFill();
      try { const buf = await gt.muRaw({ id: s.id, tk: M.tk }), tag = readTags(new Uint8Array(buf)); if (tag.pic) { Object.assign(M, await gt.muCover({ id: s.id, img: await coverFrom(tag.pic) })); MUOK = 'Used the cover from the file of "' + s.t + '".'; } else MUOK = '"' + s.t + '" has no cover in its file: add one with Change cover.'; }
      catch (er) { MUOK = ''; }
      admFill(); draw();
    }
    bfBusy = false;
  }
  new MutationObserver(() => { const el = document.getElementById('gtmuadm'); if (el && !el.dataset.f) { el.dataset.f = '1'; el.innerHTML = admHTML(); load(true).then(() => { mvLoad(); return backfill(); }); } }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('change', async (e) => {
    const t = e.target; if (!t.closest || !t.closest('#gtmuadm')) return;
    if (t.dataset.mufile !== undefined && t.files.length) { addFiles([...t.files]); t.value = ''; return; }
    if (t.dataset.mucov && t.files[0]) { const f = t.files[0]; t.value = ''; setCover(t.dataset.mucov, f); return; }
    if (t.dataset.mut1 || t.dataset.mua1) { const id = t.dataset.mut1 || t.dataset.mua1, row = t.closest('[data-muid]'); try { Object.assign(M, await gt.muMeta({ id, t: row.querySelector('[data-mut1]').value.slice(0, 80), a: row.querySelector('[data-mua1]').value.slice(0, 60) })); M.err = ''; } catch (er) { M.err = 'Not saved: ' + clean(er); } t.blur(); admFill(); draw(); }
  });
  document.addEventListener('click', async (e) => {
    const mo = e.target.closest('#gtmuadm [data-mumore]'); if (mo) { const k = mo.dataset.mumore; if (k === 'songs') MUALL = !MUALL; else if (k === 'up') UPALL = !UPALL; else { for (let i = UP.length - 1; i >= 0; i--) if (UP[i].cls) UP.splice(i, 1); UPALL = false; } admFill(); return; }
    const mv = e.target.closest('#gtmuadm [data-mumove]'); if (mv) { const back = mv.dataset.mumove === 'back'; if (back && !confirm('Play music from Deki\'s PC again? Songs added since the move only show up when you move back to Cloudflare.')) return; mvRun(back); return; }
    const gn = e.target.closest('#gtmuadm [data-mugen],#gtmuadm [data-mugenall]');
    if (gn && MUED && M.host === 'deki' && M.where !== 'cf' && gt.muAi) {
      const ids = gn.dataset.mugen ? [gn.dataset.mugen] : M.songs.filter((x) => !x.c).map((x) => x.id);
      try { const r = await gt.muAi({ ids }); M.err = ''; MUOK = 'Deki is making ' + (ids.length === 1 ? 'a cover' : ids.length + ' covers') + (r.key ? '.' : ' (about 45 seconds each).') + ' They show up as they finish' + (ids.length === 1 ? '; press again later for a different one.' : '.'); aiWatch(); } catch (er) { M.err = 'Not started: ' + clean(er); }
      admFill(); return;
    }
    if (gn && MUED && !genBusy) {
      const list = gn.dataset.mugen ? M.songs.filter((x) => x.id === gn.dataset.mugen) : M.songs.filter((x) => !x.c); genBusy = true; let n = 0;
      for (const s of list) { MUOK = 'Making a cover for "' + s.t + '"…'; M.err = ''; admFill(); try { Object.assign(M, await gt.muCover({ id: s.id, img: await coverFrom(await genBlob(s)) })); n++; } catch (er) { M.err = 'Cover not saved for "' + s.t + '": ' + clean(er); break; } }
      genBusy = false; if (!M.err) MUOK = list.length === 1 ? 'New cover for "' + list[0].t + '". Press Generate cover again for a different one.' : 'Made ' + n + ' cover' + (n === 1 ? '' : 's') + '.'; admFill(); draw(); return;
    }
    const sp = e.target.closest('#gtmuadm [data-musecup]'); if (sp) { UPSEC = sp.dataset.musecup === '1'; admFill(); return; }
    const sc = e.target.closest('#gtmuadm [data-musect]'); if (sc && MUED) { const s = M.songs.find((x) => x.id === sc.dataset.musect); if (!s) return; try { Object.assign(M, await gt.muMeta({ id: s.id, sec: !s.sec })); M.err = ''; MUOK = '"' + s.t + '" is ' + (s.sec ? 'public' : 'secret') + ' now.'; } catch (er) { M.err = 'Not changed: ' + clean(er); } admFill(); draw(); return; }
    if (e.target.closest('#gtmuadm [data-mued]')) { MUED = !MUED; const ae = document.activeElement; if (ae && ae.blur) ae.blur(); admFill(); return; }
    const d = e.target.closest('#gtmuadm [data-mudel]'); if (!d || !MUED) return;
    const s = M.songs.find((x) => x.id === d.dataset.mudel); if (!s || !confirm('Remove "' + s.t + '" for everyone?')) return;
    try { Object.assign(M, await gt.muDel({ id: s.id })); M.err = ''; if (M.cur === s.id) { A.pause(); M.cur = ''; } } catch (er) { M.err = 'Not removed: ' + clean(er); }
    admFill(); draw();
  });
  document.addEventListener('dragover', (e) => {
    const z = e.target.closest && e.target.closest('#gtmuadm [data-mudz]');
    if (z && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); z.classList.add('over'); return; }
    const cr = e.target.closest && e.target.closest('#gtmuadm [data-muid]');
    if (cr && !dragId && e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); document.querySelectorAll('#gtmuadm .covover').forEach((x) => { if (x !== cr) x.classList.remove('covover'); }); cr.classList.add('covover'); return; }
    const r = e.target.closest && e.target.closest('#gtmuadm [data-muid]'); if (r && dragId) { e.preventDefault(); document.querySelectorAll('#gtmuadm .over').forEach((x) => { if (x !== r) x.classList.remove('over'); }); r.classList.add('over'); }
  });
  document.addEventListener('dragleave', (e) => { const z = e.target.closest && e.target.closest('#gtmuadm [data-mudz]'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('over'); });
  document.addEventListener('drop', async (e) => {
    const z = e.target.closest && e.target.closest('#gtmuadm [data-mudz]');
    if (z && e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); z.classList.remove('over'); addFiles([...e.dataTransfer.files]); return; }
    const cr = e.target.closest && e.target.closest('#gtmuadm [data-muid]');
    if (cr && !dragId && e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); cr.classList.remove('covover'); setCover(cr.dataset.muid, e.dataTransfer.files[0]); return; }
    const r = e.target.closest && e.target.closest('#gtmuadm [data-muid]'); if (!r || !dragId) return; e.preventDefault();
    const ids = order(), from = ids.indexOf(dragId), to = ids.indexOf(r.dataset.muid); dragId = '';
    if (from < 0 || to < 0 || from === to) { admFill(); return; }
    ids.splice(to, 0, ids.splice(from, 1)[0]); M.songs = ids.map((id) => M.songs.find((x) => x.id === id)); admFill(); draw();
    try { Object.assign(M, await gt.muMeta({ order: ids })); } catch (er) { M.err = 'Order not saved: ' + clean(er); admFill(); }
  });
  document.addEventListener('dragstart', (e) => { const g = e.target.closest && e.target.closest('#gtmuadm .grip'), r = g && g.closest('[data-muid]'); if (r) { dragId = r.dataset.muid; r.classList.add('dragging'); try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', 'song'); const b = r.getBoundingClientRect(); e.dataTransfer.setDragImage(r, e.clientX - b.left, e.clientY - b.top); } catch (er) {   } } });
  document.addEventListener('dragend', () => { dragId = ''; document.querySelectorAll('#gtmuadm .dragging,#gtmuadm .over,#gtmuadm .covover').forEach((x) => x.classList.remove('dragging', 'over', 'covover')); });
  setTimeout(() => { if (!allowed()) return; load().then(() => { const id = ls('gt.mu.last'), s = M.songs.find((x) => x.id === id); if (s && !M.cur) { M.cur = s.id; A.src = src(s); media(); draw(); } }); }, 6000);
})();
