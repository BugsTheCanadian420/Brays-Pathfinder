(() => {
  const nav = document.getElementById('nav'), vsec = document.getElementById('vault');
  if (!nav || !vsec || !window.gt || !window.gt.fdFind) return;
  const gt = window.gt;
  const V = () => window.__gtv || {};
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (p) => (/^\/[\w./%-]{1,300}$/.test(String(p || '')) ? 'https://www.bungie.net' + p : '');
  const clean = (e) => String((e && e.message) || e || 'unknown error').replace(/^Error invoking remote method '[^']+':\s*(Error:\s*)?/, '').slice(0, 220);
  const ELEM = { 1: ['Kinetic', '#d8dde4'], 2: ['Arc', '#7bd0ff'], 3: ['Solar', '#ff9a3c'], 4: ['Void', '#b98cff'], 6: ['Stasis', '#6fa8ff'], 7: ['Strand', '#4ee08c'] };
  const AMMO = { 1: 'Primary', 2: 'Special', 3: 'Heavy' };
  const RCOL = (r) => (/exotic/i.test(r) ? '#e8c25a' : '#b07cff');
  const EXQ = {
    'the lament': ['Exotic quest "Lost Lament" from Banshee-44 in the Tower', 'Finish the Beyond Light campaign first.'],
    'deathbringer': ['Exotic quest "Symphony of Death"', 'Needs Shadowkeep.'],
    'divinity': ['Exotic quest "Divine Fragmentation" (Garden of Salvation raid)', 'Needs Shadowkeep.'],
    'salvation\'s grip': ['Exotic quest "The Stasis Prototype"', 'Needs Beyond Light.'],
    'the chaperone': ['Exotic quest "Tex Mechanica Tournament"', 'Needs Beyond Light.'],
    'dead man\'s tale': ['Exotic mission "Presage"', 'Needs Beyond Light.'],
    'parasite': ['Exotic quest "Of Queens and Worms"', 'Needs The Witch Queen.'],
    'dead messenger': ['Exotic mission "Vox Obscura"', 'Needs The Witch Queen.'],
    'revision zero': ['Exotic mission "Operation: Seraph\'s Shield"', 'Needs The Witch Queen.'],
    'deterministic chaos': ['Exotic quest "What Remains"', 'Needs Lightfall.'],
    'winterbite': ['Exotic quest "Strider"', 'Needs Lightfall.'],
    'final warning': ['Exotic quest "The Final Strand"', 'Needs Lightfall.'],
    'wish-keeper': ['Exotic mission "Starcrossed"', 'Needs Lightfall.'],
    'ergo sum': ['Exotic quest "Hope"', 'Needs The Final Shape.'],
    'still hunt': ['Exotic quest "Wild Card"', 'Needs The Final Shape.'],
    'choir of one': ['Exotic mission "Encore"', ''],
    'slayer\'s fang': ['Exotic mission "Kell\'s Fall"', ''],
    'barrow-dyad': ['Exotic mission "Derealize", in Pinnacle Ops', ''],
    'wolfsbane': ['Exotic quest "Heliostat"', 'Needs The Edge of Fate.'],
    'praxic blade': ['Exotic quest "Fire and Ice"', 'Needs Renegades.'],
    'cull\'s shadow': ['Exotic quest "Oblation: Bloodline"', ''],
    'osteo striga': ['Craft it at the Relic in the Enclave (Savath\u00fbn\'s Throne World)', 'Finish The Witch Queen campaign first; that gives you the pattern. Level it to 10 and reshape it to add its catalyst.'],
    'vexcalibur': ['Exotic mission "//node.ovrd.AVALON//", in Pinnacle Ops', ''],
    'edge of intent': ['The Evidence Board at the Enclave on Mars: finish the "Report" missions', 'Unlocks after The Witch Queen campaign.'],
    'edge of concurrence': ['The Evidence Board at the Enclave on Mars: finish the "Report" missions', 'Unlocks after The Witch Queen campaign.'],
    'edge of action': ['The Evidence Board at the Enclave on Mars: finish the "Report" missions', 'Unlocks after The Witch Queen campaign.'],
    'graviton spike': ['Exotic quest "Graviton Through the Ages" from Lodi on Kepler: find the four parts, then run a Sieve', 'Finish The Edge of Fate campaign first.'],
    'khvostov 7g-0x': ['The Pale Heart: collect the nine Lost Encryption Bits (Micah-10\'s "Alone in the Dark"), open the Cosmodrome chest, then upgrade it with Motes of Light', 'Needs The Final Shape.'],
    'microcosm': ['Exotic quest "Convalescence" from Micah-10 in the Pale Heart (after "Queens, Part 1")', 'Needs The Final Shape. The "Budding" step needs a three-player fireteam.'],
    'cloudstrike': ['Master Empire Hunts on Europa (from Variks)', 'Needs Beyond Light.'],
    'malfeasance': ['Exotic quest "Darkness in the Light"', ''],
    'forerunner': ['Exotic quest "Magnum Opus"', ''],
    'outbreak perfected': ['Exotic mission "Zero Hour"', ''],
    'whisper of the worm': ['Exotic mission "The Whisper"', ''],
  };
  const XSRC = {
    'bushwhacker': { t: 'Not obtainable.', pre: 'It was cut from the game before release and never dropped.', gone: 1 },
    'timecard': { t: 'Not obtainable.', pre: 'It was cut from the game before release and never dropped.', gone: 1 },
  };
  const tidySrc = (t) => t.replace(/\s+/g, ' ').replace(/"([^"]+)"\s+Raid\b/g, '"$1" raid').replace(/"([^"]+)"\s+Dungeon\b/g, '"$1" dungeon').replace(/^(Complete|Completing) /i, '').replace(/[.\s]+$/, '');
  const ORIGIN = [[/vanguard/i, 'Vanguard Ops (strikes)'], [/^skulking wolf$/i, 'Iron Banner'], [/^alacrity$/i, 'Trials of Osiris'], [/^nadir focus$/i, 'Gambit'], [/crucible/i, 'Crucible']];
  const VAULTED = [[/tangled shore/i, 'the Tangled Shore'], [/\bon mars\b|braytech futurescape|escalation protocol/i, 'Mars'], [/\bon io\b/i, 'Io'], [/\bon titan\b|new pacific arcology/i, 'Titan'], [/\bon mercury\b|infinite forest/i, 'Mercury'], [/leviathan|eater of worlds|spire of stars/i, 'the Leviathan raids'], [/scourge of the past/i, 'Scourge of the Past'], [/crown of sorrow/i, 'Crown of Sorrow'], [/menagerie/i, 'the Menagerie'], [/black armory|\bforges?\b/i, 'the Black Armory forges'], [/\breckoning\b/i, 'the Reckoning'], [/gambit prime/i, 'Gambit Prime'], [/sundial/i, 'the Sundial'], [/vex offensive/i, 'the Vex Offensive'], [/blind well/i, 'the Blind Well'], [/altars? of sorrow/i, 'Altars of Sorrow']];
  const vaulted = (src) => { const t = String(src || ''); const v = VAULTED.find(([re]) => re.test(t)); return v ? v[1] : ''; };
  window.__gtVaulted = vaulted;
  const GONE = /no longer (?:available|obtainable|drops|be obtained)|not currently (?:available|obtainable)|cannot be (?:earned|obtained)\b|retired|sunset/i;
  const STALE = /^reclaim\.?$|clean getaway|earned while leveling|rank-up packages|open legendary engrams|black armory forge|red war campaign|lost prophecies|escalation protocol|obelisk bount|wanted escapee|world quest .* on (?:mars|io|titan|mercury)|curse of osiris|warmind campaign|forsaken campaign|menagerie|sundial|vex offensive|altar of sorrow|the reckoning|gambit prime|season pass reward|into the light|contact public event|adventure "|glory rank|associated (?:crucible|vanguard) quest|weapon's associated|pledge to all factions|flashpoint milestones|festival of the lost 2019|pre-?order bonus|limited edition|deluxe edition|season of the splicer|^pantheon\.?$|episode:?\s*(?:heresy|revenant)|rite of the nine|treasure hoard in eternity|crimson days|a loud racket|vanguard ops \(strikes\)|^battlegrounds\.?$|season of the deep fishing|^season of [a-z ]+\.?$|another last city|top of class|hunt for the wrathborn|bottomless pit|whetstone|the journey\b|and out fly the wolves|hunter's remembrance/i;
  window.__gtStale = (t) => STALE.test(String(t || ''));
  function staleTxt(raw) {
    const t = String(raw || '').replace(/^source:\s*/i, '').trim(); let m;
    if (/earned while leveling/i.test(t)) return 'the old leveling rewards';
    if (/faction rank-up|open legendary engrams/i.test(t)) return 'the old faction rank-ups and world engrams';
    if ((m = /rank-up packages from ([^.]+)/i.exec(t))) return m[1].replace(/^the /i, 'the ') + '\'s old rank-up packages';
    if ((m = /rank-up packages (?:on|in|from) (?:the )?([^.]+)/i.exec(t))) return 'the old ' + m[1].replace(/'s$/, '') + ' rank-ups';
    if (/black armory/i.test(t)) return 'the Black Armory forges';
    if (/into the light/i.test(t)) return 'the Into the Light event in 2024';
    if (/episode:?\s*(heresy|revenant)/i.test(t)) return 'Episode ' + (/heresy/i.test(t) ? 'Heresy' : 'Revenant') + ', whose activities left with The Edge of Fate';
    if (/rite of the nine/i.test(t)) return 'Rite of the Nine, a one-time event';
    if (/pre-?order|limited edition|deluxe edition/i.test(t)) return 'a pre-order or special edition bonus, so it can\'t be earned in the game';
    if (/adventure "/i.test(t)) return 'an old Adventure reward (' + t.replace(/^adventure /i, '').replace(/\.$/, '') + ')';
    if (/contact public event/i.test(t)) return 'the Contact public event on Io';
    if (/glory rank|associated (crucible|vanguard) quest|weapon's associated/i.test(t)) return 'an old pinnacle quest (' + t.replace(/\.$/, '') + ')';
    if (/season pass reward/i.test(t)) return 'an old Season Pass';
    if (/^reclaim\.?$/i.test(t)) return 'Reclaim, a limited-time Ash & Iron event in September 2025';
    if (/clean getaway/i.test(t)) return 'the 2019 Gambit ritual quest "Clean Getaway"';
    return tidySrc(t);
  }
  const VWHO = { vanguard: 'Commander Zavala', gunsmith: 'Banshee-44', crucible: 'Lord Shaxx', trials: 'Saint-14', 'iron banner': 'Lord Saladin', gambit: 'the Drifter' };
  function vendTxt(list) {
    const out = [];
    for (const n0 of list || []) {
      const n = String(n0).replace(/\s*\(\d+\)$/, '');
      let t = '';
      if (/attunement/i.test(n)) continue;
      const f = /^([a-z ]+):\s*(weapons|armor) focusing/i.exec(n);
      if (/rotating stock/i.test(n)) t = 'Xûr can sell it: it is in his rotating stock, so check what he has';
      else if (/strange (gear )?offers|^x[uû]r/i.test(n)) t = 'Xûr is selling it right now';
      else if (f) t = `Focus it with ${VWHO[f[1].toLowerCase()] || f[1]}` + (/iron banner/i.test(f[1]) ? ' while Iron Banner is on' : '');
      else if (/^legacy gear|exotics$/i.test(n)) t = 'Exotic Archive in the Tower';
      else if (/focused decoding/i.test(n)) t = 'Master Rahool in the Tower (Focused Decoding)';
      else if (/weekly: vanguard arms/i.test(n)) t = 'Zavala\'s weekly Vanguard Arms reward';
      else if (/^banshee-44/i.test(n)) t = 'Banshee-44 is selling it today';
      else if (/^ada-1/i.test(n)) t = 'Ada-1 is selling it today';
      else if (/arms week/i.test(n)) t = 'Focus it with Banshee-44 during Arms Week';
      else if (/^(season of |episode:? )/i.test(n)) t = 'The Seasonal Archive in the Tower (' + n.replace(/^episode:?\s*/i, 'Episode ') + ')';
      else t = 'Get it from ' + n.replace(/\s*·\s*/g, ', ');
      if (!out.includes(t)) out.push(t);
    }
    return out;
  }
  window.__gtVendTxt = vendTxt;
  const isOld = (d) => !!(d.versions && d.versions.length > 1 && d.versions[0].h !== d.h);
  const SEAS = { 600: 'Season of the Risen', 610: 'Season of the Haunted', 620: 'Season of Plunder', 630: 'Season of the Seraph', 700: 'Season of Defiance', 710: 'Season of the Deep', 720: 'Season of the Witch', 730: 'Season of the Wish', 800: 'Episode: Echoes' };
  const SEAW = { 'Season of the Risen': ['m', 'Vox Obscura'], 'Season of the Haunted': ['m', 'Presage'], 'Season of the Seraph': ['m', 'Operation: Seraph\'s Shield'], 'Season of Defiance': ['m', 'AVALON'], 'Season of the Wish': ['m', 'Starcrossed'], 'Episode: Echoes': ['m', 'Encore'], 'Season of Plunder': ['x'], 'Season of the Deep': ['x'], 'Season of the Witch': ['x'], 'Season of the Lost': ['d', 'the Shattered Throne dungeon'] };
  function seasonOf(raw, rv) {
    if (/nightfall|grandmaster|fishing|trials|iron banner|raid|dungeon/i.test(raw)) return '';
    const m = /season of (the )?(risen|haunted|plunder|seraph|defiance|deep|witch|wish|lost)\b/i.exec(raw);
    if (m) return Object.keys(SEAW).find((k) => k.toLowerCase().endsWith(m[2].toLowerCase())) || '';
    if (/episode:?\s*echoes/i.test(raw)) return 'Episode: Echoes';
    const ACT = [[/psiops|override/i, 'Season of the Risen'], [/derelict leviathan|nightmare containment|sever\b/i, 'Season of the Haunted'], [/ketchcrash|expedition|pirate hideout/i, 'Season of Plunder'], [/heist battleground|seraph station|seraph bount/i, 'Season of the Seraph'], [/defiant battleground|terminal overload/i, 'Season of Defiance'], [/salvage|deep dive/i, 'Season of the Deep'], [/altars of summoning|savath[uû]n'?s spire/i, 'Season of the Witch'], [/the coil\b|riven'?s lair/i, 'Season of the Wish'], [/breach executable|enigma protocol/i, 'Episode: Echoes']];
    const a = ACT.find(([re]) => re.test(raw)); if (a) return a[1];
    if (/season pass reward/i.test(raw)) return SEAS[rv] || '';
    return '';
  }
  const CUR = {
    'The Desert Perpetual': ['raid', 'Antedate, Lance Ephemeral, Intercalary, Finite Maybe, The When and Where, Opaque Hourglass, Cusp Sempiternal, Starscape Null, The Ever-Present, Whirling Ovation'],
    "Salvation's Edge": ['raid', 'Nullify, Non-Denouement, Imminence, Summum Bonum, Forthcoming Deviance, Critical Anomaly, Euphony'],
    "Crota's End": ['raid', 'Song of Ir Yût, Fang of Ir Yût, Abyss Defiant, Swordbreaker, Oversoul Edict, Word of Crota, Necrochasm'],
    'Root of Nightmares': ['raid', "Briar's Contempt, Koraxis's Distress, Nessa's Oblation, Mykel's Reverence, Rufus's Fury, Acasia's Dejection, Conditional Finality"],
    "King's Fall": ['raid', "Doom of Chelchis, Qullim's Terminus, Smite of Merain, Defiance of Yasmin, Midha's Reckoning, Zaouli's Bane, Touch of Malice"],
    'Vow of the Disciple': ['raid', "Submission, Deliverance, Cataclysmic, Insidious, Forbearance, Lubrae's Ruin, Collective Obligation"],
    'Vault of Glass': ['raid', "Vision of Confluence, Found Verdict, Corrective Measure, Praedyth's Revenge, Fatebringer, Hezen Vengeance, Vex Mythoclast"],
    'Deep Stone Crypt': ['raid', 'Trustee, Succession, Heritage, Posterity, Bequest, Commemoration, Eyes of Tomorrow'],
    'Garden of Salvation': ['raid', "Zealot's Reward, Accrued Redemption, Prophet of Doom, Reckless Oracle, Ancient Gospel, Sacred Provenance, Omniscient Eye, Divinity"],
    'Last Wish': ['raid', 'Age-Old Bond, Apex Predator, Chattering Bone, Nation of Beasts, Techeun Force, The Supremacy, Transfiguration, Tyranny of Heaven, One Thousand Voices'],
    'Equilibrium': ['dungeon', 'Zealous Ideal, Voltaic Shade, Bitter End, Conspiracy Honed, Heirloom, High Tyrant, Sullen Claw'],
    'Sundered Doctrine': ['dungeon', "Unworthy, Unloved, Unsworn, Unvoiced, Finality's Auger"],
    "Vesper's Host": ['dungeon', 'VS Chill Inhibitor, VS Gravitic Arrest, VS Velocity Baton, VS Pyroelectric Propellant, Ice Breaker'],
    "Warlord's Ruin": ['dungeon', "Vengeful Whisper, Dragoncult Sickle, Indebted Kindness, Naeem's Lance, Buried Bloodline"],
    'Ghosts of the Deep': ['dungeon', 'No Survivors, New Pacific Epitaph, Cold Comfort, Greasy Luck, The Navigator'],
    'Spire of the Watcher': ['dungeon', 'Terminus Horizon, Long Arm, Seventh Seraph Carbine, Seventh Seraph Officer Revolver, Liminal Vigil, Wilderflight, Hierarchy of Needs'],
    'Duality': ['dungeon', 'Lingering Dread, The Epicurean, Stormchaser, Unforgiven, New Purpose, Fixed Odds, Heartshadow'],
    'Grasp of Avarice': ['dungeon', 'Matador 64, Hero of Ages, Eyasluna, 1000 Yard Stare, Gjallarhorn'],
    'Prophecy': ['dungeon', 'Relentless, Prosecutor, A Sudden Death, Adjudicator, Judgment, Darkest Before'],
    'Pit of Heresy': ['dungeon', 'Adamantite, Refusal of the Call, Psychopomp, Eyes Unveiled, Xenophage'],
    'The Shattered Throne': ['dungeon', 'Fractethyst, Canis Major, Chrysura Melo, Vulpecula, Wish-Ender'],
  };
  const DEST = {
    'the EDZ': 'Battle Scar, Cartesian Coordinate, Last Foray, Nasreddin, Parabellum, Scathelocke',
    'Nessus': 'Pluperfect, Pyroclastic Flow, Temporal Clause, The Deicide, Trophy Hunter, True Prophecy',
    'the Cosmodrome': 'Seventh Seraph Carbine, Seventh Seraph CQC-12, Seventh Seraph Officer Revolver, Seventh Seraph SAW, Seventh Seraph SI-2, Seventh Seraph VY-7',
    'the Dreaming City': 'Abide the Return, Retold Tale, Sleepless, Tigerspite, Twilight Oath, Vouchsafe, Waking Vigil',
    'the Moon': 'A Fine Memorial, Apostate, Arc Logic, Blasphemer, Dream Breaker, Every Waking Moment, Heretic, Loud Lullaby, Love and Death, Night Terror, One Small Step, Premonition, Tranquility',
    'Europa': 'Arctic Haze, Biting Winds, Bonechiller, Coriolis Force, Hailing Confusion, High Albedo, Subzero Salvo, Thermal Erosion',
    'the Throne World': "Come to Pass, Empirical Evidence, Father's Sins, Fel Taradiddle, Forensic Nightmare, Likely Suspect, Pointed Inquiry, Red Herring, Tarnation, The Enigma",
    'Neomuna': 'Circular Logic, Epochal Integration, Round Robin, Basso Ostinato, Dimensional Hypotrochoid, Iterative Loop, Phyllotactic Spiral, Synchronic Roulette, Volta Bracket',
    'the Pale Heart': 'Axial Lacuna, Bold Endings, Embraced Identity, False Idols, No Hesitation, Pro Memoria, Someday, The Call',
    'Kepler': "Agape, Giver's Blessing, Last Thursday, Precipial, Sublimation, Ulterior Observation",
    'the Lawless Frontier': 'All or Nothing, Compact Defender, M-17 "Fast Talker", Modified B-7 Pistol, Refurbished A499, Uncivil Discourse',
  };
  const EVT = [
    ['Solstice', 'Solstice Weapon Engram', 'Compass Rose, Crowning Duologue, Dawn Far Off, Festival Flight, Fortunate Star, Rapid Growth, Something New, Yeartide Apex'],
    ['Festival of the Lost', 'Eerie Weapon Engram', 'Acosmic, Arcane Embrace, Gunburn, Horror Story, Hushed Whisper, Mechabre'],
    ['The Dawning', 'Dawning Weapon Engram', 'Albedo Wing, Fimbulwinter Stitch, Mistral Lift, Permafrost, Stay Frosty, Zephyr'],
    ['Guardian Games', 'Guardian Games Weapon Engram', 'Hullabaloo, Keraunios, Taraxippos, The Beacon, The Title, Triple Laureate'],
    ['', 'Reclamation: Events Weapon Engram', 'Folded Root, Phoneutria Fera, Ribbontail, Romantic Death, Submersion, Synanceia, Trachinus'],
    ['', 'Lawless: Events Weapon Engram', 'Action Item, Gizmo Weft, Hardline Cut, King Orfeo, Micromort, Sixth Sense, The Heron'],
  ];
  const EVTW = {}; for (const [e, g, l] of EVT) l.split(', ').forEach((w) => { EVTW[w.toLowerCase()] = { e, g }; });
  const ACTW = {}; for (const [a, l] of Object.entries({
    'Crucible Ops': 'Riptide, Mos Athanor IV, Retrofuturist, Anonymous Autumn, Last Perdition',
    'Iron Banner': "Tusk of the Boar, Frontier's Cry, Archon's Thunder, Riiswalker, Tinasha's Mastery, Peacebond, Allied Demand, The Hero's Burden, Claws of the Wolf, Jorum's Claw, Bite of the Fox",
    'Pantheon': 'Alone as a god, Bane of Sorrow, Threat Level',
  })) l.split(', ').forEach((w) => { ACTW[w.toLowerCase()] = a; });
  const ALSO = { succession: 'It also drops in Onslaught (Pinnacle Ops), at the end of every 10 waves, and you can attune to it there.', forbearance: 'It also drops in Onslaught (Pinnacle Ops), at the end of every 10 waves, and you can attune to it there.', "zaouli's bane": 'It also drops in Pantheon.', 'chattering bone': 'It also drops in Pantheon.', 'reckless oracle': 'It also drops in Pantheon.' };
  const EVOLD = { avalanche: 'The Dawning', glacioclasm: 'The Dawning', 'cold front': 'The Dawning', 'jurassic green': 'Festival of the Lost' };
  const DESTW = {}; for (const [a, l] of Object.entries(DEST)) l.split(', ').forEach((w) => { DESTW[w.toLowerCase().replace(/[’]/g, "'")] = a; });
  const ZAV = new Set("Shadow Price, Loaded Question, PLUG ONE.1, Rake Angle, Wild Style, Wendigo GL3, Warden's Law, Scintillation, Cruel Mercy, Mindbender's Ambition, Buzzard, Uzume RR4, Duty Bound, A Good Shout, Sarpedon-D, Horror's Least, Oxygen SR3, Forced Memorializer, Seraphine Haze, Pre Astyanax IV, Lionfish-4FR, Theodolite, Outrageous Fortune".toLowerCase().split(', '));
  const PIN = new Set("The Hothead, D.F.A., The Slammer, Lotus-Eater, The Palindrome, Mint Retrograde, Adored, Null Composure, Salvager's Salvo, Whatchamacallit, Ouster Engine".toLowerCase().split(', '));
  const TRI = new Set("Igneous Hammer, The Messenger, Shayura's Wrath, The Summoner, The Inquisitor, Astral Horizon, Corundum Hammer, The Martlet, Reed's Regret, Yesterday's Question, Forgiveness, Aisha's Embrace, The Scholar, Exile's Curse, Sola's Scar, Exalted Truth, Eye of Sol, The Immortal, Aisha's Care, Cataphract GL3, Willful Hamartia".toLowerCase().split(', '));
  const CURW = {}; for (const [a, [t, l]] of Object.entries(CUR)) l.split(', ').forEach((w) => { CURW[w.toLowerCase().replace(/[’]/g, "'")] = { a, t }; });
  const curOf = (name) => CURW[String(name || '').toLowerCase().replace(/\s*\((adept|timelost|harrowed)\)\s*$/, '').replace(/[’]/g, "'").trim()] || null;
  const normN = (x) => String(x || '').toLowerCase().replace(/\s*\((adept|timelost|harrowed)\)\s*$/, '').replace(/[’]/g, "'").trim();
  let GLOOT = null;
  function curLoot(raw) {
    if (!GLOOT) GLOOT = (window.GT_GUIDES || []).filter((g) => /raid|dungeon/i.test(g.type || '')).map((g) => {
      const L = new Set(), show = new Set();
      const add = (x) => { const n = typeof x === 'string' ? x : x && x.n; if (!n || /armor$/i.test(n)) return; L.add(normN(n)); show.add(n); };
      (g.lootAll || []).forEach(add); (g.enc || []).forEach((e) => (e.loot || []).forEach(add));
      return { n: g.n, keys: [g.n, ...(g.k || [])].map((x) => String(x).toLowerCase()), L, show };
    }).filter((g) => g.L.size >= 5);
    const r = String(raw).toLowerCase();
    const ca = Object.keys(CUR).find((a) => r.includes(a.toLowerCase().replace(/^the /, '')));
    if (ca) { const show = new Set(CUR[ca][1].split(', ')); return { n: ca, L: new Set([...show].map((x) => normN(x))), show }; }
    return GLOOT.find((g) => g.keys.some((k) => r.includes(k))) || null;
  }
  function howTo0(d) {
    const r = howTo00(d);
    if (!r || !r.gone || !/exotic/i.test(d.r || '') || /\((adept|timelost|harrowed)\)\s*$/i.test(String(d.n || ''))) return r;
    const raw = String(d.src || '').replace(/^source:\s*/i, '');
    if (/season pass|rewards pass/i.test(raw)) return { t: 'Exotic Archive (Monument to Lost Lights) in the Tower.', pre: 'It was a Season Pass reward; past seasons\' exotics are sold there now.', soft: 1 };
    if (/pre-?order|deluxe|edition/i.test(raw)) return { t: 'An edition or pre-order bonus.', pre: 'It unlocks in Collections if you own that edition.', soft: 1 };
    return { t: tidySrc(raw) + '.', pre: 'Exotics stay obtainable once you own the content. Check the Exotic Archive in the Tower and Xûr too.', soft: 1 };
  }
  function howTo00(d) {
    const raw = String(d.src || '').replace(/^source:\s*/i, '').replace(/^random perks:\s*/i, '').replace(/this item cannot be reacquired from (?:the )?collections\.?/i, '').trim(), name = String(d.n || '').trim();
    const base = name.replace(/\s*\((adept|timelost|harrowed)\)\s*$/i, '').toLowerCase();
    const q = EXQ[base];
    const X = XSRC[base]; if (X) return X;
    if (/\((adept|timelost|harrowed)\)\s*$/i.test(name)) {
      const bn = name.replace(/\s*\((adept|timelost|harrowed)\)\s*$/i, ''), c = curOf(bn);
      if (c && /raid/i.test(c.t)) return { t: `${c.a} raid on Master, when it is the featured raid.`, pre: 'Adept copies drop from its encounter challenges on Master, and only while it is the featured raid. You can also buy them with Spoils of Conquest.', how: '' };
      if (TRI.has(base) || /trials/i.test(raw)) return { t: 'Trials of Osiris: go Flawless (the Lighthouse).', pre: 'Adept copies come from the Lighthouse.', how: 'Win seven matches on one card without a loss, then open the chest at the Lighthouse.' };
      return { t: 'No longer drops.', pre: `Master dungeons and Grandmaster Ops give Tier 5 copies now instead of Adepts. Look up ${bn} for where Tier 5 copies drop.`, gone: 1 };
    }
    if (TRI.has(base)) return { t: 'Trials of Osiris.', pre: 'In the weekly pools or the Lighthouse chest.' + ((d.att || []).some((a) => /trials/i.test(a)) ? ' You can also attune to it.' : ''), how: 'Win Trials matches and rank up with Saint-14; a flawless card gives a Tier 4 copy.' };
    if (ZAV.has(base)) return { t: 'Pinnacle Ops: Commander Zavala\'s rank-up packages or his tiered focusing.', pre: 'The old Nightfall weapons only come from Zavala now.', how: '' };
    if (PIN.has(base)) return { t: 'Pinnacle Ops.', pre: '', how: '' };
    { const dn = DESTW[base]; if (dn && !isOld(d)) return { t: `${dn.charAt(0).toUpperCase() + dn.slice(1)}: public events, patrols and Lost Sectors there.`, pre: /kepler|lawless|pale heart/i.test(dn) ? '' : 'Public events are one of the best ways, and Heroic ones give better copies.', how: '' }; }
    if (q && !isOld(d)) return { t: q[0] + '.', pre: q[1] };
    { const ev = !isOld(d) && EVTW[base.replace(/[\u2019]/g, "'")]; if (ev) return ev.e ? { t: `${ev.e}, or any time of year from the Tenet of Bravery in the Tower.`, pre: `The Tenet of Bravery sells the ${ev.g} for Legendary Marks, and this is one of the weapons in it.`, how: '' } : { t: `Buy the "${ev.g}" from the Tenet of Bravery in the Tower, for Legendary Marks.`, pre: 'This is one of the seven weapons in that engram.', how: '' }; }
    if (EVOLD[base]) return { t: 'No longer drops.', pre: `It is an old ${EVOLD[base].replace(/^The /, '')} weapon, and it isn't in that event's engrams any more.`, gone: 1 };
    { const c = curOf(name); if (c && !isOld(d)) { const ad = /\((adept|timelost|harrowed)\)\s*$/i.test(name), t = `${c.a} ${c.t}` + (ad ? ', on Master difficulty' : ''); return { t: t + '.', pre: (!ad && ALSO[base]) || '', how: howDo(t, ad) }; } }
    const adeptN = /\((adept|timelost|harrowed)\)\s*$/i.test(name);
    if (!adeptN && d.att && d.att.length) { const a0 = d.att[0], W = d.att.includes('World'), run = /world/i.test(a0) ? 'then play anything that gives world drops' : 'then play ' + a0; return { t: d.att.map((a) => (a === 'World' ? 'World drop: Legendary engrams from almost anything you play' : a === 'Onslaught' ? 'Onslaught (Pinnacle Ops), at the end of every 10 waves' : a)).join(' or ') + '.', pre: (W ? 'Contest of Elders and The Coil drop it too. ' : '') + 'You can attune to it.', how: `Attuning raises its drop chance a lot: Inventory > Accessories > ${a0} Attunement, pick this weapon, ${run}. Only one weapon can be attuned at a time.` }; }
    { const ac = !adeptN && !isOld(d) && ACTW[base.replace(/[\u2019]/g, "'")]; if (ac) return { t: ac + '.', pre: ac === 'Pantheon' ? 'The bosses change every week and each one has its own weapons. Aunor Mahal also sells it for Spoils of Conquest.' : '', how: howDo(ac, false) }; }
    if (d.lt) d = { ...d, lt: d.lt.filter((x) => !/pantheon/i.test(x)) };
    if (d.lt && d.lt.length) { const t = d.lt.join(' or '); return { t: t + '.', pre: '', how: howDo(t, adeptN) }; }
    const sn = !adeptN && /legendary/i.test(d.r || '') ? seasonOf(raw, d.rv || 0) : '', sw = sn && SEAW[sn];
    if (sw && sw[0] === 'm') return { t: `Pinnacle Ops: ${sw[1]}, with the Classic Collector modifier on.`, pre: `It comes from ${sn}.`, how: 'Classic Collector puts that season\'s weapons back into the mission\'s drops, red borders included, so it is how you finish the pattern.' };
    if (sw && sw[0] === 'x') return { t: 'Xûr can sell it: it is in his rotating stock, so check what he has.', pre: `It comes from ${sn}; those weapons are only sold by Xûr now.`, how: '' };
    if (sw && sw[0] === 'd') return { t: sw[1].charAt(0).toUpperCase() + sw[1].slice(1) + '.', pre: `It comes from ${sn}.`, how: 'Its red borders (patterns) drop there now.' };
    if (GONE.test(raw) || isOld(d)) return { t: 'No longer drops.', pre: isOld(d) ? 'The newest version does: pick Newest above.' : '', gone: 1 };
    if (/^(?:grandmaster )?nightfalls?\.?$|nightfall strike|^nightfall\b/i.test(raw) && !/legendary engrams/i.test(raw)) return { t: 'No longer drops.', pre: 'The Nightfall playlist was retired in update 9.7.0, and this weapon isn\'t in Zavala\'s Pinnacle Ops list.', gone: 1 };
    if (/^(?:exploring |activities in )?(?:the )?(?:moon|europa|neomuna|pale heart|throne world|dreaming city|european dead zone|edz|cosmodrome|nessus|kepler)\b/i.test(raw)) return { t: 'No longer drops.', pre: `It isn't in that destination's current loot (${tidySrc(raw).replace(/\.$/, '')}).`, gone: 1 };
    if (/trials of osiris|purchase from lord shaxx|competitive/i.test(raw) && !(d.att && d.att.length)) return { t: 'No longer drops.', pre: 'Older Trials and Crucible weapons left their activities and vendors; Xûr sells some of them.', gone: 1 };
    if (STALE.test(raw)) return { t: 'No longer drops.', pre: `It isn't in any current activity or vendor. It came from ${staleTxt(raw)}.`, how: isOld(d) ? '' : 'It can come back if Bungie reissues it. A copy you already have still works.', gone: 1 };
    { const vp = vaulted(raw); if (vp) return { t: 'No longer drops.', pre: `It came from ${vp}, which is no longer in the game.`, how: 'It can come back if Bungie reissues it. Until then, a copy you already have is the only one.', gone: 1 }; }
    if ((/raid|dungeon/i.test(raw) || Object.keys(CUR).some((k) => normN(k) === normN(raw.replace(/\.$/, '')))) && !/exotic/i.test(d.r || '')) {
      const g = curLoot(raw);
      if (g && !g.L.has(normN(name))) return { t: 'No longer drops.', pre: `Bungie's item data still says ${g.n}, but it isn't in ${g.n}'s loot anymore.`, how: `${g.n} drops ${[...g.show].slice(0, 6).join(', ')} now.`, gone: 1 };
    }
    if (!raw) {
      const oc = (d.cols || []).find((c) => /origin/i.test(c.label || '')), on = oc && oc.opts && oc.opts[0] ? oc.opts[0].n : '', hit = on && ORIGIN.find(([re]) => re.test(on));
      return hit ? { t: hit[1] + '.', pre: `Going by its ${on} origin trait.`, soft: 1 } : null;
    }
    let t = tidySrc(raw);
    if (/\((adept|timelost|harrowed)\)\s*$/i.test(name)) {
      if (/trials/i.test(t)) t = 'Trials of Osiris: go Flawless (the Lighthouse)';
      else if (/nightfall|grandmaster/i.test(t)) t = 'Grandmaster Nightfalls';
      else if (/raid|dungeon/i.test(t)) t += ', on Master difficulty';
      else t += ' (the hardest version, like Master)';
    }
    return { t: t + '.', pre: '', how: howDo(t, /\((adept|timelost|harrowed)\)\s*$/i.test(name)) };
  }
  function howTo(d) {
    const r = howTo0(d), vv = vendTxt(d.vs);
    if (!vv.length) return r;
    if (r && r.soft) return { t: vv[0] + '.', pre: [vv.length > 1 ? 'Also: ' + vv.slice(1).join('; ') + '.' : '', (/^Going by its /.test(r.pre || '') ? 'Its ' + r.pre.replace(/^Going by its /, '').replace(/\.$/, '') + ' points to ' + r.t.replace(/\.$/, '') + ' too.' : '')].filter(Boolean).join(' '), how: '' };
    if (!r || r.gone) return { t: vv[0] + '.', pre: vv.length > 1 ? 'Also: ' + vv.slice(1).join('; ') + '.' : '', how: r && r.pre && r.gone ? r.pre.replace(/^It isn't in any current activity or vendor\. /, 'It no longer drops anywhere. ') : '' };
    return { ...r, how: [r.how, 'Also: ' + vv.join('; ') + '.'].filter(Boolean).join(' ') };
  }
  window.__gtHowTo = howTo;
  const cardGone = (w) => { if (w.src === undefined) return false; try { const r = howTo({ n: w.n, r: w.r, rv: w.rv, src: w.src, att: w.att, lt: w.lt, ar: w.ar, cols: [], vs: w.vs || [] }); return !!(r && r.gone); } catch (e) { return false; } };
  function howDo(t, adept) {
    if (/\braid\b/i.test(t)) return adept ? 'Adept copies only drop there: finish its encounters on Master (the weekly featured raid can drop it more often).' : 'It drops in that raid: finish its encounters (the weekly featured raid can drop it more often).';
    if (/\bdungeon\b/i.test(t)) return adept ? 'Adept copies only drop there: finish its encounters on Master (the weekly featured dungeon can drop it more often).' : 'It drops in that dungeon: finish its encounters (the weekly featured dungeon can drop it more often).';
    if (/emissary of the nine/i.test(t)) return '';
    if (/trials/i.test(t)) return adept ? 'Win seven matches on one card without a loss, then open the chest at the Lighthouse.' : 'Win Trials matches and rank up with Saint-14 in the Tower.';
    if (/grandmaster/i.test(t)) return 'Adept copies only drop from Grandmaster Nightfalls.';
    if (/nightfall/i.test(t)) return '';
    if (/iron banner/i.test(t)) return 'Play Iron Banner matches while it is on and rank up with Saladin.';
    if (/gambit/i.test(t)) return 'Play Gambit matches and rank up with the Drifter.';
    if (/crucible/i.test(t)) return 'Play Crucible matches and rank up with Lord Shaxx.';
    if (/vanguard|strike/i.test(t)) return 'Play Pinnacle Ops and rank up with Zavala.';
    if (/exotic engram|xûr|xur/i.test(t)) return 'Open Exotic engrams, or check what Xûr is selling this weekend.';
    if (/lost sector/i.test(t)) return 'Run that lost sector on the difficulty listed (Expert or higher drops the most). It is the featured one only on some days: check Activity > Rotations for today\'s.';
    const D = [[/european dead zone|\bedz\b/i, 'the European Dead Zone', 'Devrim Kay in Trostland'], [/nessus/i, 'Nessus', 'Failsafe'], [/\bmoon\b/i, 'the Moon', 'Eris Morn'], [/europa/i, 'Europa', 'Variks'], [/cosmodrome/i, 'the Cosmodrome', 'Shaw Han'], [/dreaming city/i, 'the Dreaming City', 'Petra Venj'], [/throne world/i, "Savathûn's Throne World", 'Fynch'], [/neomuna/i, 'Neomuna', 'Nimbus'], [/pale heart/i, 'the Pale Heart', ''], [/kepler/i, 'Kepler', '']].find(([re]) => re.test(t));
    if (D) return `It drops from what you do on ${D[1]}: public events, patrols, Lost Sectors and chests there${D[2] && /rank-?up/i.test(t) ? `, plus ${D[2]}'s rank-up packages` : ''}. Today's Lost Sectors are in Activity > Rotations.`;
    return '';
  }
  const SUGGEST = ['Rampage', 'Kill Clip', 'Incandescent', 'Repulsor Brace', 'Hand Cannon', 'Exotic helmet', 'Hunter cloak', 'Warlock bond'];

  const s = document.createElement('section'); s.id = 'finder'; s.className = 'gdark'; vsec.parentNode.appendChild(s);
  const b = document.createElement('button'); b.textContent = 'Finder'; b.dataset.t = 'finder';
  const after = nav.querySelector('[data-t=wishmaker]') || nav.querySelector('[data-t=godrolls]'); nav.insertBefore(b, after ? after.nextSibling : null);
  b.onclick = () => { window.show('finder'); };

  const css = document.createElement('style');
  css.textContent = `
:root[data-gsec="finder"] main > #finder{max-width:none!important;margin:0!important;zoom:1!important;padding:12px 16px 28px}
#finder{color:#e6e7ea}
.fvd .fvclr{display:block;margin:8px 0 2px;padding:8px 10px;border-radius:8px;background:rgba(94,200,229,.08);border-left:2px solid #5ec8e5;color:#cfe3ff;font-size:12.5px;line-height:1.45}.fvd .fvclr b{display:block;color:#5ec8e5;font-size:11px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}
#finder .rfw{display:flex;flex-direction:column;gap:12px;margin-top:14px}
#finder .rfintro{color:#aeb4bd;font-size:13.5px;margin:0}
#finder .rfgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
#finder .rfg{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--g-line,#2b2e33);border-radius:12px;background:var(--g-panel,#1a1c20)}
#finder .rfg>b{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#8b929c}
#finder .rfg.has{border-color:color-mix(in srgb,#5ec8e5 50%,transparent)}
#finder .rfchips{display:flex;flex-wrap:wrap;gap:6px}
#finder .rfchip{display:inline-flex;align-items:center;gap:6px;padding:4px 6px 4px 4px;border-radius:8px;background:color-mix(in srgb,#5ec8e5 16%,transparent);color:#fff;font-size:13px}
#finder .rfchip img{width:20px;height:20px;border-radius:4px}#finder .rfchip button{all:unset;cursor:pointer;color:#9aa1ab;font-size:15px;line-height:1;padding:0 2px}#finder .rfchip button:hover{color:#fff}
#finder .rfchip+.rfor{font-size:11px;color:#8b929c}
#finder .rfg input{height:36px;margin:0!important;border-radius:9px!important;padding:0 10px!important;font-size:13.5px;box-sizing:border-box;width:100%}
#finder .rff{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border:1px solid var(--g-line,#2b2e33);border-radius:12px;background:var(--g-panel,#1a1c20)}
#finder .rff select{height:34px;margin:0!important;border-radius:9px!important;font-size:13px;max-width:190px}
#finder .rff label{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#cfd2d8;white-space:nowrap}
#finder .rff .rfclr{margin-left:auto}
#finder .fdtag.mt{background:color-mix(in srgb,#5ec8e5 18%,transparent);color:#cdeefa}#finder .fdtag.mt i{font-style:normal;color:#8fb6c4;margin-left:4px}
#finder .fdw{max-width:none;margin:0 0 32px}
#finder .rfst>b{font-size:13px;color:#fff}#finder .rfst small{color:#8b929c;font-size:12.5px}#finder .rfs{display:inline-flex;align-items:center;gap:6px}#finder .rfs em{font-style:normal;color:#8b929c;font-size:12.5px}#finder .rfs input{width:72px;height:34px;margin:0!important;border-radius:9px!important;padding:0 8px!important;box-sizing:border-box}#finder .rfs button:not(.g){all:unset;cursor:pointer;color:#9aa1ab;font-size:18px;padding:0 6px}#finder .rfs button:not(.g):hover{color:#fff}
#finder .fdtag.st{background:rgba(232,184,74,.16);color:#ffe2a0}#finder .fdtag.st i{font-style:normal;font-weight:700;color:#fff;margin-left:5px}
#finder .fdcw{position:relative;display:flex;min-width:0}#finder .fdcw>.fdc{flex:1;min-width:0}#finder .fdcw .fdn{padding-right:30px}#finder .rff select{padding-top:0!important;padding-bottom:0!important;line-height:32px}#finder .rfst button.g{white-space:nowrap}#finder .fdcmp{position:absolute;top:12px;right:12px;z-index:1;width:30px;height:30px;min-width:0;min-height:0;padding:0!important;margin:0;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid var(--g-line,#3a3d43);background:rgba(0,0,0,.35);color:#c9ced6;cursor:pointer}#finder .fdcmp:hover{color:#fff;border-color:#6a707a}#finder .fdcmp.on{background:#e8b84a;border-color:#e8b84a;color:#1a1206;font-weight:700}
#fdcb{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:8800;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 32px);box-sizing:border-box;padding:10px 12px;border:1px solid var(--g-line,#3a3d43);border-radius:14px;background:var(--g-solid,#14161b);box-shadow:0 14px 40px rgba(0,0,0,.6);color:#fff}#fdcb span{display:inline-flex;align-items:center;gap:8px;padding:4px 4px 4px 6px;border-radius:9px;background:rgba(255,255,255,.07);font-size:13px}#fdcb img{width:28px;height:28px;border-radius:5px}#fdcb span button{all:unset;cursor:pointer;padding:2px 8px;font-size:17px;color:#a9afb9}#fdcb span button:hover{color:#fff}:root[data-uin="orbit"]:not(.gtnarrow) #fdcb{bottom:96px}
#fdcm{position:fixed;inset:0;z-index:9200;display:flex;align-items:flex-start;justify-content:center;padding:4vh 16px;box-sizing:border-box;background:rgba(5,6,8,.74);overflow:auto;outline:0}#fdcm .fcp{width:min(1320px,100%);max-height:92vh;display:flex;flex-direction:column;box-sizing:border-box;padding:18px 22px 22px;border-radius:16px;border:1px solid var(--g-line,#3a3d43);background:var(--g-solid,#14161b);color:#e6e7ea}#fdcm .fch{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}#fdcm .fch h3{margin:0;font-size:21px;color:#fff}#fdcm .fvx{position:static;width:36px;height:36px;border-radius:9px;border:1px solid var(--g-line,#3a3d43);background:rgba(255,255,255,.05);color:#fff;cursor:pointer}
#fdcm .fcg{display:grid;grid-template-columns:150px repeat(var(--n),minmax(210px,1fr));overflow:auto;min-height:0}#fdcm .fcg>div{padding:7px 12px;border-bottom:1px solid rgba(255,255,255,.06);font-size:14px;min-width:0}#fdcm .fcl{color:#a9afb9;position:sticky;left:0;background:var(--g-solid,#14161b);z-index:1}#fdcm .fct{display:flex;gap:12px;align-items:flex-start;position:sticky;top:0;z-index:2;background:var(--g-solid,#14161b)}#fdcm .fcg>.fcl:first-child{top:0;z-index:3}#fdcm .fct .fdic{position:relative;width:56px;height:56px;flex:none;border-radius:8px;overflow:hidden}#fdcm .fct .fdic img{position:absolute;inset:0;width:100%;height:100%}#fdcm .fct b{display:block;font-size:16px;color:#fff}#fdcm .fct small{display:flex;gap:5px;flex-wrap:wrap;color:#a9afb9;font-size:12.5px;margin:2px 0 6px}#fdcm .fct small i{font-style:normal}
#fdcm .fcs{grid-column:1/-1;display:flex;gap:10px;align-items:baseline;padding-top:16px!important;font-weight:700;color:#fff;font-size:15px!important}#fdcm .fcs small{font-weight:400;color:#a9afb9;font-size:12.5px}#fdcm .fcc:has(>em){display:flex;align-items:center;gap:10px}#fdcm .fcc>b{min-width:34px;color:#e6e7ea;font-variant-numeric:tabular-nums}#fdcm .fcc>b.top{color:#ffd77a}#fdcm .fcc>em{flex:1;height:7px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}#fdcm .fcc>em i{display:block;height:100%;background:#aeb4bd}#fdcm .fcc>b.top+em i{background:#e8b84a}#fdcm .fcn{color:#7d838d}
#fdcm .fcks{display:flex;flex-wrap:wrap;gap:5px}#fdcm .fcks span{display:inline-flex;align-items:center;gap:5px;padding:2px 9px 2px 3px;border-radius:8px;background:rgba(255,255,255,.06);font-size:13px}#fdcm .fcks img{width:22px;height:22px}#fdcm .fcks .all{background:rgba(94,200,229,.2);color:#cdeefa}
@media (max-width:640px){#fdcm{padding:8px}#fdcm .fcp{padding:12px}#fdcm .fcg{grid-template-columns:92px repeat(var(--n),minmax(170px,1fr))}#fdcm .fcg>div{padding:6px 8px}#fdcb{bottom:84px;flex-wrap:nowrap;padding:8px}#fdcb span b{display:none}html #fdcb{gap:5px}html #fdcb span{padding:3px;gap:0}html #fdcb span button{padding:4px 3px}html #fdcb img{width:24px;height:24px}html #fdcb .b,html #fdcb .g{flex:none;min-height:36px;white-space:nowrap;padding:0 9px!important;font-size:12.5px;min-width:0}html #finder .fdm{display:flex;width:100%;box-sizing:border-box}html #finder .fdm button{flex:1 1 auto;min-width:0;padding:0 3px!important;font-size:12px;white-space:nowrap}}
#finder .fdh{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:14px;padding:22px 24px;border:1px solid var(--g-line,#2b2e33);border-radius:16px;background:radial-gradient(70% 140% at 100% 0,color-mix(in srgb,#5ec8e5 14%,transparent),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,0)),var(--g-panel,#16181c)}
#finder .fdh h2{margin:0 0 4px!important;padding:0!important;border:0!important;font-size:30px;line-height:1.1;color:#fff;letter-spacing:-.01em;text-transform:none}
#finder .fdh p{margin:0;color:#aeb4bd;font-size:14px}
#finder .fdq{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#finder .fdq input{flex:1 1 320px;min-width:0;height:44px;margin:0!important;font-size:15px;border-radius:12px!important;padding:0 14px!important;box-sizing:border-box}
#finder .fdm{display:inline-flex;border:1px solid var(--g-line,#2b2e33);border-radius:12px;overflow:hidden}
#finder .fdm button{border:0!important;border-radius:0!important;padding:0 14px!important;height:42px;font-size:13.5px;font-weight:600;letter-spacing:0!important;text-transform:none!important;background:transparent!important;color:#aeb4bd!important}
#finder .fdm button.on{background:color-mix(in srgb,#5ec8e5 18%,transparent)!important;color:#fff!important}
#finder .fdsug{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;color:#8b929c}
#finder .fdsug button{border-radius:999px!important;padding:4px 12px!important;font-size:12.5px;letter-spacing:0!important;text-transform:none!important}
#finder h3.fdt{margin:22px 2px 10px!important;padding:0!important;border:0!important;font-size:15px;font-weight:700;color:#cfd5de;text-transform:none;letter-spacing:0}
#finder h3.fdt small{font-weight:500;color:#8b929c;margin-left:6px}
#finder .fdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
#finder .fdc{--gc:#b07cff;position:relative;display:flex;flex-direction:column;gap:10px;padding:14px 16px 15px;border-radius:16px;border:1px solid var(--g-line,#2b2e33);background:radial-gradient(90% 70% at 100% 0,color-mix(in srgb,var(--gc) 12%,transparent),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.03),rgba(255,255,255,0)),var(--g-panel,#16181c);cursor:pointer;text-align:left;color:inherit;transition:transform .12s ease,border-color .12s ease,box-shadow .12s ease}
#finder .fdc:hover,#finder .fdc:focus-visible{transform:translateY(-2px);border-color:color-mix(in srgb,var(--gc) 55%,var(--g-line,#2b2e33));box-shadow:0 10px 26px rgba(0,0,0,.35);outline:none}
#finder .fdct{display:flex;gap:12px;align-items:center}
#finder .fdic{position:relative;flex:none;width:56px;height:56px;border-radius:6px;overflow:hidden;border:2px solid var(--gc);background:#0d0f13}
#finder .fdic img{width:100%;height:100%;display:block}
#finder .fdic img.wm{position:absolute;inset:0}
#finder .fdn{min-width:0}
#finder .fdn b{display:block;font-size:17px;color:#fff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#finder .fdn small{display:block;margin-top:2px;color:#9aa1ab;font-size:12.5px}
#finder .fdn small i{font-style:normal;margin:0 5px;opacity:.6}
#finder .fdtags{display:flex;flex-wrap:wrap;gap:6px}
#finder .fdtag{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;color:#cfd3da;padding:2px 9px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}
#finder .fdtag.col{color:#35e3cf;border-color:color-mix(in srgb,#35e3cf 40%,transparent);background:color-mix(in srgb,#35e3cf 10%,transparent)}
#finder .fdtag.old{color:#ffd27a;border-color:color-mix(in srgb,#ffd27a 40%,transparent);background:color-mix(in srgb,#ffd27a 9%,transparent)}
#finder .fdtag.gone,#fdm .tag.gone{color:#ff9b93;border-color:color-mix(in srgb,#ff6b5e 45%,transparent);background:color-mix(in srgb,#ff6b5e 11%,transparent)}
#finder .fdtag.own{color:#9fe0a8;border-color:color-mix(in srgb,#5fd38a 40%,transparent);background:color-mix(in srgb,#5fd38a 9%,transparent)}
#finder .fdp{--gc:#5ec8e5}
#finder .fdp .fdic{border-radius:50%;border-width:1px;border-color:rgba(255,255,255,.18)}
#finder .fdp p{margin:0;font-size:12.5px;line-height:1.45;color:#9aa1ab;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#finder .fdempty{padding:40px 20px;text-align:center;color:#9aa1ab;border:1px dashed var(--g-line,#2b2e33);border-radius:16px;margin-top:18px}
#finder .fdback{display:inline-flex;align-items:center;gap:6px;margin:16px 0 0;border-radius:10px!important;padding:6px 12px!important;font-size:13px;letter-spacing:0!important;text-transform:none!important}
#finder .fdph{display:flex;gap:16px;align-items:flex-start;margin-top:14px;padding:18px 20px;border-radius:16px;border:1px solid color-mix(in srgb,#5ec8e5 40%,var(--g-line,#2b2e33));background:radial-gradient(70% 120% at 100% 0,color-mix(in srgb,#5ec8e5 14%,transparent),transparent 60%),var(--g-panel,#16181c)}
#finder .fdph img{width:64px;height:64px;border-radius:50%;flex:none;background:#0d0f13;border:1px solid rgba(255,255,255,.18)}
#finder .fdph h3{margin:0!important;padding:0!important;border:0!important;font-size:24px;color:#fff;text-transform:none;letter-spacing:0}
#finder .fdph small{display:block;color:#8fd9ea;font-size:12.5px;font-weight:700;margin:2px 0 6px}
#finder .fdph p{margin:0;color:#c3c9d2;font-size:14px;line-height:1.5;max-width:80ch}
#finder .fdfl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0 0}
#finder .fdfl select{width:auto!important;min-height:40px;height:auto!important;margin:0!important;padding:6px 32px 6px 12px!important;line-height:1.3;box-sizing:border-box}#finder .fdfl input{margin:0!important}
#finder .fdfl label{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#aeb4bd;white-space:nowrap;cursor:pointer}#finder .fdfl label input{width:16px!important;height:16px!important;min-width:0!important;flex:none;padding:0!important}
#finder .fdl{padding:30px;text-align:center;color:#9aa1ab}
html.gtfdopen,html.gtfdopen body{overflow:hidden!important;overscroll-behavior:none}#fdm:focus{outline:none}
#fdm{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;position:fixed;inset:0;z-index:70;background:rgba(4,6,10,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:calc(max(24px,4vh) + var(--gt-sat,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto}
#fdm .fvp{--gc:#b07cff;position:relative;width:min(1080px,100%);border-radius:20px;border:1px solid color-mix(in srgb,var(--gc) 40%,var(--g-line,#2b2e33));background:radial-gradient(70% 60% at 100% 0,color-mix(in srgb,var(--gc) 14%,transparent),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,0) 30%),var(--g-panel,#15171b);box-shadow:0 30px 80px rgba(0,0,0,.6);padding:20px 22px 22px;color:#e8ecf2}
#fdm.enter .fvp{animation:fdIn .18s ease-out}
@keyframes fdIn{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:none}}
#fdm button{letter-spacing:0!important;text-transform:none!important;font-family:inherit}
#fdm .fvh{display:flex;gap:16px;align-items:center}
#fdm .fvh .fdic{position:relative;flex:none;width:72px;height:72px;border-radius:8px;overflow:hidden;border:2px solid var(--gc);background:#0d0f13}
#fdm .fvh .fdic img{width:100%;height:100%;display:block}
#fdm .fvh .fdic img.wm{position:absolute;inset:0}
#fdm .fvn{flex:1;min-width:0}
#fdm .fvn h3{margin:0;font-size:24px;line-height:1.15;color:#fff;font-weight:800;text-transform:none;border:0;padding:0;letter-spacing:.01em}
#fdm .fvn small{display:block;margin:3px 0 8px;color:#a3aab4;font-size:13px}
#fdm .fvn small i{font-style:normal;margin:0 5px;opacity:.6}
#fdm .fvb{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#fdm .pill{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:0;text-transform:none;color:var(--gc);background:color-mix(in srgb,var(--gc) 16%,transparent);border:1px solid color-mix(in srgb,var(--gc) 45%,transparent)}
#fdm .tag{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;color:#cfd5de;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
#fdm .tag img{width:16px;height:16px}
#fdm .fvx{align-self:flex-start;flex:none;width:38px;height:38px;border-radius:12px;padding:0!important;font-size:16px}
#fdm .fvv{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:14px 0 0;font-size:12.5px;color:#9aa1ab}
#fdm .fvv button{display:inline-flex;align-items:center;gap:6px;border-radius:10px!important;padding:4px 10px!important;font-size:12.5px;min-height:30px}
#fdm .fvv button img{width:18px;height:18px;border-radius:3px}
#fdm .fvv button.on{border-color:var(--gc)!important;background:color-mix(in srgb,var(--gc) 14%,transparent)!important;color:#fff!important}
#fdm .fvgod{margin:14px 0 0;padding:14px 16px;border-radius:12px;background:rgba(255,255,255,.045);border:1px solid var(--g-line,#2b2e33)}#fdm .fvgod h4{margin:0 0 8px;font-size:16px;color:#fff}
#fdm .fvgr{display:grid;grid-template-columns:140px minmax(0,1fr);gap:10px;padding:8px 0;border-top:1px solid var(--g-line,#2b2e33);font-size:13.5px;line-height:1.5;color:#cdd3dc}#fdm .fvgr>b{color:#fff}#fdm .fvgm{display:flex;width:max-content;margin-top:7px;border:1px solid var(--g-line,#2b2e33);border-radius:9px;overflow:hidden}#fdm .fvgm button{all:unset;box-sizing:border-box;padding:4px 10px;font-size:12px;font-weight:600;color:#aeb4bd;cursor:pointer}#fdm .fvgm button:hover{color:#fff}#fdm .fvgm button:focus-visible{outline:2px solid #fff;outline-offset:-2px}#fdm .fvgm button.on{background:var(--g-accent,#7ab8e8);color:var(--g-on-accent,#0b0d10)}#fdm .fvgr small{display:block;margin-top:5px;color:var(--mute,#9aa1ab);font-size:12.5px}#fdm .fvgo{display:inline-flex;flex-wrap:wrap;align-items:center;margin-right:8px}#fdm .fvgo i{font-style:normal;color:var(--mute,#9aa1ab);margin:0 6px 6px 0}#fdm .fvgn{color:var(--mute,#9aa1ab)}#fdm .fvgod .ok{color:#7fdc9a}
#fdm .fvgp{display:inline-flex;align-items:center;gap:6px;margin:0 6px 6px 0;padding:3px 10px 3px 4px;border-radius:999px;background:rgba(255,255,255,.07);color:#fff}#fdm .fvgp img{width:24px;height:24px;border-radius:50%}#fdm .fvgp em{font-style:normal;color:var(--g-accent,#7ab8e8);font-weight:700}
@media (max-width:640px){#fdm .fvgr{grid-template-columns:1fr;gap:4px}}
#fdm .fvfr{margin:14px 0 0;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid var(--g-line,#2b2e33);border-left:3px solid var(--gc);font-size:13.5px;line-height:1.5;color:#cdd3dc}
#fdm .fvfr b{color:#fff}
#fdm .fvget{margin-top:14px}
#fdm .fvcols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;margin:16px 0 0}
#fdm .fvc{min-width:0;display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:14px;background:rgba(0,0,0,.18);border:1px solid var(--g-line,#2b2e33)}
#fdm .fvc h5{margin:0 0 2px;font-size:12px;font-weight:700;letter-spacing:0;text-transform:none;color:#9aa1ab}
#fdm .fvc h5 small{font-weight:600;letter-spacing:0;text-transform:none;color:#6f7782;margin-left:4px}
#fdm .fvos{display:flex;flex-direction:column;gap:5px}
#fdm .fvo{display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:5px 8px!important;border-radius:10px!important;border:1px solid transparent!important;background:rgba(255,255,255,.03)!important;color:#dfe4ea!important;text-align:left;font-size:13.5px;font-weight:600;cursor:pointer}
#fdm .fvo:hover{background:rgba(255,255,255,.07)!important}
#fdm .fvo img{width:30px;height:30px;border-radius:50%;flex:none;background:#0d0f13;border:1px solid rgba(255,255,255,.14)}
#fdm .fvo span{flex:1;min-width:0;line-height:1.2;overflow-wrap:break-word;word-break:normal;hyphens:auto}
#fdm .fvo.on{border-color:color-mix(in srgb,var(--gc) 55%,transparent)!important;background:color-mix(in srgb,var(--gc) 10%,transparent)!important;color:#fff!important}
#fdm .fvo.hl{border-color:#35e3cf!important;background:color-mix(in srgb,#35e3cf 9%,transparent)!important}
#fdm .fvget .fvpre{color:#cfd5de;font-weight:600}#fdm .fvget .fvhow{color:#b9c0ca}#fdm .fvd{overflow-wrap:anywhere;margin:4px 2px 0;font-size:12.5px;line-height:1.45;color:#a3aab4}
#fdm .fvd a{display:inline-block;margin-top:6px;color:#8fd9ea;font-weight:600;cursor:pointer;text-decoration:none}
#fdm .fvd a:hover{text-decoration:underline}
#fdm .fva{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:16px 0 0}
#fdm .fva button{border-radius:12px!important;padding:9px 16px!important;font-weight:700;font-size:14px}
#fdm .fvhint{margin:12px 2px 0;font-size:12.5px;color:#8b929c}
#fdm .fvorn{display:flex;gap:12px;align-items:center;margin-top:12px}#fdm .fvorn img{width:44px;height:44px;border-radius:6px;flex:none}
#fdm .fvah{margin:18px 0 8px;font-size:12px;letter-spacing:0;text-transform:none;color:#9aa1ab}
#fdm .fvar{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;margin-bottom:6px;border-radius:10px;background:rgba(255,255,255,.035);border-left:2px solid var(--gc)}
#fdm .fvai{position:relative;flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#2c2f35,#15171a);border:1px solid color-mix(in srgb,var(--gc) 55%,transparent)}#fdm .fvai img{width:26px;height:26px;object-fit:contain}#fdm .fvai i{position:absolute;right:-4px;bottom:-4px;min-width:17px;height:17px;border-radius:9px;background:#e8c74a;color:#16181b;font:700 11px/17px system-ui,sans-serif;text-align:center;font-style:normal;box-shadow:0 0 0 2px var(--g-panel,#1a1c20)}#fdm .fvar b{color:#fff}#fdm .fvar p{margin:3px 0 0;font-size:13px;line-height:1.45;color:#c4c9d1}
#fdm .fvab{display:block;font-size:11px;letter-spacing:.5px;color:#e8c74a;margin-bottom:1px;font-weight:600}
#fdm .fdl{padding:28px;text-align:center;color:#a3aab4}
@media (max-width:760px){#finder .fdgrid{grid-template-columns:1fr}#finder .fdh{padding:18px 16px}#finder .fdh h2{font-size:24px}}
@media (max-width:560px){#fdm{padding:0;z-index:9200}#fdm .fvp{border-radius:0;min-height:100%;padding:calc(var(--gt-sat,0px) + 16px) 14px calc(28px + env(safe-area-inset-bottom,0px));border-left:0;border-right:0}#fdm .fvh{padding-right:50px}#fdm .fvx{position:fixed!important;top:calc(var(--gt-sat,0px) + 10px)!important;right:12px!important;z-index:3;width:44px;height:44px;background:rgba(20,22,28,.92)!important;box-shadow:0 4px 14px rgba(0,0,0,.5)}#fdm .fvh .fdic{width:56px;height:56px}#fdm .fvn h3{font-size:20px}#fdm .fvcols{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}#fdm .fvc{padding:9px}#fdm .fvo{font-size:12.5px;min-height:38px}#fdm .fvo img{width:26px;height:26px}}
@media (prefers-reduced-motion:reduce){#finder .fdc,#fdm.enter .fvp{transition:none;animation:none}}
`;
  document.head.appendChild(css);

  const st = { q: '', mode: 'all', res: null, busy: 0, err: '', perk: null, pbusy: 0, ptype: '', pnew: 0, wv: null };
  const RF = { g: [[], [], [], []], sts: [], sby: '', sdir: 'desc', f: {}, sort: 'name', drops: 0, own: 0, res: null, busy: 0, err: '', names: null, seq: 0 };
  const WSLOT = { 1498876634: 'Kinetic', 2465295065: 'Energy', 953998645: 'Power' };
  const REL = { 1: 'Year 1 (Red War)', 2: 'Year 1 (Red War)', 3: 'Forsaken year', 4: 'Shadowkeep year', 5: 'Beyond Light year', 6: 'The Witch Queen year', 7: 'Lightfall year', 8: 'The Final Shape year', 9: 'The Edge of Fate year', 10: 'Renegades year' };
  const relName = (n) => REL[n] || 'Release ' + n + '00s';
  function fPass(w, f, x) {
    if (f.t && w.t !== f.t) return false; if (f.e && String(w.e) !== f.e) return false; if (f.am && String(w.am) !== f.am) return false;
    if (f.sl && String(w.sl) !== f.sl) return false; if (f.r && w.r !== f.r) return false; if (f.fr && w.fr !== f.fr) return false;
    if (x && x.drops && cardGone(w)) return false; if (x && x.own && !owned(w.hs)) return false;
    return true;
  }
  const sel = (id, lbl, cur, opts) => `<select data-rff="${id}" aria-label="${esc(lbl)}"><option value="">${esc(lbl)}</option>${opts.map(([v, l]) => `<option value="${esc(v)}"${String(cur || '') === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  function fBar(f, fac, x, extra) {
    const E = Object.keys(ELEM).map((k) => [k, ELEM[k][0]]);
    return `<div class="rff">${sel('t', 'Every weapon type', f.t, (fac.t || []).map((t) => [t, t]))}${sel('e', 'Any element', f.e, E)}${sel('am', 'Any ammo', f.am, [['1', 'Primary'], ['2', 'Special'], ['3', 'Heavy']])}${sel('sl', 'Any slot', f.sl, Object.entries(WSLOT))}${sel('fr', 'Any frame', f.fr, (fac.fr || []).map((t) => [t, t]))}${(fac.r || []).length > 1 ? sel('r', 'Legendary or exotic', f.r, fac.r.map((t) => [t, t])) : ''}${extra || ''}
<label><input type="checkbox" data-rfx="drops"${x.drops ? ' checked' : ''}> Still drops</label><label><input type="checkbox" data-rfx="own"${x.own ? ' checked' : ''}> I have one</label>${Object.values(f).some(Boolean) || x.drops || x.own || (x.sts && (x.sts.length || x.sby)) ? '<button type="button" class="g rfclr" data-rfclr>Clear filters</button>' : ''}</div>`;
  }
  const nameOf = (n) => { const L = RF.names || []; const k = String(n || '').trim().toLowerCase(); return L.find((q) => q[0].toLowerCase() === k); };
  function rollPage() {
    if (!RF.names && !RF.nbusy) { RF.nbusy = 1; gt.fdNames().then((L) => { RF.names = L; RF.nbusy = 0; draw(); }).catch(() => { RF.names = []; RF.nbusy = 0; }); }
    const gs = RF.g.map((gr, i) => `<div class="rfg${gr.length ? ' has' : ''}"><b>Perk ${i + 1}${gr.length > 1 ? ' (any of these)' : ''}</b>${gr.length ? `<div class="rfchips">${gr.map((n, j) => { const q = nameOf(n); return `<span class="rfchip">${q && img(q[3]) ? `<img src="${esc(img(q[3]))}" alt="">` : ''}${esc(n)}<button type="button" data-rfrm="${i}:${j}" aria-label="Remove ${esc(n)}">&times;</button></span>`; }).join('')}</div>` : ''}<input type="search" list="rfnl" data-rfin="${i}" placeholder="${gr.length ? 'Or also…' : i === 0 ? 'Type a perk or frame, e.g. Rampage' : 'Another perk (optional)'}" autocomplete="off" spellcheck="false"></div>`).join('');
    const dl = `<datalist id="rfnl">${(RF.names || []).slice(0, 2500).map((q) => `<option value="${esc(q[0])}">${esc(q[1])} · ${q[2]} weapon${q[2] === 1 ? '' : 's'}</option>`).join('')}</datalist>`;
    const fac = (RF.res && RF.res.facets) || {};
    const extra = sel('src', 'Any source', RF.f.src, (fac.src || []).map((t) => [t, t])) + sel('rel', 'Any release', RF.f.rel, (fac.rel || []).map((n) => [n, relName(n)])) + `<select data-rfsort aria-label="Sort"><option value="name"${RF.sort === 'name' ? ' selected' : ''}>Sort: A to Z</option><option value="new"${RF.sort === 'new' ? ' selected' : ''}>Sort: newest first</option><option value="type"${RF.sort === 'type' ? ' selected' : ''}>Sort: weapon type</option></select>`;
    let body = '';
    if (RF.err) body = `<div class="fdempty">${esc(RF.err)}</div>`;
    else if (!RF.res) body = '<div class="fdl">Loading…</div>';
    else {
      const list = RF.res.weapons.filter((w) => fPass(w, {}, RF));
      const any = RF.g.some((g) => g.length);
      body = `<h3 class="fdt">${any ? 'Weapons that can roll ' + RF.g.filter((g) => g.length).map((g) => g.join(' or ')).join(' + ') : 'Weapons'}<small>${list.length}${RF.res.total > RF.res.weapons.length ? ' of ' + RF.res.total : ''}</small></h3>` + (list.length ? `<div class="fdgrid">${list.map((w) => wCard(w, statTags(w) + (w.mt || []).map(([c, n]) => `<span class="fdtag mt">${esc((nameOf(n) || [n])[0])}<i>${esc(c)}</i></span>`).join('') + (w.cat && w.cat !== 'Other' ? `<span class="fdtag">${esc(w.cat)}</span>` : ''))).join('')}</div>` : `<div class="fdempty">${any ? 'No weapon can drop with all of those at once' + (Object.values(RF.f).some(Boolean) || RF.drops || RF.own ? ' with these filters' : '') + '. Perks in the same column can never roll together.' : 'Nothing matches these filters.'}</div>`);
    }
    return `<div class="rfw"><p class="rfintro">Find every weapon that can drop with the perks you want, all at once (like light.gg's God Roll Finder). Put perks in different slots to need them together; add more than one to a slot when any of them will do. Frames count too (Lightweight Frame, Precision Frame…).</p><div class="rfgs">${gs}</div>${dl}${fBar(RF.f, fac, RF, extra)}${statBar(fac)}${body}</div>`;
  }
  function statBar(fac) {
    const L = fac.st || [], on = RF.sts.length || RF.sby;
    return `<div class="rff rfst"><b>Stats</b>${RF.sts.map((q, i) => `<span class="rfs"><select data-rfs="0" data-i="${i}" aria-label="Stat">${L.map((n) => `<option${n === q[0] ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select><input type="number" min="0" max="2000" data-rfs="1" data-i="${i}" value="${esc(q[1])}" placeholder="Min" aria-label="Least"><em>to</em><input type="number" min="0" max="2000" data-rfs="2" data-i="${i}" value="${esc(q[2])}" placeholder="Max" aria-label="Most"><button type="button" data-rfsx="${i}" aria-label="Remove this stat">&times;</button></span>`).join('')}${RF.sts.length < 5 && L.length ? '<button type="button" class="g" data-rfsadd>+ Add a stat</button>' : ''}<span class="rfs">${`<select data-rfsby aria-label="Sort by stat"><option value="">Sort by a stat</option>${L.map((n) => `<option${n === RF.sby ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`}${RF.sby ? `<button type="button" class="g" data-rfsdir>${RF.sdir === 'desc' ? 'Highest first' : 'Lowest first'}</button>` : ''}</span>${on ? '<small>The weapon\'s own stats, before perks and mods.</small>' : ''}</div>`;
  }
  const statTags = (w) => [...new Set([...RF.sts.map((q) => q[0]), RF.sby].filter(Boolean))].map((n) => (w.sv && w.sv[n] !== undefined ? `<span class="fdtag st">${esc(n)}<i>${w.sv[n]}</i></span>` : '')).join('');
  let rfT = 0;
  async function rollRun() {
    const my = ++RF.seq; RF.busy = 1;
    try { const r = await gt.fdRoll({ groups: RF.g.filter((g) => g.length), f: { ...RF.f, sts: RF.sts }, sort: RF.sort, sby: RF.sby, sdir: RF.sdir }); if (my !== RF.seq) return; RF.res = r; RF.err = ''; }
    catch (e) { if (my !== RF.seq) return; RF.err = 'Could not search: ' + clean(e); }
    RF.busy = 0; draw();
  }
  const rollSoon = () => { clearTimeout(rfT); rfT = setTimeout(rollRun, 120); };
  function rfAdd(i, v) {
    const q = nameOf(v); if (!q) return false;
    const ae = document.activeElement; if (ae && ae.dataset && ae.dataset.rfin !== undefined) ae.value = '';
    if (!RF.g[i].some((n) => n.toLowerCase() === q[0].toLowerCase())) RF.g[i].push(q[0]);
    RF.res = RF.res && { ...RF.res, weapons: [] }; draw(); rollSoon();
    setTimeout(() => { const n = s.querySelector(`[data-rfin="${i}"]`); if (n) n.focus(); }, 0);
    return true;
  }
  let qT = 0, seq = 0;
  const CMP = []; let cmpS = 0;
  const CIC = (on) => (on ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>');
  function cmpTog(w) {
    const i = CMP.findIndex((q) => q.h === w.h); if (i >= 0) CMP.splice(i, 1); else { if (CMP.length >= 4) CMP.shift(); CMP.push(w); }
    cmpBar(); s.querySelectorAll('[data-fcmp]').forEach((b) => { const on = CMP.some((q) => q.h === +b.dataset.fcmp); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = CIC(on); });
  }
  function cmpBar() {
    let b = document.getElementById('fdcb'); const show = CMP.length && s.classList.contains('on'); if (!show) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'fdcb'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Weapons to compare'); document.body.appendChild(b); b.onclick = (e) => { const x = e.target.closest('[data-cx]'); if (x) { const w = CMP.find((q) => q.h === +x.dataset.cx); if (w) cmpTog(w); } else if (e.target.closest('[data-cgo]')) cmpOpen(); else if (e.target.closest('[data-cclr]')) { CMP.length = 0; cmpBar(); draw(); } }; }
    b.innerHTML = CMP.map((w) => `<span>${img(w.i) ? `<img src="${esc(img(w.i))}" alt="">` : ''}<b>${esc(w.n)}</b><button type="button" data-cx="${w.h}" aria-label="Remove ${esc(w.n)}">&times;</button></span>`).join('') + `<button type="button" class="b" data-cgo${CMP.length < 2 ? ' disabled' : ''}>${CMP.length < 2 ? 'Pick one more' : 'Compare ' + CMP.length}</button><button type="button" class="g" data-cclr>Clear</button>`;
  }
  const cmpShut = () => { cmpS++; const m = document.getElementById('fdcm'); if (m) m.remove(); document.removeEventListener('keydown', cmpKey, true); };
  const cmpKey = (e) => { if (e.key === 'Escape' && document.getElementById('fdcm') && !document.getElementById('fdm')) { e.stopPropagation(); e.preventDefault(); cmpShut(); } };
  async function cmpOpen() {
    cmpShut(); const my = ++cmpS, m = document.createElement('div'); m.id = 'fdcm'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Compare weapons'); m.tabIndex = -1;
    const wrap = (h) => `<div class="fcp"><div class="fch"><h3>Compare weapons</h3><button type="button" class="fvx" data-fcx aria-label="Close">&#10005;</button></div>${h}</div>`;
    m.innerHTML = wrap('<div class="fdl">Loading\u2026</div>'); document.body.appendChild(m); m.focus({ preventScroll: true }); document.addEventListener('keydown', cmpKey, true);
    m.onclick = (e) => { if (e.target === m || e.target.closest('[data-fcx]')) { cmpShut(); return; } const o = e.target.closest('[data-fco]'); if (o) { const w = CMP.find((q) => q.h === +o.dataset.fco); if (w) { cmpShut(); openWeapon(w.h, w.hs); } } };
    let L; try { L = await Promise.all(CMP.map((w) => gt.fdWeapon({ h: w.h, hs: w.hs }))); } catch (e) { if (my === cmpS) m.innerHTML = wrap(`<div class="fdempty">${esc(clean(e))}</div>`); return; }
    if (my !== cmpS) return;
    const row = (l, cells) => `<div class="fcl">${l}</div>${cells.map((c) => `<div class="fcc">${c}</div>`).join('')}`, sec = (t, n) => `<div class="fcs">${esc(t)}${n ? `<small>${esc(n)}</small>` : ''}</div>`;
    const names = []; L.forEach((d) => (d.stats || []).forEach((q) => { if (!names.includes(q.n)) names.push(q.n); }));
    const NEU = /recoil|zoom|rounds per minute|charge time|draw time/i;
    const stat = names.map((n) => { const v = L.map((d) => { const q = (d.stats || []).find((x) => x.n === n); return q ? wInterp(q.b, q) : null; }); if (!v.some(Boolean)) return ''; const has = v.filter((x) => x !== null), hi = Math.max(...has), lo = Math.min(...has), mx = Math.max(100, hi), nm = (L.map((d) => (d.stats || []).find((x) => x.n === n)).find(Boolean) || {}).num;
      return row(esc(n), v.map((x) => (x === null ? '<span class="fcn">\u2013</span>' : `<b class="${hi !== lo && !NEU.test(n) && x === hi ? 'top' : ''}">${x}</b>${nm || NEU.test(n) ? '' : `<em><i style="width:${Math.min(100, x / mx * 100)}%"></i></em>`}`))); }).join('');
    const perks = L.map((d) => d.cols.filter((c) => c.opts.length > 1).slice(-2)), cnt = {}; perks.forEach((cs) => new Set(cs.flatMap((c) => c.opts.map((o) => gnm(o.n)))).forEach((n) => { cnt[n] = (cnt[n] || 0) + 1; }));
    const pk = [0, 1].map((k) => row('Perk ' + (k + 1), perks.map((cs) => (cs[k] ? `<div class="fcks">${cs[k].opts.filter((o, oi) => cs[k].opts.findIndex((q) => gnm(q.n) === gnm(o.n)) === oi).map((o) => `<span class="${cnt[gnm(o.n)] === L.length ? 'all' : ''}" title="${esc(o.d || '')}">${img(o.i) ? `<img src="${esc(img(o.i))}" alt="" loading="lazy">` : ''}${esc(o.n)}</span>`).join('')}</div>` : '<span class="fcn">Fixed perks</span>')))).join('');
    m.innerHTML = wrap(`<div class="fcg" style="--n:${L.length}"><div class="fcl"></div>${L.map((d, i) => `<div class="fcc fct">${icon({ i: d.i, wm: d.wm })}<div><b>${esc(d.n)}</b><small>${sub(d)}</small><button type="button" class="g" data-fco="${CMP[i] ? CMP[i].h : d.h}">Open</button></div></div>`).join('')}
${row('Frame', L.map((d) => (d.fr ? esc(d.fr.n) : '\u2013')))}${row('You have', L.map((d, i) => { const n = owned(CMP[i] ? CMP[i].hs : [d.h]); return n ? n + (n === 1 ? ' copy' : ' copies') : 'None'; }))}${row('How to get', L.map((d) => { const g = howTo(d); return g ? esc(g.t) : 'Bungie does not say.'; }))}
${sec('Stats', 'before perks and mods, best in gold')}${stat}${sec('Perks', L.length > 1 ? (L.length === 2 ? 'highlighted ones roll on both' : 'highlighted ones roll on all of them') : '')}${pk}</div>`);
  }

  const owned = (hs) => { try { const D = V().D && V().D(); if (!D || !D.items) return 0; const set = new Set((hs || []).map(Number)); return D.items.filter((x) => set.has(Number(x.h))).length; } catch (e) { return 0; } };
  const elem = (e) => (ELEM[e] ? `<span style="color:${ELEM[e][1]}">${ELEM[e][0]}</span>` : '');
  const icon = (w) => `<span class="fdic">${img(w.i) ? `<img src="${esc(img(w.i))}" alt="" loading="lazy">` : ''}${img(w.wm) ? `<img class="wm" src="${esc(img(w.wm))}" alt="" loading="lazy">` : ''}</span>`;
  const sub = (w) => [esc(w.t), elem(w.e), AMMO[w.am] ? esc(AMMO[w.am]) : ''].filter(Boolean).join('<i>·</i>');
  const wCard = (w, extra) => {
    const n = owned(w.hs), inC = CMP.some((q) => q.h === w.h);
    return `<div class="fdcw"><button type="button" class="fdcmp${inC ? ' on' : ''}" data-fcmp="${w.h}" data-hs="${esc((w.hs || []).join(','))}" data-n="${esc(w.n)}" data-ic="${esc(w.i || '')}" aria-pressed="${inC}" aria-label="Compare ${esc(w.n)}" title="Compare this weapon with others">${CIC(inC)}</button><button type="button" class="fdc" style="--gc:${RCOL(w.r)}" data-fw="${w.h}" data-hs="${esc((w.hs || []).join(','))}">
<div class="fdct">${icon(w)}<div class="fdn"><b>${esc(w.n)}</b><small>${sub(w)}</small></div></div>
<div class="fdtags">${w.fr ? `<span class="fdtag">${esc(w.fr)}</span>` : ''}${cardGone(w) ? '<span class="fdtag gone">No longer drops</span>' : ''}${extra || ''}${n ? `<span class="fdtag own">You have ${n}</span>` : ''}</div></button></div>`;
  };
  const aCard = (a) => {
    const n = owned(a.hs);
    return `<button type="button" class="fdc" style="--gc:${RCOL(a.r)}" data-fa="${a.h}" data-hs="${esc((a.hs || []).join(','))}">
<div class="fdct">${icon(a)}<div class="fdn"><b>${esc(a.n)}</b><small>${[esc(a.t), esc(a.cl)].filter(Boolean).join('<i>·</i>')}</small></div></div>
<div class="fdtags"><span class="fdtag">${esc(a.r)}</span>${n ? `<span class="fdtag own">You have ${n}</span>` : ''}</div></button>`;
  };
  const pCard = (p) => `<button type="button" class="fdc fdp" data-fp="${esc(p.n)}">
<div class="fdct"><span class="fdic">${img(p.i) ? `<img src="${esc(img(p.i))}" alt="" loading="lazy">` : ''}</span><div class="fdn"><b>${esc(p.n)}</b><small>${esc(p.kind)}<i>·</i>on ${p.cnt} weapon${p.cnt === 1 ? '' : 's'}</small></div></div>
${p.d ? `<p>${esc(p.d)}</p>` : ''}</button>`;

  function head() {
    return `<div class="fdh"><div><h2>Finder</h2><p>Every perk a weapon can roll right now, every weapon that rolls a perk, and where each armor piece drops.</p></div>
<div class="fdq"><input id="fdq" type="search" placeholder="Search a weapon, perk, frame or armor (for example Rampage, Fatebringer, lightweight hand cannon, Gyrfalcon's Hauberk)" value="${esc(st.q)}" autocomplete="off" spellcheck="false" aria-label="Search weapons, perks, frames and armor">
<div class="fdm" role="tablist">${[['all', 'All'], ['weapons', 'Weapons'], ['armor', 'Armor'], ['perks', 'Perks'], ['roll', 'Roll finder']].map(([k, l]) => `<button type="button" data-fm="${k}" class="${st.mode === k ? 'on' : ''}" role="tab" aria-selected="${st.mode === k}">${l}</button>`).join('')}</div></div>
${!st.q && !st.perk ? `<div class="fdsug">Try: ${SUGGEST.map((t) => `<button type="button" data-fs="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}</div>`;
  }
  function results() {
    if (st.err) return `<div class="fdempty">${esc(st.err)}</div>`;
    if (st.q.trim().length < 2) return `<div class="fdempty">Type at least two letters of a weapon, perk or armor name.</div>`;
    if (!st.res) return '<div class="fdl">Searching…</div>';
    const { weapons, perks } = st.res, armor = st.res.armor || [], sw = st.mode === 'all' || st.mode === 'weapons', sp = st.mode === 'all' || st.mode === 'perks', sa = st.mode === 'all' || st.mode === 'armor';
    let h = '';
    if (sp && perks.length) h += `<h3 class="fdt">Perks<small>${perks.length}${perks.length >= 40 ? '+' : ''}</small></h3><div class="fdgrid">${perks.map(pCard).join('')}</div>`;
    if (sw && weapons.length) h += `<h3 class="fdt">Weapons<small>${weapons.length}${weapons.length >= 80 ? '+' : ''}</small></h3><div class="fdgrid">${weapons.map((w) => wCard(w)).join('')}</div>`;
    if (sa && armor.length) h += `<h3 class="fdt">Armor<small>${armor.length}${armor.length >= 80 ? '+' : ''}</small></h3><div class="fdgrid">${armor.map(aCard).join('')}</div>`;
    const orn = st.res.orn || [];
    if ((st.mode === 'all' || st.mode === 'armor' || st.mode === 'weapons') && orn.length) h += `<h3 class="fdt">Ornaments<small>${orn.length}</small></h3><div class="fdgrid">${orn.map((o) => `<button type="button" class="fdc" style="--gc:#ceae33" data-fo="${o.h}"><div class="fdct">${icon(o)}<div class="fdn"><b>${esc(o.n)}</b><small>Ornament for ${esc(o.f)}</small></div></div></button>`).join('')}</div>`;
    return h || `<div class="fdempty">Nothing matches "${esc(st.q)}"${st.mode !== 'all' ? ' in ' + st.mode : ''}. Check the spelling, or try fewer words.</div>`;
  }
  function perkPage() {
    const p = st.perk;
    if (st.pbusy || !p) return '<div class="fdl">Finding every weapon that can roll it…</div>';
    if (p.err) return `<div class="fdempty">${esc(p.err)}</div>`;
    const types = [...new Set(p.weapons.map((w) => w.t))].sort();
    const list = p.weapons.filter((w) => fPass(w, PF, PF.x) && (!st.pnew || w.newest));
    return `<div class="fdph">${img(p.i) ? `<img src="${esc(img(p.i))}" alt="">` : ''}<div><h3>${esc(p.n)}</h3><small>${esc(p.kind)} · on ${p.weapons.length} weapon${p.weapons.length === 1 ? '' : 's'}</small>${p.d ? `<p>${esc(p.d)}</p>` : ''}</div></div>
${fBar(PF, { t: types, fr: [...new Set(p.weapons.map((w) => w.fr).filter(Boolean))].sort(), r: [...new Set(p.weapons.map((w) => w.r))].sort() }, PF.x, `<label><input type="checkbox" id="fdpn" ${st.pnew ? 'checked' : ''}> Newest version only</label>`)}
<h3 class="fdt">Weapons that can roll ${esc(p.n)}<small>${list.length}</small></h3>
${list.length ? `<div class="fdgrid">${list.map((w) => wCard(w, `${w.col ? `<span class="fdtag col">${esc(w.col)}</span>` : ''}${w.newest ? '' : '<span class="fdtag old" title="Only an older version of this weapon rolls it, and older versions no longer drop">Older version, no longer drops</span>'}`)).join('')}</div>` : '<div class="fdempty">No weapons of that type.</div>'}`;
  }
  function draw() {
    const body = st.mode === 'roll' && !st.perk ? rollPage() : st.perk ? `<button type="button" class="fdback" data-fback>&#8592; Back${st.q ? ' to results' : st.mode === 'roll' ? ' to the Roll finder' : ''}</button>${perkPage()}` : results();
    const w = s.querySelector('.fdw'), inp = document.getElementById('fdq');
    if (w && inp && w.querySelector('.fdbody')) {
      const t = document.createElement('div'); t.innerHTML = head();
      const om = w.querySelector('.fdm'), nm = t.querySelector('.fdm'); if (om && nm) om.replaceWith(nm);
      const os = w.querySelector('.fdsug'), ns = t.querySelector('.fdsug'), hd = w.querySelector('.fdh');
      if (os && !ns) os.remove(); else if (ns && !os && hd) hd.appendChild(ns);
      if (document.activeElement !== inp && inp.value !== st.q) inp.value = st.q;
      const ae = document.activeElement, ri = ae && ae.dataset && ae.dataset.rfin !== undefined ? [ae.dataset.rfin, ae.value] : null;
      w.querySelector('.fdbody').innerHTML = body;
      if (ri) { const n = s.querySelector(`[data-rfin="${ri[0]}"]`); if (n) { n.value = ri[1]; n.focus(); } }
      return;
    }
    s.innerHTML = `<div class="fdw">${head()}<div class="fdbody">${body}</div></div>`;
  }
  async function search() {
    const q = st.q.trim(), my = ++seq;
    if (q.length < 2) { st.res = null; st.err = ''; draw(); return; }
    try { let r = await gt.fdFind({ q }); const bk = r && !Object.values(r).some((v) => Array.isArray(v) && v.length) ? gtLang.back(q) : ''; if (bk) r = await gt.fdFind({ q: bk }); if (my !== seq) return; st.res = r; st.err = ''; } catch (e) { if (my !== seq) return; st.err = 'Could not search: ' + clean(e); }
    draw();
  }
  const PF = { x: { drops: 0, own: 0 } };
  async function openPerk(n) {
    Object.keys(PF).forEach((k) => { if (k !== 'x') delete PF[k]; }); PF.x = { drops: 0, own: 0 };
    st.perk = { n }; st.pbusy = 1; st.ptype = ''; draw(); window.scrollTo({ top: 0 });
    try { st.perk = await gt.fdPerk({ n }); } catch (e) { st.perk = { n, err: clean(e) }; }
    st.pbusy = 0; draw();
  }

  let POPM = (() => { try { return localStorage.getItem('gt.popm') || 'all'; } catch (e) { return 'all'; } })();
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('#fdm [data-popm]'); if (!t) return; POPM = t.dataset.popm; try { localStorage.setItem('gt.popm', POPM); } catch (er) {   } wDraw(); const n = document.querySelector('#fdm [data-popm="' + POPM + '"]'); if (n) n.focus({ preventScroll: true }); });
  const GP = {};
  const gnm = (n) => String(n || '').toLowerCase().replace(/^enhanced\s+|\s+enhanced$/g, '').trim();
  function godLoad(d) {
    const X = window.__gtExpert ? window.__gtExpert(d.h) : {}, noPop = !!(window.__gtget && window.__gtget('commrate') === false);
    const md = ['pve', 'pvp'].filter((k) => X[k]), k = d.h + ':' + noPop + ':' + md.map((q) => X[q].join('.')).join('|');
    if (GP[k] !== undefined) return GP[k];
    if (!gt.fdPop) return (GP[k] = 0);
    GP[k] = null;
    gt.fdPop({ h: d.h, ex: md.map((q) => X[q].slice(0, 40)), noPop }).then((r) => { GP[k] = r ? { ...r, md } : 0; }, () => { GP[k] = 0; }).then(() => { if (WV.d && WV.d.h === d.h) wDraw(); });
    return null;
  }
  function bestCopy(hs, want) {
    const D = V().D && V().D(), cols = want.filter((w) => w.names.length); if (!D || !D.items || !cols.length) return null;
    const set = new Set((hs || []).map(Number)); let best = null;
    D.items.forEach((x) => {
      if (!set.has(Number(x.h)) || !x.pk) return;
      const has = new Set(x.pk.map((h) => gnm(D.pn && D.pn[h])).filter(Boolean)), miss = cols.filter((c) => !c.names.some((n) => has.has(gnm(n))));
      const g = window.__gtgrade ? window.__gtgrade(x.id) : '', sc = (g === 'S' ? 100 : 0) + cols.length - miss.length;
      if (!best || sc > best.sc) best = { sc, g, id: x.id, n: cols.length, ok: cols.length - miss.length, miss: miss.map((c) => c.names[0]) };
    });
    return best;
  }
  function godHTML(d, n) {
    if (!d.cols.some((c) => c.opts.length > 1) || /exotic/i.test(d.r || '')) return '';
    const g = godLoad(d); if (g === 0) return '';
    if (!g) return '<div class="fvgod"><h4>What\'s the god roll?</h4><p class="fvgn">Checking…</p></div>';
    const chip = (o, l) => `<span class="fvgp" title="${esc(l)}">${img(o.i) ? `<img src="${esc(img(o.i))}" alt="">` : ''}<span>${esc(o.n)}</span>${o.pct ? `<em>${o.pct}%</em>` : ''}</span>`;
    const rows = g.md.map((m, mi) => { const c = g.cols.map((q) => (q.ex[mi] && q.ex[mi][0] ? `<span class="fvgo">${q.ex[mi].map((o) => chip(o, q.l)).join('<i>or</i>')}</span>` : '')).join(''); return c ? `<div class="fvgr"><b>Expert pick${m === 'pvp' ? ' (PvP)' : ' (PvE)'}</b><div>${c}</div></div>` : ''; });
    if (!rows.join('')) rows.push('<div class="fvgr"><b>Expert pick</b><div class="fvgn">Your wish lists have not rated this weapon yet.</div></div>');
    const pm = g.by && (POPM === 'pve' || POPM === 'pvp') ? POPM : 'all', P = pm === 'all' ? g : g.by[pm], ML = { pve: 'PvE', pvp: 'PvP' };
    const seg = g.by ? `<span class="fvgm" role="radiogroup" aria-label="Most popular in">${[['all', 'All'], ['pve', 'PvE'], ['pvp', 'PvP']].map(([k, l]) => `<button type="button" role="radio" data-popm="${k}" aria-checked="${pm === k}" class="${pm === k ? 'on' : ''}">${l}</button>`).join('')}</span>` : '';
    const enough = P.t >= 30;
    if (g.on) rows.push(`<div class="fvgr"><b>Most popular${seg}</b><div>${enough ? P.cols.map((q) => (q.pop[0] ? chip(q.pop[0], q.l) : '')).join('') + `<small>${P.t < 100 ? 'Early numbers: only ' : 'From '}${P.t.toLocaleString()} copies ${pm === 'all' ? 'players had equipped, PvE and PvP together' : 'players used in ' + ML[pm] + ' games'}.${g.combo && pm === 'all' ? ` Most used pair: ${esc(g.combo.a)} + ${esc(g.combo.b)} (${g.combo.pct}%).` : ''}</small>` : `<span class="fvgn">Not enough people seen with it${pm === 'all' ? '' : ' in ' + ML[pm]} yet (${P.t} so far).${pm === 'all' ? '' : ' All shows every game together.'}</span>`}</div></div>`);
    const useEx = g.md.length && g.cols.some((q) => q.ex[0] && q.ex[0].length), b = n && (useEx || enough) ? bestCopy(WV.hs, g.cols.map((q) => ({ l: q.l, names: (useEx ? q.ex[0] : ((P.cols.find((z) => z.l === q.l) || q).pop || []).slice(0, 1)).map((o) => o.n) }))) : null;
    const what = useEx ? 'expert pick' : 'popular roll';
    const signed = !!(V().D && V().D());
    rows.push(`<div class="fvgr"><b>Yours</b><div>${!signed ? '<span class="fvgn">Sign in to check your own copies.</span>' : !n ? 'You don\'t have this one.' : b ? (b.g === 'S' ? '<strong class="ok">You already have the god roll.</strong>' : b.ok === b.n ? `<strong class="ok">You already have every perk of the ${what}.</strong> Check the right ones are switched on.` : `Your closest copy has <strong>${b.ok} of ${b.n}</strong> perks of the ${what}. Missing: ${esc(b.miss.join(', '))}.`) : `You have ${n}.`}</div></div>`);
    const w = howTo(d); rows.push(`<div class="fvgr"><b>Where to get it</b><div>${w ? esc(w.t) + (w.gone ? '' : w.how ? ' <span class="fvgn">' + esc(w.how) + '</span>' : '') : 'Bungie does not say where this drops.'}</div></div>`);
    return `<div class="fvgod"><h4>What's the god roll?</h4>${rows.join('')}</div>`;
  }
  const WV = { d: null, sel: {}, hl: '', hs: [], busy: 0, err: '' };
  const bRound = (x) => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 ? r - 1 : r; };
  const wInterp = (v, s) => {
    const ip = s.ip || []; if (!ip.length) return Math.max(0, Math.round(v));
    v = Math.min(v, s.max || 100);
    let e = ip.findIndex((p) => p[0] > v); if (e < 0) e = ip.length - 1;
    const a = ip[Math.max(0, e - 1)], b = ip[e], rg = b[0] - a[0];
    const w = rg === 0 ? a[1] : a[1] + ((v - a[0]) / rg) * (b[1] - a[1]);
    return Math.max(0, /^magazine$/i.test(s.n) ? Math.round(w) : bRound(w));
  };
  window.__gtWStats = (stats, adds, note) => {
    if (!Array.isArray(stats) || !stats.length) return '';
    const tot = {}; (adds || []).forEach((a) => (a || []).forEach(([h, v]) => { tot[h] = (tot[h] || 0) + v; }));
    const rows = stats.map((s) => {
      const b = wInterp(s.b, s), w = wInterp(s.b + (tot[s.h] || 0), s), dl = w - b;
      if (!w && !b && !tot[s.h]) return '';
      const dH = dl ? `<i class="${dl > 0 ? 'up' : 'dn'}">${dl > 0 ? '+' : ''}${dl}</i>` : '';
      if (s.num || s.max > 100) return `<div class="wsr num"><span>${esc(s.n)}</span><em></em><b>${w}${dH}</b></div>`;
      const lo = Math.min(b, w), hi = Math.max(b, w);
      return `<div class="wsr"><span>${esc(s.n)}</span><em><i style="width:${Math.min(100, lo)}%"></i>${dl ? `<i class="${dl > 0 ? 'up' : 'dn'}" style="left:${Math.min(100, lo)}%;width:${Math.min(100, hi) - Math.min(100, lo)}%"></i>` : ''}</em><b>${w}${dH}</b></div>`;
    }).join('');
    return rows ? `<div class="wst"><div class="wsth">Stats with these perks${note ? `<small>${esc(note)}</small>` : ''}</div>${rows}</div>` : '';
  };
  if (!document.getElementById('wstcss')) { const c = document.createElement('style'); c.id = 'wstcss'; c.textContent = `
.wst{margin:14px 0 0;padding:10px 14px;border:1px solid var(--g-line,#2b2e33);border-radius:12px;background:rgba(255,255,255,.03)}
.wsth{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;font-size:13px;font-weight:700;color:#fff;margin:0 0 6px}
.wsth small{font-weight:400;color:var(--mute,#9aa1ab);font-size:12px}
.wsr{display:grid;grid-template-columns:minmax(110px,150px) 1fr 64px;gap:10px;align-items:center;padding:2px 0;font-size:13px}
.wsr span{color:var(--mute,#b9bec6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wsr em{position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
.wsr.num em{background:none}
.wsr em i{position:absolute;left:0;top:0;bottom:0;background:#e9ecf1;border-radius:4px 0 0 4px}
.wsr em i.up{background:#5fd38a;border-radius:0}.wsr em i.dn{background:#ef6461;border-radius:0}
.wsr b{text-align:right;font-variant-numeric:tabular-nums;color:#fff;font-weight:600;white-space:nowrap}
.wsr b i{font-style:normal;font-size:11.5px;margin-left:4px}.wsr b i.up{color:#5fd38a}.wsr b i.dn{color:#ef6461}
@media (max-width:520px){.wsr{grid-template-columns:96px 1fr 56px;gap:8px}}
`; document.head.appendChild(c); }
  const SLOT = (t) => { t = String(t || '').toLowerCase(); return /helm|mask|hood/.test(t) ? 'helmet' : /gaunt|glove|grip/.test(t) ? 'gauntlets' : /chest|robe|plate|vest/.test(t) ? 'chest armor' : /leg|boot|greave|stride/.test(t) ? 'leg armor' : /cloak|bond|mark|class/.test(t) ? 'class item' : ''; };
  window.__gtEnc = (name, type, src) => {
    const G = window.GT_GUIDES || []; if (!G.length || !name) return [];
    const nm = String(name).toLowerCase().replace(/\s*\((adept|harrowed|timelost)\)\s*$/i, ''), slot = SLOT(type), sl = String(src || '').toLowerCase(), out = [];
    for (const g of G) {
      if (!g.loot) continue;
      const fromHere = [g.n].concat(g.k || []).some((k) => k && sl.includes(String(k).toLowerCase().replace(/^the\s+/, '')));
      const encs = Object.entries(g.loot).filter(([, l]) => (l || []).some((x) => { let xl = String(x).toLowerCase(); xl = xl.replace(/\s*\(exotic\)$/, ''); return xl === nm || (slot && fromHere && (xl === slot || (slot === 'leg armor' && /^(boots|legs)$/.test(xl)))); })).map(([e]) => e);
      if (encs.length) out.push(encs.join(', ') + ' (' + g.n + ')');
    }
    return out.slice(0, 3);
  };
  const encH = (n, t, src) => { const l = window.__gtEnc(n, t, src); return l.length ? `<div class="fvfr fvget"><b>Drops from:</b> ${l.map(esc).join('; ')}</div>` : ''; };
  window.__gtFinderOpen = async (name) => { try { const r = await gt.fdFind({ q: name }); const w = (r.weapons || []).find((x) => x.n.toLowerCase() === String(name).toLowerCase()) || (r.weapons || [])[0]; if (w) openWeapon(w.h, w.hs); else { const a = (r.armor || []).find((x) => x.n.toLowerCase() === String(name).toLowerCase()) || (r.armor || [])[0]; if (a) openArmor(a.h, a.hs); else { const o = (r.orn || []).find((x) => x.n.toLowerCase() === String(name).toLowerCase()) || (r.orn || [])[0]; if (o) openOrn(o.h); } } } catch (e) {   } };
  async function openWeapon(h, hs, hl) {
    WV.d = null; WV.sel = {}; WV.hl = hl || ''; WV.hs = hs; WV.busy = 1; WV.err = ''; wDraw(true);
    try { WV.d = await gt.fdWeapon({ h, hs }); } catch (e) { WV.err = clean(e); }
    WV.busy = 0; wDraw();
  }
  async function openOrn(h) {
    let o; try { o = await gt.fdOrn({ h }); } catch (e) { return; }
    ORNB = `<div class="fvfr fvget fvorn">${img(o.i) ? `<img src="${esc(img(o.i))}" alt="">` : ''}<div><b>${esc(o.n)}</b> is an ornament for ${esc(o.f || 'this item')}. <span class="fvhow">How to get the ornament: ${esc(o.src || 'Bungie does not say.')}</span></div></div>`;
    const keep = ORNB, r = await gt.fdFind({ q: o.f || o.n }), lc = String(o.f || '').toLowerCase();
    const a = (r.armor || []).find((x) => x.n.toLowerCase() === lc), w = (r.weapons || []).find((x) => x.n.toLowerCase() === lc);
    ORNB = keep;
    if (a) return openArmor(a.h, a.hs);
    if (w) return openWeapon(w.h, w.hs);
    WV.d = null; WV.err = ''; wDraw(true); const m = document.getElementById('fdm'); if (m) m.innerHTML = `<div class="fvp"><div class="fvh"><div class="fvn"><h3>${esc(o.n)}</h3><small>${esc(o.t)}</small></div><button type="button" class="fvx" data-fx aria-label="Close">&#10005;</button></div>${keep}</div>`;
  }
  async function openArmor(h, hs) {
    WV.d = null; WV.hs = hs; WV.err = ''; wDraw(true);
    let a; try { a = await gt.fdArmor({ h, hs }); } catch (e) { WV.err = clean(e); wDraw(); return; }
    const m = document.getElementById('fdm'); if (!m) return;
    const n = owned(hs), row = (p, badge) => `<div class="fvar">${img(p.i) ? `<span class="fvai"><img src="${esc(img(p.i))}" alt="">${badge ? `<i>${esc(String(badge).replace(/-piece$/, ''))}</i>` : ''}</span>` : ''}<div>${badge ? `<small class="fvab">${esc(badge)} bonus</small>` : ''}<b>${esc(p.n)}</b>${p.d ? `<p>${esc(p.d)}</p>` : ''}</div></div>`;
    m.setAttribute('aria-label', a.n);
    m.innerHTML = `<div class="fvp" style="--gc:${RCOL(a.r)}">
<div class="fvh">${icon({ i: a.i })}<div class="fvn"><h3>${esc(a.n)}</h3><small>${[esc(a.t), esc(a.cl)].filter(Boolean).join('<i>·</i>')}</small>
<div class="fvb"><span class="pill">${esc(a.r || 'Armor')}</span>${n ? `<span class="tag">You have ${n}</span>` : ''}</div></div>
<button type="button" class="fvx" data-fx aria-label="Close">&#10005;</button></div>${ORNB}
${a.d ? `<p class="fvhint" style="margin-top:12px">${esc(a.d)}</p>` : ''}
${a.perks.length ? `<h5 class="fvah">${/exotic/i.test(a.r) ? 'Exotic perk' : 'Intrinsic'}</h5>${a.perks.map((p) => row(p)).join('')}` : ''}
${a.set ? `<h5 class="fvah">${esc(a.set.n || 'Armor')} set bonuses</h5>${a.set.perks.length ? a.set.perks.map((p) => row(p, p.rc + '-piece')).join('') : '<p class="fvhint">Bungie lists no bonus for this set.</p>'}` : ''}
${(() => {
  const W = { 'seventh seraph': 'the Cosmodrome', 'reverie dawn': 'the Dreaming City', 'wildwood': 'the European Dead Zone', 'crystocrene': 'Europa', 'dreambane': 'the Moon', 'thunderhead': 'Neomuna', 'exodus down': 'Nessus', 'first ascent': 'the Pale Heart', 'veritas': "Savathûn's Throne World" };
  const sk = Object.keys(W).find((k) => (a.set && String(a.set.n || '').toLowerCase() === k) || String(a.n || '').toLowerCase().startsWith(k));
  return sk ? `<div class="fvfr fvget"><b>Where it drops:</b> ${esc(W[sk].charAt(0).toUpperCase() + W[sk].slice(1))}, from activities there and its Lost Sectors. <span class="fvhow">For Tier 5 pieces, run the featured Lost Sector there on Master. Today's lost sectors are in Activity &gt; Rotations.</span></div>` : '';
})()}${(() => {
  const WS = ['seventh seraph', 'reverie dawn', 'wildwood', 'crystocrene', 'dreambane', 'thunderhead', 'exodus down', 'first ascent', 'veritas'].some((k) => (a.set && String(a.set.n || '').toLowerCase() === k) || String(a.n || '').toLowerCase().startsWith(k));
  const L = (a.srcs && a.srcs.length ? a.srcs : a.src ? [a.src] : []).filter((x) => !(WS && /^season pass reward\.?$/i.test(String(x).trim())));
  if (WS && !L.length) return '';
  const vv = vendTxt(a.vs), vline = vv.length ? `<div class="fvfr fvget"><b>Also from:</b> ${vv.map(esc).join('; ')}.</div>` : '';
  const live = L.filter((x) => !vaulted(x) && !STALE.test(x)).sort((p, q) => (/raid|dungeon/i.test(q) ? 1 : 0) - (/raid|dungeon/i.test(p) ? 1 : 0)), gone = L.filter((x) => vaulted(x));
  const one = (x) => { const hd = howDo(x, false), en = window.__gtEnc(a.n, a.t, x); return `<div class="fvfr fvget"><b>How to get:</b> ${esc(tidySrc(x))}.${hd ? ` <span class="fvhow">${esc(hd)}</span>` : ''}${en.length ? `<br><b>Drops from:</b> ${en.map(esc).join('; ')}` : ''}</div>`; };
  if (live.length) return live.map(one).join('') + vline;
  if (vv.length) return `<div class="fvfr fvget"><b>How to get:</b> ${vv.map(esc).join('; ')}.</div>`;
  if (/exotic/i.test(a.r || '') && !live.length) return `<div class="fvfr fvget"><b>How to get:</b> Exotic engrams. <span class="fvpre">Exotic armor comes from Exotic engrams from any activity; each one favors pieces you haven't collected yet.</span></div>`;
  if (L.some((x) => STALE.test(x)) && !(a.ar || []).length) return `<div class="fvfr fvget"><b>How to get:</b> No longer drops. <span class="fvpre">It isn't in any current activity or vendor. It came from ${esc(staleTxt(L.find((x) => STALE.test(x))))}.</span></div>`;
  if (gone.length) return `<div class="fvfr fvget"><b>How to get:</b> No longer drops. <span class="fvpre">It came from ${esc(vaulted(gone[0]))}, which is no longer in the game.</span></div>`;
  if ((a.ar || []).length) return `<div class="fvfr fvget"><b>How to get:</b> ${esc(a.ar.join(', '))}.</div>`;
  return '<div class="fvfr fvget"><b>How to get:</b> Bungie does not say where this drops. It may be from an event, a past season or a reissue.</div>';
})()}${(a.ar || []).length && (a.srcs || []).length ? `<div class="fvfr fvget"><b>Also a reward from:</b> ${esc(a.ar.join(', '))}</div>` : ''}
<div class="fva">${n ? '<button type="button" data-finva>Show my copies in Inventory</button>' : ''}</div></div>`;
    m.dataset.an = a.n;
  }
  new MutationObserver(() => { const m = document.getElementById('fdm'); if (m && m.dataset.sec !== document.documentElement.dataset.gsec) wClose(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-gsec'] });
  let ORNB = '';
  function wClose() { ORNB = ''; const m = document.getElementById('fdm'); if (m) m.remove(); document.documentElement.classList.remove('gtfdopen'); WV.d = null; document.removeEventListener('keydown', wKey, true); }
  function wKey(e) { if (e.key === 'Escape' && document.getElementById('fdm')) { e.stopPropagation(); e.preventDefault(); wClose(); } }
  function wDraw(fresh) {
    let m = document.getElementById('fdm');
    if (!m) { m = document.createElement('div'); m.id = 'fdm'; m.dataset.sec = document.documentElement.dataset.gsec || ''; m.className = 'enter'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      m.tabIndex = -1; document.body.appendChild(m); document.documentElement.classList.add('gtfdopen'); try { m.focus({ preventScroll: true }); } catch (e) {   } document.addEventListener('keydown', wKey, true); m.addEventListener('animationend', () => m.classList.remove('enter'), { once: true }); }
    else if (fresh) m.className = '';
    const d = WV.d;
    if (!d) { m.innerHTML = `<div class="fvp"><button type="button" class="fvx" data-fx aria-label="Close" style="position:absolute;right:18px;top:18px">&#10005;</button>${WV.err ? `<div class="fdl">${esc(WV.err)}</div>` : window.gtLoader ? window.gtLoader('Loading this weapon', { wait: 250 }) : '<div class="fdl">Loading…</div>'}</div>`; m.setAttribute('aria-label', 'Weapon'); return; }
    m.setAttribute('aria-label', d.n);
    const n = owned(WV.hs);
    const vers = d.versions.length > 1 ? `<div class="fvv">Versions:${d.versions.map((v, i) => `<button type="button" data-fv="${v.h}" class="${v.h === d.h ? 'on' : ''}" title="${i === 0 ? 'Newest version' : 'Older version'}">${img(v.wm) ? `<img src="${esc(img(v.wm))}" alt="">` : ''}${i === 0 ? 'Newest' : 'Older ' + i}</button>`).join('')}</div>` : '';
    const hl = WV.hl.toLowerCase(), adds = [];
    const cols = d.cols.map((c, ci) => {
      const selN = WV.sel[ci] !== undefined ? WV.sel[ci] : Math.max(0, c.opts.findIndex((o) => o.n.toLowerCase() === hl));
      const o = c.opts[selN] || c.opts[0]; if (o) adds.push(o.s);
      const treg = (x) => { if (window.__gtTip && x && x.h && x.n) window.__gtTip.reg(x.h, { n: x.n, d: x.d || '', c: x.c || '', s: x.s || [] }); return x && x.h ? x.h : 0; };
      const opts = c.opts.map((x, i) => `<button type="button" class="fvo${i === selN ? ' on' : ''}${x.n.toLowerCase() === hl ? ' hl' : ''}" data-fo="${ci}:${i}" data-tiph="${treg(x)}" aria-label="${esc(x.n)}">${img(x.i) ? `<img src="${esc(img(x.i))}" alt="" loading="lazy">` : '<span class="fvi"></span>'}<span>${esc(x.n)}</span></button>`).join('');
      return `<div class="fvc"><h5>${esc(c.label)}<small>${c.opts.length === 1 ? 'fixed' : c.opts.length + ' options'}</small></h5><div class="fvos">${opts}</div>${o ? `<p class="fvd">${esc(o.d || '')}${(() => { const C = window.__gtClarGet ? window.__gtClarGet() : null, t = C && C[o.h]; return t ? `<span class="fvclr"><b>Community insight</b>${esc(t).replace(/\n+/g, '<br>')}</span>` : ''; })()}${o.d ? '<br>' : ''}<a data-fpk="${esc(o.n)}">Every weapon with ${esc(o.n)} &#8250;</a></p>` : ''}</div>`;
    }).join('');
    const am = AMMO[d.am] ? esc(AMMO[d.am]) + ' ammo' : '';
    const sy = fresh ? 0 : m.scrollTop;
    m.innerHTML = `<div class="fvp" style="--gc:${RCOL(d.r)}">
<div class="fvh">${icon({ i: d.i, wm: d.wm })}<div class="fvn"><h3>${esc(d.n)}</h3><small>${[esc(d.t), elem(d.e), am].filter(Boolean).join('<i>·</i>')}</small>
<div class="fvb"><span class="pill">${esc(d.r || 'Weapon')}</span>${(howTo(d) || {}).gone ? '<span class="tag gone">No longer drops</span>' : ''}${d.fr ? `<span class="tag">${img(d.fr.i) ? `<img src="${esc(img(d.fr.i))}" alt="">` : ''}${esc(d.fr.n)}</span>` : ''}${img(d.bi) ? `<span class="tag"><img src="${esc(img(d.bi))}" alt="">Champion</span>` : ''}${n ? `<span class="tag">You have ${n}</span>` : ''}</div></div>
<button type="button" class="fvx" data-fx aria-label="Close">&#10005;</button></div>${ORNB}
${vers}
${d.fr && d.fr.d ? `<div class="fvfr"><b>${esc(d.fr.n)}:</b> ${esc(d.fr.d)}</div>` : ''}
${godHTML(d, n)}
${d.cols.length ? `<div class="fvcols">${cols}</div>` : '<div class="fdl">This weapon has no random perks.</div>'}
${window.__gtWStats(d.stats, adds, d.cols.length ? 'Click perks above to see how they change the stats. No masterwork or mods.' : '')}
${(() => { const g = howTo(d); return `<div class="fvfr fvget"><b>How to get:</b> ${g ? `${esc(g.t)}${g.pre ? ` <span class="fvpre">${esc(g.pre)}</span>` : ''}${g.how ? ` <span class="fvhow">${esc(g.how)}</span>` : ''}` : 'Bungie does not say where this drops. It may be from an event, a past season or a reissue.'}</div>`; })()}${(d.ar || []).length && !(howTo(d) || {}).gone ? `<div class="fvfr fvget"><b>Also drops in:</b> ${esc(d.ar.slice(0, 6).join(', '))}</div>` : ''}${encH(d.n, d.t, d.src)}
<p class="fvhint">Every perk this version can drop with today. Click a perk for what it does and how it changes the stats.</p>
<div class="fva">${s.classList.contains('on') ? `<button type="button" data-fcadd>${CMP.some((q) => q.h === d.h) ? 'Remove from compare' : 'Compare with others'}</button>` : ''}${n ? `<button type="button" data-finv>Show my copies in Inventory</button>` : ''}${window.__gtTabLocked && !window.__gtTabLocked('wishmaker') ? '<button type="button" data-fwm>Make a wish list roll</button>' : ''}</div></div>`;
    if (sy) m.scrollTop = sy;
  }
  document.addEventListener('click', async (e) => {
    const m = document.getElementById('fdm'); if (!m || !m.contains(e.target)) return;
    if (e.target === m || e.target.closest('[data-fx]')) { wClose(); return; }
    const o = e.target.closest('[data-fo]'); if (o) { const [ci, i] = o.dataset.fo.split(':').map(Number); WV.sel[ci] = i; wDraw(); return; }
    const v = e.target.closest('[data-fv]'); if (v && WV.d && +v.dataset.fv !== WV.d.h) { const hs = WV.hs; WV.d = null; WV.sel = {}; wDraw(); try { WV.d = await gt.fdWeapon({ h: +v.dataset.fv, hs }); } catch (er) { WV.err = clean(er); } wDraw(); return; }
    const pk = e.target.closest('[data-fpk]'); if (pk) { const n = pk.dataset.fpk; wClose(); if (!s.classList.contains('on')) window.show('finder'); openPerk(n); return; }
    if (e.target.closest('[data-finva]')) { const n = m.dataset.an || ''; wClose(); window.show('vault'); const q = document.getElementById('vq'); if (q && n) { q.value = '"' + n + '"'; q.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    if (e.target.closest('[data-fcadd]') && WV.d) { const d = WV.d; cmpTog({ h: d.h, hs: WV.hs, n: d.n, i: d.i }); wClose(); return; }
    if (e.target.closest('[data-finv]') && WV.d) { const n = WV.d.n; wClose(); window.show('vault'); const q = document.getElementById('vq'); if (q) { q.value = '"' + n + '"'; q.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    if (e.target.closest('[data-fwm]') && WV.d) { const n = WV.d.n; wClose(); window.show('wishmaker'); setTimeout(() => { const q = document.querySelector('#wishmaker input[type=search], #wishmaker input'); if (q) { q.value = n; q.dispatchEvent(new Event('input', { bubbles: true })); } }, 200); }
  });

  s.addEventListener('input', (e) => {
    if (e.target.dataset && e.target.dataset.rfin !== undefined) { if ((e.inputType === 'insertReplacementText' || !e.inputType) && nameOf(e.target.value) && rfAdd(+e.target.dataset.rfin, e.target.value)) e.target.value = ''; return; }
    if (e.target.id === 'fdq') { st.q = e.target.value; st.perk = null; st.res = null; clearTimeout(qT); qT = setTimeout(search, 220); if (st.q.trim().length < 2) draw(); return; }
  });
  s.addEventListener('change', (e) => {
    const t = e.target, onRoll = st.mode === 'roll' && !st.perk, F = onRoll ? RF.f : PF, X = onRoll ? RF : PF.x;
    if (t.dataset.rff !== undefined) { F[t.dataset.rff] = t.value; if (onRoll && t.dataset.rff !== 't' && t.dataset.rff !== 'e' && t.dataset.rff !== 'am' && t.dataset.rff !== 'sl' && t.dataset.rff !== 'fr' && t.dataset.rff !== 'r') { rollSoon(); return; } if (onRoll) { rollSoon(); return; } draw(); return; }
    if (t.dataset.rfs !== undefined) { const q = RF.sts[+t.dataset.i]; if (q) { q[+t.dataset.rfs] = t.value; rollSoon(); } return; }
    if (t.dataset.rfsby !== undefined) { RF.sby = t.value; rollSoon(); return; }
    if (t.dataset.rfx) { X[t.dataset.rfx] = t.checked ? 1 : 0; draw(); return; }
    if (t.dataset.rfsort !== undefined) { RF.sort = t.value; rollSoon(); return; }
    if (t.dataset.rfin !== undefined && t.value) { if (rfAdd(+t.dataset.rfin, t.value)) t.value = ''; return; }
    if (e.target.id === 'fdpn') { st.pnew = e.target.checked ? 1 : 0; draw(); }
  });
  s.addEventListener('keydown', (e) => {
    if (e.target.id === 'fdq' && e.key === 'Enter') { clearTimeout(qT); search(); }
    if (e.target.dataset && e.target.dataset.rfin !== undefined && e.key === 'Enter') { e.preventDefault(); const v = e.target.value; const q = nameOf(v) || (RF.names || []).find((x) => x[0].toLowerCase().startsWith(v.trim().toLowerCase())); if (q && rfAdd(+e.target.dataset.rfin, q[0])) e.target.value = ''; }
  });
  s.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-fcmp]'); if (cp) { cmpTog({ h: +cp.dataset.fcmp, hs: cp.dataset.hs.split(',').map(Number).filter(Boolean), n: cp.dataset.n, i: cp.dataset.ic }); return; }
    if (e.target.closest('[data-rfsadd]')) { const L = (RF.res && RF.res.facets.st) || [], n = ['Range', 'Stability', 'Handling', 'Rounds Per Minute', ...L].find((q) => L.includes(q) && !RF.sts.some((p) => p[0] === q)); if (n) { RF.sts.push([n, '', '']); draw(); rollSoon(); } return; }
    const sx = e.target.closest('[data-rfsx]'); if (sx) { RF.sts.splice(+sx.dataset.rfsx, 1); draw(); rollSoon(); return; }
    if (e.target.closest('[data-rfsdir]')) { RF.sdir = RF.sdir === 'desc' ? 'asc' : 'desc'; draw(); rollSoon(); return; }
    const fm = e.target.closest('[data-fm]'); if (fm) { st.mode = fm.dataset.fm; st.perk = st.mode === 'roll' ? null : st.perk; draw(); if (st.mode === 'roll' && !RF.res) rollRun(); return; }
    const rm = e.target.closest('[data-rfrm]'); if (rm) { const [i, j] = rm.dataset.rfrm.split(':').map(Number); RF.g[i].splice(j, 1); draw(); rollSoon(); return; }
    if (e.target.closest('[data-rfclr]')) { const onRoll = st.mode === 'roll' && !st.perk; if (onRoll) { RF.f = {}; RF.sts = []; RF.sby = ''; RF.drops = 0; RF.own = 0; rollSoon(); } else { Object.keys(PF).forEach((k) => { if (k !== 'x') delete PF[k]; }); PF.x = { drops: 0, own: 0 }; } draw(); return; }
    const fs = e.target.closest('[data-fs]'); if (fs) { st.q = fs.dataset.fs; st.perk = null; st.res = null; draw(); search(); return; }
    if (e.target.closest('[data-fback]')) { st.perk = null; draw(); return; }
    const fp = e.target.closest('[data-fp]'); if (fp) { openPerk(fp.dataset.fp); return; }
    const fo = e.target.closest('[data-fo]'); if (fo) { openOrn(+fo.dataset.fo); return; }
    const fa = e.target.closest('[data-fa]'); if (fa) { ORNB = ''; openArmor(+fa.dataset.fa, (fa.dataset.hs || '').split(',').map(Number).filter(Boolean)); return; }
    const fw = e.target.closest('[data-fw]'); if (fw) { ORNB = ''; const hs = (fw.dataset.hs || '').split(',').map(Number).filter(Boolean); openWeapon(+fw.dataset.fw, hs, st.perk && st.perk.n); }
  });
  new MutationObserver(() => { if (s.classList.contains('on') && !s.firstChild) draw(); }).observe(s, { attributes: true, attributeFilter: ['class'] });
  if (s.classList.contains('on')) draw();
  new MutationObserver(() => { cmpBar(); if (!s.classList.contains('on')) cmpShut(); }).observe(s, { attributes: true, attributeFilter: ['class'] });
})();
