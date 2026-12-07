/* Pathfinder: Settings > Stream overlay. Makes the link a streamer adds to OBS (or Streamlabs, Twitch Studio...) as a Browser
   Source. The overlay page (web/pages/overlay.html, served at <site>/overlay) reads the player's equipped gear straight from
   Bungie, so Pathfinder does not have to be open while streaming. Every choice made here lives in the link itself. */
(function () {
  'use strict';
  const setEl = document.getElementById('settings');
  if (!setEl || !window.gt || !window.gt.streamMe) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LSK = 'gt_stream';
  const CLS = ['Titan', 'Hunter', 'Warlock'];
  // What the overlay can show. The letters go into the link (s=...), in this order.
  const PARTS = [
    ['g', 'Name, class and Power', false],
    ['s', 'Subclass: super and aspects', true],
    ['w', 'Weapons', true],
    ['k', 'Weapon perks', true],
    ['a', 'Exotic armor and its perk', true],
    ['x', 'What you are playing right now', true],
  ];
  const LAYS = [
    ['bar', 'Bar', 'One row along the top or bottom of the stream.', '1600 x 140'],
    ['col', 'Column', 'Stacked down one side.', '380 x 720'],
    ['mini', 'Icons', 'Small icons only: subclass, weapons and exotic.', '520 x 80'],
  ];
  const LOOKS = [['dark', 'Dark panels'], ['solid', 'Solid panels'], ['clear', 'No panels, text only']];
  let ST = (() => { try { return { c: 'last', s: 'swkax', l: 'bar', z: 100, b: 'dark', ...JSON.parse(localStorage.getItem(LSK) || '{}') }; } catch (e) { return { c: 'last', s: 'swkax', l: 'bar', z: 100, b: 'dark' }; } })();
  const save = () => { try { localStorage.setItem(LSK, JSON.stringify(ST)); } catch (e) { /* kept for this session */ } };
  let ME = null, busy = false, err = '', note = '';

  function link(pv) {
    if (!ME) return '';
    const q = new URLSearchParams({ p: ME.mt + '-' + ME.mid });
    if (ST.c && ST.c !== 'last') q.set('c', ST.c);
    q.set('s', PARTS.map((p) => p[0]).filter((k) => ST.s.includes(k)).join('') || 'w');
    q.set('l', ST.l);
    if (+ST.z !== 100) q.set('z', String(ST.z));
    if (ST.b && ST.b !== 'dark') q.set('b', ST.b);
    if (pv) q.set('pv', '1');
    return ME.base + '?' + q.toString();
  }
  function load() {
    if (busy || ME) return; busy = true;
    window.gt.streamMe().then((r) => { ME = r; err = ''; }).catch((e) => { err = String((e && e.message) || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); }).finally(() => { busy = false; draw(); });
  }
  function cardHTML() {
    const lay = LAYS.find((x) => x[0] === ST.l) || LAYS[0];
    let body;
    if (!ME) {
      body = busy || !err ? '<p class="mute">Loading your characters…</p>' : `<p class="mute">Sign in to Bungie in Settings &gt; Accounts first, so the overlay knows which player to show. (${esc(err)})</p><p><button class="g" data-so="retry">Try again</button></p>`;
    } else {
      const chars = [['last', 'Whoever I\'m playing']].concat((ME.chars || []).map((c) => [c.id, CLS[c.cls] || 'Character']));
      body = `
<div class="sx"><div class="sxt"><b>Character</b><small>"Whoever I'm playing" follows you when you switch characters.</small></div><div class="sxc"><select data-so="c">${chars.map((c) => `<option value="${esc(c[0])}"${String(ST.c) === String(c[0]) ? ' selected' : ''}>${esc(c[1])}</option>`).join('')}</select></div></div>
<div class="sx"><div class="sxt"><b>Layout</b><small>${esc(lay[2])}</small></div><div class="sxc"><select data-so="l">${LAYS.map((x) => `<option value="${x[0]}"${ST.l === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></div></div>
<div class="sx"><div class="sxt"><b>Look</b><small>Solid is easiest to read over bright scenes. No panels keeps just the icons and text.</small></div><div class="sxc"><select data-so="b">${LOOKS.map((x) => `<option value="${x[0]}"${ST.b === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></div></div>
<div class="sx"><div class="sxt"><b>Size</b><small>Makes everything bigger or smaller. You can also resize the source in OBS.</small></div><div class="sxc"><input type="range" data-so="z" min="60" max="160" step="10" value="${+ST.z || 100}"><output>${+ST.z || 100}%</output></div></div>
<h3 class="gth">Show</h3>
${PARTS.map((p) => `<div class="sx${p[0] === 'k' && !ST.s.includes('w') ? ' dim' : ''}"><div class="sxt"><b>${esc(p[1])}</b></div><div class="sxc"><label class="tgl"><input type="checkbox" data-sop="${p[0]}"${ST.s.includes(p[0]) ? ' checked' : ''}${p[0] === 'k' && !ST.s.includes('w') ? ' disabled' : ''}><i></i></label></div></div>`).join('')}
<h3 class="gth">Your overlay link</h3>
<p><input type="text" readonly id="solink" value="${esc(link())}" aria-label="Overlay link" style="width:100%"></p>
<p><button class="b" data-so="copy">Copy link</button> <button class="g" data-so="open" title="Opens the overlay in your browser, with messages shown if something is wrong">Open preview</button> <span class="mute" id="somsg">${esc(note)}</span></p>
<h3 class="gth">Add it to OBS</h3>
<ol class="mute solist">
<li>In OBS, under Sources, press <b>+</b> and pick <b>Browser</b>.</li>
<li>Paste the link into <b>URL</b>. Set the size to about <b>${esc(lay[3])}</b>.</li>
<li>Press OK, then drag it where you want it on your stream.</li>
</ol>
<p class="mute">It checks Bungie every 20 seconds, so a weapon swap shows up within half a minute and lights up so viewers notice. Pathfinder doesn't need to be open while you stream. If it stays empty, your Destiny privacy settings may be hiding what you have equipped.</p>`;
    }
    return `<div class="card sc" id="gtstream"><h2>Stream overlay</h2><p class="mute">Show your subclass, weapons, perks and exotic on stream, updated live.${ME && ME.name ? ' Showing <b>' + esc(ME.name) + '</b>.' : ''}</p>${body}</div>`;
  }
  function draw() {
    const old = document.getElementById('gtstream'), tmp = document.createElement('div'); tmp.innerHTML = cardHTML();
    const nw = tmp.firstChild;
    // Settings shows only the open section's cards (class son); a redrawn card keeps that, or it would vanish until you switch sections.
    if (old) { if (old.classList.contains('son')) nw.classList.add('son'); old.replaceWith(nw); } else setEl.appendChild(nw);
  }
  // Only the link changes while you pick options, so the slider or a box keeps the focus.
  function relink() {
    const a = document.getElementById('solink'); if (a) a.value = link();
    note = ''; const m = document.getElementById('somsg'); if (m) m.textContent = '';
  }
  const css = document.createElement('style');
  css.textContent = '#gtstream .sx.dim{opacity:.5}#gtstream .solist{margin:4px 0 10px;padding-left:20px;line-height:1.6}#gtstream #solink{font:inherit;font-size:12.5px;padding:7px 9px;box-sizing:border-box}';
  document.head.appendChild(css);
  new MutationObserver(() => { if (!document.getElementById('gtstream') && setEl.querySelector('.card')) { draw(); load(); } }).observe(setEl, { childList: true });
  setEl.addEventListener('input', (e) => {
    const t = e.target; if (!t.closest || !t.closest('#gtstream')) return;
    if (t.dataset.so === 'z') { ST.z = +t.value; const out = t.nextElementSibling; if (out) out.textContent = t.value + '%'; save(); relink(); }
  });
  setEl.addEventListener('change', (e) => {
    const t = e.target; if (!t.closest || !t.closest('#gtstream')) return;
    if (t.dataset.so === 'c' || t.dataset.so === 'l' || t.dataset.so === 'b') { ST[t.dataset.so] = t.value; save(); if (t.dataset.so === 'l') draw(); else relink(); return; }
    if (t.dataset.sop) {
      const k = t.dataset.sop; ST.s = t.checked ? (ST.s.includes(k) ? ST.s : ST.s + k) : ST.s.replace(k, '');
      if (!ST.s.replace('k', '').replace('g', '')) { ST.s += 'w'; } // keep at least something on screen
      save(); if (k === 'w') draw(); else relink();
    }
  });
  setEl.addEventListener('click', (e) => {
    const b = e.target.closest('#gtstream [data-so]'); if (!b) return;
    if (b.dataset.so === 'retry') { err = ''; ME = null; draw(); load(); return; }
    if (b.dataset.so === 'open') { window.open(link(true), '_blank', 'noopener'); return; }
    if (b.dataset.so === 'copy') {
      const v = link(), done = (t) => { note = t; const m = document.getElementById('somsg'); if (m) m.textContent = t; };
      Promise.resolve().then(() => navigator.clipboard.writeText(v)).then(() => done('Copied. Paste it into a Browser Source in OBS.')).catch(() => { const a = document.getElementById('solink'); if (a) { a.focus(); a.select(); } done('Press Ctrl+C to copy it.'); });
    }
  });
  if (setEl.querySelector('.card')) { draw(); load(); }
})();
