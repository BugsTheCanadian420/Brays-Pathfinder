var GT_HERE = window.__GT_WEB__ ? 'this device' : 'this computer';
(() => {
  const nat = { c: window.confirm && window.confirm.bind(window), a: window.alert && window.alert.bind(window), p: window.prompt && window.prompt.bind(window) };
  const st = document.createElement('style'); st.id = 'gtask-css';
  st.textContent = `
#gtask{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,7,10,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:gtaskf .14s ease-out}
#gtask .gtaskb{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:20px 20px 16px;border-radius:14px;background:#15181e;color:#e8eaed;border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px rgba(0,0,0,.55);font:inherit;animation:gtasku .16s ease-out}
#gtask .gtaskm{margin:0;font-size:14.5px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}
#gtask .gtaskm b{display:block;font-size:16px;margin-bottom:6px}
#gtask .gtaski{width:100%;box-sizing:border-box;margin-top:12px;padding:9px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:#0d0f13;color:inherit;font:13px/1.4 ui-monospace,Consolas,monospace}
#gtask .gtaskr{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;flex-wrap:wrap}
#gtask button{all:unset;box-sizing:border-box;cursor:pointer;min-height:38px;padding:8px 16px;border-radius:9px;font-weight:700;font-size:14px;text-align:center;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e8eaed}
#gtask button:hover{background:rgba(255,255,255,.11)}
#gtask button.y{border-color:transparent;background:var(--g-accent,#7ab8e8);color:var(--g-on-accent,#111)}
#gtask button.y.bad{background:#d9534f;color:#fff}
#gtask button:focus-visible{outline:2px solid var(--g-accent,#7ab8e8);outline-offset:2px}
@keyframes gtaskf{from{opacity:0}}@keyframes gtasku{from{opacity:0;transform:translateY(8px) scale(.98)}}
:root[data-anim=off] #gtask,:root[data-anim=off] #gtask .gtaskb{animation:none}
@media (max-width:760px){#gtask{align-items:flex-end;padding:10px}#gtask .gtaskr button{flex:1}}`;
  (document.head || document.documentElement).appendChild(st);
  const YES = [[/^Delete\b/, 'Delete', 1], [/^Remove\b/, 'Remove', 1], [/^Sign (\S+ )?out\b/, 'Sign out', 1], [/^Take back\b/, 'Take it back', 1], [/^Suspend\b/, 'Suspend', 1], [/^Block\b/, 'Block', 1],
    [/^Put every setting back\b/, 'Reset', 1], [/^Set the password\b/, 'Set password', 1], [/^Restore\b/, 'Restore', 1], [/^Replace\b/, 'Replace', 0], [/^Make\b/, 'Yes, make it', 0],
    [/^Change\b/, 'Change', 0], [/^Rename\b/, 'Rename', 0], [/^Create\b/, 'Create', 0], [/^Move\b/, 'Move', 0], [/^Show\b/, 'Rename', 0]];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let cur = null;
  function box(msg, kind, val) {
    return new Promise((res) => {
      if (cur) cur.done(false);
      const text = String(msg == null ? '' : msg), m = kind === 'ask' ? YES.find((y) => y[0].test(text)) : null;
      const parts = text.split(/\n\n/), head = parts.length > 1 ? `<b>${esc(parts[0])}</b>${esc(parts.slice(1).join('\n\n'))}` : esc(text);
      const w = document.createElement('div'); w.id = 'gtask'; w.setAttribute('role', kind === 'ask' ? 'alertdialog' : 'dialog'); w.setAttribute('aria-modal', 'true');
      w.innerHTML = `<div class="gtaskb"><p class="gtaskm" id="gtaskm">${head}</p>${kind === 'copy' ? `<input class="gtaski" readonly value="${esc(val || '')}" aria-label="Text to copy">` : ''}<div class="gtaskr">${kind === 'ask' ? '<button type="button" class="n">Cancel</button>' : ''}${kind === 'copy' ? '<button type="button" class="c">Copy</button>' : ''}<button type="button" class="y${m && m[2] ? ' bad' : ''}">${kind === 'ask' ? esc(m ? m[1] : 'OK') : kind === 'copy' ? 'Done' : 'OK'}</button></div></div>`;
      w.setAttribute('aria-labelledby', 'gtaskm');
      const back = document.activeElement;
      const done = (v) => { if (!cur || cur.w !== w) return; cur = null; w.remove(); document.removeEventListener('keydown', key, true); try { if (back && back.focus && back.isConnected) back.focus({ preventScroll: true }); } catch (e) {   } res(v); };
      const key = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); }
        else if (e.key === 'Enter' && !(document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('n'))) { e.preventDefault(); e.stopPropagation(); done(true); }
        else if (e.key === 'Tab') { const bs = [...w.querySelectorAll('button,input')]; const i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? bs.length - 1 : 1)) % bs.length].focus(); }
        else e.stopPropagation();
      };
      w.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) { if (e.target === w) done(false); return; }
        if (b.classList.contains('c')) { const i = w.querySelector('input'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { try { document.execCommand('copy'); b.textContent = 'Copied'; } catch (er) {   } }); return; }
        done(b.classList.contains('y'));
      });
      cur = { w, done }; document.addEventListener('keydown', key, true); document.body.appendChild(w);
      const f = w.querySelector(m && m[2] ? 'button.n' : kind === 'copy' ? 'input' : 'button.y'); if (f) { f.focus({ preventScroll: true }); if (f.select) f.select(); }
    });
  }
  window.gtAsk = (msg) => box(msg, 'ask');
  const ok = new Map();
  window.confirm = function (msg) {
    const text = String(msg == null ? '' : msg), t = ok.get(text);
    if (t && Date.now() - t < 5000) { ok.delete(text); return true; }
    const ev = window.event, el = ev && ev.target;
    if (!el || !el.dispatchEvent || !(ev.type === 'click' || ev.type === 'change')) return nat.c ? nat.c(text) : false;
    const type = ev.type, val = type === 'change' && 'value' in el ? el.value : null;
    box(text, 'ask').then((yes) => {
      if (!yes || !el.isConnected) return;
      ok.set(text, Date.now());
      if (type === 'change') { if (val !== null) el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); }
      else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      ok.delete(text);
    });
    return false;
  };
  window.alert = function (msg) { box(msg, 'note'); };
  window.prompt = function (msg, val) { box(msg, 'copy', val); return null; };
})();
(() => {
  const css = document.createElement('style'); css.id = 'gtld-css';
  css.textContent = `
.gtld{--gtld:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:56px 16px;min-height:280px;text-align:center;opacity:0;animation:gtld-in .35s cubic-bezier(.2,.7,.2,1) var(--gtld-wait,.45s) forwards}
.gtld.sm{--gtld:56px;flex-direction:row;gap:14px;padding:14px 4px;min-height:0;justify-content:flex-start;text-align:left}
.gtld-mark{position:relative;width:var(--gtld);height:var(--gtld);flex:none}
.gtld-mark::before{content:"";position:absolute;inset:14%;border-radius:50%;background:conic-gradient(from 210deg,#7b4dff,#ffb23e,#ff6a2b,#3a7bff,#5cd6f5,#7b4dff);filter:blur(calc(var(--gtld) * .2));opacity:.28;animation:gtld-glow 3s ease-in-out infinite}
.gtld-mark img{position:absolute;inset:0;width:100%;height:100%;user-select:none;-webkit-user-drag:none}
.gtld-ring{animation:gtld-spin 1.5s linear infinite;will-change:transform}
.gtld-t{margin:0;font-size:18.5px;font-weight:700;letter-spacing:.01em;color:#fff;max-width:520px;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 18px rgba(0,0,0,.75)}
.gtld.sm .gtld-t{font-size:15.5px;font-weight:600}
.gtld-slow{margin:-8px 0 0;font-size:14.5px;color:#c9d0db;max-width:440px;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.7);opacity:0;animation:gtld-in .5s ease 8s forwards}
.gtld.sm .gtld-slow{display:none}
@keyframes gtld-in{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:none}}
@keyframes gtld-spin{to{transform:rotate(360deg)}}
@keyframes gtld-glow{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.gtld-ring{animation:gtld-calm 2.4s ease-in-out infinite}.gtld-mark::before{animation:none}@keyframes gtld-calm{50%{opacity:.55}}}
:root[data-anim="off"] .gtld-ring{animation:gtld-calm 2.4s ease-in-out infinite}`;
  document.head.appendChild(css);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  window.gtLoader = (text, o) => {
    o = o || {}; const t = String(text || 'Loading').replace(/\s*(…|\.\.\.)\s*$/, '');
    const wait = o.wait != null ? `style="--gtld-wait:${Math.max(0, +o.wait || 0) / 1000}s"` : '';
    return `<div class="gtld${o.size === 'sm' ? ' sm' : ''}" role="status" aria-live="polite" ${wait}><div class="gtld-mark" aria-hidden="true"><img class="gtld-ring" src="loader-ring.png" alt="" draggable="false"><img src="loader-core.png" alt="" draggable="false"></div><p class="gtld-t">${esc(t)}</p>${o.size === 'sm' ? '' : `<p class="gtld-slow">${esc(o.slow || 'Still working on it. Bungie can take a little longer for big accounts.')}</p>`}</div>`;
  };
  window.gtLoaderText = (root, text) => { const el = root && root.querySelector('.gtld-t'); if (!el) return false; el.textContent = String(text || '').replace(/\s*(…|\.\.\.)\s*$/, ''); return true; };
  (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(() => { ['loader-ring.png', 'loader-core.png'].forEach((u) => { const i = new Image(); i.src = u; }); });
})();
(() => {
  const css = document.createElement('style'); css.id = 'pftip-css';
  css.textContent = `
#pftip{position:fixed;left:0;top:0;z-index:2147483000;width:min(300px,calc(100vw - 16px));box-sizing:border-box;padding:2px;border-radius:10px;pointer-events:none;text-align:left;
background:conic-gradient(from 0deg,#ffcc4d 2deg,#ff5a1f 100deg,transparent 100deg 112deg,#67e8f9 112deg,#2f6bff 235deg,transparent 235deg 247deg,#d58cff 247deg,#6a35ee 358deg,transparent 358deg);
box-shadow:0 8px 22px rgba(0,0,0,.5);opacity:0;visibility:hidden;transform:translate3d(var(--x,0),calc(var(--y,0) - 6px),0);transition:opacity .14s,transform .14s,visibility 0s .14s;contain:layout paint style}
#pftip.on{opacity:1;visibility:visible;transform:translate3d(var(--x,0),var(--y,0),0);transition:opacity .14s,transform .14s,visibility 0s}
#pftip .pf-inner{display:block;padding:9px 12px;border-radius:8px;background:#171830;color:#eeeaf7;font:13px/1.4 var(--b-font,inherit);outline:1px dotted #e0c79a;outline-offset:-4px}
#pftip .pf-title{display:block;margin-bottom:2px;font-size:14px;font-weight:700;color:#fbd174}
#pftip::before,#pftip::after,#pftip .pf-inner::after{content:"";position:absolute;width:7px;height:7px;background:#ffd272;border:1px solid #b98a3e;transform:rotate(45deg)}
#pftip::before{top:-4px;left:calc(var(--ax,50%) - 4.5px)}#pftip.up::before{top:auto;bottom:-4px}
#pftip::after{bottom:-2px;left:-2px}#pftip .pf-inner::after{bottom:-2px;right:-2px}#pftip.up::after{bottom:auto;top:-2px}#pftip.up .pf-inner::after{bottom:auto;top:-2px}
#pftip .pf-sub{display:block;color:#ffab5c;font-size:12px;margin-bottom:7px;padding-bottom:6px;border-bottom:1px solid #4a4663}
#pftip .pf-text{display:block;white-space:pre-line}#pftip .pf-text+.pf-text{margin-top:6px}
#pftip .pf-stat{display:block;margin-top:5px}#pftip .pf-stat b{color:#fff}
#pftip .pf-insight{display:block;margin-top:8px;padding-top:7px;border-top:1px solid #4a4663;color:#cfe3ff;font-size:12px}
#pftip .pf-insight b{color:#fff}#pftip .pf-head{display:block;color:#67e8f9;margin-bottom:2px}
#pftip .pf-wait{color:#9a98ad;font-style:italic}
@media (prefers-reduced-motion:reduce){#pftip,#pftip.on{transition:none}}
:root[data-anim="off"] #pftip,:root[data-anim="off"] #pftip.on{transition:none}`;
  document.head.appendChild(css);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const STAT = { 392767087: 'Health', 4244567218: 'Melee', 1735777505: 'Grenade', 144602215: 'Super', 1943323491: 'Class', 2996146975: 'Weapons' };
  const EL = [[/prism/i, 'Prismatic'], [/arc/i, 'Arc'], [/solar|thermal/i, 'Solar'], [/void/i, 'Void'], [/stasis/i, 'Stasis'], [/strand/i, 'Strand']];
  const KIND = [[/fragment/i, 'Fragment'], [/aspect/i, 'Aspect'], [/super/i, 'Super'], [/grenade/i, 'Grenade'], [/melee/i, 'Melee'], [/class_abilit|classabilit/i, 'Class Ability'], [/movement|jump/i, 'Jump'], [/transcend/i, 'Transcendence'], [/artifact/i, 'Artifact Mod']];
  const typeOf = (c) => { c = String(c || ''); const k = KIND.find((q) => q[0].test(c)); if (!k) return ''; if (k[1] === 'Artifact Mod') return k[1]; const e = EL.find((q) => q[0].test(c)); return (e ? e[1] + ' ' : '') + k[1]; };
  const bold = (t) => esc(t).replace(/(^|[\s(+\-x×])(\d+(?:\.\d+)?(?:x|%|s)?)(?=[\s).,;:!?%x]|$)/g, '$1<b>$2</b>');
  const paras = (t, cls) => String(t || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<span class="${cls || 'pf-text'}">${bold(p)}</span>`).join('');
  const REG = new Map(), SRC = [], ASK = new Map();
  const info = (h) => { if (REG.has(h)) return REG.get(h); for (const f of SRC) { try { const o = f(h); if (o && o.n) return o; } catch (e) {   } } return null; };
  const ask = (h) => {
    if (ASK.has(h) || !window.gt || !gt.itemInfo || !(h > 0)) return ASK.get(h);
    const p = gt.itemInfo({ h }).then((o) => { if (o && o.n) REG.set(h, { n: o.n, ty: o.ty || typeOf(o.c), d: o.d || '', s: o.s || [] }); return o; }, () => null);
    ASK.set(h, p); return p;
  };
  const clar = (h) => { try { const c = window.__gtClarGet && window.__gtClarGet(); return (c && c[h]) || ''; } catch (e) { return ''; } };
  function html(h, fb) {
    const o = info(h) || fb;
    if (!o || !o.n) return `<span class="pf-inner"><span class="pf-title">${esc((fb && fb.n) || 'Loading…')}</span><span class="pf-text pf-wait">Looking it up…</span></span>`;
    const ty = o.ty || typeOf(o.c), st = (o.s || []).map(([k, v]) => (STAT[k] && v ? `<span class="pf-stat"><b>${v > 0 ? '+' : ''}${v}</b> ${STAT[k]}</span>` : '')).join('');
    const cl = clar(h);
    return `<span class="pf-inner"><span class="pf-title">${esc(o.n)}</span>${ty ? `<span class="pf-sub">${esc(ty)}</span>` : ''}${o.d ? paras(o.d) : ''}${st}${cl ? `<span class="pf-insight"><span class="pf-head">Community Insight</span>${paras(cl)}</span>` : ''}</span>`;
  }
  let tip = null, cur = null, showT = 0;
  const box = () => { if (!tip) { tip = document.createElement('div'); tip.id = 'pftip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); } return tip; };
  const hashOf = (el) => +(el.dataset.tiph || el.dataset.ph || 0);
  function place(el) {
    const t = box(), r = el.getBoundingClientRect(), w = t.offsetWidth, hgt = t.offsetHeight, gap = 12;
    let x = Math.round(r.left + r.width / 2 - w / 2); x = Math.max(8, Math.min(innerWidth - w - 8, x));
    const up = r.bottom + gap + hgt > innerHeight - 8 && r.top - gap - hgt > 8;
    const y = Math.round(up ? r.top - gap - hgt : r.bottom + gap);
    t.classList.toggle('up', up); t.style.setProperty('--x', x + 'px'); t.style.setProperty('--y', y + 'px');
    t.style.setProperty('--ax', Math.max(12, Math.min(w - 12, r.left + r.width / 2 - x)) + 'px');
  }
  function fill(el) {
    const h = hashOf(el), t = box(), fb = el.dataset.ttl ? { n: el.dataset.ttl.split('\n')[0] } : null;
    t.innerHTML = html(h, fb); place(el);
    if (!info(h)) { const p = ask(h); if (p) p.then(() => { if (cur === el) { t.innerHTML = html(h, fb); place(el); } }); }
  }
  let watchT = 0;
  const watch = () => { clearInterval(watchT); watchT = setInterval(() => { if (!cur || !cur.isConnected || !cur.matches(':hover, :focus-visible')) hide(); }, 250); };
  function show(el) {
    if (el.title) { el.dataset.ttl = el.title; el.removeAttribute('title'); }
    cur = el; fill(el); box().classList.add('on'); watch();
  }
  function hide() {
    clearTimeout(showT); showT = 0; clearInterval(watchT); watchT = 0;
    if (cur && cur.dataset.ttl && !cur.title) cur.title = cur.dataset.ttl;
    cur = null; if (tip) tip.classList.remove('on');
  }
  const TSEL = '[data-tiph],.ap[data-ph]';
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest && e.target.closest(TSEL);
    if (el === cur) return;
    if (!el) { if (cur) hide(); return; }
    clearTimeout(showT); if (cur) hide();
    showT = setTimeout(() => { if (el.isConnected && el.matches(':hover')) show(el); }, 90);
  }, { passive: true });
  document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest(TSEL); if (el && el.matches(':focus-visible')) show(el); else if (cur) hide(); });
  ['scroll', 'pointerdown', 'blur'].forEach((ev) => window.addEventListener(ev, () => { if (cur) hide(); }, { passive: true, capture: true }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cur) hide(); });
  window.__gtTip = { reg: (h, o) => { if (h && o) REG.set(+h, o); }, src: SRC, typeOf, hide, html, refresh: () => { if (cur && cur.isConnected) fill(cur); } };
})();
(() => {
  const nav = document.getElementById('nav'), sec = document.getElementById('vault');
  document.querySelectorAll('section').forEach((x) => x.classList.add('gdark'));
  const g = (id) => document.getElementById(id);
  document.addEventListener('keydown', async (e) => {
    const ins = e.shiftKey && !e.ctrlKey && !e.metaKey && e.key === 'Insert';
    if (!ins && (!(e.ctrlKey || e.metaKey) || e.altKey)) return;
    if (!window.gt || !window.gt.writeClipboard) return;
    const t = e.target; if (!t || !(t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && ['text', 'password', 'search', 'url', 'email', ''].includes(t.type)))) return;
    if (t.readOnly || t.disabled) return;
    const k = ins ? 'v' : (e.key.length === 1 ? e.key.toLowerCase() : '') || (e.code === 'KeyV' ? 'v' : e.code === 'KeyC' ? 'c' : e.code === 'KeyX' ? 'x' : e.code === 'KeyA' ? 'a' : '');
    const fire = () => { t.dispatchEvent(new Event('input', { bubbles: true })); if (t.id !== 'vnotebox') t.dispatchEvent(new Event('change', { bubbles: true })); };
    if (k === 'v') {
      e.preventDefault();
      let txt = ''; try { txt = await window.gt.readClipboard(); } catch (er) { txt = ''; }
      if (txt) { if (t.tagName === 'INPUT') txt = String(txt).replace(/[\r\n]+/g, ' '); t.focus(); t.setRangeText(txt, t.selectionStart, t.selectionEnd, 'end'); fire(); }
      else { try { document.execCommand('paste'); } catch (er) {   } }
    } else if (k === 'c' || k === 'x') {
      const sel = t.value.slice(t.selectionStart, t.selectionEnd); if (!sel) return;
      e.preventDefault(); try { await window.gt.writeClipboard(sel); } catch (er) { return; }
      if (k === 'x') { t.setRangeText('', t.selectionStart, t.selectionEnd, 'end'); fire(); }
    } else if (k === 'a' && !ins) { e.preventDefault(); t.select(); }
  }, true);
  const tabBtn = document.createElement('button'); tabBtn.textContent = 'Vault'; tabBtn.dataset.t = 'vault'; tabBtn.onclick = () => show('vault');
  nav.insertBefore(tabBtn, nav.children[0]);
  const loSec = document.createElement('section'); loSec.id = 'loadouts'; loSec.className = 'gdark'; sec.after(loSec);
  const loBtn = document.createElement('button'); loBtn.textContent = 'Loadouts'; loBtn.dataset.t = 'loadouts'; loBtn.onclick = () => { show('loadouts'); if (window.__gtl) window.__gtl.render(); };
  nav.insertBefore(loBtn, nav.children[1]);
  const navCss = document.createElement('style');
  navCss.textContent = `
/* scoped to the top bar (nav#nav): the Founder sidebar is also a <nav> and was getting 56px of left padding */
nav#nav{padding-left:56px!important;padding-right:12px!important}
nav#nav button:not(#gtmenu){font-size:clamp(8px,.86vw,16px)!important;letter-spacing:.16em!important;padding:0 .85em!important}
nav#nav button.on::after{bottom:.45em!important}
@property --pfspin{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes pfspin{to{--pfspin:360deg}}
nav#nav>button:not(.gtset):not(#gtmenu){position:relative}
nav#nav>button:not(.gtset):not(#gtmenu)::before{content:"";position:absolute;inset:2px;border-radius:999px;padding:1.5px;pointer-events:none;opacity:0;transition:opacity .2s;background:conic-gradient(from var(--pfspin),transparent 0deg 210deg,var(--g-accent,#e8b84a) 290deg,#fff 330deg,transparent 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
@media (hover:hover){nav#nav>button:not(.gtset):not(#gtmenu):hover::before{opacity:1;animation:pfspin 1.4s linear infinite}}
@media (prefers-reduced-motion:reduce){nav#nav>button:not(.gtset):not(#gtmenu):hover::before{animation:none;opacity:.8}}
:root[data-anim="off"] nav#nav>button:not(.gtset):not(#gtmenu):hover::before{animation:none}
/* the tab you're on: the look can hide its ::before (beta draws its ring as a border instead); while pointed at, the light runs over that ring too */
@media (hover:hover){:root[data-ui] header.gtbar nav#nav>button.on:not(.gtset):not(#gtmenu):hover::before,:root[data-ui] header.gtbar nav#nav>#gtmore.has:not(#gtmenu):hover::before{display:block!important;content:""!important;inset:-1.5px!important;opacity:1!important;animation:pfspin 1.4s linear infinite!important}}
@media (prefers-reduced-motion:reduce){:root[data-ui] header.gtbar nav#nav>button.on:not(.gtset):not(#gtmenu):hover::before{animation:none!important}}
:root[data-anim="off"] header.gtbar nav#nav>button.on:not(.gtset):not(#gtmenu):hover::before{animation:none!important}
header h1{font-size:clamp(14px,1.5vw,26px)!important;letter-spacing:clamp(2px,.35vw,7px)!important}
#gtmenu{position:absolute;left:10px;top:50%;transform:translateY(-50%);width:36px;height:34px;padding:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:var(--g-btn,#1d1f23)!important;border:1px solid #3a3d43!important;border-radius:3px!important;cursor:pointer;letter-spacing:0!important}
#gtmenu:hover,#gtmenu.open{border-color:#cfd2d8!important}
#gtmenu i{display:block;width:16px;height:2px;background:#e6e7ea}
#gtmenup{position:fixed;left:10px;min-width:230px;background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:50;display:none;padding:4px 0}
#gtmenup.open{display:block}
#gtmenup div{padding:10px 18px;font-size:13px;letter-spacing:0;text-transform:none;color:#aeb2b9;cursor:pointer;display:flex;align-items:center;gap:10px}
#gtmenup div:hover{background:rgba(255,255,255,.07);color:#fff}
#gtmenup div.on{color:#fff}#gtmenup div.on::before{content:"";width:6px;height:6px;background:#fff;transform:rotate(45deg);flex:none}
#gtmenup div:not(.on)::before{content:"";width:6px;flex:none}
#gtcur{display:none;font-size:13px;letter-spacing:0;text-transform:none;color:#fff;margin:0 auto;padding:14px 0}
@media (max-width:700px){nav#nav button:not(#gtmenu):not(#gtmore):not(.gtset){display:none!important}#gtcur{display:block}}`;
  document.head.appendChild(navCss);
  const mBtn = document.createElement('button'); mBtn.id = 'gtmenu'; mBtn.type = 'button'; mBtn.title = 'Menu'; mBtn.innerHTML = '<i></i><i></i><i></i>';
  const mPan = document.createElement('div'); mPan.id = 'gtmenup';
  const mCur = document.createElement('span'); mCur.id = 'gtcur';
  nav.appendChild(mBtn); document.body.appendChild(mPan); nav.appendChild(mCur);
  const tabBtns = () => [...nav.querySelectorAll('button')].filter((b) => b.id !== 'gtmenu');
  const mSync = () => { const on = tabBtns().find((b) => b.classList.contains('on')); const t = on ? on.textContent : ''; if (mCur.textContent !== t) mCur.textContent = t; };
  const mClose = () => { mPan.classList.remove('open'); mBtn.classList.remove('open'); };
  mBtn.onclick = (e) => {
    e.stopPropagation();
    if (mPan.classList.contains('open')) { mClose(); return; }
    mPan.innerHTML = tabBtns().map((b, i) => `<div data-i="${i}"${b.classList.contains('on') ? ' class="on"' : ''}>${b.textContent}</div>`).join('');
    mPan.style.top = (nav.getBoundingClientRect().bottom + 2) + 'px';
    mPan.classList.add('open'); mBtn.classList.add('open');
  };
  mPan.onclick = (e) => { const d = e.target.closest('[data-i]'); if (!d) return; const b = tabBtns()[+d.dataset.i]; mClose(); if (b) b.click(); };
  document.addEventListener('click', (e) => { if (!mPan.contains(e.target) && e.target !== mBtn) mClose(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') mClose(); });
  new MutationObserver(mSync).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
  mSync();
  const sub = document.querySelector('h1 small'); if (sub) sub.textContent = 'Your keys and data stay on ' + GT_HERE + '.';

  const st = document.createElement('style');
  st.textContent = `
/* DIM-style dark skin, only while the Vault tab is open */
/* shared look for the older tabs (Resets, Helpful, Checklist, Wishlist…) so every tab matches */
:root[data-dark="1"] main > section:not(#vault):not(#loadouts):not(#organizer):not(#optimizer):not(#triumphs){max-width:1000px;margin-left:auto;margin-right:auto;zoom:var(--gt-z,1)}
section.gdark .card{background:var(--g-panel);border:1px solid var(--g-line);border-radius:3px;box-shadow:none;color:#e6e7ea}
section.gdark .card::before,section.gdark .card::after{display:none!important}
section.gdark h2{color:#f1f1f1;border-bottom-color:var(--g-line)}
section.gdark input:not([type=checkbox]):not([type=range]):not([type=color]),section.gdark select,section.gdark textarea{background:var(--g-deep);border:1px solid #3a3d43;color:#fff;border-radius:3px}
section.gdark input::placeholder,section.gdark textarea::placeholder{color:#7d8088}
section.gdark button:not(.b):not(.g){border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:var(--g-btn)}
section.gdark button:not(.b):not(.g):hover{background:#2e3035;color:#fff}
section.gdark table{color:#e6e7ea}

:root[data-dark="1"]{--bg:var(--g-bg);--panel:var(--g-solid);--line:#34363b;--text:#f1f1f1;--mute:#9b9ea5;--gold:#e5c158;--arc:var(--g-accent);--inp:var(--g-deep);color-scheme:dark}
:root[data-dark="1"] body{background:var(--g-bg)!important;background-image:none!important}
:root[data-dark="1"] header,:root[data-dark="1"] nav{background:var(--g-bg)!important;background-image:none!important;border-color:var(--g-line)!important}
:root[data-dark="1"] header{padding:4px 16px 0}
:root[data-dark="1"] header h1{font-size:14px;letter-spacing:4px;color:#f1f1f1;margin:0}
:root[data-dark="1"] header h1 small,:root[data-dark="1"] header img:not(.plogo){display:none}
:root[data-dark="1"] header{flex-direction:row;justify-content:center;gap:12px;max-width:none;margin:0;width:100%;box-sizing:border-box}
:root[data-dark="1"] header>svg{display:block;width:34px;height:34px;color:inherit;filter:drop-shadow(0 0 6px rgba(122,123,255,.55))}
:root[data-dark="1"] nav{padding:4px 16px}
:root[data-dark="1"] main{max-width:none!important;margin:0!important;padding:6px 12px 30px!important}
body{--t:48px}
body.vdragging,body.vdragging *{cursor:grabbing!important;user-select:none!important}#vgrid .vt{user-select:none;-webkit-user-drag:none;touch-action:none}.vghost{box-shadow:0 10px 26px rgba(0,0,0,.6);border-radius:7px;transition:none!important}
#vault,#loadouts{--t:var(--gt-t,44px);zoom:var(--gt-z,1)}
.mtile{display:inline-block;flex:none;vertical-align:middle}.mtile .vt{cursor:pointer}
#settings{zoom:var(--gt-z,1)}
#vault .card{background:var(--g-panel);border:1px solid var(--g-line);border-radius:3px;box-shadow:none;margin-bottom:8px;padding:10px 12px}
#vault .card::before,#vault .card::after{display:none!important}
#vault .vbar{display:flex;gap:8px;align-items:center} .vbar .g.ib.ibw{width:auto!important;padding:0 10px!important;display:inline-flex;align-items:center;gap:6px;font-size:12px}.vbar .g.ib.ibw.on{border-color:var(--g-accent,#7ab8e8);color:var(--g-accent,#7ab8e8)} #gtsrch .vbar button.g.ib.ibw{width:auto;padding:0 9px 0 7px!important;gap:5px;font-size:12px;font-weight:600}#gtsrch .vbar button.g.ib.ibw span{pointer-events:none}@media (max-width:1100px){#gtsrch .vbar button.g.ib.ibw span{display:none}#gtsrch .vbar button.g.ib.ibw{width:30px;padding:0!important}}
#vault .vbar span{font-size:12px;letter-spacing:0;color:var(--mute);text-transform:none;white-space:nowrap}
#vault .vbar input{flex:1;margin:0;background:var(--g-deep);border:1px solid #3a3d43;border-radius:3px;padding:6px 10px;font-size:14px;color:#fff}
#vault .vbar input:focus{outline:0;border-color:var(--g-accent)}
#vault button.g{border-radius:3px;border-color:#3a3d43;color:#cfd2d8;background:var(--g-btn);padding:4px 10px}
#vault button.g:hover{background:#2e3035;color:#fff}
#vault button.b{border-radius:3px;background:var(--g-accent2);color:var(--g-on-accent,#fff);padding:5px 10px}
#vnote{position:fixed;left:14px;bottom:14px;z-index:70;margin:0;max-width:46vw;font-size:13px;background:#1b1c1f;border:1px solid #3a3d43;border-radius:3px;padding:6px 10px;box-shadow:0 4px 14px rgba(0,0,0,.5);pointer-events:none;contain:layout paint;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vlo summary{cursor:pointer;margin-top:4px;letter-spacing:0;text-transform:none;font-size:11px;color:var(--mute)}
#vault details{border:0!important;background:none!important;padding:0!important}
.lo{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.lo b{flex:1;min-width:120px}
.dgrid{display:grid;grid-template-columns:repeat(var(--n),calc(var(--t)*4 + 20px)) minmax(300px,1fr);column-gap:16px;row-gap:2px;align-items:start}
@media (max-width:1100px){.dgrid{grid-template-columns:1fr 1fr}}
.dh{display:flex;align-items:center;gap:8px;height:44px;padding:0 10px;background:linear-gradient(90deg,var(--cc,#3a3d43),rgba(0,0,0,0) 90%) center/cover;border:1px solid var(--g-line);text-shadow:0 1px 3px #000}
.dh.em{background-size:cover;background-position:left center}
.dh b{font-size:15px;letter-spacing:0;text-transform:none;color:#fff}
.dh .pw{margin-left:auto;font-size:22px;font-weight:600;color:#f5dc7a}.dh .pw:not(.n)::before{content:"\\2726";font-size:12px;margin-right:4px;opacity:.8}
.dh .pw.n{color:#cfd2d8;font-size:17px}
.dn{display:flex;flex-direction:column;line-height:1.1;min-width:0}.dn small{font-size:10px;letter-spacing:1px;color:#d8dbe0;font-style:italic;text-transform:none;white-space:nowrap}
.dh{height:auto;min-height:44px;padding-top:3px;padding-bottom:3px}
.dn small.ds{display:flex;gap:3px;font-style:normal;font-size:9px;white-space:nowrap;letter-spacing:0;color:#9da1a8;margin-top:1px}.dn small.ds b{color:#e6e7ea;font-weight:600;margin-left:1px}
#gtctx{position:fixed;z-index:60;min-width:210px;background:var(--g-panel,#1a1c20);border:1px solid #4a4d54;box-shadow:0 10px 30px rgba(0,0,0,.7);padding:3px 0;font-size:13px;display:none}
#gtctx.open{display:block}
#gtctx div{padding:6px 14px;cursor:pointer;color:#d6d8dc;white-space:nowrap}#gtctx div:hover{background:rgba(255,255,255,.09);color:#fff}
#gtctx .ch{cursor:default;color:#fff;font-weight:600;border-bottom:1px solid var(--g-line,#2b2e33);margin-bottom:3px;max-width:300px;overflow:hidden;text-overflow:ellipsis}#gtctx .ch:hover{background:none}
#gtctx .cs{cursor:default;color:#7d8088;font-size:11px;letter-spacing:0;text-transform:none;padding:5px 14px 2px}#gtctx .cs:hover{background:none;color:#7d8088}
#gtctx .ct{display:flex;gap:4px;padding:4px 10px}#gtctx .ct span{width:28px;height:26px;display:flex;align-items:center;justify-content:center;border:1px solid #3a3d43;border-radius:3px;cursor:pointer;color:var(--tc)}#gtctx .ct span:hover{border-color:var(--tc)}#gtctx .ct span.on{background:var(--tc);border-color:var(--tc);color:#111}#gtctx .ct span.on{background:rgba(255,255,255,.14)}
.pmsg{margin:6px 12px;font-size:12px;color:#e6c46a}.pmsg.bad{color:#ef8a8a}
#vqs{position:fixed;z-index:9700;background:var(--g-solid,#17181b);border:1px solid #3a3d43;border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,.6);padding:4px;max-height:60vh;overflow:auto;font-size:13px}
#vqs .qs{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:4px;cursor:pointer;color:#e6e7ea}#vqs .qs span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:12.5px}#vqs .qs em{font-style:normal;font-size:11px;color:#8b8f97;text-transform:none;letter-spacing:0}
#vqs .qs.on,#vqs .qs:hover{background:rgba(255,255,255,.08)}#vqs .qsh{padding:6px 10px 3px;font-size:11px;color:#6f747c;border-top:1px solid #2b2e33;margin-top:3px}
#vhelp{display:none;font-size:12px;color:#b9bcc3;line-height:1.7;padding:6px 4px}#vhelp.open{display:block}#vhelp code{background:#0d0e11;padding:1px 5px;border-radius:2px;color:#e6e7ea}
.vcur{display:flex;flex-wrap:wrap;gap:4px 16px;padding:4px 2px 0;font-size:12px;color:#cfd2d8}.vcur span{display:flex;align-items:center;gap:5px}.vcur img{width:16px;height:16px}
.dsub{grid-column:1/-1;margin:8px 0 2px;font-size:11px;letter-spacing:0;text-transform:none;color:#9da1a8}
.xg{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:calc(var(--t)*.12);max-width:900px}
.dsec{grid-column:1/-1;margin:10px 0 2px;font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8;cursor:default;display:flex;gap:8px;align-items:center}
.dsec small{color:#8b8f97;letter-spacing:1px}
.dsec.tg{cursor:pointer}
.dc{display:flex;gap:calc(var(--t)*.12);align-items:flex-start;padding:2px 0 8px;min-height:calc(var(--t)*1.27)}
.dc.v{flex-wrap:wrap;gap:calc(var(--t)*.12);align-content:flex-start}
.dc.over,.eq.over{outline:2px solid #fff;outline-offset:1px}
/* while dragging, every place the item can go lights up (like DIM); the one under the pointer lights up more */
.dc.dz{background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.10);border-radius:2px}
.dc.dz.over{background:rgba(255,255,255,.18);outline:0}
.dc.dz .eq.over{outline:2px solid #fff}
.eq{flex:none;width:var(--t);min-height:calc(var(--t)*1.27);background:rgba(255,255,255,.03);display:flex}
.eq .vt{width:100%}
.dc>.eq{align-self:stretch;flex-direction:column;align-items:center;gap:calc(var(--t)*.14);padding-bottom:4px;border-radius:3px;background:none!important;box-shadow:none}
.eq .eqp{width:calc(var(--t)*.44);height:calc(var(--t)*.44);margin-top:calc(var(--t)*.08);flex:none;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.55);background:rgba(255,255,255,.12);font-size:calc(var(--t)*.34);font-weight:700;font-style:normal;line-height:1;border-radius:50%;box-sizing:border-box;cursor:pointer;opacity:.55}
.eq .eqp:hover{color:#fff;background:rgba(255,255,255,.22);opacity:1}
.dc.dz{background:none!important;box-shadow:none!important}
.dc.dz>.inv{background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);border-radius:3px;align-self:stretch}
.dc.dz.over{outline:0!important}.dc.dz.over>.inv{background:rgba(255,255,255,.18);outline:2px solid #fff;outline-offset:1px}
.dc.dz>.eq.eqok{background:rgba(122,184,232,.16)!important;box-shadow:inset 0 0 0 1px rgba(122,184,232,.55)}
.dc.dz>.eq.eqok.over{background:rgba(122,184,232,.32)!important;outline:2px solid #fff;outline-offset:1px}
.dc.dz>.eq.eqok .eqp{width:var(--t);height:calc(var(--t)*.5);border-radius:3px;opacity:1;color:#cfe6ff;background:rgba(122,184,232,.18);font-size:calc(var(--t)*.22);letter-spacing:.5px}
.dc.dz>.eq.eqok .eqp::after{content:'Equip';margin-left:3px}
#eqpick{position:fixed;z-index:9300;background:var(--g-solid,#17181b);border:1px solid #3a3d43;border-radius:6px;box-shadow:0 14px 34px rgba(0,0,0,.6);padding:8px;max-width:min(440px,94vw);max-height:60vh;overflow:auto}
#eqpick h6{margin:0 0 6px;font-size:11px;letter-spacing:0;text-transform:none;color:#9aa0a8}#eqpick .eqg{display:flex;flex-wrap:wrap;gap:4px}#eqpick .eqg .vt{cursor:pointer}#eqpick p{margin:4px 0 0;font-size:12px;color:#8b8f97}
.inv{display:grid;grid-template-columns:repeat(3,var(--t));gap:calc(var(--t)*.12);min-height:calc(var(--t)*1.27);align-content:start}
.vt{position:relative;width:var(--t);height:var(--t);border:1px solid #455565;background:#455565;cursor:pointer;overflow:hidden;flex:none}
.vt:hover{outline:2px solid #fff;outline-offset:-1px;z-index:1}
.vt img{width:100%;height:100%;display:block}
.vt>img:first-child{height:auto;aspect-ratio:1/1}.vt.hf{height:calc(var(--t)*1.27)}
.vt .ft{position:absolute;bottom:0;left:0;right:0;height:calc(var(--t)*.27);display:flex;align-items:center;justify-content:flex-end;gap:calc(var(--t)*.05);padding:0 calc(var(--t)*.06) 0 calc(var(--t)*.05);background:#455565;color:#f0f2f4;font:500 calc(var(--t)*.24)/1 'Open Sans','Segoe UI',system-ui,sans-serif;letter-spacing:-.01em}.vt .ft .pn{position:relative;top:1px}.vt .ft svg{display:block;width:calc(var(--t)*.22);height:calc(var(--t)*.22)}
.vt .ft .lf{margin-right:auto;display:flex;align-items:center;gap:3px}
.vt .ft .wl{display:inline-flex;font-style:normal;color:#fff;background:none;padding:0;position:static}.vt .ft .wl.dn{color:#e05b5b;background:none}.vt .ft .wl.nr{font:700 calc(var(--t)*.2)/1 'Open Sans',system-ui,sans-serif;color:#ffd27a;opacity:.9}.vt .ft .wl.dn svg{transform:rotate(180deg)}
.vt .ft .tg{position:static;background:none;font-style:normal;padding:0;font-size:12px;line-height:15px}
.vt .ft img.el{width:calc(var(--t)*.22);height:calc(var(--t)*.22);display:block}
.vt img.wm{position:absolute;top:0;left:0;width:100%;height:auto;aspect-ratio:1/1;pointer-events:none}
.vt .bk{position:absolute;top:1px;right:1px;width:calc(var(--t)*.24);height:calc(var(--t)*.24);background:#fff;border-radius:2px;display:flex;align-items:center;justify-content:center}
.vt .bk img{width:88%;height:88%;filter:brightness(0)}
.vt .tp{position:absolute;left:0;top:0;bottom:calc(var(--t)*.27);width:calc(var(--t)*.27);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:calc(var(--t)*.045);padding-bottom:calc(var(--t)*.08);background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(0,0,0,.2));pointer-events:none;text-decoration:none}.vt .tp i{width:calc(var(--t)*.115);height:calc(var(--t)*.115);background:#fcfea0;border-radius:50%;box-shadow:0 0 1px rgba(0,0,0,.6)}
.vt .lk{position:absolute;right:2px;bottom:calc(var(--t)*.27 + 2px);width:calc(var(--t)*.22);height:calc(var(--t)*.22);pointer-events:none}.vt .lk svg{display:block;width:100%;height:100%;fill:#3ff175}
.vt.mw{border:1px solid #cf9a24;background:#cf9a24}.vt.mw .ft{background:#cf9a24;color:#17130a}.vt.mw .ft .wl,.vt.mw .ft .tg{color:#17130a}
.dpsb .dpbar i.mb{background:#5aa9e6}.dpsb .dpbar i.mwb{background:#e5c653}.dpsb.tot{border-top:1px solid #2b2d31;margin-top:3px;padding-top:3px}.dpsi{width:12px;height:12px;vertical-align:-2px;margin-right:4px;filter:brightness(0) invert(1)}.dpen{display:flex;align-items:center;gap:8px;margin:6px 0;padding:0 10px;font-size:11px;color:#c3c7ce}.dpen div{display:flex;gap:2px}.dpen i{display:block;width:9px;height:9px;border:1px solid #6b6e75;transform:rotate(45deg)}.dpen i.f{background:#8fb3d9;border-color:#8fb3d9}.dpen i.u{background:#e5c653;border-color:#e5c653}.dpar{display:flex;gap:8px;margin:6px 0;padding:0 10px;font-size:11px;color:#c3c7ce}.dpar b{display:block;color:#fff}.dpar span{display:block;opacity:.85}.dpar .dpi0 img{width:28px;height:28px}.dpset h5{margin:8px 10px 2px;font-size:11px;letter-spacing:0;text-transform:none;color:#9aa0a8}.dpob{display:flex;align-items:center;gap:8px;margin:6px 0;padding:0 10px;font-size:12px;color:#c3c7ce;justify-content:space-between}.dpob img{width:16px;height:16px;vertical-align:-3px;margin-right:6px}.dpob.lv .dpbar{flex:1;height:6px;background:#34363b}.dpob.lv .dpbar i{display:block;height:100%}.dpmr.cos{opacity:.9}.vt.of.Exotic{background:#ceae33}.vt.of.Legendary{background:#522f65}.vt.of.Rare{background:#5076a3}.vt.of.Uncommon{background:#366f42}.vt.of.Common,.vt.of.Basic{background:#c3bcb4}
.vt .cl{position:absolute;top:calc(var(--t)*.03);right:calc(var(--t)*.03);width:calc(var(--t)*.2);height:calc(var(--t)*.2);color:#fff;pointer-events:none;z-index:1}.vt .cl svg{display:block;width:100%;height:100%;overflow:visible}.vt .cl svg path{stroke:rgba(0,0,0,.85);stroke-width:2.2px;paint-order:stroke fill;stroke-linejoin:round}.dph .hw{width:16px;height:16px;display:inline-flex}.dph .hw svg{width:16px;height:16px}.dprb{background:#a52a2a;color:#fff;padding:7px 10px;margin:8px 0;font-size:13px;border-radius:2px}.vt .wl{position:absolute;top:0;left:0;font-style:normal;font-size:11px;line-height:13px;padding:0 2px;background:#2e7d32;color:#fff;border-bottom-right-radius:4px}.vt .wl.dn{background:#8a2c2c}
.pwl{border:1px solid;border-radius:3px;padding:6px 8px;margin:6px 0;font-size:13px}.pwi{display:inline-flex;vertical-align:-2px;color:#4caf50}.pwi.dn{color:#e05b5b}.pwi.dn svg{transform:rotate(180deg)}.pwi svg{width:15px;height:15px}
.wll{display:flex;flex-direction:column;gap:6px;margin:8px 0}.wlr{display:flex;align-items:center;gap:10px;background:#1c1e22;border:1px solid #33363c;border-radius:4px;padding:8px 10px}.wlr.bad{border-color:#7a5a20}.wlk{display:flex;flex:none}.wlt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.wlt b{font-size:14px}.wlt span,.wlt small{font-size:12px;color:#9aa0a8;overflow:hidden;text-overflow:ellipsis}.wlt .er{color:#e0a030;font-style:normal}.wlmsg{font-weight:600;color:#9ecb9e}.wlmsg.bad{color:#e0a030}
.pc{position:relative;overflow:visible}.pc>img{border-radius:50%}.pc .pwb{position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:50%;background:#2e7d32;color:#fff;display:flex;align-items:center;justify-content:center;border:1px solid #111;pointer-events:none}.pc .pwb svg{width:9px;height:9px}
.vt .tg{position:absolute;top:1px;right:1px;width:13px;height:13px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#111;box-shadow:0 0 0 1px rgba(0,0,0,.7),0 1px 3px rgba(0,0,0,.6);font-style:normal}.vt .tg svg{display:block}
.ptags{display:flex;gap:4px;margin:6px 0;flex-wrap:wrap}.ptags button{padding:3px 8px;font-size:12px}.ptags button.on{outline:2px solid var(--g-acc,#e8b84a)}
.vsp{height:5px;background:#2d3139;border-radius:3px;overflow:hidden;width:120px;display:inline-block;vertical-align:middle;margin:0 6px}.vsp i{display:block;height:100%;background:var(--g-acc,#e8b84a)}
.mkr{font-size:11px;padding:1px 6px;margin-left:6px}
.phead{align-items:flex-start;padding:10px 12px}.phead img{width:40px;height:40px}.phead h2{font-size:16px;letter-spacing:.8px}.phead .mute{font-size:12px;margin-top:2px}.phead .pw{font-size:26px;line-height:1}
.pcols{display:flex;gap:14px;justify-content:center;padding:12px 12px 8px}
.pcol{display:flex;flex-direction:column;gap:8px}
.pc{width:38px;height:38px;border-radius:50%;background:#1c1e22;border:2px solid #3a3d43;overflow:hidden;cursor:pointer;opacity:.75;transition:opacity .1s}
.pc img{width:100%;height:100%;display:block}
.pc:hover{opacity:1;border-color:#fff}
.pc.eqp{background:#46799f;border-color:#8cb4d6;opacity:1}
.pc.sel:not(.eqp){border-color:#fff;opacity:1;box-shadow:0 0 0 2px rgba(255,255,255,.25)}
.pdesc{margin:2px 12px 10px;padding:8px 10px;background:#15171a;border-left:3px solid #8cb4d6;font-size:13px;color:#cfd2d8}.pdesc b{color:#fff;display:block}.pdesc small{color:#9b9ea5}.pdesc span{display:block;margin-top:2px;line-height:1.3}
.sbs{padding:10px 14px 6px}.sbar{grid-template-columns:104px 28px 1fr;margin:3px 0}
.frm{border-top:0;background:none;padding:6px 14px}
.ptags{display:flex;gap:4px;margin:0;padding:6px 12px;border-bottom:1px solid #2b2d31;align-items:center}.ptags button{padding:0;width:26px;height:26px;font-size:14px;line-height:1;border-radius:3px}.ptags .cmpb{width:auto;margin-left:auto;padding:0 10px;font-size:12px}
.acts{width:132px;padding:8px;gap:4px}.acts .ah{font-size:10px;letter-spacing:0;text-transform:none;color:#7d8088;margin:6px 0 1px}.acts .ah:first-child{margin-top:0}
.acts button{padding:5px 8px!important;font-size:12px;letter-spacing:.5px;text-transform:none;border-radius:3px}
.pnote{border-top:1px solid #2b2d31;border-bottom:0;color:#9b9ea5;padding:8px 14px}
.pwl{margin:6px 12px}
.ib{width:30px;padding:0!important;text-align:center;font-size:16px;line-height:1}
.dh{position:relative}.dh .mkr{opacity:0;position:absolute;right:62px;top:50%;transform:translateY(-50%);margin:0;font-size:11px;padding:1px 6px;transition:opacity .15s;background:rgba(0,0,0,.6)}.dh:hover .mkr{opacity:1}
.dh{gap:6px;padding:0 8px;min-width:0;overflow:hidden}.dh b{font-size:13px;letter-spacing:1.5px;white-space:nowrap}.dh .pw{margin-left:8px;font-size:18px!important;white-space:nowrap}.dh .pw.n{font-size:15px!important}.dh .vsp+.pw{margin-left:auto}
#vnote:empty{display:none}
#loadouts .card{background:var(--g-panel);border:1px solid var(--g-line);border-radius:3px;box-shadow:none}#loadouts .card::before,#loadouts .card::after{display:none!important}#loadouts .lhead h3{margin:0;font-size:16px}#loadouts button.g{padding:4px 10px;font-size:12px;border-radius:3px}
#vlo{margin-top:0}#vlo summary{margin-top:2px;float:right}.vbar+#vnote+#vlo{clear:both}
.vt.fade{opacity:.15}.vt.dragging{opacity:.35}
.pmc{display:flex;flex-direction:column;gap:4px;padding-bottom:6px;align-items:flex-start}.pmn{font-size:13px;color:#cfd2d8;letter-spacing:1px}.pmb{white-space:nowrap;display:inline-flex;gap:6px;align-items:center;font-size:13px}.pmb b{background:#d1792f;color:#1a1208;font-weight:700;border-radius:9px;padding:0 6px;font-size:12px}.pmc .row1{display:flex;gap:2px;flex-wrap:wrap}
.pmc .row1:empty{display:none;min-height:0}.pmc .none{color:#6d7077;font-size:13px}.pmeg{font-size:11px;color:#9b9ea5;max-width:220px;line-height:1.3}
.lc{display:flex;flex-wrap:wrap;gap:3px;padding-bottom:6px}
.lb{position:relative;width:46px;height:46px;border:1px solid #4a4d54;background:var(--g-btn) center/cover no-repeat;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.lb:hover{outline:2px solid #fff;outline-offset:-1px}
.lb img{width:38px;height:38px;display:block}
.lb i{position:absolute;right:2px;bottom:0;font-size:11px;font-style:normal;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}
.lb.empty{opacity:.55}.lb.sel{outline:2px solid #fff;outline-offset:1px;opacity:1}
#vsheet{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}
#vsheet .pop{width:min(370px,100%);max-height:92vh;overflow:auto;margin:0;padding:0;background:var(--g-solid);border:1px solid #4a4d54;border-radius:0}
#vsheet .pop.wide{width:min(520px,100%)}
.pb{padding:8px 12px 10px}
.pb button{display:inline-block;margin:6px 6px 0 0;font-size:13px}
.phead{display:flex;gap:10px;align-items:center;padding:8px 12px;background:#3b3d42}
.phead.Exotic{background:#ceae33;color:#111}.phead.Legendary{background:#522f65;color:#fff}.phead.Rare{background:#5076a3;color:#fff}.phead.Uncommon{background:#366c4c;color:#fff}
.phead img{width:44px;height:44px;border:1px solid rgba(0,0,0,.5)}
.phead h2{margin:0;border:0;padding:0;font-size:17px;letter-spacing:0;text-transform:none;color:inherit;line-height:1.1}
.phead .mute{color:inherit;opacity:.8;font-size:13px}
.phead .pw{margin-left:auto;font-size:24px;font-weight:600;color:inherit}
.sbar{display:grid;grid-template-columns:110px 30px 1fr;gap:8px;align-items:center;font-size:13px;margin:1px 0;color:#d6d8dc;line-height:1.25}
.sbar span:first-child{text-align:right}
.sbar b{color:#fff;font-weight:600}
.sbar .tr{height:7px;background:#34363b}.sbar .tr i{display:block;height:100%;background:#f1f1f1}
.sbs{padding:8px 12px 4px}
.prow{display:flex;align-items:center;gap:8px;padding:4px 12px;border-top:1px solid var(--g-line);font-size:14px}
.prow .pi{width:30px;height:30px;border-radius:50%;background:#35566f;border:1px solid var(--g-accent);overflow:hidden;flex:none}
.prow .pi img{width:100%;height:100%;display:block}
.prow span.nm{flex:1;color:#fff}
.prow .alt{display:flex;gap:3px}.prow .alt div{width:22px;height:22px;border-radius:50%;background:#2a2c30;border:1px solid #4a4d54;overflow:hidden;opacity:.7}
.prow .alt img{width:100%;height:100%;display:block}
.lpk{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:6px 0}
.lpk .sw{height:26px;border:2px solid transparent;background:center/cover;cursor:pointer}.lpk .sw.on{border-color:#fff}
.lpk .ic{height:34px;background:#2a2c30;border:2px solid transparent;cursor:pointer;display:flex;align-items:center;justify-content:center}.lpk .ic.on{border-color:#fff}.lpk .ic img{width:26px;height:26px}
.pb label{margin-top:8px;font-size:12px;letter-spacing:0;text-transform:none}
.pb select{padding:5px;font-size:14px}


/* themes */
:root{--g-solid:var(--g-panel);--g-bg:#0e0f11;--g-panel:#1b1c1f;--g-col:#17181b;--g-line:#26282c;--g-deep:#101113;--g-btn:#232529;--g-accent:#7ab8e8;--g-accent2:#3d6f96}
:root[data-gt="black"]{--g-bg:#000;--g-panel:#0b0b0c;--g-col:#050506;--g-line:#1c1d1f;--g-deep:#000;--g-btn:#121314}
:root[data-gt="blue"]{--g-bg:#0a1018;--g-panel:#121c2a;--g-col:#0e1622;--g-line:#22344a;--g-deep:#0a121c;--g-btn:#182638}
:root[data-gt="ember"]{--g-bg:#120d0b;--g-panel:#1f1713;--g-col:#19120f;--g-line:#33251d;--g-deep:#120d0b;--g-btn:#2a1d16}
:root[data-gt="void"]{--g-bg:#0f0a14;--g-panel:#1b1424;--g-col:#150f1d;--g-line:#2f2340;--g-deep:#0f0a14;--g-btn:#241a30}
:root[data-gt="forest"]{--g-bg:#0b110d;--g-panel:#141f17;--g-col:#101a13;--g-line:#223325;--g-deep:#0b110d;--g-btn:#1a2a1d}
:root[data-gcompact="1"] .dc{padding-bottom:3px}
.popwrap{display:flex;align-items:flex-start;gap:0;max-width:96vw}
.acts{width:158px;background:var(--g-solid);border:1px solid #4a4d54;border-left:0;padding:8px;display:flex;flex-direction:column;gap:6px}
.acts button{width:100%;margin:0!important;text-align:left;font-size:13px}
.acts .mute{font-size:12px}
.tabs{display:flex;border-bottom:1px solid #34363b}.tabs span{flex:1;text-align:center;padding:5px;font-size:13px;color:#9b9ea5;border-bottom:2px solid transparent}.tabs span.on{color:#fff;border-bottom-color:var(--g-accent)}
.pnote{padding:5px 12px;font-size:13px;color:#cfd2d8;border-bottom:1px solid #2b2d31;cursor:pointer}
.pnote textarea{width:100%;height:50px;font-size:13px;margin:0}
.sbar .tr{display:flex}.sbar .tr u{display:block;height:100%;text-decoration:none}.sbar .tr u.up{background:#6fcf97}.sbar .tr u.dn{background:#e07a7a}
.sbar b.up{color:#6fcf97}.sbar b.dn{color:#e07a7a}
.frm{display:flex;gap:10px;align-items:center;padding:8px 12px;border-top:1px solid #2b2d31;background:rgba(255,255,255,.03)}
.frm .pi{width:34px;height:34px;border-radius:50%;background:#35566f;border:1px solid var(--g-accent);overflow:hidden;flex:none}.frm .pi img{width:100%;height:100%}
.frm b{display:block;font-size:14px;color:#fff}.frm span{font-size:12px;color:#9b9ea5;line-height:1.2;display:block}
.prow{flex-wrap:wrap}.prow .pd{flex-basis:100%;font-size:12px;color:#9b9ea5;padding-left:38px;margin-top:-2px}
.prow .alt div{cursor:pointer}.prow .alt div:hover{opacity:1;border-color:#fff}
.mrow{display:flex;gap:4px;padding:6px 12px 8px;border-top:1px solid #2b2d31}.mrow div{width:28px;height:28px;background:#2a2c30;border:1px solid #4a4d54;overflow:hidden}.mrow img{width:100%;height:100%;display:block}
.rst{padding:2px 12px 6px;font-size:12px;color:var(--g-accent);cursor:pointer}
/* loadouts tab */
.ltab{display:flex;gap:16px;align-items:flex-start}
.lsidec{width:200px;display:flex;flex-direction:column;gap:6px;flex:none}
.lside{display:flex;align-items:center;gap:8px;height:50px;padding:0 12px;background:linear-gradient(90deg,var(--cc,#3a3d43),rgba(0,0,0,0) 90%) center/cover;border:1px solid var(--g-line);cursor:pointer;opacity:.6;text-shadow:0 1px 3px #000}
.lside.em{background-size:cover;background-position:left center}
.lside.on{opacity:1;border-color:var(--g-accent)}.lside b{text-transform:none;letter-spacing:0;font-size:15px}.lside span{margin-left:auto;font-size:18px;color:#f5dc7a}
.lmain{flex:1;min-width:0}
.lslots{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.lpanel{margin-bottom:12px}
.lhead{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.lhead>div:first-child{flex:1;min-width:180px}
.lhead h3{margin:0;font-size:20px;letter-spacing:1px}
.lbtns{display:flex;gap:6px;flex-wrap:wrap}
.lgrp{font-size:11px;letter-spacing:0;text-transform:none;color:#8b8f97;margin:8px 0 4px}
.ap{display:inline-block;width:34px;height:34px;border-radius:50%;background:#1c1e22;border:2px solid #3a3d43;overflow:hidden;flex:none}.ap img{width:100%;height:100%;display:block}.ap.big{border-radius:4px;width:40px;height:40px}.ap.empty{opacity:.35;border-style:dashed}
.arow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}
#apm{position:fixed;left:0;right:0;bottom:0;height:64vh;z-index:80;background:#14161a;border-top:1px solid #4a4d54;display:flex;flex-direction:column;color:#e6e7ea;box-shadow:0 -8px 30px rgba(0,0,0,.6)}
#apm .aph{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;font-size:14px;letter-spacing:0;text-transform:none}#apm button{border-radius:3px;border:1px solid #3a3d43;color:#cfd2d8;background:#23262b;padding:4px 10px;cursor:pointer}#apm button.b{background:var(--g-accent2,#3a6ea5);color:var(--g-on-accent,#fff)}
#apm .apq{padding:0 14px 8px}#apm .apq input{width:100%;background:#0e1013;border:1px solid #3a3d43;border-radius:3px;padding:7px 10px;color:#fff}
#apm .apt{padding:6px 14px;font-weight:700;letter-spacing:0;text-transform:none;font-size:13px;border-top:1px solid #2b2d31}
#apm .apg{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;padding:10px 14px;align-content:start}
#apm .apc{border:1px solid #2d3139;padding:10px;cursor:pointer;opacity:.55;display:grid;grid-template-columns:46px 1fr;gap:2px 10px}#apm .apc:hover{opacity:.85}#apm .apc.on{opacity:1;border-color:#d9502f}
#apm .apc .ap{grid-row:span 2;width:44px;height:44px}#apm .apc b{color:#fff;font-size:14px}#apm .apc .d{font-size:12px;color:#aab0ba;line-height:1.3}
#apm .apb{display:flex;align-items:center;gap:10px;padding:8px 14px;border-top:1px solid #2b2d31;background:#0e1013}#apm .apb .arow{margin:0}
#apm .apg.aprows{display:block}#apm .aptr{display:grid;grid-template-columns:30px 1fr;gap:8px;padding:10px 0;border-bottom:1px solid #1fd3e033}#apm .aptr:last-child{border-bottom:0}#apm .aptd{color:#9aa3ad;font-size:9px;letter-spacing:1px;align-self:center;text-align:right;border-right:3px solid #8a8f98;padding-right:6px;min-height:44px;display:flex;align-items:center;justify-content:flex-end}#apm .aptg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.amn{display:inline-flex;align-items:center;gap:6px;margin:0 12px 6px 0;font-size:12px;color:#cfd2d8}
.artg{display:flex;flex-direction:column;gap:4px;margin:4px 0}.art{display:flex;gap:4px}.am{width:38px;height:38px;border-radius:50%;padding:3px;background:#1d2026;border:2px solid #2d3139;opacity:.55;cursor:pointer}.am img{width:100%;height:100%;border-radius:50%;display:block}.am.on{opacity:1;border-color:#9aa4b2}.am.pick{opacity:1;border-color:var(--g-acc,#e8b84a);box-shadow:0 0 6px var(--g-acc,#e8b84a)}
.ltiles{display:flex;gap:4px;flex-wrap:wrap}
.led{border-top:1px solid var(--g-line);padding:8px 0;margin-bottom:8px}
.lpk.ic{grid-template-columns:repeat(auto-fill,minmax(42px,1fr));max-height:230px;overflow:auto}
.lpk.ic .ic{height:42px}.lpk.ic .ic img{width:34px;height:34px}
.lpk .sw{height:30px}
@media (max-width:900px){.ltab{flex-direction:column}.lsidec{width:100%;flex-direction:row}.lside{flex:1}}
/* settings page */
#gtkeys .kyl.off{opacity:.45;pointer-events:none}
:root header #gtpfn .gtav img{display:block!important}
#gtcrop{position:fixed;inset:0;z-index:9800;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
#gtcrop.wide .gcm{width:min(620px,100%)}#gtcrop.wide canvas{aspect-ratio:16/9}#gtcrop .gcn{display:flex;align-items:center;gap:10px;margin:12px 4px 0;font-size:13px;color:var(--mute,#9aa0a8)}#gtcrop .gcn input{flex:1;min-width:0;padding:7px 10px;border-radius:7px;border:1px solid var(--g-line,#33363c);background:rgba(0,0,0,.3);color:#fff;font:inherit}
.bgs .bgo{position:relative}.bgs .bgact{position:absolute;top:4px;right:4px;display:flex;gap:4px;opacity:0;transition:opacity .12s}.bgs .bgo:hover .bgact,.bgs .bgo:focus-within .bgact{opacity:1}@media (hover:none){.bgs .bgact{opacity:1}}.bgs .bgact button{width:24px;height:24px;padding:0!important;display:grid;place-items:center;border-radius:50%!important;border:0!important;background:rgba(0,0,0,.72)!important;color:#fff!important;font-size:14px;line-height:1;cursor:pointer}.bgs .bgdel:hover{background:#c0392b!important}.bgs .bgren:hover{background:#2f6fd6!important}.bgup{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:-2px 0 12px}.bgup .bgupb{display:inline-flex;align-items:center;gap:8px;padding:8px 14px!important}.bgup .mute{font-size:12.5px}.bgup .pfam{flex-basis:100%;margin:2px 0 0}.bgrm{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px}.bgrm button{font-size:12.5px;padding:4px 10px!important}
#gtcrop.ask .gcm{width:min(400px,100%)}#gtcrop .gca{margin:0 2px 12px;color:var(--mute,#aab1bc);font-size:14px;line-height:1.45}#gtcrop .gci{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:8px;border:1px solid var(--g-line,#33363c);background:rgba(0,0,0,.3);color:#fff;font:inherit;margin-bottom:4px}#gtcrop .gcd{background:#c0392b!important;border-color:#c0392b!important;color:#fff!important}
#gtcrop .gcm{width:min(380px,100%);background:var(--g-solid,#16181d);border:1px solid var(--g-line,#33363c);border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,.6);padding:16px 18px 16px}
#gtcrop .gch{display:flex;align-items:center;margin-bottom:12px}#gtcrop .gch b{font-size:17px;color:#fff;flex:1}
#gtcrop .gcx{background:none!important;border:0!important;color:#cfd5de!important;font-size:24px!important;line-height:1;padding:0 4px!important;cursor:pointer}
#gtcrop .gcs{border-radius:10px;overflow:hidden;background:#0d0f13}#gtcrop canvas{display:block;width:100%;aspect-ratio:1;cursor:grab;touch-action:none;outline:none}#gtcrop canvas.dr{cursor:grabbing}#gtcrop canvas:focus-visible{box-shadow:inset 0 0 0 2px var(--g-accent,#7ab8e8)}
#gtcrop .gcz{display:flex;align-items:center;gap:10px;margin:14px 4px 4px}#gtcrop .gcz input{flex:1;accent-color:var(--g-accent,#7ab8e8)}#gtcrop .gcz svg{width:20px;height:20px;flex:none;fill:none;stroke:#cfd5de;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#gtcrop .gcz svg.sm{width:15px;height:15px}
#gtcrop .gcr{margin-left:8px;width:34px;height:34px;padding:0!important;display:grid;place-items:center;background:transparent!important;border:1px solid var(--g-line,#3a3d43)!important;border-radius:8px!important;cursor:pointer}#gtcrop .gcr:hover{border-color:var(--g-accent,#7ab8e8)!important}
#gtcrop .gcb{display:flex;align-items:center;gap:8px;margin-top:14px}#gtcrop .gcb span{flex:1}#gtcrop .gcrs{background:none!important;border:0!important;color:var(--g-accent,#7ab8e8)!important;padding:6px 2px!important;font-weight:600;cursor:pointer;letter-spacing:0!important;text-transform:none!important}
.pfdots{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;height:1em}.pfdots i{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
#settings .card{max-width:760px;margin-left:auto;margin-right:auto}#settings .acl{display:flex;flex-direction:column;gap:6px;margin:10px 0}#settings .pfrows{display:flex;flex-direction:column;gap:2px;margin:6px 0 8px;border:1px solid var(--g-line,#2b2e33);border-radius:12px;overflow:hidden}#settings .pfrow{display:flex;align-items:center;gap:10px;padding:9px 12px;background:rgba(255,255,255,.025)}#settings .pfrow+.pfrow{border-top:1px solid var(--g-line,#2b2e33)}#settings .pfk{width:110px;flex:none;color:var(--mut,#9aa3b2);font-size:13px}#settings .pfv{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#settings .pfv small{display:block;white-space:normal;line-height:1.35;margin-top:4px}#settings .pflg{letter-spacing:.08em;font-variant-numeric:tabular-nums}.pfeye{display:inline-flex!important;align-items:center;justify-content:center;width:34px;min-width:34px;padding:0!important}.pfeye[aria-pressed="true"]{color:var(--g-accent,#7ab8e8)!important}.pfmask:not(.show){-webkit-text-security:disc;text-security:disc}
#gtpfn{order:8;flex:none;position:relative;display:inline-flex;align-items:center;gap:7px;max-width:220px;height:34px;margin:0 6px 0 auto;padding:0 10px 0 3px!important;border-radius:999px!important;border:1px solid var(--g-line,#33363c)!important;background:rgba(255,255,255,.04)!important;color:#e8ecf2!important;font-size:13px;font-weight:700;letter-spacing:0!important;text-transform:none!important;cursor:pointer}header.gtbar:has(#gtbeta) #gtpfn{margin-left:8px}#gtpfn[hidden]{display:none}#gtpfn:hover,#gtpfn[aria-expanded="true"]{border-color:var(--g-accent,#7ab8e8)!important}#gtpfn.out{padding-right:8px!important}.gtav{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;flex:none;overflow:hidden;font-size:12px;font-weight:800;color:var(--g-on-accent,#0d1015);background:var(--g-accent,#7ab8e8)}.gtav img{width:100%;height:100%;object-fit:cover;display:block}.gtav.out{background:rgba(255,255,255,.08);color:#cfd5de}.gtav svg{width:16px!important;height:16px!important;opacity:1!important}.gtav.big{width:40px;height:40px;font-size:17px}.gtav.big svg{width:22px!important;height:22px!important}.gtav.pfavb{width:44px;height:44px;font-size:18px;margin-right:10px;vertical-align:middle}#gtpfn>svg{width:12px!important;height:12px!important;flex:none;opacity:.7}#gtpfn .gtpft{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gtpfn.gtdot::after{content:"";position:absolute;top:1px;left:23px;width:9px;height:9px;border-radius:50%;background:var(--g-accent,#7ab8e8);box-shadow:0 0 0 2px var(--g-panel,#1a1c20)}header.gtbar nav button.gtset{display:none!important}header.gtbar #gtbeta{order:7!important;margin-left:auto!important}#gtdl{display:none!important}
#gtpfm{position:fixed;z-index:9700;min-width:220px;padding:6px;border-radius:14px;border:1px solid var(--g-line,#33363c);background:var(--g-solid,#16181d);box-shadow:0 18px 40px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:2px}#gtpfm .gtpfh{padding:8px 10px 8px;border-bottom:1px solid var(--g-line,#2b2e33);margin-bottom:4px}#gtpfm .gtpfh b{display:block;color:#fff;font-size:14px}#gtpfm .gtpfh small{color:var(--mut,#9aa3b2);font-size:12px}#gtpfm button{display:block;width:100%;text-align:left;padding:9px 10px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:#dfe4ea!important;font-size:13.5px;font-weight:600;letter-spacing:0!important;text-transform:none!important;cursor:pointer}#gtpfm button:hover,#gtpfm button:focus-visible{background:rgba(255,255,255,.07)!important;outline:none}#gtpfm .gtpfh{display:flex;align-items:center;gap:10px}#gtpfm .gtpfh>div{min-width:0}#gtpfm .gtpfh b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gtpfm{max-width:min(300px,calc(100vw - 16px))}#gtpfm button{display:flex!important;align-items:center;gap:10px}#gtpfm button svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.8}#gtpfm button span{flex:1}#gtpfm button[data-pfm=signout]{color:#ffb4ae!important}#gtpfm .gtpfb{font-style:normal;font-size:11px;font-weight:800;color:var(--g-on-accent,#111);background:var(--g-accent,#7ab8e8);border-radius:9px;padding:1px 7px}
.gtpfsw{font-style:normal;font-size:11px;font-weight:800;color:#aeb4bd;background:rgba(255,255,255,.1);border-radius:9px;padding:1px 8px}.gtpfsw.on{color:var(--g-on-accent,#111);background:var(--g-accent,#7ab8e8)}#gthfab{position:fixed;right:14px;bottom:14px;z-index:44;width:36px;height:34px;display:flex;align-items:center;justify-content:center;background:#1d2026;color:var(--g-accent,#e6e7ea);border:1px solid #4a4d54;border-radius:18px;padding:0!important;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}#gthfab:hover{border-color:var(--g-accent,#8fb3d9);background:#26324a}body.gtfn #gthfab{right:58px}body.gthf #gtnfab{right:58px}body.gtfn.gthf #gtnfab{right:102px}body.ovl #gthfab{display:none}body:has(#vsheet .dp) #gthfab{visibility:hidden}#gthfab.gtdot::after{content:"";position:absolute;top:-2px;right:-2px;width:10px;height:10px;border-radius:50%;background:var(--g-accent,#7ab8e8);box-shadow:0 0 0 2px #1d2026}@media (max-width:760px){html.gtweb #gthfab{bottom:calc(62px + env(safe-area-inset-bottom,0px));right:64px!important;width:44px;height:44px;border-radius:50%}html.gtweb #gthfab svg{width:20px;height:20px}html.gtweb #gtfnfab{bottom:calc(62px + env(safe-area-inset-bottom,0px))!important;right:64px!important;width:44px!important;height:44px!important;border-radius:50%!important;z-index:44}html.gtweb body.gthf #gtfnfab{right:116px!important}html.gtweb #gtfnfab svg{width:20px;height:20px}}
@media (max-width:560px){#settings .pfrow{flex-wrap:wrap;row-gap:4px}#settings .pfk{width:100%;font-size:12px}}@media (max-width:760px){#gtpfn{max-width:44px;padding:0 3px!important}#gtpfn .gtpft,#gtpfn>svg{display:none}}@media (max-width:560px){html[data-gtab="vault"] #gtpfn{margin-left:6px}html[data-gtab="vault"] header.gtbar #gtbeta{margin-left:6px!important}}
#settings .acr>b{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}#settings .acr>b .acfrom2{display:inline-flex;align-items:center;gap:4px;font-style:normal;font-size:11px;font-weight:600;letter-spacing:.02em;color:#9fc4e8;background:rgba(122,184,232,.1);border:1px solid rgba(122,184,232,.25);padding:2px 8px 2px 6px;border-radius:999px;line-height:1.3}#settings .acr>b .acfrom2 svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2}
#settings .acfrom{display:inline-block;width:max-content;max-width:100%;flex:none;align-self:center;margin:0;font-size:11.5px;color:var(--mut,#9aa3b2);padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.12)}#settings .acr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--g-line,#2b2e33);border-radius:6px;background:rgba(255,255,255,.03)}#settings .acr.on{border-color:var(--g-accent,#7ab8e8)}#settings .acr b{flex:1;min-width:140px;color:#fff}#settings .acr b span{color:#8b8f97;font-weight:400;margin-left:2px}#settings .acr em{font-style:normal;font-size:12px;color:var(--g-accent,#7ab8e8)}#settings .syst{color:#cfd2d8}#settings .acr small{flex-basis:100%;color:#e0b64a;font-size:11.5px}.acswm{position:fixed;inset:0;z-index:100000;background:rgba(8,9,12,.85);display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;letter-spacing:1px}#settings .navtg{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#settings .navtg .chip{opacity:.55}#settings .navtg .chip.on{opacity:1}#settings .navtg .chip:disabled{cursor:default;opacity:.8}
#settings h2{font-size:15px;letter-spacing:0;text-transform:none;color:#cfd2d8;margin:0 0 10px}
.sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.th{border:2px solid var(--g-line);padding:8px;cursor:pointer;background:var(--g-btn);text-align:center;font-size:14px}
.th.on{border-color:var(--g-accent)}
.th i{display:block;height:26px;margin-bottom:6px}
.sr{display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1px solid var(--g-line)}.sr:first-of-type{border-top:0}
.sr label{flex:1;color:#e8e8e8;font-size:15px}.sr input[type=range]{width:200px;margin:0;padding:0}
.sr output{width:48px;text-align:right;color:#9b9ea5}
@media (max-width:560px){.sr:has(#wlurl){flex-wrap:wrap}.sr #wlurl{flex:1 1 100%!important;min-width:0}}
.sr input[type=checkbox]{width:20px;height:20px;margin:0}.sr input[type=color]{width:46px;height:30px;padding:0;margin:0;background:none;border:1px solid #3a3d43}
.toast{position:fixed;right:14px;bottom:14px;z-index:90;background:#1b1c1f;border:1px solid #4a4d54;padding:10px 14px;display:none;gap:10px;align-items:center;font-size:14px;color:#fff}
.toast.on{display:flex}
:root[data-gpower="0"] .vt .pn{display:none}
`;
  document.head.appendChild(st);
  const st2 = document.createElement('style');
  st2.textContent = `
/* roomier layout: more air between items and in the character headers */
.dgrid{grid-template-columns:repeat(var(--n),calc(var(--t)*4.65 + 8px)) minmax(300px,1fr);column-gap:30px;row-gap:6px}
.dc,.dc.v,.xg,.ltiles{gap:calc(var(--t)*.2)}
.inv{gap:calc(var(--t)*.2)}
.dc{padding:4px 0 14px}
.dh{min-height:66px!important;padding:8px 14px!important;gap:10px}
.dh .dn{gap:0}
.dh b{font-size:15px!important;letter-spacing:2px!important}
.dh .dn small{font-size:12px;margin-top:2px}
.dn small.ds{gap:12px!important;font-size:12px!important;margin-top:6px!important;color:#c3c7ce!important}
.dn small.ds b{font-size:12px!important;letter-spacing:0!important;margin-left:2px!important}
.dh .pw{font-size:22px!important}
.dsec{margin:18px 0 6px}
.vt .bk{width:calc(var(--t)*.22);height:calc(var(--t)*.22)}
.dgrid{grid-template-columns:repeat(var(--n),calc(var(--t)*4.9 + 10px)) minmax(300px,1fr)}
.dn small.ds{flex-wrap:nowrap;gap:7px!important;font-size:10.5px!important}.dn small.ds b{font-size:10.5px!important}
.dh:has(.dn){align-items:flex-start!important}.dh:has(.dn) .pw{margin-top:2px}.dh:has(.dn) .dn{flex:1}
/* item pop-up, laid out like DIM */
#vsheet .pop{width:min(400px,100%)}
#vsheet .pop>*{flex:none}
.phead{align-items:center!important;padding:12px 14px!important}
.phead h2{font-size:17px!important}
.phead .phi{display:flex;gap:6px;align-items:center;margin-left:auto;margin-right:8px}
.phead .phi img{width:22px!important;height:22px!important;border:0!important;filter:drop-shadow(0 0 1px rgba(0,0,0,.6))}
.phead .phi img.phb{filter:brightness(0) invert(1) drop-shadow(0 0 1px rgba(0,0,0,.6))}
.phead.Exotic .phi img.phb{filter:brightness(0) drop-shadow(0 0 1px rgba(255,255,255,.4))}
.phead .pw{margin-left:0!important}
.sbs{padding:10px 16px 8px!important}
.sbar{margin:3px 0!important;gap:10px!important;grid-template-columns:112px 30px 1fr!important}
.sbar .tr{height:8px!important;display:flex!important;padding:0!important;gap:0!important;border:0!important;opacity:1!important;align-items:stretch!important}
.frm{padding:12px 16px!important;gap:12px!important}
.prows{padding:6px 0;border-top:1px solid #2b2d31}
.prow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;min-height:46px;border-bottom:1px solid rgba(255,255,255,.04)}
.prow .psel{display:flex;align-items:center;gap:12px;cursor:pointer;min-width:0}
.prow .psel b{font-size:15px;color:#fff;font-weight:500}
.prow .palt{display:flex;gap:8px;align-items:center}
.prow .palt .pc{width:30px;height:30px;opacity:.6}
.prow .pc{width:38px;height:38px;flex:none}
.prow.open{align-items:flex-start;background:rgba(255,255,255,.03)}
.prow .popts{display:flex;flex-direction:column;gap:8px;flex:none}
.prow .pinfo{flex:1;min-width:0;cursor:pointer;color:#cfd2d8;font-size:13px;line-height:1.4}
.prow .pinfo b{display:inline;color:#fff;font-size:15px;font-weight:600}
.prow .pinfo small{color:#9b9ea5}
.prow .pinfo .pds{display:block;margin-top:4px}
.prow .pinfo .pbn{color:#9b9ea5;margin-top:6px}
.pc.sel:not(.eqp){border-color:#fff;opacity:1}
.mrow{padding:10px 14px!important;gap:8px!important}
.pbtns{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 14px 12px;border-top:1px solid #2b2d31}
.pbtns .pbtn{display:inline-flex;align-items:center;gap:6px;padding:7px 12px!important;font-size:13px;border-radius:3px;text-transform:none;letter-spacing:0}
.pbtns .pbtn svg{width:15px;height:15px}
.pbtns .pnoap{font-size:12px}
.rst{padding:4px 14px 8px!important}
.ptags{padding:8px 14px!important;gap:6px!important}
.pnote{padding:10px 16px!important}
`;
  document.head.appendChild(st2);
  const stp = document.createElement('style');
  stp.textContent = `
/* item tile, laid out like DIM: season icon top-left with the tier diamonds below it, lock and tag bottom-right, champion + element + power in the footer */
.vt .bk{display:none!important}
.vt .tp{top:0;bottom:calc(var(--t)*.27);width:calc(var(--t)*.2);gap:calc(var(--t)*.03);padding-bottom:calc(var(--t)*.045);background:linear-gradient(90deg,rgba(0,0,0,.22),rgba(0,0,0,.1))}
.vt .tp i{width:calc(var(--t)*.1);height:calc(var(--t)*.1);border-radius:0;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);box-shadow:none}
.vt .br{position:absolute;right:calc(var(--t)*.03);bottom:calc(var(--t)*.27 + var(--t)*.03);display:flex;align-items:flex-end;gap:calc(var(--t)*.02);pointer-events:none;z-index:1}
.vt .br .lk{position:static;width:calc(var(--t)*.24);height:calc(var(--t)*.24);display:block}
.vt .br .tg{position:static;background:none;padding:0;font-style:normal;font-weight:700;font-size:calc(var(--t)*.24);line-height:1;text-shadow:0 0 2px #000,0 0 2px #000}
.vt .ft img.bkf{width:calc(var(--t)*.22);height:calc(var(--t)*.22);display:block;filter:brightness(0) invert(1)}
.vt.mw .ft img.bkf,.vt.Exotic .ft img.bkf{filter:brightness(0)}
/* the footer (champion, element, power) used to overflow narrow tiles and cut the champion icon off; keep it all inside */
.vt .ft{gap:calc(var(--t)*.02);padding:0 calc(var(--t)*.04) 0 calc(var(--t)*.03);font-size:calc(var(--t)*.19);letter-spacing:-.04em;overflow:hidden}.vt .ft .wl svg{width:calc(var(--t)*.16);height:calc(var(--t)*.16)}
.vt .tp.cr{background:linear-gradient(90deg,rgba(214,64,56,.5),rgba(214,64,56,.18))}.vt .tp .crf{display:block;flex:none;width:calc(var(--t)*.17);height:calc(var(--t)*.17);color:#ff8a80;filter:drop-shadow(0 0 1px #000)}.vt .tp .crf svg{display:block;width:100%;height:100%}
#vault .dgrid>div{content-visibility:auto;contain-intrinsic-size:auto 120px}
/* content-visibility also clips at the cell's edge: give each cell 6px of drawing room on the sides (pulled back with margins so nothing moves), so tiles at the left/right edge and their hover glow aren't cut off */
#vault .dgrid>div{padding-left:6px;padding-right:6px;margin-left:-6px;margin-right:-6px} /* only the Inventory groups on screen are laid out and drawn: coming back to Inventory went from ~160 ms to ~65 ms */
.vt .fr{position:absolute;top:calc(var(--t)*.03);right:calc(var(--t)*.03);width:calc(var(--t)*.26);height:calc(var(--t)*.26);box-sizing:border-box;padding:calc(var(--t)*.02);background:#fff;border-radius:calc(var(--t)*.045);pointer-events:none;z-index:1}.vt .fr img{display:block;width:100%;height:100%;object-fit:contain;filter:grayscale(1) invert(1) contrast(2.2)}
.vt .ft .elv{display:block;flex:none;width:calc(var(--t)*.16);height:calc(var(--t)*.16)}.vt .ft .elv svg{display:block;width:100%;height:100%;color:inherit}
.vt.mw .ft .elv[style],.vt.Exotic .ft .elv[style]{filter:drop-shadow(0 0 1px rgba(0,0,0,.85))}
.vt .ft img.bkf,.vt .ft img.el{width:calc(var(--t)*.16);height:calc(var(--t)*.16);flex:none;object-fit:contain}
.vt .ft .pn{flex:none;white-space:nowrap}
.vt .ft .lf{flex:none}
/* item pop-up: compact card that sits next to the tile, like DIM */
#vsheet{position:fixed;inset:0;z-index:60;background:none;display:block;padding:0;pointer-events:none}
#vsheet .dp{position:fixed;display:flex;align-items:flex-start;pointer-events:auto;font-size:12px;line-height:1.35;color:#d6d8dc;filter:drop-shadow(0 6px 16px rgba(0,0,0,.7))}
.dpm{width:262px;background:#1b1c1f;border:1px solid #4a4d54;overflow:auto;overflow-x:hidden}
.dph{padding:7px 10px 6px;background:#3b3d42;color:#fff}
.dph.Exotic{background:#ceae33;color:#111}.dph.Legendary{background:#522f65}.dph.Rare{background:#5076a3}.dph.Uncommon{background:#366c4c}.dph.Common,.dph.Basic{background:#c3bcb4;color:#111}
.dph .r1{display:flex;align-items:center;gap:6px}
.dph h2{margin:0;border:0;padding:0;font-size:14px;letter-spacing:0;text-transform:none;color:inherit;line-height:1.15;flex:1;min-width:0;overflow-wrap:anywhere;font-weight:700}
.dph .el img{width:16px;height:16px;display:block}
.dph .pw{font-size:20px;font-weight:600;line-height:1;color:inherit}
.dph .r2{display:flex;align-items:center;gap:6px;font-size:11px;margin-top:2px;opacity:.9}
.dph .r2 .wh{margin-left:auto;opacity:.75}
.dph .phb{width:14px;height:14px;filter:brightness(0) invert(1)}.dph.Exotic .phb,.dph.Common .phb,.dph.Basic .phb{filter:brightness(0)}
.dpt{display:flex;gap:14px;padding:0 10px;border-bottom:1px solid #34363b}
.dpt span{padding:5px 0 4px;font-size:11px;letter-spacing:0;text-transform:none;color:#9b9ea5;cursor:pointer;border-bottom:2px solid transparent}
.dpt span.on{color:#fff;border-bottom-color:#fff}
.dpn{padding:4px 10px;font-size:11px;color:#9b9ea5;cursor:pointer;border-bottom:1px solid #2b2d31}.dpn textarea{width:100%;height:44px;font-size:12px;margin:0}
.dpw{border:1px solid;border-radius:3px;padding:4px 8px;margin:6px 10px;font-size:11px}
.dpss{padding:6px 10px 4px}
.dpsb{display:grid;grid-template-columns:92px 24px 1fr;gap:6px;align-items:center;margin:1px 0;font-size:11px;line-height:1.3;color:#c3c7ce}
.dpsb>span:first-child{text-align:right}.dpsb b{color:#fff;font-weight:600;text-align:right}
.dpsb .dpbar{height:6px;background:#34363b;display:flex;align-items:stretch}.dpsb .dpbar i{display:block;height:100%;background:#f1f1f1}.dpsb .dpbar u{display:block;height:100%;text-decoration:none}.dpsb .dpbar u.up{background:#6fcf97}.dpsb .dpbar u.dn{background:#e07a7a}
.dpsb b.up{color:#6fcf97}.dpsb b.dn{color:#e07a7a}
.dpsb.cust{margin-top:3px;border-top:1px solid #2b2d31;padding-top:3px}.dpsb.cust i{font-style:normal;color:#8b8f97;font-size:10px}
.dpfr{display:flex;gap:8px;align-items:center;padding:6px 10px;border-top:1px solid #2b2d31;background:rgba(255,255,255,.03)}
.dpfr .dpi0{width:24px;height:24px;border-radius:50%;background:#35566f;border:1px solid var(--g-accent,#7ab8e8);overflow:hidden;flex:none}.dpfr .dpi0 img{width:100%;height:100%;display:block}
.dpfr b{display:block;font-size:12px;color:#fff;font-weight:600}.dpfr span{display:block;font-size:11px;color:#9b9ea5;line-height:1.25}
.dpp{border-top:1px solid #2b2d31;padding:2px 0}
.dpr{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px 8px;padding:5px 12px}
.dpr.open{background:rgba(255,255,255,.03)}
.dpr .cur{display:flex;align-items:center;gap:7px;min-width:0;cursor:pointer;flex:1 1 110px}
.dpr .cur b{font-size:13.5px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dpr .alt{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;margin-left:auto}
.dpc{position:relative;width:30px;height:30px;border-radius:50%;background:#1c1e22;border:2px solid #3a3d43;cursor:pointer;opacity:.75;flex:none;box-sizing:border-box}
.dpc>img{width:100%;height:100%;display:block;border-radius:50%}
.dpc:hover{opacity:1;border-color:#fff}
.dpsk{min-height:330px;padding:10px 12px;display:flex;flex-direction:column;gap:9px}.dpsk i,.dpsk b{display:block;height:12px;border-radius:3px;background:linear-gradient(90deg,rgba(255,255,255,.05),rgba(255,255,255,.11),rgba(255,255,255,.05));background-size:200% 100%;animation:dpsk 1.1s linear infinite}.dpsk i:nth-child(odd){width:82%}.dpsk b{height:30px;margin-top:6px}@keyframes dpsk{to{background-position:-200% 0}}
.dpc.eqp{background:#46799f;border-color:#8cb4d6;opacity:1}
.dpc.sel:not(.eqp){border-color:#fff;opacity:1}
.dpc .pwb{position:absolute;right:-4px;bottom:-4px;width:15px;height:15px;border-radius:50%;background:#2e7d32;color:#fff;display:flex;align-items:center;justify-content:center;border:1px solid #111;pointer-events:none}.dpc .pwb svg{width:8px;height:8px}
.dpi{padding:5px 12px 9px 50px;font-size:12.5px;line-height:1.45;color:#cfd2d8;cursor:pointer;background:rgba(255,255,255,.03)}
.dpi b{color:#fff;font-size:13.5px}.dpi small{color:#9b9ea5}.dpi .pds{display:block;margin-top:2px}.dpi .pbn{color:#9b9ea5;margin-top:3px}
.dpmr{display:flex;flex-wrap:wrap;gap:4px;padding:6px 10px;border-top:1px solid #2b2d31}.dpmr .dmod{cursor:pointer;transition:border-color .12s}.dpmr .dmod:hover,.dpmr .dmod.open{border-color:#fff!important}.mpk{margin:2px 10px 8px;border:1px solid #3a3d43;background:rgba(0,0,0,.35);max-height:300px;overflow:auto}.mph{display:flex;gap:8px;align-items:baseline;padding:7px 9px;border-bottom:1px solid #2b2d31;position:sticky;top:0;background:#15171b;z-index:1}.mph .mute{font-size:11.5px}.mpw{padding:9px;font-size:12.5px;color:#aab}.mpl{display:flex;flex-direction:column}.mpo{display:flex;gap:9px;padding:7px 9px;border-bottom:1px solid #22252a;cursor:pointer;align-items:flex-start}.mpo:hover{background:rgba(255,255,255,.06)}.mpo.on{background:rgba(70,121,159,.25);cursor:default}.mpo.off{cursor:default}.mpo.miss .mpi{opacity:.45;filter:grayscale(1)}.mpi{width:30px;height:30px;flex:none;background:#2a2c30;border:1px solid #4a4d54}.mpi img{width:100%;height:100%;display:block}.mpo b{display:block;font-size:13px}.mpo em{font-style:normal;font-size:11px;color:#8cb4d6;margin-left:6px}.mpo em.no{color:#c99}.mpo small{display:block;font-size:11.5px;color:#9aa1ab;line-height:1.35;margin-top:2px}.mpo small.how{color:#e0c56a}.dpc .cpct{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);font-style:normal;font-size:9.5px;line-height:1;color:#9aa1ab;white-space:nowrap;pointer-events:none}.dpc .cpct.hi{color:#e5c653}.dpr .alt,.dpr .cur{padding-bottom:9px}.cpl{font-size:11.5px;color:#e5c653;margin-bottom:3px}.cmb{font-size:12px;color:#9aa1ab;padding:2px 10px 6px}.cmb b{color:#e6e7ea;font-weight:600}.pfa{border:1px solid var(--g-line,#2b2d31);border-radius:8px;padding:10px 12px;margin:10px 0;background:rgba(255,255,255,.02)}.pfah{display:flex;gap:10px;align-items:baseline;margin-bottom:4px}.pfaon{color:#6fcf8a;font-size:12px}.pfaf{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.pfaf input{flex:1 1 180px;min-width:0}.pfam{font-size:13px;color:#e0c56a;margin:6px 0}.pfae{color:#e07a6a}.pfan{font-size:12px}.dpmr div{width:26px;height:26px;background:#2a2c30;border:1px solid #4a4d54;overflow:hidden}.dpmr img{width:100%;height:100%;display:block}
.dpbt{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px 10px 8px;border-top:1px solid #2b2d31}
.dpbt .pbtn{display:inline-flex;align-items:center;gap:5px;padding:4px 9px!important;font-size:11px!important;border-radius:3px;text-transform:none!important;letter-spacing:0!important}.dpbt .pbtn svg{width:13px;height:13px}
.dpbt .pnoap{font-size:11px}
.dpm .rst{padding:2px 10px 4px;font-size:11px;color:var(--g-accent,#7ab8e8);cursor:pointer}
.dpm .pmsg{margin:6px 10px;font-size:11px;color:#9ecb9e}.dpm .pmsg.bad{color:#ef8a8a}
.dpmu{margin:0;padding:8px 10px;font-size:11px;color:#8b8f97}
.dpd{margin:0;padding:8px 10px 4px;font-size:12px;color:#d6d8dc;line-height:1.4}
.dpfl{margin:0;padding:2px 10px 6px;font-size:11px;font-style:italic;color:#9b9ea5;line-height:1.4}
.dpkv{padding:4px 10px 8px;border-top:1px solid #2b2d31;margin-top:4px}.dpkv div{display:flex;justify-content:space-between;gap:8px;font-size:11px;padding:1px 0}.dpkv span{color:#8b8f97}.dpkv b{color:#e6e7ea;font-weight:500;text-align:right}
.dpq{padding:4px 0 6px}.dpq h4{margin:6px 10px 3px;font-size:10px;letter-spacing:0;text-transform:none;color:#7d8088;font-weight:600}
.dpin{padding:6px 10px 2px}.dpin .dpie{display:flex;gap:9px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}.dpin .dpie:last-child{border-bottom:0}
.dpin .dpie img{width:28px;height:28px;border-radius:50%;flex:none;background:#24262c}.dpin .dpie>div{min-width:0;flex:1}
.dpin .dpie b{display:block;font-size:13px;color:#fff}.dpin .dpie em{display:block;font-style:normal;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#8d919a;margin:1px 0 3px}
.dpin .dpie p{margin:2px 0;font-size:12px;line-height:1.4;color:#b9bcc4}.dpin .dpie .ci{margin-top:5px;padding-left:9px;border-left:2px solid #4a90c2}.dpin .dpie .ci p{color:#d7dbe2}.dpin .dpie .ci b{display:inline;color:#fff}
.dpin .dpie .ci small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7fb6e6;margin-bottom:2px}
.dpin>h4{margin:4px 0 2px;font-size:10px;color:#7d8088;font-weight:600}
.dptr{display:flex;gap:8px;align-items:center;padding:3px 10px;cursor:pointer}.dptr:hover{background:rgba(255,255,255,.05)}.dptr>img{width:30px;height:30px;border:1px solid #4a4d54;flex:none}.dptr b{color:#fff;font-size:13px}.dptr span{font-size:11px;color:#9b9ea5}.dptr small{display:block;font-size:10px;color:#7d8088;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px}
.dplo{padding:2px 10px;font-size:12px;color:#cfd2d8}
.dpm .pfx{margin:6px 10px}.dpm .pfx .pfb button{padding:3px 8px;font-size:11px;border-radius:3px;text-transform:none;letter-spacing:0}
.dps{width:104px;background:#1b1c1f;border:1px solid #4a4d54;border-left:0;display:flex;flex-direction:column;padding:4px;gap:3px;overflow:auto}
.dps button{display:flex;align-items:center;gap:6px;height:24px;padding:0 6px!important;margin:0!important;width:100%;font:inherit;font-size:11px!important;text-align:left;background:#23262b;border:1px solid #33363c;color:#cfd2d8;border-radius:2px;cursor:pointer;text-transform:none!important;letter-spacing:0!important;box-sizing:border-box}
.dps button:hover{border-color:#8b8f97;color:#fff}.dps button.on{outline:1px solid #fff;outline-offset:-2px}
.dps .ic{width:14px;text-align:center;flex:none;font-size:12px}
.dps h6{margin:5px 0 1px;font-size:9px;letter-spacing:0;text-transform:none;color:#7d8088;font-weight:600}
.dps .dpsr{display:flex;gap:3px}.dps .dpsr button{justify-content:center;flex:1}
.dps .tgs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.dps .dpcl{display:inline-flex;width:15px;height:15px;font-style:normal}.dps .dpcl svg{width:15px;height:15px}.dps .tgs button.tgb{justify-content:center;padding:0!important;width:auto;height:30px;border-radius:6px;color:var(--tc);background:#202227;border-color:#33363c}.dps .tgs button.tgb:hover{border-color:var(--tc);color:var(--tc)}.dps .tgs button.tgb.on{background:var(--tc);border-color:var(--tc);color:#111;outline:0}.dps .tgn{letter-spacing:.5px;text-transform:none;font-size:10px}

/* ===== Interface styles ===== */
.uis{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px}
.uic{border:1px solid var(--g-line,#2b2e33);background:var(--g-btn,#232529);padding:8px;cursor:pointer;border-radius:3px;display:flex;flex-direction:column;gap:2px}
.uic.on{border-color:var(--g-accent)}.uic b{font-size:13px;color:#fff}.uic small{font-size:11px;color:#9b9ea5;line-height:1.3}
.uic i{display:block;height:34px;margin-bottom:4px;border-radius:2px}
.uic.u-cl i{background:linear-gradient(90deg,var(--g-accent) 0 6px,#15171b 6px)}
.uic{position:relative}.uic .uied{position:absolute;top:5px;right:5px;display:flex;gap:4px;opacity:0;transition:opacity .15s;z-index:2}.uic:hover .uied,.uic:focus-within .uied{opacity:1}
.uic .uied button{all:unset;cursor:pointer;width:22px;height:22px;display:grid;place-items:center;border-radius:6px;background:rgba(10,12,16,.82);border:1px solid var(--g-line,#2b2e33);color:#e8eaed;font-size:12px;line-height:1}
.uic .uied button:hover{border-color:var(--g-accent,#e8b84a);color:var(--g-accent,#e8b84a)}.uic .uied button[data-cld]:hover{border-color:#c0392b;color:#ff8a7a}.uic .uied button:focus-visible{outline:2px solid var(--g-accent,#e8b84a)}
.uic.uinew{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:10px;border-radius:8px;border:1px dashed var(--g-line,#3a3d43);color:var(--mute,#9aa1ab);text-align:center;min-height:100%}
.uic.uinew span{font-size:26px;line-height:1;color:var(--g-accent,#e8b84a)}.uic.uinew b{color:#e8eaed;font-size:13px}.uic.uinew small{font-size:11px}.uic.uinew:hover,.uic.uinew:focus-visible{border-color:var(--g-accent,#e8b84a);color:#fff}
.uic[draggable=true]{cursor:pointer}.uic.dragging{opacity:.35}.uic.over{outline:2px dashed var(--g-accent,#e8b84a);outline-offset:2px}
.clpk>span{display:block;font-size:12px;color:var(--mute,#9aa1ab);margin-bottom:6px}.clpk{margin:10px 0}
.clchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.clch{display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;border-radius:999px;background:color-mix(in srgb,var(--g-accent,#e8b84a) 18%,transparent);color:#fff;font-size:13px;font-weight:600}
.clch button{all:unset;cursor:pointer;width:18px;height:18px;display:grid;place-items:center;border-radius:50%;color:#d8d8d8}.clch button:hover{background:rgba(0,0,0,.3);color:#fff}
#clfs{width:100%;box-sizing:border-box;margin:0 0 6px!important}
.clpl{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto}
.clpo{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;border:1px solid var(--g-line,#2b2e33);background:rgba(255,255,255,.03)}
.clpo b{flex:1;color:#fff;font-size:13.5px}.clpo i{font-style:normal;font-size:11px;color:var(--mute,#9aa1ab);border:1px solid var(--g-line,#3a3d43);border-radius:999px;padding:1px 7px}.clpo span{font-size:12px;color:var(--g-accent,#e8b84a);font-weight:700}
.clpo:hover,.clpo:focus-visible{border-color:var(--g-accent,#e8b84a);background:color-mix(in srgb,var(--g-accent,#e8b84a) 8%,transparent)}
.clmod{position:fixed;inset:0;z-index:9600;background:rgba(4,6,10,.62);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px}
.clmod .clbox{width:min(480px,100%);margin:0;background:var(--g-solid,#161a20);box-shadow:0 18px 50px rgba(0,0,0,.6);border-radius:14px;padding:16px 18px}
.clbox .clbh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.clbox .clbh b{flex:1;font-size:15px;color:#fff}.clmsg{margin:8px 0 0}
:root[data-uin="cl"] body,:root[data-uin="cl"] button,:root[data-uin="cl"] input,:root[data-uin="cl"] select,:root[data-uin="cl"] textarea{font-family:var(--b-font)!important}
:root[data-gfh][data-uin] header.gtbar,:root[data-gfh][data-uin] header.gtbar :is(button,input,a,span,b,div,small),:root[data-gfh][data-uin] header.gtbar nav#nav button[data-t]:not(.gtset),:root[data-gfh][data-uin] header.gtbar nav#nav #gtmore,:root[data-gfh][data-uin] #gtw-tabs button,:root[data-gfh][data-uin] #gtw-tabs [data-t],:root[data-gfh][data-uin] #gtmp .gi b{font-family:var(--h-font)!important}
.cladm{margin:4px 0 12px;padding:10px 12px;border:1px solid var(--g-line,#2b2e33);border-radius:8px;background:rgba(0,0,0,.18)}
.cladm .clr{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--g-line,#2b2e33)}.cladm .clr>div{flex:1;min-width:0}.cladm .clr b{display:block;color:#fff;font-size:13px}.cladm .clr small{color:#9b9ea5;font-size:11.5px}
.cladm .clr span{display:flex;gap:6px;flex:none}.cladm .cldel:hover{border-color:#c0392b!important;color:#ff8a7a!important}
.cladm .clf{display:grid;gap:8px;margin-top:8px}.cladm .clf label{display:grid;gap:3px;font-size:12px;color:#c8ccd3}.cladm .clf input[type=text]{width:100%;box-sizing:border-box}
.cladm .clf label.clrl{display:flex;align-items:center;gap:8px}.cladm .clf p{margin:2px 0}
@media (max-width:640px){.uis{grid-template-columns:repeat(2,1fr)}.cladm .clr{flex-wrap:wrap}}
.uic.u-pf i{background:linear-gradient(90deg,#1b1c1f 0 30%,#2b4a6b 30% 34%,#1b1c1f 34%),#1b1c1f}
.uic.u-d2 i{background:linear-gradient(180deg,rgba(255,255,255,.08),transparent),radial-gradient(circle at 50% 0,#3a4656,#0b0e13 75%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.uic.u-dim i{background:linear-gradient(90deg,#1e222a 0 70%,#d56520 70% 74%,#1e222a 74%)}


/* --- Pathfinder: soft, rounded and glowing (its own look) --- */
:root[data-ui="pf"] .vt{border-radius:7px;border-color:transparent}
:root[data-ui="pf"] .vt>img:first-child{border-radius:6px}
:root[data-ui="pf"] .vt:hover{box-shadow:0 0 0 2px var(--g-accent),0 0 14px color-mix(in srgb,var(--g-accent) 55%,transparent)}
:root[data-ui="pf"] .cht{border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.35)}
:root[data-ui="pf"] .chm{border-radius:10px}
:root[data-ui="pf"] .card,:root[data-ui="pf"] section.gdark .card{border-radius:12px!important;box-shadow:0 6px 24px rgba(0,0,0,.28)!important}
:root[data-ui="pf"] header.gtbar nav button{border-radius:999px!important;height:34px!important;margin:7px 2px!important;letter-spacing:1.5px!important}
:root[data-ui="pf"] header.gtbar nav button.on{box-shadow:none!important;background:color-mix(in srgb,var(--g-accent) 22%,transparent)!important;color:#fff!important}
:root[data-ui="pf"] header.gtbar nav button:hover{background:rgba(255,255,255,.07)!important}
:root[data-ui="pf"] .dsec:not(.tg)::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--g-accent);box-shadow:0 0 8px var(--g-accent);flex:none}
:root[data-ui="pf"] section.gdark button,:root[data-ui="pf"] #vault button.g,:root[data-ui="pf"] #vault button.b{border-radius:999px!important}
:root[data-ui="pf"] .dpm{border-radius:12px 0 0 12px;box-shadow:0 12px 40px rgba(0,0,0,.6)}
:root[data-ui="pf"] .dps{border-radius:0 12px 12px 0}
:root[data-ui="pf"] .dph{border-radius:11px 0 0 0}
:root[data-ui="pf"] .dps button{border-radius:8px!important}
:root[data-ui="pf"] .pms{opacity:.8}

/* --- In-game: a few layout changes on top of the frosted look --- */
:root[data-ui="d2"] header.gtbar{justify-content:center!important}
:root[data-ui="d2"] header.gtbar nav button{height:52px!important;padding:0 18px!important}
:root[data-ui="d2"] .cht{height:60px!important;padding:0 14px!important;background-size:cover!important}
:root[data-ui="d2"] .chnm b{font-size:17px;letter-spacing:0;text-transform:none;font-weight:600}
:root[data-ui="d2"] .chp{font-size:26px;font-weight:400;color:#f0c84a;letter-spacing:.02em}
:root[data-ui="d2"] .dc,:root[data-ui="d2"] .xg{gap:calc(var(--t)*.16)!important}
:root[data-ui="d2"] .dsec{margin-top:24px!important}
:root[data-ui="d2"] .dph{border-top:2px solid rgba(255,255,255,.65)}
:root[data-ui="d2"] .dph h2{text-transform:none;font-weight:600;font-size:19px}
:root[data-ui="d2"] .dpsb .dpbar{height:10px!important;background:rgba(255,255,255,.12)!important}
:root[data-ui="d2"] .pms{clip-path:none;border-radius:0;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}

/* --- DIM: flat, tight and compact --- */
:root[data-ui="dim"] header.gtbar{background:#000!important;height:44px!important}
:root[data-ui="dim"] header.gtbar nav button{height:44px!important;padding:0 12px!important}
:root[data-ui="dim"] .vt{border-color:transparent}
:root[data-ui="dim"] .dc,:root[data-ui="dim"] .xg{gap:calc(var(--t)*.08)!important}
:root[data-ui="dim"] .dgrid{column-gap:14px!important}
:root[data-ui="dim"] .dsec{margin:10px 0 4px!important;padding:4px 6px;background:rgba(255,255,255,.06)}
:root[data-ui="dim"] .dsec:not(.tg)::before{content:"▾";font-size:12px;color:#aaa}
:root[data-ui="dim"] .cht{height:42px!important}
:root[data-ui="dim"] .chp{color:#fff!important;font-size:19px}
:root[data-ui="dim"] .chnm b{font-size:16px}
:root[data-ui="dim"] .dph{border-radius:0}
/* --- DIM: Destiny Item Manager's own dark theme --- */
:root[data-ui="dim"]{--g-bg:#1e222a!important;--g-panel:rgba(0,0,0,.4)!important;--g-solid:#161a20!important;--g-col:transparent!important;--g-line:#2f343d!important;--g-deep:#333!important;--g-btn:rgba(255,255,255,.1)!important;--g-accent:#d56520!important;--g-accent2:#d56520!important;--g-layers:none!important}
:root[data-ui="dim"] body{font-family:'Open Sans',Helvetica,Arial,sans-serif!important;background:#1e222a!important}
:root[data-ui="dim"] body::before{display:none!important}
:root[data-ui="dim"] header.gtbar{background:#1e222a!important;backdrop-filter:none!important;border-bottom:1px solid #000!important}
:root[data-ui="dim"] header.gtbar nav button{text-transform:none!important;letter-spacing:0!important;font-size:14px!important;font-weight:600!important;color:#bbb!important}
:root[data-ui="dim"] header.gtbar nav button.on,:root[data-ui="dim"] header.gtbar nav button:hover{color:#fff!important}
:root[data-ui="dim"] header.gtbar nav button.on{box-shadow:inset 0 -2px 0 #d56520!important;background:none!important}
:root[data-ui="dim"] .dsec{text-transform:none;letter-spacing:0;font-size:14px;font-weight:600;color:#efefef}
:root[data-ui="dim"] .card,:root[data-ui="dim"] section.gdark .card{border-radius:0!important;backdrop-filter:none!important;border-color:transparent!important;background:rgba(0,0,0,.4)!important}
:root[data-ui="dim"] section.gdark button,:root[data-ui="dim"] #vault button.g,:root[data-ui="dim"] #vault button.b,:root[data-ui="dim"] button.g,:root[data-ui="dim"] button.b{border-radius:0!important;border:0!important;background:rgba(255,255,255,.1)!important;color:#efefef!important;text-transform:none!important;letter-spacing:0!important}
:root[data-ui="dim"] section.gdark button:hover,:root[data-ui="dim"] button.g:hover,:root[data-ui="dim"] button.b:hover{background:#d56520!important;color:#fff!important}
:root[data-ui="dim"] section.gdark input:not([type=checkbox]):not([type=range]):not([type=color]),:root[data-ui="dim"] section.gdark select,:root[data-ui="dim"] section.gdark textarea{background:#333!important;border:1px solid transparent!important;border-radius:0!important}
:root[data-ui="dim"] .dpm{background:#0d0f14!important;border-color:#222!important}
:root[data-ui="dim"] .dps{background:#161616!important;border-color:#222!important}
:root[data-ui="dim"] .dps button{background:rgba(255,255,255,.08)!important;border:0!important;border-radius:0!important}
:root[data-ui="dim"] .cht{border-radius:0!important}

/* --- In-game: Destiny 2 menus (frosted panels, thin white frames, square buttons, wide uppercase labels) --- */
:root[data-ui="d2"]{--g-panel:rgba(10,13,18,.58)!important;--g-col:rgba(255,255,255,.03)!important;--g-line:rgba(255,255,255,.16)!important;--g-btn:rgba(255,255,255,.05)!important;--g-deep:rgba(0,0,0,.45)!important;--gold:#f0c84a}
:root[data-ui="d2"] body{font-family:'Barlow','Helvetica Neue',Arial,sans-serif!important;letter-spacing:.015em}
:root[data-ui="d2"]:not([data-gx="1"]) body{background:radial-gradient(1400px 800px at 50% -15%,#33404f 0%,#141a22 45%,#07090c 100%) fixed!important}
:root[data-ui="d2"] header.gtbar{background:linear-gradient(180deg,rgba(0,0,0,.65),rgba(0,0,0,.35))!important;border-bottom:1px solid rgba(255,255,255,.12)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
:root[data-ui="d2"] header.gtbar nav button{text-transform:none!important;letter-spacing:0!important;font-weight:500!important;font-size:12.5px!important;color:rgba(255,255,255,.62)!important}
:root[data-ui="d2"] header.gtbar nav button.on,:root[data-ui="d2"] header.gtbar nav button:hover{color:#fff!important}
:root[data-ui="d2"] header.gtbar nav button.on{box-shadow:inset 0 -2px 0 #fff!important;background:rgba(255,255,255,.06)!important}
:root[data-ui="d2"] .dsec{text-transform:none;letter-spacing:0;font-weight:500;font-size:12px;color:rgba(255,255,255,.78)}
:root[data-ui="d2"] .dsec::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.35),rgba(255,255,255,0))}
:root[data-ui="d2"] .card,:root[data-ui="d2"] section.gdark .card{border-radius:0!important;background:rgba(10,13,18,.58)!important;border:1px solid rgba(255,255,255,.14)!important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
:root[data-ui="d2"] section.gdark h2,:root[data-ui="d2"] .card h2{text-transform:none;letter-spacing:0;font-weight:500}
:root[data-ui="d2"] section.gdark button,:root[data-ui="d2"] #vault button.g,:root[data-ui="d2"] #vault button.b,:root[data-ui="d2"] button.g,:root[data-ui="d2"] button.b{border-radius:0!important;border:1px solid rgba(255,255,255,.4)!important;background:rgba(255,255,255,.04)!important;color:#f2f2f2!important;text-transform:none;letter-spacing:0}
:root[data-ui="d2"] section.gdark button:hover,:root[data-ui="d2"] button.g:hover,:root[data-ui="d2"] button.b:hover,:root[data-ui="d2"] #vault button.g:hover{background:#f2f2f2!important;color:#111!important;border-color:#fff!important}
:root[data-ui="d2"] section.gdark input:not([type=checkbox]):not([type=range]):not([type=color]),:root[data-ui="d2"] section.gdark select,:root[data-ui="d2"] section.gdark textarea{border-radius:0!important;background:rgba(0,0,0,.45)!important;border:1px solid rgba(255,255,255,.25)!important}
:root[data-ui="d2"] .vt{outline:1px solid rgba(255,255,255,.22);outline-offset:-1px}
:root[data-ui="d2"] .vt:hover{outline:2px solid #fff;outline-offset:0}
:root[data-ui="d2"] .cht{border-radius:0!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
:root[data-ui="d2"] .dpm{background:rgba(9,11,15,.86)!important;border:1px solid rgba(255,255,255,.22)!important;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
:root[data-ui="d2"] .dps{background:rgba(9,11,15,.86)!important;border:1px solid rgba(255,255,255,.22)!important}
:root[data-ui="d2"] .dps button{border-radius:0!important;border:1px solid rgba(255,255,255,.3)!important;background:transparent!important;text-transform:none;letter-spacing:0}
:root[data-ui="d2"] .dps button:hover{background:#f2f2f2!important;color:#111!important}
:root[data-ui="d2"] .dph h2{letter-spacing:.08em}
:root[data-ui="d2"] .dpt{background:transparent!important;border-bottom:1px solid rgba(255,255,255,.18)!important}
:root[data-ui="d2"] .chip,:root[data-ui="d2"] .tgs button,:root[data-ui="d2"] .dpsr button{text-transform:none!important;letter-spacing:0!important}
:root[data-ui="d2"] .dpt span{text-transform:none;letter-spacing:0;font-size:11px}

/* ---- item pop-up: DIM look ---- */
.dpm{width:296px;background:#0c0d10;border:1px solid #5a5d65}
.dph{padding:8px 10px 7px}
.dph h2{font-size:17px;letter-spacing:.3px;font-weight:700}
.dph .pw{font-size:18px;font-weight:500}
.dph .r2{font-size:12px;opacity:.85}
.dpt{gap:0;padding:0;background:#000;border-bottom:1px solid #26282d}
.dpt span{flex:1;text-align:center;font-size:12px;letter-spacing:0;text-transform:none;color:#fff;padding:8px 0 6px;border-bottom:2px solid transparent;opacity:.75}
.dpt span.on{opacity:1;border-bottom-color:#fff}
.dpn{padding:7px 10px;font-size:12px;font-weight:700;color:#fff;border-bottom:0}
.dpss{padding:4px 10px 6px}
.dpsb{grid-template-columns:78px 30px 14px 1fr;gap:5px;margin:2px 0;font-size:12px;color:#fff;align-items:center}
.dpsb>span:first-child{text-align:right;color:#e3e5e8}
.dpsb.pri>span:first-child,.dpsb.pri>b{font-weight:800}
.dpsb b{font-weight:500;text-align:right}
.dpsb>i{display:block;width:14px;height:14px;font-style:normal}
.dpsb .dpsi{width:12px;height:12px;margin:0;vertical-align:top;display:block;opacity:.9}
.dpsb .dpbar{height:14px;background:#2c2e33}
.dpsb .dpbar i{background:#fff}.dpsb .dpbar i.mb{background:#4aa3c9}.dpsb .dpbar i.mwb{background:#e8a53a}.dpsb .dpbar i.tnb{background:#c0392b}.dpsb.tneg b{color:#e05a4a!important}.dpsb.tneg span{color:#e05a4a}.dpsb .tni{font-style:normal;color:#9fd3ff;margin-right:3px;font-size:11px}.dpmr.dpall{padding:8px 10px;gap:6px;border-top:1px solid #2b2d31}.dpmr.dpall div{width:34px;height:34px}.dpmr.dpall div.cos1{border-color:#6a5a8a}
.dpsb.tot{border-top:0;margin-top:4px;padding-top:0}
.dpsb.tot>b{text-decoration:underline;text-underline-offset:3px}
.dpsb.tot .tbd{font-size:12px;color:#fff;white-space:nowrap}.dpsb.tot .tbd u{text-decoration:none}.dpsb.tot .bl{color:#4aa3c9}.dpsb.tot .or{color:#e8a53a}
.dpen{display:block;margin:8px 10px 6px;padding:0}
.dpen b{display:block;font-size:12px;font-weight:700;margin-bottom:3px;color:#fff}
.dpen div{display:flex;gap:2px}
.dpen i{flex:1;height:11px;border:1px solid #fff;background:none;transform:none;border-radius:0}
.dpen i.u{background:#fff;border-color:#fff}
.dpar{display:flex;align-items:center;gap:10px;margin:10px 10px 8px;padding:0;color:#9a9ea6}
.dpar .dpi0{width:32px;height:32px;flex:none}.dpar .dpi0 img{width:32px;height:32px;filter:brightness(0) invert(1)}
.dpar b{font-size:13px;font-weight:500;color:#fff}
.dpar span{font-size:12px;color:#8d9199}
.dpset{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 10px}
.dpill{display:flex;align-items:center;gap:6px;background:#23262c;padding:6px 7px;font-size:11px;color:#fff;min-width:0;cursor:default}
.dpill .dpi0{width:20px;height:20px;border-radius:50%;background:#35566f;border:1px solid #8cb4d6;flex:none;overflow:hidden}.dpill .dpi0 img{width:100%;height:100%;display:block}
.dpill b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph5{margin:8px 10px 3px;font-size:11px;letter-spacing:0;text-transform:none;color:#c8cbd0;font-weight:500}
.dpmr{gap:5px;padding:2px 10px 4px;border-top:0}
.dpmr div{width:32px;height:32px;background:#16181c;border:1px solid #6a6d75}
.dpmr div.tun{border-color:#e8a53a}
.dpmr.cos div{border-color:#6f4f8a}
.dps .dpe{margin:2px 0;font-size:10px;color:#8b8f97;line-height:1.3}
.dps .stq{display:flex;gap:3px}.dps .stq input{width:100%;min-width:0;height:24px;margin:0;padding:0 4px;font-size:11px;background:#0e1013;border:1px solid #33363c;color:#fff;box-sizing:border-box}.dps .stq button{width:auto}
.dp.sc .dps{width:40px}.dp.sc .dps .lbl,.dp.sc .dps h6,.dp.sc .dps .dpe,.dp.sc .dps .stq{display:none}.dp.sc .dps .tgs{grid-template-columns:1fr}.dp.sc .dps .dpsr{flex-direction:column}.dp.sc .dps button{justify-content:center;padding:0!important}.dp.sc .dps .ic{width:auto;font-size:11px;font-weight:700}.dp.sc .dps hr{display:block;width:100%;border:0;border-top:1px solid #33363c;margin:3px 0}.dps hr{display:none}
@media (max-width:639px){.dpm{width:min(262px,calc(100vw - 110px))}}
`;
  document.head.appendChild(stp);
  const st3 = document.createElement('style');
  st3.textContent = `
/* inventory width, vault grouping, vault header */
.inv{grid-template-columns:repeat(var(--iw,3),var(--t))}
.dgrid{grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1.9) + 10px)) minmax(240px,1fr)}
.dgrid.under{grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1.9) + 10px))}
.dgrid.under .dc.v,.dgrid.under .ch.vlt{grid-column:1/-1}
.dc.v.under{padding-top:0}
.dh.vlt{flex-direction:column;align-items:stretch!important;justify-content:center;gap:5px!important;background:linear-gradient(90deg,#2b2e34,rgba(0,0,0,0) 92%)}
.dh.vlt .vtp{display:flex;align-items:center;gap:8px;min-width:0}
.dh.vlt .vtp .pw{margin-left:auto!important}
.dh.vlt .vcur{padding:0;gap:1px 14px;font-size:11.5px;color:#cfd2d8;text-shadow:none}
.dh.vlt .vcur img{width:14px;height:14px}
.dc.v.grouped{display:block}
/* each character cell stretches to the height of its row (set by the tall vault cell), so the empty space under a character's items is a drop zone too */
.dgrid>.dc{align-self:stretch}
.vg{margin:0 0 12px}.vg:last-child{margin-bottom:0}
.vgl{display:flex;align-items:center;gap:8px;margin:0 0 5px;font-size:11px;letter-spacing:0;text-transform:none;color:#9da1a8}
.vgl::after{content:"";flex:1;height:1px;background:var(--g-line)}
.vgt{display:flex;flex-wrap:wrap;gap:calc(var(--t)*.2)}
/* settings page */
#settings{--t:var(--gt-t,44px)}
:root[data-gsec="settings"] main{max-width:none!important;padding:14px 16px 40px!important}
#settings.on{max-width:min(1760px,100%)!important;width:100%;box-sizing:border-box;margin:0 auto;padding-left:clamp(0px,2vw,40px);padding-right:clamp(0px,2vw,40px);padding-bottom:48px}body:has(#gtmumini) #settings.on{padding-bottom:84px}#settings .card{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}#settings .sxtabs{margin-top:10px;border-top:1px solid var(--g-line,#2b2e33);padding-top:8px}#settings .fxsub{margin-top:14px;border-top:1px solid var(--g-line,#2b2e33);padding-top:10px}
#settings .scols{display:flex;gap:16px;align-items:flex-start}#settings .scol{flex:1 1 0;min-width:0}
#settings .sg{grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:6px}#settings .sg.wlps{grid-template-columns:repeat(auto-fill,minmax(170px,1fr))}#settings .th{padding:6px 6px 7px;font-size:12.5px}#settings .th i{height:20px;margin-bottom:5px}
#settings .uis{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}
#settings .setgrid{display:contents}.adml{display:flex;flex-direction:column;margin:4px 0 10px}.admlog{display:flex;gap:4px 14px;padding:6px 0;border-bottom:1px solid var(--g-line,#2b2e33);font-size:13px;flex-wrap:wrap}.admlog small{flex:none;width:150px;color:var(--mute,#9aa1ab)}.admlog span{flex:1 1 260px;min-width:0}#settings .admrf{margin:2px 0 8px;flex-wrap:wrap}#settings .admseg.admrf button.on{background:color-mix(in srgb,var(--g-accent,#e8b84a) 20%,transparent);color:var(--g-accent,#e8b84a)}.admswg{margin:12px 0 0;color:var(--mute,#9aa1ab);font-size:12px;font-weight:700}#settings .admseg{display:inline-flex;flex:none;border:1px solid var(--g-line,#2b2e33);border-radius:9px;overflow:hidden}#settings .admseg button{margin:0;border:0;border-radius:0;background:transparent;color:var(--mute,#9aa1ab);padding:6px 11px;font-size:13px;box-shadow:none}#settings .admseg button+button{border-left:1px solid var(--g-line,#2b2e33)}#settings .admseg button:hover{color:var(--text,#e8ecf2)}#settings .admseg button.on{background:rgba(71,194,122,.16);color:#bdf0d0}#settings .admseg button.on.dev{background:color-mix(in srgb,var(--g-accent,#e8b84a) 20%,transparent);color:var(--g-accent,#e8b84a)}#settings .admseg button.on.off{background:rgba(239,100,97,.16);color:#ffb9b7}.admr{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--g-line,#2b2e33);flex-wrap:wrap}.admn{min-width:0;flex:1 1 220px}.admn b{display:block}.admn small{color:var(--mute,#9aa1ab);font-size:12px}.admn input{width:100%;margin-top:4px;box-sizing:border-box}.admc{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.admren{flex:1 1 100%;padding-top:4px}#settings .spane .card.son~.card.son{margin-top:14px}.admtag.own{background:var(--g-accent,#7ab8e8)!important;color:var(--g-on-accent,#111)!important}.admkey{display:block;word-break:break-all;user-select:all;font-size:13px}
.hb.r-owner{--rc:#f2b441}.hb.r-founder{--rc:#35e3cf}.hb.r-dev{--rc:#5fd38a}.hb.r-tester{--rc:#b49cf5}.hb.r-manta{--rc:#35e3cf}.admsec{margin:18px 0 0;padding:14px 0 0;border-top:1px solid var(--g-line,#2b2e33)}#settings .admsec h3.admh{display:flex;align-items:baseline;gap:10px;margin:0 0 6px;font-size:15px;font-weight:800;letter-spacing:0;text-transform:none;color:var(--text,#e8ecf2)}#settings .admh small{font-size:12.5px;font-weight:600;color:var(--mute,#9aa1ab)}.admsec>.adml:last-child{margin-bottom:0}.admrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 2px}#settings .admrow select{width:auto!important;flex:0 1 auto;min-width:0}.admfoot{margin:18px 0 0;padding-top:14px;border-top:1px solid var(--g-line,#2b2e33)}.admseg{flex-wrap:wrap;max-width:100%}.admseg button.on.tester{background:rgba(180,156,245,.16);color:#d3c6fb}.admseg button.on.dev{background:rgba(95,211,138,.16);color:#a8ecc1}.admseg button.on.founder{background:rgba(53,227,207,.14);color:#8ff2e6}.admseg button.on.owner{background:rgba(242,180,65,.18);color:#f6cc79}.hacct{margin:0 0 10px;padding:10px 12px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:rgba(255,255,255,.03);font-size:13px;color:#c9cdd4;line-height:1.5}.hacct button{margin:6px 0 0;display:block}@media (max-width:640px){.admseg{display:grid;grid-template-columns:repeat(3,1fr);width:100%}.admseg button+button{border-left:0}.admseg button{border-top:1px solid var(--g-line,#2b2e33)}.admseg.admrf{display:inline-flex;width:auto}}.hown{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.04em;background:var(--rc,var(--g-accent,#7ab8e8));color:#111;vertical-align:1px}.hb.own{border-color:var(--rc,var(--g-accent,#7ab8e8))!important;background:color-mix(in srgb,var(--rc,var(--g-accent,#7ab8e8)) 12%,transparent)!important}.fbk{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#settings .fbk .chip{padding:5px 14px!important;border-radius:999px!important;border:1px solid var(--g-line,#3a3d43)!important;background:transparent!important;color:#cfd3da!important;font-weight:600}#settings .fbk .chip.on{background:var(--g-accent,#7ab8e8)!important;border-color:var(--g-accent,#7ab8e8)!important;color:var(--g-on-accent,#111)!important}#fbmsg{width:100%;box-sizing:border-box;min-height:120px;resize:vertical;font:inherit;line-height:1.5}.fbr{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:8px}.fbr #fbcon{flex:1 1 260px;min-width:0}.fbc{display:flex!important;gap:8px;align-items:center;cursor:pointer;white-space:nowrap;width:auto!important;margin:0!important;font-size:13.5px}.fbc input{width:16px!important;height:16px;margin:0!important}.fbb{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.fbn{font-size:13.5px;color:#8fd19e}.fbn.bad{color:#ff8a8a}
.hnote{font-size:13.5px;color:#8fd19e;margin:6px 0}.hnote.bad{color:#ff8a8a}.hsm{font-size:12.5px;margin-top:10px}
.hlist{display:flex;flex-direction:column;border:1px solid var(--g-line,#2b2e33);border-radius:10px;overflow:hidden;margin-top:6px}.hlist>p{padding:12px 14px;margin:0}
.hrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"k f s" "k m s";column-gap:12px;align-items:center;padding:10px 14px;border-top:1px solid var(--g-line,#2b2e33);cursor:pointer}.hrow:first-child{border-top:0}.hrow:hover{background:rgba(255,255,255,.04)}.hrow:focus-visible{outline:2px solid var(--g-accent,#7ab8e8);outline-offset:-2px}
.hrow .hk{grid-area:k;font-size:11.5px;font-weight:700;letter-spacing:.04em;color:#cfd3da;background:rgba(255,255,255,.07);border-radius:6px;padding:3px 8px}.hrow .hf{grid-area:f;color:#e9ebef;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hrow small{grid-area:m;color:#9aa1ab;font-size:12px}.hrow .hst{grid-area:s}
.hrow.new .hf{font-weight:700;color:#fff}.hrow.new .hst{background:var(--g-accent,#7ab8e8);color:var(--g-on-accent,#111);border-color:transparent}
.hst{font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;border:1px solid transparent;white-space:nowrap}.hst.w{color:#f0c36a;background:rgba(240,164,58,.12);border-color:rgba(240,164,58,.3)}.hst.a{color:#7fd8a0;background:rgba(71,194,122,.12);border-color:rgba(71,194,122,.3)}.hst.c{color:#aab0b9;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}
.hth{border:1px solid var(--g-line,#2b2e33);border-radius:12px;padding:14px;background:rgba(0,0,0,.18)}.hthh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.hthh b{color:#fff;font-size:15px}.hthh small{color:#9aa1ab;margin-left:auto}
.hmsgs{display:flex;flex-direction:column;gap:10px;max-height:420px;overflow:auto;padding:2px 2px 10px}
.hb{max-width:85%;align-self:flex-start;background:rgba(255,255,255,.06);border:1px solid var(--g-line,#2b2e33);border-radius:14px 14px 14px 4px;padding:9px 13px;color:#e9ebef;word-break:break-word;line-height:1.5}.hb small{display:block;color:#9aa1ab;font-size:11.5px;margin-bottom:3px}
.hb.team{align-self:flex-end;background:color-mix(in srgb,var(--g-accent,#7ab8e8) 16%,transparent);border-color:color-mix(in srgb,var(--g-accent,#7ab8e8) 40%,transparent);border-radius:14px 14px 4px 14px}
#hmsg,#hreply,#dreply{width:100%;box-sizing:border-box;resize:vertical;font:inherit;line-height:1.5;margin-top:8px}#hmsg{min-height:120px}
#gtnewver{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:90;display:flex;gap:12px;align-items:center;padding:10px 12px 10px 16px;border-radius:12px;background:var(--g-panel,#1a1c20);border:1px solid var(--g-accent,#7ab8e8);box-shadow:0 10px 30px rgba(0,0,0,.5);color:#fff;font-size:14px;white-space:nowrap}#gtnewver button{background:var(--g-accent,#7ab8e8);color:var(--g-on-accent,#111);border:0;border-radius:8px;padding:6px 14px;font-weight:700;cursor:pointer}
#gtmaint{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--gt-bar-h,56px) + 10px);z-index:80;display:flex;gap:12px;align-items:center;max-width:min(860px,calc(100vw - 24px));padding:10px 10px 10px 14px;border-radius:12px;background:#2a1717;border:1px solid #7a3b38;box-shadow:0 10px 30px rgba(0,0,0,.45);color:#f3dede;font-size:13.5px}
#vro{margin:6px 0;padding:8px 12px;border-radius:10px;border:1px solid #7a3b38;background:rgba(122,59,56,.18);color:#f3dede;font-size:13px;line-height:1.5}#vro b{color:#fff}#vro button{margin-left:8px;padding:3px 10px!important;font-size:12px!important}
#gtann{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--gt-bar-h,56px) + 10px);z-index:81;display:flex;gap:12px;align-items:center;max-width:min(860px,calc(100vw - 24px));padding:10px 10px 10px 14px;border-radius:12px;background:#15202c;border:1px solid color-mix(in srgb,var(--g-accent,#7ab8e8) 55%,#2b2e33);box-shadow:0 10px 30px rgba(0,0,0,.45);color:#e3ebf3;font-size:13.5px}
#gtann.warn{background:#2a2312;border-color:#8a6a24;color:#f3e7c9}
#gtann .gai{flex:none;width:22px;height:22px;border-radius:50%;background:var(--g-accent,#7ab8e8);color:#111;font-weight:800;display:grid;place-items:center;font-style:italic}#gtann.warn .gai{background:#e8b84a;font-style:normal}
#gtann .gat{flex:1;min-width:0;line-height:1.45;white-space:pre-wrap;word-break:break-word}#gtann .gat b{color:#fff}
#gtann button{flex:none;background:none!important;border:0!important;color:inherit!important;font-size:20px;cursor:pointer;padding:0 6px!important;line-height:1}
body.gtann #gtmaint{top:calc(var(--gt-bar-h,56px) + 74px)}
.sx.hntf{margin:6px 0 0}
.hnotes{margin:10px 0 4px;padding:8px 10px;border:1px dashed color-mix(in srgb,var(--g-accent,#e8b84a) 55%,#3a3d43);border-radius:10px;background:rgba(255,255,255,.02)}.hnotes .hn{font-size:13px;padding:5px 0;border-top:1px solid var(--g-line,#2b2e33);white-space:pre-wrap;word-break:break-word}.hnotes .hn:first-of-type{border-top:0}.hnotes .hn small{display:block;color:var(--mute,#9aa1ab);font-size:11.5px}.hnotes .hnt{font-size:12px;font-weight:700;color:var(--g-accent,#e8b84a)}
.hhere{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 6px;font-size:12.5px;color:#dfe4ea}.hhere:empty{display:none}.hhp{display:inline-flex;align-items:center;gap:6px}.hhp i{width:8px;height:8px;border-radius:50%;background:#5fd38a;box-shadow:0 0 0 3px rgba(95,211,138,.18)}.hhp.ty i{background:var(--g-accent,#7ab8e8);box-shadow:0 0 0 3px var(--g-accent-soft,rgba(122,184,232,.2));animation:hhp 1s ease-in-out infinite alternate}@keyframes hhp{to{opacity:.35}}@media (prefers-reduced-motion:reduce){.hhp.ty i{animation:none}}.hslow{color:var(--mute,#9aa1ab);font-size:12px}
.hclaim{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mute,#9aa1ab)}.hclaim b{color:var(--g-accent,#e8b84a)}
.hrow .hcl{font-style:normal;font-size:11px;color:var(--g-accent,#e8b84a);margin-left:6px}
.admuse{margin:0 0 10px}.admuseh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:2px 0 6px}.admuseh b{font-size:14px}.admref{margin-left:auto;padding:3px 12px;font-size:12.5px}.admut{overflow-x:auto}.admut table{border-collapse:collapse;font-size:13px;min-width:520px}.admut th,.admut td{padding:5px 14px 5px 0;text-align:right;white-space:nowrap;border-bottom:1px solid rgba(255,255,255,.07)}.admut th:first-child{text-align:left;font-weight:500}.admut thead th{font-size:11.5px;letter-spacing:.5px;color:var(--mute,#9aa1ab);font-weight:600}.admut tr.tod th,.admut tr.tod td{color:var(--text,#fff)}.admut tr.tod{background:rgba(255,255,255,.03)}.admrem{display:flex;align-items:center;gap:7px;margin:8px 0 0;font-size:13px;color:var(--mute,#9aa1ab);cursor:pointer}.admrem input{accent-color:var(--accent,#f0be46)}.admusel{margin:2px 0;font-size:12.5px}.admusel b{color:var(--text,#e8ecf2)}.admch{display:grid;grid-template-columns:auto 1fr;grid-template-rows:56px auto;column-gap:6px;max-width:420px;margin:8px 0 4px}.admchy{display:flex;flex-direction:column;justify-content:space-between;font-size:10.5px;color:var(--mute,#9aa1ab);text-align:right;line-height:1}.admchb{display:flex;align-items:flex-end;gap:3px;height:56px;border-bottom:1px solid rgba(255,255,255,.12);padding:0 1px}.admchb i{flex:1 1 0;max-width:10px;background:var(--accent,#f0be46);opacity:.55;border-radius:2px 2px 0 0;transition:opacity .15s}.admchb i:hover{opacity:1}.admchb i.z{background:rgba(255,255,255,.14);opacity:1}.admchb i.t{opacity:.95;box-shadow:0 0 0 1px rgba(255,255,255,.35)}.admchx{grid-column:2;display:flex;justify-content:space-between;font-size:10.5px;color:var(--mute,#9aa1ab);margin-top:3px}
.admstats{display:flex;flex-wrap:wrap;gap:6px 16px;margin:2px 0 8px;font-size:13px;color:var(--mute,#9aa1ab)}.admstats b{color:var(--text,#e8ecf2);font-size:15px;margin-right:4px}
.admann{padding:8px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--g-accent,#7ab8e8) 45%,#2b2e33);background:rgba(255,255,255,.02);margin:4px 0 8px}.admann.warn{border-color:#8a6a24}.admann p{margin:0 0 4px}.admann small{color:var(--mute,#9aa1ab)}
#settings textarea#admanntext,#settings textarea#dnote{width:100%;box-sizing:border-box;margin:4px 0 6px}
#gtmaint .gmi{flex:none;width:22px;height:22px;border-radius:50%;background:#e0605c;color:#fff;font-weight:800;display:grid;place-items:center}
#gtmaint .gmt{flex:1;min-width:0;line-height:1.45}#gtmaint .gmt b{color:#fff}#gtmaint .gmt span{margin-left:6px;color:#e9caca}
#gtmaint a{flex:none;color:#fff;font-weight:700;border:1px solid #7a3b38;border-radius:8px;padding:5px 10px;text-decoration:none}#gtmaint a:hover{background:rgba(255,255,255,.06)}
#gtmaint button{flex:none;background:none!important;border:0!important;color:#e9caca!important;font-size:20px;cursor:pointer;padding:0 6px!important;line-height:1}
@media (max-width:640px){#gtann{flex-wrap:wrap}#gtmaint{top:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));flex-wrap:wrap}#gtmaint .gmt span{display:block;margin-left:0}}
.hrep{font-size:12.5px;color:#9aa1ab;margin:6px 0}#settings .hrep>summary{font-size:13px!important;font-weight:600!important;padding:6px 10px!important;cursor:pointer}.hrep pre{white-space:pre-wrap;word-break:break-word;background:rgba(0,0,0,.3);border:1px solid var(--g-line,#2b2e33);padding:8px;max-height:220px;overflow:auto;font-size:11.5px}
.hback{font-size:13px!important}
.snb{margin-left:auto;font-style:normal;font-size:11px;font-weight:800;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--g-accent,#7ab8e8);color:var(--g-on-accent,#111);display:inline-flex;align-items:center;justify-content:center}
#nav button.gtdot::after{content:"";position:absolute;top:10px;right:8px;width:8px;height:8px;border-radius:50%;background:var(--g-accent,#7ab8e8);box-shadow:0 0 0 2px var(--g-panel,#1a1c20)}
@media (max-width:560px){.hrow{grid-template-areas:"k s" "f f" "m m";grid-template-columns:auto auto;justify-content:space-between;row-gap:4px}.hb{max-width:95%}}select{color-scheme:dark}select option,select optgroup{background-color:var(--g-panel,#1a1c20)!important;color:#eceef1!important}select option:checked{background-color:var(--g-accent,#7ab8e8)!important;color:#111!important}select option:disabled{color:#7d828b!important}.admren input{width:220px!important;flex:none}.admc select{width:auto}.admtag{padding:2px 10px;border-radius:999px;background:var(--g-accent,#e8b84a);color:#15171b;font-size:12px;font-weight:700}.admdel{color:#ff8a8a!important}.admmsg{margin:8px 0;color:#8fd19e}.admmsg.bad,.admn .bad{color:#ff8a8a}.admcode{margin:10px 0;padding:10px 12px;border:1px dashed var(--g-accent,#e8b84a);border-radius:10px}.admcode code{display:inline-block;font:700 20px/1.2 ui-monospace,Consolas,monospace;letter-spacing:2px;margin:4px 0;user-select:all}.pfars{margin:10px 0 4px;padding:10px 12px;border:1px solid var(--g-line,#2b2e33);border-radius:10px}.pfars p{margin:4px 0 8px}#gtmp{background:var(--g-solid,#15171b)!important;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}#gtmp.open{box-shadow:0 0 0 100vmax rgba(0,0,0,.5),0 14px 36px rgba(0,0,0,.7)!important}#vqs{background:var(--g-solid,#15171b)!important}.sset{display:grid;grid-template-columns:clamp(220px,14vw,268px) minmax(0,1fr);gap:clamp(16px,1.6vw,28px);align-items:start;max-width:none;margin:0 auto}.snav{position:sticky;top:64px;box-sizing:border-box;margin:0;display:flex;flex-direction:column;gap:2px;padding:8px;background:var(--g-solid,#15171b);border:1px solid var(--g-line,#2b2e33);border-radius:12px}#settings .snav .sni{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;margin:0;border-radius:8px;padding:9px 12px;color:#c3c7ce;font-size:13.5px;font-weight:600;line-height:1.2;letter-spacing:0;text-transform:none;cursor:pointer;user-select:none}#settings .snav .sni svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.8}#settings .snav .sni:hover{background:rgba(255,255,255,.06);color:#fff}#settings .snav .sni.on{background:var(--g-accent-soft,rgba(122,184,232,.16));color:#fff;box-shadow:inset 3px 0 0 var(--g-accent,#7ab8e8)}#settings .snav .sni.on svg{opacity:1;color:var(--g-accent,#7ab8e8)}#settings .snav .sni:focus-visible{outline:2px solid var(--g-accent,#7ab8e8);outline-offset:1px}.spane{min-width:0}.spane>.card{display:none!important;margin:0!important}.spane>.card.son{display:block!important}@media (max-width:760px){.sset{grid-template-columns:1fr;gap:10px}.snav{position:static;flex-direction:row;overflow-x:auto;scrollbar-width:none;padding:5px}#settings .snav .sni{width:auto;flex:none;white-space:nowrap;padding:8px 11px}}
#settings .card{max-width:none;margin:0 0 16px;break-inside:avoid;padding:14px 18px}
#settings .card h2{padding-bottom:8px;margin-bottom:4px;border-bottom:1px solid var(--g-line)}
/* saved sets: opened from the button in the top bar */
#vlo summary{display:none}
#vlo[open]{background:var(--g-solid);border:1px solid var(--g-line);padding:6px 12px 10px;margin:0 0 10px}
.pvw{display:flex;gap:calc(var(--t)*.2);justify-content:center;flex-wrap:wrap;padding:12px 8px;margin:8px 0 4px;background:#0e0f11;border:1px solid var(--g-line)}
.sx{display:flex;align-items:center;gap:18px;padding:11px 0;border-top:1px solid var(--g-line)}
.sc h2+.sx,.pvw+.sx,.sg+.sx{border-top:0}
.sx .sxt{flex:1;min-width:0}
.sx .sxt b{display:block;font-weight:600;font-size:14.5px;color:#eceef0}
.sx .sxt small{display:block;margin-top:3px;font-size:12px;line-height:1.45;color:#8d9097}
.sx .sxc{display:flex;align-items:center;gap:10px;flex:none}
.sx.wide{flex-direction:column;align-items:stretch;gap:9px}
.sx.wide .sxc{flex-direction:column;align-items:stretch;gap:6px}
.sx select{width:auto;min-width:170px;margin:0;padding:6px 8px;font-size:14px;background:var(--g-deep,#101113);border:1px solid #3a3d43;color:#e6e7ea;border-radius:3px}
.sx input[type=range]{width:180px;margin:0;padding:0;accent-color:var(--g-accent)}
.sx output{min-width:46px;text-align:right;color:#aab0b8;font-size:13px}
.sx input[type=color]{width:46px;height:30px;padding:0;margin:0;background:none;border:1px solid #3a3d43}
.tgl{position:relative;display:inline-block;width:42px;height:24px;flex:none;cursor:pointer}
.tgl input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}
.tgl i{position:absolute;inset:0;border-radius:12px;background:#3a3d43;transition:background .15s}
.tgl i::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#cfd2d8;transition:transform .15s,background .15s}
.tgl input:checked+i{background:var(--g-accent2,#2b6a9b)}
.tgl input:checked+i::after{transform:translateX(18px);background:var(--g-on-accent,#fff)}
.tgl input:focus-visible+i{outline:2px solid var(--g-accent);outline-offset:2px}
.rad{display:flex;align-items:center;gap:8px;font-size:14px;color:#dfe1e4;cursor:pointer;padding:2px 0}
.rad input{width:16px;height:16px;margin:0;accent-color:var(--g-accent)}
.cord{display:flex;flex-direction:column;gap:4px;margin:4px 0 0 24px}
.cord>div{display:flex;align-items:center;gap:6px;font-size:13px;color:#cfd2d8}.cord span{flex:1}
.cord button{padding:1px 8px!important;font-size:11px}
.sortl{display:flex;flex-direction:column;border:1px solid var(--g-line);background:#0e0f11}
.sri{display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid rgba(255,255,255,.05);cursor:grab;color:#8d9097;font-size:14px}
.sri:last-child{border-bottom:0}
.sri.on{color:#eceef0}
.sri .grip{color:#5f636b;letter-spacing:-3px;font-size:13px;user-select:none}
.sri label{flex:1;display:flex;align-items:center;gap:8px;cursor:pointer}
.sri input{width:16px;height:16px;margin:0;accent-color:var(--g-accent)}
.sri button{padding:0 8px!important;font-size:11px;height:22px}
.navg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:10px 0}
.ntc{position:relative}.ntc label{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:rgba(255,255,255,.025);cursor:pointer;opacity:.45;filter:grayscale(.6);transition:opacity .15s,border-color .15s,background .15s,filter .15s;user-select:none}
.ntc label:hover{opacity:.75}.ntc.on label{opacity:1;filter:none;border-color:color-mix(in srgb,var(--g-accent,#e8b84a) 60%,transparent);background:color-mix(in srgb,var(--g-accent,#e8b84a) 13%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-accent,#e8b84a) 25%,transparent)}
.ntc input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}.ntc:focus-within label{outline:2px solid var(--g-accent,#e8b84a);outline-offset:1px}
.ntc .grip{cursor:grab;color:var(--mute,#9aa1ab);font-size:11px;letter-spacing:-2px}.ntc b{flex:1;min-width:0;font-size:13px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ntc i{font-style:normal;font-size:11px;font-weight:700;color:var(--mute,#9aa1ab)}.ntc.on i{color:var(--g-accent,#e8b84a)}
.ntc.lk label{cursor:grab}.ntc.dragging label{opacity:.3}.ntc.over label{outline:2px dashed var(--g-accent,#e8b84a);outline-offset:1px}.navl .sri button[disabled]{opacity:.28;pointer-events:none}.navl .sri input[disabled]{opacity:.5}
.cstr{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.cstr .chip{padding:2px 7px;font-size:11.5px}.cstr{flex-wrap:nowrap!important}@media (max-width:520px){.cstr{flex-wrap:wrap!important}.cstr b{width:100%}}.cstr b{width:72px;flex:none;font-size:12px;letter-spacing:0;text-transform:none;color:#cfd2d8}
.chip{padding:3px 9px;font-size:12px;border:1px solid #3a3d43;background:var(--g-btn);color:#9da1a8;border-radius:11px;cursor:pointer;font-family:inherit}
.chip.on{background:var(--g-accent2,#2b4a6b);border-color:#8fb3d9;color:var(--g-on-accent,#fff)}
.clr{display:block;margin:8px 0 0;padding:8px 10px;border-left:3px solid #6aa6e0;background:rgba(106,166,224,.07);font-size:13px;line-height:1.5;color:#d3d7dd}
.clr small{display:block;letter-spacing:0;text-transform:none;font-size:10px;color:#8fb3d9;margin-bottom:3px}
.clr p{margin:0 0 4px}
.cust{display:flex;align-items:center;gap:8px;font-size:13px;color:#cfd2d8}.cust b{color:#fff}
`;
  document.head.appendChild(st3);

  const st4 = document.createElement('style');
  st4.textContent = `
/* character headers, vault and postmaster: laid out like DIM */
.dgrid{row-gap:4px}
/* titles in their in-game colours: purple, gold once gilded */
.chnm small.ttl{color:#d9a6ff!important;text-shadow:0 1px 2px rgba(0,0,0,.8)}.chnm small.ttl.gld{color:#f1cc4f!important}
.dgrid>*{min-width:0}
.dgrid.sep{grid-template-columns:auto minmax(240px,1fr)!important}
.dgrid.sep>.dsl{display:grid;grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1.9) + 10px));column-gap:inherit;row-gap:inherit;align-items:start;align-content:start;align-self:start}
.dgrid.sep>.dsr{display:flex;flex-direction:column;align-self:start;min-width:0}
.dgrid.sep .dsl>.dc{align-self:stretch}
.dgrid.sep .dsl>*,.dgrid.sep .dsr>*{min-width:0}
.dgrid.sep .dsr>.dsec{display:flex}
.dgrid.sep .vsl{font-size:12px;color:var(--mute,#9aa1ab);margin:8px 0 3px}
.dgrid.sep .dsr>.dsec+.vsl{margin-top:2px}
.dgrid.sep .dsr>.dc.v{min-height:calc(var(--t) + 6px)!important;height:auto!important}
.dgrid{--ob:rgba(255,255,255,.24);--obg:rgba(255,255,255,.022)}
.dgrid>.obw{grid-column:1/-1;display:grid;grid-template-columns:subgrid;row-gap:inherit;column-gap:inherit;align-items:start;position:relative;isolation:isolate;min-width:0}
#vault .dgrid.obc>:is(.obw,.dsl,.dsr){content-visibility:visible;contain-intrinsic-size:none}
.obw>*{min-width:0}.obw>.dc{align-self:stretch}.dgrid.obc>.dsl{position:relative;isolation:isolate}.dgrid.obc .dsec::after{display:none!important}
#vault .obw>div:not(.obx){content-visibility:auto;contain-intrinsic-size:auto 120px;padding-left:6px;padding-right:6px;margin-left:-6px;margin-right:-6px}
.obx{position:absolute;inset:-8px 6px;display:grid;grid-template-columns:inherit;column-gap:inherit;pointer-events:none;z-index:-1}
.obw>.obx{grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1.9) + 10px)) minmax(240px,1fr)}.obx>i{display:block;margin:0 -11px;border:1px solid var(--ob);border-radius:10px;background:var(--obg)}
.dgrid.obc{padding:8px 12px 0;row-gap:14px}
#vault .dgrid.obc>.dsr{border:1px solid var(--ob);border-radius:10px;background:var(--obg);margin:-8px -11px;padding:8px 11px}
#vault .dgrid.obs .dc{border-radius:8px;padding:7px 6px 8px;box-shadow:inset 0 0 0 1px var(--ob)!important;background:var(--obg)!important;margin-bottom:4px}
#vault .dgrid.obs :is(.dsl,.dsr)>.dc{margin-left:-6px;margin-right:-6px}
#vault .dgrid.obs.obc{--ob:rgba(255,255,255,.19)}
.dgrid.sep.under{grid-template-columns:minmax(0,1fr)!important}.dgrid.sep.under>.dsr{margin-top:14px}.dgrid.sep.phone>.dsl{grid-template-columns:minmax(0,1fr)!important}
/* touch drag (phones and tablets): the bar of places to drop on, and no browser long-press menu or text selection on items */
#vgrid .vt{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
body.vtdrag{overscroll-behavior:none}
#vtdock{position:fixed;left:8px;right:8px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9998;display:flex;gap:6px;padding:6px;border-radius:14px;background:rgba(12,14,18,.96);border:1px solid rgba(255,255,255,.12);box-shadow:0 10px 30px rgba(0,0,0,.55);animation:tdin .16s ease-out}
body:has(#gtw-tabs) #vtdock{bottom:calc(62px + env(safe-area-inset-bottom,0px))}
#vtdock .tdk{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:52px;padding:6px 4px;border-radius:10px;border:2px solid transparent;background:linear-gradient(180deg,color-mix(in srgb,var(--cc,#2a2f38) 55%,transparent),rgba(255,255,255,.03));text-align:center}
#vtdock .tdk.v{--cc:#3b4250}
#vtdock .tdk b{font-size:13px;line-height:1.2}#vtdock .tdk small{font-size:10.5px;color:#aeb4bd}
#vtdock .tdk.on{border-color:var(--g-accent,#e8b84a);transform:translateY(-2px)}
#vtdock .tdk.no{opacity:.38}
@keyframes tdin{from{opacity:0;transform:translateY(12px)}}
.ch{display:flex;flex-direction:column;gap:8px;min-width:0;padding-bottom:6px}
.chb{display:flex;align-items:stretch;gap:3px}
.cht{position:relative;flex:1;min-width:0;height:46px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px 0 9px;background:linear-gradient(90deg,var(--cc,#3a3d43),rgba(0,0,0,0) 92%) left center/cover;border:0;text-shadow:0 1px 3px #000;overflow:hidden}
.cht .chn{position:absolute;left:0;top:0;width:0;height:0;border-style:solid;border-width:9px 9px 0 0;border-color:#e0542c transparent transparent transparent}
.chnm{display:flex;flex-direction:column;min-width:0;line-height:1.05}
.chnm b{font-size:18px;font-weight:600;letter-spacing:.2px;text-transform:none;color:#fff;white-space:nowrap}
.chnm small{display:flex;align-items:center;gap:4px;margin-top:2px;font-size:12px;font-style:italic;color:#ececec;white-space:nowrap}
.chnm small .sl{width:11px;height:11px;color:#f1d98a;flex:none}
.chp{display:inline-flex;align-items:center;gap:3px;font-size:21px;font-weight:500;color:#f3d97a;white-space:nowrap}
.dgrid.phone{grid-template-columns:minmax(0,1fr)!important}.dgrid.phone .dc.v,.dgrid.phone .ch.vlt{grid-column:1/-1}
.phsw{grid-column:1/-1;display:flex;gap:6px;margin:0 0 8px;position:sticky;top:calc(48px + env(safe-area-inset-top,0px));z-index:6;padding:6px 0;background:var(--g-bg,#101216)}
#vault .phsw button{flex:1 1 0!important;width:auto!important;height:auto!important;min-height:48px;display:flex!important;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px!important;border-radius:10px!important;background:linear-gradient(90deg,var(--cc),rgba(0,0,0,.25))!important;border:1px solid rgba(255,255,255,.12)!important;color:#fff!important;text-transform:none!important;letter-spacing:0!important;opacity:.6;min-width:0}
.phsw button b{font-size:14px;font-weight:700;line-height:1.1}.phsw button span{display:inline-flex;align-items:center;gap:3px;color:#f3d97a;font-size:13px}.phsw button span svg{width:11px;height:11px}
#vault .phsw button.on{opacity:1;border-color:var(--g-accent,#7ab8e8)!important;box-shadow:0 0 0 1px var(--g-accent,#7ab8e8)}
.vgrf{margin-left:6px!important}
:root[data-gsec="godrolls"] main > #godrolls{max-width:none!important;margin:0!important;zoom:1!important;padding:12px 16px 28px}#godrolls .gpg{max-width:none;margin:0 0 32px}
#godrolls .gph{position:relative;overflow:hidden;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:22px 24px;border:1px solid var(--g-line,#2b2e33);border-radius:16px;background:radial-gradient(70% 140% at 100% 0,color-mix(in srgb,#f2b441 14%,transparent),transparent 60%),radial-gradient(60% 120% at 0 0,color-mix(in srgb,#8a5cf0 14%,transparent),transparent 60%),var(--g-panel,#16181c)}
#godrolls .gph h2{margin:0 0 4px!important;padding:0!important;border:0!important;font-size:30px;line-height:1.1;color:#fff;letter-spacing:-.01em;text-transform:none}
#godrolls .gph p{margin:0;color:#aeb4bd;font-size:14px}
#godrolls .gptools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}@media (max-width:600px){#godrolls .gph .gptools{width:100%}#godrolls .gph .gptools input{flex:1 1 140px;width:auto!important;min-width:0}#godrolls .gph .gptools select{flex:1 1 100%;width:100%!important}}#godrolls .gptools input,#godrolls .gptools select{width:auto!important;height:38px;margin:0!important;box-sizing:border-box}#godrolls .gptools input{width:240px!important}
#godrolls .gpfs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:12px 0 6px}
#godrolls .gpf{--gc:#8b8f97;display:flex!important;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 16px!important;border-radius:14px!important;border:1px solid var(--g-line,#2b2e33)!important;background:var(--g-panel,#16181c)!important;color:#cfd3da!important;text-align:left;cursor:pointer;box-shadow:none!important;text-transform:none!important;letter-spacing:0!important;font-family:inherit}
#godrolls .gpf b{font-size:26px;line-height:1.1;color:var(--gc);font-weight:800}#godrolls .gpf span{font-size:13px;font-weight:600}
#godrolls .gpf:hover{border-color:color-mix(in srgb,var(--gc) 60%,transparent)!important}
#godrolls .gpf.on{border-color:var(--gc)!important;background:linear-gradient(180deg,color-mix(in srgb,var(--gc) 18%,transparent),color-mix(in srgb,var(--gc) 4%,transparent)),var(--g-panel,#16181c)!important;color:#fff!important}
#godrolls .g-S{--gc:#f2b441}#godrolls .g-R{--gc:#c58cff}#godrolls .gpmode{display:inline-flex;height:38px;border:1px solid var(--g-line,#2b2e33);border-radius:10px;overflow:hidden;flex:none}#godrolls .gpmode button{border:0!important;border-radius:0!important;padding:0 14px!important;height:100%;font-size:13px;font-weight:700;letter-spacing:0!important;text-transform:none!important;background:transparent!important;color:#aeb4bd!important;box-shadow:none!important}#godrolls .gpmode button.on{background:color-mix(in srgb,#f2b441 20%,transparent)!important;color:#fff!important}#godrolls .gpmd,#gvm .gpmd{display:inline-flex;align-items:center;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:.04em;color:#e8ecf2;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16)}#godrolls .g-A{--gc:#5fd38a}#godrolls .g-C{--gc:#9aa1ab}#godrolls .g-D{--gc:#ef6461}#godrolls .g-q{--gc:#ffd27a}
html:has(#gvm){overflow:hidden}#gvm{overscroll-behavior:contain;position:fixed;inset:0;z-index:70;background:rgba(4,6,10,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:calc(max(24px,4vh) + var(--gt-sat,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto}
#gvm .g-X{--gc:#e8c25a}#gvm .g-S{--gc:#f2b441}#gvm .g-R{--gc:#c58cff}#gvm .g-A{--gc:#5fd38a}#gvm .g-C{--gc:#9aa1ab}#gvm .g-D{--gc:#ef6461}#gvm .g-q{--gc:#ffd27a}
#gvm .gvp{position:relative;width:min(1080px,100%);border-radius:20px;border:1px solid color-mix(in srgb,var(--gc) 40%,var(--g-line,#2b2e33));background:radial-gradient(70% 60% at 100% 0,color-mix(in srgb,var(--gc) 14%,transparent),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0) 30%),var(--g-panel,#15171b);box-shadow:0 30px 80px rgba(0,0,0,.6);padding:20px 22px 22px;color:#e8ecf2}
#gvm .gvh{display:flex;gap:16px;align-items:center}#gvm .gvh .vt{--t:72px;flex:none}
#gvm .gvn{flex:1;min-width:0}#gvm .gvn h3{margin:0;font-size:24px;line-height:1.15;color:#fff;font-weight:800;letter-spacing:.01em;text-transform:none;border:0;padding:0}
#gvm .gvn small{display:block;margin:3px 0 8px;color:#a3aab4;font-size:13px}
#gvm .gpb{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#gvm .gpg-pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:0;text-transform:none;color:var(--gc);background:color-mix(in srgb,var(--gc) 16%,transparent);border:1px solid color-mix(in srgb,var(--gc) 45%,transparent)}
#gvm .gptag,#gvm .gvfr{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;color:#cfd5de;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
#gvm .gvx{align-self:flex-start;flex:none;width:38px;height:38px;border-radius:12px;padding:0!important;font-size:16px}
#gvm .gvnote{margin:16px 0 0;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid var(--g-line,#2b2e33);border-left:3px solid var(--gc);font-size:13.5px;line-height:1.5;color:#cdd3dc}
#gvm .gva{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:16px 0 0}
#gvm button{letter-spacing:0!important;text-transform:none!important;font-family:inherit}
#gvm .gva button{border-radius:12px!important;padding:9px 16px!important;font-weight:700;font-size:14px}#gvm .gva .b{background:var(--gc)!important;border-color:var(--gc)!important;color:#141006!important}#gvm .gva .b:disabled{background:rgba(255,255,255,.06)!important;border-color:rgba(255,255,255,.12)!important;color:#8b929c!important;cursor:default}
#gvm .gvgod{margin:14px 2px 0;font-size:13.5px;font-weight:700;color:var(--gc)}#gvm .gvgod.r{font-weight:600}
#gvm .gvok{color:#35e3cf;font-weight:600;font-size:13.5px}
#gvm .gvmsg{margin:12px 0 0;padding:10px 14px;border-radius:12px;font-size:13.5px;background:color-mix(in srgb,#35e3cf 10%,transparent);border:1px solid color-mix(in srgb,#35e3cf 40%,transparent);color:#d6fbf5}
#gvm .gvmsg.bad{background:rgba(239,100,97,.1);border-color:rgba(239,100,97,.45);color:#ffd6d5}
#gvm .gvcols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin:16px 0 0}
#gvm .gvc{min-width:0;display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:14px;background:rgba(0,0,0,.18);border:1px solid var(--g-line,#2b2e33)}
#gvm .gvc h5{margin:0 0 2px;font-size:12px;font-weight:700;letter-spacing:0;text-transform:none;color:#9aa1ab}
#gvm .gvos{display:flex;flex-direction:column;gap:5px}
#gvm .gvo{display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:5px 8px!important;border-radius:10px!important;border:1px solid transparent!important;background:rgba(255,255,255,.03)!important;color:#dfe4ea!important;text-align:left;font-size:13.5px;font-weight:600;letter-spacing:0!important;text-transform:none!important;cursor:pointer}
#gvm .gvo:hover:not(:disabled){background:rgba(255,255,255,.07)!important}
#gvm .gvo img,#gvm .gvo .gvi{width:30px;height:30px;border-radius:50%;flex:none;background:#0d0f13;border:1px solid rgba(255,255,255,.14)}
#gvm .gvo{position:relative}#gvm .gvo span{flex:1;min-width:0;overflow:hidden;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:break-word;word-break:normal;hyphens:auto}
#gvm .gvo em{position:absolute;top:-8px;right:8px;font-style:normal;font-size:9px;line-height:1.5;font-weight:800;letter-spacing:0;text-transform:none;padding:0 6px;border-radius:999px;box-shadow:0 0 0 2px var(--g-solid,#16181d)}#gvm .gvo em.in{background:color-mix(in srgb,var(--gc) 30%,#16181d)!important}#gvm .gvo em.pk{background:color-mix(in srgb,#35e3cf 26%,#16181d)!important}
#gvm .gvo em.in{color:var(--gc);background:color-mix(in srgb,var(--gc) 15%,transparent)}#gvm .gvo em.pk{color:#35e3cf;background:color-mix(in srgb,#35e3cf 14%,transparent)}
#gvm .gvo b.wl{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:11px;background:#35e3cf;color:#08221f}
#gvm .gvo.on{border-color:color-mix(in srgb,var(--gc) 55%,transparent)!important;background:color-mix(in srgb,var(--gc) 10%,transparent)!important;color:#fff!important}
#gvm .gvo.pick{border-color:#35e3cf!important;background:color-mix(in srgb,#35e3cf 9%,transparent)!important;color:#fff!important}
#gvm .gvo.lock{opacity:.38;cursor:default}
#gvm .gvc.more .gvd{-webkit-line-clamp:unset;display:block}#gvm .gvmore{align-self:flex-start;margin:0 2px;padding:0!important;border:0!important;background:none!important;color:var(--gc)!important;font-size:12.5px;font-weight:700;letter-spacing:0!important;text-transform:none!important;cursor:pointer;min-height:0!important}#gvm .gvmore:hover{text-decoration:underline}#gvm .gvd{overflow-wrap:break-word;margin:4px 2px 0;font-size:12.5px;line-height:1.45;color:#a3aab4;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
#gvm .gvhint{margin:12px 2px 0;font-size:12.5px;color:#8b929c}
#gvm .gvlow{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;margin:16px 0 0}
#gvm .gvst,#gvm .gvside{padding:14px;border-radius:14px;background:rgba(0,0,0,.18);border:1px solid var(--g-line,#2b2e33)}
#gvm .gvst h5,#gvm .gvside h5{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0;text-transform:none;color:#9aa1ab}#gvm .gvside h5:not(:first-child){margin-top:14px}
#gvm .gvs{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1.3fr);align-items:center;gap:10px;padding:3px 0;font-size:13px;color:#c9cfd8}
#gvm .gvs b{text-align:right;color:#fff;font-variant-numeric:tabular-nums}#gvm .gvs i{height:6px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}#gvm .gvs i.nb{background:none}@media (min-width:561px) and (max-height:1000px){#gvm{padding-top:calc(14px + var(--gt-sat,0px));padding-bottom:14px}#gvm .gvp{padding:16px 20px 18px}#gvm .gvh .vt{--t:56px}#gvm .gvn h3{font-size:22px}#gvm .gvcols{margin-top:10px;gap:10px}#gvm .gvc{padding:9px 10px;gap:4px}#gvm .gvo{min-height:34px;padding:3px 7px!important}#gvm .gvo img,#gvm .gvo .gvi{width:26px;height:26px}#gvm .gvd{-webkit-line-clamp:3;font-size:12px}#gvm .gvs{padding:1px 0;font-size:12.5px}#gvm .gvst,#gvm .gvside{padding:10px 12px}#gvm .gvnote{margin:10px 0 0;padding:8px 12px}}
#gvm .gvs u{display:block;height:100%;background:linear-gradient(90deg,color-mix(in srgb,var(--gc) 70%,#fff),var(--gc));border-radius:3px}
#gvm .gvtags,#gvm .gvbtns{display:flex;flex-wrap:wrap;gap:6px}
#gvm .gvtags button,#gvm .gvbtns button{display:inline-flex;align-items:center;gap:6px;border-radius:10px!important;padding:6px 11px!important;font-size:12.5px;min-height:32px}
#gvm .gvtags button svg{width:14px;height:14px;color:var(--tc)}#gvm .gvtags button.on{border-color:var(--tc)!important;background:color-mix(in srgb,var(--tc) 16%,transparent)!important;color:#fff!important}
#gvm .gvl{padding:28px;text-align:center;color:#a3aab4}
#gvm .avtop{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:16px;margin:16px 0 0}
#gvm .avst,#gvm .avinfo>*{padding:14px;border-radius:14px;background:rgba(0,0,0,.18);border:1px solid var(--g-line,#2b2e33)}
#gvm .avinfo{display:flex;flex-direction:column;gap:12px;min-width:0}
#gvm .avtop h5{margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0;text-transform:none;color:#9aa1ab}
#gvm .avs{display:grid;grid-template-columns:minmax(0,1fr) 44px minmax(0,1.3fr);align-items:center;gap:10px;padding:4px 0;font-size:13.5px;color:#c9cfd8}
#gvm .avs span{display:flex;align-items:center;gap:7px;min-width:0}#gvm .avs span img{width:18px;height:18px;flex:none;opacity:.9}
#gvm .avs.pri span{color:#fff;font-weight:700}#gvm .avs.pri b{color:var(--gc)}
#gvm .avs b{text-align:right;color:#fff;font-variant-numeric:tabular-nums}
#gvm .avs i{display:flex;height:7px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}#gvm .avs i u{display:block;height:100%;background:#e8ecf2}#gvm .avs i u.mw{background:#f2b441}
#gvm .avs.tot{margin-top:6px;padding-top:9px;border-top:1px solid var(--g-line,#2b2e33)}#gvm .avs.tot span{color:#fff;font-weight:700}
#gvm .avs i.avtb{background:none;height:auto;font-style:normal;font-size:12px;color:#a3aab4;display:block}#gvm .avs i.avtb u{text-decoration:none;color:#f2b441}
#gvm .avp{display:flex;gap:12px;align-items:flex-start;min-width:0}#gvm .avp img,#gvm .avp>i{width:40px;height:40px;flex:none;border-radius:8px;background:#0d0f13;border:1px solid rgba(255,255,255,.14)}
#gvm .avp div{display:flex;flex-direction:column;gap:2px;min-width:0}#gvm .avp b{color:#fff;font-size:14px}#gvm .avp small{color:#9aa1ab;font-size:11.5px}#gvm .avp span{color:#c4cad3;font-size:12.5px;line-height:1.4}
#gvm .avsp{display:flex;gap:10px;align-items:flex-start;padding:5px 0}#gvm .avsp em{flex:none;font-style:normal;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;color:var(--gc);background:color-mix(in srgb,var(--gc) 15%,transparent);border:1px solid color-mix(in srgb,var(--gc) 40%,transparent)}
#gvm .avsp div{display:flex;flex-direction:column;gap:2px}#gvm .avsp b{color:#fff;font-size:13.5px}#gvm .avsp span{color:#c4cad3;font-size:12.5px;line-height:1.4}
#gvm .aven{margin:0 0 10px}#gvm .aven b{display:block;font-size:12px;color:#cfd5de;margin-bottom:5px}#gvm .aven div{display:flex;gap:3px}#gvm .aven i{flex:1;height:8px;border-radius:2px;background:rgba(255,255,255,.12)}#gvm .aven i.u{background:#e8ecf2}#gvm .aven i.x{background:rgba(255,255,255,.03)}
#gvm .avmods{display:flex;flex-wrap:wrap;gap:8px}#gvm .avm{width:46px;height:46px;border-radius:8px;overflow:hidden;background:#0d0f13;border:1px solid rgba(255,255,255,.16)}#gvm .avm img{width:100%;height:100%;display:block}#gvm .avm.em{opacity:.45;border-style:dashed}
/* Bray Style tabs: Overview | Mods | Insight */
#gvm .gvtabs{display:flex;gap:4px;margin:16px 0 4px;padding:4px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--g-line,#2b2e33);width:max-content;max-width:100%;overflow-x:auto}
#gvm .gvtabs button{all:unset;box-sizing:border-box;cursor:pointer;padding:7px 16px;border-radius:9px;font-size:13px;font-weight:700;color:#a3aab4;white-space:nowrap;transition:background-color .15s,color .15s}
#gvm .gvtabs button:hover{color:#fff;background:rgba(255,255,255,.05)}#gvm .gvtabs button.on{color:#0b0d11;background:var(--gc)}#gvm .gvtabs button:focus-visible{outline:2px solid var(--gc)}
#gvm .gvtabs i{font-style:normal;font-size:11px;opacity:.75;margin-left:4px}
#gvm .gvmds{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;margin-top:12px;align-items:start}
#gvm .gvmd{border-radius:14px;background:rgba(255,255,255,.03);border:1px solid var(--g-line,#2b2e33);overflow:hidden}#gvm .gvmd.open{grid-column:1/-1;border-color:color-mix(in srgb,var(--gc) 45%,var(--g-line,#2b2e33))}
#gvm .gvmh{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;padding:10px 12px}#gvm .gvmh:hover{background:rgba(255,255,255,.04)}#gvm .gvmh:focus-visible{outline:2px solid var(--gc);outline-offset:-2px}
#gvm .gvmh img,#gvm .gvmh>i{width:46px;height:46px;border-radius:8px;background:#0d0f13;border:1px solid rgba(255,255,255,.16)}#gvm .gvmd.em .gvmh img{opacity:.45;border-style:dashed}
#gvm .gvmh span{display:flex;flex-direction:column;gap:2px;min-width:0}#gvm .gvmh em{font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--gc)}#gvm .gvmh b{color:#fff;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gvm .gvmh small{color:#a3aab4;font-size:12px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#gvm .gvmh u{text-decoration:none;font-size:12px;font-weight:700;color:#cfd5de;padding:5px 10px;border-radius:8px;background:rgba(255,255,255,.06)}
#gvm .gvmd .mpk{margin:0 12px 12px;border-radius:10px}#gvm .gvmd .mpl{max-height:360px;overflow:auto}
#gvm .avgo{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-radius:10px;padding:2px}#gvm .avgo em{font-style:normal;font-size:12px;font-weight:700;color:#a3aab4;margin-left:4px}#gvm .avgo:hover em{color:#fff}#gvm .avgo:hover .avm{border-color:var(--gc)}
#gvm .avch{float:right;height:24px!important;padding:0 10px!important;font-size:11.5px!important;border-radius:7px!important;text-transform:none;letter-spacing:0}
#gvm .avcp{margin-top:14px;padding-top:6px;border-top:1px solid var(--g-line,#2b2e33)}#gvm .avcp .dpq h4,#gvm .dpin h4{margin:8px 0 4px;font-size:12px;font-weight:700;color:#a3aab4;text-transform:none;letter-spacing:0}#gvm .avcp .dptr{padding:4px 0;border-radius:8px}#gvm .avcp .dpmu{margin:2px 0;font-size:12px;color:#8b929c}
#gvm .dpin{padding:10px 0 0}#gvm .dpq{padding:0}#gvm .dptr{padding:5px 6px;border-radius:8px}#gvm .dplo{padding:4px 6px;color:#cfd5de;font-size:13px}#gvm .dpin .dpie .ci{border-left-color:var(--gc)}#gvm .dpin .dpie .ci small{color:var(--gc)}
@media (max-width:760px){#gvm .avtop{grid-template-columns:1fr}}
@media (max-width:760px){#gvm .gvlow{grid-template-columns:1fr}}
@media (max-width:560px){#gvm{padding:0;z-index:9200}#gvm .gvp{border-radius:0;min-height:100%;padding:calc(var(--gt-sat,0px) + 16px) 14px calc(28px + env(safe-area-inset-bottom,0px));border-left:0;border-right:0}#gvm .gvh{padding-right:50px}#gvm .gvx{position:fixed!important;top:calc(var(--gt-sat,0px) + 10px)!important;right:12px!important;z-index:3;width:44px;height:44px;background:rgba(20,22,28,.92)!important;box-shadow:0 4px 14px rgba(0,0,0,.5)}#gvm .gvh .vt{--t:56px}#gvm .gvn h3{font-size:20px}#gvm .gvcols{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}#gvm .gvc{padding:9px}#gvm .gvo{font-size:12.5px;min-height:38px}#gvm .gvo img{width:26px;height:26px}#gvm .gvo em{display:none}}
@media (prefers-reduced-motion:no-preference){#gvm .gvp.enter{animation:gvIn .2s cubic-bezier(.2,.8,.2,1)}@keyframes gvIn{from{opacity:0;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}}

#godrolls .gphint{margin:6px 2px 12px;color:#9aa1ab;font-size:13px}
#godrolls .gpjunk button{text-transform:none!important;letter-spacing:0!important;padding:7px 16px!important}#godrolls .gpjunk{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,#ef6461 40%,transparent);background:color-mix(in srgb,#ef6461 8%,transparent);font-size:13px;color:#e7c9c8}
#godrolls .gpgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
#godrolls .gpc{position:relative;display:flex;flex-direction:column;gap:10px;padding:14px 16px 16px;border-radius:16px;border:1px solid var(--g-line,#2b2e33);background:radial-gradient(90% 70% at 100% 0,color-mix(in srgb,var(--gc) 12%,transparent),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,0)),var(--g-panel,#16181c);cursor:pointer;transition:transform .15s ease,border-color .15s ease,box-shadow .15s ease}
#godrolls .gpc:hover,#godrolls .gpc:focus-visible{transform:translateY(-2px);border-color:color-mix(in srgb,var(--gc) 55%,var(--g-line,#2b2e33));box-shadow:0 10px 26px rgba(0,0,0,.35);outline:none}
#godrolls .gpt{display:flex;gap:12px;align-items:center}#godrolls .gpt .vt{--t:56px;flex:none}
#godrolls .gpn{min-width:0}#godrolls .gpn b{display:block;font-size:17px;color:#fff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#godrolls .gpn small{display:block;margin-top:2px;color:#9aa1ab;font-size:12.5px}
#godrolls .gpb{display:flex;align-items:center;gap:8px}
#godrolls .gpg-pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:0;text-transform:none;color:var(--gc);background:color-mix(in srgb,var(--gc) 16%,transparent);border:1px solid color-mix(in srgb,var(--gc) 45%,transparent)}
#godrolls .gptag{font-size:11.5px;color:#cfd3da;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.06);text-transform:capitalize}
#godrolls .gpbase{margin:0;font-size:12.5px;color:#8b9099;line-height:1.5}#godrolls .gpbase i{font-style:normal;margin:0 6px;opacity:.6}#godrolls .gpbase .want{color:#35e3cf;font-weight:600}
#godrolls .gpp{list-style:none;margin:0;padding:10px 0 0;display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--g-line,#2b2e33)}
#godrolls .gpp li{display:flex;align-items:center;gap:10px;margin:0;padding:0;border:0;font-size:14px;font-weight:600;color:#e8ecf2;background:none}
#godrolls .gpp li i{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#111}
#godrolls .gpp li:not(.want) em{color:#aeb4bd}#godrolls .gpp em u{text-decoration:none;color:#aeb4bd}#godrolls .gppop{margin:0;font-size:12.5px;min-height:44px;color:#9aa1ab}#godrolls .gppop small{display:block;font-size:11.5px;color:#8b9099;margin-bottom:5px}#godrolls .gppop span{display:flex;flex-wrap:wrap;gap:6px}#godrolls .gppop b{padding:2px 9px;border-radius:999px;font-weight:600;color:#cfd3da;background:rgba(255,255,255,.06)}#godrolls .gppop b.have{color:#fff;background:rgba(53,227,207,.16)}#godrolls .gppop i{font-style:normal;opacity:.7}
#godrolls .gpp li.want{color:#fff}#godrolls .gpp li.want i{background:#35e3cf;border-color:#35e3cf}
#godrolls .gpp li em{margin-left:auto;font-style:normal;font-size:11px;font-weight:700;color:#35e3cf}
#godrolls .gpnote{margin:2px 0 0;padding-top:10px;border-top:1px solid var(--g-line,#2b2e33);font-size:12.5px;line-height:1.45;color:#9aa1ab;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#godrolls .gpempty{padding:40px 20px;text-align:center;color:#9aa1ab;border:1px dashed var(--g-line,#2b2e33);border-radius:16px}
@media (max-width:760px){#godrolls .gpfs{grid-template-columns:repeat(2,minmax(0,1fr))}#godrolls .gpf:first-child{grid-column:1/-1}#godrolls .gph h2{font-size:24px}#godrolls .gptools{width:100%}#godrolls .gptools input{flex:1;width:auto!important;min-width:0}#godrolls .gptools select{flex:none;max-width:40%}}
@media (prefers-reduced-motion:reduce){#godrolls .gpc{transition:none}#godrolls .gpc:hover{transform:none}}#godrolls .jk.grfp{background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-radius:12px;max-width:920px;margin:0 auto 24px;padding:16px 20px}#godrolls .jkr{grid-template-columns:26px 48px 1fr auto}#godrolls .grb{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:20px;padding:0 4px;border-radius:4px;font:800 12px/1 'Open Sans',system-ui,sans-serif;font-style:normal;color:#111;background:var(--gc)}#godrolls .jkt .grb{min-width:18px;height:16px;font-size:10.5px;margin-right:2px}#godrolls .jkr{grid-template-columns:26px 44px 1fr}#godrolls .jkh{display:flex;align-items:baseline;gap:12px}#godrolls .jkh b{font-size:16px;color:#fff}#godrolls .jkh button{margin-left:auto}#godrolls .jkl{display:flex;flex-direction:column;gap:4px;margin:8px 0}#godrolls .jkr{display:grid;grid-template-columns:48px 1fr auto;gap:10px;align-items:center;padding:4px;border:1px solid transparent;cursor:pointer}#godrolls .jkr:hover{border-color:var(--g-line,#3a3d43);background:rgba(255,255,255,.03)}#godrolls .jkr .vt{--t:48px;width:48px;height:48px;pointer-events:none}#godrolls .jkr small{display:block;color:#b9bec6;font-size:12px}#godrolls .jkb{position:sticky;bottom:-14px;background:var(--g-panel,#1a1c20);padding:10px 0;margin:0}#godrolls .jkb{position:static}#godrolls .jkr{grid-template-columns:22px 48px 1fr auto}#godrolls .jkr input{width:16px;height:16px;margin:0;cursor:pointer}#godrolls .jkr.sel{background:rgba(255,255,255,.04);border-color:var(--g-line,#3a3d43)}#godrolls .jkt{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}#godrolls .jkt button{background:transparent;border:1px solid var(--g-line,#3a3d43);color:#cfd3da;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}#godrolls .jkt button.on{border-color:var(--acc,#e8b84a);color:#fff;background:rgba(255,255,255,.06)}#godrolls .jkt i{font-style:normal;opacity:.7;margin-left:4px}#godrolls .jkd{margin:6px 0}#godrolls .jks{display:flex;gap:12px;align-items:center;font-size:12.5px;margin:4px 0}#godrolls .jks label{display:flex!important;gap:6px;align-items:center;cursor:pointer;white-space:nowrap;width:auto!important;margin:0!important;padding:0!important}#godrolls .jkb button[disabled]{opacity:.4!important;cursor:default;pointer-events:none}#godrolls .jke{margin:16px 0}#godrolls .jkr{grid-template-columns:22px 44px 1fr}#godrolls .jkr>.mute{display:none}.vt.gtflash{outline:3px solid var(--g-accent,#7ab8e8);outline-offset:2px;border-radius:4px}.vrf{margin-left:10px;flex:none;width:30px;height:30px;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;border-radius:50%!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.14)!important;color:#d6d9de!important;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
.vrf:hover{background:rgba(255,255,255,.14)!important;color:#fff!important;border-color:var(--g-accent,#7ab8e8)!important}
.vrf.spin svg{animation:vrfspin .8s linear infinite}@keyframes vrfspin{to{transform:rotate(360deg)}}
.chp .lg{width:11px;height:14px;margin-top:2px}
.chm{width:26px;flex:none;border:0;border-radius:0;background:rgba(6,6,8,.94);color:#e8e8ec;font-size:19px;line-height:1;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.chm:hover{background:#1c1d22;color:#fff}
.chr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;min-height:30px}
.chx{display:inline-flex;align-items:center;gap:8px;font-size:21px;font-weight:500;color:#f2f3f5}
.chx .hm{width:19px;height:19px;color:#c9ccd2}
.chs{display:flex;gap:6px}
.cbn{width:28px;height:28px;border-radius:50%;border:2px solid #d3dbe9;background:#0b1118;display:flex;align-items:center;justify-content:center;box-sizing:border-box;flex:none}
.cbn img{width:18px;height:18px;display:block}
.cst{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px 4px;padding:0 3px;font-size:12px;color:#e9ebee;align-items:center;max-width:100%;overflow:hidden}
.cst span{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;min-width:0;font-variant-numeric:tabular-nums}
.cst img{width:13px;height:13px;display:block;opacity:.92}
/* narrow character columns (small windows, phones): the six stats go on two rows of three instead of being cut off */
.ch:has(> .cst){container-type:inline-size}@container (max-width:250px){.cst{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:3px}}
.cst em{font-style:normal;font-size:10px;color:#9da1a8}
.ch.vlt .cht.vh{justify-content:flex-start;gap:10px;background:linear-gradient(90deg,#34373e,rgba(0,0,0,0) 94%)}
.vlg{width:26px;height:26px;color:#dfe2e8;flex:none}
.vcg{display:grid;grid-template-columns:repeat(3,auto);justify-content:start;gap:8px 20px;padding:0 4px;font-size:12px;color:#e3e5e9}
.vbd{min-width:0}
.vtop{display:flex;align-items:center;flex-wrap:wrap;gap:8px 22px;min-width:0}
.vlt.srch .vtop .vcg{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:auto;gap:8px 18px}
.vsrh{flex:1 1 260px;display:flex;align-items:baseline;gap:8px;min-width:0;font-size:12px;color:#9aa0a8}.vsrh b{color:#fff;font-size:13px;white-space:nowrap}
.vsrq{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vsrx{margin-left:auto;align-self:center;flex:none;width:24px;height:24px;padding:0;border:1px solid var(--g-line,#2b2e33);border-radius:50%;background:rgba(255,255,255,.04);color:#cfd2d8;font-size:16px;line-height:20px;cursor:pointer}.vsrx:hover{background:rgba(255,255,255,.1);color:#fff}.vsrx:focus-visible{outline:2px solid var(--g-accent,#e8b84a);outline-offset:2px}
.vsrw{margin-top:8px;min-width:0}
.vsr{box-sizing:border-box;display:flex;flex-direction:column;padding:8px;border:1px solid var(--g-line,#2b2e33);border-left:3px solid var(--g-accent,#e8b84a);border-radius:10px;background:linear-gradient(180deg,rgba(14,17,25,.82),rgba(9,11,17,.72));box-shadow:0 8px 24px rgba(0,0,0,.35)}
.vsrg{display:flex;flex-wrap:wrap;align-content:flex-start;gap:4px;max-height:calc(var(--t,48px) * 4 + 14px);overflow-y:auto;overscroll-behavior:contain;padding-right:2px;min-height:0}
.vsre{margin:0;font-size:12px;color:#9aa0a8}
/* reaching down beside the Postmaster: the header cell fills the rows it spans and the results take what is left (they never make those rows taller) */
.dgrid .ch.vlt.span{align-self:stretch;padding-bottom:10px}
.ch.vlt.span .vbd{flex:1 1 auto;display:flex;flex-direction:column}
.ch.vlt.span .vsrw{position:relative;flex:1 1 auto;min-height:calc(var(--t,48px) + 18px)}
.ch.vlt.span .vsr{position:absolute;top:0;left:0;right:0;max-height:100%}
.ch.vlt.span .vsrg{max-height:none}
.vcg span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.vcg img{width:15px;height:15px;display:block}
.vcg .hm{width:14px;height:14px;color:#c9ccd2}
#chpop{background:#1b1c20;border:1px solid var(--g-line);box-shadow:0 6px 20px rgba(0,0,0,.6);padding:4px;min-width:230px}
#chpop button{display:block;width:100%;text-align:left;background:none;border:0;color:#e6e7ea;font-size:13px;padding:8px 10px;cursor:pointer;border-radius:0}
#chpop button:hover{background:#2c2e34}
#chpop button.on{color:var(--g-accent,#7ab8e8)}
#chpop.sqm{width:300px;max-height:70vh;overflow:auto}#chpop .sqh{font-size:10.5px;letter-spacing:0;text-transform:none;color:#8b8f97;padding:8px 10px 3px}#chpop .sqr{display:flex;align-items:center}#chpop .sqr button{flex:1;font-family:ui-monospace,Consolas,monospace;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#chpop .sqr b{cursor:pointer;color:#8b8f97;padding:4px 10px;font-weight:400}#chpop .sqr b:hover{color:#fff}
.vbar .ib.on{background:var(--g-accent2,#2b4a6b);color:var(--g-on-accent,#fff);border-color:#8fb3d9}
.sbc{display:flex;flex-direction:column;gap:10px;margin:8px 0 4px;padding:0 10px}
.sbsup{display:flex;align-items:center;gap:12px}.sbsup small{display:block;font-size:10.5px;letter-spacing:0;text-transform:none;color:#8b8f97}.sbsup b{color:#fff;font-size:15px}
.sbsec h6{margin:0 0 5px;font-size:10.5px;letter-spacing:0;text-transform:none;color:#8b8f97;font-weight:600}
.sbrow{display:flex;flex-wrap:wrap;gap:6px}
.sbs{width:46px;height:46px;padding:0!important;border:1px solid #3a3d43!important;background:#0f1114!important;border-radius:4px!important;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:border-color .12s,box-shadow .12s}
.sbs img{width:100%;height:100%;display:block;border-radius:3px}.sbs:hover{border-color:#cfd2d8!important}.sbs.open{border-color:var(--g-accent,#7ab8e8)!important;box-shadow:0 0 0 1px var(--g-accent,#7ab8e8)}
.sbs.big{width:64px;height:64px;transform:rotate(45deg);border-radius:6px!important;overflow:hidden;margin:6px}.sbs.big img{transform:rotate(-45deg) scale(1.42)}
.sbpk{margin-top:8px;border:1px solid var(--g-line,#2b2e33);background:rgba(0,0,0,.25);border-radius:6px;padding:8px}
.sbph{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}.sbph b{color:#fff;font-size:13px}.sbph .mute{font-size:11.5px}
.sbol{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px;max-height:300px;overflow:auto}
/* DIM-like: a grid of icons; the name and what it does are in the Pathfinder tooltip on hover */
.sbol{grid-template-columns:repeat(auto-fill,52px);gap:6px;max-height:none;overflow:visible}
.sbo{position:relative;display:block;padding:0;width:52px;height:52px;border:1px solid #3a3d43;border-radius:5px;background:#0f1114;overflow:hidden}
.sbo .sboi{width:100%;height:100%;border:0;border-radius:0}.sbo>div{display:none}
.sbo:hover{border-color:var(--g-accent,#e8b84a);background:#0f1114;transform:translateY(-1px)}
.sbo.on{border:2px solid var(--g-accent,#e8b84a);box-shadow:0 0 0 2px color-mix(in srgb,var(--g-accent,#e8b84a) 25%,transparent)}
.sbo.on::after{content:"\\2713";position:absolute;right:2px;bottom:1px;font-size:11px;font-weight:800;color:#111;background:var(--g-accent,#e8b84a);border-radius:3px;padding:0 3px;line-height:14px}
.sbo.off{opacity:.32;filter:grayscale(1)}.sbo.off:hover{transform:none;border-color:#3a3d43}
.sbo{display:flex;gap:8px;align-items:flex-start;padding:5px;border:1px solid transparent;border-radius:4px;cursor:pointer}.sbo:hover{border-color:#3a3d43;background:rgba(255,255,255,.04)}
.sbo.on{border-color:var(--g-accent,#7ab8e8);background:var(--g-accent-soft,rgba(122,184,232,.12));cursor:default}.sbo.off{opacity:.45;cursor:default}.sbo.off:hover{background:none;border-color:transparent}
.sboi{flex:none;width:34px;height:34px;background:#0f1114;border:1px solid #3a3d43;border-radius:3px;overflow:hidden}.sboi img{width:100%;height:100%;display:block}
.sbo b{display:block;color:#fff;font-size:12.5px;font-weight:600}.sbo b em{font-style:normal;font-weight:600;font-size:10px;letter-spacing:0;text-transform:none;color:var(--g-accent,#7ab8e8);margin-left:4px}.sbo small{display:block;color:#9aa0a8;font-size:11.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
body:has(#vsheet .dp) #gtnfab{visibility:hidden}
#gtdrops{position:fixed;right:14px;bottom:14px;z-index:9400;display:flex;flex-direction:column;gap:8px;width:min(330px,calc(100vw - 24px));pointer-events:none}
.gtdrop{pointer-events:auto;display:flex;gap:10px;align-items:center;padding:8px 10px;background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);border-left:3px solid var(--dc);box-shadow:0 8px 26px rgba(0,0,0,.55),0 0 18px -6px var(--dc);cursor:pointer;animation:gtdin .28s cubic-bezier(.2,.8,.2,1);transition:opacity .35s,transform .35s}
.gtdrop.out{opacity:0;transform:translateX(16px)}@keyframes gtdin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.gtdrop .vt{--t:44px;width:44px;height:44px;flex:none;pointer-events:none}.gtdrop .dt{flex:1;min-width:0}.gtdrop small{display:block;font-size:10.5px;letter-spacing:0;text-transform:none;color:#8b8f97}.gtdrop b{display:block;color:#fff;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gtdrop span{display:block;color:var(--dc);font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gtdrop .dx{flex:none;align-self:flex-start;background:none;border:0;color:#8b8f97;font-size:18px;line-height:1;padding:0 2px;cursor:pointer}
@media (max-width:760px){#gtdrops{left:12px;right:12px;width:auto;top:calc(env(safe-area-inset-top,0px) + 56px);bottom:auto}}
#junkm.grf .jkr{grid-template-columns:26px 48px 1fr auto}#junkm .grb{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:20px;padding:0 4px;border-radius:4px;font:800 12px/1 'Open Sans',system-ui,sans-serif;font-style:normal;color:#111;background:var(--gc)}#junkm .jkt .grb{min-width:18px;height:16px;font-size:10.5px;margin-right:2px}@media (max-width:640px){#junkm.grf .jkr{grid-template-columns:26px 44px 1fr}}
html:has(#junkm),html:has(#junkm) body{overflow:hidden!important}#junkm{overscroll-behavior:contain;position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px}#junkm .jk{background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);width:min(720px,100%);max-height:86vh;overflow:auto;padding:14px 18px;box-shadow:0 10px 40px rgba(0,0,0,.6)}#junkm .jkh{display:flex;align-items:baseline;gap:12px}#junkm .jkh b{font-size:16px;color:#fff}#junkm .jkh button{margin-left:auto}#junkm .jkl{display:flex;flex-direction:column;gap:4px;margin:8px 0}#junkm .jkr{display:grid;grid-template-columns:48px 1fr auto;gap:10px;align-items:center;padding:4px;border:1px solid transparent;cursor:pointer}#junkm .jkr:hover{border-color:var(--g-line,#3a3d43);background:rgba(255,255,255,.03)}#junkm .jkr .vt{--t:48px;width:48px;height:48px;pointer-events:none}#junkm .jkr small{display:block;color:#b9bec6;font-size:12px}#junkm .jkb{position:sticky;bottom:-14px;background:var(--g-panel,#1a1c20);padding:10px 0;margin:0}#junkm .jk{display:flex;flex-direction:column;overflow:hidden}#junkm .jkl{overflow:auto;min-height:0;flex:1}#junkm .jkb{position:static}#junkm .jkr{grid-template-columns:22px 48px 1fr auto}#junkm .jkr input{width:16px;height:16px;margin:0;cursor:pointer}#junkm .jkr.sel{background:rgba(255,255,255,.04);border-color:var(--g-line,#3a3d43)}#junkm .jkt{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}#junkm .jkt button{background:transparent;border:1px solid var(--g-line,#3a3d43);color:#cfd3da;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}#junkm .jkt button.on{border-color:var(--acc,#e8b84a);color:#fff;background:rgba(255,255,255,.06)}#junkm .jkt i{font-style:normal;opacity:.7;margin-left:4px}#junkm .jkd{margin:6px 0}#junkm .jks{display:flex;gap:12px;align-items:center;font-size:12.5px;margin:4px 0}#junkm .jks label{display:flex!important;gap:6px;align-items:center;cursor:pointer;white-space:nowrap;width:auto!important;margin:0!important;padding:0!important}#junkm .jkb button[disabled]{opacity:.4!important;cursor:default;pointer-events:none}#junkm .jke{margin:16px 0}@media (max-width:640px){#junkm{padding:8px}#junkm .jk{max-height:calc(100dvh - 90px);padding:12px}#junkm .jkr{grid-template-columns:22px 44px 1fr}#junkm .jkr>.mute{display:none}}
#junkm.jcl{padding:4vh 16px;font-size:14px}#junkm.jcl .jk{width:min(1180px,100%);max-height:92vh;padding:20px 24px 16px;border-radius:14px}#junkm.jcl .jkh{align-items:center}#junkm.jcl .jkh b{font-size:21px;font-weight:700}#junkm.jcl .jkh button{width:36px;height:36px;padding:0}
#junkm .jcm{display:flex;align-items:center;gap:14px;margin:10px 0 14px;color:#b9bec6;font-size:13px}#junkm .jcm>div{flex:1;display:flex;height:8px;border-radius:8px;overflow:hidden;background:rgba(255,255,255,.1)}#junkm .jcm i{background:#8d94a3}#junkm .jcm i.fr{background:var(--acc,#e8b84a)}#junkm .jcm b{color:#fff}
#junkm.jcl .jkt{gap:8px;margin:0}#junkm.jcl .jkt button{min-height:38px;padding:0 14px;border-radius:9px;font-size:13.5px}#junkm.jcl .jkt button.on{border-color:var(--acc,#e8b84a);background:rgba(255,255,255,.08)}#junkm.jcl .jkt i{margin-left:8px;font-weight:700}#junkm.jcl .jkd{margin:12px 0 8px;font-size:14px;color:#d6dae2}
#junkm.jcl .jks{gap:16px;flex-wrap:wrap;font-size:13px;margin:0 0 6px}#junkm .jcf{display:flex;gap:4px}#junkm .jcf button{min-height:30px;padding:0 12px;border-radius:8px;border:1px solid transparent;background:transparent;color:#b9bec6;font:inherit;cursor:pointer}#junkm .jcf button.on{background:rgba(255,255,255,.1);color:#fff}#junkm .jcq{margin-left:auto!important}
#junkm.jcl .jkl{gap:8px;margin:4px -8px 0 0;padding-right:8px;min-height:120px}#junkm .jcr{display:grid;grid-template-columns:30px minmax(0,1fr);gap:6px 10px;padding:12px 14px;border:1px solid var(--g-line,#2b2e33);border-radius:11px;background:rgba(255,255,255,.025);flex:none}#junkm .jcr.two{grid-template-columns:30px minmax(0,1fr) minmax(0,1fr)}#junkm .jcr.sel{border-color:var(--acc,#e8b84a);background:rgba(255,255,255,.05)}#junkm .jcr>label{grid-row:1/3;display:flex!important;align-items:center;justify-content:center;width:auto!important;margin:0!important;padding:0!important;cursor:pointer}#junkm .jcr input,#junkm.jcl .jks input{width:18px;height:18px;margin:0;cursor:pointer;accent-color:var(--acc,#e8b84a)}#junkm .jcr>p{grid-column:2/-1;margin:0;font-size:13.5px;color:#e6e9ef}
#junkm .jci{display:flex;gap:12px;min-width:0;padding:8px;border-radius:9px;cursor:pointer}#junkm .jci:hover{background:rgba(255,255,255,.06)}#junkm .jci .vt{--t:48px;width:48px;height:48px;flex:none;pointer-events:none}#junkm .jci>div:last-child{min-width:0;flex:1}#junkm .jci b{display:block;color:#fff;font-size:14.5px}#junkm .jci small{display:block;color:#a9afb9;font-size:12.5px}#junkm .jci.keep{background:rgba(76,175,80,.09)}#junkm .jci.keep:hover{background:rgba(76,175,80,.16)}#junkm .jci u{text-decoration:none;color:#7fd283}
#junkm .jcp{display:flex;flex-direction:column;gap:4px;margin-top:6px}#junkm .jcp span{display:flex;flex-wrap:wrap;gap:4px}#junkm .jcp i{font-style:normal;font-size:12.5px;line-height:1.5;padding:1px 8px;border-radius:6px;background:rgba(255,255,255,.08);color:#d6dae2}#junkm .jcp i.hot{background:rgba(232,184,74,.2);color:#ffd77a}#junkm .jci small.jcs{margin-top:5px;color:#e3c47c}
#junkm .jcst{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:13px;color:#fff}#junkm .jcst em{font-style:normal;color:#a9afb9;margin-right:5px}#junkm .jcst .lo{color:#ff9aa5}#junkm .jcst .hi{color:#8fe08f}
#junkm.jcl .jkb{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:12px 0 6px;background:none}#junkm.jcl .jkb>div{display:flex;gap:8px;flex-wrap:wrap}#junkm.jcl .jkb button{min-height:38px}#junkm .jcn{color:#a9afb9;font-size:12.5px}#junkm.jcl .jke{display:flex;flex-direction:column;gap:4px;align-items:center;margin:auto;padding:30px;text-align:center}#junkm.jcl .jke b{font-size:16px;color:#fff}#junkm.jcl .jke span{color:#b9bec6}#junkm .jcmore{align-self:center;flex:none;margin:6px 0}
#junkm.jcl .jkl.tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));align-content:start}#junkm .tg .jcr{padding:6px 10px}#junkm .tg .jcmore{grid-column:1/-1;justify-self:center}
@media (max-width:760px){#junkm.jcl{padding:8px}#junkm.jcl .jk{max-height:calc(100dvh - 90px);padding:14px 12px}#junkm .jcr.two{grid-template-columns:30px minmax(0,1fr)}#junkm .jcr>label{grid-row:1/4}#junkm .jcr.two .jci{grid-column:2}#junkm .jcm{flex-wrap:wrap}#junkm .jcm>div{order:3;flex-basis:100%}#junkm.jcl .jkt{flex:none}#junkm.jcl .jkt button{flex:1 1 40%}#junkm .jcq{margin-left:0!important}}
#gtrules{padding:2px 0 8px}#gtrules .rul{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;padding:10px 12px;margin:0 0 8px;border:1px solid var(--g-line,#2b2e33);border-radius:11px;background:rgba(255,255,255,.03)}#gtrules .rul.off>:not(.tgl):not(button){opacity:.5}#gtrules .rul>b{color:var(--acc,#e8b84a);min-width:14px}#gtrules .rul>i{flex:1}#gtrules .rul select{width:auto;margin:0;min-width:0;max-width:100%}#gtrules .rul input[type=number]{width:74px;margin:0}#gtrules .rul input[type=text]{flex:1 1 220px;width:auto;margin:0}#gtrules .rul label:not(.tgl){display:inline-flex;align-items:center;gap:6px;width:auto;margin:0;white-space:nowrap}#gtrules .rul button{min-width:32px;height:32px;padding:0}#gtrules .rul button:disabled{opacity:.35}
#gtrules .rulg{display:flex;flex-direction:column;gap:4px}#gtrules .rulg>div{display:flex;align-items:center;gap:10px;padding:4px 0}#gtrules .rulg small{flex:1;color:#a9afb9}
.pmh{display:flex;align-items:baseline;gap:6px;margin:16px 0 0;min-height:18px}
.pmh .dsec{display:inline-flex;grid-column:auto;margin:0;font-size:13px;letter-spacing:1.5px;color:#d9dce1}
.pmh .pmn{font-size:13px;letter-spacing:.5px;color:#d9dce1}
.pmc{display:flex;flex-direction:column;gap:6px;padding-bottom:10px;align-items:flex-start}
.pml{display:flex;gap:3px;flex-wrap:nowrap;width:100%}
.pms{display:block;flex:1 1 0;min-width:0;max-width:27px;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.07),rgba(255,255,255,.035) 70%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.04);clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)}
.pmc .row1{display:flex;gap:calc(var(--t)*.2);flex-wrap:wrap;margin-top:2px}
.pmc .row1 .vt{position:relative}
.pmw{position:absolute;top:-3px;right:-3px;color:#f3c42c;font-size:13px;line-height:1;text-shadow:0 0 2px #000;font-weight:400}

.vt.eng{background:none!important;border:0!important;box-shadow:none!important}
.vt.eng img:first-child{filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
.vt.full .ft{background:#d6454b!important;color:#fff!important}
.pml{align-items:center}.pml .vt{flex:1 1 0!important;min-width:0!important;max-width:27px;width:auto!important;height:auto!important;aspect-ratio:1;margin:0}.pml .vt>img{width:100%!important;height:100%!important}
/* narrow character columns: the name gets the room (the power is in the row underneath anyway), and Collect Postmaster wraps instead of running into the next column */
.cht{container-type:inline-size}.cht .chnm{min-width:0;flex:1 1 0;overflow:hidden}.cht .chnm b,.cht .chnm small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cht .chp{flex:none}@container (max-width:165px){.cht .chnm b{font-size:14.5px;letter-spacing:0}.cht .chnm small{font-size:10.5px;letter-spacing:0}.cht .chp{font-size:16px}}@container (max-width:130px){.cht .chp{display:none}.cht .chnm b{font-size:13px;letter-spacing:0}.cht .chnm small{font-size:10px;letter-spacing:0}}
.pmc .pmb{max-width:100%;box-sizing:border-box;white-space:normal;line-height:1.2;text-align:left}.pml .vt .ft,.pml .vt .br,.pml .vt .tp{display:none}
.xg2{margin-top:10px}
.vcm{position:relative;cursor:default}
.vcm .mpop{display:none;position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:6px;z-index:70;width:380px;max-width:92vw;background:#17181c;border:1px solid var(--g-line);box-shadow:0 8px 24px rgba(0,0,0,.65);padding:8px 12px 12px;white-space:normal}
.vcm:hover .mpop{display:block}
.mpop h4{margin:0 0 8px;font-size:13px;letter-spacing:0;text-transform:none;color:#fff;border-bottom:1px solid #3a3d44;padding-bottom:6px}
.mpg{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}
.mpg div{display:flex;align-items:center;gap:6px;font-size:12px;color:#e3e5e9;min-width:0}.mpg b{min-width:28px;text-align:right;font-weight:600}.mpg img{width:18px;height:18px}.mpg span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Tighter spacing (Settings): clearly smaller gaps between items, buckets and sections, in every theme (kept last so it wins) */
:root[data-gcompact="1"] .dc,:root[data-gcompact="1"] .dc.v,:root[data-gcompact="1"] .xg,:root[data-gcompact="1"] .ltiles{gap:2px!important}
:root[data-gcompact="1"] .dc{padding-top:1px!important;padding-bottom:3px!important;min-height:0!important} /* top/bottom only: the 6px side room that stops edge tiles and their hover ring being cut off stays */
/* Tighter spacing also packs the tiles and narrows each character column to fit them (the columns kept their full width before, so the room saved only turned into a wider gap between characters) */
:root[data-gcompact="1"] .inv{gap:calc(var(--t)*.06)!important}
:root[data-gcompact="1"] .dgrid:not(.phone):not(.sep){grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1 + (var(--iw,3) - 1)*.06) + 4px)) minmax(240px,1fr)!important}
:root[data-gcompact="1"] .dgrid.under:not(.phone):not(.sep){grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1 + (var(--iw,3) - 1)*.06) + 4px))!important}
:root[data-gcompact="1"] .dgrid.sep>.dsl{grid-template-columns:repeat(var(--n),calc(var(--t)*(var(--iw,3) + 1 + (var(--iw,3) - 1)*.06) + 4px))!important}
:root[data-gcompact="1"] .dsec{margin:4px 0 2px!important}
:root[data-gcompact="1"] .dgrid{column-gap:8px!important;row-gap:0!important}
/* Emblems: the name starts after the emblem's own picture (its left square), like DIM, so both stay readable */
:root .ch.em .cht{padding-left:52px!important}
:root[data-ui="dim"] .ch.em .cht{padding-left:46px!important}
:root[data-ui="d2"] .ch.em .cht{padding-left:66px!important}
`;
  document.head.appendChild(st4);


  const DEFSET = { lang: 'en', theme: 'dim', accent: '#7ab8e8', accentUser: '', bgdim: 45, tile: 44, scale: 100, power: true, emblems: true, postmaster: true, compact: false, sort: 'rarity',
    ui: 'beta', wview: 'gr', aview: 'gr', ornaments: true, locksync: false, clarity: 'both', single: false, charsort: 'recent', charorder: [], vgroup: 'none', armorsep: false, vaultunder: false, vaultsep: false, boxes: 'off', matchfirst: true, commrate: true, ownonly: false, sharerolls: false, invw: 3, hidecollect: false, pmbadge: true, pmkeep: false, pmmin: false, touchdrag: true, nrmark: true, dropalert: true, dropover: true, droprules: [], anim: 'subtle', cardart: true, glow: 55, starttab: 'vault', farmspaces: 3, sortkeys: null, cst: { 0: [0, 0, 0, 0, 0, 0], 1: [0, 0, 0, 0, 0, 0], 2: [0, 0, 0, 0, 0, 0] } };
  const SORTK = [['power', 'Power level'], ['name', 'Name'], ['type', 'Type'], ['rarity', 'Rarity'], ['stack', 'Stack size'], ['class', 'Required class'], ['tag', 'Tag (favorite, keep, junk, infuse, archive)'], ['season', 'Season'], ['dmg', 'Damage type'], ['champ', 'Anti-champion type'], ['mw', 'Masterworked'], ['crafted', 'Crafted'], ['tier', 'Tier']];
  const sortFromOld = (m) => { const on = m === 'power' ? ['power', 'rarity', 'name'] : m === 'name' ? ['name', 'power'] : m === 'tag' ? ['tag', 'power', 'rarity', 'name'] : ['rarity', 'power', 'name']; return [...on.map((k) => ({ k, d: 1, on: true })), ...SORTK.filter((q) => !on.includes(q[0])).map((q) => ({ k: q[0], d: 1, on: false }))]; };
  const fresh = () => JSON.parse(JSON.stringify(DEFSET));
  let SET = fresh();
  try { SET = { ...fresh(), ...(JSON.parse(localStorage.getItem('gt_settings')) || {}) }; } catch (e) {   }
  if (!SET.wv2) { SET.wview = 'gr'; SET.wv2 = 1; try { localStorage.setItem('gt_settings', JSON.stringify(SET)); } catch (e) {   } }
  const fixSort = () => {
    const ok = Array.isArray(SET.sortkeys) && SET.sortkeys.every((q) => q && SORTK.some((z) => z[0] === q.k));
    if (!ok) SET.sortkeys = sortFromOld(SET.sort);
    SORTK.forEach((z) => { if (!SET.sortkeys.some((q) => q.k === z[0])) SET.sortkeys.push({ k: z[0], d: 1, on: false }); });
    SET.sortkeys = SET.sortkeys.map((q) => ({ k: q.k, d: q.d === -1 ? -1 : 1, on: !!q.on }));
    if (!SET.cst || typeof SET.cst !== 'object') SET.cst = { ...DEFSET.cst };
    [0, 1, 2].forEach((i) => { if (!Array.isArray(SET.cst[i]) || SET.cst[i].length !== 6) SET.cst[i] = [0, 0, 0, 0, 0, 0]; });
    SET.invw = Math.max(3, Math.min(6, +SET.invw || 3));
    if (!Array.isArray(SET.charorder)) SET.charorder = [];
  };
  fixSort();
  const saveSet = () => { try { localStorage.setItem('gt_settings', JSON.stringify(SET)); } catch (e) {   } };
  window.__gtset = (k, v) => { SET[k] = v; saveSet(); }; window.__gtget = (k) => SET[k];
  const KEYS = [
    ['refresh', 'Reload the vault', 'r'], ['search', 'Jump to the search box', '/'], ['finder', 'Open the god roll finder', 'g'],
    ['lock', 'Lock or unlock the open item', 'l'], ['favorite', 'Tag the open item favorite', '!'], ['keep', 'Tag the open item keep', '@'],
    ['infuse', 'Tag the open item infuse', '#'], ['junk', 'Tag the open item junk', '$'], ['archive', 'Tag the open item archive', '%'],
    ['home', 'Go to Home', 'h'], ['vault', 'Go to Inventory', 'i'], ['loadouts', 'Go to Loadouts', 'o'], ['activity', 'Go to Activity', 'a'],
  ];
  const keyOf = (a) => { const u = SET.keys && SET.keys[a]; return u !== undefined ? u : (KEYS.find((k) => k[0] === a) || [])[2] || ''; };
  const keyNorm = (e) => (e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key || '');
  const keyAct = (e) => { if (SET.keyson === false) return ''; const k = keyNorm(e); if (!k) return ''; const hit = KEYS.find((q) => keyOf(q[0]) && keyOf(q[0]) === k); return hit ? hit[0] : ''; };
  const keyLabel = (k) => (!k ? 'None' : k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k);
  let keyEdit = '';
  const keysCard = () => `<div class="card sc" id="gtkeys"><h2>Shortcuts</h2>
      <div class="sx"><div class="sxt"><b>Use keyboard shortcuts</b><small>Off: no key does anything on its own (Esc still closes pop-ups).</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-sk="keyson"${SET.keyson !== false ? ' checked' : ''}><i></i></label></div></div>
      <p class="mute" style="margin:6px 0 6px">Click a key to change it, then press the new key. Backspace clears it, Escape cancels. Shortcuts do nothing while you are typing in a box.</p>
      <div class="kyl${SET.keyson === false ? ' off' : ''}">${KEYS.map(([a, lbl]) => `<div class="kyr"><span>${esc(lbl)}</span><button type="button" class="kyb${keyEdit === a ? ' ed' : ''}${keyOf(a) ? '' : ' none'}" data-ky="${a}">${keyEdit === a ? 'Press a key' : esc(keyLabel(keyOf(a)))}</button></div>`).join('')}
      <div class="kyr fx"><span>Open quick notes</span><kbd>Shift + N</kbd></div><div class="kyr fx"><span>Close a pop-up</span><kbd>Esc</kbd></div></div>
      <p><button class="g" data-sa="keyreset">Reset shortcuts</button></p></div>`;
  const rg = (at, h, s, l, a, w, ht) => `radial-gradient(${Math.round((w || 900) * 1.3)}px ${Math.round((ht || 520) * 1.4)}px at ${at},hsl(${h} ${s}% ${l}% / ${Math.min(.8, +(a * 1.7).toFixed(2))}),transparent 72%)`;
  const COLS = [
    ['beta', 'Night', 214, 30, '#f2b441', '#0b0e13'],
    ['dim', 'Graphite', 220, 6, '#7ab8e8', '#1b1c1f'],
    ['black', 'Black', 0, 0, '#d8dde5', '#000'],
    ['slate', 'Slate', 215, 14, '#9fb0c4', '#1b2128'],
    ['blue', 'Destiny Blue', 214, 40, '#6fc7ff', '#121c2a'],
    ['void', 'Void', 268, 30, '#b38cff', '#241a30'],
    ['ember', 'Ember', 20, 30, '#ff8a3d', '#2a1d16'],
    ['crimson', 'Crimson', 356, 34, '#ff5a5a', '#2a1418'],
    ['gold', 'Gold', 42, 34, '#f2c14e', '#29220f'],
    ['forest', 'Forest', 135, 25, '#5fd38a', '#1a2a1d'],
    ['teal', 'Teal', 178, 32, '#35e3cf', '#10282a'],
    ['rose', 'Rose', 320, 26, '#ff7ad9', '#2a1626'],
  ].map(([id, n, h, s, a, sw]) => ({ id, n, h, s, a, sw }));
  const BGREN = { 'rust-yard': 'cosmodrome-wall' };
  const BGS = [['', 'None'], ['topo', 'Contour lines'], ['blossom-tower', 'Blossom Tower'], ['memorial-garden', 'Memorial Garden'], ['europa-frost', 'Lunar Frost'], ['crimson-spire', 'Crimson Spire'], ['cube-mist', 'Cube Mist'], ['aurora-grove', 'Aurora Grove'], ['vortex', 'Vortex'], ['emerald-lake', 'Emerald Lake'], ['hanging-gardens', 'Hanging Gardens'], ['jupiter-rise', 'Jupiter Rise'], ['cosmodrome-wall', 'Cosmodrome Wall'], ['throne-marsh', 'Nessus'], ['shrouded-statue', 'Shrouded Statue'], ['frozen-array', 'Frozen Array'], ['europa-pyramid', 'Europa Pyramid'], ['tower-sunrise', 'Tower Sunrise'], ['open-valley', 'Open Valley'], ['traveler', 'The Traveler'], ['lantern-gate', 'Lantern Gate'], ['galaxy-pools', 'Galaxy Pools']];
  const BGV = { 'galaxy-pools': 2 }, bgQ = (id) => (BGV[id] ? '?v=' + BGV[id] : '');
  const isUbg = (id) => /^u-[a-f0-9]{12}$/.test(String(id || ''));
  let UBG = (() => { try { const a = JSON.parse(localStorage.getItem('gt.bgs.c') || '[]'); return Array.isArray(a) ? a.filter((x) => x && /^[a-f0-9]{12}$/.test(x.id)) : []; } catch (e) { return []; } })();
  let UBGBASE = (() => { try { const b = localStorage.getItem('gt.bgs.b') || ''; return /^https:\/\/[a-z0-9.-]+\/bg\/$/i.test(b) ? b : ''; } catch (e) { return ''; } })();
  let BGMETA = (() => { try { const m = JSON.parse(localStorage.getItem('gt.bgs.m') || '{}'); return { hide: Array.isArray(m.hide) ? m.hide : [], names: m.names && typeof m.names === 'object' ? m.names : {} }; } catch (e) { return { hide: [], names: {} }; } })();
  const bgMetaSet = (m) => { if (!m) return; BGMETA = { hide: Array.isArray(m.hide) ? m.hide : [], names: m.names && typeof m.names === 'object' ? m.names : {} }; try { localStorage.setItem('gt.bgs.m', JSON.stringify(BGMETA)); } catch (e) {   } };
  const bgAll = () => [...BGS.filter(([id]) => !id || !BGMETA.hide.includes(id)).map(([id, n]) => [id, (id && BGMETA.names[id]) || n]), ...UBG.map((x) => ['u-' + x.id, x.n])];
  const bgKnown = (id) => isUbg(id) || bgAll().some((b) => b[0] === id);
  const bgUrl = (id, thumb) => (isUbg(id) ? (UBGBASE ? UBGBASE + id.slice(2) : '') : `themes/${id}${thumb ? '_t' : ''}.jpg${bgQ(id)}`);
  const LOCK = { bray: { theme: 'beta', accent: '#f2b441', bg: 'traveler', n: 'Bray' }, manta: { theme: 'gold', accent: '#35e3cf', bg: 'lantern-gate', n: 'Manta' } };
  const LOCK_BASE = Object.keys(LOCK);
  const CLFONT = { manrope: ['Manrope', "'Manrope'"], inter: ['Inter Tight', "'Inter Tight'"], barlow: ['Barlow', "'Barlow'"], rajdhani: ['Rajdhani', "'Rajdhani'"], opensans: ['Open Sans', "'Open Sans'"], shantell: ['Shantell Sans', "'Shantell Sans'"], blinker: ['Blinker', "'Blinker'"] };
  const GFONT = { manrope: ['Manrope', '400;600;700;800'], intertight: ['Inter Tight', '400;600;700;800'], barlow: ['Barlow', '400;600;700'], rajdhani: ['Rajdhani', '400;600;700'], opensans: ['Open Sans', '400;600;700'],
    shantell: ['Shantell Sans', '400;600;700'], blinker: ['Blinker', '400;600;700'], exile: ['Exile', ''], oswald: ['Oswald', '400;600;700'], orbitron: ['Orbitron', '400;600;700'], exo2: ['Exo 2', '400;600;700'],
    teko: ['Teko', '400;600;700'], saira: ['Saira', '400;600;700'], chakrapetch: ['Chakra Petch', '400;600;700'], titillium: ['Titillium Web', '400;600;700'], russoone: ['Russo One', ''], bebasneue: ['Bebas Neue', ''],
    audiowide: ['Audiowide', ''], kanit: ['Kanit', '400;600;700'], montserrat: ['Montserrat', '400;600;700'], poppins: ['Poppins', '400;600;700'], robotocondensed: ['Roboto Condensed', '400;600;700'],
    spacegrotesk: ['Space Grotesk', '400;600;700'], sora: ['Sora', '400;600;700'], quantico: ['Quantico', '400;700'], michroma: ['Michroma', ''], lexend: ['Lexend', '400;600;700'], nunito: ['Nunito', '400;600;700'],
    play: ['Play', '400;700'], electrolize: ['Electrolize', ''], sharetechmono: ['Share Tech Mono', ''], rubik: ['Rubik', '400;600;700'], archivo: ['Archivo', '400;600;700'], josefin: ['Josefin Sans', '400;600;700'],
    cinzel: ['Cinzel', '400;600;700'], quicksand: ['Quicksand', '400;600;700'] };
  const gfStack = (id) => `'${GFONT[id][0]}','Manrope','Segoe UI',system-ui,sans-serif`;
  function gfLoad(ids) {
    const fam = [...new Set(ids.filter((id) => GFONT[id]))].map((id) => 'family=' + GFONT[id][0].replace(/ /g, '+') + (GFONT[id][1] ? ':wght@' + GFONT[id][1] : '')).join('&');
    let l = document.getElementById('gtgf'); if (!fam) { if (l) l.remove(); return; }
    const href = 'https://fonts.googleapis.com/css2?' + fam + '&display=swap';
    if (l && l.getAttribute('href') === href) return;
    if (!l) { l = document.createElement('link'); l.id = 'gtgf'; l.rel = 'stylesheet'; document.head.appendChild(l); }
    l.href = href;
  }
  let CLD = (() => { try { const o = JSON.parse(localStorage.getItem('gt.cl.c') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })();
  function clSync(cl) {
    if (cl && typeof cl === 'object') { CLD = cl; try { localStorage.setItem('gt.cl.c', JSON.stringify(cl)); } catch (e) {   } }
    Object.keys(LOCK).forEach((k) => { if (!LOCK_BASE.includes(k) && !CLD[k]) delete LOCK[k]; });
    Object.keys(CLD).forEach((k) => { if (!/^c-[a-f0-9]{8}$/.test(k)) return; const v = CLD[k] || {}; LOCK[k] = { theme: 'dim', accent: '#e8b84a', bg: 'topo', n: String(v.n || 'Style'), d: String(v.d || ''), who: Array.isArray(v.who) ? v.who : [], cl: true }; });
  }
  clSync();
  const isCl = (k) => !!(LOCK[k] && LOCK[k].cl);
  const clWho = (k) => { const w = (LOCK[k] && LOCK[k].who) || []; return w.length ? w.join(' and ') : 'its owner'; };
  const LOOKC = (() => { try { const o = JSON.parse(localStorage.getItem('gt.looks.c') || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })();
  const pubOf = (k) => { try { if (FLG.looks && Object.keys(FLG.looks).length) return FLG.looks[k] || {}; } catch (e) {   } return LOOKC[k] || {}; };
  const lookBg = (k) => { const v = pubOf(k).bg; return v && bgKnown(v) ? v : LOCK[k].bg; };
  const lockBgOf = (id) => (id ? LOCK_BASE.find((k) => lookBg(k) === id) || '' : '');
  const myLook = () => { try { return !!(LOCK[SET.ui] && (FLG.mylook === SET.ui || (isCl(SET.ui) && (FLG.mycl || []).includes(SET.ui)))); } catch (e) { return false; } };
  const lkDraft = (k) => (myLook() && SET.lkd && SET.lkd[k] && typeof SET.lkd[k] === 'object' ? SET.lkd[k] : null);
  const ANIMS = ['off', 'subtle', 'full'];
  const ownMotion = () => ({ bgdim: +SET.bgdim || 45, anim: ANIMS.includes(SET.anim) ? SET.anim : 'subtle', cardart: SET.cardart !== false, glow: SET.glow === undefined ? 55 : +SET.glow });
  function pubLook(k) {
    const p = pubOf(k);
    const L = { ...LOCK[k], ...ownMotion(), bg: lookBg(k) };
    if (p.theme && COLS.some((t) => t.id === p.theme)) L.theme = p.theme;
    if (/^#[0-9a-f]{6}$/i.test(String(p.accent || ''))) L.accent = p.accent;
    if (Number.isFinite(p.bgdim)) L.bgdim = p.bgdim; if (Number.isFinite(p.glow)) L.glow = p.glow;
    if (ANIMS.includes(p.anim)) L.anim = p.anim; if (typeof p.cardart === 'boolean') L.cardart = p.cardart;
    if (isCl(k)) L.font = CLFONT[p.font] ? p.font : 'manrope';
    if (GFONT[p.fh]) L.fh = p.fh; if (GFONT[p.fb]) L.fb = p.fb;
    return L;
  }
  const look = () => { const k = SET.ui; if (LOCK[k]) { const d = lkDraft(k); return d ? { ...pubLook(k), ...d } : pubLook(k); } return { theme: SET.theme, accent: SET.accent, bg: SET.bg, ...ownMotion() }; };
  const lookEdit = () => (LOCK[SET.ui] ? !!lkDraft(SET.ui) : !(SET.lk && SET.lk[SET.ui]));
  function setLook(o) {
    if (!lookEdit()) return false;
    if (LOCK[SET.ui]) SET.lkd = { ...(SET.lkd || {}), [SET.ui]: { ...lkDraft(SET.ui), ...o } }; else Object.assign(SET, o);
    return true;
  }
  const READY = { orbit: { n: 'Orbit', d: 'Destiny art behind everything, dark glass panels and a floating menu at the bottom.', theme: 'blue', accent: '#ff9466', bg: '', fonts: ['sora'] } };
  const EDIT = ['beta', ...Object.keys(READY)];
  function switchUi(to) {
    const from = SET.ui;
    if (to === from) return;
    SET.looks = SET.looks && typeof SET.looks === 'object' ? SET.looks : {};
    if (EDIT.includes(from)) SET.looks[from] = { theme: SET.theme, accent: SET.accent, bg: SET.bg };
    else if (!SET.looks.beta) SET.looks.beta = { theme: SET.theme, accent: SET.accent, bg: SET.bg };
    const sv = SET.looks[to] || (READY[to] ? { theme: READY[to].theme, accent: READY[to].accent, bg: bgKnown(READY[to].bg) ? READY[to].bg : '' } : null);
    if (EDIT.includes(to) && sv && typeof sv === 'object') { if (tById(sv.theme)) SET.theme = sv.theme; if (/^#[0-9a-f]{6}$/i.test(String(sv.accent))) SET.accent = sv.accent; SET.bg = typeof sv.bg === 'string' ? (BGREN[sv.bg] || sv.bg) : ''; }
    SET.ui = to;
  }
  const MIG = { solar: 'ember', arc: 'blue', stasis: 'blue', strand: 'forest', prism: 'void', aurora: 'teal', nebula: 'rose', midnight: 'blue', synth: 'rose', dawning: 'blue', gilded: 'gold', legion: 'crimson', hive: 'forest', vex: 'slate', taken: 'teal', fallen: 'ember', dreaming: 'rose',
    a_lantern: ['ember', ''], a_blossom: ['rose', 'blossom-tower'], a_memorial: ['blue', 'memorial-garden'], a_rust: ['ember', 'cosmodrome-wall'], a_europa: ['blue', 'europa-frost'], a_spire: ['crimson', 'crimson-spire'], a_mist: ['slate', 'cube-mist'], a_grove: ['forest', 'aurora-grove'], a_vortex: ['blue', 'vortex'], a_lake: ['teal', 'emerald-lake'], a_gardens: ['forest', 'hanging-gardens'] };
  const tById = (id) => COLS.find((t) => t.id === id);
  function migTheme() {
    const m = MIG[SET.theme];
    if (m) { if (Array.isArray(m)) { SET.theme = m[0]; if (!SET.bg) SET.bg = m[1]; } else SET.theme = m; }
    if (!tById(SET.theme)) SET.theme = 'dim';
    if (BGREN[SET.bg]) SET.bg = BGREN[SET.bg];
    if (SET.bg === undefined || !bgKnown(SET.bg)) SET.bg = '';
    if (SET.ui === 'd2') SET.ui = 'bray';
    if (['vanguard', 'vgscene', 'holo', 'gild'].includes(SET.ui)) switchUi('beta');
    if (SET.ui === 'dim' || SET.ui === 'pf' || !SET.ui) SET.ui = 'beta';
  }
  const hs = (t, l, a) => `hsl(${t.h} ${t.s}% ${l}%${a !== undefined && a !== '' ? ' / ' + a : ''})`;
  (() => {
    const CLASSIC = { dim: ['#0e0f11', '#1b1c1f', '#17181b', '#101113'], black: ['#000', '#0b0b0c', '#050506', '#000'], blue: ['#0a1018', '#121c2a', '#0e1622', '#0a121c'], ember: ['#120d0b', '#1f1713', '#19120f', '#120d0b'], void: ['#0f0a14', '#1b1424', '#150f1d', '#0f0a14'], forest: ['#0b110d', '#141f17', '#101a13', '#0b110d'] };
    const rgba = (hex, a) => { const x = hex.length === 4 ? hex.slice(1).split('').map((c) => c + c).join('') : hex.slice(1); return `rgba(${[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).join(',')},${a})`; };
    const cs = COLS.map((t) => {
      const sel = t.id === 'dim' ? ':root:not([data-gt])' : `:root[data-gt="${t.id}"]`, c = CLASSIC[t.id];
      const tint = t.id === 'beta' ? '--g-tb:#06080c;--g-tp:rgba(16,20,27,.78);--g-ts:#0f1319;--g-tg:rgba(64,110,160,.12)'
        : t.id === 'black' ? '--g-tb:#000;--g-tp:rgba(12,12,13,.8);--g-ts:#0b0b0c;--g-tg:rgba(255,255,255,.04)'
        : `--g-tb:${hs(t, 3.5)};--g-tp:${hs(t, 8.5, .78)};--g-ts:${hs(t, 8)};--g-tg:hsl(${t.h} ${Math.max(t.s, 45)}% 45% / .14)`;
      const base = t.id === 'beta' ? '' : c ? '' : `--g-bg:${hs(t, 5)};--g-panel:${hs(t, 9.5)};--g-col:${hs(t, 7.5)};--g-line:${hs(t, 19)};--g-deep:${hs(t, 4.5)};--g-btn:${hs(t, 13)};--g-solid:${hs(t, 9.5)};`;
      const see = t.id === 'beta' ? '' : c ? `--g-panel:${rgba(c[1], .76)};--g-col:${rgba(c[2], .66)};--g-deep:${rgba(c[3], .8)};--g-solid:${c[1]}` : `--g-panel:${hs(t, 9.5, .74)};--g-col:${hs(t, 7.5, .66)};--g-deep:${hs(t, 4.5, .8)}`;
      return `${sel}{${base}${tint}}` + (see ? `\n${sel}[data-gx="1"]{${see}}` : '');
    }).join('\n');
    const el = document.createElement('style'); el.id = 'gtth';
    el.textContent = cs + `
:root[data-gx="1"] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--g-layers);background-size:cover;background-position:center;background-repeat:no-repeat;transition:opacity .45s ease}
:root[data-bghold] body::before{opacity:0!important}:root[data-anim=off] body::before{transition:none}
:root[data-gx="1"][data-dark="1"] header,:root[data-gx="1"][data-dark="1"] nav{background:var(--g-panel)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
:root[data-gx="1"] #vault .card,:root[data-gx="1"] #loadouts .card,:root[data-gx="1"] #triumphs .card,:root[data-gx="1"] #organizer .card,:root[data-gx="1"] #optimizer .card,:root[data-gx="1"] #settings .card,:root[data-gx="1"] section.gdark .card{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.kyl{display:grid;grid-template-columns:1fr 1fr;gap:2px 22px}.kyr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid var(--g-line,#2b2e33);font-size:13.5px;color:#d7dae0}.kyb,.kyr kbd{min-width:38px;padding:4px 9px!important;border:1px solid #4a4d54!important;border-bottom-width:2px!important;border-radius:5px!important;background:#15171b!important;color:#fff!important;font:600 12.5px/1.2 ui-monospace,Consolas,monospace!important;letter-spacing:0!important;text-transform:none!important;text-align:center;cursor:pointer}.kyr kbd{cursor:default;color:#aeb3bb!important}.kyb.none{color:#8b8f97!important;border-style:dashed!important}.kyb.ed{border-color:var(--g-accent,#7ab8e8)!important;color:var(--g-accent,#7ab8e8)!important}@media (max-width:1100px){.kyl{grid-template-columns:1fr}}
.thh{grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:0;text-transform:none;color:var(--mute)}.thh:first-child{margin-top:0}
.th i.thc{position:relative}.th i.thc b{position:absolute;right:-3px;bottom:-3px;width:11px;height:11px;border-radius:50%;border:2px solid var(--g-solid,#15171b)}
.acs{display:flex;flex-wrap:wrap;gap:7px;align-items:center}.acs .acw{box-sizing:border-box;width:24px;height:24px;border-radius:50%;cursor:pointer;border:2px solid transparent;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35);padding:0}.acs .acw.on{border-color:#fff}.acs .acw:focus-visible{outline:2px solid #fff;outline-offset:2px}.acs input[type=color]{width:34px;height:26px;padding:0;border:0;background:none;cursor:pointer}
.bgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:6px 0 10px}.bgs .bgo{position:relative;height:64px;border-radius:9px;overflow:hidden;cursor:pointer;border:2px solid transparent;background:#0e1014 center/cover no-repeat;display:flex;align-items:flex-end;padding:6px 8px;font-size:12px;font-weight:600;color:#fff;text-shadow:0 1px 3px #000}.bgs .bgo::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(0,0,0,.7))}.bgs .bgo span{position:relative}.bgs .bgo.on{border-color:var(--g-accent,#7ab8e8)}.bgs .bgo.lk{cursor:not-allowed}.bgs .bgo.lk::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.42)}.bgs .bgo.lk.on::after{background:rgba(0,0,0,.12)}.bgs .bgo .lki{position:absolute;top:6px;right:6px;z-index:2;width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;filter:drop-shadow(0 1px 2px #000)}.bgs .bgo span{z-index:2}.bgs .bgo small{display:block;font-size:10.5px;font-weight:600;opacity:.8}.lkw.on .sg,.lkw.on .acs>:not(.lkb),.lkw.on .bgo{pointer-events:none}.lkw.on .th:not(.on),.lkw.on .acw:not(.on),.lkw.on .bgo:not(.on){opacity:.35}.lkw.on .sx .sxc{opacity:.5}.bgs .bgo.off{opacity:.3;pointer-events:none}.lkb{margin-left:auto;display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 13px 0 10px!important;border-radius:999px!important;border:1px solid var(--g-line,#3a3d43)!important;background:rgba(255,255,255,.04)!important;color:#dfe4ea!important;font-size:12.5px!important;font-weight:700;letter-spacing:.02em!important;text-transform:none!important;cursor:pointer}.lkb .lki{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}.lkb:hover:not([disabled]){border-color:var(--g-accent,#7ab8e8)!important}.lkb:not(.on){border-color:var(--g-accent,#7ab8e8)!important;background:var(--g-accent-soft,rgba(122,184,232,.16))!important;color:#fff!important}.lkb:not(.on) .lki{stroke:var(--g-accent,#7ab8e8)}.lkb[disabled]{opacity:.55;cursor:default}.lkn.open{border-color:var(--g-accent,#7ab8e8)}.lkn .lkm{display:block;font-style:normal;margin-top:4px;color:#fff;font-weight:600}.lkn{display:flex;gap:10px;align-items:flex-start;margin:10px 0 4px;padding:10px 12px;border-radius:10px;background:var(--g-accent-soft,rgba(122,184,232,.16));border:1px solid var(--g-line,#2b2e33);font-size:13px;line-height:1.4}.lkn .lki{flex:none;width:18px;height:18px;fill:none;stroke:var(--g-accent,#7ab8e8);stroke-width:2;stroke-linecap:round;margin-top:1px}.bgs .bgo.none{background:repeating-linear-gradient(135deg,#15171b 0 8px,#1b1e23 8px 16px)}`;
    document.head.appendChild(el);
  })();
  const ACCS = ['#f2b441', '#7ab8e8', '#6fc7ff', '#b38cff', '#ff8a3d', '#ff5a5a', '#f2c14e', '#5fd38a', '#35e3cf', '#ff7ad9', '#d8dde5'];
  const GRADACC = '#ffb23f', gradOn = (L) => LOCK_BASE.includes(SET.ui) && String(L.accent).toLowerCase() === GRADACC;
  function bgLayers(L) {
    const t = tById(L.theme) || COLS[1], d = Math.max(.25, Math.min(.9, (+L.bgdim || 45) / 100));
    const veil = t.id === 'black' ? [`rgba(0,0,0,${(d - .12).toFixed(2)})`, `rgba(0,0,0,${Math.min(.97, d + .12).toFixed(2)})`] : t.id === 'beta' ? [`rgba(6,8,12,${(d - .12).toFixed(2)})`, `rgba(6,8,12,${Math.min(.97, d + .12).toFixed(2)})`] : [hs(t, 4, (d - .12).toFixed(2)), hs(t, 4, Math.min(.97, d + .12).toFixed(2))];
    const glow = `radial-gradient(1400px 800px at 50% -10%,hsl(${t.h} ${Math.max(t.s, 40)}% 45% / .22),transparent 70%)`;
    if (L.bg === 'topo') return `url(topo.svg),${glow},${t.id === 'beta' ? '#06080c' : t.id === 'black' ? '#000' : hs(t, 4)}`;
    const u = bgUrl(L.bg); if (!u) return `${glow},${hs(t, 4)}`;
    return `linear-gradient(180deg,${veil[0]},${veil[1]}),url("${u}"),${glow},${hs(t, 4)}`;
  }
  function applySet() {
    gtLang.set(SET.lang || 'en'); migTheme();
    const r = document.documentElement;
    const L = look();
    if (L.theme === 'dim') r.removeAttribute('data-gt'); else r.setAttribute('data-gt', L.theme);
    r.setAttribute('data-gx', L.bg ? '1' : '0'); r.setAttribute('data-gan', '0'); r.setAttribute('data-gbg', L.bg || 'none');
    if (L.bg) r.style.setProperty('--g-layers', bgLayers(L)); else r.style.removeProperty('--g-layers');
    r.style.setProperty('--g-dim', String(Math.max(.25, Math.min(.9, (+L.bgdim || 45) / 100))));
    const ui = ['beta', 'bray', 'manta'].includes(SET.ui) || READY[SET.ui] || isCl(SET.ui) ? SET.ui : 'beta';
    r.setAttribute('data-ui', 'beta'); r.setAttribute('data-uin', isCl(ui) ? 'cl' : ui);
    const lk = !!LOCK[ui], fb = lk && GFONT[L.fb] ? L.fb : '', fh = lk && GFONT[L.fh] ? L.fh : '';
    if (fb) r.style.setProperty('--b-font', gfStack(fb)); else if (isCl(ui)) r.style.setProperty('--b-font', (CLFONT[L.font] || CLFONT.manrope)[1] + ",'Manrope','Segoe UI',system-ui,sans-serif"); else r.style.removeProperty('--b-font');
    if (fh) { r.style.setProperty('--h-font', gfStack(fh)); r.setAttribute('data-gfh', fh); } else { r.style.removeProperty('--h-font'); r.removeAttribute('data-gfh'); }
    gfLoad([fb, fh, ...((READY[ui] && READY[ui].fonts) || [])]);
    r.setAttribute('data-anim', ANIMS.includes(L.anim) ? L.anim : 'subtle'); r.setAttribute('data-cardart', L.cardart === false ? '0' : '1');
    if (gradOn(L)) r.setAttribute('data-agrad', '1'); else r.removeAttribute('data-agrad');
    r.style.setProperty('--gt-glow', String(Math.max(0, Math.min(100, +L.glow)) / 100));
    r.setAttribute('data-gcompact', SET.compact ? '1' : '0'); r.setAttribute('data-gpower', SET.power ? '1' : '0');
    r.style.setProperty('--gt-t', SET.tile + 'px'); if (window.__gtfitscale) window.__gtfitscale(); else r.style.setProperty('--gt-z', SET.scale / 100);
    const sAcc = (() => { try { const a = window.__gtSite && window.__gtSite().accent; return /^#[0-9a-f]{6}$/i.test(a || '') ? a : ''; } catch (e) { return ''; } })();
    const ac0 = /^#[0-9a-f]{6}$/i.test(String(L.accent)) ? L.accent : '#7ab8e8', ac = sAcc && ac0.toLowerCase() === '#7ab8e8' ? sAcc : ac0, rgb = [1, 3, 5].map((i) => parseInt(ac.slice(i, i + 2), 16));
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }, lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
    const light = lum > 0.3, a2 = light ? ac : '#' + rgb.map((c) => Math.round(c * 0.62).toString(16).padStart(2, '0')).join('');
    r.style.setProperty('--g-accent', ac); r.style.setProperty('--g-accent2', a2); r.style.setProperty('--g-on-accent', light ? '#15171b' : '#ffffff');
    r.style.setProperty('--g-accent-soft', 'rgba(' + rgb.join(',') + ',.16)');
  }
  applySet();
  try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => window.dispatchEvent(new Event('resize'))); } catch (e) {   }
  let UPD = { state: 'idle', current: '', canUpdate: false };
  const toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast);
  function drawToast() {
    const u = UPD;
    if (u.state === 'ready') { toast.innerHTML = 'Update ' + esc(u.version) + ' is ready. <button class="b" id="tinst">Restart to install</button>'; toast.classList.add('on'); const b = document.getElementById('tinst'); if (b) b.onclick = () => window.gt.updInstall(); }
    else if (u.state === 'downloading') { toast.textContent = 'Downloading update ' + (u.version || '') + ' ' + (u.pct || 0) + '%'; toast.classList.add('on'); }
    else toast.classList.remove('on');
  }
  const settingsSec = document.createElement('section'); settingsSec.id = 'settings'; settingsSec.className = 'gdark';
  document.querySelector('main').appendChild(settingsSec);
  const sBtn = document.createElement('button'); sBtn.textContent = 'Settings'; sBtn.dataset.t = 'settings'; sBtn.onclick = () => { if (window.gt && gt.pfaStatus && PFA) gt.pfaStatus().then((r) => { if (r && JSON.stringify(r) !== JSON.stringify(PFA)) { PFA = r; flagsLoad(); if (settingsSec.classList.contains('on')) drawSettings(); } }).catch(() => {}); const had = settingsSec.firstChild; if (!had) drawSettings(); show('settings'); if (had) requestAnimationFrame(() => setTimeout(drawSettings, 0)); }; nav.appendChild(sBtn);
  let WL = null, WLMSG = '', WLV = 0, OWNBUSY = false;
  const WLD = { wlurl: '', wltext: '' };
  const AEG = (f) => 'https://raw.githubusercontent.com/charlesxcaliber/DIMAegisWeaponWishlist/main/MrCharlesWishlist_' + f + '.txt';
  const WLPRE = [['Voltron (big community list)', 'https://raw.githubusercontent.com/48klocs/dim-wish-list-sources/master/voltron.txt'], ['Choosy Voltron (stricter)', 'https://raw.githubusercontent.com/48klocs/dim-wish-list-sources/master/choosy_voltron.txt'],
    ['Aegis S grade, 1 perk per column', AEG('MRS_PPC1'), 'aeg', 1], ['Aegis A grade, 2 perks per column', AEG('MRA_PPC2'), 'aeg', 1], ['Aegis S grade, 2 perks per column', AEG('MRS_PPC2'), 'aeg', 1], ['Aegis S grade, 3 perks per column', AEG('MRS_PPC3'), 'aeg', 1]];
  const wlKey = (u) => String(u || '').split('?')[0].split('/').pop().toLowerCase();
  let wlDefBusy = false;
  async function wlDefaults() {
    if (SET.wlDef || wlDefBusy || !window.gt || !gt.wlSet) return;
    wlDefBusy = true; SET.wlDef = 1; saveSet();
    const have = new Set(((WL && WL.lists) || []).map((l) => wlKey(l.url)));
    const urls = WLPRE.filter((q) => q[3] && !have.has(wlKey(q[1]))).map((q) => q[1]);
    if (urls.length) { try { const o = await gt.wlSet({ url: urls.join(' ') }); WL = o && o.lists && o.lists.length ? o : WL; } catch (er) {   } }
    wlDefBusy = false; WLV++; window.dispatchEvent(new Event('gtwl')); drawSettings(); if (window.__gtRender) window.__gtRender();
  }
  function vShown() { if (window.__gtVShown) return; window.__gtVShown = 1; setTimeout(() => window.dispatchEvent(new Event('gtvshown')), 60); }
  setTimeout(vShown, 4000);
  function afterVault(f) { const go = () => (window.requestIdleCallback || ((g) => setTimeout(g, 300)))(f, { timeout: 1500 }); if (window.__gtVShown) setTimeout(go, 60); else window.addEventListener('gtvshown', go, { once: true }); }
  window.__gtAfterVault = afterVault;
  const wlClean = (er) => String((er && er.message) || er).replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
  const wlLoad = (wait) => { if (window.gt && window.gt.wlGet) window.gt.wlGet(wait ? { wait: 1 } : {}).then((o) => { WL = o && o.lists && o.lists.length ? o : null; WLV++; drawSettings(); if (window.__gtRender) window.__gtRender(); if (!wait) wlDefaults(); if (o && o.bg && !wait) wlLoad(true); }).catch(() => {}); };
  const wcache = {};
  function unrated(x) {
    if (!WL || !x || !x.pk || x.r !== 'Legendary' || !WEAPON.has(x.b) || x.pm) return false;
    const a = WL.rolls[x.h]; return !(a && a.length) && !wish(x).v;
  }
  const SRE = /\bTier:\s*S\b/i, GODT = /god/i, GODN = /\bgod ?roll\b/i, NOTGOD = /\b(not|no|isn'?t|never|almost|near)\b[^.]{0,20}\bgod ?roll/i;
  const gcache = {};
  function rollMode(r, note) {
    const t = String(r[3] || '').toLowerCase(), e = /pve/.test(t), v = /pvp/.test(t);
    if (e !== v) return e ? 'pve' : 'pvp';
    const ne = /\bpve\b/i.test(note), nv = /\bpvp\b/i.test(note);
    if (ne !== nv) return ne ? 'pve' : 'pvp';
    return r[4] ? 'pve' : '';
  }
  const grMode = () => (SET.grmode === 'pve' || SET.grmode === 'pvp' ? SET.grmode : 'all');
  function godInfo(x) {
    if (!WL || !x || !x.pk) return null;
    const mode = grMode(), k = x.id + ':' + WLV + ':' + mode; if (k in gcache) return gcache[k];
    if (mode === 'all') {
      const a = godScan(x, 'pve'), b = godScan(x, 'pvp');
      const best = !a ? b : !b ? a : b.score > a.score ? b : a;
      if (best) best.modes = [a, b].filter((q) => q && q.gr === best.gr && q.md).map((q) => q.md).filter((m, i, l) => l.indexOf(m) === i);
      return (gcache[k] = best);
    }
    const one = godScan(x, mode); if (one) one.modes = one.md ? [one.md] : [];
    return (gcache[k] = one);
  }
  function godScan(x, mode) {
    const P = new Set(x.pk), cols = Array.isArray(x.pc) ? x.pc : [], pn = (D && D.pn) || {}, oo = Array.isArray(x.oo) ? x.oo : [];
    let best = null;
    for (const r of WL.rolls[x.h] || []) {
      if (r[2]) continue;
      if (typeof r[0] === 'string') r[0] = r[0] ? r[0].split(',').map(Number) : [];
      if (!r[0].length || !r[0].every((h) => P.has(h))) continue;
      const note = String(typeof r[1] === 'number' ? (WL.notes || [])[r[1]] || '' : r[1] || '');
      const md = rollMode(r, note); if (md && md !== mode) continue;
      const god = GODT.test(r[3] || '') || (GODN.test(note) && !NOTGOD.test(note)), top = god || SRE.test(note);
      if (!top) continue;
      const R = new Set(r[0]), RN = new Set(r[0].map((h) => pn[h]).filter(Boolean)), named = (h) => R.has(h) || (!!pn[h] && RN.has(pn[h]));
      const inNow = cols.length >= 2 && cols.every((c) => named(c[0])), ogOk = !oo.some((h) => R.has(h)) || (x.og && named(x.og));
      const canAll = cols.length >= 2 && cols.every((c) => c.some((h) => R.has(h)));
      const gr = inNow && ogOk && (r[4] === 1 || god) ? 'S' : 'R';
      const score = (gr === 'S' ? 100 : 0) + (canAll ? 10 : 0) + (r[4] ? 4 - Math.min(3, r[4]) : 0);
      if (!best || score > best.score) best = { gr, canAll, roll: r, score, md };
      if (gr === 'S' && r[4] === 1) break;
    }
    return best;
  }
  const modeChip = (x) => { const gi = godInfo(x), m = (gi && gi.modes) || []; return m.length ? `<span class="gpmd">${m.map((q) => (q === 'pve' ? 'PvE' : 'PvP')).join(' + ')}</span>` : ''; };
  function grade(x) {
    const gi = godInfo(x); if (gi) return gi.gr;
    const w = wish(x);
    if (w.v > 0) return 'A';
    if (w.v < 0) return 'D';
    return unrated(x) ? '?' : 'C';
  }
  window.__gtExpert = (h) => {
    const out = {}; if (!WL) return out;
    for (const md of ['pve', 'pvp']) {
      let best = null, bs = -1;
      for (const q of WL.rolls[h] || []) {
        if (q[2] || !q[0] || !q[0].length) continue;
        const note = String(typeof q[1] === 'number' ? (WL.notes || [])[q[1]] || '' : q[1] || ''), m = rollMode(q, note); if (m && m !== md) continue;
        if (!m && md === 'pvp') continue;
        const sc = q[4] === 1 ? 4 : GODT.test(q[3] || '') || (GODN.test(note) && !NOTGOD.test(note)) ? 3 : SRE.test(note) ? 2 : 1;
        if (sc > bs) { bs = sc; best = q; }
      }
      if (best) out[md] = (typeof best[0] === 'string' ? best[0].split(',') : best[0]).map(Number);
    }
    return out;
  };
  window.__gtgrade = (id) => { const x = byId(id); return x ? grade(x) : ''; };
  function wish(x) {
    const r = wish0(x), T = window.__gtt, h = T && T.hit ? T.hit(x) : null;
    if (!h) return r;
    return { v: 1, notes: ['Target: ' + h.name].concat(r.v === 1 ? r.notes : []).slice(0, 3), tags: r.tags, perks: new Set([...r.perks, ...h.perks]) };
  }
  function wishRoll(x) {
    if (!WL || !x.pk) return null;
    const P = new Set(x.pk);
    for (const r of [...(WL.rolls[x.h] || []), ...(WL.rolls['*'] || [])]) {
      if (typeof r[0] === 'string') r[0] = r[0] ? r[0].split(',').map(Number) : [];
      if (r[0].length && r[0].every((h) => P.has(h))) return r;
    }
    return null;
  }
  function wish0(x) {
    if (!WL || !x.pk) return { v: 0, notes: [], tags: [], perks: new Set() };
    const k = x.id + ':' + WLV; if (wcache[k]) return wcache[k];
    const gi = godInfo(x), r = (gi && gi.roll) || wishRoll(x), perks = new Set();
    if (!r) return (wcache[k] = { v: 0, notes: [], tags: [], perks });
    const note = String(typeof r[1] === 'number' ? (WL.notes || [])[r[1]] || '' : r[1] || '');
    if (!r[2]) r[0].forEach((h) => { perks.add(h); const nm = D && D.pn && D.pn[h]; if (nm) perks.add(nm); });
    return (wcache[k] = { v: r[2] ? -1 : 1, notes: note ? [note.length > 170 ? note.slice(0, 167) + '...' : note] : [], tags: r[3] ? [...new Set(r[3].split(','))] : [], perks, roll: r });
  }
  const wlAgo = (t) => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 120 ? m + ' minutes ago' : m < 2880 ? Math.round(m / 60) + ' hours ago' : Math.round(m / 1440) + ' days ago'; };
  const WL_OK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#4caf50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  const WL_BAD = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#e0a030" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v9M12 18.5v.5"/></svg>';
  function wlCard() {
    const lists = (WL && WL.lists) || [];
    const have = new Set(lists.map((l) => wlKey(l.url)).filter(Boolean));
    const rows = lists.map((l) => `<div class="wlr${l.err ? ' bad' : ''}"><span class="wlk" title="${l.err ? esc(l.err) : 'Loaded'}">${l.err ? WL_BAD : WL_OK}</span><div class="wlt"><b>${esc(l.id === 'mine' ? window.__gtWlName() : l.title || (l.url ? l.url.split('/').pop() : 'Wish list'))}</b>${l.desc ? `<span>${esc(l.desc)}</span>` : ''}<small>${(+l.n || 0).toLocaleString()} roll${+l.n === 1 ? '' : 's'} &middot; ${l.url ? 'updated ' + wlAgo(l.at) : 'pasted or uploaded'}${l.err ? ' &middot; <i class="er">' + esc(String(l.err).replace(/\.$/, '')) + '. Using the saved copy.</i>' : ''}</small></div><button class="g" data-sa="wlrm" data-id="${esc(l.id)}" title="Remove this list">Remove</button></div>`).join('');
    return `<div class="card"><h2>Wish lists</h2><p class="mute">Weapons with a roll from one of your lists get a thumbs up in the vault and in the weapon's perk list, like DIM. Trash rolls get a thumbs down. Search with <code>is:wishlist</code>, <code>is:trashlist</code> or <code>wishlistnotes:word</code>. Lists are saved on ${GT_HERE} and linked ones refresh on their own every few hours.</p>
    <div class="sx"><div class="sxt"><b>Use only my own rolls</b><small>For players who already know what they want. Turns off the linked wish lists, the community perk ratings and the ? mark on unrated weapons, so only your own rolls (My wish list, below) and any lists you pasted or uploaded decide thumbs up and god rolls. Turn it off again to get everything back.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-own="1"${SET.ownonly ? ' checked' : ''}${OWNBUSY ? ' disabled' : ''}><i></i></label></div></div>
    ${lists.length ? `<div class="wll">${rows}</div><p class="mute">${(+WL.n || 0).toLocaleString()} roll${+WL.n === 1 ? '' : 's'} in total from ${lists.length} list${lists.length === 1 ? '' : 's'}.</p>` : '<p class="mute"><b>No wish lists yet.</b> Add one below.</p>'}
    ${WLMSG ? `<p class="wlmsg${/^(Could not|Enter|Paste|Nothing|No |That|The |Wish|Failed|https)/.test(WLMSG) ? ' bad' : ''}">${esc(WLMSG)}</p>` : ''}
    <div class="thh">Ready-made lists</div><p class="mute" style="margin:2px 0 6px">Click to turn a list on or off.</p>
    <div class="sg wlps">${WLPRE.map((p, i) => { const on = have.has(wlKey(p[1])); return `<div class="th${on ? ' on' : ''}" data-wp="${i}" role="switch" aria-checked="${on}" tabindex="0">${on ? '&#10003; ' : '+ '}${esc(p[0])}</div>`; }).join('')}</div>
    <div class="sr"><label>Link</label><input id="wlurl" placeholder="https://.../wishlist.txt (one or several links)" value="${esc(WLD.wlurl)}" style="flex:1"><button class="g" data-sa="wlpl">Paste</button><button class="b" data-sa="wlload">Add list</button></div>
    <p><button class="g" data-sa="wlfile">Upload a file…</button> <button class="g" data-sa="wlrefresh">Refresh all</button> ${lists.length ? '<button class="g" data-sa="wlclear">Remove all</button>' : ''}<input type="file" id="wlfile" accept=".txt,text/plain" hidden></p>
    <div class="sx"><div class="sxt"><b>Mark weapons no list has rated yet</b><small>A small <span style="color:#ffd27a;font-weight:700">?</span> on legendary weapons that none of your lists mention, so a blank tile always means "not a keeper". Search <code>is:unrated</code>.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-sk="nrmark"${SET.nrmark !== false ? ' checked' : ''}><i></i></label></div></div>
    <p><button class="b" data-sa="grf">&#128269; Open the god roll finder</button></p>
    <textarea id="wltext" placeholder="Or paste wish list text here (lines starting with dimwishlist:)" style="width:100%;height:56px">${esc(WLD.wltext)}</textarea><p><button class="g" data-sa="wlpt">Paste from clipboard</button> <button class="g" data-sa="wlpaste">Add pasted text</button></p></div>`;
  }
  async function ownToggle(on) {
    if (OWNBUSY || !window.gt || !gt.wlRemove || !gt.wlSet) return;
    OWNBUSY = true; WLMSG = on ? 'Switching to only your own rolls…' : 'Bringing the lists back…'; drawSettings();
    try {
      if (on) {
        const linked = ((WL && WL.lists) || []).filter((l) => l.url);
        SET.ownprev = { urls: linked.map((l) => l.url).slice(0, 20), commrate: SET.commrate !== false, nrmark: SET.nrmark !== false };
        SET.ownonly = true; SET.commrate = false; SET.nrmark = false; saveSet();
        let n = 0;
        for (const l of linked) { try { const o = await gt.wlRemove({ id: l.id }); WL = o && o.lists && o.lists.length ? o : null; n++; } catch (er) {   } }
        WLMSG = (n ? 'Turned off ' + n + ' linked list' + (n === 1 ? '' : 's') + '. ' : '') + 'Only your own rolls count now.';
      } else {
        const p = SET.ownprev || {};
        SET.ownonly = false; SET.commrate = p.commrate !== false; SET.nrmark = p.nrmark !== false; delete SET.ownprev; saveSet();
        const have = new Set(((WL && WL.lists) || []).map((l) => wlKey(l.url)).filter(Boolean));
        let n = 0;
        for (const u of (Array.isArray(p.urls) ? p.urls : [])) { if (have.has(wlKey(u))) continue; try { const o = await gt.wlSet({ url: u }); if (o && o.lists && o.lists.length) WL = o; n++; } catch (er) {   } }
        WLMSG = n ? 'Turned ' + n + ' list' + (n === 1 ? '' : 's') + ' and the community ratings back on.' : 'Community ratings are back on.';
      }
    } catch (er) { WLMSG = wlClean(er); }
    OWNBUSY = false; WLV++; window.dispatchEvent(new Event('gtwl')); applySet(); drawSettings(); if (window.__gtRender) window.__gtRender();
  }
  const CSTN = ['Weapons', 'Health', 'Class', 'Grenade', 'Super', 'Melee'];
  const NUMK = new Set(['invw', 'farmspaces']);
  const LKI = '<svg class="lki" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  function themeGrid() {
    const L = look();
    return COLS.map((t) => `<div class="th${L.theme === t.id ? ' on' : ''}" data-th="${t.id}"><i class="thc" style="background:${t.sw}"><b style="background:${t.a}"></b></i>${esc(t.n)}</div>`).join('');
  }
  const LKO = '<svg class="lki" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 017.6-1.8"/></svg>';
  function lockBtn() {
    const k = SET.ui, own = LOCK[k], mine = myLook(), on = !lookEdit();
    if (own && !mine) { const who = own.cl ? clWho(k) : own.n; return `<button type="button" class="lkb on" disabled title="Only ${esc(who)} can change the ${esc(own.n)} style" aria-label="Locked: only ${esc(who)} can change this style">${LKI}<span>Locked</span></button>`; }
    const tip = on ? (own ? 'Unlock to change your style. Only you see the changes until you lock it again.' : 'Unlock to change your look') : (own ? 'Lock to send this look to everyone using the ' + own.n + ' style' : 'Lock to keep this look as it is');
    return `<button type="button" class="lkb${on ? ' on' : ''}${LKBUSY ? ' busy' : ''}" data-lk="1" aria-pressed="${on}" title="${tip}"${LKBUSY ? ' disabled' : ''}>${on ? LKI : LKO}<span>${LKBUSY ? 'Sending…' : on ? 'Locked' : 'Unlocked'}</span></button>`;
  }
  let LKBUSY = false, LKMSG = '';
  const accGrid = () => { const L = look(), ed = lookEdit(); return `<div class="acs">${ACCS.map((c) => `<div role="button" tabindex="0" class="acw${String(L.accent).toLowerCase() === c ? ' on' : ''}" data-acc="${c}" style="background:${c}" title="${c}" aria-label="Accent ${c}"${ed ? '' : ' aria-disabled="true"'}></div>`).join('')}${LOCK_BASE.includes(SET.ui) && myLook() ? `<button type="button" class="acg${gradOn(L) ? ' on' : ''}" data-acc="${GRADACC}" title="Use the Pathfinder logo colours as the accent"${ed ? '' : ' disabled'}>Gradient</button>` : ''}<input type="color" data-sk="accent" value="${esc(L.accent)}" title="Any colour"${ed ? '' : ' disabled'}>${lockBtn()}</div>`; };
  const bgAdmin = () => { try { return ['owner', 'founder'].includes(FLG.role); } catch (e) { return false; } };
  let BGMSG = '';
  const bgGrid = () => { const L = look(), me = myLook() ? SET.ui : '', adm = bgAdmin(); return `<div class="bgs">${bgAll().map(([id, n]) => { const lk0 = lockBgOf(id), lk = lk0 && lk0 !== me ? lk0 : ''; return `<div class="bgo${id ? '' : ' none'}${lk ? ' lk' : ''}${(L.bg || '') === id ? ' on' : ''}${!id && LOCK[SET.ui] ? ' off' : ''}" data-bg="${id}"${lk ? ` title="${(L.bg || '') === id ? `You can keep using it, but once you pick another picture it stays ${LOCK[lk].n}'s` : `Locked: only the ${LOCK[lk].n} style uses this picture`}"` : ''}${id === 'topo' ? ' style="background-image:url(topo.svg);background-color:#0b0e13;background-size:180%"' : id && bgUrl(id, true) ? ` style="background-image:url('${esc(bgUrl(id, true))}')"` : ''}>${lk ? LKI : ''}<span>${esc(n)}${lk ? `<small>${LOCK[lk].n} only</small>` : isUbg(id) ? '<small>Uploaded</small>' : ''}</span>${adm && id && window.gt && gt.bgMeta ? `<span class="bgact"><button type="button" class="bgren" data-bgren="${esc(id)}" title="Rename for everyone" aria-label="Rename ${esc(n)}">&#9998;</button><button type="button" class="bgdel" data-bgdel="${esc(id)}" title="Remove for everyone" aria-label="Remove ${esc(n)}">&times;</button></span>` : ''}</div>`; }).join('')}</div>${adm && window.gt && gt.bgAdd ? `<div class="bgup"><button type="button" class="b bgupb" data-bgup="1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3"/></svg>Upload a background</button><input type="file" id="bgfile" accept="image/png,image/jpeg,image/webp" hidden><span class="mute">Owner and founders only. Cropped to 1920 by 1080 and added for everyone. &#9998; renames and &times; removes a picture for everyone.</span>${BGMETA.hide.length && gt.bgMeta ? `<div class="bgrm"><span class="mute">Removed:</span>${BGMETA.hide.map((h) => { const b0 = BGS.find((b) => b[0] === h); return b0 ? `<button type="button" class="g" data-bgunhide="${esc(h)}" title="Put it back for everyone">&#8634; ${esc(BGMETA.names[h] || b0[1])}</button>` : ''; }).join('')}</div>` : ''}${BGMSG ? `<p class="pfam">${esc(BGMSG)}</p>` : ''}</div>` : ''}`; };
  const uiPos = (k) => { const o = Array.isArray(SET.uiorder) ? SET.uiorder : [], i = o.indexOf(k); return i < 0 ? 1000 + ['beta', 'bray', 'manta', ...Object.keys(READY)].indexOf(k) : i; };
  const clList = () => Object.keys(CLD).filter((k) => LOCK[k]).map((k) => { const L = pubLook(k), v = CLD[k], who = (v.who || []).join(', '), th = L.bg && L.bg !== 'topo' ? bgUrl(L.bg, true) : ''; const ac = /^#[0-9a-f]{6}$/i.test(String(L.accent)) ? L.accent : '#e8b84a'; return [k, v.n || 'Style', v.d || (who ? who + '\'s style.' : 'A custom style.'), th ? `background:linear-gradient(90deg,${ac} 0 6px,transparent 6px),url('${esc(th)}') center/cover` : `background:linear-gradient(90deg,${ac} 0 6px,#15171b 6px)`]; });
  let CLFORM = null, CLMSG = '', CLBUSY = false;
  let CLQ = '', CLACC = false;
  const clOwn = (F) => String(F.own || '').split(',').map((x) => x.trim()).filter(Boolean);
  const clAccs = () => (ADM.acc || []).filter((a) => a.name);
  const clByLogin = (l) => clAccs().find((a) => String(a.name).toLowerCase() === String(l).toLowerCase());
  function clPickL() {
    const F = CLFORM; if (!F) return '';
    if (!clAccs().length) {
      if (!CLACC && window.gt && gt.admCall) { CLACC = true; admCall('GET', '/accounts').then((r) => { ADM.acc = (r && r.accounts) || ADM.acc; const el = document.querySelector('#settings .clpl'); if (el) el.innerHTML = clPickL(); }).catch(() => {}); }
      return '<p class="mute">Loading accounts…</p>';
    }
    const have = new Set(clOwn(F).map((x) => x.toLowerCase())), q = CLQ.trim().toLowerCase();
    const L = clAccs().filter((a) => !have.has(String(a.name).toLowerCase()) && (!q || String(a.display || '').toLowerCase().includes(q) || String(a.name).toLowerCase().includes(q)))
      .sort((a, b) => (b.role === 'owner' || b.role === 'founder' || b.role === 'dev' || b.role === 'tester' ? 1 : 0) - (a.role === 'owner' || a.role === 'founder' || a.role === 'dev' || a.role === 'tester' ? 1 : 0) || String(a.display || a.name).localeCompare(String(b.display || b.name))).slice(0, 8);
    if (!L.length) return `<p class="mute">${q ? 'No account matches "' + esc(CLQ) + '".' : 'Everyone is already added.'}</p>`;
    return L.map((a) => `<button type="button" class="clpo" data-clpick="${esc(a.name)}"><b>${esc(a.display || a.name)}</b>${a.role ? `<i>${esc({ owner: 'Owner', founder: 'Founder', dev: 'Dev', tester: 'Tester' }[a.role] || a.role)}</i>` : ''}<span>+ Add</span></button>`).join('');
  }
  function clPickH(F) {
    const own = clOwn(F);
    const chips = own.map((l) => { const a = clByLogin(l); return `<span class="clch" title="${a ? 'Display name ' + esc(a.display || l) : 'Login name ' + esc(l)}">${esc((a && a.display) || l)}<button type="button" data-clunpick="${esc(l)}" aria-label="Remove ${esc((a && a.display) || l)}">&times;</button></span>`; }).join('');
    return `<div class="clchips">${chips || '<span class="mute">Nobody yet</span>'}</div><input id="clfs" type="search" value="${esc(CLQ)}" placeholder="Search by display name, like Manta" autocomplete="off" spellcheck="false"><div class="clpl">${clPickL()}</div>`;
  }
  function clAdmin() {
    if (!bgAdmin() || !window.gt || !gt.lookCustom) return '';
    const F = CLFORM;
    const form = F ? `<div class="clf"><label><span>Name</span><input id="clfn" type="text" maxlength="24" value="${esc(F.n || '')}" placeholder="Aman's style"></label><label><span>Description</span><input id="clfd" type="text" maxlength="90" value="${esc(F.d || '')}" placeholder="Shown under the name in the style list"></label><div class="clpk"><span>Pathfinder accounts that can unlock it</span>${clPickH(F)}</div>${F.id ? `<label class="clrl"><input id="clfr" type="checkbox"${F.relook ? ' checked' : ''}> Replace its look with the one I have on screen now</label>` : '<p class="mute">It starts with the colour, accent, picture, dimming, animations and glow you have on screen now. The accounts you pick can change it afterwards.</p>'}<p><button type="button" class="b" data-cls="1"${CLBUSY ? ' disabled' : ''}>${CLBUSY ? 'Saving…' : F.id ? 'Save' : 'Make style'}</button> <button type="button" class="g" data-clx="1">Cancel</button></p></div>` : '';
    return (CLMSG ? `<p class="pfam clmsg">${esc(CLMSG)}</p>` : '') + (F ? `<div class="clmod" data-clx="1"><div class="cladm clbox" role="dialog" aria-modal="true" aria-label="${F.id ? 'Edit style' : 'New style'}"><div class="clbh"><b>${F.id ? 'Edit ' + esc(F.n || 'style') : 'New style'}</b><button type="button" class="g" data-clx="1" aria-label="Close">&times;</button></div><p class="mute">The accounts you pick can unlock it and change it, like Bray and Manta do; everyone else can use it as it is.</p>${form}</div></div>` : '');
  }
  function lockNote() {
    const k = SET.ui, own = LOCK[k], m = LKMSG ? ` <em class="lkm">${esc(LKMSG)}</em>` : '';
    if (own && own.cl && myLook()) return lkDraft(k)
      ? `<p class="lkn open">${LKO}<span><b>Unlocked: only you see these changes.</b> Change anything below, lettering included, then lock it to send the look to everyone using ${esc(own.n)}.${m}</span></p>`
      : `<p class="lkn">${LKI}<span><b>${esc(own.n)} is your style.</b> Unlock it (the lock by the accent colours) to change the colour, accent, picture, dimming, animations, card pictures, glow and lettering. Locking it again sends the new look to everyone using it.${m}</span></p>`;
    if (own && own.cl) return `<p class="lkn">${LKI}<span><b>${esc(own.n)} has a fixed look.</b> Only ${esc(clWho(k))} can change it, and it updates here when they do. Pick Custom to make your own mix.</span></p>`;
    if (own && myLook()) return lkDraft(k)
      ? `<p class="lkn open">${LKO}<span><b>Unlocked: only you see these changes, ${own.n}.</b> Change anything below, then lock it to send the look to everyone using the ${own.n} style, on every PC, the website and phones. The picture you lock becomes ${own.n} only.${m}</span></p>`
      : `<p class="lkn">${LKI}<span><b>This is your style, ${own.n}.</b> Unlock it (the lock by the accent colours) to change anything: colour, accent, picture, dimming, animations, card pictures and glow. Locking it again sends the new look to everyone using the ${own.n} style.${m}</span></p>`;
    if (own) return `<p class="lkn">${LKI}<span><b>${own.n} has a fixed look.</b> Only ${own.n} can change it, and it updates here when they do. Pick Custom to make your own mix.</span></p>`;
    return SET.lk && SET.lk[k] ? `<p class="lkn">${LKI}<span><b>Your look is locked.</b> It stays as it is on this device. Unlock it (the lock by the accent colours) to change it.${m}</span></p>` : m ? `<p class="lkn open">${m}</p>` : '';
  }
  function markLook() {
    const L = look();
    settingsSec.querySelectorAll('[data-th]').forEach((n) => n.classList.toggle('on', n.dataset.th === L.theme));
    settingsSec.querySelectorAll('[data-bg]').forEach((n) => n.classList.toggle('on', n.dataset.bg === (L.bg || '')));
    settingsSec.querySelectorAll('[data-acc]').forEach((n) => n.classList.toggle('on', n.dataset.acc === String(L.accent).toLowerCase()));
    const ac = settingsSec.querySelector('input[data-sk="accent"]'); if (ac) ac.value = L.accent;
  }
  function pickTheme(id) {
    const L = look(), t = tById(id), prev = tById(L.theme);
    if (!t || !lookEdit()) return;
    const o = { theme: id }; if (!prev || String(L.accent).toLowerCase() === prev.a.toLowerCase() || L.accent === DEFSET.accent) o.accent = t.a;
    setLook(o); applySet(); saveSet(); markLook();
  }
  function pickBg(id) {
    if (!lookEdit()) return;
    const lk = lockBgOf(id); if (lk && lk !== (myLook() ? SET.ui : '')) return;
    if (!id && LOCK[SET.ui]) return;
    setLook({ bg: id }); applySet(); saveSet(); markLook();
  }
  function pickAcc(c) { if (!setLook({ accent: c })) return; if (!LOCK[SET.ui]) SET.accentUser = ''; applySet(); saveSet(); markLook(); }
  async function lockToggle() {
    const k = SET.ui; LKMSG = '';
    if (!LOCK[k]) {
      SET.lk = { ...(SET.lk || {}), [k]: !(SET.lk && SET.lk[k]) };
      if (SET.lk[k]) { SET.looks = SET.looks && typeof SET.looks === 'object' ? SET.looks : {}; SET.looks[k] = { theme: SET.theme, accent: SET.accent, bg: SET.bg }; LKMSG = 'Locked. Your look is saved on this device only.'; }
      saveSet(); drawSettings(); return;
    }
    if (!myLook() || LKBUSY) return;
    const d = lkDraft(k);
    if (!d) { SET.lkd = { ...(SET.lkd || {}), [k]: { ...pubLook(k) } }; delete SET.lkd[k].n; saveSet(); drawSettings(); return; }
    const L = look(); LKBUSY = true; drawSettings();
    try {
      const r = await gt.lookSet({ look: k, theme: L.theme, accent: L.accent, bg: L.bg, bgdim: L.bgdim, anim: L.anim, cardart: L.cardart, glow: L.glow, ...(isCl(k) ? { font: CLFONT[L.font] ? L.font : 'manrope' } : {}), ...(GFONT[L.fh] ? { fh: L.fh } : {}), ...(GFONT[L.fb] ? { fb: L.fb } : {}) });
      FLG.looks = r.looks || { ...(FLG.looks || {}), [k]: { ...L } };
      try { localStorage.setItem('gt.looks.c', JSON.stringify(FLG.looks)); Object.assign(LOOKC, FLG.looks); } catch (er) {   }
      SET.lkd = { ...(SET.lkd || {}) }; delete SET.lkd[k]; LKMSG = 'Locked and sent: everyone using the ' + LOCK[k].n + ' style gets this look.';
    } catch (e) { LKMSG = 'Still unlocked: the look could not be sent (' + clean(e) + '). Try locking again.'; }
    LKBUSY = false; saveSet(); applySet(); drawSettings();
  }
  let ACL = null, aclBusy = false;
  function aclHTML() {
    if (!window.gt || !gt.acctList) return '';
    if (!ACL) { if (!aclBusy) { aclBusy = true; gt.acctList().then((r) => { ACL = r; aclBusy = false; if (settingsSec.classList.contains('on')) drawSettings(); }).catch(() => { aclBusy = false; }); } return '<p class="mute">Loading accounts…</p>'; }
    return ACL.list.map((a) => `<div class="acr${a.on ? ' on' : ''}"><b>${esc(a.n)}${a.code ? `<span>#${esc(a.code)}</span>` : ''}${a.from ? `<i class="acfrom2" title="This Bungie account came from your Pathfinder account. It was signed in on the ${a.from === 'web' ? 'website' : 'PC app'} and works here too."><svg viewBox="0 0 24 24" aria-hidden="true">${a.from === 'web' ? '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>' : '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'}</svg>${a.from === 'web' ? 'Website' : 'PC app'}</i>` : ''}</b>${a.on ? '<em>Active</em>' : `<button class="g" data-acsw="${esc(a.mid)}">Switch</button>`}<button class="g" data-acrm="${esc(a.mid)}" title="Remove this account from ${GT_HERE}">Remove</button>${a.ok ? '' : '<small>Sign-in expired: switching asks you to sign in again</small>'}</div>`).join('');
  }
  let PFA = null, pfaBusy = false, PFAMSG = '', PFANM = '', PFAED = '', PFAEYE = false, PFAEYE2 = false;
  const EYE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const pdn = () => (PFA && (PFA.dn || PFA.name)) || '';
  window.__gtWlName = () => { const n = pdn(); return n ? n + '\'s Wishlist' : 'My wish list'; };
  const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.4-3.8 4.2-5.7 7.5-5.7s6.1 1.9 7.5 5.7"/></svg>';
  const avHTML = (cls) => { const on = !!(PFA && PFA.on), av = on && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(PFA.av || '') && PFA.av.length < 120000 ? PFA.av : ''; return `<span class="gtav ${cls || ''}${on ? '' : ' out'}" aria-hidden="true">${av ? `<img src="${av}" alt="">` : on ? esc((pdn() || '?').slice(0, 1).toUpperCase()) : PERSON}</span>`; };
  const picOut = (cv) => { for (const [ty, q] of [['image/webp', 0.86], ['image/jpeg', 0.84], ['image/jpeg', 0.6]]) { const d = cv.toDataURL(ty, q); if (d.startsWith('data:' + ty) && d.length < 85000) return d; } throw new Error('That picture is too detailed. Try another one.'); };
  function picEdit(bm) {
    return new Promise((done) => {
      const V = 300, R = 122, st = { z: 1, x: 0, y: 0, rot: 0 };
      const ov = document.createElement('div'); ov.id = 'gtcrop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Edit image');
      ov.innerHTML = `<div class="gcm"><div class="gch"><b>Edit image</b><button type="button" class="gcx" data-cr="x" aria-label="Close">&times;</button></div>
        <div class="gcs"><canvas width="${V * 2}" height="${V * 2}" tabindex="0" aria-label="Drag to move the picture, arrow keys move it too"></canvas></div>
        <div class="gcz"><svg viewBox="0 0 24 24" aria-hidden="true" class="sm"><rect x="5" y="6" width="14" height="12" rx="2"/><path d="M5 15l4-4 4 4 2-2 4 4"/></svg><input type="range" min="100" max="400" value="100" aria-label="Zoom"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 5"/><circle cx="16" cy="9" r="1.6"/></svg><button type="button" class="gcr" data-cr="rot" title="Turn it a quarter" aria-label="Turn the picture a quarter turn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>
        <div class="gcb"><button type="button" class="gcrs" data-cr="reset">Reset</button><span></span><button type="button" class="g" data-cr="x">Cancel</button><button type="button" class="b" data-cr="ok">Apply</button></div></div>`;
      document.body.appendChild(ov);
      const cv = ov.querySelector('canvas'), x = cv.getContext('2d'), zr = ov.querySelector('input[type=range]');
      const dims = () => (st.rot % 2 ? [bm.height, bm.width] : [bm.width, bm.height]);
      const scale = () => { const [w, h] = dims(); return (2 * R / Math.min(w, h)) * st.z; };
      const clamp = () => { const [w, h] = dims(), sc = scale(), mx = Math.max(0, (w * sc - 2 * R) / 2), my = Math.max(0, (h * sc - 2 * R) / 2); st.x = Math.max(-mx, Math.min(mx, st.x)); st.y = Math.max(-my, Math.min(my, st.y)); };
      const paint = (g, size, k) => { const sc = scale() * k; g.save(); g.translate(size / 2 + st.x * k, size / 2 + st.y * k); g.rotate(st.rot * Math.PI / 2); g.drawImage(bm, -bm.width * sc / 2, -bm.height * sc / 2, bm.width * sc, bm.height * sc); g.restore(); };
      const draw = () => {
        clamp(); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, V, V); x.fillStyle = '#0d0f13'; x.fillRect(0, 0, V, V);
        x.imageSmoothingQuality = 'high'; paint(x, V, 1);
        x.beginPath(); x.rect(0, 0, V, V); x.arc(V / 2, V / 2, R, 0, Math.PI * 2, true); x.fillStyle = 'rgba(8,9,12,.62)'; x.fill('evenodd');
        x.beginPath(); x.arc(V / 2, V / 2, R, 0, Math.PI * 2); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
      };
      const close = (v) => { ov.remove(); document.removeEventListener('keydown', onKey, true); done(v); };
      const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } else if (document.activeElement === cv && /^Arrow/.test(e.key)) { e.preventDefault(); const d = e.shiftKey ? 20 : 5; if (e.key === 'ArrowLeft') st.x += d; if (e.key === 'ArrowRight') st.x -= d; if (e.key === 'ArrowUp') st.y += d; if (e.key === 'ArrowDown') st.y -= d; draw(); } };
      document.addEventListener('keydown', onKey, true);
      let drag = null;
      cv.addEventListener('pointerdown', (e) => { drag = { px: e.clientX, py: e.clientY, x: st.x, y: st.y, k: V / cv.getBoundingClientRect().width }; try { cv.setPointerCapture(e.pointerId); } catch (er) {   } cv.classList.add('dr'); });
      cv.addEventListener('pointermove', (e) => { if (!drag) return; st.x = drag.x + (e.clientX - drag.px) * drag.k; st.y = drag.y + (e.clientY - drag.py) * drag.k; draw(); });
      const up = () => { drag = null; cv.classList.remove('dr'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const zoomTo = (z) => { const z2 = Math.max(1, Math.min(4, z)), f = z2 / st.z; st.x *= f; st.y *= f; st.z = z2; zr.value = String(Math.round(z2 * 100)); draw(); };
      zr.addEventListener('input', () => zoomTo(+zr.value / 100));
      cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
      ov.addEventListener('click', (e) => {
        if (e.target === ov) { close(null); return; }
        const b = e.target.closest('[data-cr]'); if (!b) return; const a = b.dataset.cr;
        if (a === 'x') close(null);
        else if (a === 'rot') { st.rot = (st.rot + 1) % 4; const t = st.x; st.x = -st.y; st.y = t; draw(); }
        else if (a === 'reset') { Object.assign(st, { z: 1, x: 0, y: 0, rot: 0 }); zr.value = '100'; draw(); }
        else if (a === 'ok') { const o = document.createElement('canvas'); o.width = o.height = 192; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#0d0f13'; g.fillRect(0, 0, 192, 192); paint(g, 192, 192 / (2 * R)); try { close(picOut(o)); } catch (er) { close({ err: er }); } }
      });
      draw(); setTimeout(() => cv.focus(), 30);
    });
  }
  function pfAsk(o) {
    return new Promise((done) => {
      const ov = document.createElement('div'); ov.id = 'gtcrop'; ov.className = 'ask'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
      const inp = o.input !== undefined;
      ov.innerHTML = `<div class="gcm"><div class="gch"><b>${esc(o.title || 'Are you sure?')}</b><button type="button" class="gcx" data-ak="x" aria-label="Close">&times;</button></div>${o.text ? `<p class="gca">${esc(o.text)}</p>` : ''}${inp ? `<input type="text" class="gci" maxlength="32" value="${esc(o.input)}" aria-label="Name">` : ''}<div class="gcb"><span></span><button type="button" class="g" data-ak="x">Cancel</button><button type="button" class="${o.danger ? 'b gcd' : 'b'}" data-ak="ok">${esc(o.ok || 'OK')}</button></div></div>`;
      document.body.appendChild(ov);
      const box = ov.querySelector('.gci');
      const close = (v) => { ov.remove(); document.removeEventListener('keydown', key, true); done(v); };
      const yes = () => close(inp ? box.value : true), no = () => close(inp ? null : false);
      const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); no(); } else if (e.key === 'Enter' && (!inp || document.activeElement === box)) { e.preventDefault(); yes(); } };
      document.addEventListener('keydown', key, true);
      ov.addEventListener('click', (e) => { if (e.target === ov) return no(); const b = e.target.closest('[data-ak]'); if (b) (b.dataset.ak === 'ok' ? yes : no)(); });
      setTimeout(() => { if (box) { box.focus(); box.select(); } else { const ok = ov.querySelector('[data-ak=ok]'); if (ok) ok.focus(); } }, 20);
    });
  }
  function bgEdit(bm, fname) {
    return new Promise((done) => {
      const VW = 560, VH = 315, st = { z: 1, x: 0, y: 0, rot: 0 };
      const nm0 = String(fname || '').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w .'&-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32);
      const ov = document.createElement('div'); ov.id = 'gtcrop'; ov.className = 'wide'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Crop background');
      ov.innerHTML = `<div class="gcm"><div class="gch"><b>Crop background</b><button type="button" class="gcx" data-cr="x" aria-label="Close">&times;</button></div>
        <div class="gcs"><canvas width="${VW * 2}" height="${VH * 2}" tabindex="0" aria-label="Drag to move the picture, arrow keys move it too"></canvas></div>
        <div class="gcz"><svg viewBox="0 0 24 24" aria-hidden="true" class="sm"><rect x="5" y="6" width="14" height="12" rx="2"/><path d="M5 15l4-4 4 4 2-2 4 4"/></svg><input type="range" min="100" max="400" value="100" aria-label="Zoom"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 5"/></svg><button type="button" class="gcr" data-cr="rot" title="Turn" aria-label="Turn the picture"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div>
        <label class="gcn">Name <input type="text" maxlength="32" value="${esc(nm0)}" placeholder="Background name"></label>
        <div class="gcb"><button type="button" class="gcrs" data-cr="reset">Reset</button><span></span><button type="button" class="g" data-cr="x">Cancel</button><button type="button" class="b" data-cr="ok">Upload</button></div></div>`;
      document.body.appendChild(ov);
      const cv = ov.querySelector('canvas'), x = cv.getContext('2d'), zr = ov.querySelector('input[type=range]'), nmIn = ov.querySelector('.gcn input');
      const dims = () => (st.rot % 2 ? [bm.height, bm.width] : [bm.width, bm.height]);
      const scale = () => { const [w, h] = dims(); return Math.max(VW / w, VH / h) * st.z; };
      const clamp = () => { const [w, h] = dims(), sc = scale(), mx = Math.max(0, (w * sc - VW) / 2), my = Math.max(0, (h * sc - VH) / 2); st.x = Math.max(-mx, Math.min(mx, st.x)); st.y = Math.max(-my, Math.min(my, st.y)); };
      const paint = (g, W, H, k) => { const sc = scale() * k; g.save(); g.translate(W / 2 + st.x * k, H / 2 + st.y * k); g.rotate(st.rot * Math.PI / 2); g.drawImage(bm, -bm.width * sc / 2, -bm.height * sc / 2, bm.width * sc, bm.height * sc); g.restore(); };
      const draw = () => { clamp(); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, VW, VH); x.fillStyle = '#0d0f13'; x.fillRect(0, 0, VW, VH); x.imageSmoothingQuality = 'high'; paint(x, VW, VH, 1); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.strokeRect(1, 1, VW - 2, VH - 2); };
      const close = (v) => { ov.remove(); document.removeEventListener('keydown', onKey, true); done(v); };
      const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(null); } else if (document.activeElement === cv && /^Arrow/.test(e.key)) { e.preventDefault(); const d = e.shiftKey ? 20 : 4; if (e.key === 'ArrowLeft') st.x += d; if (e.key === 'ArrowRight') st.x -= d; if (e.key === 'ArrowUp') st.y += d; if (e.key === 'ArrowDown') st.y -= d; draw(); } };
      document.addEventListener('keydown', onKey, true);
      let drag = null;
      cv.addEventListener('pointerdown', (e) => { drag = { px: e.clientX, py: e.clientY, x: st.x, y: st.y, k: VW / cv.getBoundingClientRect().width }; try { cv.setPointerCapture(e.pointerId); } catch (er) {   } cv.classList.add('dr'); });
      cv.addEventListener('pointermove', (e) => { if (!drag) return; st.x = drag.x + (e.clientX - drag.px) * drag.k; st.y = drag.y + (e.clientY - drag.py) * drag.k; draw(); });
      const up = () => { drag = null; cv.classList.remove('dr'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      const zoomTo = (z) => { const z2 = Math.max(1, Math.min(4, z)), f = z2 / st.z; st.x *= f; st.y *= f; st.z = z2; zr.value = String(Math.round(z2 * 100)); draw(); };
      zr.addEventListener('input', () => zoomTo(+zr.value / 100));
      cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomTo(st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
      ov.addEventListener('click', (e) => {
        if (e.target === ov) { close(null); return; }
        const b = e.target.closest('[data-cr]'); if (!b) return; const a = b.dataset.cr;
        if (a === 'x') close(null);
        else if (a === 'rot') { st.rot = (st.rot + 1) % 4; st.x = 0; st.y = 0; draw(); }
        else if (a === 'reset') { Object.assign(st, { z: 1, x: 0, y: 0, rot: 0 }); zr.value = '100'; draw(); }
        else if (a === 'ok') {
          const o = document.createElement('canvas'); o.width = 1920; o.height = 1080; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#0d0f13'; g.fillRect(0, 0, 1920, 1080); paint(g, 1920, 1080, 1920 / VW);
          let img = '';
          for (const [ty, q] of [['image/webp', 0.86], ['image/webp', 0.76], ['image/jpeg', 0.84], ['image/jpeg', 0.7], ['image/jpeg', 0.55]]) { const d = o.toDataURL(ty, q); if (d.startsWith('data:' + ty) && d.length < 1300000) { img = d; break; } }
          const n = String(nmIn.value || '').replace(/[^\w .'&-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32) || 'Background';
          close(img ? { img, n } : { err: new Error('That picture is too detailed to upload. Try another one.') });
        }
      });
      draw(); setTimeout(() => cv.focus(), 30);
    });
  }
  const DOTS = '<span class="pfdots" role="img" aria-label="Hidden">' + '<i></i>'.repeat(12) + '</span>';
  function pfaHTML() {
    if (!window.gt || !gt.pfaStatus) return '';
    if (!PFA) { if (!pfaBusy) { pfaBusy = true; gt.pfaStatus().then((r) => { PFA = r; pfaBusy = false; if (r && r.on && (r.role || '') !== (FLG.role || '')) flagsLoad(true);   if (settingsSec.classList.contains('on')) drawSettings(); }).catch(() => { pfaBusy = false; }); } return ''; }
    if (!PFA.avail) return '';
    const msg = PFAMSG ? `<p class="pfam">${esc(PFAMSG)}</p>` : '';
    if (PFA.on && PFA.tmp) {
      return `<div class="pfa"><div class="pfah"><b>Pathfinder account</b><span class="pfaon">Signed in</span></div><p class="pfae">${esc(pdn())}: your password was reset to the temporary 123456. Pick a new password to keep using your account. Nothing is saved to your account until you do.</p><div class="pfaf"><input id="pfanpw" type="password" placeholder="New password (8+ characters)" autocomplete="new-password"><input id="pfanpw2" type="password" placeholder="New password again" autocomplete="new-password"><button class="b" data-pfa="setpw">Set new password</button><button class="g" data-pfa="logout">Sign out</button></div>${msg}</div>`;
    }
    if (PFA.on) {
      const when = PFA.at ? new Date(PFA.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
      const lg = esc(PFA.name || ''), stars = DOTS;
      const ed = PFAED === 'dn' ? `<div class="pfaf"><input id="pfadn" type="text" maxlength="32" placeholder="Display name" value="${esc(pdn())}" autocomplete="off"><button class="b" data-pfa="dnsave">Save</button><button class="g" data-pfa="edoff">Cancel</button></div><p class="mute">2 to 32 characters. Everyone sees this name (the team in help requests too). You still sign in with your login name.</p>`
        : PFAED === 'login' ? `<div class="pfaf"><input id="pfalg" type="text" class="pfmask${PFAEYE2 ? ' show' : ''}" maxlength="24" placeholder="New login name" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="g pfeye" data-pfa="eye2" title="Show or hide" aria-label="Show or hide the new login name">${EYE}</button><input id="pfacur" type="password" placeholder="Current password" autocomplete="current-password"><button class="b" data-pfa="lgsave">Change login name</button><button class="g" data-pfa="edoff">Cancel</button></div><p class="mute">3 to 24 letters or numbers (. _ and - too). You sign in with it from now on; your other devices are signed out and sign in with the new one.</p>`
        : PFAED === 'pw' ? `<div class="pfaf"><input id="pfacur" type="password" placeholder="Current password" autocomplete="current-password"><input id="pfanpw" type="password" placeholder="New password (8+ characters)" autocomplete="new-password"><input id="pfanpw2" type="password" placeholder="New password again" autocomplete="new-password"><button class="b" data-pfa="pwsave">Change password</button><button class="g" data-pfa="edoff">Cancel</button></div><p class="mute">Your other devices are signed out and sign in with the new password. Your saved Bungie accounts stay.</p>` : '';
      return `<div class="pfa" id="pfacct"><div class="pfah"><b>Pathfinder account</b><span class="pfaon">Signed in</span></div>
<div class="pfrows">
<div class="pfrow"><span class="pfk">Profile picture</span><span class="pfv">${avHTML('pfavb')}<small class="mute">Shown in the top bar on every device you sign in on.</small></span>${PFA.av ? '<button class="g" data-pfa="picrm">Remove</button>' : ''}<button class="g" data-pfa="pic">${PFA.av ? 'Change' : 'Add'}</button><input type="file" id="pfapic" accept="image/*" hidden></div>
<div class="pfrow"><span class="pfk">Display name</span><b class="pfv">${esc(pdn())}</b><button class="g" data-pfa="ed-dn">Edit</button></div>
<div class="pfrow"><span class="pfk">Login name</span><span class="pfv pflg">${PFAEYE ? lg : stars}</span><button class="g pfeye" data-pfa="eye" title="${PFAEYE ? 'Hide' : 'Show'} your login name" aria-label="${PFAEYE ? 'Hide' : 'Show'} your login name" aria-pressed="${PFAEYE}">${EYE}</button><button class="g" data-pfa="ed-login">Change</button></div>
<div class="pfrow"><span class="pfk">Password</span><span class="pfv">${DOTS}</span><button class="g" data-pfa="ed-pw">Change</button></div>
</div>${ed}
<p class="mute">${PFA.n} Bungie account${PFA.n === 1 ? '' : 's'} saved${when ? ' &middot; last synced ' + esc(when) : ''}.${PFA.err ? ' <span class="pfae">Last sync did not work: ' + esc(PFA.err) + '</span>' : ''}</p>${msg}<p><button class="g" data-pfa="sync" title="Syncs your Bungie accounts, plus loadouts, tags and settings when Sync across devices is on">Sync now</button> <button class="g" data-pfa="logout">Sign out</button> <button class="g" data-pfa="logoutall">Sign out on all devices</button> <button class="g" data-pfa="del">Delete Pathfinder account</button></p>${gt.pfaKey ? `<div class="pfaf pfakey"><input id="pfakeyin" type="password" placeholder="Got an access key from the team? Paste it here" autocomplete="off" spellcheck="false"><button class="g" data-pfa="redeem">Redeem key</button></div><p class="mute pfan">Your role: <b style="color:${roleCol(FLG.role, FLG.cr)}">${esc(roleName(FLG.role, FLG.cr))}</b>. A key from an owner gives this account the role it was made for, or unlocks what it was made for.</p>` : ''}<p class="mute pfan">Every Bungie account you add here is saved to your Pathfinder account, locked with your password before it leaves this device. Removing an account here only removes it from ${GT_HERE}.</p></div>`;
    }
    return `<div class="pfa"><div class="pfah"><b>Pathfinder account</b><span class="mute">Optional</span></div><p class="mute">Sign in once on another PC, the beta, the website or your phone and all your Bungie accounts (alts too) come with you. Everything works without one.</p>${PFA.out ? `<p class="pfae">Your Pathfinder account sign-in ended. Sign in again to keep syncing, or <button class="g pfalink" data-pfa="logout">forget ${esc(pdn())} on ${GT_HERE}</button>.</p>` : ''}<div class="pfaf"><input id="pfanm" type="text" class="pfmask${PFAEYE ? ' show' : ''}" placeholder="Login name" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="200" value="${esc(PFANM || PFA.name || '')}"><button class="g pfeye" data-pfa="eye" title="Show or hide the login name" aria-label="Show or hide the login name" aria-pressed="${PFAEYE}">${EYE}</button><input id="pfapw" type="password" placeholder="Password (8+ characters)" autocomplete="current-password"><button class="b" data-pfa="login">Sign in</button><button class="g" data-pfa="signup">Create account</button></div><p><button class="g pfalink" data-pfa="forgot">Forgot your password? Reset it at the Help Desk</button></p>${msg}<p class="mute pfan">Your password never leaves this device. Your Bungie sign-ins are locked with it before they are saved, so nobody else can open them, including Pathfinder. If you forget it, the team can reset it for you from a help request.</p></div>`;
  }
  function pfChip() {
    const hd = document.querySelector('header.gtbar') || document.querySelector('header'); if (!hd || !window.gt) return;
    let b = document.getElementById('gtpfn');
    const on = !!(PFA && PFA.on), dn = on ? pdn() : '';
    if (!b) {
      b = document.createElement('button'); b.id = 'gtpfn'; b.type = 'button'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
      hd.appendChild(b); window.dispatchEvent(new Event('resize'));
      b.onclick = (e) => { e.stopPropagation(); const m = document.getElementById('gtpfm'); if (m) { m.remove(); b.setAttribute('aria-expanded', 'false'); return; } pfMenu(b); };
      document.addEventListener('click', (e) => { const m = document.getElementById('gtpfm'); if (m && !m.contains(e.target) && !b.contains(e.target)) { m.remove(); b.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const m = document.getElementById('gtpfm'); if (m) { m.remove(); b.setAttribute('aria-expanded', 'false'); b.focus(); } } });
    }
    b.hidden = false; b.classList.toggle('out', !on); b.classList.toggle('gtdot', !!((SECN.Help || 0) + (SECN['Help desk'] || 0)));
    const html = `${avHTML('gtpfa')}${on ? `<span class="gtpft">${esc(dn)}</span>` : ''}<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
    if (b.dataset.h !== html) { b.innerHTML = html; b.dataset.h = html; const t = on ? dn + ': settings and your Pathfinder account' : 'Settings and sign in'; b.title = t; b.setAttribute('aria-label', t); }
  }
  function goSettings(sec, focusId) {
    const sb = document.querySelector('#nav button[data-t="settings"]'); if (sb) sb.click(); else window.show('settings');
    setTimeout(() => {
      const n = sec && settingsSec.querySelector('.sni[data-ssec="' + sec + '"]'); if (n) n.click();
      if (focusId) setTimeout(() => { const t = document.getElementById(focusId) || settingsSec.querySelector('.son'); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
    }, 30);
  }
  const MI = {
    set: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    help: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M20 19c0 1.5-2 2.5-5 2.5"/>',
    app: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    mubar: '<rect x="3" y="14" width="18" height="6" rx="2"/><path d="M10 16v2l2-1z"/><path d="M4 4h16M4 9h10"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
    in: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M14 16l4-4-4-4M18 12H8"/>',
  };
  const mi = (k, label, extra) => `<button type="button" role="menuitem" data-pfm="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${MI[k === 'signout' ? 'out' : k === 'signin' || k === 'bungie' ? 'in' : k]}</svg><span>${label}</span>${extra || ''}</button>`;
  function pfMenu(b) {
    const m = document.createElement('div'); m.id = 'gtpfm'; m.setAttribute('role', 'menu');
    const on = !!(PFA && PFA.on), role = { owner: 'Owner', founder: 'Founder', dev: 'Developer', tester: 'Tester' }[FLG && FLG.role] || 'User';
    const ga = window.__gtGetApp && window.__gtGetApp.can() ? window.__gtGetApp.label() : '';
    const hn = (SECN.Help || 0) + (SECN['Help desk'] || 0);
    m.innerHTML = `<div class="gtpfh">${avHTML('gtpfa big')}<div><b>${on ? esc(pdn()) : 'Not signed in'}</b><small>${on ? esc(role) + ' &middot; Pathfinder account' : 'Sign in to bring your Bungie accounts to every device'}</small></div></div>`
      + mi('set', 'Settings') + (window.__gtMusic && window.__gtMusic.can() ? mi('music', 'Music') + (window.__gtMusic.barSet ? mi('mubar', 'Mini player', window.__gtMusic.barOn() ? '<em class="gtpfsw on">On</em>' : '<em class="gtpfsw">Off</em>') : '') : '') + mi('help', 'Help &amp; support', hn ? `<em class="gtpfb">${hn > 9 ? '9+' : hn}</em>` : '') + (ga ? mi('app', esc(ga)) : '')
      + (!D && window.gt && gt.login ? mi('bungie', 'Sign in with Bungie') : '')
      + (on ? mi('signout', 'Sign out') : !PFA || PFA.avail ? mi('signin', 'Sign in to Pathfinder account') : '');
    document.body.appendChild(m);
    const r = b.getBoundingClientRect(); m.style.top = Math.round(r.bottom + 6) + 'px'; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
    b.setAttribute('aria-expanded', 'true'); const f = m.querySelector('button'); if (f) f.focus();
    m.onclick = (e) => {
      const it = e.target.closest('[data-pfm]'); if (!it) return; m.remove(); b.setAttribute('aria-expanded', 'false');
      const k = it.dataset.pfm;
      if (k === 'set') goSettings('', '');
      else if (k === 'help') helpGo();
      else if (k === 'music') window.__gtMusic.open();
      else if (k === 'mubar') window.__gtMusic.barSet(!window.__gtMusic.barOn());
      else if (k === 'app') window.__gtGetApp.open(b);
      else if (k === 'signin') goSettings('Accounts', 'pfanm');
      else if (k === 'bungie') bLogin();
      else if (k === 'signout') pfaAct('logout').then(pfChip);
    };
  }
  function helpGo() {
    const desk = settingsSec.querySelector('.sni[data-ssec="Help desk"]') || (FLG && ['dev', 'founder', 'owner'].includes(FLG.role));
    goSettings(desk ? 'Help desk' : 'About & help', desk ? '' : 'gthelp');
  }
  function helpFab() {
    let f = document.getElementById('gthfab');
    const want = !!(window.gt && gt.helpNew) && SET.helpfab !== false;
    document.body.classList.toggle('gthf', want);
    if (!want) { if (f) f.remove(); return; }
    if (!f) { f = document.createElement('button'); f.id = 'gthfab'; f.type = 'button'; f.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MI.help}</svg>`; f.onclick = helpGo; document.body.appendChild(f); }
    const n = (SECN.Help || 0) + (SECN['Help desk'] || 0), t = n ? 'Help: ' + n + ' new' : 'Help: ask the Pathfinder team, report a bug or suggest an idea';
    f.classList.toggle('gtdot', !!n); if (f.title !== t) { f.title = t; f.setAttribute('aria-label', t); }
  }
  setInterval(() => { pfChip(); helpFab(); }, 2500); setTimeout(() => { pfChip(); helpFab(); }, 600);
  const PDEV = { open: false, list: null, busy: false, err: '' };
  function devList() {
    if (!PDEV.open) return '<p><button class="g" data-pfa="devs">Signed-in devices</button></p>';
    const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? (m <= 1 ? 'just now' : m + ' minutes ago') : m < 1440 ? Math.round(m / 60) + ' hours ago' : new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }); };
    const rows = (PDEV.list || []).map((x) => `<div class="admr" data-sid="${esc(x.id)}"><div class="admn"><b>${esc(x.dev || 'Unknown device')}${x.me ? ' <span class="pfaon">This device</span>' : ''}</b><small>Signed in ${esc(new Date(x.at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }))} &middot; last used ${esc(x.me ? 'now' : ago(x.la))}</small></div><div class="admc">${x.me ? '' : '<button class="g" data-pfa="devout">Sign out</button>'}</div></div>`).join('');
    return `<div class="thh">Signed-in devices</div><p class="mute">Don't recognise one? Sign it out, then change your password.</p>${PDEV.err ? `<p class="pfae">${esc(PDEV.err)}</p>` : ''}<div class="adml">${PDEV.list === null ? '<p class="mute">Loading…</p>' : rows || '<p class="mute">Only this device. Devices that signed in before this list existed show up after they sign in again.</p>'}</div><p><button class="g" data-pfa="devshide">Hide</button></p>`;
  }
  const devLoad = () => { PDEV.list = null; PDEV.err = ''; drawSettings(); gt.pfaSessions().then((l) => { PDEV.list = l; }).catch((er) => { PDEV.list = []; PDEV.err = clean(er); }).finally(() => { if (settingsSec.classList.contains('on')) drawSettings(); }); };
  async function pfaAct(a, el) {
    if (a === 'devs') { PDEV.open = true; devLoad(); return; }
    if (a === 'devshide') { PDEV.open = false; drawSettings(); return; }
    if (a === 'devout') { const r = el && el.closest('[data-sid]'), x = r && (PDEV.list || []).find((q) => q.id === r.dataset.sid); if (!x || !confirm('Sign out ' + x.dev + '?')) return; try { await gt.pfaSessEnd({ id: x.id }); PDEV.list = PDEV.list.filter((q) => q !== x); } catch (er) { PDEV.err = clean(er); } drawSettings(); return; }
    const nm = ((document.getElementById('pfanm') || {}).value || '').trim(), pw = (document.getElementById('pfapw') || {}).value || '';
    if (nm) PFANM = nm;
    const run = async (label, fn) => { PFAMSG = label; drawSettings(); try { const r = await fn(); if (r && (r.reload || r.restart)) { afterAcct(r); return; } PFA = r && r.avail !== undefined ? r : await gt.pfaStatus(); flagsLoad(); PFAMSG = r && r.added ? `Added ${r.added} Bungie account${r.added === 1 ? '' : 's'} from your Pathfinder account. Switch to ${r.added === 1 ? 'it' : 'them'} above.` : a === 'sync' ? 'Synced.' : ''; ACL = null; } catch (er) { PFAMSG = clean(er); try { PFA = await gt.pfaStatus(); } catch (e2) {   } } drawSettings(); };
    if (a === 'login') return run('Signing in… (locking your key takes a second)', () => gt.pfaLogin({ name: nm, pw }));
    if (a === 'signup') { if (!confirm('Create the Pathfinder account "' + nm + '"?\n\nYour password cannot be recovered. If you forget it, you just sign in to Bungie again on each device.')) return; return run('Creating your account…', () => gt.pfaSignup({ name: nm, pw })); }
    if (a === 'eye' || a === 'eye2') {
      if (a === 'eye') PFAEYE = !PFAEYE; else PFAEYE2 = !PFAEYE2; drawSettings();
      clearTimeout(pfaAct.eyeT); if (PFAEYE || PFAEYE2) pfaAct.eyeT = setTimeout(() => { if (PFAEYE || PFAEYE2) { PFAEYE = false; PFAEYE2 = false; if (settingsSec.classList.contains('on')) drawSettings(); } }, 20000);
      return;
    }
    if (a === 'ed-dn' || a === 'ed-login' || a === 'ed-pw') { PFAED = a.slice(3); PFAMSG = ''; drawSettings(); setTimeout(() => { const i = document.getElementById(PFAED === 'dn' ? 'pfadn' : PFAED === 'login' ? 'pfalg' : 'pfacur'); if (i) { i.focus(); if (i.select) i.select(); } }, 0); return; }
    if (a === 'edoff') { PFAED = ''; PFAMSG = ''; drawSettings(); return; }
    if (a === 'pic') { const i = document.getElementById('pfapic'); if (i) i.click(); return; }
    if (a === 'picrm') { if (!confirm('Remove your profile picture?')) return; return run('Removing…', async () => { const r = await gt.pfaAvatar({ img: '' }); setTimeout(() => { PFAMSG = 'Profile picture removed.'; drawSettings(); }, 0); return r; }); }
    if (a === 'dnsave') { const dn = ((document.getElementById('pfadn') || {}).value || '').trim(); return run('Saving…', async () => { const r = await gt.pfaProfile({ dn }); PFAED = ''; setTimeout(() => { PFAMSG = 'Display name saved.'; drawSettings(); }, 0); return r; }); }
    if (a === 'lgsave') {
      const to = ((document.getElementById('pfalg') || {}).value || '').trim(), cur = (document.getElementById('pfacur') || {}).value || '';
      if (!to) { PFAMSG = 'Enter the new login name.'; drawSettings(); return; }
      if (!confirm('Change your login name?\n\nFrom now on you sign in with the new one. Your other devices are signed out.')) return;
      return run('Changing your login name… (locking your key takes a second)', async () => { const r = await gt.pfaLoginName({ to, pw: cur }); PFAED = ''; PFAEYE2 = false; PFAEYE = false; setTimeout(() => { PFAMSG = 'Login name changed. Sign in with it on your other devices.'; drawSettings(); }, 0); return r; });
    }
    if (a === 'pwsave') {
      const cur = (document.getElementById('pfacur') || {}).value || '', n1 = (document.getElementById('pfanpw') || {}).value || '', n2 = (document.getElementById('pfanpw2') || {}).value || '';
      if (n1 !== n2) { PFAMSG = 'The two new passwords do not match.'; drawSettings(); return; }
      return run('Changing your password… (locking your key takes a second)', async () => { const r = await gt.pfaChangePw({ old: cur, pw: n1 }); PFAED = ''; setTimeout(() => { PFAMSG = 'Password changed. Sign in with it on your other devices.'; drawSettings(); }, 0); return r; });
    }
    if (a === 'forgot') { HLP.view = 'new'; HLP.kind = 'question'; HLP.msg = 'I forgot my Pathfinder password.\nMy login name is: \nSomething that shows the account is mine (my Bungie name, roughly when I made it): '; HLP.note = ''; const s2 = settingsSec.querySelector('.sni[data-ssec="About & help"]'); if (s2) s2.click(); else drawSettings(); setTimeout(() => { const m = document.getElementById('hmsg'); if (m) { m.scrollIntoView({ block: 'center' }); m.focus(); } }, 60); return; }
    if (a === 'redeem') {
      const k = ((document.getElementById('pfakeyin') || {}).value || '').trim(); if (!k) return;
      try { PFAMSG = 'Checking the key…'; drawSettings(); const r = await gt.pfaKey({ key: k }); flagsLoad(true); PFAMSG = r.music ? 'Key redeemed: the secret songs are in the Music tab now.' : 'Key redeemed: you are now ' + roleName(r.role, r.cr) + '. Settings updates in a moment.'; if (r.music && window.__gtMusic && window.__gtMusic.reload) window.__gtMusic.reload(); } catch (er) { PFAMSG = clean(er); }
      drawSettings(); return;
    }
    if (a === 'setpw') {
      const n1 = (document.getElementById('pfanpw') || {}).value || '', n2 = (document.getElementById('pfanpw2') || {}).value || '';
      if (n1 !== n2) { PFAMSG = 'The two passwords do not match.'; drawSettings(); return; }
      return run('Setting your new password…', async () => { const r = await gt.pfaSetPw({ pw: n1 }); PFAMSG = ''; return r; });
    }
    if (a === 'sync') { if (window.__gtsync && window.__gtsync.on()) window.__gtsync.now().catch(() => {}); return run('Syncing…', () => gt.pfaSync()); }
    if (a === 'logoutall') { if (!confirm('Sign out of your Pathfinder account on every device, including ' + GT_HERE + '?\n\nUse this if you signed in somewhere you should not have. Your Bungie accounts stay signed in on each device, and your saved sign-ins and password stay the same.')) return; return run('Signing out everywhere…', () => gt.pfaLogoutAll()); }
    if (a === 'logout' && PFA && PFA.out) { PFANM = ''; const i = document.getElementById('pfanm'); if (i) i.value = ''; return run('', () => gt.pfaLogout()); }
    if (a === 'logout') { if (!confirm('Sign out of your Pathfinder account on ' + GT_HERE + '? Your Bungie accounts stay signed in here.')) return; return run('Signing out…', () => gt.pfaLogout()); }
    if (a === 'del') { if (!confirm('Delete your Pathfinder account and the sign-ins saved in it? This cannot be undone. Bungie accounts already on your devices stay signed in.')) return; return run('Deleting…', () => gt.pfaDelete()); }
  }
  function siteApply() {
    const st = (FLG && FLG.site) || {}, tabs = st.tabs || {};
    document.querySelectorAll('#nav button[data-t]').forEach((b) => { const id = b.dataset.t; if (!b.dataset.gtn0) b.dataset.gtn0 = gtEn(b); const want = tabs[id] || b.dataset.gtn0; if (gtEn(b) !== want && !b.children.length) b.textContent = want; });
    const sa = /^#[0-9a-f]{6}$/i.test(st.accent || '') ? st.accent : ''; if (siteApply.acc !== sa) { siteApply.acc = sa; try { applySet(); } catch (e) {   } }
    if (window.__gtEdits) window.__gtEdits.apply();
    window.dispatchEvent(new Event('gtsite'));
  }
  const SEK = 'gt.sedit.draft', SEON = 'gt.sedit.on';
  const SE0 = () => ({ t: {}, h: [], o: {} });
  const seNorm = (e) => ({ t: (e && e.t && typeof e.t === 'object') ? e.t : {}, h: Array.isArray(e && e.h) ? e.h : [], o: (e && e.o && typeof e.o === 'object') ? e.o : {} });
  const SEd = { on: false, paused: false, draft: null, orig: new WeakMap(), busy: false, raf: 0, hov: null, edit: null };
  try { SEd.on = localStorage.getItem(SEON) === '1'; SEd.draft = SEd.on ? seNorm(JSON.parse(localStorage.getItem(SEK) || 'null')) : null; } catch (e) { SEd.on = false; }
  const sePub = () => seNorm(FLG && FLG.site && FLG.site.edits);
  const seCur = () => (SEd.on && SEd.draft ? SEd.draft : sePub());
  const seCount = (e) => Object.keys(e.t).length + e.h.length + Object.keys(e.o).length;
  const SKIP = '#vgrid .vt,#vtdock,.vghost,#gtask,#gtse,#gtsechip,script,style,textarea,input,select,option,svg,[contenteditable="true"]';
  const seScope = (el) => { const s = el.closest && el.closest('main>section[id]'); if (s) return el.closest('.admcard') ? '' : s.id; if (el.closest && el.closest('#nav,header')) return 'top'; return 'page'; };
  const seTxt = (n) => (SEd.orig.has(n) ? SEd.orig.get(n) : gtEn(n));
  const SECX = '⟩';
  function seCtx(el) {
    for (let x = el; x && x !== document.body && !x.matches('main>section'); x = x.parentElement) {
      if (x.id && !/^gt(se|ask)/.test(x.id)) return '#' + x.id;
      for (const a of ['t', 'ssec', 'si', 'ni', 'uis', 'sk']) if (x.dataset && x.dataset[a]) return a + ':' + x.dataset[a];
      const hd = x.querySelector && x.querySelector(':scope > h2, :scope > h3, :scope > .thh'); if (hd && x.children.length > 1) return 'h:' + seSigText(hd);
    }
    return '';
  }
  const seTKey = (host, o) => seScope(host) + '|' + seCtx(host) + SECX + o;
  const seTextFor = (E, sc, host, o) => { const a = E.t[sc + '|' + seCtx(host) + SECX + o]; return a != null ? a : E.t[sc + '|' + o]; };
  function seShow(n, v, sp0) {
    const sp = sp0 || (n && n.parentElement && n.parentElement.classList.contains('gtse-t') ? n.parentElement : null);
    if (v == null) { if (sp) { if (n) sp.replaceWith(n); else sp.remove(); } return; }
    if (!sp) { const p = n.parentElement, cs = getComputedStyle(p), s2 = document.createElement('span'); s2.className = 'gtse-t'; s2.style.setProperty('--gtse-fs', cs.fontSize); s2.style.setProperty('--gtse-ls', cs.letterSpacing); n.replaceWith(s2); s2.appendChild(n); s2.dataset.v = v; return; }
    if (sp.dataset.v !== v) sp.dataset.v = v;
  }
  function seSigText(el) { let s = ''; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && s.length < 80) s += seTxt(n); return s.replace(/\s+/g, ' ').trim().slice(0, 60); }
  const seCls = (el) => [...el.classList].filter((x) => !/^(on|son|open|over|dragging|active|sel|gtse-)/.test(x)).sort()[0] || el.tagName.toLowerCase();
  function seSig(el) {
    if (el.id && !/^gt(se|ask)/.test(el.id)) return '#' + el.id;
    const k = el.querySelector && el.querySelector(':scope input[data-sk]'); if (el.classList.contains('sx') && k) return 'sx:' + k.dataset.sk;
    for (const a of ['t', 'ssec', 'si', 'ni', 'uis']) if (el.dataset && el.dataset[a]) return a + ':' + el.dataset[a];
    const c = seCls(el);
    const hd = el.children.length > 1 && el.querySelector(':scope > h2, :scope > h3, :scope > h4, :scope > .thh, :scope > .admswg'); if (hd) return c + ':' + seSigText(hd);
    return c + ':' + seSigText(el);
  }
  function seBoxSig(el) {
    if (el.id && !/^gt(se|ask)/.test(el.id)) return '#' + el.id;
    const hd = el.children.length > 1 && el.querySelector(':scope > h2, :scope > h3, :scope > h4, :scope > .thh, :scope > .admswg'); if (hd) return seCls(el) + ':' + seSigText(hd);
    return seCls(el) + ':~' + [...el.children].map((x) => seSig(x).slice(0, 24)).sort().slice(0, 3).join('·');
  }
  function seSel(sig) {
    if (sig[0] === '#') return '#' + CSS.escape(sig.slice(1));
    const p = sig.slice(0, sig.indexOf(':')); if (!p) return null;
    if (p === 'sx') return '.sx'; if (['t', 'ssec', 'si', 'ni', 'uis'].includes(p)) return '[data-' + p + ']';
    return '.' + CSS.escape(p) + (/^[a-z][a-z0-9]*$/.test(p) ? ', ' + p : '');
  }
  const seKind = (el) => el.tagName + '.' + seCls(el);
  const seRun = (el) => { const p = el.parentElement; if (!p) return [el]; const all = [...p.children].filter((x) => x === el || (x.getClientRects().length && !x.classList.contains('gtse-x'))), i = all.indexOf(el), k = seKind(el);   let a = i, b = i; while (a > 0 && seKind(all[a - 1]) === k) a--; while (b < all.length - 1 && seKind(all[b + 1]) === k) b++; return all.slice(a, b + 1); };
  const seOk = (el) => el && el.nodeType === 1 && el !== document.body && !el.closest(SKIP) && !el.matches('main,main>section,body>*:not(#nav):not(header)') && seScope(el) && !el.closest('.admcard,#gtse,#gtsechip');
  function seBlock(t, up) {
    let el = t && (t.nodeType === 3 ? t.parentElement : t), lv = 0, own = null, ownLv = 0; const list = [];
    while (el && el !== document.body) {
      if (seOk(el)) { const d = getComputedStyle(el).display, p = el.parentElement; if (d !== 'inline' && d !== 'contents' && p && el.getBoundingClientRect().height > 8) { if ([...p.children].filter((x) => seKind(x) === seKind(el)).length > 1) list.push([el, lv]); else if (!own && [...el.childNodes].some((x) => x.nodeType === 3 && x.nodeValue.trim())) { own = el; ownLv = lv; } } }
      el = el.parentElement; lv++;
    }
    if (own && (!list.length || list[0][1] - ownLv > 4)) list.unshift([own, ownLv]);
    const x = list[up || 0]; return x ? x[0] : null;
  }
  const seKey = (el, s) => seScope(el) + '|' + s;
  window.addEventListener('gtlang', () => seApply());
  function seApply(root) {
    const E = seCur(); if (!seCount(E) && !SEd.on && !document.querySelector('.gtse-t,.gtse-h,.gtse-x')) return;
    SEd.busy = true;
    try {
      const r = root && root.nodeType === 1 ? root : document.body;
      const want = new Map(); Object.keys(E.t).forEach((k) => { const o = k.slice(k.indexOf(SECX) >= 0 ? k.indexOf(SECX) + 1 : k.indexOf('|') + 1); want.set(o, true); });
      if (!(r.closest && r.closest(SKIP))) {
        if (want.size) {
          const w = document.createTreeWalker(r, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeType === 1 ? (n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
          let n; const todo = [];
          while ((n = w.nextNode())) { const o = gtEn(n).trim(); if (!want.has(o)) continue; const host = n.parentElement.classList.contains('gtse-t') ? n.parentElement.parentElement : n.parentElement, sc = seScope(host); if (!sc) continue; const v = seTextFor(E, sc, host, o); const nv = v == null ? null : gtEn(n).replace(o, v); todo.push([n, nv === null || SEd.on ? nv : gtLang.tr(nv)]); }
          todo.forEach(([x, v]) => seShow(x, v));
        }
        (r.matches && r.matches('.gtse-t') ? [r] : []).concat([...r.querySelectorAll('.gtse-t')]).forEach((sp) => { const n = sp.firstChild; if (!n || !want.has(gtEn(n).trim())) seShow(n, null, sp); });
      }
      const H = new Set(E.h.filter((k) => k[0] !== '!')), R = new Set(E.h.filter((k) => k[0] === '!').map((k) => k.slice(1)));
      const sels = new Set(); E.h.forEach((k) => { const s = seSel(k.slice(k.indexOf('|') + 1)); if (s) sels.add(s); });
      document.querySelectorAll('.gtse-h,.gtse-x').forEach((x) => { if (r.contains(x) || x.contains(r)) sels.add(x.id ? '#' + CSS.escape(x.id) : seSel(seSig(x)) || '.gtse-h'); });
      if (sels.size) {
        const q = [...sels].join(','), cand = (r.matches && r.matches(q) ? [r] : []).concat([...r.querySelectorAll(q)]);
        cand.forEach((b) => { if (b.closest('#vgrid .vt') || b.closest(SKIP)) return; const sc = seScope(b); if (!sc) return; const key = sc + '|' + seSig(b), hid = H.has(key), rem = R.has(key); if (b.classList.contains('gtse-h') !== hid) b.classList.toggle('gtse-h', hid); if (b.classList.contains('gtse-x') !== rem) b.classList.toggle('gtse-x', rem); });
      }
      Object.entries(E.o).forEach(([key, list]) => {
        const [sc, csig] = [key.slice(0, key.indexOf('|')), key.slice(key.indexOf('|') + 1)];
        const sec = sc === 'page' || sc === 'top' ? document.body : document.getElementById(sc); if (!sec || !(r === document.body || sec.contains(r) || r.contains(sec))) return;
        const q = seSel(csig); if (!q) return;
        const box = [...(sec.matches(q) ? [sec] : []), ...sec.querySelectorAll(q)].find((x) => x.children.length > 1 && !x.closest('#vgrid .vt') && seScope(x) === sc && seBoxSig(x) === csig); if (!box) return;
        const by = new Map(); [...box.children].forEach((x) => { const s = seSig(x); if (!by.has(s)) by.set(s, x); });
        const want = list.map((s) => by.get(s)).filter(Boolean); if (want.length < 2) return;
        const slots = [...box.children].filter((x) => want.includes(x)); if (slots.every((x, i) => x === want[i])) return;
        const marks = slots.map((x) => { const m = document.createComment('se'); box.insertBefore(m, x); return m; });
        want.forEach((x, i) => box.insertBefore(x, marks[i])); marks.forEach((m) => m.remove());
      });
    } finally { SEd.busy = false; }
  }
  const SEQ = new Set();
  const seObs = new MutationObserver((ms) => {
    if (SEd.busy) return; const E = seCur(); if (!seCount(E) && !SEd.on) return;
    for (const m of ms) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (t && !(t.closest && t.closest('#vgrid .vt,#gtse,#gtsechip,#vtdock,.gtse-line'))) SEQ.add(t); }
    if (!SEQ.size || SEd.raf) return;
    SEd.raf = requestAnimationFrame(() => { SEd.raf = 0; const roots = [...SEQ].filter((x, i, a) => x.isConnected && !a.some((y) => y !== x && y.contains(x))); SEQ.clear(); roots.forEach((x) => seApply(x)); if (SEd.on) seBar(); });
  });
  seObs.observe(document.documentElement, { childList: true, subtree: true, characterData: false });
  function seSave() { try { localStorage.setItem(SEK, JSON.stringify(SEd.draft)); } catch (e) {   } seBar(); }
  function seBar() {
    let b = document.getElementById('gtse');
    if (SEd.on && PFA && PFA.on && !PFA.owner) { SEd.on = false; SEd.draft = null; try { localStorage.removeItem(SEK); localStorage.removeItem(SEON); } catch (e) {   } }
    if (!SEd.on) { if (b) b.remove(); const c = document.getElementById('gtsechip'); if (c) c.remove(); document.documentElement.classList.remove('gtse-on', 'gtse-pause'); return; }
    document.documentElement.classList.add('gtse-on');
    if (!b) { b = document.createElement('div'); b.id = 'gtse'; b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Site Edits'); document.body.appendChild(b); }
    const n = seCount(SEd.draft);
    const h = `<b>Site Edits</b><span>Click to use the app as normal &middot; <em>double-click</em> text to change it &middot; hover anything to move, hide or remove it</span><span class="gtsen">${n} change${n === 1 ? '' : 's'}</span><button type="button" data-se="undo"${seHist.length ? '' : ' disabled'}>Undo last</button><button type="button" data-se="discard">Discard</button><button type="button" class="y" data-se="lock">Lock &amp; publish</button>`;
    if (b.innerHTML !== h) b.innerHTML = h;
  }
  const seHist = [];
  function seSet(fn) { seHist.push(JSON.stringify(SEd.draft)); if (seHist.length > 50) seHist.shift(); fn(SEd.draft); seSave(); seApply(); }
  function seHov(bk) { if (SEd.hov && SEd.hov !== bk) SEd.hov.classList.remove('gtse-hv'); SEd.hov = bk; if (bk) bk.classList.add('gtse-hv'); seChip(bk); }
  function seChip(bk) {
    let c = document.getElementById('gtsechip');
    if (!bk || SEd.edit || SEd.drag) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'gtsechip'; document.body.appendChild(c); }
    const hid = bk.classList.contains('gtse-h'), many = seRun(bk).length > 1, outer = seBlock(bk.parentElement);
    const h = `${many ? '<span class="gr" data-se="grip" title="Drag to move it up or down in its section">&#10303; Move</span>' : ''}<button type="button" data-se="hide" title="${hid ? 'Show it again' : 'Hidden for everyone else; you still see it striped while unlocked'}">${hid ? 'Show' : 'Hide'}</button><button type="button" data-se="remove" title="Gone for everyone, you too. Bring it back from Owner &gt; Site Edits">Remove</button>${outer ? '<button type="button" data-se="outer" title="Pick the bigger box around this">&#8689; Bigger</button>' : ''}`;
    if (c.innerHTML !== h) c.innerHTML = h;
    const r = bk.getBoundingClientRect(), cw = c.offsetWidth || 220; c.style.left = Math.max(4, Math.min(innerWidth - cw - 4, r.right - cw)) + 'px'; c.style.top = (r.top > 40 ? r.top - 32 : Math.min(innerHeight - 40, r.bottom + 4)) + 'px'; c._bk = bk;
  }
  function seDeep(el, x, y) {
    for (let i = 0; i < 12 && el; i++) {
      const k = [...el.children].find((c) => { if (c.matches('script,style') || c.closest(SKIP)) return false; const r = c.getBoundingClientRect(); return r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
      if (!k) break; el = k;
    }
    return el;
  }
  let seMv = null;
  document.addEventListener('pointermove', (e) => {
    if (!SEd.on || SEd.drag || SEd.edit || e.pointerType === 'touch') return;
    const tg = e.target, x = e.clientX, y = e.clientY; if (seMv) return;
    seMv = requestAnimationFrame(() => {
      seMv = null; if (!SEd.on || SEd.drag || SEd.edit) return;
      if (tg.closest && tg.closest('#gtse,#gtsechip,#gtask')) return;
      if (SEd.pin && SEd.pin.isConnected && SEd.pin.contains(tg)) return;
      SEd.pin = null; const bk = seBlock(seDeep(tg, x, y)); if (bk !== SEd.hov) seHov(bk);
    });
  }, true);
  window.addEventListener('scroll', () => { if (SEd.on && SEd.hov && document.getElementById('gtsechip')) seChip(SEd.hov); }, true);
  function seTextEl(t) { let el = t && (t.nodeType === 3 ? t.parentElement : t); while (el && el !== document.body) { if (el.closest(SKIP) || !seScope(el) || el.closest('.admcard')) return null; if ([...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return el; el = el.parentElement; } return null; }
  function seEditText(el, at) {
    if (el.classList.contains('gtse-t')) { at = el.firstChild; el = el.parentElement; }
    const nodes = [...el.childNodes].map((x) => (x.nodeType === 1 && x.classList.contains('gtse-t') ? x.firstChild : x)).filter((x) => x && x.nodeType === 3 && x.nodeValue.trim()); if (!nodes.length) return;
    const n = (at && nodes.includes(at)) ? at : nodes.sort((a, b) => b.nodeValue.trim().length - a.nodeValue.trim().length)[0], o = gtEn(n).trim(), key = seTKey(el, o);
    const shown = n.parentElement.classList.contains('gtse-t') ? n.parentElement : n, now = shown === n ? o : (shown.dataset.v || '').trim();
    const span = document.createElement('span'); span.className = 'gtse-ed'; span.contentEditable = 'true'; span.spellcheck = true; span.textContent = now;
    SEd.edit = { n, span }; shown.replaceWith(span); seChip(null);
    const r = document.createRange(); r.selectNodeContents(span); const s = getSelection(); s.removeAllRanges(); s.addRange(r); span.focus();
    const done = (keep) => {
      if (!SEd.edit || SEd.edit.span !== span) return; SEd.edit = null;
      const v = span.textContent.replace(/\s+/g, ' ').trim(); span.replaceWith(shown);
      if (keep && v !== now) seSet((d) => { delete d.t[seScope(el) + '|' + o]; if (!v || v === o) delete d.t[key]; else d.t[key] = v; });
    };
    span.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); done(true); } else if (e.key === 'Escape') { e.preventDefault(); done(false); } e.stopPropagation(); });
    ['keyup', 'keypress', 'input'].forEach((t) => span.addEventListener(t, (e) => e.stopPropagation()));
    span.addEventListener('blur', () => done(true));
  }
  const seReplayed = new WeakSet(); let seWait = null;
  const seFree = (t) => !t.closest || t.closest('#gtask,.admcard,[data-ssec="Owner"]');
  document.addEventListener('click', (e) => {
    if (!SEd.on || seReplayed.has(e)) return;
    const sb = e.target.closest && e.target.closest('#gtse [data-se],#gtsechip [data-se]');
    if (sb) { e.preventDefault(); e.stopPropagation(); return seAct(sb.dataset.se, sb); }
    if (e.target.closest && e.target.closest('#gtse,#gtsechip')) return;
    if (e.target.closest && e.target.closest('.gtse-ed')) { e.preventDefault(); e.stopPropagation(); return; }
    if (seFree(e.target) || !seTextEl(e.target)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (seWait) { clearTimeout(seWait.t); seWait = null; }
    if (e.detail > 1) return;
    const tgt = e.target, init = { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY, button: e.button, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey };
    seWait = { t: setTimeout(() => { seWait = null; if (!tgt.isConnected) return; const ev = new MouseEvent('click', init); seReplayed.add(ev); tgt.dispatchEvent(ev); }, 260) };
  }, true);
  document.addEventListener('dblclick', (e) => {
    if (!SEd.on || seFree(e.target) || (e.target.closest && e.target.closest('#gtse,#gtsechip,.gtse-ed'))) return;
    const t = seTextEl(e.target) || seTextEl(seDeep(e.target, e.clientX, e.clientY)); if (!t) return;
    e.preventDefault(); e.stopPropagation(); if (seWait) { clearTimeout(seWait.t); seWait = null; }
    let at = null; try { const cp = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null; if (cp && cp.startContainer.nodeType === 3 && cp.startContainer.parentElement === t) at = cp.startContainer; } catch (er) {   }
    seEditText(t, at);
  }, true);
  async function seAct(a, b) {
    const ch = document.getElementById('gtsechip'), bk = ch && ch._bk;
    if (a === 'undo') { const p = seHist.pop(); if (p) { SEd.draft = seNorm(JSON.parse(p)); seSave(); seApply(); document.querySelectorAll('.gtse-x').forEach((x) => seApply(x.parentElement || document.body)); } return; }
    if (a === 'outer') { const o = bk && seBlock(bk.parentElement); if (o) { SEd.pin = o; seHov(o); } return; }
    if (a === 'hide') { if (!bk) return; const k = seKey(bk, seSig(bk)); seSet((d) => { const i = d.h.indexOf(k); if (i >= 0) d.h.splice(i, 1); else d.h.push(k); }); seChip(bk); return; }
    if (a === 'remove') { if (!bk) return; const k = '!' + seKey(bk, seSig(bk)); seSet((d) => { d.h = d.h.filter((x) => x !== k.slice(1)); if (!d.h.includes(k)) d.h.push(k); }); seHov(null); return; }
    if (a === 'discard') { if (!(await window.gtAsk('Discard your unpublished site edits?\n\nThe app goes back to what everyone sees now.'))) return; seLock(false); return; }
    if (a === 'lock') {
      const n = seCount(SEd.draft);
      if (!(await window.gtAsk('Lock and publish your site edits?\n\n' + n + ' change' + (n === 1 ? '' : 's') + ' go to every copy of Pathfinder (stable, beta, dev and the PC app) within 10 minutes.'))) return;
      b.disabled = true; b.textContent = 'Publishing…';
      try {
        const base = JSON.parse(JSON.stringify((ADM && ADM.site) || (FLG && FLG.site) || {})); delete base.by; delete base.at;
        const r = await admCall('PUT', '/site', { site: { ...base, edits: SEd.draft } });
        if (!r || !r.site || (seCount(SEd.draft) && !r.site.edits)) throw new Error('The server did not keep the edits. Its token service needs the Site Edits update.');
        if (ADM) ADM.site = r.site; FLG.site = r.site; seLock(true); siteApply(); flagsLoad(true);
        alert('Published. Every copy of Pathfinder shows your edits within 10 minutes.');
      } catch (er) { b.disabled = false; b.textContent = 'Lock & publish'; alert('Could not publish: ' + clean(er)); }
    }
  }
  function seLock(kept) { SEd.on = false; SEd.draft = null; SEd.pin = null; seHist.length = 0; if (seWait) { clearTimeout(seWait.t); seWait = null; } try { localStorage.removeItem(SEK); localStorage.removeItem(SEON); } catch (e) {   } if (SEd.hov) SEd.hov.classList.remove('gtse-hv'); seBar(); seApply(); try { aDraw(); } catch (e) {   } const E = seCur(); document.querySelectorAll('.gtse-h,.gtse-x').forEach((x) => { const k = seKey(x, seSig(x)); if (!E.h.includes(k)) x.classList.remove('gtse-h'); if (!E.h.includes('!' + k)) x.classList.remove('gtse-x'); }); if (!kept) location.reload(); }
  function seUnlock() { SEd.on = true; SEd.draft = JSON.parse(JSON.stringify(sePub())); try { localStorage.setItem(SEON, '1'); } catch (e) {   } seSave(); seApply(); }
  document.addEventListener('pointerdown', (e) => {
    const g = SEd.on && e.target.closest && e.target.closest('#gtsechip [data-se="grip"]'); if (!g) return;
    const bk = document.getElementById('gtsechip')._bk; if (!bk) return; e.preventDefault();
    const run = seRun(bk).filter((x) => !x.classList.contains('gtse-x')), line = document.createElement('div'); line.className = 'gtse-line'; document.body.appendChild(line);
    const r0 = run[0].getBoundingClientRect(), r1 = run[1] && run[1].getBoundingClientRect(), vert = !r1 || r1.top >= r0.bottom - 4;
    SEd.drag = { bk, box: bk.parentElement, run, vert, line, ref: null, end: false }; bk.classList.add('gtse-dr'); seChip(null);
    try { g.setPointerCapture(e.pointerId); } catch (er) {   }
  }, true);
  document.addEventListener('pointermove', (e) => {
    const d = SEd.drag; if (!d) return; e.preventDefault();
    const kids = d.run.filter((x) => x !== d.bk), rs = kids.map((x) => x.getBoundingClientRect()); if (!kids.length) return;
    let i;
    if (d.vert) { i = rs.findIndex((r) => e.clientY < r.top + r.height / 2); } else { let bd = 1e9; rs.forEach((r, j) => { const dd = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); if (dd < bd) { bd = dd; i = j; } }); if (e.clientX > rs[i].left + rs[i].width / 2) i = i + 1 < kids.length && rs[i + 1].top < rs[i].bottom ? i + 1 : (i === kids.length - 1 ? -1 : i + 1); }
    d.ref = i < 0 ? null : kids[i]; d.end = i < 0;
    const r = i < 0 ? rs[rs.length - 1] : rs[i], edge = i < 0 ? (d.vert ? r.bottom : r.right) : (d.vert ? r.top : r.left);
    d.line.style.cssText = d.vert ? `left:${r.left}px;top:${edge - 2}px;width:${r.width}px;height:4px` : `left:${edge - 2}px;top:${r.top}px;width:4px;height:${r.height}px`;
    if (e.clientY < 70) scrollBy(0, -12); else if (e.clientY > innerHeight - 90) scrollBy(0, 12);
  }, true);
  const seDrop = () => {
    const d = SEd.drag; if (!d) return; SEd.drag = null; d.line.remove(); d.bk.classList.remove('gtse-dr');
    if (!d.ref && !d.end) return;
    const kids = d.run.filter((x) => x !== d.bk), last = d.run[d.run.length - 1] === d.bk ? kids[kids.length - 1] : d.run[d.run.length - 1];
    d.box.insertBefore(d.bk, d.ref || last.nextSibling);
    const all = [...d.box.children].filter((x) => seKind(x) === seKind(d.bk)), key = seKey(d.box, seBoxSig(d.box));
    seSet((dr) => { dr.o[key] = all.map(seSig); });
  };
  document.addEventListener('pointerup', seDrop, true); document.addEventListener('pointercancel', () => { const d = SEd.drag; if (d) { d.ref = null; d.end = false; seDrop(); } }, true);
  window.__gtEdits = { on: () => SEd.on, unlock: seUnlock, lock: () => seAct('lock', document.querySelector('#gtse [data-se="lock"]') || document.createElement('button')), count: () => seCount(seCur()), list: () => seCur(), apply: seApply,
    drop: (kind, key) => { seSet((d) => { if (kind === 't') delete d.t[key]; else if (kind === 'o') delete d.o[key]; else d.h = d.h.filter((x) => x !== key); }); seApply(); } };
  const seCss = document.createElement('style'); seCss.id = 'gtse-css';
  seCss.textContent = `:root:not(.gtse-on) .gtse-h,.gtse-x{display:none!important}
:root.gtse-on .gtse-h{opacity:.35;background-image:repeating-linear-gradient(135deg,rgba(255,80,80,.18) 0 6px,transparent 6px 12px)!important}
:root.gtse-on .gtse-hv{outline:2px dashed var(--g-accent,#e8b84a)!important;outline-offset:2px}
.gtse-ed{outline:2px solid var(--g-accent,#e8b84a);outline-offset:2px;border-radius:3px;background:rgba(255,255,255,.06);min-width:1ch;display:inline-block;cursor:text;-webkit-user-select:text!important;user-select:text!important}
.gtse-t{font-size:0!important;letter-spacing:0!important}.gtse-t::after{content:attr(data-v);font-size:var(--gtse-fs);letter-spacing:var(--gtse-ls)}
.gtse-dr{opacity:.45}.gtse-line{position:fixed;z-index:2147482999;background:var(--g-accent,#e8b84a);border-radius:2px;pointer-events:none;box-shadow:0 0 8px var(--g-accent,#e8b84a)}
#gtse{position:fixed;left:50%;transform:translateX(-50%);width:max-content;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147482990;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 20px);padding:8px 10px 8px 14px;border-radius:14px;background:#15181e;color:#e8eaed;border:2px solid var(--g-accent,#e8b84a);box-shadow:0 14px 40px rgba(0,0,0,.6);font-size:13px}
#gtse b{color:var(--g-accent,#e8b84a)}#gtse span{color:#aeb4bd}#gtse em{color:#e8eaed;font-style:normal;font-weight:700}#gtse .gtsen{color:#e8eaed;font-weight:700}
#gtse button,#gtsechip button,#gtsechip .gr{all:unset;cursor:pointer;padding:5px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);font-weight:700}
#gtse button:hover,#gtsechip button:hover,#gtsechip .gr:hover{background:rgba(255,255,255,.12)}#gtse button[disabled]{opacity:.4;cursor:default}
#gtse button.y{background:var(--g-accent,#e8b84a);color:var(--g-on-accent,#111);border-color:transparent}
#gtsechip{position:fixed;z-index:2147482995;display:flex;gap:4px;align-items:center;padding:3px;border-radius:9px;background:#15181e;border:1px solid var(--g-accent,#e8b84a);box-shadow:0 6px 18px rgba(0,0,0,.5);font-size:12px;color:#e8eaed;white-space:nowrap}
#gtsechip .gr{cursor:grab;touch-action:none;user-select:none;color:var(--g-accent,#e8b84a)}
#gtsechip [data-se="remove"]{color:#ff8a80}
body:has(#gtse){padding-bottom:70px}`;
  document.head.appendChild(seCss);
  setTimeout(() => { if (SEd.on) seBar(); seApply(); }, 0);
  let FLG = { flags: {}, dev: false, role: '', cr: '', roles: null, site: null };
  const ROLEDEF = { '': ['User', '#9aa1ab'], tester: ['Tester', '#4fd1b5'], dev: ['Developer', '#7ab8e8'], founder: ['Founder', '#e8b84a'], owner: ['Owner', '#f2b441'] };
  const madeRoles = () => ((FLG.roles && Array.isArray(FLG.roles.c)) ? FLG.roles.c : []);
  const roleName = (role, cr) => { const m = cr && madeRoles().find((x) => x.id === cr); if (m) return m.n; const b = FLG.roles && FLG.roles.b && FLG.roles.b[role || '']; return (b && b.n) || (ROLEDEF[role || ''] || ROLEDEF[''])[0]; };
  const roleCol = (role, cr) => { const m = cr && madeRoles().find((x) => x.id === cr); if (m) return m.c; const b = FLG.roles && FLG.roles.b && FLG.roles.b[role || '']; return (b && b.c) || (ROLEDEF[role || ''] || ROLEDEF[''])[1]; };
  window.__gtRoleName = roleName; window.__gtSite = () => FLG.site || {};
  const RANK = { '': 0, tester: 1, dev: 2, founder: 3, owner: 4 }, LVR = { on: 0, tester: 1, dev: 2, founder: 3, owner: 4 };
  const LVNAME = { on: 'Everyone', tester: 'Testers', dev: 'Developers', founder: 'Founders', owner: 'Owner', off: 'Nobody' };
  const LVSEE = { on: 'everyone sees it', tester: 'testers and up see it', dev: 'developers and up see it', founder: 'founders and the owner see it', owner: 'only the owner sees it', off: 'hidden for everyone' };
  const asPlayer = () => { try { return localStorage.getItem('gt_asplayer') === '1'; } catch (e) { return false; } };
  const devOff = () => { try { const a = JSON.parse(localStorage.getItem('gt_devoff')); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const myRank = () => (asPlayer() ? 0 : RANK[FLG.role] || (FLG.dev ? 2 : 0));
  const seesLv = (l, name) => (l === 'on' ? true : /^r:/.test(l) ? !asPlayer() && (FLG.cr === l.slice(2) || myRank() >= 3) && !devOff().includes(name) : l === 'off' || !(l in LVR) ? false : myRank() >= LVR[l] && !devOff().includes(name));
  const OFFDEF = new Set(['opt-music']);
  window.__gtRole = () => FLG.role || '';
  window.__gtFlag = (name, dflt) => { const l = FLG.flags[name]; if (!l) return dflt === undefined ? true : !!dflt; return seesLv(l, name); };
  window.__gtDev = () => !!FLG.dev;
  window.__gtPfaOn = () => { try { return !!(PFA && PFA.on); } catch (e) { return false; } };
  window.addEventListener('gtflags', () => { document.querySelectorAll('[data-fl]').forEach((el) => { el.hidden = !window.__gtFlag(el.dataset.fl, true); }); });
  window.__gtTabLocked = (id) => !['vault', 'home', 'settings'].includes(id) && !window.__gtFlag('tab-' + id, true);
  const FNAME = { 'maint-bar': 'Maintenance bar in the app', 'tab-targets': 'Shopping tab', 'opt-music': 'Music player' };
  const fName = (k) => FNAME[k] || (/^tab-/.test(k) && window.__gtnav && window.__gtnav.name && window.__gtnav.name(k.slice(4)) ? window.__gtnav.name(k.slice(4)) + ' tab' : k);
  window.__gtDevFeature = (name) => seesLv(FLG.flags[name] || 'dev', name);
  function annShow(a) {
    let b = document.getElementById('gtann'), x = ''; try { x = localStorage.getItem('gt_ann_x') || ''; } catch (er) { x = ''; }
    if (!a || !a.text || x === a.id) { if (b) b.remove(); document.body.classList.remove('gtann'); return; }
    if (!b) { b = document.createElement('div'); b.id = 'gtann'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.className = a.level === 'warn' ? 'warn' : '';
    b.innerHTML = `<span class="gai" aria-hidden="true">${a.level === 'warn' ? '!' : 'i'}</span><div class="gat"><b>Pathfinder team:</b> ${esc(a.text)}</div><button type="button" aria-label="Hide this announcement">&times;</button>`;
    b.querySelector('button').onclick = () => { try { localStorage.setItem('gt_ann_x', a.id); } catch (er) {   } b.remove(); document.body.classList.remove('gtann'); };
    document.body.classList.add('gtann');
  }
  let TABN = {};
  function tabNoteShow() {
    const id = document.documentElement.dataset.gsec || '', a = TABN[id], sec = document.getElementById(id);
    let b = document.getElementById('gttabnote'), x = ''; try { x = localStorage.getItem('gt_tabnote_x_' + id) || ''; } catch (er) { x = ''; }
    if (!a || !a.text || !sec || x === a.id) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'gttabnote'; b.setAttribute('role', 'note'); }
    if (b.nextElementSibling !== sec) sec.parentNode.insertBefore(b, sec);
    b.className = a.level === 'warn' ? 'warn' : '';
    b.innerHTML = `<span class="gai" aria-hidden="true">${a.level === 'warn' ? '!' : 'i'}</span><div class="gat">${esc(a.text)}</div><button type="button" aria-label="Hide this note">&times;</button>`;
    b.querySelector('button').onclick = () => { try { localStorage.setItem('gt_tabnote_x_' + id, a.id); } catch (er) {   } b.remove(); };
  }
  new MutationObserver(() => tabNoteShow()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-gsec'] });
  { const tn = document.createElement('style'); tn.textContent = `
#gttabnote{display:flex;align-items:flex-start;gap:12px;margin:10px 16px 0;padding:12px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--g-accent,#7ab8e8) 45%,transparent);background:color-mix(in srgb,var(--g-accent,#7ab8e8) 10%,var(--g-panel,#1a1c20));color:#e3e6ea;font-size:14px;line-height:1.5}
#gttabnote.warn{border-color:rgba(242,180,65,.6);background:color-mix(in srgb,#f2b441 12%,var(--g-panel,#1a1c20))}
#gttabnote .gai{flex:none;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 13px/1 system-ui,sans-serif;background:var(--g-accent,#7ab8e8);color:#0d0f13;margin-top:1px}
#gttabnote.warn .gai{background:#f2b441}
#gttabnote .gat{flex:1;min-width:0}
#gttabnote button{flex:none;border:0;background:none;color:#9aa1ab;font-size:20px;line-height:1;cursor:pointer;padding:0 2px}
#gttabnote button:hover{color:#fff}
@media (max-width:560px){#gttabnote{margin:8px 10px 0;font-size:13.5px}}`; document.head.appendChild(tn); }
  document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('[data-vsrf]')) return; const q = ((document.getElementById('vq') || {}).value || '').replace(/\b[a-z]+:\S+/gi, '').replace(/"/g, '').trim(); const nb = document.querySelector('#nav button[data-t=finder]'); if (nb) nb.click(); setTimeout(() => { const f = document.getElementById('fdq'); if (f && q) { f.value = q; f.dispatchEvent(new Event('input', { bubbles: true })); } }, 150); });
  let FLAT = 0; const flagsLoad = (force) => { if (!window.gt || !gt.flagsGet) return; FLAT = Date.now(); gt.flagsGet({ force: !!force }).then((r) => {
    annShow(r && r.ann); TABN = (r && r.tabs) || {}; tabNoteShow();
    const was = JSON.stringify(FLG); FLG = { flags: (r && r.flags) || {}, dev: !!(r && r.dev), role: (r && r.role) || '', cr: (r && r.cr) || '', roles: (r && r.roles) || null, site: (r && r.site) || null, looks: (r && r.looks) || {}, mylook: (r && r.mylook) || '', mycl: (r && Array.isArray(r.mycl)) ? r.mycl : [] }; siteApply();
    if (r && r.cl && r.looks && Object.keys(r.looks).length) { const w4 = JSON.stringify(CLD); clSync(r.cl); if (SET.ui && /^c-/.test(SET.ui) && !LOCK[SET.ui]) { switchUi('beta'); saveSet(); } if (w4 !== JSON.stringify(CLD)) { applySet(); if (settingsSec.classList.contains('on')) drawSettings(); } }
    if (r && r.looks && Object.keys(r.looks).length) { try { localStorage.setItem('gt.looks.c', JSON.stringify(r.looks)); } catch (e) {   } }
    if (r && r.bgmeta) { const w3 = JSON.stringify(BGMETA); bgMetaSet(r.bgmeta); if (w3 !== JSON.stringify(BGMETA)) { applySet(); if (settingsSec.classList.contains('on')) drawSettings(); } }
    if (r && Array.isArray(r.bgs)) { const was2 = JSON.stringify(UBG) + UBGBASE; UBG = r.bgs; if (/^https:\/\/[a-z0-9.-]+\/bg\/$/i.test(r.bgBase || '')) UBGBASE = r.bgBase; try { localStorage.setItem('gt.bgs.c', JSON.stringify(UBG)); localStorage.setItem('gt.bgs.b', UBGBASE); } catch (e) {   } if (was2 !== JSON.stringify(UBG) + UBGBASE) { applySet(); if (settingsSec.classList.contains('on')) drawSettings(); } }
    bgOk('flags');
    if (JSON.stringify(FLG) !== was) { document.documentElement.toggleAttribute('data-gtdev', FLG.dev); document.documentElement.toggleAttribute('data-gttester', FLG.role === 'tester'); window.dispatchEvent(new Event('gtflags')); if (LOCK[SET.ui]) applySet(); if (settingsSec.classList.contains('on')) drawSettings(); if (window.__gtRender) window.__gtRender(); }
    if (r && PFA && PFA.on && PFA.role && !r.role && !flagsLoad.retried) { flagsLoad.retried = 1; setTimeout(() => flagsLoad(true), 3000); return; }
    if (r && PFA && ((PFA.role || '') !== (r.role || '') || !!PFA.on !== !!r.on)) roleChanged();
  }).catch(() => { bgOk('flags'); }); };
  function roleChanged() {
    if (!window.gt || !gt.pfaStatus) return;
    gt.pfaStatus().then((st) => {
      PFA = st;
      if (!st.founder && ADM.on) { ADM.on = false; ADM.key = ''; ADM.acc = []; ADM.keys = []; ADM.newKey = null; ADM.code = ''; }
      if (!st.dev) { DSK.list = null; DSK.t = null; SECN['Help desk'] = 0; }
      badges(); if (settingsSec.classList.contains('on')) drawSettings();
      window.dispatchEvent(new CustomEvent('gtrole', { detail: st }));
    }).catch(() => {});
  }
  const BGH = { sync: true, flags: true, done: false, t: 0 };
  function bgShow(ok) { if (BGH.done) return; BGH.done = true; clearTimeout(BGH.t); document.documentElement.removeAttribute('data-bghold'); if (ok) { try { sessionStorage.setItem('gt.bg.ok', '1'); } catch (e) {   } } }
  function bgOk(k) { if (BGH.done) return; BGH[k] = true; if (BGH.sync && BGH.flags) bgShow(true); }
  (() => {
    let seen = false; try { seen = sessionStorage.getItem('gt.bg.ok') === '1'; } catch (e) {   }
    const sy = window.__gtsync;
    BGH.flags = !(LOCK[SET.ui] && window.gt && window.gt.flagsGet);
    BGH.sync = !(sy && sy.first && sy.on());
    if (seen || !look().bg || (BGH.sync && BGH.flags)) { BGH.done = true; return; }
    document.documentElement.setAttribute('data-bghold', '1');
    BGH.t = setTimeout(() => bgShow(false), 3000);
    if (!BGH.flags) setTimeout(flagsLoad, 0);
    if (!BGH.sync) sy.first.then((r) => { if (!(r && r.reloading)) bgOk('sync'); }, () => bgOk('sync'));
  })();
  setTimeout(flagsLoad, 1500); setInterval(flagsLoad, 6e5);
  let flT = 0;
  setInterval(() => { if (document.hidden) return; flT++; if (((FLG.dev || FLG.role === 'tester') && flT % 3 === 0) || (PFA && PFA.on && flT % 5 === 0)) flagsLoad(true); }, 6e4);
  window.__gtFlagsNow = () => flagsLoad(true);
  function redrawCard(t, fn) {
    const c = [...settingsSec.querySelectorAll('.card')].find((x) => gtEn(x.querySelector('h2')).trim() === t);
    if (!c) { if (settingsSec.classList.contains('on')) drawSettings(); return; }
    const box = document.createElement('div'); box.innerHTML = fn(); const n = box.firstElementChild;
    const act = document.activeElement, aid = act && act.id && c.contains(act) ? act.id : '', pos = aid && act.selectionStart != null ? act.selectionStart : null;
    if (!n) { c.remove(); return; }
    if (c.classList.contains('son')) n.classList.add('son');
    c.replaceWith(n);
    if (aid) { const f = document.getElementById(aid); if (f) { f.focus(); if (pos != null) { try { f.setSelectionRange(pos, pos); } catch (e) {   } } } }
  }
  const hDraw = () => redrawCard('Help', helpCard), dDraw = () => redrawCard('Help desk', deskCard), aDraw = () => redrawCard(ADT(), admCard);
  function ADT() { return PFA && PFA.owner ? 'Owner' : 'Founder'; }
  const TEAM0 = [{ n: 'Bray', r: 'Owner', c: '#f2b441' }, { n: 'Manta', r: 'Owner', c: '#4fd1b5' }, { n: 'Frosty', r: 'Founder', c: '#e8b84a' }, { n: 'Zeb', r: 'Dev', c: '#7ab8e8' }, { n: 'Aman', r: 'Feedback/Ideas, Testing', c: '' }, { n: 'Ryu', r: 'Feedback/Ideas', c: '' }];
  const HK = [['bug', 'Bug'], ['idea', 'Idea'], ['question', 'Question'], ['other', 'Other']], HKN = { bug: 'Bug', idea: 'Idea', question: 'Question', other: 'Other' };
  const HLP = { view: 'list', list: null, loading: false, t: null, kind: 'bug', msg: '', contact: '', rep: true, reply: '', busy: false, note: '', bad: false, unread: 0 };
  const RC = { owner: 'Owner', founder: 'Founder', dev: 'Developer' };
  const HST = { open: ['Waiting for an answer', 'w'], answered: ['Answered', 'a'], closed: ['Solved', 'c'] };
  const DSN = (s) => (s === 'open' ? 'Waiting for us' : s === 'answered' ? 'Open' : 'Solved');
  const hWhen = (t) => (t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
  const hText = (t) => esc(t).replace(/\n/g, '<br>');
  const hTimed = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => { no(new Error('This is taking too long. Check your connection; it may already have gone through, so look at your requests before sending again.')); setTimeout(() => { helpLoad(true); deskLoad(true); }, 3000); }, 25000))]);
  function helpReport() {
    let L = []; try { const a = JSON.parse(localStorage.getItem('gt_errlog')); if (Array.isArray(a)) L = a; } catch (e) { L = []; }
    const lines = ['Pathfinder ' + (window.__GT_VER__ || ''), navigator.userAgent, 'Screen ' + innerWidth + 'x' + innerHeight + ' @' + (window.devicePixelRatio || 1), 'Style: ' + SET.ui + ' / ' + SET.theme + ' / ' + (SET.bg || 'none'), ''];
    if (!L.length) lines.push('No problems logged.');
    L.slice(-25).forEach((x) => lines.push(new Date(x.t).toISOString().replace('T', ' ').slice(0, 19) + '  ' + String(x.m || '').slice(0, 300) + (x.n > 1 ? '  (x' + x.n + ')' : '') + (x.w ? '  [' + x.w + ']' : '')));
    return lines.join('\n').slice(0, 7900);
  }
  const SECN = {};
  function secBadge(n) { const c = (n === 'About & help' ? SECN.Help : SECN[n]) || 0; return c ? `<em class="snb" aria-label="${c} new">${c > 9 ? '9+' : c}</em>` : ''; }
  function badges() {
    const sb = document.querySelector('#nav button[data-t="settings"]'); if (sb) sb.classList.toggle('gtdot', !!((SECN.Help || 0) + (SECN['Help desk'] || 0)));
    pfChip(); helpFab();
    if (settingsSec.classList.contains('on')) balanceSettings(true);
  }
  const notifOn = (k) => { try { return localStorage.getItem(k) !== '0'; } catch (e) { return true; } };
  const askNotify = () => { try { if (window.__GT_WEB__ && window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {   } };
  function noted(key, list, pick, say) {
    let seen = null; try { seen = JSON.parse(localStorage.getItem(key)); } catch (e) { seen = null; }
    const first = !seen || typeof seen !== 'object'; if (first) seen = {};
    const fresh = list.filter((x) => pick(x, seen[x.id]));
    list.forEach((x) => { seen[x.id] = x.n; });
    try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {   }
    if (!first && gt.notify) fresh.slice(0, 3).forEach((x) => { const m = say(x); if (m) gt.notify(m).catch(() => {}); });
  }
  async function helpLoad(quiet) {
    if (!window.gt || !gt.helpMine || HLP.loading) return;
    if (quiet && HLP.at && Date.now() - HLP.at < 3e4) return;
    HLP.at = Date.now();
    HLP.loading = true; if (!quiet) hDraw();
    try {
      HLP.list = await gt.helpMine(); HLP.unread = HLP.list.filter((x) => x.unread).length; SECN.Help = HLP.unread; if (!quiet) HLP.note = '';
      const here = (x) => !document.hidden && HLP.view === 'ticket' && HLP.t && HLP.t.id === x.id && !!document.getElementById('hreply');
      noted('gt_hnot', HLP.list, (x, n0) => x.unread && x.last === 'team' && (n0 || 0) < x.n && !here(x), (x) => (notifOn('gt_notify_help') ? { title: 'The Pathfinder team answered you', body: (HKN[x.kind] || 'Request') + ': "' + String(x.first || '').slice(0, 70) + '". Read it in Settings, About & help.' } : null));
    }
    catch (er) { if (!quiet) { HLP.note = clean(er); HLP.bad = true; } if (!HLP.list) HLP.list = []; }
    HLP.loading = false; badges(); hDraw();
  }
  function helpCard() {
    if (!window.gt || !gt.helpNew) return '';
    if (HLP.list === null && !HLP.loading) setTimeout(() => helpLoad(false), 0);
    const note = HLP.note ? `<p class="hnote${HLP.bad ? ' bad' : ''}" role="status">${esc(HLP.note)}</p>` : '';
    let body = '';
    if (HLP.view === 'new') {
      body = `<div class="hnew">${PFA && PFA.on ? '' : `<p class="hacct">You are not signed in to a Pathfinder account, so the team sees you as a numbered user (<b>User 1</b>, <b>User 2</b> and so on, given when you send). Sign in or make a free account so they know who they are talking to. <button class="g" data-h="acct" type="button">Sign in or make an account</button></p>`}<div class="fbk" role="radiogroup" aria-label="What is it about">${HK.map(([k, l]) => `<button class="chip${HLP.kind === k ? ' on' : ''}" data-hk="${k}" role="radio" aria-checked="${HLP.kind === k}" type="button">${l}</button>`).join('')}</div>
        <textarea id="hmsg" maxlength="3000" rows="6" placeholder="${HLP.kind === 'bug' ? 'What happened, and what were you doing when it did?' : HLP.kind === 'idea' ? 'What would you like Pathfinder to do?' : 'Your question or message'}">${esc(HLP.msg)}</textarea>
        <div class="fbr"><input id="hcon" type="text" maxlength="120" placeholder="Discord name or email (optional)" value="${esc(HLP.contact)}" autocomplete="off"><label class="fbc"><input type="checkbox" id="hrep"${HLP.rep ? ' checked' : ''}> Attach the problem report</label></div>
        <p class="fbb"><button class="b" data-h="send" type="button"${HLP.busy ? ' disabled' : ''}>${HLP.busy ? 'Sending…' : 'Send'}</button><button class="g" data-h="list" type="button">Cancel</button></p>
        <p class="mute hsm">You get the answer right here in Settings &gt; About & help${PFA && PFA.on ? `, on every device signed in as ${esc(pdn())}` : ''}. A Discord name or email is only needed if you would also like an answer there. The problem report lists the errors Pathfinder ran into, your version and screen size; nothing about your Destiny account.</p></div>`;
    } else if (HLP.view === 'ticket' && HLP.t) {
      const t = HLP.t, st = HST[t.status] || HST.open;
      body = `<p class="fbb"><button class="g hback" data-h="list" type="button">&larr; All requests</button><button class="g" data-h="tref" type="button"${HLP.busy ? ' disabled' : ''}>&#8635; Refresh</button></p>
        <div class="hth"><div class="hthh"><b>${esc(HKN[t.kind] || 'Other')}</b><span class="hst ${st[1]}">${st[0]}</span><small>Opened ${esc(hWhen(t.at))}</small></div>
        <div class="hmsgs">${t.msgs.map((m) => `<div class="hb${m.by === 'team' ? ' team' : ''}${m.lk === 'manta' ? ' r-manta' : ''}${RC[m.role] ? ' own r-' + m.role : ''}"><small>${m.by === 'team' ? esc(m.name || 'Pathfinder team') + (RC[m.role] ? `<em class="hown">${RC[m.role]}</em>` : ' &middot; Pathfinder team') : 'You'} &middot; ${esc(hWhen(m.at))}</small><div>${hText(m.text)}</div></div>`).join('')}</div>
        <textarea id="hreply" maxlength="3000" rows="3" placeholder="${t.status === 'closed' ? 'Write to reopen this request' : 'Write a reply'}">${esc(HLP.reply)}</textarea>
        <p class="fbb"><button class="b" data-h="reply" type="button"${HLP.busy ? ' disabled' : ''}>${HLP.busy ? 'Sending…' : 'Send reply'}</button>${t.status === 'closed' ? '<button class="g" data-h="reopen" type="button">Reopen</button>' : '<button class="g" data-h="solve" type="button">Mark as solved</button>'}</p></div>`;
    } else {
      const L = HLP.list || [];
      body = `<p class="fbb"><button class="b" data-h="new" type="button">New request</button><button class="g" data-h="refresh" type="button">${HLP.loading ? 'Checking…' : 'Check for answers'}</button></p>
        <div class="hlist">${L.map((x) => { const st = HST[x.status] || HST.open; return `<div class="hrow${x.unread ? ' new' : ''}" data-hid="${esc(x.id)}" role="button" tabindex="0"><span class="hk">${esc(HKN[x.kind] || 'Other')}</span><span class="hf">${esc(x.first)}</span><span class="hst ${st[1]}">${x.unread ? 'New answer' : st[0]}</span><small>${esc(hWhen(x.upd))}</small></div>`; }).join('') || (HLP.list === null ? '<p class="mute">Loading your requests…</p>' : '<p class="mute">You have not asked anything yet. Questions, bugs and ideas are all welcome.</p>')}</div>
        ${gt.notify ? `<div class="sx hntf"><div class="sxt"><b>Notify me when the team answers</b></div><div class="sxc"><label class="tgl"><input type="checkbox" data-ntf="gt_notify_help"${notifOn('gt_notify_help') ? ' checked' : ''}><i></i></label></div></div>` : ''}
        ${PFA && PFA.on ? '' : '<p class="mute hsm">Requests are kept on this device. Sign in to a Pathfinder account (Settings &gt; Accounts) to see them on all your devices.</p>'}
        <div class="sx"><div class="sxt"><b>Help button in the corner</b><small>The headphones button next to Notes. It opens Help from any tab.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-sk="helpfab"${SET.helpfab !== false ? ' checked' : ''}><i></i></label></div></div>`;
    }
    return `<div class="card sc" id="gthelp"><h2>Help</h2><p class="mute">Ask a question, report a bug or suggest an idea. The Pathfinder team answers right here, and you can write back.</p>${note}${body}</div>`;
  }
  async function helpOpen(id) {
    HLP.view = 'ticket'; HLP.reply = ''; HLP.note = ''; HLP.t = (HLP.t && HLP.t.id === id) ? HLP.t : null;
    try { HLP.t = await gt.helpGet({ id }); const r = (HLP.list || []).find((x) => x.id === id); if (r) r.unread = false; HLP.unread = (HLP.list || []).filter((x) => x.unread).length; SECN.Help = HLP.unread; badges(); }
    catch (er) { HLP.note = clean(er); HLP.bad = true; HLP.view = 'list'; }
    hDraw(); const m = settingsSec.querySelector('.hmsgs'); if (m) m.scrollTop = m.scrollHeight;
  }
  const hSync = (t) => { HLP.t = t; const L = HLP.list || (HLP.list = []); const i = L.findIndex((x) => x.id === t.id); const sum = { id: t.id, at: t.at, upd: t.upd, kind: t.kind, status: t.status, first: t.first, n: t.n, unread: false }; if (i >= 0) L[i] = sum; else L.unshift(sum); L.sort((a, b) => b.upd - a.upd); };
  settingsSec.addEventListener('input', (e) => { const id = e.target.id; if (id === 'hmsg') HLP.msg = e.target.value; if (id === 'hcon') HLP.contact = e.target.value; if (id === 'hreply') HLP.reply = e.target.value; if (id === 'dreply') { DSK.reply = e.target.value; DSK.typ = { k: 'reply', at: Date.now() }; } if (id === 'dnote') { DSK.tn = e.target.value; DSK.typ = { k: 'note', at: Date.now() }; } });
  settingsSec.addEventListener('change', (e) => {
    if (e.target.id === 'dcan' && e.target.value) { const x = (DSK.can || []).find((q) => q.id === e.target.value); if (x) { DSK.reply = (DSK.reply.trim() ? DSK.reply.replace(/\s+$/, '') + '\n\n' : '') + x.text; dDraw(); const t = document.getElementById('dreply'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } } return; }
    if (e.target.id === 'hrep') HLP.rep = e.target.checked; if (e.target.dataset && e.target.dataset.ntf) { try { localStorage.setItem(e.target.dataset.ntf, e.target.checked ? '1' : '0'); } catch (er) {   } if (e.target.checked) askNotify(); } });
  settingsSec.addEventListener('click', (e) => {
    const k = e.target.closest('[data-hk]'); if (k) { HLP.kind = k.dataset.hk; hDraw(); return; }
    const row = e.target.closest('[data-hid]'); if (row) { helpOpen(row.dataset.hid); return; }
    const b = e.target.closest('[data-h]'); if (!b || HLP.busy) return;
    const a = b.dataset.h, act = (fn, ok) => { HLP.busy = true; HLP.note = ''; hDraw(); hTimed(fn()).then((t) => { if (t) hSync(t); HLP.note = (typeof ok === 'function' ? t && ok(t) : ok) || ''; HLP.bad = false; }).catch((er) => { HLP.note = clean(er); HLP.bad = true; }).finally(() => { HLP.busy = false; hDraw(); const m = settingsSec.querySelector('.hmsgs'); if (m) m.scrollTop = m.scrollHeight; }); };
    if (a === 'new') { HLP.view = 'new'; HLP.note = ''; hDraw(); setTimeout(() => { const t = document.getElementById('hmsg'); if (t) t.focus(); }, 0); return; }
    if (a === 'list') { HLP.view = 'list'; HLP.note = ''; hDraw(); return; }
    if (a === 'acct') { const s2 = settingsSec.querySelector('.sni[data-ssec="Accounts"]'); if (s2) s2.click(); setTimeout(() => { const i = document.getElementById('pfanm'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 50); return; }
    if (a === 'refresh') { helpLoad(false); return; }
    if (a === 'tref' && HLP.t) { const n0 = HLP.t.msgs.length, s0 = HLP.t.status; helpLoad(true); return act(() => gt.helpGet({ id: HLP.t.id }), (t) => (t.msgs.length > n0 ? 'New message.' : t.status !== s0 ? 'Updated.' : 'Up to date.')); }
    if (a === 'send') {
      if (HLP.msg.trim().length < 3) { HLP.note = 'Write a message first.'; HLP.bad = true; hDraw(); return; }
      if (notifOn('gt_notify_help')) askNotify();
      return act(async () => { const t = await gt.helpNew({ kind: HLP.kind, msg: HLP.msg.trim(), contact: HLP.contact.trim(), report: HLP.rep ? helpReport() : '' }); HLP.msg = ''; HLP.view = 'ticket'; return t; }, 'Sent. You will see the answer here, and a dot on Settings when it arrives.');
    }
    if (a === 'reply' && HLP.t) { if (!HLP.reply.trim()) return; return act(async () => { const t = await gt.helpReply({ id: HLP.t.id, text: HLP.reply.trim() }); HLP.reply = ''; return t; }, ''); }
    if ((a === 'solve' || a === 'reopen') && HLP.t) return act(() => gt.helpClose({ id: HLP.t.id, open: a === 'reopen' }), a === 'solve' ? 'Marked as solved. Write again any time to reopen it.' : '');
  });
  settingsSec.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-hid],[data-did]')) { e.preventDefault(); e.target.click(); } });

  const DSK = { list: null, loading: false, f: 'open', t: null, reply: '', busy: false, note: '', bad: false, tn: '', can: null, canMan: false, typ: null, moved: false };
  const RN = { owner: 'Owner', founder: 'Founder', dev: 'Developer', tester: 'Tester' };
  function hereHTML(t) {
    const H = (t && t.here) || [];
    const line = H.map((x) => `<span class="hhp${x.typing ? ' ty' : ''}"><i aria-hidden="true"></i><b>${esc(x.name)}</b>${RN[x.role] ? ' (' + RN[x.role] + ')' : ''} ${x.typing === 'reply' ? 'is typing a reply…' : x.typing === 'note' ? 'is writing a team note…' : 'is looking at this too'}</span>`).join('');
    const slow = t && t.live === false ? '<span class="hslow">Changes from the rest of the team can take up to a minute to show here. ADMIN-SETUP.txt has the one-time step that makes them show in seconds.</span>' : '';
    return line + slow;
  }
  const typingNow = () => (DSK.typ && Date.now() - DSK.typ.at < 8000 ? DSK.typ.k : '');
  const canLoad = () => { if (!gt.deskCanned) return; gt.deskCanned().then((l) => { DSK.can = l; if (DSK.t) dDraw(); }).catch(() => { DSK.can = DSK.can || []; }); };
  async function deskLoad(quiet) {
    if (!FLG.dev || !window.gt || !gt.deskList || DSK.loading) return;
    if (quiet && DSK.at && Date.now() - DSK.at < 3e4) return;
    DSK.at = Date.now();
    DSK.loading = true; if (!quiet) dDraw();
    const was = JSON.stringify(DSK.list);
    try {
      DSK.list = await gt.deskList(); DSK.fail = false; SECN['Help desk'] = DSK.list.filter((x) => x.unread).length; if (!quiet) DSK.note = '';
      const here = (x) => !document.hidden && DSK.t && DSK.t.id === x.id && !!document.getElementById('dreply');
      noted('gt_dnot', DSK.list, (x, n0) => x.unread && x.last === 'player' && (n0 || 0) < x.n && !here(x), (x, n0) => (notifOn('gt_notify_desk') ? { title: x.n > 1 ? 'New reply on a help request' : 'New help request', body: (HKN[x.kind] || 'Request') + (x.acct ? ' from ' + x.acct : '') + ': "' + String(x.first || '').slice(0, 80) + '"' } : null));
    }
    catch (er) { DSK.fail = true; if (!quiet) { DSK.note = clean(er); DSK.bad = true; } if (!DSK.list) DSK.list = []; }
    DSK.loading = false; badges(); if (!quiet || JSON.stringify(DSK.list) !== was) dDraw();
  }
  function deskCard() {
    if (!FLG.dev || !window.gt || !gt.deskList) return '';
    if (DSK.list === null && !DSK.loading) setTimeout(() => deskLoad(false), 0);
    const L = DSK.list || [], cnt = { open: 0, answered: 0, closed: 0 }; L.forEach((x) => { cnt[x.status] = (cnt[x.status] || 0) + 1; });
    const note = DSK.note ? `<p class="hnote${DSK.bad ? ' bad' : ''}" role="status">${esc(DSK.note)}</p>` : '';
    let body;
    if (DSK.t) {
      const t = DSK.t, st = HST[t.status] || HST.open;
      body = `<p class="fbb"><button class="g hback" data-d="back" type="button">&larr; All requests</button><button class="g" data-d="tref" type="button"${DSK.busy ? ' disabled' : ''}>&#8635; Refresh</button></p>
        <div class="hth"><div class="hthh"><b>${esc(HKN[t.kind] || 'Other')}</b><span class="hst ${st[1]}">${DSN(t.status)}</span><small>Opened ${esc(hWhen(t.at))}</small></div>
        <p class="fbb hsm" style="margin:2px 0 6px"><span class="hclaim">${t.claim ? (t.claim.name === pdn() ? '<b>You are answering this</b>' : `<b>${esc(t.claim.name)}</b> is answering this`) : 'Nobody is answering this yet'}</span>${t.claim && t.claim.name === (PFA && PFA.name) ? '<button class="g" data-d="unclaim" type="button">Let someone else</button>' : `<button class="g" data-d="claim" type="button">${t.claim ? 'Take it over' : 'I&rsquo;m answering this'}</button>`}${PFA && PFA.founder && t.canBlock ? `<button class="g${t.blocked ? '' : ' admdel'}" data-d="block" type="button">${t.blocked ? 'Unblock sender' : 'Block sender'}</button>` : ''}${t.blocked ? '<span class="bad hsm">Blocked from help requests</span>' : ''}</p>
        <p class="hhere" aria-live="polite">${hereHTML(t)}</p>
        <p class="mute hsm">${t.acct ? 'Pathfinder account <b>' + esc(t.acct) + '</b>' + (t.arole === 'tester' ? ' (tester)' : '') : 'Not signed in to a Pathfinder account, so they show as User'}${t.contact ? ' &middot; reply to <b>' + esc(t.contact) + '</b>' : ''} &middot; ${esc(t.where || '')} ${esc(t.ver || '')}</p>
        <div class="hmsgs">${t.msgs.map((m) => `<div class="hb${m.by === 'team' ? ' team' : ''}${m.lk === 'manta' ? ' r-manta' : ''}${RC[m.role] ? ' own r-' + m.role : m.role === 'tester' ? ' r-tester' : ''}"><small>${m.by === 'team' ? esc(m.name || 'Pathfinder team') + (RC[m.role] ? `<em class="hown">${RC[m.role]}</em>` : '') : esc(m.name || t.acct || 'User') + (m.role === 'tester' ? '<em class="hown">Tester</em>' : '')} &middot; ${esc(hWhen(m.at))}</small><div>${hText(m.text)}</div></div>`).join('')}</div>
        ${t.report ? `<details class="hrep"><summary>Problem report</summary><pre>${esc(t.report)}</pre></details>` : ''}
        <div class="hnotes"><div class="hnt">Team notes &middot; the user never sees these</div>${(t.notes || []).map((x) => `<div class="hn"><small>${esc(x.name || 'Team')}${x.role === 'owner' ? ' &middot; Owner' : x.role === 'founder' ? ' &middot; Founder' : x.role === 'dev' ? ' &middot; Developer' : x.role === 'tester' ? ' &middot; Tester' : ''} &middot; ${esc(hWhen(x.at))}</small>${esc(x.text)}</div>`).join('')}
          <textarea id="dnote" maxlength="2000" rows="2" placeholder="Add a note for the team">${esc(DSK.tn)}</textarea><p class="fbb" style="margin:0"><button class="g" data-d="note" type="button"${DSK.busy ? ' disabled' : ''}>Add note</button></p></div>
        <textarea id="dreply" maxlength="3000" rows="4" placeholder="Write a reply. The user sees it in Settings > About & help.">${esc(DSK.reply)}</textarea>
        ${gt.deskCanned ? `<p class="fbb hcan"><select id="dcan" aria-label="Insert a saved reply"><option value="">Insert a saved reply…</option>${(DSK.can || []).map((x) => `<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')}</select><button class="g" data-d="cansave" type="button" title="Keep what is in the reply box so anyone on the team can insert it later">Save as a saved reply</button>${(DSK.can || []).length ? `<button class="g" data-d="canman" type="button">${DSK.canMan ? 'Done' : 'Manage'}</button>` : ''}</p>${DSK.canMan ? `<div class="adml">${(DSK.can || []).map((x) => `<div class="admr" data-cid="${esc(x.id)}"><div class="admn"><b>${esc(x.title)}</b><small>${esc(x.text.slice(0, 120))}${x.text.length > 120 ? '…' : ''} &middot; ${esc(x.by || '')}</small></div><div class="admc"><button class="g admdel" data-d="candel" type="button">Delete</button></div></div>`).join('')}</div>` : ''}` : ''}
        <p class="fbb"><button class="b" data-d="reply" type="button"${DSK.busy ? ' disabled' : ''}>${DSK.busy ? 'Sending…' : DSK.moved ? 'Send anyway' : 'Send reply'}</button><button class="g" data-d="replyclose" type="button"${DSK.busy ? ' disabled' : ''}>Send and mark solved</button>${t.status === 'closed' ? '<button class="g" data-d="reopen" type="button">Reopen</button>' : '<button class="g" data-d="close" type="button">Mark as solved</button>'}${PFA && PFA.founder ? '<button class="g admdel" data-d="del" type="button">Delete</button>' : ''}</p></div>`;
    } else {
      const list = L.filter((x) => DSK.f === 'all' || x.status === DSK.f);
      body = `<div class="fbk">${[['open', 'Waiting'], ['answered', 'Open'], ['closed', 'Solved'], ['all', 'All']].map(([k, l]) => `<button class="chip${DSK.f === k ? ' on' : ''}" data-df="${k}" type="button">${l} ${k === 'all' ? L.length : cnt[k]}</button>`).join('')}<button class="g" data-d="refresh" type="button">${DSK.loading ? 'Loading…' : '&#8635; Refresh'}</button></div>${gt.notify ? `<div class="sx hntf"><div class="sxt"><b>Notify me about new requests and replies</b></div><div class="sxc"><label class="tgl"><input type="checkbox" data-ntf="gt_notify_desk"${notifOn('gt_notify_desk') ? ' checked' : ''}><i></i></label></div></div>` : ''}
        <div class="hlist">${list.map((x) => { const st = HST[x.status] || HST.open; return `<div class="hrow${x.unread ? ' new' : ''}" data-did="${esc(x.id)}" role="button" tabindex="0"><span class="hk">${esc(HKN[x.kind] || 'Other')}</span><span class="hf">${esc(x.first)}</span><span class="hst ${st[1]}">${x.unread ? 'New message' : DSN(x.status)}</span><small>${esc(x.acct || 'User')}${x.arole === 'tester' ? ' (tester)' : ''} &middot; ${esc(hWhen(x.upd))}${x.claim ? `<em class="hcl">${esc(x.claim)}</em>` : ''}</small></div>`; }).join('') || `<p class="mute">${DSK.list === null ? 'Loading…' : 'Nothing here.'}</p>`}</div>`;
    }
    return `<div class="card sc"><h2>Help desk</h2><p class="mute">Help requests from users, shown with their Pathfinder display name (User 1, User 2 and so on when they are not signed in to one). Your reply shows in their Settings &gt; About & help, signed with your display name (${esc(pdn())}).</p>${note}${body}</div>`;
  }
  settingsSec.addEventListener('click', (e) => {
    const f = e.target.closest('[data-df]'); if (f) { DSK.f = f.dataset.df; dDraw(); return; }
    const row = e.target.closest('[data-did]');
    if (row) { const id = row.dataset.did; DSK.reply = ''; DSK.note = ''; if (DSK.can === null) canLoad(); DSK.moved = false; gt.deskGet({ id, here: true }).then((t) => { DSK.t = t; const r = (DSK.list || []).find((x) => x.id === id); if (r) r.unread = false; SECN['Help desk'] = (DSK.list || []).filter((x) => x.unread).length; badges(); dDraw(); const m = settingsSec.querySelector('.hmsgs'); if (m) m.scrollTop = m.scrollHeight; }).catch((er) => { DSK.note = clean(er); DSK.bad = true; dDraw(); }); return; }
    const b = e.target.closest('[data-d]'); if (!b || DSK.busy) return;
    const a = b.dataset.d, sync = (t) => { DSK.t = t; const r = (DSK.list || []).find((x) => x.id === t.id); if (r) Object.assign(r, { status: t.status, upd: t.upd, unread: false, n: t.n }); };
    const act = (fn, ok) => { DSK.busy = true; DSK.note = ''; dDraw(); hTimed(fn()).then((t) => { if (t && t.id) sync(t); DSK.note = (typeof ok === 'function' ? t && ok(t) : ok) || ''; DSK.bad = false; }).catch((er) => { DSK.note = clean(er); DSK.bad = true; }).finally(() => { DSK.busy = false; dDraw(); }); };
    if (a === 'back') { DSK.t = null; DSK.note = ''; DSK.moved = false; dDraw(); return; }
    if (a === 'refresh') { deskLoad(false); return; }
    if (a === 'cansave') { const text = DSK.reply.trim(); if (!text) { DSK.note = 'Write the reply first, then save it.'; DSK.bad = true; dDraw(); return; } gt.deskCannedSave({ text }).then((l) => { DSK.can = l; DSK.note = 'Saved. Anyone on the team can insert it now.'; DSK.bad = false; dDraw(); }).catch((er) => { DSK.note = clean(er); DSK.bad = true; dDraw(); }); return; }
    if (a === 'canman') { DSK.canMan = !DSK.canMan; dDraw(); return; }
    if (a === 'candel') { const id = b.closest('[data-cid]').dataset.cid, x = (DSK.can || []).find((q) => q.id === id); if (!x || !confirm('Delete the saved reply "' + x.title + '" for the whole team?')) return; gt.deskCannedDel({ id }).then((l) => { DSK.can = l; dDraw(); }).catch((er) => { DSK.note = clean(er); DSK.bad = true; dDraw(); }); return; }
    if ((a === 'claim' || a === 'unclaim') && DSK.t) return act(() => gt.deskClaim({ id: DSK.t.id, on: a === 'claim' }), a === 'claim' ? 'Marked as yours. The team sees you are answering it.' : 'Released. Anyone can pick it up.');
    if (a === 'note' && DSK.t) { const text = DSK.tn.trim(); if (!text) { DSK.note = 'Write the note first.'; DSK.bad = true; dDraw(); return; } return act(async () => { const t = await gt.deskNote({ id: DSK.t.id, text }); DSK.tn = ''; return t; }, 'Note added. Only the team sees it.'); }
    if (a === 'block' && DSK.t) { const on = !DSK.t.blocked; if (on && !confirm('Block this sender from sending help requests?\n\nThey cannot open new requests or reply until someone unblocks them (Settings > Founder > Help requests).')) return; return act(() => gt.deskBlock({ id: DSK.t.id, on }), on ? 'Blocked. They cannot send help requests now.' : 'Unblocked.'); }
    if (a === 'tref' && DSK.t) { const n0 = DSK.t.msgs.length, s0 = DSK.t.status; deskLoad(true); return act(() => gt.deskGet({ id: DSK.t.id }), (t) => (t.msgs.length > n0 ? 'New message.' : t.status !== s0 ? 'Updated.' : 'Up to date.')); }
    if (!DSK.t) return;
    if (a === 'reply' || a === 'replyclose') {
      if (!DSK.reply.trim()) { DSK.note = 'Write a reply first.'; DSK.bad = true; dDraw(); return; }
      const force = DSK.moved; let moved = '';
      return act(async () => {
        const t = await gt.deskReply({ id: DSK.t.id, text: DSK.reply.trim(), close: a === 'replyclose', seen: DSK.t.msgs.length, force });
        if (t && t.moved) { moved = t.moved; DSK.moved = true; delete t.moved; return t; }
        DSK.reply = ''; DSK.moved = false; return t;
      }, (t) => (moved ? moved + ' Read it above. Your reply is still here: press Send anyway to send it too, or change it first.' : (a === 'replyclose' ? 'Reply sent and marked as solved.' : 'Reply sent. The player sees it in Settings > About & help.')));
    }
    if (a === 'close' || a === 'reopen') return act(() => gt.deskStatus({ id: DSK.t.id, status: a === 'close' ? 'closed' : 'open' }), a === 'close' ? 'Marked as solved. If the user writes back, it opens again.' : 'Reopened.');
    if (a === 'del') { if (!confirm('Delete this help request for good? The user will no longer see it.')) return; const id = DSK.t.id; return act(async () => { await gt.deskDelete({ id }); DSK.list = (DSK.list || []).filter((x) => x.id !== id); DSK.t = null; return null; }, 'Deleted.'); }
  });
  setInterval(() => {
    if (document.hidden || !settingsSec.classList.contains('on') || !window.gt) return;
    if (HLP.view === 'ticket' && HLP.t && !HLP.busy && document.getElementById('hreply') && gt.helpGet) {
      const id = HLP.t.id, n0 = HLP.t.msgs.length, s0 = HLP.t.status;
      gt.helpGet({ id }).then((t) => {
        if (!t || HLP.view !== 'ticket' || !HLP.t || HLP.t.id !== id || HLP.busy || (t.msgs.length === n0 && t.status === s0)) return;
        hSync(t); hDraw(); if (t.msgs.length > n0) { const m = settingsSec.querySelector('.hmsgs'); if (m) m.scrollTop = m.scrollHeight; }
      }).catch(() => {});
    }
  }, 10000);
  setInterval(() => {
    if (document.hidden || !settingsSec.classList.contains('on') || !window.gt || !DSK.t || DSK.busy || !document.getElementById('dreply') || !gt.deskGet || DSK.polling) return;
    const id = DSK.t.id, n0 = DSK.t.msgs.length, s0 = DSK.t.status; DSK.polling = true;
    gt.deskGet({ id, here: true, typing: typingNow() }).then((t) => {
      if (!t || !DSK.t || DSK.t.id !== id || DSK.busy) return;
      const same = t.msgs.length === n0 && t.status === s0 && JSON.stringify(t.notes || []) === JSON.stringify(DSK.t.notes || []) && JSON.stringify(t.claim) === JSON.stringify(DSK.t.claim) && t.blocked === DSK.t.blocked;
      if (same) { DSK.t.here = t.here; DSK.t.live = t.live; const h = settingsSec.querySelector('.hhere'); if (h) { const v = hereHTML(t); if (h.innerHTML !== v) h.innerHTML = v; } return; }
      DSK.t = t; const r = (DSK.list || []).find((x) => x.id === id); if (r) Object.assign(r, { status: t.status, upd: t.upd, unread: false, n: t.n });
      dDraw(); if (t.msgs.length > n0) { const m = settingsSec.querySelector('.hmsgs'); if (m) m.scrollTop = m.scrollHeight; }
    }).catch(() => {}).finally(() => { DSK.polling = false; });
  }, 4000);
  let awayAt = 0, verAt = 0;
  async function resumeCheck(away, force) {
    try {
      if (!PFA && window.gt && gt.pfaStatus) PFA = await gt.pfaStatus().catch(() => null);
      if (PFA && PFA.on && window.gt && gt.pfaSync && (force || away >= 6e4 || Date.now() - (PFA.at || 0) > 3e5)) {
        const r = await gt.pfaSync().catch(() => null);
        if (r && (r.reload || r.restart)) { afterAcct(r); return; }
        if (r && r.avail !== undefined) { PFA = r; ACL = null; if (r.added && window.gt && gt.acctList) gt.acctList().then((l) => { ACL = l; window.dispatchEvent(new Event('gtaccts')); }).catch(() => {}); if (r.added) PFAMSG = `Added ${r.added} Bungie account${r.added === 1 ? '' : 's'} from your Pathfinder account. Switch to ${r.added === 1 ? 'it' : 'them'} above.`; if (settingsSec.classList.contains('on')) dDraw(); }
      }
      helpLoad(true); deskLoad(true); if (Date.now() - FLAT > 3e4) flagsLoad(true);
      if (window.__GT_WEB__ && Date.now() - verAt > 6e4) {
        verAt = Date.now();
        const v = await fetch('version.json', { cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
        if (v && v.v && window.__GT_VER__ && v.v !== window.__GT_VER__) {
          const typing = (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.value) || [...document.querySelectorAll('#settings input[id^="pfa"]')].some((i) => i.value);
          if (away >= 6e5 && !typing) { location.reload(); return; }
          if (!document.getElementById('gtnewver')) { const d = document.createElement('div'); d.id = 'gtnewver'; d.setAttribute('role', 'status'); d.innerHTML = '<span>Pathfinder was updated.</span><button type="button">Reload</button>'; d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d); }
        }
      }
    } catch (e) {   }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { awayAt = Date.now(); return; } const away = awayAt ? Date.now() - awayAt : 0; awayAt = 0; if (away > 6e4) resumeCheck(away); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) resumeCheck(6e5); });
  setInterval(() => { if (!document.hidden) resumeCheck(0); }, 18e5);
  setTimeout(() => resumeCheck(0, true), 2500);
  setInterval(() => {
    if (!ADM.on || document.hidden || !window.gt || !gt.admCall) return;
    admCall('GET', '/ping').catch((er) => {
      const m = clean(er); if (!/wrong admin key|only founder|too many|sign-in has ended/i.test(m)) return;
      ADM.on = false; ADM.key = ''; ADM.acc = []; ADM.keys = []; ADM.newKey = null; ADM.code = '';
      ADM.msg = /wrong admin key/i.test(m) ? 'Your access key was taken back. Ask the owner for a new one.' : m;
      if (/only founder|sign-in has ended/i.test(m)) roleChanged(); else aDraw();
    });
  }, 3e4);
  settingsSec.addEventListener('click', (e) => { const n = e.target.closest('[data-ssec]'); if (!n) return; if (n.dataset.ssec === 'About & help') helpLoad(true); if (n.dataset.ssec === 'Help desk') deskLoad(true); });
  { const sb = document.querySelector('#nav button[data-t="settings"]'); if (sb) sb.addEventListener('click', () => { if (SSEC === 'About & help' || SSEC === 'Help') helpLoad(true); if (SSEC === 'Help desk') deskLoad(true); }); }
  setTimeout(() => { helpLoad(true); deskLoad(true); setInterval(() => { helpLoad(true); deskLoad(true); }, 6e5); }, 6000);
  setInterval(() => { if (HLP.list && HLP.list.some((x) => x.status !== 'closed')) helpLoad(true); }, 18e4);
  setInterval(() => { if (FLG.dev && !document.hidden && settingsSec.classList.contains('on') && SSEC === 'Help desk' && !DSK.t) deskLoad(true); }, 12e4);
  window.addEventListener('gtflags', () => { if (FLG.dev && DSK.list === null) deskLoad(true); });
  const DEVRN = { from: '', to: '', msg: '', bad: false, busy: false };
  function devCard() {
    const tester = !FLG.dev && FLG.role === 'tester'; if (!FLG.dev && !tester) return '';
    const off = devOff(), names = [...new Set([...Object.keys(FLG.flags), ...(window.__gtDevFeatureNames || [])])].sort();
    const lv = { tester: 'Testers and up', dev: 'Developers and up', founder: 'Founders and the owner', owner: 'Only the owner' };
    const rk = RANK[FLG.role] || (FLG.dev ? 2 : 0), dflt = (n) => FLG.flags[n] || ((window.__gtDevFeatureNames || []).includes(n) ? 'dev' : 'on');
    const ap = asPlayer();
    const rows = names.filter((n) => { const l = dflt(n); return l in lv && rk >= LVR[l]; }).map((n) => { const lvl = dflt(n); return `<div class="sx"><div class="sxt"><b>${esc(fName(n))}</b><small>${lv[lvl] || esc(lvl)}</small></div><div class="sxc">${lvl in lv ? `<label class="mute" style="display:flex;gap:8px;align-items:center">Show for me <label class="tgl"><input type="checkbox" data-devoff="${esc(n)}"${off.includes(n) ? '' : ' checked'}><i></i></label></label>` : ''}</div></div>`; }).join('');
    const pc = !document.documentElement.classList.contains('gtweb');
    const apRow = `<div class="sx"><div class="sxt"><b>See the app as a user</b><small>Hides everything that is not set to Everyone, on this device.${tester ? '' : ' Your developer tools stay.'}</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-devap="1"${ap ? ' checked' : ''}><i></i></label></div></div>`;
    const testH = rows && !ap ? `<div class="thh">Being tested</div><p class="mute">Players do not see these yet. Turn one off to see the app the way players do.</p>${rows}` : '';
    if (tester) return `<div class="card sc"><h2>Tester</h2><p class="mute">You are signed in with a tester account (${esc(pdn())}), so you see parts of Pathfinder before everyone else. Tell the team what works and what does not.</p>
      ${apRow}${testH || `<p class="mute">Nothing is being tested right now.</p>`}
      <div class="thh">Tools</div><p><button class="g" data-dev="diag">Copy diagnostics</button> <button class="g" data-dev="bug">Report a bug</button></p></div>`;
    return `<div class="card sc"><h2>Developer</h2><p class="mute">You are signed in with a developer account (${esc(pdn())}).</p>
      ${apRow}${testH}
      <div class="thh">Tools</div><p>${pc ? '<button class="g" data-dev="tools">Open developer tools</button> ' : ''}<button class="g" data-dev="diag">Copy diagnostics</button> <button class="g" data-dev="bug">Report a bug</button> <button class="g" data-dev="maint">Preview the maintenance bar</button></p>
      <div class="thh">Rename an account</div><p class="mute">For a display name that breaks the rules. Only the display name changes: they still sign in with the same login name and password. ${PFA && PFA.founder ? 'Other accounts are renamed in Founder.' : 'You can rename user and tester accounts.'}</p>
      <div class="pfaf"><input id="devrnf" type="text" class="pfmask" placeholder="Their login name" autocapitalize="off" spellcheck="false" maxlength="200" value="${esc(DEVRN.from)}"><input id="devrnt" type="text" placeholder="New display name" spellcheck="false" maxlength="32" value="${esc(DEVRN.to)}"><button class="b" data-dev="rename">${DEVRN.busy ? 'Renaming…' : 'Rename'}</button></div>${DEVRN.msg ? `<p class="admmsg${DEVRN.bad ? ' bad' : ''}">${esc(DEVRN.msg)}</p>` : ''}</div>`;
  }
  settingsSec.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.devap) { try { localStorage.setItem('gt_asplayer', e.target.checked ? '1' : '0'); } catch (er) {   } window.dispatchEvent(new Event('gtflags')); if (window.__gtRender) window.__gtRender(); drawSettings(); return; }
    const t = e.target.closest && e.target.closest('[data-devoff]'); if (!t) return;
    const a = devOff().filter((x) => x !== t.dataset.devoff); if (!t.checked) a.push(t.dataset.devoff);
    try { localStorage.setItem('gt_devoff', JSON.stringify(a)); } catch (er) {   }
    window.dispatchEvent(new Event('gtflags')); if (window.__gtRender) window.__gtRender();
  });
  settingsSec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dev]'); if (!b) return;
    if (b.dataset.dev === 'tools') gt.devTools().catch((er) => alert(clean(er)));
    if (b.dataset.dev === 'bug') { Object.assign(HLP, { view: 'new', kind: 'bug', rep: true, note: '' }); const s2 = settingsSec.querySelector('.sni[data-ssec="About & help"]'); if (s2) s2.click(); setTimeout(() => { const m = document.getElementById('hmsg'); if (m) { m.focus(); m.scrollIntoView({ block: 'center' }); } }, 60); return; }
    if (b.dataset.dev === 'maint') { maintPreview(); return; }
    if (b.dataset.dev === 'flags') { FLG = { flags: {}, dev: FLG.dev, role: FLG.role }; flagsLoad(); }
    if (b.dataset.dev === 'rename') {
      DEVRN.from = ((document.getElementById('devrnf') || {}).value || '').trim(); DEVRN.to = ((document.getElementById('devrnt') || {}).value || '').trim();
      if (!DEVRN.from || !DEVRN.to || DEVRN.busy) return;
      if (!confirm('Rename "' + DEVRN.from + '" to "' + DEVRN.to + '"?\n\nTheir password becomes 123456 and they pick a new one when they sign in. Tell them the new name.')) return;
      DEVRN.busy = true; DEVRN.msg = ''; redrawCard('Developer', devCard);
      gt.devRename({ name: DEVRN.from, to: DEVRN.to }).then((r) => { DEVRN.msg = `Now shown as ${DEVRN.to}. ${r.note || ''}`; DEVRN.bad = false; DEVRN.from = ''; DEVRN.to = ''; })
        .catch((er) => { DEVRN.msg = clean(er); DEVRN.bad = true; }).finally(() => { DEVRN.busy = false; redrawCard('Developer', devCard); });
    }
    if (b.dataset.dev === 'diag') {
      const d = ['Pathfinder ' + (window.__GT_VER__ || ''), 'Here: ' + GT_HERE, 'Style: ' + SET.ui + ' / ' + SET.theme + ' / ' + SET.bg, 'Screen: ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, 'Switches: ' + JSON.stringify(FLG.flags), 'Player view: ' + JSON.stringify(devOff()), 'Browser: ' + navigator.userAgent].join('\n');
      (navigator.clipboard ? navigator.clipboard.writeText(d) : Promise.reject()).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy diagnostics'; }, 1500); }).catch(() => prompt('Diagnostics', d));
    }
  });
  const ADM = { keys: [], newKey: null, ren: '', key: '', on: false, acc: [], fl: {}, q: '', msg: '', code: '', codeFor: '', busy: false, cat: null, rf: 'all', log: null, logN: 5, ann: null, annText: '', annLv: 'info', annH: '0', tnTab: 'godrolls', tnText: '', tnLv: 'info', blocks: null, kn: '1', ku: 'never', view: (() => { try { return localStorage.getItem('gt.adm.view') || 'home'; } catch (e) { return 'home'; } })(), fq: '', flim: false, ur: (() => { try { return localStorage.getItem('gt.adm.ur') || '7'; } catch (e) { return '7'; } })() };
  const FEATFIX = { 'opt-wview': ['God roll style weapon pop-up', 'The Settings > Item display option that opens Inventory weapons in the God roll view'], 'tab-targets': ['Shopping tab', 'Shopping lists: the weapon rolls, exotics and armor stats you are after'], 'tab-hub': ['Hub tab', 'Every tab in one place, including the ones hidden from the top bar'] };
  const fixCat = (c) => {
    if (!Array.isArray(c)) return null;
    const out = c.map((x) => (FEATFIX[x.k] ? { ...x, name: FEATFIX[x.k][0], about: FEATFIX[x.k][1] } : x)), have = new Set(out.map((x) => x.k));
    let at = out.reduce((i, x, j) => (x.group === 'Tabs' ? j + 1 : i), 0);
    document.querySelectorAll('#nav [data-t]').forEach((b) => {
      const id = b.dataset.t, k = 'tab-' + id; if (['vault', 'home', 'settings'].includes(id) || id === 'weapons' || have.has(k)) return; have.add(k);
      out.splice(at++, 0, { k, name: FEATFIX[k] ? FEATFIX[k][0] : (gtEn(b).trim() || id) + ' tab', about: FEATFIX[k] ? FEATFIX[k][1] : b.title || '', group: 'Tabs' });
    });
    return out;
  };
  const AIC = (p) => `<svg class="admi" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const AICO = {
    roles: AIC('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6L8.2 11l2.6-.4z"/>'),
    site: AIC('<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4M13 20h7"/>'),
    hq: AIC('<path d="M4 21V5l9-2v18M13 9l7 2v10M2 21h20"/><path d="M7.5 8.5h2M7.5 12h2M7.5 15.5h2M16.5 14h1M16.5 17.5h1"/>'),
    home: AIC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    acc: AIC('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>'),
    sw: AIC('<rect x="2.5" y="5" width="19" height="6" rx="3"/><circle cx="17.5" cy="8" r="1.6"/><rect x="2.5" y="13" width="19" height="6" rx="3"/><circle cx="6.5" cy="16" r="1.6"/>'),
    help: AIC('<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9.2a2 2 0 113 1.7c-.6.4-1 .8-1 1.5"/><path d="M12 14.4v.1"/>'),
    ann: AIC('<path d="M3 10v4l11 5V5z"/><path d="M14 8.5a4 4 0 010 7"/><path d="M6 14.5l1.4 5h2.6l-1-4"/>'),
    keys: AIC('<circle cx="8" cy="15" r="4.5"/><path d="M11.3 11.7L20 3M16.5 6.5l3 3M14.5 8.5l2 2"/>'),
    log: AIC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
    music: AIC('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
    tabn: AIC('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h8M8 16h5"/>'),
  };
  { const ac = document.createElement('style'); ac.textContent = `
#settings .admtop{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
#settings .admtop p{margin:0}
#settings .admtop button{flex:none}
#settings .admnav{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(180px,100%),1fr));gap:8px;margin:14px 0 2px}
#settings button.admtile{display:flex;gap:11px;align-items:center;text-align:left;margin:0;padding:11px 13px;min-height:62px;border:1px solid var(--g-line,#2b2e33);border-radius:10px;background:rgba(255,255,255,.025);color:var(--text,#e8ecf2);cursor:pointer;box-shadow:none;font:inherit;letter-spacing:0;text-transform:none;transition:border-color .15s,background-color .15s}
#settings button.admtile:hover{border-color:color-mix(in srgb,var(--g-accent,#e8b84a) 55%,transparent);background:rgba(255,255,255,.045)}
#settings button.admtile.on{border-color:var(--g-accent,#e8b84a)!important;background:color-mix(in srgb,var(--g-accent,#e8b84a) 14%,transparent)!important;color:var(--text,#e8ecf2)!important;box-shadow:inset 0 0 0 1px var(--g-accent,#e8b84a)}
#settings button.admtile.on small{color:var(--mute,#9aa1ab)!important}
#settings button.admtile.on .admi{color:var(--g-accent,#e8b84a)!important}
#settings button.admtile:focus-visible{outline:2px solid var(--g-accent,#e8b84a);outline-offset:2px}
#settings .admtile .admi{flex:none;color:var(--g-accent,#e8b84a)}
#settings .admtile span{min-width:0;display:flex;flex-direction:column;gap:2px}
#settings .admtile b{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:700}
#settings .admtile small{font-size:12px;line-height:1.3;color:var(--mute,#9aa1ab);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#settings .admbadge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--g-accent,#e8b84a);color:var(--g-on-accent,#111);font-size:11px;font-style:normal;font-weight:800}
#settings .admpane{margin:14px 0 0;padding:14px 0 0;border-top:1px solid var(--g-line,#2b2e33)}
#settings .admpane h3.admh{display:flex;align-items:baseline;gap:10px;margin:0 0 8px;font-size:16px;font-weight:800;letter-spacing:0;text-transform:none;color:var(--text,#e8ecf2)}
#settings .admstats2{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:8px;margin:2px 0 12px}
#settings button.admst{display:flex;flex-direction:column;align-items:flex-start;gap:2px;margin:0;padding:12px 14px;border:1px solid var(--g-line,#2b2e33);border-radius:10px;background:rgba(255,255,255,.025);color:var(--text,#e8ecf2);cursor:pointer;text-align:left;box-shadow:none;font:inherit;letter-spacing:0;text-transform:none}
#settings button.admst:hover{border-color:color-mix(in srgb,var(--g-accent,#e8b84a) 55%,transparent)}
#settings .admst b{font-size:24px;font-weight:800;line-height:1.1}
#settings .admst span{font-size:12.5px;color:var(--mute,#9aa1ab)}
#settings .admstats2{grid-template-columns:repeat(auto-fill,minmax(min(200px,100%),1fr))!important}
#settings button.admst{position:relative;overflow:hidden;flex-direction:row!important;align-items:center!important;gap:12px;padding:14px 16px!important;border:1px solid color-mix(in srgb,var(--sc,#7ab8e8) 35%,var(--g-line,#2b2e33))!important;background:linear-gradient(135deg,color-mix(in srgb,var(--sc,#7ab8e8) 18%,transparent),rgba(255,255,255,.02) 75%)!important}
#settings button.admst:hover{border-color:var(--sc,#7ab8e8)!important}
#settings .admst i.sic{flex:none;width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--sc,#7ab8e8) 20%,transparent);color:var(--sc,#7ab8e8)}
#settings .admst i.sic svg{width:20px;height:20px}
#settings .admst .stx{display:flex;flex-direction:column;min-width:0}
#settings .admst .stx b{font-size:26px;color:#fff!important}#settings .admst .stx span{line-height:1.3}
#settings .admst.hot{--sc:#ef6b6b}#settings .admst.hot b{color:#ff8a8a}
#settings .admuse2{margin:4px 0 14px;padding:18px 20px;border:1px solid var(--g-line,#2b2e33);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.012))}
.admuse2 .uh>b{font-size:16px;margin-right:auto}
.admuse2 .urng{display:inline-flex;padding:3px;border-radius:999px;background:rgba(0,0,0,.3);border:1px solid var(--g-line,#2b2e33)}
.admuse2 .urng button{all:unset;cursor:pointer;padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--mute,#9aa1ab)}
.admuse2 .urng button.on{background:var(--g-accent,#e8b84a);color:#111}.admuse2 .urng button:focus-visible{outline:2px solid var(--g-accent,#e8b84a)}
.uheros{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 14px}
.uhero{position:relative;padding:14px 16px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid var(--g-line,#2b2e33);display:flex;flex-direction:column;gap:2px;overflow:hidden}
.uhero b{font-size:30px;line-height:1.05;color:#fff;font-variant-numeric:tabular-nums}.uhero span{font-size:12.5px;color:var(--mute,#9aa1ab)}
.uhero.main{border-color:color-mix(in srgb,var(--g-accent,#e8b84a) 55%,transparent);background:linear-gradient(135deg,color-mix(in srgb,var(--g-accent,#e8b84a) 16%,transparent),rgba(0,0,0,.28))}
.uhero .ud{position:absolute;top:12px;right:12px;font-style:normal;font-size:11.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.08);color:#c8ccd3}
.uhero .ud.up{background:rgba(95,211,138,.16);color:#7fe0a3}.uhero .ud.dn{background:rgba(239,107,107,.16);color:#ff9a9a}
.uhero .ubarmini{display:block;height:4px;margin-top:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}.uhero .ubarmini i{display:block;height:100%;background:#5fd38a;border-radius:4px}
.ucards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:0 0 14px}
.ucard{padding:14px 16px;border-radius:12px;background:rgba(0,0,0,.22);border:1px solid var(--g-line,#2b2e33)}
.ucardh{display:flex;align-items:baseline;gap:8px;margin-bottom:10px}.ucardh b{font-size:13.5px;color:#fff}.ucardh span{font-size:12px;color:var(--mute,#9aa1ab);margin-left:auto}
.usplit{display:flex;gap:3px;height:12px;border-radius:999px;overflow:hidden;margin-bottom:12px;background:rgba(255,255,255,.06)}.usplit span{display:block;min-width:4px}.usplit span.none{flex:1;background:transparent}
.uline{display:flex;align-items:center;gap:10px;padding:5px 0}
.uico{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c)}
.uico svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ulx{flex:1;min-width:0}.ult{display:flex;align-items:baseline;gap:8px}.ult b{font-size:13px;color:#e8eaed;font-weight:600}.ult span{margin-left:auto;font-size:12.5px;color:var(--mute,#9aa1ab);font-variant-numeric:tabular-nums}.ult strong{color:#fff;font-size:14px}
.utrack{display:block;height:5px;margin-top:5px;border-radius:5px;background:rgba(255,255,255,.07);overflow:hidden}.utrack i{display:block;height:100%;border-radius:5px;transition:width .4s ease}
.uchartw{padding:14px 16px 10px;border-radius:12px;background:rgba(0,0,0,.18);border:1px solid var(--g-line,#2b2e33)}
.uch{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.uch>b{font-size:13.5px;color:#fff;margin-right:auto}
.uchartw .ulegend{margin:0}.ulegend span>b.dot{width:3px;height:11px;border-radius:2px;background:#ff8a5c}
.uchartw .uchart{height:170px;gap:6px}.uchartw .udays{gap:6px}
.ubar{position:relative;gap:2px;background:transparent!important;overflow:visible!important}.ubar span{border-radius:4px!important}.ubar:empty,.ubar:not(:has(span)){background:rgba(255,255,255,.06)!important;border-radius:4px}.ubar{margin-right:6px}.ubar .ubt{position:absolute;bottom:0;right:-6px;width:3px;min-height:3px;border-radius:2px;background:#ff8a5c;opacity:.95;pointer-events:none}
.uvers{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:12px 0 0;font-size:12px}.uvers .mute{margin-right:4px}
.uver{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--g-line,#2b2e33);color:var(--mute,#9aa1ab)}.uver b{color:#e8eaed;font-weight:600}.uver.bt{border-color:rgba(255,138,92,.45)}
@media (max-width:640px){.admuse2{padding:14px}.uhero b{font-size:24px}.uchartw .uchart{height:140px}}
@media (prefers-reduced-motion:reduce){.utrack i{transition:none}}
#settings .admuse2 .uh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px}#settings #settings .upills{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}
#settings .upill{padding:8px 14px;border-radius:10px;background:rgba(0,0,0,.25);border:1px solid var(--g-line,#2b2e33)}#settings .upill b{display:block;font-size:20px;line-height:1.1}#settings .upill span{font-size:12px;color:var(--mute,#9aa1ab)}
#settings .uchart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;align-items:end;height:190px;padding:0 2px;border-bottom:1px solid var(--g-line,#2b2e33)}
#settings .ucol{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px}
#settings .ucol em{font-style:normal;font-weight:800;font-size:14px}
#settings .ubar{width:100%;max-width:56px;display:flex;flex-direction:column-reverse;border-radius:6px 6px 0 0;overflow:hidden;min-height:3px;background:rgba(255,255,255,.06)}
#settings .ubar span{display:block;width:100%;min-height:0;margin:0;padding:0;border:0;border-radius:0;cursor:default;opacity:1}
#settings .ubar .usg-pc{background:#7ab8e8}#settings .ubar .usg-wb{background:#b98cf0}#settings .ubar .usg-ph{background:#4fd1b5}
#settings .ucol.tod .ubar{box-shadow:0 0 0 2px color-mix(in srgb,var(--g-accent,#e8b84a) 70%,transparent)}
#settings .udays{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px;margin:6px 2px 0;text-align:center;font-size:12px;color:var(--mute,#9aa1ab)}#settings .udays .tod{color:var(--g-accent,#e8b84a);font-weight:700}
#settings .ulegend{display:flex;gap:14px;flex-wrap:wrap;margin:12px 0 0;font-size:12.5px;color:var(--mute,#9aa1ab)}#settings .ulegend span>b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
#settings .admuse2 details{margin-top:12px}#settings .admuse2 summary{cursor:pointer;font-size:13px;color:var(--mute,#9aa1ab)}
#settings .admqa{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
#settings .admfbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 2px}
#settings #admfq{flex:1 1 220px;max-width:360px}
#settings button.admchip{margin:0;padding:6px 13px;border:1px solid var(--g-line,#2b2e33);border-radius:16px;background:transparent;color:var(--mute,#9aa1ab);cursor:pointer;font:inherit;font-size:13px;letter-spacing:0;text-transform:none;box-shadow:none}
#settings button.admchip.on{border-color:var(--g-accent,#e8b84a)!important;color:var(--g-accent,#e8b84a)!important;background:color-mix(in srgb,var(--g-accent,#e8b84a) 12%,transparent)!important}
#settings .admfg{display:grid;grid-template-columns:1fr;gap:6px;margin:6px 0 4px}
#settings .admfc{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;padding:9px 12px;border:1px solid var(--g-line,#2b2e33);border-left:3px solid var(--lvc,#47c27a);border-radius:10px;background:rgba(255,255,255,.02);min-width:0}
#settings .admfc .admn{flex:1 1 240px}
#settings .admfc .admseg{flex:none;flex-wrap:nowrap}
#settings .admfc .admseg button{padding:5px 10px;font-size:12.5px}
#settings .admfc.lv-on{--lvc:#47c27a}#settings .admfc.lv-tester{--lvc:#b49cf5}#settings .admfc.lv-dev{--lvc:#5fd38a}#settings .admfc.lv-founder{--lvc:#35e3cf}#settings .admfc.lv-owner{--lvc:#f2b441}#settings .admfc.lv-off{--lvc:#ef6461}
#settings .admcards{gap:6px}
#settings .admcards>.admr,#settings .admpane .adml>.admr[data-kid]{padding:10px 12px;border:1px solid var(--g-line,#2b2e33);border-radius:10px;background:rgba(255,255,255,.02)}
#settings .admpane .adml:has(>.admr[data-kid]){gap:6px}
@media (max-width:640px){#settings .admfc .admseg{flex-wrap:wrap;width:100%}#settings .admnav{grid-template-columns:1fr 1fr}#settings button.admtile{min-height:0;padding:9px 10px}#settings .admtop{flex-direction:column}}

/* ---- Founder overhaul: header, sidebar, condensed rows ---- */
#settings .admcard{--fa:var(--g-accent,#e8b84a);padding:0!important}#settings .admcard>.admhead{border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
#settings .admhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;border-bottom:1px solid var(--g-line,#2b2e33);background:linear-gradient(120deg,color-mix(in srgb,var(--fa) 14%,transparent),transparent 60%)}
#settings .admid{display:flex;align-items:center;gap:12px;min-width:0}
#settings .admlogo{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--fa) 18%,rgba(0,0,0,.3));border:1px solid color-mix(in srgb,var(--fa) 40%,transparent)}
#settings .admlogo .admi{color:var(--fa)}
#settings .admhead h2{margin:0!important;padding:0!important;font-size:20px;line-height:1.15;border:0!important}
#settings .admhead p{margin:3px 0 0;font-size:13px;color:var(--mute,#9aa1ab);display:flex;align-items:center;gap:8px}
#settings .admrole{display:inline-flex;padding:1px 9px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:color-mix(in srgb,#35e3cf 18%,transparent);color:#35e3cf;cursor:help}
#settings .admrole.own{background:color-mix(in srgb,#f2b441 18%,transparent);color:#f2b441}
#settings .admhb{display:flex;gap:6px;flex:none}
#settings .admhb button{margin:0;padding:6px 12px;font-size:13px}
#settings .admcard>.admmsg{margin:10px 18px 0}
#settings .admlay{display:grid;grid-template-columns:210px minmax(0,1fr);min-height:520px}
#settings .admnav{display:flex!important;flex-direction:column;gap:2px;margin:0!important;padding:12px 10px;border-right:1px solid var(--g-line,#2b2e33);background:rgba(0,0,0,.16);grid-template-columns:none!important}
#settings .admng{margin:12px 8px 4px;font-size:10.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--mute,#9aa1ab);opacity:.75}
#settings button.admtile{position:relative;min-height:0!important;padding:7px 10px!important;gap:10px!important;border:1px solid transparent!important;border-radius:9px!important;background:transparent!important;box-shadow:none!important}
#settings button.admtile:hover{background:rgba(255,255,255,.05)!important}
#settings button.admtile.on{background:color-mix(in srgb,var(--fa) 13%,transparent)!important;border-color:color-mix(in srgb,var(--fa) 35%,transparent)!important;box-shadow:none!important}
#settings button.admtile.on::before{content:"";position:absolute;left:-10px;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:var(--fa)}
#settings button.admtile .admi{width:18px;height:18px;color:var(--mute,#9aa1ab)}
#settings button.admtile.on .admi,#settings button.admtile:hover .admi{color:var(--fa)!important}
#settings button.admtile span{flex:1;gap:0!important}
#settings button.admtile b{font-size:13.5px!important;font-weight:600!important}
#settings button.admtile small{font-size:11.5px!important;-webkit-line-clamp:1!important;opacity:.85}
#settings button.admtile .admbadge{flex:none}
#settings .admpane{margin:0!important;padding:16px 20px 20px!important;border-top:0!important;min-width:0}
#settings .admph{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid var(--g-line,#2b2e33)}
#settings .admph h3.admh{margin:0!important;font-size:18px!important}
#settings .admph h3.admh small{font-size:12px;font-weight:700;padding:1px 8px;border-radius:999px;background:rgba(255,255,255,.07);color:var(--mute,#9aa1ab)}
#settings .admph>span{font-size:12.5px;color:var(--mute,#9aa1ab)}
#settings .admpane>p.mute:first-of-type{margin-top:0}
#settings .admpane .admswg{margin:16px 0 6px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--mute,#9aa1ab)}
#settings .admpane .admswg:first-child{margin-top:4px}
#settings .admfg{gap:4px!important}
#settings .admfc{padding:7px 10px!important;gap:6px 12px!important}
#settings .admfc .admn b{font-size:13.5px}
#settings .admfc .admn small{font-size:12px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
#settings .admfc:hover .admn small{-webkit-line-clamp:unset}
#settings .admfc .admseg button{padding:4px 9px!important;font-size:12px!important}
#settings .admfbar{position:sticky;top:0;z-index:2;padding:6px 0;background:var(--g-solid,#16181d)}
#settings .admcards>.admr{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;padding:8px 12px!important}
#settings .admcards>.admr .admn{flex:1 1 260px;min-width:0}
#settings .admcards>.admr .admn small{font-size:12px}
#settings .admcards>.admr .admc{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0}
#settings .admcards>.admr .admc select{padding:4px 8px;font-size:12.5px}
#settings .admcards>.admr .admc>button{padding:4px 10px;font-size:12.5px;margin:0}
#settings details.admmore{position:relative}
#settings details.admmore>summary{list-style:none;cursor:pointer;display:grid;place-items:center;width:32px;height:30px;padding:0;border-radius:8px;font-size:18px;line-height:1;user-select:none}
#settings details.admmore>summary::-webkit-details-marker{display:none}
#settings details.admmore[open]>summary{border-color:var(--fa);color:var(--fa)}
#settings .admmenu{position:absolute;right:0;top:calc(100% + 4px);z-index:30;display:flex;flex-direction:column;gap:2px;min-width:210px;padding:6px;border-radius:12px;border:1px solid var(--g-line,#33363c);background:var(--g-solid,#16181d);box-shadow:0 16px 36px rgba(0,0,0,.55)}
#settings .admmenu button{all:unset;box-sizing:border-box;display:block;width:100%;padding:8px 10px;border-radius:8px;font-size:13px;cursor:pointer;color:var(--text,#e8ecf2)}
#settings .admmenu button:hover,#settings .admmenu button:focus-visible{background:rgba(255,255,255,.07)}
#settings .admmenu button.admdel{color:#ff8a8a;margin-top:4px;border-top:1px solid var(--g-line,#2b2e33);border-radius:0 0 8px 8px}
#settings .admlog{padding:7px 2px!important}
#settings .admlog small{min-width:150px;color:var(--mute,#9aa1ab)}
@media (max-width:820px){#settings .admlay{grid-template-columns:1fr;min-height:0}#settings .admnav{flex-direction:row!important;overflow-x:auto;border-right:0;border-bottom:1px solid var(--g-line,#2b2e33);padding:8px}#settings .admng{display:none}#settings button.admtile{flex:none}#settings button.admtile small{display:none!important}#settings button.admtile.on::before{display:none}#settings .admpane{padding:14px!important}#settings .admhead{flex-wrap:wrap}}

/* sidebar fixes: plain text, top-aligned, no wrapping, no extra rings */
#settings .admlay{align-items:start}
#settings .admnav{align-self:stretch;justify-content:flex-start!important;overflow:hidden!important;min-width:0}
#settings .admnav button.admtile{width:100%;display:flex!important;flex-direction:row!important;justify-content:flex-start!important;align-items:center!important;text-align:left!important;letter-spacing:0!important;text-transform:none!important;font:inherit;white-space:nowrap;outline:none;transform:none!important;margin:0!important}
#settings .admnav button.admtile::after{display:none!important;content:none!important}
#settings .admnav button.admtile:focus-visible{box-shadow:0 0 0 2px var(--fa)!important}
#settings .admnav button.admtile span{min-width:0;overflow:hidden}
#settings .admnav button.admtile b,#settings .admnav button.admtile small{display:block!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:0!important;text-transform:none!important}
#settings .admnav button.admtile b{font-size:13.5px!important}
#settings .admnav button.admtile small{font-size:11.5px!important;font-weight:400}
#settings .admnav .admng{text-transform:uppercase}
#settings .admpane .admstats2{margin:0 0 10px!important}
#settings .admpane .admqa{margin:0 0 16px!important}
/* Owner panel: overview-style stat strips on every view, graded keys, roles and site text */
#settings .admstrip{margin:0 0 14px}#settings button.admst.nov{cursor:default}#settings button.admst.nov:hover{border-color:color-mix(in srgb,var(--sc,#7ab8e8) 35%,var(--g-line,#2b2e33))!important}
#settings .admkform{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}#settings .admkform input[type=text]{flex:1 1 220px;min-width:0}
#settings .admkl{display:inline-flex;gap:6px;align-items:center;white-space:nowrap;color:#9aa1ab;font-size:13px}
#settings .admrc{display:inline-flex;align-items:center;margin-left:6px;padding:1px 9px;border-radius:999px;font-size:11.5px;font-weight:700;color:var(--rc);background:color-mix(in srgb,var(--rc) 14%,transparent);border:1px solid color-mix(in srgb,var(--rc) 45%,transparent);vertical-align:middle}
#settings .admkf{margin:4px 0 10px}
#settings .admrl{align-items:center;flex-wrap:wrap}#settings .admrdot{flex:none;width:14px;height:14px;border-radius:50%;background:var(--rc);box-shadow:0 0 0 3px color-mix(in srgb,var(--rc) 25%,transparent);margin-right:4px}
#settings .admrl .admn b{font-size:14px;text-transform:none;letter-spacing:0;color:#fff}#settings .admrl .admn small{text-transform:none;letter-spacing:0}#settings .admrl .admc{flex-wrap:wrap;gap:6px;align-items:center}#settings .admrl .admc input[type=text]{width:170px;min-width:0;height:34px}#settings .admrl input[type=color]{width:38px;height:32px;padding:2px;border-radius:8px;cursor:pointer}
#settings .admtm{flex:1;min-width:0;display:flex}#settings .admtm input[type=text]{flex:1 1 160px;width:auto!important}#settings .admtm .g{min-width:34px;height:34px;padding:0 10px!important;font-size:15px;line-height:1}
#settings .admswg .mute{text-transform:none;letter-spacing:0;font-weight:400}#settings #admsacc{width:52px;height:36px;padding:2px;border-radius:8px;flex:none;cursor:pointer}
#settings .admtabs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}#settings .admtabs label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#9aa1ab}#settings .admtabs input{width:100%}
#settings #admabout{width:100%;box-sizing:border-box;resize:vertical}
#settings select[data-adm=role]{border-left:3px solid var(--rc,#9aa1ab)!important}
#gtmp{background:linear-gradient(var(--g-panel,#1a1c20),var(--g-panel,#1a1c20)),var(--g-solid,#121418)!important;backdrop-filter:blur(14px)}
#gtsrch .vbar button.g.ib.ibw{color:#e6e7ea!important;opacity:1} /* Farming and friends: readable labels */
#gvm .gvbtns button[data-gv=mv]:disabled{display:none}
@media (max-width:760px){#vnote#vnote{left:12px!important;right:12px!important;bottom:calc(118px + env(safe-area-inset-bottom,0px))!important;transform:none!important;max-width:none!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center}} /* phones: above the bottom bar and the round buttons, full width, long item names wrap instead of being cut off */
#vnote{left:50%!important;right:auto!important;bottom:22px!important;transform:translateX(-50%);z-index:9000!important;border-radius:10px!important;padding:8px 14px!important;max-width:min(560px,80vw)!important;text-align:center;color:#e6e7ea} /* move/lock messages: bottom middle, clear of the mini player and Notes buttons */ /* Move to: hide where the item already is */
:is(#gtnp,#gtfnp){background:linear-gradient(var(--g-panel,#16181c),var(--g-panel,#16181c)),var(--g-solid,#121418)!important;backdrop-filter:blur(14px)} /* Notes: solid, so the page does not show through */ /* the More menu: solid, so the page does not show through */
`; document.head.appendChild(ac); }
  document.addEventListener('click', (e) => { document.querySelectorAll('#settings details.admmore[open]').forEach((d) => { if (!d.contains(e.target) || e.target.closest('.admmenu button')) d.open = false; }); });
  const admWhen = (t) => (t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '-');
  async function admCall(method, path, body) {
    const r = await gt.admCall({ method, path, body, key: ADM.key });
    return r;
  }
  async function admLoad() {
    ADM.busy = true; aDraw();
    try {
      const ac = await admCall('GET', '/accounts');
      const [us, fr, ks, lg, an, bl] = await Promise.all([admCall('GET', '/usage').catch(() => null), admCall('GET', '/flags'), PFA && PFA.owner ? admCall('GET', '/keys').catch(() => ({})) : Promise.resolve({}), admCall('GET', '/log').catch(() => ({})), admCall('GET', '/announce').catch(() => ({})), admCall('GET', '/help/blocks').catch(() => ({}))]);
      ADM.acc = ac.accounts || []; ADM.use = us; ADM.fl = fr.flags || {}; ADM.cat = fixCat(fr.catalog); ADM.on = true; ADM.msg = ''; if (ADM.rem && ADM.key && gt.admRem) gt.admRem({ key: ADM.key }).catch(() => {}); ADM.rem = false;
      ADM.keys = (ks && ks.keys) || []; if (PFA && PFA.owner) { const [rl, si] = await Promise.all([admCall('GET', '/roles').catch(() => null), admCall('GET', '/site').catch(() => null)]); ADM.roles = rl && rl.roles ? rl.roles : null; ADM.site = si && si.site ? si.site : null; } ADM.log = (lg && lg.log) || null; ADM.ann = (an && an.ann) || null; ADM.blocks = (bl && bl.blocks) || null; }
    catch (er) { ADM.msg = clean(er); if (/wrong admin key|too many/i.test(ADM.msg)) { ADM.on = false; ADM.key = ''; } }
    ADM.busy = false; aDraw();
  }
  const admLogNow = () => admCall('GET', '/log').then((r) => { if (r && r.log) { ADM.log = r.log; aDraw(); } }).catch(() => {});
  try { if (window.gt && window.gt.usageGet) window.gt.usageGet().then((v) => { window.__gtUsage = !!v; document.querySelectorAll('#usageopt, [data-ab="usage"]').forEach((c) => { c.checked = !!v; }); }).catch(() => {}); } catch (e) {   }
  document.addEventListener('change', (e) => { if (e.target && e.target.id === 'usageopt' && window.gt && window.gt.usageSet) { window.__gtUsage = !!e.target.checked; window.gt.usageSet(!!e.target.checked); } });
  function useH() {
    const u = ADM.use; if (!u || u.off) return '';
    const R = ['1', '7', '30'].includes(ADM.ur) ? ADM.ur : '7';
    const per = {}; (u.days || []).forEach((x) => { per[x.day] = x; });
    const dk = (i) => new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Edmonton' });
    const fmt = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString([], o || { weekday: 'short', month: 'short', day: 'numeric' });
    const N = (v) => (+v || 0).toLocaleString();
    const pc = (a, b) => (+b ? Math.round(((+a || 0) / +b) * 100) : 0);
    const has = (u.days || []).some((x) => x.a !== undefined);
    const rows = (u.seg && u.seg[R]) || (R === '7' ? u.kinds : null) || [];
    const sum = (f) => rows.filter(f).reduce((a, x) => a + (+x.n || 0), 0);
    const P = [['pc', 'PC app', sum((x) => x.k === 'app'), '#7ab8e8', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'],
      ['wb', 'Website', sum((x) => x.k === 'web' && x.d !== 'phone'), '#b98cf0', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/>'],
      ['ph', 'Website (Mobile)', sum((x) => x.k === 'web' && x.d === 'phone'), '#4fd1b5', '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>']];
    const C = [['st', 'Stable', sum((x) => x.c !== 'beta'), '#e8b84a', '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'],
      ['bt', 'Beta', sum((x) => x.c === 'beta'), '#ff8a5c', '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>']];
    const pT = P.reduce((a, x) => a + x[2], 0), cT = C.reduce((a, x) => a + x[2], 0);
    const ico = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
    const total = R === '1' ? u.today : R === '7' ? u.week : u.month, acc = R === '1' ? u.todayAcc : R === '7' ? u.weekAcc : u.monthAcc;
    const rl = { 1: 'today', 7: 'in the last 7 days', 30: 'in the last 30 days' }[R];
    const wd = u.prevWeek && u.since && u.since <= dk(14) ? Math.round(((u.week - u.prevWeek) / u.prevWeek) * 100) : null;
    const chip = wd === null ? '' : `<i class="ud ${wd > 0 ? 'up' : wd < 0 ? 'dn' : ''}" title="Against the 7 days before (${N(u.prevWeek)} people)">${wd > 0 ? '&#9650;' : wd < 0 ? '&#9660;' : '&#9644;'} ${Math.abs(wd)}%</i>`;
    const hero = (n, l, x, cls) => `<div class="uhero${cls ? ' ' + cls : ''}"><b>${n}</b><span>${l}</span>${x || ''}</div>`;
    const heroH = `<div class="uheros">${hero(N(per[dk(0)] ? per[dk(0)].n : u.today), 'today so far', '', 'main')}${hero(N(u.week), 'this week', chip)}${hero(N(u.month), 'this month')}${hero(pc(acc, total) + '%', 'signed in ' + rl, `<em class="ubarmini"><i style="width:${pc(acc, total)}%"></i></em>`)}</div>`;
    const split = (L, T) => `<div class="usplit" role="img" aria-label="${esc(L.map((x) => x[1] + ' ' + pc(x[2], T) + '%').join(', '))}">${L.map((x) => (x[2] ? `<span style="flex:${x[2]};background:${x[3]}" title="${esc(x[1])}: ${N(x[2])} (${pc(x[2], T)}%)"></span>` : '')).join('') || '<span class="none"></span>'}</div>`;
    const lines = (L, T) => L.map((x) => `<div class="uline"><i class="uico" style="--c:${x[3]}">${ico(x[4])}</i><div class="ulx"><div class="ult"><b>${esc(x[1])}</b><span><strong>${N(x[2])}</strong> &middot; ${pc(x[2], T)}%</span></div><em class="utrack"><i style="width:${pc(x[2], T)}%;background:${x[3]}"></i></em></div></div>`).join('');
    const card = (h, sub, L, T) => `<div class="ucard"><div class="ucardh"><b>${h}</b><span title="${T > total ? 'People who used more than one counts in each, so the rows add up to more than ' + N(total) + '.' : ''}">${sub}${T > total ? ' *' : ''}</span></div>${split(L, T)}${lines(L, T)}</div>`;
    const noSplit = !rows.length && total;
    const cardsH = noSplit ? `<p class="mute">The platform and beta split for this range needs the newest token service.</p>` : `<div class="ucards">${card('Where they use it', N(total) + ' people', P, pT)}${card('Beta vs Stable', N(total) + ' people', C, cT)}</div>`;
    const nD = R === '30' ? Math.max(7, Math.min(30, u.since ? Math.round((Date.parse(dk(0)) - Date.parse(u.since)) / 864e5) + 1 : 30)) : 7, D = Array.from({ length: nD }, (_, i) => dk(nD - 1 - i));
    const vals = D.map((d) => { const x = per[d] || { n: 0 }, n = x.n || 0, app = x.app || 0, web = x.web !== undefined ? x.web || 0 : Math.max(0, n - app), ph = Math.min(web, x.ph || 0); return { d, n, a: x.a || 0, app, wb: web - ph, ph, bt: x.beta || 0 }; });
    const top = Math.max(1, ...vals.map((v) => Math.max(v.n, v.app + v.wb + v.ph)));
    const H = (v) => ((v / top) * 100).toFixed(1) + '%';
    const cols = vals.map((v, i) => { const tot = v.app + v.wb + v.ph, today = i === vals.length - 1; return `<div class="ucol${today ? ' tod' : ''}" title="${esc(fmt(v.d))}: ${v.n} people &middot; ${v.app} PC app, ${v.wb} website, ${v.ph} mobile &middot; ${v.bt} beta${has ? ' &middot; ' + v.a + ' signed in' : ''}"><em>${nD <= 10 || v.n === top || today ? v.n : ''}</em><div class="ubar" style="height:${H(Math.max(tot, v.n))}">${tot ? `<span class="usg-pc" style="flex:${v.app}"></span><span class="usg-wb" style="flex:${v.wb}"></span><span class="usg-ph" style="flex:${v.ph}"></span>` : ''}${v.bt ? `<b class="ubt" style="height:${Math.min(100, (v.bt / Math.max(1, Math.max(tot, v.n))) * 100).toFixed(1)}%"></b>` : ''}</div></div>`; }).join('');
    const dayl = vals.map((v, i) => `<span${i === vals.length - 1 ? ' class="tod"' : ''}>${i === vals.length - 1 ? 'Today' : nD <= 10 ? esc(fmt(v.d, { weekday: 'short' })) : (nD - 1 - i) % 5 === 0 ? esc(fmt(v.d, { month: 'short', day: 'numeric' })) : ''}</span>`).join('');
    const rowsU = D.slice().reverse().slice(0, 7).map((d, i) => { const x = per[d] || { n: 0 }, n = x.n || 0, web = x.web !== undefined ? x.web || 0 : n - (x.app || 0); return `<tr${i === 0 ? ' class="tod"' : ''}><th>${esc(fmt(d))}${i === 0 ? ' <span class="mute">(so far)</span>' : ''}</th><td><b>${n}</b></td><td>${has ? x.a || 0 : '&ndash;'}</td><td>${x.app || 0}</td><td>${Math.max(0, web - (x.ph || 0))}</td><td>${x.ph || 0}</td><td>${x.beta !== undefined ? x.beta || 0 : '&ndash;'}</td></tr>`; }).join('');
    const rng = [['1', 'Today'], ['7', '7 days'], ['30', '30 days']].map(([v, l]) => `<button type="button" class="${R === v ? 'on' : ''}" data-adm="urange" data-v="${v}" aria-pressed="${R === v}">${l}</button>`).join('');
    return `<div class="admuse2"><div class="uh"><b>People using Pathfinder</b><div class="urng" role="group" aria-label="Range">${rng}</div></div>
      ${heroH}${cardsH}
      <div class="uchartw"><div class="uch"><b>${R !== '30' ? 'Last 7 days' : nD < 30 ? 'Since counting began (' + nD + ' days)' : 'Last 30 days'}</b><div class="ulegend"><span><b style="background:#7ab8e8"></b>PC app</span><span><b style="background:#b98cf0"></b>Website</span><span><b style="background:#4fd1b5"></b>Website (Mobile)</span><span><b class="dot"></b>Beta</span></div></div>
      <div class="uchart" style="grid-template-columns:repeat(${nD},minmax(0,1fr))">${cols}</div><div class="udays" style="grid-template-columns:repeat(${nD},minmax(0,1fr))">${dayl}</div></div>
      <details><summary>Show the numbers</summary><div class="admut" style="margin-top:8px"><table><thead><tr><th>Day</th><th>People</th><th>Signed in</th><th>PC app</th><th>Website</th><th>Mobile</th><th>Beta</th></tr></thead><tbody>${rowsU}</tbody></table></div>
      <p class="mute admusel">Each copy of Pathfinder checks in once a day, anonymously. Someone signed in to a Pathfinder account counts once across their devices; without an account, once per device. Days start at midnight Edmonton time${u.since ? ', counted since ' + esc(fmt(u.since, { month: 'short', day: 'numeric', year: 'numeric' })) : ''}. People can turn it off in Settings &gt; About &amp; help.</p></details></div>`;
  }

  function admCard() {
    if (!PFA || !PFA.founder) return '';
    if (!ADM.on && !ADM.busy && !ADM.remTried && gt.admRemHas) { ADM.remTried = true; gt.admRemHas().then((h) => { if (h && !ADM.on) { ADM.key = ''; ADM.msg = ''; admLoad(); } }).catch(() => {}); }
    if (!ADM.on) return `<div class="card sc"><h2>${ADT()}</h2><p class="mute">${PFA.owner ? 'Run Pathfinder: accounts, roles, access keys, feature switches, site text, help requests and announcements.' : 'Look after accounts, feature switches, help requests and announcements.'} Unlock it with your access key.</p>
      <div class="pfaf"><input id="admkey" type="password" placeholder="Access key" autocomplete="off" spellcheck="false"><button class="b" data-adm="unlock">${ADM.busy ? 'Checking…' : 'Unlock'}</button></div><label class="admrem"><input type="checkbox" id="admremember"${ADM.remOff ? '' : ' checked'}> Remember the key on this device for 30 days</label>${ADM.msg ? `<p class="admmsg bad">${esc(ADM.msg)}</p>` : ''}</div>`;
    const q = ADM.q.trim().toLowerCase(), RL = { '': 'User', tester: 'Tester', dev: 'Developer', founder: 'Founder', owner: 'Owner' };
    const may = (r) => (r === 'owner' ? false : r === 'founder' ? !!PFA.owner : true);
    const MR = (ADM.roles && ADM.roles.c) || madeRoles(), bn = (k) => roleName(k), RID_RE = /^r_[a-z0-9]{6}$/;
    const SDOT = AIC('<circle cx="12" cy="12" r="4"/>');
    const stripH = (L, ico) => `<div class="admstats2 admstrip">${L.map(([n, l, col, v, rf, ic2]) => `<button type="button" class="admst${v ? '' : ' nov'}" style="--sc:${col}"${v ? ` data-adm="view" data-v="${v}"${rf !== undefined ? ` data-rf="${rf}"` : ''}` : ' tabindex="-1"'}><i class="sic">${ic2 || ico || SDOT}</i><span class="stx"><b>${n}</b><span>${esc(l)}</span></span></button>`).join('')}</div>`;
    const roleOpts = [['', bn('')], ['tester', bn('tester')], ['dev', bn('dev')]].concat(PFA.owner ? [['founder', bn('founder')], ['owner', bn('owner')]] : []).concat(MR.filter((m) => PFA.owner || ['', 'tester', 'dev'].includes(m.base)).map((m) => ['cr:' + m.id, m.n + ' (' + bn(m.base) + ' level)']));
    const cnt = { all: ADM.acc.length, '': 0, tester: 0, dev: 0, founder: 0, locked: 0, sus: 0 }; ADM.acc.forEach((a) => { cnt[a.role === 'owner' ? 'founder' : a.role || ''] += 1; if (a.locked) cnt.locked += 1; if (a.suspended) cnt.sus += 1; });
    const inRf = (a) => ADM.rf === 'all' || (ADM.rf === 'locked' ? a.locked : ADM.rf === 'sus' ? a.suspended : ADM.rf === 'founder' ? ['founder', 'owner'].includes(a.role) : (a.role || '') === ADM.rf);
    const wk = Date.now() - 7 * 864e5, open = DSK.list ? DSK.list.filter((x) => x.status === 'open').length : null;
    const wkIn = ADM.acc.filter((a) => a.lastLogin > wk).length, wkNew = ADM.acc.filter((a) => a.created > wk).length;
    const rfH = `<div class="admseg admrf" role="group" aria-label="Show accounts">${[['all', 'All'], ['', 'Users'], ['tester', 'Testers'], ['dev', 'Developers'], ['founder', 'Founders'], ['locked', 'Locked'], ['sus', 'Suspended']].filter(([v]) => (v !== 'locked' || cnt.locked) && (v !== 'sus' || cnt.sus) && (v !== 'tester' || cnt.tester)).map(([v, l]) => `<button type="button" data-adm="rf" data-rf="${v}" class="${ADM.rf === v ? 'on' : ''}" aria-pressed="${ADM.rf === v}">${l} ${cnt[v]}</button>`).join('')}</div>`;
    const RANK = { owner: 0, founder: 1, dev: 2, tester: 3 }, rk = (a) => (a.role in RANK ? RANK[a.role] : 4);
    const rows = ADM.acc.filter((a) => inRf(a) && (!q || (a.name || '').toLowerCase().includes(q) || (a.display || '').toLowerCase().includes(q))).sort((a, b) => rk(a) - rk(b) || String(a.display || a.name || '').localeCompare(String(b.display || b.name || ''), undefined, { sensitivity: 'base' })).map((a) => `<div class="admr" data-aid="${esc(a.id)}" style="--rc:${roleCol(a.role, a.cr) || '#9aa1ab'}"><i class="admav" aria-hidden="true">${esc(String(a.display || a.name || '?').slice(0, 1).toUpperCase())}</i>
      <div class="admn"><b>${esc(a.display || a.name || '') || '<span class="mute">(name not saved yet)</span>'}</b><small>${a.name ? `Login: <span class="admlg">${ADM.eye ? esc(a.name) : DOTS}</span> &middot; ` : ''}Created ${esc(admWhen(a.created))} &middot; last sign-in ${esc(admWhen(a.lastLogin))}${a.locked ? ' &middot; <span class="bad">locked 15 min</span>' : ''}${a.tmp ? ' &middot; password 123456' : ''}${a.suspended ? ' &middot; <span class="bad">suspended</span>' : ''}</small></div>
      <div class="admc">${!may(a.role) ? `<span class="admtag${a.role === 'owner' ? ' own' : ''}">${esc(roleName(a.role, a.cr))}</span>` : `<select data-adm="role" aria-label="Role for ${esc(a.name || 'account')}" style="--rc:${roleCol(a.role, a.cr)}">${roleOpts.map(([v, l]) => `<option value="${v}"${(a.cr ? 'cr:' + a.cr : a.role || '') === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`}
      ${a.locked ? '<button class="g" data-adm="unlockacc">Unlock</button>' : ''}${may(a.role) ? `<details class="admmore"><summary class="g" title="More actions" aria-label="More actions">&#8943;</summary><div class="admmenu"><button class="g" data-adm="rename" title="Change the display name; their login name and password stay the same">Rename</button><button class="g" data-adm="quick" title="Set the password to 123456">Reset password to 123456</button><button class="g" data-adm="signout" title="End every saved sign-in; the password stays the same">Sign out everywhere</button><button class="g" data-adm="suspend" title="${a.suspended ? 'Let them sign in again' : 'Block sign-in without deleting anything'}">${a.suspended ? 'Unsuspend' : 'Suspend'}</button><button class="g admdel" data-adm="del">Delete account</button></div></details>` : ''}</div>${ADM.ren === a.id ? `<div class="admc admren"><input type="text" id="admren" maxlength="32" value="${esc(a.display || a.name)}" aria-label="New display name" spellcheck="false"><button class="b" data-adm="rensave">Save name</button><button class="g" data-adm="rencancel">Cancel</button><small class="mute">Changes the display name only. Their login name and password stay the same.</small></div>` : ''}</div>`).join('') || '<p class="mute">No accounts.</p>';
    const cat = ADM.cat || [], known = new Set(cat.map((c) => c.k)), LV = ['on', 'tester', 'dev', 'founder', 'owner'].map((v) => [v, v === 'on' ? LVNAME.on : roleName(v) + (v === 'owner' ? '' : 's')]).concat(MR.map((m) => ['r:' + m.id, m.n])).concat([['off', LVNAME.off]]);
    const lvOf = (k) => (ADM.fl[k] && ADM.fl[k].level) || (OFFDEF.has(k) ? 'off' : 'on'), fq = (ADM.fq || '').trim().toLowerCase();
    const limN = cat.filter((c) => lvOf(c.k) !== 'on').length;
    let frows = '', fg = '', fgBody = '';
    const flush = () => { if (fgBody) frows += `<div class="admswg">${esc(fg)}</div><div class="admfg">${fgBody}</div>`; fgBody = ''; };
    cat.filter((c) => (!fq || (c.name + ' ' + (c.about || '')).toLowerCase().includes(fq)) && (!ADM.flim || lvOf(c.k) !== 'on')).forEach((c) => {
      const cur = lvOf(c.k); if (c.group !== fg) { flush(); fg = c.group; }
      fgBody += `<div class="admfc lv-${cur}" data-fk="${esc(c.k)}"><div class="admn"><b>${esc(c.name)}</b><small>${esc(c.about || '')}</small></div><div class="admseg" role="group" aria-label="Who sees ${esc(c.name)}">${LV.map(([v, l]) => `<button type="button" data-adm="flv" data-lv="${v}" class="${cur === v ? 'on ' + v : ''}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div></div>`;
    });
    flush();
    const old = Object.keys(ADM.fl).filter((k) => !known.has(k)).sort();
    if (old.length) frows += `<div class="admswg">Old switches</div><p class="mute">Nothing in the app uses these any more. Remove them to tidy up.</p>` + old.map((k) => `<div class="admr" data-fk="${esc(k)}"><div class="admn"><b>${esc(k)}</b><small>${esc(ADM.fl[k].note || '')}</small></div><div class="admc"><button class="g admdel" data-adm="frm">Remove</button></div></div>`).join('');
    if (!frows) frows = `<p class="mute">${ADM.cat ? (fq || ADM.flim ? 'No switches match.' : 'No switches.') : 'Deploy the latest token-service/worker.js to see the switches here.'}</p>`;
    if (!ADM.logSet) { ADM.logSet = true; if (['beta', 'bray', 'manta'].includes(SET.ui)) ADM.logN = 20; }
    const LR = { owner: 'owner', founder: 'founder', dev: 'developer', tester: 'tester' };
    const logH = !ADM.log ? '<p class="mute">Deploy the latest token-service/worker.js to see this.</p>' : `<div class="adml">${ADM.log.slice(0, ADM.logN).map((e) => `<div class="admlog"><i class="admav" aria-hidden="true">${esc(String(e.by || '?').slice(0, 1).toUpperCase())}</i><small>${esc(admWhen(e.t))}</small><span><b>${esc(e.by || 'Someone')}</b>${LR[e.role] ? ` <span class="mute">(${LR[e.role]})</span>` : ''} ${esc(e.a)}${e.who ? ` <b>${esc(e.who)}</b>` : ''}${e.d ? (e.who ? ' ' : ': ') + esc(e.d) : ''}</span></div>`).join('') || '<p class="mute">Nothing yet.</p>'}</div><p>${ADM.log.length > 5 ? `<button class="g" data-adm="logmore">${ADM.logN > 5 ? 'Show less' : 'Show more (' + Math.min(ADM.log.length, 20) + ')'}</button> ` : ''}${ADM.log.length && gt.saveCsv ? '<button class="g" data-adm="logdl">Download (CSV)</button>' : ''}${PFA.owner && gt.saveCsv ? ' <button class="g" data-adm="backup" title="Accounts (names, roles and dates only), help requests, founder notes, switches, keys (without the keys themselves) and this list, as one file">Download a full backup</button>' : ''}</p>`;
    const KR = [['tester', bn('tester')], ['dev', bn('dev')], ['founder', bn('founder')], ['owner', bn('owner')]].concat(MR.map((m) => [m.id, m.n])).concat([['s', 'Secret songs only'], ['', 'Panel only (no role)']]);
    const krName = (r) => (r === '' ? 'Panel only' : r === 's' ? 'Secret songs only' : r === 'p' ? bn('') : RID_RE.test(r) ? ((MR.find((m) => m.id === r) || {}).n || 'Removed role') : bn(r));
    const krCol = (r) => (r === '' ? '#9aa1ab' : r === 's' ? '#b98cf0' : r === 'p' ? roleCol('') : RID_RE.test(r) ? ((MR.find((m) => m.id === r) || {}).c || '#9aa1ab') : roleCol(r));
    const kAct = (ADM.keys || []).filter((k) => !k.exp || k.exp > Date.now()), kRed = (ADM.keys || []).filter((k) => k.acct).length;
    const keysH = PFA.owner ? `${stripH([[kAct.length, 'working keys', '#5fd38a'], [kRed, 'redeemed', '#7ab8e8'], [(ADM.keys || []).length - kAct.length, 'run out', '#ef6b6b'], [(ADM.keys || []).filter((k) => k.role === 'owner').length, roleName('owner') + ' keys', '#f2b441']], AICO.keys || null)}
      <p class="mute">Make a key for each person, pick the role it gives, and send it to them privately. They redeem it in Settings &gt; Accounts while signed in, and get that role (and dev access if the role has it). Take a key back and they go back to the role they had. Secret songs only gives no role: it just unlocks the secret songs in Music for that one account.</p>
      ${ADM.newKey ? `<div class="admcode"><p>Key for <b>${esc(ADM.newKey.name)}</b> (${esc(krName(ADM.newKey.role || ''))}). Copy it now: it is not shown again.</p><code class="admkey">${esc(ADM.newKey.key)}</code><p><button class="g" data-adm="kcopy">Copy key</button></p></div>` : ''}
      <div class="admkform"><input type="text" id="admkname" maxlength="40" placeholder="Who is it for? (for example Frosty)"><label class="admkl">Gives<select id="admkrole" aria-label="Role the key gives">${KR.map(([v, l]) => `<option value="${esc(v)}"${(ADM.kr === undefined ? 'tester' : ADM.kr) === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label class="admkl">Works for${ADM.ku === 'never' ? '' : `<input type="number" id="admkn" min="1" max="99" value="${esc(ADM.kn)}" style="width:64px">`}<select id="admku" aria-label="How long the key works">${[['never', 'Always'], ['day', 'days'], ['week', 'weeks'], ['month', 'months'], ['year', 'years']].map(([v, l]) => `<option value="${v}"${ADM.ku === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label><button class="b" data-adm="kadd">Make key</button></div>
      <div class="admseg admkf" role="group" aria-label="Show keys">${[['all', 'All'], ['work', 'Working'], ['red', 'Redeemed'], ['out', 'Run out']].map(([v, l]) => `<button type="button" data-adm="kf" data-v="${v}" class="${(ADM.kf || 'all') === v ? 'on' : ''}" aria-pressed="${(ADM.kf || 'all') === v}">${l}</button>`).join('')}</div>
      <div class="adml admcards">${(ADM.keys || []).filter((k) => { const f = ADM.kf || 'all', out = k.exp && k.exp < Date.now(); return f === 'all' || (f === 'work' ? !out : f === 'red' ? k.acct : out); }).map((k) => `<div class="admr" data-kid="${esc(k.id)}"><div class="admn"><b>${esc(k.name)} <span class="admrc" style="--rc:${krCol(k.role || '')}">${esc(krName(k.role || ''))}</span></b><small>Made ${esc(admWhen(k.made))}${k.by ? ' by ' + esc(k.by) : ''} &middot; ${k.acct ? 'redeemed' + (k.usedBy ? ' by ' + esc(k.usedBy) : '') : k.used ? 'last used ' + esc(admWhen(k.used)) + (k.usedBy ? ' by ' + esc(k.usedBy) : '') : 'not used yet'} &middot; ${!k.exp ? 'works until taken back' : k.exp < Date.now() ? '<span class="bad">ran out ' + esc(admWhen(k.exp)) + '</span>' : 'works until ' + esc(admWhen(k.exp))}</small></div><div class="admc"><button class="g admdel" data-adm="krev">Take back</button></div></div>`).join('') || '<p class="mute">No access keys here. Your ADMIN_KEY always works for you.</p>'}</div>` : '';
    const RE = ADM.redit || (ADM.redit = JSON.parse(JSON.stringify(ADM.roles || FLG.roles || { b: {}, c: [] })));
    if (!RE.b) RE.b = {}; if (!Array.isArray(RE.c)) RE.c = [];
    const rolesH = PFA.owner ? `${stripH([[5, 'built-in roles', '#7ab8e8'], [RE.c.length, 'roles you made', '#b98cf0'], [ADM.acc.filter((a) => a.cr).length, 'accounts with a made role', '#4fd1b5']], AICO.roles)}
      <p class="mute">Rename or recolour any role, and make new ones (for example Streamer or Clan mod). Each new role sits on a built-in level, which decides what it can do. Feature switches can then be set to just that role. Press Save roles when you are done.</p>
      <div class="admswg">Built-in roles</div><div class="adml admcards">${['', 'tester', 'dev', 'founder', 'owner'].map((k) => { const v = (k && RE.b[k]) || {}; return `<div class="admr admrl" data-rb="${k}"><span class="admrdot" style="--rc:${v.c || ROLEDEF[k][1]}"></span><div class="admn"><b>${esc(v.n || ROLEDEF[k][0])}</b><small>${esc({ '': 'Everyone signed in. This name is shown, but it cannot be changed.', tester: 'Sees switches set to testers.', dev: 'Help desk, the rename tool and switches set to developers.', founder: 'The Founder section, with an access key: accounts, switches, help, announcements.', owner: 'Everything, including roles, access keys and site text.' }[k])}</small></div>${k ? `<div class="admc"><input type="text" maxlength="24" data-rbn="${k}" value="${esc(v.n || '')}" placeholder="${esc(ROLEDEF[k][0])}" aria-label="Name for ${esc(ROLEDEF[k][0])}"><input type="color" data-rbc="${k}" value="${esc(v.c || ROLEDEF[k][1])}" aria-label="Colour"></div>` : ''}</div>`; }).join('')}</div>
      <div class="admswg">Roles you made</div><div class="adml admcards">${RE.c.map((m, i) => `<div class="admr admrl" data-rc="${i}"><span class="admrdot" style="--rc:${m.c}"></span><div class="admn"><b>${esc(m.n || 'New role')}</b><small>${esc(roleName(m.base) + ' level')}${m.id ? ' &middot; ' + ADM.acc.filter((a) => a.cr === m.id).length + ' accounts' : ''}</small></div><div class="admc"><input type="text" maxlength="24" data-rcn="${i}" value="${esc(m.n || '')}" placeholder="Role name" aria-label="Role name"><select data-rcb="${i}" aria-label="Level">${[['', bn('')], ['tester', bn('tester')], ['dev', bn('dev')], ['founder', bn('founder')]].map(([v, l]) => `<option value="${v}"${(m.base || '') === v ? ' selected' : ''}>${esc(l)} level</option>`).join('')}</select><input type="color" data-rcc="${i}" value="${esc(m.c || '#8fb3d9')}" aria-label="Colour"><button class="g admdel" data-adm="rdel" data-i="${i}">Remove</button></div></div>`).join('') || '<p class="mute">No roles of your own yet.</p>'}</div>
      <div class="admrow"><button class="g" data-adm="radd"${RE.c.length >= 20 ? ' disabled' : ''}>+ New role</button><button class="b" data-adm="rsave">Save roles</button><button class="g" data-adm="rreset">Undo changes</button></div>` : '';
    const SE = ADM.sedit || (ADM.sedit = (() => { const s0 = JSON.parse(JSON.stringify(ADM.site || FLG.site || {})); if (!Array.isArray(s0.team) || !s0.team.length) s0.team = TEAM0.map((m) => ({ ...m })); if (!s0.tabs) s0.tabs = {}; return s0; })());
    const navL = (window.__gtnav && window.__gtnav.list ? window.__gtnav.list(1) : []);
    const siteH = PFA.owner ? `${stripH([[SE.team.length, 'people in the team list', '#e8b84a'], [Object.keys(SE.tabs || {}).length, 'tabs renamed', '#7ab8e8'], [SE.about ? 1 : 0, SE.about ? 'custom About text' : 'default About text', '#b98cf0']], AICO.site)}
      <div class="admswg">Edit the app</div><div class="admr admrl gtseu"><div class="admn"><b>${window.__gtEdits && window.__gtEdits.on() ? 'Unlocked' : 'Locked'}</b><small>${window.__gtEdits && window.__gtEdits.on() ? 'The app works as normal: click your way around. Double-click any text to change it. Hover anything for Move (drag it up or down in its section), Hide (gone for everyone else, you still see it striped), Remove (gone for everyone, you too; undo it in the list below) and Bigger (pick the box around it). Only you see changes until you press Lock &amp; publish on the bar at the bottom; then every copy (stable, beta, dev, PC app) gets them within 10 minutes.' : 'Unlock to change text, order and what shows anywhere in the app. Nothing changes for anyone else until you lock it again.'}</small></div><div class="admc"><label class="tgl"><input type="checkbox" data-adm="seon"${window.__gtEdits && window.__gtEdits.on() ? ' checked' : ''}><i></i></label></div></div>
      ${(() => { const E = window.__gtEdits ? window.__gtEdits.list() : { t: {}, h: [], o: {} }, rows = [...Object.entries(E.t).map(([k, v]) => ['t', k, `<b>${esc(k.slice(k.indexOf('\u27e9') >= 0 ? k.indexOf('\u27e9') + 1 : k.indexOf('|') + 1))}</b> &rarr; ${esc(v)}`]), ...E.h.map((k) => ['h', k, (k[0] === '!' ? 'Removed: <b>' : 'Hidden: <b>') + esc(k.slice(k.indexOf('|') + 1).replace(/^[a-z-]+:/, '')) + '</b>']), ...Object.keys(E.o).map((k) => ['o', k, 'New order in <b>' + esc(k.slice(0, k.indexOf('|'))) + '</b>: ' + esc(k.slice(k.indexOf('|') + 1).replace(/^[a-z-]+:/, ''))])]; return rows.length ? `<div class="adml admcards gtsel">${rows.map(([kd, k, h]) => `<div class="admr"><div class="admn"><small>${esc(k.slice(k[0] === '!' ? 1 : 0, k.indexOf('|')))}</small><span>${h}</span></div>${window.__gtEdits.on() ? `<div class="admc"><button class="g" data-adm="sedrop" data-sek="${esc(kd)}" data-sev="${esc(k)}">${kd === 'h' && k[0] === '!' ? 'Bring back' : 'Undo'}</button></div>` : ''}</div>`).join('')}</div>` : ''; })()}
      <p class="mute">Changes here show in every copy of Pathfinder and the website within 10 minutes, no publish needed.${ADM.site && ADM.site.at ? ' Last saved ' + esc(admWhen(ADM.site.at)) + (ADM.site.by ? ' by ' + esc(ADM.site.by) : '') + '.' : ''}</p>
      <div class="admswg">About text</div><textarea id="admabout" maxlength="2000" rows="4" placeholder="Leave empty for the standard About text. New lines are kept.">${esc(SE.about || '')}</textarea>
      <div class="admswg">Team list <span class="mute">(shown in About, top to bottom)</span></div><div class="adml admcards">${SE.team.map((m, i) => `<div class="admr admrl" data-tm="${i}"><span class="admrdot" style="--rc:${m.c || '#9aa1ab'}"></span><div class="admc admtm"><input type="text" maxlength="32" data-tmn="${i}" value="${esc(m.n || '')}" placeholder="Name" aria-label="Name"><input type="text" maxlength="40" data-tmr="${i}" value="${esc(m.r || '')}" placeholder="What they do (for example Owner, Dev)" aria-label="Role"><input type="color" data-tmc="${i}" value="${esc(m.c || '#9aa1ab')}" aria-label="Colour"><button class="g" data-adm="tmup" data-i="${i}"${i ? '' : ' disabled'} aria-label="Move up">&uarr;</button><button class="g" data-adm="tmdn" data-i="${i}"${i < SE.team.length - 1 ? '' : ' disabled'} aria-label="Move down">&darr;</button><button class="g admdel" data-adm="tmdel" data-i="${i}" aria-label="Remove">&times;</button></div></div>`).join('')}</div>
      <div class="admrow"><button class="g" data-adm="tmadd"${SE.team.length >= 20 ? ' disabled' : ''}>+ Add someone</button></div>
      <div class="admswg">Tab names <span class="mute">(empty keeps the normal name)</span></div><div class="admtabs">${navL.map(([id, n]) => `<label><span>${esc((document.querySelector('#nav button[data-t="' + id + '"]') || {}).dataset ? ((document.querySelector('#nav button[data-t="' + id + '"]').dataset.gtn0) || n) : n)}</span><input type="text" maxlength="24" data-stab="${esc(id)}" value="${esc((SE.tabs || {})[id] || '')}" placeholder="${esc(n)}"></label>`).join('')}</div>
      <div class="admswg">Default accent colour</div><div class="admrow"><input type="color" id="admsacc" value="${esc(SE.accent || '#7ab8e8')}" aria-label="Default accent"><label class="admkl"><input type="checkbox" id="admsaccon"${SE.accent ? ' checked' : ''}> Use it for everyone who never picked their own accent</label></div>
      <div class="admrow"><button class="b" data-adm="ssave">Save About, team and tabs</button><button class="g" data-adm="sreset">Undo changes</button></div>` : '';
    const helpN = DSK.list && !DSK.fail ? DSK.list.filter((x) => x.status === 'open').length : null;
    if (!DSK.list && !DSK.loading && !ADM.dskTried && FLG.dev && gt.deskList) { ADM.dskTried = true; setTimeout(() => deskLoad(true).then(aDraw, () => {}), 0); }
    const VIEWS = [
      ['home', 'Overview', 'Numbers at a glance'],
      PFA.owner ? ['hq', 'Office', 'Who is working on what'] : null,
      ['acc', 'Accounts', ADM.acc.length + ' account' + (ADM.acc.length === 1 ? '' : 's') + (cnt.sus ? ' · ' + cnt.sus + ' suspended' : '')],
      ['sw', 'Feature switches', limN ? limN + ' not for everyone' : 'Everything is on for everyone'],
      ['help', 'Help requests', helpN === null ? 'Answered in Help desk' : helpN ? helpN + ' waiting' : 'Nothing waiting', helpN],
      ['ann', 'Announcement', ADM.ann ? 'Showing now' : 'Nothing showing'],
      ['tabn', 'Tab notes', (() => { const n = Object.values(TABN || {}).filter((v) => v && v.text).length; return n ? n + ' showing' : 'None showing'; })()],
      window.gt && gt.muList ? ['music', 'Music player', (ADM.fl['opt-music'] && ADM.fl['opt-music'].level ? LVNAME[ADM.fl['opt-music'].level] || 'Set' : 'Not switched on yet')] : null,
      PFA.owner ? ['keys', 'Access keys', (ADM.keys || []).length + ' key' + ((ADM.keys || []).length === 1 ? '' : 's')] : null,
      PFA.owner ? ['roles', 'Roles', (RE.c.length ? RE.c.length + ' of your own' : 'Built-in roles only')] : null,
      PFA.owner ? ['site', 'Site Edits', window.__gtEdits && window.__gtEdits.on() ? 'Unlocked: editing' : ADM.site && ADM.site.at ? 'Saved ' + admWhen(ADM.site.at) : 'Edit the app, About, team list, tab names'] : null,
      ['log', 'Recent actions', ADM.log && ADM.log[0] ? 'Last ' + admWhen(ADM.log[0].t) : 'Who changed what'],
    ].filter(Boolean);
    const view = VIEWS.some((v) => v[0] === ADM.view) ? ADM.view : 'home', curV = VIEWS.find((v) => v[0] === view);
    const NGRP = [['', ['home', 'hq']], ['People', ['acc', 'roles', 'keys', 'help']], ['App', ['sw', 'music', 'site']], ['Messages', ['ann', 'tabn']], ['Records', ['log']]];
    const navH = `<nav class="admnav" role="tablist" aria-label="${ADT()}">${NGRP.map(([gn, ids]) => { const its = ids.map((id) => VIEWS.find((v) => v[0] === id)).filter(Boolean); if (!its.length) return ''; return `${gn ? `<div class="admng">${gn}</div>` : ''}${its.map(([v, l, sub, badge]) => `<button type="button" role="tab" class="admtile${view === v ? ' on' : ''}" data-adm="view" data-v="${v}" aria-selected="${view === v}" title="${esc(sub)}">${AICO[v] || AICO.ann}<span><b>${l}</b><small>${esc(sub)}</small></span>${badge ? `<i class="admbadge">${badge}</i>` : ''}</button>`).join('')}`; }).join('')}</nav>`;
    const SIC = { new: AIC('<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.6-3.6 3.2-5.5 6.5-5.5 1.6 0 3 .4 4.1 1.2"/><path d="M18 14v6M15 17h6"/>'), week: AIC('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15l2.2 2 4.8-4.5"/>'), sus: AIC('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>') };
    const st = (n, l, v, rf, col, ic, hot) => `<button type="button" class="admst${hot ? ' hot' : ''}" style="--sc:${col}" data-adm="view" data-v="${v}"${rf !== undefined ? ` data-rf="${rf}"` : ''}><i class="sic">${ic || ''}</i><span class="stx"><b>${n}</b><span>${l}</span></span></button>`;
    const homeH = `<div class="admstats2">${st(ADM.acc.length, 'accounts', 'acc', 'all', '#7ab8e8', AICO.acc)}${st(wkIn, 'signed in this week', 'acc', 'all', '#5fd38a', SIC.week)}${st(wkNew, 'new this week', 'acc', 'all', '#e8b84a', SIC.new)}${helpN === null ? '' : st(helpN, 'help ' + (helpN === 1 ? 'request' : 'requests') + ' waiting', 'help', undefined, '#b98cf0', AICO.help, helpN > 0)}${st(limN, 'switches not for everyone', 'sw', undefined, '#4fd1b5', AICO.sw)}${cnt.sus ? st(cnt.sus, 'suspended', 'acc', 'sus', '#ef6b6b', SIC.sus, 1) : ''}</div>
      <div class="admqa"><button class="g" data-adm="view" data-v="ann">${ADM.ann ? 'Change the announcement' : 'Post an announcement'}</button><button class="g" data-adm="godesk">Open Help desk</button>${PFA.owner ? '<button class="g" data-adm="view" data-v="keys">Make an access key</button>' : ''}</div>${['beta', 'bray', 'manta'].includes(SET.ui) && ADM.use && !ADM.use.off ? '<div id="gtuse"></div>' : useH()}`;
    window.__gtHQd = { use: ADM.use, acc: ADM.acc.map((a) => ({ created: a.created, locked: !!a.locked, suspended: !!a.suspended })), log: ADM.log, ann: ADM.ann, blocks: ADM.blocks, keys: ADM.keys, help: helpN, asks: (DSK.list || []).filter((x) => x.status === 'open').slice(0, 3).map((x) => ({ k: HKN[x.kind] || 'Other', t: String(x.first || '').slice(0, 110), at: x.at })), me: (PFA && PFA.dn) || '', lvs: LV, notes: Object.values(TABN || {}).filter((v) => v && v.text).length, still: SET.anim === 'off', cat: cat.map((c) => { const lv = lvOf(c.k) || 'on'; return { k: c.k, name: c.name, lv, about: c.about || '', who: LVNAME[lv] || (/^r:/.test(lv) ? 'A role you made' : lv) }; }) };
    window.__gtAdmUse = () => admCall('GET', '/usage').then((u2) => { if (u2 && !u2.off) { ADM.use = u2; if (window.__gtHQd) window.__gtHQd.use = u2; } return u2; });
    const bodies = {
      home: homeH,
      hq: '<div id="gthq"></div>',
      acc: `${stripH([[ADM.acc.length, 'accounts', '#7ab8e8', 'acc', 'all'], [cnt.founder, roleName('founder') + 's and ' + roleName('owner') + 's', '#e8b84a', 'acc', 'founder'], [cnt.dev, roleName('dev') + 's', '#5fd38a', 'acc', 'dev'], [cnt.tester, roleName('tester') + 's', '#4fd1b5', 'acc', 'tester'], [wkIn, 'signed in this week', '#b98cf0']], AICO.acc || null)}${rfH}
      <div class="pfaf"><input type="search" id="admq" placeholder="Filter by display or login name" value="${esc(ADM.q)}"><input type="text" id="admfind" class="pfmask${ADM.eye ? ' show' : ''}" placeholder="Find by exact login name" autocomplete="off" spellcheck="false"><button class="g" data-adm="find">Find</button><button class="g" data-adm="reload">${ADM.busy ? 'Loading…' : 'Reload'}</button><button class="g pfeye" data-adm="eye" title="${ADM.eye ? 'Hide' : 'Show'} login names" aria-label="${ADM.eye ? 'Hide' : 'Show'} login names" aria-pressed="${!!ADM.eye}">${EYE}</button></div>
      <div class="adml admcards">${rows}</div>`,
      sw: `${stripH([[cat.length, 'switches', '#7ab8e8'], [limN, 'not for everyone', '#e8b84a'], [cat.filter((c) => lvOf(c.k) === 'off').length, 'hidden for everyone', '#ef6b6b'], [cat.filter((c) => /^r:/.test(lvOf(c.k))).length, 'for a role you made', '#b98cf0']], AICO.sw || null)}<p class="mute">Choose who sees each part of Pathfinder. Each choice also shows to every role above it, so Testers means testers, developers, founders and you. A click saves it; every copy of the app follows within 10 minutes.</p>
      <div class="admfbar"><input type="search" id="admfq" placeholder="Find a switch" value="${esc(ADM.fq || '')}"><button type="button" class="admchip${ADM.flim ? ' on' : ''}" data-adm="flim" aria-pressed="${!!ADM.flim}">Not for everyone (${limN})</button></div><div class="adml">${frows}</div>`,
      help: `${stripH([[helpN === null ? '-' : helpN, 'waiting for an answer', '#b98cf0'], [DSK.list ? DSK.list.length : '-', 'requests in all', '#7ab8e8'], [(ADM.blocks || []).length, 'blocked', '#ef6b6b']], AICO.help || null)}<p class="mute">${DSK.list ? (helpN ? helpN + ' waiting for an answer.' : 'Nothing waiting for an answer.') : 'Answered in the Help desk section.'} <button class="g" data-adm="godesk">Open Help desk</button></p>${['bray', 'manta'].includes(SET.ui) && helpN ? `<div class="admhw">${DSK.list.filter((x) => x.status === 'open').slice(0, 12).map((x) => `<button type="button" class="admhq" data-adm="godesk"><b>${esc(HKN[x.kind] || 'Other')}</b><span>${esc(String(x.first || '').slice(0, 160))}</span></button>`).join('')}</div>` : ''}${ADM.blocks && ADM.blocks.length ? `<div class="admswg">Blocked from help requests</div><div class="adml admcards">${ADM.blocks.map((x) => `<div class="admr" data-bk="${esc(x.k)}"><div class="admn"><b>${esc(x.name)}</b><small>Blocked ${esc(admWhen(x.at))}${x.by ? ' by ' + esc(x.by) : ''}${x.why ? ' &middot; &ldquo;' + esc(x.why) + '&rdquo;' : ''}</small></div><div class="admc"><button class="g" data-adm="unblock">Unblock</button></div></div>`).join('')}</div>` : '<p class="mute">Nobody is blocked from sending help requests.</p>'}`,
      ann: `${ADM.ann ? `<div class="admann${ADM.ann.level === 'warn' ? ' warn' : ''}"><p><b>Showing now:</b> ${esc(ADM.ann.text)}</p><small>${ADM.ann.level === 'warn' ? 'Warning' : 'Info'} &middot; posted by ${esc(ADM.ann.by || 'the team')}, ${esc(admWhen(ADM.ann.at))} &middot; ${ADM.ann.until ? 'ends ' + esc(admWhen(ADM.ann.until)) : 'until removed'}</small><p style="margin-top:6px"><button class="g admdel" data-adm="annclear">Remove it</button></p></div>` : '<p class="mute">Nothing showing. Write a short message and every copy of the app and the website shows it at the top, within 10 minutes. Players can close it.</p>'}
      <textarea id="admanntext" maxlength="300" rows="2" placeholder="For example: Loadouts is broken after today's Destiny update. A fix is on the way.">${esc(ADM.annText)}</textarea>
      <div class="admrow"><select id="admannlv" aria-label="Style">${[['info', 'Info'], ['warn', 'Warning']].map(([v, l]) => `<option value="${v}"${ADM.annLv === v ? ' selected' : ''}>${l}</option>`).join('')}</select><select id="admannh" aria-label="How long">${[['0', 'Until I remove it'], ['1', 'For 1 hour'], ['6', 'For 6 hours'], ['24', 'For 1 day'], ['72', 'For 3 days'], ['168', 'For 1 week']].map(([v, l]) => `<option value="${v}"${ADM.annH === v ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="b" data-adm="annpost">${ADM.ann ? 'Replace it' : 'Post it'}</button></div><div class="admprev" data-for="ann"></div>
      `,
      tabn: `
      <p class="mute">A note at the top of one tab only, for everyone who opens it (for example how God rolls gets its data). Players can close it. Posting again on the same tab replaces its note.</p>
      ${(() => { const L = Object.entries(TABN || {}).filter(([, v]) => v && v.text); return L.length ? `<div class="adml admcards">${L.map(([k, v]) => `<div class="admr" data-tnk="${esc(k)}"><div class="admn"><b>${esc((window.__gtnav && window.__gtnav.name(k)) || k)}</b><small>${v.level === 'warn' ? 'Warning' : 'Info'} &middot; ${esc(admWhen(v.at))}</small><p style="margin:4px 0 0">${esc(v.text)}</p></div><div class="admc"><button class="g admdel" data-adm="tnclear">Remove</button></div></div>`).join('')}</div>` : '<p class="mute">No tab notes yet.</p>'; })()}
      <div class="admrow"><select id="admtntab" aria-label="Tab">${(window.__gtnav ? window.__gtnav.list(1) : []).map(([id, n]) => `<option value="${id}"${ADM.tnTab === id ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select><select id="admtnlv" aria-label="Style">${[['info', 'Info'], ['warn', 'Warning']].map(([v, l]) => `<option value="${v}"${ADM.tnLv === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
      <textarea id="admtntext" maxlength="400" rows="3" placeholder="For example: God rolls gets better the more players share their kept rolls. Turn it on in Settings > Item display.">${esc(ADM.tnText)}</textarea>
      <div class="admrow"><button class="b" data-adm="tnpost">${TABN && TABN[ADM.tnTab] ? 'Replace the note' : 'Post the note'}</button></div><div class="admprev" data-for="tn"></div>`,
      music: (() => { const c = (ADM.cat || []).find((x) => x.k === 'opt-music'), cur = (ADM.fl['opt-music'] && ADM.fl['opt-music'].level) || ''; const c2 = (ADM.cat || []).find((x) => x.k === 'opt-musicsecret'), cur2 = (ADM.fl['opt-musicsecret'] && ADM.fl['opt-musicsecret'].level) || '', sh = cur2 || 'owner';   return (c ? `<div class="admfc lv-${cur || 'off'}" data-fk="opt-music"><div class="admn"><b>Who sees the music player</b><small>${cur ? esc(LVSEE[cur] || '') : 'Not set yet, so nobody sees it. Pick Founders while it is being built.'}</small></div><div class="admseg" role="group" aria-label="Who sees the music player">${['on', 'tester', 'dev', 'founder', 'owner', 'off'].map((v) => `<button type="button" data-adm="flv" data-lv="${v}" class="${cur === v ? 'on ' + v : ''}" aria-pressed="${cur === v}">${LVNAME[v]}</button>`).join('')}</div></div>` : '<p class="mute">Deploy the latest token-service/worker.js to see the switch here.</p>') + (c2 ? `<div class="admfc lv-${sh}" data-fk="opt-musicsecret"><div class="admn"><b>Who sees the secret list</b><small>${esc(LVSEE[sh] || '')}${cur2 ? '' : ' (not set yet, so owner only)'}. Secret songs only show in Music &gt; Secret.</small></div><div class="admseg" role="group" aria-label="Who sees the secret list">${['on', 'tester', 'dev', 'founder', 'owner', 'off'].map((v) => `<button type="button" data-adm="flv" data-lv="${v}" class="${sh === v ? 'on ' + v : ''}" aria-pressed="${sh === v}">${LVNAME[v]}</button>`).join('')}</div></div>` : '') + '<div id="gtmuadm"></div>'; })(),
      keys: keysH,
      roles: rolesH,
      site: siteH,
      log: `${ADM.log ? stripH([[ADM.log.filter((e) => e.t > Date.now() - 864e5).length, 'changes today', '#7ab8e8'], [ADM.log.filter((e) => e.t > Date.now() - 7 * 864e5).length, 'this week', '#5fd38a'], [new Set(ADM.log.map((e) => e.by)).size, 'people', '#e8b84a']], AICO.log || null) : ''}<p class="mute">Every change made here, on the admin page or with the developer rename tool.</p>${logH}`,
    };
    const who = esc(pdn() || ''), roleN = PFA.owner ? 'Owner' : 'Founder';
    return `<div class="card sc admcard"><div class="admhead"><div class="admid"><span class="admlogo">${AICO.keys}</span><div><h2>${ADT()}</h2><p><span class="admrole${PFA.owner ? ' own' : ''}" title="${PFA.owner ? 'Owner accounts are only changed on the admin page.' : 'Founder and owner accounts are changed by the owner.'} Passwords are never shown here.">${roleN}</span>${who ? ` ${who}` : ''}</p></div></div><div class="admhb"><button class="g" data-adm="reload" title="Load everything again">${ADM.busy ? 'Refreshing…' : 'Refresh'}</button><button class="g" data-adm="lock" title="Locks the panel and forgets the key remembered on this device">Lock</button></div></div>
      ${ADM.msg ? `<p class="admmsg${/^(Could|Wrong|Too|No |Only)/.test(ADM.msg) ? ' bad' : ''}">${esc(ADM.msg)}</p>` : ''}
      <div class="admlay">${navH}<div class="admpane" role="tabpanel"><div class="admph"><h3 class="admh">${curV[1]}${curV[0] === 'acc' ? `<small>${ADM.acc.length}</small>` : ''}</h3><span>${esc(curV[2] || '')}</span></div>${bodies[view] || ''}</div></div></div>`;
  }
  settingsSec.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-adm]'); if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
    const a = b.dataset.adm, row = b.closest('[data-aid]'), acc = row && ADM.acc.find((x) => x.id === row.dataset.aid), nm = (acc && (acc.display || acc.name)) || 'this account';
    const run = async (f, ok) => { try { await f(); if (ok) ADM.msg = ok; admLogNow(); } catch (er) { ADM.msg = clean(er); if (/wrong admin key/i.test(ADM.msg)) { ADM.on = false; ADM.key = ''; } } aDraw(); };
    if (a === 'unlock') { ADM.key = (document.getElementById('admkey') || {}).value || ''; if (!ADM.key) return; ADM.rem = !!(document.getElementById('admremember') || {}).checked; ADM.remOff = !ADM.rem; ADM.msg = ''; admLoad(); return; }
    if (a === 'lock') { if (gt.admRem) gt.admRem({ forget: true }).catch(() => {}); ADM.key = ''; ADM.on = false; ADM.code = ''; ADM.msg = ''; ADM.newKey = null; ADM.keys = []; aDraw(); return; }
    if (a === 'reload') { ADM.code = ''; admLoad(); return; }
    if (a === 'urange') { ADM.ur = b.dataset.v || '7'; try { localStorage.setItem('gt.adm.ur', ADM.ur); } catch (er) {   } aDraw(); return; }
    if (a === 'view') { ADM.view = b.dataset.v || 'home'; if (b.dataset.rf !== undefined) ADM.rf = b.dataset.rf; try { localStorage.setItem('gt.adm.view', ADM.view); } catch (er) {   } ADM.msg = ''; aDraw(); const t = settingsSec.querySelector('.admtile.on'); if (t) t.focus({ preventScroll: true }); return; }
    if (a === 'flim') { ADM.flim = !ADM.flim; aDraw(); return; }
    if (a === 'kf') { ADM.kf = b.dataset.v || 'all'; aDraw(); return; }
    if (a === 'radd') { if (!ADM.redit) return; ADM.redit.c.push({ id: '', n: 'New role', c: '#8fb3d9', base: 'tester' }); aDraw(); return; }
    if (a === 'rdel') { if (!ADM.redit) return; const m = ADM.redit.c[+b.dataset.i]; if (m && m.id && ADM.acc.some((x) => x.cr === m.id) && !confirm(ADM.acc.filter((x) => x.cr === m.id).length + ' accounts have ' + m.n + '. They keep its level (' + roleName(m.base) + ') but lose the name. Remove it?')) return; ADM.redit.c.splice(+b.dataset.i, 1); aDraw(); return; }
    if (a === 'rreset') { ADM.redit = null; ADM.msg = ''; aDraw(); return; }
    if (a === 'rsave') { const R = ADM.redit; if (!R) return; return run(async () => { const r = await admCall('PUT', '/roles', { roles: R }); ADM.roles = r.roles || R; ADM.redit = null; FLG.roles = ADM.roles; flagsLoad(true); }, 'Roles saved. Every copy of Pathfinder follows within 10 minutes.'); }
    if (/^tm(up|dn|del|add)$/.test(a)) { const T = ADM.sedit && ADM.sedit.team; if (!T) return; const i = +b.dataset.i; if (a === 'tmadd') T.push({ n: '', r: '', c: '' }); else if (a === 'tmdel') T.splice(i, 1); else { const j = a === 'tmup' ? i - 1 : i + 1; if (T[j]) [T[i], T[j]] = [T[j], T[i]]; } aDraw(); return; }
    if (a === 'sreset') { ADM.sedit = null; ADM.msg = ''; aDraw(); return; }
    if (a === 'sedrop') { window.__gtEdits.drop(b.dataset.sek, b.dataset.sev); aDraw(); return; }
    if (a === 'ssave') { const S0 = ADM.sedit; if (!S0) return; const on = !!(document.getElementById('admsaccon') || {}).checked; const keep0 = (ADM.site || FLG.site || {}), S = { about: S0.about || '', team: (S0.team || []).filter((m) => (m.n || '').trim()), tabs: Object.fromEntries(Object.entries(S0.tabs || {}).filter(([, v]) => (v || '').trim())), ...(on && /^#[0-9a-f]{6}$/i.test(S0.accent || '#7ab8e8') ? { accent: S0.accent || '#7ab8e8' } : {}), ...(keep0.text ? { text: keep0.text } : {}), ...(keep0.edits ? { edits: keep0.edits } : {}) };  return run(async () => { const r = await admCall('PUT', '/site', { site: S }); ADM.site = r.site || S; ADM.sedit = null; FLG.site = ADM.site; siteApply(); flagsLoad(true); }, 'Saved. Every copy of Pathfinder follows within 10 minutes.'); }
    if (a === 'eye') { ADM.eye = !ADM.eye; aDraw(); return; }
    if (a === 'rf') { ADM.rf = b.dataset.rf; aDraw(); return; }
    if (a === 'logmore') { ADM.logN = ADM.logN > 5 ? 5 : 20; aDraw(); return; }
    if (a === 'logdl') { const q2 = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; const csv = ['When,Who,Role,Did,Account,Details'].concat((ADM.log || []).map((x) => [new Date(x.t).toISOString(), x.by, x.role, x.a, x.who, x.d].map(q2).join(','))).join('\r\n'); gt.saveCsv({ name: 'pathfinder-admin-actions-' + new Date().toISOString().slice(0, 10) + '.csv', text: csv }).then((r) => { if (r && r.ok) { ADM.msg = 'Saved ' + r.file + '.'; aDraw(); } }).catch((er) => { ADM.msg = clean(er); aDraw(); }); return; }
    if (a === 'backup') { ADM.msg = 'Making the backup…'; aDraw(); return run(async () => { const d = await admCall('GET', '/backup'); const r = await gt.saveCsv({ name: 'pathfinder-team-backup-' + new Date().toISOString().slice(0, 10) + '.json', text: JSON.stringify(d, null, 1) }); ADM.msg = r && r.ok ? 'Backup saved as ' + r.file + ': ' + d.accounts.length + ' accounts, ' + d.help.length + ' help requests. Keep it somewhere private.' : ''; }, ''); }
    if (a === 'annpost') { const text = ADM.annText.trim(); if (text.length < 3) { ADM.msg = 'Write the announcement first.'; aDraw(); return; } if (ADM.ann && !confirm('Replace the announcement that is showing now?')) return; return run(async () => { ADM.ann = (await admCall('POST', '/announce', { text, level: ADM.annLv, hours: +ADM.annH || 0 })).ann; ADM.annText = ''; try { localStorage.removeItem('gt_ann_x'); } catch (er) {   } flagsLoad(true); }, 'Posted. Every copy of Pathfinder shows it within 10 minutes.'); }
    if (a === 'tnpost') { const text = ADM.tnText.trim(); if (text.length < 3) { ADM.msg = 'Write the note first.'; aDraw(); return; } return run(async () => { TABN = (await admCall('POST', '/announce', { tab: ADM.tnTab, text, level: ADM.tnLv })).tabs || {}; ADM.tnText = ''; try { localStorage.removeItem('gt_tabnote_x_' + ADM.tnTab); } catch (er) {   } flagsLoad(true); }, 'Posted. Everyone sees it on that tab within 10 minutes.'); }
    if (a === 'tnclear') { const k = b.closest('[data-tnk]').dataset.tnk; if (!confirm('Remove the note on this tab for everyone?')) return; return run(async () => { TABN = (await admCall('POST', '/announce', { tab: k, clear: true })).tabs || {}; flagsLoad(true); }, 'Note removed. It disappears everywhere within 10 minutes.'); }
    if (a === 'annclear') { if (!confirm('Remove the announcement for everyone?')) return; return run(async () => { await admCall('POST', '/announce', { clear: true }); ADM.ann = null; flagsLoad(true); }, 'Announcement removed. It disappears everywhere within 10 minutes.'); }
    if (a === 'unblock') { const k = b.closest('[data-bk]').dataset.bk, x = (ADM.blocks || []).find((q) => q.k === k); return run(async () => { ADM.blocks = (await admCall('POST', '/help/unblock', { k })).blocks || []; }, (x ? x.name : 'They') + ' can send help requests again.'); }
    if (a === 'suspend' && acc) { const on = !acc.suspended; if (on && !confirm('Suspend ' + nm + '?\n\nThey are signed out everywhere and cannot sign in until you unsuspend them. Nothing is deleted.')) return; return run(async () => { Object.assign(acc, (await admCall('POST', '/suspend', { id: acc.id, on })).account); }, on ? nm + ' is suspended.' : nm + ' can sign in again.'); }
    if (a === 'godesk') { const d = settingsSec.querySelector('.sni[data-ssec="Help desk"]'); if (d) d.click(); return; }
    if (a === 'signout' && acc) { if (!confirm('Sign ' + nm + ' out on every device?\n\nTheir password stays the same; they just sign in again. Use it when a password was shared or someone else may be signed in.')) return; return run(async () => { Object.assign(acc, (await admCall('POST', '/signout', { id: acc.id })).account); }, nm + ' is signed out on every device.'); }
    if (a === 'find') { const n = ((document.getElementById('admfind') || {}).value || '').trim(); if (!n) return; return run(async () => { const r = await admCall('POST', '/find', { name: n }); const x = r.account; if (!x.name) x.name = n; if (!ADM.acc.some((y) => y.id === x.id)) ADM.acc.unshift(x); ADM.q = ''; }, 'Found it.'); }
    if (a === 'quick' && acc) { if (!acc.name) { ADM.msg = 'Find this account by its name first.'; aDraw(); return; } if (!confirm('Set the password for ' + nm + ' to 123456?\n\nTheir saved Bungie sign-ins are cleared, every device is signed out, and they must pick a new password when they sign in.')) return; ADM.msg = 'Working…'; aDraw(); return run(async () => { const r = await admCall('POST', '/quickreset', { id: acc.id, name: acc.name }); Object.assign(acc, r.account); }, nm + ': the password is now 123456. They pick a new one when they sign in.'); }
    if (a === 'rename' && acc) { if (!acc.name) { ADM.msg = 'Find this account by its name first.'; aDraw(); return; } ADM.ren = acc.id; ADM.msg = ''; aDraw(); setTimeout(() => { const i = document.getElementById('admren'); if (i) { i.focus(); i.select(); } }, 0); return; }
    if (a === 'rencancel') { ADM.ren = ''; aDraw(); return; }
    if (a === 'rensave' && acc) { const to = ((document.getElementById('admren') || {}).value || '').trim(); if (!to || to === (acc.display || acc.name)) { ADM.ren = ''; aDraw(); return; } if (!confirm('Show ' + nm + ' as ' + to + '?\n\nOnly the display name changes. They still sign in with the same login name and password.')) return; ADM.ren = ''; ADM.msg = 'Working…'; aDraw(); return run(async () => { const r = await admCall('POST', '/rename', { id: acc.id, to }); Object.assign(acc, r.account); }, nm + ' is now shown as ' + to + '. Their login name and password did not change.'); }
    if (a === 'unlockacc' && acc) return run(async () => { Object.assign(acc, (await admCall('POST', '/unlock', { id: acc.id })).account); }, nm + ' is unlocked.');
    if (a === 'del' && acc) { if (!confirm('Delete ' + nm + ' and the Bungie sign-ins saved in it? This cannot be undone.')) return; return run(async () => { await admCall('POST', '/delete', { id: acc.id }); ADM.acc = ADM.acc.filter((x) => x.id !== acc.id); }, nm + ' was deleted.'); }
    if (a === 'flv' || a === 'frm') {
      const k = b.closest('[data-fk]').dataset.fk, lv = a === 'frm' ? '' : b.dataset.lv; if (a === 'flv' && b.classList.contains('on')) return;
      const n = Object.assign({}, ADM.fl); if (!lv || (lv === 'on' && !OFFDEF.has(k))) delete n[k]; else n[k] = { level: lv, note: (ADM.fl[k] && ADM.fl[k].note) || '' };
      const c = (ADM.cat || []).find((x) => x.k === k), nm2 = c ? c.name : k;
      return run(async () => { ADM.fl = (await admCall('PUT', '/flags', { flags: n })).flags || {}; FLG = { flags: {}, dev: FLG.dev, role: FLG.role, cr: FLG.cr, roles: FLG.roles, site: FLG.site }; flagsLoad(true); }, nm2 + (lv ? ': ' + (/^r:/.test(lv) ? roleName('', lv.slice(2)) + ' (and founders and owners) see it' : LVSEE[lv]) + '.' : ' removed.') + ' Other copies of Pathfinder follow within 10 minutes.');
    }
    if (a === 'kadd') { const n = ((document.getElementById('admkname') || {}).value || '').trim(); if (!n) { ADM.msg = 'Give the key a name, like who it is for.'; aDraw(); return; } const kr = ADM.kr === undefined ? 'tester' : ADM.kr; if (kr === 'owner' && !confirm('Make a key that gives ' + roleName('owner') + '? Whoever redeems it can do everything you can.')) return; return run(async () => { const r = await admCall('POST', '/keys', { name: n, n: +ADM.kn || 1, unit: ADM.ku, ...(kr ? { role: kr } : {}) }); ADM.keys = r.keys || []; ADM.newKey = { name: n, key: r.key, role: kr }; }, 'Key made' + (ADM.ku === 'never' ? '' : ' (works for ' + (+ADM.kn || 1) + ' ' + ADM.ku + ((+ADM.kn || 1) > 1 ? 's' : '') + ')') + '. Copy it now and give it to ' + n + ' privately.'); }
    if (a === 'kcopy' && ADM.newKey) { const k = ADM.newKey.key; (navigator.clipboard ? navigator.clipboard.writeText(k) : Promise.reject()).then(() => { b.textContent = 'Copied'; }).catch(() => { const c = settingsSec.querySelector('.admkey'); if (c) { const r = document.createRange(); r.selectNodeContents(c); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); } }); return; }
    if (a === 'krev') { const k = (ADM.keys || []).find((x) => x.id === b.closest('[data-kid]').dataset.kid); if (!k || !confirm('Take back the key for ' + k.name + '? ' + (k.role === 's' ? 'They lose the secret songs within about a minute.' : 'Anyone using it is locked out of admin right away.'))) return; return run(async () => { ADM.keys = (await admCall('POST', '/keyrevoke', { id: k.id })).keys || []; if (ADM.newKey && ADM.newKey.name === k.name) ADM.newKey = null; }, 'Key taken back.'); }
  });
  settingsSec.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'admannlv') { ADM.annLv = t.value; return; }
    if (t.id === 'admannh') { ADM.annH = t.value; return; }
    if (t.id === 'admtntab') { ADM.tnTab = t.value; aDraw(); return; }
    if (t.id === 'admtnlv') { ADM.tnLv = t.value; return; }
    if (t.id === 'admku') { ADM.ku = t.value; aDraw(); return; }
    if (t.id === 'admkrole') { ADM.kr = t.value; return; }
    if (ADM.redit && t.dataset && t.dataset.rcb !== undefined && ADM.redit.c[+t.dataset.rcb]) { ADM.redit.c[+t.dataset.rcb].base = t.value; aDraw(); return; }
    if (!t.dataset || !t.dataset.adm) return;
    if (t.dataset.adm === 'seon') { if (t.checked) { window.__gtEdits.unlock(); aDraw(); } else { t.checked = true; window.__gtEdits.lock(); } return; }
    if (t.dataset.adm === 'role') {
      const row = t.closest('[data-aid]'), acc = ADM.acc.find((x) => x.id === row.dataset.aid); if (!acc) return;
      const back = acc.cr ? 'cr:' + acc.cr : acc.role || '', nm2 = acc.display || acc.name || 'this account';
      if (t.value === 'founder' && !confirm('Make ' + nm2 + ' a founder? Founders get the Founder section in Settings (with an access key): accounts, passwords, renames, help requests and switches.')) { t.value = back; return; }
      if (t.value === 'owner' && !confirm('Make ' + nm2 + ' an owner? Owners can do everything you can, including roles, access keys and site text. After this, their account can only be changed on the admin page.')) { t.value = back; return; }
      const body = /^cr:/.test(t.value) ? { id: acc.id, cr: t.value.slice(3) } : { id: acc.id, role: t.value };
      try { Object.assign(acc, (await admCall('POST', '/role', body)).account); admLogNow(); ADM.msg = nm2 + ' is now ' + roleName(acc.role, acc.cr) + '.'; } catch (er) { ADM.msg = clean(er); }
      aDraw();
    }
  });
  settingsSec.addEventListener('input', (e) => {
    const t = e.target;
    { const R = ADM.redit, S = ADM.sedit, d = t.dataset || {};
      if (R && d.rbn !== undefined) { (R.b[d.rbn] = R.b[d.rbn] || {}).n = t.value; return; }
      if (R && d.rbc !== undefined) { (R.b[d.rbc] = R.b[d.rbc] || {}).c = t.value; const dot = t.closest('.admrl') && t.closest('.admrl').querySelector('.admrdot'); if (dot) dot.style.setProperty('--rc', t.value); return; }
      if (R && d.rcn !== undefined && R.c[+d.rcn]) { R.c[+d.rcn].n = t.value; return; }
      if (R && d.rcc !== undefined && R.c[+d.rcc]) { R.c[+d.rcc].c = t.value; const dot = t.closest('.admrl') && t.closest('.admrl').querySelector('.admrdot'); if (dot) dot.style.setProperty('--rc', t.value); return; }
      if (S && d.tmn !== undefined && S.team[+d.tmn]) { S.team[+d.tmn].n = t.value; return; }
      if (S && d.tmr !== undefined && S.team[+d.tmr]) { S.team[+d.tmr].r = t.value; return; }
      if (S && d.tmc !== undefined && S.team[+d.tmc]) { S.team[+d.tmc].c = t.value; const dot = t.closest('.admrl') && t.closest('.admrl').querySelector('.admrdot'); if (dot) dot.style.setProperty('--rc', t.value); return; }
      if (S && d.stab !== undefined) { S.tabs[d.stab] = t.value; return; }
      if (S && t.id === 'admabout') { S.about = t.value; return; }
      if (S && t.id === 'admsacc') { S.accent = t.value; return; } }
    if (t.id === 'admanntext') ADM.annText = t.value;
    if (t.id === 'admtntext') ADM.tnText = t.value;
    if (t.id === 'admkn') ADM.kn = t.value;
    if (t.id === 'admfq') { ADM.fq = t.value; aDraw(); return; }
    if (t.id === 'admq') { ADM.q = t.value; const pos = t.selectionStart; aDraw(); const n = document.getElementById('admq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
  });
  settingsSec.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'admkey') { e.preventDefault(); const b = settingsSec.querySelector('[data-adm=unlock]'); if (b) b.click(); } });
  const acctNs = (mid, prim) => (prim && mid && String(mid) !== String(prim) ? '@' + mid : '');
  function afterAcct(r) {
    if (r && r.reload) { location.reload(); return; }
    if (r && r.restart) { sec.innerHTML = ''; document.body.insertAdjacentHTML('beforeend', '<div class="acswm"><div>Switching account…</div></div>'); }
  }
  function syncHTML(sx) {
    const S = window.__gtsync; if (!S) return '';
    const st = S.status(), onv = S.on();
    const when = st.at ? new Date(st.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
    const line = !onv ? 'Off. Everything stays on ' + GT_HERE + ' only.' : st.err ? 'Last try did not work: ' + esc(st.err) : when ? 'Last synced ' + esc(when) + '.' : 'Syncing…';
    return sx('Sync across devices', 'Keeps loadouts, tags, item notes, settings, tab order, tracked triumphs, starred patterns, your Shopping list, the checklist, Home pins and wish lists (including My wish list) the same on every device, for this Bungie account. On by default: a new window or device signed in to the same account picks up your settings by itself. Stored in your own token service. <br><span class="syst">' + line + '</span>' + (onv && !(PFA && PFA.on) ? ' <button class="g" data-sa="syncnow" style="margin-left:6px">Sync now</button>' : onv ? ' <span class="mute">(Sync now under Pathfinder account syncs this too.)</span>' : ''), `<label class="tgl"><input type="checkbox" data-syncon${onv ? ' checked' : ''}><i></i></label>`);
  }
  window.addEventListener('gtsynced', (e) => {
    if (e.detail.includes('wishlists')) WLV++;
    if (e.detail.includes('gt_settings')) { try { SET = { ...fresh(), ...(JSON.parse(localStorage.getItem('gt_settings')) || {}) }; fixSort(); applySet(); } catch (er) {   } }
    if (settingsSec.classList.contains('on') && !settingsSec.querySelector(':is(input:not([type=checkbox]),textarea):focus')) drawSettings();
    if (D && window.__gtRender) window.__gtRender();
  });
  window.addEventListener('gtsync', () => { if (settingsSec.classList.contains('on')) drawSettings(); });
  function drawSettings() {
    const keep = {}; settingsSec.querySelectorAll('input[id^="pfa"]:not([type=file]):not([type=checkbox])').forEach((i) => { keep[i.id] = i.value; });
    const ae = document.activeElement, fid = ae && ae.id && settingsSec.contains(ae) && /^(INPUT|TEXTAREA)$/.test(ae.tagName) ? ae.id : '';
    let ss = null, se = null; try { if (fid) { ss = ae.selectionStart; se = ae.selectionEnd; } } catch (e) {   }
    drawSettings0();
    Object.keys(keep).forEach((id) => { const i = document.getElementById(id); if (i && keep[id] && i.value !== keep[id] && !i.dataset.fresh) i.value = keep[id]; });
    if (fid) { const back = () => { const i = document.getElementById(fid); if (i && document.activeElement !== i && (!document.activeElement || document.activeElement === document.body || !settingsSec.contains(document.activeElement) || document.activeElement.id === fid)) { try { i.focus({ preventScroll: true }); if (ss != null) i.setSelectionRange(ss, se); } catch (e) {   } } }; back(); setTimeout(back, 0); }
  }
  function drawSettings0() {
    const sx = (title, desc, ctl, wide) => `<div class="sx${wide ? ' wide' : ''}"><div class="sxt"><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</div><div class="sxc">${ctl}</div></div>`;
    const tgl = (k) => `<label class="tgl"><input type="checkbox" data-sk="${k}"${SET[k] ? ' checked' : ''}><i></i></label>`;
    const rng = (k, min, max, unit) => `<input type="range" data-sk="${k}" min="${min}" max="${max}" value="${SET[k]}"><output>${SET[k]}${unit}</output>`;
    const opt = (k, list) => `<select data-sk="${k}"${NUMK.has(k) ? ' data-num="1"' : ''}>${list.map((o) => `<option value="${o[0]}"${String(SET[k]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    const LV = look(), LD = lookEdit() ? '' : ' disabled';
    const lrng = (k, min, max) => `<input type="range" data-sk="${k}" min="${min}" max="${max}" value="${LV[k]}"${LD}><output>${LV[k]}%</output>`;
    const ltgl = (k) => `<label class="tgl"><input type="checkbox" data-sk="${k}"${LV[k] ? ' checked' : ''}${LD}><i></i></label>`;
    const lopt = (k, list) => `<select data-sk="${k}"${LD}>${list.map((o) => `<option value="${o[0]}"${String(LV[k]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    const g = window.gt || {};
    let upd = '';
    if (g.updInfo) {
      const st = { idle: 'Up to date.', current: 'You have the latest version.', checking: 'Checking…', downloading: 'Downloading ' + (UPD.pct || 0) + '%...', ready: 'Update ready. Restart to install.', error: 'Could not check: ' + (UPD.error || 'unknown error') }[UPD.state] || '';
      upd = `<div class="card sc"><h2>Updates</h2><p class="mute">Version ${esc(UPD.current || '')}. ${window.__GT_WEB__ ? 'This is the website: it is always the latest version when you open or reload it.' : UPD.canUpdate ? esc(st) : 'Updates work in the installed app.'}</p>${UPD.canUpdate ? '<button class="g" data-sa="upd">Check for updates</button>' : ''}${UPD.state === 'ready' ? ' <button class="b" data-sa="inst">Restart to install</button>' : ''}${g.usageGet ? `<label class="chk" style="display:block;margin-top:10px"><input type="checkbox" id="usageopt"${window.__gtUsage === false ? '' : ' checked'}> Help count how many people use Pathfinder</label><p class="mute" style="margin:2px 0 0;font-size:12.5px">Once a day Pathfinder sends a random number made on this device, whether it is the app or the website, the version and whether you are signed in to a Pathfinder account. Never your name or Bungie account.</p>` : ''}</div>`;
    }
    const wlc = window.gt && window.gt.wlGet ? wlCard() : '';
    let pv = '';
    try {
      if (D) {
        const its = D.items.filter((x) => !x.pm && (WEAPON.has(x.b) || ARMOR.has(x.b)));
        const pick = [...its.filter((x) => x.e && WEAPON.has(x.b)).slice(0, 2), ...its.filter((x) => x.e && ARMOR.has(x.b)).slice(0, 2), ...its.filter((x) => !x.e).slice(0, 2)].slice(0, 5);
        pv = `<div class="pvw">${pick.map(tile).join('')}</div>`;
      }
    } catch (e) { pv = ''; }
    let cl = [];
    try { cl = sortedChars(); } catch (e) { cl = []; }
    const charList = SET.charsort === 'custom' ? `<div class="cord">${cl.map((c, i) => `<div><span>${esc(CL[c.cls] || 'Guardian')} ${c.light}</span><button class="g" data-co="${esc(c.id)}" data-d="-1"${i ? '' : ' disabled'} title="Move earlier">&#9650;</button><button class="g" data-co="${esc(c.id)}" data-d="1"${i < cl.length - 1 ? '' : ' disabled'} title="Move later">&#9660;</button></div>`).join('')}</div>` : '';
    const csort = [['recent', 'Most recent character'], ['rrecent', 'Most recent character (reversed)'], ['age', 'Character age'], ['custom', 'Custom sort']].map((o) => `<label class="rad"><input type="radio" name="csort" data-sk="charsort" value="${o[0]}"${SET.charsort === o[0] ? ' checked' : ''}> ${o[1]}</label>`).join('');
    const sortList = `<div class="sortl">${SET.sortkeys.map((q, i) => `<div class="sri${q.on ? ' on' : ''}" draggable="true" data-si="${i}"><span class="grip" title="Drag to reorder">&#8942;&#8942;</span><label><input type="checkbox" data-sc="${i}"${q.on ? ' checked' : ''}> ${esc((SORTK.find((z) => z[0] === q.k) || [0, q.k])[1])}</label><button class="g" data-sd="${i}" title="${q.d === 1 ? 'Default order. Click to flip it' : 'Flipped. Click to go back'}">${q.d === 1 ? '&#9650;' : '&#9660;'}</button></div>`).join('')}</div>`;
    const cst = [0, 1, 2].map((c) => `<div class="cstr"><b>${CL[c]}</b>${CSTN.map((n, i) => `<button class="chip${SET.cst[c][i] ? ' on' : ''}" data-cst="${c}:${i}">${n}</button>`).join('')}</div>`).join('');
    const navL = window.__gtnav ? window.__gtnav.list() : [];
    const tabsCard = navL.length ? `<div class="sxtabs"><div class="thh">Tabs</div><p class="mute">Click a tab to turn it on or off, and drag the cards into the order you like (or drag the tabs along the bar at the top). The bar shows them from the top of the list; any that don't fit go under More. Inventory and Settings always stay. Tabs you turn off move into the Hub, so you can still open them from there.</p><div class="navg">${navL.map(([id, n, h, lock]) => `<div class="ntc${h ? '' : ' on'}${lock ? ' lk' : ''}" draggable="true" data-ni="${esc(id)}"><label title="${lock ? 'Always shown' : h ? 'Click to show this tab' : 'Click to hide this tab'} &middot; drag to move it"><input type="checkbox" data-navc="${esc(id)}"${h ? '' : ' checked'}${lock ? ' disabled' : ''}><span class="grip" aria-hidden="true">&#8942;&#8942;</span><b>${esc(n)}</b><i>${lock ? 'Always' : h ? 'Off' : 'On'}</i></label></div>`).join('')}</div>${window.__gtnav.custom && window.__gtnav.custom() ? '<p><button class="g" data-navreset="1">Reset tab order</button></p>' : ''}</div>` : '';
    const acct = `<div class="card sc"><h2>Accounts</h2><p class="mute">${D && D.name ? 'Signed in as <b>' + esc(D.name) + '</b>.' : 'Signed in with Bungie.'} Add your alts, or a friend's account if they sign in here themselves, and switch between them. Switching ${window.__GT_WEB__ ? 'reloads the page' : 'restarts the app'}. Tags and notes are shared; loadouts are kept per account.</p><div class="acl">${aclHTML()}</div>${pfaHTML()}${syncHTML(sx)}<p><button class="b" data-sa="addacct">Add another account</button> <button class="g" data-sa="out">Sign out of this account</button></p>${window.__GT_WEB__ ? '<p class="mute" style="font-size:12px">If Bungie signs you straight back in as the same account, sign out on bungie.net first, then press Add another account again.</p>' : ''}</div>`;
    settingsSec.innerHTML = `<div class="setgrid">
    <div class="card sc"><h2>Item display</h2>${pv}
      <div class="thh">Item tiles</div>
      ${sx('Item size', 'An item size of 50px looks sharpest.', rng('tile', 32, 72, 'px'))}
      ${sx('Show power level on items', '', tgl('power'))}
      ${sx('Show ornaments on item tiles', 'Off shows the plain weapon or armor art instead of its ornament.', tgl('ornaments'))}
      <div class="thh">Pop-ups and perks</div>
      ${`<div data-fl="opt-wview"${!window.__gtFlag || window.__gtFlag('opt-wview', true) ? '' : ' hidden'}>` + sx('Weapon pop-up in Inventory', 'Bray Style opens weapons in the same view as the God rolls tab (every perk column, wish list picks, Apply), with tag, move and equip. Manta Style is the full pop-up, laid out like DIM; Bray Style\'s Manta Style details button opens it too.', opt('wview', [['gr', 'Bray Style'], ['classic', 'Manta Style']])) + sx('Armor pop-up in Inventory', 'Bray Style shows stats with bars, archetype, set bonus and mods, with tag, move and equip. Manta Style is the full pop-up, laid out like DIM.', opt('aview', [['gr', 'Bray Style'], ['classic', 'Manta Style']])) + '</div>'}
      ${sx('Community perk insights', 'What perks really do, from the Clarity community database. Shown when you open a perk in the item pop-up.', opt('clarity', [['both', 'Both descriptions'], ['clarity', 'Community insights only'], ['bungie', 'Bungie descriptions only']]))}
      ${sx('Community perk ratings', 'Shows how often each perk turns up on a weapon across the community (public equipped gear plus Pathfinder players who share), like light.gg.', tgl('commrate'))}
      ${sx('Share my kept rolls anonymously', 'Helps the community ratings: sends only the weapon and perk numbers of weapons you lock, tag favorite or keep, or have equipped. Nothing about you or your account. Off unless you turn it on.', tgl('sharerolls'))}
      ${sx('Custom stat total', 'Pick the armor stats you care about for each class. The total shows in the item pop-up, and you can search customtotal:&gt;=60.', cst, true)}
      <div class="thh">Tags and locks</div>
      ${sx('Sync item lock state with tag', 'Favorite, keep and archive lock the item. Junk and infuse unlock it. Crafted items stay unlocked so you can reshape them. The lock icon is hidden on tagged items.', tgl('locksync'))}
    </div>
    <div class="card sc"><h2>Inventory display</h2>
      ${  ''}
      <div class="sgrp">
      <div class="thh">Characters</div>
      ${sx('Show emblems on characters', '', tgl('emblems'))}
      ${sx('Single-character view', 'Show only the most recently played character. Items held by the others appear with the vault if this character can use them.', tgl('single'))}
      ${sx('Sort characters by', '', csort + charList, true)}
      ${sx('Character inventory width', '', opt('invw', [[3, '3 items'], [4, '4 items'], [5, '5 items'], [6, '6 items']]))}
      </div>
      <div class="sgrp" style="margin-top:18px">
      <div class="thh">Layout</div>
      ${sx('Keep characters packed together', 'The vault gets its own section, so a full vault no longer opens gaps between Kinetic, Energy, Power and armor on your characters. Beside the characters it is its own column; under them (and on a phone held upright) it comes after them.', tgl('vaultsep'))}
      ${sx('Tighter spacing', 'Packs items, rows and sections closer together so more fits on screen.', tgl('compact'))}
      ${sx('Show vaulted items under equipped items', 'Puts the vault below the characters instead of beside them.', tgl('vaultunder'))}
      ${sx('Outlines around sections', 'Thin boxes so you can tell where one part ends and the next begins. Each slot: a box around Kinetic, Energy, Power and every armor slot. Each character: one box around each character and one around the vault. Works with or without packed characters.', opt('boxes', [['off', 'Off'], ['slots', 'Each slot'], ['chars', 'Each character'], ['both', 'Characters and slots']]))}
      </div>
      <div class="sgrp" style="margin-top:18px">
      <div class="thh">Vault</div>
      ${sx('Separate armor on different lines by class', '', tgl('armorsep'))}
      ${sx('Group vault weapons by', '', opt('vgroup', [['none', 'None'], ['type', 'Type'], ['rarity', 'Rarity'], ['element', 'Element'], ['tag', 'Tag']]))}
      </div>
      <div class="sgrp" style="margin-top:18px">
      <div class="thh">Sorting and search</div>
      ${sx('Sort items by', 'Tick the rules to use and drag them into order. The arrow flips a rule.', sortList, true)}
      ${sx('Search: matches first', 'While you search, items that match move to the front of each slot and the greyed-out ones go after them.', tgl('matchfirst'))}
      </div>
      <div class="sgrp" style="margin-top:18px">
      <div class="thh">Postmaster</div>
      ${sx('Show postmaster', '', tgl('postmaster'))}
      ${sx('Keep Postmaster minimized', 'Once you minimize the Postmaster it stays minimized when Pathfinder loads, and on your other devices, until you open it again. Off: it opens every time.', tgl('pmkeep'))}
      ${sx('Hide the Collect Postmaster button', '', tgl('hidecollect'))}
      ${sx('Show the number of postmaster items on the taskbar icon', 'For the first character shown. Windows only.', tgl('pmbadge'))}
      </div>
      <div class="sgrp" style="margin-top:18px">
      <div class="thh">Touch screens</div>
      ${sx('Drag items on touch screens', 'Phones and tablets: press and hold an item for a moment, then drag it to a character, an equipped slot or the vault (a bar along the bottom has the vault and every character). A normal swipe always scrolls.', tgl('touchdrag'))}
      </div>
    </div>
    <div class="card sc"><h2>Appearance</h2>
      <div class="thh">Language</div>
      ${sx('App language', 'The words of the app and the game. Item names come from Bungie. Guides and What\'s new stay in English.', `<select data-sk="lang" data-notr>${Object.entries(gtLang.names).map(([k, n]) => `<option value="${k}"${(SET.lang || 'en') === k ? ' selected' : ''}>${n}</option>`).join('')}</select>`)}
      <div class="thh">Interface style</div>
      <div class="uis">${[['beta', 'Custom', 'Your own mix of colour, accent and background picture. Saved for this style.'], ['bray', 'Bray', 'The founder\'s style. Bray created Pathfinder and builds it.'], ['manta', 'Manta', 'The dev and tester\'s style. Manta builds and tests Pathfinder.'], ...Object.keys(READY).map((k) => [k, READY[k].n, READY[k].d]), ...clList()].sort((p, q) => uiPos(p[0]) - uiPos(q[0])).map(([k, n, d, st]) => `<div class="uic u-${isCl(k) ? 'cl' : k}${(SET.ui || 'beta') === k ? ' on' : ''}" data-uis="${k}" draggable="true" title="Click to use it &middot; drag to move it">${isCl(k) && bgAdmin() && window.gt && gt.lookCustom ? `<span class="uied"><button type="button" data-cle="${k}" title="Edit ${esc(n)}" aria-label="Edit ${esc(n)}">&#9998;</button><button type="button" data-cld="${k}" title="Delete ${esc(n)}" aria-label="Delete ${esc(n)}">&times;</button></span>` : ''}<i${st ? ` style="${st}"` : ''}></i><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}${bgAdmin() && window.gt && gt.lookCustom ? '<button type="button" class="uic uinew" data-cln="1" title="Owner and founders: make a style for someone"><span>+</span><b>New style</b><small>Pick who can unlock it</small></button>' : ''}</div>${clAdmin()}
      ${lockNote()}<div class="lkw${lookEdit() ? '' : ' on'}${myLook() ? ' mine' : ''}">
      <div class="thh">Colour</div>
      <p class="mute" style="margin:2px 0 6px">The tint of every panel. Mix it with any accent and any background picture.</p>
      <div class="sg">${themeGrid()}</div>
      <div class="thh">Accent colour</div>
      ${accGrid()}
      <div class="thh">Background picture</div>
      ${bgGrid()}
      ${sx('Background picture dimming', 'Higher is darker and easier to read.', lrng('bgdim', 25, 90))}
      <div class="thh">Motion and cards</div>
      ${sx('Animations', 'Page fades, cards easing in and hover lifts. Off turns every animation off.', lopt('anim', [['off', 'Off'], ['subtle', 'Subtle'], ['full', 'Full']]))}
      ${sx('Activity pictures on cards', 'The raid, dungeon and activity art behind cards on Home, Activity and Rotations.', ltgl('cardart'))}
      ${sx('Glow strength', 'The soft colored glow around activity cards: purple for raids, bronze for dungeons, and so on.', lrng('glow', 0, 100))}${LOCK[SET.ui] && myLook() ? (() => { const fl = Object.keys(GFONT).sort((a, b) => GFONT[a][0].localeCompare(GFONT[b][0])).map((f) => [f, GFONT[f][0]]), def = isCl(SET.ui) ? (CLFONT[LV.font] || CLFONT.manrope)[0] : SET.ui === 'bray' ? 'Shantell Sans' : SET.ui === 'manta' ? 'Blinker' : 'Manrope', defH = SET.ui === 'manta' ? 'Exile' : def;
        return sx('Top bar font', 'The font of the bar at the top: the tabs and the name. Google Fonts.', lopt('fh', [['', 'Style default (' + defH + ')'], ...fl])) + sx('Text font', 'The font of everything else in this style.', lopt('fb', [['', 'Style default (' + def + ')'], ...fl])); })() : ''}</div>
      <div class="thh">Size</div>
      ${sx('Interface scale', 'Makes everything bigger or smaller. A page that would not fit the window at that size is shown as large as fits.', rng('scale', 80, 140, '%'))}
      <div class="thh">Start page</div>
      ${sx('Open the app on', 'The tab Pathfinder shows when it starts.', opt('starttab', [['vault', 'Inventory'], ['home', 'Home'], ['loadouts', 'Loadouts'], ['activity', 'Activity'], ['last', 'The last tab I used']]))}
      ${tabsCard}
    </div>${window.matchMedia && matchMedia('(pointer:coarse)').matches && innerWidth < 900 ? '' : keysCard()}${wlc}${acct}${helpCard()}${devCard()}${deskCard()}${admCard()}</div>`; void upd;
    balanceSettings(true);
  }
  const SORD = ['Accounts', 'Appearance', 'Item display', 'Inventory display', 'Wish lists', 'Reminders & farming', 'Game overlay', 'Shortcuts', 'Stream overlay', 'Backup', 'What\'s new', 'About & help', 'Help', 'Problems', 'Help desk', 'Developer', 'Tester', 'Founder', 'Owner'];
  const SICO = {
    'Accounts': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    'Item display': '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 15l3-3 2 2 3-4"/>',
    'Inventory display': '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    'Appearance': '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>',
    'Display': '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>',
    'Wish lists': '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.5 2.5V10h5a2 2 0 012 2.3l-1.2 6A2 2 0 0117.3 20H7"/>',
    'Farming': '<path d="M12 21V10"/><path d="M12 13c-4 0-7-3-7-7 4 0 7 3 7 7zM12 10c0-3 2.5-6 7-6 0 4-3 6-7 6z"/>',
    'Reminders': '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    'Reminders & farming': '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    'Shortcuts': '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    'Game overlay': '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M13 7.5h5M13 10.5h5"/><path d="M8 21h8"/>',
    'Stream overlay': '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M10 9l4 2-4 2z"/>',
    'Backup': '<path d="M7 18a5 5 0 01-.6-10A6 6 0 0118 9a4.5 4.5 0 01-1 9z"/><path d="M12 11v6M9.5 13.5L12 11l2.5 2.5"/>',
    "What's new": '<path d="M12 3l2.2 5.2L20 9l-4.4 3.8L17 18.5 12 15.6 7 18.5l1.4-5.7L4 9l5.8-.8z"/>',
    'About & help': '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    'Help': '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    'Help desk': '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M20 19c0 1.5-2 2.5-5 2.5"/>',
    'Developer': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    'Tester': '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>',
    'Founder': '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    'Owner': '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  };
  const sico = (t) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SICO[t] || '<circle cx="12" cy="12" r="8"/>'}</svg>`;
  let balT = 0, SSEC = (() => { try { return localStorage.getItem('gt_setsec') || 'Accounts'; } catch (e) { return 'Accounts'; } })();
  let SWANT = SSEC;
  function balanceSettings(force) {
    const root = settingsSec; if (!root || !root.isConnected || !root.classList.contains('on')) return;
    let wrap = root.querySelector(':scope > .sset');
    const loose = [...root.querySelectorAll('.card')].filter((c) => !c.closest('.spane') || c.parentElement !== c.closest('.spane'));
    if (!force && wrap && !loose.length) return;
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'sset'; wrap.innerHTML = '<div class="snav" role="navigation" aria-label="Settings sections"></div><div class="spane"></div>'; root.appendChild(wrap); }
    const pane = wrap.querySelector('.spane'), nav = wrap.querySelector('.snav');
    loose.forEach((c) => { if (c.parentElement && (c.parentElement === root || c.parentElement.classList.contains('setgrid') || c.parentElement.classList.contains('scol') || c.parentElement.classList.contains('scols'))) pane.appendChild(c); });
    root.querySelectorAll(':scope > .setgrid, :scope > .scols').forEach((g2) => { if (!g2.querySelector('.card')) g2.remove(); });
    const title = (c) => gtEn(c.querySelector('h2')).trim();
    const sect = (c) => (title(c) === 'Help' || title(c) === 'Problems' ? 'About & help' : title(c));
    const key = (c) => { const i = SORD.indexOf(title(c)); return i < 0 ? 99 : i; };
    const now = [...pane.children].filter((c) => c.classList.contains('card')), cards = now.slice().sort((a, b) => key(a) - key(b));
    if (cards.some((c, i) => c !== now[i])) {
      const ae = document.activeElement, has = ae && ae !== document.body && root.contains(ae); let ss = null, se = null; try { if (has) { ss = ae.selectionStart; se = ae.selectionEnd; } } catch (e) {   }
      cards.forEach((c) => pane.appendChild(c));
      if (has && document.activeElement !== ae && ae.isConnected) { try { ae.focus({ preventScroll: true }); if (ss != null) ae.setSelectionRange(ss, se); } catch (e) {   } }
    }
    const names = [...new Set(cards.map(sect).filter(Boolean))];
    if (SSEC === 'Help') SSEC = 'About & help';
    if (SSEC === 'Founder panel') SSEC = 'Founder'; if (SSEC === 'Founder' && PFA && PFA.owner) SSEC = 'Owner'; if (SSEC === 'Owner' && !(PFA && PFA.owner)) SSEC = 'Founder'; if (SSEC === 'Keyboard shortcuts') SSEC = 'Shortcuts';
    if (SWANT === 'Help') SWANT = 'About & help'; if (SWANT === 'Founder panel') SWANT = 'Founder'; if (SWANT === 'Founder' && PFA && PFA.owner) SWANT = 'Owner'; if (SWANT === 'Keyboard shortcuts') SWANT = 'Shortcuts';
    if (names.includes(SWANT)) SSEC = SWANT;
    if (!names.includes(SSEC)) SSEC = names[0] || 'Accounts';
    cards.forEach((c) => { c.classList.toggle('son', sect(c) === SSEC); });
    const navH = names.map((n) => `<div role="button" tabindex="0" class="sni${n === SSEC ? ' on' : ''}" data-ssec="${esc(n)}"${n === SSEC ? ' aria-current="page"' : ''}>${sico(n)}<span>${esc(n)}</span>${secBadge(n)}</div>`).join('');
    if (nav.dataset.h !== navH) {
      nav.innerHTML = navH; nav.dataset.h = navH;
      const on = nav.querySelector('.sni.on'); if (on && nav.scrollWidth > nav.clientWidth + 2) nav.scrollLeft = Math.max(0, on.offsetLeft - 12);
    }
  }
  settingsSec.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.sni,.acw,[data-wp]')) { e.preventDefault(); e.target.click(); } });
  settingsSec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ssec]'); if (!b) return;
    SSEC = SWANT = b.dataset.ssec; try { localStorage.setItem('gt_setsec', SSEC); } catch (er) {   }
    balanceSettings(true); const p = settingsSec.querySelector('.spane'); if (p && p.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
  });
  new MutationObserver(() => { clearTimeout(balT); balT = setTimeout(() => balanceSettings(false), 30); }).observe(settingsSec, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', () => { clearTimeout(balT); balT = setTimeout(() => balanceSettings(false), 120); });
  async function wlDo(arg) {
    try {
      WLMSG = 'Loading…'; drawSettings();
      const o = await window.gt.wlSet(arg); WL = o && o.lists && o.lists.length ? o : null;
      WLMSG = o && o.warn ? 'Added, but: ' + o.warn : 'Added.';
      if (arg.url) WLD.wlurl = ''; if (arg.text) WLD.wltext = '';
      window.dispatchEvent(new Event('gtwl'));
    } catch (er) { WLMSG = wlClean(er); }
    WLV++; drawSettings(); if (window.__gtRender) window.__gtRender();
  }
  settingsSec.addEventListener('change', async (e) => {
    if (e.target.id !== 'bgfile' || !e.target.files || !e.target.files[0] || !gt.bgAdd) return;
    const f = e.target.files[0]; e.target.value = '';
    let bm; try { bm = await createImageBitmap(f); if (!bm.width || !bm.height) throw new Error('empty'); } catch (er) { BGMSG = 'Could not open that picture. Try a PNG, JPG or WebP.'; drawSettings(); return; }
    const out = await bgEdit(bm, f.name); if (!out) return;
    if (out.err) { BGMSG = clean(out.err); drawSettings(); return; }
    BGMSG = 'Uploading the background…'; drawSettings();
    try { const r = await gt.bgAdd({ img: out.img, n: out.n }); UBG = r.bgs || UBG; try { localStorage.setItem('gt.bgs.c', JSON.stringify(UBG)); } catch (er) {   } BGMSG = 'Added "' + out.n + '". It is in the list above for everyone.'; } catch (er) { BGMSG = 'Could not upload it: ' + clean(er); }
    drawSettings();
  });
  settingsSec.addEventListener('change', async (e) => {
    if (e.target.id !== 'pfapic' || !e.target.files || !e.target.files[0] || !gt.pfaAvatar) return;
    const f = e.target.files[0]; e.target.value = '';
    let bm; try { bm = await createImageBitmap(f); if (!bm.width || !bm.height) throw new Error('empty'); } catch (er) { PFAMSG = 'Could not open that picture. Try a PNG, JPG, WebP or GIF.'; drawSettings(); return; }
    const img = await picEdit(bm); if (!img) return;
    PFAMSG = 'Saving your picture…'; drawSettings();
    try { if (img.err) throw img.err; PFA = await gt.pfaAvatar({ img }); PFAMSG = 'Profile picture saved.'; } catch (er) { PFAMSG = 'Could not use that picture: ' + clean(er); }
    drawSettings(); pfChip();
  });
  settingsSec.addEventListener('change', (e) => {
    if (e.target.id !== 'wlfile' || !e.target.files || !e.target.files[0]) return;
    const f = e.target.files[0];
    if (f.size > 150e6) { WLMSG = 'That file is too big to be a wish list.'; drawSettings(); return; }
    const rd = new FileReader(); rd.onload = () => wlDo({ text: String(rd.result || ''), name: f.name.replace(/\.[^.]+$/, '') }); rd.onerror = () => { WLMSG = 'Could not read that file.'; drawSettings(); }; rd.readAsText(f);
  });
  document.addEventListener('keydown', (e) => {
    if (!keyEdit) return;
    e.preventDefault(); e.stopPropagation();
    const a = keyEdit; keyEdit = '';
    if (e.key !== 'Escape' && !['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'Enter'].includes(e.key)) {
      const k = e.key === 'Backspace' || e.key === 'Delete' ? '' : keyNorm(e);
      SET.keys = SET.keys || {};
      if (k) KEYS.forEach(([o]) => { if (o !== a && keyOf(o) === k) SET.keys[o] = ''; });
      SET.keys[a] = k; saveSet();
    } else if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) { keyEdit = a; return; }
    drawSettings();
  }, true);
  settingsSec.addEventListener('click', async (e) => {
    const ky = e.target.closest('[data-ky]'); if (ky) { keyEdit = keyEdit === ky.dataset.ky ? '' : ky.dataset.ky; drawSettings(); return; }
    if (keyEdit) { keyEdit = ''; drawSettings(); }
    const wp = e.target.closest('[data-wp]');
    if (wp) {
      const u = WLPRE[+wp.dataset.wp][1], on = ((WL && WL.lists) || []).find((l) => wlKey(l.url) === wlKey(u));
      if (on) { try { const o = await gt.wlRemove({ id: on.id }); WL = o && o.lists && o.lists.length ? o : null; WLMSG = 'Turned off.'; window.dispatchEvent(new Event('gtwl')); } catch (er) { WLMSG = wlClean(er); } WLV++; drawSettings(); if (window.__gtRender) window.__gtRender(); return; }
      await wlDo({ url: u }); return;
    }
    const co = e.target.closest('[data-co]');
    if (co) { const ids = sortedChars().map((c) => c.id), i = ids.indexOf(co.dataset.co), j = i + +co.dataset.d; if (i >= 0 && j >= 0 && j < ids.length) { [ids[i], ids[j]] = [ids[j], ids[i]]; SET.charorder = ids; saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); } return; }
    const sdb = e.target.closest('[data-sd]');
    if (sdb) { const q = SET.sortkeys[+sdb.dataset.sd]; if (q) { q.d = -q.d; saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); } return; }
    const cs = e.target.closest('[data-cst]');
    if (cs) { const [c, i] = cs.dataset.cst.split(':').map(Number); SET.cst[c][i] = SET.cst[c][i] ? 0 : 1; saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); return; }
    if (e.target.closest('[data-lk]')) { lockToggle(); return; }
    if (e.target.closest('[data-bgup]')) { const fi = g('bgfile'); if (fi) fi.click(); return; }
    const bgAfter = (r, m) => { if (r) { if (Array.isArray(r.bgs)) { UBG = r.bgs; try { localStorage.setItem('gt.bgs.c', JSON.stringify(UBG)); } catch (er) {   } } bgMetaSet(r.meta); } BGMSG = m; migTheme(); applySet(); saveSet(); drawSettings(); };
    const bgName = (id) => (bgAll().find((b) => b[0] === id) || [id, 'this background'])[1];
    const bgr = e.target.closest('[data-bgren]');
    if (bgr) {
      e.stopPropagation(); const id = bgr.dataset.bgren, old = bgName(id);
      const n = await pfAsk({ title: 'Rename background', text: 'The new name shows for everyone.', input: old, ok: 'Rename' }); if (n === null) return;
      const nm = String(n).replace(/[^\w .'&-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 32); if (!nm || nm === old) return;
      BGMSG = 'Renaming…'; drawSettings();
      gt.bgMeta({ op: 'rename', id, n: nm }).then((r) => bgAfter(r, 'Renamed "' + old + '" to "' + nm + '".')).catch((er) => bgAfter(null, 'Could not rename it: ' + clean(er)));
      return;
    }
    const bgd = e.target.closest('[data-bgdel]');
    if (bgd) {
      e.stopPropagation(); const id = bgd.dataset.bgdel, nm = bgName(id), up = isUbg(id);
      const ok = await pfAsk({ title: 'Remove "' + nm + '"?', text: up ? 'This deletes the uploaded picture for everyone. Anyone using it goes back to no picture. This cannot be undone.' : 'This hides the picture for everyone. Anyone using it goes back to no picture. You can put it back from the Removed list.', ok: up ? 'Delete' : 'Remove', danger: true }); if (!ok) return;
      BGMSG = 'Removing…'; drawSettings();
      (up ? gt.bgDel({ id: id.slice(2) }) : gt.bgMeta({ op: 'hide', id })).then((r) => bgAfter(r, 'Removed "' + nm + '".')).catch((er) => bgAfter(null, 'Could not remove it: ' + clean(er)));
      return;
    }
    const bgu = e.target.closest('[data-bgunhide]');
    if (bgu) {
      const id = bgu.dataset.bgunhide;
      BGMSG = 'Putting it back…'; drawSettings();
      gt.bgMeta({ op: 'unhide', id }).then((r) => bgAfter(r, 'Put back for everyone.')).catch((er) => bgAfter(null, 'Could not put it back: ' + clean(er)));
      return;
    }
    const bgo = e.target.closest('[data-bg]'); if (bgo) { pickBg(bgo.dataset.bg); return; }
    const acw = e.target.closest('[data-acc]'); if (acw) { pickAcc(acw.dataset.acc); return; }
    if (e.target.closest('[data-cln]')) { CLFORM = { id: '', n: '', d: '', own: '', relook: false }; CLMSG = ''; CLQ = ''; drawSettings(); setTimeout(() => { const i = document.getElementById('clfn'); if (i) i.focus(); }, 0); return; }
    if (e.target.closest('[data-clx]') && (!e.target.closest('.clbox') || e.target.closest('.clbox [data-clx]'))) { CLFORM = null; CLMSG = ''; drawSettings(); return; }
    const cpk = e.target.closest('[data-clpick]'); if (cpk && CLFORM) { const own = clOwn(CLFORM); own.push(cpk.dataset.clpick); CLFORM.own = own.join(', '); CLFORM.ownSet = true; CLQ = ''; drawSettings(); setTimeout(() => { const i = document.getElementById('clfs'); if (i) i.focus(); }, 0); return; }
    const cup = e.target.closest('[data-clunpick]'); if (cup && CLFORM) { CLFORM.own = clOwn(CLFORM).filter((x) => x.toLowerCase() !== cup.dataset.clunpick.toLowerCase()).join(', '); CLFORM.ownSet = true; drawSettings(); return; }
    const cle = e.target.closest('[data-cle]'); if (cle) { const k = cle.dataset.cle, v = CLD[k] || {}; CLFORM = { id: k, n: v.n || '', d: v.d || '', own: (v.who || []).join(', '), relook: false, ownSet: false }; CLMSG = ''; CLQ = ''; drawSettings(); return; }
    const cld = e.target.closest('[data-cld]'); if (cld && !CLBUSY) {
      const k = cld.dataset.cld, n = (CLD[k] || {}).n || 'this style';
      if (!(await pfAsk({ title: 'Delete "' + n + '"?', text: 'Everyone using it goes back to Custom, and its look is gone for good. This cannot be undone.', ok: 'Delete', danger: true }))) return;
      CLBUSY = true; try { const r = await gt.lookCustom({ op: 'del', id: k }); FLG.looks = r.looks || FLG.looks; clSync(r.cl); if (SET.ui === k) switchUi('beta'); CLMSG = 'Deleted "' + n + '".'; if (CLFORM && CLFORM.id === k) CLFORM = null; } catch (er) { CLMSG = 'Not deleted: ' + clean(er); }
      CLBUSY = false; applySet(); saveSet(); drawSettings(); return;
    }
    if (e.target.closest('[data-cls]') && CLFORM && !CLBUSY) {
      const F = CLFORM, n = String(F.n || '').trim(); if (!n) { CLMSG = 'Give the style a name.'; drawSettings(); return; }
      const own = String(F.own || '').split(',').map((x) => x.trim()).filter(Boolean), L = look();
      CLBUSY = true; CLMSG = ''; drawSettings();
      try {
        const r = await gt.lookCustom({ op: 'save', id: F.id || '', n, d: String(F.d || '').trim(), ...(F.id && !F.ownSet ? {} : { own }), relook: !!F.relook, L: { theme: L.theme, accent: L.accent, bg: L.bg || 'topo', bgdim: L.bgdim, anim: L.anim, cardart: L.cardart, glow: L.glow, font: CLFONT[L.font] ? L.font : 'manrope' } });
        FLG.looks = r.looks || FLG.looks; try { localStorage.setItem('gt.looks.c', JSON.stringify(FLG.looks)); Object.assign(LOOKC, FLG.looks); } catch (er) {   }
        clSync(r.cl); const who = (CLD[r.id || F.id] || {}).who || [];
        CLMSG = (F.id ? 'Saved "' + n + '".' : 'Made "' + n + '".') + (who.length ? ' ' + who.join(', ') + ' can unlock it in about a minute.' : ' Nobody can unlock it yet: edit it to add an account.');
        CLFORM = null; flagsLoad(true);
      } catch (er) { CLMSG = 'Not saved: ' + clean(er); }
      CLBUSY = false; applySet(); drawSettings(); return;
    }
    const uis = e.target.closest('[data-uis]'); if (uis) { switchUi(uis.dataset.uis); applySet(); saveSet(); drawSettings(); if (D) renderGrid(); return; }
    const th = e.target.closest('[data-th]'); if (th) { pickTheme(th.dataset.th); return; }
    const nm = e.target.closest('[data-navm]'); if (nm && window.__gtnav && !nm.disabled) { const L = window.__gtnav.list().map((x) => x[0]), i = L.indexOf(nm.dataset.navm), d = +nm.dataset.d, j = i + d; if (i >= 0 && j >= 0 && j < L.length) { window.__gtnav.move(L[i], d < 0 ? L[j] : L[j + 1] || null); drawSettings(); const b = settingsSec.querySelector(`[data-navm="${CSS.escape(L[i])}"][data-d="${d}"]`); if (b && !b.disabled) b.focus(); } return; }
    if (e.target.closest('[data-navreset]') && window.__gtnav) { window.__gtnav.resetOrder(); drawSettings(); return; }
    const asw = e.target.closest('[data-acsw]');
    if (asw) { try { localStorage.setItem('gt_acct_ns', acctNs(asw.dataset.acsw, ACL && ACL.prim)); } catch (er) {   } try { afterAcct(await gt.acctSwitch({ mid: asw.dataset.acsw })); } catch (er) { alert(clean(er)); } return; }
    const arm = e.target.closest('[data-acrm]');
    if (arm) { const a1 = ACL && ACL.list.find((x) => x.mid === arm.dataset.acrm); if (!confirm('Remove ' + ((a1 && a1.n) || 'this account') + ' from ' + GT_HERE + '? You can add it again any time.')) return; try { afterAcct(await gt.acctRemove({ mid: arm.dataset.acrm })); } catch (er) { alert(clean(er)); } return; }
    const pfb = e.target.closest('[data-pfa]');
    if (pfb) { pfaAct(pfb.dataset.pfa, pfb); return; }
    const b = e.target.closest('[data-sa]'); if (!b) return;
    const a = b.dataset.sa;
    if (a === 'grf') { if (window.__gtgrf) { show('vault'); setTimeout(window.__gtgrf, 50); } return; }
    if (a === 'keyreset') { delete SET.keys; saveSet(); drawSettings(); return; }
    if (a === 'syncnow') { if (window.__gtsync) window.__gtsync.now().catch(() => {}); return; }
    if (a === 'addacct') { try { afterAcct(await gt.acctAdd()); } catch (er) { const m1 = clean(er); if (!/closed/i.test(m1)) alert('Could not add the account: ' + m1); ACL = null; drawSettings(); } return; }
    if (a === 'wlpl' || a === 'wlpt') {
      try { const v = ((await window.gt.readClipboard()) || '').trim(); const id = a === 'wlpl' ? 'wlurl' : 'wltext'; WLD[id] = v; const el = document.getElementById(id); if (el) el.value = v; WLMSG = v ? 'Pasted ' + v.length + ' characters.' : 'The clipboard is empty. Copy the wish list first.'; }
      catch (er) { WLMSG = 'Could not read the clipboard.'; }
      drawSettings(); return;
    }
    if (a === 'out') { if (!confirm('Sign out of this Bungie account? Your tags, notes and loadouts stay on ' + GT_HERE + '.')) return; let r = null; try { r = await gt.logout(); } catch (er) {   } if (r && r.switched) { afterAcct(r); return; } window.dispatchEvent(new Event('gt-out')); sel = null; ACL = null; show('vault'); init(); return; }
    if (a === 'wlfile') { const f = document.getElementById('wlfile'); if (f) f.click(); return; }
    if (a === 'wlload') { const url = ((document.getElementById('wlurl') || {}).value || WLD.wlurl).trim(); if (!url) { WLMSG = 'Enter a link or pick one above.'; drawSettings(); return; } await wlDo({ url }); return; }
    if (a === 'wlpaste') { const text = (document.getElementById('wltext') || {}).value || WLD.wltext; if (!text.trim()) { WLMSG = 'Paste the wish list text first.'; drawSettings(); return; } await wlDo({ text }); return; }
    if (a === 'wlrm' || a === 'wlrefresh' || a === 'wlclear') {
      try {
        WLMSG = a === 'wlrefresh' ? 'Refreshing…' : ''; if (WLMSG) drawSettings();
        const o = a === 'wlrm' ? await window.gt.wlRemove({ id: b.dataset.id }) : a === 'wlrefresh' ? await window.gt.wlRefresh() : (await window.gt.wlClear(), null);
        WL = o && o.lists && o.lists.length ? o : null; WLMSG = a === 'wlrefresh' ? 'Refreshed.' : '';
        if (a !== 'wlrefresh') window.dispatchEvent(new Event('gtwl'));
      } catch (er) { WLMSG = wlClean(er); }
      WLV++; drawSettings(); if (window.__gtRender) window.__gtRender(); return;
    }
    if (a === 'reset') { if (!confirm('Put every setting back to its default? Your accounts, tags, notes, loadouts and wish lists stay.')) return; SET = fresh(); fixSort(); applySet(); saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); if (window.gt && gt.farmSet) gt.farmSet({ spaces: SET.farmspaces }).catch(() => {}); }
    else if (a === 'upd') window.gt.updCheck();
    else if (a === 'inst') window.gt.updInstall();
  });
  settingsSec.addEventListener('change', (e) => {
    if (e.target.matches && e.target.matches('[data-syncon]') && window.__gtsync) { window.__gtsync.set(e.target.checked); return; }
    if (e.target.dataset && e.target.dataset.navc && window.__gtnav) { window.__gtnav.set(e.target.dataset.navc, !e.target.checked); drawSettings(); return; }
    const c = e.target.dataset && e.target.dataset.sc;
    if (c !== undefined) { SET.sortkeys[+c].on = e.target.checked; saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); }
  });
  let sdrag = -1;
  settingsSec.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('[data-si]'); if (!r) return; sdrag = +r.dataset.si; try { e.dataTransfer.setData('text/plain', 'sort'); e.dataTransfer.effectAllowed = 'move'; } catch (er) {   } });
  settingsSec.addEventListener('dragover', (e) => { if (sdrag >= 0 && e.target.closest('[data-si]')) e.preventDefault(); });
  settingsSec.addEventListener('drop', (e) => {
    const r = e.target.closest('[data-si]'); if (!r || sdrag < 0) return; e.preventDefault();
    const to = +r.dataset.si, from = sdrag; sdrag = -1;
    if (to !== from) { const [m] = SET.sortkeys.splice(from, 1); SET.sortkeys.splice(to, 0, m); saveSet(); drawSettings(); if (window.__gtRender) window.__gtRender(); }
  });
  settingsSec.addEventListener('dragend', () => { sdrag = -1; ndrag = ''; });
  let ndrag = '';
  settingsSec.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('[data-ni]'); if (!r) return; ndrag = r.dataset.ni; try { e.dataTransfer.setData('text/plain', 'tab'); e.dataTransfer.effectAllowed = 'move'; } catch (er) {   } });
  settingsSec.addEventListener('dragover', (e) => { if (ndrag && e.target.closest('[data-ni]')) e.preventDefault(); });
  settingsSec.addEventListener('drop', (e) => {
    const r = e.target.closest('[data-ni]'); if (!r || !ndrag || !window.__gtnav) return; e.preventDefault();
    const L = window.__gtnav.list().map((x) => x[0]), from = L.indexOf(ndrag), to = L.indexOf(r.dataset.ni), id = ndrag; ndrag = '';
    if (from < 0 || to < 0 || from === to) return;
    window.__gtnav.move(id, from < to ? L[to + 1] || null : L[to]); drawSettings();
  });
  let udrag = '';
  settingsSec.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('[data-uis]'); if (!r) return; udrag = r.dataset.uis; try { e.dataTransfer.setData('text/plain', 'style'); e.dataTransfer.effectAllowed = 'move'; } catch (er) {   } });
  settingsSec.addEventListener('dragover', (e) => { if (udrag && e.target.closest('[data-uis]')) e.preventDefault(); });
  settingsSec.addEventListener('drop', (e) => {
    const r = e.target.closest('[data-uis]'); if (!r || !udrag) return; e.preventDefault();
    const keys = [...settingsSec.querySelectorAll('.uis [data-uis]')].map((x) => x.dataset.uis), from = keys.indexOf(udrag), to = keys.indexOf(r.dataset.uis); udrag = '';
    if (from < 0 || to < 0 || from === to) return;
    const [m] = keys.splice(from, 1); keys.splice(to, 0, m); SET.uiorder = keys; saveSet(); drawSettings();
  });
  settingsSec.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('.ntc,.uic'); if (r) r.classList.add('dragging'); });
  settingsSec.addEventListener('dragover', (e) => { const r = e.target.closest && e.target.closest('.ntc,.uic'); settingsSec.querySelectorAll('.over').forEach((x) => { if (x !== r) x.classList.remove('over'); }); if (r && (ndrag || udrag) && !r.classList.contains('dragging')) r.classList.add('over'); });
  settingsSec.addEventListener('dragend', () => { udrag = ''; settingsSec.querySelectorAll('.dragging,.over').forEach((x) => x.classList.remove('dragging', 'over')); });
  const CSSONLY = new Set(['accent', 'bgdim', 'tile', 'scale', 'glow']);
  const LOOKK = new Set(['accent', 'bgdim', 'anim', 'cardart', 'glow', 'font', 'fh', 'fb']);
  let cssRaf = 0, cssSave = 0;
  settingsSec.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.own) ownToggle(e.target.checked); });
  settingsSec.addEventListener('input', (e) => {
    if (e.target.id === 'wlurl' || e.target.id === 'wltext') { WLD[e.target.id] = e.target.value; return; }
    if (CLFORM && e.target.id === 'clfs') { CLQ = e.target.value; const el = document.querySelector('#settings .clpl'); if (el) el.innerHTML = clPickL(); return; }
    if (CLFORM && /^clf[ndor]$/.test(e.target.id)) { const f = { clfn: 'n', clfd: 'd', clfo: 'own', clfr: 'relook' }[e.target.id]; CLFORM[f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (f === 'own') CLFORM.ownSet = true; return; }
    const k = e.target.dataset.sk; if (!k) return;
    if (LOOKK.has(k) && (!lookEdit() || LOCK[SET.ui])) {
      const v = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value;
      if (setLook({ [k]: v })) { const o = e.target.nextElementSibling; if (o && o.tagName === 'OUTPUT') o.textContent = v + '%'; applySet(); clearTimeout(cssSave); cssSave = setTimeout(saveSet, 300); } else drawSettings();
      return;
    }
    SET[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.dataset.num ? +e.target.value : e.target.value;
    const o = e.target.nextElementSibling; if (o && o.tagName === 'OUTPUT') o.textContent = SET[k] + (k === 'tile' ? 'px' : '%');
    if (k === 'accent') SET.accentUser = SET.accent;
    if (k === 'scale') return;
    if (CSSONLY.has(k)) {
      if (!cssRaf) cssRaf = requestAnimationFrame(() => { cssRaf = 0; applySet(); });
      clearTimeout(cssSave); cssSave = setTimeout(saveSet, 300);
      return;
    }
    applySet(); saveSet(); if (window.__gtRender) window.__gtRender();
    if (e.target.type !== 'range' && e.target.type !== 'color' && e.target.type !== 'checkbox') drawSettings();
    if (k === 'farmspaces' && window.gt && gt.farmSet) gt.farmSet({ spaces: SET.farmspaces }).catch(() => {});
    if (k === 'clarity') clarLoad();
    if (k === 'helpfab') helpFab();
    if (k === 'pmkeep') { SET.pmmin = SET.pmkeep && !pmOpen; saveSet(); }
    if (k === 'keyson') drawSettings();
    if (k === 'starttab') { try { localStorage.setItem('gt.home.start', JSON.stringify(SET.starttab === 'home')); } catch (er) {   } }
  });
  settingsSec.addEventListener('change', (e) => {
    if (e.target.dataset.sk !== 'scale') return;
    SET.scale = +e.target.value; applySet(); saveSet();
  });
  if (window.gt && window.gt.updInfo) {
    window.gt.updInfo().then((u) => { UPD = { ...UPD, ...u }; drawSettings(); drawToast(); }).catch(() => {});
    window.gt.onUpdate((u) => { UPD = { ...UPD, ...u }; drawSettings(); drawToast(); });
  }

  const gt = window.gt;
  if (!gt) { sec.innerHTML = '<div class="card"><h2>Vault</h2><p class="mute">The vault needs the desktop app. Run it with npm start. See README.txt.</p></div>'; return; }

  const VCAP = 1300;
  const CL = ['Titan', 'Hunter', 'Warlock'];
  const SL = [[1498876634, 'Kinetic'], [2465295065, 'Energy'], [953998645, 'Power'], [3448274439, 'Helmet'], [3551918588, 'Gauntlets'], [14239492, 'Chest'], [20886954, 'Legs'], [1585787867, 'Class item'], [4023194814, 'Ghost'], [2025709351, 'Sparrow']];
  const GROUPS = [['Weapons', SL.slice(0, 3).map((s) => s[0])], ['Armor', SL.slice(3, 8).map((s) => s[0])], ['General', SL.slice(8).map((s) => s[0])]];
  const WEAPON = new Set(SL.slice(0, 3).map((s) => s[0]));
  const RODRAG = new Set([284967655]);
  const noDrag = (it) => !!it.ro && !RODRAG.has(it.b);
  const XROWS = [[3284755031, 'Subclass'], [284967655, 'Ship'], [4274335291, 'Emblem'], [3683254069, 'Finisher'], [3054419239, 'Emote'], [4292445962, 'Clan banner']];
  const ENGR = 375726501;
  const ARMOR = new Set(SL.slice(3, 8).map((s) => s[0]));
  const slotName = (h) => (SL.find((s) => s[0] === h) || XROWS.find((s) => s[0] === h) || [0, ''])[1];
  const TIER = { Exotic: 0, Legendary: 1, Rare: 2, Uncommon: 3, Common: 4, Basic: 4 };
  const TAGORD = ['favorite', 'keep', 'infuse', 'junk', 'archive'];
  const byName = (a, b) => String(a.n).localeCompare(b.n);
  const SORTV = {
    power: (x) => -(x.p || 0), name: (x) => String(x.n || '').toLowerCase(), type: (x) => String(x.t || '').toLowerCase(),
    rarity: (x) => (TIER[x.r] !== undefined ? TIER[x.r] : 5), stack: (x) => -(x.q || 0), class: (x) => (x.c === undefined ? 4 : x.c),
    tag: (x) => { const i = TAGORD.indexOf(tagsR()[x.id]); return i < 0 ? 9 : i; }, season: (x) => String(x.wm || ''), dmg: (x) => x.el || 0,
    champ: (x) => x.bt || 9, mw: (x) => (x.mw ? 0 : 1), crafted: (x) => (x.cr ? 0 : 1), tier: (x) => -(x.gt || 0),
  };
  const sortI = (a, b) => {
    for (const q of SET.sortkeys) {
      if (!q.on) continue;
      const f = SORTV[q.k], va = f(a), vb = f(b);
      const c = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
      if (c) return c * q.d;
    }
    return byName(a, b);
  };
  const icon = (p) => { p = String(p); return p.startsWith('data:image/') ? p : /^\/[\w./%-]*$/.test(p) ? 'https://www.bungie.net' + p : ''; };

  let D = null, q = '', busy = '', sel = null, dragId = null;
  let resync = 0, Q = Promise.resolve(), qn = 0, qbad = '';
  const PAR = new Set(), ITQ = {}; let parN = 0; const parWait = [];
  const parSlot = () => (parN < 3 ? (parN++, Promise.resolve()) : new Promise((r) => parWait.push(r)));
  const parFree = () => { const n = parWait.shift(); if (n) n(); else parN--; };
  async function pmap(list, fn) { let i = 0, err = null; await Promise.all([0, 1, 2].map(async () => { while (i < list.length) { const x = list[i++]; try { await fn(x); } catch (e) { if (!err) err = e; } } })); if (err) throw err; }
  const LEDGER = {}, LED_MS = 90000;
  const saveLed = () => { try { const o = {}; Object.keys(LEDGER).forEach((k) => { if (LEDGER[k].at) o[k] = LEDGER[k]; }); localStorage.setItem('gt_ledger', JSON.stringify(o)); } catch (e) {   } };
  try { const o = JSON.parse(localStorage.getItem('gt_ledger') || '{}'), now = Date.now(); Object.keys(o).forEach((k) => { const l = o[k]; if (l && l.at && now - l.at < 600000 && typeof l.k === 'string') LEDGER[k] = l; }); } catch (e) {   }
  const DET = {};
  const allI = () => D.items.concat(D.gen || []);
  const byId = (id) => D && (D.items.find((x) => x.id === id) || (D.gen || []).find((x) => x.id === id) || aggOf(id));
  function aggOf(id) {
    if (typeof id !== 'string' || id.slice(0, 2) !== 'a:' || !D) return null;
    const h = +id.slice(2), parts = (D.gen || []).filter((x) => x.h === h && x.id.slice(0, 2) === 's:');
    return parts.length ? { ...parts[0], id, q: parts.reduce((a, x) => a + x.q, 0), agg: parts } : null;
  }
  const slim = (x) => ({ id: x.id, h: x.h, n: x.n, e: x.e, loc: x.loc, inst: x.inst, q: x.q, eg: x.eg, b: x.b, ex: x.r === 'Exotic' ? 1 : 0 });

  const TGP = {
    favorite: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    keep: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    infuse: 'M7 2v11h3v9l7-12h-4l4-8z',
    junk: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    archive: 'M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z',
  };
  const tagSvg = (k, z) => `<svg viewBox="0 0 24 24" width="${z || 12}" height="${z || 12}" fill="currentColor" aria-hidden="true"><path d="${TGP[k] || ''}"/></svg>`;
  const TG = [['favorite', tagSvg('favorite'), '#e8b84a', 'Favorite'], ['keep', tagSvg('keep'), '#4caf50', 'Keep'], ['infuse', tagSvg('infuse'), '#4aa3df', 'Infuse'], ['junk', tagSvg('junk'), '#d9534f', 'Junk'], ['archive', tagSvg('archive'), '#9a7bd1', 'Archive']];
  let GRC = null;
  const rcNew = () => { const all = allI(), by = new Map(); all.forEach((x) => { const l = by.get(x.b); if (l) l.push(x); else by.set(x.b, [x]); }); return { tags: TAGS(), m: new Map(), all, by, n: null }; };
  const tagsR = () => (GRC ? GRC.tags : TAGS());
  const slotI = (b) => (GRC ? GRC.by.get(b) || [] : allI().filter((x) => x.b === b));
  const TAGS = () => { try { return JSON.parse(localStorage.getItem('gt_tags')) || {}; } catch (e) { return {}; } };
  const saveTAGS = (o) => { const old = TAGS(); try { localStorage.setItem('gt_tags', JSON.stringify(o)); } catch (e) {   } if (SET.locksync) lockSync(old, o); };
  async function lockSync(old, now) {
    if (!D || !window.gt || !gt.itemLock) return;
    const want = {};
    for (const id of Object.keys(now)) { if (old[id] !== now[id]) want[id] = ['favorite', 'keep', 'archive'].includes(now[id]); }
    const its = Object.keys(want).map((id) => byId(id)).filter((x) => x && !x.ro && !x.pm && /^\d+$/.test(x.id) && !(want[x.id] && x.cr) && !!x.lk !== want[x.id]);
    for (const x of its) { try { await gt.itemLock({ id: x.id, state: want[x.id], char: charFor(x) }); x.lk = want[x.id] ? 1 : 0; } catch (e) {   } }
    if (its.length) renderGrid();
  }
  const STN = ['weapons', 'health', 'class', 'grenade', 'super', 'melee'];
  const clean = (e) => String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
  const noBar = () => { const sl = document.getElementById('gtsrch'); if (sl) sl.replaceChildren(); };
  let LOADT = 0, MSGT = '', slowT = 0;
  const slowHTML = () => (LOADT && Date.now() - LOADT > 15000 ? `<div class="gtslow" style="margin-top:14px"><p class="mute" style="font-size:13px">Taking a while? Bungie is probably slow right now. Keep waiting, or:</p><p><button class="b" data-act="presetlogin">Sign in with Bungie</button> ${PFA && PFA.on ? '<button class="g" data-act="pfapull" title="Bring in the Bungie accounts saved in your Pathfinder account">Get my accounts</button> ' : ''}<button class="g" data-act="retry">Start over</button></p></div>` : '');
  const msg = (t, err) => {
    if (!err && sec.dataset.busy && window.gtLoader) {
      noBar(); MSGT = t;
      if (sec.querySelector('.gtld') && window.gtLoaderText(sec, t)) { const x = sec.querySelector('.gtld-x'); if (x) x.innerHTML = slowHTML(); return; }
      sec.innerHTML = `<div class="card gtld-card">${window.gtLoader(t)}<div class="gtld-x">${slowHTML()}</div></div>`; return;
    }
    if (t && err && MAINT_RE.test(t)) maintShow(); noBar(); MSGT = t; if (err) LOADT = 0; sec.innerHTML = `<div class="card"><h2>Vault</h2><p class="${err ? '' : 'mute'}">${esc(t)}</p>${err ? (/sign-?in|session expired|not signed|authoriz|token/i.test(t) ? '<button class="b" data-act="out">Sign in again</button> ' : '') + '<button class="g" data-act="retry">Try again</button>' : slowHTML()}</div>`; };
  let noteT = 0;
  const MAINT_RE = /maintenance|systemdisabled|temporarily disabled|offline for/i;
  const BMON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  function bWhen(title, time, tz) {
    const d = /(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s*(\d{4})/i.exec(title || ''), t = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(time || '');
    if (!d || !t) return null;
    const off = /utc\s*([+\-\u2212])\s*(\d{1,2})/i.exec(tz || '') || /utc\s*([+\-\u2212])\s*(\d{1,2})/i.exec(time || '');
    const o = off ? (off[1] === '+' ? 1 : -1) * +off[2] : /pdt/i.test(time) ? -7 : /pst/i.test(time) ? -8 : null; if (o === null) return null;
    return Date.UTC(+d[3], BMON.indexOf(d[1].toLowerCase()), +d[2], (+t[1] % 12) + (/pm/i.test(t[3]) ? 12 : 0) - o, +(t[2] || 0));
  }
  let maintT = 0, maintOff = false;
  async function maintShow(preview) {
    if (preview !== true && (maintOff || !window.gt || !gt.bungieStatus || !window.__gtFlag('maint-bar', true))) { maintHide(); return; }
    clearTimeout(maintT); if (preview !== true) maintT = setTimeout(maintShow, 3e5);
    const now = Date.now(), ds = (t) => new Date(t).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const pt = (t) => { const d = new Date(t - 8 * 3600e3); return (d.getUTCHours() % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (d.getUTCHours() < 12 ? ' AM' : ' PM') + ' PST'; };
    const ev = (t, time, item) => ({ title: ds(t - 8 * 3600e3) + ' - Preview', rows: [{ time, items: [item] }] });
    const j = preview === true ? { events: [ev(now - 30 * 60e3, pt(now - 30 * 60e3), 'Destiny 2 and all APIs are offline for maintenance (preview).'), ev(now + 90 * 60e3, '~' + pt(now + 90 * 60e3), 'The update is available on all platforms (preview).')] } : await gt.bungieStatus().catch(() => null);
    const steps = []; ((j && j.events) || []).forEach((ev) => (ev.rows || []).forEach((r) => { const at = bWhen(ev.title, r.time, r.tz); if (at) steps.push({ at, r }); }));
    steps.sort((a, b) => a.at - b.at);
    const cur = steps.filter((x) => x.at <= now && x.at > now - 18 * 3600e3).pop(), next = steps.find((x) => x.at > now && x.at < now + 24 * 3600e3);
    const lt = (x) => (/~/.test(x.r.time) ? '~' : '') + new Date(x.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const link = window.__GT_WEB__ ? 'status' : 'https://d2pathfinder.com/status';
    let b = document.getElementById('gtmaint');
    if (!b) { b = document.createElement('div'); b.id = 'gtmaint'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = `<span class="gmi" aria-hidden="true">!</span><div class="gmt"><b>Bungie is down for maintenance${preview === true ? ' (preview)' : ''}.</b> ${cur ? `<span>Now: ${esc(cur.r.items[0] || '')}</span>` : ''}${next ? ` <span>Next, ${esc(lt(next))}: ${esc(next.r.items[0] || '')}</span>` : (!cur ? '<span>Your vault comes back by itself when Bungie is up.</span>' : '')}</div><a href="${link}" target="_blank" rel="noopener">Full timeline</a><button type="button" aria-label="Hide">&times;</button>`;
    b.querySelector('button').onclick = () => { if (preview !== true) maintOff = true; maintHide(); };
  }
  function maintHide() { clearTimeout(maintT); const b = document.getElementById('gtmaint'); if (b) b.remove(); }
  const maintPreview = () => { maintOff = false; maintShow(true); };
  window.__gtMaint = { show: maintShow, hide: maintHide };
  const setNote = (t) => { if (t && MAINT_RE.test(t)) maintShow(); else if (t && /up to date/i.test(t)) { maintOff = false; maintHide(); } if (t && /^(Failed|Could not|Error)/i.test(t) && window.__gtLog) window.__gtLog(t, 'inventory'); const n = g('vnote'); if (!n) return; n.textContent = t || ''; clearTimeout(noteT); if (t && !/^Working/.test(t)) noteT = setTimeout(() => { if (gtEn(n) === t) n.textContent = ''; }, /^Failed/.test(t) ? 9000 : 3500); };
  gt.onProgress((m) => { if (sec.dataset.busy) msg(m); });

  const homeApp = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  function waitSignIn() {
    noBar();
    const pf = PFA && PFA.on;
    sec.innerHTML = `<div class="card gtwait" style="max-width:520px;margin:40px auto;text-align:center"><h2>Vault</h2><p class="mute">Waiting for Bungie sign-in…</p>
      <div class="gtwx"${homeApp() ? '' : ' hidden'}><p class="mute" style="font-size:13px">Signed in to Bungie but nothing happened? ${homeApp() ? 'On an iPhone or iPad Pathfinder opened from the home screen, Bungie\'s page finishes in Safari instead of here.' : 'The sign-in may have finished in another tab or window.'} ${pf ? 'Get my accounts brings them in from your Pathfinder account.' : 'Try again, or sign in to a Pathfinder account (Settings > Accounts) on a device where Bungie works to bring your accounts here.'}</p>
      <p>${pf ? '<button class="b" data-act="pfapull" title="Bring in the Bungie accounts saved in your Pathfinder account">Get my accounts</button> ' : ''}<button class="g" data-act="presetlogin">Try again</button> <button class="g" data-act="waitx">Cancel</button></p></div></div>`;
    const reveal = () => { const x = sec.querySelector('.gtwx'); if (x) x.hidden = false; };
    setTimeout(reveal, 6000); document.addEventListener('visibilitychange', function f() { if (!document.hidden) { reveal(); document.removeEventListener('visibilitychange', f); } });
  }
  async function pfaPull(btn) {
    if (!gt.pfaSync) return;
    if (btn) { btn.disabled = true; btn.textContent = 'Getting your accounts…'; }
    try {
      const r = await gt.pfaSync(); if (r && (r.reload || r.restart)) { afterAcct(r); return; }
      if (r && r.avail !== undefined) PFA = r; ACL = null;
      const c = await gt.cfgGet();
      if (c.signedIn) { delete sec.dataset.busy; window.dispatchEvent(new Event('gtaccts')); load(); return; }
      throw new Error((r && r.err) || 'Your Pathfinder account has no Bungie sign-in that works here yet. Sign in to Bungie on any device that is signed in to your Pathfinder account, then try this again.');
    } catch (er) { if (btn) { btn.disabled = false; btn.textContent = 'Get my accounts'; } const p0 = sec.querySelector('.gtwerr') || Object.assign(document.createElement('p'), { className: 'pmsg bad gtwerr' }); p0.textContent = clean(er); const card = sec.querySelector('.card'); if (card && !p0.isConnected) card.appendChild(p0); }
  }
  window.addEventListener('gtaccts', () => { if (!D && !sec.querySelector('.vt')) gt.cfgGet().then((c) => { if (c.signedIn) { delete sec.dataset.busy; load(); } }).catch(() => {}); });
  async function bLogin() {
    if (!sec.classList.contains('on') && window.show) window.show('vault');
    LOADT = 0; clearTimeout(slowT);
    try { sec.dataset.busy = 1; waitSignIn(); await gt.login(); load(); } catch (er) { delete sec.dataset.busy; let c = { preset: true }; try { c = await gt.cfgGet(); } catch (e2) {   } setup(c, clean(er)); }
  }
  async function init() { const c = await gt.cfgGet(); try { localStorage.setItem('gt_acct_ns', acctNs(c.mid, c.prim)); } catch (e) {   } ACL = null; c.signedIn ? load() : setup(c); }
  function setup(c, err) {
    noBar();
    const note = err ? `<p class="pmsg bad" style="margin:0 0 10px">Sign-in did not finish: ${esc(err)}</p>` : '';
    if (c.preset) {
      sec.innerHTML = `<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><h2>Sign in to load your Guardians</h2>${note}<p class="mute">You sign in on Bungie.net, so your password never comes here. Nothing about your account is shared.</p><p><button class="b" data-act="presetlogin" style="padding:10px 22px;font-size:15px">Sign in with Bungie</button></p>${PFA && PFA.on ? `<p class="mute" style="font-size:13px;margin-top:14px">Signed in to your Pathfinder account as <b>${esc(pdn())}</b>. Already signed in to Bungie on another device?</p><p><button class="g" data-act="pfapull" title="Bring in the Bungie accounts saved in your Pathfinder account">Get my accounts</button></p>` : ''}</div>`;
      if (gt.acctList) gt.acctList().then((r) => {
        const l = (r && r.list) || []; if (!l.length || !sec.querySelector('.card')) return;
        const box = document.createElement('div'); box.className = 'card'; box.style.cssText = 'max-width:520px;margin:-24px auto 40px;text-align:center';
        box.innerHTML = '<p class="mute">Or switch to an account saved on ' + GT_HERE + ':</p>' + l.map((a) => `<button class="g" data-acsw2="${esc(a.mid)}" style="margin:3px">${esc(a.n)}${a.code ? ' #' + esc(a.code) : ''}</button>`).join('');
        box.onclick = async (e) => { const bt = e.target.closest('[data-acsw2]'); if (!bt) return; try { localStorage.setItem('gt_acct_ns', acctNs(bt.dataset.acsw2, r.prim)); } catch (er) {   } try { afterAcct(await gt.acctSwitch({ mid: bt.dataset.acsw2 })); } catch (er) { alert(clean(er)); } };
        sec.appendChild(box);
      }).catch(() => {});
      return;
    }
    sec.innerHTML = '<div class="card" style="max-width:560px;margin:40px auto"><h2>Bungie app not set up in this copy</h2><p class="mute">This copy of Pathfinder was built without its Bungie app details, so it can\u2019t offer a sign-in. Nothing is wrong with your account.</p><p class="mute">To fix it, run <b>set-bungie-app.bat</b> (in the Pathfinder folder), paste your Bungie app\u2019s API key and client ID, then run <b>update.bat</b> to build and install the new version. Use an app whose OAuth client type is <b>Public</b>, so no secret is ever needed.</p><p><button class="g" data-act="retry">Check again</button></p></div>';
  }
  let qload = false;
  async function quickLoad() {
    if (!D) { load(); return; }
    if (qload) return; qload = true;
    sec.querySelectorAll('.vrf').forEach((b) => b.classList.add('spin')); setNote('Reloading your vault…');
    try {
      D = await fetchD(true); Object.keys(DET).forEach((k) => delete DET[k]); renderGrid(); renderLoTab();
      const age = D.ts ? Math.round((Date.now() - D.ts) / 60000) : 0;
      setNote(age >= 2 ? 'Reloaded, but Bungie is still sending your inventory from about ' + age + ' minutes ago. Changes made in the game or another app show up once Bungie catches up.' : 'Vault reloaded ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.');
    }
    catch (e) { setNote('Could not reload: ' + clean(e)); }
    qload = false; sec.querySelectorAll('.vrf').forEach((b) => b.classList.remove('spin'));
  }
  window.__gtVaultReload = quickLoad;
  document.addEventListener('keydown', (e) => {
    if (keyAct(e) === 'refresh' && !keyEdit && !e.ctrlKey && !e.metaKey && !e.altKey && sec.classList.contains('on') && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) && !e.target.isContentEditable) { e.preventDefault(); quickLoad(); }
  });
  let offT = 0;
  function offline(at, why) {
    if (!D) return;
    D.offline = { at: at || D.cachedAt || Date.now(), maint: MAINT_RE.test(why || '') };
    if (MAINT_RE.test(why || '')) maintShow();
    roLine(); clearTimeout(offT); offT = setTimeout(retryOnline, 120000);
  }
  function roLine() {
    let l = document.getElementById('vro'); const o = D && D.offline;
    if (!o) { if (l) l.remove(); return; }
    const n = document.getElementById('vnote'); if (!n) return;
    if (!l) { l = document.createElement('p'); l.id = 'vro'; l.setAttribute('role', 'status'); n.parentNode.insertBefore(l, n); }
    l.innerHTML = `<b>${o.maint ? 'Bungie is down for maintenance' : navigator.onLine === false ? 'You\'re offline' : 'Bungie is not answering'}</b>, so this is your vault from ${esc(new Date(o.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}. You can look around; moving and equipping come back when ${navigator.onLine === false && !o.maint ? 'you\'re connected again' : 'Bungie does'}. <button type="button" class="g" data-act="retryon">Try again now</button>`;
  }
  async function retryOnline() {
    clearTimeout(offT); if (!D || !D.offline) return;
    const l = document.getElementById('vro'), bt = l && l.querySelector('button'); if (bt) { bt.disabled = true; bt.textContent = 'Checking…'; }
    try { D = await fetchD(true); Object.keys(DET).forEach((k) => delete DET[k]); renderGrid(); renderLoTab(); if (window.__gtl) window.__gtl.reset(); roLine(); setNote('Vault up to date.'); }
    catch (e) { offT = setTimeout(retryOnline, 120000); roLine(); }
  }
  sec.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-act=retryon]')) retryOnline(); });
  window.addEventListener('online', () => { if (D && D.offline) setTimeout(retryOnline, 1500); });
  async function load() {
    let liveP = null;
    const live = () => liveP || (liveP = gt.loadVault());
    if (!D && gt.vaultCached) {
      live().catch(() => {});
      let c = null; try { c = await gt.vaultCached(); } catch (e) { c = null; }
      if (c && Array.isArray(c.items) && c.items.length && !D) {
        D = c; sel = null; shell(); vShown(); setNote('Showing your vault from ' + new Date(c.cachedAt || Date.now()).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '. Updating…');
        try {
          D = reconcile(await live()); Object.keys(DET).forEach((k) => delete DET[k]);
          renderGrid(); renderLoTab(); if (window.__gtl) window.__gtl.reset();
          setNote('Vault up to date.'); setTimeout(() => { const v = document.getElementById('vnote'); if (v && /up to date/.test(gtEn(v))) setNote(''); }, 2500);
        } catch (e) {
          const t = clean(e);
          if (!MAINT_RE.test(t) && /sign-?in|session expired|not signed|authoriz|token/i.test(t)) { D = null; msg(t, true); } else offline(c.cachedAt, t);
        }
        return;
      }
    }
    sec.dataset.busy = 1; LOADT = Date.now(); msg('Loading your vault…');
    clearTimeout(slowT); slowT = setTimeout(() => { if (sec.dataset.busy && LOADT && !sec.querySelector('.vt') && !sec.querySelector('.gtwait')) msg(MSGT || 'Loading your vault…'); }, 15500);
    try { D = reconcile(await live()); sel = null; Object.keys(DET).forEach((k) => delete DET[k]); delete sec.dataset.busy; LOADT = 0; shell(); if (window.__gtl) window.__gtl.reset(); }
    catch (e) { delete sec.dataset.busy; LOADT = 0; msg(clean(e), true); }
  }

  const nz = (v) => String(v == null ? '' : v).toLowerCase().replace(/[^a-z0-9]/g, '');
  const cmpN = (v, op, n) => (op === '>' ? v > n : op === '>=' ? v >= n : op === '<' ? v < n : op === '<=' ? v <= n : op === '!=' ? v !== n : v === n);
  const ELN = { kinetic: 1, arc: 2, solar: 3, void: 4, stasis: 6, strand: 7 };
  const AMMO = { primary: 1, special: 2, heavy: 3 };
  const BRKQ = { barrier: 1, antibarrier: 1, shieldpiercing: 1, overload: 2, disruption: 2, unstoppable: 3, stagger: 3 };
  const TYA = { hc: 'handcannon', auto: 'autorifle', ar: 'autorifle', pulse: 'pulserifle', scout: 'scoutrifle', smg: 'submachinegun', bow: 'combatbow', sniper: 'sniperrifle', fusion: 'fusionrifle', lfr: 'linearfusionrifle', linear: 'linearfusionrifle', gl: 'grenadelauncher', grenade: 'grenadelauncher', rocket: 'rocketlauncher', rl: 'rocketlauncher', mg: 'machinegun', lmg: 'machinegun', trace: 'tracerifle', cloak: 'hunter cloak', mark: 'titanmark', bond: 'warlockbond' };
  const SLOTA = { kinetic: 1498876634, kineticslot: 1498876634, energy: 2465295065, energyslot: 2465295065, power: 953998645, powerslot: 953998645, heavyslot: 953998645, helmet: 3448274439, gauntlets: 3551918588, arms: 3551918588, chest: 14239492, legs: 20886954, leg: 20886954, classitem: 1585787867, class: 1585787867, ghost: 4023194814, sparrow: 2025709351, vehicle: 2025709351, ship: 284967655, emblem: 4274335291, subclass: 3284755031, finisher: 3683254069, emote: 3054419239 };
  const STA = { weapons: 0, weapon: 0, health: 1, hp: 1, class: 2, grenade: 3, super: 4, melee: 5 };
  const inLo = () => {
    const s2 = new Set(); try { Object.values(D.lo || {}).forEach((l) => l.forEach((L) => (L.items || []).forEach((id) => s2.add(id)))); } catch (e) {   }
    try { const ns = localStorage.getItem('gt_acct_ns') || ''; (JSON.parse(localStorage.getItem('gt_dimlo2' + ns)) || []).forEach((l) => (l.it || []).forEach((q) => s2.add(q.id))); } catch (e) {   }
    return s2;
  };
  let LOSET = null, LOSETq = '';
  let QC = { t: 0, tags: {}, notes: {} };
  const qc = () => { const n = Date.now(); if (n - QC.t > 400) QC = { t: n, tags: TAGS(), notes: NOTES() }; return QC; };
  let SX = new WeakMap(); window.addEventListener('gtlang', () => { SX = new WeakMap(); });
  const sx = (x) => {
    let o = SX.get(x); if (o) return o;
    const pn = D.pn || {}, names = [...new Set([...(x.pk || []), ...(x.ap || [])].map((h) => pn[h]).filter(Boolean))];
    o = { w: (gtLh(x.n) + ' ' + gtLh(x.t || '') + ' ' + gtLh(x.orn || '')).toLowerCase(), p: names.map((n) => gtLh(n).toLowerCase()), pz: names.map(nz) };
    SX.set(x, o); return o;
  };
  const isOf = (x, v) => {
    if (v === 'weapon' || v === 'weapons') return WEAPON.has(x.b);
    if (v === 'armor') return ARMOR.has(x.b);
    if (v === 'equipped') return !!x.e;
    if (v === 'unequipped') return !x.e;
    if (v === 'locked') return !!x.lk;
    if (v === 'unlocked') return !x.lk;
    if (v === 'crafted') return !!x.cr;
    if (v === 'masterwork' || v === 'masterworked' || v === 'mw') return !!x.mw;
    if (v === 'deepsight' || v === 'pattern') return !!x.ds;
    if (v === 'adept') return /\((adept|timelost|harrowed)\)/i.test(x.n);
    if (v === 'tagged') return !!qc().tags[x.id];
    if (v === 'untagged') return !qc().tags[x.id];
    if (v === 'hasnotes' || v === 'notes') return !!qc().notes[x.id];
    if (v === 'duplicate' || v === 'dupe' || v === 'dupes') { if (!GRC) return D.items.filter((o) => o.h === x.h).length > 1; if (!GRC.n) { GRC.n = new Map(); D.items.forEach((o) => GRC.n.set(o.h, (GRC.n.get(o.h) || 0) + 1)); } return GRC.n.get(x.h) > 1; }
    if (v === 'vault') return x.loc === 'vault';
    if (v === 'postmaster') return !!x.pm;
    if (v === 'target') return !!(window.__gtt && window.__gtt.hit(x));
    if (v === 'wishlist') return wish(x).v === 1;
    if (v === 'trashlist') return wish(x).v === -1;
    if (v === 'unrated') return unrated(x);
    if (v === 'godroll') return grade(x) === 'S';
    if (v === 'srated') return grade(x) === 'R';
    if (v === 'keeper') return wish(x).v === 1;
    if (v === 'notkeeper') return WEAPON.has(x.b) && x.r === 'Legendary' && !!x.pk && !!WL && (grade(x) === 'C' || grade(x) === 'D');
    if (v === 'inloadout') { if (!LOSET || LOSETq !== q) { LOSET = inLo(); LOSETq = q; } return LOSET.has(x.id); }
    if (v === 'prismatic') return /prismatic/i.test(x.n);
    if (ELN[v]) return x.el === ELN[v] || (x.b === 3284755031 && x.n.toLowerCase().includes(v));
    if (AMMO[v]) return x.am === AMMO[v];
    if (BRKQ[v]) return x.bt === BRKQ[v];
    const ci = CL.findIndex((c) => c.toLowerCase() === v); if (ci >= 0) return x.c === ci;
    if (SLOTA[v] !== undefined && v !== 'class') return x.b === SLOTA[v];
    if (['exotic', 'legendary', 'rare', 'uncommon', 'common'].includes(v)) return String(x.r).toLowerCase() === v;
    const ty = nz(x.t), want = TYA[v] ? nz(TYA[v]) : v;
    return !!ty && (ty === want || (want.length > 3 && ty.endsWith(want)));
  };
  function ok(x, t) {
    let m;
    const u = (v) => v.replace(/^"|"$/g, '');
    if ((m = t.match(/^(is|not):(\w+)$/))) return m[1] === 'not' ? !isOf(x, m[2]) : isOf(x, m[2]);
    if ((m = t.match(/^target:(\w+)$/))) return !!(window.__gtt && window.__gtt.hitBy(x, m[1]));
    if ((m = t.match(/^wishlistnotes:(.+)$/))) return wish(x).notes.some((n) => n.toLowerCase().includes(u(m[1])));
    if ((m = t.match(/^tag:(\w+)$/))) { const tg = qc().tags[x.id] || 'none'; return tg === m[1]; }
    if ((m = t.match(/^element:(\w+)$/))) return isOf(x, m[1]);
    if ((m = t.match(/^ammo:(\w+)$/))) return !!AMMO[m[1]] && x.am === AMMO[m[1]];
    if ((m = t.match(/^breaker:(\w+)$/))) return !!BRKQ[m[1]] && x.bt === BRKQ[m[1]];
    if ((m = t.match(/^(perk|perkname):(.+)$/))) { const w = u(m[2]), wz = nz(w); return sx(x).p.some((n) => n.includes(w)) || (!!wz && sx(x).pz.some((n) => n.includes(wz))); }
    if ((m = t.match(/^exactperk:(.+)$/))) { const wz = nz(u(m[1])); return sx(x).pz.includes(wz); }
    if ((m = t.match(/^name:(.+)$/))) return gtLh(x.n).toLowerCase().includes(u(m[1]));
    if ((m = t.match(/^exactname:(.+)$/))) return nz(x.n) === nz(u(m[1]));
    if ((m = t.match(/^notes?:(.+)$/))) return (qc().notes[x.id] || '').toLowerCase().includes(u(m[1]));
    if ((m = t.match(/^hash:(\d+)$/))) return String(x.h) === m[1];
    if ((m = t.match(/^(?:stat|basestat):(\w+):(>=|<=|!=|[<>=]?)(\d+)$/))) { const i = STA[m[1]] !== undefined ? STA[m[1]] : STN.indexOf(m[1]); if (i < 0 || !x.st) return false; return cmpN(x.st[i], m[2], +m[3]); }
    if ((m = t.match(/^total:(>=|<=|!=|[<>=]?)(\d+)$/))) { if (!x.st) return false; return cmpN(x.st.reduce((a, b) => a + b, 0), m[1], +m[2]); }
    if ((m = t.match(/^customtotal:(>=|<=|!=|[<>=]?)(\d+)$/))) { const v = cTot(x); return v !== null && cmpN(v, m[1], +m[2]); }
    if ((m = t.match(/^energy:(>=|<=|!=|[<>=]?)(\d+)$/))) return !!x.en && cmpN(x.en, m[1], +m[2]);
    if ((m = t.match(/^tier:(>=|<=|!=|[<>=]?)(\d+)$/))) return !!x.gt && cmpN(x.gt, m[1], +m[2]);
    if ((m = t.match(/^slot:(\w+)$/))) return SLOTA[m[1]] !== undefined ? x.b === SLOTA[m[1]] : nz(slotName(x.b)) === m[1];
    if ((m = t.match(/^(?:power|light):(>=|<=|!=|[<>=]?)(\d+)$/))) return cmpN(x.p || 0, m[1], +m[2]);
    if ((m = t.match(/^class:(\w+)$/))) { const i = CL.findIndex((c) => c.toLowerCase() === m[1]); return i >= 0 && x.c === i; }
    const w = u(t); if (!w) return true;
    const o = sx(x); if (o.w.includes(w) || o.p.some((n) => n.includes(w))) return true;
    const wz = nz(w); if (wz.length > 2 && o.pz.some((n) => n.includes(wz))) return true;
    const nt = qc().notes[x.id]; if (nt && nt.toLowerCase().includes(w)) return true;
    const tg = qc().tags[x.id]; return !!tg && tg === w;
  }
  let QP = { q: null, g: [] };
  const qsplit = (q) => {
    const toks = (q.match(/-?[a-z]+:"[^"]*"?|-?"[^"]*"?|\S+/g) || []).filter((t) => t && t !== '-' && !/^-?[^:"]*:[<>=!]*$/.test(t));
    const g2 = [[]]; toks.forEach((t) => { if (t === 'or' || t === '|') g2.push([]); else if (t !== 'and') g2[g2.length - 1].push(t); });
    return g2.filter((l) => l.length);
  };
  const qparts = () => { if (QP.q !== q) QP = { q, g: qsplit(q) }; return QP.g; };
  const one = (x, t) => ((t[0] === '-' && t.length > 1) ? !ok(x, t.slice(1)) : ok(x, t));
  const match0 = (x) => { const G = qparts(); return !G.length || G.some((l) => l.every((t) => one(x, t))); };
  const match = (x) => { if (!q) return true; if (!GRC) return match0(x); let v = GRC.m.get(x); if (v === undefined) GRC.m.set(x, v = match0(x)); return v; };

  const SKEYS = ['is:', 'not:', 'perk:', 'exactperk:', 'name:', 'exactname:', 'notes:', 'tag:', 'element:', 'slot:', 'class:', 'ammo:', 'breaker:', 'power:>=', 'stat:', 'total:>=', 'customtotal:>=', 'energy:>=', 'tier:>=', 'target:', 'wishlistnotes:'];
  const ISV = () => {
    const ty = [...new Set(D.items.filter((x) => (WEAPON.has(x.b) || ARMOR.has(x.b)) && x.t).map((x) => nz(x.t)))];
    return [...new Set(['exotic', 'legendary', 'rare', 'weapon', 'armor', 'equipped', 'unequipped', 'locked', 'unlocked', 'crafted', 'masterwork', 'deepsight', 'adept', 'duplicate', 'wishlist', 'trashlist', 'unrated', 'godroll', 'srated', 'keeper', 'notkeeper', 'tagged', 'untagged', 'hasnotes', 'inloadout', 'vault', 'postmaster', 'target', 'kinetic', 'arc', 'solar', 'void', 'stasis', 'strand', 'prismatic', 'primary', 'special', 'heavy', 'barrier', 'overload', 'unstoppable', 'titan', 'hunter', 'warlock', 'kineticslot', 'energyslot', 'powerslot', 'helmet', 'gauntlets', 'chest', 'legs', 'classitem', 'ghost', 'sparrow', 'ship', 'subclass', ...ty])];
  };
  const SVALS = { tag: () => ['favorite', 'keep', 'infuse', 'junk', 'archive', 'none'], element: () => Object.keys(ELN), slot: () => ['kinetic', 'energy', 'power', 'helmet', 'gauntlets', 'chest', 'legs', 'classitem', 'ghost', 'sparrow', 'ship', 'subclass'], class: () => ['titan', 'hunter', 'warlock'], ammo: () => Object.keys(AMMO), breaker: () => ['barrier', 'overload', 'unstoppable'], stat: () => STN.map((n) => n + ':>='), target: () => [] };
  let SUG = { list: [], i: -1 };
  function sugList(tok) {
    const t = tok.replace(/^-/, ''), neg = tok[0] === '-' ? '-' : '', out = [], add = (v, hint) => { if (out.length < 12 && !out.some((o) => o.v === v)) out.push({ v: neg + v, hint }); };
    const quote = (n) => (/\s/.test(n) ? '"' + n + '"' : n);
    const perks = () => [...new Set(Object.values(D.pn || {}))].filter(Boolean);
    const m = t.match(/^([a-z]+):(.*)$/);
    if (m) {
      const k = m[1], v = m[2].replace(/^"/, '').toLowerCase();
      if (k === 'is' || k === 'not') ISV().filter((o) => o.startsWith(v)).slice(0, 12).forEach((o) => add(k + ':' + o));
      else if (k === 'perk' || k === 'exactperk' || k === 'perkname') { const l = perks().filter((n) => n.toLowerCase().includes(v)).sort((a, b) => (a.toLowerCase().startsWith(v) ? 0 : 1) - (b.toLowerCase().startsWith(v) ? 0 : 1) || a.localeCompare(b)); l.slice(0, 12).forEach((n) => add(k + ':' + quote(n.toLowerCase()), 'perk')); }
      else if (k === 'name' || k === 'exactname') [...new Set(D.items.map((x) => x.n))].filter((n) => n.toLowerCase().includes(v)).slice(0, 12).forEach((n) => add(k + ':' + quote(n.toLowerCase()), 'item'));
      else if (SVALS[k]) SVALS[k]().filter((o) => o.startsWith(v)).forEach((o) => add(k + ':' + o));
      return out;
    }
    if (!t) return out;
    { const M = acMap(), hit = M[nz(t)]; if (hit) add(hit, 'filter'); }
    SKEYS.filter((k) => k.startsWith(t)).forEach((k) => add(k, 'filter'));
    ISV().filter((o) => o.startsWith(t) || (t.length > 2 && o.includes(t))).slice(0, 5).forEach((o) => add('is:' + o));
    if (t.length > 1) {
      perks().filter((n) => n.toLowerCase().includes(t)).sort((a, b) => (a.toLowerCase().startsWith(t) ? 0 : 1) - (b.toLowerCase().startsWith(t) ? 0 : 1)).slice(0, 5).forEach((n) => add('perk:' + quote(n.toLowerCase()), 'perk'));
      [...new Set(D.items.map((x) => x.n))].filter((n) => n.toLowerCase().includes(t)).slice(0, 4).forEach((n) => add('name:' + quote(n.toLowerCase()), 'item'));
    }
    return out;
  }
  let ACM = null, ACMn = 0, LASTAC = null;
  const acMap = () => {
    if (ACM && ACMn === D.items.length) return ACM;
    const m = {}, put = (k, v) => { k = nz(k); if (k && !m[k]) m[k] = v; };
    ['arc', 'solar', 'void', 'stasis', 'strand', 'kinetic', 'prismatic', 'exotic', 'legendary', 'crafted', 'deepsight', 'adept', 'masterwork', 'masterworked', 'locked', 'unlocked', 'equipped', 'wishlist', 'trashlist', 'titan', 'hunter', 'warlock', 'barrier', 'overload', 'unstoppable', 'primary', 'special', 'heavy', 'helmet', 'gauntlets', 'subclass'].forEach((w) => put(w, 'is:' + w));
    [['anti barrier', 'barrier'], ['antibarrier', 'barrier'], ['shield piercing', 'barrier'], ['disruption', 'overload'], ['stagger', 'unstoppable'], ['dupe', 'duplicate'], ['dupes', 'duplicate'], ['duplicates', 'duplicate'], ['duplicate', 'duplicate'], ['class item', 'classitem'], ['chest armor', 'chest'], ['leg armor', 'legs'], ['in loadout', 'inloadout'], ['deep sight', 'deepsight'], ['red border', 'deepsight']].forEach(([k, v]) => put(k, 'is:' + v));
    Object.keys(TYA).forEach((k) => { if (k.length > 1 && !['grenade', 'class', 'mark', 'bond', 'cloak', 'auto', 'pulse', 'scout', 'linear', 'rocket', 'trace', 'fusion', 'sniper', 'bow'].includes(k)) put(k, 'is:' + nz(TYA[k])); });
    [...new Set(D.items.filter((x) => WEAPON.has(x.b) && x.t).map((x) => x.t))].forEach((t) => { put(t, 'is:' + nz(t)); put(t + 's', 'is:' + nz(t)); });
    ['handcannon', 'autorifle', 'pulserifle', 'scoutrifle', 'submachinegun', 'combatbow', 'sniperrifle', 'fusionrifle', 'linearfusionrifle', 'grenadelauncher', 'rocketlauncher', 'machinegun', 'tracerifle', 'sidearm', 'shotgun', 'sword', 'glaive'].forEach((t) => { put(t, 'is:' + t); put(t + 's', 'is:' + t); });
    ACM = m; ACMn = D.items.length; return m;
  };
  function autoFix(inp, e, enter) {
    if (!D || !e || (!enter && (e.inputType !== 'insertText' || e.data !== ' '))) return false;
    const v = enter ? inp.value.replace(/\s+$/, '') + ' ' : inp.value, pos = enter ? v.length : inp.selectionStart; if (pos !== v.length) return false;
    const head = v.slice(0, -1); if ((head.match(/"/g) || []).length % 2) return false;
    const words = head.split(/\s+/), M = acMap();
    for (let n = Math.min(3, words.length); n >= 1; n--) {
      const part = words.slice(-n); if (part.some((w) => !w || /[:"]/.test(w) || (w[0] === '-' && w !== part[0]))) continue;
      const neg = part[0][0] === '-' ? '-' : '', key = nz(part.join(' ').replace(/^-/, '')), to = M[key];
      if (!to) continue;
      const rest = words.slice(0, -n).join(' '), nv = (rest ? rest + ' ' : '') + neg + to + ' ';
      LASTAC = { before: v, after: nv }; inp.value = nv; inp.setSelectionRange(nv.length, nv.length);
      setNote('Searching ' + neg + to + ' (Backspace puts back "' + part.join(' ') + '")');
      return true;
    }
    return false;
  }
  function sugDraw(inp) {
    let box = document.getElementById('vqs');
    const val = inp.value, caret = inp.selectionStart == null ? val.length : inp.selectionStart, before = val.slice(0, caret), mt = before.match(/(-?[a-z]+:"[^"]*|-?"[^"]*|\S*)$/), tok = mt ? mt[0] : '';
    SUG = { list: D ? sugList(tok.toLowerCase()) : [], i: -1, tok, start: caret - tok.length, end: caret };
    if (D && tok && !/[:"]/.test(tok)) {
      const M = acMap(), ws = before.trimEnd().split(/\s+/);
      for (let n = 3; n >= 2; n--) {
        if (ws.length < n) continue; const part = ws.slice(-n); if (part.some((w) => /[:"]/.test(w) || w[0] === '-')) continue;
        const key = nz(part.join(' ')); if (key.length < 4) continue;
        const hits = [...new Set(Object.keys(M).filter((k) => k.startsWith(key)).map((k) => M[k]))].slice(0, 3);
        if (hits.length) { const st0 = before.length - part.join(' ').length; SUG.list = hits.map((v) => ({ v, hint: 'filter', st: st0 })).concat(SUG.list.filter((o) => !hits.includes(o.v))).slice(0, 12); break; }
      }
    }
    if (!SUG.list.length || document.activeElement !== inp) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'vqs'; document.body.appendChild(box); box.addEventListener('pointerdown', (e) => { const r = e.target.closest('[data-qs]'); if (!r) return; e.preventDefault(); sugPick(inp, +r.dataset.qs); }); }
    const r = inp.getBoundingClientRect();
    const bw = Math.min(Math.max(r.width, 280), innerWidth - 16), bl = Math.max(8, Math.min(r.left, innerWidth - bw - 8));
    box.style.cssText = `left:${Math.round(bl)}px;top:${Math.round(r.bottom + 4)}px;width:${Math.round(bw)}px`;
    box.innerHTML = SUG.list.map((o, i) => `<div class="qs${i === SUG.i ? ' on' : ''}" data-qs="${i}"><span>${esc(o.v)}</span>${o.hint ? `<em>${esc(o.hint)}</em>` : ''}</div>`).join('') + '<div class="qsh">Tab or Enter to use &middot; &uarr;&darr; to choose &middot; see ? for every filter</div>';
  }
  function sugPick(inp, i) {
    const o = SUG.list[i]; if (!o) return;
    const v = inp.value, add = o.v + (/[:<>=]$/.test(o.v) ? '' : ' '), st0 = o.st !== undefined ? o.st : SUG.start;
    inp.value = v.slice(0, st0) + add + v.slice(SUG.end).replace(/^\S*/, '');
    const pos = st0 + add.length; inp.setSelectionRange(pos, pos); inp.focus();
    q = inp.value.toLowerCase(); renderGrid(); sugDraw(inp);
  }
  function sugKey(e) {
    const inp = e.target, box = document.getElementById('vqs');
    if (e.key === 'Backspace' && LASTAC && inp.value === LASTAC.after) { e.preventDefault(); const b0 = LASTAC.before.replace(/ $/, ''); LASTAC = null; inp.value = b0; inp.setSelectionRange(b0.length, b0.length); q = b0.toLowerCase(); renderGrid(); sugDraw(inp); setNote(''); return; }
    if (e.key === 'Escape') { if (box) { box.remove(); e.stopPropagation(); } return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (box && SUG.list.length) {
        const flat = (t) => String(t || '').toLowerCase().replace(/^-?[a-z]+:/, '').replace(/["\s]/g, '');
        const tok = flat(SUG.tok), phrase = flat(inp.value.slice(0, SUG.end).split(/\s+/).slice(-3).join(''));
        const i = SUG.i >= 0 ? SUG.i : SUG.list.findIndex((o) => /^-?[a-z]+:/.test(o.v) && (flat(o.v) === tok || (o.st !== undefined && phrase.endsWith(flat(o.v)))));
        if (i >= 0 && !/[:"]/.test(SUG.tok)) sugPick(inp, i); else if (SUG.i >= 0) sugPick(inp, SUG.i); else if (autoFix(inp, e, true)) { q = inp.value.toLowerCase(); renderGrid(); }
      } else if (autoFix(inp, e, true)) { q = inp.value.toLowerCase(); renderGrid(); }
      const bx = document.getElementById('vqs'); if (bx) bx.remove();
      return;
    }
    if (!box || !SUG.list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); SUG.i = (SUG.i + (e.key === 'ArrowDown' ? 1 : -1) + SUG.list.length) % SUG.list.length; box.querySelectorAll('.qs').forEach((n, k) => n.classList.toggle('on', k === SUG.i)); return; }
    if (e.key === 'Tab') { e.preventDefault(); sugPick(inp, SUG.i >= 0 ? SUG.i : 0); }
  }
  const CC = ['#4a5a78', '#5c6b49', '#7a5a3f'];
  const SQ = () => { try { const a = JSON.parse(localStorage.getItem('gt_savedq')); return Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(0, 30) : []; } catch (e) { return []; } };
  const saveSQ = (a) => { try { localStorage.setItem('gt_savedq', JSON.stringify(a.slice(0, 30))); } catch (e) {   } };
  const SQPRE = ['is:duplicate -is:locked', 'is:wishlist -is:locked', 'is:trashlist', 'is:weapon is:crafted', 'is:armor total:>=65', 'tag:junk'];
  function savqMenu(t) {
    const old = document.getElementById('chpop'); if (old) { const same = old.dataset.c === 'savq'; old.remove(); if (same) return; }
    const r = t.getBoundingClientRect(), m = document.createElement('div'); m.id = 'chpop'; m.dataset.c = 'savq'; m.className = 'sqm';
    m.style.cssText = 'position:fixed;z-index:60;top:' + (r.bottom + 2) + 'px;left:' + Math.max(8, r.right - 300) + 'px';
    const cur = (g('vq') && g('vq').value.trim()) || '', list = SQ(), has = cur && list.includes(cur);
    m.innerHTML = (cur ? `<button data-sq="${has ? 'del' : 'add'}" data-v="${esc(cur)}">${has ? '&#9734; Remove' : '&#9733; Save'} "${esc(cur.length > 34 ? cur.slice(0, 33) + '…' : cur)}"</button>` : '<div class="sqh">Type a search, then save it here.</div>')
      + (list.length ? '<div class="sqh">Saved</div>' + list.map((v) => `<div class="sqr"><button data-sq="go" data-v="${esc(v)}">${esc(v)}</button><b data-sq="del" data-v="${esc(v)}" title="Remove">&times;</b></div>`).join('') : '')
      + '<div class="sqh">Ideas</div>' + SQPRE.filter((v) => !list.includes(v)).map((v) => `<div class="sqr"><button data-sq="go" data-v="${esc(v)}">${esc(v)}</button></div>`).join('');
    m.onclick = (e) => {
      const b = e.target.closest('[data-sq]'); if (!b) return; e.stopPropagation();
      const v = b.dataset.v, a = b.dataset.sq;
      if (a === 'go') { const i = g('vq'); if (i) i.value = v; q = v.toLowerCase(); renderGrid(); m.remove(); return; }
      let l = SQ().filter((x) => x !== v); if (a === 'add') l = [v, ...l]; saveSQ(l); m.remove(); savqMenu(t);
    };
    document.body.appendChild(m);
  }
  let FARM = { on: false };
  if (gt && gt.farmGet) { gt.farmGet().then((m) => { FARM = m || FARM; const b = document.querySelector('.vbar [data-act=farm]'); if (b) b.classList.toggle('on', !!FARM.on); }).catch(() => {}); }
  if (gt && gt.onFarm) gt.onFarm((m) => { const was = FARM.on; FARM = m || FARM; if (was !== !!FARM.on) { const b = document.querySelector('.vbar [data-act=farm]'); if (b) b.classList.toggle('on', !!FARM.on); } });
  const tot = (o) => (o.st ? o.st.reduce((a, b) => a + b, 0) : 0);
  let JLK = false; const JGV = { S: 5, R: 4, A: 3, '?': 2, C: 1, D: 0 };
  function junkScan() {
    const T = TAGS(), N = NOTES(), LO = inLo(), pn = (D && D.pn) || {}, out = [], kept = { lo: 0, lk: 0, tag: 0, other: 0 }, gone = new Map(), held = new Set()  , M = new Map();
    const info = (x) => { let o = M.get(x.id); if (o) return o; const wp = WEAPON.has(x.b); o = { gr: wp && x.pk && x.r === 'Legendary' ? (WL ? grade(x) : '?') : '', pi: wp && popOn() ? popInfo(x) : null, cols: Array.isArray(x.pc) ? x.pc.map((c) => new Set(c.map((h) => popN(pn[h] || h)))) : null, oo: new Set((x.oo || []).map((h) => popN(pn[h] || h))), sb: (x.op && x.op.sb) || x.st || null, tu: new Set(((x.op && x.op.tu) || []).filter((q) => q[1]).map((q) => q[0])), sp: (x.ap || []).map((h) => pn[h] || '').filter((n) => /^Spirit of/.test(n)).sort().join('|') }; M.set(x.id, o); return o; };
    const why = (x) => (x.e ? 'other' : LO.has(x.id) ? 'lo' : ['favorite', 'keep', 'archive'].includes(T[x.id]) ? 'tag' : N[x.id] || x.cr || x.ds ? 'other' : x.lk && !JLK ? 'lk' : '');
    const gear = D.items.filter((o) => (WEAPON.has(o.b) || ARMOR.has(o.b)) && !o.pm && !o.ro && T[o.id] !== 'junk'), P = new Map(gear.map((x) => [x.id, why(x)])), free = (x) => !P.get(x.id);
    P.forEach((v) => { if (v) kept[v]++; });
    const sub = (a, b) => { for (const v of a) if (!b.has(v)) return false; return true; }, tr = (x) => x.gt || 0;
    const add = (k, x, y, w, more) => { gone.set(x.id, y ? y.id : ''); if (y) held.add(y.id); out.push({ k, x, y, why: w + (k === 'weak' && y && tr(x) > tr(y) ? ` But this one is a higher tier (${tr(x)}, not ${tr(y)}).` : ''), ...(more || {}) }); };
    const sum = (x) => (info(x).sb || []).reduce((a, b) => a + b, 0), leq = (x, y) => { const a = info(x).sb, b = info(y).sb; return !!a && !!b && a.every((v, n) => v <= b[n]); };
    const group = (l, f) => { const m = new Map(); l.forEach((x) => { const k = f(x); if (k) { const a = m.get(k); if (a) a.push(x); else m.set(k, [x]); } }); return [...m.values()]; };
    const rank = (x) => [free(x) ? 0 : 1, JGV[info(x).gr] || 0, info(x).pi ? info(x).pi.have : 0, tr(x), sum(x), x.lk ? 1 : 0, x.mw ? 1 : 0, x.p || 0];
    const byRank = (a, b) => { const p = rank(a), q2 = rank(b); for (let n = 0; n < p.length; n++) if (p[n] !== q2[n]) return p[n] - q2[n]; return 0; };
    const wg = group(gear.filter((x) => WEAPON.has(x.b)), (x) => x.h).map((l) => l.sort(byRank));
    const covers = (y, x) => { const a = info(x), b = info(y); return a.cols && b.cols && a.cols.length === b.cols.length && tr(y) >= tr(x) && a.cols.every((c, n) => sub(c, b.cols[n])) && sub(a.oo, b.oo); };
    wg.forEach((l) => l.forEach((x) => { if (!free(x)) return; const y = l.find((o) => o !== x && !gone.has(o.id) && covers(o, x)); if (y) add('safe', x, y, 'Your other copy has every perk this one has.'); }));
    const good = (x) => { const o = info(x); return ['S', 'R', 'A'].includes(o.gr) || (o.pi && o.pi.have === 2); };
    wg.forEach((l) => l.forEach((x) => {
      if (!free(x) || gone.has(x.id) || held.has(x.id)) return; const a = info(x), alive = l.filter((o) => o !== x && !gone.has(o.id)).reverse();
      if (x.r === 'Exotic') { const y = alive.find((o) => (o.ep || []).length && sub(new Set(x.ep || []), new Set(o.ep))); if (y) add('weak', x, y, 'You have another one with the same perks.'); return; }
      if (!a.cols) return;
      const y0 = alive.find((o) => { const b = info(o); return b.cols && b.cols.length === a.cols.length && tr(o) >= tr(x) && a.cols.slice(-2).every((c, n) => sub(c, b.cols.slice(-2)[n])); });
      if (y0) { add('weak', x, y0, 'Same two main perks. Only the smaller parts are different.'); return; }
      if (good(x)) return;
      const y = alive.find((o) => { const b = info(o); if (!b.cols) return false; const p = JGV[a.gr], q2 = JGV[b.gr]; return (q2 > p && ['S', 'R', 'A'].includes(b.gr)) || (b.pi && a.pi && b.pi.have > a.pi.have && q2 >= p); });
      if (y) { const b = info(y); add('weak', x, y, b.gr === 'S' ? 'Your other copy is a god roll.' : ['R', 'A'].includes(b.gr) && !['R', 'A'].includes(a.gr) ? 'Your other copy is a roll from your wish lists. This one is not.' : `Your other copy has ${b.pi.have} of the 2 perks most people run. This one has ${a.pi.have}.`); return; }
      if (a.gr === 'D') add('look', x, null, 'Your wish lists call this a trash roll.');
      else if (a.gr === 'C') add('look', x, null, a.pi ? `Not a roll from your lists, and it has ${a.pi.have} of the 2 perks most people run.` : 'Your lists rate this gun, and this is not one of their rolls.');
    }));
    const arm = gear.filter((x) => ARMOR.has(x.b) && x.st), okA = (y, x) => y !== x && !gone.has(y.id) && tr(y) >= tr(x) && info(y).sp === info(x).sp && leq(x, y);
    group(arm, (x) => x.n + '|' + x.b + '|' + x.c + '|' + x.r).forEach((l) => { l.sort(byRank); ['safe', 'weak'].forEach((k) => l.forEach((x) => {
      if (!free(x) || gone.has(x.id) || (k === 'weak' && held.has(x.id))) return; const y = l.find((o) => okA(o, x) && (k === 'weak' || sub(info(x).tu, info(o).tu))); if (!y) return;
      add(k, x, y, k === 'safe' ? (sum(x) === sum(y) ? 'You have the exact same piece twice.' : 'The same piece, and your other one is as good or better on every stat.') : 'The same piece with stats as good or better, but it can be tuned for a different stat.');
    })); });
    group(arm.filter((x) => x.r !== 'Exotic'), (x) => x.b + '|' + x.c).forEach((l) => { l.sort(byRank); const best = l.reduce((a, b) => (sum(b) > sum(a) ? b : a), l[0]); l.forEach((x) => {
      if (!free(x) || gone.has(x.id) || held.has(x.id)) return; const y = l.find((o) => okA(o, x) && (sum(o) > sum(x) || o.r === x.r));
      if (y) add('look', x, y, x.r === 'Legendary' ? 'Another piece beats it on every stat, but it is from a different set, so the set bonus is different.' : 'Another piece beats it on every stat.');
      else if (sum(x) <= sum(best) - 20) add('look', x, best, `Stats add up to ${sum(x)}. Your best for this slot is ${sum(best)}.`);
    }); });
    const top = Math.max(0, ...gear.map((o) => o.p || 0));
    gear.forEach((x) => { if (free(x) && !gone.has(x.id) && !held.has(x.id) && x.r !== 'Exotic' && !good(x) && (x.p || 0) && x.p <= top - 100) add('look', x, null, `Power ${x.p}. Your best gear is ${top}.`); });
    const at = new Map(out.map((o) => [o.x.id, o])); out.forEach((o) => { let n = 0; while (o.y && gone.has(o.y.id) && n++ < 20) { const z = at.get(o.y.id); if (!z || !z.y || z.k !== 'safe') break; o.y = z.y; } });
    const lost = (o) => { const a = info(o.x), b = o.y && info(o.y); return { gr: a.gr, pi: a.pi, sb: a.sb, yb: b && b.sb, only: a.cols ? a.cols.map((c) => (b && b.cols && o.x.h === o.y.h ? new Set([...c].filter((v) => !b.cols.some((q2) => q2.has(v)))) : new Set())) : [] }; };
    out.forEach((o) => Object.assign(o, lost(o)));
    out.sort((a, b) => (a.x.n < b.x.n ? -1 : a.x.n > b.x.n ? 1 : 0));
    return { out, kept };
  }
  const JTABS = [['safe', 'Safe to dismantle', 'You lose nothing: another copy you are keeping has everything these have.'], ['weak', 'Weaker copies', 'You own a better copy of each of these. The gold perks are the ones you would lose, so check them first.'], ['look', 'Worth a look', 'Gear that looks weak, but you do not own a better version of the same item. Nothing is ticked, you decide.'], ['tagged', 'Tagged junk', 'Everything you tagged Junk. Bring it to a character, then dismantle it in game.']];
  let JTAB = 'safe', JKIND = 'all', JMAX = 60, JUNDO = null, JPT = 0; const JSEL = new Set();
  function junkOpen(keepSel) {
    if (!D) return;
    let m = g('junkm'); const had = !!m, st = m ? m.querySelector('.jkl') : null, scroll = st ? st.scrollTop : 0; if (m) m.remove();
    const { out: all, kept } = junkScan(), T = TAGS(), pn = D.pn || {};
    const tagged = D.items.filter((o) => T[o.id] === 'junk' && !o.pm).map((x) => ({ x, k: 'tagged', why: x.e ? 'Equipped, so it stays where it is.' : x.lk ? 'Locked: unlock it in game before you dismantle it.' : '' }));
    const kind = (o) => JKIND === 'all' || (JKIND === 'w') === WEAPON.has(o.x.b), lists = { tagged: tagged.filter(kind) }; ['safe', 'weak', 'look'].forEach((k) => { lists[k] = all.filter((o) => o.k === k && kind(o)); });
    if (!keepSel) { JSEL.clear(); JMAX = 60; if (JTAB === 'safe') lists.safe.forEach((o) => JSEL.add(o.x.id)); }
    const list = lists[JTAB] || [], ids = new Set(list.map((o) => o.x.id)); [...JSEL].forEach((id) => { if (!ids.has(id)) JSEL.delete(id); });
    const vc = D.items.filter((o) => o.loc === 'vault').length, plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
    m = document.createElement('div'); m.id = 'junkm'; m.className = 'jcl' + (had ? ' noan' : '');
    const whereTxt = (o) => { if (o.loc === 'vault') return 'Vault'; const c = D.chars.find((k) => k.id === o.loc); return c ? CL[c.cls] || 'Guardian' : ''; };
    const tabInfo = JTABS.find((t) => t[0] === JTAB) || JTABS[0], STS = ['Weapons', 'Health', 'Class', 'Grenade', 'Super', 'Melee'];
    const perks = (x, only) => { if (!Array.isArray(x.pc)) return ''; const n0 = Math.max(0, x.pc.length - 2), small = only ? x.pc.slice(0, n0).flatMap((c, n) => c.filter((h) => only[n] && only[n].has(popN(pn[h]))).map((h) => pn[h])) : []; const chip = (h, hot) => `<i${hot ? ' class="hot" title="Your other copy does not have this"' : ''}>${esc(pn[h] || '')}</i>`; return `<div class="jcp">${x.pc.slice(n0).map((c, n) => `<span>${c.filter((h, i) => c.findIndex((v) => popN(pn[v] || v) === popN(pn[h] || h)) === i).map((h) => chip(h, only && only[n0 + n] && only[n0 + n].has(popN(pn[h])))).join('')}</span>`).join('')}</div>${small.length ? `<small class="jcs">Also only on this one: ${esc([...new Set(small)].join(', '))}</small>` : ''}`; };
    const stats = (a, b) => (a ? `<div class="jcst">${a.map((v, n) => (v || (b && b[n]) ? `<span class="${b ? (v < b[n] ? 'lo' : v > b[n] ? 'hi' : '') : ''}"><em>${STS[n]}</em>${v}</span>` : '')).join('')}</div>` : '');
    const item = (x, lbl, body, cls) => `<div class="jci ${cls}" data-jid="${esc(x.id)}" title="Show it in your inventory">${tile(x).replace(' draggable="true"', '')}<div><b>${lbl ? `<u>${lbl}</u> ` : ''}${esc(x.n)}</b><small>${esc([whereTxt(x), x.gt ? 'Tier ' + x.gt : '', x.lk ? 'Locked' : ''].filter(Boolean).join(' · '))}</small>${body}</div></div>`;
    const row = (o) => { const wp = WEAPON.has(o.x.b), on = JSEL.has(o.x.id), cmp = o.k !== 'tagged'; return `<div class="jcr${on ? ' sel' : ''}${o.y ? ' two' : ''}"><label><input type="checkbox" data-jc="${esc(o.x.id)}"${on ? ' checked' : ''} aria-label="Select ${esc(o.x.n)}"></label>${o.why ? `<p>${esc(o.why)}</p>` : ''}${item(o.x, '', cmp ? (wp ? perks(o.x, o.y && o.k !== 'safe' ? o.only : null) : stats(o.sb, o.yb)) : '', 'out')}${o.y ? item(o.y, 'Keep', wp ? perks(o.y) : stats(o.yb, o.sb), 'keep') : ''}</div>`; };
    const nFree = (c) => { const n = {}; D.items.forEach((o) => { if (o.loc === c.id && !o.e && !o.pm) n[o.b] = (n[o.b] || 0) + 1; }); return (b) => 9 - (n[b] || 0); };
    const chars = D.chars.filter((c) => CL[c.cls]);
    const acts = () => { const n = JSEL.size, d = n ? '' : ' disabled'; return JTAB === 'tagged'
      ? chars.map((c, i) => `<button class="${i ? 'g' : 'b'}" data-jk="to" data-c="${esc(c.id)}"${d}>Bring to ${esc(CL[c.cls])}</button>`).join('') + `<button class="g" data-jk="untag"${d}>Remove the tag</button><button class="g" data-jk="show">Show in the vault</button>`
      : `<button class="b" data-jk="tag"${d}>Tag ${n ? n + ' ' : ''}as junk</button><button class="g" data-jk="keep"${d} title="Tags them Keep, so they are never suggested again">Keep, stop suggesting</button>`; };
    const nSafe = lists.safe.length, saved = [kept.lo && plural(kept.lo, 'item') + ' in loadouts', kept.lk && kept.lk + ' locked', kept.tag && kept.tag + ' you tagged'].filter(Boolean);
    const pct = (n) => Math.min(100, n / VCAP * 100).toFixed(2) + '%', inV = list.filter((o) => o.x.loc === 'vault').length;
    m.innerHTML = `<div class="jk" role="dialog" aria-label="Vault cleanup"><div class="jkh"><b>Vault cleanup</b><button class="g" data-jk="x" title="Close" aria-label="Close">&#10005;</button></div>
<div class="jcm"><span><b>${vc.toLocaleString()}</b> of ${VCAP.toLocaleString()} spaces used</span><div><i style="width:${pct(vc - inV)}"></i><i class="fr" style="width:${pct(inV)}"></i></div><span>${inV ? `This list would free <b>${inV}</b>` : `<b>${(VCAP - vc).toLocaleString()}</b> free`}</span></div>
<div class="jkt" role="tablist">${JTABS.map(([k, lbl]) => `<button role="tab" aria-selected="${k === JTAB}" data-jt="${k}" class="${k === JTAB ? 'on' : ''}">${esc(lbl)}<i>${lists[k].length}</i></button>`).join('')}</div>
<p class="jkd">${esc(tabInfo[2])}</p>
<div class="jks"><label><input type="checkbox" data-jk="all"> <span></span></label><div class="jcf">${[['all', 'All'], ['w', 'Weapons'], ['a', 'Armor']].map(([k, l]) => `<button data-jf="${k}" class="${JKIND === k ? 'on' : ''}" aria-pressed="${JKIND === k}">${l}</button>`).join('')}</div>${JTAB === 'tagged' ? '' : `<label class="jcq" title="Locked gear is left alone unless you turn this on"><input type="checkbox" data-jk="lk"${JLK ? ' checked' : ''}> Include locked</label>`}</div>
${list.length ? `<div class="jkl${JTAB === 'tagged' ? ' tg' : ''}">${list.slice(0, JMAX).map(row).join('')}${list.length > JMAX ? `<button class="g jcmore" data-jk="more">Show ${Math.min(60, list.length - JMAX)} more</button>` : ''}</div>` : `<div class="jkl"><div class="jke"><b>${JTAB === 'tagged' ? 'Nothing is tagged junk.' : JTAB === 'safe' ? 'No true doubles.' : 'Nothing here.'}</b><span>${JTAB === 'safe' && lists.weak.length ? 'Check Weaker copies next.' : JTAB === 'tagged' ? 'Tag something from the other lists and it shows up here.' : 'You are all caught up.'}</span></div></div>`}
<div class="jkb"><div></div>${JUNDO ? `<button class="g" data-jk="undo">Undo: ${esc(JUNDO.n)}</button>` : ''}</div>
${JTAB !== 'tagged' && saved.length ? `<small class="jcn">Left alone: ${esc(saved.join(', '))}. Pathfinder can't dismantle anything, only you can, in game.</small>` : `<small class="jcn">Pathfinder can't dismantle anything, only you can, in game.</small>`}</div>`;
    const bar = () => { const n = JSEL.size, a = m.querySelector('[data-jk=all]'); m.querySelector('.jkb>div').innerHTML = acts(); a.checked = !!n && n === list.length; a.indeterminate = !!n && n < list.length; a.disabled = !list.length; a.nextElementSibling.textContent = n ? n + ' selected' : 'Select all'; }; bar();
    const after = (msg) => { renderGrid(); junkOpen(true); if (msg) setNote(msg); };
    const setTags = (its, v, name) => { const o = TAGS(), was = its.map((x) => [x.id, o[x.id]]); its.forEach((x) => { if (v) o[x.id] = v; else delete o[x.id]; }); saveTAGS(o); JSEL.clear(); JUNDO = { n: name, was }; };
    m.onclick = (e) => {
      if (e.target === m) { junkShut(); return; }
      const tb = e.target.closest('[data-jt]'); if (tb) { JTAB = tb.dataset.jt; junkOpen(); return; }
      const fb = e.target.closest('[data-jf]'); if (fb) { JKIND = fb.dataset.jf; junkOpen(); return; }
      const cb = e.target.closest('[data-jc]'); if (cb) { if (cb.checked) JSEL.add(cb.dataset.jc); else JSEL.delete(cb.dataset.jc); cb.closest('.jcr').classList.toggle('sel', cb.checked); bar(); return; }
      const b = e.target.closest('[data-jk]'), r = e.target.closest('[data-jid]');
      if (r && !b) { e.stopPropagation(); junkShut(); goItem(r.dataset.jid); return; }
      if (!b || b.disabled) return;
      const k = b.dataset.jk;
      if (k === 'x') { junkShut(); return; }
      if (k === 'more') { JMAX += 60; junkOpen(true); return; }
      if (k === 'lk') { JLK = b.checked; junkOpen(); return; }
      if (k === 'all') { if (b.checked) list.forEach((o) => JSEL.add(o.x.id)); else JSEL.clear(); m.querySelectorAll('[data-jc]').forEach((c) => { c.checked = b.checked; c.closest('.jcr').classList.toggle('sel', b.checked); }); bar(); return; }
      if (k === 'show') { junkShut(); const i = g('vq'); if (i) i.value = 'tag:junk'; q = 'tag:junk'; renderGrid(); return; }
      if (k === 'undo') { const u = JUNDO, o = TAGS(); JUNDO = null; u.was.forEach(([id, t]) => { if (t) o[id] = t; else delete o[id]; }); saveTAGS(o); after('Undone.'); return; }
      const its = list.filter((o) => JSEL.has(o.x.id)).map((o) => o.x); if (!its.length) return;
      if (k === 'tag') { setTags(its, 'junk', plural(its.length, 'junk tag')); after(plural(its.length, 'item') + ' tagged junk.'); }
      else if (k === 'keep') { setTags(its, 'keep', plural(its.length, 'keep tag')); after(plural(its.length, 'item') + ' tagged Keep: they will not be suggested again.'); }
      else if (k === 'untag') { setTags(its, '', plural(its.length, 'removed tag')); after('Junk tag removed from ' + plural(its.length, 'item') + '.'); }
      else if (k === 'to') {
        const c = D.chars.find((q2) => q2.id === b.dataset.c), room = nFree(c), used = {}, fits = (x) => !ARMOR.has(x.b) || x.c === 3 || x.c === undefined || x.c === c.cls, mv = its.filter((x) => { if (x.e || !fits(x) || x.loc === c.id || (used[x.b] || 0) >= room(x.b)) return false; used[x.b] = (used[x.b] || 0) + 1; return true; }), who = CL[c.cls] || 'your character', left = its.filter((x) => x.loc !== c.id && !x.e && fits(x)).length - mv.length, oc = its.filter((x) => !x.e && x.loc !== c.id && !fits(x)).length;
        if (!mv.length) { setNote(left ? 'No free spaces on ' + who + ' for these. Dismantle or move something first.' : oc ? 'That is armor for another class. Bring it to that class instead.' : 'Those are already on ' + who + '.'); return; }
        const sn = mv.map((x) => [slim(x), x.loc]); JSEL.clear();
        act('bring ' + plural(mv.length, 'junk item') + ' to ' + who, () => mv.forEach((x) => { x.loc = c.id; }), () => pmap(sn, ([it, from]) => gt.move({ item: it, from, to: c.id })), true);
        after('Bringing ' + plural(mv.length, 'item') + ' to ' + who + (left ? '. ' + left + ' did not fit, so do them next.' : '.') + (oc ? ' ' + plural(oc, 'armor piece') + ' for another class stayed put.' : ''));
      }
    };
    document.body.appendChild(m);
    const nl = m.querySelector('.jkl'); if (nl && keepSel) nl.scrollTop = scroll;
    if (popOn()) { const want = [...new Set(D.items.filter((x) => WEAPON.has(x.b) && x.r === 'Legendary' && x.pc && !x.pm).map((x) => x.h))].filter((h) => !GPOP[h]); if (want.length) { let left = want.length; const again = () => { JPT = 0; const n = g('junkm'); if (n && n.classList.contains('jcl')) junkOpen(JTAB !== 'safe' || JSEL.size > 0); }; want.forEach((h) => popGet(h).then(() => { if (!--left) { clearTimeout(JPT); again(); } else if (!JPT) JPT = setTimeout(again, 1500); })); } }
  }
  function junkShut() { const m = g('junkm'); if (m) m.remove(); JUNDO = null; clearTimeout(JPT); JPT = 0; }
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; const m = g('junkm'); if (m && m.classList.contains('jcl')) { e.stopPropagation(); junkShut(); } }, true);

  let GTAB = 'S';
  const GTABS = [['S', 'God rolls', 'The best of the best: the perk in every column of this copy (barrel, magazine, both traits, and the origin trait when it matters) is the top pick for an S tier weapon. Keep these.'], ['R', 'S rated', 'S tier weapons that are not a god roll as they are: some columns do not have the top perk in. Worth keeping; the God roll view says which.'], ['A', 'Keepers', 'Rolls on your wish lists (thumbs up). Keep these.'], ['CD', 'Not keepers', 'Your lists rate these weapons and this copy is not one of their rolls (or is a trash roll). Safe to dismantle unless you use it.'], ['?', 'Not yet rated', 'No wish list mentions these weapons yet, so keep them until you check them.']];
  const GCOL = { S: '#e8b84a', R: '#c58cff', A: '#4caf50', C: '#8b8f97', D: '#d9534f', '?': '#ffd27a' };
  const grfClose = () => { const m = g('junkm'); if (m) m.remove(); };
  const grfToggle = () => { const m = g('junkm'); if (m && m.classList.contains('grf')) { m.remove(); return; } if (sel) { sel = null; renderPop(); } grfOpen(); };
  function grfOpen() { grfRender(null); }
  let GPQ = '', GPS = 'name';
  const GNAME = { S: 'God roll', R: 'S rated', A: 'Keeper', C: 'Not a keeper', D: 'Trash roll', '?': 'Not rated yet' };
  const GPOP = {}; let gpBusy = 0; const gpQ = [];
  const popN = (n) => String(n || '').toLowerCase().replace(/^enhanced\s+|\s+enhanced$/g, '').trim();
  const popOn = () => SET.commrate !== false && !!(window.gt && gt.fdPop);
  function popGet(h) {
    const c = GPOP[h]; if (c && (c.p || c.r || Date.now() - c.at < 60e3)) return c.p || Promise.resolve(c.r);
    const o = (GPOP[h] = { at: Date.now(), r: null });
    o.p = new Promise((res) => { gpQ.push([h, res]); popPump(); }).then((r) => { o.p = null; o.at = Date.now(); o.r = r && r.on ? r : null; o.done = 1; return o.r; });
    return o.p;
  }
  function popPump() { while (gpBusy < 5 && gpQ.length) { const [h, res] = gpQ.shift(); gpBusy++; gt.fdPop({ h }).then(res, () => res(null)).then(() => { gpBusy--; popPump(); }); } }
  function popInfo(x) {
    const c = GPOP[x.h]; let r = c && c.r, md = ''; if (!r) return null;
    const m = grMode(), q0 = m !== 'all' && r.by && r.by[m]; if (q0 && q0.t >= 30) { r = q0; md = m === 'pvp' ? 'PvP' : 'PvE'; }
    if (r.t < 30) return null;
    const top = r.cols.filter((q) => /trait/i.test(q.l) && !/origin/i.test(q.l) && q.pop.length).slice(-2).map((q) => q.pop[0]);
    if (top.length < 2) return null;
    const pn = (D && D.pn) || {}, mine = new Set((x.pk || []).map((h) => popN(pn[h])));
    return { md, t: r.t, pct: r.pct || {}, top: top.map((q) => ({ n: q.n, pct: q.pct, have: mine.has(popN(q.n)) })), have: top.filter((q) => mine.has(popN(q.n))).length };
  }
  function grPage(host) {
    if (!D) { host.innerHTML = '<div class="gpg"><div class="gph"><div><h2>God rolls</h2><p>Sign in on the Inventory tab first.</p></div></div></div>'; return; }
    if (!WL && !popOn()) { host.innerHTML = '<div class="gpg"><div class="gph"><div><h2>God rolls</h2><p>Add a wish list first (Settings &gt; Wish lists). Every weapon you own is then graded against it.</p></div></div></div>'; return; }
    const ws = D.items.filter((x) => WEAPON.has(x.b) && x.r === 'Legendary' && x.pk && !x.pm);
    const by = { S: [], R: [], A: [], CD: [], '?': [] };
    ws.forEach((x) => { const gr = WL ? grade(x) : '?'; (by[gr === 'C' || gr === 'D' ? 'CD' : gr]).push({ x, gr }); });
    if (!GTABS.some((t) => t[0] === GTAB)) GTAB = 'S';
    if (!WL) GTAB = '?';
    const T = TAGS(), info = GTABS.find((t) => t[0] === GTAB), q = GPQ.trim().toLowerCase();
    const whereTxt = (o) => { if (o.loc === 'vault') return 'Vault'; const c = D.chars.find((k) => k.id === o.loc); return c ? CL[c.cls] || 'Guardian' : ''; };
    let list = (by[GTAB] || []).filter((o) => !q || gtLh(String(o.x.n)).toLowerCase().includes(q) || gtLh(String(o.x.t || '')).toLowerCase().includes(q));
    list = list.slice().sort((a, b2) => (GPS === 'power' ? (b2.x.p || 0) - (a.x.p || 0) : GPS === 'type' ? String(a.x.t).localeCompare(b2.x.t) || String(a.x.n).localeCompare(b2.x.n) : String(a.x.n).localeCompare(b2.x.n) || (b2.x.p || 0) - (a.x.p || 0)));
    const junkable = (by[GTAB] || []).filter((o) => !['favorite', 'keep', 'junk'].includes(T[o.x.id]) && !o.x.e);
    const card = (o) => {
      const x = o.x, w = wish(x), want = new Set([...(w.perks || [])].filter((p2) => typeof p2 === 'string').map((p2) => p2.toLowerCase()));
      const el = ELEM[x.el], ep = Array.isArray(x.ep) ? x.ep : [];
      const pn = (D && D.pn) || {}, wh = w.perks || new Set(), row = (hh) => { const n = pn[hh] || ''; return { n, want: wh.has(hh) || want.has(n.toLowerCase()) }; };
      let rows;
      if (Array.isArray(x.pc) && x.pc.length) {
        const base = [ep.length ? { n: ep[0], want: false } : null, ...x.pc.slice(0, 2).map((c) => row(c[0]))].filter((r) => r && r.n);
        const tr = [...x.pc.slice(2).map((c) => row(c[0])), ...(x.og ? [{ ...row(x.og), og: 1 }] : [])].filter((r) => r.n);
        rows = [...base.map((r) => ({ ...r, i: 0 })), ...tr.map((r) => ({ ...r, i: 3 }))];
      } else rows = ep.map((n, i) => ({ n, i, want: want.has(String(n).toLowerCase()) }));
      const pi = popOn() ? popInfo(x) : null, pc = GPOP[x.h];
      const perkRow = (r) => { const u = pi && !r.og ? pi.pct[popN(r.n)] : 0; return `<li class="${r.want ? 'want' : ''}"><i aria-hidden="true">${r.want ? '&#10003;' : ''}</i><span>${esc(r.n)}</span>${r.want || u ? `<em>${[r.want ? 'wish list' : '', u ? `<u title="${u}% of the ${pi.t.toLocaleString()} copies players ${pi.md ? 'used in ' + pi.md : 'had equipped'}">${u}% run it</u>` : ''].filter(Boolean).join(' &middot; ')}</em>` : ''}</li>`; };
      const popH = !popOn() ? '' : pi ? `<p class="gppop h${pi.have}"><small>Most people run${pi.md ? ' in ' + pi.md : ''}</small><span>${pi.top.map((q) => `<b class="${q.have ? 'have' : ''}">${q.have ? '&#10003; ' : ''}${esc(q.n)} <i>${q.pct}%</i></b>`).join('')}</span></p>`
        : `<p class="gppop"><small>Most people run</small><span>${!pc || !pc.done ? 'Checking&hellip;' : pc.r ? 'Too few copies seen to say' : 'Could not load this right now'}</span></p>`;
      const traits = rows.filter((r) => r.i >= 3), base = rows.filter((r) => r.i < 3);
      const note = (w.notes && w.notes[0]) || (o.gr === '?' ? (pi ? 'The experts have not rated this weapon yet. ' + (pi.have === 2 ? 'This copy has both of the perks most people run, so keep it.' : pi.have === 1 ? 'This copy has one of the two perks most people run.' : 'This copy has neither of the perks most people run.') : 'No wish list has this weapon yet. Keep it until one does.') : o.gr === 'C' ? (pi && pi.have === 2 ? 'Not one of your lists\' rolls, but it has both of the perks most people run. Look before you dismantle it.' : 'Your lists rate this weapon; this copy is not one of their rolls.') : o.gr === 'D' ? 'Your wish list marks this roll as trash.' : '');
      const tg = T[x.id];
      return `<div class="gpc g-${o.gr === '?' ? 'q' : o.gr}" data-jid="${esc(x.id)}" role="button" tabindex="0" aria-label="${esc(x.n)}: ${esc(GNAME[o.gr])}">
        <div class="gpt">${tile(x)}<div class="gpn"><b>${esc(x.n)}</b><small>${esc(x.t || 'Weapon')}${el ? ` &middot; <span style="color:${el[1]}">${el[0]}</span>` : ''} &middot; ${esc(whereTxt(x))}${x.e ? ' (equipped)' : ''}</small></div></div>
        <div class="gpb"><span class="gpg-pill">${o.gr === 'S' ? '&#9733; ' : ''}${esc(GNAME[o.gr])}</span>${o.gr === 'S' || o.gr === 'R' ? modeChip(x) : ''}${tg ? `<span class="gptag">${esc(tg)}</span>` : ''}</div>
        ${base.length ? `<p class="gpbase">${base.map((r) => `<span class="${r.want ? 'want' : ''}">${r.want ? '&#10003; ' : ''}${esc(r.n)}</span>`).join('<i>&middot;</i>')}</p>` : ''}
        ${traits.length ? `<ul class="gpp">${traits.map(perkRow).join('')}</ul>` : ''}
        ${popH}
        ${note ? `<p class="gpnote">${esc(note)}</p>` : ''}
      </div>`;
    };
    const tiles = GTABS.map(([k, lbl]) => `<button type="button" data-gt="${k}" class="gpf g-${k === '?' ? 'q' : k === 'CD' ? 'C' : k}${k === GTAB ? ' on' : ''}" aria-pressed="${k === GTAB}"><b>${by[k].length}</b><span>${k === 'S' ? '&#9733; ' : ''}${esc(lbl)}</span></button>`).join('');
    host.innerHTML = `<div class="gpg">
      <div class="gph"><div><h2>God rolls</h2><p>${ws.length} legendary weapons, graded with your wish lists${popOn() ? ', next to what most people run' : ''}.</p></div>
        <div class="gptools"><div class="gpmode" role="radiogroup" aria-label="God rolls for">${[['all', 'All'], ['pve', 'PvE'], ['pvp', 'PvP']].map(([v, l]) => `<button type="button" role="radio" data-gmode="${v}" aria-checked="${grMode() === v}" class="${grMode() === v ? 'on' : ''}">${l}</button>`).join('')}</div><input type="search" id="gpq" placeholder="Search weapons" value="${esc(GPQ)}" aria-label="Search weapons"><select id="gps" aria-label="Sort">${[['name', 'Name'], ['power', 'Power'], ['type', 'Weapon type']].map(([v, l]) => `<option value="${v}"${GPS === v ? ' selected' : ''}>Sort: ${l}</option>`).join('')}</select></div></div>
      <div class="gpfs" role="group" aria-label="Show">${tiles}</div>
      <p class="gphint">${esc(info[2])} Click a weapon to see every perk column and put the wish list perks in.</p>
      ${GTAB === 'CD' && junkable.length ? `<div class="gpjunk"><button class="b" data-gk="junk">Tag ${junkable.length} as junk</button><span>Skips equipped items, anything tagged favorite or keep, and copies with both of the perks most people run. Dismantle them in game afterwards.</span></div>` : ''}
      ${list.length ? `<div class="gpgrid">${list.map(card).join('')}</div>` : `<div class="gpempty">${q ? 'No weapon here matches "' + esc(GPQ) + '".' : GTAB === '?' ? 'Every weapon you own is rated.' : 'Nothing here yet.'}</div>`}
    </div>`;
    if (host._io) host._io.disconnect();
    if (popOn() && list.length) {
      const byI = new Map(list.map((o) => [String(o.x.id), o]));
      const fill = (h) => host.querySelectorAll('.gpc[data-jid]').forEach((n) => { const o = byI.get(n.dataset.jid); if (!o || o.x.h !== h) return; const f = document.activeElement === n, t = document.createElement('div'); t.innerHTML = card(o); const k = t.firstElementChild; n.replaceWith(k); if (f) k.focus({ preventScroll: true }); });
      const io = (host._io = new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting) return; io.unobserve(en.target); const o = byI.get(en.target.dataset.jid); if (!o || (GPOP[o.x.h] && GPOP[o.x.h].r)) return; popGet(o.x.h).then(() => { if (host._io === io) fill(o.x.h); }); }), { rootMargin: '500px' }));
      host.querySelectorAll('.gpc[data-jid]').forEach((n) => io.observe(n));
    }
    const redraw = () => { const f = document.activeElement && document.activeElement.id === 'gpq', pos = f ? document.activeElement.selectionStart : 0; grPage(host); if (f) { const i = document.getElementById('gpq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } };
    host.onclick = (e) => {
      const gm = e.target.closest('button[data-gmode]'); if (gm && host.contains(gm)) { SET.grmode = gm.dataset.gmode; saveSet(); Object.keys(gcache).forEach((k2) => delete gcache[k2]); Object.keys(wcache).forEach((k2) => delete wcache[k2]); redraw(); return; }
      const tb = e.target.closest('button[data-gt]'); if (tb && host.contains(tb) && GTABS.some((t) => t[0] === tb.dataset.gt)) { GTAB = tb.dataset.gt; redraw(); return; }
      const b = e.target.closest('[data-gk]');
      if (b && b.dataset.gk === 'junk') {
        b.disabled = true; b.textContent = 'Checking\u2026';
        (popOn() ? Promise.all([...new Set(junkable.map((q2) => q2.x.h))].map(popGet)) : Promise.resolve()).then(() => {
          const o = TAGS(); let n = 0, kept = 0; junkable.forEach((q2) => { if (o[q2.x.id]) return; const pi = q2.gr === 'C' && popOn() ? popInfo(q2.x) : null; if (pi && pi.have === 2) { kept++; return; } o[q2.x.id] = 'junk'; n++; });
          saveTAGS(o); renderGrid(); setNote(n + ' weapons tagged junk.' + (kept ? ' ' + kept + ' left alone: they have the perks most people run.' : '')); redraw();
        });
        return;
      }
      const r = e.target.closest('[data-jid]'); if (r) { e.stopPropagation(); gvOpen(r.dataset.jid); }
    };
    host.onkeydown = (e) => { const r = e.target.closest && e.target.closest('.gpc[data-jid]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.click(); } };
    host.oninput = (e) => { if (e.target.id === 'gpq') { GPQ = e.target.value; clearTimeout(host._t); host._t = setTimeout(redraw, 120); } };
    host.onchange = (e) => { if (e.target.id === 'gps') { GPS = e.target.value; redraw(); } };
  }
  const GV = { id: '', pick: {}, msg: '', bad: 0, busy: 0, more: {} };
  const COLN = [[/^barrels?/, 'Barrel'], [/^scopes?/, 'Sight'], [/^magazines?|^magazines_gl/, 'Magazine'], [/^batter/, 'Battery'], [/^arrows?/, 'Arrow'], [/^bowstrings?/, 'Bowstring'], [/^blades?/, 'Blade'], [/^guards?/, 'Guard'], [/^tubes?/, 'Launcher'], [/^hafts?/, 'Haft'], [/^rails?/, 'Rail'], [/^bolts?/, 'Bolts'], [/^origins?/, 'Origin trait']];
  function gvCols(d) {
    const out = []; let tr = 0;
    (d.groups || []).forEach((g2, gi) => { if (g2.label !== 'Perks') return; g2.cols.forEach((col, ci) => {
      const on = col.find((p) => p.on) || col[0], c = String((on && on.c) || '').toLowerCase();
      let name = ''; for (const [re, n] of COLN) if (re.test(c)) { name = n; break; }
      if (!name) name = /frames?|traits?/.test(c) || !c ? 'Trait ' + (++tr) : /^[a-z]+(_[a-z]+)?$/.test(c) ? c.replace(/_/g, ' ').replace(/^./, (m) => m.toUpperCase()) : 'Perk';
      out.push({ k: gi + '-' + ci, col, on, name });
    }); });
    return out;
  }
  function gvChanges(d) { return gvCols(d).map((c) => { const i = GV.pick[c.k]; const p = i === undefined ? null : c.col[i]; return p && p !== c.on && p.ci ? { k: c.k, si: p.si, h: p.h, n: p.n } : null; }).filter(Boolean); }
  function gvOpen(id) {
    const x = byId(id); if (!x) return;
    if (GV.id !== id) { GV.id = id; GV.pick = {}; GV.msg = ''; GV.bad = 0; GV.more = {}; GV.tab = 'ov'; GV.mex = ''; }
    gvDraw();
    if (!DET[id] || DET[id].err) { delete DET[id]; fetchDet(x).then(() => { if (GV.id === id) gvDraw(); }); }
  }
  new MutationObserver(() => { const m = g('gvm'); if (m && m.dataset.sec !== document.documentElement.dataset.gsec) gvClose(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-gsec'] });
  function gvClose() { GV.id = ''; GV.from = ''; const m = g('gvm'); if (m) m.remove(); document.removeEventListener('keydown', gvKey, true); }
  function gvKey(e) { if (e.key === 'Escape' && g('gvm')) { e.stopPropagation(); gvClose(); } }
  function gvMods(d) { const out = []; (d.groups || []).forEach((gr, gi) => { if (gr.label !== 'Mods') return; gr.cols.forEach((col, ci) => { const on = col.find((p) => p.on) || col[0]; if (on) out.push({ k: 'm' + gi + '-' + ci, col, on }); }); }); return out; }
  function gvTabsH(d) {
    if (!d || d.err) return '';
    const n = gvMods(d).length, t = GV.tab || 'ov', b = (v, l) => `<button type="button" role="tab" aria-selected="${t === v}" class="${t === v ? 'on' : ''}" data-gv="tab" data-v="${v}">${l}</button>`;
    return `<div class="gvtabs" role="tablist">${b('ov', 'Overview')}${n ? b('mods', 'Mods <i>' + n + '</i>') : ''}${b('ins', 'Insight')}</div>`;
  }
  function gvModsH(x, d) {
    const ms = gvMods(d); if (!ms.length) return '<p class="gvl">This item has no mod sockets.</p>';
    const cut = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim();
    const energy = d.energy ? `<div class="aven"><b>${d.energy.used}/${d.energy.cap} energy</b><div>${Array.from({ length: Math.max(10, d.energy.cap) }, (_, i) => `<i class="${i < d.energy.used ? 'u' : i < d.energy.cap ? '' : 'x'}"></i>`).join('')}</div></div>` : '';
    const rows = ms.map((m) => {
      const empty = /^(empty|default)\b/i.test(m.on.n || ''), open = GV.mex === m.k;
      const kind = /catalyst/i.test(m.on.c || '') ? 'Catalyst' : /masterwork/i.test(m.on.c || '') ? 'Masterwork' : /tuning/i.test(m.on.c || '') ? 'Tuning' : 'Mod';
      return `<div class="gvmd${open ? ' open' : ''}${empty ? ' em' : ''}"><button type="button" class="gvmh" data-gv="mod" data-v="${m.k}" aria-expanded="${open}">${m.on.i ? `<img src="${esc(icon(m.on.i))}" alt="" loading="lazy">` : '<i></i>'}<span><em>${kind}</em><b>${esc(empty ? 'Empty socket' : m.on.n)}</b>${!empty && m.on.d ? `<small>${esc(cut(m.on.d).slice(0, 160))}</small>` : ''}</span><u>${open ? 'Close' : 'Change'}</u></button>${open ? modPicker(x, d, m.col, m.on) : ''}</div>`;
    }).join('');
    return `${energy}<div class="gvmds">${rows}</div><p class="gvhint">Mods can only be changed while you are in orbit, a social space or offline. Ones you have not unlocked yet show where they come from.</p>`;
  }
  function gvInsH(x, d) { return insightHTML(x, d) + '<div class="dpin"><h4>Your copies and loadouts</h4></div>' + triageHTML(x); }
  function gvDraw() {
    const x = byId(GV.id); if (!x) { gvClose(); return; }
    let m = g('gvm'); const fresh = !m;
    if (!m) { m = document.createElement('div'); m.id = 'gvm'; m.dataset.sec = document.documentElement.dataset.gsec || ''; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m); m.onclick = gvClick; document.addEventListener('keydown', gvKey, true); }
    if (ARMOR.has(x.b)) { avDraw(x, m, fresh); return; }
    const d = DET[GV.id], exo = x.r === 'Exotic', gr = exo ? 'X' : grade(x), w = exo ? { v: 0, notes: [], tags: [], perks: new Set() } : wish(x), wp = w.perks || new Set(), want = (p) => !!p && (wp.has(p.h) || wp.has(p.n));
    const el = ELEM[x.el], T = TAGS(), tg = T[x.id];
    const where = x.loc === 'vault' ? 'Vault' : (() => { const c = D.chars.find((k) => k.id === x.loc); return c ? CL[c.cls] || 'Guardian' : ''; })();
    const note = exo ? '' : (w.notes && w.notes[0]) || (gr === '?' ? 'No wish list has this weapon yet.' : gr === 'C' ? 'Your lists rate this weapon; this copy is not one of their rolls.' : gr === 'D' ? 'Your wish list marks this roll as trash.' : '');
    let body;
    if (!d) body = '<div class="gvl">Loading this weapon from Bungie…</div>';
    else if (d.err) body = `<div class="gvmsg bad">Could not load this weapon: ${esc(d.err)} <button class="g" data-gv="retry">Try again</button></div>`;
    else {
      const cols = gvCols(d), ch = gvChanges(d), best = bestRoll(x, d);
      const bestDiff = best && Object.keys(best.pick).some((k) => { const c = cols.find((q) => q.k === k); return c && c.col[best.pick[k]] && c.col[best.pick[k]] !== c.on; });
      const colH = cols.map((c) => {
        const selI = GV.pick[c.k] !== undefined ? GV.pick[c.k] : c.col.indexOf(c.on), sel2 = c.col[selI] || c.on;
        const opts = c.col.slice(0, 10).map((p, i) => {
          const isOn = p === c.on, isPick = i === selI && !isOn, wl = want(p), lock = !p.ci && !isOn;
          return `<button type="button" class="gvo${isOn ? ' on' : ''}${isPick ? ' pick' : ''}${wl ? ' want' : ''}${lock ? ' lock' : ''}" data-gk="${c.k}" data-gi="${i}"${lock ? ' disabled' : ''} title="${esc(p.n)}${lock ? ': this copy cannot switch to it' : ''}">${p.i ? `<img src="${esc(icon(p.i))}" alt="" loading="lazy">` : '<i class="gvi"></i>'}<span>${esc(p.n)}</span>${isOn ? '<em class="in">In now</em>' : isPick ? '<em class="pk">Picked</em>' : ''}${wl ? '<b class="wl" title="Your wish list wants this">&#10003;</b>' : ''}</button>`;
        }).join('');
        const dsc = sel2 && sel2.d ? String(sel2.d).replace(/\[###[^\]]*\]/g, (m) => (/interact/i.test(m) ? 'Interact' : '')).replace(/(Interact\s*){2,}/g, 'Interact ').replace(/\s{2,}/g, ' ').trim() : '';
        return `<div class="gvc${GV.more[c.k] ? ' more' : ''}" data-ck="${c.k}"><h5>${esc(c.name)}</h5><div class="gvos">${opts}</div>${dsc ? `<p class="gvd">${esc(dsc)}</p><button type="button" class="gvmore" data-gv="more" hidden>${GV.more[c.k] ? 'Less' : 'More'}</button>` : ''}</div>`;
      }).join('');
      const stats = (d.stats || []).filter((q) => q.v !== undefined).map((q) => {
        const bar = !q.num && q.max !== 0;
        return `<div class="gvs"><span>${esc(q.n)}</span><b>${esc(q.v)}</b>${bar ? `<i><u style="width:${Math.max(0, Math.min(100, (q.v / (q.max || 100)) * 100))}%"></u></i>` : '<i class="nb"></i>'}</div>`;
      }).join('');
      const wlBtn = exo || !window.gt || !gt.wlAddRoll ? '' : `<button class="${gr === '?' || gr === 'C' ? 'b' : 'g'} gvwl" data-gv="wladd" title="Saves this copy's perks to ${esc(window.__gtWlName())}, so it gets a thumbs up">&#128077; Add to wish list</button>`;
      const acts = `<div class="gva">${wlBtn}<button class="b" data-gv="apply"${ch.length && !GV.busy ? '' : ' disabled'}>${GV.busy ? 'Applying…' : ch.length ? '&#10003; Apply ' + ch.length + ' perk' + (ch.length > 1 ? 's' : '') : 'Apply perks'}</button>${best && bestDiff ? '<button class="g" data-gv="wish">&#9733; Pick my wish list perks</button>' : best ? '<span class="gvok">&#10003; This copy already has its wish list perks in.</span>' : ''}${Object.keys(GV.pick).length ? '<button class="g" data-gv="undo">Clear picks</button>' : ''}</div>`;
      const offC = gr === 'R' ? cols.filter((c) => !want(c.on) && (c.name !== 'Origin trait' || c.col.some(want))) : [];
      const noTop = offC.filter((c) => !c.col.some(want)).map((c) => c.name), notIn = offC.filter((c) => c.col.some(want)).map((c) => c.name);
      const lst = (a) => esc(a.join(', '));
      const gstat = gr === 'S' ? '<p class="gvgod">&#9733; God roll: every column has the top perk in.</p>' : gr === 'R' ? `<p class="gvgod r">S tier weapon, not a god roll as it is.${noTop.length ? ' No top perk on this copy for ' + lst(noTop) + '.' : ''}${notIn.length ? ' The top perk for ' + lst(notIn) + ' is on this copy but not in: press Pick my wish list perks, then Apply.' : ''}</p>` : '';
      body = `${gstat}${acts}${GV.msg ? `<div class="gvmsg${GV.bad ? ' bad' : ''}" role="status">${esc(GV.msg)}</div>` : ''}
<div class="gvcols">${colH || '<p class="gvl">This weapon has no perks to change.</p>'}</div>
<p class="gvhint">Click a perk to pick it, then Apply. Ticked perks are the ones your wish list wants. Greyed-out perks are not on this copy. Changes only work while you are in orbit, a social space or offline.</p>
<div class="gvlow">${stats || gvMods(d).length ? `<div class="gvst">${stats ? `<h5>Stats</h5>${stats}` : ''}${gvMods(d).length ? `<h5 style="margin-top:14px">Mods</h5><button type="button" class="avmods avgo" data-gv="tab" data-v="mods" title="Change mods">${gvMods(d).map((q) => `<span class="avm${/^(empty|default)\b/i.test(q.on.n || '') ? ' em' : ''}" title="${esc(q.on.n || 'Empty socket')}">${q.on.i ? `<img src="${esc(icon(q.on.i))}" alt="" loading="lazy">` : ''}</span>`).join('')}<em>Change</em></button>` : ''}</div>` : ''}<div class="gvside">
<h5>Tag</h5><div class="gvtags">${TG.map(([k, svg, col, lbl]) => `<button type="button" class="g${tg === k ? ' on' : ''}" data-gv="tag" data-v="${k}" style="--tc:${col}" title="${esc(lbl)}">${svg}<span>${esc(lbl)}</span></button>`).join('')}</div>
<h5>Move to</h5><div class="gvbtns">${sortedChars().map((c) => `<button type="button" class="g" data-gv="mv" data-t="${esc(c.id)}"${x.loc === c.id && !x.e ? ' disabled' : ''}>${esc(CL[c.cls] || 'Guardian')}</button>`).join('')}<button type="button" class="g" data-gv="mv" data-t="vault"${x.loc === 'vault' ? ' disabled' : ''}>Vault</button></div>
<h5>Equip on</h5><div class="gvbtns">${sortedChars().map((c) => `<button type="button" class="g" data-gv="eq" data-t="${esc(c.id)}"${x.e && x.loc === c.id ? ' disabled' : ''}>${esc(CL[c.cls] || 'Guardian')}</button>`).join('')}</div>
<div class="gvbtns" style="margin-top:12px"><button type="button" class="g" data-gv="lock">${x.lk ? 'Unlock' : 'Lock'}</button><button type="button" class="g" data-gv="inv">${GV.from === 'inv' ? 'Manta Style details' : 'Open in Inventory'}</button></div>
</div></div>`;
    }
    if (d && !d.err && GV.tab === 'mods') body = (GV.msg ? `<div class="gvmsg${GV.bad ? ' bad' : ''}" role="status">${esc(GV.msg)}</div>` : '') + gvModsH(x, d);
    else if (d && !d.err && GV.tab === 'ins') body = gvInsH(x, d);
    const fr = d && !d.err && d.frame ? `<span class="gvfr">${esc(d.frame.n)}</span>` : '';
    m.innerHTML = `<div class="gvp g-${gr === '?' ? 'q' : gr}${fresh ? ' enter' : ''}">
<div class="gvh">${tile(x)}<div class="gvn"><h3>${esc(x.n)}</h3><small>${esc(x.t || 'Weapon')}${el ? ` &middot; <span style="color:${el[1]}">${el[0]}</span>` : ''} &middot; ${esc(where)}${x.e ? ' (equipped)' : ''}${x.p ? ' &middot; &#9670; ' + esc(x.p) : ''}</small>
<div class="gpb">${exo ? '<span class="gpg-pill">Exotic</span>' : `<span class="gpg-pill">${gr === 'S' ? '&#9733; ' : ''}${esc(GNAME[gr] || '')}</span>${gr === 'S' || gr === 'R' ? modeChip(x) : ''}`}${fr}${tg ? `<span class="gptag">${esc(tg)}</span>` : ''}${x.lk ? '<span class="gptag">Locked</span>' : ''}</div></div>
<button type="button" class="g gvx" data-gv="x" aria-label="Close" title="Close (Esc)">&#10005;</button></div>
${gvTabsH(d)}${note && (GV.tab || 'ov') === 'ov' ? `<p class="gvnote">${esc(note)}</p>` : ''}
${body}</div>`;
    gvMoreBtns(m);
  }
  function avDraw(x, m, fresh) {
    const d = DET[GV.id], exo = x.r === 'Exotic', T = TAGS(), tg = T[x.id], gc = exo ? 'X' : 'A';
    const where = x.loc === 'vault' ? 'Vault' : (() => { const c = D.chars.find((k) => k.id === x.loc); return c ? CL[c.cls] || 'Guardian' : ''; })();
    const treg = (p) => { if (window.__gtTip && p && p.h && p.n && p.d) window.__gtTip.reg(p.h, { n: p.n, d: p.d || '', c: p.c || '', s: p.s || [], ty: p.t || '' }); return p && Number.isFinite(+p.h) ? Math.trunc(+p.h) : 0; };
    const cut = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim();
    let body;
    if (!d) body = '<div class="gvl">Loading this armor from Bungie…</div>';
    else if (d.err) body = `<div class="gvmsg bad">Could not load this armor: ${esc(d.err)} <button class="g" data-gv="retry">Try again</button></div>`;
    else {
      const ORD = [392767087, 4244567218, 1735777505, 144602215, 1943323491, 2996146975], SHI = [2996146975, 392767087, 1943323491, 1735777505, 144602215, 4244567218], sti = (D && D.sti) || [];
      const prim = new Set(); if (d.arche && d.arche.d) { const m1 = /Primary Stat:\s*([A-Za-z ]+)/i.exec(d.arche.d), m2 = /Secondary Stat:\s*([A-Za-z ]+)/i.exec(d.arche.d); [m1, m2].forEach((q) => { if (q) prim.add(q[1].trim().toLowerCase()); }); }
      const st = (d.stats || []).filter((q) => ORD.includes(q.h)).sort((a, b) => ORD.indexOf(a.h) - ORD.indexOf(b.h));
      const tot = st.reduce((t, q) => t + (q.v || 0), 0), mwt = st.reduce((t, q) => t + (q.mb || 0) + (q.mw || 0), 0);
      const stats = st.map((q) => {
        const si = SHI.indexOf(q.h), ic = si >= 0 && sti[si] ? `<img src="${esc(icon(sti[si]))}" alt="">` : '', extra = (q.mb || 0) + (q.mw || 0), base = Math.max(0, q.v - extra);
        return `<div class="avs${prim.has(String(q.n).toLowerCase()) ? ' pri' : ''}"><span>${ic}${esc(q.n)}</span><b>${q.v >= 0 ? '+' : ''}${q.v}</b><i><u style="width:${Math.min(100, base / 45 * 100)}%"></u>${extra ? `<u class="mw" style="width:${Math.min(100, extra / 45 * 100)}%"></u>` : ''}</i></div>`;
      }).join('');
      const perks = []; (d.groups || []).forEach((gr) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col) => { const on = col.find((p) => p.on) || col[0]; if (on && on.n && !/^(empty|default)\b/i.test(on.n)) perks.push(on); }); });
      const mods = []; (d.groups || []).forEach((gr) => { if (gr.label !== 'Mods') return; gr.cols.forEach((col) => { const on = col.find((p) => p.on) || col[0]; if (on) mods.push(on); }); });
      const perkH = perks.map((p) => `<div class="avp" data-tiph="${treg(p)}">${p.i ? `<img src="${esc(icon(p.i))}" alt="">` : '<i></i>'}<div><b>${esc(p.n)}</b>${p.d ? `<span>${esc(cut(p.d))}</span>` : ''}</div></div>`).join('');
      const arche = d.arche ? `<div class="avp avar" data-tiph="${treg(d.arche)}">${d.arche.i ? `<img src="${esc(icon(d.arche.i))}" alt="">` : '<i></i>'}<div><small>Archetype</small><b>${esc(d.arche.n)}</b>${esc(d.arche.d || '').split(/\n+/).filter((l) => /stat:/i.test(l)).map((l) => `<span>${l}</span>`).join('')}</div></div>` : '';
      const setH = d.set && d.set.perks && d.set.perks.length ? `<div class="avset"><h5>${esc(d.set.n || 'Set bonus')}</h5>${d.set.perks.map((q) => `<div class="avsp"><em>${q.rc}-piece</em><div><b>${esc(q.n)}</b><span>${esc(cut(q.d))}</span></div></div>`).join('')}</div>` : '';
      const energy = d.energy ? `<div class="aven"><b>${d.energy.used}/${d.energy.cap} energy</b><div>${Array.from({ length: Math.max(10, d.energy.cap) }, (_, i) => `<i class="${i < d.energy.used ? 'u' : i < d.energy.cap ? '' : 'x'}"></i>`).join('')}</div></div>` : '';
      const modH = mods.length ? `<div class="avmods">${mods.map((p) => `<span class="avm${/^(empty|default)\b/i.test(p.n || '') ? ' em' : ''}" data-tiph="${treg(p)}" aria-label="${esc(p.n || 'Empty mod socket')}">${p.i ? `<img src="${esc(icon(p.i))}" alt="" loading="lazy">` : ''}</span>`).join('')}</div>` : '';
      body = `${GV.msg ? `<div class="gvmsg${GV.bad ? ' bad' : ''}" role="status">${esc(GV.msg)}</div>` : ''}
<div class="avtop"><div class="avst"><h5>Stats</h5>${stats || '<p class="gvl">No stats.</p>'}<div class="avs tot"><span>Total</span><b>${tot}</b><i class="avtb">${mwt ? `${tot - mwt} <u>+${mwt}</u>` : ''}</i></div><div class="avcp">${triageHTML(x)}</div></div>
<div class="avinfo">${arche}${perkH}${setH}${energy || modH ? `<div class="avmw"><h5>Mods <button type="button" class="g avch" data-gv="tab" data-v="mods">Change</button></h5>${energy}${modH}</div>` : ''}</div></div>
<div class="gvlow"><div class="gvside" style="grid-column:1/-1">
<h5>Tag</h5><div class="gvtags">${TG.map(([k, svg, col, lbl]) => `<button type="button" class="g${tg === k ? ' on' : ''}" data-gv="tag" data-v="${k}" style="--tc:${col}" title="${esc(lbl)}">${svg}<span>${esc(lbl)}</span></button>`).join('')}</div>
<h5>Move to</h5><div class="gvbtns">${sortedChars().filter((c) => x.c === 3 || x.c === undefined || c.cls === x.c).map((c) => `<button type="button" class="g" data-gv="mv" data-t="${esc(c.id)}"${x.loc === c.id && !x.e ? ' disabled' : ''}>${esc(CL[c.cls] || 'Guardian')}</button>`).join('')}<button type="button" class="g" data-gv="mv" data-t="vault"${x.loc === 'vault' ? ' disabled' : ''}>Vault</button></div>
<h5>Equip on</h5><div class="gvbtns">${sortedChars().filter((c) => x.c === 3 || x.c === undefined || c.cls === x.c).map((c) => `<button type="button" class="g" data-gv="eq" data-t="${esc(c.id)}"${x.e && x.loc === c.id ? ' disabled' : ''}>${esc(CL[c.cls] || 'Guardian')}</button>`).join('')}</div>
<div class="gvbtns" style="margin-top:12px"><button type="button" class="g" data-gv="lock">${x.lk ? 'Unlock' : 'Lock'}</button><button type="button" class="g" data-gv="tab" data-v="mods">Change mods</button><button type="button" class="g" data-gv="inv">Manta Style details</button></div>
</div></div>`;
      if (GV.tab === 'mods') body = (GV.msg ? `<div class="gvmsg${GV.bad ? ' bad' : ''}" role="status">${esc(GV.msg)}</div>` : '') + gvModsH(x, d);
      else if (GV.tab === 'ins') body = gvInsH(x, d);
    }
    const tier = x.gt ? `<span class="gvfr" title="Gear tier">Tier ${x.gt}</span>` : '';
    m.innerHTML = `<div class="gvp avp0 g-${gc}${fresh ? ' enter' : ''}">
<div class="gvh">${tile(x)}<div class="gvn"><h3>${esc(x.n)}</h3><small>${esc(x.c >= 0 && x.c <= 2 && !String(x.t || '').includes(CL[x.c]) ? CL[x.c] + ' ' + (x.t || 'Armor') : x.t || 'Armor')} &middot; ${x.loc === 'vault' ? 'Vault' : (x.e ? 'Equipped on ' : 'On ') + esc(where)}${x.p ? ' &middot; &#9670; ' + esc(x.p) : ''}</small>
<div class="gpb">${exo ? '<span class="gpg-pill">Exotic</span>' : `<span class="gpg-pill">${esc(x.r || 'Armor')}</span>`}${tier}${d && !d.err && d.set && d.set.n ? `<span class="gvfr">${esc(d.set.n)}</span>` : ''}${tg ? `<span class="gptag">${esc(tg)}</span>` : ''}${x.lk ? '<span class="gptag">Locked</span>' : ''}</div></div>
<button type="button" class="g gvx" data-gv="x" aria-label="Close" title="Close (Esc)">&#10005;</button></div>
${gvTabsH(d)}${body}</div>`;
  }
  function gvMoreBtns(m) {
    requestAnimationFrame(() => m.querySelectorAll('.gvc').forEach((c) => { const d = c.querySelector('.gvd'), b = c.querySelector('.gvmore'); if (d && b) b.hidden = !(c.classList.contains('more') || d.scrollHeight > d.clientHeight + 2); }));
  }
  async function gvClick(e) {
    const m = g('gvm'); if (!m) return;
    if (e.target === m) { gvClose(); return; }
    const x = byId(GV.id); if (!x) { gvClose(); return; }
    const mb = e.target.closest('.gvmore'); if (mb) { const c = mb.closest('.gvc'), k = c && c.dataset.ck; if (k) { GV.more[k] = !GV.more[k]; c.classList.toggle('more', GV.more[k]); mb.textContent = GV.more[k] ? 'Less' : 'More'; } return; }
    const o = e.target.closest('.gvo[data-gk]');
    if (o && !o.disabled) { const k = o.dataset.gk, i = +o.dataset.gi, d = DET[GV.id], c = d && gvCols(d).find((q) => q.k === k); if (!c) return; if (c.col[i] === c.on || GV.pick[k] === i) delete GV.pick[k]; else GV.pick[k] = i; GV.msg = ''; gvDraw(); return; }
    const mpp = e.target.closest('[data-mpp]');
    if (mpp) {
      const d0 = DET[GV.id]; if (!d0 || GV.busy) return;
      const si = +mpp.dataset.msi, h = +mpp.dataset.mpp, got = MODO[x.id + ':' + si], o = got && got.opts && got.opts.find((q) => q.h === h); if (!o) return;
      const id = x.id; GV.busy = 1; GV.msg = 'Putting in ' + o.n + '…'; GV.bad = 0; gvDraw();
      try {
        const r = await gt.itemPlug({ id, char: charFor(x), socket: si, plug: h });
        d0.groups.forEach((gr) => gr.cols.forEach((col) => { if (col.some((q) => q.si === si)) { if (!col.some((q) => q.h === h)) col.push({ h, si, ci: true, n: o.n, i: o.i, d: o.d, s: [], c: col[0].c || '' }); col.forEach((q) => { q.on = q.h === h; }); } }));
        delete MODO[id + ':' + si]; GV.msg = o.n + ' is in.'; GV.mex = ''; renderGrid(); confirmPlugs(id, x.h, [[si, h]], !!(r && r.sure));
      } catch (er) { GV.msg = 'Failed: ' + clean(er); GV.bad = 1; }
      GV.busy = 0; gvDraw(); return;
    }
    const op = e.target.closest('[data-open]'); if (op) { gvOpen(op.dataset.open); return; }
    const b = e.target.closest('[data-gv]'); if (!b || b.disabled) return;
    const a = b.dataset.gv, d = DET[GV.id];
    if (a === 'tab') { GV.tab = b.dataset.v || 'ov'; GV.msg = ''; const p = m.querySelector('.gvp'); gvDraw(); const p2 = m.querySelector('.gvp'); if (p && p2) p2.classList.remove('enter'); return; }
    if (a === 'mod') { GV.mex = GV.mex === b.dataset.v ? '' : b.dataset.v; gvDraw(); return; }
    if (a === 'x') { gvClose(); return; }
    if (a === 'retry') { delete DET[GV.id]; delete PEND[GV.id]; gvOpen(GV.id); return; }
    if (a === 'undo') { GV.pick = {}; GV.msg = ''; gvDraw(); return; }
    if (a === 'wish' && d) { const best = bestRoll(x, d); if (best) { GV.pick = Object.assign({}, best.pick); const n = gvChanges(d).length; GV.msg = n ? 'Picked your wish list perks. Press Apply to put them in.' : 'This copy cannot switch to its wish list perks (they are not on this roll).'; GV.bad = 0; } gvDraw(); return; }
    if (a === 'apply' && d) { await gvApply(x, d); return; }
    if (a === 'wladd' && d) {
      const perks = gvCols(d).filter((c) => !/origin/i.test(c.name)).map((c) => { const i = GV.pick[c.k]; return (i !== undefined && c.col[i]) || c.on; }).filter((p) => p && p.h).map((p) => +p.h);
      if (!perks.length) { GV.msg = 'This weapon has no perks to save.'; GV.bad = 1; gvDraw(); return; }
      b.disabled = true; GV.msg = 'Adding to ' + window.__gtWlName() + '…'; GV.bad = 0; gvDraw();
      try {
        const o = await gt.wlAddRoll({ h: x.h, perks, note: 'Added from my vault', name: x.n });
        if (o && o.lists && o.lists.length) WL = o; WLV++; window.dispatchEvent(new Event('gtwl'));
        GV.msg = 'Added to ' + window.__gtWlName() + '. It has a thumbs up now; change or remove it in Settings > Wish lists.'; renderGrid(); grRefresh();
      } catch (er) { GV.msg = 'Could not add it: ' + clean(er); GV.bad = 1; }
      gvDraw(); return;
    }
    if (a === 'tag') { const t = TAGS(), v = b.dataset.v; if (t[x.id] === v) delete t[x.id]; else t[x.id] = v; saveTAGS(t); renderGrid(); grRefresh(); gvDraw(); return; }
    if (a === 'lock') { await toggleLock(x); GV.msg = PMSG || ''; GV.bad = /^Failed/.test(GV.msg) ? 1 : 0; grRefresh(); gvDraw(); return; }
    if (a === 'mv') { doMove(x, b.dataset.t); GV.msg = 'Moving…'; GV.bad = 0; gvDraw(); setTimeout(() => { if (GV.id === x.id) { GV.msg = ''; grRefresh(); gvDraw(); } }, 2500); return; }
    if (a === 'eq') { doEquip(x, b.dataset.t); GV.msg = 'Equipping…'; GV.bad = 0; gvDraw(); setTimeout(() => { if (GV.id === x.id) { GV.msg = ''; grRefresh(); gvDraw(); } }, 2500); return; }
    if (a === 'inv') { const id = x.id, inv = GV.from === 'inv'; gvClose(); if (inv) openPop(id); else goItem(id); return; }
  }
  async function gvApply(x, d) {
    const list = gvChanges(d); if (!list.length || GV.busy) return;
    GV.busy = 1; GV.bad = 0; const id = x.id, done = [], bad = []; let sure = true;
    for (let k = 0; k < list.length; k++) {
      const c = list[k]; GV.msg = 'Putting in ' + c.n + ' (' + (k + 1) + ' of ' + list.length + ')…'; gvDraw();
      let tries = 0;
      for (;;) {
        try { const r = await gt.itemPlug({ id, char: charFor(x), socket: c.si, plug: c.h }); if (!(r && r.sure)) sure = false; done.push([c.si, c.h]); break; }
        catch (er) { if (++tries < 2 && !/did not change|orbit|social space/i.test(clean(er))) { await new Promise((r2) => setTimeout(r2, 1200)); continue; } bad.push(c.n + ': ' + clean(er)); break; }
      }
      if (k < list.length - 1) await new Promise((r2) => setTimeout(r2, 450));
    }
    done.forEach(([si, ph]) => markPlug(id, si, ph));
    GV.pick = {}; GV.busy = 0;
    GV.bad = bad.length ? 1 : 0;
    GV.msg = bad.length ? (done.length ? done.length + ' of ' + list.length + ' perks changed. ' : 'Nothing changed. ') + bad[0] : sure ? 'Done: Bungie confirmed the new perks are in.' : 'Done: Bungie accepted the change. It can take a minute to show everywhere.';
    renderGrid(); grRefresh(); gvDraw();
    confirmPlugs(id, x.h, done, sure);
  }
  let grT = 0;
  function grRefresh() { clearTimeout(grT); grT = setTimeout(() => { const h = g('godrolls'); if (h && h.classList.contains('on')) grPage(h); if (GV.id && g('gvm')) gvDraw(); }, 60); }
  function grfRender(host) {
    if (host) { grPage(host); return; }
    let m = host ? null : g('junkm'); const had = !!m; if (m) m.remove();
    if (host && !D) { host.innerHTML = '<div class="jk grfp"><div class="jkh"><b>God rolls</b></div><p class="mute">Sign in on the Inventory tab first.</p></div>'; return; }
    if (!WL) { if (host) host.innerHTML = '<div class="jk grfp"><div class="jkh"><b>God rolls</b></div><p class="mute">Add a wish list first (Settings, Wish lists): every weapon you own is graded with your wish lists.</p></div>'; else setNote('Add a wish list first (Settings, Wish lists): the god roll finder grades your weapons with it.'); return; }
    const ws = D.items.filter((x) => WEAPON.has(x.b) && x.r === 'Legendary' && x.pk && !x.pm);
    const by = { S: [], R: [], A: [], CD: [], '?': [] };
    ws.forEach((x) => { const gr = grade(x); (by[gr === 'C' || gr === 'D' ? 'CD' : gr]).push({ x, gr }); });
    Object.values(by).forEach((a) => a.sort((p, q2) => String(p.x.n).localeCompare(q2.x.n) || (q2.x.p || 0) - (p.x.p || 0)));
    if (!GTABS.some((t) => t[0] === GTAB)) GTAB = 'S';
    const list = by[GTAB] || [], T = TAGS(), info = GTABS.find((t) => t[0] === GTAB);
    const whereTxt = (o) => { if (o.loc === 'vault') return 'Vault'; const c = D.chars.find((k) => k.id === o.loc); return c ? CL[c.cls] || 'Guardian' : ''; };
    const why = (o) => {
      const w = wish(o.x);
      if (w.v && w.perks && w.perks.size) { const nm = [...w.perks].filter((p) => typeof p === 'string'); if (nm.length) return 'Roll: ' + nm.slice(0, 4).join(', ') + (w.notes[0] ? ' \u00b7 ' + w.notes[0] : ''); }
      if (w.notes && w.notes[0]) return w.notes[0];
      return o.gr === 'D' ? 'Trash roll on your wish list' : o.gr === '?' ? 'No wish list has this weapon yet' : 'Not one of the wish list rolls for this weapon';
    };
    const junkable = list.filter((o) => !['favorite', 'keep', 'junk'].includes(T[o.x.id]) && !o.x.e);
    m = host || document.createElement('div'); if (!host) { m.id = 'junkm'; m.className = 'grf' + (had ? ' noan' : ''); }
    const redraw = () => (host ? grfRender(host) : grfOpen()), close = () => { if (!host) m.remove(); };
    m.innerHTML = `<div class="jk${host ? ' grfp' : ''}"><div class="jkh"><b>${host ? 'God rolls' : 'God roll finder'}</b><span class="mute">${ws.length} legendary weapons graded with your wish lists</span>${host ? '' : '<button class="g" data-gk="x" title="Close">&#10005;</button>'}</div>
<div class="jkt">${GTABS.map(([k, lbl]) => `<button data-gt="${k}" class="${k === GTAB ? 'on' : ''}"><em class="grb" style="--gc:${GCOL[k[0]]}">${k === 'CD' ? 'C/D' : k}</em> ${esc(lbl)} <i>${by[k].length}</i></button>`).join('')}</div>
<p class="mute jkd">${esc(info[2])} Click a weapon to see its perks; <b>Apply Perks</b> in its pop-up puts the wish list perks in.</p>
${list.length ? `<div class="jkl">${list.map((o) => `<div class="jkr" data-jid="${esc(o.x.id)}"><em class="grb" style="--gc:${GCOL[o.gr]}">${o.gr}</em>${tile(o.x)}<div><b>${esc(o.x.n)}</b><small>${esc(why(o))}</small></div><span class="mute">${esc(whereTxt(o.x))}</span></div>`).join('')}</div>
${GTAB === 'CD' && junkable.length ? `<p class="jkb"><button class="b" data-gk="junk">Tag ${junkable.length} as junk</button> <span class="mute">Skips equipped items and anything tagged favorite or keep.</span></p>` : ''}` : `<p class="jke"><b>${GTAB === '?' ? 'Every weapon you own is rated.' : 'Nothing here.'}</b></p>`}</div>`;
    m.onclick = (e) => {
      if (!host && e.target === m) { m.remove(); return; }
      const tb = e.target.closest('button[data-gt]'); if (tb && m.contains(tb) && GTABS.some((t) => t[0] === tb.dataset.gt)) { GTAB = tb.dataset.gt; redraw(); return; }
      const b = e.target.closest('[data-gk]');
      if (b && b.dataset.gk === 'x') { close(); return; }
      if (b && b.dataset.gk === 'junk') { const o = TAGS(); junkable.forEach((q2) => { o[q2.x.id] = 'junk'; }); saveTAGS(o); renderGrid(); setNote(junkable.length + ' weapons tagged junk.'); redraw(); return; }
      const r = e.target.closest('[data-jid]'); if (r) { e.stopPropagation(); if (host && window.__gtx && window.__gtx.openHere) window.__gtx.openHere(r.dataset.jid, r.querySelector('.vt') || r); else { close(); goItem(r.dataset.jid); } }
    };
    if (!host) document.body.appendChild(m);
  }
  window.__gtGrfInto = (host) => grfRender(host);
  function goItem(id) {
    if (!sec.classList.contains('on')) show('vault');
    const t = sec.querySelector('.vt[data-id="' + CSS.escape(id) + '"]');
    if (t) { const r = t.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) t.scrollIntoView({ block: 'center' }); t.classList.add('gtflash'); setTimeout(() => t.classList.remove('gtflash'), 1400); }
    setTimeout(() => openPop(id, t || undefined), 40);
  }
  window.__gtgrf = () => { if (D) grfOpen(); };
  const SV_UP = '<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.3l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>';
  const SV_LK = '<svg viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>';
  const ELSVG = {
    1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="4.6" stroke-width="2.6"/><path d="M19.2 12.0L22.8 12.0M17.1 17.1L19.6 19.6M12.0 19.2L12.0 22.8M6.9 17.1L4.4 19.6M4.8 12.0L1.2 12.0M6.9 6.9L4.4 4.4M12.0 4.8L12.0 1.2M17.1 6.9L19.6 4.4" stroke-width="3"/></svg>',
    2: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 1 4.5 13.5h6L9 23l10.5-14h-6.4z"/></svg>',
    3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="4.4"/><path d="M12 1.5v4.2M12 18.3v4.2M1.5 12h4.2M18.3 12h4.2M4.6 4.6l3 3M16.4 16.4l3 3M4.6 19.4l3-3M16.4 7.6l3-3"/></svg>',
    4: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm0 3.2a7.3 7.3 0 1 1 0 14.6 7.3 7.3 0 0 1 0-14.6z"/><path d="M12 7.6a4.4 4.4 0 1 0 4.4 4.4A3 3 0 1 1 12 7.6z"/></svg>'
  };
  const CRSVG = '<span class="crf" title="Crafted"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/><path d="M12 8.4 15.6 12 12 15.6 8.4 12z" fill="currentColor"/></svg></span>';
  try { if (!document.getElementById('gtfrsvg')) (document.body || document.documentElement).insertAdjacentHTML('beforeend', '<svg id="gtfrsvg" width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><filter id="gtfr" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .85 2.86 .29 4 -6"/></filter></svg>'); } catch (e) {   }
  const CLSV = ['<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 3 6v7c0 4 3.6 7.4 9 9 5.4-1.6 9-5 9-9V6zM12 5.2l6 2.6v5c0 2.7-2.3 5-6 6.3-3.7-1.3-6-3.6-6-6.3v-5z"/><path d="M12 8l3.5 1.6v3.1c0 1.6-1.4 3-3.5 3.8-2.1-.8-3.5-2.2-3.5-3.8V9.6z"/></svg>', '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 2.5 20h4.2L12 9.6 17.3 20h4.2z"/><path d="M12 14.5 9.6 20h4.8z"/></svg>', '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 9 9 2.5 7l3 8L12 21l6.5-6 3-8L15 9zM12 8.2l1.6 2.8L12 18l-1.6-7z"/></svg>'];
  const mfirst = (arr) => { if (!q || SET.matchfirst === false) return arr; const a = [], b = []; arr.forEach((x) => (match(x) ? a : b).push(x)); return a.concat(b); };
  const tile = (x) => {
    const w = wish(x), tgv = tagsR()[x.id], tgd = tgv && TG.find((t) => t[0] === tgv), ic = (D && D.ic) || {};
    const bkI = x.bt && ic.bk && ic.bk[x.bt], elI = x.el && x.el !== 1 && ic.el && ic.el[x.el];
    const num = x.q > 1 ? x.q : x.p ? x.p : '';
    const left = w.v ? `<i class="wl${w.v < 0 ? ' dn' : ''}">${SV_UP}</i>` : SET.nrmark !== false && unrated(x) ? '<i class="wl nr" title="Not yet rated: none of your wish lists has this weapon. Keep it until you check it.">?</i>' : '';
    const elS = ELSVG[x.el], elH = elS ? `<span class="elv"${x.el !== 1 && ELEM[x.el] ? ` style="color:${ELEM[x.el][1]}"` : ''} title="${esc((ELEM[x.el] || [''])[0])}">${elS}</span>` : (elI ? `<img class="el" src="${esc(icon(elI))}" alt="">` : '');
    const foot = left || bkI || elH || num !== '' ? `<div class="ft"><span class="lf">${left}</span>${bkI ? `<img class="bkf" src="${esc(icon(bkI))}" alt="" title="${esc(BRK[x.bt] || 'Champion')}" draggable="false">` : ''}${elH}${num !== '' ? `<span class="pn">${num}</span>` : ''}</div>` : '';
    const lockH = x.lk && !(SET.locksync && tgv) ? `<b class="lk">${SV_LK}</b>` : '', tagH = tgd ? `<em class="tg" style="background:${tgd[2]}" title="${tgd[3]}">${tagSvg(tgd[0], 9)}</em>` : '';
    const badge = lockH || tagH ? `<div class="br">${lockH}${tagH}</div>` : '';
    return `<div class="vt ${esc(x.r)}${x.of && SET.ornaments !== false ? ' of' : ''}${x.b === ENGR || x.eg ? ' eng' : ''}${x.mx && x.q >= x.mx ? ' full' : ''}${foot ? ' hf' : ''}${x.mw ? ' mw' : ''}${window.__gtf && window.__gtf.isSel(x.id) ? ' bsel' : ''}${q && !match(x) ? ' fade' : ''}"${(x.pm || noDrag(x)) ? '' : ' draggable="true"'} data-id="${esc(x.id)}" title="${esc(x.n)} - ${esc(x.r)} ${esc(x.t)}${w.v ? (w.v > 0 ? ' - WISH LIST ROLL' : ' - trash roll') : ''}${w.notes.length ? ' - ' + esc(w.notes.join(' / ')) : ''}${x.orn ? ' (ornament: ' + esc(x.orn) + ')' : ''}"><img src="${esc(icon(SET.ornaments === false && x.bi ? x.bi : x.i))}" alt="" draggable="false">${x.wm ? `<img class="wm" src="${esc(icon(x.wm))}" alt="" draggable="false">` : ''}${x.fr && x.r !== 'Exotic' ? `<span class="fr"><img src="${esc(icon(x.fr))}" alt="" draggable="false"></span>` : ''}${ARMOR.has(x.b) && x.c >= 0 && x.c < 3 ? `<span class="cl" title="${CL[x.c] || ''}">${CLSV[x.c]}</span>` : ''}${x.gt > 0 || x.cr ? `<u class="tp${x.cr ? ' cr' : ''}">${x.gt > 0 ? '<i></i>'.repeat(Math.min(5, x.gt)) : ''}${x.cr ? CRSVG : ''}</u>` : ''}${badge}${foot}</div>`;
  };
  let plast = null, pmOpen = !(SET.pmkeep && SET.pmmin);

  const STL = [['W', 'Weapons'], ['H', 'Health'], ['C', 'Class'], ['G', 'Grenade'], ['S', 'Super'], ['M', 'Melee']];
  const SV_HELM = '<svg class="hm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c-4.6 0-7.8 3.3-7.8 7.9v5.6c0 .7.3 1.3.8 1.7l3.2 2.4h7.6l3.2-2.4c.5-.4.8-1 .8-1.7v-5.6c0-4.6-3.2-7.9-7.8-7.9z"/><path d="M7.4 10h9.2v2.3l-1.7 1.7h-1.5v2.6h-2.8V14H9.1l-1.7-1.7z" fill="#0c0d10"/></svg>';
  const SV_LIGHT = '<svg class="lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 2.5 17 12 12 21.5 7 12z"/></svg>';
  const SV_TRI = '<svg class="hm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5 21 20H3z"/><path d="M12 9.5 16.4 18H7.6z" fill="currentColor"/></svg>';
  const SV_MODS = '<svg class="hm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3"/></svg>';
  const SV_SEAL = '<svg class="sl" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4.5 5v6c0 5 3.2 8.6 7.5 11 4.3-2.4 7.5-6 7.5-11V5z" fill-opacity=".92"/><path d="M12 6.5 15.2 12 12 17.5 8.8 12z" fill="#1b1d22"/></svg>';
  function maxPow(c) {
    let t = 0;
    [...WEAPON, ...ARMOR].forEach((b) => { let m = 0; slotI(b).forEach((x) => { if (!x.pm && (WEAPON.has(b) || x.c === 3 || x.c === undefined || x.c === c.cls) && (x.p || 0) > m) m = x.p; }); t += m; });
    return Math.floor(t / 8);
  }
  function armorStats(c) {
    const w = D.items.filter((x) => x.loc === c.id && x.e && x.st);
    if (!w.length) return '';
    const t = [0, 0, 0, 0, 0, 0]; w.forEach((x) => x.st.forEach((v, i) => { t[i] += v; }));
    const ic = D.sti || [];
    const GO = [1, 5, 3, 4, 2, 0];
    return `<div class="cst" title="Armor stats: ${GO.map((i) => STL[i][1] + ' ' + t[i]).join(', ')}">${GO.map((i) => `<span title="${STL[i][1]}">${ic[i] ? `<img src="${esc(icon(ic[i]))}" alt="">` : `<em>${STL[i][0]}</em>`}${t[i]}</span>`).join('')}</div>`;
  }
  const idCmp = (a, b) => { try { const x = BigInt(a.id), y = BigInt(b.id); return x < y ? -1 : x > y ? 1 : 0; } catch (e) { return 0; } };
  function sortedChars() {
    const a = D.chars.slice(), m = SET.charsort;
    if (m === 'recent') a.sort((x, y) => (y.dp || 0) - (x.dp || 0));
    else if (m === 'rrecent') a.sort((x, y) => (x.dp || 0) - (y.dp || 0));
    else if (m === 'age') a.sort(idCmp);
    else if (m === 'custom') { const o = SET.charorder || []; a.sort((x, y) => { const i = o.indexOf(x.id), j = o.indexOf(y.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }
    return a;
  }
  const PHONE = window.matchMedia ? window.matchMedia('(max-width:760px)') : { matches: false };
  let phChar = '';
  const visChars = () => { const a = sortedChars(); if (PHONE.matches) { const c = a.find((x) => x.id === phChar) || a[0]; return c ? [c] : []; } return SET.single ? a.slice(0, 1) : a; };
  if (PHONE.addEventListener) PHONE.addEventListener('change', () => { if (D) { renderGrid(); requestAnimationFrame(fitTiles); } });
  const hiddenUsable = (x) => {
    if (!SET.single || x.loc === 'vault' || x.e || x.pm) return false;
    const vis = visChars(); if (!vis.length || vis.some((c) => c.id === x.loc)) return false;
    return x.c === 3 || x.c === undefined || x.c === vis[0].cls;
  };
  const inVault = (x) => x.loc === 'vault' || hiddenUsable(x);
  function charCell(c, h) {
    const mine = slotI(h).filter((x) => x.loc === c.id && !x.pm);
    const eq = mine.find((x) => x.e), inv = mfirst(mine.filter((x) => !x.e).sort(sortI));
    return `<div class="dc" data-drop="char" data-loc="${esc(c.id)}" data-b="${h}"><div class="eq" title="${esc(slotName(h))}: drop here to equip" data-drop="eq" data-loc="${esc(c.id)}" data-b="${h}">${eq ? tile(eq) : ''}<i class="eqp" data-act="eqpick" data-c="${esc(c.id)}" data-b="${h}" title="Choose something to equip">+</i></div><div class="inv">${inv.map(tile).join('')}</div></div>`;
  }
  function vaultCell(h) {
    const its = mfirst(slotI(h).filter((x) => inVault(x)).sort(sortI)), under = SET.vaultunder || PHONE.matches ? ' under' : '';
    const grp = (label, arr) => `<div class="vg"><div class="vgl">${esc(label)}</div><div class="vgt">${arr.map(tile).join('')}</div></div>`;
    const split = (key, order) => { const m = new Map(); its.forEach((x) => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m.entries()].sort(order); };
    let body = its.map(tile).join(''), cls = '';
    if (WEAPON.has(h) && SET.vgroup !== 'none' && its.length) {
      const keys = { type: (x) => x.t || 'Other', rarity: (x) => x.r || 'Other', element: (x) => (ELEM[x.el] || [])[0] || 'Kinetic', tag: (x) => { const t = tagsR()[x.id]; return t ? t[0].toUpperCase() + t.slice(1) : 'No tag'; } };
      const ord = SET.vgroup === 'rarity' ? (a, b) => (TIER[a[0]] !== undefined ? TIER[a[0]] : 5) - (TIER[b[0]] !== undefined ? TIER[b[0]] : 5) : (a, b) => String(a[0]).localeCompare(b[0]);
      body = split(keys[SET.vgroup] || keys.type, ord).map(([k, a]) => grp(k, a)).join(''); cls = ' grouped';
    } else if (ARMOR.has(h) && SET.armorsep && its.length) {
      body = split((x) => (x.c === undefined || x.c === 3 ? 3 : x.c), (a, b) => a[0] - b[0]).map(([k, a]) => grp(CL[k] || 'Any class', a)).join(''); cls = ' grouped';
    }
    return `<div class="dc v${cls}${under}" data-drop="vault" data-loc="vault" data-b="${h}">${body}</div>`;
  }
  function pmCell(c) {
    const its = D.items.filter((x) => x.loc === c.id && x.pm);
    const can = its;
    const eg = (D.gen || []).filter((x) => x.loc === c.id && x.b === ENGR).sort(sortI).slice(0, 10);
    const slots = eg.map(tile).join('') + '<i class="pms"></i>'.repeat(Math.max(0, 10 - eg.length));
    return `<div class="pmc"><div class="pml">${slots}</div><div class="row1">${its.map((x) => x.eg ? tile(x).replace(/<\/div>$/, '<b class="pmw" title="Collect Postmaster moves engrams to your engram slots when there is room; open them at the Tower">&#9888;</b></div>') : tile(x)).join('')}</div>${can.length && !SET.hidecollect ? `<button class="g pmb" data-act="collect" data-c="${esc(c.id)}">&#9993; <b>${can.length}</b> Collect Postmaster</button>` : ''}</div>`;
  }
  function roomFor(ch, b, n) {
    if (!(WEAPON.has(b) || ARMOR.has(b))) return [];
    const tags = TAGS(), keepRank = (x) => { const t = tags[x.id]; return t === 'junk' ? 0 : !t ? 1 : t === 'infuse' ? 2 : t === 'archive' ? 3 : 9; };
    const here = D.items.filter((o) => o.loc === ch && o.b === b && !o.e && !o.pm);
    const over = here.length + n - 9; if (over <= 0) return [];
    return here.filter((o) => keepRank(o) < 9).sort((a, c) => keepRank(a) - keepRank(c) || (a.p || 0) - (c.p || 0)).slice(0, over);
  }
  const pmInst = (x) => (/^\d+$/.test(String(x.id)) ? String(x.id) : x.mv && x.inst && x.inst !== '0' ? String(x.inst) : '');
  const pmCanSend = (x) => !!(x && x.pm && !x.eg && pmInst(x));
  function pmSend(x, to) {
    const ch = x.loc, it = slim(x), inst = pmInst(x), onward = to !== ch && !!inst;
    if (to !== ch && !inst) { setNote(x.n + ' can only be pulled to the character whose postmaster it is in.'); return; }
    const room = roomFor(ch, x.b, 1), roomS = room.map(slim);
    const who = (loc) => { if (loc === 'vault') return 'the vault'; const c = D.chars.find((k) => k.id === loc); return c ? CL[c.cls] || 'your character' : 'your character'; };
    quickPlace(x, to, false);
    act((onward ? 'send ' : 'pull ') + x.n + ' to ' + who(to), () => { room.forEach((o) => { o.loc = 'vault'; }); x.pm = 0; x.loc = to; x.e = 0; }, async () => {
      for (const s of roomS) { try { await gt.move({ item: s, from: ch, to: 'vault' }); } catch (e) {   } }
      const r = await gt.pmPull({ items: [it], char: ch });
      if (r && Array.isArray(r.revert) && r.revert.length) throw new Error((r.failed && r.failed[0] && r.failed[0].why) || 'it could not be pulled');
      if (!onward) return true;
      try { await gt.move({ item: { ...it, id: inst, inst: undefined, loc: ch, e: 0 }, from: ch, to }); }
      catch (e) { throw new Error('it came out of the postmaster onto ' + who(ch) + ', but could not go on to ' + who(to) + ' (' + clean(e) + ')'); }
      return true;
    }, false, String(x.id));
  }
  function collectPm(ch) {
    const all = D.items.filter((o) => o.loc === ch && o.pm);
    const engFree = Math.max(0, 10 - (D.gen || []).filter((x) => x.loc === ch && x.b === ENGR).length);
    const its = all.filter((o) => !o.eg).concat(all.filter((o) => o.eg).slice(0, engFree));
    if (!its.length) { setNote(all.length ? 'Your engram slots are full: open some engrams at the Tower first.' : 'Nothing in the postmaster.'); return; }
    const room = [];
    const need = {}; its.forEach((o) => { if (WEAPON.has(o.b) || ARMOR.has(o.b)) need[o.b] = (need[o.b] || 0) + 1; });
    Object.keys(need).forEach((b) => { roomFor(ch, +b, need[b]).forEach((o) => room.push(o)); });
    const roomS = room.map(slim), snaps = its.map(slim);
    const label = 'collect postmaster' + (room.length ? ' (moving ' + room.length + ' to the vault to make room)' : '');
    act(label, () => { room.forEach((o) => { o.loc = 'vault'; }); its.forEach((o) => { o.pm = 0; }); }, async () => {
      for (const s of roomS) { try { await gt.move({ item: s, from: ch, to: 'vault' }); } catch (e) {   } }
      return gt.pmPull({ items: snaps, char: ch });
    }, true);
  }
  function mkRoom(ch) {
    const its = D.items.filter((o) => o.loc === ch && !o.e && !o.pm && (WEAPON.has(o.b) || ARMOR.has(o.b))), snaps = its.map(slim);
    if (!its.length) { setNote('Nothing to move off this character.'); return; }
    if (!confirm('Move ' + its.length + ' unequipped weapons and armor from this character to the vault?')) return;
    act('make room (' + its.length + ' items)', () => its.forEach((o) => { o.loc = 'vault'; }), () => pmap(snaps, (s) => gt.move({ item: s, from: ch, to: 'vault' })), true);
  }
  let dragPend = false, qT = 0;
  let fitT = 0, vgW = 0, vgRO = null, vgEl = null;
  function watchGrid() {
    const el = g('vgrid'); if (!el || el === vgEl || !window.ResizeObserver) return; vgEl = el;
    if (!vgRO) vgRO = new ResizeObserver((en) => { const w = en[0] && en[0].contentRect.width; if (w && Math.round(w) !== vgW) { vgW = Math.round(w); fitTiles(); } });
    vgRO.disconnect(); vgRO.observe(el);
  }
  function fitTiles() {
    const v = document.getElementById('vault'), g0 = v && v.querySelector('#vgrid'); if (!v || !g0 || !D || !v.classList.contains('on')) return;
    const avail = (g0 === vgEl && vgW) || g0.clientWidth; if (!avail) return;
    const ph = PHONE.matches;
    const n = visChars().length, iw = +SET.invw || 3, gap = ph ? 0 : 30, vmin = SET.vaultunder || ph ? 0 : 240;
    const want = +SET.tile || 44, per = n * (iw + 1.9), fit = Math.floor((avail - n * (10 + gap) - vmin) / per);
    const t = Math.max(26, Math.min(want, fit));
    if (t !== fitT) { fitT = t; if (t < want) v.style.setProperty('--t', t + 'px'); else v.style.removeProperty('--t'); }
  }
  { const vs = document.getElementById('vault'); if (vs) new MutationObserver(() => { if (vs.classList.contains('on')) requestAnimationFrame(fitTiles); }).observe(vs, { attributes: true, attributeFilter: ['class'] }); }
  let fitQ = 0; window.addEventListener('resize', () => { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fitTiles); });
  let lastGrid = null;
  const gridHTML = (t) => (typeof t === 'string' ? t : t.open + t.kids.map(gridHTML).join('') + '</div>');
  function patchKids(host, was, now, out) {
    if (was.kids.length !== now.kids.length || host.children.length !== now.kids.length) return false;
    for (let i = 0; i < now.kids.length; i++) {
      const a = was.kids[i], b = now.kids[i];
      if (a === b && !host.children[i].gtDirty) continue;
      if (typeof a !== 'string' && typeof b !== 'string' && a.open === b.open) { if (!patchKids(host.children[i], a, b, out)) return false; } else out.push([host.children[i], gridHTML(b)]);
    }
    return true;
  }
  const cellDirty = (n) => { while (n && n.parentElement && !/(^| )(dgrid|dsl|dsr|obw)( |$)/.test(n.parentElement.className)) n = n.parentElement; if (n) n.gtDirty = true; };
  function patchGrid(el, now) {
    const was = lastGrid, root = el.firstElementChild, out = [], t = document.createElement('template');
    lastGrid = now;
    if (was && root && was.root === root && el.children.length === 1 && was.cls === now.cls && patchKids(root, was, now, out)) {
      now.root = root;
      if (was.open !== now.open) root.setAttribute('style', now.style);
      if (!out.length) return;
      t.innerHTML = out.map((o) => o[1]).join('');
      const nu = [...t.content.children];
      if (nu.length === out.length) { out.forEach((o, i) => o[0].replaceWith(nu[i])); return; }
    }
    t.innerHTML = gridHTML(now); el.replaceChildren(t.content); now.root = el.firstElementChild;
  }
  { const vs = document.getElementById('vault'), idle = window.requestIdleCallback || ((f) => setTimeout(f, 60)); let run = 0, held = [];
    const free = () => { held.forEach((c) => { c.style.contentVisibility = ''; }); held = []; };
    const go = () => {
      clearTimeout(run); const on = vs.classList.contains('on');
      if (on) { free(); if (vs.dataset.warm) { delete vs.dataset.warm; vs.inert = false; } return; }
      if (vs.dataset.warm) return;
      run = setTimeout(() => {
        if (vs.classList.contains('on')) return; held = [...vs.querySelectorAll('#vgrid .dgrid>div,#vgrid .obw>div')]; if (!held.length) return;
        held.forEach((c) => { c.style.contentVisibility = 'hidden'; }); vs.inert = true; vs.dataset.warm = '1';
        const step = () => { if (vs.classList.contains('on') || !held.length) return; held.splice(0, 4).forEach((c) => { c.style.contentVisibility = ''; const q = c.querySelector('.vt'); if (q) void getComputedStyle(q).color; }); idle(step); };
        idle(step);
      }, 700);
    };
    if (vs) new MutationObserver(go).observe(vs, { attributes: true, attributeFilter: ['class'] }); }
  let gridDirty = false;
  new MutationObserver(() => { if (gridDirty && sec.classList.contains('on')) { gridDirty = false; renderGrid(); } }).observe(sec, { attributes: true, attributeFilter: ['class'] });
  let shareT = 0;
  function shareRolls() {
    if (!SET.sharerolls || !window.gt || !gt.ratingsShare || !D || shareT) return;
    shareT = setTimeout(async () => {
      shareT = 0;
      let done = {}; try { done = JSON.parse(localStorage.getItem('gt_shared')) || {}; } catch (e) { done = {}; }
      const tg = TAGS();
      const pick = D.items.filter((x) => WEAPON.has(x.b) && !x.pm && x.ah && x.ah.length && !done[x.id] && (x.lk || x.e || tg[x.id] === 'favorite' || tg[x.id] === 'keep'));
      for (let i = 0; i < pick.length && i < 240; i += 60) {
        const part = pick.slice(i, i + 60);
        try { await gt.ratingsShare({ rolls: part.map((x) => ({ h: x.h, p: x.ah.slice(0, 24) })) }); part.forEach((x) => { done[x.id] = 1; }); } catch (e) { break; }
      }
      try { localStorage.setItem('gt_shared', JSON.stringify(done)); } catch (e) {   }
    }, 15000);
  }
  function renderGrid() { try { renderGrid0(); } finally { GRC = null; } }
  function renderGrid0() {
    shareRolls();
    if (dragId) { dragPend = true; return; }
    if (!sec.classList.contains('on') && g('vgrid') && g('vgrid').firstChild) { gridDirty = true; return; }
    const y = window.scrollY, el = g('vgrid'); if (!el || !D) return;
    GRC = rcNew();
    const vc = D.items.filter((x) => x.loc === 'vault').length, vis = visChars(), under = SET.vaultunder || PHONE.matches;
    const sep = !!SET.vaultsep;
    const obC = /^(chars|both)$/.test(SET.boxes) && (sep || !under), obS = /^(slots|both)$/.test(SET.boxes) || (SET.boxes === 'chars' && !obC);
    const L = [], R = [], K = [];
    const put = (to, c) => { if (Array.isArray(c)) c.forEach((k) => k && to.push(k)); else if (c) to.push(c); };
    const add = (left, right) => { put(sep ? L : K, left); put(sep ? R : K, right); };
    const gcls = `dgrid${under ? ' under' : ''}${sep ? ' sep' : ''}${PHONE.matches ? ' phone' : ''}${obS ? ' obs' : ''}${obC ? ' obc' : ''}`, gsty = `--n:${vis.length};--iw:${SET.invw}`;
    if (PHONE.matches) { const all = sortedChars(), on = vis[0] && vis[0].id; K.push(`<div class="phsw" role="tablist">${all.map((c) => `<button type="button" role="tab" data-act="phch" data-c="${esc(c.id)}" class="${c.id === on ? 'on' : ''}" style="--cc:${CC[c.cls] || '#3a3d43'}"><b>${esc(CL[c.cls] || 'Guardian')}</b><span>${SV_LIGHT}${c.light}</span></button>`).join('')}</div>`); }
    const curAll = (D.cur || []).slice(), cell = (c) => `<span title="${esc(c.n)}" data-l="${esc(c.n)}"><img src="${esc(icon(c.i))}" alt="">${Number(c.q).toLocaleString()}</span>`;
    const pick = (re) => { const k = curAll.findIndex((c) => re.test(c.n)); return k < 0 ? null : curAll.splice(k, 1)[0]; };
    const top3 = [pick(/glimmer/i), pick(/chronolog|legendary shard/i), pick(/bright dust/i)].filter(Boolean);
    while (top3.length < 3 && curAll.length) top3.push(curAll.shift());
    const vcell = `<span title="${vc} of ${VCAP} vault spaces" data-l="Vault space" style="--f:${Math.min(1, vc / VCAP).toFixed(3)}">${SV_HELM}${vc}/${VCAP}</span>`, kinds = new Map();
    (D.gen || []).filter((x) => x.b === 1469714392 || x.b === 3865314626).forEach((x) => kinds.set(x.h, { n: x.n, i: x.i, q: (kinds.has(x.h) ? kinds.get(x.h).q : 0) + (x.q || 1) }));
    const modsN = new Set((D.gen || []).filter((x) => x.b === 3313201758).map((x) => x.h)).size;
    const mpop = [...kinds.values()].sort((a, b) => b.q - a.q).map((k) => `<div><b>${Number(k.q).toLocaleString()}</b><img src="${esc(icon(k.i))}" alt=""><span>${esc(k.n)}</span></div>`).join('');
    const vgrid = top3.map(cell).join('') + vcell + `<span class="vcm" title="Consumables and materials" data-l="Consumables" style="--f:${Math.min(1, kinds.size / 50).toFixed(3)}">${SV_TRI}${kinds.size}/50<div class="mpop"><h4>Material counts</h4><div class="mpg">${mpop}</div></div></span><span title="Modifications" data-l="Mods" style="--f:${Math.min(1, modsN / 50).toFixed(3)}">${SV_MODS}${modsN}/50</span>`;
    const maxAll = Math.max(0, ...vis.map(maxPow));
    const lastP = D.chars.reduce((m, c) => Math.max(m, c.dp || 0), 0);
    const srHits = () => {
      const ord = new Map(); GROUPS.forEach(([, ids], gi) => ids.forEach((b, i) => ord.set(b, gi * 100 + i)));
      const at = (x) => (ord.has(x.b) ? ord.get(x.b) : 9000);
      return GRC.all.filter((x) => match(x)).sort((a, b) => at(a) - at(b) || (b.p || 0) - (a.p || 0) || String(a.n || '').localeCompare(String(b.n || '')));
    };
    const SRMAX = 300, srL = q ? srHits() : [];
    const srHead = () => `<div class="vsrh"><b>${srL.length ? srL.length.toLocaleString() + (srL.length === 1 ? ' result' : ' results') : 'No results'}</b><span class="vsrq">for “${esc(q)}”${srL.length > SRMAX ? ` · showing the first ${SRMAX}` : ''}</span><button type="button" class="vsrx" data-act="qclear" title="Clear the search" aria-label="Clear the search">&times;</button></div>`;
    const srBody = () => `<div class="vsrw"><div class="vsr" role="region" aria-label="Search results">${srL.length ? `<div class="vsrg">${srL.slice(0, SRMAX).map(tile).join('')}</div>` : '<p class="vsre">Nothing you own matches. Try fewer words, or a filter like is:handcannon or perk:rampage. <button type="button" class="g" data-vsrf style="margin-left:4px">Look it up in Finder</button></p>'}</div></div>`;
    const span = (!!q || (SET.ui === 'orbit' && pmOpen)) && !under && !sep && !!SET.postmaster, spanN = 1 + (SET.postmaster ? (pmOpen ? 2 : 1) : 0);
    const chH = vis.map((c) => `<div class="ch${SET.emblems && c.em ? ' em' : ''}" style="--cc:${CC[c.cls] || '#3a3d43'}"><div class="chb"><div class="cht" style="${SET.emblems && c.em ? `background-image:linear-gradient(90deg,rgba(0,0,0,.05),rgba(0,0,0,.45)),url(${esc(icon(c.em))})` : ''}">${lastP && c.dp === lastP ? '<i class="chn" title="Last played"></i>' : ''}<div class="chnm"><b>${esc(CL[c.cls] || 'Guardian')}</b>${c.tt ? `<small class="ttl${c.gl ? ' gld' : ''}">${esc(c.tt)}${c.gl ? SV_SEAL : ''}</small>` : ''}</div><span class="chp" title="Light level">${SV_LIGHT}${c.light}</span></div><button class="chm" data-act="chmenu" data-c="${esc(c.id)}" title="Character menu">&#8942;</button></div><div class="chr"><span class="chx" title="Highest power level you could reach with the gear you own">${SV_HELM}${maxPow(c)}</span><span class="chs">${(c.sb || []).map((q) => `<span class="cbn" title="${esc((q.sn ? q.sn + ' - ' : '') + q.n + (q.d ? '\n' + q.d : ''))}"><img src="${esc(icon(q.i))}" alt="" draggable="false"></span>`).join('')}</span></div>${armorStats(c)}</div>`), vH = `<div class="ch vlt${q ? ' srch' : ''}${span ? ' span' : ''}"${span ? ` style="grid-row:span ${spanN}"` : ''}><div class="chb"><div class="cht vh"><svg class="vlg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="6"/><path d="M16 4v6M16 22v6M4 16h6M22 16h6" stroke-linecap="round"/></svg><div class="chnm"><b>Vault</b></div><span class="chp" title="Highest power level you could reach">${SV_LIGHT}${maxAll}</span><button class="vrf${qload ? ' spin' : ''}" data-act="qrefresh" title="Reload your vault from Bungie (R)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button></div></div><div class="vbd">${q ? `<div class="vtop"><div class="vcg">${vgrid}</div>${srHead()}</div>${srBody()}` : `<div class="vcg">${vgrid}</div>`}</div></div>`;
    const obAt = K.length, obx = `<div class="obx" aria-hidden="true">${'<i></i>'.repeat(vis.length + (sep ? 0 : 1))}</div>`;
    if (obC) (sep ? L : K).push(obx);
    add(chH, vH);
    if (SET.postmaster) {
      add(vis.map((c, k) => { const n = D.items.filter((x) => x.loc === c.id && x.pm).length; return `<div class="pmh">${k === 0 ? `<span class="dsec tg" data-tg="1">${pmOpen ? '&#9662;' : '&#9656;'} Postmaster</span>` : ''}<span class="pmn">(${n}/21)</span></div>`; }), under || sep || span ? '' : '<div></div>');
      if (pmOpen) add(vis.map(pmCell), under || sep || span ? '' : '<div></div>');
    }
    const owned = new Set(GRC.all.map((x) => x.b));
    GROUPS.forEach(([label, ids]) => {
      add(`<div class="dsec">${label}</div>`, sep ? `<div class="dsec">${label}</div>` : '');
      if (label === 'General') ids = [3284755031, ...ids, ...XROWS.slice(1).map((r) => r[0])].filter((b) => SL.some((s) => s[0] === b) || owned.has(b));
      ids.forEach((b) => add(vis.map((c) => charCell(c, b)), [sep ? `<div class="vsl">${esc(slotName(b))}</div>` : '', vaultCell(b)]));
    });
    if (sep) K.push({ open: '<div class="dsl">', kids: L }, { open: '<div class="dsr">', kids: R });
    else if (obC) K.push({ open: '<div class="obw">', kids: K.splice(obAt) });
    const gen = D.gen || [];
    if (gen.length) {
      K.push('<div class="dsec">Inventory</div>');
      const merge = (bs) => { const m = {}; gen.filter((x) => bs.includes(x.b)).forEach((x) => { if (m[x.h]) m[x.h] = { ...m[x.h], q: m[x.h].q + x.q }; else m[x.h] = { ...x, id: 'a:' + x.h }; }); return mfirst(Object.values(m).sort(sortI)); };
      const g1 = merge([1469714392, 3865314626]), g2 = merge([3313201758, 2973005342]);
      if (g1.length) K.push(`<div class="xg">${g1.map(tile).join('')}</div>`);
      if (g2.length) K.push(`<div class="xg xg2">${g2.map(tile).join('')}</div>`);
    }
    patchGrid(el, { cls: gcls, style: gsty, open: `<div class="${gcls}" style="${gsty}">`, kids: K });
    watchGrid(); fitTiles(); orbitBar();
    window.scrollTo(0, y);
    try { pmBadge(vis); } catch (e) {   }
    if (window.__gtf) { try { window.__gtf.after(); } catch (e) { console.error('features: ' + (e && e.stack || e)); } }
  }
  let lastBadge = -1;
  function pmBadge(vis) {
    if (!window.gt || !gt.badge) return;
    const c = vis[0], n = SET.pmbadge && c && D ? Math.min(99, D.items.filter((x) => x.loc === c.id && x.pm).length) : 0;
    if (n === lastBadge) return; lastBadge = n;
    let png = '';
    if (n) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cx = cv.getContext('2d');
      cx.fillStyle = '#d9502f'; cx.beginPath(); cx.arc(16, 16, 15, 0, Math.PI * 2); cx.fill();
      cx.fillStyle = '#fff'; cx.font = 'bold ' + (n > 9 ? 17 : 22) + 'px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(n), 16, 17);
      png = cv.toDataURL('image/png');
    }
    gt.badge({ n, png }).catch(() => {});
  }
  window.__gtRender = () => { if (D) { renderGrid(); renderLoTab(); } };
  window.__gtv = {
    D: () => D, byId: (id) => byId(id), act: (...a) => act(...a), slim: (x) => slim(x), tile: (x) => tile(x), gt: () => gt, esc,
    TAGS: () => TAGS(), saveTAGS: (o) => saveTAGS(o), charFor: (x) => charFor(x), WEAPON: () => WEAPON, ARMOR: () => ARMOR, CL: () => CL, icon: (p) => icon(p),
    q: () => q, match: (x) => match(x), render: () => renderGrid(), pop: () => renderPop(), open: (id, el) => openPop(id, el), sel: () => sel, psel: () => psel, plast: () => plast,
    chars: () => sortedChars(), ent: (id) => ent(id), CC, clean: (e) => clean(e), set: () => SET, sortI: (a, b) => sortI(a, b),
    sync: async () => { D = await fetchD(); renderGrid(); renderLoTab(); },
    det: (id) => DET[id], pn: () => (D && D.pn) || {}, note: (t) => setNote(t), busy: () => busy, pmap: (l, f) => pmap(l, f), wish: (x) => wish(x), wlOn: () => !!WL, wlReload: () => wlLoad(), load: () => load(), PMSG: (t) => { PMSG = t; renderPop(); },
  };
  function shell() {
    const hp = '<b>Search</b> works like DIM. Plain words match names, types and every perk (weapon perks and their options, armor perks and mods, subclass aspects and fragments). Words are all required; <code>or</code> between words means either; a leading <code>-</code> excludes; use quotes for phrases. Suggestions appear as you type (Tab or Enter to use one).<br>'
      + '<b>is:</b> <code>is:exotic</code> <code>is:handcannon</code> <code>is:smg</code> <code>is:sword</code> <code>is:solar</code> <code>is:strand</code> <code>is:prismatic</code> <code>is:primary</code> <code>is:heavy</code> <code>is:barrier</code> <code>is:crafted</code> <code>is:deepsight</code> <code>is:adept</code> <code>is:masterwork</code> <code>is:locked</code> <code>is:equipped</code> <code>is:inloadout</code> <code>is:duplicate</code> <code>is:wishlist</code> <code>is:trashlist</code> <code>is:tagged</code> <code>is:hasnotes</code> <code>is:subclass</code> <code>is:titan</code> <code>not:locked</code><br>'
      + '<b>Filters:</b> <code>perk:rampage</code> <code>perk:\"kill clip\"</code> <code>exactperk:\"firefly\"</code> <code>name:ace</code> <code>notes:pvp</code> <code>tag:junk</code> <code>element:void</code> <code>slot:kinetic</code> <code>ammo:special</code> <code>breaker:overload</code> <code>power:&gt;=550</code> <code>stat:health:&gt;=30</code> <code>total:&gt;=65</code> <code>customtotal:&gt;=60</code> <code>energy:&gt;=10</code> <code>tier:5</code> <code>class:titan</code> <code>is:shotgun or is:sniper</code><br><b>Mouse:</b> click an item for details and perks, right-click for the item menu, drag to move or equip. <b>Keys:</b> <code>/</code> search, <code>Esc</code> close, <code>L</code> lock (item open), <code>Shift+1..5</code> tags (item open).';
    const bar = `<div class="vbar"><span class="vnm" title="Signed in as ${esc(D.name || '')}">${esc(D.name || '')}</span><input id="vq" placeholder="Search names, perks, subclasses, is:handcannon, perk:rampage, is:solar…" value="${esc(q)}" autocomplete="off" spellcheck="false"><span class="vtg"><button class="g ib" data-act="savq" title="Saved searches"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button></span><span class="vtg">${FARM.on ? '<button class="g ib ibw on" data-act="farm" title="Farming mode is on: unequipped weapons and armor go to the vault. Click to stop (it is also in each character\'s ··· menu)."><span>Farming on</span></button>' : ''}<button class="g ib" data-act="junk" title="Vault cleanup: trash rolls, duplicates and low-stat gear you could dismantle"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8V7M6.5 7l.8 12a1 1 0 0 0 1 .9h7.4a1 1 0 0 0 1-.9l.8-12M10 11v5.5M14 11v5.5"/></svg></button><button class="g ib" data-f="bulk" title="Select several items at once (Ctrl+click works any time)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/></svg></button></span><span class="vtg"><button class="g ib" data-act="sets" title="Loadouts"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7h11M8 12h11M8 17h11"/><circle cx="4.6" cy="7" r=".6" fill="currentColor"/><circle cx="4.6" cy="12" r=".6" fill="currentColor"/><circle cx="4.6" cy="17" r=".6" fill="currentColor"/></svg></button><button class="g ib" data-act="help" title="Search and shortcut help"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 16.9v.2"/></svg></button><button class="g ib" data-act="refresh" title="Reload from Bungie"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"/></svg></button></span></div>`;
    const slot = document.getElementById('gtsrch');
    sec.innerHTML = `${slot ? '' : '<div class="card vcard">' + bar + '</div>'}<div id="vfx"></div><div id="vhelp" class="card">${hp}</div><p id="vnote" class="mute"></p><div id="vgrid"></div><div id="vpop"></div>`;
    if (D && D.offline) setTimeout(roLine, 0);
    if (slot) { slot.replaceChildren(); slot.insertAdjacentHTML('beforeend', bar); slot.querySelector('.vbar').onclick = (e) => sec.onclick(e); }
    const vqi = g('vq');
    vqi.oninput = (e) => { if (!autoFix(e.target, e)) LASTAC = null; q = e.target.value.toLowerCase(); clearTimeout(qT); if (D && D.items.length > 700) qT = setTimeout(renderGrid, 110); else renderGrid(); sugDraw(e.target); };
    vqi.onkeydown = sugKey;
    vqi.onfocus = (e) => sugDraw(e.target);
    vqi.onblur = () => setTimeout(() => { const bx = document.getElementById('vqs'); if (bx && document.activeElement !== g('vq')) bx.remove(); }, 120);
    renderGrid();
  }

  const stamp = (x) => (x.loc || '') + '|' + (x.e ? 1 : 0) + '|' + (x.pm ? 1 : 0);
  function reconcile(n) {
    try { dropCheck(n); } catch (e) {   }
    const now = Date.now(), ids = Object.keys(LEDGER); if (!ids.length) return n;
    const by = new Map(n.items.map((x) => [x.id, x])), made = n.ts || 0;
    ids.forEach((id) => {
      const l = LEDGER[id];
      const age = l.at ? now - l.at : 0;
      const stale = !l.at || (made ? made < l.at + 20000 : age < LED_MS);
      if (l.at && (age > 600000 || (!stale && !l.pmx) || (l.pmx && age > 600000))) { delete LEDGER[id]; return; }
      const s = by.get(id);
      if (!s) return;
      if (stamp(s) === l.k) { if (l.at) delete LEDGER[id]; return; }
      s.loc = l.loc; s.e = l.e; s.pm = l.pm;
    });
    const eqd = new Map();
    n.items.forEach((x) => { if (!x.e || x.loc === 'vault') return; const k = x.loc + '|' + x.b; (eqd.get(k) || eqd.set(k, []).get(k)).push(x); });
    eqd.forEach((arr) => { if (arr.length > 1) { const keep = arr.find((x) => LEDGER[x.id] && LEDGER[x.id].e) || arr[0]; arr.forEach((x) => { if (x !== keep) x.e = 0; }); } });
    saveLed();
    return n;
  }
  async function fetchD(force) {
    const n = await gt.loadVault();
    if (!force && D && n.ts && D.ts && n.ts < D.ts) return D;
    return reconcile(n);
  }
  function qNote(label) { setNote(qn > 1 ? 'Working: ' + label + ' (' + (qn - 1) + ' more waiting)…' : 'Working: ' + label + '...'); }
  function act(label, apply, call, refresh, par) {
    sel = null; renderPop();
    const before = new Map(D.items.map((x) => [x.id, { loc: x.loc, e: x.e, pm: x.pm, k: stamp(x) }]));
    apply();
    const led = [];
    D.items.forEach((x) => { const b = before.get(x.id); if (b && b.k !== stamp(x)) { led.push({ id: x.id, b }); LEDGER[x.id] = { loc: x.loc, e: x.e ? 1 : 0, pm: x.pm ? 1 : 0, k: stamp(x), at: 0, pmx: b.pm && !x.pm ? 1 : 0 }; } });
    qn++; busy = label; qNote(label);
    if (lazyNext || PHONE.matches) { lazyNext = false; requestAnimationFrame(() => setTimeout(() => { renderGrid(); renderLoTab(); }, 0)); } else { renderGrid(); renderLoTab(); }
    const run = async () => {
      qNote(label);
      let good = true, why = '';
      let part = null;
      try { part = await call(); } catch (e) { good = false; why = clean(e); }
      if (good && part && Array.isArray(part.revert) && part.revert.length) {
        const bad = new Set(part.revert), slots = new Set();
        bad.forEach((id) => { delete LEDGER[id]; }); saveLed();
        bad.forEach((id) => { const o = byId(id); if (o) slots.add(o.b + '|' + o.loc); });
        led.forEach((l) => { const o = byId(l.id); if (bad.has(l.id) || (o && l.b.e && slots.has(o.b + '|' + o.loc))) delete LEDGER[l.id]; });
        try { D = await fetchD(true); } catch (e) { part.revert.forEach((id) => { const l = led.find((q) => q.id === id), o = byId(id); if (l && o) { o.loc = l.b.loc; o.e = l.b.e; o.pm = l.b.pm; } }); }
      }
      qn--;
      if (good) { const t = Date.now(); led.forEach((l) => { if (LEDGER[l.id]) LEDGER[l.id].at = t; }); saveLed(); }
      else {
        led.forEach((l) => { delete LEDGER[l.id]; });
        try { D = await fetchD(true); } catch (e) { led.forEach((l) => { const o = byId(l.id); if (o) { o.loc = l.b.loc; o.e = l.b.e; o.pm = l.b.pm; } }); }
        qbad = why;
      }
      if (good && refresh && qn === 0) { try { D = await fetchD(); } catch (e) {   } }
      if (qn === 0) busy = '';
      renderGrid(); renderLoTab();
      const pnote = part && Array.isArray(part.failed) && part.failed.length ? 'Done, except ' + part.failed.slice(0, 3).map((f) => f.n + ' (' + f.why.replace(/^.*?:\s*/, '') + ')').join(', ') + (part.failed.length > 3 ? ' and ' + (part.failed.length - 3) + ' more' : '') : '';
      if (qn === 0) { setNote(qbad ? 'Failed: ' + qbad : pnote || 'Done: ' + label); qbad = ''; }
      else if (pnote) setNote(pnote);
      else if (!good) setNote('Failed: ' + why);
      if (good) { clearTimeout(resync); resync = setTimeout(async () => { if (qn > 0 || sel) return; try { D = await fetchD(); renderGrid(); renderLoTab(); } catch (e) {   } }, 8000); }
      return good;
    };
    if (par) {
      const prevQ = Q, prevIt = ITQ[par] || Promise.resolve();
      const p = Promise.all([prevQ.catch(() => {}), prevIt.catch(() => {})]).then(parSlot).then(() => run().finally(parFree));
      PAR.add(p); ITQ[par] = p;
      p.finally(() => { PAR.delete(p); if (ITQ[par] === p) delete ITQ[par]; });
      return p;
    }
    Q = Q.then(() => Promise.allSettled([...PAR])).then(run, run);
    return Q;
  }
  let lastSync = Date.now();
  async function autoSync(why) {
    if (!D || qn > 0 || sel || document.hidden || !sec.classList.contains('on') && !document.getElementById('loadouts').classList.contains('on')) return;
    if (document.getElementById('dlmod') || document.getElementById('apm') || document.getElementById('dled')) return;
    if (Date.now() - lastSync < (why === 'focus' ? 15000 : 55000)) return;
    lastSync = Date.now();
    try { D = await fetchD(); renderGrid(); renderLoTab(); } catch (e) {   }
  }
  let SEEN = null;
  const DROPW = { S: ['God roll', '#e8b84a'], R: ['S rated', '#c58cff'], A: ['Keeper', '#4caf50'], C: ['Not a keeper', '#8b8f97'], D: ['Trash roll', '#d9534f'], '?': ['Not yet rated', '#ffd27a'] };
  const RWH = [['god', 'is a god roll'], ['good', 'is a roll from your wish lists'], ['pop', 'has both popular perks'], ['trash', 'is a trash roll on your lists'], ['dupe', 'is a true double of one you own'], ['exo', 'is an exotic'], ['t5', 'is Tier 5'], ['arm', 'is armor with total stats of at least'], ['q', 'matches this search']];
  const RTG = [['', 'no tag'], ['favorite', 'Favorite'], ['keep', 'Keep'], ['archive', 'Archive'], ['infuse', 'Infuse'], ['junk', 'Junk']];
  const RLOG = 'gt.rulelog', RLT = (t) => ['junk', 'infuse'].includes(t);
  const rList = () => (Array.isArray(SET.droprules) ? SET.droprules : []), rOn = () => rList().some((r) => r && r.on && (r.t || r.l));
  const rLog = () => { try { const a = JSON.parse(localStorage.getItem(RLOG)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const rSave = (a) => { try { localStorage.setItem(RLOG, JSON.stringify(a.slice(0, 12))); } catch (e) {   } };
  const RPEND = new Set(); let SEENR = null;
  function ruleHit(r, x) {
    const wp = WEAPON.has(x.b), gr = wp && x.r === 'Legendary' && x.pk && WL ? grade(x) : '';
    if (r.w === 'god') return gr === 'S';
    if (r.w === 'good') return gr === 'S' || gr === 'R';
    if (r.w === 'trash') return gr === 'D';
    if (r.w === 'pop') { const p = wp && popOn() ? popInfo(x) : null; return !!p && p.have === 2; }
    if (r.w === 'dupe') return junkScan().out.some((o) => o.k === 'safe' && o.x.id === x.id);
    if (r.w === 'exo') return x.r === 'Exotic';
    if (r.w === 't5') return x.gt === 5;
    if (r.w === 'arm') return ARMOR.has(x.b) && !!x.st && +r.n > 0 && tot(x) >= +r.n;
    if (r.w === 'q') { const G = qsplit(String(r.q || '').toLowerCase()); return !!G.length && G.some((l) => l.every((t) => one(x, t))); }
    return false;
  }
  async function ruleRun(ids) {
    const L = rList().filter((r) => r && r.on && (r.t || r.l)); if (!L.length || !D) return;
    let its = ids.map(byId).filter((x) => x && !x.ro);
    if (L.some((r) => r.w === 'pop') && popOn()) await Promise.all([...new Set(its.filter((x) => WEAPON.has(x.b)).map((x) => x.h))].map((h) => popGet(h).catch(() => {})));
    its = its.map((x) => byId(x.id)).filter(Boolean);
    const T = TAGS(), done = [], locks = [];
    its.forEach((x) => { if (T[x.id]) return; const r = L.find((o) => { try { return ruleHit(o, x); } catch (e) { return false; } }); if (!r) return; const lock = !!r.l && !RLT(r.t) && !x.lk && !x.cr; if (!r.t && !lock) return; if (r.t) T[x.id] = r.t; if (lock) (x.pm ? RPEND.add(x.id) : locks.push(x)); done.push({ t: Date.now(), id: x.id, n: x.n, g: r.t || '', l: lock ? 1 : 0 }); });
    if (!done.length) return;
    if (done.some((o) => o.g)) saveTAGS(T);
    await ruleLock(locks);
    rSave([...done.reverse(), ...rLog()]); if (!sel) renderGrid(); ruleDraw();
    done.forEach((o) => { const w = ruleTxt(o), s = document.querySelector(`#gtdrops .gtdrop[data-id="${window.CSS.escape(o.id)}"] .dt span`); if (s) s.append(' \u00b7 ' + w); });
    setNote(done.length === 1 ? done[0].n + ': ' + ruleTxt(done[0]).toLowerCase() + ' by your rules.' : done.length + ' new drops sorted by your rules.');
  }
  const ruleTxt = (o) => [o.g ? 'Tagged ' + (RTG.find((t) => t[0] === o.g) || ['', o.g])[1] : '', o.l ? (o.g ? 'locked' : 'Locked') : ''].filter(Boolean).join(', ');
  async function ruleLock(list) { if (!gt.itemLock) return; for (const x of list) { try { await gt.itemLock({ id: x.id, state: true, char: charFor(x) }); x.lk = 1; } catch (e) { const a = rLog(), o = a.find((q2) => q2.id === x.id); if (o) { o.l = 0; rSave(a); } } } }
  function ruleCheck(n) {
    const its = n.items.filter((x) => (WEAPON.has(x.b) || ARMOR.has(x.b)) && !x.ro);
    if (!SEENR) { SEENR = new Set(its.map((x) => x.id)); return; }
    const fresh = its.filter((x) => !SEENR.has(x.id)).map((x) => x.id); fresh.forEach((id) => SEENR.add(id));
    const back = its.filter((x) => RPEND.has(x.id) && !x.pm).map((x) => x.id); back.forEach((id) => RPEND.delete(id));
    if (back.length) setTimeout(() => ruleLock(back.map(byId).filter((x) => x && !x.lk)).then(() => { if (!sel) renderGrid(); }), 100);
    if (fresh.length && fresh.length <= 20 && rOn()) setTimeout(() => ruleRun(fresh).catch(() => {}), 100);
  }
  function ruleHTML() {
    const L = rList(), G = rLog(), pick = (k, i, list, cur, lbl) => `<select data-ru="${k}" data-i="${i}" aria-label="${lbl}">${list.map(([v, t]) => `<option value="${v}"${v === (cur || '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    const ago = (t) => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.floor(m / 60) + 'h ago' : Math.floor(m / 1440) + 'd ago'; };
    return `<p class="mute">Tag or lock new weapons and armor by your own rules while Pathfinder is open. The first rule that fits wins, and anything you tagged yourself is left alone.</p>
${L.map((r, i) => `<div class="rul${r.on ? '' : ' off'}"><b>${i + 1}</b><span>If it</span>${pick('w', i, RWH, r.w, 'When')}${r.w === 'arm' ? `<input type="number" data-ru="n" data-i="${i}" min="1" max="200" value="${+r.n || 80}" aria-label="Total stats">` : ''}${r.w === 'q' ? `<input type="text" data-ru="q" data-i="${i}" maxlength="120" value="${esc(r.q || '')}" placeholder="is:handcannon perk:rampage" aria-label="Search">` : ''}<span>tag it</span>${pick('t', i, RTG, r.t, 'Tag')}<label title="${RLT(r.t) ? 'Junk and Infuse are never locked' : 'Lock it in game'}"><input type="checkbox" data-ru="l" data-i="${i}"${r.l && !RLT(r.t) ? ' checked' : ''}${RLT(r.t) ? ' disabled' : ''}> Lock it</label><i></i><button class="g" data-ru="up" data-i="${i}" title="Move up" aria-label="Move up"${i ? '' : ' disabled'}>&#8593;</button><button class="g" data-ru="del" data-i="${i}" title="Remove this rule" aria-label="Remove">&#10005;</button><label class="tgl"><input type="checkbox" data-ru="on" data-i="${i}"${r.on ? ' checked' : ''} aria-label="Rule on"><i></i></label></div>`).join('')}
<p><button class="b" data-ru="add"${L.length >= 12 ? ' disabled' : ''}>Add a rule</button>${L.length ? '' : ' <button class="g" data-ru="start">Start with a good set</button>'}</p>
${G.length ? `<div class="rulg"><span class="mute">Last sorted</span>${G.slice(0, 6).map((o) => `<div><b>${esc(o.n)}</b><small>${esc(ruleTxt(o) || 'Lock did not go through')} \u00b7 ${ago(o.t)}</small><button class="g" data-ru="undo" data-id="${esc(o.id)}">Undo</button></div>`).join('')}</div>` : ''}`;
  }
  function ruleDraw() { const b = document.getElementById('gtrules'); if (b && !b.contains(document.activeElement)) b.innerHTML = ruleHTML(); }
  const ruleSet = (L, draw) => { SET.droprules = L; saveSet(); if (draw) { const b = document.getElementById('gtrules'); if (b) b.innerHTML = ruleHTML(); } };
  document.addEventListener('change', (e) => { const t = e.target, k = t.dataset && t.dataset.ru; if (!k || !t.closest('#gtrules')) return; const L = rList().map((r) => ({ ...r })), r = L[+t.dataset.i]; if (!r) return;
    r[k] = t.type === 'checkbox' ? (t.checked ? 1 : 0) : k === 'n' ? Math.max(1, Math.min(200, +t.value || 80)) : String(t.value).slice(0, 120); if (k === 'w' && r.w === 'arm' && !r.n) r.n = 80; if (RLT(r.t)) r.l = 0; ruleSet(L, k !== 'q' && k !== 'n'); });
  document.addEventListener('click', async (e) => { const b = e.target.closest && e.target.closest('#gtrules button[data-ru]'); if (!b) return; const k = b.dataset.ru, i = +b.dataset.i, L = rList().map((r) => ({ ...r }));
    if (k === 'add') ruleSet([...L, { on: 1, w: 'good', t: 'keep', l: 1 }], 1);
    else if (k === 'start') ruleSet([{ on: 1, w: 'good', t: 'keep', l: 1 }, { on: 1, w: 'dupe', t: 'junk', l: 0 }, { on: 1, w: 'trash', t: 'junk', l: 0 }], 1);
    else if (k === 'del') { L.splice(i, 1); ruleSet(L, 1); }
    else if (k === 'up' && i > 0) { L.splice(i - 1, 0, L.splice(i, 1)[0]); ruleSet(L, 1); }
    else if (k === 'undo') { const G = rLog(), o = G.find((q2) => q2.id === b.dataset.id); if (!o) return; b.disabled = true; const T = TAGS(), x = byId(o.id); if (o.g && T[o.id] === o.g) { delete T[o.id]; saveTAGS(T); }
      RPEND.delete(o.id); if (o.l && x && x.lk && !x.pm && gt.itemLock) { try { await gt.itemLock({ id: x.id, state: false, char: charFor(x) }); x.lk = 0; } catch (er) { setNote('Could not unlock ' + o.n + ': ' + clean(er)); } }
      rSave(G.filter((q2) => q2 !== o)); renderGrid(); const bx = document.getElementById('gtrules'); if (bx) bx.innerHTML = ruleHTML(); } });
  window.__gtRules = { html: ruleHTML, run: ruleRun, check: ruleCheck, hit: ruleHit };

  function dropCheck(n) {
    if (!n || !n.items) return;
    try { ruleCheck(n); } catch (e) {   }
    try { if (window.__gtOv) window.__gtOv.items(n); } catch (e) {   }
    const ids = n.items.filter((x) => WEAPON.has(x.b) || (x.pm && x.pk)).map((x) => x.id);
    if (!SEEN) { SEEN = new Set(ids); return; }
    const fresh = n.items.filter((x) => !SEEN.has(x.id) && x.pk && (WEAPON.has(x.b) || x.pm) && (x.r === 'Legendary' || x.r === 'Exotic'));
    ids.forEach((id) => SEEN.add(id));
    if (!fresh.length || SET.dropalert === false || fresh.length > 6) return;
    setTimeout(() => dropAway(fresh.map(dropToast)), 0);
  }
  function dropToast(x) {
    const gr = x.r === 'Exotic' ? 'A' : WL ? grade(x) : '?', w = DROPW[gr], ws = wish(x);
    const nm = ws.v && ws.perks ? [...ws.perks].filter((p) => typeof p === 'string').slice(0, 3).join(', ') : '';
    let box = document.getElementById('gtdrops'); if (!box) { box = document.createElement('div'); box.id = 'gtdrops'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'gtdrop'; t.style.setProperty('--dc', w[1]); t.dataset.id = x.id;
    t.innerHTML = `${tile(x).replace(' draggable="true"', '')}<div class="dt"><small>New drop</small><b>${esc(x.n)}</b><span>${esc(x.r === 'Exotic' ? 'Exotic' : w[0])}${nm ? ' &middot; ' + esc(nm) : ''}</span></div><button class="dx" aria-label="Dismiss">&times;</button>`;
    t.onclick = (e) => { if (!e.target.closest('.dx')) { show('vault'); setTimeout(() => openItemView(x.id), 60); } t.remove(); };
    box.appendChild(t); while (box.children.length > 4) box.firstElementChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 15000);
    return { n: x.n, s: (x.r === 'Exotic' ? 'Exotic' : w[0]) + (nm ? ' - ' + nm : ''), c: w[1], i: typeof x.i === 'string' && x.i[0] === '/' ? x.i : '' };
  }
  function dropAway(list) {
    if (!list.length || !(document.hidden || !document.hasFocus())) return;
    if (window.__gtOv && window.__gtOv.on()) return;
    const web = document.documentElement.classList.contains('gtweb');
    if (!web && gt.dropShow) gt.dropShow({ items: list.slice(0, 4), over: SET.dropover !== false }).catch(() => {});
    else if (gt.notify) list.slice(0, 3).forEach((d) => gt.notify({ title: 'New drop: ' + d.n, body: d.s }).catch(() => {}));
  }
  let dropT = 0, dropBusy = false;
  async function dropTick() {
    clearTimeout(dropT);
    const playing = D && D.play && (SET.dropalert !== false || rOn() || (window.__gtOv && window.__gtOv.on()));
    dropT = setTimeout(dropTick, playing ? 10000 : 60000);
    const open = () => sel && document.hasFocus();
    if (!playing || dropBusy || qn > 0 || open() || !gt.loadVault) return;
    if (document.getElementById('dlmod') || document.getElementById('apm') || document.getElementById('dled')) return;
    dropBusy = true;
    try {
      if (gt.vaultPeek) { const k = await gt.vaultPeek(); if (!k.play && D) D.play = 0; if (k.same) { dropBusy = false; return; } if (qn > 0 || open()) { dropBusy = false; return; } }
      const n = await fetchD(); if (n !== D) { D = n; lastSync = Date.now(); if (!sel) { renderGrid(); renderLoTab(); } } } catch (e) {   }
    dropBusy = false;
  }
  setTimeout(dropTick, 15000);
  window.__gtdrop = { check: dropCheck, toast: (id) => { const x = byId(id); if (x) dropToast(x); }, away: dropAway, seen: () => SEEN && SEEN.size,
    now: (k) => { if (!D) return; D.play = k.play; if (k.play && !k.same) dropTick(); }, words: DROPW,
    info: (x) => { if (x.pm) x = { ...x, pm: 0 }; const gr = !WEAPON.has(x.b) ? '' : x.r === 'Exotic' ? 'E' : WL ? grade(x) : '?', w = gr ? wish(x) : null; return { gr, perks: w && w.v ? [...w.perks] : [], notes: (w && w.notes) || [], pop: gr && x.r === 'Legendary' && popOn() ? popInfo(x) : null }; },
    pop: (h) => (popOn() ? popGet(h) : Promise.resolve(null)) };
  window.addEventListener('focus', () => autoSync('focus'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoSync('focus'); });
  setInterval(() => autoSync('timer'), 60000);
  const charFor = (x) => (x.loc === 'vault' || !ent(x.loc) ? sortedChars()[0].id : x.loc);
  async function toggleLock(x) {
    const want = x.lk ? 0 : 1, id = x.id;
    x.lk = want; PMSG = ''; renderPop(); renderGrid(); renderLoTab();
    try { await gt.itemLock({ id, state: !!want, char: charFor(x) }); PMSG = want ? 'Locked.' : 'Unlocked.'; }
    catch (er) { x.lk = want ? 0 : 1; PMSG = 'Failed: ' + clean(er); }
    renderPop(); renderGrid(); renderLoTab();
  }
  function setTag(x, v) { const o = TAGS(); if (o[x.id] === v) delete o[x.id]; else o[x.id] = v; saveTAGS(o); renderPop(); renderGrid(); renderLoTab(); }
  let lazyNext = false;
  function quickPlace(it, loc, equip) {
    try {
      const t = sec.querySelector('#vgrid .vt[data-id="' + CSS.escape(String(it.id)) + '"]'); if (!t) return;
      let dst = null;
      const eq = loc !== 'vault' ? sec.querySelector('#vgrid .eq[data-loc="' + CSS.escape(loc) + '"][data-b="' + it.b + '"]') : null;
      if (equip && eq) { const old = eq.querySelector('.vt'), inv = eq.parentElement.querySelector('.inv'); if (old && inv) inv.prepend(old); dst = eq; }
      else if (loc === 'vault') { const v = sec.querySelector('#vgrid .dc.v[data-b="' + it.b + '"]'); dst = v && (v.querySelector('.vgt') || v); }
      else if (eq) dst = eq.parentElement.querySelector('.inv');
      if (dst) { cellDirty(t); dst.appendChild(t); cellDirty(t); t.classList.remove('dragging'); lazyNext = true; }
    } catch (e) {   }
  }
  function standIn(it) {
    const c = D.chars.find((x) => x.id === it.loc); if (!c) return null;
    const fits = (o) => o !== it && o.b === it.b && !o.e && !o.pm && !noDrag(o) && (o.c === 3 || o.c === undefined || o.c === c.cls);
    const rank = (o) => (o.loc === it.loc ? 0 : o.loc === 'vault' ? 1 : 2) * 10 + (o.r === 'Exotic' ? 1 : 0);
    return allI().filter(fits).sort((p, q) => rank(p) - rank(q) || (q.p || 0) - (p.p || 0))[0] || null;
  }
  function moveEquipped(it, to, equipThere) {
    const r = standIn(it);
    if (!r) { setNote('Nothing else can be equipped in that slot on this character, so ' + it.n + ' has to stay equipped.'); return; }
    const src = it.loc, si = slim(it), sr = slim(r);
    act((equipThere ? 'equip ' : 'move ') + it.n, () => {
      r.loc = src; r.e = 1; it.e = 0; it.loc = to;
      if (equipThere) { allI().forEach((o) => { if (o !== it && o.loc === to && o.b === it.b && o.e) o.e = 0; }); it.e = 1; }
    }, async () => {
      await gt.equip({ item: sr, to: src });
      const s2 = { ...si, e: 0 };
      return equipThere ? gt.equip({ item: s2, to }) : gt.move({ item: s2, from: src, to });
    });
  }
  function doMove(it, to) {
    if (it.pm) return pmSend(it, to);
    if (it.e && it.loc !== 'vault' && it.loc !== to) return moveEquipped(it, to, false);
    quickPlace(it, to, false);
    const s = slim(it), from = it.loc;
    act('move ' + it.n + ' to ' + (to === 'vault' ? 'the vault' : (CL[(D.chars.find((c) => c.id === to) || {}).cls] || 'your character')), () => { it.loc = to; }, () => gt.move({ item: s, from, to }), false, String(it.id));
  }
  function eqPick(t) {
    const old = document.getElementById('eqpick'); if (old) { const same = old.dataset.k === t.dataset.c + t.dataset.b; old.remove(); if (same) return; }
    const c = D.chars.find((x) => x.id === t.dataset.c), b = +t.dataset.b; if (!c) return;
    const list = allI().filter((x) => x.b === b && !x.pm && !noDrag(x) && !(x.loc === c.id && x.e) && (x.c === 3 || x.c === undefined || x.c === c.cls) && match(x)).sort((p, q2) => (q2.r === 'Exotic') - (p.r === 'Exotic') || (q2.p || 0) - (p.p || 0)).slice(0, 60);
    const m = document.createElement('div'); m.id = 'eqpick'; m.dataset.k = t.dataset.c + t.dataset.b;
    m.innerHTML = `<h6>Equip on ${esc(CL[c.cls] || 'Guardian')}: ${esc(slotName(b))}</h6>${list.length ? `<div class="eqg">${list.map((x) => tile(x).replace(' draggable="true"', '')).join('')}</div>` : '<p>Nothing else you own fits this slot' + (q ? ' with this search' : '') + '.</p>'}${q ? '<p>Only items matching your search are listed.</p>' : ''}`;
    const r = t.getBoundingClientRect(); document.body.appendChild(m);
    const w = m.offsetWidth, hgt = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; m.style.top = (r.bottom + hgt + 8 < innerHeight ? r.bottom + 4 : Math.max(8, r.top - hgt - 4)) + 'px';
    m.addEventListener('click', (e) => { const v = e.target.closest('.vt[data-id]'); if (!v) return; e.stopPropagation(); const it = byId(v.dataset.id); m.remove(); if (it) doEquip(it, c.id); });
    setTimeout(() => { const off = (e) => { if (!m.contains(e.target) && !e.target.closest('[data-act=eqpick]')) { m.remove(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  }
  function doEquip(it, to) {
    if (it.e && it.loc === to) return;
    if (it.e && it.loc !== 'vault') return moveEquipped(it, to, true);
    quickPlace(it, to, true);
    const s = slim(it);
    act('equip ' + it.n, () => {
      it.loc = to;
      allI().forEach((o) => { if (o !== it && o.loc === to && o.b === it.b && o.e) o.e = 0; });
      it.e = 1;
    }, () => gt.equip({ item: s, to }));
  }

  let overEl = null, dzEls = [];
  const clearDz = () => { dzEls.forEach((z) => z.classList.remove('dz', 'eqok')); dzEls = []; };
  const clearOver = () => { if (overEl) overEl.classList.remove('over'); overEl = null; };
  function dropInfo(zone) {
    const it = byId(dragId); if (!it || noDrag(it)) return null;
    const kind = zone.dataset.drop, loc = zone.dataset.loc;
    if (it.pm) return pmCanSend(it) && kind !== 'eq' && (loc === 'vault' || D.chars.some((c) => c.id === loc)) ? { kind: 'move', loc } : null;
    if (kind === 'eq') {
      const c = D.chars.find((x) => x.id === loc);
      if (!c || +zone.dataset.b !== it.b) return null;
      if (!(it.c === 3 || it.c === undefined || it.c === c.cls)) return null;
      if (it.e && it.loc === loc) return null;
      return { kind: 'equip', loc };
    }
    return it.loc === loc ? null : { kind: 'move', loc };
  }
  function zoneFor(el) {
    let z = el && el.closest ? el.closest('[data-drop]') : null;
    while (z) { const info = dropInfo(z); if (info) return { z, info }; z = z.parentElement ? z.parentElement.closest('[data-drop]') : null; }
    return null;
  }
  let pd = null, swallowClick = false;
  const lightZones = (it) => { dzEls = [...sec.querySelectorAll('#vgrid .dc[data-b="' + it.b + '"]')].filter((z) => z.dataset.drop === 'vault' || dropInfo(z) || z.dataset.loc === it.loc); dzEls.forEach((z) => { z.classList.add('dz'); const q = z.querySelector(':scope > .eq'); if (q && dropInfo(q)) { q.classList.add('eqok'); dzEls.push(q); } }); };
  sec.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || !D) return;
    if (e.pointerType === 'touch') return;
    const t = e.target.closest && e.target.closest('#vgrid .vt'); if (!t) return;
    const it = byId(t.dataset.id); if (!it || noDrag(it) || (it.pm && !(pmCanSend(it) && (WEAPON.has(it.b) || ARMOR.has(it.b))))) return;
    pd = { id: it.id, t, x: e.clientX, y: e.clientY, on: false, g: null, raf: 0, lx: e.clientX, ly: e.clientY };
  });
  function pdMove(e) {
    if (!pd) return;
    if (!pd.on) {
      if (Math.abs(e.clientX - pd.x) + Math.abs(e.clientY - pd.y) < 5) return;
      const it = byId(pd.id); if (!it) { pd = null; return; }
      pd.on = true; dragId = it.id; pd.t.classList.add('dragging'); document.body.classList.add('vdragging'); lightZones(it);
      const r = pd.t.getBoundingClientRect(), g = pd.t.cloneNode(true); g.classList.add('vghost'); g.classList.remove('dragging');
      g.style.cssText = 'position:fixed;left:0;top:0;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;z-index:9999;pointer-events:none;opacity:.9';
      pd.ox = r.width / 2; pd.oy = r.height / 2; pd.g = g; document.body.appendChild(g);
    }
    e.preventDefault();
    pd.lx = e.clientX; pd.ly = e.clientY;
    if (!pd.raf) pd.raf = requestAnimationFrame(() => {
      if (!pd) return; pd.raf = 0;
      pd.g.style.transform = 'translate3d(' + (pd.lx - pd.ox) + 'px,' + (pd.ly - pd.oy) + 'px,0) scale(1.06)';
      const el = document.elementFromPoint(pd.lx, pd.ly), r = el ? zoneAt({ target: el, clientX: pd.lx, clientY: pd.ly }) : null;
      if (!r) clearOver(); else if (overEl !== r.z) { clearOver(); r.z.classList.add('over'); overEl = r.z; }
    });
  }
  function pdEnd(e, cancel) {
    if (!pd) return;
    const p = pd; pd = null;
    if (p.raf) cancelAnimationFrame(p.raf);
    if (!p.on) return;
    swallowClick = true; setTimeout(() => { swallowClick = false; }, 0);
    const el = cancel ? null : document.elementFromPoint(e.clientX, e.clientY), r = el ? zoneAt({ target: el, clientX: e.clientX, clientY: e.clientY }) : null, it = byId(dragId);
    if (p.g) p.g.remove(); p.t.classList.remove('dragging'); document.body.classList.remove('vdragging');
    clearOver(); clearDz(); dragId = null;
    if (r && it) { r.info.kind === 'equip' ? doEquip(it, r.info.loc) : doMove(it, r.info.loc); }
    if (dragPend) { dragPend = false; renderGrid(); }
  }
  window.addEventListener('pointermove', pdMove, { passive: false });
  window.addEventListener('pointerup', (e) => pdEnd(e, false));
  window.addEventListener('pointercancel', (e) => pdEnd(e, true));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pd && pd.on) pdEnd(e, true); });
  sec.addEventListener('click', (e) => { if (swallowClick) { e.stopPropagation(); e.preventDefault(); swallowClick = false; } }, true);
  const TD_HOLD = 380, TD_SLOP = 10, TD_EDGE = 80;
  let td = null;
  const tdOn = () => SET.touchdrag !== false;
  function tdDock(it) {
    let d = document.getElementById('vtdock'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'vtdock'; d.setAttribute('aria-hidden', 'true');
    const can = (loc) => (it.pm ? pmCanSend(it) : it.loc !== loc);
    const ch = sortedChars().map((c) => `<div class="tdk${can(c.id) ? '' : ' no'}" data-tdloc="${esc(c.id)}" style="--cc:${CC[c.cls] || '#3a3d43'}"><b>${esc(CL[c.cls] || 'Guardian')}</b><small>${it.loc === c.id ? 'Here now' : 'Move here'}</small></div>`).join('');
    d.innerHTML = `<div class="tdk v${can('vault') && !it.pm ? '' : ' no'}" data-tdloc="vault"><b>Vault</b><small>${it.loc === 'vault' ? 'Here now' : 'Move here'}</small></div>${ch}`;
    document.body.appendChild(d); return d;
  }
  function tdPick() {
    if (!td || td.on) return;
    const it = byId(td.id); if (!it) { td = null; return; }
    td.on = true; dragId = it.id; td.t.classList.add('dragging'); document.body.classList.add('vdragging', 'vtdrag'); lightZones(it);
    const r = td.t.getBoundingClientRect(), g = td.t.cloneNode(true); g.classList.add('vghost'); g.classList.remove('dragging');
    g.style.cssText = 'position:fixed;left:0;top:0;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;z-index:9999;pointer-events:none;opacity:.92;transition:none';
    td.ox = r.width / 2; td.oy = r.height + 14; td.g = g; document.body.appendChild(g);
    td.dock = tdDock(it);
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {   }
    tdDraw();
  }
  function tdHit(x, y) {
    const el = document.elementFromPoint(x, y); if (!el) return null;
    const k = el.closest && el.closest('#vtdock [data-tdloc]');
    if (k) return k.classList.contains('no') ? null : { dock: k, info: { kind: 'move', loc: k.dataset.tdloc } };
    return zoneAt({ target: el, clientX: x, clientY: y });
  }
  function tdDraw() {
    if (!td || !td.on) return;
    td.g.style.transform = 'translate3d(' + (td.lx - td.ox) + 'px,' + (td.ly - td.oy) + 'px,0) scale(1.08)';
    const r = tdHit(td.lx, td.ly);
    td.dock.querySelectorAll('.tdk.on').forEach((k) => { if (!r || r.dock !== k) k.classList.remove('on'); });
    if (r && r.dock) { r.dock.classList.add('on'); clearOver(); }
    else if (!r) clearOver(); else if (overEl !== r.z) { clearOver(); r.z.classList.add('over'); overEl = r.z; }
  }
  function tdScroll() {
    if (!td || !td.on) return;
    const top = safeArea().top;
    const bot = td.dock ? td.dock.getBoundingClientRect().top : window.innerHeight;
    let v = 0;
    if (td.ly < top + TD_EDGE) v = -Math.ceil(18 * Math.min(1, (top + TD_EDGE - td.ly) / TD_EDGE));
    else if (td.ly > bot - TD_EDGE && td.ly < bot) v = Math.ceil(18 * Math.min(1, (td.ly - (bot - TD_EDGE)) / TD_EDGE));
    if (v) { window.scrollBy(0, v); tdDraw(); }
    td.raf = requestAnimationFrame(tdScroll);
  }
  function tdEnd(drop) {
    const p = td; td = null; if (!p) return;
    clearTimeout(p.timer); if (p.raf) cancelAnimationFrame(p.raf);
    if (!p.on) return;
    const r = drop ? tdHit(p.lx, p.ly) : null, it = byId(dragId);
    if (p.g) p.g.remove(); if (p.dock) p.dock.remove(); p.t.classList.remove('dragging'); document.body.classList.remove('vdragging', 'vtdrag');
    clearOver(); clearDz(); dragId = null;
    if (r && it) { r.info.kind === 'equip' ? doEquip(it, r.info.loc) : doMove(it, r.info.loc); }
    if (dragPend) { dragPend = false; renderGrid(); }
  }
  sec.addEventListener('touchstart', (e) => {
    if (td) tdEnd(false);
    if (!tdOn() || !D || e.touches.length !== 1) return;
    const t = e.target.closest && e.target.closest('#vgrid .vt'); if (!t) return;
    const it = byId(t.dataset.id); if (!it || noDrag(it) || (it.pm && !(pmCanSend(it) && (WEAPON.has(it.b) || ARMOR.has(it.b))))) return;
    const p = e.touches[0];
    td = { id: it.id, t, x: p.clientX, y: p.clientY, lx: p.clientX, ly: p.clientY, on: false, raf: 0 };
    td.timer = setTimeout(() => { tdPick(); if (td && td.on) td.raf = requestAnimationFrame(tdScroll); }, TD_HOLD);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!td) return;
    const p = e.touches[0]; if (!p) return;
    if (!td.on) { if (Math.abs(p.clientX - td.x) + Math.abs(p.clientY - td.y) > TD_SLOP) tdEnd(false); return; }
    e.preventDefault();
    td.lx = p.clientX; td.ly = p.clientY; tdDraw();
  }, { passive: false });
  document.addEventListener('touchend', (e) => { if (td && td.on) e.preventDefault(); tdEnd(true); }, { passive: false });
  document.addEventListener('touchcancel', () => tdEnd(false));
  sec.addEventListener('contextmenu', (e) => { if (td && e.target.closest && e.target.closest('#vgrid .vt')) e.preventDefault(); });
  sec.addEventListener('dragstart', (e) => {
    if (e.isTrusted && e.target.closest && e.target.closest('#vgrid .vt')) { e.preventDefault(); return; }
    const t = e.target.closest && e.target.closest('.vt'); if (!t || !D) return;
    const it = byId(t.dataset.id);
    if (!it || it.pm || noDrag(it)) { e.preventDefault(); return; }
    dragId = it.id; t.classList.add('dragging');
    dzEls = [...sec.querySelectorAll('#vgrid .dc[data-b="' + it.b + '"]')].filter((z) => { return z.dataset.drop === 'vault' || dropInfo(z) || z.dataset.loc === it.loc; });
    dzEls.forEach((z) => z.classList.add('dz'));
    try {
      e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', it.id);
      const im = t.querySelector('img'); if (im && im.width) e.dataTransfer.setDragImage(im, im.width / 2, im.height / 2);
    } catch (er) {   }
  });
  sec.addEventListener('dragend', () => {
    dragId = null; clearOver(); clearDz(); sec.querySelectorAll('.dragging').forEach((n) => n.classList.remove('dragging'));
    if (dragPend) { dragPend = false; renderGrid(); }
  });
  function zoneAt(e) {
    const r = zoneFor(e.target); if (r) return r;
    let best = null, bd = 40;
    for (const z of dzEls) {
      const b = z.getBoundingClientRect(); if (e.clientY < b.top - 16 || e.clientY > b.bottom + 16) continue;
      const d = e.clientX < b.left ? b.left - e.clientX : e.clientX > b.right ? e.clientX - b.right : 0;
      if (d < bd) { bd = d; best = z; }
    }
    if (!best) return null; const info = dropInfo(best); return info ? { z: best, info } : null;
  }
  sec.addEventListener('dragover', (e) => {
    if (!dragId) return;
    const r = zoneAt(e);
    if (!r) { clearOver(); return; }
    e.preventDefault(); try { e.dataTransfer.dropEffect = 'move'; } catch (er) {   }
    if (overEl !== r.z) { clearOver(); r.z.classList.add('over'); overEl = r.z; }
  });
  sec.addEventListener('drop', (e) => {
    if (!dragId) return;
    const r = zoneAt(e), it = byId(dragId);
    dragId = null; clearOver(); clearDz();
    if (!r || !it) return;
    e.preventDefault();
    r.info.kind === 'equip' ? doEquip(it, r.info.loc) : doMove(it, r.info.loc);
  });

  const ELEM = { 1: ['Kinetic', '#d0d0d0'], 2: ['Arc', '#7ac7f2'], 3: ['Solar', '#f58a3a'], 4: ['Void', '#b58be8'], 6: ['Stasis', '#7fa9e6'], 7: ['Strand', '#59d18a'] };
  let psel = {}, noteEdit = false, PMSG = '', pex = '';
  const BRK = { 1: 'Barrier (shield-piercing)', 2: 'Overload (disruption)', 3: 'Unstoppable (stagger)' };
  const NOTES = () => { try { return JSON.parse(localStorage.getItem('gt_notes')) || {}; } catch (e) { return {}; } };
  const pimg = (p) => (p && p.i ? `<img src="${esc(icon(p.i))}" alt="">` : '');
  function bestRoll(x, d) {
    const P = new Set(x.pk || []), name = (h) => (D && D.pn && D.pn[h]) || '';
    const cols = []; d.groups.forEach((gr, gi) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col, ci) => cols.push({ k: gi + '-' + ci, col, on: col.find((p) => p.on) || col[0] })); });
    const cand = [];
    const T = window.__gtt, th = T && T.hit ? T.hit(x) : null;
    if (th && th.perks && th.perks.size) cand.push({ hs: [...th.perks].filter((v) => typeof v === 'number'), names: [...th.perks].filter((v) => typeof v === 'string'), note: 'Shopping list: ' + th.name, pri: 1 });
    const gi = godInfo(x), wr = (gi && gi.roll) || wishRoll(x); void P;
    if (wr && !wr[2]) cand.push({ hs: wr[0], names: [], note: typeof wr[1] === 'number' ? (WL.notes || [])[wr[1]] || '' : wr[1] || '', pri: 0 });
    let best = null;
    const allH = new Set(); cols.forEach(({ col }) => col.forEach((p) => { if (p.h) allH.add(p.h); }));
    cand.forEach((c, order) => {
      const want = new Set(c.hs), wantN = new Set([...c.hs.filter((h) => !allH.has(h)).map(name).filter(Boolean), ...c.names.filter(() => c.pri)]), pick = {}; let spec = 0, keep = 0, can = 0;
      cols.forEach(({ k, col, on }) => {
        const hits = col.filter((p) => want.has(p.h) || wantN.has(p.n)); if (!hits.length) return;
        spec++;
        const ch = hits.find((p) => p === on) || hits.filter((p) => p.ci).pop() || hits[hits.length - 1];
        if (ch === on) keep++; if (ch === on || ch.ci) can++;
        pick[k] = col.indexOf(ch);
      });
      if (!spec) return;
      const score = c.pri * 1e6 + spec * 1e4 + can * 100 + keep - order * 1e-3;
      if (!best || score > best.score) best = { score, pick, note: c.note, spec, keep, n: cand.length };
    });
    return best;
  }
  function liveStats(d) {
    const delta = {};
    d.groups.forEach((gr, gi) => gr.cols.forEach((col, ci) => {
      const k = gi + '-' + ci, on = col.find((p) => p.on), pick = psel[k] !== undefined ? col[psel[k]] : on;
      if (!pick || pick === on) return;
      (pick.s || []).forEach(([h, v]) => { delta[h] = (delta[h] || 0) + v; });
      ((on && on.s) || []).forEach(([h, v]) => { delta[h] = (delta[h] || 0) - v; });
    }));
    return d.stats.map((s) => { const dv = delta[s.h] || 0; return { ...s, nv: Math.max(Math.min(0, s.v), s.num ? s.v + dv : Math.min(s.max || 100, s.v + dv)), dv }; });
  }
  const RAT = {};
  const ratOf = (x, h) => { const r = SET.commrate !== false && x && RAT[x.h]; if (!r || !r.perks) return null; const t = (r.seen.s || 0) + (r.seen.p || 0); if (t < 30) return null; const nm = String((D && D.pn && D.pn[h]) || '').toLowerCase().replace(/^enhanced\s+|\s+enhanced$/g, '').trim(), p = (r.names && nm && r.names[nm]) || r.perks[h]; const md = ['pve', 'pvp'].map((k) => { const q = r.by && r.by[k]; return q && q.n >= 30 && nm ? Math.round(((q.names[nm] || 0) / q.n) * 100) : -1; }); return { pct: p ? Math.round((((p.s || 0) + (p.p || 0)) / t) * 100) : 0, t, md }; };
  const MODO = {};
  function modPicker(x, d, col, on) {
    const key = x.id + ':' + on.si, got = MODO[key];
    if (!got) {
      MODO[key] = gt.modOpts({ h: x.h, si: on.si, char: x.loc !== 'vault' ? x.loc : '', cur: col.map((p) => [p.h, !!p.ci || !!p.on]) })
        .then((r) => { MODO[key] = r || { opts: [] }; if (sel === x.id) renderPop(); if (GV.id === x.id && g('gvm')) gvDraw(); }, (er) => { MODO[key] = { err: clean(er), opts: [] }; if (sel === x.id) renderPop(); if (GV.id === x.id && g('gvm')) gvDraw(); });
      return '<div class="mpk"><div class="mpw">Loading every option for this socket…</div></div>';
    }
    if (got.then) return '<div class="mpk"><div class="mpw">Loading every option for this socket…</div></div>';
    if (got.err) return `<div class="mpk"><div class="mpw">Could not load the options: ${esc(got.err)}</div></div>`;
    const prog = {}; (d.obj || []).forEach((o) => { if (o.k === 'pl' && o.pn) prog[o.pn] = o; });
    const list = got.opts.slice().filter((o) => !o.em || o.h !== on.h);
    const rank = (o) => (o.h === on.h ? 0 : o.ci ? 1 : o.own ? 2 : 3);
    list.sort((a, b) => rank(a) - rank(b) || a.n.localeCompare(b.n));
    if (!list.some((o) => o.h === on.h)) list.unshift({ h: on.h, n: on.n, i: on.i, d: on.d, own: true, ci: true });
    const have = list.filter((o) => o.ci).length, miss = list.filter((o) => !o.own).length;
    const row = (o) => {
      const isOn = o.h === on.h, pr = prog[o.n], can = o.ci && !isOn;
      const how = isOn ? '' : o.ci ? '' : o.own ? (pr ? `In progress: ${pr.n} ${pr.p}/${pr.c}` : 'Found, but not finished yet.') : (o.src ? o.src : 'Not unlocked on this account yet. Bungie’s data does not say where it comes from.');
      return `<div class="mpo${isOn ? ' on' : ''}${can ? '' : ' off'}${!o.own ? ' miss' : ''}"${can ? ` data-mpp="${o.h}" data-msi="${on.si}"` : ''}><span class="mpi">${pimg(o)}</span><div><b>${esc(o.n)}${isOn ? ' <em>Equipped</em>' : !o.own ? ' <em class="no">Not unlocked</em>' : !o.ci ? ' <em class="no">Locked</em>' : ''}</b>${o.d ? `<small>${esc(o.d.slice(0, 220))}</small>` : ''}${how ? `<small class="how">${esc(how)}</small>` : ''}</div></div>`;
    };
    return `<div class="mpk"><div class="mph"><b>${esc(on.c && /catalyst/i.test(on.c) ? 'Catalyst' : /masterwork/i.test(on.c || '') ? 'Masterwork' : 'Mod')}</b><span class="mute">${have} you can use${miss ? ` · ${miss} not unlocked` : ''} · click one to put it in</span></div>${got.known === false ? '<div class="mpw">Open the Inventory tab once so Pathfinder knows which mods you have unlocked.</div>' : ''}<div class="mpl">${list.map(row).join('')}</div></div>`;
  }
  function markPlug(id, si, h) {
    const d = DET[id], x = byId(id);
    if (d && d.groups) d.groups.forEach((gr) => gr.cols.forEach((col) => { if (col.some((q) => q.si === si && q.h === h)) { const old = col.find((q) => q.on); col.forEach((q) => { q.on = q.h === h; }); if (x && x.pk && old && old.h !== h && !x.pk.includes(h)) x.pk.push(h); if (x && x.og && old && x.og === old.h) x.og = h; } }));
    if (x && Array.isArray(x.pc)) x.pc = x.pc.map((c) => (c.includes(h) ? [h, ...c.filter((v) => v !== h)] : c));
    if (x) { [wcache, gcache].forEach((c) => Object.keys(c).forEach((k) => { if (k.startsWith(id + ':')) delete c[k]; })); }
    if (x && Array.isArray(x.ep) && d && d.groups) d.groups.forEach((gr) => gr.cols.forEach((col) => { const nw = col.find((q) => q.si === si && q.h === h); if (!nw) return; const pn = D && D.pn ? D.pn : {}; x.ep = x.ep.map((n) => (col.some((q) => q.n === n && q.h !== h) ? nw.n : n)); void pn; }));
    grRefresh();
  }
  function confirmPlugs(id, h, want, sure) {
    if (!want.length) return;
    const agrees = (d) => want.every(([si, ph]) => d && d.groups && d.groups.some((gr) => gr.cols.some((col) => col.some((q) => q.si === si && q.h === ph && q.on))));
    [6000, 20000].forEach((ms, n) => setTimeout(async () => {
      let d; try { d = await gt.itemDetail({ id, h }); } catch (er) { return; }
      if (agrees(d)) { DET[id] = d; if (sel === id) renderPop(); if (GV.id === id) gvDraw(); return; }
      if (n !== 1) return;
      if (sure) { DET[id] = d; want.forEach(([si, ph]) => markPlug(id, si, ph)); }
      else {
        DET[id] = d;
        d.groups.forEach((gr) => gr.cols.forEach((col) => { const on = col.find((q) => q.on); if (on && want.some(([si]) => si === on.si)) markPlug(id, on.si, on.h); }));
        const m = 'Bungie still shows the old perks on this weapon, so the change did not go through. Try again from orbit or a social space.';
        if (sel === id) PMSG = m; if (GV.id === id) { GV.msg = m; GV.bad = 1; }
      }
      if (sel === id) renderPop(); if (GV.id === id) gvDraw();
    }, ms));
  }
  function psChanges(d) {
    const out = [];
    d.groups.forEach((gr, gi) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col, ci) => {
      const k = gi + '-' + ci, on = col.find((p) => p.on) || col[0];
      if (psel[k] === undefined || !col[psel[k]] || col[psel[k]] === on) return;
      out.push({ k, si: col[psel[k]].si, h: col[psel[k]].h, ci: !!col[psel[k]].ci });
    }); });
    return out;
  }
  let CLAR = null, CLARQ = false;
  window.__gtClarGet = () => { if (SET.clarity === 'bungie') return null; clarLoad(); return CLAR; };
  function clarLoad() {
    if (SET.clarity === 'bungie' || CLAR || CLARQ || !window.gt || !gt.clarity) return;
    CLARQ = true;
    gt.clarity().then((o) => { CLAR = o && typeof o === 'object' ? o : {}; CLARQ = false; renderPop(); if (window.__gtTip) window.__gtTip.refresh(); }).catch(() => { CLAR = {}; CLARQ = false; });
  }
  const cRow = (x) => (x && ARMOR.has(x.b) && x.c >= 0 && x.c <= 2 && SET.cst && SET.cst[x.c] && SET.cst[x.c].some(Boolean) ? SET.cst[x.c] : null);
  const cTot = (x) => { const r = cRow(x); return r && x.st ? x.st.reduce((a, v, i) => a + (r[i] ? v : 0), 0) : null; };
  function customRow(x, stats) {
    const r = cRow(x); if (!r) return '';
    const names = CSTN.filter((n, i) => r[i]);
    let v = 0, n = 0;
    names.forEach((nm) => { const z = stats.find((q) => String(q.n).toLowerCase() === nm.toLowerCase()); if (z) { v += z.nv; n++; } });
    if (!n) { const t = cTot(x); if (t === null) return ''; v = t; }
    return `<div class="dpsb cust" title="${esc(names.join(' + '))}"><span>Custom Total</span><b>${v}</b><i>${esc(names.map((z) => z.slice(0, 3)).join(' + '))}</i></div>`;
  }
  const EQB = new Set([3284755031, 284967655, 4274335291, 4023194814, 2025709351]);
  const NOMOVE = new Set([3865314626, 375726501]);
  const isStack = (x) => !!(x && x.ro && typeof x.id === 'string' && /^[sa]:/.test(x.id));
  let ptab = 'ov', scol = false, stq = 0, popEl = null;
  const INFO = {};
  function detailHTML(d, x) {
    clarLoad();
    const stats = liveStats(d);
    const isA = !!(x && ARMOR.has(x.b)), sti = (D && D.sti) || [], SHI = [2996146975, 392767087, 1943323491, 1735777505, 144602215, 4244567218];
    const SHORT = { 'Rounds Per Minute': 'RPM', 'Airborne Effectiveness': 'Airborne', 'Aim Assistance': 'Aim Assist', 'Ammo Generation': 'Ammo Gen', 'Charge Time': 'Charge Time', 'Blast Radius': 'Blast Radius' };
    const DORD = [392767087, 4244567218, 1735777505, 144602215, 1943323491, 2996146975];
    const prim = new Set(); if (d.arche && d.arche.d) { const m1 = /Primary Stat:\s*([A-Za-z ]+)/i.exec(d.arche.d), m2 = /Secondary Stat:\s*([A-Za-z ]+)/i.exec(d.arche.d); [m1, m2].forEach((m) => { if (m) prim.add(m[1].trim().toLowerCase()); }); }
    const seg = (s, mx) => {
      const mb = s.mb || 0, mw = s.mw || 0, base = Math.max(0, Math.min(s.v, s.nv) - mb - mw), diff = Math.abs(s.nv - s.v);
      const w = (n) => (n / mx * 100) + '%', cls = s.nv > s.v ? 'up' : 'dn';
      const neg = s.tn < 0 ? -s.tn : 0;
      return `<div class="dpbar"><i style="width:${w(base)}"></i>${mb ? `<i class="mb" style="width:${w(mb)}"></i>` : ''}${mw ? `<i class="mwb" style="width:${w(mw)}"></i>` : ''}${neg ? `<i class="tnb" style="width:${w(neg)}" title="Tuning: -${neg}"></i>` : ''}${diff ? `<u class="${cls}" style="width:${w(diff)}"></u>` : ''}</div>`;
    };
    const ord = isA ? stats.slice().sort((p, q) => DORD.indexOf(p.h) - DORD.indexOf(q.h)) : stats;
    const rows = ord.length ? '<div class="dpss' + (isA ? ' arm' : '') + '">' + ord.map((s) => {
      const cls = s.nv > s.v ? 'up' : s.nv < s.v ? 'dn' : '', si = SHI.indexOf(s.h), ic = isA && si >= 0 && sti[si] ? `<img class="dpsi" src="${esc(icon(sti[si]))}" alt="">` : '';
      if (s.num) return `<div class="dpsb"><span>${esc(SHORT[s.n] || s.n)}</span><b class="${cls}">${s.nv}</b><i></i><div></div></div>`;
      const tnT = s.tn ? ` title="Tuning ${s.tn > 0 ? '+' : ''}${s.tn}"` : '';
      return `<div class="dpsb${prim.has(s.n.toLowerCase()) ? ' pri' : ''}${s.tn < 0 ? ' tneg' : s.tn > 0 ? ' tpos' : ''}"><span title="${esc(s.n)}">${s.tn > 0 ? '<em class="tni">&#8651;</em>' : ''}${esc(SHORT[s.n] || s.n)}</span><b class="${cls}"${tnT}>${isA && s.nv >= 0 ? '+' : ''}${s.nv}</b><i>${ic}</i>${seg(s, isA ? 45 : (s.max || 100))}</div>`;
    }).join('') + (isA && d.tot ? (() => { const tv = ord.reduce((t, z) => t + z.nv, 0), mbt = ord.reduce((t, z) => t + (z.mb || 0), 0), mwt = ord.reduce((t, z) => t + (z.mw || 0), 0); return `<div class="dpsb tot"><span>Total</span><b>${tv}</b><i></i><div class="tbd">${tv - mbt - mwt}${mbt ? ` <u class="bl">+${mbt}</u>` : ''}${mwt ? ` <u class="or">+${mwt}</u>` : ''}</div></div>`; })() : '') + customRow(x, stats) + '</div>' : '';
    const energy = d.energy ? `<div class="dpen"><b>${d.energy.cap} ENERGY</b><div>${Array.from({ length: Math.max(10, d.energy.cap) }, (_, i) => `<i class="${i < d.energy.used ? 'u' : ''}"></i>`).join('')}</div></div>` : '';
    const arche = d.arche ? `<div class="dpar"><div class="dpi0">${pimg(d.arche)}</div><div><b>${esc(d.arche.n)}</b>${esc(d.arche.d || '').split(/\n+/).filter((l) => /stat:/i.test(l)).map((l) => `<span>${l}</span>`).join('') || `<span>${esc(d.arche.d || '')}</span>`}</div></div>` : '';
    const setb = d.set && d.set.perks.length ? `<div class="dpset">${d.set.perks.map((q) => `<div class="dpill" title="${esc(q.rc + '-Piece: ' + q.d)}"><span class="dpi0">${q.i ? `<img src="${esc(icon(q.i))}" alt="">` : ''}</span><b>${esc(q.n)}</b></div>`).join('')}</div>` : '';
    const cosm = d.cos && d.cos.length ? `<h5 class="dph5">${isA ? 'Armor' : 'Weapon'} Cosmetics</h5><div class="dpmr cos">${d.cos.map((o) => `<div title="${esc(o.n)}">${pimg(o)}</div>`).join('')}</div>` : '';
    const objs = (d.obj || []).map((o) => {
      if (o.k === 'tr' || /enem|kill|defeat/i.test(o.n) && o.c <= 1 ) return `<div class="dpob"><span>${o.i ? `<img src="${esc(icon(o.i))}" alt="">` : ''}${esc(o.n || o.pn || 'Kills')}</span><b>${(o.p || 0).toLocaleString()}</b></div>`;
      if (o.c > 1) { const pc = Math.min(100, o.p / o.c * 100); return `<div class="dpob lv"><span>${esc(o.n)}</span><div class="dpbar"><i style="width:${pc}%;background:#e5c653"></i></div><b>${pc.toFixed(1)}%</b></div>`; }
      return '';
    }).join('');
    const frame = d.frame ? `<div class="dpfr"><div class="dpi0">${pimg(d.frame)}</div><div><b>${esc(d.frame.n)}</b><span>${esc(d.frame.d || '')}</span></div></div>` : '';
    const wp = x ? wish(x).perks : new Set(), wpHas = (p) => !!p && (wp.has(p.h) || wp.has(p.n)), ch = psChanges(d), changed = ch.length, canApply = x && x.id && !x.ro ? ch.filter((c) => c.ci).length : 0;
    const nm = (h) => { const q = d.stats.find((z) => z.h === h); return q ? q.n : ''; };
    const clr = (p) => (SET.clarity !== 'bungie' && CLAR && p && CLAR[p.h]) || '';
    const prow = [];
    const SRK = [/super/i, /class[_ ]?abilit/i, /movement|jump/i, /melee/i, /grenade/i, /aspect|totem/i, /fragment|trinket/i];
    const srk = (col) => { const c = ((col.find((p) => p.on) || col[0] || {}).c) || ''; const i = SRK.findIndex((re) => re.test(c)); return i < 0 ? 9 : i; };
    const order = (cols) => { const a = cols.map((col, ci) => [col, ci]); if (x && WEAPON.has(x.b)) return a.reverse(); if (x && x.b === 3284755031) return a.sort((p, q) => srk(p[0]) - srk(q[0]) || p[1] - q[1]); return a; };
    let subH = '';
    if (x && x.b === 3284755031) {
      const socks = []; d.groups.forEach((gr, gi) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col, ci) => socks.push({ k: gi + '-' + ci, col, r: srk(col) })); });
      socks.sort((a, b2) => a.r - b2.r);
      if (sbWant) { const w = socks.find((q) => q.col.some((p) => p.on && p.h === sbWant)); if (w) pex = 'sb' + w.k; sbWant = 0; }
      const cur = (sk) => { const on = sk.col.find((p) => p.on) || sk.col[0]; return { on, cur: on }; };
      const used = new Set(socks.filter((sk) => sk.r === 6).map((sk) => cur(sk).on.h));
      const treg = (p) => { if (window.__gtTip && p && p.h && p.n && p.d) window.__gtTip.reg(p.h, { n: p.n, d: p.d || '', c: p.c || '', s: p.s || [] }); return p && Number.isFinite(+p.h) ? Math.trunc(+p.h) : 0; };
      const ic1 = (sk, big) => { const c = cur(sk); return `<button type="button" class="sbs${big ? ' big' : ''}${pex === 'sb' + sk.k ? ' open' : ''}" data-sbk="${sk.k}" data-tiph="${treg(c.on)}" aria-label="${esc(c.on.n)}">${pimg(c.on)}</button>`; };
      const pick = (list) => {
        const sk = list.find((q) => pex === 'sb' + q.k); if (!sk) return '';
        const c = cur(sk), isFrag = sk.r === 6;
        const opts = sk.col.map((p, i) => ({ p, i })).filter((o) => o.p.n && !/^(empty|default)\b/i.test(o.p.n) || o.p === c.on).sort((p, q) => (q.p === c.on) - (p.p === c.on) || (!!q.p.ci - !!p.p.ci) || p.i - q.i);
        return `<div class="sbpk"><div class="sbph"><b>${esc((SRK[sk.r] ? ['Supers', 'Class abilities', 'Jumps', 'Melees', 'Grenades', 'Aspects', 'Fragments'][sk.r] : 'Options'))}</b><span class="mute">${opts.filter((o) => o.p.ci || o.p === c.on).length} unlocked${isFrag ? ` &middot; ${used.size} in use` : ''}</span></div><div class="sbol">${opts.map(({ p, i }) => {
          const isOn = p === c.on, lock = !p.ci && !isOn, dup = isFrag && !isOn && used.has(p.h);
          return `<div class="sbo${isOn ? ' on' : ''}${lock || dup ? ' off' : ''}"${lock || dup || isOn ? '' : ` data-sbp="${sk.k}" data-pi="${i}"`} data-tiph="${treg(p)}"${lock || dup ? ` aria-label="${esc(p.n)}${lock ? ' (not unlocked)' : ' (already in another fragment slot)'}"` : ''}><span class="sboi">${pimg(p)}</span><div><b>${esc(p.n)}${isOn ? ' <em>Equipped</em>' : lock ? ' <em>Locked</em>' : dup ? ' <em>In use</em>' : ''}</b><small>${esc(clr(p) && SET.clarity === 'clarity' ? clr(p) : p.d || '').slice(0, 220)}</small></div></div>`;
        }).join('')}</div></div>`;
      };
      const sup = socks.filter((q) => q.r === 0), ab = socks.filter((q) => q.r >= 1 && q.r <= 4), asp = socks.filter((q) => q.r === 5), fr = socks.filter((q) => q.r === 6), oth = socks.filter((q) => q.r > 6);
      const row = (t, list) => (list.length ? `<div class="sbsec"><h6>${t}</h6><div class="sbrow">${list.map((q) => ic1(q)).join('')}</div>${pick(list)}</div>` : '');
      const s0 = sup[0] && cur(sup[0]).on;
      subH = `<div class="sbc">${s0 ? `<div class="sbsup">${ic1(sup[0], true)}<div><small>Super</small><b>${esc(s0.n)}</b></div></div>${pick(sup)}` : ''}${row('Abilities', ab)}${row('Aspects', asp)}${row('Fragments', fr)}${row('Other', oth)}</div>`;
    }
    if (!subH) d.groups.forEach((gr, gi) => { if (gr.label !== 'Perks') return; order(gr.cols).forEach(([col, ci]) => {
      const k = gi + '-' + ci, on = col.find((p) => p.on) || col[0];
      const si = psel[k] !== undefined && col[psel[k]] ? psel[k] : col.indexOf(on), cur = col[si] || on;
      const ico = (p, i) => { const rt = ratOf(x, p.h); return `<div class="dpc${i === si ? ' sel' : ''}${p === on ? ' eqp' : ''}" data-pk="${k}" data-pi="${i}" title="${esc(p.n)}${wpHas(p) ? ' (in a wish list roll)' : ''}${rt ? ' · on ' + rt.pct + '% of copies the community runs' : ''}">${pimg(p)}${wpHas(p) ? `<i class="pwb">${SV_UP}</i>` : ''}${rt && rt.pct ? `<i class="cpct${rt.pct >= 25 ? ' hi' : ''}">${rt.pct}%</i>` : ''}</div>`; };
      let h = `<div class="dpr${pex === k ? ' open' : ''}"><div class="cur" data-px="${k}">${ico(cur, si)}<b>${esc(cur.n)}</b></div><div class="alt">${col.slice(0, 10).map((p, i) => (i === si ? '' : ico(p, i))).join('')}</div></div>`;
      if (pex === k) {
        const bonus = (cur.s || []).map(([hh, v]) => (nm(hh) ? `<div class="pbn">${v > 0 ? '+' : ''}${v} ${esc(nm(hh))}</div>` : '')).join('');
        const crt = ratOf(x, cur.h);
        h += `<div class="dpi" data-px="${k}">${crt ? `<div class="cpl">Community: on <b>${crt.pct}%</b> of ${crt.t.toLocaleString()} copies seen${['PvE', 'PvP'].map((l, i) => (crt.md[i] >= 0 ? ` &middot; ${l} <b>${crt.md[i]}%</b>` : '')).join('')}</div>` : ''}<b>${esc(cur.n)}</b>${cur === on ? '' : ' <small>(preview)</small>'}${wpHas(cur) ? ` <span class="pwi">${SV_UP}</span>` : ''}<span class="pds">${SET.clarity === 'clarity' && clr(cur) ? '' : esc(cur.d || '')}</span>${clr(cur) ? `<div class="clr"><small>Community insight</small>${clr(cur).split(/\n+/).map((l) => '<p>' + esc(l) + '</p>').join('')}</div>` : ''}${bonus}</div>`;
      }
      prow.push(h);
    }); });
    const hasWp = x && wp.size && prow.length;
    const pbtn = (hasWp ? `<button class="g pbtn" data-a="wlp">${SV_UP} Preview Wishlist Perks</button>` : '') + (canApply ? `<button class="b pbtn" data-a="applyp">&#10003; Apply Perks</button>` : changed ? '<span class="mute pnoap">Preview only: Bungie does not let this item change perks in game.</span>' : '');
    const rr = x && SET.commrate !== false && RAT[x.h], cmb = rr && rr.combos && rr.combos[0] && (rr.seen.s || 0) >= 30 ? rr.combos.slice(0, 2).map((c) => [c[3] || (D.pn && D.pn[c[0]]) || '', c[4] || (D.pn && D.pn[c[1]]) || '', Math.round(c[2] / rr.seen.s * 100)]).filter((c) => c[0] && c[1]) : [];
    const perks = subH || (prow.length ? `<div class="dpp">${prow.join('')}</div>` + (cmb.length ? `<div class="cmb">Most used together: ${cmb.map((c) => `<b>${esc(c[0])} + ${esc(c[1])}</b> (${c[2]}%)`).join(', ')}</div>` : '') : '');
    let mpick = '';
    const mrows = d.groups.map((gr, gi) => (gr.label !== 'Mods' ? '' : gr.cols.map((col, ci) => {
      const on = col.find((p) => p.on) || col[0], k = 'm' + gi + '-' + ci;
      if (pex === k && x) mpick = modPicker(x, d, col, on);
      return `<div class="dmod${/tuning/i.test(on.c || '') ? ' tun' : ''}${pex === k ? ' open' : ''}" role="button" tabindex="0" data-mod="${k}" title="${esc(on.n)}${on.d ? ' - ' + esc(on.d) : ''} (click to change)">${pimg(on)}</div>`;
    }).join(''))).join('');
    const crows = (d.cos || []).map((o) => `<div class="cos1" title="${esc(o.n)}${o.d ? ' - ' + esc(o.d) : ''}">${pimg(o)}</div>`).join('');
    const mods = (mrows || crows ? `<div class="dpmr dpall">${mrows}${crows}</div>` : '') + mpick; void cosm;
    return rows + energy + arche + setb + frame + objs + perks + mods + (changed ? '<div class="rst" data-a="rst">Reset perk preview</div>' : '') + (pbtn ? `<div class="dpbt">${pbtn}</div>` : '') || '<p class="dpmu">No stats or perks to show for this item.</p>';
  }
  const ent = (id) => D.chars.find((c) => c.id === id);
  const whereOf = (o) => { const c = ent(o.loc); return o.loc === 'vault' ? 'Vault' : (CL[c && c.cls] || '') + (o.e ? ' (equipped)' : ''); };
  const clarOf = (p) => { if (!p || SET.clarity === 'bungie' || !CLAR) return ''; return CLAR[p.h] || (p.n ? CLAR['n:' + String(p.n).trim().toLowerCase()] : '') || ''; };
  const boldN = (t) => esc(t).replace(/(^|[\s(+\-x×\[])(\d+(?:\.\d+)?(?:x|%|s|m)?)(?=[\s).,;:!?%x\]]|$)/g, '$1<b>$2</b>');
  function insightHTML(x, d) {
    clarLoad();
    if (!d) return '<p class="dpmu">Loading…</p>';
    if (d.err || !d.groups) return '';
    const isA = ARMOR.has(x.b), L = [];
    const add = (p, kind, desc) => { if (p && p.n && !L.some((q) => q.p.n === p.n && q.kind === kind)) L.push({ p, kind, desc }); };
    if (d.frame) add(d.frame, isA ? (x.r === 'Exotic' ? 'Exotic perk' : 'Intrinsic') : 'Frame', true);
    (d.groups || []).forEach((gr) => { if (gr.label !== 'Perks') return; gr.cols.forEach((col) => { const on = col.find((p) => p.on) || col[0]; if (on && !/^(empty|default)\b/i.test(on.n || '')) add(on, isA ? 'Perk' : 'Rolled perk', isA); }); });
    if (d.set && d.set.perks) d.set.perks.forEach((q) => add(q, (q.rc ? q.rc + '-piece ' : '') + 'set bonus' + (d.set.n ? ' · ' + d.set.n : ''), true));
    if (d.arche) add(d.arche, 'Archetype', true);
    const any = L.some((e) => clarOf(e.p));
    const row = (e) => { const c = clarOf(e.p); if (!c && !e.desc) return ''; return `<div class="dpie">${e.p.i ? `<img src="${esc(icon(e.p.i))}" alt="">` : ''}<div><b>${esc(e.p.n)}</b><em>${esc(e.kind)}</em>${e.desc && e.p.d ? String(e.p.d).split(/\n+/).filter(Boolean).slice(0, 4).map((l) => `<p>${esc(l)}</p>`).join('') : ''}${c ? `<div class="ci"><small>Community Insight</small>${c.split(/\n+/).filter(Boolean).map((l) => `<p>${boldN(l)}</p>`).join('')}</div>` : ''}</div></div>`; };
    const body = L.map(row).join('');
    const note = SET.clarity === 'bungie' ? '<p class="dpmu">Community Insight is turned off in Settings &gt; Item display.</p>' : !CLAR ? '<p class="dpmu">Loading Community Insight…</p>' : !any ? '<p class="dpmu">No Community Insight for these perks yet.</p>' : '';
    return `<div class="dpin">${body}${note}</div>`;
  }
  function triageHTML(x) {
    const same = D.items.filter((o) => o.h === x.h && o.id !== x.id && !o.pm);
    const sum = (o) => (o.st ? 'Armor stat total ' + o.st.reduce((a, v) => a + v, 0) : o.ep && o.ep.length ? o.ep.slice(0, 6).join(', ') : '');
    const row = (o) => `<div class="dptr" data-open="${esc(o.id)}"><span class="mtile" style="--t:40px">${tile(o).replace(' draggable="true"', '')}</span><div><b>${o.p || ''}</b> <span>${esc(whereOf(o))}</span><small>${esc(sum(o))}</small></div></div>`;
    let los = []; try { los = window.__gtl && window.__gtl._all ? window.__gtl._all() : []; } catch (e) { los = []; }
    const inLo = los.filter((l) => (l.it || []).some((i) => i.id === x.id));
    return `<div class="dpq"><h4>Other copies (${same.length})</h4>${same.length ? same.slice(0, 12).map(row).join('') : '<p class="dpmu">This is the only copy you have.</p>'}<h4>Used in loadouts (${inLo.length})</h4>${inLo.length ? inLo.map((l) => `<div class="dplo">${esc(l.n || 'Loadout')}</div>`).join('') : '<p class="dpmu">Not part of any saved loadout.</p>'}</div>`;
  }
  const sbtn = (a, t, lbl, ic, on, tip) => `<button class="${on ? 'on' : ''}" data-a="${a}"${t !== undefined ? ` data-t="${esc(t)}"` : ''}${tip ? ` title="${esc(tip)}"` : ''}><span class="ic">${ic}</span><span class="lbl">${lbl}</span></button>`;
  function sideHTML(x) {
    const s = [`<div class="dpsr"><button data-a="scol" title="${scol ? 'Expand' : 'Collapse'} this panel">${scol ? '&raquo;' : '&laquo;'}</button><button data-a="close" title="Close (Esc)">&#10005;</button></div>`];
    const chars = sortedChars();
    if (x.pm) {
      s.push('<h6>Postmaster</h6>');
      if (x.eg) s.push('<p class="dpe">Pulls into your engram slots if there is room. Open engrams at the Tower in game.</p>');
      D.chars.filter((c) => c.id === x.loc).forEach((c) => s.push(sbtn('pull', c.id, 'Pull to ' + esc(CL[c.cls]), '&#8681;', false, 'Pull to ' + (CL[c.cls] || '') + (roomFor(c.id, x.b, 1).length ? ' (that slot is full: one item goes to the vault to make room)' : ''))));
      if (pmCanSend(x)) {
        s.push('<h6>Send to</h6>');
        s.push(sbtn('pull', 'vault', 'Vault', '&#9644;', false, 'Pull it out and send it to the vault'));
        chars.filter((c) => c.id !== x.loc).forEach((c) => s.push(sbtn('pull', c.id, esc(CL[c.cls] || ''), '&#9656;', false, 'Pull it out and send it to ' + (CL[c.cls] || ''))));
      }
      return s.join('');
    }
    if (!x.ro && x.id) s.push(sbtn('lock', undefined, x.lk ? 'Locked' : 'Lock', x.lk ? '&#128274;' : '&#128275;', !!x.lk, (x.lk ? 'Locked. Click to unlock' : 'Unlocked. Click to lock') + ' (L)'));
    if (!x.ro) { const ct = TG.find((t) => t[0] === TAGS()[x.id]); s.push(`<h6>Tag${ct ? ` <span class="tgn" style="color:${ct[2]}">${ct[3]}</span>` : ''}</h6><div class="tgs">` + TG.map((t) => `<button class="tgb${TAGS()[x.id] === t[0] ? ' on' : ''}" data-a="tag" data-v="${t[0]}" style="--tc:${t[2]}" title="${t[3]}${TAGS()[x.id] === t[0] ? ' (click again to remove)' : ''}">${t[1]}</button>`).join('') + '</div>'); }
    if (!x.ro && window.__gtx) s.push(sbtn('cmp', undefined, 'Compare', '&#8644;', false, 'Compare with similar items'));
    if (isStack(x)) {
      if (NOMOVE.has(x.b)) s.push('<p class="dpe">This kind of item stays where it is.</p>');
      else {
        s.push(`<h6>Amount</h6><div class="stq"><input id="vstq" type="number" min="1" placeholder="All" value="${stq > 0 ? stq : ''}" title="How many to move (empty moves the whole stack)"><button data-a="stmax" title="Move the whole stack">All</button></div>`);
        (x.agg || [x]).forEach((pt) => {
          const to = ['vault', ...chars.map((c) => c.id)].filter((t) => t !== pt.loc);
          s.push(`<h6>From ${pt.loc === 'vault' ? 'Vault' : esc(CL[(ent(pt.loc) || {}).cls] || '')} (${pt.q.toLocaleString()})</h6>`);
          to.forEach((t) => s.push(`<button data-a="smv" data-f="${esc(pt.loc)}" data-t="${esc(t)}" title="Move to ${t === 'vault' ? 'the vault' : esc(CL[ent(t).cls] || '')}"><span class="ic">&#9656;</span><span class="lbl">${t === 'vault' ? 'Vault' : esc(CL[ent(t).cls] || '')}</span></button>`));
        });
      }
      return s.join('');
    }
    if (!x.ro || EQB.has(x.b)) {
      const eq = chars.filter((c) => (x.c === 3 || x.c === undefined || x.c === c.cls) && !(x.e && x.loc === c.id));
      if (eq.length) { s.push('<h6>Equip on</h6>' + (scol ? '<hr>' : '')); eq.forEach((c) => s.push(sbtn('eq', c.id, esc(CL[c.cls] || 'Character'), CLSV[c.cls] ? `<i class="dpcl">${CLSV[c.cls]}</i>` : '&#9650;', false, 'Equip on ' + (CL[c.cls] || '')))); }
    }
    if (x.b !== 3284755031 && x.loc !== 'vault') { s.push((scol ? '<hr>' : '<h6>Move</h6>') + sbtn('mv', 'vault', 'Vault', '<i class="dpcl"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V7M12 17v-1.5M15.5 12H17M7 12h1.5"/></svg></i>', false, 'Move to the vault')); }
    return s.join('');
  }
  function roBody(x) {
    const f = INFO[x.h], d = DET[sel];
    const rows = [];
    if (isStack(x)) {
      rows.push(['Total', x.q.toLocaleString() + (f && f.mx > 1 ? ' (stacks of up to ' + f.mx.toLocaleString() + ')' : '')]);
      (x.agg || [x]).forEach((pt) => rows.push([whereOf(pt), pt.q.toLocaleString()]));
    } else rows.push(['Location', whereOf(x)]);
    const engBan = x.b === ENGR || x.eg ? '<div class="dprb">You must visit the postmaster in game to retrieve this item.</div>' : '';
    const info = engBan + (!f ? '<p class="dpmu">Loading…</p>' : (f.d ? `<p class="dpd">${esc(f.d)}</p>` : '') + (f.fl ? `<p class="dpfl">${esc(f.fl)}</p>` : '') + (!f.d && !f.fl ? '<p class="dpmu">This item has no description.</p>' : ''));
    const det = d && !d.err && d.groups ? detailHTML(d, x) : '';
    return info + `<div class="dpkv">${rows.map((r) => `<div><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>` + (det.includes('dpmu') ? '' : det);
  }
  function itemPop(x) {
    const ro = !!x.ro, stack = isStack(x);
    const here = ent(x.loc), ic0 = (D && D.ic) || {}, elI = x.el && ic0.el && ic0.el[x.el], el = ELEM[x.el], bkI = x.bt && ic0.bk && ic0.bk[x.bt];
    const pw = stack ? (x.q > 1 ? '&times;' + x.q.toLocaleString() : '') : (x.p || '');
    const sub = esc((ARMOR.has(x.b) && x.c >= 0 && x.c < 3 ? CL[x.c] + ' ' : '') + x.t) + (x.pm ? ' &middot; postmaster' : '');
    const head = `<div class="dph ${esc(x.r)}"><div class="r1"><h2>${esc(x.n)}</h2>${elI ? `<span class="el"><img src="${esc(icon(elI))}" alt="${esc(el ? el[0] : '')}" title="${esc(el ? el[0] : '')}"></span>` : ''}${pw ? `<span class="pw">${pw}</span>` : ''}${!ro && x.pk && wish(x).v ? `<span class="pwi hw${wish(x).v < 0 ? ' dn' : ''}" title="${wish(x).v > 0 ? 'Wish list roll' : 'Trash roll'}">${SV_UP}</span>` : ''}</div><div class="r2"><span>${sub}</span>${bkI ? `<img class="phb" src="${esc(icon(bkI))}" alt="" title="${esc(BRK[x.bt] || '')}">` : ''}${here || x.loc === 'vault' ? `<span class="wh">${esc(whereOf(x))}</span>` : ''}</div></div>`;
    let main;
    if (ro || noInst(x)) main = roBody(x);
    else {
      const d = DET[sel];
      const detail = !d ? '<div class="dpsk" aria-label="Loading"><i></i><i></i><i></i><i></i><i></i><i></i><b></b><b></b><b></b></div>' : d.err ? `<p class="dpmu">Could not load details: ${esc(d.err)}</p>` : detailHTML(d, x);
      const note = (NOTES()[x.id] || '');
      const noteHTML = noteEdit ? `<div class="dpn"><textarea id="vnotebox" placeholder="Notes about this item">${esc(note)}</textarea></div>` : `<div class="dpn" data-a="note">${note ? esc(note) : '&#9998; Add notes'}</div>`;
      const w = wish(x);
      const wl = w.v ? `<div class="dpw" style="border-color:${w.v > 0 ? '#2e7d32' : '#8a2c2c'}"><span class="pwi${w.v < 0 ? ' dn' : ''}">${SV_UP}</span> ${w.v > 0 ? 'Wish list roll' : 'Trash roll'}${w.notes.length ? ': ' + esc(w.notes.join(' / ')) : ''}</div>` : '';
      const tabs = x.pm ? '' : `<div class="dpt"><span class="${ptab === 'ov' ? 'on' : ''}" data-a="ptab" data-v="ov">Overview</span><span class="${ptab === 'tr' ? 'on' : ''}" data-a="ptab" data-v="tr" title="What every perk does, with the Community Insight numbers, plus your other copies">Insight</span></div>`;
      main = tabs + (ptab === 'tr' && !x.pm ? insightHTML(x, d) + '<div class="dpin"><h4>Your copies and loadouts</h4></div>' + triageHTML(x) : noteHTML + wl + detail + (window.__gtf ? window.__gtf.pop(x) : ''));
    }
    return `<div class="dp${scol ? ' sc' : ''}"><div class="dpm">${head}${main}${PMSG ? `<div class="pmsg${/^Could not|^Failed/.test(PMSG) ? ' bad' : ''}">${esc(PMSG)}</div>` : ''}</div><div class="dps acts">${sideHTML(x)}</div></div>`;
  }
  function anchorEl() {
    if (popEl && popEl.isConnected && popEl.offsetParent !== null) return popEl;
    if (!sel) return null;
    const all = document.querySelectorAll('.vt'); for (const t of all) if (t.dataset.id === sel && t.offsetParent !== null) return t;
    return null;
  }
  let POS = null;
  function placePop(why) {
    const dp = document.querySelector('#vsheet .dp'); if (!dp) return;
    const vw = innerWidth, vh = innerHeight;
    if (document.documentElement.classList.contains('gtweb') && vw < 640) {
      const sh = dp.parentElement, z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gt-z')) || 1;
      if (sh && sh.style.zoom !== String(1 / z)) sh.style.zoom = String(1 / z);
      const tabs = document.getElementById('gtw-tabs'), tb = tabs && tabs.getClientRects().length ? tabs.getBoundingClientRect().top : vh;
      const hd = document.querySelector('header.gtbar'), hb = hd && hd.getClientRects().length ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
      const room = Math.max(240, Math.round(Math.min(vh, tb) - hb - 8));
      dp.querySelectorAll('.dpm,.dps').forEach((n) => { n.style.maxHeight = room + 'px'; });
      dp.style.left = ''; dp.style.top = ''; POS = null;
      return;
    }
    if (dp.style.zoom) dp.style.zoom = '';
    let u = popUnits(dp, '');
    const sa = safeArea(), A = sa.top + 6, B = sa.bottom - 6, room = Math.max(160, B - A);
    dp.querySelectorAll('.dpm,.dps').forEach((n) => { n.style.maxHeight = Math.floor(room / u.ky) + 'px'; });
    let bx = dp.getBoundingClientRect();
    if (bx.width > vw - 16) {
      const f = Math.max(0.45, (vw - 16) / bx.width); dp.style.zoom = String(f); u = popUnits(dp, f.toFixed(3));
      dp.querySelectorAll('.dpm,.dps').forEach((n) => { n.style.maxHeight = Math.floor(room / u.ky) + 'px'; });
      bx = dp.getBoundingClientRect();
    }
    const w = Math.round(bx.width), h = Math.round(bx.height), t = anchorEl();
    let L, T;
    if (!t || vw < 640) { L = Math.max(8, (vw - w) / 2); T = Math.max(A, A + (room - h) / 2); POS = null; }
    else {
      const r = t.getBoundingClientRect();
      if (POS && POS.id === sel && POS.w === w) {
        L = POS.L; T = r.top + POS.dy;
        if (why !== 'scroll' && T + h > B) { T = Math.max(A, B - h); POS.dy = T - r.top; }
      } else {
        L = r.right + 8; if (L + w > vw - 8) L = r.left - 8 - w; if (L < 8) L = Math.max(8, vw - w - 8);
        T = Math.max(A, Math.min(r.top - 4, B - h));
        POS = { id: sel, L, w, dy: T - r.top };
      }
    }
    dp.style.left = Math.round((L - u.ox) / u.kx) + 'px'; dp.style.top = Math.round((T - u.oy) / u.ky) + 'px';
    if (why === 'scroll') return;
    for (let i = 0; i < 2; i++) {
      const r2 = dp.getBoundingClientRect(); let dx = 0, dy = 0;
      if (r2.right > vw - 4) dx = vw - 4 - r2.right; if (r2.left + dx < 4) dx = 4 - r2.left;
      if (r2.bottom > B + 2) dy = B - r2.bottom; if (r2.top + dy < A - 2) dy = A - r2.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) break;
      dp.style.left = Math.round(parseFloat(dp.style.left) + dx / u.kx) + 'px'; dp.style.top = Math.round(parseFloat(dp.style.top) + dy / u.ky) + 'px';
      if (POS && t) { const r3 = t.getBoundingClientRect(); POS.L = L + dx; POS.dy = T + dy - r3.top; }
    }
  }
  function safeArea() {
    let top = 0, bottom = innerHeight;
    const hd = document.querySelector('header.gtbar');
    if (hd && hd.getClientRects().length) { const r = hd.getBoundingClientRect(); if (r.top <= 1 && r.bottom > 0 && r.bottom < innerHeight / 3) top = r.bottom; else if (r.top > innerHeight / 2) bottom = r.top; }
    const tb = document.getElementById('gtw-tabs');
    if (tb && tb.getClientRects().length) { const r = tb.getBoundingClientRect(); if (r.top > innerHeight / 2) bottom = Math.min(bottom, r.top); }
    return { top, bottom };
  }
  window.__gtsafe = safeArea;
  function orbitBar() {
    const h = document.documentElement, sl = document.getElementById('gtsrch'), v = document.querySelector('#vault .ch.vlt .cht.vh');
    if (SET.ui === 'orbit' && h.dataset.gtab !== 'vault') return;
    if (SET.ui !== 'orbit' || !sl || !v || !v.getClientRects().length || h.classList.contains('gtnarrow')) { if (h.classList.contains('orbin') && (SET.ui !== 'orbit' || (v && v.getClientRects().length))) h.classList.remove('orbin'); return; }
    const c = document.querySelector('#vault .ch:not(.vlt)'), r = v.getBoundingClientRect(), nm = v.querySelector('.vlg').getBoundingClientRect(), p = v.querySelector('.chp').getBoundingClientRect();
    const L = nm.right + 78 * (nm.width / 26), W = p.left - 16 - L, on = W >= 480 && (!c || Math.abs(c.getBoundingClientRect().top - r.top) < 24);
    if (h.classList.contains('orbin') !== on) h.classList.toggle('orbin', on);
    if (!on) return;
    const r2 = v.getBoundingClientRect(), z = sl.offsetWidth ? sl.getBoundingClientRect().width / sl.offsetWidth || 1 : 1;
    const put = (k, n) => { const t = Math.round(n / z) + 'px'; if (h.style.getPropertyValue(k) !== t) h.style.setProperty(k, t); };
    put('--orl', L); put('--orw', W); put('--ort', r2.top + scrollY + (r2.height - 46 * z) / 2);
  }
  window.addEventListener('resize', () => requestAnimationFrame(orbitBar));
  window.addEventListener('scroll', () => { if (SET.ui === 'orbit') document.documentElement.classList.toggle('orbsc', scrollY > 24); }, { passive: true });
  new MutationObserver(() => requestAnimationFrame(orbitBar)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-gtab', 'data-uin'] });
  let PK = null;
  function popUnits(dp, own) {
    const key = (getComputedStyle(document.documentElement).getPropertyValue('--gt-z') || '1').trim() + '|' + (POPX ? 'x' : 'v') + '|' + innerWidth + 'x' + innerHeight + '|' + own;
    if (PK && PK.key === key) return PK;
    const sl = dp.style.left, st = dp.style.top;
    dp.style.left = '0px'; dp.style.top = '0px'; const a = dp.getBoundingClientRect();
    dp.style.left = '100px'; dp.style.top = '100px'; const b = dp.getBoundingClientRect();
    dp.style.left = sl; dp.style.top = st;
    const kx = (b.left - a.left) / 100, ky = (b.top - a.top) / 100, okk = (k) => (k > 0.2 && k < 6 ? k : 1);
    PK = { key, kx: okk(kx), ky: okk(ky), ox: a.left, oy: a.top };
    return PK;
  }
  let POPX = false;
  function popBox() {
    if (!POPX) return g('vpop');
    let b = g('vpopx');
    if (!b) {
      b = document.createElement('div'); b.id = 'vpopx'; b.style.zoom = 'var(--gt-z,1)'; document.body.appendChild(b);
      b.addEventListener('click', (e) => sec.onclick(e)); b.addEventListener('change', (e) => { if (sec.onchange) sec.onchange(e); }); b.addEventListener('input', onSecInput);
    }
    return b;
  }
  function renderPop() {
    const box = popBox(); if (!box) return;
    const x = sel && byId(sel);
    if (x) {
      const old = box.querySelector('.dpm'), top = old ? old.scrollTop : 0;
      box.innerHTML = `<div id="vsheet">${itemPop(x)}</div>`;
      const nw = box.querySelector('.dpm'); if (nw && top) nw.scrollTop = top;
      placePop();
      const pk = box.querySelector('.sbpk'); if (pk && nw) { const a = pk.getBoundingClientRect(), c = nw.getBoundingClientRect(); if (a.bottom > c.bottom || a.top < c.top) nw.scrollTop += a.height > c.height ? a.top - c.top : a.bottom - c.bottom + 6; }
      return;
    }
    sel = null;
    box.innerHTML = '';
    if (POPX) { POPX = false; const v = g('vpop'); if (v) v.innerHTML = ''; }
  }
  const noInst = (x) => !!(x && (x.eg || !/^\d+$/.test(String(x.id))));
  let sbWant = 0;
  function openItemView(id, el) {
    const x = byId(id);
    if (x && (!window.__gtFlag || window.__gtFlag('opt-wview', true)) && ((WEAPON.has(x.b) && SET.wview === 'gr') || (ARMOR.has(x.b) && (SET.aview || SET.wview) === 'gr')) && !x.ro && !noInst(x) && !x.pm) { sel = null; renderPop(); GV.from = 'inv'; gvOpen(id); return; }
    return openPop(id, el);
  }
  async function openPop(id, el) {
    const x = byId(id); if (!x) return;
    sel = id; psel = {}; plast = null; pex = ''; noteEdit = false; PMSG = ''; ptab = 'ov'; stq = 0; popEl = el || null;
    if (DET[id] && DET[id].err) delete DET[id];
    if (SET.commrate !== false && WEAPON.has(x.b) && RAT[x.h] === undefined && gt.ratingsGet) { RAT[x.h] = null; gt.ratingsGet({ h: x.h }).then((r) => { RAT[x.h] = r || 0; if (sel === id) renderPop(); }, () => { RAT[x.h] = 0; }); }
    if (!x.ro && !noInst(x) && !DET[id]) { const p = fetchDet(x); await Promise.race([p, new Promise((r) => setTimeout(r, 350))]); if (sel !== id) return; }
    renderPop();
    if (x.ro || noInst(x)) {
      const num = /^\d+$/.test(String(x.id));
      if (!INFO[x.h] && window.gt && gt.itemInfo) { try { INFO[x.h] = await gt.itemInfo({ h: x.h }); } catch (e) { INFO[x.h] = { d: '', fl: '', mx: 1 }; } if (sel === id) renderPop(); }
      if (num && !DET[id] && !x.pm && x.b !== ENGR) { try { DET[id] = await gt.itemDetail({ id, h: x.h, char: x.b === 3284755031 && x.loc && x.loc !== 'vault' ? x.loc : undefined }); } catch (e) { DET[id] = { err: clean(e) }; } if (sel === id) renderPop(); }
      return;
    }
    if (DET[id]) return;
    await fetchDet(x);
    if (sel === id) renderPop();
  }
  const PEND = {};
  function fetchDet(x) {
    const id = x.id; if (DET[id]) return Promise.resolve(DET[id]);
    if (!PEND[id]) PEND[id] = Promise.race([gt.itemDetail({ id, h: x.h, char: x.b === 3284755031 && x.loc && x.loc !== 'vault' ? x.loc : undefined }), new Promise((_, no) => setTimeout(() => no(new Error('Bungie is taking too long to answer. Close and open the item to try again.')), 15000))]).then((d) => (DET[id] = d), (e) => (DET[id] = { err: clean(e) })).finally(() => { delete PEND[id]; });
    PEND[id].then((d) => { if (d && d.more && !d.obj && gt.itemCounters) { d.more = 0; gt.itemCounters({ id }).then((o) => { if (DET[id] === d && o && o.length) { d.obj = o; if (sel === id) renderPop(); } }).catch(() => {}); } });
    return PEND[id];
  }
  let preT = 0;
  sec.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !D) return; const v = e.target.closest && e.target.closest('.vt[data-id]'); if (!v) return;
    const x = byId(v.dataset.id); if (x && !x.ro && !noInst(x) && !DET[x.id]) fetchDet(x);
  }, { passive: true });
  sec.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !D) return; const v = e.target.closest && e.target.closest('.vt[data-id]'); if (!v) return;
    clearTimeout(preT); preT = setTimeout(() => { const x = byId(v.dataset.id); if (x && !x.ro && !noInst(x) && !DET[x.id] && v.matches(':hover')) fetchDet(x); }, 140);
  });
  function renderLoTab() { const l = document.getElementById('loadouts'); if (l && !l.classList.contains('on')) return; if (window.__gtl) window.__gtl.render(); }

  sec.onclick = async (e) => {
    if (window.__gtf && window.__gtf.onClick(e)) return;
    if (e.target.id === 'vsheet') { sel = null; renderPop(); return; }
    const vt = e.target.closest('.vt');
    if (vt && D) { openItemView(vt.dataset.id, vt); return; }
    const op = e.target.closest('[data-open]');
    if (op && sel) { openPop(op.dataset.open, popEl); return; }
    const ptb = e.target.closest('[data-a="ptab"]');
    if (ptb && sel) { ptab = ptb.dataset.v; renderPop(); return; }
    const tg = e.target.closest('[data-tg]');
    if (tg && D) { pmOpen = !pmOpen; if (SET.pmkeep) { SET.pmmin = !pmOpen; saveSet(); } renderGrid(); return; }
    const sbk = e.target.closest('[data-sbk]');
    if (sbk && sel) { pex = pex === 'sb' + sbk.dataset.sbk ? '' : 'sb' + sbk.dataset.sbk; renderPop(); return; }
    const sbp = e.target.closest('[data-sbp]');
    if (sbp && sel) {
      const x0 = byId(sel), d = DET[sel]; if (!x0 || !d) return;
      const [gi, ci] = sbp.dataset.sbp.split('-').map(Number), p = d.groups[gi] && d.groups[gi].cols[ci] && d.groups[gi].cols[ci][+sbp.dataset.pi]; if (!p) return;
      const id = x0.id; PMSG = 'Equipping ' + p.n + '...'; pex = ''; renderPop();
      try { const r = await gt.itemPlug({ id, char: charFor(x0), socket: p.si, plug: p.h }); PMSG = p.n + ' equipped.'; markPlug(id, p.si, p.h); renderPop(); renderGrid(); confirmPlugs(id, x0.h, [[p.si, p.h]], !!(r && r.sure)); window.dispatchEvent(new Event('gtsub')); }
      catch (er) { PMSG = 'Failed: ' + clean(er); renderPop(); }
      return;
    }
    const dm = e.target.closest('[data-mod]');
    if (dm && sel) { pex = pex === dm.dataset.mod ? '' : dm.dataset.mod; renderPop(); return; }
    const mpp = e.target.closest('[data-mpp]');
    if (mpp && sel) {
      const x0 = byId(sel), d = DET[sel]; if (!x0 || !d) return;
      const si = +mpp.dataset.msi, h = +mpp.dataset.mpp, got = MODO[x0.id + ':' + si], o = got && got.opts && got.opts.find((q) => q.h === h); if (!o) return;
      const id = x0.id; PMSG = 'Putting in ' + o.n + '...'; renderPop();
      try {
        const r = await gt.itemPlug({ id, char: charFor(x0), socket: si, plug: h });
        d.groups.forEach((gr) => gr.cols.forEach((col) => { if (col.some((q) => q.si === si)) { if (!col.some((q) => q.h === h)) col.push({ h, si, ci: true, n: o.n, i: o.i, d: o.d, s: [], c: col[0].c || '' }); col.forEach((q) => { q.on = q.h === h; }); } }));
        delete MODO[x0.id + ':' + si]; PMSG = o.n + ' is in.'; pex = ''; renderPop(); renderGrid(); confirmPlugs(id, x0.h, [[si, h]], !!(r && r.sure));
      } catch (er) { PMSG = 'Failed: ' + clean(er); renderPop(); }
      return;
    }
    const pk = e.target.closest('[data-pk]');
    if (pk && sel) { psel[pk.dataset.pk] = +pk.dataset.pi; plast = pk.dataset.pk + '|' + pk.dataset.pi; pex = pk.dataset.pk; renderPop(); return; }
    const px = e.target.closest('[data-px]');
    if (px && sel) { pex = pex === px.dataset.px ? '' : px.dataset.px; renderPop(); return; }
    if (e.target.closest('[data-a="rst"]')) { psel = {}; pex = ''; renderPop(); return; }
    if (e.target.closest('[data-a="note"]')) { noteEdit = true; renderPop(); const nb = g('vnotebox'); if (nb) nb.focus(); return; }
    const ep = e.target.closest('[data-act="eqpick"]'); if (ep && D) { eqPick(ep); return; }
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.paste) {
      const el = g(t.dataset.paste), note = g('p' + t.dataset.paste);
      try { const v = ((await gt.readClipboard()) || '').trim(); el.value = v; note.textContent = v ? 'Pasted ' + v.length + ' characters' : 'Clipboard is empty. Copy the value first.'; }
      catch (er) { note.textContent = 'Could not read the clipboard.'; }
      return;
    }
    const x = D && byId(sel);
    if (t.dataset.a === 'close') { sel = null; renderPop(); return; }
    if (t.dataset.a === 'scol') { scol = !scol; renderPop(); return; }
    if (t.dataset.a === 'stmax' && x) { stq = 0; renderPop(); return; }
    if (t.dataset.a === 'smv' && x && isStack(x)) {
      const pt = (x.agg || [x]).find((z) => z.loc === t.dataset.f); if (!pt) return;
      const inp = g('vstq'), n = Math.max(1, Math.min(pt.q, parseInt(inp && inp.value, 10) || pt.q)), to = t.dataset.t, from = pt.loc, h = x.h;
      return act('move ' + n + ' ' + x.n, () => {}, () => gt.moveStack({ h, from, to, q: n }), true);
    }
    if (t.dataset.a === 'pull' && x) return pmSend(x, t.dataset.t);
    if (t.dataset.a === 'lock' && x) return toggleLock(x);
    if (t.dataset.a === 'wlp' && x) {
      const d = DET[sel]; if (!d) return;
      const b = bestRoll(x, d);
      psel = {}; pex = '';
      if (!b) { PMSG = 'None of your wish list rolls fits this weapon.'; renderPop(); return; }
      Object.assign(psel, b.pick);
      const nt = String(b.note || '').replace(/\s+/g, ' ').trim();
      PMSG = (b.keep === b.spec ? 'This weapon already has its wish list perks in.' : 'Showing the wish list perks. Press Apply Perks to put them in.') + (nt ? ' ' + (nt.length > 110 ? nt.slice(0, 107) + '...' : nt) : '');
      renderPop(); return;
    }
    if (t.dataset.a === 'applyp' && x) {
      const d = DET[sel], id = x.id, list = d && !x.ro ? psChanges(d).filter((c) => c.ci) : []; if (!list.length) return;
      const bad = [], done = []; let ok = 0, sure = true;
      for (let k = 0; k < list.length; k++) {
        const c = list[k]; PMSG = 'Applying ' + (k + 1) + ' of ' + list.length + '...'; renderPop();
        let tries = 0;
        for (;;) {
          try { const r = await gt.itemPlug({ id, char: charFor(x), socket: c.si, plug: c.h }); if (!(r && r.sure)) sure = false; ok++; done.push([c.si, c.h]); break; }
          catch (er) { if (++tries < 2) { await new Promise((r) => setTimeout(r, 1200)); continue; } bad.push(clean(er)); break; }
        }
        if (k < list.length - 1) await new Promise((r) => setTimeout(r, 450));
      }
      const locked = psChanges(d).filter((c) => !c.ci).length;
      psel = {}; plast = null; pex = '';
      PMSG = (bad.length ? (ok ? ok + ' of ' + list.length + ' perks changed. ' : '') + 'Failed: ' + bad[0] : sure ? 'Done: Bungie confirmed the new perks are in.' : 'Done: Bungie accepted the change. It can take a minute to show everywhere.') + (locked ? ' ' + locked + ' picked perk' + (locked > 1 ? 's are' : ' is') + ' not unlocked on this copy, so ' + (locked > 1 ? 'they were' : 'it was') + ' left as is.' : '');
      done.forEach(([si, ph]) => markPlug(id, si, ph));
      renderPop(); renderGrid();
      confirmPlugs(id, x.h, done, sure);
      return;
    }
    if (t.dataset.a === 'plug' && x) {
      const id = x.id; PMSG = 'Applying…'; renderPop();
      try { const r = await gt.itemPlug({ id, char: charFor(x), socket: +t.dataset.s, plug: +t.dataset.h }); PMSG = r && r.sure ? 'Done: Bungie confirmed the new perk is in.' : 'Done: Bungie accepted the change.'; psel = {}; plast = null; markPlug(id, +t.dataset.s, +t.dataset.h); renderPop(); renderGrid(); confirmPlugs(id, x.h, [[+t.dataset.s, +t.dataset.h]], !!(r && r.sure)); }
      catch (er) { PMSG = 'Failed: ' + clean(er); renderPop(); }
      return;
    }
    if (t.dataset.a === 'eq' && x) return doEquip(x, t.dataset.t);
    if (t.dataset.a === 'tag' && x) { const o = TAGS(), v = t.dataset.v; if (o[x.id] === v) delete o[x.id]; else o[x.id] = v; saveTAGS(o); renderPop(); renderGrid(); return; }
    if (t.dataset.a === 'cmp' && x && window.__gtx) { const id = x.id; sel = null; renderPop(); window.__gtx.compare(id); return; }
    if (t.dataset.a === 'mv' && x) return doMove(x, t.dataset.t);
    const a = t.dataset.act;
    if (a === 'help') { const hp = g('vhelp'); if (hp) hp.classList.toggle('open'); return; }
    if (a === 'sets') { show('loadouts'); renderLoTab(); return; }
    if (a === 'savq') { savqMenu(t); return; }
    if (a === 'junk') { junkOpen(); return; }
    if (a === 'grf') { grfToggle(); return; }
    if (a === 'qclear') { const i = g('vq'); if (i) { i.value = ''; i.focus(); } q = ''; renderGrid(); return; }
    if (a === 'farm') { if (!gt.farmSet) return; gt.farmSet({ on: !FARM.on }).then((m) => { FARM = m || FARM; t.classList.toggle('on', !!FARM.on); { const sp = t.querySelector('span'); if (sp) sp.textContent = FARM.on ? 'Farming on' : 'Farming'; } setNote(FARM.on ? 'Farming mode on: unequipped weapons and armor will go to the vault every 20 seconds.' : 'Farming mode off.'); renderGrid(); }).catch((e) => setNote(clean(e))); return; }
    if (a === 'chmenu') {
      const old = document.getElementById('chpop'); if (old) { const same = old.dataset.c === t.dataset.c; old.remove(); if (same) return; }
      const r = t.getBoundingClientRect(), m = document.createElement('div'); m.id = 'chpop'; m.dataset.c = t.dataset.c;
      m.style.cssText = 'position:fixed;z-index:60;top:' + (r.bottom + 2) + 'px;left:' + Math.max(8, r.right - 230) + 'px';
      m.innerHTML = '<button>Make room: move unequipped gear to the vault</button>' + (gt.farmSet ? `<button class="${FARM.on ? 'on' : ''}" title="Keeps moving unequipped weapons and armor to the vault every 20 seconds, for every character, so your inventory never fills">${FARM.on ? 'Farming mode: on (click to stop)' : 'Farming mode: off (click to start)'}</button>` : '');
      m.firstChild.onclick = () => { m.remove(); mkRoom(t.dataset.c); };
      if (m.children[1]) m.children[1].onclick = () => { m.remove(); gt.farmSet({ on: !FARM.on }).then((x) => { FARM = x || FARM; setNote(FARM.on ? 'Farming mode on: unequipped weapons and armor will go to the vault every 20 seconds.' : 'Farming mode off.'); renderGrid(); }).catch((e2) => setNote(clean(e2))); };
      document.body.appendChild(m); return;
    }
    { const pp = document.getElementById('chpop'); if (pp) pp.remove(); }
    if (a === 'phch') { phChar = t.dataset.c; renderGrid(); return; }
    if (a === 'mkroom') {
      mkRoom(t.dataset.c);
    } else if (a === 'collect') {
      collectPm(t.dataset.c);
    } else if (a === 'presetlogin') bLogin();
    else if (a === 'pfapull') pfaPull(t);
    else if (a === 'waitx') { delete sec.dataset.busy; init(); }
    else if (a === 'refresh' || a === 'qrefresh') quickLoad();
    else if (a === 'retry') init();
    else if (a === 'out') { await gt.logout(); init(); }
  };
  sec.onchange = (e) => {
    if (e.target.id === 'vnotebox' && sel) { const n = NOTES(); const v = e.target.value.trim(); if (v) n[sel] = v; else delete n[sel]; try { localStorage.setItem('gt_notes', JSON.stringify(n)); } catch (er) {   } noteEdit = false; setTimeout(renderPop, 0); }
  };
  const matchQ = (x, qq) => !qq || qq.split(/\s+/).filter(Boolean).every((t) => (t[0] === '-' && t.length > 1) ? !ok(x, t.slice(1)) : ok(x, t));
  window.__gtx = {
    D: () => D, esc, icon, CL, ent, TAGS, TG, tagSvg, wish, ELEM, STN, WEAPON, ARMOR,
    match: matchQ, open: (id) => { if (D) openPop(id); }, tile: (x) => tile(x),
    openHere: (id, el, plug) => { if (!D) return; sbWant = plug || 0; const was = POPX; POPX = !sec.classList.contains('on'); if (was && !POPX) { const b = g('vpopx'); if (b) b.innerHTML = ''; } openPop(id, el); },
    detail: async (x) => { if (!DET[x.id]) DET[x.id] = await gt.itemDetail({ id: x.id, h: x.h }); return DET[x.id]; },
    equip: async (ids, ch) => { const its = ids.map(byId).filter(Boolean); if (!its.length) return; await act('apply armor set', () => {}, () => gt.applyLoadout({ items: its.map(slim), char: ch }), true); },
  };
  const ctx = document.createElement('div'); ctx.id = 'gtctx'; document.body.appendChild(ctx);
  const ctxClose = () => ctx.classList.remove('open');
  function ctxOpen(x, px, py) {
    const rows = [`<div class="ch">${esc(x.n)}</div>`, '<div data-c="info">Show details</div>'];
    if (!x.ro && x.id && !x.pm) rows.push(`<div data-c="lock">${x.lk ? 'Unlock' : 'Lock'}</div>`);
    if (x.pm) {
      D.chars.filter((c) => c.id === x.loc).forEach((c) => rows.push(`<div data-c="pull:${esc(c.id)}">Pull to ${esc(CL[c.cls])}</div>`));
      if (pmCanSend(x)) { rows.push('<div class="cs">Send to</div>'); ['vault', ...sortedChars().map((c) => c.id)].filter((t) => t !== x.loc).forEach((t) => rows.push(`<div data-c="pull:${esc(t)}">${t === 'vault' ? 'Vault' : esc(CL[ent(t).cls] || '')}</div>`)); }
    }
    else if (!x.ro) {
      const eq = sortedChars().filter((c) => (x.c === 3 || x.c === undefined || x.c === c.cls) && !(x.e && x.loc === c.id));
      if (eq.length) { rows.push('<div class="cs">Equip on</div>'); eq.forEach((c) => rows.push(`<div data-c="eq:${esc(c.id)}">${esc(CL[c.cls] || 'Character')}</div>`)); }
      if (!x.e) { rows.push('<div class="cs">Store in</div>'); ['vault', ...sortedChars().map((c) => c.id)].filter((t) => t !== x.loc).forEach((t) => rows.push(`<div data-c="mv:${esc(t)}">${t === 'vault' ? 'Vault' : esc(CL[ent(t).cls] || '')}</div>`)); }
    }
    if (!x.ro && !x.pm) {
      const cur = TAGS()[x.id];
      rows.push('<div class="cs">Tag</div><div class="ct">' + TG.map((t) => `<span data-c="tag:${t[0]}" class="${cur === t[0] ? 'on' : ''}" style="--tc:${t[2]}" title="${t[3]}">${t[1]}</span>`).join('') + '</div>');
      if (window.__gtx) rows.push('<div data-c="cmp">Compare with similar</div>');
      rows.push('<div data-c="note">Add notes</div>');
    }
    if (!x.ro || x.h) rows.push('<div data-c="web">Open on light.gg</div>');
    rows.push('<div data-c="copy">Copy name</div>');
    ctx.innerHTML = rows.join(''); ctx.dataset.id = x.id; ctx.classList.add('open');
    const w = ctx.offsetWidth, h = ctx.offsetHeight;
    ctx.style.left = Math.max(4, Math.min(px, innerWidth - w - 6)) + 'px'; ctx.style.top = Math.max(4, Math.min(py, innerHeight - h - 6)) + 'px';
  }
  document.addEventListener('contextmenu', (e) => {
    const vt = e.target.closest && e.target.closest('.vt'); if (!vt || !D || !vt.dataset.id) return;
    const x = byId(vt.dataset.id); if (!x) return;
    e.preventDefault(); ctxOpen(x, e.clientX, e.clientY);
  });
  ctx.addEventListener('click', (e) => {
    const d = e.target.closest('[data-c]'); if (!d) return;
    const x = byId(ctx.dataset.id), [k, v] = d.dataset.c.split(':'); ctxClose(); if (!x) return;
    if (k === 'info') openPop(x.id);
    else if (k === 'lock') toggleLock(x);
    else if (k === 'eq') doEquip(x, v);
    else if (k === 'mv') doMove(x, v);
    else if (k === 'pull') pmSend(x, v);
    else if (k === 'tag') setTag(x, v);
    else if (k === 'cmp' && window.__gtx) window.__gtx.compare(x.id);
    else if (k === 'note') { openPop(x.id); noteEdit = true; renderPop(); const nb = g('vnotebox'); if (nb) nb.focus(); }
    else if (k === 'web') window.open('https://www.light.gg/db/items/' + x.h + '/');
    else if (k === 'copy') gt.writeClipboard(x.n);
  });
  document.addEventListener('click', (e) => { if (!ctx.contains(e.target)) ctxClose(); });
  window.addEventListener('blur', ctxClose); window.addEventListener('scroll', ctxClose, true);
  document.addEventListener('click', (e) => {
    if (!sel || !e.target.closest) return;
    if (e.target.closest('.dp, .vt, #gtctx, #apm, #dled, #dlmod, .gtmodal')) return;
    sel = null; renderPop();
  }, true);
  window.addEventListener('scroll', (e) => { if (sel && !(e.target && e.target.closest && e.target.closest('#vsheet'))) placePop('scroll'); }, true);
  window.addEventListener('resize', () => { POS = null; if (sel) placePop(); });
  sec.addEventListener('input', (e) => onSecInput(e));
  function onSecInput(e) {
    if (!e.target) return;
    if (e.target.id === 'vstq') stq = parseInt(e.target.value, 10) || 0;
    if (e.target.id === 'vnotebox' && sel) { const n = NOTES(), v = e.target.value.trim(); if (v) n[sel] = v; else delete n[sel]; try { localStorage.setItem('gt_notes', JSON.stringify(n)); } catch (er) {   } }
  }
  const TAGKEYS = ['favorite', 'keep', 'infuse', 'junk', 'archive'];
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { const jm = g('junkm'); if (jm) { jm.remove(); return; } ctxClose(); if (sel) { sel = null; renderPop(); } return; }
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') || e.ctrlKey || e.metaKey || e.altKey || !D) return;
    if (keyEdit || (t && t.isContentEditable)) return;
    const ka = keyAct(e); if (!ka) return;
    if (ka === 'search' && sec.classList.contains('on')) { const q1 = g('vq'); if (q1) { e.preventDefault(); q1.focus(); q1.select(); } return; }
    if (['home', 'vault', 'loadouts', 'activity'].includes(ka) && !sel && !document.querySelector('#junkm, #dlmod, #dled, #apm, #gtnews')) { const nb = document.querySelector('#nav button[data-t="' + ka + '"]'); if (nb) { e.preventDefault(); nb.click(); } return; }
    if (ka === 'finder') { e.preventDefault(); if (!sec.classList.contains('on')) show('vault'); grfToggle(); return; }
    const x = sel && byId(sel); if (!x) return;
    if (ka === 'lock' && !x.pm && !x.ro) { e.preventDefault(); toggleLock(x); }
    else if (TAGKEYS.includes(ka) && !x.pm && !x.ro) { e.preventDefault(); setTag(x, ka); }
  });
  drawSettings(); afterVault(() => wlLoad());
  if (window.gt && gt.farmSet && SET.farmspaces !== 3) gt.farmSet({ spaces: SET.farmspaces }).catch(() => {});
  init();
  { const st0 = SET.starttab === 'last' || (window.__gtReload && window.__gtLastTab) ? window.__gtLastTab : SET.starttab; show(st0 && /^[a-z]{2,20}$/.test(st0) ? st0 : 'vault'); }
})();
