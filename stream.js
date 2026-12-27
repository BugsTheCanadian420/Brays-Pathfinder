(function () {
  'use strict';
  const setEl = document.getElementById('settings');
  if (!setEl || !window.gt || !window.gt.streamMe) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LSK = 'gt_stream';
  const CLS = ['Titan', 'Hunter', 'Warlock'];
  const PARTS = [
    ['g', 'Name card', 'Your emblem, title and Power, with D2Pathfinder.com as the name.'],
    ['s', 'Subclass', 'Super, aspects and fragments.'],
    ['w', 'Weapons', 'All three, with their element. Masterworked ones get a gold frame; exotics show their catalyst.'],
    ['k', 'Weapon perks', 'The two main perks (and the exotic perk).'],
    ['a', 'Exotic armor', 'And its perk.'],
    ['x', 'Now playing', 'The activity, on its own artwork, with a live timer.'],
    ['t', 'This stream', 'Clears, raids, dungeons, kills and K/D since you went live.'],
  ];
  const LAYS = [
    ['col', 'Column', 'Stacked down one side.', 400, 1000, [40, 760, 1480], 40],
    ['bar', 'Bar', 'One row along the top or bottom.', 1920, 150, [0, 0, 0], 912],
    ['mini', 'Icons', 'Small icons only: subclass, weapons, exotic.', 640, 90, [20, 640, 1260], 20],
  ];
  const spot = (L) => ({ x: L[5][({ s: 0, c: 1, e: 2 })[ST.al] || 0], y: L[6], w: L[3], h: L[4] });
  const LOOKS = [['dark', 'Glass'], ['solid', 'Solid'], ['clear', 'No panels']];
  const ALIGNS = [['s', 'Left'], ['c', 'Center'], ['e', 'Right']];
  const ACCENTS = [['', 'Pathfinder gold', '#e8b84a'], ['f2843a', 'Solar', '#f2843a'], ['79e2f2', 'Arc', '#79e2f2'], ['b98ae6', 'Void', '#b98ae6'], ['3fe38a', 'Strand', '#3fe38a'], ['5d8dff', 'Stasis', '#5d8dff'], ['f2f4f8', 'White', '#f2f4f8']];
  const DEF = { c: 'last', s: 'gswkaxt', l: 'col', z: 100, b: 'dark', al: 's', ac: '', h: false, v: 'full' };
  let ST = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(LSK) || '{}') }; } catch (e) { return { ...DEF }; } })();
  const save = () => { try { localStorage.setItem(LSK, JSON.stringify(ST)); } catch (e) {   } };
  let ME = null, busy = false, err = '', note = '';
  const lay = () => LAYS.find((x) => x[0] === ST.l) || LAYS[0];

  function link(pv) {
    if (!ME) return '';
    const q = new URLSearchParams({ p: ME.mt + '-' + ME.mid });
    if (ST.c && ST.c !== 'last') q.set('c', ST.c);
    q.set('s', PARTS.map((p) => p[0]).filter((k) => ST.s.includes(k)).join('') || 'w');
    q.set('l', ST.l);
    if (+ST.z !== 100) q.set('z', String(ST.z));
    if (ST.b && ST.b !== 'dark') q.set('b', ST.b);
    if (ST.al && ST.al !== 's') q.set('al', ST.al);
    if (/^[0-9a-f]{6}$/i.test(ST.ac || '')) q.set('ac', ST.ac.toLowerCase());
    if (ST.h) q.set('h', '1');
    if (pv) q.set('pv', '1');
    return ME.base + '?' + q.toString();
  }
  function load() {
    if (busy || ME) return; busy = true;
    window.gt.streamMe().then((r) => { ME = r; err = ''; }).catch((e) => { err = String((e && e.message) || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }).finally(() => { busy = false; draw(); });
  }
  const seg = (key, list, cur) => `<div class="soseg" role="group">${list.map((x) => `<button type="button" class="${String(cur) === String(x[0]) ? 'on' : ''}" data-soset="${key}" data-v="${esc(x[0])}">${esc(x[1])}</button>`).join('')}</div>`;
  const tgl = (attr, on, dis) => `<label class="tgl"><input type="checkbox" ${attr}${on ? ' checked' : ''}${dis ? ' disabled' : ''}><i></i></label>`;
  function cardHTML() {
    const L = lay();
    let body;
    if (!ME) {
      body = busy || !err ? '<p class="mute">Loading your characters…</p>' : `<p class="mute">Sign in to Bungie in Settings &gt; Accounts first, so the overlay knows which player to show. (${esc(err)})</p><p><button class="g" data-so="retry">Try again</button></p>`;
    } else {
      const chars = [['last', 'Whoever I\'m playing']].concat((ME.chars || []).map((c) => [c.id, CLS[c.cls] || 'Character']));
      const acHex = /^[0-9a-f]{6}$/i.test(ST.ac || '') ? '#' + ST.ac : '#e8b84a';
      body = `
<div class="sogrid"><div class="sopv">
<div class="sostage" id="sostage" aria-label="Live preview"><div class="sohud" id="sohud">${esc(hudText())}</div><div class="sobox" id="sobox"></div></div>
<div class="sopvbar"><span class="mute sotip">The real overlay on a 1920×1080 stream, the way OBS shows it. The dashed box is the Browser Source.</span>${seg('v', [['full', 'Whole stream'], ['near', 'Close-up']], ST.v)}</div>
</div><div class="soopts">
<h3 class="gth">Layout</h3>
<div class="solays">${LAYS.map((x) => `<button type="button" class="solay${ST.l === x[0] ? ' on' : ''}" data-soset="l" data-v="${x[0]}"><i class="sol-${x[0]}"><b></b><b></b><b></b></i><span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></button>`).join('')}</div>
<div class="sx"><div class="sxt"><b>Look</b><small>Glass reads well over most games; Solid over very bright scenes.</small></div><div class="sxc">${seg('b', LOOKS, ST.b)}</div></div>
<div class="sx"><div class="sxt"><b>Accent colour</b><small>Power, highlights and the stream stats.</small></div><div class="sxc"><div class="soacc">${ACCENTS.map((a) => `<button type="button" class="${(ST.ac || '') === a[0] ? 'on' : ''}" data-soset="ac" data-v="${a[0]}" title="${esc(a[1])}" aria-label="${esc(a[1])}" style="--sw:${a[2]}"></button>`).join('')}<label class="soown" title="Your own colour"><input type="color" data-so="acc" value="${esc(acHex)}"></label></div></div></div>
<div class="sx"><div class="sxt"><b>Line up</b><small>Which side the cards go to inside the Browser Source. The preview puts the source on that side too; in OBS, drag the source there.</small></div><div class="sxc">${seg('al', ALIGNS, ST.al)}</div></div>
<div class="sx"><div class="sxt"><b>Size</b><small>It also shrinks by itself if everything doesn't fit the source.</small></div><div class="sxc"><input type="range" data-so="z" min="60" max="160" step="10" value="${+ST.z || 100}"><output>${+ST.z || 100}%</output></div></div>
<div class="sx"><div class="sxt"><b>Character</b><small>"Whoever I'm playing" follows you when you switch.</small></div><div class="sxc"><select data-so="c">${chars.map((c) => `<option value="${esc(c[0])}"${String(ST.c) === String(c[0]) ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select></div></div>
<div class="sx"><div class="sxt"><b>Hide while in orbit</b><small>Fades out in orbit and when you're offline, back as soon as you load in.</small></div><div class="sxc">${tgl('data-so="h"', ST.h)}</div></div>
<h3 class="gth">Show</h3>
${PARTS.map((p) => { const dis = p[0] === 'k' && !ST.s.includes('w'); const mini = ST.l === 'mini' && /[gxt]/.test(p[0]); return `<div class="sx${dis || mini ? ' dim' : ''}"><div class="sxt"><b>${esc(p[1])}</b><small>${esc(mini ? 'Not shown in the Icons layout.' : p[2])}</small></div><div class="sxc">${tgl(`data-sop="${p[0]}"`, ST.s.includes(p[0]), dis)}</div></div>`; }).join('')}
<h3 class="gth">Your overlay link</h3>
<p><input type="text" readonly id="solink" value="${esc(link())}" aria-label="Overlay link" style="width:100%"></p>
<p><button class="b" data-so="copy">Copy link</button> <button class="g" data-so="open" title="Opens the overlay in your browser, with messages shown if something is wrong">Open in browser</button> <span class="mute" id="somsg">${esc(note)}</span></p>
<h3 class="gth">Add it to OBS</h3>
<ol class="mute solist">
<li>In OBS, under Sources, press <b>+</b> and pick <b>Browser</b>.</li>
<li>Paste the link into <b>URL</b>. Set Width <b id="sow">${L[3]}</b> and Height <b id="soh">${L[4]}</b>.</li>
<li>Press OK, then drag it where you want it. Streamlabs and Twitch Studio work the same way (Browser Source).</li>
</ol>
<p class="mute">It checks Bungie every 20 seconds: a swap shows up within half a minute and flashes in its element colour. Pathfinder doesn't need to be open while you stream. "This stream" counts from when the overlay first loads, and starts over after 6 hours without streaming. If it stays empty, your Destiny privacy settings may be hiding your gear or activity history.</p>
</div></div>`;
    }
    return `<div class="card sc" id="gtstream"><h2>Stream overlay</h2><p class="mute">Your subclass, weapons, exotic, what you're playing and how the stream is going, live on stream.${ME && ME.name ? ' Showing <b>' + esc(ME.name) + '</b>.' : ''}</p>${body}</div>`;
  }

  let pvT = 0, pvUrl = '';
  function stage() { return document.getElementById('sostage'); }
  function view(S) {
    if (ST.v !== 'near') return { x: 0, y: 0, w: 1920, h: 1080 };
    let w = S.w + 160, h = S.h + 160; if (w / h > 16 / 9) h = w * 9 / 16; else w = h * 16 / 9;
    w = Math.min(1920, w); h = Math.min(1080, h);
    const x = Math.max(0, Math.min(1920 - w, S.x + S.w / 2 - w / 2)), y = Math.max(0, Math.min(1080 - h, S.y + S.h / 2 - h / 2));
    return { x, y, w, h };
  }
  function placeFrames() {
    const s = stage(); if (!s) return;
    const L = lay(), S = spot(L), V = view(S), W = s.clientWidth, k = W / V.w;
    s.style.backgroundSize = `${1920 * k}px ${1080 * k}px`; s.style.backgroundPosition = `${-V.x * k}px ${-V.y * k}px`;
    s.querySelectorAll('iframe').forEach((f) => { f.style.width = L[3] + 'px'; f.style.height = L[4] + 'px'; f.style.transform = `translate(${(S.x - V.x) * k}px,${(S.y - V.y) * k}px) scale(${k})`; });
    const b = document.getElementById('sobox'); if (b) b.style.cssText = `left:${(S.x - V.x) * k}px;top:${(S.y - V.y) * k}px;width:${S.w * k}px;height:${S.h * k}px`;
  }
  let PVS = null, pvAt = 0;
  function hudText() { if (PVS && PVS.msg) return 'Preview: ' + PVS.msg; if (PVS && PVS.cards) return 'Live preview · your real gear'; return pvAt && Date.now() - pvAt < 25000 ? 'Live preview · loading your gear…' : 'Live preview · your real gear'; }
  function hud() { const h = document.getElementById('sohud'); if (h) { h.textContent = hudText(); h.classList.toggle('sobad', !!(PVS && PVS.msg)); } }
  addEventListener('message', (e) => {
    const d = e.data, s = stage(); if (!d || d.pfov !== 1 || !s || ![...s.querySelectorAll('iframe')].some((f) => f.contentWindow === e.source)) return;
    PVS = { cards: +d.cards || 0, msg: String(d.msg || '').slice(0, 160) }; hud();
  });
  function preview(now) {
    clearTimeout(pvT);
    pvT = setTimeout(() => {
      const s = stage(); if (!s || !ME) return;
      const u = link(true); if (u === pvUrl && s.querySelector('iframe')) { placeFrames(); return; }
      pvUrl = u; PVS = null; pvAt = Date.now(); hud(); setTimeout(hud, 25500);
      const f = document.createElement('iframe');
      f.title = 'Stream overlay preview'; f.setAttribute('tabindex', '-1'); f.setAttribute('scrolling', 'no'); f.className = 'sonew';
      f.addEventListener('load', () => { s.querySelectorAll('iframe').forEach((o) => { if (o !== f) o.remove(); }); f.classList.remove('sonew'); }, { once: true });
      f.src = u; s.appendChild(f); placeFrames();
    }, now ? 0 : 450);
  }
  addEventListener('resize', placeFrames);

  function draw() {
    const old = document.getElementById('gtstream'), tmp = document.createElement('div'); tmp.innerHTML = cardHTML();
    const nw = tmp.firstChild;
    if (old) { if (old.classList.contains('son')) nw.classList.add('son'); old.replaceWith(nw); } else setEl.appendChild(nw);
    pvUrl = ''; preview(true);
  }
  function relink() {
    const a = document.getElementById('solink'); if (a) a.value = link();
    note = ''; const m = document.getElementById('somsg'); if (m) m.textContent = '';
    const L = lay(), w = document.getElementById('sow'), h = document.getElementById('soh'); if (w) w.textContent = L[3]; if (h) h.textContent = L[4];
    preview();
  }
  const css = document.createElement('style');
  css.textContent = `
#gtstream .sx.dim{opacity:.5}
#gtstream .solist{margin:4px 0 10px;padding-left:20px;line-height:1.6}
#gtstream #solink{font:inherit;font-size:12.5px;padding:7px 9px;box-sizing:border-box}
#gtstream .sostage{position:relative;overflow:hidden;border-radius:12px;margin:10px 0 6px;aspect-ratio:16/9;background:#0b0d12 url(themes/throne-marsh.jpg) center/cover;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.35)}
#gtstream .sostage::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.25))}
#gtstream{min-width:0;max-width:100%;box-sizing:border-box}
#gtstream .sostage{width:100%;max-width:100%;contain:inline-size}
#gtstream .sogrid>*{min-width:0}
#gtstream .sogrid{display:grid;grid-template-columns:minmax(0,1fr);gap:6px 22px;align-items:start}
#gtstream .sopv{max-width:820px;width:100%;margin:0 auto}
@media (min-width:1200px){#gtstream .sogrid{grid-template-columns:minmax(0,1fr) minmax(380px,min(46%,900px))}#gtstream .sopv{order:2;position:sticky;top:84px;max-width:none}#gtstream .soopts{order:1;min-width:0}}
#gtstream .sopvbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px}
#gtstream .sopvbar .sotip{margin:0;flex:1 1 220px}
#gtstream .sobox{position:absolute;border:1px dashed rgba(255,255,255,.45);border-radius:4px;pointer-events:none;z-index:1;box-sizing:border-box}
#gtstream .sohud.sobad{background:rgba(120,20,30,.85)}
#gtstream .sostage iframe{position:absolute;left:0;top:0;border:0;background:transparent;color-scheme:normal;transform-origin:0 0;pointer-events:none;transition:opacity .25s}
#gtstream .sostage iframe.sonew{opacity:0}
#gtstream .sohud{position:absolute;left:50%;transform:translateX(-50%);top:10px;white-space:nowrap;z-index:2;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:4px 9px;border-radius:999px;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;gap:6px}
#gtstream .sohud::before{content:"";width:7px;height:7px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 8px #ff4d5e}
#gtstream .sotip{margin:0 0 6px;font-size:12.5px}
#gtstream .solays{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:6px 0 10px}
#gtstream button.solay{display:flex;flex-direction:column;align-items:stretch;gap:8px;text-align:left;padding:10px!important;margin:0!important;border-radius:10px!important;border:1px solid var(--g-line,#2b2e33)!important;background:rgba(255,255,255,.03)!important;color:var(--text,#e8ecf2)!important;cursor:pointer;font:inherit;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;height:auto!important}
#gtstream button.solay:hover{background:rgba(255,255,255,.06)!important}
#gtstream button.solay.on{border-color:var(--g-accent,#e8b84a)!important;background:rgba(255,255,255,.07)!important;box-shadow:inset 0 0 0 1px var(--g-accent,#e8b84a)!important}
#gtstream button.solay span{display:flex;flex-direction:column;gap:2px}
#gtstream button.solay b{font-size:14px;font-weight:600;color:var(--text,#e8ecf2)!important}
#gtstream button.solay small{font-size:11.5px;color:var(--mute,#9aa1ab)!important;line-height:1.3}
#gtstream .solay i{position:relative;display:block;height:46px;border-radius:6px;background:linear-gradient(135deg,#2a3140,#151820);overflow:hidden}
#gtstream .solay i b{position:absolute;border-radius:3px;background:rgba(232,184,74,.85)}
#gtstream .sol-bar b{bottom:6px;height:9px;width:22%}#gtstream .sol-bar b:nth-child(1){left:6px}#gtstream .sol-bar b:nth-child(2){left:calc(6px + 25%)}#gtstream .sol-bar b:nth-child(3){left:calc(6px + 50%)}
#gtstream .sol-col b{right:6px;width:24%;height:9px}#gtstream .sol-col b:nth-child(1){top:5px}#gtstream .sol-col b:nth-child(2){top:18px}#gtstream .sol-col b:nth-child(3){top:31px}
#gtstream .sol-mini b{top:6px;width:10px;height:10px}#gtstream .sol-mini b:nth-child(1){left:6px}#gtstream .sol-mini b:nth-child(2){left:19px}#gtstream .sol-mini b:nth-child(3){left:32px}
#gtstream .soseg{display:inline-flex;padding:3px;gap:2px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid var(--g-line,#2b2e33)}
#gtstream .soseg button{margin:0!important;padding:5px 12px!important;border:0!important;border-radius:7px!important;background:transparent!important;color:var(--mute,#9aa1ab)!important;font:inherit;font-size:13px;font-weight:600;letter-spacing:0!important;text-transform:none!important;cursor:pointer;box-shadow:none!important;height:auto!important;min-width:0!important}
#gtstream .soseg button:hover{color:var(--text,#e8ecf2)!important}
#gtstream .soseg button.on{background:rgba(255,255,255,.14)!important;color:var(--text,#fff)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)!important}
#gtstream .soacc{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:flex-end}
#gtstream .soacc button{width:24px!important;height:24px!important;min-width:0!important;margin:0!important;padding:0!important;border-radius:50%!important;border:2px solid transparent!important;background:var(--sw)!important;box-shadow:0 0 0 1px rgba(255,255,255,.18)!important;cursor:pointer}
#gtstream .soacc button.on{border-color:#14161b!important;box-shadow:0 0 0 2px var(--sw),0 0 12px var(--sw)!important}
#gtstream .soown{position:relative;width:24px;height:24px;border-radius:50%;overflow:hidden;cursor:pointer;background:conic-gradient(#f2843a,#e8b84a,#3fe38a,#79e2f2,#5d8dff,#b98ae6,#f2843a);box-shadow:0 0 0 1px rgba(255,255,255,.18)}
#gtstream .soown input{position:absolute;inset:-6px;width:40px;height:40px;opacity:0;cursor:pointer;border:0;padding:0}
@media (max-width:640px){#gtstream .solays{grid-template-columns:1fr}}`;
  document.head.appendChild(css);
  let seenIO = null;
  function loadSeen() { const c = document.getElementById('gtstream'); if (!c || ME || busy) return; if (!('IntersectionObserver' in window)) { load(); return; } if (seenIO) seenIO.disconnect(); seenIO = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { seenIO.disconnect(); seenIO = null; load(); } }); seenIO.observe(c); }
  if ('ResizeObserver' in window) new ResizeObserver(() => placeFrames()).observe(setEl);
  new MutationObserver(() => { if (!document.getElementById('gtstream') && setEl.querySelector('.card')) { draw(); loadSeen(); } }).observe(setEl, { childList: true });
  setEl.addEventListener('input', (e) => {
    const t = e.target; if (!t.closest || !t.closest('#gtstream')) return;
    if (t.dataset.so === 'z') { ST.z = +t.value; const out = t.nextElementSibling; if (out) out.textContent = t.value + '%'; save(); relink(); }
    if (t.dataset.so === 'acc') { ST.ac = String(t.value || '').replace('#', '').toLowerCase(); save(); document.querySelectorAll('#gtstream .soacc button').forEach((b) => b.classList.toggle('on', b.dataset.v === ST.ac)); relink(); }
  });
  setEl.addEventListener('change', (e) => {
    const t = e.target; if (!t.closest || !t.closest('#gtstream')) return;
    if (t.dataset.so === 'c') { ST.c = t.value; save(); relink(); return; }
    if (t.dataset.so === 'h') { ST.h = !!t.checked; save(); relink(); return; }
    if (t.dataset.sop) {
      const k = t.dataset.sop; ST.s = t.checked ? (ST.s.includes(k) ? ST.s : ST.s + k) : ST.s.replace(k, '');
      if (!ST.s.replace(/[kg]/g, '')) { ST.s += 'w'; }
      save(); if (k === 'w') draw(); else relink();
    }
  });
  setEl.addEventListener('click', (e) => {
    const sb = e.target.closest('#gtstream [data-soset]');
    if (sb) {
      const k = sb.dataset.soset, v = sb.dataset.v; ST[k] = v;
      if (k === 'l') ST.v = v === 'mini' ? 'near' : 'full';
      save();
      if (k === 'l') { draw(); return; }
      if (k === 'v') { sb.parentElement.querySelectorAll('[data-soset]').forEach((x) => x.classList.toggle('on', x === sb)); placeFrames(); return; }
      sb.parentElement.querySelectorAll('[data-soset]').forEach((x) => x.classList.toggle('on', x === sb));
      relink(); return;
    }
    const b = e.target.closest('#gtstream [data-so]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT' || b.tagName === 'LABEL') return;
    if (b.dataset.so === 'retry') { err = ''; ME = null; draw(); load(); return; }
    if (b.dataset.so === 'open') { window.open(link(true), '_blank', 'noopener'); return; }
    if (b.dataset.so === 'copy') {
      const v = link(), done = (t) => { note = t; const m = document.getElementById('somsg'); if (m) m.textContent = t; };
      Promise.resolve().then(() => navigator.clipboard.writeText(v)).then(() => done('Copied. Paste it into a Browser Source in OBS.')).catch(() => { const a = document.getElementById('solink'); if (a) { a.focus(); a.select(); } done('Press Ctrl+C to copy it.'); });
    }
  });
  if (setEl.querySelector('.card')) { draw(); loadSeen(); }
})();
