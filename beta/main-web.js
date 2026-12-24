window.__GT_MAIN__ = function (require, module, exports, __dirname, __filename) {
const { app, BrowserWindow, ipcMain, safeStorage, shell, Menu, clipboard, session, Notification, nativeImage, dialog } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const BASE = 'https://www.bungie.net';
const TF_WB0 = new Set([1498876634, 2465295065, 953998645]);
const BUCKETS = new Set([1498876634, 2465295065, 953998645, 3448274439, 3551918588, 14239492, 20886954, 1585787867, 4023194814, 2025709351]);
const XB = new Set([1506418338, 3284755031, 284967655, 4274335291, 3683254069, 3054419239, 4292445962, 375726501, 1469714392, 3313201758, 2973005342, 3865314626]);
const HUBRE = /^https:\/\/([a-z0-9-]+\.)?(d2checkpoint\.com|raid\.report|dungeon\.report|destiny\.report|d2lostsector\.report|lostsector\.report|caldera\.report|blueberries\.gg|paracausality\.com|builders\.gg)(\/|$)/i;
let win, M = null;
const WEB = !!globalThis.__GT_WEB__;
const webBig = () => (WEB && globalThis.__GT_WEB__.bigReady) || null;
if (WEB) win = globalThis.__GT_WEB__.win;
const IS_BETA = !WEB && /-beta/i.test(String(app.getVersion && app.getVersion()));
const IS_DEV = !WEB && /-dev/i.test(String(app.getVersion && app.getVersion()));
if (IS_BETA) {
  try {
    const ud = app.getPath('userData'), mark = path.join(ud, '.copied-from-pathfinder');
    const from = ['Pathfinder', 'guardian-toolkit'].map((n) => path.join(app.getPath('appData'), n)).find((d) => d !== ud && fs.existsSync(path.join(d, 'Local Storage')));
    if (from && !fs.existsSync(mark)) {
      fs.mkdirSync(ud, { recursive: true });
      for (const f of fs.readdirSync(from)) {
        const src = path.join(from, f), st = fs.statSync(src);
        if (st.isFile() && /\.json$/i.test(f) && st.size < 60e6 && !fs.existsSync(path.join(ud, f))) fs.copyFileSync(src, path.join(ud, f));
      }
      for (const d of ['Local Storage', 'IndexedDB']) { const src = path.join(from, d); if (fs.existsSync(src) && !fs.existsSync(path.join(ud, d))) fs.cpSync(src, path.join(ud, d), { recursive: true }); }
      fs.writeFileSync(mark, new Date().toISOString());
    }
  } catch (e) {   }
}
const cfgPath = () => path.join(app.getPath('userData'), 'config.json');
const appCfg = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'app-config.json'), 'utf8')); } catch { return {}; } })();
const preset = appCfg.bungie && appCfg.bungie.apiKey && appCfg.bungie.clientId ? appCfg.bungie : null;
let memSecret = {}, lastGood = null, PEND_PART = '';
let RDC = null;
function rd() {
  let k = 'none'; try { const st = fs.statSync(cfgPath()); k = st.mtimeMs + ':' + st.size; } catch (e) {   }
  if (RDC && RDC.k === k) return JSON.parse(RDC.v);
  const o = rd0(); RDC = { k, v: JSON.stringify(o) }; return o;
}
function rd0() {
  let o = {};
  try {
    const j = JSON.parse(fs.readFileSync(cfgPath(), 'utf8'));
    if (j.enc && safeStorage.isEncryptionAvailable()) o = JSON.parse(safeStorage.decryptString(Buffer.from(j.enc, 'base64')));
    else if (j.plain) { const { tok, clientSecret, ...rest } = j.plain; o = rest; }
  } catch { o = lastGood ? JSON.parse(lastGood) : {}; }
  if (o && o.apiKey) lastGood = JSON.stringify(o);
  if (!safeStorage.isEncryptionAvailable()) { if (memSecret.tok) o.tok = memSecret.tok; if (memSecret.clientSecret) o.clientSecret = memSecret.clientSecret; }
  if (preset) {
    delete o.own;
    o = { ...o, apiKey: preset.apiKey, clientId: preset.clientId, redirect: preset.redirect || 'https://localhost/redirect', clientSecret: '' };
    if (o.tok && o.tok.cid !== preset.clientId && !(o.tok.key && (o.tok.app === 'web' || o.tok.app === 'pc'))) delete o.tok;
  }
  return o;
}
function wr(o) {
  RDC = null;
  let j;
  if (safeStorage.isEncryptionAvailable()) { j = { enc: safeStorage.encryptString(JSON.stringify(o)).toString('base64') }; memSecret = {}; }
  else { const { tok, clientSecret, ...rest } = o; memSecret = { tok, clientSecret }; j = { plain: rest }; }
  const tmp = cfgPath() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(j), { mode: 0o600 });
  fs.renameSync(tmp, cfgPath());
  lastGood = JSON.stringify(o); RDC = null;
}
const trusted = (e) => {
  if (WEB) return true;
  try {
    if (!win || win.isDestroyed() || e.sender !== win.webContents || e.senderFrame !== win.webContents.mainFrame) return false;
    const u = new URL(e.senderFrame.url);
    return u.protocol === 'file:' && decodeURIComponent(u.pathname).replace(/\\/g, '/').endsWith('/app/index.html');
  } catch (er) { return false; }
};
const H = (ch, fn) => ipcMain.handle(ch, (e, ...a) => { if (!trusted(e)) throw new Error('Blocked: this request did not come from the app.'); return SVC[ch] ? svKeep(ch, a[0], () => fn(e, ...a)) : fn(e, ...a); });
const SVC = { 'act:rot': 'r', 'act:xur': 'r', 'act:vendors': 'r', 'act:vendor': 'r', 'act:bounties': 'r', 'act:recent': 'a', 'act:weapons': 'a', 'act:clears': 'a', 'act:crucible': 'a', 'act:exotics': 'a', 'col:state': 'a', 'tr:state': 'a', 'clan:get': 'a', 'pat:list': 'a' };
const svReset = () => Math.floor((Date.now() - 612e5) / 864e5) * 864e5 + 612e5;
const svMid = () => { const t = rd().tok; return t && t.mid ? String(t.mid) : ''; };
function svFile(ch, v) {
  v = v && typeof v === 'object' ? v : {};
  if (ch === 'act:vendor' && v.h === undefined) return '';
  return apath('pg-' + ch.replace(':', '-') + (v.h !== undefined ? '-' + HASH(v.h) : '') + (v.char ? '-' + ID(v.char) : '') + '.json');
}
async function svKeep(ch, v, run) {
  let f = '', mid = ''; try { mid = svMid(); f = mid && svFile(ch, v); } catch (e) { f = ''; }
  const at = Date.now(), r = await run();
  try { if (f && r && !r.off && svMid() === mid) fs.promises.writeFile(f, JSON.stringify({ at, mid, v: r })).catch(() => {}); } catch (e) {   }
  return r;
}
H('sv:get', async (e, v) => {
  OBJ(v); const ch = TXT(v.ch, 20); if (!Object.prototype.hasOwnProperty.call(SVC, ch)) throw bad();
  const mid = svMid(); if (!mid) return null;
  const f = svFile(ch, v); if (!f) return null;
  if (WEB) await globalThis.__GT_WEB__.pagesReady;
  try {
    const o = JSON.parse(await fs.promises.readFile(f, 'utf8'));
    if (!o || !o.v || o.mid !== mid || svMid() !== mid || !(o.at <= Date.now())) return null;
    return o.at >= (SVC[ch] === 'r' ? svReset() : Date.now() - 14 * 864e5) ? { at: o.at, v: o.v } : null;
  } catch (er) { return null; }
});
function svClean(all) {
  let d = ''; try { d = path.dirname(apath('x')); } catch (e) { return; }
  let l = []; try { l = fs.readdirSync(d); } catch (e) { return; }
  l.forEach((n) => {
    if (!/^pg-[a-z0-9-]+\.json$/i.test(n)) return; const f = path.join(d, n);
    try { if (all || (/^pg-act-(rot|xur|vendor|vendors|bounties)\b/.test(n) && fs.statSync(f).mtimeMs < svReset())) fs.unlinkSync(f); } catch (e) {   }
  });
}
{ const t = setTimeout(() => svClean(false), 60000); if (t && t.unref) t.unref(); }
const bad = () => new Error('Invalid request.');
const ID = (v) => { const s = String(v); if (!/^\d{1,20}$/.test(s)) throw bad(); return s; };
const HASH = (v) => { const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 4294967295) throw bad(); return n; };
const INT = (v, lo, hi) => { const n = Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw bad(); return n; };
const LOC = (v) => (v === 'vault' ? 'vault' : ID(v));
const TXT = (v, max) => { if (typeof v !== 'string' || v.length > max) throw bad(); return v; };
const OBJ = (v) => { if (!v || typeof v !== 'object' || Array.isArray(v)) throw bad(); return v; };
const ARR = (v, max) => { if (!Array.isArray(v) || v.length > max) throw bad(); return v; };
const PITEM = (it) => { const o = ITEM({ ...OBJ(it), id: '1' }); if (typeof it.id !== 'string' || !/^[\w:]{1,80}$/.test(it.id)) throw bad(); o.id = it.id; if (it.eg) o.eg = 1; return o; };
const ITEM = (it) => { OBJ(it); return { id: ID(it.id), h: HASH(it.h), loc: LOC(it.loc), n: typeof it.n === 'string' ? it.n.slice(0, 80) : 'item', q: it.q ? INT(it.q, 1, 100000) : 1, inst: it.inst ? ID(it.inst) : undefined }; };
const send = (m) => win && win.webContents.send('progress', m);

const UA = 'GuardianToolkit/0.1.0 (local desktop app)';
let TBLQ = Promise.resolve();
async function streamTable(url, fn) {
  const r = await fetch(BASE + url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error('Bungie returned HTTP ' + r.status + ' for the item data');
  if (!r.body || !r.body.getReader || typeof TextDecoder === 'undefined') { const o = await readJson(r); for (const k in o) fn(k, o[k]); return; }
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', i = 0, depth = 0, inStr = false, esc = false, ks = -1, vs = -1, key = '', n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const L = buf.length;
    for (; i < L; i++) {
      const c = buf.charCodeAt(i);
      if (inStr) { if (esc) esc = false; else if (c === 92) esc = true; else if (c === 34) { inStr = false; if (depth === 1 && vs < 0) key = buf.slice(ks + 1, i); } continue; }
      if (c === 34) { inStr = true; if (depth === 1 && vs < 0) ks = i; }
      else if (c === 123 || c === 91) { if (depth === 1 && vs < 0) vs = i; depth++; }
      else if (c === 125 || c === 93) { depth--; if (depth === 1 && vs >= 0) { fn(key, JSON.parse(buf.slice(vs, i + 1))); vs = -1; n++; } }
    }
    const cut = vs >= 0 ? vs : inStr && depth === 1 ? ks : i;
    if (cut > 0) { buf = buf.slice(cut); i -= cut; if (vs >= 0) vs -= cut; if (ks >= 0) ks -= cut; }
  }
  if (depth !== 0 || !n) throw new Error('The item data download was cut off. Try again.');
}
function table(url, fn) {
  const run = TBLQ.then(() => streamTable(url, fn));
  TBLQ = run.catch(() => {   });
  return run;
}
async function tableObj(url) { const o = {}; await table(url, (k, x) => { o[k] = x; }); return o; }

async function readJson(r) {
  const t = await r.text();
  try { return JSON.parse(t); } catch (e) {
    throw new Error('Bungie returned HTTP ' + r.status + (t ? ' with a non-JSON reply: ' + t.replace(/\s+/g, ' ').slice(0, 200) : ' with an empty reply'));
  }
}

const APPN = WEB ? 'web' : 'pc';
let PFA_SOON = 0;
const isForeign = (t, c) => !!(t && t.cid && t.key && String(t.cid) !== String((c || rd()).clientId || ''));
function bHead(c, t) {
  const f = isForeign(t, c), h = { 'X-API-Key': f ? t.key : c.apiKey, 'User-Agent': UA };
  if (f && t.ori && !WEB) h.Origin = t.ori;
  return h;
}
const pfApp = () => { const c = rd(); return isForeign(c.tok, c) ? { 'X-PF-App': c.tok.app === 'web' ? 'web' : 'pc' } : {}; };
const myOri = () => { try { return WEB && globalThis.location ? globalThis.location.origin : ''; } catch (e) { return ''; } };
async function tokenReq(params) {
  const c = rd();
  let j, status;
  if (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl)) {
    const isRef = params.grant_type === 'refresh_token', ft = isRef && params.ftok;
    const r = await fetch(preset.tokenUrl.replace(/\/+$/, '') + (isRef ? '/refresh' : '/token'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': UA, Accept: 'application/json', ...(ft ? { 'X-PF-App': ft.app === 'web' ? 'web' : 'pc' } : {}) },
      body: JSON.stringify(isRef ? { refresh_token: params.refresh_token } : { code: params.code }),
    });
    j = await readJson(r); status = r.status;
  } else {
    const r = await fetch(BASE + '/Platform/App/OAuth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(c.clientSecret ? { Authorization: 'Basic ' + Buffer.from(c.clientId + ':' + c.clientSecret).toString('base64') } : {}),
        'X-API-Key': c.apiKey,
        'User-Agent': UA,
        Accept: 'application/json',
      },
      body: new URLSearchParams(c.clientSecret ? params : { ...params, client_id: c.clientId }),
    });
    j = await readJson(r); status = r.status;
  }
  if (!j.access_token) throw new Error((j.error_description || j.Message || j.error || 'Token request failed') + ' (HTTP ' + status + ')');
  const prev = c.tok || {}, same = String(prev.mid || '') === String(j.membership_id || '');
  c.tok = {
    access: j.access_token, refresh: j.refresh_token,
    exp: Date.now() + j.expires_in * 1000,
    rexp: Date.now() + (j.refresh_expires_in || 7776000) * 1000,
    mid: j.membership_id, cid: c.clientId,
    part: PEND_PART || (same ? prev.part : '') || '', m: same ? prev.m : undefined, n: same ? prev.n : '',
  };
  if (params.grant_type === 'refresh_token' && c.pfa && c.pfa.sess) { clearTimeout(PFA_SOON); PFA_SOON = setTimeout(() => pfaRun().catch(() => {}), 5000); }
  if (params.ftok && same) Object.assign(c.tok, { cid: params.ftok.cid, app: params.ftok.app, key: params.ftok.key, ...(params.ftok.ori ? { ori: params.ftok.ori } : {}) });
  PEND_PART = '';
  wr(c);
}
async function fresh() {
  const c = rd();
  if (!c.tok) throw new Error('Not signed in');
  if (Date.now() < c.tok.exp - 60000) return;
  let net = 0;
  if (c.tok.refresh && Date.now() < c.tok.rexp) {
    try { await tokenReq({ grant_type: 'refresh_token', refresh_token: c.tok.refresh, ...(isForeign(c.tok, c) ? { ftok: c.tok } : {}) }); return; } catch (e) { net = /failed to fetch|fetch failed|load failed|networkerror|network ?error|timed? ?out|HTTP 5\d\d/i.test(String((e && e.message) || e));   }
  }
  if (net && (WEB || isForeign(c.tok, c))) throw new Error('Could not reach the internet.');
  if (isForeign(c.tok, c)) throw new Error('This Bungie account was added on the ' + (c.tok.app === 'web' ? 'website' : 'PC app') + ' and its sign-in has run out. Sign in to it here once (Settings > Accounts > Add a Bungie account).');
  if (!(await silentAuth())) throw new Error(net ? 'Could not reach the internet.' : 'Session expired. Sign in again.');
}
async function cookieLog(tag) {
  try {
    const cs = await session.fromPartition('persist:bungie').cookies.get({});
    const now = Date.now() / 1000;
    const l = cs.filter((c) => /bungie\.net$/i.test(c.domain || '')).map((c) => c.name + (c.session ? ':session' : ':' + Math.round(((c.expirationDate || 0) - now) / 60) + 'min') + (c.httpOnly ? ':http' : '') + (c.secure ? ':sec' : '') + ':' + String(c.sameSite || '')).join(', ');
    fs.appendFileSync(path.join(app.getPath('userData'), 'auth-log.txt'), new Date().toISOString() + ' cookies ' + tag + ': ' + (l || '(none)') + '\n');
  } catch (e) {   }
}
let SILENT = null;
function silentAuth() {
  if (WEB) return Promise.resolve(false);
  if (SILENT) return SILENT;
  const alog = (m) => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'auth-log.txt'), new Date().toISOString() + ' ' + m + '\n'); } catch (e) {   } };
  SILENT = new Promise((res) => {
    const c = rd();
    cookieLog('at silent start');
    alog('silent sign-in start; preset=' + !!preset + ' clientId=' + !!c.clientId + ' redirect=' + (c.redirect || '(none)'));
    if (!preset || !c.clientId) { alog('no app set up'); return res(false); }
    let w; try { w = new BrowserWindow({ show: false, width: 520, height: 780, webPreferences: { partition: (c.tok && c.tok.part) || 'persist:bungie', backgroundThrottling: false, sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true } }); } catch (e) { alog('window error ' + e.message); return res(false); }
    const state = crypto.randomBytes(12).toString('hex'), origin = new URL(c.redirect || 'https://localhost/redirect').origin;
    let done = false;
    const fin = (ok, why) => { if (done) return; done = true; clearTimeout(t); alog('finish ok=' + ok + (why ? ' ' + why : '')); try { w.destroy(); } catch (e) {   } res(ok); };
    let t = setTimeout(() => {
      let u = ''; try { u = w.webContents.getURL().replace(/[?#].*$/, ''); } catch (e) {   }
      alog('silent sign-in needs the person; page=' + u);
      try { w.setTitle('Bungie sign-in'); w.show(); } catch (e) {   }
      t = setTimeout(() => fin(false, 'sign-in window timed out'), 180000);
    }, 12000);
    w.on('closed', () => fin(false, 'window closed'));
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('did-navigate', (ev, u) => alog('page ' + String(u).replace(/[?#].*$/, '')));
    w.webContents.on('did-fail-load', (ev, code, desc, u) => { if (code !== -3) alog('load failed ' + code + ' ' + desc + ' ' + String(u).replace(/[?#].*$/, '')); });
    w.webContents.session.webRequest.onBeforeRequest({ urls: [origin + '/*'] }, (d, cb) => {
      cb({ cancel: true });
      const u = new URL(d.url); if (u.searchParams.get('state') !== state || done) return;
      const code = u.searchParams.get('code');
      if (!code) return fin(false, 'Bungie sent back ' + (u.searchParams.get('error') || 'no code') + ' ' + (u.searchParams.get('error_description') || ''));
      tokenReq({ grant_type: 'authorization_code', code }).then(async () => { await cookieLog('after silent sign-in'); fin(true); }, (e) => fin(false, 'token error ' + e.message));
    });
    w.loadURL(`${BASE}/en/OAuth/Authorize?client_id=${encodeURIComponent(c.clientId)}&response_type=code&state=${state}`).catch(() => {   });
  }).finally(() => { setTimeout(() => { SILENT = null; }, 1000); });
  return SILENT;
}
const isThr = (j) => (j.ThrottleSeconds || 0) > 0 || /throttl/i.test(String(j.ErrorStatus || '')) || [36, 51, 1672].includes(j.ErrorCode);
const thrWait = (j) => new Promise((res) => setTimeout(res, Math.min(5000, Math.max(600, (j.ThrottleSeconds || 1) * 1000))));
async function api(p, auth = true) {
  for (let t = 0; ; t++) {
    const j = await apiOnce(p, auth);
    if (j.ErrorCode === 1) return j.Response;
    if (t < 3 && isThr(j)) { await thrWait(j); continue; }
    throw new Error(j.Message || 'Bungie error ' + j.ErrorCode);
  }
}
async function apiOnce(p, auth) {
  if (auth) await fresh();
  const c = rd();
  const h = auth ? bHead(c, c.tok) : { 'X-API-Key': c.apiKey, 'User-Agent': UA };
  if (auth) h.Authorization = 'Bearer ' + c.tok.access;
  const sig = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined;
  const r = await fetch(BASE + '/Platform' + p, sig ? { headers: h, signal: sig } : { headers: h });
  return readJson(r);
}
let DEFS = null;
let DEFSP = null;
let MFQ = null;
const MFF = () => path.join(app.getPath('userData'), 'mf.json');
function mfNet() {
  const p = api('/Destiny2/Manifest/', false).then((m) => {
    const o = { version: m.version, jsonWorldComponentContentPaths: { en: (m.jsonWorldComponentContentPaths || {}).en || {} } };
    fs.promises.writeFile(MFF(), JSON.stringify({ at: Date.now(), m: o })).catch(() => {});
    return o;
  });
  return p;
}
function manifest() {
  if (MFQ && Date.now() - MFQ.at < 600000) return MFQ.p;
  if (!MFQ) {
    try {
      const o = JSON.parse(fs.readFileSync(MFF(), 'utf8'));
      if (o && o.m && o.m.version && o.m.jsonWorldComponentContentPaths && Date.now() - o.at < 3 * 3600000) {
        const p0 = Promise.resolve(o.m); MFQ = { at: Date.now(), p: p0 };
        mfNet().then((m) => { if (MFQ && MFQ.p === p0) MFQ = { at: Date.now(), p: Promise.resolve(m) }; }, () => {});
        return p0;
      }
    } catch (e) {   }
  }
  const p = mfNet(); MFQ = { at: Date.now(), p };
  p.catch(() => { if (MFQ && MFQ.p === p) MFQ = null; });
  return p;
}
let LVWARM = 0;
function defs() {
  if (!DEFSP) DEFSP = defsLoad().finally(() => { DEFSP = null; });
  if (!LVWARM) { LVWARM = 1; DEFSP.then((df) => setTimeout(() => { if (typeof liveVend === 'function' && rd().tok) liveVend(df).catch(() => { LVWARM = 0; }); }, 8000)).catch(() => { LVWARM = 0; }); }
  return DEFSP;
}
async function defsLoad() {
  const f = path.join(app.getPath('userData'), 'defs8.json'); await webBig();
  const m = await manifest();
  const v = m.version + '.24';
  if (DEFS && DEFS.v === v) return DEFS;
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v && o.psd && Object.keys(o.psd).length) { defsShare(o); return (DEFS = o); } } catch (e) {   }
  { const o = await defsShared(v); if (o) { try { fs.writeFileSync(f, JSON.stringify(o)); } catch (e) {   } return (DEFS = o); } }
  const PSNEED = new Set(), COLNEED = new Set(), CXNEED = new Set(), CXW = {};
  const ATTL = [], ATTN = {}, ATTN2 = {}, ATTSKIP = /^(deactivate|gear|onslaught weapon|heirloom catalyst|prime) /i;
  send('Downloading item data. This only happens on the first run and after game updates.');
  const P = m.jsonWorldComponentContentPaths.en;
  const get = (k) => tableObj(P[k]);
  const opt = async (k) => { try { return P[k] ? await get(k) : {}; } catch (e) { return {}; } };
  const sbRaw = await opt('DestinySandboxPerkDefinition'), stRaw = await get('DestinyStatDefinition'), sgRaw = await get('DestinyStatGroupDefinition'), dtRaw = await opt('DestinyDamageTypeDefinition'), btRaw = await opt('DestinyBreakerTypeDefinition');
  const brk = {};
  for (const k in sbRaw) { const n = (sbRaw[k].displayProperties || {}).name || '', q = n.match(/^\[(Disruption|Shield[- ]Piercing|Stagger)\]/i); if (q) brk[k] = /^dis/i.test(q[1]) ? 2 : /^shield/i.test(q[1]) ? 1 : 3; }
  const plugBrk = {}, needBrk = [];
  const d = {}, p = {}, st = {}, sg = {}, ar = {}, gx = {}, W = [], dm = {}, bk = {};
  const wi = (q) => { if (!q) return -1; let i = W.indexOf(q); if (i < 0) { W.push(q); i = W.length - 1; } return i; };
  await table(P.DestinyInventoryItemDefinition, (k, x) => {
    if (x.perks) for (const q of x.perks) if (brk[q.perkHash]) { plugBrk[k] = brk[q.perkHash]; break; }
    const dp = x.displayProperties;
    if (!dp || !dp.name) return;
    if (x.itemType === 20 && /^Attune to /.test(dp.name)) ATTN2[k] = dp.name.slice(10);
    else if (x.itemType === 20) ATTN2[k] = dp.name;
    if (/ Attunement$/.test(dp.name) && !ATTSKIP.test(dp.name) && k !== '1451828077' && x.preview && Array.isArray(x.preview.derivedItemCategories)) ATTL.push([dp.name.replace(/ Attunement$/, ''), x.preview.derivedItemCategories.flatMap((c) => (c.items || []).map((q) => q.itemHash))]);
    else if (!x.itemType && x.itemTypeDisplayName) ATTN[k] = dp.name;
    const b = x.inventory && x.inventory.bucketTypeHash;
    if (b === 1506418338 || x.itemTypeDisplayName === 'Artifact') ar[k] = 1;
    if (XB.has(b)) gx[k] = { n: dp.name, i: dp.icon, r: (x.inventory && x.inventory.tierTypeName) || 'Common', t: x.itemTypeDisplayName || '', b, c: x.classType, mx: (x.inventory && x.inventory.maxStackSize > 1) ? x.inventory.maxStackSize : undefined };
    if (BUCKETS.has(b)) {
      d[k] = { n: dp.name, i: dp.icon, r: x.inventory.tierTypeName, t: x.itemTypeDisplayName, b, c: x.classType, g: x.stats && x.stats.statGroupHash };
      const wv = ((x.quality && x.quality.displayVersionWatermarkIcons) || []).map(wi);
      if (wv.length) d[k].wl = wv; else if (x.iconWatermark) d[k].w = wi(x.iconWatermark);
      if (x.breakerType) d[k].bt = x.breakerType;
      else if (TF_WB0.has(b)) { const hs = ((x.sockets && x.sockets.socketEntries) || []).map((e) => e.singleInitialItemHash).filter(Boolean); if (hs.length) needBrk.push([k, hs]); }
      const ifc = x.quality && x.quality.infusionCategoryHashes; if (ifc && ifc.length) d[k].f = ifc[0];
      if (x.itemType === 3 && x.sockets && Array.isArray(x.sockets.socketCategories)) { const c = x.sockets.socketCategories.find((q) => q.socketCategoryHash === 4241085061); if (c && c.socketIndexes && c.socketIndexes.length) d[k].ps = c.socketIndexes; }
      if (x.itemType === 3 && x.sockets && Array.isArray(x.sockets.socketEntries)) {
        const rel = (x.traitIds || []).map((q) => /^releases\.v(\d+)/.exec(q)).find(Boolean); if (rel) d[k].rv = +rel[1];
        const ents = x.sockets.socketEntries, cats = x.sockets.socketCategories || [];
        const pi = ((cats.find((q) => q.socketCategoryHash === 4241085061) || {}).socketIndexes) || [], ii = ((cats.find((q) => q.socketCategoryHash === 3956125808) || {}).socketIndexes) || [];
        const pp = pi.map((si) => { const en = ents[si] || {}, ps = en.randomizedPlugSetHash || en.reusablePlugSetHash || 0; if (ps) PSNEED.add(ps); return [ps, en.singleInitialItemHash || 0]; }).filter((q) => q[0] || q[1]);
        if (pp.length) d[k].pp = pp;
        const fi = ii.map((si) => (ents[si] || {}).singleInitialItemHash).find(Boolean); if (fi) d[k].fi = fi;
        if (x.defaultDamageType) d[k].e = x.defaultDamageType;
        const is = (x.investmentStats || []).filter((q) => q.value && !q.isConditionallyActive).map((q) => [q.statTypeHash, q.value]); if (is.length) d[k].is = is;
        if (x.inventory && x.inventory.tierType === 6) { const c = []; ents.forEach((en, i) => { if (ii.includes(i)) return; const ps = en.reusablePlugSetHash || en.randomizedPlugSetHash; if (ps) { CXNEED.add(ps); c.push(-ps); } if (en.singleInitialItemHash) c.push(en.singleInitialItemHash); (en.reusablePlugItems || []).forEach((q) => { if (q.plugItemHash) c.push(q.plugItemHash); }); }); if (c.length) CXW[k] = c; }
        if (x.collectibleHash) { d[k].ch = x.collectibleHash; COLNEED.add(x.collectibleHash); }
      }
      const amt = x.equippingBlock && x.equippingBlock.ammoType; if (amt) d[k].am = amt;
    }
    else if (x.plug) {
      p[k] = { n: dp.name, i: dp.icon, d: dp.description, c: x.plug.plugCategoryIdentifier, s: (x.investmentStats || []).filter((q) => q.value && !q.isConditionallyActive).map((q) => [q.statTypeHash, q.value]) };
      if (/catalyst/i.test(dp.name) && !/^empty/i.test(dp.name)) { const pk = (x.perks || []).map((q) => sbRaw[q.perkHash] && sbRaw[q.perkHash].isDisplayable !== false && sbRaw[q.perkHash].displayProperties).filter((q) => q && q.name && q.description).map((q) => [q.name, String(q.description).slice(0, 400)]); if (pk.length) p[k].pk = pk.slice(0, 4); }
    }
  });
  needBrk.forEach(([k, hs]) => { for (const h of hs) if (plugBrk[h]) { d[k].bt = plugBrk[h]; break; } });
  const psd = {}, cxs = {};
  if (P.DestinyPlugSetDefinition) {
    try {
      await table(P.DestinyPlugSetDefinition, (k, x) => {
        if (CXNEED.has(+k)) cxs[k] = (x.reusablePlugItems || []).map((q) => q.plugItemHash).filter(Boolean).slice(0, 30);
        if (!PSNEED.has(+k)) return;
        const hs = []; for (const q of x.reusablePlugItems || []) if (q.currentlyCanRoll !== false && q.plugItemHash && !hs.includes(q.plugItemHash)) hs.push(q.plugItemHash);
        psd[k] = hs;
      });
    } catch (e) {   }
  }
  const srcs = [], srcI = {}, csrc = {};
  if (P.DestinyCollectibleDefinition) {
    try {
      await table(P.DestinyCollectibleDefinition, (k, x) => {
        if (!COLNEED.has(+k)) return;
        const t = String(x.sourceString || '').trim(); if (!t) return;
        if (!(t in srcI)) { srcI[t] = srcs.length; srcs.push(t); }
        csrc[k] = srcI[t];
      });
    } catch (e) {   }
  }
  for (const k in CXW) {
    const all = [...new Set(CXW[k].flatMap((q) => (q < 0 ? cxs[-q] || [] : [q])))];
    const ok = all.filter((h) => { const q = p[h]; return q && /masterwork|catalyst/i.test(q.c || '') && !/tracker/i.test((q.c || '') + ' ' + q.n) && !/^(empty|tier \d|upgrade masterwork)|masterwork$/i.test(q.n || '') && ((q.pk || []).length || /catalyst/i.test(q.n) || (q.d && !/^(upgrades this weapon|an exotic catalyst can be inserted|when upgraded)/i.test(q.d))); });
    ok.sort((a, b) => (/catalyst/i.test(p[b].n) ? 1 : 0) - (/catalyst/i.test(p[a].n) ? 1 : 0));
    if (ok.length && d[k]) { d[k].ct = ok[0]; d[k].ctl = ok.slice(0, 6); }
  }
  for (const k in d) if (d[k].ch !== undefined) { const i = csrc[d[k].ch]; if (i !== undefined) d[k].so = i; delete d[k].ch; }
  for (const k in dtRaw) { const q = dtRaw[k]; if (q.enumValue !== undefined && q.displayProperties && q.displayProperties.icon) dm[q.enumValue] = q.displayProperties.icon; }
  for (const k in btRaw) { const q = btRaw[k]; if (q.enumValue && q.displayProperties && q.displayProperties.icon) bk[q.enumValue] = q.displayProperties.icon; }
  for (const k in stRaw) { const x = stRaw[k]; if (x.displayProperties && x.displayProperties.name) st[k] = { n: x.displayProperties.name, o: x.index }; }
  for (const k in sgRaw) sg[k] = (sgRaw[k].scaledStats || []).map((q) => ({ h: q.statHash, max: q.maximumValue || 100, num: !!q.displayAsNumeric, ip: (q.displayInterpolation || []).map((z) => [z.value, z.weight]) }));
  const att = {};
  for (const [act, hs] of ATTL) for (const h of hs) { const n = ATTN[h] || (d[h] && d[h].n) || ATTN2[h]; if (!n || /^deactivate/i.test(n)) continue; const k = n.toLowerCase(); (att[k] = att[k] || []).includes(act) || att[k].push(act); }
  const wn = new Set(Object.values(d).map((q) => String(q.n || '').toLowerCase())), an = {};
  for (const k in ATTN) if (wn.has(ATTN[k].toLowerCase())) an[k] = ATTN[k];
  const o = { v, d, p, st, sg, a: ar, g: gx, W, dm, bk, psd, srcs, att, an };
  if (Object.keys(psd).length) { fs.writeFileSync(f, JSON.stringify(o)); defsShare(o); }
  return (DEFS = o);
}
let LTP = null;
function lootTables(df) {
  if (df.lt && df.vi) return Promise.resolve(df.lt);
  if (!LTP) LTP = (async () => {
    const f = path.join(app.getPath('userData'), 'loot.json');
    try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === df.v && o.vi) { df.vi = o.vi; return (df.lt = o.lt); } } catch (e) {   }
    const m = await manifest(), P = m.jsonWorldComponentContentPaths.en, lt = {}, vi = {}, an = df.an || {};
    if (!P.DestinyVendorDefinition) { df.vi = vi; return (df.lt = lt); }
    await table(P.DestinyVendorDefinition, (k, x) => {
      const n = ((x.displayProperties || {}).name || '').trim(); if (!n) return;
      const names = new Set();
      for (const q of x.itemList || []) { const wn = an[q.itemHash] || (df.d[q.itemHash] && df.d[q.itemHash].n); if (wn) names.add(wn.toLowerCase()); }
      if (names.size) vi[k] = [...names];
      if (!/ Gear$/.test(n) || /^legacy /i.test(n)) return;
      const act = n.replace(/ Gear$/, '');
      for (const kk of names) (lt[kk] = lt[kk] || []).includes(act) || lt[kk].push(act);
    });
    try { fs.writeFileSync(f, JSON.stringify({ v: df.v, lt, vi })); } catch (e) {   }
    df.vi = vi; return (df.lt = lt);
  })().finally(() => { LTP = null; });
  return LTP;
}
let LVC = null, LVP = null;
const lvFile = () => path.join(app.getPath('userData'), 'vendors-today.json');
function liveVend(df) {
  if (!LVC) { try { const o = JSON.parse(fs.readFileSync(lvFile(), 'utf8')); if (o.v === df.v && o.mid === String((rd().tok || {}).mid || '') && Date.now() - o.at < 24 * 3600e3) LVC = o; } catch (e) {   } }
  if (LVC && LVC.v === df.v && Date.now() - LVC.at < 6 * 3600e3) return Promise.resolve(LVC.m);
  if (LVC && LVC.v === df.v && Date.now() - LVC.at < 24 * 3600e3) { if (!LVP) liveVendRun(df).catch(() => {}); return Promise.resolve(LVC.m); }
  return liveVendRun(df);
}
function liveVendRun(df) {
  if (!LVP) LVP = (async () => {
    await lootTables(df); const vi = df.vi || {};
    const m0 = await acct(), c = await pickChar(m0, '');
    const r = await api(pbase(m0) + `Character/${c}/Vendors/?components=400,402`);
    const hs = Object.keys((r.vendors && r.vendors.data) || {}).filter((h) => r.vendors.data[h].enabled !== false && vi[h]);
    const ds = await pool(hs, 8, (h) => vendorDef(h).catch(() => null)), m = {}, sales = (r.sales && r.sales.data) || {}, an = df.an || {};
    hs.forEach((h, i) => {
      const d = ds[i]; if (!d || !d.n) return; const n = vlabel(d);
      const rot = /strange|^x[uû]r|^banshee-44$|^ada-1/i.test(n);
      const names = rot ? [...new Set(Object.values((sales[h] && sales[h].saleItems) || {}).map((x) => { const w = an[x.itemHash] || (df.d[x.itemHash] && df.d[x.itemHash].n); return w ? w.toLowerCase() : ''; }).filter(Boolean))] : vi[h];
      for (const w of names) (m[w] = m[w] || []).includes(n) || m[w].push(n);
      if (/strange/i.test(n)) for (const w of vi[h] || []) if (!names.includes(w)) (m[w] = m[w] || []).includes('Xûr rotating stock') || m[w].push('Xûr rotating stock');
    });
    LVC = { v: df.v, at: Date.now(), m, mid: String((rd().tok || {}).mid || '') }; try { fs.writeFileSync(lvFile(), JSON.stringify(LVC)); } catch (e) {   } return m;
  })().finally(() => { LVP = null; });
  return LVP;
}
const lvQuick = (df) => Promise.race([liveVend(df).catch(() => null), new Promise((r) => setTimeout(() => r(null), 1200))]);
const defsBase = () => (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '');
const defsOk = (o, v) => !!(o && o.v === v && o.d && o.p && o.psd && Object.keys(o.d).length > 1000 && Object.keys(o.psd).length);
async function defsShared(v) {
  const base = defsBase(); if (!base) return null;
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 60000);
  try {
    send('Getting item data...');
    const r = await fetch(base + '/defs/' + encodeURIComponent(v), { signal: ac.signal });
    if (!r.ok) return null;
    const o = await r.json(); return defsOk(o, v) ? o : null;
  } catch (e) { return null; } finally { clearTimeout(tm); }
}
const DEFSUP = new Set();
async function defsShare(o) {
  try {
    const base = defsBase(), c = rd(), sess = c.pfa && c.pfa.sess;
    if (!base || !sess || !['dev', 'founder', 'owner'].includes(c.pfa.role) || DEFSUP.has(o.v)) return;
    DEFSUP.add(o.v);
    const h = await fetch(base + '/defs/' + encodeURIComponent(o.v), { method: 'HEAD' }); if (h.ok) return;
    await lootTables(o);
    const gz = await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    await fetch(base + '/defs/' + encodeURIComponent(o.v), { method: 'PUT', headers: { Authorization: 'Bearer ' + sess, 'Content-Type': 'application/gzip' }, body: new Uint8Array(gz) });
  } catch (e) {   DEFSUP.delete(o && o.v); }
}

let LODEFS = null;
async function lodefs() {
  const m = await manifest();
  if (LODEFS && LODEFS.v === m.version) return LODEFS;
  const f = path.join(app.getPath('userData'), 'lodefs.json');
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === m.version) return (LODEFS = o); } catch (e) {   }
  const P = m.jsonWorldComponentContentPaths.en;
  const get = async (k) => (P[k] ? tableObj(P[k]) : {});
  const nm = await get('DestinyLoadoutNameDefinition'), co = await get('DestinyLoadoutColorDefinition'), ic = await get('DestinyLoadoutIconDefinition');
  const o = { v: m.version, names: {}, colors: {}, icons: {} };
  for (const k in nm) o.names[k] = (nm[k].name || (nm[k].displayProperties && nm[k].displayProperties.name) || '');
  for (const k in co) o.colors[k] = co[k].colorImagePath || '';
  for (const k in ic) o.icons[k] = ic[k].iconImagePath || '';
  fs.writeFileSync(f, JSON.stringify(o));
  return (LODEFS = o);
}

H('cfg:get', () => { const c = rd(); return { apiKey: !!c.apiKey, clientId: c.clientId || '', redirect: c.redirect || 'https://localhost/redirect', secret: !!c.clientSecret, signedIn: !!c.tok, preset: !!preset, mid: c.tok ? String(c.tok.mid || '') : '', prim: String(c.prim || '') }; });
H('clip:read', () => clipboard.readText());
H('clip:readimg', () => { try { if (typeof clipboard.readImage !== 'function') return ''; const im = clipboard.readImage(); return im && !im.isEmpty() ? im.toPNG().toString('base64') : ''; } catch (e) { return ''; } });
H('clip:write', async (e, t) => { await clipboard.writeText(String(t || '')); return true; });
H('auth:logout', async () => {
  svClean(true); const c = rd(), part = (c.tok && c.tok.part) || 'persist:bungie'; delete c.tok; M = null; farm.on = false; clearInterval(farm.t);
  const next = Object.keys(c.accts || {})[0];
  if (next) { c.tok = c.accts[next]; delete c.accts[next]; }
  wr(c);
  try { await session.fromPartition(part).clearStorageData(); } catch (e) {   }
  return next ? { switched: 1, ...(await restartApp()) } : true;
});
const loginWin = (part) => new Promise((res, rej) => {
  const c = rd();
  if (!preset) return rej(new Error('This copy of the app has no Bungie app set up yet.'));
  if (WEB) {
    const st = crypto.randomBytes(12).toString('hex');
    globalThis.__GT_WEB__.authRedirect(`${BASE}/en/OAuth/Authorize?client_id=${encodeURIComponent(c.clientId)}&response_type=code&state=${st}`, st);
    return;
  }
  const w = new BrowserWindow({ width: 520, height: 780, parent: win, modal: true, webPreferences: { partition: part || 'persist:bungie', sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, allowRunningInsecureContent: false } });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (ev, u) => { if (!/^https:\/\//i.test(u)) ev.preventDefault(); });
  w.webContents.session.setPermissionRequestHandler((wc, p, cb) => cb(false));
  const state = crypto.randomBytes(12).toString('hex');
  const origin = new URL(c.redirect || 'https://localhost/redirect').origin;
  if (!origin.startsWith('https://')) return rej(new Error('The redirect address must start with https://'));
  let done = false;
  w.webContents.session.webRequest.onBeforeRequest({ urls: [origin + '/*'] }, (d, cb) => {
    cb({ cancel: true });
    if (done) return;
    const u = new URL(d.url);
    if (u.searchParams.get('state') !== state) return;
    done = true;
    const code = u.searchParams.get('code');
    w.close();
    tokenReq({ grant_type: 'authorization_code', code }).then(async () => { await cookieLog('after sign-in'); res(true); }, rej);
  });
  w.on('closed', () => { if (!done) rej(new Error('Sign-in window was closed.')); });
  w.loadURL(`${BASE}/en/OAuth/Authorize?client_id=${encodeURIComponent(c.clientId)}&response_type=code&state=${state}`);
});
const syncUrl = () => (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') + '/sync' : '');
async function syncReq(method, body) {
  const u = syncUrl(); if (!u) throw new Error('sync_unavailable');
  await fresh();
  const r = await fetch(u, { method, headers: { Authorization: 'Bearer ' + rd().tok.access, ...pfApp(), Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body } : {}) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error((j && j.error) || 'HTTP ' + r.status);
  return j;
}
H('sync:get', () => syncReq('GET'));
H('sync:put', (e, v) => { OBJ(v); const body = JSON.stringify({ data: OBJ(v.data), wl: Array.isArray(v.wl) ? v.wl.filter((x) => typeof x === 'string').slice(0, 20) : [] }); if (body.length > 850000) throw new Error('too_big'); return syncReq('PUT', body); });
const WEBDOM = (() => { try { return require('./package.json').webDomain || 'd2pathfinder.com'; } catch (e) { return 'd2pathfinder.com'; } })();
const shareUrl = () => (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') + '/share' : '');
const siteBase = () => { const lc = globalThis.location; return WEB && lc ? (lc.origin + lc.pathname.replace(/[^/]*$/, '')).replace(/\/+$/, '') : 'https://' + WEBDOM; };
const slugOf = (n) => String(n || 'Loadout').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'Loadout';
const SHERR = { share_not_configured: 'Share links are not switched on in your token service yet (see SHARE-SETUP.txt).', share_unavailable: 'This copy of the app has no token service, so it cannot make share links.', too_many_today: 'You have made a lot of share links today. Try again tomorrow.', unauthorized: 'Sign in again to share.' };
H('lo:share', async (e, v) => {
  OBJ(v); const c = TXT(v.c, 65000), n = TXT(v.n || 'Loadout', 80);
  const t = typeof v.t === 'string' ? v.t.slice(0, 100) : '', d = typeof v.d === 'string' ? v.d.slice(0, 300) : '';
  if (!/^GTL1:[A-Za-z0-9+/=]+$/.test(c)) throw bad();
  const u = shareUrl(); if (!u) throw new Error(SHERR.share_unavailable);
  await fresh();
  const r = await fetch(u, { method: 'POST', headers: { Authorization: 'Bearer ' + rd().tok.access, ...pfApp(), 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ c, n, t, d }) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok || !j || !/^[A-Za-z0-9]{5,12}$/.test(String(j.code || ''))) throw new Error(SHERR[j && j.error] || (j && j.error) || 'HTTP ' + r.status);
  return { url: siteBase() + '/' + j.code + '/' + encodeURIComponent(slugOf(n)), code: j.code };
});
H('lo:shareimg', async (e, v) => {
  OBJ(v); const code = TXT(v.code, 20); if (!/^[A-Za-z0-9]{5,12}$/.test(code)) throw bad();
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(TXT(v.d, 2100000)); if (!m) throw bad();
  const buf = Buffer.from(m[1], 'base64'); if (!buf.length || buf.length > 1500000) throw bad();
  const u = shareUrl(); if (!u) throw new Error(SHERR.share_unavailable);
  await fresh();
  const r = await fetch(u + '/' + code + '/img', { method: 'POST', headers: { Authorization: 'Bearer ' + rd().tok.access, ...pfApp(), 'Content-Type': 'image/jpeg', Accept: 'application/json' }, body: new Uint8Array(buf) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error(SHERR[j && j.error] || (j && j.error) || 'HTTP ' + r.status);
  return { ok: true, same: !!j.same };
});
H('lo:shareget', async (e, v) => {
  OBJ(v); const code = TXT(v.code, 20); if (!/^[A-Za-z0-9]{5,12}$/.test(code)) throw bad();
  const u = shareUrl(); if (!u) throw new Error(SHERR.share_unavailable);
  const r = await fetch(u + '/' + code, { headers: { Accept: 'application/json' } });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok || !j || typeof j.c !== 'string') throw new Error(r.status === 404 ? 'That share link does not exist (or it was typed wrong).' : SHERR[j && j.error] || (j && j.error) || 'HTTP ' + r.status);
  return { c: j.c, n: String(j.n || '') };
});
H('auth:login', () => loginWin((rd().tok || {}).part || 'persist:bungie'));
function restartApp() {
  if (WEB) { const f = globalThis.__GT_WEB__ && globalThis.__GT_WEB__.flush; return f ? f().then(() => ({ reload: 1 }), () => ({ reload: 1 })) : { reload: 1 }; }
  setTimeout(() => { try { app.relaunch(); } catch (e) {   } app.exit(0); }, 200);
  return { restart: 1 };
}
const acctRow = (t, on) => ({ from: isForeign(t) ? (t.app === 'web' ? 'web' : 'pc') : '', mid: String(t.mid || ''), n: t.n || (t.m && (t.m.bungieGlobalDisplayName || t.m.displayName)) || 'Bungie account', code: t.m && t.m.bungieGlobalDisplayNameCode ? String(t.m.bungieGlobalDisplayNameCode).padStart(4, '0') : '', on: on ? 1 : 0, ok: t.refresh && Date.now() < (t.rexp || 0) ? 1 : 0 });
let ANAT = 0, ANP = null;
async function acctNames() {
  if (Date.now() - ANAT < 600000) return; if (ANP) return ANP;
  ANP = (async () => {
    const c = rd(), all = [c.tok, ...Object.values(c.accts || {})].filter((t) => t && t.mid);
    const got = {};
    await pool(all, 4, async (t) => {
      try {
        const r = await api(`/User/GetMembershipsById/${t.mid}/${(t.m && t.m.membershipType) || -1}/`, false);
        const d = (r.destinyMemberships || []).find((x) => String(x.membershipId) === String(t.mid)) || (r.destinyMemberships || [])[0] || {}, u = r.bungieNetUser || {};
        const n = d.bungieGlobalDisplayName || u.cachedBungieGlobalDisplayName || '', code = d.bungieGlobalDisplayNameCode != null ? d.bungieGlobalDisplayNameCode : u.cachedBungieGlobalDisplayNameCode;
        if (n) got[t.mid] = { n, code };
      } catch (e) {   }
    });
    const c2 = rd(); let ch = false; const now = Date.now();
    for (const t of [c2.tok, ...Object.values(c2.accts || {})]) {
      const g = t && got[t.mid]; if (!g) continue;
      const cur = (t.m && t.m.bungieGlobalDisplayName) || t.n || '', cc = t.m && t.m.bungieGlobalDisplayNameCode;
      if (cur !== g.n || String(cc == null ? '' : cc) !== String(g.code == null ? '' : g.code)) { t.m = { ...(t.m || {}), bungieGlobalDisplayName: g.n, bungieGlobalDisplayNameCode: g.code }; t.n = g.n; t.nat = now; ch = true; }
    }
    if (ch) { wr(c2); if (c2.pfa && c2.pfa.sess) pfaRun().catch(() => {}); }
    ANAT = Date.now();
  })().finally(() => { ANP = null; });
  return ANP;
}
H('acct:list', async () => {
  { const c0 = rd(), all = [c0.tok, ...Object.values(c0.accts || {})].filter((t) => t && t.mid), named = all.every((t) => (t.m && t.m.bungieGlobalDisplayName) || t.n);
    const nm = acctNames().catch(() => {}); if (!named) await Promise.race([nm, new Promise((r) => setTimeout(r, 4000))]); }
  const c = rd(), out = [];
  if (c.tok) out.push(acctRow(c.tok, true));
  Object.values(c.accts || {}).forEach((t) => { if (t && t.mid && (!c.tok || String(t.mid) !== String(c.tok.mid))) out.push(acctRow(t, false)); });
  return { list: out, prim: String(c.prim || (c.tok && c.tok.mid) || ''), web: WEB ? 1 : 0 };
});
H('acct:add', async () => {
  const c = rd();
  if (!preset) throw new Error('This copy of the app has no Bungie app set up yet.');
  const keep = c.tok || null;
  if (keep) { c.prim = c.prim || String(keep.mid); c.accts = c.accts || {}; c.accts[keep.mid] = keep; }
  delete c.tok; wr(c); M = null;
  PEND_PART = 'persist:bungie-' + crypto.randomBytes(6).toString('hex');
  if (WEB) {
    const st = crypto.randomBytes(12).toString('hex');
    globalThis.__GT_WEB__.authRedirect(`${BASE}/en/OAuth/Authorize?client_id=${encodeURIComponent(c.clientId)}&response_type=code&state=${st}&reauth=true`, st);
    return new Promise(() => {});
  }
  try { await loginWin(PEND_PART); }
  catch (e) { PEND_PART = ''; const c2 = rd(); if (!c2.tok && keep) { c2.tok = keep; if (c2.accts) delete c2.accts[keep.mid]; wr(c2); } throw e; }
  const c3 = rd();
  if (c3.tok && c3.accts) delete c3.accts[c3.tok.mid];
  if (c3.pfa && c3.tok && c3.pfa.skip) delete c3.pfa.skip[c3.tok.mid];
  wr(c3);
  if (c3.pfa && c3.pfa.sess) await Promise.race([pfaRun().catch(() => {}), new Promise((r) => setTimeout(r, 6000))]);
  return restartApp();
});
H('acct:switch', (e, v) => {
  OBJ(v); const mid = ID(v.mid), c = rd();
  if (c.tok && String(c.tok.mid) === mid) return { same: 1 };
  const t = c.accts && c.accts[mid]; if (!t) throw new Error('That account is no longer saved here.');
  c.accts = c.accts || {};
  if (c.tok) { c.prim = c.prim || String(c.tok.mid); c.accts[c.tok.mid] = c.tok; }
  c.tok = t; delete c.accts[mid]; wr(c); M = null;
  return restartApp();
});
H('acct:remove', async (e, v) => {
  OBJ(v); const mid = ID(v.mid), c = rd();
  let part = '';
  if (c.tok && String(c.tok.mid) === mid) {
    part = c.tok.part || 'persist:bungie'; delete c.tok;
    const next = Object.keys(c.accts || {})[0];
    if (next) { c.tok = c.accts[next]; delete c.accts[next]; }
  } else if (c.accts && c.accts[mid]) { part = c.accts[mid].part || ''; delete c.accts[mid]; }
  if (c.pfa) { c.pfa.skip = c.pfa.skip || {}; c.pfa.skip[mid] = 1; }
  wr(c); M = null;
  if (part && !WEB) { try { await session.fromPartition(part).clearStorageData(); } catch (er) {   } }
  return restartApp();
});
const ratingsUrl = () => {
  if (preset && preset.ratingsUrl && /^https:\/\//i.test(preset.ratingsUrl)) return preset.ratingsUrl.replace(/\/+$/, '');
  const t = preset && preset.tokenUrl; return t && /^https:\/\/gt-token\./i.test(t) ? t.replace(/\/+$/, '').replace(/^https:\/\/gt-token\./i, 'https://pathfinder-ratings.') : '';
};
const RATC = {};
const ratName = (n) => String(n || '').toLowerCase().replace(/^enhanced\s+|\s+enhanced$/g, '').trim();
async function ratMerge(d) {
  if (!d || !d.perks || !d.seen) return d;
  const df = await defs(), nm = (h) => (df.p[h] ? ratName(df.p[h].n) : ''), names = {}, cb = {};
  for (const [h, v] of Object.entries(d.perks)) { const n = nm(h); if (!n) continue; const o = names[n] || (names[n] = { s: 0, p: 0 }); o.s += +v.s || 0; o.p += +v.p || 0; }
  for (const [a, b, n] of d.combos || []) { const na = nm(a), nb = nm(b); if (!na || !nb || na === nb) continue; const k = na < nb ? na + '|' + nb : nb + '|' + na; if (cb[k]) cb[k][2] += n; else cb[k] = [a, b, n, df.p[a].n, df.p[b].n]; }
  const by = {};
  for (const m of ['pve', 'pvp']) { const q = d.modes && d.modes[m]; if (!d.modes) break; const o = { n: (q && +q.n) || 0, names: {} }; for (const [h, c] of Object.entries((q && q.perks) || {})) { const n = nm(h); if (n) o.names[n] = (o.names[n] || 0) + (+c || 0); } by[m] = o; }
  return { ...d, names, ...(d.modes ? { by } : {}), combos: Object.values(cb).sort((x, y) => y[2] - x[2]) };
}
async function ratGet(h) {
  const u = ratingsUrl(); if (!u) return null;
  const c = RATC[h]; if (c && Date.now() - c.at < 30 * 60e3) return c.d;
  try { const r = await fetch(u + '/r/' + h, { headers: { Accept: 'application/json' } }); if (!r.ok) return null; const d = await ratMerge(await r.json()); RATC[h] = { at: Date.now(), d }; return d; } catch (er) { return null; }
}
H('ratings:get', async (e, v) => {
  OBJ(v); return ratGet(HASH(v.h));
});
H('ratings:share', async (e, v) => {
  OBJ(v); const u = ratingsUrl(); if (!u) return { ok: 0 };
  const rolls = ARR(v.rolls, 60).map((r) => { OBJ(r); return { h: HASH(r.h), p: ARR(r.p, 24).map(HASH) }; });
  const r = await fetch(u + '/share', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rolls }) });
  if (!r.ok) throw new Error('Sharing did not work (HTTP ' + r.status + ')');
  return r.json();
});
const WCR = globalThis.crypto && globalThis.crypto.subtle ? globalThis.crypto : require('crypto').webcrypto;
const pfaUrl = () => (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') + '/acct' : '');
const pb64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const pun64 = (t) => Uint8Array.from(atob(String(t).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(t).length + 3) % 4)), (ch) => ch.charCodeAt(0));
async function pfaKeys(name, pw) {
  const k = await WCR.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await WCR.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('pathfinder-account-v1:' + name.trim().toLowerCase()), iterations: 310000 }, k, 512));
  return { auth: pb64(bits.slice(0, 32)), key: pb64(bits.slice(32)) };
}
async function pfaSeal(obj, key) {
  const k = await WCR.subtle.importKey('raw', pun64(key), 'AES-GCM', false, ['encrypt']), iv = WCR.getRandomValues(new Uint8Array(12));
  return { iv: pb64(iv), ct: pb64(await WCR.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(obj)))) };
}
async function pfaOpen(box, key) {
  if (!box || !box.iv || !box.ct) return { v: 1, accts: {} };
  const k = await WCR.subtle.importKey('raw', pun64(key), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await WCR.subtle.decrypt({ name: 'AES-GCM', iv: pun64(box.iv) }, k, pun64(box.ct))));
}
async function pfaReq(method, p, body, sess, extra) {
  const u = pfaUrl(); if (!u) throw new Error('Pathfinder accounts are not set up on this copy yet.');
  const r = await fetch(u + p, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(sess ? { Authorization: 'Bearer ' + sess } : {}), ...(extra || {}) }, body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch (e) { j = {}; }
  if (!r.ok && !(r.status === 409 && j.error === 'changed')) { const er = new Error(j.message || (r.status === 404 || r.status === 501 ? 'Pathfinder accounts are not switched on in the token service yet (see ACCOUNTS-SETUP.txt).' : 'Pathfinder account error (HTTP ' + r.status + ')')); er.code = j.error || r.status; throw er; }
  return { ...j, status: r.status };
}
let PFA_ERR = '', PFA_BUSY = null;
async function foreignWorks(c, t) {
  try {
    if (Date.now() > (t.exp || 0) - 60000) {
      const r0 = await fetch(preset.tokenUrl.replace(/\/+$/, '') + '/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-PF-App': t.app === 'web' ? 'web' : 'pc' }, body: JSON.stringify({ refresh_token: t.refresh }) });
      const j0 = await readJson(r0); if (!j0.access_token) return false;
      Object.assign(t, { access: j0.access_token, refresh: j0.refresh_token || t.refresh, exp: Date.now() + j0.expires_in * 1000, rexp: Date.now() + (j0.refresh_expires_in || 7776000) * 1000 }); t.renewed = 1;
    }
    const r = await fetch(BASE + '/Platform/User/GetMembershipsForCurrentUser/', { headers: { ...bHead(c, t), Authorization: 'Bearer ' + t.access } });
    const j = await readJson(r); return j && j.ErrorCode === 1;
  } catch (e) { return false; }
}
async function pfaSync(boxIn, verIn) {
  const c = rd(); if (!c.pfa || !c.pfa.sess) return { off: 1 };
  let ver = verIn, box = boxIn;
  if (c.pfa.tmp && box !== undefined) return { tmp: 1, added: 0 };
  if (box === undefined) { const g = await pfaReq('GET', '/box', null, c.pfa.sess); ver = g.ver; box = g.box; if (typeof g.role === 'string' && (c.pfa.role || '') !== g.role) { c.pfa.role = g.role; wr(c); } if (typeof g.dn === 'string' && g.dn && c.pfa.dn !== g.dn) { c.pfa.dn = g.dn; wr(c); } if (typeof g.pv === 'number' && g.pv !== (c.pfa.pv || 0)) { await pfaPic(c).catch(() => {}); } if (!!g.tmp !== !!c.pfa.tmp) { if (g.tmp) c.pfa.tmp = 1; else delete c.pfa.tmp; wr(c); } if (g.tmp) return { tmp: 1, added: 0 }; }
  for (let round = 0; round < 3; round++) {
    let data; try { data = await pfaOpen(box, c.pfa.key); } catch (e) { throw new Error('Could not open your saved sign-ins with this password. If you changed it on another device, sign out and in again here.'); }
    const B = (data && data.accts) || {}, cid = String(c.clientId || ''), skip = c.pfa.skip || {}, now = Date.now();
    const local = [c.tok, ...Object.values(c.accts || {})].filter((t) => t && t.mid);
    let added = 0, changed = false, push = false;
    const ok = (e) => e && e.refresh && (e.rexp || 0) > now;
    for (const mid of Object.keys(B)) {
      if (skip[mid]) continue;
      const own = ok(B[mid][cid]) ? B[mid][cid] : null;
      const other = own ? null : Object.values(B[mid] || {}).filter((x) => ok(x) && x.key && String(x.cid) !== cid).sort((a, z) => (z.rexp || 0) - (a.rexp || 0))[0];
      const e = own || other; if (!e) continue;
      const L = local.find((t) => String(t.mid) === String(mid));
      if (!L) {
        if (other && !(await foreignWorks(c, e))) continue;
        if (e.renewed) { delete e.renewed; push = true; }
        const t = { ...e, part: '' }; if (!c.tok) c.tok = t; else { c.accts = c.accts || {}; c.accts[mid] = t; } local.push(t); added++; changed = true;
      } else if (own && isForeign(L, c)) {
        ['cid', 'app', 'key', 'ori'].forEach((k) => delete L[k]); Object.assign(L, { access: e.access, refresh: e.refresh, exp: e.exp, rexp: e.rexp, cid }); changed = true;
      } else if (String(L.cid || cid) === String(e.cid || cid) && (e.rexp || 0) > (L.rexp || 0) + 60000) { Object.assign(L, { access: e.access, refresh: e.refresh, exp: e.exp, rexp: e.rexp }); changed = true; }
      if (L && e && (e.nat || 0) > (L.nat || 0) && e.n && e.m) { L.n = e.n; L.m = { ...(L.m || {}), bungieGlobalDisplayName: e.m.bungieGlobalDisplayName, bungieGlobalDisplayNameCode: e.m.bungieGlobalDisplayNameCode }; L.nat = e.nat; changed = true; }
    }
    for (const L of local) {
      const lc = String(L.cid || cid), mid = String(L.mid), e = B[mid] && B[mid][lc], mine = lc === cid;
      if (!e || ((L.rexp || 0) > (e.rexp || 0) + 60000 && L.refresh !== e.refresh) || (!e.n && L.n) || (mine && !e.key) || (L.nat || 0) > (e.nat || 0)) {
        const { part, ...t } = L; void part; B[mid] = B[mid] || {};
        B[mid][lc] = mine ? { ...t, cid, app: APPN, key: c.apiKey, ...(myOri() ? { ori: myOri() } : {}) } : { ...t, cid: lc };
        push = true;
      }
    }
    if (changed) wr(c);
    if (!push) { c.pfa.at = now; c.pfa.n = Object.keys(B).length; wr(c); PFA_ERR = ''; return { added, n: Object.keys(B).length }; }
    const r = await pfaReq('PUT', '/box', { ver, box: await pfaSeal({ v: 1, accts: B }, c.pfa.key) }, c.pfa.sess);
    if (r.status !== 409) { const c2 = rd(); if (c2.pfa) { c2.pfa.at = now; c2.pfa.n = Object.keys(B).length; wr(c2); } PFA_ERR = ''; return { added, n: Object.keys(B).length, pushed: 1 }; }
    ver = r.ver; box = r.box;
  }
  throw new Error('Another device kept saving at the same time. Try "Sync now" again.');
}
async function pfaPic(c) {
  const r = await pfaReq('GET', '/avatar', null, c.pfa.sess);
  const c2 = rd(); if (!c2.pfa) return; c2.pfa.pv = r.pv || 0; c2.pfa.av = typeof r.img === 'string' && r.img.length < 90000 ? r.img : ''; wr(c2); c.pfa.pv = c2.pfa.pv; c.pfa.av = c2.pfa.av;
}
H('pfa:avatar', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  const img = typeof v.img === 'string' ? v.img : '';
  if (img && (img.length > 90000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img))) throw new Error('That picture could not be used. Try another one.');
  const r = await pfaReq('POST', '/avatar', { img }, c.pfa.sess);
  const c2 = rd(); if (c2.pfa) { c2.pfa.pv = r.pv || 0; c2.pfa.av = img; wr(c2); } return pfaStatus();
});
const pfaRun = (boxIn, verIn) => {
  if (PFA_BUSY) return PFA_BUSY;
  PFA_BUSY = pfaSync(boxIn, verIn).catch((e) => { PFA_ERR = e.message; if (e.code === 'signed_out') { const c = rd(); if (c.pfa) { delete c.pfa.sess; wr(c); } } throw e; }).finally(() => { PFA_BUSY = null; });
  return PFA_BUSY;
};
const pfaName = (p) => (p && (p.name || p.email)) || '';
const pfaStatus = () => { const c = rd(), p = c.pfa || {}; return { avail: !!pfaUrl(), on: !!p.sess, tmp: !!(p.sess && p.tmp), name: pfaName(p), dn: p.dn || pfaName(p), av: p.sess ? p.av || '' : '', at: p.at || 0, n: p.n || 0, err: PFA_ERR, out: !!(pfaName(p) && !p.sess), dev: !!(p.sess && ['dev', 'founder', 'owner'].includes(p.role)), founder: !!(p.sess && ['founder', 'owner'].includes(p.role)), owner: !!(p.sess && p.role === 'owner'), role: p.sess ? p.role || '' : '' }; };
H('pfa:status', () => pfaStatus());
const pfaCreds = (v, isNew) => {
  OBJ(v); const name = TXT(v.name, 200).trim(), pw = TXT(v.pw, 200);
  if (!name) throw new Error('Enter your account name.');
  if (isNew && !/^[A-Za-z0-9][A-Za-z0-9._-]{2,23}$/.test(name)) throw new Error('Account names are 3 to 24 letters or numbers (you can also use . _ and -), starting with a letter or number.');
  if (!isNew && (name.length < 3 || /\s/.test(name))) throw new Error('That is not an account name. Account names have no spaces.');
  if (pw.length < (isNew ? 8 : 6)) throw new Error(isNew ? 'Use a password of at least 8 characters.' : 'Enter your password.');
  return { name, pw };
};
const pfaNewPw = (v) => { const pw = TXT(v.pw, 200); if (pw.length < 8) throw new Error('Use a password of at least 8 characters.'); if (/^(123456)+\d*$/.test(pw) || /^(.)\1+$/.test(pw)) throw new Error('Pick a password that is harder to guess.'); return pw; };
const PFA_TMP = '123456';
const pfaWho = (name, auth) => ({ name, email: name, auth });
const pfaOld = (er) => { if (er && er.code === 'bad_request') er.message = 'Update the token service to use account names (step 2 of ACCOUNTS-SETUP.txt).'; throw er; };
H('pfa:signup', async (e, v) => {
  const { name, pw } = pfaCreds(v, true), k = await pfaKeys(name, pw);
  const r = await pfaReq('POST', '/signup', pfaWho(name, k.auth)).catch(pfaOld);
  const c = rd(); c.pfa = { name, dn: r.dn || name, sess: r.sess, key: k.key, skip: {}, role: r.role || '' }; wr(c);
  await pfaRun(r.box, r.ver).catch(() => {});
  return pfaStatus();
});
H('pfa:login', async (e, v) => {
  const { name, pw } = pfaCreds(v, false), k = await pfaKeys(name, pw);
  const r = await pfaReq('POST', '/login', pfaWho(name, k.auth)).catch(pfaOld);
  const c = rd(), hadTok = !!c.tok, same = c.pfa && pfaName(c.pfa).toLowerCase() === name.toLowerCase(); c.pfa = { name, dn: r.dn || name, sess: r.sess, key: k.key, skip: (same && c.pfa.skip) || {}, role: r.role || '', ...(r.tmp ? { tmp: 1 } : {}) }; wr(c);
  if (r.tmp) return pfaStatus();
  const s2 = await pfaRun(r.box, r.ver);
  if (!hadTok && rd().tok) { M = null; return { ...pfaStatus(), ...restartApp() }; }
  return { ...pfaStatus(), added: s2.added || 0 };
});
H('pfa:sync', async () => { const c = rd(), hadTok = !!c.tok, r = await pfaRun(); if (!hadTok && rd().tok) { M = null; return { ...pfaStatus(), ...restartApp() }; } return { ...pfaStatus(), added: r.added || 0 }; });
H('pfa:setpw', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  if (!c.pfa.tmp) throw new Error('Your password is not a temporary one.');
  const pw = pfaNewPw(v), name = pfaName(c.pfa), k = await pfaKeys(name, pw);
  const r = await pfaReq('POST', '/password', { auth: k.auth }, c.pfa.sess);
  const c2 = rd(), hadTok = !!c2.tok; c2.pfa = { name, dn: c2.pfa && c2.pfa.dn, sess: r.sess, key: k.key, skip: {}, role: r.role || '' }; wr(c2);
  await pfaRun(null, 0).catch(() => {});
  if (!hadTok && rd().tok) { M = null; return { ...pfaStatus(), ...restartApp() }; }
  return pfaStatus();
});
const pfaDn = (v) => { const t = String(v == null ? '' : v).replace(/[^\p{L}\p{N} ._\-'!?]/gu, '').replace(/\s+/g, ' ').trim(); if (t.length < 2 || t.length > 32) throw new Error("Display names are 2 to 32 characters: letters, numbers, spaces and . _ - ' ! ?"); return t; };
H('dev:rename', async (e, v) => {
  OBJ(v); const c = rd(); if (!pfaStatus().dev) throw new Error('Developer accounts only.');
  const name = TXT(v.name, 200).trim(), to = pfaDn(TXT(v.to, 60)); if (!name) throw new Error('Enter the login name of the account to change.');
  return pfaReq('POST', '/dev/rename', { name, to }, c.pfa.sess);
});
H('pfa:profile', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  const r = await pfaReq('POST', '/profile', { dn: pfaDn(TXT(v.dn, 60)) }, c.pfa.sess);
  const c2 = rd(); if (c2.pfa) { c2.pfa.dn = r.dn; wr(c2); } return pfaStatus();
});
async function pfaRekey(c, name, oldPw) {
  const k0 = await pfaKeys(name, oldPw), g = await pfaReq('GET', '/box', null, c.pfa.sess);
  let data = { v: 1, accts: {} };
  if (g.box) { try { data = await pfaOpen(g.box, k0.key); } catch (er) { throw new Error('Your current password is not right.'); } }
  return { k0, data };
}
H('pfa:changepw', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  const old = TXT(v.old, 200), pw = pfaNewPw(v), name = pfaName(c.pfa); if (!old) throw new Error('Enter your current password.');
  if (old === pw) throw new Error('The new password is the same as the current one.');
  const { k0, data } = await pfaRekey(c, name, old), k1 = await pfaKeys(name, pw);
  const r = await pfaReq('POST', '/password', { old: k0.auth, auth: k1.auth, box: await pfaSeal(data, k1.key) }, c.pfa.sess);
  const c2 = rd(); c2.pfa = { ...c2.pfa, sess: r.sess, key: k1.key, dn: r.dn || c2.pfa.dn, role: r.role || c2.pfa.role || '' }; delete c2.pfa.tmp; wr(c2);
  return pfaStatus();
});
H('pfa:loginname', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  const to = TXT(v.to, 40).trim(), pw = TXT(v.pw, 200), name = pfaName(c.pfa);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{2,23}$/.test(to)) throw new Error('Login names are 3 to 24 letters or numbers (you can also use . _ and -), starting with a letter or number.');
  if (!pw) throw new Error('Enter your current password.');
  const { k0, data } = await pfaRekey(c, name, pw), k1 = await pfaKeys(to, pw);
  const r = await pfaReq('POST', '/loginname', { to, old: k0.auth, auth: k1.auth, box: await pfaSeal(data, k1.key) }, c.pfa.sess);
  const c2 = rd(); c2.pfa = { ...c2.pfa, name: to, sess: r.sess, key: k1.key, dn: r.dn || c2.pfa.dn, role: r.role || c2.pfa.role || '' }; delete c2.pfa.email; wr(c2);
  return pfaStatus();
});
const helpBase = () => (preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '');
async function helpReq(p, body, staff) {
  const base = helpBase(); if (!base) throw new Error('Help is not set up on this copy. Email help@d2pathfinder.com instead.');
  const c = rd(), sess = c.pfa && c.pfa.sess;
  if (staff && !sess) throw new Error('Sign in to your Pathfinder account first.');
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 15000);
  let r; try { r = await fetch(base + p, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(sess ? { Authorization: 'Bearer ' + sess } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: ac.signal }); }
  catch (er) { throw new Error(ac.signal.aborted ? 'Pathfinder did not answer in time. Check your connection and try again.' : 'Could not reach Pathfinder. Check your connection and try again.'); }
  finally { clearTimeout(tm); }
  let j = {}; try { j = await r.json(); } catch (er) { j = {}; }
  if (!r.ok) { const er = new Error(j.message || (r.status === 404 || r.status === 501 ? 'Help is not switched on in the token service yet. Email help@d2pathfinder.com instead.' : 'Could not reach Pathfinder (HTTP ' + r.status + '). Try again in a moment.')); er.code = j.error || r.status; er.data = j; throw er; }
  return j;
}
const BIMG = (v) => { if (v == null || v === '') return undefined; const s = String(v); if (s.length > 700000 || !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s)) throw bad(); return s; };
const BINFO = (v) => { if (v == null) return undefined; OBJ(v); if (JSON.stringify(v).length > 60000) throw bad(); return v; };
const BSW = (v) => ({ str: ARR(v.str || [], 16).map((k) => TXT(k, 10)), weak: ARR(v.weak || [], 16).map((k) => TXT(k, 10)), prio: ARR(v.prio || [], 6).map((k) => INT(+k, 0, 5)) });
const BID = (v) => { const id = TXT(v, 12); if (!/^[A-Za-z0-9]{8,12}$/.test(id)) throw bad(); return id; };
async function bdReq(p, body) {
  try { return await helpReq(p, body); }
  catch (er) { if (er.code === 404 || er.code === 'not_found') throw new Error('Builds are not switched on in the token service yet.'); throw er; }
}
H('bd:list', async (e, v) => {
  OBJ(v); const qs = new URLSearchParams();
  const sort = TXT(v.sort || 'popular', 10); if (/^(popular|new|liked|used)$/.test(sort)) qs.set('sort', sort);
  if (v.cls !== undefined && v.cls !== '') qs.set('cls', String(INT(+v.cls, 0, 2)));
  const el = TXT(v.el || '', 10); if (/^[a-z]{0,10}$/.test(el) && el) qs.set('el', el);
  const tag = TXT(v.tag || '', 10); if (/^[a-z]{0,10}$/.test(tag) && tag) qs.set('tag', tag);
  const q = TXT(v.q || '', 40).trim(); if (q) qs.set('q', q);
  if (v.mine) qs.set('mine', '1');
  qs.set('p', String(INT(+v.p || 0, 0, 50)));
  return bdReq('/builds/list?' + qs.toString());
});
H('bd:get', async (e, v) => { OBJ(v); return (await bdReq('/builds/get?id=' + BID(v.id))).build; });
H('bd:pub', async (e, v) => {
  OBJ(v); const code = TXT(v.code, 40000); if (!/^GTL1:[A-Za-z0-9+/=]+$/.test(code)) throw bad();
  const tags = ARR(v.tags || [], 8).map((t) => TXT(t, 12)), ex = ARR(v.ex || [], 20).map((h) => INT(+h, 1, 4294967295));
  return bdReq('/builds/publish', { title: TXT(v.title, 80), notes: TXT(v.notes || '', 1500), tags, code, ex, cls: v.cls === undefined ? undefined : INT(+v.cls, 0, 3), img: BIMG(v.img), info: BINFO(v.info), ...BSW(v) });
});
H('bd:edit', async (e, v) => { OBJ(v); const tags = ARR(v.tags || [], 8).map((t) => TXT(t, 12)); return bdReq('/builds/edit', { id: BID(v.id), title: TXT(v.title, 80), notes: TXT(v.notes || '', 1500), tags, ...BSW(v) }); });
H('bd:items', async (e, v) => {
  OBJ(v); const b = INT(+v.b, 1, 4294967295), c = v.c === undefined ? 3 : INT(+v.c, 0, 3), q = TXT(v.q || '', 60).trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
  const df = await defs(), seen = new Map();
  for (const k in df.d) {
    const d = df.d[k]; if (d.b !== b || !d.n || !/^(Legendary|Exotic)$/.test(d.r || '')) continue;
    if (c < 3 && d.c !== undefined && d.c !== 3 && d.c !== c) continue;
    const hay = (d.n + ' ' + (d.t || '')).toLowerCase(); if (!words.every((w) => hay.includes(w))) continue;
    const key = d.n + '|' + d.r, prev = seen.get(key); if (!prev || +k > prev.h) seen.set(key, { h: +k, n: d.n, i: d.i, t: d.t || '', r: d.r });
  }
  return [...seen.values()].sort((a, z) => (q ? (z.n.toLowerCase().startsWith(q) ? 1 : 0) - (a.n.toLowerCase().startsWith(q) ? 1 : 0) : 0) || (a.r === 'Exotic' ? 0 : 1) - (z.r === 'Exotic' ? 0 : 1) || a.n.localeCompare(z.n)).slice(0, 90);
});
H('bd:defs', async (e, v) => {
  OBJ(v); const df = await defs(), items = {}, plugs = {};
  ARR(v.items || [], 60).forEach((h) => { h = INT(+h, 1, 4294967295); const d = df.d[h]; if (d) items[h] = { n: d.n, i: d.i, t: d.t || '', r: d.r || '', b: d.b, c: d.c }; });
  await Promise.all(Object.keys(items).map(async (h) => {
    const it = items[h], d = df.d[h];
    try {
      if (d && d.fi && df.p[d.fi]) it.intr = { h: d.fi, n: df.p[d.fi].n, i: df.p[d.fi].i || '', d: String(df.p[d.fi].d || '').slice(0, 500) };
      const idf = await Promise.race([entDef('DestinyInventoryItemDefinition', +h), new Promise((ok) => setTimeout(() => ok(null), 4000))]); if (!idf) return;
      if (!it.intr && idf.sockets) {
        const cat = (idf.sockets.socketCategories || []).find((c) => c.socketCategoryHash === 3956125808), si = cat && (cat.socketIndexes || [])[0], ph = si !== undefined && idf.sockets.socketEntries && idf.sockets.socketEntries[si] && idf.sockets.socketEntries[si].singleInitialItemHash;
        const pl = ph && (df.p[ph] || await entDef('DestinyInventoryItemDefinition', ph)), dp = pl && (pl.displayProperties || pl);
        if (dp && (dp.n || dp.name)) it.intr = { h: ph, n: dp.n || dp.name, i: dp.i || dp.icon || '', d: String(dp.d || dp.description || '').slice(0, 500) };
      }
      const sh = idf.equippingBlock && idf.equippingBlock.equipableItemSetHash, sd = sh && await entDef('DestinyEquipableItemSetDefinition', sh);
      if (sd) {
        const pds = await Promise.all((sd.setPerks || []).map((q) => entDef('DestinySandboxPerkDefinition', q.sandboxPerkHash)));
        it.set = { n: (sd.displayProperties && sd.displayProperties.name) || '', perks: (sd.setPerks || []).map((q, qi) => { const dp = pds[qi] && pds[qi].displayProperties; return dp ? { h: q.sandboxPerkHash, n: dp.name || '', d: String(dp.description || '').slice(0, 400), i: dp.icon || '', rc: q.requiredSetCount || 0 } : null; }).filter(Boolean).sort((a, b) => a.rc - b.rc) };
      }
    } catch (er) {   }
  }));
  ARR(v.plugs || [], 200).forEach((h) => { h = INT(+h, 1, 4294967295); const p = df.p[h]; if (p) plugs[h] = { n: p.n, i: p.i, c: p.c || '', d: String(p.d || '').replace(/\[###[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim().slice(0, 500) }; });
  return { items, plugs };
});
H('bd:pic', async (e, v) => { OBJ(v); const img = BIMG(v.img); if (!img) throw bad(); return bdReq('/builds/pic', { id: BID(v.id), img, info: BINFO(v.info) }); });
H('bd:vote', async (e, v) => { OBJ(v); return bdReq('/builds/vote', { id: BID(v.id), v: INT(+v.v, -1, 1) }); });
H('bd:use', async (e, v) => { OBJ(v); return bdReq('/builds/use', { id: BID(v.id) }); });
H('bd:del', async (e, v) => { OBJ(v); return bdReq('/builds/delete', { id: BID(v.id) }); });
const myTickets = () => { const t = rd().tickets; return Array.isArray(t) ? t.filter((x) => x && typeof x.id === 'string' && typeof x.key === 'string').slice(0, 60) : []; };
const tKey = (id) => { const t = myTickets().find((x) => x.id === id); return t ? t.key : undefined; };
const HID = (v) => { const id = TXT(v, 40); if (!/^[0-9]{13}-[A-Za-z0-9_-]{6}$/.test(id)) throw bad(); return id; };
H('help:new', async (e, v) => {
  OBJ(v); const kind = TXT(v.kind, 12), msg = TXT(v.msg, 3000).trim(), contact = v.contact === undefined ? '' : TXT(v.contact, 120), report = v.report === undefined ? '' : TXT(v.report, 8000);
  if (msg.length < 3) throw new Error('Write a message first.');
  const where = WEB ? (globalThis.location && /^\/dev\b/.test(globalThis.location.pathname) ? 'dev website' : globalThis.location && /^\/beta\b/.test(globalThis.location.pathname) ? 'beta website' : 'website') : (IS_DEV ? 'PC test copy' : IS_BETA ? 'PC beta' : 'PC app');
  const j = await helpReq('/help/new', { kind, msg, contact, report, ver: String(app.getVersion ? app.getVersion() : ''), where });
  const c = rd(); c.tickets = [{ id: j.id, key: j.key }, ...myTickets().filter((x) => x.id !== j.id)].slice(0, 60); wr(c);
  return j.ticket;
});
H('help:mine', async () => { const c = rd(); if (!myTickets().length && !(c.pfa && c.pfa.sess)) return []; return (await helpReq('/help/mine', { tickets: myTickets() })).tickets || []; });
H('help:get', async (e, v) => { OBJ(v); const id = HID(v.id); return (await helpReq('/help/get', { id, key: tKey(id) })).ticket; });
H('help:reply', async (e, v) => { OBJ(v); const id = HID(v.id), text = TXT(v.text, 3000).trim(); if (!text) throw new Error('Write a message first.'); return (await helpReq('/help/reply', { id, key: tKey(id), text })).ticket; });
H('help:close', async (e, v) => { OBJ(v); const id = HID(v.id); return (await helpReq('/help/close', { id, key: tKey(id), open: !!v.open })).ticket; });
const founderOnly = () => { if (!pfaStatus().founder) throw new Error('Founder and owner accounts only.'); };
H('fnotes:get', async () => { founderOnly(); const j = await helpReq('/acct/fnotes/get', {}, true); return { pages: Array.isArray(j.pages) ? j.pages : [], v: j.v || '', by: j.by || '', at: j.at || 0 }; });
H('fnotes:put', async (e, v) => {
  founderOnly(); OBJ(v); if (!Array.isArray(v.pages) || v.pages.length > 60) throw bad();
  const pages = v.pages.map((p) => { OBJ(p); return { id: TXT(p.id, 20), t: TXT(String(p.t || 'Untitled'), 60), b: TXT(p.b, 200000), at: +p.at || 0 }; });
  try { return await helpReq('/acct/fnotes/put', { pages, base: TXT(String(v.base || ''), 40) }, true); }
  catch (er) { if (er.code === 'conflict' && er.data) return { conflict: true, pages: er.data.pages || [], v: er.data.v || '', by: er.data.by || '', at: er.data.at || 0 }; throw er; }
});
const staffOnly = () => { if (!pfaStatus().dev) throw new Error('Developer and founder accounts only.'); };
H('desk:list', async () => { staffOnly(); return (await helpReq('/acct/help/list', null, true)).tickets || []; });
H('desk:get', async (e, v) => { staffOnly(); OBJ(v); return (await helpReq('/acct/help/get', { id: HID(v.id), here: !!v.here, typing: ['reply', 'note'].includes(v.typing) ? v.typing : '' }, true)).ticket; });
H('desk:reply', async (e, v) => {
  staffOnly(); OBJ(v); const text = TXT(v.text, 3000).trim(); if (!text) throw new Error('Write a reply first.');
  try { return (await helpReq('/acct/help/reply', { id: HID(v.id), text, close: !!v.close, ...(Number.isInteger(v.seen) ? { seen: v.seen } : {}), force: !!v.force }, true)).ticket; }
  catch (er) { if (er.code === 'moved' && er.data && er.data.ticket) return { ...er.data.ticket, moved: er.message }; throw er; }
});
H('desk:status', async (e, v) => { staffOnly(); OBJ(v); const st = TXT(v.status, 10); if (!['open', 'answered', 'closed'].includes(st)) throw bad(); return (await helpReq('/acct/help/status', { id: HID(v.id), status: st }, true)).ticket; });
H('desk:delete', async (e, v) => { staffOnly(); OBJ(v); return helpReq('/acct/help/delete', { id: HID(v.id) }, true); });
H('desk:canned', async () => { staffOnly(); return (await helpReq('/acct/help/canned', null, true)).canned || []; });
H('desk:cannedSave', async (e, v) => { staffOnly(); OBJ(v); return (await helpReq('/acct/help/canned/save', { id: v.id === undefined ? '' : TXT(v.id, 20), title: v.title === undefined ? '' : TXT(v.title, 60), text: TXT(v.text, 3000) }, true)).canned || []; });
H('desk:cannedDel', async (e, v) => { staffOnly(); OBJ(v); return (await helpReq('/acct/help/canned/delete', { id: TXT(v.id, 20) }, true)).canned || []; });
H('desk:claim', async (e, v) => { staffOnly(); OBJ(v); return (await helpReq('/acct/help/claim', { id: HID(v.id), on: !!v.on }, true)).ticket; });
H('desk:note', async (e, v) => { staffOnly(); OBJ(v); const text = TXT(v.text, 2000).trim(); if (!text) throw new Error('Write the note first.'); return (await helpReq('/acct/help/note', { id: HID(v.id), text }, true)).ticket; });
H('desk:block', async (e, v) => { staffOnly(); OBJ(v); return (await helpReq('/acct/help/block', { id: HID(v.id), on: !!v.on }, true)).ticket; });
let FLAGS = null, FLAGS_AT = 0; let FLAGS_ROLES = null, FLAGS_SITE = null, FLAGS_CR = '';
let FLAGS_CL = {}, FLAGS_MYCL = [];
let FLAGS_ANN = null, FLAGS_LOOKS = null, FLAGS_MYLOOK = '', FLAGS_TABS = {}, FLAGS_BGS = [], FLAGS_BGMETA = { hide: [], names: {} };
function clClean(cl) { const o = {}; if (cl && typeof cl === 'object') Object.keys(cl).filter((k) => /^c-[a-f0-9]{8}$/.test(k)).slice(0, 30).forEach((k) => { const v = cl[k] || {}; o[k] = { n: String(v.n || 'Style').slice(0, 24), d: String(v.d || '').slice(0, 90), who: Array.isArray(v.who) ? v.who.map((x) => String(x).slice(0, 40)).slice(0, 8) : [] }; }); return o; }
H('look:custom', async (e, v) => {
  OBJ(v); const op = TXT(v.op, 6); if (!['save', 'del'].includes(op)) throw new Error('Unknown change.');
  const body = { op, id: TXT(v.id || '', 12) };
  if (op === 'save') {
    body.n = TXT(v.n || '', 40); body.d = TXT(v.d || '', 120); body.own = Array.isArray(v.own) ? v.own.slice(0, 8).map((x) => TXT(String(x || ''), 60)) : [];
    if (v.relook === true) body.relook = true;
    if (v.L && typeof v.L === 'object') { const L = v.L, o = {}; ['theme', 'accent', 'bg', 'anim', 'font'].forEach((k) => { if (typeof L[k] === 'string') o[k] = TXT(L[k], 40); }); ['bgdim', 'glow'].forEach((k) => { if (Number.isFinite(+L[k])) o[k] = Math.round(+L[k]); }); if (typeof L.cardart === 'boolean') o.cardart = L.cardart; body.L = o; }
  }
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  const c = rd(), sess = c.pfa && c.pfa.sess; if (!base || !sess) throw new Error('Sign in to your Pathfinder account first (Settings > Accounts).');
  const r = await fetch(base + '/look/custom', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + sess }, body: JSON.stringify(body) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error((j && j.message) || 'The token service said no (' + r.status + ').');
  FLAGS_CL = clClean(j.cl); FLAGS_LOOKS = j.looks || FLAGS_LOOKS; FLAGS_AT = 0;
  return { id: typeof j.id === 'string' ? j.id : '', cl: FLAGS_CL, looks: FLAGS_LOOKS || {} };
});
H('look:set', async (e, v) => {
  OBJ(v); const look = TXT(v.look, 10), bg = TXT(v.bg, 40);
  const full = { look, bg };
  if (typeof v.theme === 'string') full.theme = TXT(v.theme, 20);
  if (typeof v.accent === 'string') full.accent = TXT(v.accent, 7);
  ['bgdim', 'glow'].forEach((k) => { if (Number.isFinite(+v[k])) full[k] = Math.round(+v[k]); });
  if (['off', 'subtle', 'full'].includes(v.anim)) full.anim = v.anim;
  if (typeof v.cardart === 'boolean') full.cardart = v.cardart;
  if (typeof v.font === 'string' && /^[a-z]{1,12}$/.test(v.font)) full.font = v.font;
  ['fh', 'fb'].forEach((k) => { if (typeof v[k] === 'string' && /^[a-z0-9]{2,24}$/.test(v[k])) full[k] = v[k]; });
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  const c = rd(), sess = c.pfa && c.pfa.sess; if (!base || !sess) throw new Error('Sign in to your Pathfinder account first (Settings > Accounts).');
  const r = await fetch(base + '/look', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + sess }, body: JSON.stringify(full) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error((j && j.message) || 'The token service said no (' + r.status + ').');
  FLAGS_LOOKS = j.looks || FLAGS_LOOKS; return { looks: FLAGS_LOOKS || {} };
});
function bgMetaClean(m) { m = m && typeof m === 'object' ? m : {}; const names = {}; Object.entries(m.names && typeof m.names === 'object' ? m.names : {}).slice(0, 80).forEach(([k, v]) => { if (/^[a-z0-9-]{1,40}$/.test(k) && typeof v === 'string') names[k] = v.slice(0, 32); }); return { hide: (Array.isArray(m.hide) ? m.hide : []).filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x)).slice(0, 60), names }; }
async function bgCall(method, p, body) {
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  const c = rd(), sess = c.pfa && c.pfa.sess; if (!base || !sess) throw new Error('Sign in to your Pathfinder account first (Settings > Accounts).');
  const r = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + sess }, body: body ? JSON.stringify(body) : undefined });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error((j && j.message) || 'The token service said no (' + r.status + ').');
  FLAGS_BGS = Array.isArray(j.bgs) ? j.bgs.filter((x) => x && /^[a-f0-9]{12}$/.test(x.id)).map((x) => ({ id: x.id, n: String(x.n || 'Background').slice(0, 32), by: String(x.by || '').slice(0, 40) })) : FLAGS_BGS;
  if (j && j.meta) FLAGS_BGMETA = bgMetaClean(j.meta);
  return { bgs: FLAGS_BGS, meta: FLAGS_BGMETA };
}
async function muCall(method, p, body, raw) {
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  const c = rd(), sess = c.pfa && c.pfa.sess; if (!base || !sess) throw new Error('Sign in to your Pathfinder account first (Settings > Accounts).');
  const r = await fetch(base + p, { method, headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json', Accept: 'application/json', Authorization: 'Bearer ' + sess }, body: raw || (body ? JSON.stringify(body) : undefined) });
  const j = await readJson(r).catch(() => ({}));
  if (!r.ok) throw new Error((j && j.message) || (r.status === 404 ? 'The music player is not set up on the token service yet.' : 'The token service said no (' + r.status + ').'));
  return { ...j, base };
}
const MU_TK = /^(\d+\.[a-f0-9]{24}|v1\.\d{9,11}\.[a-z]{1,20}\.[A-Za-z0-9_-]{0,200}\.[a-f0-9]{64}|v2\.\d{9,11}\.[a-z]{1,20}\.[01]\.[A-Za-z0-9_-]{0,200}\.[a-f0-9]{64})$/;
let MUD = null;
const muDekiOk = (d) => d && /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(String(d.base || '')) && MU_TK.test(String(d.pass || '')) && /^v[12]\./.test(d.pass);
async function muDeki(method, p, body, raw, d, ms) {
  d = d || MUD; if (!d) throw new Error('The music server is offline.');
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || (raw ? 120e3 : 6e3));
  try {
    const r = await fetch(d.base + p, { method, signal: ac.signal, headers: { 'Content-Type': raw ? 'application/octet-stream' : 'application/json', Accept: 'application/json', 'X-Deki-Pass': d.pass }, body: raw || (body ? JSON.stringify(body) : undefined) });
    const j = await readJson(r).catch(() => ({}));
    if (!r.ok) throw new Error((j && j.message) || 'The music server said no (' + r.status + ').');
    return { ...j, tk: d.pass, base: d.base, host: 'deki', off: false };
  } catch (e) { if (e && e.name === 'AbortError') throw new Error('The music server is not answering. Try again in a minute.'); throw e; } finally { clearTimeout(t); }
}
const muSongs = (j) => ({ songs: (Array.isArray(j.songs) ? j.songs : []).filter((x) => x && /^[a-f0-9]{12}$/.test(x.id)).map((x) => ({ id: x.id, t: String(x.t || 'Untitled').slice(0, 80), a: String(x.a || '').slice(0, 60), d: Number(x.d) || 0, sz: Number(x.sz) || 0, by: String(x.by || '').slice(0, 40), at: Number(x.at) || 0, c: Number(x.c) || 0, sec: x.sec ? 1 : 0 })), sec: !!j.sec, tk: MU_TK.test(String(j.tk || '')) ? j.tk : '', base: j.base || '', used: Number(j.used) || 0, max: Number(j.max) || 0, per: Number(j.per) || 0, host: j.host === 'deki' ? 'deki' : 'kv', where: j.where === 'cf' ? 'cf' : '', off: !!j.off });
const muEither = async (method, p, body, raw) => muSongs(MUD ? await muDeki(method, p, body, raw) : await muCall(method, p, body, raw));
H('mu:list', async () => {
  const j = await muCall('GET', '/music');
  if (!muDekiOk(j.deki)) { MUD = null; return muSongs(j); }
  const d = { base: String(j.deki.base).replace(/\/+$/, ''), pass: j.deki.pass };
  try { const r = await muDeki('GET', '/music', null, null, d); MUD = d; return muSongs(r); }
  catch (e) { MUD = null; return muSongs({ ...j, off: true }); }
});
H('mu:add', async (e, v) => {
  OBJ(v); const buf = v.buf instanceof ArrayBuffer ? Buffer.from(v.buf) : ArrayBuffer.isView(v.buf) ? Buffer.from(v.buf.buffer, v.buf.byteOffset, v.buf.byteLength) : null;
  const cap = MUD ? 50 : 15; if (!buf || !buf.length) throw new Error('That file is empty.'); if (buf.length > cap * 1048576) throw new Error('Songs can be up to ' + cap + ' MB.');
  const q = new URLSearchParams({ t: TXT(v.t || '', 80), a: TXT(v.a || '', 60), d: String(Math.max(0, Math.min(36000, Math.round(Number(v.d) || 0)))) });
  if (v.s && MUD) q.set('s', '1');
  return muEither('POST', '/music?' + q.toString(), null, buf);
});
H('mu:meta', async (e, v) => { OBJ(v); if (Array.isArray(v.order)) return muEither('POST', '/music/meta', { order: ARR(v.order, 1000).map((x) => TXT(x, 12)).filter((x) => /^[a-f0-9]{12}$/.test(x)) }); const id = TXT(v.id, 12); if (!/^[a-f0-9]{12}$/.test(id)) throw bad(); if (typeof v.sec === 'boolean') { if (!MUD) throw new Error('Secret songs need the music server, and it is offline right now.'); return muEither('POST', '/music/meta', { id, sec: v.sec }); } return muEither('POST', '/music/meta', { id, t: TXT(v.t || '', 80), a: TXT(v.a || '', 60) }); });
H('mu:cover', async (e, v) => { OBJ(v); const id = TXT(v.id, 12), img = TXT(v.img, 400000); if (!/^[a-f0-9]{12}$/.test(id) || !/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(img)) throw bad(); return muEither('POST', '/music/c/' + id, { img }); });
H('mu:raw', async (e, v) => {
  OBJ(v); const id = TXT(v.id, 12), tk = TXT(v.tk, 400); if (!/^[a-f0-9]{12}$/.test(id) || !MU_TK.test(tk)) throw bad();
  const dk = MUD && tk === MUD.pass, base = dk ? MUD.base : preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : ''; if (!base) throw bad();
  const r = await fetch(base + '/music/' + id + '?tk=' + encodeURIComponent(tk)); if (!r.ok) throw new Error('Could not read the song (' + r.status + ').');
  const b = await r.arrayBuffer(); if (b.byteLength > (dk ? 51 : 16) * 1048576) throw bad(); return b;
});
H('mu:ai', async (e, v) => { OBJ(v); if (!MUD) throw new Error('AI covers need the music server.'); const ids = Array.isArray(v.ids) ? ARR(v.ids, 2000).map((x) => TXT(x, 12)).filter((x) => /^[a-f0-9]{12}$/.test(x)) : null; const r = await muDeki(ids ? 'POST' : 'GET', '/music/ai', ids ? { ids } : null); return { queued: Number(r.queued) || 0, done: Number(r.done) || 0, failed: Number(r.failed) || 0, last: String(r.last || '').slice(0, 200), key: !!r.key }; });
H('mu:move', async (e, v) => { OBJ(v); if (!MUD) throw new Error('The music server is offline.'); const r = await muDeki(v.go || v.back ? 'POST' : 'GET', '/music/move', v.back ? { back: 1 } : v.go ? {} : null, null, null, 150e3); if (typeof r.ready !== 'boolean') throw new Error('Not ready yet.'); return { ready: r.ready, have: Number(r.have) || 0, total: Number(r.total) || 0 }; });
H('mu:now', async (e, v) => {
  if (v) { OBJ(v); const id = TXT(v.id || '', 12); if (id && !/^[a-f0-9]{12}$/.test(id)) throw bad(); await muCall('POST', '/music/now', { id, left: Math.max(0, Math.min(10800, Math.round(Number(v.left) || 0))) }); return true; }
  const r = await muCall('GET', '/music/now'); if (!Array.isArray(r.now)) return [];
  return r.now.slice(0, 200).map((x) => ({ n: String(x.n || 'Someone').slice(0, 40), id: /^[a-f0-9]{12}$/.test(x.id) ? x.id : '', t: String(x.t || '').slice(0, 80), a: String(x.a || '').slice(0, 60), sec: x.sec ? 1 : 0, me: x.me ? 1 : 0, till: Date.now() + Math.max(0, Math.min(10800, Number(x.left) || 0)) * 1000 }));
});
H('mu:del', async (e, v) => { OBJ(v); const id = TXT(v.id, 12); if (!/^[a-f0-9]{12}$/.test(id)) throw bad(); return muEither('DELETE', '/music/' + id); });
H('bg:add', async (e, v) => { OBJ(v); const img = TXT(v.img, 1400000); if (!/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(img)) throw new Error('That picture could not be used.'); return bgCall('POST', '/bg', { img, n: TXT(v.n || '', 40) }); });
H('bg:meta', async (e, v) => { OBJ(v); const op = TXT(v.op, 10), id = TXT(v.id, 42); if (!['hide', 'unhide', 'rename'].includes(op) || !/^[a-z0-9-]{1,42}$/.test(id)) throw bad(); return bgCall('POST', '/bg/meta', { op, id, n: v.n === undefined ? '' : TXT(v.n, 40) }); });
H('bg:del', async (e, v) => { OBJ(v); const id = TXT(v.id, 12); if (!/^[a-f0-9]{12}$/.test(id)) throw bad(); return bgCall('DELETE', '/bg/' + id); });
const usageRnd = () => { try { return globalThis.crypto.randomUUID().replace(/-/g, ''); } catch (e) { return Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join(''); } };
async function usagePing() {
  try {
    const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
    const c = rd(); if (!base || c.usageOff) return;
    if (IS_DEV || (WEB && globalThis.location && /^\/dev\b/.test(globalThis.location.pathname))) return;
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Edmonton' }); const si = !!(c.pfa && c.pfa.sess); if (c.usageDay === day && (!si || c.usageIn === day)) return;
    if (!/^[A-Za-z0-9]{16,40}$/.test(c.uid || '')) { c.uid = usageRnd(); wr(c); }
    const ua = (globalThis.navigator && globalThis.navigator.userAgent) || '';
    const beta = WEB ? !!(globalThis.location && /^\/beta\b/.test(globalThis.location.pathname)) : IS_BETA;
    const body = { i: c.uid, k: WEB ? 'web' : 'app', d: WEB && /Mobi|Android|iPhone|iPad/i.test(ua) ? 'phone' : 'desktop', c: beta ? 'beta' : 'stable', v: String(app.getVersion ? app.getVersion() : '').slice(0, 24), a: c.pfa && c.pfa.sess ? 1 : 0 };
    if (body.a && pfaName(c.pfa) && globalThis.crypto && globalThis.crypto.subtle) { try { const hb = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode('pathfinder-usage:' + pfaName(c.pfa).toLowerCase())); body.u = Array.from(new Uint8Array(hb)).map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32); } catch (e) {   } }
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    const r = await fetch(base + '/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal }).finally(() => clearTimeout(tm));
    if (r.ok) { const c2 = rd(); c2.usageDay = day; c2.usageIn = body.a ? day : ''; wr(c2); }
  } catch (e) {   }
}
setTimeout(usagePing, 20000); setInterval(usagePing, 5 * 6e4);
H('stream:me', async () => {
  await ensureM();
  let chars = [];
  try { const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=200`); chars = Object.values((pr.characters && pr.characters.data) || {}).sort((a, b) => new Date(b.dateLastPlayed) - new Date(a.dateLastPlayed)).map((c) => ({ id: String(c.characterId), cls: c.classType, light: c.light || 0 })); } catch (e) {   }
  const base = WEB ? siteBase() + '/overlay' : 'https://' + WEBDOM + (IS_BETA ? '/beta' : '') + '/overlay';
  return { mt: M.membershipType, mid: String(M.membershipId), name: M.bungieGlobalDisplayName || M.displayName || '', chars, base };
});
H('usage:get', () => !rd().usageOff);
H('usage:set', (e, v) => { const c = rd(); c.usageOff = !v; wr(c); return !c.usageOff; });
H('flags:get', async (e, v) => {
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  const force = !!(v && typeof v === 'object' && v.force);
  if (base && (force || !FLAGS || Date.now() - FLAGS_AT > 6e5)) {
    const c = rd(), sess = c.pfa && c.pfa.sess;
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
    try {
      const r = await fetch(base + '/flags', { headers: { Accept: 'application/json', ...(sess ? { Authorization: 'Bearer ' + sess } : {}) }, signal: ac.signal });
      if (r.ok) {
        const j = await r.json(); FLAGS = j && j.flags && typeof j.flags === 'object' ? j.flags : {}; FLAGS_AT = Date.now(); FLAGS_ROLES = j && j.roles && typeof j.roles === 'object' ? j.roles : null; FLAGS_SITE = j && j.site && typeof j.site === 'object' ? j.site : null; FLAGS_CR = j && j.me && typeof j.me.cr === 'string' ? j.me.cr : ''; FLAGS_LOOKS = j && j.looks && typeof j.looks === 'object' ? j.looks : FLAGS_LOOKS; FLAGS_TABS = j && j.tabs && typeof j.tabs === 'object' ? j.tabs : {}; FLAGS_BGMETA = bgMetaClean(j && j.bgmeta); FLAGS_BGS = j && Array.isArray(j.bgs) ? j.bgs.filter((x) => x && /^[a-f0-9]{12}$/.test(x.id)).slice(0, 40).map((x) => ({ id: x.id, n: String(x.n || 'Background').slice(0, 32), by: String(x.by || '').slice(0, 40) })) : [];   FLAGS_MYLOOK = j && j.me && typeof j.me.look === 'string' ? j.me.look : sess ? FLAGS_MYLOOK : ''; FLAGS_CL = clClean(j && j.cl); FLAGS_MYCL = j && j.me && Array.isArray(j.me.cl) ? j.me.cl.filter((x) => /^c-[a-f0-9]{8}$/.test(x)).slice(0, 30) : sess ? FLAGS_MYCL : []; FLAGS_ANN = j && j.ann && typeof j.ann.text === 'string' ? { id: String(j.ann.id || ''), text: j.ann.text.slice(0, 300), level: j.ann.level === 'warn' ? 'warn' : 'info', at: +j.ann.at || 0 } : null;
        if (sess && j && 'me' in j) {
          const c2 = rd();
          if (c2.pfa && c2.pfa.sess === sess) {
            if (j.me === null) { delete c2.pfa.sess; wr(c2); PFA_ERR = 'Your Pathfinder account sign-in ended. Sign in again.'; }
            else if (typeof j.me.role === 'string' && (c2.pfa.role || '') !== j.me.role) { c2.pfa.role = j.me.role; wr(c2); }
          }
        }
      }
    } catch (er) {   } finally { clearTimeout(tm); }
  }
  const st = pfaStatus();
  return { flags: FLAGS || {}, dev: st.dev, role: st.role, on: st.on, ann: FLAGS_ANN, tabs: FLAGS_TABS || {}, looks: FLAGS_LOOKS || {}, mylook: st.on ? FLAGS_MYLOOK : '', cl: FLAGS_CL || {}, mycl: st.on ? FLAGS_MYCL : [], bgs: FLAGS_BGS, bgmeta: FLAGS_BGMETA, bgBase: base ? base + '/bg/' : '', roles: FLAGS_ROLES, site: FLAGS_SITE, cr: st.on ? FLAGS_CR : '' };
});
H('pfa:key', async (e, v) => {
  OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.');
  const key = TXT(v.key, 80).trim(); if (!/^pfk_[A-Za-z0-9_-]{20,60}$/.test(key)) throw new Error('That is not an access key. Keys start with pfk_.');
  const r = await pfaReq('POST', '/key', { key }, c.pfa.sess);
  const c2 = rd(); if (c2.pfa && typeof r.role === 'string') { c2.pfa.role = r.role; wr(c2); } FLAGS_AT = 0;
  return { ok: true, role: r.role || '', cr: r.cr || '', music: r.music ? 1 : 0 };
});
H('bungie:status', async () => {
  const base = preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl) ? preset.tokenUrl.replace(/\/+$/, '') : '';
  if (!base) return null;
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
  try { const r = await fetch(base + '/bungie-status', { headers: { Accept: 'application/json' }, signal: ac.signal }); return r.ok ? await r.json() : null; } catch (er) { return null; } finally { clearTimeout(tm); }
});
const ADMP = { 'GET /ping': 1, 'GET /usage': 1, 'GET /keys': 1, 'POST /keys': 1, 'POST /keyrevoke': 1, 'GET /accounts': 1, 'POST /find': 1, 'POST /quickreset': 1, 'POST /rename': 1, 'POST /role': 1, 'POST /unlock': 1, 'POST /delete': 1, 'GET /flags': 1, 'PUT /flags': 1, 'POST /signout': 1, 'GET /log': 1, 'GET /announce': 1, 'POST /announce': 1, 'POST /suspend': 1, 'GET /help/blocks': 1, 'POST /help/unblock': 1, 'GET /backup': 1, 'GET /roles': 1, 'PUT /roles': 1, 'GET /site': 1, 'PUT /site': 1 };
const admRemKey = (c) => { const r = c && c.admRem; return r && r.k && r.exp > Date.now() && c.pfa && r.who === pfaName(c.pfa).toLowerCase() ? r.k : ''; };
H('adm:rem', (e, v) => { OBJ(v); const c = rd(); if (v.forget) { if (c.admRem) { delete c.admRem; wr(c); } return false; } const k = TXT(v.key, 200); if (!k || !c.pfa) return false; c.admRem = { k, exp: Date.now() + 30 * 864e5, who: pfaName(c.pfa).toLowerCase() }; wr(c); return true; });
H('adm:remHas', () => !!admRemKey(rd()));
H('adm:call', async (e, v) => {
  OBJ(v); const method = TXT(v.method, 6).toUpperCase(), p = TXT(v.path, 30), given = TXT(v.key, 200);
  if (!ADMP[method + ' ' + p]) throw bad();
  const c = rd(), key = given || admRemKey(c); if (!c.pfa || !c.pfa.sess || !['founder', 'owner'].includes(c.pfa.role)) throw new Error('Only founder and owner accounts can use admin.');
  let body = method === 'GET' ? null : (v.body && typeof v.body === 'object' ? { ...v.body } : {});
  if (p === '/quickreset') { const n = typeof body.name === 'string' ? body.name.slice(0, 200).trim() : ''; if (!n) throw new Error('This account has no saved name yet: find it by name first.'); body = { id: TXT(body.id, 80), auth: (await pfaKeys(n, PFA_TMP)).auth }; }
  if (p === '/rename') { body = { id: TXT(body.id, 80), to: pfaDn(TXT(body.to, 60)) }; }
  try { return await pfaReq(method, '/admin' + p, body, c.pfa.sess, { 'X-Admin-Key': key }); } catch (er) {
    if (!given && /wrong admin key/i.test(String((er && er.message) || ''))) { const c3 = rd(); delete c3.admRem; wr(c3); }
    throw er;
  }
});
H('dev:tools', () => { if (!pfaStatus().dev) throw new Error('Developer accounts only.'); if (win && !win.isDestroyed() && win.webContents && win.webContents.openDevTools) win.webContents.openDevTools({ mode: 'detach' }); return true; });
H('pfa:logout', async () => { const c = rd(); if (c.pfa && c.pfa.sess) { try { await pfaReq('POST', '/logout', {}, c.pfa.sess); } catch (e) {   } } delete c.pfa; wr(c); PFA_ERR = ''; return pfaStatus(); });
H('pfa:logoutall', async () => { const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.'); await pfaReq('POST', '/logoutall', {}, c.pfa.sess); delete c.pfa; wr(c); PFA_ERR = ''; return pfaStatus(); });
H('pfa:sessions', async () => { const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.'); return (await pfaReq('POST', '/sessions', {}, c.pfa.sess)).sessions || []; });
H('pfa:sessEnd', async (e, v) => { OBJ(v); const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.'); const r = await pfaReq('POST', '/sessions/end', { id: TXT(v.id, 20) }, c.pfa.sess); if (r.me) { delete c.pfa; wr(c); } return { me: !!r.me }; });
H('pfa:delete', async () => { const c = rd(); if (!c.pfa || !c.pfa.sess) throw new Error('Sign in to your Pathfinder account first.'); await pfaReq('DELETE', '', null, c.pfa.sess); delete c.pfa; wr(c); return pfaStatus(); });
setInterval(() => { if (rd().pfa) pfaRun().catch(() => {}); }, 6 * 3600e3);
if (WEB) H('auth:webcode', async (e, v) => { OBJ(v); await tokenReq({ grant_type: 'authorization_code', code: TXT(v.code, 4000) }); const c = rd(); if (c.tok && c.accts && c.accts[c.tok.mid]) { delete c.accts[c.tok.mid]; wr(c); } return true; });
const PMDEF = {}, TITLES = {}, ENTC = {}, OVR = {};
let OVRJOB = null;
const SDF = () => path.join(app.getPath('userData'), 'sdefs.json');
let SDC = null, sdT = null;
function sdc(df) {
  const v = String((df && df.v) || '');
  if (SDC && SDC.v === v) return SDC;
  try { const o = JSON.parse(fs.readFileSync(SDF(), 'utf8')); if (o && o.v === v && o.e) return (SDC = { pm: {}, ap: {}, ps: {}, ...o }); } catch (e) {   }
  return (SDC = { v, e: {}, pm: {}, ap: {}, ps: {} });
}
function sdSave() { clearTimeout(sdT); sdT = setTimeout(() => { if (SDC) fs.promises.writeFile(SDF(), JSON.stringify(SDC)).catch(() => {}); }, 800); }
const SDTRIM = {
  DestinyInventoryItemDefinition: (o) => ({ equippingBlock: { equipableItemSetHash: (o.equippingBlock || {}).equipableItemSetHash || 0 } }),
  DestinyEquipableItemSetDefinition: (o) => ({ displayProperties: { name: (o.displayProperties || {}).name || '' }, setPerks: (o.setPerks || []).map((p) => ({ requiredSetCount: p.requiredSetCount, sandboxPerkHash: p.sandboxPerkHash })) }),
  DestinySandboxPerkDefinition: (o) => { const d = o.displayProperties || {}; return { displayProperties: { name: d.name || '', description: d.description || '', icon: d.icon || '' } }; },
  DestinyStatDefinition: (o) => ({ displayProperties: { icon: (o.displayProperties || {}).icon || '' } }),
};
let GILD = { at: 0, v: {} }, GILDP = null;
async function gildedSet() {
  if (Date.now() - GILD.at < 600000) return GILD.v;
  if (GILDP) return GILDP;
  GILDP = (async () => { try {
    await ensureM();
    const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=900`);
    GILD = { at: Date.now(), v: (pr.profileRecords && pr.profileRecords.data && pr.profileRecords.data.records) || {} };
  } catch (e) { GILD.at = Date.now() - 540000; }
  return GILD.v; })().finally(() => { GILDP = null; });
  return GILDP;
}
async function titleOf(x) {
  const h = x.titleRecordHash; if (!h) return '';
  if (TITLES[h] === undefined) {
    try { const o = await api('/Destiny2/Manifest/DestinyRecordDefinition/' + h + '/', false); const t = (o.titleInfo && o.titleInfo.titlesByGender) || {}; TITLES[h] = { Male: t.Male || '', Female: t.Female || t.Male || '', g: (o.titleInfo && o.titleInfo.gildingTrackingRecordHash) || 0 }; }
    catch (e) { TITLES[h] = { Male: '', Female: '' }; }
  }
  return TITLES[h][x.genderType === 1 ? 'Female' : 'Male'] || '';
}
let GLC = null;
const glcSave = () => { try { fs.writeFileSync(apath('gild.json'), JSON.stringify(GLC || {})); } catch (e) {   } };
async function isGilded(x) {
  const h = x.titleRecordHash, t = h && TITLES[h]; if (!t || !t.g) return 0;
  if (!GLC) { try { GLC = JSON.parse(fs.readFileSync(apath('gild.json'), 'utf8')) || {}; } catch (e) { GLC = {}; } }
  const val = () => { const r = GILD.v[t.g]; return r && r.completedCount > 0 ? 1 : 0; };
  const fresh1 = GILD.at && Date.now() - GILD.at < 600000;
  if (!fresh1 && GLC[t.g] !== undefined) { setTimeout(() => gildedSet().then(() => { const v2 = val(); if (GLC[t.g] !== v2) { GLC[t.g] = v2; glcSave(); } }).catch(() => {}), 20000); return GLC[t.g]; }
  await gildedSet(); const v = val(); if (GLC[t.g] !== v) { GLC[t.g] = v; glcSave(); } return v;
}
async function ent(type, h) { return api('/Destiny2/Manifest/' + type + '/' + h + '/', false); }
let XDL = '';
function xdLoad(df) {
  if (XDL === df.v) return; XDL = df.v;
  try { const o = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'xdefs.json'), 'utf8')); if (o && o.v === df.v) { Object.assign(OVR, o.o || {}); Object.assign(TITLES, o.t || {}); } } catch (e) {   }
}
let XDN = -1;
function xdSave(df) {
  const n = Object.keys(OVR).length + Object.keys(TITLES).length; if (n === XDN) return; XDN = n;
  fs.promises.writeFile(path.join(app.getPath('userData'), 'xdefs.json'), JSON.stringify({ v: df.v, o: OVR, t: TITLES })).catch(() => {});
}
function apath(name) {
  const c = rd(), mid = c.tok && c.tok.mid;
  if (mid && c.prim && String(mid) !== String(c.prim)) {
    const d = path.join(app.getPath('userData'), 'acct-' + String(mid).replace(/\D/g, ''));
    try { fs.mkdirSync(d, { recursive: true }); } catch (e) {   }
    return path.join(d, name);
  }
  return path.join(app.getPath('userData'), name);
}
H('vault:cached', () => {
  try {
    const o = JSON.parse(fs.readFileSync(apath('vcache.json'), 'utf8')), t = rd().tok;
    if (!o || !o.d || !t || String(o.mid) !== String(t.mid) || Date.now() - o.at > 14 * 864e5) return null;
    return { ...o.d, stale: 1, cachedAt: o.at };
  } catch (e) { return null; }
});
let PLUGS = null;
let PLUGSAT = 0, PLUGSP = null;
async function plugsGet() {
  if (PLUGS && Object.keys(PLUGS.p).length + Object.keys(PLUGS.c).length && Date.now() - PLUGSAT < 600000) return PLUGS;
  if (!PLUGSP) PLUGSP = (async () => { const m = await memb(); const r = await api(`/Destiny2/${m.membershipType}/Profile/${m.membershipId}/?components=125`); PLUGS = { p: (r.profilePlugSets && r.profilePlugSets.data && r.profilePlugSets.data.plugs) || {}, c: (r.characterPlugSets && r.characterPlugSets.data) || {} }; PLUGSAT = Date.now(); return PLUGS; })().catch(() => PLUGS).finally(() => { PLUGSP = null; });
  return PLUGSP;
}
let VSIG = null;
function vaultSig(pr) {
  const out = [], add = (l, w) => (l || []).forEach((x) => { if (x.itemInstanceId || x.bucketHash === 215593132) out.push((x.itemInstanceId || x.itemHash + 'x' + x.quantity) + w + x.bucketHash + '.' + (x.state || 0)); });
  add(pr.profileInventory && pr.profileInventory.data && pr.profileInventory.data.items, 'v');
  for (const [k, w] of [['characterInventories', 'i'], ['characterEquipment', 'e']]) { const d = (pr[k] && pr[k].data) || {}; for (const c in d) add(d[c].items, w + c + '.'); }
  return out.sort().join('|');
}
H('vault:peek', async () => {
  const k = await peek(OV.on ? 8000 : 0); return { play: k.play, same: k.same };
});
let VCS = null, VCT = 0, VCAT = 0;
function vcWrite() { clearTimeout(VCT); VCT = 0; const o = VCS; VCS = null; if (!o) return; VCAT = Date.now(); fs.promises.writeFile(o.f, JSON.stringify(o.j)).catch(() => {}); }
function vcSave(f, mid, d) {
  if (VCS && VCS.f !== f) vcWrite();
  const first = !VCAT || (vcSave.f !== f); vcSave.f = f; VCS = { f, j: { v: 1, at: Date.now(), mid, d } };
  if (!VCT) VCT = setTimeout(vcWrite, first ? 50 : Math.max(50, VCAT + 60000 - Date.now()));
}
H('vault:load', async () => {
  const m = await memb(), at0 = Date.now();
  const ldP = lodefs().catch(() => ({ names: {}, colors: {}, icons: {} }));
  const [df, pr] = await Promise.all([defs(), api(`/Destiny2/${m.membershipType}/Profile/${m.membershipId}/?components=102,103,200,201,205,206,300,304,305,310,1000`)]);
  VSIG = { mid: String(m.membershipId), s: vaultSig(pr), at: at0 };
  xdLoad(df);
  ICMP = { mid: String(m.membershipId), ic: pr.itemComponents || {} }; IDIRTY = new Set();
  PLUGSAT = 0;
  const d = df.d;
  const ld = await ldP;
  const inst = (pr.itemComponents && pr.itemComponents.instances && pr.itemComponents.instances.data) || {};
  const sk = (pr.itemComponents && pr.itemComponents.sockets && pr.itemComponents.sockets.data) || {};
  const orn = (id) => {
    const so = id && sk[id]; if (!so) return null;
    for (const q of so.sockets || []) {
      const pl = q.plugHash && df.p[q.plugHash];
      if (pl && pl.i && /skin|ornament/i.test(pl.c || '') && !/shader/i.test(pl.c || '') && !/^default|^no |empty/i.test(pl.n)) return pl;
    }
    return null;
  };
  const rp = (pr.itemComponents && pr.itemComponents.reusablePlugs && pr.itemComponents.reusablePlugs.data) || {};
  const WB = new Set([1498876634, 2465295065, 953998645]);
  if (!df.ix) { df.ix = {}; for (const k in df.p) { const q = df.p[k], key = (q.c || '') + '|' + q.n; (df.ix[key] = df.ix[key] || []).push(+k); } }
  const perks = (id) => {
    const o = new Set();
    ((sk[id] && sk[id].sockets) || []).forEach((q) => q.plugHash && o.add(q.plugHash));
    const r = rp[id] && rp[id].plugs; if (r) for (const k in r) r[k].forEach((q) => q.plugItemHash && o.add(q.plugItemHash));
    [...o].forEach((h) => { const q = df.p[h]; if (q && q.n && !/^(empty|default)/i.test(q.n)) (df.ix[(q.c || '') + '|' + q.n] || []).forEach((x) => o.add(x)); });
    return [...o];
  };
  const PCRE = /^(barrels?|scopes?|magazines?(_gl)?|batter\w*|arrows?|bowstrings?|blades?|guards?|tubes?|hafts?|frames?|grips?|stocks?)$/i;
  const PSKIP = /intrinsic|origin|shader|skin|ornament|memento|tracker|masterwork|mod|catalyst|crafting|empty|default/i;
  const pcol = (id, h) => {
    const ss = (sk[id] && sk[id].sockets) || [], r = (rp[id] && rp[id].plugs) || {}, out = [], ps = df.d[h] && df.d[h].ps;
    ss.forEach((q, i) => {
      const a = q.plugHash && df.p[q.plugHash]; if (!a) return;
      if (ps ? !ps.includes(i) || PSKIP.test(a.c || '') || /^(empty|default)\b/i.test(a.n || '') : !PCRE.test(a.c || '')) return;
      const o = new Set([q.plugHash]); (r[i] || []).forEach((p) => p.plugItemHash && o.add(p.plugItemHash));
      [...o].forEach((h) => { const p = df.p[h]; if (p && p.n) (df.ix[(p.c || '') + '|' + p.n] || []).forEach((x) => o.add(x)); });
      out.push([...o]);
    });
    return out.length ? out : undefined;
  };
  const ogq = (id) => { const ss = (sk[id] && sk[id].sockets) || []; const i = ss.findIndex((q2) => q2.plugHash && df.p[q2.plugHash] && /^origins?$/i.test(df.p[q2.plugHash].c || '')); return i; };
  const ogh = (id) => { const i = ogq(id); return i >= 0 ? sk[id].sockets[i].plugHash : undefined; };
  const ooh = (id) => { const i = ogq(id); if (i < 0) return undefined; const o = new Set([sk[id].sockets[i].plugHash]); (((rp[id] && rp[id].plugs) || {})[i] || []).forEach((p) => p.plugItemHash && o.add(p.plugItemHash)); [...o].forEach((h) => { const p = df.p[h]; if (p && p.n) (df.ix[(p.c || '') + '|' + p.n] || []).forEach((x) => o.add(x)); }); return [...o]; };
  const ist = (pr.itemComponents && pr.itemComponents.stats && pr.itemComponents.stats.data) || {};
  const ARB = new Set([3448274439, 3551918588, 14239492, 20886954, 1585787867]);
  const SH = [2996146975, 392767087, 1943323491, 1735777505, 144602215, 4244567218];
  const tunNeg = (id) => { const neg = {}, sum = {}; ((sk[id] && sk[id].sockets) || []).forEach((q) => { const pl = q.plugHash && df.p[q.plugHash]; if (!pl) return; const tu = (pl.c || '') === 'core.gear_systems.armor_tiering.plugs.tuning.mods'; (pl.s || []).forEach(([sh, v]) => { sum[sh] = (sum[sh] || 0) + v; if (tu && v < 0) neg[sh] = (neg[sh] || 0) + v; }); }); const out = {}; for (const sh in neg) out[sh] = Math.max(neg[sh], Math.min(0, sum[sh] || 0)); return out; };
  const astats = (id) => { const o = ist[id] && ist[id].stats; if (!o) return undefined; const neg = tunNeg(id); return SH.map((h) => { const v = (o[h] && o[h].value) || 0; return v === 0 && neg[h] < 0 ? neg[h] : v; }); };
  const OPC = { g: 'enhancements.v2_general', a: 'enhancements.artifice', t: 'core.gear_systems.armor_tiering.plugs.tuning.mods' };
  const aopt = (id, cur) => {
    const ss = (sk[id] && sk[id].sockets) || []; if (!ss.length || !cur) return undefined;
    const o = {}, rem = [0, 0, 0, 0, 0, 0];
    ss.forEach((q, i) => {
      const pl = q.plugHash && df.p[q.plugHash], c = pl ? pl.c || '' : '';
      if (c === OPC.g) { if (o.gi === undefined) o.gi = i; } else if (c === OPC.a) o.ai = i; else if (c === OPC.t) o.ti = i; else return;
      (pl.s || []).forEach(([sh, v]) => { const k = SH.indexOf(sh); if (k >= 0) rem[k] += v; });
    });
    o.sb = cur.map((v, k) => (rem[k] < 0 && v === 0 ? 0 : Math.max(0, v - rem[k])));
    const tp = o.ti !== undefined && df.p[ss[o.ti].plugHash];
    if (tp && !(tp.s || []).length && /balanced/i.test(tp.n || '')) [0, 1, 2, 3, 4, 5].sort((a, b) => o.sb[a] - o.sb[b]).slice(0, 3).forEach((k) => { o.sb[k] = Math.max(0, o.sb[k] - 1); });
    if (o.ti !== undefined) {
      const opts = new Set([ss[o.ti].plugHash]); (((rp[id] && rp[id].plugs) || {})[o.ti] || []).forEach((p) => p.plugItemHash && p.enabled !== false && opts.add(p.plugItemHash));
      const tu = [];
      opts.forEach((h) => { const pl = df.p[h]; if (!pl || pl.c !== OPC.t) return; if (!(pl.s || []).length) { if (/balanced/i.test(pl.n || '')) tu.push([h, null, pl.n, pl.i || '']); return; } const dl = [0, 0, 0, 0, 0, 0]; pl.s.forEach(([sh, v]) => { const k = SH.indexOf(sh); if (k >= 0) dl[k] += v; }); if (dl.some((v) => v)) tu.push([h, dl, pl.n, pl.i || '']); });
      if (tu.length) o.tu = tu;
    }
    return o;
  };
  if (!df.opm) {
    const g = SH.map(() => [0, 0]), a = SH.map(() => 0);
    for (const k in df.p) {
      const pl = df.p[k]; if (!pl.s || !pl.s.length) continue;
      const cost = (pl.s.find((q) => q[0] === 3578062600) || [0, 0])[1];
      pl.s.forEach(([sh, v]) => { const i = SH.indexOf(sh); if (i < 0) return;
        if (pl.c === OPC.g && v === 10 && cost === 3 && +k > g[i][0]) g[i][0] = +k;
        if (pl.c === OPC.g && v === 5 && cost === 1 && +k > g[i][1]) g[i][1] = +k;
        if (pl.c === OPC.a && v === 3 && +k > a[i]) a[i] = +k; });
    }
    const ic = {}; [...g.flat(), ...a].forEach((h) => { if (h && df.p[h]) ic[h] = df.p[h].i || ''; });
    df.opm = { g, a, ic };
  }
  const SUBB = 3284755031;
  const aplugs = (id) => { const o = []; ((sk[id] && sk[id].sockets) || []).forEach((q) => { const pl = q.plugHash && df.p[q.plugHash]; if (pl && pl.n && !/^(empty|default)\b/i.test(pl.n) && !/shader|ornament|skin|memento|tracker/i.test(pl.c || '')) o.push(q.plugHash); }); return o.length ? o : undefined; };
  const epl = (id) => ((sk[id] && sk[id].sockets) || []).map((q) => q.plugHash && df.p[q.plugHash]).filter((pl) => pl && pl.n && !/shader|masterwork|tracker|memento|skin|ornament|crafting|empty|default/i.test((pl.c || '') + ' ' + pl.n)).map((pl) => pl.n).slice(0, 9);
  const frI = (id) => { for (const q of (sk[id] && sk[id].sockets) || []) { const pl = q.plugHash && df.p[q.plugHash]; if (pl && pl.c === 'intrinsics' && pl.i) return pl.i; } return undefined; };
  const mk = (it) => {
    const f = d[it.itemHash]; if (!f) return null;
    const oh = it.overrideStyleItemHash && it.overrideStyleItemHash !== it.itemHash ? it.overrideStyleItemHash : 0;
    const ovd = oh ? (OVR[oh] && (OVR[oh].fg || OVR[oh].i) ? OVR[oh] : (df.p[oh] || d[oh] || (df.g && df.g[oh]))) : null;
    const o = ovd && (ovd.fg || ovd.i) ? { n: ovd.n, i: ovd.fg || ovd.i, fg: !!ovd.fg } : orn(it.itemInstanceId);
    const s = it.itemInstanceId && inst[it.itemInstanceId] && inst[it.itemInstanceId].primaryStat;
    const wmi = f.wl && f.wl.length ? f.wl[Math.min(it.versionNumber || 0, f.wl.length - 1)] : f.w, stt = it.state || 0, gti = it.itemInstanceId && inst[it.itemInstanceId] && inst[it.itemInstanceId].gearTier;
    return { wm: wmi >= 0 && df.W ? df.W[wmi] : undefined, bt: f.bt || undefined, fc: f.f || undefined, lk: stt & 1 ? 1 : undefined, mw: stt & 4 ? 1 : undefined, cr: stt & 8 ? 1 : undefined, gt: gti || undefined, id: it.itemInstanceId, h: it.itemHash, n: f.n, i: o ? o.i : f.i, bi: o ? f.i : undefined, orn: o ? o.n : undefined, of: o && o.fg ? 1 : undefined, pk: WB.has(f.b) && it.itemInstanceId ? perks(it.itemInstanceId) : undefined, fr: WB.has(f.b) && it.itemInstanceId ? frI(it.itemInstanceId) : undefined, pc: WB.has(f.b) && it.itemInstanceId && f.r === 'Legendary' ? pcol(it.itemInstanceId, it.itemHash) : undefined, og: WB.has(f.b) && it.itemInstanceId && f.r === 'Legendary' ? ogh(it.itemInstanceId) : undefined, oo: WB.has(f.b) && it.itemInstanceId && f.r === 'Legendary' ? ooh(it.itemInstanceId) : undefined, ep: WB.has(f.b) && it.itemInstanceId ? epl(it.itemInstanceId) : undefined, ah: WB.has(f.b) && it.itemInstanceId ? ((sk[it.itemInstanceId] && sk[it.itemInstanceId].sockets) || []).map((q) => (q.isEnabled !== false && q.plugHash) || 0).filter(Boolean) : undefined, st: ARB.has(f.b) && it.itemInstanceId ? astats(it.itemInstanceId) : undefined, op: ARB.has(f.b) && it.itemInstanceId ? aopt(it.itemInstanceId, astats(it.itemInstanceId)) : undefined, ap: (ARB.has(f.b) || f.b === SUBB) && it.itemInstanceId ? aplugs(it.itemInstanceId) : undefined, am: f.am || undefined, en: (ARB.has(f.b) && inst[it.itemInstanceId] && inst[it.itemInstanceId].energy && inst[it.itemInstanceId].energy.energyCapacity) || undefined, ds: stt & 16 ? 1 : undefined, r: f.r, t: f.t, b: f.b, c: f.c, p: s ? s.value : 0, el: (inst[it.itemInstanceId] && inst[it.itemInstanceId].damageType) || 0 };
  };
  const charsP = Promise.all(Object.values(pr.characters.data).map(async (x) => ({ id: x.characterId, cls: x.classType, light: x.light, em: x.emblemBackgroundPath || '', dp: Date.parse(x.dateLastPlayed) || 0, mp: Number(x.minutesPlayedTotal) || 0, tt: await titleOf(x), gl: await isGilded(x) })));
  charsP.catch(() => {});
  {
    const all = [...((pr.profileInventory.data || {}).items || [])]; for (const k in pr.characterEquipment.data) all.push(...(pr.characterEquipment.data[k].items || [])); for (const k in pr.characterInventories.data) all.push(...(pr.characterInventories.data[k].items || []));
    const miss = [...new Set(all.map((it) => it.itemInstanceId && it.overrideStyleItemHash !== it.itemHash && it.overrideStyleItemHash).filter((h) => h && !OVR[h]))].slice(0, 300);
    if (miss.length && !OVRJOB) OVRJOB = pool(miss, 16, async (h) => {
      try {
        const o = await ent('DestinyInventoryItemDefinition', h), dp = o.displayProperties || {};
        if (o.plug && o.plug.isDummyPlug) { OVR[h] = { n: '', i: '' }; return; }
        let fg = '';
        if (dp.iconHash) { try { const ic = await ent('DestinyIconDefinition', dp.iconHash); fg = (ic && ic.foreground) || ''; } catch (er) {   } }
        OVR[h] = { n: dp.name || '', i: dp.icon || '', fg };
      } catch (er) { OVR[h] = { n: '', i: '' }; }
    }).finally(() => { OVRJOB = null; xdSave(df); });
    if (OVRJOB) await Promise.race([OVRJOB, new Promise((r) => setTimeout(r, 1200))]);
  }
  const chars = await charsP;
  const items = [], gen = [], gst = {};
  const POSTMASTER = 215593132;
  const pm = {}, pmRaw = [];
  const add = (a, loc, e) => (a || []).forEach((it) => {
    const lost = it.bucketHash === POSTMASTER;
    if (lost) pm[loc] = (pm[loc] || 0) + 1;
    const x = it.itemInstanceId && mk(it);
    if (x) { x.loc = loc; x.e = e; if (lost) { x.pm = 1; x.inst = it.itemInstanceId; } items.push(x); }
    else if (lost) pmRaw.push({ it, loc });
    else if (df.g && df.g[it.itemHash]) {
      const f = df.g[it.itemHash], inst1 = it.itemInstanceId && it.itemInstanceId !== '0';
      if (inst1) gen.push({ id: it.itemInstanceId, h: it.itemHash, n: f.n, i: f.i, r: f.r, t: f.t, b: f.b, c: f.c, p: 0, el: 0, q: 1, loc, e, ro: 1, ap: f.b === SUBB ? aplugs(it.itemInstanceId) : undefined });
      else {
        const k = loc + ':' + it.itemHash + ':' + e;
        if (gst[k]) gst[k].q += it.quantity || 1;
        else { gst[k] = { id: 's:' + k, h: it.itemHash, n: f.n, i: f.i, r: f.r, t: f.t, b: f.b, c: 3, p: 0, el: 0, q: it.quantity || 1, mx: f.mx, loc, e, ro: 1 }; gen.push(gst[k]); }
      }
    }
  });
  add(pr.profileInventory.data.items, 'vault', 0);
  for (const ch of chars) {
    add(pr.characterEquipment.data[ch.id].items, ch.id, 1);
    add(pr.characterInventories.data[ch.id].items, ch.id, 0);
  }
  const SD = sdc(df); for (const h in SD.pm) if (!PMDEF[h]) PMDEF[h] = SD.pm[h];
  const need = [...new Set(pmRaw.map((r) => r.it.itemHash))].filter((h) => !PMDEF[h]);
  await Promise.all(need.map(async (h) => {
    try { const o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + h + '/', false); PMDEF[h] = { n: (o.displayProperties && o.displayProperties.name) || 'Item', i: (o.displayProperties && o.displayProperties.icon) || '', r: (o.inventory && o.inventory.tierTypeName) || 'Common', t: o.itemTypeDisplayName || '', eg: o.itemType === 8 || (o.inventory && o.inventory.bucketTypeHash === 375726501) || /engram/i.test(o.itemTypeDisplayName || '') ? 1 : 0, mv: o.nonTransferrable ? 0 : 1 }; }
    catch (e) { PMDEF[h] = { n: 'Item', i: '', r: 'Common', t: '' }; }
  }));
  need.forEach((h) => { if (PMDEF[h] && PMDEF[h].i) SD.pm[h] = PMDEF[h]; }); if (need.length) sdSave();
  const pmSeen = {};
  pmRaw.forEach(({ it, loc }) => {
    const f = PMDEF[it.itemHash]; if (!f) return;
    const sk = loc + ':' + it.itemHash; pmSeen[sk] = (pmSeen[sk] || 0) + 1;
    items.push({ id: 'pm:' + sk + ':' + pmSeen[sk], inst: it.itemInstanceId || '0', q: it.quantity || 1, h: it.itemHash, n: f.n, i: f.i, r: f.r, t: f.t, b: 0, c: 3, p: 0, el: 0, loc, e: 0, pm: 1, eg: f.eg ? 1 : undefined, mv: f.mv && !f.eg && it.itemInstanceId ? 1 : undefined });
  });
  const cl = (pr.characterLoadouts && pr.characterLoadouts.data) || {};
  const lo = {};
  for (const ch of chars) {
    lo[ch.id] = ((cl[ch.id] && cl[ch.id].loadouts) || []).map((l, i) => ({
      i, nh: l.nameHash, ch: l.colorHash, ih: l.iconHash,
      n: ld.names[l.nameHash] || '', c: ld.colors[l.colorHash] || '', ic: ld.icons[l.iconHash] || '',
      items: (l.items || []).map((q) => q.itemInstanceId).filter((q) => q && q !== '0'),
    }));
  }
  const cur = [];
  const curItems = (pr.profileCurrencies && pr.profileCurrencies.data && pr.profileCurrencies.data.items) || [];
  await Promise.all(curItems.map(async (q) => {
    if (!PMDEF[q.itemHash]) {
      try { const o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + q.itemHash + '/', false); PMDEF[q.itemHash] = { n: (o.displayProperties && o.displayProperties.name) || 'Item', i: (o.displayProperties && o.displayProperties.icon) || '', r: 'Common', t: o.itemTypeDisplayName || '' }; }
      catch (e) { PMDEF[q.itemHash] = { n: 'Item', i: '', r: 'Common', t: '' }; }
    }
    if (PMDEF[q.itemHash].i) { cur.push({ n: PMDEF[q.itemHash].n, i: PMDEF[q.itemHash].i, q: q.quantity }); if (!SD.pm[q.itemHash]) { SD.pm[q.itemHash] = PMDEF[q.itemHash]; sdSave(); } }
  }));
  cur.sort((a, b) => b.q - a.q);
  const ARM = new Set([3448274439, 3551918588, 14239492, 20886954, 1585787867]);
  const SDP = {};
  const ent1 = (tbl, h) => {
    const k = tbl + h; if (SD.e[k] !== undefined) return Promise.resolve(SD.e[k]);
    if (!SDP[k]) SDP[k] = api('/Destiny2/Manifest/' + tbl + '/' + h + '/', false).then((o) => { const t = SDTRIM[tbl] ? SDTRIM[tbl](o) : o; SD.e[k] = t; sdSave(); return t; }, () => null);
    return SDP[k];
  };
  await Promise.all(chars.map(async (ch) => {
    try {
      const worn = items.filter((x) => x.loc === ch.id && x.e && !x.pm && ARM.has(x.b));
      const cnt = {};
      await Promise.all(worn.map(async (x) => { const o = await ent1('DestinyInventoryItemDefinition', x.h), sh = o && o.equippingBlock && o.equippingBlock.equipableItemSetHash; if (sh) cnt[sh] = (cnt[sh] || 0) + 1; }));
      const sb = [];
      await Promise.all(Object.keys(cnt).map(async (sh) => {
        const sd = await ent1('DestinyEquipableItemSetDefinition', sh); if (!sd) return;
        await Promise.all((sd.setPerks || []).filter((sp) => cnt[sh] >= (sp.requiredSetCount || 99)).map(async (sp) => {
          const pd = await ent1('DestinySandboxPerkDefinition', sp.sandboxPerkHash), dp = pd && pd.displayProperties;
          if (dp && dp.icon) sb.push({ n: dp.name || '', d: dp.description || '', i: dp.icon, rc: sp.requiredSetCount || 0, sn: (sd.displayProperties && sd.displayProperties.name) || '' });
        }));
      }));
      ch.sb = sb.sort((p, q) => p.rc - q.rc || (p.sn < q.sn ? -1 : 1)).slice(0, 2);
    } catch (e) { ch.sb = []; }
  }));
  const sti = await Promise.all(SH.map(async (h) => { const o = await ent1('DestinyStatDefinition', h); return (o && o.displayProperties && o.displayProperties.icon) || ''; }));
  let art = null;
  art = null;
  const pn = {};
  [...items, ...gen].forEach((x) => [...(x.pk || []), ...(x.ap || [])].forEach((h) => { if (!pn[h] && df.p[h]) pn[h] = df.p[h].n; }));
  const trn = (pr.profileTransitoryData && pr.profileTransitoryData.data) || null;
  const play = trn ? 1 : 0;
  const res = { play, ts: Date.parse(pr.responseMintedTimestamp) || 0, ts2: Date.parse(pr.secondaryComponentsMintedTimestamp) || 0, chars, sti, items, gen, cur, ic: { el: df.dm || {}, bk: df.bk || {} }, pm, lo, art, pn, opm: df.opm, name: m.bungieGlobalDisplayName || m.displayName };
  xdSave(df);
  vcSave(apath('vcache.json'), (rd().tok || {}).mid, res);
  return res;
});

const ENTF = () => path.join(app.getPath('userData'), 'entdefs3.json');
let ENTD = null, ENTW = 0;
let ENTOLD = {}, ENTVP = null;
const entVer = () => { if (!ENTVP) ENTVP = manifest().then((m) => { const d = entLoad(); if (d.$v === m.version) return; ENTOLD = d; ENTD = { $v: m.version }; }).catch(() => { ENTVP = null; }); return ENTVP; };
const entLoad = () => { if (ENTD) return ENTD; try { ENTD = JSON.parse(fs.readFileSync(ENTF(), 'utf8')) || {}; } catch (e) { ENTD = {}; } return ENTD; };
const entSave = () => { clearTimeout(ENTW); ENTW = setTimeout(() => { try { fs.writeFileSync(ENTF(), JSON.stringify(ENTD)); } catch (e) {   } }, 1500); };
const entTrim = (tbl, o) => {
  if (!o) return null;
  if (tbl === 'DestinyInventoryItemDefinition') {
    const dp = o.displayProperties || {};
    const rel = (o.traitIds || []).map((q) => /^releases\.v(\d+)/.exec(q)).find(Boolean);
    return { itemType: o.itemType, rv: rel ? +rel[1] : 0, itemTypeDisplayName: o.itemTypeDisplayName || '', collectibleHash: o.collectibleHash || 0, displayProperties: { name: dp.name || '', icon: dp.icon || '', description: String(dp.description || '').slice(0, 500) },
      sockets: o.sockets && { socketCategories: o.sockets.socketCategories, socketEntries: (o.sockets.socketEntries || []).map((e) => ({ socketTypeHash: e.socketTypeHash, reusablePlugSetHash: e.reusablePlugSetHash || 0, randomizedPlugSetHash: e.randomizedPlugSetHash || 0, singleInitialItemHash: e.singleInitialItemHash || 0 })) },
      equippingBlock: o.equippingBlock && { equipableItemSetHash: o.equippingBlock.equipableItemSetHash } };
  }
  if (tbl === 'DestinyPlugSetDefinition') return { reusablePlugItems: (o.reusablePlugItems || []).map((p) => ({ plugItemHash: p.plugItemHash })) };
  if (tbl === 'DestinyCollectibleDefinition') return { sourceString: o.sourceString || '' };
  if (tbl === 'DestinyObjectiveDefinition') return { progressDescription: o.progressDescription, completionValue: o.completionValue, displayProperties: { name: o.displayProperties && o.displayProperties.name } };
  if (tbl === 'DestinyEquipableItemSetDefinition') return { displayProperties: o.displayProperties, setPerks: o.setPerks };
  if (tbl === 'DestinySandboxPerkDefinition') return { displayProperties: o.displayProperties };
  return o;
};
const ENTP = {};
let ICMP = null, IDIRTY = new Set();
async function itemObjs(r, df) {
  const od = async (oh) => { const o = await entDef('DestinyObjectiveDefinition', oh); return o ? { n: (o.progressDescription || (o.displayProperties && o.displayProperties.name) || '').slice(0, 80), cv: o.completionValue || 0 } : null; };
  const obj = [];
  const po = (r.plugObjectives && r.plugObjectives.data && r.plugObjectives.data.objectivesPerPlug) || {};
  const io = (r.objectives && r.objectives.data && r.objectives.data.objectives) || [];
  await Promise.all([...Object.keys(po).slice(0, 12).flatMap((ph) => po[ph].slice(0, 3)), ...io.slice(0, 8)].map((o) => entDef('DestinyObjectiveDefinition', o.objectiveHash)));
  for (const ph of Object.keys(po).slice(0, 12)) {
    const pd = df.p[ph];
    for (const o of po[ph].slice(0, 3)) { const d = await od(o.objectiveHash); if (d) obj.push({ k: /tracker/i.test((pd && pd.c) || '') ? 'tr' : 'pl', pn: (pd && pd.n) || '', i: (pd && pd.i) || '', n: d.n, p: o.progress || 0, c: o.completionValue || d.cv }); }
  }
  for (const o of io.slice(0, 8)) { const d = await od(o.objectiveHash); if (d) obj.push({ k: 'it', pn: '', i: '', n: d.n, p: o.progress || 0, c: o.completionValue || d.cv }); }
  return obj;
}
H('item:counters', async (e, v) => { await ensureM(); OBJ(v); const id = ID(v.id); const df = await defs(); const r = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/Item/${id}/?components=301,309`); return itemObjs(r, df); });
const entDef = async (tbl, h) => {
  const k = tbl + h; if (ENTC[k] !== undefined) return ENTC[k];
  await webBig(); await entVer(); const disk = entLoad(); if (disk[k] !== undefined) return (ENTC[k] = disk[k]);
  if (!ENTP[k]) ENTP[k] = api('/Destiny2/Manifest/' + tbl + '/' + h + '/', false).then((o) => entTrim(tbl, o), () => null).then((o) => { if (o) { disk[k] = o; entSave(); } delete ENTP[k]; return (ENTC[k] = o || ENTOLD[k] || null); });
  return ENTP[k];
};
const ARSH = [2996146975, 392767087, 1943323491, 1735777505, 144602215, 4244567218];
const ARGO = [392767087, 4244567218, 1735777505, 144602215, 1943323491, 2996146975];
const ARCHN = new Set(['paragon', 'brawler', 'gunner', 'specialist', 'grenadier', 'bulwark']);
H('item:detail', async (e, v) => { await ensureM();
  OBJ(v); const id = ID(v.id), h = v.h !== undefined ? HASH(v.h) : 0;
  const df = await defs();
  const ic = !v.live && ICMP && ICMP.mid === String(M.membershipId) && !IDIRTY.has(id) ? ICMP.ic : null;
  const gi = (k) => (ic && ic[k] && ic[k].data && ic[k].data[id]) || undefined;
  const cached = ic && gi('sockets') ? { stats: { data: gi('stats') }, instance: { data: gi('instances') }, sockets: { data: gi('sockets') }, reusablePlugs: { data: gi('reusablePlugs') } } : null;
  const idP = entDef('DestinyInventoryItemDefinition', h);
  const [r, idf] = await Promise.all([cached || api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/Item/${id}/?components=300,301,304,305,309,310`), Promise.race([idP, new Promise((ok) => setTimeout(() => ok(null), 2500))])]);
  const out = { stats: [], groups: [], cos: [] };
  if (cached) out.more = 1;
  const sv = (r.stats && r.stats.data && r.stats.data.stats) || {};
  const inst = (r.instance && r.instance.data) || {};
  const isArmor = !!(idf && idf.itemType === 2);
  const socks = (r.sockets && r.sockets.data && r.sockets.data.sockets) || [];
  const rp = (r.reusablePlugs && r.reusablePlugs.data && r.reusablePlugs.data.plugs) || {};
  const HIDE = /shader|skin|ornament|hologram|memento|tracker|transmat|emote|projection|finisher|clan_banner/i;
  const COS = /shader|skin|ornament|holofoil/i;
  const MODS = /mod|enhancement|masterwork|tuning|catalyst/i;
  const mbn = {}, mwn = {}, tun = {};
  socks.forEach((s) => {
    const act = s.plugHash && df.p[s.plugHash]; if (!act) return;
    if (/intrinsic|archetype/i.test(act.c || '')) return;
    const isTu = isArmor && /tuning/i.test(act.c || ''), isMw = !isTu && /masterwork|tuning/i.test(act.c || '');
    (act.s || []).forEach(([sh, val]) => { const t = isTu ? tun : isMw ? mwn : mbn; t[sh] = (t[sh] || 0) + val; });
  });
  let grp = (df.d[h] && df.sg[df.d[h].g]) || [];
  if (!grp.length && isArmor) grp = ARSH.map((sh) => ({ h: sh, max: 42, num: false }));
  for (const q of grp) {
    const cur = sv[q.h], def = df.st[q.h];
    if (!cur || !def) continue;
    const tn = tun[q.h] || 0, v = tn < 0 && cur.value === 0 ? tn : cur.value;
    out.stats.push({ h: q.h, n: def.n, v, max: q.max, num: q.num, o: def.o, mb: Math.max(0, Math.min(v, mbn[q.h] || 0)), mw: Math.max(0, Math.min(v, mwn[q.h] || 0)), tn: tn || undefined });
  }
  out.stats.sort((a, b) => (isArmor ? ARGO.indexOf(a.h) - ARGO.indexOf(b.h) : a.o - b.o));
  if (isArmor) out.tot = out.stats.reduce((t, q) => t + q.v, 0);
  if (inst.energy && inst.energy.energyCapacity) out.energy = { cap: inst.energy.energyCapacity, used: inst.energy.energyUsed || 0 };
  if (inst.primaryStat) out.pw = inst.primaryStat.value;
  const perks = [], mods = [];
  const isSub = !!(idf && idf.itemType === 16);
  const perkIdx = new Set();
  if (idf && idf.itemType === 3 && idf.sockets && Array.isArray(idf.sockets.socketCategories)) idf.sockets.socketCategories.forEach((c) => { if (c.socketCategoryHash === 4241085061) (c.socketIndexes || []).forEach((i) => perkIdx.add(i)); });
  if (isSub) out.dis = socks.map((s, idx) => (s.isEnabled === false ? idx : -1)).filter((i) => i >= 0);
  if (isArmor) socks.forEach((s) => { const a = s.plugHash && df.p[s.plugHash]; if (a && !out.arche && (/archetype/i.test(a.c || '') || ARCHN.has(String(a.n || '').toLowerCase()))) out.arche = { h: s.plugHash, n: a.n, i: a.i, d: a.d }; });
  const subOpts = {};
  if (isSub && idf && idf.sockets && idf.sockets.socketEntries) {
    const PL = await plugsGet().catch(() => null), char = v.char ? ID(v.char) : '';
    socks.forEach((s, idx) => {
      const se = idf.sockets.socketEntries[idx], sh = se && se.reusablePlugSetHash; if (!sh || !PL) return;
      const L = [...((PL.p && PL.p[sh]) || [])];
      for (const c of Object.keys(PL.c || {})) { if (char && c !== char) continue; const q = PL.c[c] && PL.c[c].plugs && PL.c[c].plugs[sh]; if (q) L.push(...q); }
      const m = new Map(); L.forEach((o) => { const k = o.plugItemHash, ci = o.canInsert !== false && o.enabled !== false; if (k) m.set(k, (m.get(k) || false) || ci); });
      subOpts[idx] = m;
    });
    const miss = new Set(); socks.forEach((s, idx) => { if (s.plugHash && !df.p[s.plugHash]) miss.add(s.plugHash); (subOpts[idx] ? [...subOpts[idx].keys()] : []).forEach((k) => { if (!df.p[k]) miss.add(k); }); });
    await Promise.all([...miss].slice(0, 120).map(async (k) => { const d = await entDef('DestinyInventoryItemDefinition', k).catch(() => null), dp = d && d.displayProperties; if (dp && dp.name) df.p[k] = { n: dp.name, i: dp.icon || '', d: dp.description || '', c: String(d.itemTypeDisplayName || '').toLowerCase(), s: [] }; }));
  }
  socks.forEach((s, idx) => {
    if (!s.plugHash) return;
    if (!s.isVisible && !isSub) return;
    if (isSub && s.isEnabled === false) return;
    const act = df.p[s.plugHash];
    if (act && /intrinsic/i.test(act.c || '') && !out.frame) out.frame = { h: s.plugHash, n: act.n, i: act.i, d: act.d };
    if (act && (/archetype/i.test(act.c || '') || (isArmor && ARCHN.has(String(act.n || '').toLowerCase())))) { if (!out.arche) out.arche = { h: s.plugHash, n: act.n, i: act.i, d: act.d }; return; }
    if (act && COS.test(act.c || '') && !/memento|tracker/i.test(act.c || '')) { out.cos.push({ h: s.plugHash, si: idx, n: act.n, i: act.i, d: act.d, c: act.c }); return; }
    const emptyMod = !isSub && act && /^empty\b/i.test(act.n) && (isArmor || MODS.test(act.c || '') || /mod/i.test(act.n));
    if (!act || /intrinsic/i.test(act.c || '') || (!isSub && !emptyMod && /^(empty|default)\b/i.test(act.n)) || (HIDE.test(act.c || '') && !(isSub && /super|abilit|movement|jump|melee|grenade|aspect|totem|fragment|trinket/i.test(act.c || '')))) return;
    const opts = (rp[idx] || []).map((o) => ({ h: o.plugItemHash, ci: o.canInsert !== false && o.enabled !== false, ...df.p[o.plugItemHash] })).filter((o) => o.n);
    if (subOpts[idx]) { const have = new Set(opts.map((o) => o.h)); subOpts[idx].forEach((ci, k) => { if (!have.has(k) && df.p[k] && df.p[k].n && !/^(empty|default)\b/i.test(df.p[k].n)) opts.push({ h: k, ci, ...df.p[k] }); }); }
    if (!opts.some((o) => o.h === s.plugHash)) opts.unshift({ h: s.plugHash, ci: false, ...act });
    const col = opts.map((o) => ({ h: o.h, si: idx, ci: !!o.ci, n: o.n, i: o.i, d: o.d, s: o.s || [], c: o.c || '', on: o.h === s.plugHash }));
    (isSub ? perks : emptyMod ? mods : perkIdx.size ? (perkIdx.has(idx) ? perks : mods) : MODS.test(act.c || '') ? mods : perks).push(col);
  });
  if (perks.length) out.groups.push({ label: 'Perks', cols: perks });
  if (mods.length) out.groups.push({ label: 'Mods', cols: mods });
  try {
    const sh = idf && idf.equippingBlock && idf.equippingBlock.equipableItemSetHash;
    const sd = sh && await entDef('DestinyEquipableItemSetDefinition', sh);
    if (sd) {
      const sp = [];
      const pds = await Promise.all((sd.setPerks || []).map((q) => entDef('DestinySandboxPerkDefinition', q.sandboxPerkHash)));
      (sd.setPerks || []).forEach((q, qi) => { const pd = pds[qi], dp = pd && pd.displayProperties; if (dp) sp.push({ h: q.sandboxPerkHash, n: dp.name || '', d: dp.description || '', i: dp.icon || '', rc: q.requiredSetCount || 0 }); });
      out.set = { n: (sd.displayProperties && sd.displayProperties.name) || '', h: +sh, perks: sp.sort((a, b) => a.rc - b.rc) };
    }
  } catch (er) {   }
  if (!cached) try { const obj = await itemObjs(r, df); if (obj.length) out.obj = obj; } catch (er) {   }
  return out;
});

const INFO = {};
const SUBPLUG = /\.(aspects|fragments|supers|grenades|melee|class_abilities|movement|transcendence)\b|artifact/i;
function plugType(c) {
  c = String(c || ''); if (/artifact/i.test(c)) return 'Artifact Mod';
  const k = [[/fragment/i, 'Fragment'], [/aspect/i, 'Aspect'], [/super/i, 'Super'], [/grenade/i, 'Grenade'], [/melee/i, 'Melee'], [/class_abilit/i, 'Class Ability'], [/movement/i, 'Jump'], [/transcend/i, 'Transcendence']].find((x) => x[0].test(c));
  const e = [[/prism/i, 'Prismatic'], [/arc/i, 'Arc'], [/solar|thermal/i, 'Solar'], [/void/i, 'Void'], [/stasis/i, 'Stasis'], [/strand/i, 'Strand']].find((x) => x[0].test(c));
  return k ? (e ? e[1] + ' ' : '') + k[1] : '';
}
H('item:info', async (e, v) => {
  OBJ(v); const h = HASH(v.h);
  if (INFO[h]) return INFO[h];
  const q0 = DEFS && DEFS.p && DEFS.p[h];
  if (q0 && q0.n && q0.d && SUBPLUG.test(q0.c || '')) return (INFO[h] = { n: q0.n, i: q0.i || '', d: String(q0.d || '').slice(0, 1200), fl: '', mx: 1, ty: plugType(q0.c), ti: '', c: q0.c || '', s: q0.s || [] });
  try {
    const o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + h + '/', false), dp = o.displayProperties || {};
    let pd = '';
    if (!dp.description && Array.isArray(o.perks) && o.perks.length) {
      const ps = await Promise.all(o.perks.slice(0, 3).map((q) => api('/Destiny2/Manifest/DestinySandboxPerkDefinition/' + q.perkHash + '/', false).catch(() => null)));
      pd = ps.filter((q) => q && q.isDisplayable !== false && q.displayProperties && q.displayProperties.description).map((q) => q.displayProperties.description).join('\n\n');
    }
    return (INFO[h] = { n: dp.name || '', i: dp.icon || '', d: String(dp.description || pd || '').slice(0, 1200), fl: String(o.flavorText || '').slice(0, 600), mx: (o.inventory && o.inventory.maxStackSize) || 1, ty: o.itemTypeDisplayName || plugType(o.plug && o.plug.plugCategoryIdentifier), ti: o.itemTypeAndTierDisplayName || '', c: (o.plug && o.plug.plugCategoryIdentifier) || '', s: (o.investmentStats || []).filter((q) => q.value && !q.isConditionallyActive).map((q) => [q.statTypeHash, q.value]) });
  } catch (er) { return { n: '', i: '', d: '', fl: '', mx: 1, ty: '', ti: '' }; }
});
const xferStack = (h, char, toVault, q) => post('/Destiny2/Actions/Items/TransferItem/', { itemReferenceHash: h, stackSize: q, transferToVault: toVault, itemId: '0', characterId: char });
H('item:stack', async (e, v) => {
  OBJ(v); const h = HASH(v.h), from = LOC(v.from), to = LOC(v.to), q = INT(v.q, 1, 1000000);
  if (from === to) return true;
  if (from !== 'vault') await step('moving to the vault', () => xferStack(h, from, true, q));
  if (to !== 'vault') await step('moving out of the vault', () => xferStack(h, to, false, q));
  return true;
});

H('item:lock', async (e, v) => { OBJ(v); const id = ID(v.id), char = ID(v.char), state = v.state; await post('/Destiny2/Actions/Items/SetLockState/', { state: !!state, itemId: id, characterId: char }); return true; });
H('item:plug', async (e, v) => {
  await ensureM(); OBJ(v); const id = ID(v.id), char = ID(v.char), socket = INT(v.socket, 0, 200), plug = HASH(v.plug); IDIRTY.add(id);
  const j = await post('/Destiny2/Actions/Items/InsertSocketPlugFree/', { plug: { socketIndex: socket, socketArrayType: 0, plugItemHash: plug }, itemId: id, characterId: char });
  const it = j && j.Response && j.Response.item, sk = it && it.sockets && it.sockets.data && it.sockets.data.sockets;
  const now = Array.isArray(sk) && sk[socket] ? sk[socket].plugHash : undefined;
  if (now !== undefined && now !== plug) throw new Error('Bungie answered but the perk did not change (the weapon still has its old perk). Try again from orbit or a social space.');
  return { ok: 1, sure: now === plug ? 1 : 0 };
});
H('item:modopts', async (e, v) => {
  await ensureM(); OBJ(v);
  const h = HASH(v.h), si = INT(v.si, 0, 200), char = v.char ? ID(v.char) : '';
  const [idf] = await Promise.all([entDef('DestinyInventoryItemDefinition', h), plugsGet()]);
  const se = idf && idf.sockets && idf.sockets.socketEntries && idf.sockets.socketEntries[si];
  const all = new Map(), mark = (k, own, ci) => { const o = all.get(k) || { own: false, ci: false }; o.own = o.own || own; o.ci = o.ci || ci; all.set(k, o); };
  const owned = (sh) => {
    const out = [...((PLUGS && PLUGS.p && PLUGS.p[sh]) || [])];
    if (PLUGS && PLUGS.c) for (const c of Object.keys(PLUGS.c)) { if (char && c !== char) continue; const L = PLUGS.c[c] && PLUGS.c[c].plugs && PLUGS.c[c].plugs[sh]; if (L) out.push(...L); }
    return out;
  };
  if (se) {
    for (const sh of [se.reusablePlugSetHash, se.randomizedPlugSetHash].filter(Boolean)) {
      const def = await entDef('DestinyPlugSetDefinition', sh);
      ((def && def.reusablePlugItems) || []).forEach((p) => mark(p.plugItemHash, false, false));
      owned(sh).forEach((p) => mark(p.plugItemHash, true, p.canInsert !== false && p.enabled !== false));
    }
    if (se.singleInitialItemHash) mark(se.singleInitialItemHash, true, true);
  }
  for (const c of ARR(v.cur || [], 200)) { if (!Array.isArray(c)) continue; mark(HASH(c[0]), true, !!c[1]); }
  const hs = [...all.keys()].slice(0, 160);
  const ds = await Promise.all(hs.map((k) => entDef('DestinyInventoryItemDefinition', k)));
  const opts = [];
  hs.forEach((k, i) => {
    const d = ds[i], dp = d && d.displayProperties; if (!dp || !dp.name) return;
    const o = all.get(k);
    opts.push({ h: k, n: dp.name, i: dp.icon || '', d: dp.description || '', t: d.itemTypeDisplayName || '', own: o.own, ci: o.ci, em: /^(empty|default)\b/i.test(dp.name) ? 1 : 0, ch: d.collectibleHash || 0 });
  });
  const need = opts.filter((o) => !o.own && o.ch).slice(0, 80);
  const cs = await Promise.all(need.map((o) => entDef('DestinyCollectibleDefinition', o.ch)));
  need.forEach((o, i) => { const c = cs[i]; if (c && c.sourceString) o.src = c.sourceString; });
  opts.forEach((o) => { delete o.ch; });
  return { opts, known: !!(PLUGS && Object.keys(PLUGS.p).length + Object.keys(PLUGS.c).length) };
});

async function post(p, body) {
  for (let t = 0; ; t++) {
    await fresh(); if (!M) await ensureM();
    const c = rd();
    const r = await fetch(BASE + '/Platform' + p, {
      method: 'POST',
      headers: { ...bHead(c, c.tok), Authorization: 'Bearer ' + c.tok.access, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, membershipType: M.membershipType }),
    });
    const j = await readJson(r);
    if (j.ErrorCode === 1) return j;
    const thr = (j.ThrottleSeconds || 0) > 0 || /throttl/i.test(String(j.ErrorStatus || '')) || [36, 51, 1672].includes(j.ErrorCode);
    if (thr && t < 3) { await new Promise((res) => setTimeout(res, Math.min(5000, Math.max(600, (j.ThrottleSeconds || 1) * 1000)))); continue; }
    throw new Error(j.Message || 'Bungie error ' + j.ErrorCode);
  }
}
const xfer = (it, char, toVault) => post('/Destiny2/Actions/Items/TransferItem/', { itemReferenceHash: it.h, stackSize: 1, transferToVault: toVault, itemId: it.id, characterId: char });
async function locate(id) {
  const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=102,201,205`);
  if ((pr.profileInventory.data.items || []).some((x) => x.itemInstanceId === id)) return { loc: 'vault', e: 0 };
  for (const [ch, o] of Object.entries(pr.characterInventories.data)) if (o.items.some((x) => x.itemInstanceId === id)) return { loc: ch, e: 0 };
  for (const [ch, o] of Object.entries(pr.characterEquipment.data)) if (o.items.some((x) => x.itemInstanceId === id)) return { loc: ch, e: 1 };
  return null;
}
const step = async (what, fn) => { try { return await fn(); } catch (e) { throw new Error(what + ': ' + e.message); } };
async function mvRaw(it, from, to) {
  if (from !== 'vault') await step('moving ' + it.n + ' to the vault', () => xfer(it, from, true));
  if (to !== 'vault') {
    try { await step('moving ' + it.n + ' out of the vault', () => xfer(it, to, false)); }
    catch (e) { await new Promise((r) => setTimeout(r, 900)); await step('moving ' + it.n + ' out of the vault (retry)', () => xfer(it, to, false)); }
  }
}
async function mv(it, from, to) {
  if (from === to) return;
  try { await mvRaw(it, from, to); return; }
  catch (first) {
    const now = await locate(it.id);
    if (!now) throw new Error(it.n + ' was not found on this account any more (it may be in the postmaster or was dismantled). Press Refresh.');
    if (now.e) throw new Error(it.n + ' is equipped. Equip something else in that slot first.');
    if (now.loc === to) return;
    if (now.loc === from) throw first;
    await mvRaw(it, now.loc, to);
  }
}
H('item:move', async (e, v) => { OBJ(v); await mv(ITEM(v.item), LOC(v.from), LOC(v.to)); return true; });
H('item:equip', async (e, v) => {
  OBJ(v); const item = ITEM(v.item), to = ID(v.to);
  if (item.loc !== to) await mv(item, item.loc, to);
  await post('/Destiny2/Actions/Items/EquipItem/', { itemId: item.id, characterId: to });
  return true;
});
const LITEM = (it) => ({ ...ITEM(it), ex: it.ex ? 1 : 0, b: it.b ? HASH(it.b) : 0 });
const equipOne = (id, char) => post('/Destiny2/Actions/Items/EquipItem/', { itemId: id, characterId: char });
const EQ_WHY = { 1641: 'only one exotic weapon and one exotic armor piece can be worn at once', 1642: 'there was no room for it', 1634: 'the game does not allow equipping right now (go to orbit, a social space, or get out of combat)', 1671: 'the game does not allow equipping right now (go to orbit, a social space, or get out of combat)', 1623: 'it was not found on the character', 1660: 'that character cannot use it' };
const LOLOG = (t) => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'loadout-log.txt'), new Date().toISOString() + ' ' + t + '\n'); } catch (e) {   } };
const GEARB = new Set([1498876634, 2465295065, 953998645, 3448274439, 3551918588, 14239492, 20886954, 1585787867, 4023194814, 2025709351, 284967655]);
const WGRP = new Set([1498876634, 2465295065, 953998645]), AGRP = new Set([3448274439, 3551918588, 14239492, 20886954, 1585787867]);
const SUBB = 3284755031, PMB = 215593132, SLOTCAP = 9;
const UNDO = {};
H('loadout:apply', (e, v) => applyLo(v));
H('loadout:undo', async (e, v) => {
  OBJ(v); const char = ID(v.char), u = UNDO[char];
  if (!u) throw new Error('There is nothing to undo on this character.');
  const r = await applyLo({ items: u.items, carry: [], char, undo: 1 });
  delete UNDO[char];
  return r;
});
H('loadout:canUndo', (e, v) => { OBJ(v); const u = UNDO[ID(v.char)]; return u ? { at: u.at, n: u.items.length } : null; });
async function applyLo(v) {
  OBJ(v); await ensureM();
  const want = ARR(v.items, 20).map(LITEM), char = ID(v.char), carryIn = ARR(v.carry || [], 40).map(LITEM);
  const failed = [], note = (it, why) => { failed.push({ id: it.id, n: it.n, why }); LOLOG('apply: PROBLEM ' + it.n + ': ' + why); };
  const df = await defs();
  const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=102,200,201,205,300`);
  const inst = (pr.itemComponents && pr.itemComponents.instances && pr.itemComponents.instances.data) || {};
  const clsOf = {}; for (const [k, c] of Object.entries((pr.characters && pr.characters.data) || {})) clsOf[k] = c.classType;
  if (clsOf[char] === undefined) throw new Error('That character was not found on this account.');
  const W = new Map();
  const add = (it, loc, eq) => {
    if (!it.itemInstanceId || it.bucketHash === PMB) return;
    const d = df.d[it.itemHash] || df.g[it.itemHash] || {};
    W.set(it.itemInstanceId, { id: it.itemInstanceId, h: it.itemHash, b: d.b || it.bucketHash, loc, e: eq, ex: d.r === 'Exotic', cls: d.c === undefined ? 3 : d.c, lk: !!(it.state & 1), n: d.n || 'item', p: ((inst[it.itemInstanceId] || {}).primaryStat || {}).value || 0 });
  };
  ((pr.profileInventory && pr.profileInventory.data && pr.profileInventory.data.items) || []).forEach((it) => add(it, 'vault', 0));
  for (const [ch, o] of Object.entries((pr.characterInventories && pr.characterInventories.data) || {})) (o.items || []).forEach((it) => add(it, ch, 0));
  for (const [ch, o] of Object.entries((pr.characterEquipment && pr.characterEquipment.data) || {})) (o.items || []).forEach((it) => add(it, ch, 1));
  const before = [...W.values()].filter((x) => x.loc === char && x.e && GEARB.has(x.b)).map((x) => ({ id: x.id, h: x.h, n: x.n, loc: char, b: x.b, ex: x.ex ? 1 : 0 }));
  const live = (it) => { const x = W.get(it.id); if (!x) note(it, 'it is not on this account any more (dismantled, or in the postmaster). Press Refresh.'); return x; };
  const eqList = want.map(live).filter(Boolean), carry = carryIn.map(live).filter(Boolean);
  const keep = new Set([...eqList, ...carry].map((x) => x.id));
  const fits = (x, c) => !AGRP.has(x.b) || x.cls === 3 || x.cls === clsOf[c];
  LOLOG('apply: ---- ' + eqList.length + ' to equip, ' + carry.length + ' to carry, on ' + char.slice(-4));
  const unequippedIn = (loc, b) => { let n = 0; for (const x of W.values()) if (x.loc === loc && x.b === b && !x.e) n++; return n; };
  async function makeRoom(loc, b) {
    const pool = [...W.values()].filter((x) => x.loc === loc && x.b === b && !x.e && !keep.has(x.id)).sort((p, q) => (p.lk - q.lk) || (p.ex - q.ex) || (p.p - q.p));
    if (!pool[0]) throw new Error('there is no room in that slot on the character and everything there is part of the loadout');
    await step('making room (moving ' + pool[0].n + ' to the vault)', () => xfer(pool[0], loc, true)); pool[0].loc = 'vault';
    LOLOG('apply: made room, moved ' + pool[0].n + ' to the vault');
  }
  async function move(x, to) {
    if (x.loc === to) return;
    if (x.e) throw new Error('it is equipped on another character');
    if (x.loc !== 'vault') { await step('moving it to the vault', () => xfer(x, x.loc, true)); x.loc = 'vault'; }
    if (to !== 'vault') {
      if (GEARB.has(x.b) && unequippedIn(to, x.b) >= SLOTCAP) await makeRoom(to, x.b);
      try { await step('moving it to the character', () => xfer(x, to, false)); }
      catch (er) { if (GEARB.has(x.b)) { await makeRoom(to, x.b).catch(() => {}); await step('moving it to the character (retry)', () => xfer(x, to, false)); } else throw er; }
      x.loc = to;
    }
    LOLOG('apply: moved ' + x.n + ' to ' + (to === 'vault' ? 'the vault' : to.slice(-4)));
  }
  const setEquipped = (x, c) => { for (const o of W.values()) if (o.loc === c && o.b === x.b && o.e) o.e = 0; x.loc = c; x.e = 1; };
  const near = (o, c) => (o.loc === c ? 0 : o.loc === 'vault' ? 1 : 2);
  const standIn = (b, c, notEx) => [...W.values()].filter((o) => o.b === b && !o.e && !keep.has(o.id) && o.b !== SUBB && fits(o, c) && (!notEx || !o.ex))
    .sort((p, q) => (p.ex - q.ex) || (near(p, c) - near(q, c)) || (q.p - p.p))[0];
  for (const x of [...eqList, ...carry]) {
    if (!x.e || x.loc === char) continue;
    const oc = x.loc, r = standIn(x.b, oc, true) || standIn(x.b, oc, false);
    if (!r) { note(x, 'it is equipped on another character and nothing else could be put on in its place'); keep.delete(x.id); continue; }
    try { await move(r, oc); await step('equipping a stand-in', () => equipOne(r.id, oc)); setEquipped(r, oc); x.e = 0; LOLOG('apply: stand-in ' + r.n + ' equipped on ' + oc.slice(-4)); }
    catch (er) { note(x, 'it is equipped on another character and the stand-in failed: ' + er.message); keep.delete(x.id); }
  }
  const here = [];
  for (const x of [...carry, ...eqList]) {
    if (!keep.has(x.id)) continue;
    if (x.loc === char) { if (eqList.includes(x)) here.push(x); continue; }
    if (x.b === SUBB) { note(x, 'subclasses cannot move between characters'); continue; }
    try { await move(x, char); if (eqList.includes(x)) here.push(x); }
    catch (er) { note(x, String(er.message || er)); }
  }
  const extra = [];
  for (const grp of [WGRP, AGRP]) {
    const lx = here.filter((x) => grp.has(x.b) && x.ex);
    lx.slice(1).forEach((x) => { note(x, 'only one exotic ' + (grp === WGRP ? 'weapon' : 'armor piece') + ' can be worn at once'); here.splice(here.indexOf(x), 1); });
    if (!lx.length) continue;
    const covered = new Set(here.map((x) => x.b));
    for (const o of [...W.values()]) {
      if (o.loc !== char || !o.e || !o.ex || !grp.has(o.b) || covered.has(o.b)) continue;
      const r = standIn(o.b, char, true);
      if (!r) { LOLOG('apply: no non-exotic found to replace ' + o.n); continue; }
      try { await move(r, char); extra.push(r); covered.add(o.b); LOLOG('apply: swapping out exotic ' + o.n + ' for ' + r.n); } catch (er) { LOLOG('apply: could not bring ' + r.n + ': ' + er.message); }
    }
  }
  const need = here.filter((x) => !(x.e && x.loc === char));
  const toEq = [...extra, ...need.filter((x) => !x.ex), ...need.filter((x) => x.ex)];
  let bad = [];
  if (toEq.length) {
    const r = await step('equipping', () => post('/Destiny2/Actions/Items/EquipItems/', { itemIds: toEq.map((x) => x.id), characterId: char }));
    const res = (r.Response && r.Response.equipResults) || [];
    LOLOG('apply: equip results ' + JSON.stringify(res));
    bad = res.filter((q) => q.equipStatus !== 1);
  }
  for (const q of bad) {
    const x = toEq.find((o) => o.id === q.itemInstanceId) || { id: q.itemInstanceId, n: 'An item' };
    try { await equipOne(x.id, char); LOLOG('apply: retry equipped ' + x.n); }
    catch (er) { if (here.includes(x)) note(x, EQ_WHY[q.equipStatus] || String(er.message || er)); }
  }
  LOLOG('apply: done, ' + failed.length + ' problem(s)');
  if (!v.undo && toEq.length && before.length) UNDO[char] = { items: before, at: Date.now() };
  return { failed, undo: !v.undo && !!UNDO[char] && toEq.length > 0 };
}

H('lo:defs', async () => { const o = await lodefs(); const arr = (m) => Object.keys(m).filter((k) => m[k]).map((k) => ({ h: +k, v: m[k] })); return { names: arr(o.names), colors: arr(o.colors), icons: arr(o.icons) }; });
const LV = (v) => { OBJ(v); const o = { index: INT(v.index, 0, 50), char: ID(v.char) }; for (const k of ['ch', 'ih', 'nh']) if (v[k] !== undefined && v[k] !== null) o[k] = HASH(v[k]); return o; };
const lolog = (what, v, pr) => pr.then((r) => { LOLOG('ingame: ' + what + ' slot ' + (v.index + 1) + ' on ' + v.char.slice(-4) + ': ok'); return r; }, (er) => { LOLOG('ingame: ' + what + ' slot ' + (v.index + 1) + ' on ' + v.char.slice(-4) + ': FAILED ' + er.message); throw er; });
const lopost = (what, p, v) => { v = LV(v); return lolog(what, v, step(what, () => post(p, { loadoutIndex: v.index, characterId: v.char, colorHash: v.ch, iconHash: v.ih, nameHash: v.nh }))); };
H('lo:equip', (e, v) => { v = LV(v); return lolog('equip', v, step('equipping the loadout', () => post('/Destiny2/Actions/Loadouts/EquipLoadout/', { loadoutIndex: v.index, characterId: v.char }))).then(() => true); });
H('lo:snap', (e, v) => lopost('saving the loadout', '/Destiny2/Actions/Loadouts/SnapshotLoadout/', v).then(() => true));
H('lo:ident', (e, v) => lopost('renaming the loadout', '/Destiny2/Actions/Loadouts/UpdateLoadoutIdentifiers/', v).then(() => true));
H('lo:clear', (e, v) => { v = LV(v); return lolog('clear', v, step('clearing the loadout', () => post('/Destiny2/Actions/Loadouts/ClearLoadout/', { loadoutIndex: v.index, characterId: v.char }))).then(() => true); });
H('pm:pull', async (e, v) => {
  OBJ(v); const items = ARR(v.items, 50).map(PITEM), char = ID(v.char);
  let n = 0; const failed = [];
  for (const it of items) {
    try { await step('pulling ' + it.n + ' from the postmaster', () => post('/Destiny2/Actions/Items/PullFromPostmaster/', { itemReferenceHash: it.h, stackSize: it.q || 1, itemId: it.inst || it.id, characterId: char })); n++; }
    catch (e) { failed.push({ id: it.id, n: it.n, why: String((e && e.message) || e).slice(0, 160) }); }
  }
  if (!n && failed.length) throw new Error(failed[0].why);
  return { n, revert: failed.map((f) => f.id), failed };
});

let updater = null;
try { updater = require('electron-updater').autoUpdater; } catch (e) {   }
const upd = { state: 'idle', version: '', pct: 0 };
const pushUpd = (o) => { Object.assign(upd, o); if (win && !win.isDestroyed()) win.webContents.send('upd', upd); };
function setupUpdater() {
  if (!updater || !app.isPackaged) return;
  updater.autoDownload = true;
  updater.allowDowngrade = false; updater.allowPrerelease = IS_BETA;
  updater.autoInstallOnAppQuit = true;
  updater.on('checking-for-update', () => pushUpd({ state: 'checking' }));
  updater.on('update-available', (i) => pushUpd({ state: 'downloading', version: i.version, pct: 0 }));
  updater.on('update-not-available', () => pushUpd({ state: 'current' }));
  updater.on('download-progress', (p) => pushUpd({ state: 'downloading', pct: Math.round(p.percent || 0) }));
  updater.on('update-downloaded', (i) => pushUpd({ state: 'ready', version: i.version }));
  updater.on('error', (e) => pushUpd({ state: 'error', error: String((e && e.message) || e).slice(0, 200) }));
  const chk = () => updater.checkForUpdates().catch(() => {});
  chk(); setInterval(chk, 4 * 3600 * 1000);
}
H('upd:info', () => ({ ...upd, current: app.getVersion(), packaged: app.isPackaged, canUpdate: !!updater && app.isPackaged }));
H('upd:check', () => { if (updater && app.isPackaged) updater.checkForUpdates().catch(() => {}); return true; });
H('upd:install', () => { if (updater) updater.quitAndInstall(true, true); return true; });

try { app.setPath('userData', path.join(app.getPath('appData'), IS_DEV ? 'guardian-toolkit-dev' : 'guardian-toolkit')); } catch (e) {   }
if (IS_DEV) {
  try {
    const ud = app.getPath('userData'), from = path.join(app.getPath('appData'), 'guardian-toolkit'), mark = path.join(ud, '.copied-from-pathfinder');
    if (!fs.existsSync(mark) && fs.existsSync(from)) {
      fs.mkdirSync(ud, { recursive: true });
      for (const f of fs.readdirSync(from)) { const src = path.join(from, f), st = fs.statSync(src); if (st.isFile() && /\.json$/i.test(f) && st.size < 60e6 && !fs.existsSync(path.join(ud, f))) fs.copyFileSync(src, path.join(ud, f)); }
      for (const d of ['Local Storage', 'IndexedDB']) { const src = path.join(from, d), dst = path.join(ud, d); if (!fs.existsSync(src) || fs.existsSync(dst)) continue; try { fs.cpSync(src, dst, { recursive: true, filter: (x) => !/[\\/]LOCK$/.test(x) }); } catch (e) { try { fs.rmSync(dst, { recursive: true, force: true }); } catch (er) {   } } }
      fs.writeFileSync(mark, new Date().toISOString());
    }
  } catch (e) {   }
  try {
    const ud = app.getPath('userData'), from = path.join(app.getPath('appData'), 'guardian-toolkit'), mark = path.join(ud, '.copied-wishlists');
    if (!fs.existsSync(mark)) {
      for (const f of ['wishlist.dat', 'wishlist.json']) { const src = path.join(from, f), dst = path.join(ud, f); if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst); }
      const sp = path.join(ud, 'wlsync.json'); if (fs.existsSync(sp)) { try { const o = JSON.parse(fs.readFileSync(sp, 'utf8')); fs.writeFileSync(sp, JSON.stringify({ ...o, s: 0 })); } catch (e) {   } }
      fs.writeFileSync(mark, new Date().toISOString());
    }
  } catch (e) {   }
}
const AUMID = IS_BETA ? 'local.guardian.toolkit.beta' : IS_DEV ? 'local.guardian.toolkit.dev' : 'local.guardian.toolkit';
if (process.platform === 'win32' && !WEB) { try { app.setAppUserModelId(AUMID); } catch (e) {   } }
if (!app.requestSingleInstanceLock()) app.quit();
else app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
const CLIPW = (p) => p === 'clipboard-sanitized-write';
app.on('session-created', (s) => { s.setPermissionRequestHandler((wc, p, cb) => cb(CLIPW(p))); s.setPermissionCheckHandler((wc, p) => CLIPW(p)); });
app.commandLine.appendSwitch('disk-cache-size', String(64 * 1024 * 1024));
function tidyDisk() {
  const ud = app.getPath('userData');
  for (const f of ['defs.json', 'defs2.json', 'defs3.json', 'defs4.json', 'defs5.json', 'defs6.json', 'defs7.json']) { try { fs.unlinkSync(path.join(ud, f)); } catch (e) {   } }
  for (const f of ['loadout-log.txt', 'art-log.txt', 'auth-log.txt']) { try { const p = path.join(ud, f), st = fs.statSync(p); if (st.size > 300 * 1024) { const t = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, t.slice(-100 * 1024)); } } catch (e) {   } }
  try {
    const dir = path.join(process.env.LOCALAPPDATA || '', 'guardian-toolkit-updater', 'pending'), cur = app.getVersion().split('.').map(Number);
    const older = (v) => { const a = v.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((a[i] || 0) !== (cur[i] || 0)) return (a[i] || 0) < (cur[i] || 0); } return true; };
    for (const f of fs.readdirSync(dir)) { const m = /(\d+\.\d+\.\d+)/.exec(f); if (m && older(m[1])) { try { fs.unlinkSync(path.join(dir, f)); } catch (e) {   } } }
  } catch (e) {   }
}
function fixWinShortcuts(ico) {
  const ad = app.getPath('appData'), changed = [];
  const lnks = [
    path.join(ad, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Pathfinder.lnk'),
    path.join(app.getPath('desktop'), 'Pathfinder.lnk'),
    path.join(ad, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar', 'Pathfinder.lnk'),
  ];
  for (const l of lnks) {
    try {
      if (!fs.existsSync(l)) continue;
      const cur = shell.readShortcutLink(l);
      if (!cur || !cur.target || path.resolve(cur.target).toLowerCase() !== path.resolve(process.execPath).toLowerCase()) continue;
      if (String(cur.icon || '').toLowerCase() === ico.toLowerCase()) continue;
      if (shell.writeShortcutLink(l, 'update', { icon: ico, iconIndex: 0 })) changed.push(l);
    } catch (e) {   }
  }
  if (changed.length) { try { require('child_process').execFile(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'ie4uinit.exe'), ['-show'], { windowsHide: true, timeout: 15000 }, () => {}); } catch (e) {   } }
  return changed;
}
function winIcon() { const ico = path.join(__dirname, 'build', 'icon.ico'); return process.platform === 'win32' && fs.existsSync(ico) ? ico : path.join(__dirname, 'build', 'icon.png'); }
app.whenReady().then(async () => {
  if (app.isPackaged) setTimeout(tidyDisk, 15000);
  try {
    const bs = session.fromPartition('persist:bungie');
    bs.cookies.on('changed', (ev, c, cause, removed) => {
      if (removed || !c.session || !/(^|\.)bungie\.net$/i.test(c.domain || '')) return;
      const host = String(c.domain).replace(/^\./, '');
      bs.cookies.set({ url: 'https://' + host + (c.path || '/'), name: c.name, value: c.value, domain: c.domain, path: c.path || '/', secure: !!c.secure, httpOnly: !!c.httpOnly, sameSite: c.sameSite, expirationDate: Date.now() / 1000 + 60 * 86400 }).catch(() => {   });
    });
  } catch (e) {   }
  session.defaultSession.setPermissionRequestHandler((wc, p, cb) => cb(CLIPW(p))); session.defaultSession.setPermissionCheckHandler((wc, p) => CLIPW(p));
  session.fromPartition('persist:hub').setPermissionRequestHandler((wc, p, cb) => cb(CLIPW(p))); session.fromPartition('persist:hub').setPermissionCheckHandler((wc, p) => CLIPW(p));
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'Edit', submenu: [
    { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
    { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
  ] }]));
  win = new BrowserWindow({ width: 1200, height: 850, backgroundColor: '#07090e', title: IS_BETA ? 'Pathfinder Beta' : 'Pathfinder', icon: winIcon(), autoHideMenuBar: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, webviewTag: true, spellcheck: false, backgroundThrottling: false } });
  if (IS_BETA) win.on('page-title-updated', (e) => { e.preventDefault(); try { win.setTitle('Pathfinder Beta ' + app.getVersion()); } catch (er) {   } });
  win.setMenuBarVisibility(false);
  win.on('closed', () => { muClose(); ovQuit(); });
  win.on('close', (ev) => {
    if (muQuit || !muWin || muWin.isDestroyed() || !MUS) return;
    ev.preventDefault(); win.hide();
    try { muWin.setSkipTaskbar(false); } catch (e) {   }
  });
  if (process.platform === 'win32' && !WEB) {
    try {
      const buf = fs.readFileSync(path.join(__dirname, 'build', 'icon.ico'));
      const dst = path.join(app.getPath('userData'), 'pathfinder-' + crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10) + '.ico');
      if (!fs.existsSync(dst)) fs.writeFileSync(dst, buf);
      win.setAppDetails({ appId: AUMID, appIconPath: dst, appIconIndex: 0, relaunchCommand: '"' + process.execPath + '"', relaunchDisplayName: 'Pathfinder' });
      if (app.isPackaged) setTimeout(() => fixWinShortcuts(dst), 3000);
    } catch (e) {   }
  }
  const openExt = (u) => { try { const p = new URL(u); if (p.protocol === 'https:' || p.protocol === 'http:' || (p.protocol === 'mailto:' && /^help@d2pathfinder\.com$/i.test(decodeURIComponent(p.pathname)))) shell.openExternal(p.href); } catch (er) {   } };
  win.webContents.on('will-navigate', (ev, u) => { const own = (x) => String(x).split('#')[0]; if (win && /^file:/i.test(u) && own(u) === own(win.webContents.getURL())) return; ev.preventDefault(); openExt(u); });
  win.webContents.setWindowOpenHandler(({ url }) => { openExt(url); return { action: 'deny' }; });
  win.webContents.on('will-attach-webview', (e, prefs, params) => {
    delete prefs.preload; delete prefs.preloadURL; prefs.nodeIntegration = false; prefs.nodeIntegrationInSubFrames = false; prefs.contextIsolation = true; prefs.sandbox = true; prefs.webSecurity = true; prefs.allowRunningInsecureContent = false;
    params.allowpopups = 'false'; if (!/^persist:hub-[a-z]{1,12}$/.test(params.partition || '')) params.partition = 'persist:hub';
    if (!HUBRE.test(params.src || '')) e.preventDefault();
  });
  win.webContents.on('context-menu', (e, params) => {
    if (!params.isEditable && !params.selectionText) return;
    Menu.buildFromTemplate([{ role: 'cut', enabled: params.isEditable }, { role: 'copy' }, { role: 'paste', enabled: params.isEditable }, { type: 'separator' }, { role: 'selectAll' }]).popup();
  });
  win.webContents.session.webRequest.onHeadersReceived({ urls: ['https://api.d2pathfinder.com/music/*'] }, (d, cb) => {
    if (d.resourceType !== 'media') return cb({});
    const h = {}; for (const k in d.responseHeaders) if (k.toLowerCase() !== 'access-control-allow-origin') h[k] = d.responseHeaders[k];
    h['Access-Control-Allow-Origin'] = ['*']; cb({ responseHeaders: h });
  });
  await win.loadFile(path.join(__dirname, 'app', 'index.html'));
  setupUpdater();
});
app.on('web-contents-created', (e, wc) => {
  if (wc.getType() !== 'webview') return;
  const ext = (u) => { try { const p = new URL(u); if (p.protocol === 'https:' || p.protocol === 'http:') shell.openExternal(p.href); } catch (er) {   } };
  try {
    const nm = String(app.getName() || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    let ua = wc.getUserAgent().replace(/\sElectron\/\S+/i, '');
    if (nm) ua = ua.replace(new RegExp('\\s' + nm + '\\/\\S+', 'i'), '');
    wc.setUserAgent(ua);
  } catch (er) {   }
  wc.setWindowOpenHandler(({ url }) => {
    if (HUBRE.test(url)) setTimeout(() => { try { if (!wc.isDestroyed()) wc.loadURL(url); } catch (er) {   } }, 0);
    else ext(url);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (ev, u) => { if (!HUBRE.test(u)) { ev.preventDefault(); ext(u); } });
  wc.on('dom-ready', () => {
    const code = '(()=>{if(window.__gtl)return;window.__gtl=1;const ok=new RegExp(' + JSON.stringify(HUBRE.source) + ',"i");document.addEventListener("click",function(e){try{if(e.defaultPrevented||e.button!==0)return;const a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a&&(a.target==="_blank"||a.target==="_new")&&ok.test(a.href)){e.preventDefault();location.href=a.href}}catch(x){}},true)})()';
    try { wc.executeJavaScript(code).catch(() => {}); } catch (er) {   }
  });
});
app.on('window-all-closed', () => app.quit());

const wlPath = () => path.join(app.getPath('userData'), 'wishlist.json');
function parseWL(text) {
  const rolls = {}; let block = '', n = 0, title = '', desc = '';
  for (let line of String(text).replace(/^﻿/, '').split(/\r?\n/)) {
    line = line.trim();
    if (!line) { block = ''; continue; }
    if (line.startsWith('//')) { const q = line.match(/^\/\/\s*notes:\s*(.*)$/i); if (q) block = q[1].trim(); continue; }
    let q;
    if ((q = line.match(/^title:\s*(.*)$/i))) { if (!title) title = q[1].trim().slice(0, 120); continue; }
    if ((q = line.match(/^description:\s*(.*)$/i))) { if (!desc) desc = q[1].trim().slice(0, 300); continue; }
    const pre = line.match(/^dimwish(?:list)?:/i); if (!pre) continue;
    let note = block, tags = '', body = line.slice(pre[0].length);
    const hi = body.indexOf('#notes:');
    if (hi >= 0) { const nt = body.slice(hi + 7); const ti = nt.indexOf('|tags:'); note = (ti >= 0 ? nt.slice(0, ti) : nt).trim() || block; if (ti >= 0) tags = nt.slice(ti + 6).trim().slice(0, 40); body = body.slice(0, hi); }
    else if (body.indexOf('#') >= 0) body = body.slice(0, body.indexOf('#'));
    let item = 0, pk = [];
    for (const kv of body.split('&')) {
      const [k, v] = kv.split('=');
      if (k === 'item') item = parseInt(v, 10);
      else if (k === 'perks') pk = (v || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0);
    }
    if (!item) continue;
    const wild = item === -69420, trash = item < 0 && !wild, key = wild ? '*' : Math.abs(item);
    if (wild && !pk.length) continue;
    (rolls[key] = rolls[key] || []).push([pk, note.slice(0, 200), trash ? 1 : 0, tags]);
    n++;
  }
  return { n, rolls, title, desc };
}
function badHost(h) {
  h = String(h).replace(/^\[|\]$/g, '').toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.localhost')) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) { const [a, b2] = h.split('.').map(Number); return a === 10 || a === 127 || a === 0 || (a === 169 && b2 === 254) || (a === 172 && b2 >= 16 && b2 <= 31) || (a === 192 && b2 === 168) || (a === 100 && b2 >= 64 && b2 <= 127) || a >= 224; }
  if (h.includes(':')) return h === '::1' || h === '::' || /^f[cd]/.test(h) || h.startsWith('fe80') || h.startsWith('::ffff');
  return false;
}
const WL_MAX = 150e6;
async function wlDownload(u) {
  let url; try { url = new URL(u); } catch (e) { throw new Error('That is not a valid link.'); }
  if (url.protocol !== 'https:') throw new Error('Wish list links must start with https://');
  if (badHost(url.hostname)) throw new Error('That address is not allowed.');
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: ctl.signal, redirect: 'follow' });
    if (r.url) { const f = new URL(r.url); if (f.protocol !== 'https:' || badHost(f.hostname)) throw new Error('The link redirected somewhere that is not allowed.'); }
    if (!r.ok) throw new Error('Could not download it (HTTP ' + r.status + ').');
    if ((+r.headers.get('content-length') || 0) > WL_MAX) throw new Error('That file is too big to be a wish list.');
    const parts = []; let size = 0;
    for await (const c of r.body) { size += c.length; if (size > WL_MAX) throw new Error('That file is too big to be a wish list.'); parts.push(c); }
    return Buffer.concat(parts).toString('utf8');
  } catch (e) {
    if (e && e.name === 'AbortError') throw new Error('The download took too long.');
    throw e;
  } finally { clearTimeout(to); }
}
const wlPath2 = () => path.join(app.getPath('userData'), 'wishlist.dat');
let WLC = null, WLP = null;
function wlPack(lists) {
  const notes = [], ix = new Map(), ni = (n) => { n = n || ''; let i = ix.get(n); if (i === undefined) { i = notes.length; notes.push(n); ix.set(n, i); } return i; };
  const out = lists.map((l) => {
    const rolls = {};
    for (const k in l.rolls || {}) rolls[k] = l.rolls[k].map((r) => { const o = [r[0].join(','), ni(r[1])]; if (r[2] || r[3] || r[4]) { o.push(r[2] ? 1 : 0); if (r[3] || r[4]) o.push(r[3] || ''); if (r[4]) o.push(r[4]); } return o; });
    return { ...l, rolls };
  });
  return { v: 3, notes, lists: out };
}
function wlUnpack(j) {
  const nt = j.notes || [];
  return j.lists.map((l) => {
    const rolls = {};
    for (const k in l.rolls || {}) rolls[k] = l.rolls[k].map((o) => [o[0] ? String(o[0]).split(',').map(Number) : [], nt[o[1]] || '', o[2] ? 1 : 0, o[3] || '', ...(o[4] ? [o[4]] : [])]);
    return { ...l, rolls };
  });
}
let WLWARM = null, WLJ = null;
function wlWarm() {
  if (WLC || WLJ) return Promise.resolve();
  if (!WLWARM) WLWARM = fs.promises.readFile(wlPath2()).then((buf) => new Promise((ok) => zlib.gunzip(buf, (er, out) => {
    try { if (!er && !WLC) { const j = JSON.parse(out.toString('utf8')); if (j && Array.isArray(j.lists)) WLJ = j; } } catch (e) {   }
    ok();
  }))).catch(() => {}).finally(() => { WLWARM = null; });
  return WLWARM;
}
function wlPubPacked(j) {
  const nt = j.notes || [], rolls = {}, notes = [], ix = new Map(); let n = 0;
  const ni = (s) => { s = s || ''; let i = ix.get(s); if (i === undefined) { i = notes.length; notes.push(s); ix.set(s, i); } return i; };
  const ppc = (l) => { const m = String(l.desc || '').match(/PPC\s*=\s*(\d)/i) || String(l.url || '').match(/_PPC(\d)\b/i); return m ? +m[1] : 0; };
  for (const l of j.lists) { const q = ppc(l); for (const k in l.rolls || {}) { const dst = (rolls[k] = rolls[k] || []); for (const o of l.rolls[k]) { const r = [String(o[0] || ''), ni(nt[o[1]]), o[2] ? 1 : 0, o[3] || '']; if (q) r.push(q); dst.push(r); } n += l.rolls[k].length; } }
  return { n, rolls, notes, lists: j.lists.map(({ rolls: _r, ...meta }) => meta) };
}
function wlRead() {
  if (WLC) return WLC.slice();
  if (WLJ) { WLC = wlUnpack(WLJ); WLJ = null; return WLC.slice(); }
  try {
    const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(wlPath2())).toString('utf8'));
    if (j && Array.isArray(j.lists)) { WLC = wlUnpack(j); return WLC.slice(); }
  } catch (e) {   }
  try {
    const j = JSON.parse(fs.readFileSync(wlPath(), 'utf8'));
    let lists = null;
    if (Array.isArray(j.lists)) lists = j.lists;
    else if (j.rolls && j.n) {
      const src = (j.src || []).filter(Boolean);
      lists = src.length ? src.map((u, i) => ({ id: 'm' + i, url: u, title: '', desc: '', n: 0, at: 0, rolls: i === 0 && src.length === 1 ? j.rolls : {} }))
        : [{ id: 'm0', url: '', title: 'Pasted wish list', desc: '', n: j.n, at: j.at || 0, rolls: j.rolls }];
    }
    if (lists) { wlWrite(lists, true); return lists.slice(); }
  } catch (e) {   }
  return [];
}
let wlQ = Promise.resolve();
function wlWrite(lists, dropOld) {
  WLC = lists.slice(); WLP = null; WLJ = null;
  const data = JSON.stringify(wlPack(lists));
  wlQ = wlQ.then(() => new Promise((res) => zlib.gzip(data, { level: 6 }, async (er, buf) => {
    if (!er) {
      try {
        const tmp = wlPath2() + '.tmp'; await fs.promises.writeFile(tmp, buf); await fs.promises.rename(tmp, wlPath2());
        if (dropOld) await fs.promises.unlink(wlPath()).catch(() => {});
      } catch (e) { console.error('wish list save', e && e.message); }
    }
    res();
  })));
}
function wlPub(lists) {
  const rolls = {}, notes = [], ix = new Map(); let n = 0;
  const ni = (s) => { s = s || ''; let i = ix.get(s); if (i === undefined) { i = notes.length; notes.push(s); ix.set(s, i); } return i; };
  const ppc = (l) => { const m = String(l.desc || '').match(/PPC\s*=\s*(\d)/i) || String(l.url || '').match(/_PPC(\d)\b/i); return m ? +m[1] : 0; };
  for (const l of lists) { const q = ppc(l); for (const k in l.rolls || {}) { const dst = (rolls[k] = rolls[k] || []); for (const r of l.rolls[k]) dst.push(q ? [r[0].join(','), ni(r[1]), r[2], r[3], q] : [r[0].join(','), ni(r[1]), r[2], r[3]]); n += l.rolls[k].length; } }
  return { n, rolls, notes, lists: lists.map(({ rolls: _r, ...meta }) => meta) };
}
async function wlRefreshOne(l) {
  try {
    const o = parseWL(await wlDownload(l.url));
    if (!o.n) throw new Error('No wish list rolls found. A wish list file has lines that start with dimwishlist:');
    Object.assign(l, { title: o.title || l.title || '', desc: o.desc || l.desc || '', n: o.n, rolls: o.rolls, at: Date.now(), err: '' });
  } catch (e) { l.err = String((e && e.message) || e).slice(0, 200); }
}
const wlId = () => 'w' + crypto.randomBytes(5).toString('hex');
let WLBG = null;
H('wl:get', async (e, v) => {
  const lists = wlRead();
  const stale = lists.filter((l) => l.url && Date.now() - (l.at || 0) > 6 * 3600 * 1000);
  if (stale.length && !WLBG) {
    WLBG = Promise.race([Promise.all(stale.map(wlRefreshOne)), new Promise((_, rj) => setTimeout(() => rj(new Error('slow')), 20000))])
      .then(() => wlWrite(lists), () => {   }).finally(() => { WLBG = null; });
  }
  if (v && v.wait && WLBG) await WLBG;
  if (!WLC) await wlWarm();
  if (!WLP && WLJ && !WLJ.lists.some((l) => l.id !== 'mine' && !l.url && (l.n || 0) <= WL_SMALL && !l.err)) WLP = wlPubPacked(WLJ);
  if (!WLP) { const L = wlRead(); if (wlFoldSmall(L)) { wlWrite(L); wlTouch(); } WLP = wlPub(L); }
  return { ...WLP, bg: WLBG ? 1 : 0 };
});
H('wl:set', async (e, v) => {
  OBJ(v); const url = v.url === undefined ? '' : TXT(v.url, 5000), text = v.text === undefined ? '' : TXT(v.text, 26e6), name = v.name === undefined ? '' : TXT(v.name, 200);
  const splitUrls = (s) => String(s || '').split(/\s+/).filter((x) => /^https?:\/\//i.test(x));
  const raw = String(text || '').trim();
  let urls = splitUrls(url), t = '';
  if (raw) { const u = splitUrls(raw); if (u.length && u.length === raw.split(/\s+/).filter(Boolean).length) urls = urls.concat(u); else t = raw; }
  if (!urls.length && !t) throw new Error('Enter a link or paste the wish list text.');
  if (t.length > WL_MAX) throw new Error('That text is too big to be a wish list.');
  let lists = wlRead(); const errs = []; let added = 0;
  const got = await Promise.all([...new Set(urls)].slice(0, 10).map(async (u) => { const l = { id: wlId(), url: u, title: '', desc: '', n: 0, at: 0, rolls: {} }; await wlRefreshOne(l); return l; }));
  for (const l of got) {
    if (l.err) { errs.push(l.url + ' - ' + l.err); continue; }
    lists = lists.filter((x) => x.url !== l.url); lists.push(l); added++;
  }
  if (t) {
    const o = parseWL(t);
    if (!o.n) errs.push('The pasted text has no wish list rolls (lines starting with dimwishlist:).');
    else if (o.n <= WL_SMALL) { wlIntoMine(lists, o.rolls); added++; }
    else { lists.push({ id: wlId(), url: '', title: String(name || o.title || 'Pasted wish list').slice(0, 120), desc: o.desc, n: o.n, at: Date.now(), rolls: o.rolls }); added++; }
  }
  if (!added) throw new Error(errs.join(' ') || 'Nothing was added.');
  if (lists.length > 20) lists = lists.slice(-20);
  wlWrite(lists); wlTouch();
  const pub = wlPub(lists); if (errs.length) pub.warn = errs.join(' ');
  return pub;
});
H('wl:remove', (e, v) => { const id = TXT(OBJ(v).id, 20); const lists = wlRead().filter((l) => l.id !== id); wlWrite(lists); wlTouch(); return wlPub(lists); });
H('wl:refresh', async () => { const lists = wlRead(); await Promise.all(lists.filter((l) => l.url).map(wlRefreshOne)); wlWrite(lists); return wlPub(lists); });
H('wl:clear', async () => { WLC = null; WLP = null; WLJ = null; wlTouch(); wlQ = wlQ.then(() => Promise.all([wlPath(), wlPath2()].map((f) => fs.promises.unlink(f).catch(() => {})))); await wlQ; return true; });

const mineOf = (lists) => { let l = lists.find((x) => x.id === 'mine'); if (!l) { l = { id: 'mine', url: '', title: 'My wish list', desc: 'Rolls you picked in the item popup', n: 0, at: Date.now(), rolls: {} }; lists.push(l); } return l; };
const WL_SMALL = 10;
function wlIntoMine(lists, rolls) {
  const l = mineOf(lists);
  for (const h in rolls || {}) { const dst = (l.rolls[h] = l.rolls[h] || []); for (const r of rolls[h]) { const k = r[0].slice().sort().join(','); if (!dst.some((x) => x[0].slice().sort().join(',') === k && !!x[2] === !!r[2])) dst.push(r); } }
  mineCount(l);
}
function wlFoldSmall(lists) {
  const small = lists.filter((l) => l.id !== 'mine' && !l.url && (l.n || 0) <= WL_SMALL && !l.err);
  if (!small.length) return false;
  for (const l of small) wlIntoMine(lists, l.rolls);
  for (const l of small) lists.splice(lists.indexOf(l), 1);
  return true;
}
const mineCount = (l) => { l.n = Object.values(l.rolls).reduce((a, r) => a + r.length, 0); l.at = Date.now(); };
function wlPut(l, v) {
  OBJ(v); const h = HASH(v.h); if (!h) throw bad();
  const perks = ARR(v.perks, 12).map(HASH).filter((x) => x > 0);
  const note = v.note === undefined ? '' : TXT(v.note, 200), tags = v.tags === undefined ? '' : TXT(v.tags, 40), name = v.name === undefined ? '' : TXT(v.name, 80);
  if (tags && !/^[a-z,]*$/.test(tags)) throw bad();
  if (!perks.length) throw new Error('Pick at least one perk first.');
  const arr = (l.rolls[h] = l.rolls[h] || []);
  const key = perks.slice().sort().join(',');
  const i = arr.findIndex((r) => r[0].slice().sort().join(',') === key && !!r[2] === !!v.trash);
  const roll = [perks, note.replace(/[\r\n#|]/g, ' '), v.trash ? 1 : 0, tags, name];
  if (i >= 0) arr[i] = roll; else arr.push(roll);
}
H('wl:addRoll', (e, v) => {
  const lists = wlRead(), l = mineOf(lists);
  wlPut(l, v);
  mineCount(l); wlWrite(lists); wlTouch(); return wlPub(lists);
});
H('wl:addRolls', async (e, v) => {
  OBJ(v); const rs = ARR(v.rolls, 1024);
  if (!rs.length) throw new Error('Pick at least one perk first.');
  const lists = wlRead(), l = mineOf(lists);
  for (const r of rs) wlPut(l, r);
  mineCount(l); wlWrite(lists); wlTouch();
  await wlQ;
  return { n: rs.length };
});
H('wl:delRoll', (e, v) => {
  OBJ(v); const h = HASH(v.h), i = INT(v.i, 0, 10000);
  const lists = wlRead(), l = mineOf(lists);
  if (l.rolls[h]) { l.rolls[h].splice(i, 1); if (!l.rolls[h].length) delete l.rolls[h]; }
  mineCount(l); wlWrite(lists); wlTouch(); return wlPub(lists);
});
const wlSyncPath = () => path.join(app.getPath('userData'), 'wlsync.json');
const wlSS = () => { try { const o = JSON.parse(fs.readFileSync(wlSyncPath(), 'utf8')); return { t: Number(o.t) || 0, s: o.s ? 1 : 0, k: Array.isArray(o.k) ? o.k.filter((x) => typeof x === 'string') : [] }; } catch (e) { return { t: 0, s: 0, k: [] }; } };
const wlT = () => wlSS().t;
const wlSave = (o) => { try { fs.writeFileSync(wlSyncPath(), JSON.stringify(o)); } catch (e) {   } };
const wlSetT = (t, s) => { const o = wlSS(); wlSave({ ...o, t, s: s === undefined ? o.s : s }); };
function wlTouch() { wlSetT(Date.now()); }
const WLS_MAX = 600000;
const packRolls = (rolls) => { const o = {}; for (const k in rolls || {}) o[k] = rolls[k].map((r) => [r[0].join(','), r[1] || '', r[2] ? 1 : 0, r[3] || '', r[4] || '']); return o; };
function unpackRolls(o, cap) {
  const out = {}; let n = 0;
  if (!o || typeof o !== 'object') return { rolls: out, n };
  for (const k of Object.keys(o).slice(0, 20000)) {
    if (k !== '*' && !/^\d{1,10}$/.test(k)) continue;
    const arr = Array.isArray(o[k]) ? o[k].slice(0, 200) : [];
    for (const r of arr) {
      if (!Array.isArray(r) || n >= cap) continue;
      const pk = String(r[0] || '').split(',').map(Number).filter((x) => Number.isInteger(x) && x > 0 && x <= 4294967295).slice(0, 12);
      (out[k] = out[k] || []).push([pk, String(r[1] || '').slice(0, 200), r[2] ? 1 : 0, /^[a-z,]{0,40}$/.test(String(r[3] || '')) ? String(r[3] || '') : '', String(r[4] || '').slice(0, 80)]); n++;
    }
  }
  return { rolls: out, n };
}
H('wl:syncGet', async () => {
  await wlWarm(); const PK = WLC ? null : WLJ, own = PK && new Map(wlUnpack({ ...PK, lists: PK.lists.filter((l) => l.id === 'mine' || !l.url) }).map((l) => [l.id, l]));
  const lists = PK ? PK.lists.map((l) => own.get(l.id) || l) : wlRead();
  let t = wlT(); if (!t && lists.length) t = 1;
  const doc = { links: [], pasted: [], mine: null, left: 0 };
  for (const l of lists) {
    if (l.id === 'mine') doc.mine = packRolls(l.rolls);
    else if (l.url) doc.links.push({ id: l.id, url: l.url });
    else doc.pasted.push({ id: l.id, title: l.title || '', desc: l.desc || '', rolls: packRolls(l.rolls) });
  }
  const size = () => JSON.stringify(doc).length;
  const left = [];
  while (doc.pasted.length && size() > WLS_MAX) { let bi = 0; doc.pasted.forEach((x, i) => { if (JSON.stringify(x).length > JSON.stringify(doc.pasted[bi]).length) bi = i; }); left.push(doc.pasted[bi].id); doc.pasted.splice(bi, 1); doc.left++; }
  if (size() > WLS_MAX) { doc.mine = null; doc.left++; }
  const ss = wlSS(); if (JSON.stringify(ss.k) !== JSON.stringify(left)) wlSave({ ...ss, k: left });
  return { t, doc: JSON.stringify(doc), synced: ss.s };
});
H('wl:syncApply', async (e, v) => {
  OBJ(v); const t = Number(v.t) || 0, merge = !!v.merge; let d;
  try { d = JSON.parse(TXT(v.doc, 900000)); } catch (er) { throw bad(); }
  if (!d || typeof d !== 'object') throw bad();
  const okId = (x) => typeof x === 'string' && /^[\w-]{1,20}$/.test(x);
  const links = (Array.isArray(d.links) ? d.links : []).filter((x) => x && okId(x.id) && typeof x.url === 'string' && /^https:\/\//i.test(x.url) && x.url.length < 2000).slice(0, 20);
  const pasted = (Array.isArray(d.pasted) ? d.pasted : []).filter((x) => x && okId(x.id) && x.id !== 'mine').slice(0, 20);
  let lists = wlRead(); const old = lists.slice(); let changed = 0; const kLeft = wlSS().k;
  const keep = merge ? old : old.filter((l) => (l.id === 'mine') || (l.url ? links.some((x) => x.url === l.url) : pasted.some((x) => x.id === l.id) || (!l.url && kLeft.includes(l.id))));
  if (keep.length !== old.length) changed++;
  lists = keep;
  for (const x of links) {
    if (lists.some((l) => l.url === x.url)) continue;
    const l = { id: x.id, url: x.url, title: '', desc: '', n: 0, at: 0, rolls: {} };
    await wlRefreshOne(l); if (l.err && !l.n) { l.at = 0; } lists.push(l); changed++;
  }
  for (const x of pasted) {
    if (lists.some((l) => l.id === x.id)) continue;
    const u = unpackRolls(x.rolls, 400000); if (!u.n) continue;
    lists.push({ id: x.id, url: '', title: String(x.title || 'Pasted wish list').slice(0, 120), desc: String(x.desc || '').slice(0, 300), n: u.n, at: Date.now(), rolls: u.rolls }); changed++;
  }
  if (d.mine && typeof d.mine === 'object') {
    const u = unpackRolls(d.mine, 20000), l = mineOf(lists), before = JSON.stringify(l.rolls);
    if (merge) { for (const k in u.rolls) { const arr = (l.rolls[k] = l.rolls[k] || []); for (const r of u.rolls[k]) { const key = r[0].slice().sort().join(',') + '|' + r[2]; if (!arr.some((q) => q[0].slice().sort().join(',') + '|' + (q[2] ? 1 : 0) === key)) arr.push(r); } } }
    else l.rolls = u.rolls;
    mineCount(l); if (JSON.stringify(l.rolls) !== before) changed++;
    if (!l.n) lists = lists.filter((q) => q !== l);
  }
  if (lists.length > 20) lists = lists.slice(-20);
  if (changed) wlWrite(lists);
  wlSetT(merge ? Date.now() : t, 1);
  return { changed };
});
H('wl:mine', () => { const l = wlRead().find((x) => x.id === 'mine'); return { rolls: l ? l.rolls : {} }; });
H('wl:export', (e, v) => {
  const id = v && v.id ? TXT(v.id, 20) : 'mine', l = wlRead().find((x) => x.id === id);
  if (!l) throw new Error('That list was not found.');
  const out = ['title:' + (l.title || 'Pathfinder wish list'), 'description:' + (l.desc || 'Exported from Pathfinder'), ''];
  for (const k of Object.keys(l.rolls)) for (const r of l.rolls[k]) {
    const item = k === '*' ? -69420 : (r[2] ? -Number(k) : Number(k));
    out.push('dimwishlist:item=' + item + '&perks=' + r[0].join(',') + (r[1] || r[3] ? '#notes:' + (r[1] || '') + (r[3] ? '|tags:' + r[3] : '') : ''));
  }
  return out.join('\n') + '\n';
});

let dropWin = null, dropT = 0;
const escH = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function dropCard(list) {
  const { screen } = require('electron');
  const wa = screen.getPrimaryDisplay().workArea, W = 340, Ht = 16 + 70 * list.length;
  const rows = list.map((d) => `<div class="r" style="--c:${d.c}">${d.i ? `<img src="https://www.bungie.net${escH(d.i)}">` : ''}<div><small>New drop</small><b>${escH(d.n)}</b><span>${escH(d.s)}</span></div></div>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent;overflow:hidden;font-family:'Segoe UI',system-ui,sans-serif}body{padding:8px}
.r{display:flex;gap:10px;align-items:center;height:54px;margin-bottom:8px;padding:4px 12px 4px 8px;background:rgba(14,17,22,.94);border:1px solid #2f3540;border-left:4px solid var(--c);border-radius:6px;box-sizing:border-box}
img{width:44px;height:44px;border-radius:3px;flex:none}div div{min-width:0}small{display:block;font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#8b93a0}
b{display:block;color:#fff;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}span{display:block;color:var(--c);font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style><body>${rows}`;
  if (dropWin && !dropWin.isDestroyed()) dropWin.destroy();
  dropWin = new BrowserWindow({ width: W, height: Ht, x: wa.x + wa.width - W - 16, y: wa.y + wa.height - Ht - 16, frame: false, transparent: true, resizable: false, movable: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, show: false, hasShadow: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false } });
  const w = dropWin;
  w.setAlwaysOnTop(true, 'screen-saver'); w.setIgnoreMouseEvents(true);
  w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)).then(() => { if (!w.isDestroyed()) w.showInactive(); }).catch(() => {});
  clearTimeout(dropT); dropT = setTimeout(() => { if (!w.isDestroyed()) w.destroy(); if (dropWin === w) dropWin = null; }, 9000);
}
H('drop:show', (e, v) => {
  OBJ(v);
  const list = ARR(v.items, 4).map((d) => { OBJ(d); return { n: TXT(d.n, 80), s: TXT(d.s || '', 140), c: typeof d.c === 'string' && /^#[0-9a-fA-F]{6}$/.test(d.c) ? d.c : '#e8b84a', i: typeof d.i === 'string' && /^\/common\/[\w./-]{1,200}$/.test(d.i) ? d.i : '' }; });
  if (!list.length) return false;
  let shown = false;
  if (v.over !== false) { try { dropCard(list); shown = true; } catch (er) {   } }
  try { if (Notification.isSupported()) new Notification({ title: list.length === 1 ? 'New drop: ' + list[0].n : list.length + ' new drops', body: list.map((d) => (list.length === 1 ? '' : d.n + ': ') + d.s).join('\n').slice(0, 240), silent: shown }).show(); } catch (er) {   }
  return shown;
});

let OV = { on: false }, ovKeyNow = '', ovT = 0, ovPanelData = null, PEEK = null;
const ovW = { mini: null, panel: null }, ovQ = { mini: [], panel: [] }, ovKill = { mini: 0, panel: 0 };
async function peek(max) {
  const me = svMid();
  if (!PEEK || PEEK.mid !== me || Date.now() - PEEK.at > max) {
    const o = { at: Date.now(), mid: me };
    o.p = (async () => {
      const m = await memb(), pr = await api(`/Destiny2/${m.membershipType}/Profile/${m.membershipId}/?components=102,201,205,1000${OV.on ? ',204' : ''}`);
      const tr = pr.profileTransitoryData && pr.profileTransitoryData.data, r = { mid: String(m.membershipId), play: tr ? 1 : 0, sig: vaultSig(pr), act: null };
      if (OV.on && tr) {
        const ad = (pr.characterActivities && pr.characterActivities.data) || {};
        const a = Object.values(ad).filter((x) => x && x.currentActivityHash).sort((x, y) => String(y.dateActivityStarted).localeCompare(String(x.dateActivityStarted)))[0];
        if (a) { const f = await actInfo(a.currentActivityHash); r.act = { h: a.currentActivityHash, n: String(f.n || '').slice(0, 100), tn: String(f.tn || '').slice(0, 60), t: Date.parse(a.dateActivityStarted) || 0 }; }
      }
      return r;
    })();
    PEEK = o; o.p.catch(() => { if (PEEK === o) PEEK = null; });
  }
  const at = PEEK.at, r = await PEEK.p;
  return { play: r.play, act: r.act, same: !!(VSIG && VSIG.mid === r.mid && (VSIG.s === r.sig || VSIG.at > at)) };
}
async function ovTick() {
  clearTimeout(ovT); ovT = 0; if (WEB || !OV.on) return;
  let play = 0;
  try { if (svMid() && win && !win.isDestroyed()) { const k = await peek(8000); play = k.play; if (win && !win.isDestroyed()) win.webContents.send('ov:now', k); } } catch (e) {   }
  clearTimeout(ovT); if (OV.on) ovT = setTimeout(ovTick, play ? 10000 : 60000);
}
const ovPin = () => (ovW.panel && !ovW.panel.isDestroyed() && ovW.panel.isVisible() ? (OV.pin && !ovW.panel.isFocused() ? 1 : 0) : 2);
const ovDisp = () => { const { screen } = require('electron'); return (OV.disp && screen.getAllDisplays().find((d) => String(d.id) === OV.disp)) || screen.getPrimaryDisplay(); };
const ovArea = () => ovDisp().workArea;
const OVM = 16;
const ovCorner = (kind) => (kind === 'mini' && OV.mcorner) || OV.corner;
const ovSize = (kind) => (kind === 'mini' ? { w: OV.mw || 372 * OV.mscale / 100, h: 40 } : { w: OV.pw || 460 * OV.scale / 100, h: OV.ph || Math.min(780 * OV.scale / 100, ovArea().height - OVM * 2) });
const ovAt = (c, a, w, h) => ({ width: w, height: h, x: c[1] === 'r' ? a.x + a.width - w - OVM : c[1] === 'l' ? a.x + OVM : Math.round(a.x + (a.width - w) / 2), y: c[0] === 'b' ? a.y + a.height - h - OVM : a.y + OVM });
function ovRect(kind, w, h) {
  const p = kind === 'mini' ? OV.mpos : OV.ppos, a = ovArea();
  if (p) {
    const b = ovDisp().bounds; w = Math.min(Math.round(w), b.width); h = Math.max(1, Math.min(Math.round(h), b.height));
    const at = (e, o, from, len, size) => Math.round(Math.max(from, Math.min(from + len - size, e === 'c' ? from + (len - size) / 2 : e === 'a' ? from + o * len : from + len - size - o * len)));
    return { width: w, height: h, x: at(p.h, p.x, b.x, b.width, w), y: at(p.v, p.y, b.y, b.height, h) };
  }
  w = Math.min(Math.round(w), a.width - OVM * 2); h = Math.max(1, Math.min(Math.round(h), a.height - OVM * 2));
  const c = ovCorner(kind), r = ovAt(c, a, w, h);
  if (kind === 'mini' && !OVED && ovPin() === 1) {
    const q = ovW.panel.getBounds(), hit = (z) => z.x < q.x + q.width && q.x < z.x + z.width && z.y < q.y + q.height && q.y < z.y + z.height;
    if (hit(r)) return ovAt(c[0] + (q.x + q.width / 2 > a.x + a.width / 2 ? 'l' : 'r'), a, w, h);
  }
  return r;
}
function ovPlace(kind, w, h) { const b = ovW[kind]; if (b && !b.isDestroyed()) b.setBounds(ovRect(kind, w, h)); }
let ovDrag = null, OVED = null;
const ovMin = (kind) => (kind === 'mini' ? [240, 1] : [300, 240]);
function ovDragAt() {
  const { screen } = require('electron'), g = ovDrag, w = g && ovW[g.kind]; if (!w || w.isDestroyed()) { ovDrag = null; return; }
  const c = screen.getCursorScreenPoint(), dx = c.x - g.c.x, dy = c.y - g.c.y; if (!g.on && Math.abs(dx) + Math.abs(dy) < 4) return; g.on = 1;
  let { x, y, width, height } = g.b; const near = (v, l) => { const q = l.find((t) => Math.abs(t - v) < 12); return q === undefined ? v : Math.round(q); };
  if (g.k === 'move') {
    const d = screen.getDisplayNearestPoint(c), b = d.bounds, a = d.workArea;
    x = near(x + dx, [a.x + OVM, a.x + a.width - width - OVM, b.x + (b.width - width) / 2]); y = near(y + dy, [a.y + OVM, a.y + a.height - height - OVM, b.y + (b.height - height) / 2]);
    x = Math.max(b.x, Math.min(b.x + b.width - width, x)); y = Math.max(b.y, Math.min(b.y + b.height - height, y));
  } else {
    const b = screen.getDisplayMatching(g.b).bounds, [mw, mh] = ovMin(g.kind), R = x + width, B = y + height;
    if (/e/.test(g.k)) width = Math.max(mw, Math.min(b.x + b.width - x, width + dx));
    if (/w/.test(g.k)) { x = Math.min(R - mw, Math.max(b.x, x + dx)); width = R - x; }
    if (/s/.test(g.k)) height = Math.max(mh, Math.min(b.y + b.height - y, height + dy));
    if (/n/.test(g.k)) { y = Math.min(B - mh, Math.max(b.y, y + dy)); height = B - y; }
  }
  g.r = { x, y, width, height }; w.setBounds(g.r);
}
function ovDragEnd() {
  const g = ovDrag; ovDrag = null; if (!g || !g.on || !g.r) return;
  const { screen } = require('electron'), r = g.r, d = screen.getDisplayMatching(r), b = d.bounds, a = d.workArea, same = (p, q) => Math.abs(p - q) <= 3;
  const m = { a: 'pos', k: g.kind, disp: d.id === screen.getPrimaryDisplay().id ? '' : String(d.id), pos: null, corner: '' };
  m.corner = ['tr', 'tl', 'br', 'bl', 'tc', 'bc'].find((c) => { const q = ovAt(c, a, r.width, r.height); return same(q.x, r.x) && same(q.y, r.y); }) || '';
  if (!m.corner) {
    const ax = (from, len, size, v) => { const l = v - from, q = from + len - v - size; return Math.abs(l - q) <= 3 ? ['c', 0] : l < q ? ['a', l / len] : ['z', q / len]; };
    const [h, x] = ax(b.x, b.width, r.width, r.x), [v, y] = ax(b.y, b.height, r.height, r.y); m.pos = { h, x, v, y };
  }
  if (g.k !== 'move') { if (/[ew]/.test(g.k)) m.w = r.width; if (/[ns]/.test(g.k)) m.h = r.height; }
  ovPage(m);
}
function ovArrangeEnd(back) { if (!OVED) return; const b = OVED.back; OVED = null; ovDrag = null; ovClose('mini', true); ovPage({ a: 'arranged' }); if (back && b) ovToggle(); }
function ovSoft() { const w = ovW.panel; if (!w || w.isDestroyed()) return; const away = OV.pin && !w.isFocused(); w.setIgnoreMouseEvents(!!(away && OV.thru)); ovSend('panel', { t: 'away', on: away ? (OV.thru ? 2 : 1) : 0 }); }
function ovMake(kind) {
  clearTimeout(ovKill[kind]);
  const old = ovW[kind]; if (old && !old.isDestroyed()) return old;
  const mini = kind === 'mini', z = ovSize(kind);
  const w = new BrowserWindow({ width: Math.round(z.w), height: Math.round(z.h), frame: false, transparent: true, resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false, focusable: !mini || !!OVED, skipTaskbar: true, alwaysOnTop: true, show: false, hasShadow: false, title: 'Pathfinder overlay', webPreferences: { preload: path.join(__dirname, 'app', 'ovl-preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' } });
  ovW[kind] = w; w.ovReady = false; ovQ[kind] = [];
  w.setAlwaysOnTop(true, 'screen-saver'); if (mini && !OVED) w.setIgnoreMouseEvents(true);
  w.webContents.on('will-navigate', (ev) => ev.preventDefault()); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  if (!mini) { w.on('blur', () => { if (!OV.pin) ovClose('panel'); else ovSoft(); }); w.on('focus', ovSoft); }
  w.on('closed', () => { if (ovW[kind] === w) { ovW[kind] = null; ovQ[kind] = []; if (mini && OVED) ovArrangeEnd(false); } });
  w.webContents.once('did-finish-load', () => { if (w.isDestroyed()) return; w.ovReady = true; ovQ[kind].splice(0).forEach((m) => w.webContents.send('ov:d', m)); });
  w.loadFile(path.join(__dirname, 'app', 'ovl.html'), { query: { k: kind } }).catch(() => {});
  return w;
}
const ovSend = (kind, m) => { const w = ovW[kind]; if (!w || w.isDestroyed()) return; if (w.ovReady) w.webContents.send('ov:d', m); else ovQ[kind].push(m); };
const ovPage = (m) => { if (win && !win.isDestroyed()) win.webContents.send('ov:ui', m); };
function ovClose(kind, now) {
  const w = ovW[kind]; if (!w || w.isDestroyed()) return;
  clearTimeout(ovKill[kind]); if (ovDrag && ovDrag.kind === kind) ovDrag = null;
  if (w.isVisible()) w.hide();
  if (kind === 'panel') ovPage({ a: 'closed' });
  if (now) w.destroy(); else ovKill[kind] = setTimeout(() => { if (!w.isDestroyed() && !w.isVisible()) w.destroy(); }, kind === 'panel' ? 120000 : 20000);
}
function ovToggle() {
  if (!OV.on || !win || win.isDestroyed()) return;
  const o = ovW.panel; if (o && !o.isDestroyed() && o.isVisible()) { if (OV.pin && OV.thru && !o.isFocused()) { o.setIgnoreMouseEvents(false); o.focus(); } else ovClose('panel'); return; }
  if (OVED) { ovArrangeEnd(false); return; }
  const w = ovMake('panel'), z = ovSize('panel');
  ovPlace('panel', z.w, z.h);
  if (ovPanelData) ovSend('panel', ovPanelData);
  w.setIgnoreMouseEvents(false); w.show(); w.focus(); ovSend('panel', { t: 'away', on: 0 }); ovPage({ a: 'open' }); ovTick();
}
function ovKeys(k) {
  const { globalShortcut } = require('electron');
  if (k === ovKeyNow) return true;
  if (ovKeyNow) { try { globalShortcut.unregister(ovKeyNow); } catch (e) {   } ovKeyNow = ''; }
  if (!k) return true;
  try { if (globalShortcut.register(k, ovToggle)) { ovKeyNow = k; return true; } } catch (e) {   }
  return false;
}
function ovQuit() { OV.on = false; OVED = null; ovDrag = null; clearTimeout(ovT); ovT = 0; ovKeys(''); ovClose('mini', true); ovClose('panel', true); }
H('ov:cfg', (e, v) => {
  OBJ(v); if (WEB) return { ok: false };
  const was = OV.on, sig = (k) => JSON.stringify([OV.disp, ...k.map((q) => OV[q])]), PK = ['scale', 'corner', 'ppos', 'pw', 'ph'], MK = ['mscale', 'corner', 'mcorner', 'mpos', 'mw'], ps = sig(PK), ms = sig(MK);
  const CN = ['tr', 'tl', 'br', 'bl', 'tc', 'bc'], num = (n, lo, hi) => (n ? Math.round(Math.max(lo, Math.min(hi, Number(n) || 0))) : 0);
  const pos = (p) => (p && typeof p === 'object' && ['a', 'z', 'c'].includes(p.h) && ['a', 'z', 'c'].includes(p.v) ? { h: p.h, v: p.v, x: Math.max(0, Math.min(1, Number(p.x) || 0)), y: Math.max(0, Math.min(1, Number(p.y) || 0)) } : null);
  OV = { on: !!v.on, pin: !!v.pin, thru: !!v.thru, lock: !!v.lock, corner: CN.includes(v.corner) ? v.corner : 'tr', mcorner: CN.includes(v.mcorner) ? v.mcorner : '', scale: INT(v.scale, 70, 160), mscale: INT(v.mscale || v.scale, 70, 160), disp: TXT(v.disp || '', 40), ppos: pos(v.ppos), mpos: pos(v.mpos), pw: num(v.pw, 300, 4000), ph: num(v.ph, 240, 4000), mw: num(v.mw, 240, 2000) };
  const key = TXT(v.key || '', 40), { screen } = require('electron');
  const good = !key || /^((Control|Alt|Shift|Super)\+)*([A-Z0-9]|F([1-9]|1\d|2[0-4])|Insert|Home|End|PageUp|PageDown|Delete|Backspace|Tab|Space|Up|Down|Left|Right|num[0-9]|[`\-=[\]\\;',./])$/.test(key);
  if (!OV.on) { ovQuit(); PEEK = null; }
  const keyOk = !OV.on || v.hold ? (ovKeys(''), true) : good && ovKeys(key);
  if (OV.on && ms !== sig(MK) && ovW.mini && !ovW.mini.isDestroyed()) { if (OVED) { ovPlace('mini', ovSize('mini').w, ovW.mini.getBounds().height); ovSend('mini', { t: 'scale', scale: OV.mscale }); } else ovClose('mini', true); }
  if (OV.on && ps !== sig(PK) && ovW.panel && !ovW.panel.isDestroyed()) { const z = ovSize('panel'); ovPlace('panel', z.w, z.h); }
  if (OV.on && ovW.panel && !ovW.panel.isDestroyed() && ovW.panel.isVisible()) ovSoft();
  if (OV.on && !was) { PEEK = null; ovTick(); }
  const pid = screen.getPrimaryDisplay().id;
  return { ok: true, keyOk, displays: screen.getAllDisplays().map((d, i) => ({ id: String(d.id), n: 'Screen ' + (i + 1) + ' (' + d.size.width + ' x ' + d.size.height + (d.id === pid ? ', main' : '') + ')' })) };
});
const ovJson = (v, max) => { OBJ(v); if (JSON.stringify(v).length > max) throw new Error('Too much for the overlay.'); return v; };
H('ov:mini', (e, v) => {
  ovJson(v, 120000); if (!OV.on || OVED) return false;
  const go = () => { ovMake('mini'); ovSend('mini', { ...v, scale: OV.mscale, corner: OV.mpos ? (OV.mpos.h === 'a' ? 'l' : 'r') : ovCorner('mini') }); return true; };
  if (v.edit) { const back = ovPin() !== 2; ovClose('panel'); ovClose('mini', true); OVED = { back }; return go(); }
  return (!v.force && win.isFocused()) || ovPin() === 0 ? false : go();
});
H('ov:panel', (e, v) => { ovPanelData = { ...ovJson(v, 900000), scale: OV.scale, lock: OV.lock ? 1 : 0 }; if (ovW.panel && !ovW.panel.isDestroyed()) ovSend('panel', ovPanelData); return true; });
H('ov:toggle', () => { ovToggle(); return true; });
ipcMain.on('ov:ev', (e, m) => {
  const kind = ['mini', 'panel'].find((k) => ovW[k] && !ovW[k].isDestroyed() && ovW[k].webContents === e.sender); if (!kind || !m || typeof m !== 'object') return;
  if (m.a === 'size' && kind === 'mini') { const h = Number(m.h) || 0; if (h < 2) { ovClose('mini'); return; } clearTimeout(ovKill.mini); if (ovDrag && ovDrag.kind === 'mini') { ovDrag.b.height = h; return; } ovPlace('mini', ovSize('mini').w, h); if (!ovW.mini.isVisible()) { if (OVED) { ovW.mini.show(); ovW.mini.focus(); } else ovW.mini.showInactive(); } return; }
  if (m.a === 'drag') { if ((kind === 'mini' ? !OVED : OV.lock) || !(kind === 'mini' ? /^(move|e|w)$/ : /^(move|[ns]|[ns]?[ew])$/).test(String(m.k))) return; ovDrag = { kind, k: m.k, b: ovW[kind].getBounds(), c: require('electron').screen.getCursorScreenPoint() }; return; }
  if (m.a === 'dragm') { if (ovDrag && ovDrag.kind === kind) ovDragAt(); return; }
  if (m.a === 'drage') { if (ovDrag && ovDrag.kind === kind) ovDragEnd(); return; }
  if (kind === 'mini') { if (OVED && m.a === 'done') ovArrangeEnd(true); else if (OVED && (m.a === 'msize' || m.a === 'mreset')) ovPage({ a: m.a, v: m.v > 0 ? 1 : -1 }); return; }
  if (m.a === 'close') { ovClose('panel'); return; }
  const s = (x) => (typeof x === 'string' ? x.slice(0, 200) : typeof x === 'number' || typeof x === 'boolean' ? x : undefined);
  if (m.a === 'app') { ovClose('panel'); if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } }
  ovPage({ a: s(m.a), k: s(m.k), v: s(m.v) });
});
H('ov:patterns', async () => {
  const [d, m] = await Promise.all([trdefs(), acct()]), pr = await api(pbase(m) + '?components=900');
  const R = (pr.profileRecords && pr.profileRecords.data && pr.profileRecords.data.records) || {}, out = {};
  for (const h in d.rec) {
    const r = d.rec[h]; if (r.ty !== 'Weapon Pattern') continue;
    const s = R[h]; if (!s) continue;
    const o = (s.objectives || [])[0] || {}, need = o.completionValue || 5, p = Math.min(need, o.progress || 0), ok = !(s.state & 4) || p >= need ? 1 : 0;
    if (!out[r.n] || ok > out[r.n][3] || p > out[r.n][0]) out[r.n] = [ok ? need : p, need, r.i || '', ok];
  }
  return out;
});

let MUS = null, muWin = null;
const MU_HTML = `<!doctype html><meta charset="utf-8"><title>Pathfinder music</title><style>
:root{--acc:#c06bff;--pg:linear-gradient(90deg,#7b4dff 0%,#c06bff 20%,#ffb23e 40%,#ff6a2b 55%,#3a7bff 78%,#5cd6f5 100%)}
html,body{margin:0;height:100%;background:#121418;color:#fff;font-family:'Segoe UI',system-ui,sans-serif;overflow:hidden;user-select:none}
body{position:relative;isolation:isolate;box-sizing:border-box;border:1px solid #2b2f37;-webkit-app-region:drag}
button,.sl,.p,.vs,[data-a]{-webkit-app-region:no-drag}[data-a=show]{cursor:pointer}b[data-a=show]:hover,small[data-a=show]:hover{text-decoration:underline}.ar[data-a=show]:hover{filter:brightness(1.12)}.mt{display:flex;flex-direction:column;align-items:flex-start}.mt b,.mt small{max-width:100%}
button{all:unset;-webkit-app-region:no-drag;box-sizing:border-box;flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;color:#b3b9c2;cursor:pointer;position:relative}
button:hover{color:#fff}button:active{transform:scale(.94)}button svg{width:16px;height:16px}
button.on{color:var(--acc)}button.on::after{content:'';position:absolute;bottom:2px;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:currentColor}
button.hf.on{color:#ff5e8a}button.hf.on::after{display:none}
button.rp1 b{position:absolute;top:5px;right:5px;font:700 8px/1 'Segoe UI',sans-serif;background:#121418;border-radius:3px;padding:0 1px}
button.pp{width:36px;height:36px;color:#111;background:linear-gradient(#fff,#fff) padding-box,conic-gradient(from 225deg,#7b4dff 0deg,#c06bff 60deg,#ffb23e 100deg,#ff6a2b 165deg,#3a7bff 230deg,#5cd6f5 300deg,#7b4dff 360deg) border-box;border:2px solid transparent;box-shadow:0 0 14px -4px rgba(123,77,255,.6),0 0 18px -8px rgba(255,138,43,.55)}
button.pp:hover{transform:scale(1.06);color:#111}button.pp svg{width:18px;height:18px}
.g{flex:none;width:16px;align-self:stretch;display:grid;place-items:center;color:#5f6670;cursor:grab}.g svg{width:14px;height:14px}
.ar{flex:none;aspect-ratio:1;border-radius:6px;overflow:hidden;background:linear-gradient(135deg,hsl(var(--h,210),55%,38%),hsl(calc(var(--h,210) + 50),60%,22%))}
.ar img{width:100%;height:100%;object-fit:cover;display:block}
.mt{min-width:0}.mt b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt small{display:block;font-size:12px;color:#9aa1ab;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctl{display:flex;align-items:center;gap:4px}
.vol{display:flex;align-items:center;gap:2px}
.vs{position:relative;width:90px;height:16px;cursor:pointer;display:flex;align-items:center}
.vs::before{content:'';position:absolute;left:0;right:0;height:4px;border-radius:2px;background:rgba(255,255,255,.18)}
.vs i{position:absolute;left:0;height:4px;border-radius:2px;width:0;background:var(--pg);background-size:var(--vw,90px) 100%}.vs:hover i,.vs.on i{filter:brightness(1.15)}
.vs u{position:absolute;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;opacity:0;box-shadow:0 1px 4px rgba(0,0,0,.5)}.vs:hover u,.vs.on u{opacity:1}
.sl{display:flex;align-items:center;gap:8px;font-size:11px;color:#9aa1ab;font-variant-numeric:tabular-nums}.sl span{flex:none;min-width:32px}.sl span:first-child{text-align:right}
.p{position:relative;flex:1;height:16px;cursor:pointer;display:flex;align-items:center}
.p::before{content:'';position:absolute;left:0;right:0;height:4px;border-radius:2px;background:rgba(255,255,255,.18)}
.p i{position:absolute;left:0;height:4px;border-radius:2px;width:0;background:var(--pg);background-size:var(--pw,300px) 100%}
.p u{position:absolute;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;opacity:0;box-shadow:0 1px 4px rgba(0,0,0,.5)}.p:hover u,.p.on u{opacity:1}
.tip{position:absolute;bottom:100%;margin-bottom:4px;transform:translateX(-50%);background:#000;color:#fff;font-size:11px;padding:2px 6px;border-radius:4px;pointer-events:none;display:none;white-space:nowrap}
/* bar: one row (the default small size) */
body.bar{display:flex;align-items:center;gap:8px;padding:6px 8px 10px 2px}
body.bar .ar{height:calc(100vh - 18px)}body.bar .mt{flex:1}body.bar .top,body.bar .bot{display:contents}
body.bar .sl{position:absolute;left:8px;right:8px;bottom:0;height:10px}body.bar .sl span{display:none}
body.bar .p{height:10px}body.bar .p::before,body.bar .p i{height:2px}body.bar .p:hover::before,body.bar .p:hover i,body.bar .p.on::before,body.bar .p.on i{height:4px}body.bar .p u{width:10px;height:10px;margin-left:-5px}
body.bar .sp{display:none}body.bar .xl{order:-1;margin-right:-6px}body.bar .ctl{order:5}body.bar .vol{order:6}body.bar .win{order:7;display:flex}
body.bar.w1 .vs{display:none}body.bar.w2 [data-a=sh],body.bar.w2 [data-a=rp]{display:none}body.bar.w3 .vol,body.bar.w3 .hf{display:none}
/* card: art and title on top, then the seek bar, then the controls */
body.card{display:flex;flex-direction:column;padding:10px 12px 8px;gap:6px}
body.card .top{display:flex;align-items:center;gap:10px;min-height:0;flex:1}body.card .ar{height:100%;min-height:40px}body.card .mt{flex:1}
body.card .win{display:flex;align-self:flex-start;margin:-4px -6px 0 0}body.card .xl{align-self:flex-start;margin:-4px -4px 0 -6px}body.card .g{display:none}
body.card .bot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}body.card .bot .sp{grid-column:1}body.card .ctl{grid-column:2}body.card .vol{grid-column:3;justify-self:end}
body.card.w1 .vs{width:60px}body.card.w2 .vs{display:none}
/* art: the cover fills the window, everything sits on top of it */
body.art{display:flex;flex-direction:column;justify-content:flex-end;padding:12px 14px 10px;gap:6px}
body.art .ar{position:absolute;inset:0;border-radius:0;aspect-ratio:auto;z-index:-2;height:auto}
body.art::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.45) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.85) 100%)}
body.art .top{display:flex;align-items:flex-end;gap:8px}body.art .mt{flex:1}body.art .mt b{font-size:18px}body.art .mt small{color:#d5d9df}
body.art .win{position:absolute;top:8px;right:8px;display:flex;gap:2px}body.art .win button,body.art .g,body.art .xl{background:rgba(0,0,0,.45)}body.art .xl{position:absolute;top:8px;left:8px}body.art .g{position:absolute;top:8px;left:44px;width:32px;height:32px;border-radius:50%;color:#c9cdd4}
body.art .sl{color:#d5d9df}body.art .bot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}body.art .bot .sp{grid-column:1}body.art .ctl{grid-column:2}body.art .vol{grid-column:3;justify-self:end}
body.art button:not(.pp){color:#e6e9ee}
body.vp .vol{position:relative}body.vp .vs{display:flex!important;position:absolute;right:50px;top:50%;margin-top:-16px;height:32px;width:110px;border-radius:2px;background:#1c1f25;z-index:5;box-shadow:0 0 0 13px #1c1f25,0 0 0 14px #2b2f37,0 6px 16px 14px rgba(0,0,0,.45)}body.vp .vs u{opacity:1}body.art.w2 .vs{display:none}
</style><body class="bar"><span class="g" title="Drag to move"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg></span>
<div class="top"><button class="xl" data-a="hide" title="Close the mini player"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button><span class="ar" id="c" data-a="show" title="Open in Pathfinder"></span><div class="mt"><b id="n" data-a="show" title="Open in Pathfinder"></b><small id="a" data-a="show" title="Open in Pathfinder"></small></div><button class="hf" data-a="fav" id="hf" title="Save to Favourites"></button><span class="win"><button data-a="restore" title="Open Pathfinder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16"/></svg></button></span></div>
<div class="sl" id="slw"><span id="t0">0:00</span><div class="p" id="sk"><i id="pr"></i><u id="pk"></u><span class="tip" id="tip"></span></div><span id="t1">0:00</span></div>
<div class="bot"><span class="sp"></span><div class="ctl"><button data-a="sh" id="sh" title="Shuffle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg></button><button data-a="prev" title="Back"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 5v14L8 12z"/><path d="M6 5v14" stroke="currentColor" stroke-width="2"/></svg></button><button class="pp" data-a="pp" id="pp" title="Play"></button><button data-a="next" title="Skip"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5v14l10-7z"/><path d="M18 5v14" stroke="currentColor" stroke-width="2"/></svg></button><button data-a="rp" id="rp" title="Repeat"></button></div>
<div class="vol" id="vol"><button data-a="mute" id="mu" title="Mute"></button><div class="vs" id="vs" title="Volume"><i id="vi"></i><u id="vk"></u></div></div></div>
<script>
var I={play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>',pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.6 1.2 4.6 2.6l1 1.3 1-1.3C14 6.2 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>',
heartf:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.6 1.2 4.6 2.6l1 1.3 1-1.3C14 6.2 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>',
rp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
v0:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
v1:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5a4 4 0 0 1 0 5"/></svg>',
v2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5a4 4 0 0 1 0 5M19 7a7.5 7.5 0 0 1 0 10"/></svg>'};
var S=null,at=0,vdrag=false,vloc=-1,lastSkip=0;function $(i){return document.getElementById(i);}
function cmd(a){window.mu.cmd(a);}
function fmt(t){t=Math.max(0,Math.floor(t||0));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s;}
function now(){if(!S)return 0;return Math.min(S.d||0,(S.cur||0)+(S.p?(Date.now()-at)/1000:0));}
function layout(){var w=innerWidth,h=innerHeight,b=document.body,m=h<112?'bar':(h>=260&&w<h*1.5?'art':'card');
var vp=b.classList.contains('vp');b.className=m+(m==='bar'?(w<300?' w1 w2 w3':w<520?' w1 w2':w<620?' w1':''):m==='card'?(w<360?' w2':w<430?' w1':''):(w<360?' w2':''));
if(vp)b.classList.add('vp');var p=$('sk');if(p)p.style.setProperty('--pw',p.getBoundingClientRect().width+'px');var vs=$('vs');if(vs)vs.style.setProperty('--vw',vs.getBoundingClientRect().width+'px');}
addEventListener('resize',layout);
var vpT=0;function vpShow(on){document.body.classList.toggle('vp',on);clearTimeout(vpT);if(on){layout();vpT=setTimeout(function(){if(!vdrag)vpShow(false);},3000);}}
function vsHidden(){return getComputedStyle($('vs')).display==='none';}
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b){if(!e.target.closest('.vs'))vpShow(false);return;}var a=b.dataset.a;
if(a==='mute'&&!document.body.classList.contains('vp')&&vsHidden()){vpShow(true);return;}
if(S){if(a==='pp'){S.cur=now();at=Date.now();S.p=!S.p;}else if(a==='fav')S.f=!S.f;else if(a==='sh')S.sh=!S.sh;else if(a==='rp')S.rp=S.rp==='off'?'all':S.rp==='all'?'one':'off';else if(a==='mute')S.m=!(S.m||S.v===0);paint();}
cmd(a);});
function paint(){if(!S)return;$('pp').innerHTML=S.p?I.pause:I.play;$('pp').title=S.p?'Pause':'Play';
var hf=$('hf');hf.innerHTML=S.f?I.heartf:I.heart;hf.classList.toggle('on',!!S.f);hf.title=S.f?'Remove from Favourites':'Save to Favourites';
var sh=$('sh');sh.classList.toggle('on',!!S.sh);sh.title=S.sh?'Shuffle: on':'Shuffle';
var rp=$('rp');rp.innerHTML=I.rp+(S.rp==='one'?'<b>1</b>':'');rp.classList.toggle('on',S.rp!=='off');rp.classList.toggle('rp1',S.rp==='one');rp.title=S.rp==='all'?'Repeat: all':S.rp==='one'?'Repeat: this song':'Repeat';rp.setAttribute('aria-label',rp.title);sh.setAttribute('aria-label',sh.title);
var v=vloc>=0?vloc:(S.m?0:S.v);$('mu').innerHTML=v<=0?I.v0:v<.5?I.v1:I.v2;$('mu').title=v<=0?'Volume (muted)':'Volume';$('mu').setAttribute('aria-label',$('mu').title);
$('vi').style.width=(v*100)+'%';$('vk').style.left=(v*100)+'%';$('vs').title='Volume '+Math.round(v*100)+'%';tick();}
window.mu.onState(function(s){if(!s)return;var same=S&&S.t===s.t&&S.c===s.c;S=s;at=Date.now();$('n').textContent=s.t;$('a').textContent=s.a;document.title=s.t+' - Pathfinder';
if(!same){var c=$('c');c.style.setProperty('--h',s.h||210);c.innerHTML='';if(s.c){var im=document.createElement('img');im.src=s.c;im.alt='';im.draggable=false;c.appendChild(im);}}
if(!vdrag)vloc=-1;paint();});
function tick(){if(!S)return;var t=sk?sk.f*(S.d||0):now(),f=S.d?t/S.d:0;$('pr').style.width=(f*100)+'%';$('pk').style.left=(f*100)+'%';$('t0').textContent=fmt(t);$('t1').textContent=fmt(S.d);}
setInterval(tick,250);
function frac(el,e){var r=el.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width)));}
function f4(f){return f>=1?'1':f<=0?'0':f.toFixed(4);}
var sk=null;
$('sk').addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();sk={id:e.pointerId,f:frac($('sk'),e)};$('sk').classList.add('on');$('sk').setPointerCapture(e.pointerId);tick();});
$('sk').addEventListener('pointermove',function(e){var f=frac($('sk'),e),tp=$('tip');if(S&&S.d){tp.style.display='block';tp.style.left=(f*100)+'%';tp.textContent=fmt(f*S.d);}if(sk&&sk.id===e.pointerId){sk.f=f;tick();}});
$('sk').addEventListener('pointerleave',function(){if(!sk)$('tip').style.display='none';});
function skEnd(e){if(!sk||sk.id!==e.pointerId)return;var f=sk.f;sk=null;$('sk').classList.remove('on');$('tip').style.display='none';if(S){S.cur=f*(S.d||0);at=Date.now();}tick();cmd('seek:'+f4(f));}
$('sk').addEventListener('pointerup',skEnd);$('sk').addEventListener('pointercancel',skEnd);
function vset(v,send){v=Math.max(0,Math.min(1,v));vloc=v;if(S){S.v=v;S.m=false;}paint();if(send)cmd('vol:'+f4(Math.round(v*100)/100));}
var vt=0;function vsend(v){var n=Date.now();if(n-vt>60){vt=n;vset(v,true);}else vset(v,false);}
$('vs').addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();vdrag=true;$('vs').classList.add('on');$('vs').setPointerCapture(e.pointerId);vsend(frac($('vs'),e));});
$('vs').addEventListener('pointermove',function(e){if(vdrag)vsend(frac($('vs'),e));});
function vEnd(e){if(!vdrag)return;vdrag=false;$('vs').classList.remove('on');vset(frac($('vs'),e),true);if(document.body.classList.contains('vp'))vpShow(true);}
$('vs').addEventListener('pointerup',vEnd);$('vs').addEventListener('pointercancel',vEnd);
$('vol').addEventListener('wheel',function(e){e.preventDefault();if(!S)return;var v=(S.m?0:S.v)+(e.deltaY<0?.05:-.05);vset(v,true);},{passive:false});
document.addEventListener('keydown',function(e){if(!S||e.ctrlKey||e.altKey||e.metaKey)return;var k=e.key;
if(k===' '||k==='k'){e.preventDefault();$('pp').click();}
else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();if(!S.d)return;var t=Math.max(0,Math.min(S.d,now()+(k==='ArrowRight'?5:-5)));S.cur=t;at=Date.now();tick();cmd('seek:'+f4(t/S.d));}
else if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();vset((S.m?0:S.v)+(k==='ArrowUp'?.05:-.05),true);}
else if(k==='m'||k==='M')$('mu').click();else if(k==='l'||k==='L')$('hf').click();else if(k==='s'||k==='S')$('sh').click();else if(k==='r'||k==='R')$('rp').click();
else if(k==='n'||k==='N')cmd('next');else if(k==='p'||k==='P')cmd('prev');});
layout();
<\/script>`;
let muQuit = false;
app.on('before-quit', () => { muQuit = true; if (VCS) { try { fs.writeFileSync(VCS.f, JSON.stringify(VCS.j)); } catch (e) {   } VCS = null; } });
function muFade(w, a, b, ms, done) {
  const t0 = Date.now();
  try { w.setOpacity(a); } catch (e) {   }
  const iv = setInterval(() => {
    if (w.isDestroyed()) { clearInterval(iv); return; }
    const k = Math.min(1, (Date.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    try { w.setOpacity(a + (b - a) * e); } catch (er) {   }
    if (k >= 1) { clearInterval(iv); if (done) done(); }
  }, 16);
}
function muShowMain() {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  if (muWin && !muWin.isDestroyed()) { try { muWin.setSkipTaskbar(true); } catch (e) {   } }
}
function muTell(on) { try { if (win && !win.isDestroyed()) win.webContents.send('mu:popped', !!on); } catch (e) {   } }
function muClose(fade) {
  const w = muWin, was = !!(w && !w.isDestroyed()); muWin = null;
  if (!was) return;
  muTell(false);
  if (fade && w.isVisible()) muFade(w, w.getOpacity(), 0, 130, () => { if (!w.isDestroyed()) w.destroy(); }); else w.destroy();
}
function muOpen() {
  if (WEB || !MUS) return;
  if (muWin && !muWin.isDestroyed()) { muWin.showInactive(); muTell(true); return; }
  const { screen } = require('electron');
  const c = rd(), b = c.muWin && typeof c.muWin === 'object' ? c.muWin : null, wa = screen.getPrimaryDisplay().workArea;
  let W = 420, Ht = 68, x = wa.x + 16, y = wa.y + wa.height - 68 - 16;
  if (b && [b.x, b.y, b.w, b.h].every(Number.isFinite)) {
    const on = screen.getAllDisplays().some((d) => b.x + 40 > d.workArea.x && b.x < d.workArea.x + d.workArea.width - 40 && b.y >= d.workArea.y - 10 && b.y < d.workArea.y + d.workArea.height - 30);
    if (on) { W = Math.max(260, Math.min(900, b.w)); Ht = Math.max(56, Math.min(900, b.h)); x = b.x; y = b.y; }
  }
  muWin = new BrowserWindow({ width: W, height: Ht, x, y, minWidth: 260, minHeight: 56, maxWidth: 900, maxHeight: 900, frame: false, resizable: true, maximizable: false, minimizable: false, fullscreenable: false, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: '#121418', title: 'Pathfinder music', icon: winIcon(), webPreferences: { preload: path.join(__dirname, 'app', 'mini-preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: false } });
  const w = muWin;
  w.setAlwaysOnTop(true, 'screen-saver');
  w.webContents.on('will-navigate', (ev) => ev.preventDefault()); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  const keep = () => { if (w.isDestroyed()) return; const r = w.getBounds(); const c2 = rd(); c2.muWin = { x: r.x, y: r.y, w: r.width, h: r.height }; wr(c2); };
  let kt = 0; const keepSoon = () => { clearTimeout(kt); kt = setTimeout(keep, 400); };
  w.on('moved', keepSoon); w.on('resized', keepSoon);
  w.on('closed', () => { if (muWin === w) { muWin = null; muTell(false); } });
  w.webContents.once('did-finish-load', () => { if (w.isDestroyed()) return; w.webContents.send('mu:state', MUS); try { w.setOpacity(0); } catch (e) {   } w.showInactive(); muFade(w, 0, 1, 160); muTell(true); });
  w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(MU_HTML)).catch(() => {});
}
ipcMain.on('mu:state', (e, s) => {
  if (!win || win.isDestroyed() || e.sender !== win.webContents) return;
  const base = preset && preset.tokenUrl ? String(preset.tokenUrl).replace(/\/+$/, '') : '';
  if (!s || typeof s !== 'object' || !s.t) { MUS = null; if (!win.isVisible()) muShowMain(); muClose(true); return; }
  const cv = typeof s.c === 'string' && base && s.c.startsWith(base + '/music/c/') && /^[\w:/.?=&%-]{1,400}$/.test(s.c) ? s.c : '';
  MUS = { t: String(s.t).slice(0, 80), a: String(s.a || 'Unknown artist').slice(0, 60), c: cv, h: Number(s.h) % 360 || 0, p: !!s.p, cur: Math.max(0, Number(s.cur) || 0), d: Math.max(0, Number(s.d) || 0),
    f: !!s.f, sh: !!s.sh, rp: ['all', 'one'].includes(s.rp) ? s.rp : 'off', v: Math.max(0, Math.min(1, Number(s.v) || 0)), m: !!s.m };
  if (muWin && !muWin.isDestroyed()) muWin.webContents.send('mu:state', MUS);
});
ipcMain.on('mu:pop', (e, on) => {
  if (!win || win.isDestroyed() || e.sender !== win.webContents) return;
  if (on) muOpen(); else muClose(true);
});
ipcMain.on('mu:cmd', (e, a) => {
  if (!muWin || muWin.isDestroyed() || e.sender !== muWin.webContents) return;
  if (a === 'restore') { muShowMain(); return; }
  if (a === 'show') { muShowMain(); if (win && !win.isDestroyed()) win.webContents.send('mu:cmd', 'show'); return; }
  if (a === 'hide') { const gone = win && !win.isDestroyed() && !win.isVisible(); muClose(!gone); if (gone) app.quit(); return; }
  if ((['pp', 'prev', 'next', 'fav', 'sh', 'rp', 'mute'].includes(a) || /^(seek|vol):(0|1|0\.\d{1,6})$/.test(String(a))) && win && !win.isDestroyed()) win.webContents.send('mu:cmd', String(a));
});

H('app:notify', (e, v) => {
  OBJ(v); const title = TXT(v.title, 80), body = TXT(v.body, 200);
  if (Notification.isSupported()) new Notification({ title, body, silent: false }).show();
  return true;
});
let ovlSaved = null;
H('overlay:set', (e, v) => {
  OBJ(v); if (!win || win.isDestroyed()) return false;
  if (v.on && !ovlSaved) { ovlSaved = { b: win.getBounds(), max: win.isMaximized() }; if (ovlSaved.max) win.unmaximize(); win.setAlwaysOnTop(true, 'floating'); win.setBounds({ x: ovlSaved.b.x, y: ovlSaved.b.y, width: 520, height: 760 }); }
  else if (!v.on && ovlSaved) { win.setAlwaysOnTop(false); win.setBounds(ovlSaved.b); if (ovlSaved.max) win.maximize(); ovlSaved = null; }
  return !!ovlSaved;
});
const FARMB = new Set([1498876634, 2465295065, 953998645, 3448274439, 3551918588, 14239492, 20886954, 1585787867]);
const farm = { on: false, moved: 0, last: '', t: null, busy: false, spaces: 3 };
async function farmTick() {
  if (farm.busy || !M) return; farm.busy = true;
  try {
    const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=201,300`);
    const eq = new Set();
    let n = 0;
    const keep = 9 - farm.spaces;
    for (const [ch, o] of Object.entries((pr.characterInventories && pr.characterInventories.data) || {})) {
      const by = {};
      for (const it of o.items || []) { if (it.itemInstanceId && FARMB.has(it.bucketHash)) (by[it.bucketHash] = by[it.bucketHash] || []).push(it); }
      for (const list of Object.values(by)) {
        let extra = list.length - keep;
        for (const it of list) {
          if (extra <= 0 || n >= 8) break;
          if ((it.state & 1) || eq.has(it.itemInstanceId)) continue;
          await xfer({ id: it.itemInstanceId, h: it.itemHash }, ch, true); n++; farm.moved++; extra--;
        }
      }
    }
    farm.last = n ? 'Moved ' + n + ' item' + (n === 1 ? '' : 's') + ' to the vault' : 'Watching…';
  } catch (er) { farm.last = 'Paused: ' + String((er && er.message) || er).slice(0, 120); }
  farm.busy = false;
  if (win && !win.isDestroyed()) win.webContents.send('farm', { on: farm.on, moved: farm.moved, last: farm.last });
}
H('farm:set', (e, v) => {
  OBJ(v);
  if (v.spaces !== undefined) farm.spaces = INT(v.spaces, 1, 9);
  if (v.on === undefined) return { on: farm.on, moved: farm.moved, last: farm.last };
  if (v.on) { if (!M) throw new Error('Open the Vault tab first so the app is signed in.'); farm.on = true; farm.moved = 0; farm.last = 'Starting…'; clearInterval(farm.t); farm.t = setInterval(farmTick, 20000); farmTick(); }
  else { farm.on = false; clearInterval(farm.t); farm.last = ''; }
  return { on: farm.on, moved: farm.moved, last: farm.last };
});
H('farm:get', () => ({ on: farm.on, moved: farm.moved, last: farm.last }));

let TRD = null;
async function trdefs() {
  const m = await manifest();
  const v = m.version + '.t3';
  if (TRD && TRD.v === v) return TRD;
  const f = path.join(app.getPath('userData'), 'triumphs.json'); await webBig();
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (TRD = o); } catch (e) {   }
  send('Downloading triumph data. This only happens on the first run and after game updates.');
  const P = m.jsonWorldComponentContentPaths.en;
  const ob = {};
  await table(P.DestinyObjectiveDefinition, (k, x) => { ob[k] = { progressDescription: x.progressDescription, completionValue: x.completionValue }; });
  const o = { v, rec: {}, node: {}, obj: {} };
  await table(P.DestinyRecordDefinition, (k, x) => {
    const dp = x.displayProperties; if (!dp || !dp.name) return;
    o.rec[k] = { n: dp.name, d: dp.description || '', i: dp.icon || '', o: x.objectiveHashes || [], s: (x.completionInfo && x.completionInfo.ScoreValue) || 0, t: x.titleInfo && x.titleInfo.hasTitle ? 1 : 0, ti: (x.titleInfo && x.titleInfo.titlesByGender && (x.titleInfo.titlesByGender.Male || x.titleInfo.titlesByGender.Female)) || '', gl: (x.titleInfo && x.titleInfo.gildingTrackingRecordHash) || 0, rw: (x.rewardItems || []).filter((q) => q && q.itemHash).slice(0, 6).map((q) => [q.itemHash, q.quantity || 1]), ex: x.expirationInfo && x.expirationInfo.hasExpiration ? String(x.expirationInfo.description || '').slice(0, 300) : '', ty: x.recordTypeName || '' };
    (x.objectiveHashes || []).forEach((h) => { if (!o.obj[h] && ob[h]) o.obj[h] = { d: ob[h].progressDescription || '', m: ob[h].completionValue || 1 }; });
  });
  await table(P.DestinyPresentationNodeDefinition, (k, x) => {
    const dp = x.displayProperties; if (!dp || !dp.name) return;
    const ch = x.children || {};
    o.node[k] = { n: dp.name, i: dp.icon || '', c: (ch.presentationNodes || []).map((q) => q.presentationNodeHash), r: (ch.records || []).map((q) => q.recordHash), cr: x.completionRecordHash || 0 };
  });
  fs.writeFileSync(f, JSON.stringify(o));
  return (TRD = o);
}
H('tr:defs', () => trdefs());
H('tr:state', async () => {
  if (!M) { const ms = await api('/User/GetMembershipsForCurrentUser/'); M = ms.destinyMemberships.find((x) => x.membershipId === ms.primaryMembershipId) || ms.destinyMemberships[0]; nameSync(M); }
  const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=900`);
  const p = (pr.profileRecords && pr.profileRecords.data) || {}, recs = {};
  const put = (h, r) => { if (recs[h] && !(recs[h][0] & 4)) return; recs[h] = [r.state, (r.objectives || []).map((q) => [q.objectiveHash, q.progress || 0, q.completionValue || 1, q.complete ? 1 : 0]), r.completedCount || 0]; };
  for (const h in (p.records || {})) put(h, p.records[h]);
  const cr = (pr.characterRecords && pr.characterRecords.data) || {};
  for (const ch in cr) for (const h in (cr[ch].records || {})) put(h, cr[ch].records[h]);
  return { score: { active: p.activeScore || 0, lifetime: p.lifetimeScore || 0, legacy: p.legacyScore || 0 }, cat: p.recordCategoriesRootNodeHash, seals: p.recordSealsRootNodeHash, tracked: p.trackedRecordHash ? [p.trackedRecordHash] : [], recs };
});

H('pat:list', async () => {
  const [d, c, m] = await Promise.all([trdefs(), coldefs(), acct()]), pr = await api(pbase(m) + '?components=900');
  const R = (pr.profileRecords && pr.profileRecords.data && pr.profileRecords.data.records) || {}, src = {}, by = {};
  if (!Object.keys(R).length) throw new Error('Bungie did not send your pattern progress. Try again in a minute.');
  for (const h in c.col) { const x = c.col[h]; if (x.s) (src[x.n] = src[x.n] || new Set()).add(x.s); }
  for (const h in d.rec) {
    const r = d.rec[h], s = R[h]; if (r.ty !== 'Weapon Pattern' || !s) continue;
    const o = (s.objectives || [])[0] || {}, need = o.completionValue || 5, ok = !(s.state & 4) || o.complete ? 1 : 0, p = ok ? need : Math.min(need, o.progress || 0);
    if (!by[r.n] || ok > by[r.n].ok || p > by[r.n].p) by[r.n] = { n: r.n, i: r.i || '', p, m: need, ok, s: [...(src[r.n] || [])].slice(0, 6) };
  }
  return { list: Object.values(by) };
});

const CLAN = { g: null, at: 0, p: null, prof: {} };
const bpath = (p) => (typeof p === 'string' && /^\/[\w./%-]{1,300}$/.test(p) ? p : '');
const clanErr = (msg) => new Error(/scope/i.test(String(msg || '')) ? 'SCOPE' : String(msg || 'Bungie did not answer.'));
let CLANRE = 0;
async function clanReauth() {
  const c = rd(); if (!c.tok) return false;
  if (CLANRE === 0) { CLANRE = 1; if (c.tok.refresh && Date.now() < c.tok.rexp) { try { await tokenReq({ grant_type: 'refresh_token', refresh_token: c.tok.refresh, ...(isForeign(c.tok, c) ? { ftok: c.tok } : {}) }); return true; } catch (e) {   } } }
  if (CLANRE === 1) { CLANRE = 2; if (!WEB && !isForeign(c.tok, c)) { try { return !!(await silentAuth()); } catch (e) { return false; } } }
  return false;
}
async function gget(p) {
  try { return await api(p); } catch (e) {
    const er = clanErr(e.message);
    if (er.message !== 'SCOPE') throw er;
    try { return await api(p, false); } catch (e2) { throw er; }
  }
}
async function pubPost(p, body) {
  const c = rd();
  const r = await fetch(BASE + '/Platform' + p, { method: 'POST', headers: { 'X-API-Key': c.apiKey, 'User-Agent': UA, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await readJson(r); if (j.ErrorCode === 1) return j.Response;
  throw clanErr(j.Message || 'Bungie error ' + j.ErrorCode);
}
async function gpost(p, body, quiet) {
  for (let t = 0; ; t++) {
    await fresh(); const c = rd();
    const r = await fetch(BASE + '/Platform' + p, { method: 'POST', headers: { ...bHead(c, c.tok), Authorization: 'Bearer ' + c.tok.access, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    const j = await readJson(r);
    if (j.ErrorCode === 1) return j.Response;
    const thr = (j.ThrottleSeconds || 0) > 0 || /throttl/i.test(String(j.ErrorStatus || ''));
    if (thr && t < 3) { await new Promise((res) => setTimeout(res, Math.min(5000, Math.max(600, (j.ThrottleSeconds || 1) * 1000)))); continue; }
    if (/scope/i.test(String(j.ErrorStatus || '') + ' ' + String(j.Message || ''))) { if (quiet) return pubPost(p, body); if (await clanReauth()) continue; }
    throw clanErr((/scope/i.test(String(j.ErrorStatus || '')) ? 'scope ' : '') + (j.Message || 'Bungie error ' + j.ErrorCode));
  }
}
function clanPerson(m) {
  const u = (m && m.destinyUserInfo) || {}, b = (m && m.bungieNetUserInfo) || {};
  return {
    mt: Number(u.membershipType) || 0, mid: String(u.membershipId || ''), bn: String(b.membershipId || ''),
    n: String(u.bungieGlobalDisplayName || u.LastSeenDisplayName || u.displayName || b.bungieGlobalDisplayName || b.displayName || 'Guardian').slice(0, 40),
    code: pad4(u.bungieGlobalDisplayNameCode != null ? u.bungieGlobalDisplayNameCode : b.bungieGlobalDisplayNameCode), icon: bpath(u.iconPath || b.iconPath),
  };
}
async function clanMembers(gid) {
  const out = [];
  for (let pg = 1; pg <= 3; pg++) {
    const r = await gget(`/GroupV2/${gid}/Members/?currentpage=${pg}`);
    (r.results || []).forEach((m) => out.push({ ...clanPerson(m), type: Number(m.memberType) || 0, on: !!m.isOnline, seen: (Number(m.lastOnlineStatusChange) || 0) * 1000, joined: Date.parse(m.joinDate) || 0 }));
    if (!r.hasMore) break;
  }
  return out.filter((x) => x.mid);
}
async function clanRewards(gid) {
  try {
    const r = await api(`/Destiny2/Clan/${gid}/WeeklyRewardState/`);
    if (!r || !r.milestoneHash || !Array.isArray(r.rewards) || !r.rewards.length) return [];
    const df = await ent('DestinyMilestoneDefinition', r.milestoneHash), out = [];
    r.rewards.forEach((c) => {
      const cd = (df.rewards || {})[c.rewardCategoryHash] || {};
      (c.entries || []).forEach((en) => { const dp = (((cd.rewardEntries || {})[en.rewardEntryHash] || {}).displayProperties) || {}; if (dp.name) out.push({ n: String(dp.name).slice(0, 80), i: bpath(dp.icon), got: en.earned ? 1 : 0 }); });
    });
    return out.slice(0, 12);
  } catch (e) { return []; }
}
async function clanLoad(force) {
  await ensureM();
  if (!force && CLAN.g && CLAN.mid === String(M.membershipId) && Date.now() - CLAN.at < 60000) return CLAN.g;
  if (CLAN.p) return CLAN.p;
  CLAN.p = (async () => {
    await ensureM();
    const g = await gget(`/GroupV2/User/${M.membershipType}/${M.membershipId}/0/1/`);
    const r0 = g && Array.isArray(g.results) && g.results[0];
    if (!r0 || !r0.group) {
      let inv = [];
      try { const pz = await api(`/GroupV2/User/Potential/${M.membershipType}/${M.membershipId}/0/1/`); inv = ((pz && pz.results) || []).map((x) => ({ id: String((x.group || {}).groupId || ''), n: String((x.group || {}).name || '').slice(0, 60), st: (x.member || {}).potentialStatus || 0 })).filter((x) => x.id); } catch (e) {   }
      return { none: 1, inv };
    }
    const gid = ID(r0.group.groupId);
    const [gr, mem, rw] = await Promise.all([gget(`/GroupV2/${gid}/`), clanMembers(gid), clanRewards(gid)]);
    const d = (gr && gr.detail) || r0.group, ci = d.clanInfo || {}, ft = d.features || {};
    const ps = ci.d2ClanProgressions || {}, prog = [];
    await pool(Object.keys(ps), 4, async (h) => {
      const q = ps[h] || {}; let n = '';
      try { const df = await entDef('DestinyProgressionDefinition', Number(h)); n = String((df && df.displayProperties && df.displayProperties.name) || ''); } catch (e) {   }
      if (Number(h) === 584850370 && !n) n = 'Clan level';
      if (!n) return;
      prog.push({ h: Number(h), n: n.slice(0, 60), lv: q.level || 0, cap: q.levelCap || 0, cur: q.progressToNextLevel || 0, next: q.nextLevelAt || 0, wk: q.weeklyProgress || 0, wkl: q.weeklyLimit || 0 });
    });
    prog.sort((a, b) => (b.h === 584850370) - (a.h === 584850370) || a.n.localeCompare(b.n));
    const me = mem.find((x) => x.mid === String(M.membershipId));
    return {
      id: gid, name: String(d.name || '').slice(0, 80), call: String(ci.clanCallsign || '').slice(0, 8), motto: String(d.motto || '').slice(0, 200), about: String(d.about || '').slice(0, 2000),
      count: d.memberCount || mem.length, max: ft.maximumMembers || 100, created: Date.parse(d.creationDate) || 0, avatar: bpath(d.avatarPath), banner: bpath(d.bannerPath),
      join: Number(d.membershipOption) || 0, pub: d.isPublic ? 1 : 0, locale: String(d.locale || ''),
      me: { mid: String(M.membershipId), mt: M.membershipType, type: me ? me.type : Number((r0.member || {}).memberType) || 0 },
      members: mem, prog, rw, at: Date.now(),
    };
  })();
  try { CLAN.g = await CLAN.p; CLAN.at = Date.now(); CLAN.mid = String(M.membershipId); return CLAN.g; } finally { CLAN.p = null; }
}
H('clan:get', async (e, v) => clanLoad(!!(v && v.force)));
H('clan:lfg', async (e, v) => {
  OBJ(v); const b = { a: TXT(v.a, 10) };
  if (v.id !== undefined) { b.id = TXT(v.id, 12); if (!/^[A-Za-z0-9]{5,12}$/.test(b.id)) throw bad(); }
  if (v.who !== undefined) b.who = ID(v.who);
  for (const [k, n] of [['k', 24], ['act', 60], ['note', 200]]) if (v[k] !== undefined) b[k] = TXT(v[k], n);
  for (const k of ['at', 'size', 'cls']) if (v[k] !== undefined) { if (!Number.isSafeInteger(v[k])) throw bad(); b[k] = v[k]; }
  if (v.alt) b.alt = 1;
  const u = syncUrl(); if (!u) throw new Error('off');
  await fresh(); await ensureM(); b.mt = Number(M.membershipType); b.mid = String(M.membershipId);
  let r; try { r = await fetch(u.replace(/\/sync$/, '/lfg'), { method: 'POST', headers: { Authorization: 'Bearer ' + rd().tok.access, ...pfApp(), Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); } catch (er) { throw new Error('Could not reach Pathfinder. Check your internet and try again.'); }
  const j = await readJson(r).catch(() => null);
  if (!r.ok || !j || !Array.isArray(j.runs)) { const c = String((j && j.error) || ''); throw new Error(c === 'off' || c === 'not_found' || (!c && r.status === 404) ? 'off' : String((j && j.message) || 'Clan runs did not load. Try again in a minute.').slice(0, 200)); }
  return { ...j, me: b.mid };
});
H('clan:prof', async (e, v) => {
  OBJ(v); const list = ARR(v.list, 120).map((x) => ({ mt: INT(x.mt, 1, 254), mid: ID(x.mid) }));
  const out = {};
  await pool(list, 6, async (x) => {
    const c = CLAN.prof[x.mid]; if (c && Date.now() - c.at < 180000 && !v.force) { out[x.mid] = c; return; }
    const o = { at: Date.now() };
    try {
      const pr = await api(`/Destiny2/${x.mt}/Profile/${x.mid}/?components=100,200,204`);
      const cd = (pr.characters && pr.characters.data) || {}, ad = (pr.characterActivities && pr.characterActivities.data) || {};
      const ids = Object.keys(cd).sort((a, b) => String(cd[b].dateLastPlayed).localeCompare(String(cd[a].dateLastPlayed)));
      const c0 = cd[ids[0]];
      if (c0) { o.cls = c0.classType; o.emb = bpath(c0.emblemBackgroundPath); o.last = Date.parse(c0.dateLastPlayed) || 0; o.pw = Math.max(0, ...ids.map((id) => cd[id].light || 0)); } else o.priv = 1;
      const a = ids.map((id) => ad[id]).find((q) => q && q.currentActivityHash);
      if (a) {
        const f = await actInfo(a.currentActivityHash); let md = '';
        if (a.currentActivityModeHash) { try { const m = await entDef('DestinyActivityModeDefinition', a.currentActivityModeHash); md = String((m && m.displayProperties && m.displayProperties.name) || ''); } catch (er) {   } }
        o.act = { n: String(f.n || '').slice(0, 80), md: md.slice(0, 60), t: Date.parse(a.dateActivityStarted) || 0 };
      }
    } catch (er) { o.priv = 1; }
    CLAN.prof[x.mid] = o; out[x.mid] = o;
  });
  return out;
});
const CLANXP = 540048094;
H('clan:xp', async (e, v) => {
  OBJ(v); const list = ARR(v.list, 120).map((x) => ({ mt: INT(x.mt, 1, 254), mid: ID(x.mid) }));
  let n = ''; try { const df = await entDef('DestinyProgressionDefinition', CLANXP); n = String((df && df.displayProperties && df.displayProperties.name) || ''); } catch (er) {   }
  const by = {}; let lim = 0, any = 0;
  await pool(list, 6, async (x) => {
    try {
      const pr = await api(`/Destiny2/${x.mt}/Profile/${x.mid}/?components=202`);
      const cp = (pr.characterProgressions && pr.characterProgressions.data) || {}; let sum = 0, seen = 0;
      Object.values(cp).forEach((c) => { const q = c && c.progressions && c.progressions[CLANXP]; if (q) { seen = 1; sum += q.weeklyProgress || 0; lim += 0; if (q.weeklyLimit) lim = Math.max(lim, q.weeklyLimit); } });
      by[x.mid] = seen ? sum : null; if (seen) any = 1;
    } catch (er) { by[x.mid] = null; }
  });
  return { n: n || 'Clan XP', ok: any && (!n || /clan/i.test(n)) ? 1 : 0, by, lim };
});
H('clan:list', async (e, v) => {
  OBJ(v); const k = TXT(v.k, 10), g = CLAN.g && CLAN.g.id; if (!g) throw new Error('Open the Clan tab first.');
  const path0 = { pending: `/GroupV2/${g}/Members/Pending/?currentpage=1`, invited: `/GroupV2/${g}/Members/InvitedIndividuals/?currentpage=1`, banned: `/GroupV2/${g}/Banned/?currentpage=1` }[k];
  if (!path0) throw bad();
  const r = await gget(path0);
  return ((r && r.results) || []).map((x) => ({ ...clanPerson(x), at: Date.parse(x.creationDate || x.dateBanned) || 0, exp: Date.parse(x.dateExpires) || 0, msg: String(x.requestMessage || x.comment || '').slice(0, 300) })).filter((x) => x.mid);
});
const CLANA = {
  rank: (g, x, v) => gpost(`/GroupV2/${g}/Members/${x.mt}/${x.mid}/SetMembershipType/${INT(v.type, 1, 3)}/`),
  kick: (g, x) => gpost(`/GroupV2/${g}/Members/${x.mt}/${x.mid}/Kick/`),
  ban: (g, x, v) => gpost(`/GroupV2/${g}/Members/${x.mt}/${x.mid}/Ban/`, { comment: TXT(v.msg || '', 300), length: INT(v.len == null ? 8 : v.len, 0, 11) }),
  unban: (g, x) => gpost(`/GroupV2/${g}/Members/${x.mt}/${x.mid}/Unban/`),
  approve: (g, x, v) => gpost(`/GroupV2/${g}/Members/Approve/${x.mt}/${x.mid}/`, { message: TXT(v.msg || '', 300) }),
  deny: (g, x, v) => gpost(`/GroupV2/${g}/Members/DenyList/`, { memberships: [{ membershipType: x.mt, membershipId: x.mid }], message: TXT(v.msg || '', 300) }),
  approveall: (g, x, v) => gpost(`/GroupV2/${g}/Members/ApproveAll/`, { message: TXT(v.msg || '', 300) }),
  denyall: (g, x, v) => gpost(`/GroupV2/${g}/Members/DenyAll/`, { message: TXT(v.msg || '', 300) }),
  invite: (g, x, v) => gpost(`/GroupV2/${g}/Members/IndividualInvite/${x.mt}/${x.mid}/`, { message: TXT(v.msg || '', 300) }),
  uninvite: (g, x) => gpost(`/GroupV2/${g}/Members/IndividualInviteCancel/${x.mt}/${x.mid}/`),
  founder: (g, x) => gpost(`/GroupV2/${g}/Admin/AbdicateFoundership/${x.mt}/${x.mid}/`),
};
H('clan:act', async (e, v) => {
  OBJ(v); const a = TXT(v.a, 12), fn = CLANA[a]; if (!fn) throw bad();
  const g = CLAN.g && CLAN.g.id; if (!g) throw new Error('Open the Clan tab first.');
  const x = /all$/.test(a) ? {} : { mt: INT(v.mt, 1, 254), mid: ID(v.mid) };
  await fn(g, x, v);
  CLAN.at = 0;
  return { ok: 1 };
});
H('clan:edit', async (e, v) => {
  OBJ(v); const g = CLAN.g && CLAN.g.id; if (!g) throw new Error('Open the Clan tab first.');
  const b = {};
  if (v.name != null) b.name = TXT(v.name, 80).trim();
  if (v.call != null) b.callsign = TXT(v.call, 8).trim();
  if (v.motto != null) b.motto = TXT(v.motto, 200);
  if (v.about != null) b.about = TXT(v.about, 2000);
  if (v.join != null) b.membershipOption = INT(v.join, 0, 2);
  if (!Object.keys(b).length) return { ok: 1 };
  await gpost(`/GroupV2/${g}/Edit/`, b);
  CLAN.at = 0;
  return { ok: 1 };
});
H('clan:find', async (e, v) => {
  OBJ(v); const q = TXT(v.q, 60).trim(); if (q.length < 2) return [];
  const pick = (ms) => (ms || []).find((d) => !d.crossSaveOverride || d.crossSaveOverride === d.membershipType) || (ms || [])[0];
  const m = /^(.+)#(\d{1,4})$/.exec(q);
  if (m) {
    const r = await gpost('/Destiny2/SearchDestinyPlayerByBungieName/-1/', { displayName: m[1].trim(), displayNameCode: Number(m[2]) }, true);
    const p = pick(r); return p ? [{ mt: p.membershipType, mid: String(p.membershipId), n: String(p.bungieGlobalDisplayName || p.displayName || '').slice(0, 40), code: pad4(p.bungieGlobalDisplayNameCode), icon: bpath(p.iconPath) }] : [];
  }
  const r = await gpost('/User/Search/GlobalName/0/', { displayNamePrefix: q }, true);
  return ((r && r.searchResults) || []).slice(0, 12).map((u) => { const p = pick(u.destinyMemberships); return p ? { mt: p.membershipType, mid: String(p.membershipId), n: String(u.bungieGlobalDisplayName || '').slice(0, 40), code: pad4(u.bungieGlobalDisplayNameCode), icon: bpath(p.iconPath) } : null; }).filter(Boolean);
});
H('clan:search', async (e, v) => {
  OBJ(v); const q = TXT(v.q, 60).trim(); if (q.length < 2) return [];
  const r = await gpost('/GroupV2/Search/', { name: q, groupType: 1, creationDate: 0, sortBy: 0, localeFilter: '', tagText: '', itemsPerPage: 20, currentPage: 1, requestContinuationToken: null }, true);
  return ((r && r.results) || []).slice(0, 20).map((d) => ({ id: String(d.groupId || ''), n: String(d.name || '').slice(0, 80), call: String((d.clanInfo || {}).clanCallsign || '').slice(0, 8), motto: String(d.motto || '').slice(0, 200), count: d.memberCount || 0, avatar: bpath(d.avatarPath), join: Number(d.membershipOption) || 0 })).filter((x) => x.id);
});

let WHO = null;
const pad4 = (c) => (c || c === 0 ? String(c).padStart(4, '0') : '');
async function whoLoad() {
  const W = { at: Date.now(), st: 'loading', done: 0, total: 0, people: [], err: {}, clan: '' }; WHO = W;
  await ensureM(); const me = M;
  const list = new Map();
  const add = (mt, mid, n, code, src) => {
    if (!mid || !mt || mt === 254) return;
    const k = mt + ':' + mid, o = list.get(k);
    if (o) { if (!o.src.includes(src)) o.src.push(src); return; }
    list.set(k, { k, mt, mid: String(mid), n: String(n || 'Guardian').slice(0, 40), code: pad4(code), src: [src] });
  };
  await Promise.all([
    (async () => {
      try {
        const g = await api(`/GroupV2/User/${me.membershipType}/${me.membershipId}/0/1/`);
        const grp = g && g.results && g.results[0] && g.results[0].group;
        if (!grp) { W.err.clan = 'none'; return; }
        W.clan = grp.name || '';
        const r = await api(`/GroupV2/${grp.groupId}/Members/?currentpage=1`);
        (r.results || []).forEach((m) => { const u = m.destinyUserInfo || {}; add(u.membershipType, u.membershipId, u.bungieGlobalDisplayName || u.displayName, u.bungieGlobalDisplayNameCode, 'clan'); });
      } catch (e) { W.err.clan = e.message; }
    })(),
    (async () => {
      try {
        const f = await api('/Social/Friends/');
        await pool((f && f.friends) || [], 6, async (x) => {
          const bn = x.bungieNetUser && x.bungieNetUser.membershipId;
          let mt = x.lastSeenAsBungieMembershipType, mid = x.lastSeenAsMembershipId;
          if (bn) {
            try {
              const ms = await api(`/User/GetMembershipsById/${bn}/254/`, false), dm = (ms && ms.destinyMemberships) || [];
              const p = dm.find((d) => ms.primaryMembershipId && d.membershipId === ms.primaryMembershipId) || dm.find((d) => !d.crossSaveOverride || d.crossSaveOverride === d.membershipType) || dm[0];
              if (p) { mt = p.membershipType; mid = p.membershipId; }
            } catch (e) {   }
          }
          add(mt, mid, x.bungieGlobalDisplayName || (x.bungieNetUser && x.bungieNetUser.uniqueName), x.bungieGlobalDisplayNameCode, 'friend');
        });
      } catch (e) { W.err.friends = /scope|privilege|permission|authoriz|access/i.test(e.message) ? 'scope' : e.message; }
    })(),
  ]);
  list.delete(me.membershipType + ':' + me.membershipId);
  W.people = [...list.values()]; W.total = W.people.length;
  await pool(W.people, 8, async (p) => {
    try {
      const pr = await api(`/Destiny2/${p.mt}/Profile/${p.mid}/?components=900`);
      const set = new Set(), put = (h, r) => { if (r && !(r.state & 4)) set.add(+h); };
      const pd = pr.profileRecords && pr.profileRecords.data;
      if (!pd) p.priv = 1; else for (const h in pd.records || {}) put(h, pd.records[h]);
      const cr = (pr.characterRecords && pr.characterRecords.data) || {};
      for (const c in cr) for (const h in cr[c].records || {}) put(h, cr[c].records[h]);
      p.set = set;
    } catch (e) { p.priv = 1; }
    W.done++;
  });
  W.st = 'ready'; W.at = Date.now();
}
H('tr:who', async (e, v) => {
  OBJ(v); const h = HASH(v.h);
  if (v.reload || !WHO || WHO.st === 'error' || (WHO.st === 'ready' && Date.now() - WHO.at > 1800000)) {
    whoLoad().catch((er) => { WHO = { st: 'error', err: { all: er.message }, people: [], done: 0, total: 0, at: Date.now() }; });
  }
  const W = WHO;
  if (W.st !== 'ready') return { st: W.st, done: W.done, total: W.total, err: W.err };
  return { st: 'ready', clan: W.clan, err: W.err, people: W.people.map((p) => ({ n: p.n, c: p.code, s: p.src, priv: p.priv ? 1 : 0, d: p.set && p.set.has(h) ? 1 : 0 })) };
});

const ARTP = {};
async function artCache() { const SD = sdc(await defs()); for (const h in SD.ap) if (!ARTP[h]) ARTP[h] = SD.ap[h]; for (const h in SD.ps) if (!PSETS[h]) PSETS[h] = SD.ps[h]; return SD; }
async function plugInfo(hs) {
  const SD = await artCache(), need = hs.filter((h) => h && (!ARTP[h] || (!ARTP[h].d && !ARTP[h].dz && ARTP[h].n !== 'Perk')));
  await Promise.all(need.map(async (h) => {
    try {
      const o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + h + '/', false), dp = o.displayProperties || {};
      let d = dp.description || '';
      if (!d && Array.isArray(o.perks) && o.perks.length) {
        const ps = await Promise.all(o.perks.slice(0, 3).map((q) => api('/Destiny2/Manifest/DestinySandboxPerkDefinition/' + q.perkHash + '/', false).catch(() => null)));
        d = ps.filter((q) => q && q.isDisplayable !== false && q.displayProperties && q.displayProperties.description).map((q) => q.displayProperties.description).join('\n\n');
      }
      ARTP[h] = { n: dp.name || 'Perk', i: dp.icon || '', d: String(d).slice(0, 600), c: (o.plug && o.plug.plugCategoryIdentifier) || '', ...(d ? {} : { dz: 1 }) };
    }
    catch (e) { ARTP[h] = { n: 'Perk', i: '', d: '', c: '' }; }
  }));
  need.forEach((h) => { const a = ARTP[h]; if (a && (a.i || a.n !== 'Perk')) SD.ap[h] = a; }); if (need.length) sdSave();
}
async function memb() {
  if (M) return M;
  const t = rd().tok;
  if (t && t.mid && t.m && String(t.m.bid) === String(t.mid) && t.m.membershipId) {
    M = t.m;
    api('/User/GetMembershipsForCurrentUser/').then((ms) => { const f = (ms.destinyMemberships || []).find((x) => String(x.membershipId) === String(M.membershipId)); if (f) { nameSync(f); M.bungieGlobalDisplayName = f.bungieGlobalDisplayName || M.bungieGlobalDisplayName; M.bungieGlobalDisplayNameCode = f.bungieGlobalDisplayNameCode || M.bungieGlobalDisplayNameCode; } }).catch(() => {});
    return M;
  }
  const ms = await api('/User/GetMembershipsForCurrentUser/');
  M = ms.destinyMemberships.find((x) => x.membershipId === ms.primaryMembershipId) || ms.destinyMemberships[0];
  try { const c = rd(); if (c.tok) { c.tok.m = { membershipType: M.membershipType, membershipId: M.membershipId, displayName: M.displayName || '', bungieGlobalDisplayName: M.bungieGlobalDisplayName || '', bungieGlobalDisplayNameCode: M.bungieGlobalDisplayNameCode || 0, bid: c.tok.mid }; c.tok.n = c.tok.n || M.bungieGlobalDisplayName || M.displayName || ''; wr(c); } } catch (e) {   }
  return M;
}
async function ensureM() {
  if (M) return;
  await memb();
}
const ALOG = (t) => { try { fs.appendFileSync(path.join(app.getPath('userData'), 'art-log.txt'), t + '\n'); } catch (e) {   } };
const PSETS = {};
async function plugSet(h) {
  if (!PSETS[h]) { const SD = await artCache(); if (!PSETS[h]) { try { PSETS[h] = (await api('/Destiny2/Manifest/DestinyPlugSetDefinition/' + h + '/', false)).reusablePlugItems.map((q) => q.plugItemHash); SD.ps[h] = PSETS[h]; sdSave(); } catch (e) { PSETS[h] = []; } } }
  return PSETS[h];
}
async function artOne(f) {
  const r = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/Item/${f.id}/?components=300,305,310`);
  const socks = (r.sockets && r.sockets.data && r.sockets.data.sockets) || [];
  const rp = (r.reusablePlugs && r.reusablePlugs.data && r.reusablePlugs.data.plugs) || {};
  let entries = [];
  const SD = await artCache(), ek = 'artsock' + f.h;
  if (SD.e[ek]) entries = SD.e[ek];
  else {
    try {
      entries = (((await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + f.h + '/', false)).sockets || {}).socketEntries || []).map((x) => ({ reusablePlugSetHash: x.reusablePlugSetHash || 0, randomizedPlugSetHash: x.randomizedPlugSetHash || 0 }));
      SD.e[ek] = entries; sdSave();
    } catch (e) {   }
  }
  await Promise.all([...new Set(entries.map((e) => e.reusablePlugSetHash || e.randomizedPlugSetHash).filter(Boolean))].map(plugSet));
  const n = Math.max(socks.length, entries.length), raw = [];
  for (let i = 0; i < n; i++) {
    const e = entries[i] || {}, sh = e.reusablePlugSetHash || e.randomizedPlugSetHash;
    const fromSet = sh ? await plugSet(sh) : [];
    const live = (rp[i] || []).map((x) => x.plugItemHash);
    raw.push({ idx: i, cur: socks[i] && socks[i].plugHash, opts: [...new Set([...fromSet, ...live])] });
  }
  const all = new Set([f.h]);
  raw.forEach((q) => { if (q.cur) all.add(q.cur); q.opts.forEach((h) => all.add(h)); });
  await plugInfo([...all]);
  const ps = raw.map((q) => ({ ...q, opts: q.opts.filter((h) => !/reset/i.test(ARTP[h].n + ' ' + ARTP[h].c)) })).filter((q) => q.opts.length > 1);
  return { f, ps, dbg: 'sockets ' + socks.length + ', definition entries ' + entries.length + ', perk slots ' + ps.length };
}
H('art:get', async () => {
  await ensureM();
  const A = (await defs()).a || {};
  const pr = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/?components=102,200,201,205`);
  const hit = (it) => it.itemInstanceId && (it.bucketHash === 1506418338 || A[it.itemHash]);
  const by = {}, all = new Set();
  for (const ch of Object.keys((pr.characters && pr.characters.data) || {})) {
    const items = [];
    (((pr.characterEquipment && pr.characterEquipment.data || {})[ch] || {}).items || []).filter(hit).forEach((it) => { items.push({ id: it.itemInstanceId, h: it.itemHash, eq: 1 }); all.add(it.itemHash); });
    (((pr.characterInventories && pr.characterInventories.data || {})[ch] || {}).items || []).filter(hit).forEach((it) => { items.push({ id: it.itemInstanceId, h: it.itemHash, eq: 0 }); all.add(it.itemHash); });
    by[ch] = { items };
  }
  await plugInfo([...all]);
  let log = new Date().toISOString() + ' artifacts per character\n';
  for (const ch of Object.keys(by)) { by[ch].items.forEach((x) => { x.n = (ARTP[x.h] || {}).n || 'Artifact'; x.i = (ARTP[x.h] || {}).i || ''; }); log += ch.slice(-4) + ': ' + by[ch].items.map((x) => (x.eq ? '[equipped] ' : '') + x.n).join(', ') + '\n'; }
  try { fs.writeFileSync(path.join(app.getPath('userData'), 'art-log.txt'), log); } catch (e) {   }
  return { all: 1, by };
});
H('art:item', async (e, v) => {
  OBJ(v); await ensureM();
  const f = { id: ID(v.id), h: HASH(v.h), ch: ID(v.ch) };
  const o = await artOne(f);
  const hs = new Set(); o.ps.forEach((q) => { if (q.cur) hs.add(q.cur); q.opts.forEach((h) => hs.add(h)); });
  const tier = {}; let tn = 0;
  [...o.ps].sort((a, b) => a.opts.length - b.opts.length).forEach((q) => { let added = 0; q.opts.forEach((h) => { if (tier[h] === undefined && !/^empty\b/i.test((ARTP[h] || {}).n || '')) { if (!added) tn++; tier[h] = { t: tn, o: added++ }; } }); });
  const plugs = {}; hs.forEach((h) => { plugs[h] = tier[h] ? { ...ARTP[h], t: tier[h].t, o: tier[h].o } : ARTP[h]; });
  ALOG(f.ch.slice(-4) + ' ' + ((ARTP[f.h] || {}).n || f.h) + ': ' + o.dbg + '; current: ' + o.ps.map((q) => (ARTP[q.cur] || {}).n).join(', '));
  return { item: { id: f.id, h: f.h, n: (ARTP[f.h] || {}).n || 'Artifact', i: (ARTP[f.h] || {}).i || '' }, socks: o.ps, plugs };
});
H('art:apply', async (e, v) => {
  OBJ(v); await ensureM();
  const f = { id: ID(v.id), h: HASH(v.h), ch: ID(v.ch) }, picks = ARR(v.picks, 20).map(HASH);
  if (v.equip) { try { await equipOne(f.id, f.ch); ALOG('equipped artifact ' + f.id); } catch (er) { ALOG('could not equip artifact: ' + er.message); } }
  const st = await artOne(f);
  ALOG('apply on ' + f.ch.slice(-4) + ': wanted ' + picks.map((h) => (ARTP[h] || {}).n || h).join(', ') + ' (' + st.dbg + ')');
  const want = new Set(picks);
  if (want.size > st.ps.length) throw new Error('This artifact only has ' + st.ps.length + ' perk slots.');
  const have = new Set(st.ps.map((q) => q.cur));
  const need = [...want].filter((h) => !have.has(h));
  const free = st.ps.filter((q) => !want.has(q.cur));
  need.sort((a, b) => free.filter((q) => q.opts.includes(a)).length - free.filter((q) => q.opts.includes(b)).length);
  for (const h of need) {
    const q = free.find((x) => !x.done && x.opts.includes(h));
    if (!q) throw new Error((ARTP[h] ? ARTP[h].n : 'That perk') + ' cannot go in any open slot.');
    try { await step('setting ' + (ARTP[h] ? ARTP[h].n : 'a perk'), () => post('/Destiny2/Actions/Items/InsertSocketPlugFree/', { plug: { socketIndex: q.idx, socketArrayType: 0, plugItemHash: h }, itemId: f.id, characterId: f.ch })); ALOG('   set ' + (ARTP[h] || {}).n + ' in socket ' + q.idx + ' ok'); }
    catch (er) { ALOG('   FAILED socket ' + q.idx + ' plug ' + h + ': ' + er.message); throw er; }
    q.done = 1;
  }
  return true;
});

function nameSync(m) {
  try {
    if (!m || !m.bungieGlobalDisplayName) return;
    const c = rd(), t = c.tok; if (!t) return;
    const cur = (t.m && t.m.bungieGlobalDisplayName) || t.n || '', code = t.m && t.m.bungieGlobalDisplayNameCode;
    if (cur === m.bungieGlobalDisplayName && String(code || '') === String(m.bungieGlobalDisplayNameCode || '')) return;
    t.m = { ...(t.m || {}), bungieGlobalDisplayName: m.bungieGlobalDisplayName, bungieGlobalDisplayNameCode: m.bungieGlobalDisplayNameCode, displayName: m.displayName || (t.m && t.m.displayName) || '' };
    if (t.n) t.n = m.bungieGlobalDisplayName;
    t.nat = Date.now();
    wr(c);
  } catch (e) {   }
}
async function acct() {
  if (!M) { const ms = await api('/User/GetMembershipsForCurrentUser/'); M = ms.destinyMemberships.find((x) => x.membershipId === ms.primaryMembershipId) || ms.destinyMemberships[0]; nameSync(M); }
  return M;
}
const pbase = (m) => `/Destiny2/${m.membershipType}/Profile/${m.membershipId}/`;
async function charList(m) {
  const pr = await api(pbase(m) + '?components=200');
  const c = (pr.characters && pr.characters.data) || {};
  return Object.keys(c).sort((a, b) => String(c[b].dateLastPlayed).localeCompare(String(c[a].dateLastPlayed)));
}
async function pickChar(m, want) {
  const l = await charList(m);
  if (!l.length) throw new Error('No characters found on this account.');
  return want && l.includes(want) ? want : l[0];
}
async function pool(list, n, fn) {
  const out = new Array(list.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; try { out[k] = await fn(list[k]); } catch (e) { out[k] = null; } } }));
  return out;
}
const ITD = {}, ACTD = {}, ATYPE = {}, OBJD = {};
const IDF = () => path.join(app.getPath('userData'), 'idefs.json');
let IDCP = null, IDV = '', idT = null;
function idc() {
  if (!IDCP) IDCP = manifest().then((m) => m.version, () => '').then((v) => {
    IDV = v;
    try { const o = JSON.parse(fs.readFileSync(IDF(), 'utf8')); if (o && v && o.v === v) { Object.assign(ITD, o.it || {}); Object.assign(OBJD, o.ob || {}); Object.assign(ACTD, o.ac || {}); Object.assign(ATYPE, o.at || {}); Object.assign(OBJN, o.on || {}); Object.assign(VDEF, o.vd || {}); Object.assign(DSTN, o.ds || {}); } } catch (e) {   }
  });
  return IDCP;
}
function idSave() {
  clearTimeout(idT);
  idT = setTimeout(() => {
    if (!IDV) return;
    const it = {}, ob = {}, ac = {};
    for (const k in ITD) if (!ITD[k].bad) it[k] = ITD[k];
    for (const k in OBJD) if (OBJD[k]) ob[k] = OBJD[k];
    for (const k in ACTD) if (ACTD[k].n || ACTD[k].img) ac[k] = ACTD[k];
    const on = {}; for (const k in OBJN) if (OBJN[k]) on[k] = OBJN[k];
    const vd = {}, ds = {}; for (const k in VDEF) if (!VDEF[k].bad) vd[k] = VDEF[k];
    for (const k in DSTN) if (DSTN[k]) ds[k] = DSTN[k];
    fs.promises.writeFile(IDF(), JSON.stringify({ v: IDV, it, ob, ac, at: ATYPE, on, vd, ds })).catch(() => {});
  }, 1500);
}
async function itemInfo(h) {
  if (!ITD[h]) await idc();
  if (ITD[h] && !ITD[h].bad) return ITD[h];
  for (let t = 0; t < 2; t++) {
    try {
      const x = await ent('DestinyInventoryItemDefinition', h), dp = x.displayProperties || {};
      idSave();
      return (ITD[h] = { n: dp.name || 'Item', i: dp.icon || '', d: dp.description || '', t: x.itemTypeDisplayName || '', r: (x.inventory && x.inventory.tierTypeName) || '', it: x.itemType || 0, pv: (x.preview && x.preview.previewVendorHash) || 0, ct: x.classType === undefined ? 3 : x.classType, cat: x.itemCategoryHashes || [], ob: (x.objectives && x.objectives.objectiveHashes) || [] });
    } catch (e) {   }
  }
  return (ITD[h] = { n: 'Item', i: '', d: '', t: '', r: '', it: 0, cat: [], ob: [], bad: 1 });
}
async function objInfo(h) {
  if (OBJD[h] === undefined) await idc();
  if (OBJD[h] !== undefined) return OBJD[h];
  try { const x = await ent('DestinyObjectiveDefinition', h); idSave(); return (OBJD[h] = x.progressDescription || ''); } catch (e) { return (OBJD[h] = ''); }
}
async function actInfo(h) {
  if (!ACTD[h]) await idc();
  if (ACTD[h]) return ACTD[h];
  try {
    const x = await ent('DestinyActivityDefinition', h), dp = x.displayProperties || {};
    idSave();
    let tn = '';
    if (x.activityTypeHash) {
      if (ATYPE[x.activityTypeHash] === undefined) { try { const t = await ent('DestinyActivityTypeDefinition', x.activityTypeHash); ATYPE[x.activityTypeHash] = (t.displayProperties && t.displayProperties.name) || ''; } catch (e) { ATYPE[x.activityTypeHash] = ''; } }
      tn = ATYPE[x.activityTypeHash];
    }
    const rawN = dp.name || '', cz = /\s*[:\-]\s*customi[sz]e\s*$/i.test(rawN);
    return (ACTD[h] = { n: cz ? rawN.replace(/\s*[:\-]\s*customi[sz]e\s*$/i, '').trim() : rawN, cz: cz ? 1 : 0, d: dp.description || '', tn, lvl: x.activityLightLevel || 0, img: x.pgcrImage || '' });
  } catch (e) { const no = { n: '', d: '', tn: '', lvl: 0, img: '' }, t = setTimeout(() => { if (ACTD[h] === no) delete ACTD[h]; }, 60000); if (t && t.unref) t.unref(); return (ACTD[h] = no); }
}

const MSD = {};
async function msInfo(h) {
  if (MSD[h]) return MSD[h];
  const x = await ent('DestinyMilestoneDefinition', h), dp = x.displayProperties || {};
  let n = dp.name || '', d = dp.description || '', i = dp.icon || '';
  const q = x.quests && Object.values(x.quests)[0], qd = (q && q.displayProperties) || {};
  if (!n) n = qd.name || ''; if (!d) d = qd.description || ''; if (!i) i = qd.icon || '';
  if (!n && Array.isArray(x.activities) && x.activities[0]) n = (await actInfo(x.activities[0].activityHash)).n || '';
  return (MSD[h] = { n: String(n).trim().slice(0, 120), d: String(d).trim().slice(0, 300), i: /^\/[\w./%-]{1,300}$/.test(i) ? i : '', t: x.milestoneType || 0 });
}
function msState(m) {
  const qs = m.availableQuests || [], objs = [], rw = [];
  qs.forEach((q) => ((q.status || {}).stepObjectives || []).forEach((o) => objs.push(o)));
  (m.activities || []).forEach((a) => (a.challenges || []).forEach((c) => { if (c && c.objective) objs.push(c.objective); }));
  (m.rewards || []).forEach((r) => (r.entries || []).forEach((en) => rw.push(en)));
  const dn = qs.length ? qs.every((q) => (q.status || {}).completed || (q.status || {}).redeemed)
    : objs.length ? objs.every((o) => o.complete) : rw.length ? rw.every((en) => en.earned) : false;
  let tx = '';
  if (!dn) {
    if (objs.length === 1 && (objs[0].completionValue || 0) > 1) tx = Math.min(objs[0].progress || 0, objs[0].completionValue) + '/' + objs[0].completionValue;
    else if (objs.length > 1) tx = objs.filter((o) => o.complete).length + '/' + objs.length;
    else if (rw.length > 1) tx = rw.filter((en) => en.earned).length + '/' + rw.length;
  }
  return { dn: dn ? 1 : 0, tx };
}
H('chk:auto', async () => {
  const m = await acct();
  const pr = await api(pbase(m) + '?components=200,202');
  const cd = (pr.characters || {}).data || {}, pg = (pr.characterProgressions || {}).data || {};
  const cids = Object.keys(cd), by = {};
  cids.forEach((cid) => Object.values(((pg[cid] || {}).milestones) || {}).forEach((ms) => {
    if (!ms || !ms.milestoneHash) return;
    const h = ms.milestoneHash; (by[h] = by[h] || { h, o: ms.order || 0, ch: {} }).ch[cid] = msState(ms);
  }));
  const list = Object.values(by).slice(0, 150);
  await pool(list, 6, async (x) => { Object.assign(x, await msInfo(x.h)); });
  const ms = list.filter((x) => x.n && (x.t === 3 || x.t === 4)).map((x) => ({ h: x.h, n: x.n, d: x.d, i: x.i, t: x.t === 4 ? 'd' : 'w', o: x.o, ch: x.ch }))
    .sort((a, b) => a.o - b.o || a.n.localeCompare(b.n));
  const wk = Math.floor((Date.now() - Date.UTC(1970, 0, 6, 17)) / 604800000), dy = Math.floor((Date.now() - Date.UTC(1970, 0, 1, 17)) / 864e5);
  return { at: Date.now(), wk, dy, cids, ms };
});

const OBJN = {};
async function objName(h) {
  if (OBJN[h] === undefined) await idc();
  if (OBJN[h] !== undefined) return OBJN[h];
  try { const x = await ent('DestinyObjectiveDefinition', h), dp = x.displayProperties || {}; idSave(); return (OBJN[h] = String(dp.name || x.progressDescription || '').replace(/\bItem\s*\[?\d{6,}\]?\s*/gi, '').trim()); } catch (e) { return (OBJN[h] = ''); }
}
const baseName = (n) => String(n).replace(/\s*[:(\-–]\s*(normal|master|prestige|legend|contest|standard|expert|hard|heroic|epic|explorer|eternity|ultimatum)\b.*$/i, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
H('act:rot', async (e, v) => {
  const pmP = api('/Destiny2/Milestones/'); pmP.catch(() => {});
  const m = await acct(), c = await pickChar(m, v && v.char ? ID(v.char) : '');
  const pr = await api(pbase(m) + `?components=200,204`);
  const wk = Math.floor((Date.now() - Date.UTC(1970, 0, 6, 17)) / 604800000), resetAt = Date.UTC(1970, 0, 6, 17) + wk * 604800000;
  const cdat = (pr.characters || {}).data || {}, fresh = (id) => (Date.parse((cdat[id] || {}).dateLastPlayed) || 0) >= resetAt;
  const actD = (pr.characterActivities || {}).data || {};
  const av = fresh(c) ? ((actD[c] || {}).availableActivities || []) : [];
  const out = [];
  const allAv = Object.keys(actD).filter(fresh).flatMap((id) => actD[id].availableActivities || []);
  const withCh = allAv.concat(av).filter((a) => a.activityHash && Array.isArray(a.challenges) && a.challenges.length).slice(0, 120);
  let pubCh = [], pmAll = null;
  try { const pm = await pmP; pmAll = pm; Object.values(pm || {}).forEach((ms) => (ms.activities || []).forEach((a) => { if (a.activityHash && (a.challengeObjectiveHashes || []).length) pubCh.push({ activityHash: a.activityHash, challenges: a.challengeObjectiveHashes.map((h) => ({ objective: { objectiveHash: h } })) }); })); } catch (e) { pubCh = []; }
  withCh.push(...pubCh.slice(0, 80));
  const seenA = new Set(); const withCh2 = withCh.filter((a) => (seenA.has(a.activityHash) ? false : seenA.add(a.activityHash)));
  const feat = {}, pubSet = new Set(pubCh.map((a) => a.activityHash));
  await pool(withCh2, 6, async (a) => {
    let kind = '';
    for (const q of a.challenges.slice(0, 4)) {
      const h = q && q.objective && q.objective.objectiveHash; if (!h) continue;
      const nm = await objName(h), mt = /weekly\s+(raid|dungeon)\s+challenge/i.exec(nm);
      if (mt) { kind = mt[1].toLowerCase() === 'raid' ? 'Raid' : 'Dungeon'; break; }
    }
    if (!kind) return;
    const f = await actInfo(a.activityHash); if (!f.n) return;
    const b = baseName(f.n), k = kind + '|' + b.toLowerCase();
    if (!feat[k]) feat[k] = { k: kind, n: b, img: f.img || '' };
    else if (!feat[k].img && f.img) feat[k].img = f.img;
    if (pubSet.has(a.activityHash)) feat[k].pub = 1;
  });
  const pubNames = new Set(Object.values(feat).filter((x) => x.pub).map((x) => x.k + '|' + x.n.toLowerCase()));
  const nowF = Object.values(feat);
  let sv = {}; try { sv = JSON.parse(fs.readFileSync(apath('rotfeat.json'), 'utf8')) || {}; } catch (e) { sv = {}; }
  if (sv.wk !== wk || !sv.f || sv.v !== 2) sv = { v: 2, wk, f: {} };
  const pubKinds = new Set(nowF.filter((x) => x.pub).map((x) => x.k));
  Object.keys(sv.f).forEach((key) => { if (pubKinds.has(sv.f[key].k) && !pubNames.has(key)) delete sv.f[key]; });
  nowF.forEach((x) => { const key = x.k + '|' + x.n.toLowerCase(); if (pubKinds.has(x.k) && !x.pub) return; sv.f[key] = { k: x.k, n: x.n, img: x.img || (sv.f[key] || {}).img || '' }; });
  const others = [];
  try {
    const ud = app.getPath('userData'), mine = apath('rotfeat.json');
    [path.join(ud, 'rotfeat.json'), ...fs.readdirSync(ud).filter((d) => /^acct-\d+$/.test(d)).map((d) => path.join(ud, d, 'rotfeat.json'))].forEach((p) => {
      if (p === mine) return; try { const o = JSON.parse(fs.readFileSync(p, 'utf8')); if (o && o.v === 2 && o.wk === wk && o.f) others.push(o); } catch (e) {   }
    });
  } catch (e) {   }
  const featAll = Object.keys(sv.f).map((k) => ({ ...sv.f[k], dn: 0 }));
  others.forEach((o) => Object.keys(o.f).forEach((key) => { const x = o.f[key]; if (!x || pubKinds.has(x.k) || featAll.some((y) => y.k + '|' + y.n.toLowerCase() === key)) return; featAll.push({ k: x.k, n: x.n, img: x.img || '', dn: 0 }); }));
  try {
    const ad = await actsDefs(), seenP = new Set(), cand = { Reprise: [], Encore: [] };
    allAv.concat(av).forEach((a) => {
      const h = String(a.activityHash || ''); if (!h || seenP.has(h)) return; seenP.add(h);
      const d = (ad.p && ad.p[h]) || ad.a[h], mt = d && /^featured\s+(reprise|encore)\s*[:\-]\s*([^:]+?)\s*(?::\s*(.+))?$/i.exec(d.n); if (!mt) return;
      const sub = mt[1].charAt(0).toUpperCase() + mt[1].slice(1).toLowerCase();
      const score = (/^the pantheon$/i.test(mt[3] || '') ? 4 : /atraks/i.test(mt[3] || '') ? 0 : 2) + (a.canJoin ? 1 : 0) + (a.isVisible === false ? -1 : 0);
      cand[sub].push({ k: 'Pantheon', n: baseName(mt[2]), s: sub, img: d.img || '', dn: 0, score });
    });
    sv.p = sv.p || {};
    for (const sub of ['Reprise', 'Encore']) {
      let best = cand[sub].sort((x, y) => y.score - x.score)[0];
      if (best) { delete best.score; sv.p[sub] = best; }
      else best = sv.p[sub] || (others.find((o) => o.p && o.p[sub]) || { p: {} }).p[sub];
      if (best) featAll.push({ ...best, dn: 0 });
    }
  } catch (e) {   }
  try { fs.writeFileSync(apath('rotfeat.json'), JSON.stringify(sv)); } catch (e) {   }
  let ls = [], lsN = 0; const lsr = {};
  try {
    const ad = await actsDefs(), by = {}, seenL = new Set();
    const listed = Object.keys(actD).flatMap((id) => actD[id].availableActivities || []), mods = {};
    listed.forEach((a) => { if (a.activityHash) mods[a.activityHash] = a.modifierHashes || []; });
    const hits = new Set(); const scan = (o) => { try { JSON.stringify(o || {}).replace(/\b\d{5,10}\b/g, (m) => { if (ad.ls && ad.ls[m]) hits.add(+m); return m; }); } catch (e) {   } };
    scan(actD); scan(pmAll);
    if (!hits.size && preset && preset.tokenUrl && /^https:\/\//i.test(preset.tokenUrl)) {
      try {
        const j = await (await fetch(preset.tokenUrl.replace(/\/+$/, '') + '/lostsectors', { headers: { Accept: 'application/json' } })).json();
        (Array.isArray(j && j.list) ? j.list : []).slice(0, 20).forEach((x) => { const h = String(+x.h || ''); if (ad.ls && ad.ls[h]) { hits.add(+h); if (x.set) lsr[h] = String(x.set).slice(0, 60); } });
      } catch (e) {   }
    }
    [...hits].map((h) => ({ activityHash: h, modifierHashes: mods[h] || [] })).forEach((a) => {
      const h = a.activityHash, d = ad.ls && ad.ls[h]; if (!d || seenL.has(h)) return; seenL.add(h); lsN++;
      const b = baseName(d.n.replace(/^lost sector\s*[:\-]\s*/i, '')), lvl = /\b(legend|master|expert|grandmaster|ultimatum|heroic)\b/i.exec(d.n);
      const g = (by[b.toLowerCase()] = by[b.toLowerCase()] || { n: b, img: '', dest: 0, rw: new Set(), lv: new Set(), mods: new Set(), hard: 0 });
      if (!g.img && d.img) g.img = d.img; if (!g.dest && d.dest) g.dest = d.dest;
      if (lvl) { g.hard = 1; g.lv.add(lvl[1].charAt(0).toUpperCase() + lvl[1].slice(1).toLowerCase()); (d.rw || []).forEach((x) => g.rw.add(x)); (a.modifierHashes || []).slice(0, 20).forEach((x) => g.mods.add(x)); }
      if (lsr[h]) g.set = lsr[h] + ' armor set';
    });
    const pick = Object.values(by).filter((g) => g.hard).slice(0, 12);
    ls = await Promise.all(pick.map(async (g) => {
      const nm = async (tbl, h) => { try { const x = await entDef(tbl, h); return x && x.displayProperties ? { n: x.displayProperties.name || '', i: x.displayProperties.icon || '' } : null; } catch (e) { return null; } };
      const place = g.dest ? ((await nm('DestinyDestinationDefinition', g.dest)) || {}).n || '' : '';
      const rw = (await Promise.all([...g.rw].slice(0, 6).map((h) => nm('DestinyInventoryItemDefinition', h)))).filter((x) => x && x.n);
      const mods = (await Promise.all([...g.mods].slice(0, 14).map((h) => nm('DestinyActivityModifierDefinition', h)))).filter((x) => x && x.n && !/^(empty|modifier)$/i.test(x.n)).map((x) => x.n);
      return { n: g.n, img: g.img, place, lv: [...g.lv], rw, set: g.set || '', mods: [...new Set(mods)].slice(0, 8) };
    }));
  } catch (e) { ls = []; }
  return { rot: out, feat: featAll, ls, lsN, lsFrom: ls.length && Object.keys(lsr).length ? 'd2lostsector.report' : '' };
});

let LSSETS = null;
const lsKey = (t) => String(t || '').toLowerCase().replace(/\barmor set\b|\bset\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
async function lsSets() {
  const m = await manifest(), v = m.version + '.s1';
  if (LSSETS && LSSETS.v === v) return LSSETS;
  const f = path.join(app.getPath('userData'), 'lssets.json');
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (LSSETS = o); } catch (e) {   }
  const P = m.jsonWorldComponentContentPaths.en, by = {};
  if (P.DestinyEquipableItemSetDefinition) await table(P.DestinyEquipableItemSetDefinition, (k, x) => {
    const n = (x.displayProperties || {}).name, key = lsKey(n); if (!key) return;
    const o = { h: +k, n, p: (x.setPerks || []).map((q) => [q.requiredSetCount || 0, q.sandboxPerkHash]).filter((q) => q[1]), it: (x.setItems || []).slice(0, 60) };
    const old = by[key]; if (!old || (o.p.length > old.p.length) || (o.p.length === old.p.length && o.it.length > old.it.length)) by[key] = o;
  });
  LSSETS = { v, by };
  try { fs.writeFileSync(f, JSON.stringify(LSSETS)); } catch (e) {   }
  return LSSETS;
}
H('ls:set', async (e, v) => {
  OBJ(v); const key = lsKey(String(v.n || '').slice(0, 80)); if (!key) return { found: 0 };
  const S = await lsSets(), df = await defs();
  const st = S.by[key] || S.by[Object.keys(S.by).find((k) => k.startsWith(key + ' ') || key.startsWith(k + ' ')) || ''];
  if (!st) return { found: 0, n: v.n };
  const clean = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim().slice(0, 600);
  const perks = (await Promise.all(st.p.map(async ([rc, ph]) => { const pd = await entDef('DestinySandboxPerkDefinition', ph), dp = (pd && pd.displayProperties) || {}; return dp.name || dp.description ? { rc, n: dp.name || '', d: clean(dp.description), i: dp.icon || '' } : null; }))).filter(Boolean).sort((a, b) => a.rc - b.rc);
  const CLS = ['Titan', 'Hunter', 'Warlock'], seen = new Set(), items = [];
  st.it.forEach((h) => { const d = df.d[h]; if (!d || !d.n) return; const k = d.n + '|' + d.c; if (seen.has(k)) return; seen.add(k); items.push({ h: +h, n: d.n, i: d.i || '', t: d.t || '', c: CLS[d.c] || '' }); });
  return { found: 1, n: st.n, perks, items: items.slice(0, 30) };
});

const BAGS = {
  weapon: ['auto rifle', 'hand cannon', 'pulse rifle', 'scout rifle', 'sidearm', 'submachine gun', 'shotgun', 'sniper rifle', 'fusion rifle', 'linear fusion rifle', 'grenade launcher', 'rocket launcher', 'trace rifle', 'bow', 'glaive', 'sword', 'machine gun'],
  element: ['solar', 'arc', 'void', 'stasis', 'strand'],
  mode: ['strike', 'nightfall', 'crucible', 'gambit', 'lost sector', 'dungeon', 'raid', 'patrol', 'public event', 'vanguard', 'iron banner', 'trials', 'exotic mission', 'battleground', 'onslaught'],
  how: ['precision', 'finisher', 'melee', 'grenade', 'super', 'ability'],
};
const tagsOf = (text) => {
  const t = ' ' + String(text).toLowerCase() + ' ', out = [];
  for (const k of Object.keys(BAGS)) for (const w of BAGS[k]) if (new RegExp('\\b' + w.replace(/ /g, '\\s+') + 's?\\b').test(t)) out.push(w);
  return [...new Set(out)];
};
H('act:bounties', async (e, v) => {
  const m = await acct(), c = await pickChar(m, v && v.char ? ID(v.char) : '');
  const pr = await api(pbase(m) + '?components=201,301');
  const items = (((pr.characterInventories || {}).data || {})[c] || {}).items || [];
  const ob = (pr.itemComponents && pr.itemComponents.objectives && pr.itemComponents.objectives.data) || {};
  const cand = items.filter((x) => x.bucketHash === 1345459588 && x.itemInstanceId).slice(0, 80);
  const defsA = await pool(cand, 8, (x) => itemInfo(x.itemHash));
  const out = [];
  for (let k = 0; k < cand.length; k++) {
    const x = cand[k], d = defsA[k];
    if (!d || !(d.it === 26 || d.cat.includes(1784235469))) continue;
    const os = ((ob[x.itemInstanceId] || {}).objectives) || [];
    const ds = await pool(os, 4, (o) => objInfo(o.objectiveHash));
    const obj = os.map((o, j) => ({ t: ds[j] || '', p: o.progress || 0, m: o.completionValue || 1, c: o.complete ? 1 : 0 }));
    out.push({ id: x.itemInstanceId, h: x.itemHash, n: d.n, d: d.d, i: d.i, e: x.expirationDate ? Date.parse(x.expirationDate) || 0 : 0, obj, tags: tagsOf(d.n + ' ' + d.d + ' ' + obj.map((o) => o.t).join(' ')) });
  }
  return { bounties: out };
});

const VENDORS = { xur: 2190858386 }, VDEF = {};
async function vendorDef(h) {
  if (!VDEF[h]) await idc();
  if (VDEF[h]) return VDEF[h];
  try {
    const x = await ent('DestinyVendorDefinition', h), dp = x.displayProperties || {}; idSave();
    return (VDEF[h] = { n: dp.name || '', sub: dp.subtitle || '', id: x.vendorIdentifier || '', cats: (x.displayCategories || []).map((c) => (c.displayProperties && c.displayProperties.name) || ''), fail: x.failureStrings || [], dst: [...new Set((x.locations || []).map((q) => q.destinationHash).filter(Boolean))].slice(0, 4) });
  } catch (e) { return (VDEF[h] = { n: '', sub: '', id: '', cats: [], fail: [], dst: [], bad: 1 }); }
}
const vtitle = (t) => String(t).toLowerCase().split('_').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
function vkind(d) {
  if (/^SUBCLASS_/.test(d.id)) return 'skip';
  if (/FOCUSING|ATTUNEMENT|DECODING/.test(d.id) || /attunement|decoding/i.test(d.n)) return 'focus';
  if (/exotic archive/i.test(d.sub)) return 'arch';
  return d.sub ? 'npc' : 'other';
}
function vlabel(d) {
  const m = /^(.+)_(WEAPON|ARMOR)_FOCUSING$/.exec(d.id || '');
  if (m) return vtitle(m[1]) + ': ' + d.n + ' focusing';
  return d.n;
}
H('act:vendors', async (e, v) => {
  const m = await acct(), c = await pickChar(m, v && v.char ? ID(v.char) : '');
  const r = await api(pbase(m) + `Character/${c}/Vendors/?components=400`);
  const hs = Object.keys((r.vendors && r.vendors.data) || {}).filter((h) => r.vendors.data[h].enabled !== false).slice(0, 260).map(Number);
  const ds = await pool(hs, 12, (h) => vendorDef(h));
  const out = [], seen = {};
  hs.forEach((h, k) => {
    const d = ds[k]; if (!d || !d.n) return;
    const kind = vkind(d); if (kind === 'skip') return;
    let n = vlabel(d); const key = n + '|' + d.sub;
    if (seen[key]) { seen[key]++; n += ' (' + seen[key] + ')'; } else seen[key] = 1;
    out.push({ h, n, sub: d.sub, k: kind, d });
  });
  const cnt = {}; out.forEach((o) => { cnt[o.n] = (cnt[o.n] || 0) + 1; });
  for (const o of out) {
    if (cnt[o.n] < 2) continue;
    const places = (await Promise.all((o.d.dst || []).map(dname))).filter(Boolean);
    const dares = places.some((p) => /eternity/i.test(p)) || /ETERNITY|DARES/.test(o.d.id) || /eternity|dares/i.test(o.d.n + ' ' + o.d.sub);
    o.n += ' · ' + (dares ? 'Dares of Eternity' : places[0] && !/^xûr|^xur/i.test(o.n) ? places[0] : /^x[uû]r/i.test(o.n) ? 'Tower' : (o.sub || places[0] || ''));
  }
  out.forEach((o) => { delete o.d; });
  return { vendors: out };
});
const SETF = () => path.join(app.getPath('userData'), 'armorsets.json');
let SETC = null;
H('arm:sets', async (e, v) => {
  OBJ(v); const hs = [...new Set(ARR(v.h, 3000).map(HASH))];
  if (!SETC) { try { SETC = JSON.parse(fs.readFileSync(SETF(), 'utf8')); } catch (er) { SETC = {}; } SETC.i = SETC.i || {}; SETC.s = SETC.s || {}; }
  const todo = hs.filter((h) => SETC.i[h] === undefined);
  await pool(todo, 10, async (h) => { const d = await entDef('DestinyInventoryItemDefinition', h); if (d) SETC.i[h] = (d.equippingBlock && d.equippingBlock.equipableItemSetHash) || 0; });
  const sets = [...new Set(hs.map((h) => SETC.i[h]).filter(Boolean))].filter((sh) => !SETC.s[sh]);
  await pool(sets, 6, async (sh) => {
    const sd = await entDef('DestinyEquipableItemSetDefinition', sh); if (!sd) return;
    const perks = [];
    for (const q of sd.setPerks || []) { const pd = await entDef('DestinySandboxPerkDefinition', q.sandboxPerkHash), dp = (pd && pd.displayProperties) || {}; perks.push({ rc: q.requiredSetCount || 0, n: dp.name || '', d: String(dp.description || '').slice(0, 300) }); }
    SETC.s[sh] = { n: (sd.displayProperties && sd.displayProperties.name) || 'Armor set', p: perks.sort((a, b) => a.rc - b.rc) };
  });
  if (todo.length || sets.length) { try { fs.writeFileSync(SETF(), JSON.stringify(SETC)); } catch (er) {   } }
  const items = {}, used = {}; hs.forEach((h) => { const sh = SETC.i[h]; if (sh) { items[h] = sh; used[sh] = SETC.s[sh]; } });
  return { items, sets: used };
});
const DSTN = {};
async function dname(h) { if (DSTN[h] === undefined) await idc(); if (DSTN[h] === undefined) { idSave(); try { DSTN[h] = ((await ent('DestinyDestinationDefinition', h)).displayProperties || {}).name || ''; } catch (er) { DSTN[h] = ''; } } return DSTN[h]; }
H('act:xur', async (e, v) => {
  const m = await acct(), c = await pickChar(m, v && v.char ? ID(v.char) : '');
  const r = await api(pbase(m) + `Character/${c}/Vendors/?components=400`);
  const hs = Object.keys((r.vendors && r.vendors.data) || {}).map(Number);
  const ds = await pool(hs, 12, (h) => vendorDef(h));
  const pick = [];
  hs.forEach((h, k) => { const d = ds[k]; if (d && d.n && (/x[uû]r|strange|agent of the nine/i.test(d.n + ' ' + d.sub) || /XUR|STRANGE|NINE/.test(d.id))) pick.push({ h, d }); });
  const out = [];
  for (const { h, d } of pick) {
    const places = (await Promise.all((d.dst || []).map(dname))).filter(Boolean);
    const dares = places.some((p) => /eternity/i.test(p)) || /ETERNITY|DARES/.test(d.id) || /eternity|dares/i.test(d.n + ' ' + d.sub);
    out.push({ h, n: vlabel(d), sub: d.sub, where: dares ? 'dares' : 'tower', places, on: r.vendors.data[h].enabled !== false });
  }
  return { vendors: out };
});
H('act:vendor', async (e, v) => {
  OBJ(v);
  const vh = v.vendor !== undefined ? (VENDORS[TXT(v.vendor, 12)] || (() => { throw bad(); })()) : HASH(v.h);
  const m = await acct(), c = await pickChar(m, v.char ? ID(v.char) : '');
  const vd = await vendorDef(vh);
  vd.label = vlabel(vd);
  let r;
  try { r = await api(pbase(m) + `Character/${c}/Vendors/${vh}/?components=400,401,402,305,310`); }
  catch (er) { if (/not|exist|unavailable|1627|1623/i.test(String(er.message))) return { name: vd.label || vd.n || 'Vendor', items: [], off: 1 }; throw er; }
  const sales = (r.sales && r.sales.data) || {}, sk = (r.itemComponents && r.itemComponents.sockets && r.itemComponents.sockets.data) || {}, rp = (r.itemComponents && r.itemComponents.reusablePlugs && r.itemComponents.reusablePlugs.data) || {};
  const idx = Object.keys(sales).slice(0, 220);
  const catOf = {}, order = {};
  (((r.categories && r.categories.data) || {}).categories || []).forEach((cg, ci) => { (cg.itemIndexes || []).forEach((i) => { catOf[i] = vd.cats[cg.displayCategoryIndex] || 'Other'; order[i] = ci; }); });
  const infos = await pool(idx, 10, (k) => itemInfo(sales[k].itemHash));
  const curs = new Set(); idx.forEach((k) => (sales[k].costs || []).forEach((q) => curs.add(q.itemHash)));
  const cl = [...curs].slice(0, 30), cinf = await pool(cl, 8, (h) => itemInfo(h)), cn = {}, ci = {}; cl.forEach((h, j) => { cn[h] = (cinf[j] && cinf[j].n) || 'Currency'; ci[h] = (cinf[j] && cinf[j].i) || ''; });
  const items = [];
  idx.forEach((k, j) => {
    const s = sales[k], f = infos[j]; if (!f || !f.n) return;
    const pk = new Set();
    ((sk[k] || {}).sockets || []).forEach((q) => q && q.plugHash && pk.add(q.plugHash));
    Object.values(((rp[k] || {}).plugs) || {}).forEach((arr) => (arr || []).forEach((q) => q && q.plugItemHash && pk.add(q.plugItemHash)));
    const why = (s.failureIndexes || []).map((i) => vd.fail[i]).filter(Boolean)[0] || '';
    items.push({ h: s.itemHash, n: f.n, i: f.i, t: f.t, r: f.r, q: s.quantity || 1, c: catOf[k] || 'Other', o: order[k] === undefined ? 999 : order[k], x: String(why).slice(0, 80), pv: f.pv && f.pv !== vh ? f.pv : 0, costs: (s.costs || []).map((q) => ({ n: cn[q.itemHash] || 'Currency', q: q.quantity || 0, i: ci[q.itemHash] || '' })), pk: [...pk].slice(0, 40) });
  });
  items.sort((a, b) => a.o - b.o);
  return { name: vd.label || vd.n || 'Vendor', items };
});



async function sumChars(m, ch, suffix) {
  const parts = await pool(ch, 3, async (c) => {
    let err; for (let t = 0; t < 3; t++) { try { return await api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Character/${c}/Stats/${suffix}/`); } catch (e) { err = e; await new Promise((r) => setTimeout(r, 400 * (t + 1))); } }
    throw err;
  });
  if (ch.length && !parts.some(Boolean)) throw new Error('Bungie did not return your weapon stats. Try again in a moment.');
  return parts.filter(Boolean);
}
H('act:weapons', async () => {
  const m = await acct(), df = await defs();
  let ch = await charList(m);
  try {
    const r = await api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Stats/`);
    for (const c of r.characters || []) if (c.characterId && /^\d+$/.test(String(c.characterId)) && !ch.includes(String(c.characterId))) ch.push(String(c.characterId));
  } catch (e) {   }
  const parts = await sumChars(m, ch, 'UniqueWeapons'), tot = {};
  parts.forEach((p) => (p.weapons || []).forEach((w) => {
    const k = w.referenceId, v = w.values || {}; if (!k) return;
    const o = (tot[k] = tot[k] || { h: k, k: 0, p: 0 });
    o.k += ((v.uniqueWeaponKills || {}).basic || {}).value || 0; o.p += ((v.uniqueWeaponPrecisionKills || {}).basic || {}).value || 0;
  }));
  const all = Object.values(tot).filter((o) => o.k > 0);
  const S = wsLoad(), sc = [];
  if (S.m === m.membershipId) for (const k in S.w) if (!tot[k] && S.w[k][0] > 0) sc.push({ h: k, k: S.w[k][0], p: S.w[k][1] });
  const miss = all.concat(sc).filter((o) => !df.d[o.h]).slice(0, 3000);
  await pool(miss, 8, (o) => itemInfo(o.h));
  const by = {}, exo = new Set();
  const addW = (o, scanned) => {
    const d = df.d[o.h] || ITD[o.h] || {}, known = d.n && d.n !== 'Item', n = known ? d.n : 'Unknown weapon', t = d.t || '', key = known ? n.toLowerCase() + '|' + t : 'h|' + o.h;
    if (scanned && exo.has(key)) return;
    if (!scanned) exo.add(key);
    const x = (by[key] = by[key] || { h: o.h, n, i: d.i || '', t, k: 0, p: 0, best: 0 });
    x.k += o.k; x.p += o.p; if (o.k > x.best) { x.best = o.k; x.h = o.h; if (d.i) x.i = d.i; }
  };
  all.forEach((o) => addW(o, false));
  sc.forEach((o) => addW(o, true));
  return { weapons: Object.values(by).sort((a, b) => b.k - a.k).map((x) => ({ h: x.h, n: x.n, i: x.i, t: x.t, k: Math.round(x.k), p: Math.round(x.p) })) };
});
let WSC = null, HIST2 = null;
const wsFile = () => apath('wstats.json');
function wsLoad() {
  if (!WSC) { try { WSC = JSON.parse(fs.readFileSync(wsFile(), 'utf8')) || {}; } catch (e) { WSC = {}; } }
  if (!WSC.done || !WSC.w || !WSC.bad) { WSC.done = {}; WSC.w = {}; WSC.bad = {}; }
  return WSC;
}
function wsSave() { try { fs.writeFileSync(wsFile(), JSON.stringify(WSC)); } catch (e) {   } }
H('act:wscan', async () => {
  const m = await acct(); let S = wsLoad();
  if (S.m !== m.membershipId) { WSC = { m: m.membershipId, done: {}, w: {}, bad: {} }; S = WSC; }
  const ch = await charList(m);
  try {
    const r = await api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Stats/`);
    for (const c of r.characters || []) if (c.characterId && /^\d+$/.test(String(c.characterId)) && !ch.includes(String(c.characterId))) ch.push(String(c.characterId));
  } catch (e) {   }
  if (!HIST2 || HIST2.m !== m.membershipId || Date.now() - HIST2.at > 600000) HIST2 = { m: m.membershipId, at: Date.now(), runs: await histAll(m, ch, 0, 12000) };
  const mine = new Set(ch.map(String)), seen = new Set(), need = [];
  for (const x of HIST2.runs) {
    const id = x.activityDetails && x.activityDetails.instanceId; if (!id || seen.has(id) || !hv(x, 'kills')) continue;
    seen.add(id);
    if (!S.done[id] && (S.bad[id] || 0) < 2) need.push(id);
  }
  const batch = need.slice(0, 150);
  await pool(batch, 6, async (id) => {
    try {
      const p = await pgcr(id);
      for (const e of p.entries || []) {
        const cid = String(e.characterId || ''), mid = String(((e.player || {}).destinyUserInfo || {}).membershipId || '');
        if (!mine.has(cid) && mid !== String(m.membershipId)) continue;
        for (const w of (e.extended && e.extended.weapons) || []) {
          const k = w.referenceId; if (!k) continue;
          const v = w.values || {}, o = (S.w[k] = S.w[k] || [0, 0]);
          o[0] += ((v.uniqueWeaponKills || {}).basic || {}).value || 0; o[1] += ((v.uniqueWeaponPrecisionKills || {}).basic || {}).value || 0;
        }
      }
      S.done[id] = 1;
    } catch (e) { S.bad[id] = (S.bad[id] || 0) + 1; }
  });
  if (batch.length) wsSave();
  return { left: need.length - batch.length, total: seen.size, scanned: seen.size - (need.length - batch.length) };
});
const SWRP = {};
function swr(name, fn) {
  const f = apath(name); let o = null;
  try { o = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { o = null; }
  const run = () => SWRP[f] || (SWRP[f] = fn().then((v) => { if (v) fs.promises.writeFile(f, JSON.stringify({ at: Date.now(), v })).catch(() => {}); return v; }).finally(() => { delete SWRP[f]; }));
  if (o && o.v && Date.now() - o.at < 12 * 3600000) { if (Date.now() - o.at > 10 * 60000) run().catch(() => {}); return Promise.resolve(o.v); }
  return run();
}
const PT_MODES = [['Story', 2], ['Strikes', 18], ['Patrol', 6], ['Raids', 4], ['Dungeons', 82], ['Lost Sectors', 87], ['Gambit', 63], ['Crucible', 5], ['Private matches', 32], ['PvE', 7]];
const PT_HIDE = new Set(['PvE', 'Private matches']);
H('act:playtime', () => swr('playtime.json', playtimeNow));
async function playtimeNow() {
  const m = await acct(), base = `/Destiny2/${m.membershipType}/Account/${m.membershipId}/`;
  const [pr, st] = await Promise.all([api(pbase(m) + '?components=200'), api(base + 'Stats/')]);
  const cd = (pr.characters && pr.characters.data) || {};
  const sec = (o) => ((((o || {}).allTime || {}).secondsPlayed || {}).basic || {}).value || 0;
  const all = st.mergedAllCharacters || {}, delSec = sec((st.mergedDeletedCharacters || {}).merged);
  const ids = [...new Set([...Object.keys(cd), ...(st.characters || []).map((c) => String(c.characterId)).filter((c) => /^\d+$/.test(c))])];
  const first = (r) => { const v = r && Object.values(r).find((q) => q && q.allTime); return v ? sec(v) : 0; };
  const jobs = []; ids.forEach((c) => PT_MODES.forEach(([n, md]) => jobs.push([c, n, md])));
  const got = await pool(jobs, 10, async ([c, n, md]) => { try { return first(await api(base + `Character/${c}/Stats/?modes=${md}&periodType=2`)); } catch (e) { return -1; } });
  const per = {}, tot = {}; let bad = 0;
  jobs.forEach(([c, n], i) => { const v = got[i]; if (v < 0) { bad++; return; } (per[c] = per[c] || {})[n] = v; tot[n] = (tot[n] || 0) + v; });
  const pm = 'Private matches'; tot.Crucible = (tot.Crucible || 0) + (tot[pm] || 0); Object.values(per).forEach((p) => { p.Crucible = (p.Crucible || 0) + (p[pm] || 0); });
  try {
    const L = HISTC && Date.now() - HISTC.at < 30 * 60000 ? HISTC.pvp : await histAll(m, ids, 5, 3000), hp = {}; let ht = 0;
    L.forEach((x) => { const v = hv(x, 'timePlayedSeconds'); hp[x._c] = (hp[x._c] || 0) + v; ht += v; });
    if (ht > (tot.Crucible || 0)) { tot.Crucible = ht; Object.keys(hp).forEach((c) => { const q = (per[c] = per[c] || {}); q.Crucible = Math.max(q.Crucible || 0, hp[c]); }); }
  } catch (e) {   }
  const byId = {}; (st.characters || []).forEach((c) => { byId[c.characterId] = c; });
  const rows = Object.values(cd).map((x) => {
    const s = byId[x.characterId] || {}, p = per[x.characterId] || {};
    return { id: x.characterId, cls: x.classType, light: x.light, em: x.emblemBackgroundPath || '', mp: (Number(x.minutesPlayedTotal) || 0) * 60, act: sec(s.merged), pve: p.PvE || 0, pvp: p.Crucible || 0, last: Date.parse(x.dateLastPlayed) || 0 };
  }).sort((a, b) => b.act - a.act);
  const live = rows.reduce((t, r) => t + r.mp, 0), total = live + delSec, acts = sec(all.merged);
  const typeSum = PT_MODES.filter(([n]) => !PT_HIDE.has(n)).reduce((t, [n]) => t + (tot[n] || 0), 0);
  const types = PT_MODES.filter(([n]) => !PT_HIDE.has(n)).map(([n]) => ({ n, s: tot[n] || 0 })).filter((q) => q.s > 0);
  if (acts > typeSum) types.push({ n: 'Other', s: acts - typeSum });
  let days = [];
  try {
    const ymd = (t) => new Date(t).toISOString().slice(0, 10), now = Date.now(), d0 = ymd(now - 29 * 864e5), d1 = ymd(now), acc = {};
    const parts = await pool(ids, 6, async (c) => { try { return await api(base + `Character/${c}/Stats/?periodType=1&daystart=${d0}&dayend=${d1}`); } catch (e) { return null; } });
    parts.forEach((r) => { if (!r) return; ['allPvE', 'allPvP'].forEach((k) => (((r[k] || {}).daily) || []).forEach((q) => { const d = String(q.period || '').slice(0, 10); if (d) acc[d] = (acc[d] || 0) + ((((q.values || {}).secondsPlayed || {}).basic || {}).value || 0); })); });
    for (let i = 29; i >= 0; i--) { const d = ymd(now - i * 864e5); days.push({ d, s: acc[d] || 0 }); }
    if (!days.some((q) => q.s > 0)) days = [];
  } catch (e) { days = []; }
  rows.forEach((r) => { r.pve = Math.max(0, Math.min(r.pve, r.act - r.pvp)); });
  return { rows, del: delSec, live, total, acts, idle: Math.max(0, total - acts), pve: Math.max(0, Math.min(tot.PvE || 0, acts - (tot.Crucible || 0))), pvp: tot.Crucible || 0, types, days, bad, at: Date.now() };
}
H('act:totals', async () => {
  const m = await acct();
  const r = await api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Stats/`);
  const a = (((r.mergedAllCharacters || {}).merged || {}).allTime) || {}, g = (k) => (a[k] && a[k].basic && a[k].basic.value) || 0;
  return { kills: g('kills'), deaths: g('deaths'), precision: g('precisionKills'), secs: g('secondsPlayed'), cleared: g('activitiesCleared'), at: Date.now() };
});

let ACTS = null;
async function actsDefs() {
  const mf = await manifest(), v = mf.version + '.a6';
  if (ACTS && ACTS.v === v) return ACTS;
  const f = path.join(app.getPath('userData'), 'acts.json');
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (ACTS = o); } catch (e) {   }
  send('Downloading raid and dungeon data. This only happens on the first run and after game updates.');
  const o = { v, a: {}, p: {}, ls: {}, rw: {} };
  await table(mf.jsonWorldComponentContentPaths.en.DestinyActivityDefinition, (k, x) => {
    const n = x.displayProperties && x.displayProperties.name; if (!n) return;
    if (!x.redacted && !/^(classified|redacted)$/i.test(n)) { const bn = n.replace(/^lost sector\s*[:\-]\s*/i, 'Lost Sector: ').replace(/\s*:\s*matchmade\s*$/i, '').replace(/\s*[:(\-–]\s*(normal|master|prestige|legend|contest|standard|expert|hard|heroic|explorer|eternity|ultimatum|customi[sz]e)\b.*$/i, '').replace(/\s+\([^)]*\)\s*$/, '').trim().slice(0, 60); for (const r of x.rewards || []) for (const q of r.rewardItems || []) { const h = q.itemHash; if (!h) continue; const l = (o.rw[h] = o.rw[h] || []); if (l.length < 8 && !l.includes(bn)) l.push(bn); } }
    if (x.directActivityModeType === 87 || (x.activityModeTypes || []).includes(87)) o.ls[k] = { n, img: x.pgcrImage || '', l: x.activityLightLevel || 0, dest: x.destinationHash || 0, rw: [...new Set((x.rewards || []).flatMap((r) => (r.rewardItems || []).map((q) => q.itemHash)).filter(Boolean))].slice(0, 8) };
    if (/^featured\s+(reprise|encore)\b/i.test(n)) o.p[k] = { n, img: x.pgcrImage || '' };
    const t = x.activityTypeHash; if (t !== 2043403989 && t !== 608898761) return;
    o.a[k] = { n, t: t === 2043403989 ? 'raid' : 'dungeon', img: x.pgcrImage || '', l: x.activityLightLevel || 0 };
  });
  fs.writeFileSync(f, JSON.stringify(o));
  return (ACTS = o);
}
H('act:clears', async () => {
  const m = await acct(), ch = await charList(m), ad = await actsDefs();
  const parts = await sumChars(m, ch, 'AggregateActivityStats'), g = {};
  parts.forEach((p) => (p.activities || []).forEach((a) => {
    const d = ad.a[a.activityHash]; if (!d) return;
    const v = a.values || {}, c = ((v.activityCompletions || {}).basic || {}).value || 0, ms = ((v.fastestCompletionMsForActivity || {}).basic || {}).value || 0;
    const base = d.n.replace(/\s*[:(\-–]\s*(normal|master|prestige|legend|contest|standard|expert|hard|heroic|explorer|eternity|ultimatum|customi[sz]e)\b.*$/i, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    const o = (g[d.t + '|' + base] = g[d.t + '|' + base] || { n: base, t: d.t, c: 0, mc: 0, f: 0, img: '' });
    const master = /master|prestige/i.test(d.n);
    o.c += c; if (master) o.mc += c;
    if (ms > 0 && (!o.f || ms < o.f)) o.f = ms;
    if (d.img && !o.img) o.img = d.img;
  }));
  return { rows: Object.values(g).filter((o) => o.c > 0).sort((a, b) => (a.t === b.t ? b.c - a.c : a.t < b.t ? -1 : 1)).map((o) => ({ ...o, c: Math.round(o.c), mc: Math.round(o.mc) })) };
});

async function repPost(p, body) {
  const c = rd(), r = await fetch(BASE + '/Platform' + p, { method: 'POST', headers: { 'X-API-Key': c.apiKey, 'User-Agent': UA, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await readJson(r); if (j.ErrorCode !== 1) throw new Error(j.Message || 'Bungie error ' + j.ErrorCode); return j.Response;
}
const repPick = (ms) => (ms || []).find((d) => !d.crossSaveOverride || d.crossSaveOverride === d.membershipType) || (ms || [])[0];
H('rep:find', async (e, v) => {
  OBJ(v); const q = TXT(v.q, 60).trim(); if (q.length < 2) return [];
  const m = /^(.+)#(\d{1,4})$/.exec(q);
  if (m) {
    const r = await repPost('/Destiny2/SearchDestinyPlayerByBungieName/-1/', { displayName: m[1].trim(), displayNameCode: Number(m[2]) });
    const p = repPick(r); return p ? [{ mt: p.membershipType, mid: String(p.membershipId), n: String(p.bungieGlobalDisplayName || p.displayName || '').slice(0, 40), code: pad4(p.bungieGlobalDisplayNameCode), icon: bpath(p.iconPath) }] : [];
  }
  const r = await repPost('/User/Search/GlobalName/0/', { displayNamePrefix: q });
  return ((r && r.searchResults) || []).slice(0, 12).map((u) => { const p = repPick(u.destinyMemberships); return p ? { mt: p.membershipType, mid: String(p.membershipId), n: String(u.bungieGlobalDisplayName || '').slice(0, 40), code: pad4(u.bungieGlobalDisplayNameCode), icon: bpath(p.iconPath) } : null; }).filter(Boolean);
});
const REPC = new Map();
async function repChars(mt, mid) {
  const k = mt + '|' + mid, c = REPC.get(k); if (c && Date.now() - c.at < 600000) return c;
  const acc = await api(`/Destiny2/${mt}/Account/${mid}/Stats/`, false);
  const all = ((acc && acc.characters) || []).map((x) => ({ id: String(x.characterId), del: !!x.deleted }));
  let pr = {}; try { pr = await api(`/Destiny2/${mt}/Profile/${mid}/?components=100,200`, false); } catch (er) {   }
  const cd = (pr.characters && pr.characters.data) || {}, pp = (pr.profile && pr.profile.data && pr.profile.data.userInfo) || {};
  const chars = all.map((x) => { const q = cd[x.id]; return { ...x, cls: q ? q.classType : -1, light: q ? q.light : 0, em: q ? bpath(q.emblemBackgroundPath) : '', last: q ? Date.parse(q.dateLastPlayed) || 0 : 0 }; });
  const o = { at: Date.now(), chars, n: pp.bungieGlobalDisplayName || pp.displayName || '', code: pad4(pp.bungieGlobalDisplayNameCode) };
  if (REPC.size > 50) REPC.clear(); REPC.set(k, o); return o;
}
H('rep:clears', async (e, v) => {
  OBJ(v); const mt = INT(v.mt, 0, 300), mid = ID(v.mid), ad = await actsDefs(), P = await repChars(mt, mid);
  const parts = await pool(P.chars, 3, async (c) => { for (let t = 0; t < 3; t++) { try { return await api(`/Destiny2/${mt}/Account/${mid}/Character/${c.id}/Stats/AggregateActivityStats/`, false); } catch (er) { if (t === 2) return null; await new Promise((r) => setTimeout(r, 400 * (t + 1))); } } return null; });
  const g = {};
  parts.forEach((p, ci) => ((p && p.activities) || []).forEach((a) => {
    const d = ad.a[a.activityHash]; if (!d) return;
    const vv = a.values || {}, c = ((vv.activityCompletions || {}).basic || {}).value || 0, ms = ((vv.fastestCompletionMsForActivity || {}).basic || {}).value || 0, sec = ((vv.activitySecondsPlayed || {}).basic || {}).value || 0, k = ((vv.activityKills || {}).basic || {}).value || 0;
    const base = clrBase(d.n), o = (g[d.t + '|' + base] = g[d.t + '|' + base] || { n: base, t: d.t, c: 0, mc: 0, f: 0, s: 0, k: 0, img: '' });
    o.c += c; if (/master|prestige/i.test(d.n)) o.mc += c; o.s += sec; o.k += k;
    if (ms > 0 && (!o.f || ms < o.f)) o.f = ms;
    if (d.img && !o.img) o.img = d.img;
  }));
  const rows = Object.values(g).filter((o) => o.c > 0).sort((a, b) => (a.t === b.t ? b.c - a.c : a.t < b.t ? -1 : 1)).map((o) => ({ ...o, c: Math.round(o.c), mc: Math.round(o.mc) }));
  return { mt, mid, n: P.n, code: P.code, chars: P.chars, rows, priv: parts.every((p) => !p) };
});
const REPPG = new Map();
H('rep:runs', async (e, v) => {
  OBJ(v); const mt = INT(v.mt, 0, 300), mid = ID(v.mid), name = TXT(v.n, 120), t = v.t === 'raid' ? 'raid' : 'dungeon';
  const ad = await actsDefs(), P = await repChars(mt, mid), mode = t === 'raid' ? 4 : 82, all = [];
  await pool(P.chars, 3, async (c) => {
    for (let page = 0; page < 10; page++) {
      let r; try { r = await api(`/Destiny2/${mt}/Account/${mid}/Character/${c.id}/Stats/Activities/?mode=${mode}&count=250&page=${page}`, false); } catch (er) { break; }
      const a = (r && r.activities) || []; a.forEach((x) => { const d = ad.a[x.activityDetails && x.activityDetails.referenceId]; if (d && d.t === t && clrBase(d.n) === name) { x._c = c.id; all.push(x); } });
      if (a.length < 250) break;
    }
  });
  all.sort((a, b) => String(b.period).localeCompare(String(a.period)));
  const isOk = (x) => hv(x, 'completed') === 1 && hv(x, 'completionReason') === 0;
  const quick = all.filter(isOk).sort((a, b) => hv(a, 'activityDurationSeconds') - hv(b, 'activityDurationSeconds')).slice(0, 15);
  const need = [...new Set([...quick, ...all.filter((x) => isOk(x) && (hv(x, 'playerCount') <= 3 || hv(x, 'deaths') === 0))])].filter((x) => !REPPG.has(x.activityDetails.instanceId));
  await pool(need.slice(0, v.more ? 120 : 60), 6, async (x) => {
    const id = x.activityDetails.instanceId;
    try {
      const p = await pgcr(id), ents = p.entries || [], ids = new Set(ents.map((q) => ((q.player || {}).destinyUserInfo || {}).membershipId).filter(Boolean));
      REPPG.set(id, { fresh: p.activityWasStartedFromBeginning !== false, np: ids.size, flaw: ents.length > 0 && ents.every((q) => hv(q, 'deaths') === 0) });
    } catch (er) {   }
  });
  if (REPPG.size > 20000) REPPG.clear();
  const tagOf = (x) => { const f = REPPG.get(x.activityDetails.instanceId); if (!f || !f.fresh) return ''; const sz = f.np === 1 ? 'Solo' : f.np === 2 ? 'Duo' : f.np === 3 ? 'Trio' : ''; return [sz, f.flaw ? 'Flawless' : ''].filter(Boolean).join(' '); };
  const runs = all.map((x) => { const d = ad.a[x.activityDetails.referenceId]; return { id: x.activityDetails.instanceId, at: Date.parse(x.period) || 0, c: x._c, v: d.n, img: d.img, ok: isOk(x) ? 1 : 0, dur: hv(x, 'activityDurationSeconds'), k: hv(x, 'kills'), d: hv(x, 'deaths'), pc: hv(x, 'playerCount'), tag: isOk(x) ? tagOf(x) : '' }; });
  const clears = runs.filter((r) => r.ok), durs = clears.filter((r) => { const f = REPPG.get(r.id); return f && f.fresh; }).map((r) => r.dur).filter((x) => x > 0), tags = {};
  clears.forEach((r) => { if (r.tag) tags[r.tag] = (tags[r.tag] || 0) + 1; });
  const left = all.filter((x) => isOk(x) && (hv(x, 'playerCount') <= 3 || hv(x, 'deaths') === 0) && !REPPG.has(x.activityDetails.instanceId)).length;
  return { n: name, t, img: (runs.find((r) => r.img) || {}).img || '', total: runs.length, clears: clears.length, full: clears.filter((r) => { const f = REPPG.get(r.id); return f && f.fresh; }).length, fastest: durs.length ? Math.min(...durs) : 0, time: runs.reduce((a, r) => a + r.dur, 0), first: clears.length ? clears[clears.length - 1].at : 0, last: clears.length ? clears[0].at : 0, tags, left, chars: P.chars, runs: runs.slice(0, 300) };
});

const TRIALS_MODE = 84;
const trialsReset = () => { const d = new Date(); const day = d.getUTCDay(); let back = (day - 2 + 7) % 7; const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back, 17)); if (r > d) r.setUTCDate(r.getUTCDate() - 7); return r.getTime(); };
async function trialsMetrics(df) {
  const SD = sdc(df); if (SD.e.trmet2) return SD.e.trmet2;
  const m = await manifest(), P = m.jsonWorldComponentContentPaths.en, out = [];
  if (P.DestinyMetricDefinition) await table(P.DestinyMetricDefinition, (k, x) => {
    const n = ((x.displayProperties || {}).name || '').trim(), tr = (x.traitIds || []).join(' ');
    const ds = (x.displayProperties || {}).description || '';
    if (n && (/trials/i.test(tr) || /trials|osiris|lighthouse/i.test(n + ' ' + ds))) out.push({ h: +k, n, d: ds.slice(0, 160), i: (x.displayProperties || {}).icon || '', t: tr });
  });
  SD.e.trmet2 = out; sdSave(); return out;
}
async function sdName(df, tbl, h) {
  const SD = sdc(df), k = 'nm' + tbl + h; if (SD.e[k] !== undefined) return SD.e[k];
  try { const o = await api('/Destiny2/Manifest/' + tbl + '/' + h + '/', false), dp = o.displayProperties || {}; SD.e[k] = { n: dp.name || '', i: dp.icon || '', img: o.pgcrImage || '' }; sdSave(); return SD.e[k]; } catch (e) { return { n: '', i: '', img: '' }; }
}
async function repLoadout(df, pr) {
  const cd = (pr.characters && pr.characters.data) || {};
  const lastC = Object.values(cd).sort((a, b) => (Date.parse(b.dateLastPlayed) || 0) - (Date.parse(a.dateLastPlayed) || 0))[0];
  if (!lastC) return null;
  const eq = ((((pr.characterEquipment || {}).data || {})[lastC.characterId]) || {}).items || [], socks = ((pr.itemComponents || {}).sockets || {}).data || {};
  const WB = [1498876634, 2465295065, 953998645], AB = [3448274439, 3551918588, 14239492, 20886954, 1585787867], SUB = 3284755031;
  const perksOf = (it) => (((socks[it.itemInstanceId] || {}).sockets) || []).map((q) => q.plugHash && df.p[q.plugHash]).filter((p) => p && /^frames$|^barrels$|^magazines|^tubes|^arrows|^batteries|^blades|^guards|^scopes/i.test(p.c || '') && p.n).slice(0, 4).map((p) => ({ n: p.n, i: p.i || '' }));
  const w = WB.map((b) => eq.find((it) => it.bucketHash === b)).filter(Boolean).map((it) => { const d = df.d[it.itemHash] || {}; return { n: d.n || 'Weapon', i: d.i || '', t: d.t || '', r: d.r || '', perks: perksOf(it) }; });
  const exo = eq.filter((it) => AB.includes(it.bucketHash)).map((it) => df.d[it.itemHash]).find((d) => d && d.r === 'Exotic');
  const subIt = eq.find((it) => it.bucketHash === SUB);
  const sub = subIt ? (df.d[subIt.itemHash] || df.g[subIt.itemHash] || await sdName(df, 'DestinyInventoryItemDefinition', subIt.itemHash)) : null;
  return { cls: lastC.classType, light: lastC.light || 0, em: bpath(lastC.emblemBackgroundPath), sub: sub ? { n: sub.n || '', i: sub.i || '' } : null, w, ex: exo ? { n: exo.n, i: exo.i || '', t: exo.t || '' } : null, last: Date.parse(lastC.dateLastPlayed) || 0 };
}
async function repWeps(df, all, P, mid) {
  const val = (o, k) => (((o || {})[k] || {}).basic || {}).value || 0;
  const wk2 = {}; let team = [];
  const ids = new Set(P.chars.map((c) => c.id));
  await pool(all.slice(0, 10), 5, async (x) => {
    try {
      const pg = await pgcr(x.activityDetails.instanceId), ents = pg.entries || [];
      const me = ents.find((q) => ids.has(String(q.characterId))); if (!me) return;
      (((me.extended || {}).weapons) || []).forEach((wpn) => { const h = wpn.referenceId, k = val(wpn.values, 'uniqueWeaponKills'); if (!k) return; const d = df.d[h] || {}; const o = (wk2[h] = wk2[h] || { n: d.n || 'Weapon', i: d.i || '', t: d.t || '', k: 0, g: 0 }); o.k += k; o.g++; });
      if (x === all[0]) {
        const myTeam = val(me.values, 'team');
        team = ents.filter((q) => q !== me && val(q.values, 'team') === myTeam).map((q) => { const u = (q.player || {}).destinyUserInfo || {}; return { n: String(u.bungieGlobalDisplayName || u.displayName || '').slice(0, 40), code: pad4(u.bungieGlobalDisplayNameCode), mt: u.membershipType, mid: String(u.membershipId || ''), icon: bpath(u.iconPath) }; }).filter((q) => q.mid && q.mid !== mid).slice(0, 5);
      }
    } catch (er) {   }
  });
  return { weps: Object.values(wk2).sort((a, b) => b.k - a.k).slice(0, 6), team };
}
H('rep:me', async () => { await ensureM(); return { mt: M.membershipType, mid: String(M.membershipId), n: String(M.bungieGlobalDisplayName || M.displayName || ''), code: pad4(M.bungieGlobalDisplayNameCode) }; });
const REPCR = new Map();
H('rep:crucible', async (e, v) => {
  OBJ(v); const mt = INT(v.mt, 0, 300), mid = ID(v.mid), key = mt + '|' + mid, c0 = REPCR.get(key);
  if (c0 && !v.force && Date.now() - c0.at < 120000) return c0.d;
  const df = await defs(), P = await repChars(mt, mid);
  const val = (o, k) => (((o || {})[k] || {}).basic || {}).value || 0;
  let life = null;
  try { const st = await api(`/Destiny2/${mt}/Account/${mid}/Character/0/Stats/?modes=5&groups=1`, false); const m0 = st && Object.values(st).find((x) => x && x.allTime); if (m0) { const a = m0.allTime; life = { m: val(a, 'activitiesEntered'), w: val(a, 'activitiesWon'), k: val(a, 'kills'), d: val(a, 'deaths'), a: val(a, 'assists'), kd: val(a, 'killsDeathsRatio'), kda: val(a, 'killsDeathsAssists'), eff: val(a, 'efficiency'), best: val(a, 'bestSingleGameKills'), spree: val(a, 'longestKillSpree'), prec: val(a, 'precisionKills'), secs: val(a, 'secondsPlayed'), cr: val(a, 'combatRating') }; } } catch (er) {   }
  let pr = {}; try { pr = await api(`/Destiny2/${mt}/Profile/${mid}/?components=100,200,205,300,305`, false); } catch (er) {   }
  const load = await repLoadout(df, pr);
  const all = [];
  await pool(P.chars, 3, async (c) => {
    for (let page = 0; page < 12; page++) {
      let r; try { r = await api(`/Destiny2/${mt}/Account/${mid}/Character/${c.id}/Stats/Activities/?mode=5&count=250&page=${page}`, false); } catch (er) { break; }
      const a = (r && r.activities) || []; a.forEach((x) => { x._c = c.id; all.push(x); }); if (a.length < 250) break;
    }
  });
  all.sort((a, b) => String(b.period).localeCompare(String(a.period)));
  const won = (x) => !!(x.values && x.values.standing) && val(x.values, 'standing') === 0;
  const sum = (list) => { const t = { m: list.length, w: 0, k: 0, d: 0, a: 0 }; list.forEach((x) => { if (won(x)) t.w++; t.k += val(x.values, 'kills'); t.d += val(x.values, 'deaths'); t.a += val(x.values, 'assists'); }); t.wr = t.m ? t.w / t.m : 0; t.kd = t.d ? t.k / t.d : t.k; t.kda = t.d ? (t.k + t.a / 2) / t.d : t.k; return t; };
  const names = {};
  const nameOf = async (h) => { if (!h) return { n: '', img: '' }; if (!names[h]) names[h] = await sdName(df, 'DestinyActivityDefinition', h); return names[h]; };
  const groupBy = async (key2) => {
    const g = {}; all.forEach((x) => { const h = key2(x); if (!h) return; (g[h] = g[h] || []).push(x); });
    const hs = Object.keys(g).sort((a, b) => g[b].length - g[a].length).slice(0, 20);
    const infos = await Promise.all(hs.map((h) => nameOf(+h)));
    return hs.map((h, i) => ({ n: infos[i].n || 'Unknown', img: infos[i].img || '', ...sum(g[h]) }));
  };
  const pm = {};
  (await groupBy((x) => x.activityDetails && x.activityDetails.directorActivityHash)).filter((o) => o.n !== 'Unknown').forEach((o) => { const k = o.n.replace(/\s*:\s*(matchmade|freelance|custom).*$/i, ''); const t = pm[k]; if (!t) pm[k] = { ...o, n: k }; else { ['m', 'w', 'k', 'd', 'a'].forEach((f) => { t[f] += o[f]; }); t.wr = t.m ? t.w / t.m : 0; t.kd = t.d ? t.k / t.d : t.k; t.kda = t.d ? (t.k + t.a / 2) / t.d : t.k; } });
  const maps = (await groupBy((x) => x.activityDetails && x.activityDetails.referenceId)).slice(0, 12);
  const recent = await Promise.all(all.slice(0, 25).map(async (x) => { const mp = await nameOf(x.activityDetails.referenceId), pl = await nameOf(x.activityDetails.directorActivityHash); return { id: x.activityDetails.instanceId, map: mp.n || 'Match', mode: (pl.n || '').replace(/\s*:\s*(matchmade|freelance|custom).*$/i, ''), img: mp.img || '', at: Date.parse(x.period) || 0, win: won(x) ? 1 : 0, k: val(x.values, 'kills'), d: val(x.values, 'deaths'), a: val(x.values, 'assists'), kd: val(x.values, 'killsDeathsRatio') }; }));
  const trend = all.slice(0, 40).reverse().map((x) => ({ kd: val(x.values, 'deaths') ? val(x.values, 'kills') / val(x.values, 'deaths') : val(x.values, 'kills'), w: won(x) ? 1 : 0 }));
  const since = trialsReset(), week = sum(all.filter((x) => (Date.parse(x.period) || 0) >= since));
  let streak = 0; for (const x of all) { if (won(x)) streak++; else break; }
  const { weps, team } = await repWeps(df, all, P, mid);
  const d = { mt, mid, n: P.n, code: P.code, chars: P.chars, life, hist: sum(all), last25: sum(all.slice(0, 25)), week, streak, playlists: Object.values(pm).sort((a, b) => b.m - a.m).slice(0, 12), maps, recent, trend, load, weps, team, priv: !life && !all.length };
  if (REPCR.size > 40) REPCR.clear(); REPCR.set(key, { at: Date.now(), d });
  return d;
});
const REPTR = new Map();
H('rep:trials', async (e, v) => {
  OBJ(v); const mt = INT(v.mt, 0, 300), mid = ID(v.mid), key = mt + '|' + mid, c0 = REPTR.get(key);
  if (c0 && !v.force && Date.now() - c0.at < 120000) return c0.d;
  const df = await defs(), P = await repChars(mt, mid), live = P.chars.filter((c) => !c.del);
  const val = (o, k) => (((o || {})[k] || {}).basic || {}).value || 0;
  let pr = {}; try { pr = await api(`/Destiny2/${mt}/Profile/${mid}/?components=100,200,205,300,305,1100`, false); } catch (er) {   }
  const load = await repLoadout(df, pr);
  let flaw = [];
  try {
    const mets = ((pr.metrics || {}).data || {}).metrics || {}, defsM = await trialsMetrics(df);
    const scope = (q) => (/this week|weekly/i.test(q.d) ? 'week' : /this season|seasonal/i.test(q.d) ? 'season' : 'life');
    const SC = { life: 0, season: 1, week: 2 }, seen = new Set();
    flaw = defsM.filter((q) => !/nine/i.test(q.n)).map((q) => { const m0 = mets[q.h], p = m0 && m0.objectiveProgress; return p && !m0.invisible ? { n: q.n, d: q.d, v: p.progress || 0, sc: scope(q) } : null; })
      .filter(Boolean).sort((a, b) => SC[a.sc] - SC[b.sc] || b.v - a.v)
      .filter((q) => { const k = q.n + '|' + q.sc; if (seen.has(k)) return false; seen.add(k); return q.v > 0 || (q.sc === 'life' && /flawless lighthouse/i.test(q.n)); }).slice(0, 10);
  } catch (er) {   }
  const all = [];
  await pool(P.chars, 3, async (c) => {
    for (let page = 0; page < 16; page++) {
      let r; try { r = await api(`/Destiny2/${mt}/Account/${mid}/Character/${c.id}/Stats/Activities/?mode=${TRIALS_MODE}&count=250&page=${page}`, false); } catch (er) { break; }
      const a = (r && r.activities) || []; a.forEach((x) => { x._c = c.id; all.push(x); }); if (a.length < 250) break;
    }
  });
  all.sort((a, b) => String(b.period).localeCompare(String(a.period)));
  const maps = {};
  await Promise.all([...new Set(all.slice(0, 25).map((x) => x.activityDetails && x.activityDetails.referenceId).filter(Boolean))].map(async (h) => { maps[h] = await sdName(df, 'DestinyActivityDefinition', h); }));
  const won = (x) => val(x.values, 'standing') === 0 && val(x.values, 'completed') === 1;
  const games = all.slice(0, 25).map((x) => { const vv = x.values || {}, mp = maps[x.activityDetails.referenceId] || {}; return { id: x.activityDetails.instanceId, at: Date.parse(x.period) || 0, map: mp.n || 'Trials match', img: mp.img || '', win: won(x) ? 1 : 0, k: val(vv, 'kills'), d: val(vv, 'deaths'), a: val(vv, 'assists'), kd: val(vv, 'killsDeathsRatio'), eff: val(vv, 'efficiency'), c: x._c }; });
  const since = trialsReset(), wk = all.filter((x) => (Date.parse(x.period) || 0) >= since).reverse();
  let streak = 0, run = 0; wk.forEach((x) => { if (won(x)) { run++; streak = Math.max(streak, run); } else run = 0; });
  const wkK = wk.reduce((s2, x) => s2 + val(x.values, 'kills'), 0), wkD = wk.reduce((s2, x) => s2 + val(x.values, 'deaths'), 0), wkA = wk.reduce((s2, x) => s2 + val(x.values, 'assists'), 0);
  const week = { m: wk.length, w: wk.filter(won).length, l: wk.filter((x) => !won(x)).length, kd: wkD ? wkK / wkD : wkK, kda: wkD ? (wkK + wkA / 2) / wkD : wkK, streak };
  const { weps, team } = await repWeps(df, all, P, mid);
  let L = null;
  if (all.length) {
    const sum = (k) => all.reduce((t, x) => t + val(x.values, k), 0), k = sum('kills'), dd = sum('deaths'), a = sum('assists');
    L = { m: all.length, w: all.filter(won).length, k, d: dd, a, kd: dd ? k / dd : k, kda: dd ? (k + a / 2) / dd : k, eff: dd ? (k + a) / dd : k + a, best: Math.max(0, ...all.map((x) => val(x.values, 'kills'))), secs: sum('timePlayedSeconds'), first: Date.parse(all[all.length - 1].period) || 0 };
  }
  const d = { mt, mid, n: P.n, code: P.code, chars: P.chars, life: L, flaw, week, load, games, weps, team, priv: !all.length && !load };
  if (REPTR.size > 40) REPTR.clear(); REPTR.set(key, { at: Date.now(), d });
  return d;
});

const clrBase = (n) => n.replace(/\s*[:(\-–]\s*(normal|master|prestige|legend|contest|standard|expert|hard|heroic|explorer|eternity|ultimatum|customi[sz]e)\b.*$/i, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
let FEATS = null, HIST = null;
const featFile = () => apath('feats.json');
function featLoad() { if (!FEATS) { try { FEATS = JSON.parse(fs.readFileSync(featFile(), 'utf8')) || {}; } catch (e) { FEATS = {}; } } return FEATS; }
function featSave() { try { fs.writeFileSync(featFile(), JSON.stringify(FEATS)); } catch (e) {   } }
async function histAll(m, ch, mode, max) {
  const out = [];
  for (const c of ch) {
    for (let page = 0; page < 12 && out.length < max; page++) {
      let r; try { r = await api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Character/${c}/Stats/Activities/?mode=${mode}&count=250&page=${page}`); } catch (e) { break; }
      const a = (r && r.activities) || []; a.forEach((x) => { x._c = c; out.push(x); });
      if (a.length < 250) break;
    }
  }
  return out;
}
const hv = (x, k) => (((x.values || {})[k] || {}).basic || {}).value || 0;
async function pgcr(id) {
  try { return await api('/Destiny2/Stats/PostGameCarnageReport/' + id + '/', false); }
  catch (e) {
    const r = await fetch('https://stats.bungie.net/Platform/Destiny2/Stats/PostGameCarnageReport/' + id + '/', { headers: { 'X-API-Key': rd().apiKey, 'User-Agent': UA } });
    const j = await readJson(r); if (j.ErrorCode !== 1) throw new Error(j.Message || 'Bungie error'); return j.Response;
  }
}
async function raidHist(m, force) {
  if (force || !HIST || Date.now() - HIST.at > 600000) { const ch = await charList(m); HIST = { at: Date.now(), runs: [...await histAll(m, ch, 4, 3000), ...await histAll(m, ch, 82, 3000)] }; }
  return HIST.runs;
}
H('act:clrRuns', async (e, v) => {
  OBJ(v); const name = TXT(v.n, 120), t = v.t === 'raid' ? 'raid' : 'dungeon';
  const m = await acct(), ad = await actsDefs(), F = featLoad();
  const all = (await raidHist(m, !!v.force)).filter((x) => { const d = ad.a[x.activityDetails && x.activityDetails.referenceId]; return d && d.t === t && clrBase(d.n) === name; });
  all.sort((a, b) => String(b.period).localeCompare(String(a.period)));
  const runs = all.map((x) => {
    const d = ad.a[x.activityDetails.referenceId], id = x.activityDetails.instanceId, f = F[id];
    return { id, at: Date.parse(x.period) || 0, c: x._c, v: d.n, img: d.img, ok: hv(x, 'completed') === 1 && hv(x, 'completionReason') === 0 ? 1 : 0, dur: hv(x, 'activityDurationSeconds'), k: hv(x, 'kills'), d: hv(x, 'deaths'), a: hv(x, 'assists'), pc: hv(x, 'playerCount'), f: f === undefined ? -1 : f };
  });
  const clears = runs.filter((r) => r.ok), byC = {}, byV = {};
  clears.forEach((r) => { byC[r.c] = (byC[r.c] || 0) + 1; byV[r.v] = (byV[r.v] || 0) + 1; });
  const durs = clears.map((r) => r.dur).filter((x) => x > 0);
  return {
    n: name, t, img: (runs.find((r) => r.img) || {}).img || '', total: runs.length, clears: clears.length,
    fastest: durs.length ? Math.min(...durs) : 0, avg: durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0,
    time: runs.reduce((a, r) => a + r.dur, 0), kills: runs.reduce((a, r) => a + r.k, 0), deaths: runs.reduce((a, r) => a + r.d, 0),
    last: clears.length ? clears[0].at : 0, first: clears.length ? clears[clears.length - 1].at : 0,
    byChar: byC, byVer: Object.entries(byV).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({ n, c })),
    runs: runs.slice(0, 250),
  };
});
H('act:feats', async () => {
  const m = await acct(), ad = await actsDefs(), F = featLoad();
  await raidHist(m, false);
  const runs = HIST.runs.filter((x) => hv(x, 'completed') === 1 && hv(x, 'completionReason') === 0 && ad.a[x.activityDetails && x.activityDetails.referenceId]);
  const need = runs.filter((x) => { const id = x.activityDetails.instanceId; return F[id] === undefined && (hv(x, 'playerCount') === 1 || hv(x, 'deaths') === 0); });
  const batch = need.slice(0, 120);
  await pool(batch, 6, async (x) => {
    const id = x.activityDetails.instanceId, p = await pgcr(id);
    const fresh = p.activityWasStartedFromBeginning !== false, ents = p.entries || [];
    const ids = new Set(ents.map((e) => ((e.player || {}).destinyUserInfo || {}).membershipId).filter(Boolean));
    const solo = fresh && ids.size === 1, flaw = fresh && ents.length > 0 && ents.every((e) => hv(e, 'deaths') === 0);
    F[id] = (solo ? 1 : 0) + (flaw ? 2 : 0);
  });
  if (batch.length) featSave();
  const g = {};
  runs.forEach((x) => {
    const d = ad.a[x.activityDetails.referenceId], k = d.t + '|' + clrBase(d.n), f = F[x.activityDetails.instanceId] || 0;
    const o = (g[k] = g[k] || { n: clrBase(d.n), t: d.t, s: 0, fl: 0, sf: 0 });
    if (f & 1) o.s++; if (f & 2) o.fl++; if (f === 3) o.sf++;
  });
  return { rows: Object.values(g), todo: need.length - batch.length, checked: runs.length };
});
let EXD = null;
async function exoDefs() {
  const m = await manifest(), v = m.version + '.e1';
  if (EXD && EXD.v === v) return EXD;
  const f = path.join(app.getPath('userData'), 'exotics.json');
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (EXD = o); } catch (e) {   }
  const df = await defs(), P = m.jsonWorldComponentContentPaths.en;
  send('Downloading the collections list. This only happens on the first run and after game updates.');
  const GEAR = new Set([1498876634, 2465295065, 953998645, 3448274439, 3551918588, 14239492, 20886954, 1585787867]);
  const o = { v, c: {} };
  await table(P.DestinyCollectibleDefinition, (k, x) => {
    const d = df.d[x.itemHash]; if (!d || d.r !== 'Exotic' || !GEAR.has(d.b)) return;
    o.c[k] = { ih: x.itemHash, n: d.n, i: d.i, b: d.b, cl: d.c === undefined ? 3 : d.c, t: d.t || '', src: String(x.sourceString || '').replace(/^Source:\s*/i, '').slice(0, 200) };
  });
  try { fs.writeFileSync(f, JSON.stringify(o)); } catch (e) {   }
  return (EXD = o);
}
let GDA = null;
const gnorm = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
async function guideArt(G) {
  const mf = await manifest(), key = G.map((g) => g.n + '=' + g.k.join(',')).join('|');
  const v = mf.version + '.g2.' + key.length + '.' + key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  if (GDA && GDA.v === v) return GDA;
  const f = path.join(app.getPath('userData'), 'guideart.json'); await webBig();
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (GDA = o); } catch (e) {   }
  send('Downloading activity art and loot lists for the guides. This only happens once per game update.');
  const P = mf.jsonWorldComponentContentPaths.en, df = await defs();
  const want = G.map((g) => ({ n: g.n, a: g.k.map(gnorm) }));
  const o = { v, img: {}, loot: {} }, best = {};
  await table(P.DestinyActivityDefinition, (k, x) => {
    const img = x.pgcrImage || ''; if (!img || /placeholder|missing/i.test(img)) return;
    const n = gnorm(x.displayProperties && x.displayProperties.name); if (!n) return;
    for (const w of want) for (const a of w.a) {
      const sc = n === a || n === 'the ' + a ? 3 : (n.startsWith(a + ' ') || n.startsWith('the ' + a + ' ')) ? 2 : 0;
      if (sc > (best[w.n] || 0)) { best[w.n] = sc; o.img[w.n] = img; }
    }
  });
  const seen = {};
  await table(P.DestinyCollectibleDefinition, (k, x) => {
    const d = df.d[x.itemHash]; if (!d) return;
    const src = ' ' + gnorm(x.sourceString) + ' '; if (src.length < 4) return;
    for (const w of want) if (w.a.some((a) => src.includes(' ' + a + ' '))) {
      const L = (o.loot[w.n] = o.loot[w.n] || []), sk = w.n + '|' + d.n + '|' + d.c;
      if (seen[sk]) continue; seen[sk] = 1;
      L.push({ h: Number(k), ih: x.itemHash, n: d.n, i: d.i, r: d.r || '', t: d.t || '', b: d.b, c: d.c === undefined ? 3 : d.c });
    }
  });
  try { fs.writeFileSync(f, JSON.stringify(o)); } catch (e) {   }
  return (GDA = o);
}
H('guide:art', async (e, v) => {
  const G = ARR(v, 80).map((g) => { OBJ(g); return { n: TXT(g.n, 80), k: ARR(g.k, 6).map((x) => TXT(x, 80)) }; });
  return guideArt(G);
});
H('guide:owned', async () => {
  try {
    const m = await acct(), pr = await api(pbase(m) + '?components=800');
    const out = [], pc = (pr.profileCollectibles && pr.profileCollectibles.data && pr.profileCollectibles.data.collectibles) || {};
    const cc = (pr.characterCollectibles && pr.characterCollectibles.data) || {};
    const add = (C) => { for (const h in C) if (!(C[h].state & 1)) out.push(Number(h)); };
    add(pc); for (const c in cc) add(cc[c].collectibles || {});
    return out;
  } catch (e) { return []; }
});
let COLD = null;
async function coldefs() {
  const m = await manifest(), v = m.version + '.c1';
  if (COLD && COLD.v === v) return COLD;
  const f = path.join(app.getPath('userData'), 'collections.json'); await webBig();
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (COLD = o); } catch (e) {   }
  send('Downloading collections data. This only happens on the first run and after game updates.');
  const P = m.jsonWorldComponentContentPaths.en, o = { v, node: {}, col: {} };
  await table(P.DestinyCollectibleDefinition, (k, x) => { const dp = x.displayProperties || {}; if (!dp.name) return; o.col[k] = { n: dp.name, i: dp.icon || '', s: String(x.sourceString || '').replace(/^Source:\s*/i, '').replace(/\s+/g, ' ').trim().slice(0, 220), ih: x.itemHash || 0 }; });
  await table(P.DestinyPresentationNodeDefinition, (k, x) => {
    const dp = x.displayProperties || {}, ch = x.children || {};
    const c = (ch.presentationNodes || []).map((q) => q.presentationNodeHash), cl = (ch.collectibles || []).map((q) => q.collectibleHash);
    if (c.length || cl.length) o.node[k] = { n: dp.name || '', i: dp.icon || '', c, k: cl };
  });
  const keep = {}, walk = (h, d) => { if (keep[h] || d > 8) return; const n = o.node[h]; if (!n) return; keep[h] = n; n.c.forEach((q) => walk(q, d + 1)); };
  [3790247699, 498211331].forEach((h) => walk(h, 0));
  if (Object.keys(keep).length > 20) o.node = keep;
  try { fs.writeFileSync(f, JSON.stringify(o)); } catch (e) {   }
  return (COLD = o);
}
H('col:defs', async () => { const o = await coldefs(); try { const df = await defs(), col = {}; for (const k in o.col) { const c = o.col[k], d = c.ih && df.d[c.ih], p = c.ih && df.p[c.ih], m = p && /appearance of (?:the )?(.+?)\.(?:\s|$)/i.exec(p.d || ''), f = m && !/^(this|your|a|an) /i.test(m[1]) ? m[1] : ''; col[k] = d && d.t ? { ...c, t: d.t } : f ? { ...c, f } : c; } return { ...o, col }; } catch (e) { return o; } });
H('col:state', async () => {
  const m = await acct(), pr = await api(pbase(m) + '?components=800');
  const P = (pr.profileCollectibles && pr.profileCollectibles.data) || {}, cc = (pr.characterCollectibles && pr.characterCollectibles.data) || {};
  const st = {};
  const put = (C) => { for (const h in C) { const s = C[h].state; st[h] = st[h] === 1 || (!(s & 1) && !(s & 4)) ? 1 : 0; } };
  put(P.collectibles || {}); for (const c in cc) put(cc[c].collectibles || {});
  return { root: P.collectionCategoriesRootNodeHash || 3790247699, badges: P.collectionBadgesRootNodeHash || 498211331, st };
});
H('act:exotics', async () => {
  const m = await acct(), E = await exoDefs();
  const pr = await api(pbase(m) + '?components=200,800');
  const pc = (pr.profileCollectibles && pr.profileCollectibles.data && pr.profileCollectibles.data.collectibles) || {};
  const cc = (pr.characterCollectibles && pr.characterCollectibles.data) || {};
  const stateOf = (h) => { if (pc[h]) return pc[h].state; for (const c in cc) { const q = (cc[c].collectibles || {})[h]; if (q) return q.state; } return undefined; };
  const by = {};
  for (const h in E.c) {
    const x = E.c[h], st = stateOf(h); if (st === undefined) continue;
    const got = !(st & 1) && !(st & 4), key = x.n + '|' + x.cl;
    if (!by[key] || (got && !by[key].got)) by[key] = { h: +h, ih: x.ih, n: x.n, i: x.i, b: x.b, cl: x.cl, t: x.t, src: x.src, got: got ? 1 : 0 };
  }
  return { items: Object.values(by).sort((a, b) => a.n.localeCompare(b.n)) };
});
let HISTC = null;
async function histBoth(force) {
  if (!force && HISTC && Date.now() - HISTC.at < 30 * 60000) return HISTC;
  const m = await acct(), ch = await charList(m);
  const pve = await histAll(m, ch, 7, 3000), pvp = await histAll(m, ch, 5, 3000);
  HISTC = { at: Date.now(), pve, pvp }; return HISTC;
}
const isWin = (x) => !!(x.values && x.values.standing) && hv(x, 'standing') === 0;
let PBS = null;
H('act:pbs', async () => {
  if (PBS && Date.now() - PBS.at < 30 * 60000) return PBS.v;
  return swr('pbs.json', pbsNow);
});
async function pbsNow() {
  const { pve, pvp } = await histBoth();
  const best = (list, f, ok) => { let b = null, bv = -Infinity; for (const x of list) { if (ok && !ok(x)) continue; const v = f(x); if (v > bv) { bv = v; b = x; } } return b ? { x: b, v: bv } : null; };
  const done = (x) => hv(x, 'completed') === 1;
  const rows = [];
  const add = async (g, k, label, r, fmtv) => {
    if (!r || !(r.v > 0)) return;
    const a = await actInfo(r.x.activityDetails.referenceId);
    rows.push({ g, k, label, v: r.v, txt: fmtv(r.v), n: a.n || 'Activity', img: a.img || '', at: Date.parse(r.x.period) || 0, id: r.x.activityDetails.instanceId, c: r.x._c });
  };
  const n0 = (v) => Math.round(v).toLocaleString('en-US'), dur = (v) => { const h = Math.floor(v / 3600), mm = Math.round((v % 3600) / 60); return h ? h + 'h ' + mm + 'm' : mm + 'm'; };
  const kd = (x) => (hv(x, 'deaths') ? hv(x, 'kills') / hv(x, 'deaths') : hv(x, 'kills'));
  const kda = (x) => (hv(x, 'deaths') ? (hv(x, 'kills') + hv(x, 'assists')) / hv(x, 'deaths') : hv(x, 'kills') + hv(x, 'assists'));
  await add('PvE', 'pvek', 'Most kills in one activity', best(pve, (x) => hv(x, 'kills'), done), n0);
  await add('PvE', 'pvea', 'Most assists in one activity', best(pve, (x) => hv(x, 'assists'), done), n0);
  await add('PvE', 'pvekd', 'Best K/D in one activity (50+ kills)', best(pve, kd, (x) => done(x) && hv(x, 'kills') >= 50), (v) => v.toFixed(1));
  await add('PvE', 'pves', 'Highest score in one activity', best(pve, (x) => hv(x, 'score'), done), n0);
  await add('PvE', 'pvel', 'Longest activity you finished', best(pve, (x) => hv(x, 'activityDurationSeconds'), done), dur);
  await add('Crucible', 'pvpk', 'Most kills in one match', best(pvp, (x) => hv(x, 'kills')), n0);
  await add('Crucible', 'pvpkd', 'Best K/D in one match (10+ kills)', best(pvp, kd, (x) => hv(x, 'kills') >= 10), (v) => v.toFixed(2));
  await add('Crucible', 'pvpkda', 'Best KDA in one match (10+ kills)', best(pvp, kda, (x) => hv(x, 'kills') >= 10), (v) => v.toFixed(2));
  await add('Crucible', 'pvpa', 'Most assists in one match', best(pvp, (x) => hv(x, 'assists')), n0);
  await add('Crucible', 'pvps', 'Highest score in one match', best(pvp, (x) => hv(x, 'score')), n0);
  const days = {}; [...pve, ...pvp].forEach((x) => { const d = String(x.period || '').slice(0, 10); if (!d) return; const o = (days[d] = days[d] || { n: 0, k: 0, t: 0 }); o.n++; o.k += hv(x, 'kills'); o.t += hv(x, 'timePlayedSeconds') || hv(x, 'activityDurationSeconds'); });
  const dk = Object.keys(days).sort();
  const topDay = (f) => dk.reduce((b, d) => (!b || f(days[d]) > f(days[b]) ? d : b), '');
  const dayRow = (k, label, d, txt) => { if (d) rows.push({ g: 'Overall', k, label, txt, n: new Date(d + 'T12:00:00Z').toLocaleDateString(), img: '', at: Date.parse(d) || 0 }); };
  { const d = topDay((o) => o.n); dayRow('dayn', 'Most activities in one day', d, d ? n0(days[d].n) : ''); }
  { const d = topDay((o) => o.k); dayRow('dayk', 'Most kills in one day', d, d ? n0(days[d].k) : ''); }
  { const d = topDay((o) => o.t); dayRow('dayt', 'Longest day of play', d, d ? dur(days[d].t) : ''); }
  { let bestS = 0, cur = 0, prev = null, end = ''; for (const d of dk) { const t = Date.parse(d); cur = prev !== null && t - prev === 864e5 ? cur + 1 : 1; prev = t; if (cur > bestS) { bestS = cur; end = d; } } if (bestS > 1) dayRow('streak', 'Most days in a row played', end, bestS + ' days'); }
  { const pv = pvp.slice().sort((a, b) => String(a.period).localeCompare(String(b.period))); let bestW = 0, cur = 0, end = null; for (const x of pv) { cur = isWin(x) ? cur + 1 : 0; if (cur > bestW) { bestW = cur; end = x; } } if (bestW > 1 && end) dayRow('wstreak', 'Longest Crucible win streak', String(end.period).slice(0, 10), bestW + ' wins'); }
  const wins = pvp.filter(isWin).length;
  const v = { rows, games: { pve: pve.length, pvp: pvp.length, wins } };
  PBS = { at: Date.now(), v };
  return v;
}
H('act:crucible', async (e, v) => {
  const force = !!(v && v.force);
  const { pvp } = await histBoth(force);
  const L = pvp.slice().sort((a, b) => String(b.period).localeCompare(String(a.period)));
  const sum = (list) => { const t = { m: list.length, w: 0, k: 0, d: 0, a: 0, s: 0, time: 0 }; list.forEach((x) => { if (isWin(x)) t.w++; t.k += hv(x, 'kills'); t.d += hv(x, 'deaths'); t.a += hv(x, 'assists'); t.s += hv(x, 'score'); t.time += hv(x, 'timePlayedSeconds') || hv(x, 'activityDurationSeconds'); }); t.kd = t.d ? t.k / t.d : t.k; t.kda = t.d ? (t.k + t.a) / t.d : t.k + t.a; t.wr = t.m ? t.w / t.m : 0; return t; };
  const groupBy = async (key) => {
    const g = {}; L.forEach((x) => { const h = key(x); if (!h) return; (g[h] = g[h] || []).push(x); });
    const hs = Object.keys(g).sort((a, b) => g[b].length - g[a].length).slice(0, 24);
    const infos = await pool(hs, 6, (h) => actInfo(+h));
    return hs.map((h, i) => ({ h: +h, n: (infos[i] && infos[i].n) || 'Unknown', img: (infos[i] && infos[i].img) || '', ...sum(g[h]) }));
  };
  const playlists = (await groupBy((x) => x.activityDetails && x.activityDetails.directorActivityHash)).filter((o) => o.n !== 'Unknown');
  const pm = {}; playlists.forEach((o) => { const k = o.n.replace(/\s*:\s*(matchmade|freelance|custom).*$/i, ''); const t = pm[k]; if (!t) pm[k] = { ...o, n: k }; else { ['m', 'w', 'k', 'd', 'a', 's', 'time'].forEach((f) => { t[f] += o[f]; }); t.kd = t.d ? t.k / t.d : t.k; t.kda = t.d ? (t.k + t.a) / t.d : t.k + t.a; t.wr = t.m ? t.w / t.m : 0; } });
  const maps = await groupBy((x) => x.activityDetails && x.activityDetails.referenceId);
  const recentL = L.slice(0, 20), rinfo = await pool(recentL, 6, (x) => actInfo(x.activityDetails.referenceId)), pinfo = await pool(recentL, 6, (x) => actInfo(x.activityDetails.directorActivityHash));
  const recent = recentL.map((x, i) => ({ id: x.activityDetails.instanceId, n: (rinfo[i] && rinfo[i].n) || 'Match', mode: (pinfo[i] && pinfo[i].n) || '', img: (rinfo[i] && rinfo[i].img) || '', at: Date.parse(x.period) || 0, w: x.values && x.values.standing ? (isWin(x) ? 1 : 0) : -1, k: hv(x, 'kills'), d: hv(x, 'deaths'), a: hv(x, 'assists'), s: hv(x, 'score'), c: x._c }));
  const trend = L.slice(0, 40).reverse().map((x) => ({ kd: hv(x, 'deaths') ? hv(x, 'kills') / hv(x, 'deaths') : hv(x, 'kills'), w: isWin(x) ? 1 : 0 }));
  const week = L.filter((x) => Date.now() - Date.parse(x.period) < 7 * 864e5);
  let curS = 0; for (const x of L) { if (isWin(x)) curS++; else break; }
  return { total: sum(L), week: sum(week), last25: sum(L.slice(0, 25)), playlists: Object.values(pm).sort((a, b) => b.m - a.m), maps, recent, trend, streak: curS };
});
H('act:recent', async () => {
  const m = await acct(), ch = await charList(m);
  const [c0, parts] = await Promise.all([api(pbase(m) + '?components=200'), pool(ch, 6, (c) => api(`/Destiny2/${m.membershipType}/Account/${m.membershipId}/Character/${c}/Stats/Activities/?mode=0&count=25&page=0`).then((r) => ((r && r.activities) || []).map((x) => ({ ...x, _c: c }))))]);
  const cd = (c0.characters && c0.characters.data) || {};
  const seenI = new Set();
  const list = parts.filter(Boolean).flat().sort((a, b) => Date.parse(b.period) - Date.parse(a.period)).filter((x) => { const k = x.activityDetails && x.activityDetails.instanceId; if (!k || seenI.has(k)) return !k; seenI.add(k); return true; }).slice(0, 40);
  const infos = await pool(list, 6, (x) => actInfo(x.activityDetails.referenceId || x.activityDetails.directorActivityHash));
  return {
    acts: list.map((x, i) => {
      const f = infos[i] || {}, f2 = {};
      return {
        id: x.activityDetails.instanceId, at: Date.parse(x.period) || 0, n: f2.n || f.n || 'Activity', cz: f.cz || 0, tn: f.tn || '', img: f2.img || f.img || '', cls: (cd[x._c] || {}).classType,
        k: hv(x, 'kills'), d: hv(x, 'deaths'), a: hv(x, 'assists'), kd: hv(x, 'killsDeathsRatio'), s: hv(x, 'activityDurationSeconds'), ok: hv(x, 'completed') === 1 && hv(x, 'completionReason') === 0 ? 1 : 0,
        st: hv(x, 'standing'), md: x.activityDetails.mode || 0, pc: hv(x, 'playerCount'),
      };
    }),
  };
});

const PGC = {};
H('act:pgcr', async (e, v) => { await ensureM();
  OBJ(v); const id = ID(v.id);
  if (PGC[id]) return PGC[id];
  const df = await defs();
  let j = null, last = '';
  for (const host of ['https://stats.bungie.net', BASE]) {
    try {
      const c = rd(), r = await fetch(host + '/Platform/Destiny2/Stats/PostGameCarnageReport/' + id + '/', { headers: { 'X-API-Key': c.apiKey, 'User-Agent': UA } });
      const o = await readJson(r); if (o.ErrorCode === 1) { j = o.Response; break; } last = o.Message || '';
    } catch (er) { last = String((er && er.message) || er); }
  }
  if (!j) throw new Error(last || 'Bungie has not published this activity report yet.');
  const g = (o, k) => ((((o || {}).values || {})[k] || {}).basic || {}).value || 0;
  const ents = (j.entries || []).slice(0, 24).map((en) => {
    const u = (en.player && en.player.destinyUserInfo) || {}, ex = en.extended || {};
    const code = u.bungieGlobalDisplayNameCode, nm = u.bungieGlobalDisplayName || u.displayName || 'Guardian';
    const wep = (ex.weapons || []).map((w) => { const d = df.d[w.referenceId] || {}; return { n: d.n || 'Weapon', i: d.i || '', k: g(w, 'uniqueWeaponKills'), pk: g(w, 'uniqueWeaponPrecisionKills') }; }).sort((a, b) => b.k - a.k).slice(0, 5);
    return { name: nm, code: code ? String(code).padStart(4, '0') : '', cls: (en.player && en.player.characterClass) || '', pw: (en.player && en.player.lightLevel) || 0, k: g(en, 'kills'), d: g(en, 'deaths'), a: g(en, 'assists'), kd: g(en, 'killsDeathsRatio'), eff: g(en, 'efficiency'), s: g(en, 'activityDurationSeconds'), ok: g(en, 'completed'), score: g(en, 'score'), pk: ex.values && ex.values.precisionKills ? ex.values.precisionKills.basic.value : 0, wep, me: u.membershipId === M.membershipId ? 1 : 0 };
  });
  const out = { at: Date.parse(j.period) || 0, ents };
  if (ents.length && ents.every((q) => q.s)) PGC[id] = out;
  return out;
});
const HD = {};
async function hdef(h) {
  if (HD[h]) return HD[h];
  const df = await defs(), x = df.d[h] || df.g[h];
  if (x) return (HD[h] = { n: x.n, i: x.i, b: x.b, t: x.t || '', c: x.c === undefined ? 3 : x.c });
  if (df.p[h]) return (HD[h] = { n: df.p[h].n, i: df.p[h].i, b: 0, t: df.p[h].c || '', c: 3 });
  try {
    const o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + h + '/', false), dp = o.displayProperties || {};
    return (HD[h] = { n: dp.name || '', i: dp.icon || '', b: (o.inventory && o.inventory.bucketTypeHash) || 0, t: o.itemTypeDisplayName || '', c: o.classType === undefined ? 3 : o.classType });
  } catch (er) { return { n: '', i: '', b: 0, t: '', c: 3 }; }
}
function dimParse(s) {
  s = String(s || '').trim().slice(0, 60000);
  let m = /dim\.gg\/([a-z2-7]{4,12})(?:[/?#]|$)/i.exec(s) || /[?&]shareId=([a-z2-7]{4,12})/i.exec(s);
  if (m) return { share: m[1].toLowerCase() };
  m = /[?&]loadout=([^&#\s]+)/.exec(s);
  if (m) { try { return { json: JSON.parse(decodeURIComponent(m[1])) }; } catch (er) {   } }
  if (s[0] === '{') { try { const o = JSON.parse(s); return { json: o.loadout && typeof o.loadout === 'object' ? o.loadout : o }; } catch (er) {   } }
  if (/^[a-z2-7]{7}$/i.test(s)) return { share: s.toLowerCase() };
  return null;
}
H('dim:fetch', async (e, v) => {
  OBJ(v); const inp = dimParse(TXT(v.text, 60000));
  if (!inp) throw new Error('That is not a DIM loadout link. It should look like https://dim.gg/abcdefg/Name');
  let L = inp.json;
  if (inp.share) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    let r; try { r = await fetch('https://api.destinyitemmanager.com/loadout_share?shareId=' + encodeURIComponent(inp.share), { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: ctl.signal }); }
    catch (er) { throw new Error('Could not reach DIM. Check your internet connection.'); } finally { clearTimeout(t); }
    if (r.status === 404) throw new Error('DIM says that link does not exist (it may have expired).');
    if (!r.ok) throw new Error('DIM did not answer (HTTP ' + r.status + ').');
    const j = await r.json().catch(() => null); L = j && j.loadout;
  }
  if (!L || typeof L !== 'object') throw new Error('That DIM loadout could not be read.');
  const cl = (n, d) => (Number.isInteger(n) ? n : d);
  const items = [];
  for (const [list, eq] of [[L.equipped, 1], [L.unequipped, 0]]) {
    for (const q of (Array.isArray(list) ? list : []).slice(0, 60)) {
      if (!q || typeof q !== 'object' || !Number.isInteger(q.hash) || q.hash <= 0 || q.hash > 4294967295) continue;
      const d = await hdef(q.hash), so = [];
      const ov = q.socketOverrides && typeof q.socketOverrides === 'object' ? q.socketOverrides : {};
      for (const k of Object.keys(ov).slice(0, 40)) { const si = +k, ph = ov[k]; if (Number.isInteger(si) && si >= 0 && si < 200 && Number.isInteger(ph) && ph > 0 && ph <= 4294967295) { const pd = await hdef(ph); so.push([si, ph, pd.i, pd.n]); } }
      items.push({ h: q.hash, id: /^\d{1,20}$/.test(String(q.id || '')) ? String(q.id) : '', e: eq, b: d.b, n: d.n, i: d.i, t: d.t, c: d.c, so });
    }
  }
  const P = L.parameters && typeof L.parameters === 'object' ? L.parameters : {};
  const hl = async (a, n) => { const o = []; for (const h of (Array.isArray(a) ? a : []).slice(0, n)) if (Number.isInteger(h) && h > 0 && h <= 4294967295) { const d = await hdef(h); o.push([h, d.n, d.i, d.t]); } return o; };
  const mbk = [];
  if (P.modsByBucket && typeof P.modsByBucket === 'object') {
    for (const k of Object.keys(P.modsByBucket).slice(0, 12)) {
      const b = +k; if (!Number.isInteger(b) || b <= 0) continue;
      for (const h of (Array.isArray(P.modsByBucket[k]) ? P.modsByBucket[k] : []).slice(0, 8)) if (Number.isInteger(h) && h > 0 && h <= 4294967295) { const d = await hdef(h); if (d.n) mbk.push([h, d.n, d.i, d.t, b]); }
    }
  }
  return {
    mbk,
    n: String(L.name || '').slice(0, 80), o: String(L.notes || '').slice(0, 2000), c: cl(L.classType, 3) >= 0 && cl(L.classType, 3) <= 3 ? cl(L.classType, 3) : 3,
    items, mods: await hl(P.mods, 100), art: await hl(P.artifactUnlocks && P.artifactUnlocks.unlockedItemHashes, 40), mv: P.clearWeapons || P.clearArmor ? 1 : 0,
  };
});
H('item:slots', async (e, v) => { await ensureM();
  OBJ(v); const id = ID(v.id), df = await defs();
  const r = await api(`/Destiny2/${M.membershipType}/Profile/${M.membershipId}/Item/${id}/?components=305`);
  const socks = (r.sockets && r.sockets.data && r.sockets.data.sockets) || [];
  return socks.map((s, si) => { const p = s.plugHash && df.p[s.plugHash]; return { si, cur: s.plugHash || 0, cat: p ? p.c || '' : '', n: p ? p.n || '' : '', i: p ? p.i || '' : '', vis: s.isVisible !== false }; })
    .filter((q) => q.vis && /enhancement/i.test(q.cat) && !/masterwork|tuning|catalyst|shader|ornament|fashion|cosmetic/i.test(q.cat));
});
H('wm:find', async (e, v) => {
  OBJ(v); const q = TXT(v.q, 60).trim().toLowerCase(); if (q.length < 2) return [];
  const df = await defs(), by = {}, words = q.split(/\s+/).filter(Boolean);
  for (const k in df.d) {
    const d = df.d[k]; if (!TF_WB0.has(d.b) || !/legendary|exotic/i.test(d.r || '') || !d.n) continue;
    const hay = (d.n + ' ' + (d.t || '')).toLowerCase();
    if (!words.every((w) => hay.includes(w))) continue;
    const key = d.n + '|' + (d.t || '') + '|' + (d.r || ''), wl = d.wl ? d.wl[d.wl.length - 1] : d.w;
    const g = by[key] || (by[key] = { h: +k, n: d.n, i: d.i || '', t: d.t || '', r: d.r || '', wm: '', wi: -1, hs: [], st: d.n.toLowerCase().startsWith(q) ? 0 : 1 });
    g.hs.push(+k);
    const wi = wl !== undefined && wl >= 0 ? wl : -1;
    if (wi > g.wi) { g.wi = wi; g.h = +k; g.i = d.i || g.i; g.wm = wi >= 0 ? (df.W[wi] || '') : ''; }
  }
  return Object.values(by).map((g) => { delete g.wi; g.hs = g.hs.slice(0, 8); return g; })
    .sort((a, b) => a.st - b.st || a.n.localeCompare(b.n) || b.h - a.h).slice(0, 60);
});
const WMPOOL = {};
const WMLBL = { barrels: 'Barrel', magazines: 'Magazine', magazines_gl: 'Magazine', frames: 'Trait', origins: 'Origin trait', scopes: 'Sight', arrows: 'Arrow', blades: 'Blade', guards: 'Guard', batteries: 'Battery', grips: 'Grip', stocks: 'Stock', tubes: 'Launcher barrel', hafts: 'Haft' };
async function wmPoolOne(h, df) {
  if (WMPOOL[h]) return WMPOOL[h];
  const idf = await entDef('DestinyInventoryItemDefinition', h);
  if (!idf || !idf.sockets) return null;
  const ents = idf.sockets.socketEntries || [], cats = idf.sockets.socketCategories || [];
  const PERKS = 4241085061, perkIdx = ((cats.find((c) => c.socketCategoryHash === PERKS) || {}).socketIndexes) || [];
  const sets = await Promise.all(perkIdx.map((si) => { const en = ents[si] || {}, ph = en.randomizedPlugSetHash || en.reusablePlugSetHash; return ph ? entDef('DestinyPlugSetDefinition', ph) : null; }));
  const cols = [];
  perkIdx.forEach((si, n) => {
    const en = ents[si] || {}, hs = [];
    ((sets[n] && sets[n].reusablePlugItems) || []).forEach((q) => { if (!hs.includes(q.plugItemHash)) hs.push(q.plugItemHash); });
    if (!hs.length && en.singleInitialItemHash) hs.push(en.singleInitialItemHash);
    const seen = new Set(), opts = [];
    hs.forEach((x) => {
      const p = df.p[x]; if (!p || !p.n || /tracker|shader|ornament|memento|intrinsic/i.test(p.c || '')) return;
      const k = p.n.toLowerCase(); if (seen.has(k)) return; seen.add(k);
      opts.push({ h: x, n: p.n, i: p.i || '', d: String(p.d || '').slice(0, 300), c: p.c || '', s: p.s && p.s.length ? p.s : undefined });
    });
    if (!opts.length) return;
    cols.push({ si, c: opts[0].c, opts: opts.slice(0, 40) });
  });
  return (WMPOOL[h] = { h, n: (df.d[h] && df.d[h].n) || (idf.displayProperties && idf.displayProperties.name) || '', cols });
}
H('wm:pool', async (e, v) => {
  OBJ(v); const h = HASH(v.h), hs = [h].concat(v.hs === undefined ? [] : ARR(v.hs, 8).map(HASH)).filter((x, i, a) => x > 0 && a.indexOf(x) === i);
  const df = await defs(), pools = (await Promise.all(hs.map((x) => wmPoolOne(x, df).catch(() => null)))).filter(Boolean);
  if (!pools.length) throw new Error('Could not read that weapon from Bungie. Try again in a moment.');
  const base = pools.find((p) => p.h === h && p.cols.length) || pools.slice().sort((a, b) => b.cols.length - a.cols.length)[0];
  const cols = base.cols.map((c) => ({ c: c.c, opts: [] }));
  const kindIdx = (pc) => { const cnt = {}; return pc.cols.map((c) => { cnt[c.c] = (cnt[c.c] || 0) + 1; return c.c + '#' + cnt[c.c]; }); };
  const bk = kindIdx(base);
  pools.forEach((pl) => {
    kindIdx(pl).forEach((k, ci) => {
      const ti = bk.indexOf(k); if (ti < 0) return;
      const col = cols[ti];
      pl.cols[ci].opts.forEach((o) => {
        let t = col.opts.find((x) => x.n.toLowerCase() === o.n.toLowerCase());
        if (!t) { t = { h: o.h, n: o.n, i: o.i, d: o.d, s: o.s, hm: {} }; col.opts.push(t); }
        t.hm[pl.h] = o.h;
      });
    });
  });
  const tot = {}, cnt = {}; cols.forEach((c) => { tot[c.c] = (tot[c.c] || 0) + 1; });
  cols.forEach((c) => { cnt[c.c] = (cnt[c.c] || 0) + 1; const l = WMLBL[c.c] || (c.c ? c.c.replace(/[_-]+/g, ' ').replace(/^./, (m) => m.toUpperCase()).replace(/s$/, '') : 'Perk'); c.label = tot[c.c] > 1 ? l + ' ' + cnt[c.c] : l; c.opts = c.opts.slice(0, 40); });
  const d = df.d[h] || {};
  return { h, hs: pools.filter((p) => p.cols.length).map((p) => p.h), n: d.n || base.n, i: d.i || '', t: d.t || '', cols: cols.filter((c) => c.opts.length), stats: wStats(df, base.h) || wStats(df, h) };
});
const wStats = (df, h) => {
  const d = df.d[h]; if (!d || !d.g || !df.sg || !df.sg[d.g]) return null;
  const inv = {}; (d.is || []).forEach(([sh, v]) => { inv[sh] = (inv[sh] || 0) + v; });
  const fp = d.fi && df.p[d.fi]; if (fp && fp.s) fp.s.forEach(([sh, v]) => { inv[sh] = (inv[sh] || 0) + v; });
  const out = df.sg[d.g].map((q) => { const s = df.st[q.h]; return s && s.n ? { h: q.h, n: s.n, o: s.o || 0, b: inv[q.h] || 0, num: q.num ? 1 : 0, max: q.max || 100, ip: q.ip || [] } : null; }).filter(Boolean).sort((a, b) => a.o - b.o);
  return out.length ? out : null;
};
let CATS = null;
H('cat:all', () => catAllO());
async function catAllO() {
  const df = await defs(); if (CATS && CATS.v === df.v) return CATS.o;
  const clean = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\[([^\]]{1,40})\]/g, '$1').replace(/\s{2,}/g, ' ').trim().slice(0, 400);
  const GEN = /^(upgrades this weapon to a masterwork|an exotic catalyst can be inserted|when upgraded to a masterwork)/i;
  const nk = (t) => String(t || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const best = {};
  for (const k in df.p) {
    const p = df.p[k], m = /^(.+?)\s+catalyst$/i.exec(p.n || ''); if (!m || !/masterwork|catalyst/i.test(p.c || '')) continue;
    const sc = ((p.pk || []).length ? 4 : 0) + (p.d && !GEN.test(p.d) ? 2 : 0) + ((p.s || []).length ? 1 : 0), key = nk(m[1]);
    if (!best[key] || sc > best[key].sc) best[key] = { sc, p };
  }
  const o = {}, wk = {};
  const stTxt = (c) => (c.s || []).map(([sh, v]) => (df.st[sh] && df.st[sh].n ? (v > 0 ? '+' : '') + v + ' ' + df.st[sh].n : '')).filter(Boolean);
  const pkOf = (c, named) => { const l = (c.pk || []).map(([n, t]) => [n, clean(t)]).filter(([n, t]) => t && !GEN.test(t)); if (!l.length && c.d && !GEN.test(c.d)) l.push([named ? c.n : c.n, clean(c.d)]); return l; };
  for (const k in df.d) {
    const d = df.d[k]; if (!d.n || d.r !== 'Exotic' || !TF_WB0.has(d.b)) continue;
    const key = nk(d.n);
    let c = best[key] && best[key].p, pk, st;
    if (c) { pk = pkOf(c, true); st = stTxt(c); }
    else if (d.ctl && d.ctl.length) { const ps = d.ctl.map((h) => df.p[h]).filter((q) => q && !/tracker/i.test((q.c || '') + ' ' + (q.n || ''))); if (!ps.length) continue; c = ps[0]; pk = ps.flatMap((q) => { const l = pkOf(q, false); return l.length > 1 || (l[0] && l[0][0] !== q.n) ? l.map(([n, t]) => [ps.length > 1 ? q.n + ' (' + n + ')' : n, t]) : l; }).slice(0, 6); st = [...new Set(ps.flatMap(stTxt))]; }
    else continue;
    if (o[key] && (o[key].rv || 0) >= (d.rv || 0)) continue;
    const f = d.fi && df.p[d.fi];
    o[key] = wk[key] = { rv: d.rv || 0, n: d.n, i: d.i || '', fr: f ? { n: f.n || '', d: clean(f.d) } : null, cat: { n: c.n || '', d: '', pk, st } };
  }
  const exo = Object.values(df.d).filter((d) => d.n && d.r === 'Exotic' && TF_WB0.has(d.b));
  for (const key in best) {
    if (o[key]) continue;
    const w = exo.filter((d) => (' ' + nk(d.n) + ' ').includes(' ' + key + ' ')).sort((a, b) => a.n.length - b.n.length || (b.rv || 0) - (a.rv || 0))[0]; if (!w) continue;
    const c = best[key].p, f = w.fi && df.p[w.fi], base = wk[nk(w.n)];
    o[key] = { n: w.n, i: w.i || '', fr: f ? { n: f.n || '', d: clean(f.d) } : null, cat: { n: c.n || '', d: '', pk: pkOf(c, true), st: stTxt(c) } };
    if (!base || !(base.cat.pk || []).length) o[nk(w.n)] = o[key];
  }
  Object.values(o).forEach((q) => { delete q.rv; });
  CATS = { v: df.v, o }; return o;
}
H('exo:info', async (e, v) => {
  OBJ(v); const h = HASH(v.h), df = await defs(), d = df.d[h]; if (!d) throw new Error('That item is not in the item data.');
  const clean = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\[([^\]]{1,40})\]/g, '$1').replace(/\s{2,}/g, ' ').trim().slice(0, 500);
  const out = { h, n: d.n, i: d.i || '', t: d.t || '', w: TF_WB0.has(d.b) ? 1 : 0, perks: [], cat: null, d: '' };
  if (out.w) {
    const f = d.fi && df.p[d.fi]; if (f) out.perks.push({ n: f.n, d: clean(f.d) });
    const c = (await catAllO())[String(d.n).toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim()]; if (c) out.cat = c.cat;
    return out;
  }
  const idf = await entDef('DestinyInventoryItemDefinition', h);
  if (idf && idf.displayProperties) out.d = clean(idf.displayProperties.description);
  const seen = new Set();
  for (const en of (idf && idf.sockets && idf.sockets.socketEntries) || []) {
    const p = df.p[en.singleInitialItemHash]; if (!p || !p.n || seen.has(p.n)) continue;
    if (!/intrinsic|exotic/i.test(p.c || '') || /skins|shader|ornament|tracker|masterwork|empty|cosmetic/i.test(p.c || '') || /^(empty|default)/i.test(p.n) || !p.d) continue;
    seen.add(p.n); out.perks.push({ n: p.n, d: clean(p.d) });
    if (out.perks.length >= 4) break;
  }
  if (!out.perks.length && /class item/i.test(d.t || '')) out.perks.push({ n: 'Two random exotic perks', d: 'Exotic class items roll one perk from each of two columns of other classes\' exotics.' });
  return out;
});
const FD_SKIP = /intrinsic|tracker|shader|ornament|memento|masterwork|v400\.weapon\.mod|mods?$|catalyst|crafting|empty|default|enhancements/i;
let FDX = null;
const fdCols = (df, h) => {
  const d = df.d[h] || {}, out = [], cnt = {};
  for (const [ps, init] of d.pp || []) {
    const hs = ps && df.psd && df.psd[ps] ? df.psd[ps] : init ? [init] : [];
    const seen = new Set(), opts = [];
    for (const x of hs) {
      const p = df.p[x]; if (!p || !p.n || FD_SKIP.test(p.c || '') || /^(empty|default)\b/i.test(p.n)) continue;
      const k = p.n.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
      opts.push({ h: x, n: p.n, i: p.i || '', d: String(p.d || '').replace(/\[###[^\]]*\]/g, (m) => (/interact/i.test(m) ? 'Interact' : '')).replace(/(Interact\s*){2,}/g, 'Interact ').replace(/\s{2,}/g, ' ').trim().slice(0, 400), c: p.c || '', s: p.s && p.s.length ? p.s : undefined });
    }
    if (opts.length) out.push({ c: opts[0].c, fixed: !(ps && df.psd && df.psd[ps] && df.psd[ps].length > 1) && opts.length === 1, opts: opts.slice(0, 60) });
  }
  const tot = {}; out.forEach((c) => { tot[c.c] = (tot[c.c] || 0) + 1; });
  out.forEach((c) => { cnt[c.c] = (cnt[c.c] || 0) + 1; const l = WMLBL[c.c] || (c.c ? c.c.replace(/[_-]+/g, ' ').replace(/^./, (m) => m.toUpperCase()).replace(/s$/, '') : 'Perk'); c.label = tot[c.c] > 1 ? l + ' ' + cnt[c.c] : l; });
  return out;
};
const FD_DUMMY = new Set('101dic2 109cv32 109f06e 10cbxof 10fkans 10hc823 10nimcu 10pcbm2 10rsbzf 10tyy45 1121b7z 118m3va 11c6cgi 11i5cb0 11tfdl9 11ujh8x 122yg0l 129b2rh 129e3sc 12cob6x 12hpmhr 12hvkim 12ix361 12m1a0v 12ngqjo 12sp9ph 12xrpph 130fkef 130sdlb 134qvok 13czr22 13ifu31 13itfix 13j0t0b 13kmat3 13kme6f 13rbhrf 14298jh 142sxas 143gb1m 143jc5f 146tdon 149wrpu 14a6pnp 14a6pnq 14fer0n 14hdi6g 14hpfke 14s1hno 14wdr7t 151c3b7 15215iu 152gmmz 155gbtp 155ttyq 15985xj 15bcssd 15hrihs 15o7u35 15q0qbb 15qwp8z 15r31ri 15rbfih 16an37e 16g4i8c 16icos7 16ijbf3 16j5a4l 16jk838 16mnklu 16pvqrk 16tmfwx 1719ohi 178cfog 17ao1ej 17ax4y 17lip96 17nmv1g 17q4vts 17uaxyc 188u51t 18hvs8u 18pk8yh 18tha53 18tzeza 18w1zlw 195igmi 196vey7 19hid80 19qljz7 19wwtly 1a0hryt 1a5hey7 1aduk2q 1af5mbn 1afrept 1ahp1j2 1aju08p 1aqg40c 1atnicz 1b0gx2v 1b1m82z 1b7xwmq 1bciiio 1bfsgkg 1bgo9xe 1bj4112 1brh2tf 1bt07kr 1btc3zq 1bwhbps 1byodt9 1c2u2uq 1cdnaqu 1cibtfr 1ckki5v 1cm8svo 1d91812 1dcs485 1djxn9o 1dotrlg 1du1t35 1e7mj7q 1ebebm0 1ecdcor 1eh9x3d 1ermcpm 1f8nbyb 1fdw49z 1ffuomc 1fi1u0y 1fofn6q 1fseehw 1fzjo9y 1g7d995 1gijjtq 1gmjrum 1gtppr 1gy5tzn 1h200hd 1h2xliz 1h5joae 1hemigr 1hm8g1z 1htcqyi 1huri40 1hxi7bw 1hxjb8o 1i0gc8s 1i10ajg 1i4hh0w 1i4v5ks 1i6401v 1i64bul 1ibcwcx 1id454l 1id4a6f 1iflif7 1ip110b 1is2lr8 1isidpx 1j1hdfw 1jkcvr4 1jti6nr 1jxzs9l 1k4an68 1k68owo 1kaqrbi 1kf2l2d 1kf8lqc 1kinm4s 1kl0pus 1ko2idm 1kq4311 1krkn8z 1krp6j5 1ksfeuq 1ku5hm7 1kuj7xz 1l311r2 1lcmj7x 1lso3t2 1lzve3x 1m8reuf 1mgmmfs 1mhaln1 1mqt8ha 1ms4y8r 1mvayoe 1nc5psu 1nuo3f 1nwn9qj 1nx0bwi 1o0yqyv 1oavu6v 1odxs4e 1ojc2u3 1or00ok 1p2a7dt 1p7o9t3 1p8773n 1pdf29g 1pdilgk 1pn0p1d 1pnpiez 1ps8rm0 1pxv55y 1q160za 1q5v2cn 1q6sqm8 1q7hnu1 1q9kqb8 1q9t1vd 1qbwmt0 1qj0bnn 1qozfau 1qq4tth 1qqtwb0 1qwcpp3 1r7qs8r 1rd1lv5 1rsbme7 1rza57l 1s1s0l9 1sgznvf 1skbrnd 1sqo2l6 1svuh26 1sxkvv1 1t6n9hd 1t6xcr0 1tf36hr 1tgtyof 1toqbch 1uajy0q 1uc98cx 1ugn9wa 1ulpys3 1usyi1o 1utu7bq 1uua4fx 1uwm7sz 1uxgj09 1uxqllo 1v0vyv2 1vbmlq0 1vjyh4v 1vkxl74 1vs909l 1vwkz15 1vycaxs 1w723dd 1wfdy4t 1wmi6fd 1wodat5 1wwuptq 1wyfkqm 1x0h28s 1x7slf4 1xgj5ql 1xgygaa 1xpdfll 1xqslsk 1y0esxx 1y5o2ld 1yekx2k 1yh6cvr 1yiqe10 23anf4 2eqj5s 2nnmdx 2rrfdm 2um4rs 2wuu7s 2wuu7t 2yybab 324zf6 3bcvcn 3fa1fz 3mqgag 3wtzm7 48ydf5 4fwvad 4ofj87 595blw 5gdxvi 5goo4g 5nyzda 5ovveu 5t240g 5v752z 5wue6a 5x33lx 669a37 66irkm 6cml7j 6ecj39 6j25eu 6pbkoi 6wgt38 7076hs 76u0wt 7d940w 7max0s 7nb1yj 7qfqfy 7t0dki 7u1vi5 7wqb3n 7x04fq 7ysybs 7z6qwl 7zn449 88dplt 89h3bo 8bl5wf 8d2aq5 8da8w2 8dgv20 8fnnn4 8hng0f 8jla0l 8yzlvn 91ankd 9eqpvn 9qoenc 9u4er3 9vucij aka5y0 anbevc areqtc ari521 aszkoq azkbhq b3c8se bavdc9 bg4zjc bhbise bi9ptg bmo2p5 butc8j bz53k0 c1ye8i c68f0j c8anvp caa11m cf6bql cfdikn cj6ns4 ckr7an crzgiz cwsqsk d4voc7 d5udty d915eg dcx4w2 dfzc4m dhw55t diwhdl dksrc0 dmmatj dn2w9t ds4709 dulnmn e5ilvi e7u00t efdfp8 eine9f ejnx6x emvylo eo3m9 equjnm es0kj6 evkl78 ezyobd f252iy f2z0cw f859zo fbgps7 fh754l fvziuk g0wxds g1m60k g1s7lt g4op3v gbmy8b ggf105 gh947j gm9lms h1ebm9 h5dcum held8m hiezhn hj2l24 hjd381 hnkzaw hxfze6 hy5pzu i0e97u i80jiq inkv5e j8odq5 jaqdei jbb1es jd49kd jkedo8 jpwoji k01row k6wsnq kcjktl ke4w1y kqd61r l4gksr l4vrsq lkqx3z lprfem lqomxi m6x5mo m77ma6 m7iiui mf6beh mh8h7g mhg961 mxbwd3 mz4rjt n5fh n5kn2h n7saoz n8ktjv ni9i6z nrznok oe25sj oegav4 ogx206 oo451k opkc19 osdj1i ov5c89 p1j3kh p3heyz p92d3k pbc8pi pftvx6 pg9etb phxr0j psbbwg puykw4 pzgb4t q828ac qld3hl qnli1k qo1s8h qsb1zu qw2q9z r64a80 r9f60s rft2vh rgjbpr rjei09 rjo66z rqlrx ru7ir9 rxbczs s1gj8v s5p0nc sczni4 sey3wk sgo9r5 sirw4m sqrxuk sr5r6r ssqj1p t5z6e6 tf88zs tfl27b thvh26 tjp644 tjv18a tp7dky twuo6z u2dgxf ubrigf unbfn5 uq1fq6 uul3ce uwrzk4 uwxbbo v6zddb v8omi8 vguulz vhq3hk voze4v vsdxbw vtw7xu vu3uag vuk4bf vyz0u4 w0ja2r w1clmb whrtah wnp7c0 wqv6lk x5u66a xl5efq xljsyo xloerf xmnu3s xnzydl xo5r68 xucrj5 xxi1pt y0fwaw y1ba2w y4p7jp y82ok6 y9w209 yvjhxg z1ihmf z53txp z54w1v z7gcb6 z9lmhe zaii5q zf45xn zi25sh zkrain zrfles ztc99p zupf11 zv1fzy'.split(' ').map((x) => parseInt(x, 36)));
const fdIsWeapon = (d) => d && d.pp && TF_WB0.has(d.b) && /legendary|exotic/i.test(d.r || '') && d.n;
const fdWi = (d) => (d.wl ? d.wl[d.wl.length - 1] : d.w !== undefined ? d.w : -1);
const fdRand = (df, d) => (d.pp || []).reduce((a, [ps]) => a + (ps && df.psd && df.psd[ps] && df.psd[ps].length > 1 ? 1 : 0), 0);
const fdBetter = (df, a, b) => {
  const ra = fdRand(df, a), rb = fdRand(df, b);
  if ((ra > 0) !== (rb > 0)) return ra > 0;
  const va = a.rv || 0, vb = b.rv || 0; if (va !== vb) return va > vb;
  if (ra !== rb) return ra > rb;
  if ((a.so !== undefined) !== (b.so !== undefined)) return a.so !== undefined;
  const wa = fdWi(a), wb = fdWi(b); if (wa !== wb) return wa > wb;
  return (a.pp || []).length > (b.pp || []).length;
};
const FD_GONE = /no longer (?:available|obtainable|drops|be obtained)|not currently (?:available|obtainable)|cannot be (?:earned|obtained)\b|retired|sunset/i;
async function fdAddVs(df, list) { const lv = (await lvQuick(df).catch(() => null)) || {}; for (const w of list) w.vs = lv[String(w.n || '').toLowerCase()] || []; return list; }
function fdGroups(df, test) {
  const by = {};
  for (const k in df.d) {
    const d = df.d[k]; if (!fdIsWeapon(d) || (test && !test(d, +k))) continue;
    const key = d.n + '|' + (d.t || '') + '|' + (d.r || ''), wi = fdWi(d), nw = !by[key];
    const g = by[key] || (by[key] = { h: +k, n: d.n, i: d.i || '', t: d.t || '', r: d.r || '', e: d.e || 0, am: d.am || 0, wi, hs: [] });
    g.hs.push(+k);
    if (!nw && fdBetter(df, d, df.d[g.h] || {})) { g.wi = wi; g.h = +k; g.i = d.i || g.i; g.e = d.e || g.e; }
  }
  return Object.values(by).map((g) => {
    const d = df.d[g.h] || {}, fr = d.fi && df.p[d.fi] ? df.p[d.fi].n : '';
    const real = (q) => { const t = q && q.so !== undefined && df.srcs ? df.srcs[q.so] || '' : ''; return /^\s*random perks:\s*this item cannot be reacquired/i.test(t) ? '' : t; };
    let src = real(d); if (!src) { const alt = g.hs.map((h) => df.d[h]).filter((q) => q && real(q)).sort((a, b) => (b.rv || 0) - (a.rv || 0))[0]; if (alt) src = real(alt); }
    const lc = g.n.toLowerCase(), rw = ACTS && ACTS.rw, ar = rw ? g.hs.some((h) => rw[h] && rw[h].length) : false;
    return { h: g.h, hs: g.hs.slice(0, 12), n: g.n, i: g.i, t: g.t, r: g.r, e: g.e, am: g.am, sl: d.b || 0, fr, wm: g.wi >= 0 ? df.W[g.wi] || '' : '', gone: FD_GONE.test(src) ? 1 : 0, src, rv: d.rv || 0, att: (df.att || {})[lc] || [], lt: (df.lt || {})[lc] || [], ar: ar ? [1] : [] };
  });
}
function fdIndex(df) {
  if (FDX && FDX.v === df.v) return FDX;
  const m = new Map(), cur = new Set(fdGroups(df).map((g) => g.h));
  for (const k in df.d) {
    const d = df.d[k]; if (!fdIsWeapon(d) || !cur.has(+k)) continue;
    for (const [ps, init] of d.pp) {
      const hs = ps && df.psd && df.psd[ps] ? df.psd[ps] : init ? [init] : [];
      for (const x of hs) {
        const p = df.p[x]; if (!p || !p.n || FD_SKIP.test(p.c || '') || /^(empty|default)\b/i.test(p.n)) continue;
        const key = p.n.toLowerCase(); let e = m.get(key);
        if (!e) { e = { n: p.n, i: p.i || '', d: String(p.d || '').replace(/\[###[^\]]*\]/g, (q) => (/interact/i.test(q) ? 'Interact' : '')).replace(/(Interact\s*){2,}/g, 'Interact ').replace(/\s{2,}/g, ' ').trim().slice(0, 400), c: p.c || '', w: new Set() }; m.set(key, e); }
        e.w.add(+k);
      }
    }
  }
  const f = new Map();
  for (const k in df.d) {
    const d = df.d[k]; if (!fdIsWeapon(d) || !d.fi || !cur.has(+k)) continue;
    const p = df.p[d.fi]; if (!p || !p.n || /^(empty|default)\b/i.test(p.n)) continue;
    const key = p.n.toLowerCase(); let e = f.get(key);
    if (!e) { e = { n: p.n, i: p.i || '', d: String(p.d || '').replace(/\s{2,}/g, ' ').trim().slice(0, 400), w: new Set(), frame: /frame$/i.test(p.n) }; f.set(key, e); }
    e.w.add(+k);
  }
  return (FDX = { v: df.v, m, f });
}
const fdKind = (c) => { const l = WMLBL[c] || ''; return l === 'Trait' ? 'Trait' : l || (c ? c.replace(/[_-]+/g, ' ').replace(/^./, (q) => q.toUpperCase()).replace(/s$/, '') : 'Perk'); };
H('fd:find', async (e, v) => {
  OBJ(v); const q = TXT(v.q, 60).trim().toLowerCase(); if (q.length < 2) return { weapons: [], perks: [], armor: [] };
  const df = await defs(); liveVend(df).catch(() => {});
  if (!ACTS) await actsDefs().catch(() => null);
  const w0 = q.split(/\s+/).filter(Boolean), w1 = w0.filter((w) => !/^(of|the|to|a|an|and|for)$/.test(w)), words = w1.length ? w1 : w0, X = fdIndex(df);
  const weapons = fdGroups(df, (d) => { const fr = d.fi && df.p[d.fi] ? df.p[d.fi].n || '' : ''; const hay = (d.n + ' ' + (d.t || '') + ' ' + fr).toLowerCase(); return words.every((w) => hay.includes(w)); })
    .map((g) => ({ ...g, st: g.n.toLowerCase().startsWith(q) ? 0 : 1 })).sort((a, b) => a.st - b.st || a.n.localeCompare(b.n)).slice(0, 80);
  const perks = [];
  for (const [k, p] of X.m) {
    if (!words.every((w) => k.includes(w))) continue;
    const fp = X.f.get(k), names = new Set(), add = (h) => { const d = df.d[h]; if (d) names.add(d.n + '|' + d.t); };
    p.w.forEach(add); if (fp) fp.w.forEach(add);
    perks.push({ n: p.n, i: fp ? fp.i || p.i : p.i, d: fp ? fp.d || p.d : p.d, kind: fp ? (fp.frame ? 'Frame' : 'Intrinsic') : fdKind(p.c), cnt: names.size, st: fp && k.startsWith(q) ? -1 : k.startsWith(q) ? 0 : 1 });
  }
  for (const [k, p] of X.f) {
    if (X.m.has(k) || !words.every((w) => k.includes(w))) continue;
    const names = new Set(); p.w.forEach((h) => { const d = df.d[h]; if (d) names.add(d.n + '|' + d.t); });
    perks.push({ n: p.n, i: p.i, d: p.d, kind: p.frame ? 'Frame' : 'Intrinsic', cnt: names.size, st: k.startsWith(q) ? -1 : 1 });
  }
  perks.sort((a, b) => a.st - b.st || b.cnt - a.cnt || a.n.localeCompare(b.n));
  const armor = fdArmor(df, (d) => { const hay = (d.n + ' ' + (d.t || '') + ' ' + (FD_CLS[d.c] || '') + ' ' + (d.r || '')).toLowerCase(); return words.every((w) => hay.includes(w)); })
    .map((g) => ({ ...g, st: g.n.toLowerCase().startsWith(q) ? 0 : 1 })).sort((a, b) => a.st - b.st || a.n.localeCompare(b.n) || a.cl.localeCompare(b.cl)).slice(0, 80);
  const orn = [];
  for (const k in df.p) {
    const p = df.p[k]; if (!p || !p.n || !/skin|ornament/i.test(p.c || '') || /shader/i.test(p.c || '')) continue;
    const m = /appearance of (?:the )?(.+?)\.(?:\s|$)/i.exec(p.d || ''); if (!m) continue;
    if (/^(this|your|a|an) /i.test(m[1]) || p.n.toLowerCase() === m[1].toLowerCase()) continue;
    const hay = (p.n + ' ' + m[1]).toLowerCase(); if (!words.every((w) => hay.includes(w))) continue;
    if (orn.some((o) => o.n === p.n && o.f === m[1])) continue;
    orn.push({ h: +k, n: p.n, i: p.i || '', f: m[1], st: p.n.toLowerCase().startsWith(q) ? 0 : 1 });
    if (orn.length >= 60) break;
  }
  orn.sort((a, b) => a.st - b.st || a.n.localeCompare(b.n));
  await fdAddVs(df, weapons);
  return { weapons, perks: perks.slice(0, 40), armor, orn: orn.slice(0, 30) };
});
const fdIsArmor = (d, k) => d && TF_ARB.has(d.b) && /legendary|exotic/i.test(d.r || '') && d.n && !/^(prototype|classified|redacted)\b/i.test(d.n) && !(k && FD_DUMMY.has(+k));
const FD_CLS = ['Titan', 'Hunter', 'Warlock'];
function fdArmor(df, test) {
  const by = {};
  for (const k in df.d) {
    const d = df.d[k]; if (!fdIsArmor(d, k) || (test && !test(d, +k))) continue;
    const key = d.n + '|' + d.c + '|' + d.b, g = by[key], sc = (d.rv || 0) * 2 + (d.so !== undefined ? 1 : 0);
    if (!g) by[key] = { h: +k, hs: [+k], n: d.n, i: d.i || '', t: d.t || '', r: d.r || '', cl: FD_CLS[d.c] || 'Any class', sc };
    else { g.hs.push(+k); if (sc >= g.sc) { g.h = +k; g.i = d.i || g.i; g.sc = sc; } }
  }
  return Object.values(by).map((g) => ({ h: g.h, hs: g.hs.slice(-24), n: g.n, i: g.i, t: g.t, r: g.r, cl: g.cl }));
}
H('fd:orn', async (e, v) => {
  OBJ(v); const h = HASH(v.h), o = await entDef('DestinyInventoryItemDefinition', h); if (!o) throw new Error('That ornament is not in the game data.');
  const dp = o.displayProperties || {}, m = /appearance of (?:the )?(.+?)\.(?:\s|$)/i.exec(dp.description || '');
  let src = ''; try { const cd = o.collectibleHash && await entDef('DestinyCollectibleDefinition', o.collectibleHash); src = String((cd && cd.sourceString) || '').replace(/^Source:\s*/i, '').trim(); } catch (er) { src = ''; }
  return { h, n: dp.name || '', i: dp.icon || '', f: m ? m[1] : '', t: o.itemTypeAndTierDisplayName || o.itemTypeDisplayName || 'Ornament', src };
});
H('fd:armor', async (e, v) => {
  OBJ(v); const h0 = HASH(v.h), df = await defs(); if (!df.d[h0] || !TF_ARB.has(df.d[h0].b)) throw new Error('That armor piece is not in the item data.');
  const clean = (t) => String(t || '').replace(/\[###[^\]]*\]/g, '').replace(/\[([^\]]{1,40})\]/g, '$1').replace(/\s{2,}/g, ' ').trim().slice(0, 600);
  const hs = (v.hs === undefined ? [h0] : [h0].concat(ARR(v.hs, 24).map(HASH))).filter((x, i, a) => x > 0 && a.indexOf(x) === i && df.d[x] && !FD_DUMMY.has(x));
  const defsAll = await Promise.all(hs.map((x) => entDef('DestinyInventoryItemDefinition', x).catch(() => null)));
  let h = hs[0] || h0, bestRv = -1; hs.forEach((x, i) => { const q = defsAll[i]; if (q && (q.itemType === undefined || q.itemType === 2) && (q.rv || 0) > bestRv) { bestRv = q.rv || 0; h = x; } });
  const d = df.d[h];
  const srcOf = (q) => { const t = q && q.so !== undefined && df.srcs ? df.srcs[q.so] || '' : ''; return /^\s*random perks:\s*this item cannot be reacquired/i.test(t) ? '' : t; };
  let src = srcOf(d); if (!src) { const alt = hs.find((x) => srcOf(df.d[x])); if (alt) src = srcOf(df.d[alt]); }
  const out = { h, n: d.n, i: d.i || '', t: d.t || '', r: d.r || '', cl: FD_CLS[d.c] || 'Any class', src: String(src).replace(/^Source:\s*/i, ''), d: '', perks: [], set: null };
  const idf = await entDef('DestinyInventoryItemDefinition', h);
  if (idf && idf.displayProperties) out.d = clean(idf.displayProperties.description);
  if (!out.src) for (const x of hs) { try { const q = x === h ? idf : await entDef('DestinyInventoryItemDefinition', x), ch = q && q.collectibleHash, cd = ch && await entDef('DestinyCollectibleDefinition', ch); if (cd && cd.sourceString) { const t = String(cd.sourceString).replace(/^Source:\s*/i, '').replace(/Random Perks:.*$/is, '').trim(); if (t) { out.src = t; break; } } } catch (er) {   } }
  const srcs = [];
  for (const x of [h].concat(hs.filter((y) => y !== h))) {
    let t = srcOf(df.d[x]);
    if (!t) { try { const q = x === h ? idf : await entDef('DestinyInventoryItemDefinition', x), ch = q && q.collectibleHash, cd = ch && await entDef('DestinyCollectibleDefinition', ch); t = (cd && cd.sourceString) || ''; } catch (er) { t = ''; } }
    t = String(t).replace(/^Source:\s*/i, '').replace(/Random Perks:.*$/is, '').trim();
    if (t && !srcs.some((q) => q.toLowerCase() === t.toLowerCase())) srcs.push(t);
    if (srcs.length >= 4) break;
  }
  out.srcs = srcs; if (!out.src && srcs.length) out.src = srcs[0];
  out.vs = ((await lvQuick(df)) || {})[String(d.n || '').toLowerCase()] || [];
  const seen = new Set();
  for (const en of (idf && idf.sockets && idf.sockets.socketEntries) || []) {
    const p = df.p[en.singleInitialItemHash]; if (!p || !p.n || seen.has(p.n)) continue;
    if (!/intrinsic|exotic/i.test(p.c || '') || /skins|shader|ornament|tracker|masterwork|empty|cosmetic/i.test(p.c || '') || /^(empty|default)/i.test(p.n) || !p.d) continue;
    seen.add(p.n); out.perks.push({ n: p.n, d: clean(p.d), i: p.i || '' });
    if (out.perks.length >= 4) break;
  }
  try { const ad = await actsDefs(), ar = []; hs.forEach((x) => (ad.rw && ad.rw[x] || []).forEach((q) => { if (!ar.includes(q)) ar.push(q); })); out.ar = ar.slice(0, 8); } catch (er) { out.ar = []; }
  if (!out.perks.length && /exotic/i.test(d.r || '') && /class item/i.test(d.t || '')) out.perks.push({ n: 'Two random exotic perks', d: 'Exotic class items roll one perk from each of two columns of other classes\' exotics.', i: '' });
  try {
    let sh = idf && idf.equippingBlock && idf.equippingBlock.equipableItemSetHash;
    if (!sh) for (const x of hs) { if (x === h) continue; const q = await entDef('DestinyInventoryItemDefinition', x); sh = q && q.equippingBlock && q.equippingBlock.equipableItemSetHash; if (sh) break; }
    const tag = /\(([^)]{2,30})\)\s*$/.exec(d.n || '');
    if (!sh && tag) { const tl = '(' + tag[1].toLowerCase() + ')'; let tries = 0; for (const k in df.d) { const q0 = df.d[k]; if (+k === h || !fdIsArmor(q0, k) || !q0.n.toLowerCase().endsWith(tl)) continue; if (++tries > 10) break; const q = await entDef('DestinyInventoryItemDefinition', +k); sh = q && q.equippingBlock && q.equippingBlock.equipableItemSetHash; if (sh) break; } }
    const sd = sh && await entDef('DestinyEquipableItemSetDefinition', sh);
    if (sd) {
      const pds = await Promise.all((sd.setPerks || []).map((q) => entDef('DestinySandboxPerkDefinition', q.sandboxPerkHash)));
      const perks = (sd.setPerks || []).map((q, i) => { const dp = (pds[i] && pds[i].displayProperties) || {}; return dp.name || dp.description ? { rc: q.requiredSetCount || 0, n: dp.name || '', d: clean(dp.description), i: dp.icon || '' } : null; }).filter(Boolean).sort((a, b) => a.rc - b.rc);
      out.set = { n: (sd.displayProperties && sd.displayProperties.name) || '', perks };
    }
  } catch (er) {   }
  return out;
});
H('fd:weapon', async (e, v) => {
  OBJ(v); const h0 = HASH(v.h), df = await defs();
  if (!df.d[h0]) throw new Error('That weapon is not in the item data.');
  const hs = v.hs === undefined ? [h0] : [h0].concat(ARR(v.hs, 12).map(HASH)).filter((x, i, a) => x > 0 && a.indexOf(x) === i && df.d[x]);
  const h = hs.reduce((b, x) => (fdBetter(df, df.d[x], df.d[b]) ? x : b), h0), d = df.d[h];
  const versions = [{ h, wm: fdWi(d) >= 0 ? df.W[fdWi(d)] || '' : '', wi: fdWi(d), i: d.i || '', cols: (d.pp || []).length }];
  const fr = d.fi && df.p[d.fi] ? { n: df.p[d.fi].n, i: df.p[d.fi].i || '', d: String(df.p[d.fi].d || '').slice(0, 300) } : null;
  const srcOf = (q) => { const t = q && q.so !== undefined && df.srcs ? df.srcs[q.so] || '' : ''; return /^\s*random perks:\s*this item cannot be reacquired/i.test(t) ? '' : t; };
  let src = srcOf(d); if (!src) { const alt = hs.filter((x) => srcOf(df.d[x])).sort((a, b) => (df.d[b].rv || 0) - (df.d[a].rv || 0))[0]; if (alt) src = srcOf(df.d[alt]); }
  let ar = []; try { const ad = await actsDefs(); hs.concat([h]).forEach((x) => (ad.rw && ad.rw[x] || []).forEach((a) => { if (!ar.includes(a)) ar.push(a); })); ar = ar.slice(0, 8); } catch (er) {   }
  return { h, ar, att: (df.att && df.att[String(d.n || '').toLowerCase()]) || [], lt: (await lootTables(df).catch(() => ({})))[String(d.n || '').toLowerCase()] || [], vs: ((await lvQuick(df)) || {})[String(d.n || '').toLowerCase()] || [], src, n: d.n, i: d.i || '', t: d.t || '', r: d.r || '', e: d.e || 0, ei: (df.dm && df.dm[d.e]) || '', am: d.am || 0, bt: d.bt || 0, bi: (df.bk && df.bk[d.bt]) || '', wm: fdWi(d) >= 0 ? df.W[fdWi(d)] || '' : '', fr, versions, cols: fdCols(df, h), stats: wStats(df, h), rv: d.rv || 0 };
});
H('fd:pop', async (e, v) => {
  OBJ(v); const h = HASH(v.h), df = await defs(), cols = fdCols(df, h), r = v.noPop ? null : await ratGet(h);
  const ex = ARR(v.ex || [], 2).map((q) => ARR(q, 40).map(HASH));
  const t = r && r.seen ? (+r.seen.s || 0) + (+r.seen.p || 0) : 0, N = {}, C = cols.filter((c) => c.opts.length > 1);
  for (const [n, q] of Object.entries((r && r.names) || {})) N[n] = q.s + q.p;
  const top = (c, W, tot) => c.opts.map((o) => ({ n: o.n, i: o.i || '', pct: tot ? Math.round(((W[ratName(o.n)] || 0) / tot) * 100) : 0 })).filter((o) => o.pct > 0).sort((a, b) => b.pct - a.pct).slice(0, 3);
  const pcts = (W, tot) => { const p = {}; if (tot) for (const [n, q] of Object.entries(W)) p[n] = Math.round((q / tot) * 100); return p; };
  const out = C.map((c) => {
    const pop = top(c, N, t);
    return { l: c.label, pop, ex: ex.map((q) => { const w = new Set(q.map((x) => (df.p[x] ? ratName(df.p[x].n) : ''))); return c.opts.filter((o) => w.has(ratName(o.n))).slice(0, 3).map((o) => ({ n: o.n, i: o.i || '' })); }) };
  });
  const cb = r && r.combos && r.combos[0] && r.seen.s >= 30 ? { a: r.combos[0][3], b: r.combos[0][4], pct: Math.round((r.combos[0][2] / r.seen.s) * 100) } : null;
  let by = null; if (r && r.by) { by = {}; for (const m of ['pve', 'pvp']) { const q = r.by[m]; by[m] = { t: q.n, cols: C.map((c) => ({ l: c.label, pop: top(c, q.names, q.n) })), pct: pcts(q.names, q.n) }; } }
  return { t, cols: out, combo: cb, pct: pcts(N, t), by, on: !v.noPop && !!r };
});
let FDR = null;
function wBase(df, h) {
  const o = {}, rnd = (x) => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 ? r - 1 : r; };
  (wStats(df, h) || []).forEach((s) => {
    const ip = s.ip || []; let v = Math.max(0, Math.round(s.b));
    if (ip.length) { const b0 = Math.min(s.b, s.max || 100); let e = ip.findIndex((p) => p[0] > b0); if (e < 0) e = ip.length - 1; const a = ip[Math.max(0, e - 1)], b = ip[e], g = b[0] - a[0], w = g === 0 ? a[1] : a[1] + ((b0 - a[0]) / g) * (b[1] - a[1]); v = Math.max(0, /^magazine$/i.test(s.n) ? Math.round(w) : rnd(w)); }
    if (v) o[s.n] = v;
  });
  return o;
}
function fdRollIx(df) {
  if (FDR && FDR.v === df.v) return FDR;
  const ws = fdGroups(df).map((g) => {
    const cols = fdCols(df, g.h).map((c) => ({ l: c.label, s: new Set(c.opts.map((o) => o.n.toLowerCase())) }));
    return { g, cols, frl: (g.fr || '').toLowerCase(), sv: wBase(df, g.h) };
  });
  return (FDR = { v: df.v, ws });
}
function fdFit(w, groups) {
  const opts = groups.map((gr) => {
    const o = []; w.cols.forEach((c, ci) => { const hit = gr.find((n) => c.s.has(n)); if (hit) o.push([ci, c.l, hit]); });
    if (w.frl && gr.includes(w.frl)) o.push([-1, 'Frame', w.frl]);
    return o;
  });
  if (opts.some((o) => !o.length)) return null;
  const used = new Set(), pick = [];
  const go = (i) => { if (i === opts.length) return true; for (const o of opts[i]) { if (o[0] >= 0 && used.has(o[0])) continue; if (o[0] >= 0) used.add(o[0]); pick[i] = o; if (go(i + 1)) return true; if (o[0] >= 0) used.delete(o[0]); } return false; };
  return go(0) ? pick.slice() : null;
}
const FD_SRC = [['Raid', /\braid\b/i], ['Dungeon', /dungeon/i], ['Trials of Osiris', /trials/i], ['Iron Banner', /iron banner/i], ['Crucible', /crucible|competitive|glory rank|quickplay/i], ['Gambit', /gambit/i], ['Nightfall & Vanguard', /nightfall|grandmaster|vanguard|strike/i], ['Portal & Pinnacle Ops', /portal|pinnacle ops|fireteam ops|solo ops|onslaught/i], ['Events', /dawning|solstice|guardian games|festival of the lost|event/i], ['Exotic quests & missions', /exotic (quest|mission)|\bquest\b|mission/i], ['Seasons & episodes', /season|episode/i], ['Destinations', /pale heart|europa|neomuna|kepler|throne world|savathûn|moon|dreaming city|cosmodrome|edz|nessus|lost sector|public event|patrol/i], ['Vendors & engrams', /x[uû]r|banshee|ada-1|engram|vendor|rahool/i]];
const fdSrcCat = (w) => { const t = [w.src || ''].concat(w.lt || [], w.att || []).join(' '); for (const [n, re] of FD_SRC) if (re.test(t)) return n; return 'Other'; };
H('fd:roll', async (e, v) => {
  OBJ(v); const df = await defs(), R = fdRollIx(df);
  if (!ACTS) await actsDefs().catch(() => null);
  const groups = ARR(v.groups || [], 6).map((gr) => ARR(gr, 12).map((n) => TXT(n, 80).trim().toLowerCase()).filter(Boolean)).filter((gr) => gr.length);
  const f = v.f && typeof v.f === 'object' ? v.f : {};
  const want = (k) => (f[k] === undefined || f[k] === '' ? null : String(f[k]));
  const num = (x) => (x === '' || x === null || x === undefined || !Number.isFinite(+x) ? null : +x);
  const sts = ARR(f.sts || [], 5).map((q) => { const a = ARR(q, 3); return [TXT(a[0], 40), num(a[1]), num(a[2])]; }).filter((q) => q[0]);
  const sby = v.sby ? TXT(v.sby, 40) : '', sdir = v.sdir === 'asc' ? 1 : -1;
  const out = []; let total = 0;
  for (const w of R.ws) {
    const g = w.g;
    if (want('t') && g.t !== want('t')) continue;
    if (want('e') && String(g.e) !== want('e')) continue;
    if (want('am') && String(g.am) !== want('am')) continue;
    if (want('sl') && String(g.sl) !== want('sl')) continue;
    if (want('r') && g.r !== want('r')) continue;
    if (want('fr') && g.fr !== want('fr')) continue;
    if (want('rel') && String(Math.floor((g.rv || 0) / 100)) !== want('rel')) continue;
    const cat = fdSrcCat(g); if (want('src') && cat !== want('src')) continue;
    if (sts.some(([n, a, b]) => w.sv[n] === undefined || (a !== null && w.sv[n] < a) || (b !== null && w.sv[n] > b)) || (sby && w.sv[sby] === undefined)) continue;
    const mt = groups.length ? fdFit(w, groups) : [];
    if (!mt) continue;
    total++;
    out.push({ ...g, cat, mt: mt.map((m) => [m[1], m[2]]), sv: w.sv });
  }
  out.sort((a, b) => (sby ? (a.sv[sby] - b.sv[sby]) * sdir : 0) || (v.sort === 'new' ? (b.rv || 0) - (a.rv || 0) : 0) || (v.sort === 'type' ? a.t.localeCompare(b.t) : 0) || a.n.localeCompare(b.n));
  out.length = Math.min(out.length, 400);
  await fdAddVs(df, out);
  const uniq = (fn) => [...new Set(R.ws.map((x) => fn(x.g)).filter((x) => x !== '' && x !== undefined && x !== null && x !== 0))];
  return { total, weapons: out, facets: { st: [...new Set(R.ws.flatMap((x) => Object.keys(x.sv)))].sort(), t: uniq((g) => g.t).sort(), fr: uniq((g) => g.fr).sort(), r: uniq((g) => g.r).sort(), rel: uniq((g) => Math.floor((g.rv || 0) / 100)).sort((a, b) => b - a), src: FD_SRC.map((x) => x[0]).concat('Other') } };
});
H('fd:names', async () => {
  const df = await defs(), X = fdIndex(df), out = [];
  for (const [, p] of X.m) out.push([p.n, fdKind(p.c), p.w.size, p.i || '']);
  for (const [k, p] of X.f) if (!X.m.has(k)) out.push([p.n, p.frame ? 'Frame' : 'Intrinsic', p.w.size, p.i || '']);
  return out.sort((a, b) => b[2] - a[2]);
});
H('fd:perk', async (e, v) => {
  OBJ(v); const n = TXT(v.n, 80).trim().toLowerCase(), df = await defs(), X = fdIndex(df);
  const fp = X.f.get(n), p = X.m.get(n);
  if (!p && !fp) throw new Error('No weapon can roll that perk right now.');
  const where = (h) => { if (fp && fp.w.has(h)) return 'Frame'; for (const c of fdCols(df, h)) if (c.opts.some((o) => o.n.toLowerCase() === n)) return c.label; return ''; };
  const allG = {}; fdGroups(df).forEach((g) => { allG[g.n + '|' + g.t + '|' + g.r] = g; });
  const weapons = fdGroups(df, (d, h) => (p && p.w.has(h)) || (fp && fp.w.has(h))).map((g) => {
    const all = allG[g.n + '|' + g.t + '|' + g.r] || g;
    return { ...g, col: where(g.h), newest: all.h === g.h ? 1 : 0 };
  }).sort((a, b) => a.t.localeCompare(b.t) || a.n.localeCompare(b.n));
  await fdAddVs(df, weapons);
  if (fp) return { n: fp.n, i: fp.i || (p && p.i) || '', d: fp.d || (p && p.d) || '', kind: fp.frame ? 'Frame' : 'Intrinsic', weapons };
  return { n: p.n, i: p.i, d: p.d, kind: fdKind(p.c), weapons };
});

const SUBO = {};
H('sub:opts', async (e, v) => {
  OBJ(v); const h = HASH(v.h);
  if (SUBO[h]) return SUBO[h];
  const df = await defs(), o = await api('/Destiny2/Manifest/DestinyInventoryItemDefinition/' + h + '/', false), ents = (o.sockets && o.sockets.socketEntries) || [], sets = {};
  const plugSet = async (ph) => { if (!ph) return []; if (!sets[ph]) { try { const s = await api('/Destiny2/Manifest/DestinyPlugSetDefinition/' + ph + '/', false); sets[ph] = (s.reusablePlugItems || []).map((q) => q.plugItemHash); } catch (er) { sets[ph] = []; } } return sets[ph]; };
  const out = [];
  for (let si = 0; si < ents.length && si < 60; si++) {
    const en = ents[si], hs = new Set();
    if (en.singleInitialItemHash) hs.add(en.singleInitialItemHash);
    for (const ph of [en.reusablePlugSetHash, en.randomizedPlugSetHash]) for (const x of await plugSet(ph)) hs.add(x);
    const opts = [...hs].map((x) => (df.p[x] ? [x, df.p[x].n, df.p[x].i, String(df.p[x].d || '').slice(0, 400), df.p[x].c || ''] : null)).filter((q) => q && q[1] && !/intrinsic|shader|ornament|emote|transmat|ghost|vehicle|ship|clan|finisher|tracker/i.test(q[4]) && !/^(empty|default)\b/i.test(q[1]));
    if (opts.length) out.push({ si, opts: opts.slice(0, 200) });
  }
  return (SUBO[h] = { sockets: out });
});

H('act:fireteam', async () => {
  const m = await acct();
  let party = [], cur = '';
  try {
    const pr = await api(pbase(m) + '?components=1000');
    const t = (pr.profileTransitoryData && pr.profileTransitoryData.data) || {};
    party = (t.partyMembers || []).slice(0, 12).map((q) => ({ name: String(q.displayName || 'Guardian').slice(0, 40), st: q.status || 0 }));
    if (t.currentActivity && t.currentActivity.currentActivityHash) { const f = await actInfo(t.currentActivity.currentActivityHash); cur = f.n || ''; }
  } catch (er) {   }
  let friends = null;
  try {
    const r = await api('/Social/Friends/');
    friends = (r.friends || []).slice(0, 200).map((q) => ({ name: String(((q.bungieNetUser || {}).displayName) || ((q.bungieNetUser || {}).uniqueName) || 'Friend').slice(0, 40), on: q.onlineStatus === 1 ? 1 : 0 })).sort((a, b) => b.on - a.on || a.name.localeCompare(b.name));
  } catch (er) { friends = null; }
  return { party, cur, friends };
});

const tfPath = () => apath('targets.json');
const TF_WB = new Set([1498876634, 2465295065, 953998645]);
const TF_ARB = new Set([3448274439, 3551918588, 14239492, 20886954, 1585787867]);
const tfRead = () => { try { const j = JSON.parse(fs.readFileSync(tfPath(), 'utf8')); return Array.isArray(j.t) ? j.t : []; } catch (e) { return []; } };
const tfClean = (o) => {
  OBJ(o); const k = o.k === 'a' ? 'a' : 'w';
  const out = { id: TXT(String(o.id || ''), 20).replace(/[^a-z0-9]/gi, '').slice(0, 20) || ('t' + crypto.randomBytes(4).toString('hex')), k, name: TXT(String(o.name || ''), 80), i: TXT(String(o.i || ''), 200), on: o.on === false ? false : true, at: Number(o.at) || Date.now(), note: TXT(String(o.note || ''), 200) };
  if (!/^[\w/.\-]*$/.test(out.i)) out.i = '';
  const ls = TXT(String(o.ls || ''), 40).replace(/\s+/g, ' ').trim(); if (ls) out.ls = ls;
  if (k === 'w') {
    out.cols = ARR(o.cols || [], 6).map((c) => ARR(c, 4).map(HASH)).filter((a) => a.length);
    out.cn = ARR(o.cn || [], 6).map((s) => TXT(String(s), 60)).slice(0, out.cols.length);
  } else {
    out.src = TXT(String(o.src || ''), 80); out.group = TXT(String(o.group || ''), 80); out.hs = ARR(o.hs || [], 900).map(HASH); out.cls = INT(o.cls === undefined ? -1 : o.cls, -1, 3);
    out.min = ARR(o.min || [0, 0, 0, 0, 0, 0], 6).map((n) => INT(n, 0, 200)); while (out.min.length < 6) out.min.push(0);
    out.tot = INT(o.tot || 0, 0, 1000);
    out.sl = ARR(o.sl || [], 5).map(HASH);
  }
  return out;
};
H('tf:get', () => tfRead());
H('tf:set', (e, v) => {
  const t = ARR(OBJ(v).t, 200).map(tfClean);
  fs.writeFileSync(tfPath(), JSON.stringify({ v: 1, t })); return t;
});
H('tf:clear', () => { try { fs.unlinkSync(tfPath()); } catch (e) {   } return true; });

const IMGC = new Map();
H('img:fetch', async (e, v) => {
  OBJ(v); const ps = [...new Set(ARR(v.p, 80).map((x) => TXT(x, 300)))].filter((x) => /^\/[\w./%-]+\.(png|jpe?g|gif|webp)$/i.test(x) && !x.includes('..'));
  const out = {};
  await pool(ps, 8, async (p) => {
    if (IMGC.has(p)) { out[p] = IMGC.get(p); return; }
    try {
      const r = await fetch(BASE + p, { headers: { 'User-Agent': UA } }); if (!r.ok) return;
      const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 3e6) return;
      const ct = /\.png$/i.test(p) ? 'image/png' : /\.gif$/i.test(p) ? 'image/gif' : /\.webp$/i.test(p) ? 'image/webp' : 'image/jpeg';
      const d = 'data:' + ct + ';base64,' + buf.toString('base64'); if (IMGC.size > 400) IMGC.clear(); IMGC.set(p, d); out[p] = d;
    } catch (er) {   }
  });
  return out;
});
const pngOf = (d) => { const s = TXT(d, 20e6); if (!/^data:image\/png;base64,/.test(s)) throw bad(); return nativeImage.createFromDataURL(s); };
H('img:copy', (e, v) => {
  OBJ(v); const im = pngOf(v.d); if (im.isEmpty()) throw new Error('The picture is empty.');
  const got = () => { try { if (typeof clipboard.readImage === 'function') { const r = clipboard.readImage(); if (r && !r.isEmpty()) return true; } } catch (er) {   } try { return (clipboard.availableFormats() || []).some((f) => /image|png|bitmap/i.test(f)); } catch (er) { return false; } };
  const ways = [
    () => clipboard.writeImage(im),
    () => clipboard.write({ image: im }),
    () => { clipboard.clear(); clipboard.writeBuffer('PNG', im.toPNG()); },
  ];
  for (const w of ways) { try { w(); if (got()) return true; } catch (er) {   } }
  throw new Error('no-native-image-clipboard');
});
H('img:save', async (e, v) => {
  OBJ(v); const im = pngOf(v.d), name = String(v.name || 'loadout').replace(/[^\w \-]+/g, '').trim().slice(0, 60) || 'loadout';
  const r = await dialog.showSaveDialog(win, { title: 'Save picture', defaultPath: path.join(app.getPath('pictures'), name + '.png'), filters: [{ name: 'PNG picture', extensions: ['png'] }] });
  if (r.canceled || !r.filePath) return { ok: false };
  fs.writeFileSync(r.filePath, im.toPNG()); return { ok: true, file: path.basename(r.filePath) };
});
H('bk:export', async (e, v) => {
  OBJ(v); const ls = OBJ(v.ls), keep = {};
  let size = 0;
  for (const k of Object.keys(ls).slice(0, 200)) { if (!/^gt[._]/.test(k) || typeof ls[k] !== 'string') continue; size += ls[k].length; if (size > 30e6) throw new Error('Too much data to back up.'); keep[k] = ls[k]; }
  const mine = (wlRead().find((x) => x.id === 'mine') || {}).rolls || {};
  const data = JSON.stringify({ app: 'Pathfinder', kind: 'backup', v: 1, at: Date.now(), ls: keep, targets: tfRead(), mine });
  const def = 'pathfinder-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  const r = await dialog.showSaveDialog(win, { title: 'Save backup', defaultPath: path.join(app.getPath('documents'), def), filters: [{ name: 'Pathfinder backup', extensions: ['json'] }] });
  if (r.canceled || !r.filePath) return { ok: false };
  fs.writeFileSync(r.filePath, data);
  return { ok: true, file: path.basename(r.filePath), n: Object.keys(keep).length };
});
H('file:saveCsv', async (e, v) => {
  OBJ(v); const text = TXT(v.text, 30e6), name = TXT(v.name, 80).replace(/[^A-Za-z0-9._-]/g, '-'), json = /\.json$/i.test(name);
  const r = await dialog.showSaveDialog(win, { title: 'Save file', defaultPath: path.join(app.getPath('documents'), name || 'pathfinder.csv'), filters: [json ? { name: 'JSON file', extensions: ['json'] } : { name: 'CSV file', extensions: ['csv'] }] });
  if (r.canceled || !r.filePath) return { ok: false };
  fs.writeFileSync(r.filePath, (json ? '' : '\ufeff') + text); return { ok: true, file: path.basename(r.filePath) };
});
H('bk:import', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Restore a backup', properties: ['openFile'], filters: [{ name: 'Pathfinder backup', extensions: ['json'] }] });
  if (r.canceled || !r.filePaths || !r.filePaths[0]) return { ok: false };
  const st = fs.statSync(r.filePaths[0]); if (st.size > 40e6) throw new Error('That file is too big to be a Pathfinder backup.');
  let j; try { j = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); } catch (er) { throw new Error('That file is not a Pathfinder backup.'); }
  if (!j || j.app !== 'Pathfinder' || j.kind !== 'backup' || typeof j.ls !== 'object') throw new Error('That file is not a Pathfinder backup.');
  const ls = {}; for (const k of Object.keys(j.ls).slice(0, 200)) if (/^gt[._]/.test(k) && typeof j.ls[k] === 'string') ls[k] = j.ls[k];
  if (Array.isArray(j.targets)) { try { const t = j.targets.slice(0, 200).map(tfClean); fs.writeFileSync(tfPath(), JSON.stringify({ v: 1, t })); } catch (er) {   } }
  if (j.mine && typeof j.mine === 'object') {
    try {
      const lists = wlRead(), l = mineOf(lists), rolls = {};
      for (const k of Object.keys(j.mine).slice(0, 2000)) {
        if (k !== '*' && !/^\d{1,10}$/.test(k)) continue;
        const arr = Array.isArray(j.mine[k]) ? j.mine[k] : [];
        rolls[k] = arr.slice(0, 50).filter((q) => Array.isArray(q) && Array.isArray(q[0])).map((q) => [q[0].slice(0, 12).map(Number).filter((x) => Number.isInteger(x) && x > 0), String(q[1] || '').slice(0, 200), q[2] ? 1 : 0, String(q[3] || '').replace(/[^a-z,]/g, '').slice(0, 40), String(q[4] || '').slice(0, 80)]).filter((q) => q[0].length);
        if (!rolls[k].length) delete rolls[k];
      }
      l.rolls = rolls; mineCount(l); wlWrite(lists);
    } catch (er) {   }
  }
  return { ok: true, ls, at: j.at || 0 };
});
let TFD = null;
async function tfdefs() {
  const df = await defs(), m = await manifest(), v = m.version + '.f3';
  if (TFD && TFD.v === v) return TFD;
  const f = path.join(app.getPath('userData'), 'tfdefs.json'); await webBig();
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (o.v === v) return (TFD = o); } catch (e) {   }
  const P = m.jsonWorldComponentContentPaths.en;
  const get = async (k, f2) => { try { if (P[k]) await table(P[k], f2); } catch (e) {   } };
  const col = {}, sets = {};
  await get('DestinyCollectibleDefinition', (k, c) => { if (c.sourceString && c.itemHash) col[k] = { sourceString: c.sourceString, itemHash: c.itemHash }; });
  await get('DestinyEquipableItemSetDefinition', (k, x) => { sets[k] = { displayProperties: { name: (x.displayProperties || {}).name }, setItems: x.setItems }; });
  const wmap = {};
  for (const k in df.d) {
    const x = df.d[k]; if (!TF_WB.has(x.b) || (x.r !== 'Legendary' && x.r !== 'Exotic') || !x.n || !x.e || FD_DUMMY.has(+k)) continue;
    const key = x.n.toLowerCase() + '|' + x.b;
    const w = (wmap[key] = wmap[key] || { n: x.n, i: x.i, t: x.t, r: x.r, b: x.b, hs: [] });
    w.hs.push(+k); w.i = x.i;
  }
  const weapons = Object.values(wmap).map((w) => ({ ...w, hs: w.hs.slice(-8) })).sort((a, b) => a.n.localeCompare(b.n));
  const gmap = {};
  const add = (key, n, kind, h) => { const x = df.d[h]; if (!x || !TF_ARB.has(x.b) || (x.r !== 'Legendary' && x.r !== 'Exotic') || FD_DUMMY.has(+h)) return; const g = (gmap[key] = gmap[key] || { k: key, n, kind, hs: [] }); g.hs.push(h); };
  for (const k in col) {
    const c = col[k]; if (!c.sourceString || !c.itemHash) continue;
    let s = String(c.sourceString).split('\n')[0].replace(/^Source:\s*/i, '').replace(/["“”]/g, '').replace(/\.$/, '').trim();
    if (!s || /^(eververse|bright engrams|unlocked by|season pass|rewards pass|earned while|random perks|monument|open legendary|solstice|xûr|xur)/i.test(s) || s.length > 70) continue;
    add('src:' + s.toLowerCase(), s, 'Source', c.itemHash);
  }
  for (const k in sets) {
    const s = sets[k], n = s.displayProperties && s.displayProperties.name; if (!n) continue;
    (s.setItems || []).forEach((h) => add('set:' + k, n, 'Set', h));
  }
  const groups = Object.values(gmap).filter((g) => g.hs.length >= 3).map((g) => ({ ...g, hs: [...new Set(g.hs)] })).sort((a, b) => a.n.localeCompare(b.n));
  const emap = {};
  for (const k in df.d) {
    const x = df.d[k]; if (!TF_ARB.has(x.b) || x.r !== 'Exotic' || !x.n || /ornament/i.test(x.t || '') || FD_DUMMY.has(+k)) continue;
    const key = 'exo:' + x.n.toLowerCase() + '|' + (x.c == null ? 3 : x.c);
    const e = (emap[key] = emap[key] || { k: key, n: x.n, i: x.i, c: x.c == null ? 3 : x.c, b: x.b, hs: [] });
    e.hs.push(+k); e.i = x.i;
  }
  const exotics = Object.values(emap).map((e) => ({ ...e, hs: e.hs.slice(-40) })).sort((a, b) => a.n.localeCompare(b.n));
  const o = { v, weapons, groups, exotics };
  fs.writeFileSync(f, JSON.stringify(o)); return (TFD = o);
}
H('tf:lists', async () => { const o = await tfdefs(); return { weapons: o.weapons, groups: o.groups, exotics: o.exotics || [] }; });

H('tf:perks', async (e, v) => {
  const hs = ARR(OBJ(v).hs, 8).map(HASH), cols = [];
  for (const h of hs) {
    let d; try { d = await ent('DestinyInventoryItemDefinition', h); } catch (er) { continue; }
    const ents = (d.sockets && d.sockets.socketEntries) || [], cats = (d.sockets && d.sockets.socketCategories) || [];
    const cat = cats.find((c) => c.socketCategoryHash === 4241085061);
    const idx = cat ? cat.socketIndexes : ents.map((_, i) => i);
    let ci = 0;
    for (const i of idx) {
      const en = ents[i] || {}, sh = en.randomizedPlugSetHash || en.reusablePlugSetHash;
      if (!sh) continue;
      const list = await plugSet(sh); if (list.length < 2) continue;
      (cols[ci] = cols[ci] || { all: new Set() }); list.forEach((x) => cols[ci].all.add(x)); ci++;
    }
  }
  const all = new Set(); cols.forEach((c) => c.all.forEach((x) => all.add(x)));
  await plugInfo([...all]);
  const out = [];
  for (const c of cols) {
    const by = {};
    for (const h of c.all) {
      const p = ARTP[h]; if (!p || !p.n || p.n === 'Perk' || /^(empty|default)\b|reset|tracker/i.test(p.n)) continue;
      const base = p.n.replace(/^Enhanced\s+/i, '').toLowerCase();
      const g = (by[base] = by[base] || { n: p.n.replace(/^Enhanced\s+/i, ''), i: p.i, d: p.d, hs: [] });
      if (!/^Enhanced\s/i.test(p.n)) { g.i = p.i; g.d = p.d; }
      g.hs.push(h);
    }
    const opts = Object.values(by).map((g) => ({ n: g.n, i: g.i, d: (g.d || '').slice(0, 160), hs: g.hs.slice(0, 4) })).sort((a, b) => a.n.localeCompare(b.n));
    if (opts.length > 1) out.push(opts);
  }
  return out;
});

H('app:badge', (e, v) => {
  OBJ(v); const n = INT(v.n, 0, 99);
  if (!win || win.isDestroyed() || !win.setOverlayIcon) return false;
  if (!n) { win.setOverlayIcon(null, ''); return true; }
  const png = TXT(v.png, 20000);
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(png)) throw bad();
  win.setOverlayIcon(nativeImage.createFromDataURL(png), n + ' postmaster items');
  return true;
});

let CLAR = null;
async function clarity() {
  if (CLAR && Date.now() - CLAR.at < 12 * 3600 * 1000) return CLAR.d;
  const f = path.join(app.getPath('userData'), 'clarity2.json'); await webBig();
  try { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (Date.now() - o.at < 24 * 3600 * 1000) { CLAR = o; return o.d; } } catch (e) {   }
  try {
    const j = await readJson(await fetch('https://database-clarity.github.io/Live-Clarity-Database/descriptions/dim.json', { headers: { 'User-Agent': UA } }));
    const d = {};
    for (const k in j) {
      const en = j[k] && j[k].descriptions && j[k].descriptions.en; if (!Array.isArray(en)) continue;
      const lines = en.map((l) => (l.linesContent || []).map((c) => String(c.text || '')).join('')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
      if (lines) { d[k] = lines.slice(0, 1500); const nm = String((j[k] && j[k].name) || '').trim().toLowerCase(); if (nm && !d['n:' + nm]) d['n:' + nm] = d[k]; }
    }
    CLAR = { at: Date.now(), d }; fs.writeFileSync(f, JSON.stringify(CLAR)); return d;
  } catch (e) { if (CLAR) return CLAR.d; try { return JSON.parse(fs.readFileSync(f, 'utf8')).d; } catch (er) { return {}; } }
}
H('clarity:get', () => clarity());

};
