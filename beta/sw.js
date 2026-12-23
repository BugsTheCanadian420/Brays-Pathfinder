/* Pathfinder website: keeps the site's own files in the browser, so it opens faster and also without internet.
   web/build.js fills in the three values below and writes this next to index.html (not on the /dev/ copy, which needs a key).
   - The page itself is always asked for first, so a new version shows up right away. The saved page is only used when there
     is no internet, the site has a problem, or it does not answer within 5 seconds.
   - Scripts, styles and pictures are saved under their content's fingerprint: an update only downloads the files that changed.
   - Never touched: /beta/ and /dev/ from the regular site, sign-ins, share links, downloads, other sites (Bungie, music, the API).
   Nothing personal is kept here. */
'use strict';
const BUILD = "989a007e32", FILES = {"activity.js":"41ea0268b5571471","apple-touch-icon.png":"dfa3bd8fc332b3c9","beta.css":"95c1ee9e161b4958","boot.js":"a3f7eba7ce4365b6","builds.js":"d44ec8a2daf46ea4","clan.js":"a9b0032bce542bd2","d2.css":"d4bc3600dbf87670","devtabs.js":"999e528f29371204","extras.js":"0f02b7b9baec8a5d","features.js":"491f4b67b9c6c5c5","finder.js":"1d445337f28495ef","g/0.webp":"7676ec974f4ffa5d","g/1.webp":"04f503d702652375","g/10.webp":"f1a7d8a79040906f","g/100.webp":"f48bea1cc950a8a7","g/101.webp":"f34a77f426272ea9","g/102.webp":"2aae92b752ec0375","g/103.webp":"7d3b9555ecd072c6","g/104.webp":"fc4fdee343be52e7","g/105.webp":"9cf420ed39430532","g/106.webp":"716953255cbd4600","g/107.webp":"082b405884ce39a6","g/108.webp":"de6e8a3393aab1bc","g/109.webp":"7ac88a1d67396f3c","g/11.webp":"aaa168a8e7a114f8","g/110.webp":"08463ca928d1d65d","g/111.webp":"912bfda3dd17682b","g/112.webp":"bbad8b41ae111948","g/113.webp":"32f2e398be320f88","g/114.webp":"2d41886a6f0fc0a7","g/115.webp":"dc4c7a5e6960a9ee","g/116.webp":"b4ba06c583c87df3","g/117.webp":"035d1cda0931badf","g/118.webp":"3a11a7702c40e6f8","g/119.webp":"941cd664d9c89472","g/12.webp":"fab3af4dc6c1f897","g/120.webp":"590ce8381a5fd065","g/121.webp":"c579ed745f68ae5b","g/122.webp":"c188e99e59b81edf","g/123.webp":"d45dcc229a9f4e82","g/124.webp":"ffde8dcbe27b5ca3","g/125.webp":"09deb3ee77eea2ff","g/126.webp":"d6ed8c762e137caa","g/127.webp":"5e073312bc7fba28","g/128.webp":"da51795f6cb47b45","g/129.webp":"8ff40c506553b848","g/13.webp":"ee9ae10f1168daa2","g/130.webp":"28cbaa564a125a50","g/131.webp":"5f80ee950c8cad5f","g/132.webp":"f9528e53f0231c7b","g/133.webp":"10ad22f623d7f9fa","g/134.webp":"8d2d9fad7e84646d","g/135.webp":"e7edb31efbdbcd93","g/136.webp":"7c605ddfa1d0994e","g/137.webp":"84752340886f1c22","g/138.webp":"613f0cac71c00c05","g/139.webp":"b6db1edc86139be3","g/14.webp":"12f5eaa542876e41","g/140.webp":"51830d7760abc13e","g/141.webp":"c2b8dbe5de73b0c1","g/142.webp":"f8a9c0772809c72b","g/143.webp":"eeaedf5b20b4eb9c","g/144.webp":"ce268cc7ae9a967f","g/145.webp":"a1547c6cd0652ce9","g/146.webp":"9f6643a9af482ee5","g/147.webp":"3d9f9e4fde66d33f","g/148.webp":"d25a4f726c6285c1","g/149.webp":"a855262a5e6ed517","g/15.webp":"13d8fb9da2035df3","g/150.webp":"991a1747e768e375","g/151.webp":"8417b336176bc12a","g/152.webp":"81586f54dfe2e1e1","g/153.webp":"f5da3bc6dd590a4c","g/154.webp":"f31daf1cd61d4787","g/155.webp":"aee9c980c699645d","g/156.webp":"8387eb33c91c9ad1","g/157.webp":"94cb13356a11d0db","g/158.webp":"1c6d3c8437813993","g/159.webp":"039b9fec1d9595ae","g/16.webp":"e8e306d265b3e9c2","g/160.webp":"6640cd58d1f1af95","g/161.webp":"273d13913885bee0","g/162.webp":"53d83516971a0d1d","g/163.webp":"ef9cf2746fcbcdb9","g/164.webp":"3619e86108458b46","g/165.webp":"043ee57d7a15f929","g/166.webp":"04faec01fb46c94b","g/167.webp":"d3dc315592d3774b","g/168.webp":"ca043ecc2dc8ec48","g/169.webp":"31d6e68af7d865a4","g/17.webp":"6d520127eb712bc3","g/170.webp":"e692f3eb318d3157","g/171.webp":"e7c7575b583a1b91","g/172.webp":"d77a078f5d90f382","g/173.webp":"bf9fb44a4d660c86","g/174.webp":"682927f90fa1ec5f","g/175.webp":"35ec4f65328179e9","g/176.webp":"3f25f840ffb7bab5","g/177.webp":"0798b683c9d7970e","g/178.webp":"083a440d892e817b","g/179.webp":"cce602d0093cf979","g/18.webp":"da3a5bee9a2a125d","g/180.webp":"2b88069fd0c32047","g/181.webp":"b832d9533e56ba26","g/182.webp":"4a18fef975ad7a5e","g/183.webp":"62fa7558eca1b3b5","g/184.webp":"f0bb8a8e4bab91ce","g/185.webp":"08be85aa456ebf29","g/186.webp":"a7a8a3c4175c92c8","g/187.webp":"1b06efeaf700f445","g/188.webp":"266ac0493b457a63","g/189.webp":"f6c9e4f270147f81","g/19.webp":"48c420359de375db","g/190.webp":"3415b39249219d9d","g/191.webp":"a420e37bc79f609f","g/192.webp":"998ef2a85ad683a0","g/193.webp":"b8a0ed932d09ee88","g/194.webp":"e8cc8d007d0289ad","g/195.webp":"14c5c021f60d7d8a","g/196.webp":"6271157b7edfe052","g/197.webp":"d0433c6451d2e3bb","g/198.webp":"f0485a63d9e19110","g/199.webp":"98c2a283b79f9ee6","g/2.webp":"e1c6f6240435e9b0","g/20.webp":"55341416a34e568e","g/200.webp":"12e3515d4af326f9","g/201.webp":"013a344510ca305f","g/202.webp":"c536a5ad251a22fe","g/203.webp":"42791028f40a5d73","g/204.webp":"d0e88674c42b2ebc","g/205.webp":"9f06b0ee628660c0","g/206.webp":"058e7d72a6b0965a","g/207.webp":"12189b3bee8491fd","g/208.webp":"1f7a42ff5582b7b3","g/209.webp":"ec0c4f5ee9096efb","g/21.webp":"d09086e4cc70340d","g/210.webp":"38079cf690e8608c","g/211.webp":"d04248f87847752c","g/212.webp":"7e1743d7510e01c8","g/213.webp":"a5194e57c0b6919e","g/214.webp":"a4918811002a8faf","g/215.webp":"1464f0c52304b333","g/216.webp":"4f9098a620851e46","g/217.webp":"76f3f68223c140f4","g/218.webp":"9cb65c0825d2d085","g/219.webp":"8483e35bfd977224","g/22.webp":"1bff82ca085f28d3","g/220.webp":"f953fbe678aedd29","g/221.webp":"6ec4e9df0ebb8ca9","g/222.webp":"b8ed6411759d76e0","g/223.webp":"393106358d603fb8","g/224.webp":"4749603a8a05716e","g/225.webp":"0fbab114a040b456","g/226.webp":"7615009953a64804","g/227.webp":"695d9de8f20633cf","g/228.webp":"c757211e29de92b5","g/229.webp":"beb0d43dfcf2ece4","g/23.webp":"4d9093622320a548","g/230.webp":"bfb2525690a5fee4","g/24.webp":"674b28b98cdb9e00","g/25.webp":"9fb3c76884d04785","g/26.webp":"0f478eab49bf25d7","g/27.webp":"c72eb06394b8b199","g/28.webp":"90fe1c3fd5c33a61","g/29.webp":"ef474a7df225b33f","g/3.webp":"3fa028e20472fa3f","g/30.webp":"25bdc063aebdf902","g/31.webp":"b9352d83f10ceb3d","g/32.webp":"c6841ef24d784969","g/33.webp":"bfd3f90b48d1ea0f","g/34.webp":"b935a66cb969e383","g/35.webp":"2e5868c38ae3795c","g/36.webp":"bbd26c456ce58e3e","g/37.webp":"73ac876cb15686c1","g/38.webp":"74999af9343659f2","g/39.webp":"9ebac2a6989e8d90","g/4.webp":"70b4aaf39fb04a04","g/40.webp":"0b78571bccf1e380","g/41.webp":"4d0a805e423030e9","g/42.webp":"9c3aaa1c4e6c5fdc","g/43.webp":"37539cbed8939e27","g/44.webp":"55634e75749745a3","g/45.webp":"4b79d8c9361468b0","g/46.webp":"19d3a9118667d611","g/47.webp":"5d7e9620580d5e71","g/48.webp":"c025f95f3071816d","g/49.webp":"6ee4a14753f76cd4","g/5.webp":"f1e2046d590e5af6","g/50.webp":"237547023fe14ee6","g/51.webp":"3aafa1669bdae5b5","g/52.webp":"a531cd1487178b01","g/53.webp":"1bdde4bf2e4a196d","g/54.webp":"2de409f355db4a7c","g/55.webp":"da7f613efdbed33b","g/56.webp":"5e0cf5a177b5223f","g/57.webp":"fc4f34badc3615d7","g/58.webp":"ece39ed39dd03d45","g/59.webp":"84d33cb29ba35593","g/6.webp":"66f132092a7f4337","g/60.webp":"15409d000ca5c3d8","g/61.webp":"ba628d05ea414539","g/62.webp":"5c91f0937ca05414","g/63.webp":"c76c17f95fa2b10a","g/64.webp":"451b59204b757fd4","g/65.webp":"f7c338925e28600f","g/66.webp":"40cfa9be23bd1e51","g/67.webp":"22ca995f44d48e19","g/68.webp":"dab6997b8e72ebd9","g/69.webp":"bb200c2ae2a0fad2","g/7.webp":"86b8ac077af268f2","g/70.webp":"a6d9f1778ab07254","g/71.webp":"c983f886c338a1af","g/72.webp":"3cb7158e9a9b9c25","g/73.webp":"04ac93e881594de8","g/74.webp":"cd3a6882a8747d4e","g/75.webp":"191d7066844622f0","g/76.webp":"ef5b54422736c991","g/77.webp":"bf94fa76265b041a","g/78.webp":"4ff1993de31c7ba8","g/79.webp":"15771c0c03872e81","g/8.webp":"deef51a2b986765f","g/80.webp":"78832b6f7977feb6","g/81.webp":"b8062feed8542f1b","g/82.webp":"586430aea9147ac2","g/83.webp":"87e71e5154a083ec","g/84.webp":"3313341fb1a89f07","g/85.webp":"912b436960f43e0d","g/86.webp":"4b5edf8be726141c","g/87.webp":"a71f951bb8db2b8d","g/88.webp":"9244d77acb8041e9","g/89.webp":"46983bc37914692b","g/9.webp":"0ce7d77a7b28ff9c","g/90.webp":"76fee630bdc13597","g/91.webp":"00659153d594cdcc","g/92.webp":"bc1a297faf7db996","g/93.webp":"208af2ce8b367938","g/94.webp":"09b62f6f9ee53483","g/95.webp":"bf1027f1b2ad2c1f","g/96.webp":"471b73eb185507fd","g/97.webp":"5466f60cd1349101","g/98.webp":"32047c8a2a3be685","g/99.webp":"03b3f9247f21dbaf","g/wish-01.webp":"38ab3fc8bbc4d223","g/wish-02.webp":"d75bff68900b3fa3","g/wish-03.webp":"73a47ff08264c704","g/wish-04.webp":"f43f0464ccddb9f9","g/wish-05.webp":"d121ba8854a3c3ea","g/wish-06.webp":"e3f032bde105cbe1","g/wish-07.webp":"43ea85f6fdddcab8","g/wish-08.webp":"25f9201378109777","g/wish-09.webp":"df04289e62787b6d","g/wish-10.webp":"8b793c92a1cc5cff","g/wish-11.webp":"337625d2ec3305b3","g/wish-12.webp":"58696c3c2e053d2d","g/wish-13.webp":"9d44575fb4c85e2e","g/wish-14.webp":"ec5784faa7aeb8da","g/wish-15.webp":"509266eb2335342a","guides-data.js":"85e3ba50abcf22cf","guides.css":"d6fd67a102430916","guides.js":"73e6d134a80ea986","home.js":"9ef7aa09f9522370","hq.js":"017f1e221232e525","icon-192.png":"04b437891af90cc4","icon-512.png":"a403499824e58e5f","icon-maskable-512.png":"7ac8d1893583641b","inline-1.js":"ce4066008182f726","inline-2.js":"455196d14bda4383","inline-3.js":"7635a7a5a1eca66d","inline-4.js":"421dff0919f767c0","inline-5.js":"01843c1dc4282836","install.js":"27602919823ce5c8","landing-builds.jpg":"94e5c2c4ff44ee38","landing-finder.jpg":"94e95bbd069864d7","landing-raids.jpg":"7f3b9bfb2c282212","landing-shot.jpg":"58a5d886ecdff8d0","lang/es-game.js":"4f384cdbd277feb6","lang/es.js":"ccea41febb816ea3","lang/fr-game.js":"1572d0e16cad05b2","lang/fr.js":"0366c8bdfe5993cb","lang.js":"0fc25688a0ca8097","layout.js":"be9361f114f9691c","lists.js":"9f3972e81d0caf86","loader-core.png":"7df7d6cc95f43067","loader-ring.png":"c18743a1cde0e098","loadouts.js":"376352e830b3623f","logo-s.png":"173525659f30c6a6","logo.png":"0bf3913fc34da4cb","main-web.js":"bf2518c7046c018e","manifest.webmanifest":"e4f102336efe72a2","mini-preload.js":"0cd3cc47d8e0b223","mobile.js":"9872986eedd7dd3e","news.js":"e313518db43059b3","notes.js":"0f5fdf12eaa77916","pako.min.js":"593339064ba05aee","polish.js":"82fcd1d0bb9eeb39","preload-web.js":"46567e52ad91d819","shell.js":"78752fbb0f976681","shims.js":"d5653ff7313766cc","stream.js":"f684c46b2af0280a","sync.js":"8c83c5e87b83bef5","targets.js":"6b6832ca28f0fc15","themes/aurora-grove.jpg":"8da2cc8bd6e08044","themes/aurora-grove_t.jpg":"7f76fc18162e6c6f","themes/blossom-tower.jpg":"31315bbf0a0e2c9a","themes/blossom-tower_t.jpg":"691165e4beda7bbc","themes/cosmodrome-wall.jpg":"d46957d58c66b173","themes/cosmodrome-wall_t.jpg":"e8aa8c8dfb2c48e0","themes/crimson-spire.jpg":"19ddfb0637620f01","themes/crimson-spire_t.jpg":"018c2cb4af094a59","themes/cube-mist.jpg":"cea452fb1486e6b1","themes/cube-mist_t.jpg":"ec95a845cda0c662","themes/emerald-lake.jpg":"2e8802d3eb75771d","themes/emerald-lake_t.jpg":"5bb50bceb38d57c3","themes/europa-frost.jpg":"e004f7880eae934d","themes/europa-frost_t.jpg":"8e35c13a179df134","themes/europa-pyramid.jpg":"578e8fbd0bcc3207","themes/europa-pyramid_t.jpg":"43e18c96e29ca95b","themes/frozen-array.jpg":"15aa84c73dc288e9","themes/frozen-array_t.jpg":"e7349910fb753e17","themes/galaxy-drift.jpg":"27c52e16b41aad2b","themes/galaxy-drift_t.jpg":"99b8ffb096067b40","themes/galaxy-pillars.jpg":"8fa92cee8fe1fded","themes/galaxy-pillars_t.jpg":"8835a078995934bc","themes/galaxy-pools.jpg":"2665e4ed66dfe442","themes/galaxy-pools_t.jpg":"6837fc2fedfae2a2","themes/hanging-gardens.jpg":"683aef1d5c764d2e","themes/hanging-gardens_t.jpg":"20fcf5a574c01ac1","themes/jupiter-rise.jpg":"56419df08e6a76df","themes/jupiter-rise_t.jpg":"e274f21087369beb","themes/lantern-gate.jpg":"ba91c48b92cc5736","themes/lantern-gate_t.jpg":"5180d50a1d258791","themes/memorial-garden.jpg":"837271982afa7943","themes/memorial-garden_t.jpg":"5549b30b53424c11","themes/open-valley.jpg":"4de0bbf8ee9be53e","themes/open-valley_t.jpg":"642a2f0e3d8724ef","themes/rust-yard.jpg":"d29325ca7d2bf520","themes/rust-yard_t.jpg":"e8ec94e2b3cd1a45","themes/shrouded-statue.jpg":"8310af4ff69b8f15","themes/shrouded-statue_t.jpg":"486eeeb036b715a7","themes/style-bray.jpg":"626a98edcefb1861","themes/style-custom.jpg":"4d4c3b1fe5a7e084","themes/style-manta.jpg":"0acc06950c1a126b","themes/style-orbit.jpg":"62396b9becd9c5aa","themes/throne-marsh.jpg":"1943eba78d9f1051","themes/throne-marsh_t.jpg":"cf93954fbd4627bb","themes/tower-sunrise.jpg":"b5eb6ce1bdbc0b75","themes/tower-sunrise_t.jpg":"47d6331efabd0773","themes/traveler.jpg":"edb24cd7321ea81b","themes/traveler_t.jpg":"f3910f61ff409cde","themes/vortex.jpg":"189c406358bd4903","themes/vortex_t.jpg":"6f4ee4807f26b183","topo.svg":"5af95b0f98092871","vault.js":"6b3d9731cdc33867","web.css":"607e94608db7b29b"}, FIRST = ["manifest.webmanifest","logo.png","logo-s.png","loader-ring.png","loader-core.png","icon-192.png","boot.js","beta.css","guides.css","web.css","inline-1.js","shims.js","pako.min.js","preload-web.js","main-web.js","inline-2.js","mobile.js","inline-3.js","install.js","inline-4.js","inline-5.js","shell.js","lang.js","sync.js","vault.js","features.js","news.js","stream.js","extras.js","activity.js","clan.js","finder.js","notes.js","targets.js","loadouts.js","builds.js","home.js","devtabs.js","layout.js","lists.js","polish.js","hq.js","guides-data.js","guides.js"]; // this build, { file: fingerprint }, the files needed to open
const SCOPE = new URL('./', self.location).href, STORE = 'pf-site:' + new URL(SCOPE).pathname, FONTS = 'pf-fonts';
const keyOf = (f) => SCOPE + f + '?h=' + FILES[f], PAGE = SCOPE + '?page=' + BUILD, CONFIG = SCOPE + '?config';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The fingerprint skips line-end bytes (13): publishing may change those.
async function print(buf) {
  const h = await crypto.subtle.digest('SHA-256', new Uint8Array(buf).filter((b) => b !== 13));
  return [...new Uint8Array(h)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Gets one file and keeps it only when it really is this build's copy (while a new version spreads, an old one can answer).
async function save(c, f, res) {
  const buf = await res.clone().arrayBuffer();
  if ((await print(buf)) !== FILES[f]) return false;
  await c.put(keyOf(f), new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream' } }));
  return true;
}
async function install() {
  const c = await caches.open(STORE);
  const page = await fetch(SCOPE, { cache: 'no-store' }), html = await page.text();
  if (!page.ok || !html.includes('content="' + BUILD + '"')) throw new Error('another version is still being published'); // the browser tries again on a later visit
  for (let i = 0; i < FIRST.length; i += 6) {
    await Promise.all(FIRST.slice(i, i + 6).map(async (f) => {
      if (await c.match(keyOf(f))) return; // same as in the last version
      const code = /\.(js|css)$/.test(f), r = await fetch(SCOPE + f + (code ? '?v=' + "0.3.71-beta.6" + '&b=' + FILES[f] : ''));
      if (!r.ok || !(await save(c, f, r))) throw new Error('could not save ' + f);
    }));
  }
  if (!(await c.keys(PAGE)).length) await c.put(PAGE, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  await self.skipWaiting();
}
async function activate() {
  const c = await caches.open(STORE), keep = new Set([PAGE, CONFIG, ...Object.keys(FILES).map(keyOf)]);
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
}
self.addEventListener('install', (e) => e.waitUntil(install()));
self.addEventListener('activate', (e) => e.waitUntil(activate()));

// Ask the site first; use the saved copy when it can't be reached, has a problem, or takes too long.
async function siteFirst(e, key, ms, keep) {
  const c = await caches.open(STORE);
  if (!(await c.keys(key)).length) return fetch(e.request).then(async (r) => { if (keep && r.ok) await c.put(key, r.clone()).catch(() => {}); return r; });
  const stop = new AbortController(); // a request that never ends would hold up the next one for the same address
  const old = async () => (await c.match(key)) || Response.error();
  const net = fetch(e.request, { signal: stop.signal }).then(async (r) => { if (keep && r.ok) await c.put(key, r.clone()).catch(() => {}); return r; });
  const r = await Promise.race([net.catch(() => null), wait(ms)]);
  if (r && r.status < 500) return r;
  stop.abort(); return old();
}
async function fileOf(e, f) {
  const c = await caches.open(STORE), hit = await c.match(keyOf(f));
  if (hit) return hit;
  const r = await fetch(e.request);
  if (r.ok) e.waitUntil(save(c, f, r.clone()).catch(() => {})); // full storage: it just isn't kept
  return r;
}
async function font(e, css) {
  const c = await caches.open(FONTS), hit = await c.match(e.request.url);
  const get = () => fetch(e.request.url, { mode: 'cors', credentials: 'omit' }).then(async (r) => {
    if (r.ok) { await c.put(e.request.url, r.clone()).catch(() => {}); const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - 120))) await c.delete(k); }
    return r;
  });
  if (!hit) return get().catch(() => fetch(e.request));
  if (css) e.waitUntil(get().catch(() => {})); // the list of fonts can change; a font file never does
  return hit;
}
self.addEventListener('fetch', (e) => {
  const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return;
  const u = new URL(q.url);
  if (u.origin === 'https://fonts.googleapis.com') { e.respondWith(font(e, true)); return; }
  if (u.origin === 'https://fonts.gstatic.com') { e.respondWith(font(e, false)); return; }
  if (!u.href.startsWith(SCOPE)) return;
  const f = u.href.slice(SCOPE.length).split(/[?#]/)[0];
  if (q.mode === 'navigate') {
    if (f && f !== 'index.html') return;
    if (u.searchParams.has('code') || u.searchParams.has('error')) return; // back from Bungie's sign-in
    e.respondWith(siteFirst(e, PAGE, 5000, false)); return;
  }
  if (f === 'web-config.json') { e.respondWith(siteFirst(e, CONFIG, 1500, true)); return; }
  if (!Object.prototype.hasOwnProperty.call(FILES, f)) return;
  if (/\.(js|css)$/.test(f) && u.searchParams.get('b') !== FILES[f]) return; // a page from another version asks for a file that changed
  e.respondWith(fileOf(e, f));
});
