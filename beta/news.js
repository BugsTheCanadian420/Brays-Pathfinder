(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {   } };
  const SITE = 'https://d2pathfinder.com';

  const ALL = [
    { id: 20, draft: true, date: 'Dec 2026', items: [
      'New Collections tab: every weapon, armor piece, ship, sparrow, ghost shell, emblem and badge in the game, with what you have, how far along you are in each section, search, and a Missing filter. Click anything to see where it comes from.',
      'Finder looks up armor too: search any piece to see its exotic perk, its 2-piece and 4-piece set bonuses and where it drops.',
      'Rotations: today\'s lost sectors (from d2lostsector.report) sit at the bottom, and clicking one shows its armor set bonuses, the pieces in the set, its rewards and modifiers.',
      'Featured dungeons and Pantheon show even when only another account on the same device has played this week.',
      'Clan: every member shows their full Bungie name with the number (Name#1234). Click a name to copy it for an in-game invite.',
      'Triumphs: Catalysts lists every exotic catalyst, owned or not, with what the weapon does with and without it, and search works inside that tab. Click an exotic under Exotics to see what it does.',
      'Finder and Wish list maker show weapon stats with the perks you pick, like crafting a weapon.',
      'The team can put a short note at the top of a single tab (for example how God rolls gets its data).',
      'God rolls, Builds and Finder use the full width of big screens.',
      'Website on phones: signing in and your accounts show straight away instead of waiting for the saved item data to load.',
      'Stream overlay for streamers: Settings > Stream overlay makes a link you add to OBS (or Streamlabs) as a Browser Source. It shows your subclass, weapons and their perks, exotic armor and what you are playing, over your stream with a see-through background, and updates by itself within about 20 seconds (a swapped weapon lights up). Pick a character or let it follow whoever you are playing, and choose Bar, Column or Icons. Pathfinder doesn\'t need to be open while you stream.',
      'Loadout Optimizer: drag the bar next to each stat to set its minimum and maximum.',
      'Loadout Optimizer: pick Build for PvE or PvP to set a recommended stat order, minimums and caps, with a short reason for each stat. Change anything to make it your own.',
      'Wish list maker saves every roll at once, so adding a roll on a phone no longer leaves a blank page or loses the roll.',
      'Finder shows only the current version of each weapon, with every perk it can roll today (The Slammer showed an old copy with one fixed perk per column), and fixes item data that had saved only the fixed perks.',
      'Finder and Wish list maker keep up with fast typing (letters no longer go missing), and the Finder weapon pop-up scrolls smoothly on phones and stays in place when you tap a perk.',
      'Finder How to get reads Bungie\'s attunement lists and activity loot tables, so it says where each weapon drops today (and how to attune for a much higher drop chance), and it picks the newest reissue of a weapon by its real release (Eyasluna showed an old copy).',
      'The Pathfinder Classic style is gone. If you used it, you are moved to Custom with your colours kept.',
      'Create build: make a build in the Builds tab with any weapon or armor in the game, even gear you do not own yet, then share it.',
      'Every build has its own page with the loadout picture, plus how to play it and its strengths and weaknesses when the person who shared it adds them. Owners can edit the name, tags, notes, strengths and weaknesses.',
      'Refreshing keeps you on the page you were on, including an open build.',
      'Builds: a new tab of builds shared by the community. Filter by class, subclass and what a build is good for (raids, Grandmasters, PvP and more), sort by popular, newest, most liked or most imported, and import one straight into your loadouts. Like or dislike builds with a Pathfinder account; builds people like and import rise to the top.',
      'Share to Builds: in Loadouts, a loadout\'s Share menu can now post it to the Builds tab with a name, tags and notes on how to play it (needs a Pathfinder account). Delete your own builds from the Builds tab at any time.',
      'Finder searches weapon frames: type a frame (for example Lightweight, Aggressive or Rapid-Fire) to see every weapon with it, or add a weapon type to narrow it down (lightweight hand cannon).',
      'A new look for God rolls: big filter tiles for God rolls, S rated, Keepers, Not keepers and Not rated yet, search and sort, and a card for each weapon with its grade, main perks and which perks your wish list wants.',
      'The Helpful tab is now called Guides.',
      'Your account in the top right: your profile picture (add one in Settings > Accounts, then drag, zoom and turn it to fit the circle) and display name. Click it for Settings, Help & support, Get the app and Sign out. The gear button is gone, and the Beta switch sits next to your account.',
      'A lock by the accent colours in Settings > Appearance keeps your look as it is. Bray and Manta unlock their own styles to change anything about them, and locking sends the new look to everyone using that style.',
      'Hidden login names and passwords always show 12 dots, whatever their length.',
      'A headphones button next to Notes opens Help from any tab (turn it off in Settings > About & help). Help now comes before Problems there.',
      'Keyboard shortcuts can be switched off in Settings > Shortcuts. Quick notes open with Shift+N (Ctrl+Shift+N opens a private window in browsers).',
      'The Weapon pop-up option "God roll style" is now called Pathfinder Style, Settings sections are in a new order (Appearance comes second), and Keyboard shortcuts and Founder panel are now just Shortcuts and Founder.',
      'Help desk (team): an open request updates by itself every few seconds, shows who else on the team has it open and whether they are typing, and a reply you send after someone else already answered waits so you can read theirs first (Send anyway sends it).',
      'Phones: the weapon views (Finder and God rolls) start below the status bar so their X can always be reached, cover the tab bar, and close when you switch tabs. Signing in to Bungie from Pathfinder on the home screen no longer waits for ever: Get my accounts brings your Bungie accounts in from your Pathfinder account.',
      'Finder: How to get says what to do, not just where (finish the raid or dungeon encounters, Master for Adept copies, the weekly Nightfall weapon, Trials Flawless and so on), lists what has to be done before an exotic quest opens (like finishing a campaign), and weapons that no longer drop are tagged on the card and in the weapon view.',
      'Loadout pictures have a QR code of the share link: point your phone camera at it to open the loadout in Pathfinder, or paste the picture into Import loadout on PC as before. On a phone\'s browser, the shared loadout has a Copy link button for pasting it into Pathfinder on your home screen. Older pictures still import.',
      'Sync across devices keeps each setting you change: changing one setting on one device no longer puts back your other settings from that device (like the weapon pop-up going back to Classic).',
      'Inventory: what you search for now shows up in its own results panel in the vault column, beside the Postmaster (click, drag or move them from there), while the rest of your inventory still fades what does not match. The vault counts move onto one line with the results count, the panel grows with the results and then scrolls, and an × clears the search. The magnifier button by the vault is gone; G still opens the God roll finder.',
      'Loadout pictures now import even after Discord or another app re-saves them: copy the picture in Discord and paste it into Import loadout (Ctrl+V or the Paste button). New pictures have a small black-and-white code in the bottom corner for this.',
      'The Hub is now Pathfinder Tools: every tab in one place with a line on what it does, live timers for the daily and weekly reset and Xûr, and a Join our Discord button. The outside sites it used to list are gone, since Pathfinder now does all of it itself.',
      'Tabs you hide in Settings > Appearance move into the Hub, so you can still open them (or put them back on the top bar) without going into Settings.',
      'About Pathfinder: who makes it and the people who helped, in Settings, About & help and on d2pathfinder.com.',
      'Loadouts: choose mods while you build or edit a loadout. Select mods picks from every mod that fits your armor (the same one more than once if you like) and puts each in a free socket when you apply it, or click one socket to pick exactly what goes there.',
      'DIM loadout links keep their armor mods now (before, a link that also had shaders or ornaments lost its mods).',
      'Loadout pictures can be imported: a picture made with Pathfinder carries its loadout, so choose or drop it in Import. Each picture also shows a short link for when an app re-saved it or someone took a screenshot. Sharing an in-game loadout now brings its mods, subclass and your artifact too.',
      'Drag the tabs along the top bar to put them in your own order (drop one on More to send it to the end).',
      'Settings uses more of a big screen, and still fits phones.',
      'Phones: a search button in the top bar opens a full-width search, text boxes no longer zoom the page in on iPhone, bigger buttons for fingers, and Notes, Home, the Optimizer, the Organizer, the loadout editor and the item pop-up all fit small screens properly.',
      'Help: when you are not signed in to a Pathfinder account, the help form offers to sign you in so the team knows who they are talking to.',
      'Checklist ticks itself: this week\'s and today\'s activities from the game get their own sections and tick on each character as you finish them, and Weekly Nightfall ticks itself too. Click any item to choose an in-game activity that ticks it.',
      'New Clan tab: your clan\'s banner, level and weekly clan XP, the full roster with ranks, who is online and what they are playing, power and when they joined, and how much clan XP each member earned this week.',
      'Clan admins can promote, demote, remove and ban members, hand over founder, approve or decline join requests, invite players by Bungie name, cancel invites, unban, and edit the clan\'s name, tag, motto, about text and who can join. Not in a clan? Search for one by name.',
      'Guides: five more exotic missions (Derealize, Heliostat, Fire and Ice, Dual Destiny and the Oblation missions), much fuller walkthroughs for Seraph\'s Shield, Starcrossed (with its hidden chests), Vox Obscura and Presage, and guide cards now show their pictures instead of plain colour.',
      'The top bar no longer moves when you switch tabs, and the search box is on every page: type in it from anywhere to search your Inventory.',
      'No more flash when the app opens: it goes straight to your start page instead of showing Inventory for a moment or fading the page in twice, and pages no longer shift sideways when a scrollbar appears.',
      'Loadouts: if your browser blocks copying a share link, Pathfinder now says so and selects the link for you to copy.',
      'Polish everywhere: clearer stats on phones (Crucible, Play time, Personal bests), a cleaner Xûr countdown, a tidier Checklist on phones, and the Checklist, Roll Tracker and Organizer on the same glass panels as the rest of the beta look.',
      'God rolls: clicking a weapon opens its own God roll view (in the same style as the cards) with every perk column, which perks your wish list wants and what is in now. Pick perks or press Pick my wish list perks, then Apply. Tag, move, equip and lock from the same view.',
      'Changing perks now checks with Bungie: Pathfinder only shows the new perk once Bungie confirms it, and tells you if the change did not go through (perk changes only work in orbit, a social space or offline). The God roll card updates straight away too.',
      'Stricter God rolls: a weapon is only a god roll when the perk in every column right now (barrel, magazine, both traits; rail and bolts on combat bows; the origin trait when it matters) is the top pick from a best-perk-per-column list for an S tier weapon (Aegis), or from a roll its curator tags as a god roll. S tier weapons that are not there yet go in the new S rated group (search is:srated), and the God roll view says which columns miss the top perk and whether Apply can fix it.',
      'New option in Settings > Appearance: Weapon pop-up in Inventory. Pick Pathfinder Style and clicking a weapon in your inventory opens the God roll view (every perk column, wish list picks, Apply, tag, move, equip). Its Classic details button still opens the full pop-up, and armour keeps the classic one.',
      'Pathfinder account: a Bungie account you add on the website now also works in the PC app and the other way round (no second sign-in), and your Pathfinder account syncs every time Pathfinder opens or you come back to it, so new accounts show up on your other devices straight away.',
      'New Finder tab (like destiny.report): search any weapon in the game to see every perk it can roll today, column by column (perks that no longer drop are left out), or search a perk to see every weapon that can roll it and in which column. Filter by weapon type, see which ones you own, and jump to your copies or the Wish list maker.',
      'God rolls: every God roll and S rated weapon now says whether it is a PvE or PvP roll, and a new All / PvE / PvP switch at the top shows only the ones you are hunting for (Aegis lists count as PvE; other lists go by their pve/pvp tags).',
      'Five new background pictures in Settings > Appearance: Shrouded Statue, Frozen Array, Europa Pyramid, Tower Sunrise and Open Valley.',
      'Pathfinder accounts now work like Steam: a display name everyone sees and a private login name you sign in with. Click your name at the top for Account settings, where you can change your display name, login name and password. Your login name stays hidden as dots unless you press the eye (handy on stream).',
      'Forgot your password? The Accounts page now sends you to the Help Desk, where the team can reset it for you.',
    ] },
    { id: 19, date: 'Nov 2026', items: [
      'When Bungie is down, the vault you loaded last stays on screen (read-only) with a line saying when it is from, and Pathfinder tries again every 2 minutes. A bar under the tabs shows Bungie\'s maintenance timeline in your own time.',
      'Help: ask a question, report a bug or suggest an idea in Settings, About & help. The team answers right there; open conversations update by themselves.',
      'A notification when the team answers your help request (PC app, and the website while it is open).',
      'Optimizer: stat mods can be +5 or +10, and when no set reaches every minimum you get the closest ones, with how far short each stat is.',
      'A short tour for new players, and this list can now be switched off (Settings, About & help).',
      'The status page shows Bungie\'s maintenance timeline. Announcements from the Pathfinder team show at the top of the app.',
    ] },
    { id: 18, date: 'Nov 2026', items: [
      'Beta interface style, second pass: rounded glass panels with depth, modern lettering, the current tab as a soft pill, and gentle accent light over the contour map.',
      'A beta copy of the website can now be published at d2pathfinder.com/beta to try changes before everyone gets them. When one is up, Settings, About and help shows "Try the beta".',
    ] },
    { id: 17, date: 'Nov 2026', items: [
      'More small animations: buttons give a little when pressed, cards rise slightly under the pointer, item tiles brighten, windows like the god roll finder and What\'s new settle into place, menus fade in, and the progress bars on Home fill up. Settings, Appearance, Animations: Off, Subtle or Full.',
      'Fixed: a dragged item trailed slightly behind the pointer. It follows exactly again.',
    ] },
    { id: 16, date: 'Nov 2026', items: [
      'Pop-ups fit and sit in the right place at any Interface scale, window size and position: the item pop-up opens next to its item, stays below the top bar and above the phone tab bar, and shrinks to fit a small window instead of running off the edge.',
      'Menus and info boxes (right-click menu, search suggestions, mod info, equip picker) are always kept inside the window.',
      'Interface scale above 100% no longer makes a page wider than the window. Phones and tablets used to shrink the whole page to compensate, so everything came out smaller; now the page is shown as large as fits.',
    ] },
    { id: 15, date: 'Nov 2026', items: [
      'Postmaster: send an item straight to the vault or to another character, from its pop-up, the right-click menu or by dragging it. Pathfinder pulls it out first (making room in that slot if it is full) and then moves it on, like DIM.',
      'New drops over the game (PC app): a small card in the bottom-right corner for a few seconds while the game is in front, in windowed or borderless mode. Switch it off in Settings, Wish lists.',
      'Status page: d2pathfinder.com/status shows whether Pathfinder, its sign-in service and Bungie\'s API are working (About and help, Status).',
    ] },
    { id: 14, date: 'Nov 2026', items: [
      'Beta interface style is now Pathfinder\'s own look, "Trail map": a contour-map background, a route line with a diamond waypoint on the tab you are on and on every section heading, and road-sign lettering. Settings, Appearance, Interface style, Beta.',
      'Loadouts: on the Equipped card, click a subclass ability, aspect or fragment to see the options and equip another one right there.',
      'Keyboard shortcuts you can change (Settings, Keyboard shortcuts). New ones: H, I, O and A switch tabs, G opens the god roll finder.',
      'Rotations: the page reloads by itself when a reset happens, and last week\'s featured raid or dungeon can no longer linger after the weekly reset.',
      'Fixed: an armor stat that tuning takes to -5 showed as 0 in the item pop-up, which made the total 5 too high.',
    ] },
    { id: 13, date: 'Nov 2026', items: [
      'God roll finder (thumbs-up button above the vault): every legendary weapon graded with your wish lists. S = god roll, A = keeper, C/D = safe to dismantle, ? = not rated yet.',
      'Weapons that no wish list mentions get a small ? instead of nothing, so a blank tile always means "not a keeper". Search is:unrated, is:godroll, is:keeper or is:notkeeper.',
      'New drop alerts: while you are in the game, Pathfinder checks every 10 seconds and pops up each new weapon as God roll, Keeper, Not a keeper or Not yet rated. Bungie\'s API only, like DIM.',
      'Collect Postmaster now makes room like DIM (moves your least wanted gear in that slot to the vault first) and pulls engrams too. Phones now show the status line above the tab bar.',
      'Subclass pop-up laid out like DIM: super, abilities, aspects and fragments. Click one to see the options, click an option to equip it.',
      'Arc, Solar and Void marks on item tiles are in their element colors. A refreshed Hub, activity-colored glows and new Settings: animations, activity pictures, glow strength and the tab the app opens on.',
    ] },
    { id: 12, date: 'Nov 2026', items: [
      'Wish lists now pick the same roll as DIM (the first roll in your lists that fits), so the thumbs, the note and Preview Wishlist Perks match DIM.',
      'Item pop-up: weapon perks in DIM\'s order (traits at the top, barrel at the bottom), only real perks in the list, and mods and cosmetics in one row at the bottom. Tier 5 armor shows its tuning (+5 / -5), including a stat that goes to -5.',
      'Loadouts: click an item to open its pop-up, or an ability, mod or artifact perk to see what it does.',
      'Loadout picture: all six stats for every armor piece in the game\'s order, with the tuning marked; the subclass in the game\'s order.',
      'Settings: two columns, faster, Tabs inside Display, My wish list inside Wish lists, Updates and help@d2pathfinder.com in About & help.',
      'Moves made in the game or in DIM show up as soon as Bungie has them (they could stay hidden for minutes). No more flash of the plain page when it loads.',
    ] },
    { id: 11, date: 'Nov 2026', items: [
      'Sharing Equipped (link, picture or code) now includes your armor mods, subclass setup and artifact, like a saved loadout.',
      'Fragments in slots your aspects do not open (greyed out in game) no longer show up in loadouts, pictures or shares. Older saved loadouts are cleaned up automatically.',
      'The loadout picture has a card for each armor piece: its archetype (Paragon, Brawler…), tier, set, its own stats and its mods, plus a bigger stats panel and larger perk icons.',
    ] },
    { id: 10, date: 'Nov 2026', items: [
      'Website: on a phone, Pathfinder offers to install itself to your home screen so it opens full-screen like an app.',
      'Website on a Windows PC: a Get the app button downloads the newest PC app from d2pathfinder.com/download.',
    ] },
    { id: 9, date: 'Nov 2026', items: [
      'Share links show a preview card in Discord and other apps: the loadout picture, its name and a summary of the gear.',
      'Vault cleanup (the bin button in Inventory) replaces the junk finder: tabs for trash rolls and duplicates, low armor stats, low power and tagged junk, with checkboxes and bulk Tag junk, Move to vault and Keep.',
      'About & help in Settings: this list, a log of problems you can copy into a bug report, and the privacy page.',
      'Windows: the taskbar right-click menu gets the new Pathfinder icon (it can take a restart of the app to show).',
    ] },
    { id: 8, date: 'Nov 2026', items: [
      'Equipped weapons and armor can be dragged to another character or the vault: something else is equipped in their place first, like DIM.',
      'Moves stay correct while Bungie catches up, even after a restart.',
      'The loadout picture gives every subclass icon a background in your element colour.',
    ] },
    { id: 7, date: 'Nov 2026', items: [
      'Wish lists sync between the PC app and the website (links, pasted lists and My wish list).',
      'The website no longer crashes on phones while it downloads item data.',
      'The item popup fits phone screens.',
    ] },
    { id: 6, date: 'Nov 2026', items: [
      'Settings are laid out in balanced columns, and Appearance is split into Appearance and Display.',
      'Removed: the pinned quests strip, the This Week tab and App open for.',
      'Crucible play time counts your matches even when Bungie\'s summary is empty.',
    ] },
  ];
  const CHANGES = ALL.filter((c) => !c.draft);
  const LATEST = CHANGES[0].id;

  const LOGK = 'gt_errlog', MAXLOG = 60;
  function log(msg, where) {
    const m = String((msg && (msg.message || msg)) || '').replace(/\s+/g, ' ').trim().slice(0, 400); if (!m) return;
    const L = lsGet(LOGK, []), last = L[L.length - 1];
    if (last && last.m === m) { last.n = (last.n || 1) + 1; last.t = Date.now(); } else L.push({ t: Date.now(), m, w: String(where || '').slice(0, 40) });
    while (L.length > MAXLOG) L.shift();
    lsSet(LOGK, L);
    const c = document.getElementById('gtab'); if (c && document.getElementById('settings') && document.getElementById('settings').classList.contains('on')) drawCard();
  }
  window.__gtLog = log;
  window.addEventListener('error', (e) => { if (e && /ResizeObserver loop/i.test(e.message || '')) return;   if (e && (e.message || e.error)) log((e.error && e.error.message) || e.message, (e.filename || '').split('/').pop() + (e.lineno ? ':' + e.lineno : '')); });
  window.addEventListener('unhandledrejection', (e) => { const r = e && e.reason; log((r && r.message) || r || 'Unknown error', 'promise'); });

  let VER = window.__GT_VER__ || '', UPD = {};
  const BETA_APP_URL = 'https://github.com/BugsTheCanadian420/Brays-Pathfinder/releases/tag/beta';
  const betaAppBtn = () => (!isWeb() && !/-beta/i.test(VER) && (document.documentElement.hasAttribute('data-gttester') || document.documentElement.hasAttribute('data-gtdev')) ? '<button class="g" data-ab="betaapp" title="Pathfinder Beta: the next version early, as its own app next to this one. It copies your settings the first time.">Get the beta app</button> ' : '');
  const isWeb = () => !!window.__GT_WEB__ || document.documentElement.classList.contains('gtweb');
  const HELP = 'help@d2pathfinder.com';
  if (window.gt && window.gt.updInfo) {
    window.gt.updInfo().then((u) => { UPD = { ...UPD, ...(u || {}) }; if (!VER) VER = (u && u.current) || ''; drawCard(); }).catch(() => {});
    if (window.gt.onUpdate && !isWeb()) window.gt.onUpdate((u) => { UPD = { ...UPD, ...(u || {}) }; const c = document.getElementById('gtab'); if (c) drawCard(); });
  }
  function updLine() {
    if (isWeb()) return 'This is the website: it is always the newest version when you open or reload it.';
    if (!UPD.canUpdate) return 'Updates work in the installed app.';
    return { idle: 'Up to date.', current: 'You have the newest version.', checking: 'Checking for updates…', downloading: 'Downloading the update ' + (UPD.pct || 0) + '%...', ready: 'Update ready. Restart to install it.', error: 'Could not check: ' + (UPD.error || 'unknown error') }[UPD.state] || 'Up to date.';
  }
  function report() {
    const L = lsGet(LOGK, []);
    const lines = ['Pathfinder ' + (VER || '?') + ' (' + (isWeb() ? 'website' : 'PC app') + ')', navigator.userAgent, 'Screen ' + innerWidth + 'x' + innerHeight + ' @' + (window.devicePixelRatio || 1), ''];
    if (!L.length) lines.push('No problems logged.');
    L.slice(-30).forEach((x) => lines.push(new Date(x.t).toISOString().replace('T', ' ').slice(0, 19) + '  ' + x.m + (x.n > 1 ? '  (x' + x.n + ')' : '') + (x.w ? '  [' + x.w + ']' : '')));
    return lines.join('\n');
  }
  async function copyText(t) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(t); return true; } } catch (e) {   }
    try { if (window.gt && window.gt.writeClipboard) { await window.gt.writeClipboard(t); return true; } } catch (e) {   }
    return false;
  }
  const openLink = (u) => { try { window.open(u, '_blank', 'noopener'); } catch (e) {   } };

  function showNews(all) {
    let m = document.getElementById('gtnews'); if (m) m.remove();
    const seen = +lsGet('gt_news_seen', 0) || 0;
    const list = all ? CHANGES : CHANGES.filter((c) => c.id > seen).slice(0, 3);
    if (!list.length) return;
    m = document.createElement('div'); m.id = 'gtnews';
    m.innerHTML = `<div class="gtn" role="dialog" aria-label="What's new"><div class="gtnh"><b>What's new in Pathfinder</b><button class="g" data-nw="x" title="Close">&#10005;</button></div>
${list.map((c) => `<div class="gtnv"><small>${esc(c.date)}</small><ul>${c.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}
<p class="gtnb"><button class="b" data-nw="ok">Got it</button>${all ? '' : ' <button class="g" data-nw="all">Older changes</button>'}</p></div>`;
    m.onclick = (e) => {
      const b = e.target.closest('[data-nw]');
      if (e.target === m || (b && (b.dataset.nw === 'x' || b.dataset.nw === 'ok'))) { lsSet('gt_news_seen', LATEST); m.remove(); if (document.getElementById('gtab')) drawCard(); return; }
      if (b && b.dataset.nw === 'all') { lsSet('gt_news_seen', LATEST); showNews(true); }
    };
    document.body.appendChild(m);
  }
  const auto = () => lsGet('gt_news_auto', true) !== false;
  setTimeout(() => {
    const seen = lsGet('gt_news_seen', null);
    if (seen == null) { lsSet('gt_news_seen', LATEST); return; }
    if (auto() && (+lsGet('gt_news_seen', 0) || 0) < LATEST && !/Welcome to Pathfinder/.test((document.getElementById('vault') || {}).textContent || '')) showNews(false);
  }, 2500);


  const TABS = {
    home: ['Home', 'Resets, goals and your season at a glance, with cards you can pin.'],
    vault: ['Inventory', 'Your characters and vault: move, equip, tag and search your gear.'],
    loadouts: ['Loadouts', 'Save sets of gear and equip a whole set in one go.'],
    builds: ['Builds', 'Community builds you can browse, vote on and import.'],
    triumphs: ['Triumphs', 'Records, seals and titles, and what is left for each.'],
    collections: ['Collections', 'Every weapon, armor piece, ship and emblem you have collected.'],
    activity: ['Activity', 'What you have played lately.'],
    report: ['Report', 'Anyone\'s raids and dungeons, Crucible and Trials, by Bungie name.'],
    targets: ['Shopping', 'Lists of the weapon rolls, exotics and armor stats you are after.'],
    clan: ['Clan', 'Your clan\'s roster, ranks, who is online, clan XP and admin tools.'],
    guides: ['Guides', 'How-to guides for activities.'],
    hub: ['Hub', 'Light.gg, DIM and other Destiny sites inside Pathfinder. Any tab you hide waits for you here too.'],
    check: ['Checklist', 'Your weekly and daily to-do list.'],
    notes: ['Notes', 'Your own notes, kept with your account.'],
    organizer: ['Organizer', 'Sort and compare every weapon and armor piece you own.'],
    optimizer: ['Optimizer', 'Find the best armor for a build.'],
    godrolls: ['God rolls', 'Your weapons graded with your wish lists. A thumbs up means keep it.'],
    finder: ['Finder', 'Every perk a weapon can roll, every weapon that can roll a perk, and where to get it.'],
    wishmaker: ['Wish list maker', 'Make wish list rolls for any weapon.'],
  };
  const SETS = [
    ['Accounts', 'Your Bungie accounts and alts, switching between them, and sync across devices.'],
    ['Appearance', 'Start tab, interface style, colour, accent, background picture, animations, glow, weapon pop-up and which tabs show.'],
    ['Item display', 'Interface scale, item size, power level, ornaments and perk insights.'],
    ['Inventory display', 'How characters and the vault are laid out, sorted and spaced, and the postmaster.'],
    ['Wish lists', 'Ready-made lists, your own rolls, marks for unrated weapons and new drop alerts.'],
    ['Farming', 'Farming mode (moves spare gear to the vault every 20 seconds) and the postmaster warning.'],
    ['Reminders', 'Alerts for the weekly reset, Xûr and the daily reset.'],
    ['Shortcuts', 'Keyboard shortcuts. Click one to change its key.'],
    ['Stream overlay', 'Your subclass, weapons, perks and exotic on stream, updated live.'],
    ['Backup', 'Save loadouts, tags, notes, settings and wish list rolls to a file and restore them anywhere.'],
    ['About & help', 'Version and updates, this tour, What\'s new, the beta, status and the problem log.'],
  ];
  const vis = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const one = (...qs) => () => { for (const q of qs) { const el = [...document.querySelectorAll(q)].find(vis); if (el) return [el]; } return []; };
  const all = (q) => () => [...document.querySelectorAll(q)].filter(vis);
  const byText = (q, re) => () => { const el = [...document.querySelectorAll(q)].find((x) => vis(x) && re.test(x.textContent || '')); return el ? [el] : []; };
  const tabList = (ids) => ids.filter((id) => document.querySelector(`#nav button[data-t="${id}"]`) && TABS[id]);
  const STOPS = [
    { c: 'Welcome', t: 'Welcome to Pathfinder', b: 'A quick look around: your tabs, your gear, the tools and where every setting lives. It takes about two minutes. Use Next and Back, or the arrow keys. Esc ends it, and you can take it again any time from Settings > About &amp; help.' },
    { c: 'Getting around', t: 'Your tabs', q: one('#gtmore', '#gtw-tabs', '#nav'), b: 'Every tab starts here. On a wide window the main tabs sit on the bar and the rest are under More. On a narrower window, click the tab name for the whole list, and on a phone the tabs run along the bottom of the screen. Drag a tab to move it, and hide the ones you don\'t use in Settings > Appearance > Tabs.' },
    { c: 'Getting around', t: 'Search', q: one('#vq', '#gtsrch', '#gtsq'), b: 'Search like you would in DIM: item names, perks, or filters such as <code>is:handcannon</code>, <code>is:godroll</code> and <code>tag:junk</code>. The star keeps searches you use a lot. On a phone, the magnifier opens it.' },
    { c: 'Inventory', t: 'Inventory tools', q: () => { const a = all('header.gtbar button.ib')(); return a.length ? a : one('#gtvm')(); }, b: 'Quick actions for your vault. On a phone they live under the ⋯ button.', list: [['Saved searches', 'The searches you starred.'], ['Farming mode', 'Keeps moving spare weapons and armor to the vault.'], ['Vault cleanup', 'Trash rolls, duplicates and low-stat gear you can let go.'], ['Select several', 'Pick many items at once. Ctrl+click works any time.'], ['Loadouts', 'Your saved sets of gear.'], ['Help', 'Every search filter and keyboard shortcut.'], ['Reload', 'Fresh data from Bungie.']] },
    { c: 'Inventory', t: 'Characters and vault', q: all('#vault .cht'), b: 'Each column is one of your characters, with the vault on the right. The headers show Power and stats, and the vault\'s shows your currencies and how full it is.' },
    { c: 'Inventory', t: 'Your gear', q: one('#vgrid .eq [data-id]', '#vgrid [data-id]'), b: 'Click an item to see its perks, stats and wish list grade, and to tag, move or equip it. Drag it onto a character or the vault to move it. A thumbs up means one of your wish lists likes the roll.' },
    { c: 'Inventory', t: 'Postmaster', q: byText('#vault button', /Collect Postmaster/), b: 'Items you missed wait in the postmaster. Collect Postmaster pulls them out for that character. Settings > Farming can warn you before it fills up.' },
    { c: 'The tabs', t: 'Gear and loadouts', tabs: ['home', 'vault', 'loadouts', 'builds'], b: 'Click any tab to go there now.' },
    { c: 'The tabs', t: 'Progress', tabs: ['triumphs', 'collections', 'activity', 'report', 'targets'] },
    { c: 'The tabs', t: 'Clan, guides and the Hub', tabs: ['clan', 'guides', 'hub', 'check', 'notes'] },
    { c: 'The tabs', t: 'Gear tools', tabs: ['organizer', 'optimizer', 'godrolls', 'finder', 'wishmaker'] },
    { c: 'Settings', t: 'Your account menu', q: one('#gtpfn'), b: 'Settings, help from the Pathfinder team, the PC app, and signing in or out of Bungie and your Pathfinder account. A Pathfinder account keeps your settings, tags and loadouts on every device.' },
    { c: 'Settings', t: 'Everything you can change', sets: true, b: 'Settings has a list of sections on the left. Here is what each one covers:' },
    { c: 'Help', t: 'Notepad and help', q: all('#gtnfab, #gthfab'), b: 'The Notepad stays open on any tab (Shift+N opens it too). The headset button asks the Pathfinder team a question, reports a bug or suggests an idea, and the answer comes back right here.' },
    { c: 'Help', t: 'The beta', q: one('#gtbeta'), b: 'Try the next version of Pathfinder early, with the same sign-in and settings. Click it again to go back to the regular site.' },
    { c: 'Done', t: 'You\'re all set', b: 'That\'s the tour. Take it again any time from Settings > About &amp; help, and send questions or ideas with the help button or to ' + HELP + '.', end: true },
  ];
  const seenEl = (el) => vis(el);
  const shown = () => STOPS.filter((s) => !s.q || s.q().length);
  let TT = null;
  function tourEnd() {
    lsSet('gt_tour_done', 1);
    if (TT) { TT.cleanup(); TT = null; }
    const t = document.getElementById('gttour'); if (t) t.remove();
  }
  function tour(i) {
    if (TT) { TT.cleanup(); TT = null; }
    const old = document.getElementById('gttour'); if (old) old.remove();
    const list = shown(); i = Math.max(0, Math.min(i, list.length - 1));
    const S = list[i], last = i === list.length - 1;
    const t = document.createElement('div'); t.id = 'gttour';
    const tabs = S.tabs ? tabList(S.tabs) : [];
    const body = (S.b ? `<p>${S.b}</p>` : '')
      + (S.list ? `<ul class="gttl">${S.list.map(([n, d]) => `<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ul>` : '')
      + (tabs.length ? `<div class="gttg">${tabs.map((id) => `<button type="button" class="gtti" data-tgo="${id}"><b>${esc(TABS[id][0])}</b><span>${esc(TABS[id][1])}</span></button>`).join('')}</div>${S.b ? '' : '<p class="gttm">Click any tab to go there now.</p>'}` : '')
      + (S.sets ? `<ul class="gttl gtts">${SETS.map(([n, d]) => `<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ul><p class="gttm">The team's own sections (Help desk, Developer, Founder) only show for team accounts.</p>` : '');
    const pct = Math.round(((i + 1) / list.length) * 100);
    t.innerHTML = `<div class="gtth"></div><div class="gttc${S.q ? '' : ' mid'}" role="dialog" aria-modal="true" aria-labelledby="gttt"><div class="gttp"><span>${esc(S.c)}</span><span>${i + 1} of ${list.length}</span></div><div class="gttbar"><i style="width:${pct}%"></i></div><b id="gttt">${esc(S.t)}</b><div class="gttx">${body}</div><div class="gttb"><button type="button" class="g" data-tt="skip">${last ? 'Close' : 'Skip'}</button><span></span>${i ? '<button type="button" class="g" data-tt="back">Back</button>' : ''}${S.sets || S.end ? '<button type="button" class="g" data-tt="set">Open Settings</button>' : ''}<button type="button" class="b" data-tt="next">${last ? 'Done' : 'Next'}</button></div></div>`;
    document.body.appendChild(t);
    const hl = t.querySelector('.gtth'), card = t.querySelector('.gttc');
    const box = () => {
      if (!S.q) return null;
      const els = S.q(); if (!els.length) return null;
      const rs = els.map((e) => e.getBoundingClientRect());
      const r = { left: Math.min(...rs.map((x) => x.left)), top: Math.min(...rs.map((x) => x.top)), right: Math.max(...rs.map((x) => x.right)), bottom: Math.max(...rs.map((x) => x.bottom)) };
      r.width = r.right - r.left; r.height = r.bottom - r.top; return r;
    };
    if (S.q) { const els = S.q(); if (els[0]) { const r0 = box(); if (r0 && (r0.top < 0 || r0.bottom > innerHeight)) els[0].scrollIntoView({ block: 'center' }); } }
    const place = () => {
      const W = innerWidth, H = innerHeight, m = 10, pad = 6, r = box();
      const narrow = W <= 640;
      if (!r) { hl.style.cssText = 'display:none'; t.classList.add('dim'); } else {
        t.classList.remove('dim');
        const L = Math.max(4, r.left - pad), T = Math.max(4, r.top - pad);
        hl.style.cssText = `display:block;left:${L}px;top:${T}px;width:${Math.min(W - 8, r.right + pad) - L}px;height:${Math.min(H - 8, r.bottom + pad) - T}px`;
      }
      card.style.maxHeight = (H - m * 2) + 'px';
      if (!r) { card.style.left = card.style.top = card.style.right = card.style.bottom = ''; card.classList.remove('sheet'); card.classList.add('mid'); return; }
      if (S.q) card.classList.remove('mid');
      if (narrow) {
        card.classList.add('sheet'); card.style.left = m + 'px'; card.style.right = m + 'px';
        const low = r.top + r.height / 2 > H / 2; card.style.top = low ? m + 'px' : ''; card.style.bottom = low ? '' : m + 'px'; return;
      }
      card.classList.remove('sheet'); card.style.right = card.style.bottom = '';
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const spots = [['below', r.bottom + 14, r.left + r.width / 2 - cw / 2], ['above', r.top - 14 - ch, r.left + r.width / 2 - cw / 2], ['right', r.top + r.height / 2 - ch / 2, r.right + 14], ['left', r.top + r.height / 2 - ch / 2, r.left - 14 - cw]];
      const fits = ([s, y, x]) => (s === 'below' ? y + ch <= H - m : s === 'above' ? y >= m : s === 'right' ? x + cw <= W - m : x >= m);
      const pick = spots.find(fits) || spots[r.top > H / 2 ? 1 : 0];
      card.style.top = Math.max(m, Math.min(H - ch - m, pick[1])) + 'px';
      card.style.left = Math.max(m, Math.min(W - cw - m, pick[2])) + 'px';
    };
    let raf = 0; const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    place(); requestAnimationFrame(place); setTimeout(place, 250);
    const ro = window.ResizeObserver ? new ResizeObserver(soon) : null; if (ro) { ro.observe(card); ro.observe(document.body); }
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tourEnd(); }
      else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('[data-tgo],[data-tt]')))) { e.preventDefault(); last ? tourEnd() : tour(i + 1); }
      else if (e.key === 'ArrowLeft' && i) { e.preventDefault(); tour(i - 1); }
    };
    addEventListener('resize', soon); addEventListener('scroll', soon, true); document.addEventListener('keydown', key, true);
    TT = { cleanup: () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); removeEventListener('resize', soon); removeEventListener('scroll', soon, true); document.removeEventListener('keydown', key, true); } };
    t.onclick = (e) => {
      const g = e.target.closest('[data-tgo]');
      if (g) { tourEnd(); const nb = document.querySelector(`#nav button[data-t="${g.dataset.tgo}"]`); if (nb) nb.click(); else if (window.show) window.show(g.dataset.tgo); return; }
      const b = e.target.closest('[data-tt]'); if (!b) return;
      const a = b.dataset.tt;
      if (a === 'next') { if (last) tourEnd(); else tour(i + 1); }
      else if (a === 'back') tour(i - 1);
      else if (a === 'set') { tourEnd(); const sb = document.querySelector('#nav button[data-t="settings"]'); if (sb) sb.click(); else if (window.show) window.show('settings'); }
      else tourEnd();
    };
    setTimeout(() => { const n = t.querySelector('[data-tt=next]'); if (n) n.focus({ preventScroll: true }); }, 0);
  }
  window.__gttour = () => tour(0);
  if (!lsGet('gt_tour_done', 0)) {
    let tries = 0; const tw = setInterval(() => {
      if (++tries > 150 || lsGet('gt_tour_done', 0)) { clearInterval(tw); return; }
      const v = document.getElementById('vault');
      if (!v || !v.classList.contains('on') || !document.querySelector('#vgrid [data-id]') || document.getElementById('gtnews') || seenEl(document.getElementById('pfl'))) return;
      clearInterval(tw); setTimeout(() => tour(0), 800);
    }, 2000);
  }

  const setEl = document.getElementById('settings');
  const TEAM0 = [{ n: 'Bray', r: 'Owner', c: '#f2b441' }, { n: 'Manta', r: 'Owner', c: '#4fd1b5' }, { n: 'Frosty', r: 'Founder', c: '#e8b84a' }, { n: 'Zeb', r: 'Dev', c: '#7ab8e8' }, { n: 'Aman', r: 'Feedback/Ideas, Testing', c: '' }, { n: 'Ryu', r: 'Feedback/Ideas', c: '' }];
  const ABOUT0 = "Hey, I'm Bray, the owner of Pathfinder. We built this as Destiny players, for Destiny players: the companion we wanted for our own vaults, loadouts and god rolls, kept free and shaped by the people who use it.";
  function aboutH() {
    const st = (window.__gtSite && window.__gtSite()) || {}, team = Array.isArray(st.team) && st.team.length ? st.team : TEAM0;
    const paras = String(st.about || ABOUT0).split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => `<p class="gtabout">${esc(l)}</p>`).join('');
    const chips = team.map((m) => `<span class="gtteam"${/^#[0-9a-f]{6}$/i.test(m.c || '') ? ` style="--tc:${m.c}"` : ''}><b>${esc(m.n)}</b>${m.r ? `<small>${esc(m.r)}</small>` : ''}</span>`).join('');
    return `${paras}<p class="gtabout" style="margin-bottom:6px">A big thank you to the team below and everyone else who helped with ideas, input and testing. Pathfinder is what it is because of you.</p><div class="gtteaml">${chips}</div>`;
  }
  window.addEventListener('gtsite', () => { if (document.getElementById('gtab')) drawCard(); });
  { const tc = document.createElement('style'); tc.textContent = '.gtteaml{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.gtteam{display:inline-flex;align-items:baseline;gap:6px;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid color-mix(in srgb,var(--tc,#9aa1ab) 45%,transparent)}.gtteam b{color:var(--tc,#fff);font-size:13.5px}.gtteam small{color:#9aa1ab;font-size:12px}'; document.head.appendChild(tc); }
  function cardHTML() {
    return `<div class="card sc" id="gtab"><h2>About &amp; help</h2><p class="mute">Pathfinder ${esc(VER || '')} &middot; ${isWeb() ? 'website' : 'PC app'}. Not made by or affiliated with Bungie.</p>
<h3 class="gth">Updates</h3><p class="mute">${esc(updLine())}</p>${!isWeb() && UPD.canUpdate ? `<p>${UPD.state === 'ready' ? '<button class="b" data-ab="install">Restart to install</button>' : '<button class="g" data-ab="check">Check for updates</button>'}</p>` : ''}
<h3 class="gth">About Pathfinder</h3>
${aboutH()}
<p><a class="gtdisc" href="https://discord.gg/rJXsgHdcMY" target="_blank" rel="noopener" data-ab="discord">Join our Discord</a></p>
<h3 class="gth">Help</h3><p class="mute">Questions, bugs or ideas: <a href="mailto:${HELP}" data-ab="mail">${HELP}</a></p>
<p><button class="g" data-ab="tour">Take the tour</button> <button class="g" data-ab="news">What's new${(+lsGet('gt_news_seen', 0) || 0) < LATEST ? ' <em class="gtnd">new</em>' : ''}</button> ${window.__gtbetaInfo ? '<button class="g" data-ab="beta" title="Try the next version early. Same sign-in and settings; you can come back any time.">Try the beta</button> ' : window.__GT_BETA__ ? '<button class="g" data-ab="unbeta">Back to the regular site</button> ' : ''}${betaAppBtn()}<button class="g" data-ab="status" title="Is Pathfinder, its sign-in service and Bungie's API working right now?">Status</button> <button class="g" data-ab="privacy">Privacy</button>${isWeb() && window.__GT_DL__ ? ' <button class="g" data-ab="pcapp">Get the PC app</button>' : ''}</p>
<div class="sx gtna"><div class="sxt"><b>Show What's new after updates</b><small>The list of changes after each update. What's new above always shows it.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-ab="auto"${auto() ? ' checked' : ''}><i></i></label></div></div>${window.gt && window.gt.usageGet ? `<div class="sx gtna"><div class="sxt"><b>Help count how many people use Pathfinder</b><small>Once a day Pathfinder sends a random number made on this device, app or website, the version and whether you are signed in to a Pathfinder account (with a scrambled code from it, so you count once across your devices). Never your name or Bungie account.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-ab="usage"${window.__gtUsage === false ? '' : ' checked'}><i></i></label></div></div>` : ''}</div>`;
  }
  function probHTML() {
    const L = lsGet(LOGK, []).slice(-6).reverse();
    const rows = L.length ? `<div class="gtl">${L.map((x) => `<div><small>${esc(new Date(x.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}${x.n > 1 ? ' &middot; ' + x.n + ' times' : ''}</small>${esc(x.m)}</div>`).join('')}</div>` : '<p class="mute">No problems logged.</p>';
    return `<div class="card sc" id="gtprob"><h2>Problems</h2><p class="mute">Errors the app ran into, newest first. If something breaks, copy the report and send it along with what you were doing.</p>${rows}
<p><button class="b" data-ab="copy">Copy problem report</button> <button class="g" data-ab="clear"${L.length ? '' : ' disabled'}>Clear</button> <span class="mute" id="gtabm"></span></p></div>`;
  }
  function drawCard() {
    if (!setEl) return;
    [['gtab', cardHTML], ['gtprob', probHTML]].forEach(([id, f]) => { const old = document.getElementById(id), tmp = document.createElement('div'); tmp.innerHTML = f(); if (old) old.replaceWith(tmp.firstChild); else setEl.appendChild(tmp.firstChild); });
  }
  if (setEl) {
    new MutationObserver(() => { if ((!document.getElementById('gtab') || !document.getElementById('gtprob')) && setEl.querySelector('.card')) drawCard(); }).observe(setEl, { childList: true });
    setEl.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-ab]'); if (!b) return;
      const a = b.dataset.ab, msg = (t) => { const s = document.getElementById('gtabm'); if (s) s.textContent = t; };
      if (a === 'news') { showNews((+lsGet('gt_news_seen', 0) || 0) >= LATEST); setTimeout(drawCard, 0); return; }
      if (a === 'tour') { if (window.show) window.show('vault'); setTimeout(() => tour(0), 400); return; }
      if (a === 'auto') { lsSet('gt_news_auto', !!b.checked); return; }
      if (a === 'usage') { window.__gtUsage = !!b.checked; if (window.gt && window.gt.usageSet) window.gt.usageSet(!!b.checked); return; }
      if (a === 'beta') { location.href = 'beta/'; return; }
      if (a === 'betaapp') { window.open(BETA_APP_URL, '_blank', 'noopener'); return; }
      if (a === 'unbeta') { location.href = '../'; return; }
      if (a === 'status') { openLink(SITE + '/status'); return; }
      if (a === 'privacy') { openLink(SITE + '/privacy'); return; }
      if (a === 'discord') { e.preventDefault(); openLink('https://discord.gg/rJXsgHdcMY'); return; }
      if (a === 'pcapp') { location.href = window.__GT_DL__; return; }
      if (a === 'clear') { lsSet(LOGK, []); drawCard(); return; }
      if (a === 'copy') { msg((await copyText(report())) ? 'Copied. Send it to ' + HELP + '.' : 'Could not copy.'); }
      if (a === 'check' && window.gt && window.gt.updCheck) { UPD.state = 'checking'; drawCard(); window.gt.updCheck().catch(() => {}); }
      if (a === 'install' && window.gt && window.gt.updInstall) window.gt.updInstall();
      if (a === 'mail') { e.preventDefault(); openLink('mailto:' + HELP + '?subject=' + encodeURIComponent('Pathfinder ' + (VER || '') + ' (' + (isWeb() ? 'website' : 'PC app') + ')')); }
    });
  }

  const css = document.createElement('style');
  css.textContent = '#gtnews{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:10vh 16px}'
    + '#gtnews .gtn{background:var(--g-panel,#1a1c20);border:1px solid var(--g-line,#2b2e33);width:min(560px,100%);max-height:78vh;overflow:auto;padding:16px 20px;box-shadow:0 10px 40px rgba(0,0,0,.6)}'
    + '#gtnews .gtnh{display:flex;align-items:center;gap:12px}#gtnews .gtnh b{font-size:17px;color:#fff}#gtnews .gtnh button{margin-left:auto}'
    + '#gtnews .gtnv{margin-top:12px}#gtnews .gtnv small{color:var(--acc,#e8b84a);font-size:11.5px;letter-spacing:0;text-transform:none}#gtnews ul{margin:6px 0 0;padding-left:20px}#gtnews li{margin:5px 0;line-height:1.45;color:#d7dae0}'
    + '#gtnews .gtnb{margin:16px 0 0}'
    + ':is(#gtab,#gtprob) a{color:var(--acc,#e8b84a)}#gtab .gth{font-size:13px;margin:14px 0 2px;color:#fff;letter-spacing:.04em}#gtprob .gtl{display:flex;flex-direction:column;gap:6px;margin:8px 0;max-height:220px;overflow:auto}'
    + '#gtprob .gtl div{font-size:12.5px;color:#d7dae0;border-left:2px solid #d9534f;padding:2px 8px;word-break:break-word}#gtprob .gtl small{display:block;color:#9aa0a8;font-size:11px}'
    + '#gtab .gtabout{color:#cfd3da;font-size:13.5px;line-height:1.6;margin:6px 0;max-width:720px}#gtab .gtabout b{color:#fff}#gtab a.gtdisc{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#5865f2;color:#fff;font-weight:700;font-size:13.5px;text-decoration:none}#gtab a.gtdisc:hover{background:#4752c4}'
    + ':is(#gtab,#gtprob) button[disabled]{opacity:.4;pointer-events:none}#gtab .gtnd{font-style:normal;font-size:10.5px;font-weight:700;color:#111;background:var(--g-accent,#e8b84a);border-radius:8px;padding:1px 6px;margin-left:4px}#gtab .sx.gtna{margin:8px 0 2px}'
    + '#gttour{position:fixed;inset:0;z-index:9650;font-size:clamp(13px,.35vw + 11.5px,14.5px)}#gttour.dim{background:rgba(4,6,10,.62);backdrop-filter:blur(2px)}'
    + '#gttour .gtth{position:fixed;border-radius:10px;box-shadow:0 0 0 9999px rgba(4,6,10,.62),0 0 0 2px var(--g-accent,#e8b84a),0 0 24px color-mix(in srgb,var(--g-accent,#e8b84a) 45%,transparent);pointer-events:none;transition:left .22s,top .22s,width .22s,height .22s}'
    + '#gttour .gttc{position:fixed;box-sizing:border-box;width:min(380px,calc(100vw - 20px));overflow:auto;background:var(--g-panel,#16181c);border:1px solid color-mix(in srgb,var(--g-accent,#e8b84a) 55%,transparent);border-radius:14px;padding:14px 16px 12px;box-shadow:0 18px 50px rgba(0,0,0,.65);animation:gttin .2s ease-out}'
    + '#gttour .gttc.mid{left:50%;top:50%;transform:translate(-50%,-50%);width:min(600px,calc(100vw - 20px));animation:gttmid .22s ease-out}'
    + '#gttour .gttc.sheet{width:auto;border-radius:14px}'
    + '#gttour .gttp{display:flex;justify-content:space-between;gap:8px;font-size:.78em;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--g-accent,#e8b84a)}#gttour .gttp span:last-child{color:#9aa0a8;letter-spacing:.02em}'
    + '#gttour .gttbar{height:3px;border-radius:3px;background:rgba(255,255,255,.08);margin:7px 0 10px;overflow:hidden}#gttour .gttbar i{display:block;height:100%;background:var(--g-accent,#e8b84a);border-radius:3px;transition:width .25s}'
    + '#gttour #gttt{display:block;color:#fff;font-size:1.2em;line-height:1.25;margin-bottom:4px}'
    + '#gttour .gttx p{margin:6px 0 10px;color:#d7dae0;line-height:1.55}#gttour .gttx code{background:rgba(255,255,255,.08);border-radius:4px;padding:1px 5px;font-size:.92em;color:#fff}#gttour .gttx .gttm{color:#9aa0a8;font-size:.9em;margin:8px 0 4px}'
    + '#gttour .gttl{list-style:none;margin:6px 0 8px;padding:0;display:grid;gap:6px}#gttour .gttl li{display:grid;gap:1px;padding:6px 9px;border-radius:8px;background:rgba(255,255,255,.04)}#gttour .gttl b{color:#fff;font-size:.95em}#gttour .gttl span{color:#b9bec6;font-size:.88em;line-height:1.4}'
    + '#gttour .gttc.mid .gtts{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}'
    + '#gttour .gttg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin:8px 0 4px}#gttour .gtti{all:unset;box-sizing:border-box;cursor:pointer;display:grid;gap:2px;padding:9px 11px;border-radius:10px;border:1px solid var(--g-line,#2b2e33);background:rgba(255,255,255,.035);transition:border-color .15s,background .15s}#gttour .gtti:hover,#gttour .gtti:focus-visible{border-color:var(--g-accent,#e8b84a);background:color-mix(in srgb,var(--g-accent,#e8b84a) 10%,transparent)}#gttour .gtti b{color:#fff;font-size:.98em}#gttour .gtti span{color:#b9bec6;font-size:.86em;line-height:1.4}'
    + '#gttour .gttb{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}#gttour .gttb span{flex:1}'
    + '@keyframes gttin{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}@keyframes gttmid{from{opacity:0;transform:translate(-50%,-48%)}to{opacity:1;transform:translate(-50%,-50%)}}'
    + '@media (prefers-reduced-motion:reduce){#gttour .gtth,#gttour .gttbar i{transition:none}#gttour .gttc,#gttour .gttc.mid{animation:none}}'
    + '@media (max-width:640px){#gttour .gttc.mid{width:calc(100vw - 20px);max-height:calc(100dvh - 20px)}#gttour .gttg,#gttour .gttc.mid .gtts{grid-template-columns:1fr}#gttour .gttb button{flex:1 1 auto}#gttour .gttb span{display:none}}'
    + '@media (max-width:640px){#gtnews{padding:12px 8px}#gtnews .gtn{max-height:calc(100dvh - 110px);padding:14px}}';
  document.head.appendChild(css);
  window.__gtnews = { show: showNews, log, report, CHANGES };
})();
