const API = "https://api.d2pathfinder.com", REPO = "BugsTheCanadian420/Brays-Pathfinder", DOMAIN = "d2pathfinder.com", VER = "0.3.69";
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const api = (env, p) => (env.TOKEN && env.TOKEN.fetch ? env.TOKEN.fetch(new Request(API + p, { headers: { Accept: 'application/json' } })) : fetch(API + p, { headers: { Accept: 'application/json' } }));
let REL = null;
async function latest() {
  if (REL && Date.now() - REL.at < 600000) return REL;
  const r = await fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { headers: { 'User-Agent': 'Pathfinder-website', Accept: 'application/vnd.github+json' }, cf: { cacheTtl: 600, cacheEverything: true } });
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const j = await r.json();
  const a = (j.assets || []).find((x) => /\.exe$/i.test(x.name || '') && /^https:\/\/github\.com\//.test(x.browser_download_url || ''));
  if (!a) throw new Error('no installer in the newest release');
  REL = { at: Date.now(), v: String(j.tag_name || '').replace(/^v/, ''), url: a.browser_download_url, size: a.size || 0, name: a.name, date: j.published_at || '' };
  return REL;
}
const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' } });
const SHARE = /^\/(?:beta\/)?([A-Za-z0-9]{5,12})(?:\/([^/]{1,160}))?\/?$/i;
const DEVC = 'pfdk', DEVOK = new Map();
const cookieOf = (req, n) => { for (const part of (req.headers.get('Cookie') || '').split(';')) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i).trim() === n) { try { return decodeURIComponent(part.slice(i + 1).trim()); } catch (e) { return ''; } } } return ''; };
function devCheck(env, key) {
  if (!API || !/^pfk_[A-Za-z0-9_-]{20,60}$/.test(key || '')) return Promise.resolve(false);
  const c = DEVOK.get(key); if (c && Date.now() - c.t < 300000) return c.p;
  const p = (async () => {
    try {
      const rq = new Request(API + '/devkey', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ key }) });
      const r = await (env.TOKEN && env.TOKEN.fetch ? env.TOKEN.fetch(rq) : fetch(rq));
      if (r.status >= 500) throw new Error('token service ' + r.status);
      return r.ok && !!(await r.json()).ok;
    } catch (e) { DEVOK.delete(key); return false; }
  })();
  if (DEVOK.size > 200) DEVOK.clear();
  DEVOK.set(key, { p, t: Date.now() }); return p;
}
const devPage = (bad) => new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Pathfinder Dev</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0d16;color:#e6e7ea;font:15px/1.5 system-ui,sans-serif}form{width:min(380px,calc(100vw - 40px));background:#12151b;border:1px solid #2b2f37;border-radius:14px;padding:24px;box-sizing:border-box}h1{font-size:19px;margin:0 0 6px}p{margin:0 0 16px;color:#9aa1ab}input{box-sizing:border-box;width:100%;height:42px;border-radius:9px;border:1px solid #3a3d43;background:#0b0d16;color:#fff;padding:0 12px;font:inherit}button{margin-top:12px;width:100%;height:42px;border:0;border-radius:9px;background:#4ad3c3;color:#06201d;font:700 15px system-ui,sans-serif;cursor:pointer}.bad{color:#ff9b93;margin:10px 0 0}a{color:#9aa1ab}</style></head><body><form method="post" action="/dev/__key"><h1>Pathfinder Dev</h1><p>The work-in-progress copy of Pathfinder. Enter an access key from Founder &gt; Access keys to open it in this browser.</p><input type="password" name="key" autocomplete="off" placeholder="Access key" required autofocus aria-label="Access key">' + (bad ? '<p class="bad">That key does not work (wrong, taken back or ran out).</p>' : '') + '<button type="submit">Open dev</button><p style="margin:14px 0 0;font-size:13px"><a href="/">Back to Pathfinder</a></p></form></body></html>', { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const SITE = {
  async fetch(request, env) {
    const u0 = new URL(request.url), p0 = u0.pathname.replace(/\/+$/, '').toLowerCase();
    if (DOMAIN && u0.hostname.toLowerCase() === 'status.' + DOMAIN) return Response.redirect('https://' + DOMAIN + '/status', 302);
    if (DOMAIN && u0.hostname.toLowerCase() === 'www.' + DOMAIN) return Response.redirect('https://' + DOMAIN + u0.pathname + u0.search, 301);
    if (DOMAIN && u0.hostname.toLowerCase() === 'beta.' + DOMAIN) return Response.redirect('https://' + DOMAIN + '/beta/', 302);
    if (p0 === '' && (u0.searchParams.has('code') || u0.searchParams.has('error')) && cookieOf(request, 'pfdevback') === '1') return new Response(null, { status: 302, headers: { Location: '/dev/' + u0.search, 'Set-Cookie': 'pfdevback=; Path=/; Max-Age=0; Secure; SameSite=Lax', 'Cache-Control': 'no-store' } });
    if (p0 === '/dev' || p0.startsWith('/dev/')) {
      const nos = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
      if (p0 === '/dev/__key') {
        if (request.method !== 'POST') return Response.redirect(u0.origin + '/dev/', 303);
        let key = ''; try { key = String((await request.formData()).get('key') || '').trim(); } catch (e) {   }
        if (!(await devCheck(env, key))) return devPage(true);
        return new Response(null, { status: 303, headers: { ...nos, Location: '/dev/', 'Set-Cookie': DEVC + '=' + encodeURIComponent(key) + '; Path=/dev; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax' } });
      }
      if (p0 === '/dev/__lock') return new Response(null, { status: 303, headers: { ...nos, Location: '/', 'Set-Cookie': DEVC + '=; Path=/dev; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } });
      if (!(await devCheck(env, cookieOf(request, DEVC)))) return (request.method === 'GET' || request.method === 'HEAD') && (p0 === '/dev' || (request.headers.get('Accept') || '').includes('text/html')) ? devPage(false) : new Response('Locked', { status: 403, headers: nos });
      if (p0 === '/dev' && !u0.pathname.endsWith('/')) return Response.redirect(u0.origin + '/dev/' + u0.search, 302);
      const rd = await env.ASSETS.fetch(request);
      if (rd.status === 404 && (p0 === '/dev' || p0 === '/dev/index.html')) return new Response('No dev copy is published yet (run dev.bat).', { status: 404, headers: { ...nos, 'Content-Type': 'text/plain; charset=utf-8' } });
      const od = new Response(rd.body, rd); od.headers.set('Cache-Control', 'private, no-cache'); od.headers.set('X-Robots-Tag', 'noindex'); return od;
    }
    if (p0 === '/beta' && !u0.pathname.endsWith('/')) return Response.redirect(u0.origin + '/beta/', 302);
    let res;
    if (p0 === '/beta' || p0.startsWith('/beta/')) {
      const rb = await env.ASSETS.fetch(request);
      if (rb.status === 404 && (p0 === '/beta' || p0 === '/beta/index.html')) return Response.redirect(u0.origin + '/' + u0.search, 302);
      if (rb.status !== 404 || !SHARE.test(u0.pathname)) return rb;
      res = rb;
    }
    if (REPO && (request.method === 'GET' || request.method === 'HEAD') && (p0 === '/download' || p0 === '/download/windows' || p0 === '/download/info')) {
      try {
        const rel = await latest();
        if (p0 === '/download/info') return json({ v: rel.v, size: rel.size, name: rel.name, date: rel.date });
        return new Response(null, { status: 302, headers: { Location: rel.url, 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' } });
      } catch (e) {
        if (p0 === '/download/info') return json({ error: 'unavailable' }, 503);
        return new Response(null, { status: 302, headers: { Location: 'https://github.com/' + REPO + '/releases/latest', 'X-Robots-Tag': 'noindex' } });
      }
    }
    if (!res) res = await env.ASSETS.fetch(request);
    if (!API) return res;
    try {
      const u = u0, m = SHARE.exec(u.pathname);
      if ((request.method !== 'GET' && request.method !== 'HEAD') || !m || res.status !== 404) return res;
      const r = await api(env, '/share/' + m[1]);
      if (!r.ok) return res;
      const s = await r.json(); if (!s || typeof s.c !== 'string') return res;
      const title = s.t || s.n || 'Loadout';
      const desc = s.d || 'A Destiny 2 loadout shared with Pathfinder. Open it to see the gear or add it to your loadouts.';
      const img = s.img ? API + '/share/' + m[1] + '/img' : u.origin + '/icon-512.png';
      const tags = '<meta property="og:site_name" content="Pathfinder"><meta property="og:type" content="website">' +
        '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">' +
        '<meta property="og:url" content="' + esc(u.origin + u.pathname) + '"><meta property="og:image" content="' + esc(img) + '">' +
        '<meta name="twitter:card" content="' + (s.img ? 'summary_large_image' : 'summary') + '"><meta name="twitter:title" content="' + esc(title) + '">' +
        '<meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + esc(img) + '">' +
        '<meta name="theme-color" content="#e8a33d"><meta name="description" content="' + esc(desc) + '">';
      const html = (await res.clone().text()).replace('<title>Pathfinder</title>', '<title>' + esc(title) + ' · Pathfinder</title>' + tags);
      return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
    } catch (e) {
      return res;
    }
  },
};
const SECH = { 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', 'Strict-Transport-Security': 'max-age=31536000' };
export default {
  async fetch(request, env, ctx) {
    const r = await SITE.fetch(request, env, ctx);
    try {
      const out = new Response(r.body, r); for (const [k, v] of Object.entries(SECH)) if (!out.headers.has(k)) out.headers.set(k, v);
      if (/\/overlay(\.html)?$/i.test(new URL(request.url).pathname)) { out.headers.delete('X-Frame-Options'); out.headers.set('Content-Security-Policy', 'frame-ancestors *'); }
      const u = new URL(request.url);
      if (VER && r.status === 200 && u.searchParams.get('v') === VER && !u.pathname.startsWith('/beta/') && !u.pathname.startsWith('/dev/') && /\.(js|css|png|jpe?g|webp|svg|woff2?)$/i.test(u.pathname)) out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return out;
    } catch (e) { return r; }
  },
};
