(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {   } };
  const SITE = 'https://d2pathfinder.com';

  const ALL = [
    { id: 71, v: '0.3.71', date: 'Dec 27, 2026', items: [
      'Vault cleanup got rebuilt (the bin button in Inventory). It only ticks true doubles for you now, where your other copy has every perk or stat. Weaker copies show up side by side with the one you\'d keep, with the perks you\'d lose in gold.',
      'Vault cleanup leaves your loadouts, locked gear, god rolls and anything you tagged Keep or Favorite alone. Tag what you don\'t want, then bring it all to a character with one click so you can dismantle it in game. There\'s an Undo too.',
      'Fixed: Vault cleanup used to call two copies of a gun duplicates even when they had different perks.',
      'Sort your drops automatically: Settings > Reminders & farming > Rules for new drops. Make your own rules, like keep and lock anything off your wish lists or junk true doubles, and new weapons and armor get tagged the moment they land while Pathfinder is open. Every one it sorted is listed with an Undo.',
      'The Roll finder can filter by stats now. Set a range for Range, Rounds Per Minute, Handling or any other stat, and sort by whichever one you care about.',
      'Compare weapons side by side: hit the compare button on up to 4 weapons in the Finder and see their stats, perks and where to get them in one window.',
      'Clan runs: post a raid, a dungeon or anything else in Clan > Runs with a time and a note, and your clanmates grab a spot. If it fills up they can join as a backup and move up when a spot opens. Only your clan can see it.',
      'Pathfinder speaks Spanish and French now: Settings > Appearance > Language. Weapons, perks and activities use the names from the game in that language, and you can search with either name. Guides and What\'s new are still in English. If a word sounds off, tell us with the help button.',
      'Popular perks are split into PvE and PvP now. Pick one in God rolls or on a weapon in the Finder to see what people really run in that kind of game.',
      'The website opens faster when you come back to it, and it opens without internet too, with your vault the way it was last time. Updates only download what changed.',
      'Fewer tabs: God rolls, Finder and Wish list maker now live together in one Weapons tab.',
      'Settings got cleaned up, so everything is where you\'d look for it. Interface scale is in Appearance with the rest of how the app looks, and the weapon and armor pop-ups and community perk ratings are in Item display. Inventory display is just your inventory now, split into short groups.',
      'New drop alerts moved to Settings > Reminders & farming, and Reset all settings moved to Settings > Backup.',
      'New pictures on the interface style cards in Settings > Appearance: a crystal splitting light for Custom, an exploding star for Bray, a citadel under the northern lights for Manta and Earth for Orbit. The cards are bigger too, so you can actually see them.',
      'New interface style: Orbit. Destiny art fills the whole window, everything sits on dark glass, and your tabs float in a bar along the bottom. On a wide window the search box sits right in the Vault bar, with your Glimmer, Bright Dust and vault space in big numbers under it. Pick it in Settings > Appearance, then make it yours with any colour, accent or picture.',
      'Look up a weapon in the Finder and it now tells you the god roll: what the experts pick, what most people really run, how close your best copy is, and where to get it (even if you already have it).',
      'The God rolls tab now shows what most people run on every weapon, right next to your wish list grade. Guns the experts haven\'t rated yet get checked against that too, and Tag as junk leaves alone any copy with both popular perks.',
      'The Bray style got a glow up: coloured edges on every card, warmer light behind the page, bigger pictures in Guides, and a music player that glows in the colour of the song. On a big monitor its pages now grow to fill the screen, the Hub is a wall of picture cards, and the Music tab shows your songs as big covers.',
      'New setting: Outlines around sections (Settings > Inventory display). Puts thin boxes around each slot, each character, or both, so it\'s easy to tell where one part ends and the next starts.',
      { need: 'music', t: 'Music now plays from its own server with way more room, so songs can be up to 50 MB and there\'s no 80-song limit anymore. If that server is ever down, the player tells you and plays the backup songs instead.' },
      'New: a game overlay for the PC app (Settings > Game overlay). New drops pop up over Destiny with the roll, a grade and whether to keep it, and starting a raid, dungeon or exotic mission shows what it drops and what you still need. Press Alt + P to open it: it already knows what you\'re playing, so the right loot, red borders and drops are there with nothing to pick. It\'s off until you turn it on, and you pick exactly what it shows. Drag it anywhere, pull any edge to resize it, and set its colours, text size and how see-through it is.',
      'New: pattern tracking in Guides. Patterns shows every craftable weapon with how many red borders you have, sorted by the raid, dungeon, mission or season it comes from. Star the ones you\'re chasing to keep them at the top. Each guide shows its own red borders too.',
      'Pages open right away now. Activity, Triumphs, Collections, Exotics, your clan and your Home pins show what you had last time, then update themselves a moment later. Vendors and Xûr load a lot faster after you restart the app too.',
      'The Manta style got a full makeover: dark stone panels lit from above like the statue behind them, with a glow and edges in its own colour, matching tooltips and a manta ray of its own. The Hub is a hall of tall picture slabs, Guides and Music fill the screen, and on a big monitor its pages grow with the window.',
      'The Custom style glows now too: every card has lit edges and soft light in your own accent colour, so changing the colour changes the whole look. Glow strength in Settings > Appearance turns it up or down.',
      'The Bray style has its own emblem now: a bearded guy in a toque with the Pathfinder P on it, at the bottom of the Settings menu and the top of the Hub.',
      { need: 'music', t: 'The Music player has an equalizer now: pick a ready-made sound like Bass boost, or move the sliders yourself. It remembers it on each device.' },
      'The Custom style got the big picture cards on the Hub, plus the same sizes and spacing as the Bray and Manta styles all over the app. It still uses your own colors.',
      { need: 'music', t: 'The music player at the bottom of the screen has nice round ends now in every style. In Orbit it\'s built right into the tab dock, so your music and your tabs are one piece.' },
      { need: 'music', t: 'Music has a list view and a grid view now. The two buttons next to the search box switch between them, and each device remembers what you picked.' },
      { need: 'music', t: 'Fixed the Music page on phones: the library buttons and search bar were getting cut off, and the button to close the full-screen player was stuck under the top bar. Turning your phone sideways works too.' },
      'Switching back to your inventory is instant now, even with a full vault, and Pathfinder doesn\'t freeze for a moment right after it opens anymore.',
      'Fixed: your tab order didn\'t follow you between the PC app, the website and your phone. It syncs now, and so do your starred patterns, Shopping list, checklist and starred Report players.',
      'Fixed: settings you changed on one device could get put back by another one that was still open. Changes now show up on the other device by themselves, without a restart.',
      'Fixed: the last option at the bottom of a Settings page could end up under the Notes and help buttons, or the music player.',
      'Fixed white text on light buttons that was hard to read in the Custom and Orbit styles.',
      'Fixed: on phones, the message that shows while an item moves was cut off and sat on top of the bottom bar. It now shows in full, just above the bar.',
      'Searching your inventory, moving items and tagging them are a lot quicker, especially with a big vault.',
      'Lighter on your PC and internet while you play: Pathfinder only reloads your vault when your gear changes.',
      'If Bungie is busy, Pathfinder waits a moment and tries again before it shows an error.',
      'Fixed some perk and set bonus text staying old after a game update.',
      'Fixed where weapons drop. Every weapon was checked against the game, and the ones that were wrong or vague now tell you the real spot, like Onslaught, Pantheon, world drops and the event weapons you can buy in the Tower.',
      'Fixed old info in the guides: where to launch Equilibrium and Heliostat, how to get Wish-Ender, and exotic missions that don\'t need their old quests anymore.',
      'Fixed character names and titles getting cut off at the top of your inventory.',
    ] },
    { id: 70, v: '0.3.70', date: 'Dec 13, 2026', items: [
      { need: 'music', t: 'The music player can pop out into its own little window that stays on top of everything, even your game. Drag it around, resize it from a thin bar up to a big cover, and play, skip, like, shuffle, repeat, seek and change the volume right from it. Click the song to jump back to it in Pathfinder.' },
      { need: 'music', t: 'With the player popped out you can close Pathfinder and the music keeps going. Open Pathfinder from the little window to bring it back.' },
      { need: 'music', t: 'The mini player is now a bar along the bottom of every tab, with everything the big player has: like, shuffle, back, play, skip, repeat, the progress bar, volume and pop-out. Click the song to jump to it in Music. Turn it on or off in the menu in the top right.' },
      { need: 'music', t: 'Music sits on the tab bar like every other tab now.' },
      { need: 'music', t: 'Empty playlists let you search for songs and add them right there.' },
      { need: 'music', t: 'Music on phones got its own layout, with a bar along the bottom that opens a full-screen player.' },
      'Guides: loot is right at the top now, and loot by encounter sits in the banner, including Last Wish, Pit of Heresy and The Shattered Throne.',
      'Guides: Vow of the Disciple, Sundered Doctrine and Dual Destiny show their symbols in the banner. Click any picture in a guide to open it full screen and zoom in.',
      'Guides: Fire and Ice tells you which challenge unlocks which Praxic Blade catalyst. "Before you start" is now called General mechanics, and the cards fit together without big gaps.',
      'Bray Style item pop-up has Overview, Mods and Insight tabs, and you can change your mods straight from it.',
      'Notes: every page is either a note or a checklist. Hit Enter to add the next item.',
      'Reminders & farming is one spot in Settings now: weekly reset (and an hour before), daily reset, Xûr, vault almost full and Bungie maintenance. They\'re all off until you turn them on. Farming mode moved into each character\'s ··· menu.',
      'Questions like "Delete this loadout?" now pop up inside Pathfinder instead of as browser pop-ups, and the button says what it does.',
      'Phones and tablets: press and hold an item for a moment to pick it up, then drag it. A normal swipe always scrolls, so scrolling never grabs anything. While you hold an item a bar along the bottom has the vault and every character, and the page scrolls when you get near the top or bottom. You can turn it off in Settings > Inventory display.',
      'Keep characters packed together now works on a phone held upright (and with the vault under the characters): your character\'s gear stays together and the vault comes after it.',
      'Guides: Paracausality\'s guides are now in the sources of every raid and dungeon guide they cover.',
      'Stream overlay: subclass cards show your fragments, masterworked weapons get a gold frame, and exotic weapons show their catalyst (dimmed until it is finished). The name card reads D2Pathfinder.com.',
      'Stream overlay settings: the live preview now sits beside the settings (and stays in view as you scroll), with a Close-up view for the small Icons layout, a dashed outline showing the Browser Source, and Line up moves it in the preview. It says when your gear is still loading or if something is wrong.',
      'Keep Postmaster minimized (Settings > Inventory display): once you minimize the Postmaster it stays that way when Pathfinder loads, until you open it again. It\'s off unless you turn it on.',
      'Moving an item now tells you when it\'s done.',
      'The search box only shows on Inventory.',
      'Xûr and vendors load faster, and the vendor list only shows actual vendors.',
      'Home lets you know the first load can take a minute.',
      'You can redeem a key in Settings > Accounts.',
      'Sync across devices is on by default.',
      'Patch notes live here in Settings now instead of popping up on you.',
      { need: 'music', t: 'Fixed Back in the music player skipping a song, and double-clicking a song playing and then pausing it.' },
      'Fixed triumphs showing twice in the side list, finished triumphs having a Track button, and triumphs with no icon.',
      'Fixed the hover outline getting cut off on the left-most item, and items getting clipped at the edges.',
      'Fixed About & help going mostly blank if you sat on it for a few minutes.',
      'Fixed an old background showing for a second when Pathfinder starts, before your current one loaded.',
    ] },
    { id: 69, v: '0.3.69', date: 'Dec 11, 2026', items: [
      { need: 'music', t: 'Music tab: favourites, your own playlists, Up next, and panels you can resize.' },
      'Hover over any item in your inventory or in the loadout editor and you get a tooltip with its perks, stats and the armor set bonus, plus the community numbers so you know what actually does what.',
      'New Insight tab in the item pop-up for all the community numbers.',
      'Item side panel: bigger tag buttons, class icons for Equip on, and one Move to Vault button.',
      'The two item styles have new names: Bray Style and Manta Style.',
      'Stream overlay got a cleaner look, with a now playing card and a This stream card. Column is the default layout now.',
      'New Low man section in Guides.',
      'Pages fill wide screens, and tabs light up when you hover over them.',
      'Clan tab doesn\'t keep asking you to sign in to Bungie anymore.',
      'Security tightened up across the app and the website.',
      { need: 'music', t: 'Fixed the music stuttering and skipping.' },
    ] },
    { id: 68, v: '0.3.68', date: 'Dec 10, 2026', items: [
      'Finder: pick the perks you want and it finds every weapon that can drop with all of them at once.',
      'Switching to a Bungie account whose sign-in ran out tells you first that it\'ll ask you to sign in again.',
    ] },
    { id: 67, v: '0.3.67', date: 'Dec 10, 2026', items: [
      'Settings is a menu now: the sections are on the left, each with a line on what\'s in it.',
      'Reminders for the weekly reset, Xûr and the daily reset.',
      'Collections tells you when something can\'t drop anymore, was cut from the game, or only comes from an event like Solstice.',
      'If Bungie takes too long to answer for an item, Pathfinder says so instead of just sitting there.',
    ] },
    { id: 65, v: '0.3.65', date: 'Dec 9, 2026', items: [
      'Player lookup shows Crucible and Trials stats, and the loadout on their last played character.',
      'Guides show Bungie\'s official loot list for each raid and dungeon.',
      'Collections and Triumphs tell you the first load can take a minute.',
      'Drag or use the arrow keys to line up your profile picture.',
    ] },
    { id: 64, v: '0.3.64', date: 'Dec 8, 2026', items: [
      'Finder How to get knows the full loot pool of every raid, dungeon and activity, and where Adept copies come from.',
    ] },
    { id: 63, v: '0.3.63', date: 'Dec 8, 2026', items: [
      'Player lookup: search anyone by Bungie name to see their raid and dungeon clears, fastest times, lowmans and flawless runs.',
      'Pathfinder Tools has a line on what every tab does.',
      'Finder How to get covers Banshee-44\'s daily stock, focusing at Master Rahool and Arms Week.',
      'Get my accounts brings in the Bungie accounts saved to your Pathfinder account.',
    ] },
    { id: 62, v: '0.3.62', date: 'Dec 8, 2026', items: [
      'Builds: tick Any set for builds that work with any armor set.',
      'You can sign out of a Bungie account and your tags, notes and loadouts stay put.',
    ] },
    { id: 61, v: '0.3.61', date: 'Dec 8, 2026', items: [
      'Lost sectors show their world armor sets, and which ones to run on Master for Tier 5 pieces.',
    ] },
    { id: 60, v: '0.3.60', date: 'Dec 8, 2026', items: [
      'New Collections tab: every weapon, armor piece, ship, sparrow, ghost shell, emblem and badge in the game, what you have, how far along you are, search, and a Missing filter. Click anything to see where it comes from.',
      'Finder works for armor too: search any piece to see its exotic perk, its set bonuses and where it drops.',
      'Finder and the Wish list maker show weapon stats with the perks you pick.',
      'Rotations shows today\'s lost sectors. Click one for its armor set, rewards and modifiers.',
      'Triumphs has every exotic catalyst, owned or not, with what the weapon does with and without it.',
      'Clan shows everyone\'s full Bungie name. Click one to copy it for an invite.',
      'Featured dungeons and Pantheon show up even if only another account on the same device played them this week.',
      'The Hub is now Pathfinder Tools: every tab in one place, live timers for the resets and Xûr, and a Join our Discord button. Tabs you hide from the top bar live here too.',
      'God rolls, Builds and Finder use the whole width of big screens.',
      'On phones, signing in and your accounts show up right away.',
    ] },
    { id: 54, v: '0.3.54', date: 'Dec 7, 2026', items: [
      'Stream overlay for streamers: Settings > Stream overlay gives you a link to add to OBS or Streamlabs. It shows your subclass, weapons and perks, exotic armor and what you\'re playing, and updates by itself.',
      'Loadout Optimizer: pick PvE or PvP and it sets a recommended stat order, minimums and caps, with a reason for each stat.',
    ] },
    { id: 50, v: '0.3.50', date: 'Nov 30, 2026', items: [
      'Loadout Optimizer: drag the bar next to each stat to set its min and max.',
    ] },
    { id: 49, v: '0.3.49', date: 'Nov 29, 2026', items: [
      'Finder only shows the current version of each weapon with every perk it can roll today, and How to get tells you where it drops right now and how to attune for it.',
      'Finder and the Wish list maker keep up when you type fast.',
      'The Pathfinder Classic style is gone. If you used it, you\'re on Custom with your colours kept.',
      'Fixed the Wish list maker losing your roll on phones.',
    ] },
    { id: 46, v: '0.3.46', date: 'Nov 26, 2026', items: [
      'Builds tab: browse builds people shared, filter by class, subclass and what they\'re good for, sort them, and import one straight into your loadouts. Like the good ones so they rise to the top.',
      'Make your own build with any weapon or armor in the game, even stuff you don\'t have yet, or share one of your loadouts to Builds. Every build gets its own page with how to play it.',
      'Finder searches weapon frames, like Lightweight or Rapid-Fire.',
      'Refreshing keeps you on the page you were on.',
    ] },
    { id: 45, v: '0.3.45', date: 'Nov 25, 2026', items: [
      'Inventory search results show up in their own panel next to the Postmaster, so you can grab them right from there.',
    ] },
    { id: 43, v: '0.3.43', date: 'Nov 23, 2026', items: [
      'Loadout pictures have a QR code: point your phone camera at it to open the loadout.',
    ] },
    { id: 42, v: '0.3.42', date: 'Nov 23, 2026', items: [
      'Fixed changing a setting on one device putting your other settings back.',
    ] },
    { id: 40, v: '0.3.40', date: 'Nov 23, 2026', items: [
      'Finder How to get tells you what to actually do (which encounters, Master for Adept copies, Trials Flawless and so on) and what you need to finish before an exotic quest opens up.',
    ] },
    { id: 36, v: '0.3.36', date: 'Nov 22, 2026', items: [
      'Phones: Finder and God rolls fit under the status bar and close when you switch tabs.',
    ] },
    { id: 35, v: '0.3.35', date: 'Nov 22, 2026', items: [
      'God rolls got a whole new look: filter tiles, search and sort, a card for each weapon, and a PvE/PvP switch. Click a weapon to see every perk column and what your wish list wants.',
      'God rolls are stricter: a weapon only counts as a god roll when every column has the top pick.',
      'New Finder tab: search any weapon to see every perk it can roll, or a perk to see every weapon that rolls it.',
      'New Clan tab: your clan\'s roster, ranks, who\'s online, clan XP, and admin tools for promoting, inviting and editing the clan.',
      'Your account is in the top right now with your profile picture and display name. You sign in with a private login name.',
      'Checklist ticks itself as you finish this week\'s and today\'s activities.',
      'Drag the tabs along the top bar into your own order.',
      'Loadout pictures can be imported: paste or drop a picture made with Pathfinder, even after Discord re-saves it.',
      'Five more exotic missions in Guides, and fuller walkthroughs for the rest.',
      'Changing a perk waits for Bungie to confirm it, and tells you if it didn\'t go through.',
      'A headphones button next to Notes opens Help from any tab.',
      'Five new background pictures in Settings > Appearance.',
    ] },
    { id: 33, v: '0.3.33', date: 'Nov 20, 2026', items: [
      'Loadouts: pick mods while you build or edit a loadout and they go into free sockets when you apply it.',
      'DIM loadout links keep their armor mods now.',
      'Phones: a search button in the top bar and bigger buttons for your fingers.',
    ] },
    { id: 30, v: '0.3.30', date: 'Nov 20, 2026', items: [
      'The Helpful tab is now called Guides.',
      'About Pathfinder: who makes it and everyone who helped, in Settings > About & help.',
    ] },
    { id: 27, v: '0.3.27', date: 'Nov 20, 2026', items: [
      'Help is built in: ask a question, report a bug or suggest an idea in Settings > About & help and we answer you right there. You get a notification when we do.',
      'When Bungie is down, the vault you loaded last stays up (read only), and you can see Bungie\'s maintenance times in your own time zone.',
      'See every device signed in to your Pathfinder account and sign one out.',
      'Optimizer: stat mods can be +5 or +10, and if nothing hits every minimum you get the closest sets.',
      'A short tour for new players.',
    ] },
    { id: 15, v: '0.3.15', date: 'Nov 16, 2026', items: [
      'The Beta look got its own style: rounded glass panels, a contour map background and the current tab as a soft pill.',
      'A beta copy of the website at d2pathfinder.com/beta to try new stuff before everyone else.',
    ] },
    { id: 14, v: '0.3.14', date: 'Nov 15, 2026', items: [
      'Little animations all over (turn them down or off in Settings > Appearance).',
      'Fixed a dragged item lagging behind your mouse.',
    ] },
    { id: 13, v: '0.3.13', date: 'Nov 15, 2026', items: [
      'Postmaster: send an item straight to the vault or another character.',
      'New drops show up as a little card in the corner over the game (PC app).',
      'Status page at d2pathfinder.com/status to see if Pathfinder and Bungie are up.',
      'Pop-ups and menus always fit on screen, at any size.',
    ] },
    { id: 12, v: '0.3.12', date: 'Nov 13, 2026', items: [
      'Loadouts: click an ability, aspect or fragment on the Equipped card to swap it right there.',
      'Keyboard shortcuts you can change.',
      'Rotations refreshes by itself at reset.',
      'Fixed an armor stat that tuning takes to -5 showing as 0.',
    ] },
    { id: 11, v: '0.3.11', date: 'Nov 13, 2026', items: [
      'God roll finder: every legendary weapon graded against your wish lists. S is a god roll, A is a keeper, C and D are safe to shard.',
      'New drop alerts while you\'re in the game.',
      'Collect Postmaster makes room first and grabs engrams too.',
      'New subclass pop-up: click an ability, aspect or fragment to see the options and equip one.',
      'Arc, Solar and Void marks show in their element colours.',
    ] },
    { id: 10, v: '0.3.10', date: 'Nov 7, 2026', items: [
      'Wish lists pick the first roll that fits, and weapon perks show traits on top and barrels at the bottom.',
      'Loadouts: click any item, ability or mod to see what it does.',
      'Moves you make in the game show up as soon as Bungie has them.',
    ] },
    { id: 9, v: '0.3.9', date: 'Nov 7, 2026', items: [
      'Sharing your equipped loadout includes your armor mods, subclass and artifact.',
      'Loadout pictures have a card for every armor piece with its stats and mods.',
    ] },
    { id: 8, v: '0.3.8', date: 'Nov 7, 2026', items: [
      'Share links show a preview in Discord.',
      'Vault cleanup (the bin button in Inventory) finds true doubles, weaker copies and low stat armor.',
      'Drag equipped gear to another character or the vault.',
      'Wish lists sync between the PC app and the website.',
      'Add the website to your phone\'s home screen, or grab the PC app with Get the app.',
    ] },
  ];
  const vnum = (s) => (String(s || '').match(/\d+\.\d+\.\d+/) || ['0.0.0'])[0].split('.').map(Number);
  const vle = (a, b) => { const A = vnum(a), B = vnum(b); for (let i = 0; i < 3; i++) if (A[i] !== B[i]) return A[i] < B[i]; return true; };
  const canSee = (it) => typeof it === 'string' || !it.need || !(window.__gtTabLocked && window.__gtTabLocked(it.need));
  const wnList = () => (VER ? ALL.filter((c) => !c.draft && (!c.v || vle(c.v, VER))) : [])
    .map((c) => ({ ...c, items: c.items.filter(canSee).map((it) => (typeof it === 'string' ? it : it.t)) })).filter((c) => c.items.length);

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
  try { const L0 = lsGet(LOGK, []); const L1 = L0.filter((x) => !/ResizeObserver loop/i.test((x && x.m) || '')); if (L1.length !== L0.length) lsSet(LOGK, L1); } catch (e) {}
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

  const goWhatsNew = () => { if (window.show) window.show('settings'); setTimeout(() => { const n = document.querySelector('#settings .sni[data-ssec="What\'s new"]'); if (n) n.click(); }, 60); };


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
    godrolls: ['God rolls', 'Your weapons graded with your wish lists, next to what most people run. A thumbs up means keep it.'],
    weapons: ['Weapons', 'God rolls, the Finder and the Wish list maker in one tab: grade what you own, look up any weapon and compare them, or make your own rolls.'],
    finder: ['Finder', 'Every perk a weapon can roll, every weapon that can roll a perk, and where to get it.'],
    wishmaker: ['Wish list maker', 'Make wish list rolls for any weapon.'],
  };
  const SETS = [
    ['Accounts', 'Your Bungie accounts and alts, switching between them, and sync across devices.'],
    ['Appearance', 'Interface style, colour, accent, background picture, animations, glow, interface scale, start tab and which tabs show.'],
    ['Item display', 'Item size, power level, ornaments, the weapon and armor pop-ups, perk insights and community ratings.'],
    ['Inventory display', 'How characters and the vault are laid out, sorted and spaced, and the postmaster.'],
    ['Wish lists', 'Ready-made lists, your own rolls and marks for unrated weapons.'],
    ['Reminders & farming', 'Farming mode (moves spare gear to the vault every 20 seconds), new drop alerts, the postmaster warning and reset reminders.'],
    ['Shortcuts', 'Keyboard shortcuts. Click one to change its key.'],
    ['Stream overlay', 'Your subclass, weapons, perks and exotic on stream, updated live.'],
    ['Backup', 'Save loadouts, tags, notes, settings and wish list rolls to a file and restore them anywhere, or reset your settings.'],
    ['About & help', 'Version and updates, this tour, the beta, status and the problem log. Patch notes are in What\'s new, just above it.'],
  ];
  const vis = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  const one = (...qs) => () => { for (const q of qs) { const el = [...document.querySelectorAll(q)].find(vis); if (el) return [el]; } return []; };
  const all = (q) => () => [...document.querySelectorAll(q)].filter(vis);
  const byText = (q, re) => () => { const el = [...document.querySelectorAll(q)].find((x) => vis(x) && re.test(gtEn(x))); return el ? [el] : []; };
  const tabList = (ids) => ids.filter((id) => document.querySelector(`#nav button[data-t="${id}"]`) && TABS[id]);
  const STOPS = [
    { c: 'Welcome', t: 'Welcome to Pathfinder', b: 'A quick look around: your tabs, your gear, the tools and where every setting lives. It takes about two minutes. Use Next and Back, or the arrow keys. Esc ends it, and you can take it again any time from Settings > About &amp; help.' },
    { c: 'Getting around', t: 'Your tabs', q: one('#gtmore', '#gtw-tabs', '#nav'), b: 'Every tab starts here. On a wide window the main tabs sit on the bar and the rest are under More. On a narrower window, click the tab name for the whole list, and on a phone the tabs run along the bottom of the screen. Drag a tab to move it, and hide the ones you don\'t use in Settings > Appearance > Tabs.' },
    { c: 'Getting around', t: 'Search', q: one('#vq', '#gtsrch', '#gtsq'), b: 'Search like you would in DIM: item names, perks, or filters such as <code>is:handcannon</code>, <code>is:godroll</code> and <code>tag:junk</code>. The star keeps searches you use a lot. On a phone, the magnifier opens it.' },
    { c: 'Inventory', t: 'Inventory tools', q: () => { const a = all('header.gtbar button.ib')(); return a.length ? a : one('#gtvm')(); }, b: 'Quick actions for your vault. On a phone they live under the ⋯ button.', list: [['Saved searches', 'The searches you starred.'], ['Farming mode', 'Keeps moving spare weapons and armor to the vault.'], ['Vault cleanup', 'Trash rolls, true doubles, weaker copies and low-stat gear you can let go.'], ['Select several', 'Pick many items at once. Ctrl+click works any time.'], ['Loadouts', 'Your saved sets of gear.'], ['Help', 'Every search filter and keyboard shortcut.'], ['Reload', 'Fresh data from Bungie.']] },
    { c: 'Inventory', t: 'Characters and vault', q: all('#vault .cht'), b: 'Each column is one of your characters, with the vault on the right. The headers show Power and stats, and the vault\'s shows your currencies and how full it is.' },
    { c: 'Inventory', t: 'Your gear', q: one('#vgrid .eq [data-id]', '#vgrid [data-id]'), b: 'Click an item to see its perks, stats and wish list grade, and to tag, move or equip it. Drag it onto a character or the vault to move it. A thumbs up means one of your wish lists likes the roll.' },
    { c: 'Inventory', t: 'Postmaster', q: byText('#vault button', /Collect Postmaster/), b: 'Items you missed wait in the postmaster. Collect Postmaster pulls them out for that character. Settings > Farming can warn you before it fills up.' },
    { c: 'The tabs', t: 'Gear and loadouts', tabs: ['home', 'vault', 'loadouts', 'builds'], b: 'Click any tab to go there now.' },
    { c: 'The tabs', t: 'Progress', tabs: ['triumphs', 'collections', 'activity', 'report', 'targets'] },
    { c: 'The tabs', t: 'Clan, guides and the Hub', tabs: ['clan', 'guides', 'hub', 'check', 'notes'] },
    { c: 'The tabs', t: 'Gear tools', tabs: ['organizer', 'optimizer', 'weapons'] },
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
<h3 class="gth">Contact &amp; links</h3><p class="mute">Questions, bugs or ideas: <a href="mailto:${HELP}" data-ab="mail">${HELP}</a></p>
<p><button class="g" data-ab="tour">Take the tour</button> <button class="g" data-ab="news">What's new</button> ${window.__gtbetaInfo ? '<button class="g" data-ab="beta" title="Try the next version early. Same sign-in and settings; you can come back any time.">Try the beta</button> ' : window.__GT_BETA__ ? '<button class="g" data-ab="unbeta">Back to the regular site</button> ' : ''}${betaAppBtn()}<button class="g" data-ab="status" title="Is Pathfinder, its sign-in service and Bungie's API working right now?">Status</button> <button class="g" data-ab="privacy">Privacy</button>${isWeb() && window.__GT_DL__ ? ' <button class="g" data-ab="pcapp">Get the PC app</button>' : ''}</p>
${window.gt && window.gt.usageGet ? `<div class="sx gtna"><div class="sxt"><b>Help count how many people use Pathfinder</b><small>Once a day Pathfinder sends a random number made on this device, app or website, the version and whether you are signed in to a Pathfinder account (with a scrambled code from it, so you count once across your devices). Never your name or Bungie account.</small></div><div class="sxc"><label class="tgl"><input type="checkbox" data-ab="usage"${window.__gtUsage === false ? '' : ' checked'}><i></i></label></div></div>` : ''}</div>`;
  }
  const WNOPEN = new Set(); let wnTop = '';
  document.addEventListener('toggle', (e) => { const d = e.target; if (!d || !d.classList || !d.classList.contains('gtwnd')) return; d.open ? WNOPEN.add(d.dataset.v) : WNOPEN.delete(d.dataset.v); }, true);
  function wnHTML() {
    const ul = (c) => `<ul class="gtwnl">${c.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    const list = wnList();
    if (!list.length) return `<div class="card sc" id="gtwn"><h2>What's new</h2><p class="mute">Loading…</p></div>`;
    if (list[0].v !== wnTop) { wnTop = list[0].v; WNOPEN.add(wnTop); }
    const hd = (c) => { const d = c.date || (/-/.test(VER) ? 'In beta' : ''); return 'v' + esc(c.v) + (d ? ' <span>&middot; ' + esc(d) + '</span>' : ''); };
    return `<div class="card sc" id="gtwn"><h2>What's new</h2><p class="mute">What changed in each version, newest first.</p>
${list.map((c) => `<details class="gtwnd" data-v="${esc(c.v)}"${WNOPEN.has(c.v) ? ' open' : ''}><summary>${hd(c)}</summary>${ul(c)}</details>`).join('')}</div>`;
  }
  function probHTML() {
    const L = lsGet(LOGK, []).slice(-6).reverse();
    const rows = L.length ? `<div class="gtl">${L.map((x) => `<div><small>${esc(new Date(x.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}${x.n > 1 ? ' &middot; ' + x.n + ' times' : ''}</small>${esc(x.m)}</div>`).join('')}</div>` : '<p class="mute">No problems logged.</p>';
    return `<div class="card sc" id="gtprob"><h2>Problems</h2><p class="mute">Errors the app ran into, newest first. If something breaks, copy the report and send it along with what you were doing.</p>${rows}
<p><button class="b" data-ab="copy">Copy problem report</button> <button class="g" data-ab="clear"${L.length ? '' : ' disabled'}>Clear</button> <span class="mute" id="gtabm"></span></p></div>`;
  }
  function drawCard() {
    if (!setEl) return;
    [['gtab', cardHTML], ['gtwn', wnHTML], ['gtprob', probHTML]].forEach(([id, f]) => { const old = document.getElementById(id), tmp = document.createElement('div'); tmp.innerHTML = f(); const n = tmp.firstElementChild; if (old) { if (old.classList.contains('son')) n.classList.add('son'); old.replaceWith(n); } else setEl.appendChild(n); });
  }
  if (setEl) {
    new MutationObserver(() => { if ((!document.getElementById('gtab') || !document.getElementById('gtwn') || !document.getElementById('gtprob')) && setEl.querySelector('.card')) drawCard(); }).observe(setEl, { childList: true });
    setEl.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-ab]'); if (!b) return;
      const a = b.dataset.ab, msg = (t) => { const s = document.getElementById('gtabm'); if (s) s.textContent = t; };
      if (a === 'news') { goWhatsNew(); return; }
      if (a === 'tour') { if (window.show) window.show('vault'); setTimeout(() => tour(0), 400); return; }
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
    + '#gtwn .gth{font-size:14px;margin:14px 0 4px;color:#fff;letter-spacing:.04em}#gtwn .gtwnl{margin:4px 0 6px;padding-left:20px;max-width:820px}#gtwn .gtwnl li{margin:6px 0;line-height:1.55;color:#d7dae0;font-size:13.5px}'
    + '#gtwn .gtwnd{margin:10px 0 0;border-top:1px solid var(--g-line,#2b2e33);padding-top:8px}#gtwn .gtwnd summary{cursor:pointer;color:#fff;font-weight:700;font-size:14px;letter-spacing:.04em}#gtwn .gtwnd summary:hover{color:var(--g-accent,#e8b84a)}#gtwn .gth span,#gtwn .gtwnd summary span{color:#9aa0a8;font-weight:600;letter-spacing:0}'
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
  window.__gtnews = { show: goWhatsNew, log, report, wnList };
})();
