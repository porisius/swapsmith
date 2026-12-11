// bump with each release so browsers don't serve old data files
const APPV = '178';
('use strict');
/* Swapsmith — GearSwap / Mote-Libs / LuAshitacast gear set editor */

// ---------- constants ----------
const JOBS = [
  'WAR',
  'MNK',
  'WHM',
  'BLM',
  'RDM',
  'THF',
  'PLD',
  'DRK',
  'BST',
  'BRD',
  'RNG',
  'SAM',
  'NIN',
  'DRG',
  'SMN',
  'BLU',
  'COR',
  'PUP',
  'DNC',
  'SCH',
  'GEO',
  'RUN'
];
const JOB_NAMES = {
  WAR: 'Warrior',
  MNK: 'Monk',
  WHM: 'White Mage',
  BLM: 'Black Mage',
  RDM: 'Red Mage',
  THF: 'Thief',
  PLD: 'Paladin',
  DRK: 'Dark Knight',
  BST: 'Beastmaster',
  BRD: 'Bard',
  RNG: 'Ranger',
  SAM: 'Samurai',
  NIN: 'Ninja',
  DRG: 'Dragoon',
  SMN: 'Summoner',
  BLU: 'Blue Mage',
  COR: 'Corsair',
  PUP: 'Puppetmaster',
  DNC: 'Dancer',
  SCH: 'Scholar',
  GEO: 'Geomancer',
  RUN: 'Rune Fencer'
};
const jobId = j => JOBS.indexOf(j) + 1;
// Windower race ids: the item's races field has bit (1 << id) set for each race that can wear it
const RACES = [
  [1, 'Hume ♂'],
  [2, 'Hume ♀'],
  [3, 'Elvaan ♂'],
  [4, 'Elvaan ♀'],
  [5, 'Tarutaru ♂'],
  [6, 'Tarutaru ♀'],
  [7, 'Mithra'],
  [8, 'Galka']
];
const raceOk = it => !S.race || !it.races || ((it.races >> S.race) & 1) === 1;
const SLOTS = [
  { k: 'main', b: 0, L: 'Main' },
  { k: 'sub', b: 1, L: 'Sub' },
  { k: 'range', b: 2, L: 'Range' },
  { k: 'ammo', b: 3, L: 'Ammo' },
  { k: 'head', b: 4, L: 'Head' },
  { k: 'neck', b: 9, L: 'Neck' },
  { k: 'ear1', b: 11, L: 'L. Ear' },
  { k: 'ear2', b: 12, L: 'R. Ear' },
  { k: 'body', b: 5, L: 'Body' },
  { k: 'hands', b: 6, L: 'Hands' },
  { k: 'ring1', b: 13, L: 'L. Ring' },
  { k: 'ring2', b: 14, L: 'R. Ring' },
  { k: 'back', b: 15, L: 'Back' },
  { k: 'waist', b: 10, L: 'Waist' },
  { k: 'legs', b: 7, L: 'Legs' },
  { k: 'feet', b: 8, L: 'Feet' }
];
const SLOT = Object.fromEntries(SLOTS.map(s => [s.k, s]));
const WEAPON_SLOTS = new Set(['main', 'sub', 'range']);
// weapon slots are left alone unless you ask for weapons, except a Bard's instrument in its song sets and a Geomancer's handbell in its Geomancy sets
const skipWeapon = (slotK, prof) =>
  prof && prof.weaponsOnly
    ? !WEAPON_SLOTS.has(slotK)
    : WEAPON_SLOTS.has(slotK) &&
      !S.includeWeapons &&
      !(prof && prof.gather) &&
      !(slotK === 'range' && prof && prof.instrument);
// song families: gear that names one ("Minuet"+1, Enhances "Lullaby") counts for every song in it
// Blue magic families, using the category names Mote's BLU file made standard (sets.midcast['Blue Magic'].PhysicalDex and so on).
// Physical families are named for the stat that adds the most damage; STR helps every physical spell a little.
const BLU_MAP = {
  Physical: ['Bilgestorm'],
  PhysicalAcc: ['Heavy Strike'],
  PhysicalStr: [
    'Battle Dance',
    'Bloodrake',
    'Death Scissors',
    'Dimensional Death',
    'Empty Thrash',
    'Quadrastrike',
    'Saurian Slide',
    'Sinker Drill',
    'Spinal Cleave',
    'Uppercut',
    'Vertical Cleave'
  ],
  PhysicalDex: [
    'Amorphic Spikes',
    'Asuran Claws',
    'Barbed Crescent',
    'Claw Cyclone',
    'Disseverment',
    'Foot Kick',
    'Frenetic Rip',
    'Goblin Rush',
    'Hysteric Barrage',
    'Paralyzing Triad',
    'Seedspray',
    'Sickle Slash',
    'Smite of Rage',
    'Terror Touch',
    'Thrashing Assault',
    'Vanity Dive'
  ],
  PhysicalVit: [
    'Body Slam',
    'Cannonball',
    'Delta Thrust',
    'Glutinous Dart',
    'Grand Slam',
    'Power Attack',
    'Quad. Continuum',
    'Sprout Smack',
    'Sub-zero Smash',
    'Sweeping Gouge'
  ],
  PhysicalAgi: [
    'Benthic Typhoon',
    'Feather Storm',
    'Helldive',
    'Hydro Shot',
    'Jet Stream',
    'Pinecone Bomb',
    'Spiral Spin',
    'Wild Oats'
  ],
  PhysicalInt: ['Mandibular Bite', 'Queasyshroom'],
  PhysicalMnd: ['Ram Charge', 'Screwdriver', 'Tourbillion'],
  PhysicalChr: ['Bludgeon'],
  PhysicalHP: ['Final Sting'],
  Magical: [
    'Anvil Lightning',
    'Atra. Libations',
    'Blastbomb',
    'Blazing Bound',
    'Blinding Fulgor',
    'Bomb Toss',
    'Cesspool',
    'Crashing Thunder',
    'Cursed Sphere',
    'Dark Orb',
    'Death Ray',
    'Diffusion Ray',
    'Droning Whirlwind',
    'Embalming Earth',
    'Entomb',
    'Firespit',
    'Foul Waters',
    'Ice Break',
    'Leafstorm',
    'Maelstrom',
    'Palling Salvo',
    'Polar Roar',
    'Rail Cannon',
    'Retinal Glare',
    'Scouring Spate',
    'Searing Tempest',
    'Silent Storm',
    'Spectral Floe',
    'Subduction',
    'Tearing Gust',
    'Tem. Upheaval',
    'Tenebral Crush',
    'Uproot',
    'Water Bomb'
  ],
  MagicalMnd: ['Acrid Stream', 'Evryone. Grudge', 'Magic Hammer', 'Mind Blast', 'Nectarous Deluge', 'Regurgitation'],
  MagicalChr: ['Eyes On Me', 'Mysterious Light'],
  MagicalVit: ['Rending Deluge', 'Thermal Pulse'],
  MagicalDex: ['Charged Whisker', 'Gates of Hades'],
  MagicAccuracy: [
    '1000 Needles',
    'Absolute Terror',
    'Actinic Burst',
    'Auroral Drape',
    'Awful Eye',
    'Blank Gaze',
    'Blistering Roar',
    'Blood Drain',
    'Blood Saber',
    'Chaotic Eye',
    'Cimicine Discharge',
    'Cold Wave',
    'Corrosive Ooze',
    'Cruel Joke',
    'Demoralizing Roar',
    'Digest',
    'Dream Flower',
    'Enervation',
    'Feather Tickle',
    'Filamented Hold',
    'Frightful Roar',
    'Geist Wall',
    'Infrasonics',
    'Jettatura',
    'Light of Penance',
    'Lowing',
    'MP Drainkiss',
    'Mortal Ray',
    'Osmosis',
    'Reaving Wind',
    'Sandspin',
    'Sandspray',
    'Sheep Song',
    'Soporific',
    'Sound Blast',
    'Stinking Gas',
    'Venom Shell',
    'Voracious Trunk',
    'Yawn'
  ],
  Breath: [
    'Bad Breath',
    'Flying Hip Press',
    'Frost Breath',
    'Heat Breath',
    'Hecatomb Wave',
    'Magnetite Cloud',
    'Poison Breath',
    'Radiant Breath',
    'Self-Destruct',
    'Thunder Breath',
    'Vapor Spray',
    'Wind Breath'
  ],
  Stun: [
    'Blitzstrahl',
    'Frypan',
    'Head Butt',
    'Sudden Lunge',
    'Tail Slap',
    'Temporal Shift',
    'Thunderbolt',
    'Whirl of Rage'
  ],
  Healing: ['Healing Breeze', 'Magic Fruit', 'Plenilune Embrace', 'Pollen', 'Restoral', 'White Wind', 'Wild Carrot'],
  SkillBasedBuff: [
    'Barrier Tusk',
    'Diamondhide',
    'Magic Barrier',
    'Metallic Body',
    'Plasma Charge',
    'Pyric Bulwark',
    'Reactor Cool'
  ],
  Buff: [
    'Amplification',
    'Animating Wail',
    'Battery Charge',
    'Carcharian Verve',
    'Cocoon',
    'Erratic Flutter',
    'Exuviation',
    'Fantod',
    'Feather Barrier',
    'Harden Shell',
    'Memento Mori',
    'Mighty Guard',
    'Molting Plumage',
    'Nat. Meditation',
    'O. Counterstance',
    'Occultation',
    'Refueling',
    'Regeneration',
    'Saline Coat',
    'Triumphant Roar',
    'Warm-Up',
    'Winds of Promy.',
    'Zephyr Mantle'
  ]
};
const BLU_CATS = Object.keys(BLU_MAP);
const BLU_OF = {};
for (const c of BLU_CATS) for (const n of BLU_MAP[c]) BLU_OF[n] = c;
const BLU_DESC = {
  Physical: 'physical, no stat',
  PhysicalAcc: 'physical, needs accuracy',
  PhysicalStr: 'physical STR',
  PhysicalDex: 'physical DEX',
  PhysicalVit: 'physical VIT',
  PhysicalAgi: 'physical AGI',
  PhysicalInt: 'physical INT',
  PhysicalMnd: 'physical MND',
  PhysicalChr: 'physical CHR',
  PhysicalHP: 'physical, HP based',
  Magical: 'magic damage, INT',
  MagicalMnd: 'magic damage, MND',
  MagicalChr: 'magic damage, CHR',
  MagicalVit: 'magic damage, VIT',
  MagicalDex: 'magic damage, DEX',
  MagicAccuracy: 'debuffs and drains, magic accuracy',
  Breath: 'breath, HP based',
  Stun: 'stuns',
  Healing: 'healing',
  SkillBasedBuff: 'buffs that scale with skill',
  Buff: 'other buffs'
};
// families a new BLU file starts with (the rest are a click away in New set)
const BLU_STARTER = [
  'PhysicalStr',
  'PhysicalDex',
  'PhysicalVit',
  'PhysicalAgi',
  'Magical',
  'MagicalMnd',
  'MagicAccuracy',
  'Breath',
  'Stun',
  'Healing',
  'SkillBasedBuff',
  'Buff'
];
const bluKnownAt = (c, lv) =>
  (BLU_MAP[c] || []).some(n => {
    const l = bluLevel(n);
    return l != null && l <= lv;
  });
const isBlu = () => S.job === 'BLU' || S.sub === 'BLU';
const bluLevel = n => {
  const sp = META.spells && META.spells.find(s => s[0] === n);
  return sp ? sp[3][jobId('BLU')] : null;
};
// the blue spells this character can set at their level (BLU main, or half level as a support job)
// ---------- support job level ----------
// retail: half your main level, +1 for every 5 master levels on the main job (ML50 → 59 at 99);
// some private servers use 3:2 or 1:1 instead. The support job's own level caps it either way
const SUBRULE_KEY = () => 'swapsmith.subrule.' + (S.charName || '');
const subRule = () => {
  try {
    return localStorage.getItem(SUBRULE_KEY()) || '2:1';
  } catch (e) {
    return '2:1';
  }
};
const MLKEY = 'swapsmith.ml';
function masterLevels() {
  try {
    return JSON.parse(localStorage.getItem(MLKEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
const masterLevel = (job = S.job) => {
  const v = masterLevels()[(S.charName || '') + '|' + job];
  return v >= 1 && v <= 50 ? v : 0;
};
// job points spent per job (0 to 2100); master levels need all 2100 spent, so any ML counts as 2100.
// Spells the game data lists above level 99 (Utsusemi: San at 100, Full Cure at 1200) are job point gifts.
const JPKEY = 'swapsmith.jp';
function jobPointsAll() {
  try {
    return JSON.parse(localStorage.getItem(JPKEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
const jobPoints = (job = S.job) =>
  masterLevel(job) ? 2100 : Math.max(0, Math.min(2100, +jobPointsAll()[(S.charName || '') + '|' + job] || 0));
const mainSpOk = (a, job = S.job, lv = S.level) =>
  a != null && (a <= lv || (a > 99 && lv >= 99 && jobPoints(job) >= a));
const lvTag = a => (a > 99 ? `${a} JP` : `Lv ${a}`);
function subCap(lv = S.level, job = S.job) {
  const r = subRule(),
    base = r === '1:1' ? lv : r === '3:2' ? Math.floor((lv * 2) / 3) : Math.floor(lv / 2);
  return Math.max(1, base + (lv >= 99 ? Math.floor(masterLevel(job) / 5) : 0));
}
const bluCap = () => (S.job === 'BLU' ? S.level : S.sub === 'BLU' ? subLevel() : 0);
const bluKnown = c =>
  (BLU_MAP[c] || []).filter(n => {
    const l = bluLevel(n);
    return l != null && l <= bluCap();
  });
const bluLuaTable = () =>
  '{' + BLU_CATS.map(c => BLU_MAP[c].map(n => '[' + luaStr(n, "'") + "]='" + c + "'").join(',')).join(',\n    ') + '}';
const SONG_FAMILIES = [
  'minuet',
  'minne',
  'march',
  'madrigal',
  'prelude',
  'paeon',
  'ballad',
  'mambo',
  'etude',
  'carol',
  'elegy',
  'lullaby',
  'requiem',
  'threnody',
  'finale',
  'virelai',
  'hymnus',
  'mazurka',
  'scherzo',
  'operetta',
  'capriccio',
  'gavotte',
  'round',
  'fantasia',
  'sirvente',
  'dirge',
  'nocturne',
  'aubade',
  'pastoral',
  'fugue',
  'hum',
  'aria'
];
// slots that can hold the same item, which a Rare item can't do twice
const PARTNER = { ear1: 'ear2', ear2: 'ear1', ring1: 'ring2', ring2: 'ring1', main: 'sub', sub: 'main' };
const clash = (it, other) => !!(it && other && it === other && it.rare);
// main/sub pairing: two-handed weapons take only grips, hand-to-hand takes nothing, one-handed takes a shield or (with Dual Wield) a weapon
const SKILL_NAME = {
  1: 'Hand-to-Hand',
  2: 'Dagger',
  3: 'Sword',
  4: 'Great Sword',
  5: 'Axe',
  6: 'Great Axe',
  7: 'Scythe',
  8: 'Polearm',
  9: 'Katana',
  10: 'Great Katana',
  11: 'Club',
  12: 'Staff',
  25: 'Archery',
  26: 'Marksmanship',
  27: 'Throwing',
  41: 'Stringed instrument',
  42: 'Wind instrument',
  45: 'Handbell'
};
const SKILL_ID = Object.fromEntries(Object.entries(SKILL_NAME).map(([k, v]) => [v, +k]));
const RANGED_SKILLS = new Set([25, 26, 27]);
// ---------- weapon sets (sets.weapons.ClubShield and so on): switched by command, never by the other sets ----------
// any-job sets live in their own file: sets.shared.Fishing (GearSwap/Mote) or Shared_Fishing (LuAshitacast)
const isSharedPath = p => p && (p[0] === 'shared' || /^Shared_/.test(String(p[0])));
const sharedName = p => (p[0] === 'shared' ? String(p[1] || '') : String(p[0]).replace(/^Shared_/, ''));
const isWeaponSetPath = p => p && (p[0] === 'weapons' || /^Weapons_/.test(String(p[0])));
const weaponSetName = p => (p[0] === 'weapons' ? String(p[1] || '') : String(p[0]).replace(/^Weapons_/, ''));
// the weapon type a weapon set's name asks for: ClubShield → Club, DualDaggers → Dagger, GreatSword → Great Sword
function weaponSetSkill(name) {
  const n = String(name)
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  if (/h2h|handtohand|knuckle|fist/.test(n)) return 1;
  const order = Object.entries(SKILL_NAME)
    .map(([k, v]) => [+k, v.toLowerCase().replace(/[^a-z]/g, '')])
    .sort((a, b) => b[1].length - a[1].length);
  const hit = order.find(
    ([, v]) =>
      n.includes(v) ||
      n.includes(v.replace(/f$/, 'ves')) ||
      (v === 'archery' && /bow/.test(n)) ||
      (v === 'marksmanship' && /gun|crossbow/.test(n))
  );
  return hit ? hit[0] : null;
}
const weaponSetSub = name =>
  /dual|dw|pair|x2|twin/i.test(name)
    ? 'weapon'
    : /shield|board|buckler|aspis|scutum|targe/i.test(name)
      ? 'shield'
      : null;
// while a dual-wield weapon set is being ranked, Dual Wield counts as available whatever the sub job is now
let DW_SET = false;
// the weapon type a set prefers: its own choice, else the weapon skill's type for WS sets
function setWeaponClass(set) {
  if (set.wclass) return +set.wclass;
  if (isWeaponSetPath(set.path)) return weaponSetSkill(weaponSetName(set.path));
  const toks = set.path.flatMap(p => String(p).split('_'));
  const i = toks.findIndex(t => /^ws$/i.test(t));
  if (i >= 0 && toks[i + 1]) {
    const w = META.ws.find(x => x[0].toLowerCase() === toks[i + 1].toLowerCase());
    if (w && SKILL_ID[w[1]]) return SKILL_ID[w[1]];
  }
  return null;
}
const TWO_HANDED = new Set([4, 6, 7, 8, 10, 12]); // Great Sword, Great Axe, Scythe, Polearm, Great Katana, Staff
const mainKind = it =>
  !it ? null : it.sk === 1 ? 'h2h' : TWO_HANDED.has(it.sk) ? '2h' : [2, 3, 5, 9, 11].includes(it.sk) ? '1h' : null;
const subKind = it => (!it ? null : it.shield ? 'shield' : it.sk === 0 ? 'grip' : 'weapon');
function hasDualWield() {
  if (DW_SET) return true;
  const lv = S.level,
    sl = subCap();
  if (
    (S.job === 'NIN' && lv >= 10) ||
    (S.job === 'DNC' && lv >= 20) ||
    (S.job === 'THF' && lv >= 83) ||
    S.job === 'BLU'
  )
    return true;
  return (S.sub === 'NIN' && sl >= 10) || (S.sub === 'DNC' && sl >= 20);
}
// bows take arrows, crossbows bolts and guns bullets (LandSandBoat: other ammunition takes the ranged weapon off).
// Ammo without a delay (Tathlum and the like) can sit with any weapon, but you can't shoot with it.
const ammoKind = r => (r.sk === 25 ? 'arrows' : r.sub === 1 ? 'bullets' : 'bolts');
function ammoProblem(ammo, range, prof) {
  if (!ammo || !range || !(range.sk === 25 || range.sk === 26)) return null;
  if (ammo.st.delay) {
    if (ammo.sk !== range.sk || (range.sk === 26 && (ammo.sub || 0) !== (range.sub || 0)))
      return `${range.n} needs ${ammoKind(range)}`;
    return null;
  }
  return prof && prof.shoots ? `Can’t shoot: ${range.n} needs ${ammoKind(range)}` : null;
}
// why a sub item can't go with this main (null when it can)
function subProblem(subIt, mainIt) {
  const mk = mainKind(mainIt),
    sk = subKind(subIt);
  if (!mk || !sk) return null;
  if (mk === 'h2h') return 'Hand-to-hand: Sub must be empty';
  if (mk === '2h') return sk === 'grip' ? null : 'Two-handed main: grips only';
  if (sk === 'grip') return 'Grips need a two-handed main';
  if (sk === 'weapon' && !hasDualWield()) return 'Needs Dual Wield (NIN, DNC, THF, BLU or /NIN, /DNC)';
  return null;
}
const SLOT_ALIAS = {
  main: 'main',
  sub: 'sub',
  range: 'range',
  ranged: 'range',
  ammo: 'ammo',
  head: 'head',
  neck: 'neck',
  ear1: 'ear1',
  lear: 'ear1',
  left_ear: 'ear1',
  ear2: 'ear2',
  rear: 'ear2',
  right_ear: 'ear2',
  body: 'body',
  hands: 'hands',
  ring1: 'ring1',
  lring: 'ring1',
  left_ring: 'ring1',
  ring2: 'ring2',
  rring: 'ring2',
  right_ring: 'ring2',
  back: 'back',
  waist: 'waist',
  legs: 'legs',
  feet: 'feet'
};
const canonSlot = k => SLOT_ALIAS[String(k).toLowerCase()] || null;
const MOTE_NS = [
  'precast',
  'precast.FC',
  'precast.JA',
  'precast.WS',
  'precast.RA',
  'midcast',
  'midcast.RA',
  'midcast.Pet',
  'idle',
  'resting',
  'engaged',
  'defense',
  'buff'
];
// job abilities that also scale with stats: [weights, label]
const JUMPW = [
  { atk: 0.5, acc: 0.6, crit: 2, critd: 1.5, stp: 1.5, str: 0.3, dex: 0.3, vit: 0.4, tpb: 0.02 },
  'Jump · damage and TP'
];
const JA_W = {
  jump: JUMPW,
  'high jump': JUMPW,
  'spirit jump': JUMPW,
  'soul jump': JUMPW,
  'super jump': [{}, 'Super Jump'],
  charm: [{ chr: 3 }, 'Charm · CHR and Charm+'],
  'chi blast': [{ mnd: 2 }, 'Chi Blast · MND'],
  'shield bash': [{}, 'Shield Bash'],
  'weapon bash': [{}, 'Weapon Bash'],
  provoke: [{ enmity: 5 }, 'Provoke · enmity'],
  'animated flourish': [{ enmity: 5 }, 'Animated Flourish · enmity'],
  sentinel: [{ enmity: 3, dt: -4 }, 'Sentinel'],
  'elemental siphon': [{ summ: 4, mp: 0.02 }, 'Elemental Siphon · Summoning skill'], // both make the next hit a critical hit: Sneak Attack adds DEX to the damage, Trick Attack adds AGI
  'sneak attack': [{ dex: 3, critd: 2, atk: 0.3, acc: 0.3 }, 'Sneak Attack · DEX and critical damage'],
  'trick attack': [{ agi: 3, critd: 2, atk: 0.3, acc: 0.3 }, 'Trick Attack · AGI and critical damage'],
  // Convert swaps current HP and MP: what you get is limited by the smaller of the two maxes, so the set aims for them even (balanced below)
  convert: [{ hp: 1, mp: 1, hpp: 8, mpp: 8 }, 'Convert · HP and MP even'],
  steal: [{}, 'Steal'],
  mug: [{ dex: 1, agi: 1 }, 'Mug · DEX and AGI'],
  despoil: [{}, 'Despoil'],
  // Reward heals more with MND (over a floor set by the food) and with Reward+ gear
  reward: [{ mnd: 2 }, 'Reward · MND and Reward+'],
  repair: [{}, 'Repair · Repair+'],
  maintenance: [{}, 'Maintenance']
};
// which Art boosts the skill each Scholar set uses (Light Arts: white magic; Dark Arts: black magic; Enfeebling: by spell)
let JA_NAMES = new Set();
const SCH_ARTS = {
  cure: ['light arts'],
  cursna: ['light arts'],
  heal: ['light arts'],
  regen: ['light arts'],
  enhSkill: ['light arts'],
  stoneskin: ['light arts'],
  aquaveil: ['light arts'],
  divine: ['light arts'],
  enfMnd: ['light arts'],
  ele: ['dark arts'],
  mb: ['dark arts'],
  drain: ['dark arts'],
  stun: ['dark arts'],
  dark: ['dark arts'],
  enfInt: ['dark arts'],
  enf: ['light arts', 'dark arts']
};
const MAGES = new Set(['WHM', 'BLM', 'RDM', 'BRD', 'SMN', 'SCH', 'GEO']);
const HYBRID = new Set(['PLD', 'RUN', 'BLU', 'DRK']);
// jobs that hold hate: their fighting, defense and ability sets also want Enmity, DEF, VIT and HP. Any job's set named Tank counts too.
const TANKS = new Set(['PLD', 'RUN']);
const DW_JOBS = new Set(['NIN', 'DNC', 'THF', 'BLU', 'COR']);
const MODE_WORDS = new Set([
  'acc',
  'mod',
  'wsacc',
  'mekira',
  'brew',
  'normal',
  'dt',
  'pdt',
  'mdt',
  'hybrid',
  'resistant',
  'mb',
  'attcap',
  'low',
  'mid',
  'high',
  'fulltp'
]);

const STATL = {
  learn: 'Blue learning',
  hp: 'HP',
  mp: 'MP',
  cv: 'Converts HP↔MP',
  str: 'STR',
  dex: 'DEX',
  vit: 'VIT',
  agi: 'AGI',
  int: 'INT',
  mnd: 'MND',
  chr: 'CHR',
  acc: 'Acc',
  atk: 'Atk',
  racc: 'R.Acc',
  ratk: 'R.Atk',
  macc: 'M.Acc',
  mab: 'MAB',
  mdmg: 'M.Dmg',
  eva: 'Eva',
  meva: 'M.Eva',
  mdb: 'MDB',
  haste: 'Haste',
  mbd: 'MB Dmg',
  mbd2: 'MB Dmg II',
  scb: 'SC Bonus',
  dt: 'DT',
  pdt: 'PDT',
  pdt2: 'PDT II',
  mdt: 'MDT',
  mdt2: 'MDT II',
  bdt: 'BDT',
  fc: 'Fast Cast',
  sird: 'SIRD',
  cp: 'Cure Pot.',
  cp2: 'Cure Pot. II',
  cct: 'Cure Cast',
  wsd: 'WSD',
  wsacc: 'WS Acc',
  stp: 'Store TP',
  da: 'DA',
  ta: 'TA',
  qa: 'QA',
  crit: 'Crit',
  critd: 'Crit Dmg',
  dw: 'Dual Wield',
  sb: 'Subtle Blow',
  sb2: 'Subtle Blow II',
  refresh: 'Refresh',
  regen: 'Regen',
  regain: 'Regain',
  enmity: 'Enmity',
  cmp: 'Conserve MP',
  enhdur: 'Enh. Dur.',
  enh: 'Enh. Skill',
  enf: 'Enf. Skill',
  ele: 'Ele. Skill',
  dark: 'Dark Skill',
  heal: 'Heal. Skill',
  divine: 'Divine Skill',
  sing: 'Singing',
  wind: 'Wind',
  string: 'String',
  nin: 'Ninjutsu',
  blue: 'Blue Skill',
  summ: 'Summ. Skill',
  geo: 'Geo Skill',
  bell: 'Handbell',
  sct: 'Song Cast',
  songs: 'All Songs',
  songdur: 'Song Dur.',
  geomancy: 'Geomancy',
  indidur: 'Indi Dur.',
  bpd: 'BP Dmg',
  bpdelay: 'BP Delay',
  bpdelay2: 'BP Delay II',
  perp: 'Perpetuation',
  move: 'Movement',
  snap: 'Snapshot',
  rapid: 'Rapid Shot',
  recycle: 'Recycle',
  tpb: 'TP Bonus',
  waltz: 'Waltz Pot.',
  th: 'Treasure Hunter',
  counter: 'Counter',
  kick: 'Kick',
  ma: 'Martial Arts',
  phalanx: 'Phalanx',
  regenp: 'Regen Pot.',
  drain: 'Drain/Aspir',
  elect: 'Ele. Cast',
  mcrit: 'M.Crit',
  rolldelay: 'Roll Delay',
  qd: 'Quick Draw',
  stoneskin: 'Stoneskin',
  cursna: 'Cursna',
  aquaveil: 'Aquaveil',
  refreshp: 'Refresh Pot.',
  regendur: 'Regen Dur.',
  hct: 'Heal. Cast',
  hmp: 'Rest MP',
  hhp: 'Rest HP',
  zanshin: 'Zanshin',
  def: 'DEF',
  enspell: 'Enspell',
  enfeff: 'Enf. Effect',
  songrecast: 'Song Recast',
  aff: 'Affinity potency',
  dmg: 'DMG',
  delay: 'Delay',
  hpp: 'HP %',
  mpp: 'MP %',
  dps: 'DMG per delay'
};
const PCT = new Set([
  'learn',
  'hpp',
  'mpp',
  'fc',
  'haste',
  'dt',
  'pdt',
  'pdt2',
  'mdt',
  'mdt2',
  'bdt',
  'cp',
  'cp2',
  'cct',
  'wsd',
  'da',
  'ta',
  'qa',
  'crit',
  'critd',
  'aff',
  'enhdur',
  'move',
  'snap',
  'rapid',
  'sird',
  'songdur',
  'indidur',
  'th',
  'counter',
  'kick',
  'regenp',
  'refreshp',
  'hct',
  'elect',
  'sct',
  'dw',
  'mcrit',
  'recycle'
]);
const statVal = (k, v) =>
  k === 'cv'
    ? `Converts ${Math.abs(v)} ${v > 0 ? 'HP to MP' : 'MP to HP'}`
    : statLabel(k) + ' ' + (v > 0 ? '+' : '') + v + (PCT.has(k.replace(/^p_/, '')) ? '%' : '');
// a stat's weight in this set. Converting HP to MP is worth what the MP gained is worth, less the HP given up
// (unless the set weighs conversion itself)
const wOf = (prof, k) =>
  k === 'cv' && (prof.w || {}).cv == null
    ? ((prof.w || {}).mp || 0) - ((prof.w || {}).hp || 0)
    : (prof.w || {})[k] || 0;
const statLabel = k => (k.startsWith('p_') ? 'Pet ' + (STATL[k.slice(2)] || k.slice(2)) : STATL[k] || k);

// ---------- weapon skill table: type + stat modifiers ----------
// p = physical (WSD), c = critical, m = multi-hit, x = magical, r = ranged physical
const WS = {};
(function () {
  const rows = `savage blade|p|str.5 mnd.5;requiescat|m|mnd.73;chant du cygne|c|dex.8;sanguine blade|x|mnd.5 str.3;seraph blade|x|str.4 mnd.4;knights of round|p|str.4 mnd.4;atonement|p|;expiacion|p|str.3 int.3 dex.2;circle blade|p|str1;red lotus blade|x|str.4 int.4;burning blade|x|str.4 int.4;swift blade|m|str.5 mnd.5;vorpal blade|c|str.6;death blossom|m|str.3 mnd.5;imperator|p|dex.7 mnd.7;fast blade|m|str.4 dex.4
upheaval|p|vit.85;ukko's fury|c|str.8;king's justice|p|str.5;fell cleave|p|str.6;steel cyclone|p|str.6 vit.6;metatron torment|p|str.8;full break|p|str.5 vit.5
resolution|m|str.85;torcleaver|p|vit.8;dimidiation|p|dex.8;ground strike|p|str.5 int.5;shockwave|p|str.3 mnd.3;herculean slash|x|vit.8;scourge|p|str.4 vit.4;fimbulvetr|p|vit.6
victory smite|c|str.8;shijin spiral|m|dex.85;asuran fists|m|str.1 vit.1;raging fists|m|str.3 dex.3;howling fist|p|str.2 vit.5;tornado kick|p|str.4 vit.4;dragon kick|p|str.5 vit.5;ascetic's fury|c|str.5 vit.5;final heaven|p|vit.8;stringing pummel|c|str.32 vit.32;howling fist|p|str.2 vit.5;maru kala|p|str.6
rudra's storm|p|dex.8;evisceration|c|dex.5;exenterator|m|agi.85;mandalic stab|p|dex.6;aeolian edge|x|dex.4 int.4;mercy stroke|p|str.8;pyrrhic kleos|m|str.4 dex.4;shark bite|p|dex.4 agi.4;mordant rime|p|chr.7 dex.3;cyclone|x|dex.3 int.3;gust slash|x|dex.4 int.4;dancing edge|m|dex.4 chr.4;ruthless stroke|m|dex.7
tachi: fudo|p|str.8;tachi: shoha|m|str.85;tachi: kasha|p|str.75;tachi: rana|m|str.5;tachi: jinpu|x|str.3;tachi: ageha|p|chr.6 str.4;tachi: gekko|p|str.75;tachi: yukikaze|p|str.75;tachi: kaiten|p|str.8;tachi: koki|x|str.5 mnd.3;tachi: goten|x|str.6;tachi: kagero|x|str.75;tachi: hobaku|p|str.6;tachi: mumei|p|str.5
blade: hi|c|agi.8;blade: shun|m|dex.85;blade: metsu|p|dex.8;blade: ten|p|str.3 dex.3;blade: chi|x|str.3 int.3;blade: teki|x|str.3 int.3;blade: ku|m|str.3 dex.3;blade: kamu|p|str.6 int.6;blade: to|x|str.4 int.4;blade: yu|x|dex.4 int.4;blade: jin|c|str.3 dex.3;blade: retsu|p|str.2 dex.2
impulse drive|c|str1;stardiver|m|str.85;camlann's torment|p|vit.6;drakesbane|c|str.5;sonic thrust|p|str.4 dex.4;geirskogul|p|dex.8;penta thrust|m|str.2 dex.2;wheeling thrust|p|str.8;raiden thrust|x|str.4 int.4;skewer|m|str.5
decimation|m|str.5;rampage|c|str.5;cloudsplitter|x|str.4 mnd.4;primal rend|x|chr.6 dex.3;ruinator|m|str.85;mistral axe|p|str.5;onslaught|p|dex.8;calamity|p|str.5 vit.5;bora axe|p|dex1;smash axe|p|str.5
insurgency|m|str.2 int.2;cross reaper|p|str.6 mnd.6;quietus|p|str.6 mnd.6;entropy|m|int.85;catastrophe|p|str.4 int.4;infernal scythe|x|str.3 int.7;shadow of death|x|str.4 int.4;spiral hell|p|str.5 int.5;guillotine|m|str.25 mnd.25;origin|p|str.6 mnd.6
last stand|r|agi.85;trueflight|x|agi1;wildfire|x|agi.6;leaden salute|x|agi1;hot shot|x|agi.7;jishnu's radiance|c|dex.8;coronach|r|dex.4 agi.4;apex arrow|r|agi.85;empyreal arrow|r|str.2 agi.5;namas arrow|r|str.4 agi.4;refulgent arrow|r|str.6;detonator|r|agi.7;slug shot|r|agi.7;split shot|r|agi.7;numbing shot|r|agi.8;sniper shot|r|agi.7;terminus|p|dex.5;sarv|c|agi.8
myrkr|p|;shattersoul|m|int.85;cataclysm|x|str.3 int.3;vidohunir|x|int.8;omniscience|x|mnd.8;garland of bliss|x|mnd.7 str.3;retribution|p|str.4 mnd.5;gate of tartarus|p|chr.8;earth crusher|x|str.4 int.4;rock crusher|x|str.4 int.4;spirit taker|p|int.5 mnd.5;full swing|p|str1;oshala|x|int.6;exudation|p|int.5 mnd.5;
hexa strike|c|str.3 mnd.3;realmrazer|m|mnd.85;black halo|p|str.3 mnd.7;judgment|p|str.5 mnd.5;flash nova|x|str.5 mnd.5;true strike|c|str1;mystic boon|p|str.3 mnd.7;randgrith|p|str.4 mnd.4;dagan|p|;moonlight|p|;starlight|p|;seraph strike|x|str.4 mnd.4;skullbreaker|p|str1;dagda|p|str.4 mnd.4`;
  rows.split(/[;\n]/).forEach(r => {
    r = r.trim();
    if (!r) return;
    const [n, t, m] = r.split('|');
    const st = {};
    (m || '')
      .trim()
      .split(/\s+/)
      .forEach(x => {
        const mm = /^([a-z]+)([\d.]+)$/.exec(x);
        if (mm) st[mm[1]] = parseFloat(mm[2]);
      });
    WS[n] = { t, st };
  });
})();

// ---------- job catalog for suggestions ----------
const JOBDATA = {
  WAR: {
    ja: [
      'Berserk',
      'Warcry',
      'Aggressor',
      'Retaliation',
      'Restraint',
      'Blood Rage',
      'Mighty Strikes',
      'Tomahawk',
      'Provoke'
    ],
    ws: [
      'Upheaval',
      "Ukko's Fury",
      "King's Justice",
      'Savage Blade',
      'Impulse Drive',
      'Resolution',
      'Steel Cyclone',
      'Fell Cleave',
      'Judgment'
    ],
    magic: []
  },
  MNK: {
    ja: [
      'Boost',
      'Focus',
      'Dodge',
      'Chakra',
      'Counterstance',
      'Footwork',
      'Impetus',
      'Hundred Fists',
      'Mantra',
      'Formless Strikes'
    ],
    ws: [
      'Victory Smite',
      'Shijin Spiral',
      'Asuran Fists',
      'Raging Fists',
      'Howling Fist',
      'Tornado Kick',
      'Dragon Kick',
      "Ascetic's Fury"
    ],
    magic: []
  },
  WHM: {
    ja: ['Benediction', 'Devotion', 'Divine Caress', 'Afflatus Solace'],
    ws: ['Hexa Strike', 'Realmrazer', 'Black Halo', 'Flash Nova', 'Judgment'],
    magic: ['healing', 'enhancing', 'enfeebling', 'divine']
  },
  BLM: {
    ja: ['Manafont', 'Elemental Seal', 'Mana Wall', 'Enmity Douse'],
    ws: ['Myrkr', 'Shattersoul', 'Cataclysm', 'Vidohunir'],
    magic: ['elemental', 'dark', 'enfeebling', 'enhancing', 'mb']
  },
  RDM: {
    ja: ['Chainspell', 'Convert', 'Composure', 'Saboteur', 'Stymie'],
    ws: [
      'Savage Blade',
      'Sanguine Blade',
      'Seraph Blade',
      'Chant du Cygne',
      'Requiescat',
      'Black Halo',
      'Evisceration',
      'Aeolian Edge'
    ],
    magic: ['enhancing', 'enfeebling', 'elemental', 'healing', 'dark', 'mb']
  },
  THF: {
    ja: [
      'Sneak Attack',
      'Trick Attack',
      'Steal',
      'Flee',
      'Feint',
      'Perfect Dodge',
      'Accomplice',
      'Collaborator',
      'Despoil',
      'Conspirator'
    ],
    ws: ["Rudra's Storm", 'Evisceration', 'Exenterator', 'Mandalic Stab', 'Aeolian Edge', 'Savage Blade'],
    magic: [],
    extra: [['TreasureHunter']]
  },
  PLD: {
    ja: [
      'Invincible',
      'Sentinel',
      'Shield Bash',
      'Rampart',
      'Fealty',
      'Chivalry',
      'Holy Circle',
      'Cover',
      'Divine Emblem',
      'Majesty'
    ],
    ws: ['Savage Blade', 'Chant du Cygne', 'Requiescat', 'Atonement', 'Knights of Round', 'Sanguine Blade'],
    magic: ['healing', 'enhancing', 'divine'],
    extra: [['Enmity']]
  },
  DRK: {
    ja: [
      'Last Resort',
      'Souleater',
      'Arcane Circle',
      'Weapon Bash',
      'Nether Void',
      'Blood Weapon',
      'Diabolic Eye',
      'Scarlet Delirium',
      'Consume Mana'
    ],
    ws: ['Torcleaver', 'Resolution', 'Cross Reaper', 'Insurgency', 'Quietus', 'Entropy', 'Catastrophe', 'Savage Blade'],
    magic: ['dark', 'enfeebling', 'elemental']
  },
  BST: {
    ja: ['Charm', 'Reward', 'Call Beast', 'Bestial Loyalty', 'Familiar', 'Killer Instinct', 'Spur', 'Tame'],
    ws: ['Decimation', 'Rampage', 'Cloudsplitter', 'Primal Rend', 'Mistral Axe', 'Ruinator', 'Savage Blade'],
    magic: [],
    pet: 'bst'
  },
  BRD: {
    ja: ['Nightingale', 'Troubadour', 'Soul Voice', 'Pianissimo', 'Tenuto', 'Marcato'],
    ws: ["Rudra's Storm", 'Mordant Rime', 'Savage Blade', 'Evisceration', 'Aeolian Edge'],
    magic: ['songs', 'healing']
  },
  RNG: {
    ja: [
      'Barrage',
      'Sharpshot',
      'Scavenge',
      'Camouflage',
      'Velocity Shot',
      'Double Shot',
      'Decoy Shot',
      'Hover Shot',
      'Eagle Eye Shot'
    ],
    ws: [
      'Last Stand',
      'Trueflight',
      'Wildfire',
      "Jishnu's Radiance",
      'Coronach',
      'Apex Arrow',
      'Empyreal Arrow',
      'Savage Blade'
    ],
    magic: [],
    ranged: true
  },
  SAM: {
    ja: [
      'Meditate',
      'Third Eye',
      'Hasso',
      'Seigan',
      'Sekkanoki',
      'Meikyo Shisui',
      'Konzen-ittai',
      'Warding Circle',
      'Blade Bash',
      'Sengikori'
    ],
    ws: [
      'Tachi: Fudo',
      'Tachi: Shoha',
      'Tachi: Kasha',
      'Tachi: Rana',
      'Tachi: Jinpu',
      'Tachi: Ageha',
      'Impulse Drive',
      'Stardiver'
    ],
    magic: []
  },
  NIN: {
    ja: ['Innin', 'Yonin', 'Mijin Gakure', 'Futae', 'Issekigan', 'Sange'],
    ws: [
      'Blade: Hi',
      'Blade: Shun',
      'Blade: Metsu',
      'Blade: Ten',
      'Blade: Chi',
      'Blade: Teki',
      'Blade: Ku',
      'Savage Blade',
      'Evisceration',
      'Aeolian Edge'
    ],
    magic: ['ninjutsu']
  },
  DRG: {
    ja: [
      'Jump',
      'High Jump',
      'Spirit Jump',
      'Soul Jump',
      'Super Jump',
      'Ancient Circle',
      'Angon',
      'Call Wyvern',
      'Spirit Link',
      'Deep Breathing',
      'Steady Wing',
      'Spirit Surge'
    ],
    ws: ["Camlann's Torment", 'Stardiver', 'Drakesbane', 'Impulse Drive', 'Sonic Thrust', 'Geirskogul', 'Savage Blade'],
    magic: [],
    pet: 'drg'
  },
  SMN: {
    ja: ['Astral Flow', 'Elemental Siphon', 'Apogee', 'Mana Cede', "Avatar's Favor", 'Astral Conduit'],
    ws: ['Garland of Bliss', 'Shattersoul', 'Cataclysm', 'Retribution'],
    magic: ['summoning', 'healing', 'enhancing'],
    pet: 'smn'
  },
  BLU: {
    ja: ['Chain Affinity', 'Burst Affinity', 'Efflux', 'Diffusion', 'Unbridled Learning', 'Azure Lore'],
    ws: ['Chant du Cygne', 'Savage Blade', 'Requiescat', 'Expiacion', 'Sanguine Blade', 'Black Halo', 'Realmrazer'],
    magic: ['blue', 'healing']
  },
  COR: {
    ja: ['Random Deal', 'Wild Card', 'Snake Eye', 'Fold', 'Triple Shot', 'Crooked Cards'],
    ws: [
      'Leaden Salute',
      'Last Stand',
      'Wildfire',
      'Savage Blade',
      'Hot Shot',
      'Requiescat',
      'Aeolian Edge',
      'Evisceration'
    ],
    magic: [],
    ranged: true,
    cor: true
  },
  PUP: {
    ja: [
      'Activate',
      'Deus Ex Automata',
      'Repair',
      'Maintenance',
      'Overdrive',
      'Tactical Switch',
      'Role Reversal',
      'Ventriloquy',
      'Maneuver'
    ],
    ws: [
      'Victory Smite',
      'Shijin Spiral',
      'Asuran Fists',
      'Howling Fist',
      'Dragon Kick',
      'Tornado Kick',
      'Stringing Pummel'
    ],
    magic: [],
    pet: 'pup'
  },
  DNC: {
    ja: ['Trance', 'No Foot Rise', 'Saber Dance', 'Fan Dance', 'Presto', 'Grand Pas'],
    ws: ["Rudra's Storm", 'Pyrrhic Kleos', 'Evisceration', 'Exenterator', 'Aeolian Edge', 'Shark Bite'],
    magic: [],
    dnc: true
  },
  SCH: {
    ja: ['Tabula Rasa', 'Enlightenment', 'Rapture', 'Ebullience', 'Perpetuance', 'Immanence', 'Penury', 'Celerity'],
    ws: ['Myrkr', 'Omniscience', 'Shattersoul', 'Cataclysm'],
    magic: ['elemental', 'dark', 'enfeebling', 'enhancing', 'healing', 'mb', 'helix']
  },
  GEO: {
    ja: [
      'Bolster',
      'Full Circle',
      'Lasting Emanation',
      'Ecliptic Attrition',
      'Collimated Fervor',
      'Life Cycle',
      'Blaze of Glory',
      'Dematerialize',
      'Theurgic Focus',
      'Concentric Pulse',
      'Radial Arcana',
      'Mending Halation',
      'Entrust',
      'Widened Compass'
    ],
    ws: ['Exudation', 'Hexa Strike', 'Black Halo', 'Realmrazer', 'Judgment'],
    magic: ['geomancy', 'elemental', 'dark', 'enfeebling', 'healing', 'enhancing', 'mb'],
    pet: 'geo'
  },
  RUN: {
    ja: [
      'Elemental Sforzo',
      'Vallation',
      'Valiance',
      'Pflug',
      'Battuta',
      'Liement',
      'Gambit',
      'Rayke',
      'Swordplay',
      'Embolden',
      'Vivacious Pulse',
      'One for All',
      'Lunge',
      'Swipe'
    ],
    ws: ['Dimidiation', 'Resolution', 'Ground Strike', 'Savage Blade', 'Shockwave', 'Fell Cleave', 'Requiescat'],
    magic: ['enhancing', 'divine', 'healing'],
    extra: [['Enmity']]
  }
};
const MAGIC_SETS = {
  healing: [
    ['precast', 'FC', 'Cure'],
    ['midcast', 'Cure'],
    ['midcast', 'Curaga'],
    ['midcast', 'Cursna'],
    ['midcast', 'StatusRemoval']
  ],
  enhancing: [
    ['precast', 'FC', 'Enhancing Magic'],
    ['midcast', 'Enhancing Magic'],
    ['midcast', 'Refresh'],
    ['midcast', 'Regen'],
    ['midcast', 'Stoneskin'],
    ['midcast', 'Phalanx'],
    ['midcast', 'BarElement'],
    ['midcast', 'Aquaveil']
  ],
  enfeebling: [
    ['midcast', 'Enfeebling Magic'],
    ['midcast', 'MndEnfeebles'],
    ['midcast', 'IntEnfeebles']
  ],
  elemental: [
    ['precast', 'FC', 'Elemental Magic'],
    ['midcast', 'Elemental Magic'],
    ['midcast', 'Elemental Magic', 'Resistant']
  ],
  mb: [['magic_burst']],
  helix: [['midcast', 'Helix']],
  dark: [
    ['midcast', 'Dark Magic'],
    ['midcast', 'Drain'],
    ['midcast', 'Aspir'],
    ['midcast', 'Stun']
  ],
  divine: [
    ['midcast', 'Divine Magic'],
    ['midcast', 'Flash']
  ],
  ninjutsu: [
    ['precast', 'FC', 'Utsusemi'],
    ['midcast', 'Utsusemi'],
    ['midcast', 'ElementalNinjutsu'],
    ['midcast', 'NinjutsuDebuff'],
    ['midcast', 'NinjutsuBuff']
  ],
  songs: [
    ['precast', 'FC', 'BardSong'],
    ['midcast', 'SongEffect'],
    ['midcast', 'SongDebuff'],
    ['midcast', 'Lullaby'],
    ['midcast', 'Ballad'],
    ['midcast', 'March'],
    ['midcast', 'Minuet'],
    ['midcast', 'Madrigal'],
    ['midcast', 'Paeon']
  ],
  blue: [
    ['Learning'],
    ['midcast', 'Blue Magic'],
    ['midcast', 'Blue Magic', 'Physical'],
    ['midcast', 'Blue Magic', 'PhysicalAcc'],
    ['midcast', 'Blue Magic', 'PhysicalStr'],
    ['midcast', 'Blue Magic', 'PhysicalDex'],
    ['midcast', 'Blue Magic', 'PhysicalVit'],
    ['midcast', 'Blue Magic', 'PhysicalAgi'],
    ['midcast', 'Blue Magic', 'PhysicalInt'],
    ['midcast', 'Blue Magic', 'PhysicalMnd'],
    ['midcast', 'Blue Magic', 'PhysicalChr'],
    ['midcast', 'Blue Magic', 'PhysicalHP'],
    ['midcast', 'Blue Magic', 'Magical'],
    ['midcast', 'Blue Magic', 'MagicalMnd'],
    ['midcast', 'Blue Magic', 'MagicalChr'],
    ['midcast', 'Blue Magic', 'MagicalVit'],
    ['midcast', 'Blue Magic', 'MagicalDex'],
    ['midcast', 'Blue Magic', 'MagicAccuracy'],
    ['midcast', 'Blue Magic', 'Breath'],
    ['midcast', 'Blue Magic', 'Stun'],
    ['midcast', 'Blue Magic', 'Healing'],
    ['midcast', 'Blue Magic', 'SkillBasedBuff'],
    ['midcast', 'Blue Magic', 'Buff']
  ],
  geomancy: [
    ['midcast', 'Geomancy'],
    ['midcast', 'Geomancy', 'Indi']
  ],
  summoning: [
    ['precast', 'BloodPactWard'],
    ['precast', 'BloodPactRage'],
    ['midcast', 'SummoningMagic']
  ]
};
const PET_SETS = {
  smn: [
    ['midcast', 'Pet', 'BloodPactWard'],
    ['midcast', 'Pet', 'PhysicalBloodPactRage'],
    ['midcast', 'Pet', 'MagicalBloodPactRage'],
    ['idle', 'Avatar']
  ],
  bst: [
    ['midcast', 'Pet', 'WS'],
    ['midcast', 'Pet', 'MagicReady'],
    ['idle', 'Pet'],
    ['idle', 'Pet', 'Engaged']
  ],
  pup: [
    ['midcast', 'Pet', 'WeaponSkill'],
    ['midcast', 'Pet', 'Elemental Magic'],
    ['midcast', 'Pet', 'Cure'],
    ['idle', 'Pet'],
    ['idle', 'Pet', 'Engaged']
  ],
  drg: [
    ['midcast', 'Pet', 'HealingBreath'],
    ['midcast', 'Pet', 'Breath'],
    ['idle', 'Pet']
  ],
  geo: [['idle', 'Pet']]
};

function suggestedPaths(job, modes) {
  const d = JOBDATA[job] || { ja: [], ws: [], magic: [] };
  const out = [];
  const add = p => out.push(p);
  const caster = d.magic.length > 0;
  if (caster || job === 'NIN') add(['precast', 'FC']);
  d.magic.forEach(m => (MAGIC_SETS[m] || []).forEach(add));
  if (caster) add(['midcast', 'FastRecast']);
  d.ja.forEach(j => add(['precast', 'JA', j]));
  if (d.dnc) {
    add(['precast', 'Waltz']);
    add(['precast', 'Step']);
    add(['precast', 'Samba']);
    add(['precast', 'Jig']);
    add(['precast', 'Flourish1', 'Violent Flourish']);
    add(['buff', 'Climactic Flourish']);
  }
  if (d.cor) {
    add(['precast', 'CorsairRoll']);
    add(['precast', 'LuzafRing']);
    add(['precast', 'CorsairShot']);
    add(['midcast', 'CorsairShot']);
    add(['midcast', 'CorsairShot', 'Acc']);
  }
  add(['precast', 'WS']);
  d.ws.forEach(w => add(['precast', 'WS', w]));
  if (d.ranged) {
    add(['precast', 'RA']);
    add(['midcast', 'RA']);
    add(['midcast', 'RA', 'Acc']);
  }
  if (d.pet) PET_SETS[d.pet].forEach(add);
  (d.extra || []).forEach(add);
  add(['idle']);
  add(['idle', 'Town']);
  const idleModes = (modes && modes.Idle) || ['DT'];
  idleModes.filter(m => !/^normal$/i.test(m)).forEach(m => add(['idle', m]));
  add(['resting']);
  add(['engaged']);
  const off = (modes && modes.Offense) || ['Acc'];
  off.filter(m => !/^(normal|none)$/i.test(m)).forEach(m => add(['engaged', m]));
  const hyb = (modes && modes.Hybrid) || ['DT'];
  hyb.filter(m => !/^normal$/i.test(m)).forEach(m => add(['engaged', m]));
  add(['defense', 'PDT']);
  add(['defense', 'MDT']);
  add(['Kiting']);
  add(['buff', 'Doom']);
  return out;
}

// ---------- LuAshitacast naming ----------
function lacName(path) {
  const p = path.slice();
  const h = p[0];
  if (h === 'precast') {
    if (p[1] === 'FC') return ['Precast'].concat(p.slice(2)).join('_');
    if (p[1] === 'JA') return ['JA'].concat(p.slice(2)).join('_');
    if (p[1] === 'WS') return ['WS'].concat(p.slice(2)).join('_');
    if (p[1] === 'RA') return ['Preshot'].concat(p.slice(2)).join('_');
    return ['Precast'].concat(p.slice(1)).join('_');
  }
  if (h === 'midcast') {
    if (p[1] === 'FastRecast') return 'Midcast';
    if (p[1] === 'RA') return ['Midshot'].concat(p.slice(2)).join('_');
    if (p[1] === 'Pet') return ['Pet'].concat(p.slice(2)).join('_');
    return ['Midcast'].concat(p.slice(1)).join('_');
  }
  if (h === 'defense') return p[1] === 'PDT' ? 'DT' : p[1] || 'DT';
  if (h === 'buff') return ['Buff'].concat(p.slice(1)).join('_');
  return p.map((s, i) => (i === 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s)).join('_');
}
// translate a set's name to the standard names each format's handlers look for
const STD_DROP = /^(standard|normal|default|base|main|regular)$/i;
const STD_WORD = {
  accuracy: 'Acc',
  acc: 'Acc',
  highacc: 'Acc',
  dt: 'DT',
  pdt: 'PDT',
  mdt: 'MDT',
  hybrid: 'Hybrid',
  resistant: 'Resistant',
  town: 'Town'
};
const nameKind = n => {
  const l = String(n).toLowerCase().replace(/_/g, ' ');
  if (META.ws.some(w => w[0].toLowerCase() === l)) return ['ws', META.ws.find(w => w[0].toLowerCase() === l)[0]];
  if (META.ja.some(j => j[0].toLowerCase() === l)) return ['ja', META.ja.find(j => j[0].toLowerCase() === l)[0]];
  if (META.spells.some(s => s[0].toLowerCase() === l))
    return ['spell', META.spells.find(s => s[0].toLowerCase() === l)[0]];
  const sk = NB_SKILLS.find(s => s.toLowerCase() === l);
  if (sk) return ['spell', sk];
  return null;
};
function toStdPath(path, fromFmt) {
  let p = path.slice();
  if (fromFmt === 'lac' && p.length === 1) {
    const g = gsFromLac(p[0]);
    if (g.length > 1 || g[0] !== p[0]) p = g;
    else {
      const k = nameKind(p[0]);
      if (k) p = k[0] === 'ws' ? ['precast', 'WS', k[1]] : k[0] === 'ja' ? ['precast', 'JA', k[1]] : ['midcast', k[1]];
    }
    // 'WS_Savage Blade' style leaves the name split; join what follows the head back into one name when it's a real one
    if (p.length > 2 && /^(WS|JA)$/.test(p[1])) {
      const nm = p.slice(2).join(' ');
      const k = nameKind(nm);
      if (k) p = p.slice(0, 2).concat([k[1]]);
    }
    if (p[0] === 'midcast' && p.length > 2 && p[1] !== 'Pet' && p[1] !== 'RA') {
      const nm = p.slice(1).join(' ');
      const k = nameKind(nm);
      if (k && k[0] === 'spell') p = ['midcast', k[1]];
    }
    return p;
  }
  const head = String(p[0]).toLowerCase(),
    rest = p.slice(1);
  const tidy = r => r.filter(x => !STD_DROP.test(x)).map(x => STD_WORD[String(x).toLowerCase()] || x);
  const sub = String(rest[0] || '').toLowerCase();
  if (head === 'idle' || (head === 'aftercast' && sub === 'idle'))
    return ['idle'].concat(tidy(head === 'idle' ? rest : rest.slice(1)));
  if (['tp', 'engaged', 'melee'].includes(head) || (head === 'aftercast' && ['tp', 'engaged'].includes(sub)))
    return ['engaged'].concat(tidy(head === 'aftercast' ? rest.slice(1) : rest));
  if (['ws', 'weaponskill', 'weaponskills'].includes(head)) return ['precast', 'WS'].concat(tidy(rest));
  if (['ja', 'jobability', 'abilities', 'ability'].includes(head)) return ['precast', 'JA'].concat(rest);
  if (['fastcast', 'fc'].includes(head)) return ['precast', 'FC'].concat(tidy(rest));
  if (['resting', 'rest'].includes(head)) return ['resting'].concat(tidy(rest));
  if (['kiting', 'movement', 'run', 'speed'].includes(head)) return ['Kiting'];
  if (['dt', 'pdt'].includes(head)) return ['defense', 'PDT'].concat(tidy(rest));
  if (head === 'mdt') return ['defense', 'MDT'].concat(tidy(rest));
  if (head === 'town') return ['idle', 'Town'];
  if (head === 'precast') {
    if (['fastcast', 'fc', 'magic', 'spells', 'spell'].includes(sub))
      return ['precast', 'FC'].concat(tidy(rest.slice(1)));
    if (['ws', 'weaponskill'].includes(sub)) return ['precast', 'WS'].concat(tidy(rest.slice(1)));
    if (['ja', 'jobability'].includes(sub)) return ['precast', 'JA'].concat(rest.slice(1));
    if (['ra', 'ranged', 'snapshot'].includes(sub)) return ['precast', 'RA'].concat(tidy(rest.slice(1)));
    const k = rest[0] && nameKind(rest[0]);
    if (k && k[0] === 'ws') return ['precast', 'WS', k[1]].concat(tidy(rest.slice(1)));
    if (k && k[0] === 'ja') return ['precast', 'JA', k[1]].concat(rest.slice(1));
    return p;
  }
  if (head === 'midcast') {
    if (['ra', 'ranged'].includes(sub)) return ['midcast', 'RA'].concat(tidy(rest.slice(1)));
    return ['midcast'].concat(rest.slice(0, 1), tidy(rest.slice(1)));
  }
  if (p.length === 1 || !/^(buff|defense|engaged|idle|precast|midcast|resting|Kiting)$/.test(p[0])) {
    const k = nameKind(p[0]);
    if (k)
      return (
        k[0] === 'ws' ? ['precast', 'WS', k[1]] : k[0] === 'ja' ? ['precast', 'JA', k[1]] : ['midcast', k[1]]
      ).concat(tidy(rest));
  }
  return p;
}
function gsFromLac(name) {
  const parts = name.split('_');
  const h = parts[0].toLowerCase();
  const r = parts.slice(1);
  const map = {
    precast: ['precast', 'FC'],
    ja: ['precast', 'JA'],
    ws: ['precast', 'WS'],
    preshot: ['precast', 'RA'],
    midshot: ['midcast', 'RA'],
    pet: ['midcast', 'Pet'],
    buff: ['buff'],
    idle: ['idle'],
    engaged: ['engaged'],
    tp: ['engaged'],
    resting: ['resting'],
    kiting: ['Kiting']
  };
  if (h === 'midcast') return r.length ? ['midcast'].concat(r) : ['midcast', 'FastRecast'];
  if (h === 'dt') return ['defense', 'PDT'];
  if (h === 'mdt') return ['defense', 'MDT'];
  if (map[h]) return map[h].concat(r.filter(x => !/^default$/i.test(x)));
  return [name];
}

// ---------- item database ----------
const DB = { items: [], byName: new Map(), ready: false, cache: new Map() };
function loadCustomItems() {
  try {
    return JSON.parse(localStorage.getItem('swapsmith.custom') || '[]');
  } catch (e) {
    return [];
  }
}
function saveCustomItems(list) {
  try {
    localStorage.setItem('swapsmith.custom', JSON.stringify(list));
  } catch (e) {}
}
// an item's own (short) name always finds it; its long name finds it unless that's another item's short name
// (Spae. Gloves +4's long name is Spaekona's Gloves), so the order of items.json doesn't matter
function indexItem(it) {
  const k = it.n.toLowerCase(),
    had = DB.byName.get(k);
  if (!had || had.n.toLowerCase() !== k || it.custom) DB.byName.set(k, it); // your own items win, as before
  if (it.enl && !DB.byName.has(it.enl.toLowerCase())) DB.byName.set(it.enl.toLowerCase(), it);
}
async function loadDB() {
  const res = await fetch('items.json?v=' + APPV);
  const raw = await res.json();
  DB.items = raw.map(r => ({
    n: r[0],
    s: r[1],
    j: r[2],
    l: r[3],
    il: r[4],
    st: r[5] || {},
    sk: r[6] || 0,
    enl: r[7] || '',
    q: r[8] || [],
    x: r[9] || 0,
    lt: r[10] || [],
    hk: r[11] || [],
    rare: r[12] || 0,
    hq: r[13] || 0,
    shield: r[14] || 0,
    races: r[15] || 0,
    qv: r[16] || {},
    ex: (r[17] || 0) & 1,
    noah: (r[17] || 0) & 2 ? 1 : 0,
    unn: r[18] || [],
    sub: r[19] || 0
  }));
  loadCustomItems().forEach(c =>
    DB.items.push({
      n: c.n,
      s: c.s,
      j: c.j,
      l: c.l,
      il: 0,
      st: c.st || {},
      sk: 0,
      enl: '',
      q: [],
      lt: [],
      custom: true
    })
  );
  DB.items.forEach(indexItem);
  // largest value seen for each named effect ("Charm"+8), so a +N item scores relative to the best one
  DB.qmax = {};
  DB.qterms = new Set();
  for (const it of DB.items) {
    for (const q of it.q) DB.qterms.add(q);
    for (const k in it.qv || {}) DB.qmax[k] = Math.max(DB.qmax[k] || 0, it.qv[k]);
  }
  DB.ready = true;
  DB.cache.clear();
}
const findItem = name => (name ? DB.byName.get(String(name).toLowerCase()) : null);
function canWear(it, slotK, job, level) {
  return !!(it && (it.s >> SLOT[slotK].b) & 1 && (it.j >> jobId(job)) & 1 && it.l <= level && raceOk(it));
}
let IGNORE_OWNED = false;
function candidates(slotK, job, level, all) {
  const ownOn = typeof OWNED !== 'undefined' && OWNED.on && OWNED.items.length && !IGNORE_OWNED;
  const key =
    slotK +
    '|' +
    job +
    '|' +
    level +
    '|' +
    (all ? 1 : 0) +
    '|' +
    (S.race || 0) +
    '|' +
    (ownOn ? OWNED.items.length : 0);
  if (DB.cache.has(key)) return DB.cache.get(key);
  const b = SLOT[slotK].b,
    jb = jobId(job);
  const list = DB.items.filter(
    it => (it.s >> b) & 1 && (all || ((it.j >> jb) & 1 && it.l <= level && raceOk(it) && (!ownOn || ownedOk(it))))
  );
  DB.cache.set(key, list);
  return list;
}

// ---------- ranking profiles ----------
// Every ranking number lives in weights.json, with a note on each, so it can be read and checked without the code.
const WT = {}; // weights.json as loaded
const W = {}; // base weights per kind of set (weights.json "sets")
// weights.json names each stat in plain words ("Fast Cast", "Healing magic casting time"); the app uses short codes
const WT_CODE = {}; // plain name (lower case) -> code, from weights.json "statNames"
const WT_BAD = new Set(); // names in weights.json that aren't in statNames
const wtCode = n => {
  const pet = /^pet:\s*/i.test(n),
    base = n
      .replace(/^pet:\s*/i, '')
      .trim()
      .toLowerCase();
  const c = WT_CODE[base] || (STATL[base] ? base : null);
  if (!c) WT_BAD.add(n);
  return c ? (pet ? 'p_' + c : c) : null;
};
// a weights table from weights.json, as {code: weight}; text such as "why" is skipped
const wtw = o => {
  const r = {};
  for (const k in o || {}) {
    if (k[0] === '_' || typeof o[k] !== 'number') continue;
    const c = wtCode(k);
    if (c) r[c] = o[k];
  }
  return r;
};
const wtAdd = (w, o) => {
  for (const k in o) w[k] = (w[k] || 0) + o[k];
};
async function loadWeights() {
  const r = await fetch('weights.json?v=' + APPV);
  if (!r.ok) throw new Error('weights.json');
  Object.assign(WT, await r.json());
  for (const [c, n] of Object.entries(WT.statNames || {}))
    if (c !== 'why' && typeof n === 'string') WT_CODE[n.toLowerCase()] = c;
  for (const k in WT.sets) W[k] = wtw(WT.sets[k].weights);
  Object.assign(STAT_CAPS, wtw(WT.caps));
  // check every stat name once, so a typo in weights.json is reported instead of quietly ignored
  const walk = (o, key) => {
    if (!o || typeof o !== 'object') return;
    if (key === 'weights' || key === 'base' || key === 'mage' || key === 'other' || /^[A-Z]{3}$/.test(key)) wtw(o);
    for (const k in o) walk(o[k], k);
  };
  walk(WT, '');
  if (WT_BAD.size) {
    console.warn('weights.json: unknown stat names', [...WT_BAD]);
    setTimeout(
      () =>
        toast(
          'weights.json has stat names it doesn’t know: ' + [...WT_BAD].join(', ') + '. Those weights are ignored.'
        ),
      1500
    );
  }
}
// LandSandBoat's own weapon skill scripts (meta.wsx) first; the hand-made table only fills gaps
function wsFromMeta(name) {
  const x =
    META.wsx &&
    (META.wsx[name] || META.wsx[Object.keys(META.wsx).find(n => n.toLowerCase() === String(name || '').toLowerCase())]);
  if (!x) return null;
  const classic = tpOpts().f === 'classic';
  const st = classic && Object.keys(x.st).length ? x.st : x.sr;
  const hits = classic ? x.h : x.hr;
  const t = x.k === 'x' ? 'x' : x.k === 'r' ? 'r' : x.c ? 'c' : hits >= 3 ? 'm' : 'p';
  return { t, st, crit: !!x.c, hybrid: !!x.hy, hits };
}
function wsWeights(name) {
  const m = wsFromMeta(name);
  const d = m || WS[String(name || '').toLowerCase()];
  const t = d ? d.t : 'p';
  const WS_T = WT.weaponSkills;
  const w = wtw(WS_T.types[t].weights);
  const st = d ? d.st : { str: 1 };
  // a weapon skill's stat modifiers lead: each 10% of modifier is worth 0.3 points per stat point
  for (const k in st) w[k] = (w[k] || 0) + st[k] * WS_T.modifierPoints.per100;
  // ranged critical weapon skills (Jishnu's Radiance…) want crits; Flaming Arrow and other hybrids also add magic damage
  if (t === 'r' && d && d.crit) Object.assign(w, wtw(WS_T.rangedCrit.weights));
  if (t === 'r' && d && d.hybrid) Object.assign(w, wtw(WS_T.rangedHybrid.weights));
  const nb = [];
  nb.push([/^Fotia (Gorget|Belt)$/, { m: 45, c: 30, p: 25, x: 15, r: 20 }[t]]);
  if (t === 'x') nb.push([/^Orpheus's Sash$/, 20]);
  const sit = [
    [
      /^(Flame|Soil|Aqua|Breeze|Snow|Thunder|Light|Shadow) (Gorget|Belt)$/,
      t === 'm' ? 35 : 25,
      'WS skillchain element matches'
    ]
  ];
  const TL = { p: 'physical, WS damage', c: 'critical hit', m: 'multi-hit', x: 'magical', r: 'ranged' }[t];
  const mods = Object.keys(st)
    .sort((a, b) => st[b] - st[a])
    .map(k => k.toUpperCase() + ' ' + Math.round(st[k] * 100) + '%')
    .join(' / ');
  // the weapon that swings: ranged skills use the ranged weapon's DMG, the rest the main hand
  return {
    w,
    nb,
    sit,
    dmgSlots: t === 'r' ? ['range', 'ammo'] : t === 'x' ? null : ['main', 'sub'],
    label:
      (d ? '' : 'Generic ') +
      'Weapon skill · ' +
      TL +
      (d && d.crit && t === 'r' ? ' · critical hits' : '') +
      (mods ? ' · ' + mods : '')
  };
}

function pathTokens(path) {
  return path
    .flatMap(p => String(p).split('_'))
    .map(t => t.trim().toLowerCase())
    .filter(Boolean);
}
const PRESETS = [
  ['fc', 'Fast Cast'],
  ['fcCure', 'Fast Cast · Cure'],
  ['fcSong', 'Fast Cast · songs'],
  ['fr', 'Fast recast'],
  ['cure', 'Cure potency'],
  ['heal', 'Healing magic skill'],
  ['cursna', 'Cursna'],
  ['enh', 'Enhancing · duration'],
  ['enhSkill', 'Enhancing · skill'],
  ['regen', 'Regen potency'],
  ['refresh', 'Refresh potency'],
  ['stoneskin', 'Stoneskin'],
  ['enf', 'Enfeebling'],
  ['enfMnd', 'Enfeebling · MND'],
  ['enfInt', 'Enfeebling · INT'],
  ['ele', 'Elemental damage'],
  ['mb', 'Magic burst'],
  ['dark', 'Dark magic'],
  ['drain', 'Drain / Aspir'],
  ['stun', 'Stun'],
  ['divine', 'Divine magic'],
  ['enmity', 'Enmity'],
  ['utsu', 'Utsusemi'],
  ['ninEle', 'Elemental ninjutsu'],
  ['ninDebuff', 'Ninjutsu debuff'],
  ['ninBuff', 'Ninjutsu buff'],
  ['song', 'Song potency'],
  ['songDebuff', 'Song debuff'],
  ['blueP', 'Blue magic · physical'],
  ['blueM', 'Blue magic · magical'],
  ['blueAcc', 'Blue magic · accuracy'],
  ['blueHeal', 'Blue magic · healing'],
  ['blueBuff', 'Blue magic · skill'],
  ['blueRecast', 'Blue magic · buffs (recast)'],
  ['learn', 'Blue magic learning'],
  ['geo', 'Geomancy'],
  ['bpPre', 'Blood Pact delay'],
  ['bpPhys', 'Physical Blood Pact'],
  ['bpMag', 'Magical Blood Pact'],
  ['bpWard', 'Ward Blood Pact'],
  ['perp', 'Avatar perpetuation'],
  ['petPhys', 'Pet physical'],
  ['petMag', 'Pet magic'],
  ['petIdle', 'Pet idle'],
  ['petEngaged', 'Pet engaged'],
  ['waltz', 'Waltz'],
  ['step', 'Step'],
  ['roll', 'Phantom Roll'],
  ['qd', 'Quick Draw'],
  ['snap', 'Snapshot'],
  ['ramid', 'Ranged midcast'],
  ['th', 'Treasure Hunter'],
  ['kiting', 'Movement'],
  ['resting', 'Resting'],
  ['pdt', 'Physical defense'],
  ['mdt', 'Magic defense'],
  ['_engaged', 'Engaged · TP'],
  ['_idle', 'Idle'],
  ['_wsp', 'Weapon skill · physical (STR)'],
  ['_wsc', 'Weapon skill · critical (DEX)'],
  ['_wsm', 'Weapon skill · multi-hit (STR)'],
  ['_wsx', 'Weapon skill · magical (INT)']
];
function presetWeights(key, job) {
  if (W[key]) return Object.assign({}, W[key]);
  const path = { _engaged: ['engaged'], _idle: ['idle'] }[key];
  if (path) return profileDefault(path, job).w;
  const ws = { _wsp: ['p', { str: 1 }], _wsc: ['c', { dex: 1 }], _wsm: ['m', { str: 1 }], _wsx: ['x', { int: 1 }] }[
    key
  ];
  // the same weapon skill weights as a real weapon skill set, for a typical one of each type
  if (ws) {
    const w = wtw(WT.weaponSkills.types[ws[0]].weights);
    for (const k in ws[1]) w[k] = (w[k] || 0) + ws[1][k] * WT.weaponSkills.modifierPoints.per100;
    return w;
  }
  return {};
}
// well-known gear caps: past these, more of the stat does nothing
const STAT_CAPS = {}; // weights.json "caps"
const capLabel = {
  fc: 'Fast Cast',
  haste: 'gear Haste',
  dt: 'Damage taken',
  bpdelay: 'Blood Pact delay',
  bpdelay2: 'Blood Pact delay II'
};
// how much of a capped stat an item supplies in the helpful direction for this profile
const capGood = (prof, k, v) => ((prof.w[k] || 0) < 0 ? -v : v);
// a set's ranking: the user's override if there is one, else the default for its name
function profileFor(path, job) {
  const p = profileDefault(path, job);
  const ov = S.overrides && S.overrides[pkey(path)];
  if (ov && ov.w) {
    p.w = Object.assign({}, ov.w);
    p.label = (ov.label || p.label) + ' · custom';
    p.custom = true;
  }
  p.lat = Object.assign({}, (ov && ov.lat) || {});
  // a set a rule wears while a buff is on: gear that enhances that buff counts too
  const key = pkey(path),
    extra = [];
  for (const r of S.rules || [])
    if (r.on)
      walkBranches(r, b => {
        if (!(b.acts || []).some(a => a.t === 'set' && a.k === key)) return;
        for (const c of b.conds || [])
          if (c.t === 'buff')
            for (const t of buffBonusTerms(c.v)) if (!p.bonus.includes(t) && !extra.includes(t)) extra.push(t);
      });
  if (extra.length) {
    p.bonus = p.bonus.concat(extra);
    p.bscale = Math.max(p.bscale || 1, Object.values(p.w).reduce((a, v) => a + Math.abs(v), 0) / 12);
    p.label += ' · enhances ' + extra.join(' / ') + ' (from your rules)';
  }
  const pt = pathTokens(path);
  if (pt.includes('pet') || pt.includes('avatar')) {
    if (pt.includes('day')) {
      if (p.lat.avday == null) p.lat.avday = 1;
      if (p.lat.avboth == null) p.lat.avboth = 1;
    }
    if (pt.includes('weather')) {
      if (p.lat.avweather == null) p.lat.avweather = 1;
      if (p.lat.avboth == null) p.lat.avboth = 1;
    }
  }
  if (ov && ov.lat && Object.keys(ov.lat).length && !p.custom) p.label += ' · custom latents';
  // an avatar named in the set (sets.idle.Pet.Ifrit) beats the avatar picked at the top
  const named = AVATARS.find(x =>
    path.some(s =>
      String(s)
        .split('_')
        .some(t => t.toLowerCase() === x[1].toLowerCase())
    )
  );
  const av = named || avatarInfo();
  p.elem = pathElement(path);
  if (p.elem == null && av && /Blood Pact|Avatar|perpetuation/i.test(p.label)) p.elem = av[2];
  if (smnActive() && (p.w.perp || 0) < 0) {
    const id = av ? av[0] : 10;
    p.capCost = perpCost(id, S.level);
    p.cap = Math.max(0, p.capCost - 1);
    p.capFor = av ? av[1] : 'a typical avatar (Ifrit)';
  }
  return p;
}
function profileDefault(path, job) {
  const toks = pathTokens(path);
  // 'protect v' also matches as 'protect', 'cure iv' as 'cure', so tiers rank like their spell family
  const J =
    '/' +
    toks
      .map(t => {
        const b = t.replace(/\s+(ii|iii|iv|v|vi)$/, '');
        return b !== t ? t + '/' + b : t;
      })
      .join('/') +
    '/';
  const has = re => re.test(J);
  // NIN tanks under Yonin and deals damage under Innin, so its sets named for those (engaged.Yonin) pick the role
  const tank = (TANKS.has(job) && !has(/\/(dd|dps|damage)\//)) || has(/\/(tank|yonin)\//);
  let w,
    label,
    bonus = [],
    nb = [],
    sit = [];
  const leafAfter = key => {
    const i = toks.indexOf(key);
    return i >= 0 && toks[i + 1] && !MODE_WORDS.has(toks[i + 1]) ? toks[i + 1] : null;
  };
  let pk = null,
    bscale = 1,
    p_instrument = false,
    p_bell = false,
    dmgSlots = null,
    p_consume = null,
    p_jug = false,
    p_convert = false;
  const set = (k, l) => {
    w = Object.assign({}, W[k]);
    label = l;
    pk = k;
  };

  let weaponsOnly = false,
    subWant = null,
    p_gather = null;
  if (isSharedPath(path)) {
    const nm = sharedName(path);
    p_gather = gatherOf(nm);
    w = {};
    pk = 'shared';
    label = p_gather
      ? `Any-job set · ${p_gather === 'HELM' ? 'mining, logging, harvesting' : p_gather === 'Synergy' ? 'Synergy damage taken' : p_gather === 'Crafting' ? 'any craft' : p_gather.toLowerCase()} gear`
      : 'Any-job set';
  } else if (isWeaponSetPath(path)) {
    const e = profileDefault(['engaged'], job),
      nm = weaponSetName(path),
      sk = weaponSetSkill(nm);
    w = Object.assign({}, e.w);
    pk = 'weapons';
    weaponsOnly = true;
    subWant = weaponSetSub(nm);
    dmgSlots = ['main', 'sub'];
    label =
      'Weapon set' +
      (sk ? ' · ' + SKILL_NAME[sk] : '') +
      (subWant === 'weapon' ? ' · dual wield' : subWant === 'shield' ? ' + shield' : '');
    if (subWant === 'shield') w.def = (w.def || 0) + 0.1;
  } else if (has(/\/ws\//) && !has(/\/pet\//)) {
    const n = leafAfter('ws');
    const p = wsWeights(n);
    w = p.w;
    nb = p.nb;
    sit = p.sit;
    label = p.label;
    dmgSlots = p.dmgSlots;
    if (n) bonus.push(n);
    // THF weapon skill sets for Sneak/Trick Attack (Mote's WS.SA, WS.TA, WS.SATA): the damage they add comes from DEX and AGI
    const sa = has(/\/(sa|sata|sneak attack)\//),
      ta = has(/\/(ta|sata|trick attack)\//);
    if (sa || ta) {
      w = Object.assign({}, w);
      if (sa) w.dex = (w.dex || 0) + 2;
      if (ta) w.agi = (w.agi || 0) + 2;
      w.critd = (w.critd || 0) + 2;
      label += sa && ta ? ' · Sneak + Trick Attack (DEX, AGI)' : sa ? ' · Sneak Attack (DEX)' : ' · Trick Attack (AGI)';
    }
  } else if (has(/\/([a-z ]*waltz( ii| iii| iv| v)?)\//)) {
    set('waltz', 'Waltz · potency');
    bonus.push('waltz');
  }
  // Samba and Jig gear lengthens the dance ("Samba" duration, Increases "Jig" duration); Step gear adds its accuracy
  else if (has(/\/([a-z ]*samba( ii| iii)?)\//)) {
    set('samba', 'Samba · duration');
    bonus.push('samba');
  } else if (has(/\/([a-z ]*jig( ii)?)\//)) {
    set('jig', 'Jig · duration');
    bonus.push('jig');
  } else if (has(/\/([a-z ]*step|presto)\//)) {
    set('step', 'Step · accuracy');
    bonus.push('step');
    const n = toks.find(t => / step$/.test(t));
    if (n) bonus.push(n);
  } else if (has(/\/(flourish\d?|[a-z ]*flourish)\//)) {
    set('flourish', 'Flourish · accuracy');
    const n = toks.find(t => / flourish$/.test(t));
    if (n) bonus.push(n);
  } else if (has(/\/(corsairroll|luzafring)\//)) {
    set('roll', 'Phantom Roll');
    bonus.push('phantom roll');
    const n = leafAfter('corsairroll');
    if (n) bonus.push(n);
  } else if (has(/\/(corsairshot|quick draw)\//)) set('qd', 'Quick Draw · magic damage');
  else if (has(/\/precast\/bloodpact(rage|ward)\//)) set('bpPre', 'Blood Pact · delay');
  else if (has(/\/ja\//) || (has(/\/buff\//) && toks.length > 1 && !has(/\/doom\//) && !has(/\/blue magic\//))) {
    const n = leafAfter('ja') || leafAfter('buff');
    set('ja', 'Job ability' + (n ? ' · enhances ' + n : ''));
    if (n) bonus.push(n);
    // sets.buff.X: only gear that enhances what gives buff X (Sublimation: Activated → Sublimation; Complete and ailments → nothing)
    if (n && !leafAfter('ja') && leafAfter('buff')) {
      const raw = path[path.length - 1];
      bonus = buffBonusTerms(raw);
      label = 'While ' + raw + ' is on' + (bonus.length ? ' · enhances ' + bonus.join(' / ') : '');
    }
    // abilities whose result also depends on stats
    if (n && JA_W[n]) {
      Object.assign(w, JA_W[n][0]);
      label = JA_W[n][1];
    }
    if (n === 'convert' && leafAfter('ja')) p_convert = true;
    if (n && JA_AMMO[n] && leafAfter('ja')) {
      p_consume = n;
      label += ` · ${n === 'reward' ? 'pet food' : 'automaton oil'} in Ammo`;
    }
    if (n && JA_JUG.has(n) && leafAfter('ja')) {
      p_jug = true;
      label += ' · jug from Setup';
    }
  } else if (has(/\/(precast\/ra|preshot)\//)) set('snap', 'Ranged precast · Snapshot');
  else if (has(/\/(midcast\/ra|midshot)\//)) set('ramid', 'Ranged midcast');
  else if (has(/\/physicalbloodpactrage\//)) set('bpPhys', 'Physical Blood Pact');
  else if (has(/\/magicalbloodpactrage\//)) set('bpMag', 'Magical Blood Pact');
  else if (has(/\/debuffbloodpactward\//)) set('bpDebuff', 'Debuff Blood Pact');
  else if (has(/\/bloodpactward\//)) set('bpWard', 'Ward Blood Pact');
  else if (has(/\/bloodpactrage\//)) set('bpRage', 'Rage Blood Pact');
  else if (has(/\/pet\//) && has(/\/(midcast|pet)\//) && !has(/^\/idle\//) && !has(/\/idle\//)) {
    if (has(/\/(healingbreath|breath)\//)) set('breath', 'Wyvern breath');
    else if (has(/\/(elemental magic|magical|magicready|nuke|cure|whitemagic|magic)\//)) set('petMag', 'Pet magic');
    else if (has(/\/(idle)\//)) set('petIdle', job === 'GEO' ? 'Luopan out (luopan damage taken, regen)' : 'Pet idle');
    else set('petPhys', 'Pet physical / ready');
  } else if (
    has(/\/(avatar|spirit|perp)\//) ||
    (job === 'SMN' && has(/^\/idle\//) && has(/\/pet\//) && !has(/\/engaged\//))
  )
    set('perp', 'Avatar idle · perpetuation');
  else if (has(/\/idle\//) && has(/\/pet\//)) {
    if (has(/\/engaged\//)) set('petEngaged', 'Pet engaged');
    else set('petIdle', job === 'GEO' ? 'Luopan out (luopan damage taken, regen)' : 'Pet idle');
  } else if (has(/^\/(precast|summoningmagic)\//) && !has(/\/midcast\//)) {
    if (has(/\/(cure|curaga|curesolace)\//)) set('fcCure', 'Fast Cast · Cure');
    else if (has(/\/(bardsong|daurdabla)\//)) set('fcSong', 'Fast Cast · songs');
    else if (has(/\/(elemental magic|impact)\//)) set('fcEle', 'Fast Cast · elemental');
    else if (has(/\/(healing magic|statusremoval)\//)) set('fcHeal', 'Fast Cast · healing');
    else set('fc', 'Fast Cast');
  } else if (has(/\/blue magic\//)) {
    if (has(/\/physical/)) {
      set('blueP', 'Blue magic · physical');
      const m = /\/physical(str|dex|vit|agi|int|mnd|chr)\//.exec(J);
      if (m) {
        w[m[1]] = (w[m[1]] || 0) + 1.5;
        label += ' · ' + m[1].toUpperCase();
      }
      if (has(/\/physicalacc\//)) {
        w.acc = (w.acc || 0) + 2;
        label += ' · accuracy';
      }
      if (has(/\/physicalhp\//)) {
        w.hp = (w.hp || 0) + 0.15;
        label += ' · HP';
      }
    } else if (has(/\/magical/)) {
      set('blueM', 'Blue magic · magical');
      const m = /\/magical(str|dex|vit|agi|int|mnd|chr)\//.exec(J);
      if (m) {
        w[m[1]] = (w[m[1]] || 0) + (m[1] === 'mnd' || m[1] === 'chr' ? 1.5 : 1);
        if (m[1] === 'mnd' || m[1] === 'chr') w.int = 0.3;
        label += ' · ' + m[1].toUpperCase();
      }
    } else if (has(/\/(magicaccuracy|stun)\//)) set('blueAcc', 'Blue magic · accuracy');
    else if (has(/\/breath\//)) set('blueBreath', 'Blue magic · breath');
    else if (has(/\/(healing|white wind)\//)) set('blueHeal', 'Blue magic · healing');
    else if (has(/\/buff\//)) set('blueRecast', 'Blue magic · buffs (recast)');
    else set('blueBuff', 'Blue magic · skill');
  } else if (has(/\/(cure|curaga|curesolace|curemelee|self_healing)\//)) set('cure', 'Cure potency');
  else if (has(/\/cursna\//)) set('cursna', 'Cursna');
  else if (
    has(
      /\/(raise|raise ii|raise iii|arise|reraise|reraise ii|reraise iii|reraise iv|teleport|warp|warp ii|escape|tractor|retrace|recall|statusremoval|erase|poisona|paralyna|blindna|silena|stona|viruna|sacrifice|esuna)\//
    )
  )
    set('fr', 'Fast recast · fixed-effect spell');
  else if (has(/\/(healing magic)\//)) set('heal', 'Healing magic');
  else if (has(/\/refresh\//) && has(/\/midcast\//)) set('refresh', 'Refresh potency');
  else if (has(/\/regen\//) && has(/\/midcast\//)) set('regen', 'Regen potency');
  else if (has(/\/stoneskin\//)) set('stoneskin', 'Stoneskin');
  else if (has(/\/aquaveil\//)) set('aquaveil', 'Aquaveil');
  else if (has(/\/(phalanx|barelement|temper|enspell|gain)\//)) {
    set('enhSkill', 'Enhancing · skill');
  } else if (
    has(
      /\/(enhancing magic|protect|shell|protectra|shellra|haste|flurry|enhancingduration|sneak|invisible|deodorize)\//
    )
  )
    set('enh', 'Enhancing · duration');
  else if (has(/\/(mndenfeebles|mndmagic)\//)) set('enfMnd', 'Enfeebling · MND');
  else if (has(/\/(intenfeebles|intmagic)\//)) set('enfInt', 'Enfeebling · INT');
  else if (enfeebleSpells().some(s => toks.includes(s[0].toLowerCase()))) {
    const s = enfeebleSpells().find(x => toks.includes(x[0].toLowerCase()));
    isMndEnfeeble(s)
      ? set('enfMnd', 'Enfeebling · MND (' + s[0] + ')')
      : set('enfInt', 'Enfeebling · INT (' + s[0] + ')');
  } else if (has(/\/(dia|slow|paralyze|addle|distract|frazzle|silence|inundation)\//))
    set('enfMnd', 'Enfeebling · MND');
  else if (has(/\/(blind|gravity|bind|poison|sleep|break|dispel|virus)\//)) set('enfInt', 'Enfeebling · INT');
  else if (has(/\/enfeebling magic\//)) {
    // weight MND and INT by the enfeebles this job can actually cast
    set('enf', 'Enfeebling · accuracy');
    const mix = enfeebleMix(job, S.level, S.sub),
      tot = mix.m + mix.i;
    if (tot) {
      w.mnd = (1.6 * mix.m) / tot;
      w.int = (1.6 * mix.i) / tot;
      label += mix.m && mix.i ? ` · ${mix.m} MND / ${mix.i} INT spells` : mix.m ? ' · MND spells' : ' · INT spells';
    }
  } else if (has(/\/(magic_burst|mb|burst)\//)) set('mb', 'Magic burst');
  else if (has(/\/(elemental magic|impact|helix|nuke)\//)) set('ele', 'Elemental · damage');
  else if (has(/\/(drain|aspir)\//)) set('drain', 'Drain / Aspir');
  else if (has(/\/stun\//)) set('stun', 'Stun');
  else if (has(/\/(dark magic|absorb)\//)) set('dark', 'Dark magic');
  else if (has(/\/flash\//) || has(/\/enmity\//)) set('enmity', 'Enmity');
  else if (has(/\/(divine magic|banish|holy|repose)\//)) set('divine', 'Divine magic');
  else if (has(/\/utsusemi/)) set('utsu', 'Utsusemi · recast');
  else if (has(/\/elementalninjutsu\//)) set('ninEle', 'Elemental ninjutsu');
  else if (has(/\/(ninjutsudebuff|kurayami|hojo|dokumori|jubaku|aisha|yurin)\//)) set('ninDebuff', 'Ninjutsu debuff');
  else if (has(/\/(ninjutsubuff|tonko|monomi|migawari|kakka|myoshu|gekka|yain)\//)) set('ninBuff', 'Ninjutsu buff');
  else if (has(/\/ninjutsu\//)) set('nin', 'Ninjutsu');
  else if (has(/\/(songdebuff|resistantsongdebuff|lullaby|threnody|requiem|elegy|finale|magic finale|nocturne)\//))
    set('songDebuff', 'Song debuff · accuracy');
  else if (has(/\/(songrecast|daurdabladummy)\//)) set('songRecast', 'Song recast');
  else if (
    has(
      /\/(songeffect|ballad|march|minuet|madrigal|minne|paeon|carol|mazurka|sentinel's scherzo|scherzo|etude|mambo|prelude|hymnus|daurdabla|wind|string|singing)\//
    )
  )
    set('song', 'Song potency');
  else if (has(/\/(geomancy|indi)\//) && has(/\/midcast\//)) {
    // Geomancy potency comes from Geomancy skill plus the Handbell skill of the bell you hold, so the bell (range slot) belongs in the set
    // only a GEO main can hold a handbell, and only a GEO main can cast Geo- spells
    set('geo', 'Geomancy · Geomancy + Handbell skill');
    p_bell = job === 'GEO';
    // Indi-: the aura on you lasts 3 minutes plus duration gear. Geo-: the luopan's HP is set when it's cast, so Luopan: HP+ gear counts here
    // (luopan damage taken and regen work while worn, so they belong in the luopan idle set instead)
    if (has(/\/indi\//)) {
      w.p_hp = 0;
      label = 'Geomancy · Indi- (skill, potency, duration)';
    } else {
      w.indidur = 0;
      label = 'Geomancy · Geo- luopan (skill, potency, luopan HP)';
    }
  } else if (has(/\/summoningmagic\//)) set('summ', 'Summoning magic');
  else if (has(/\/(fastrecast)\//) || J === '/midcast/') set('fr', 'Fast recast');
  else if (has(/\/(treasurehunter|th)\//)) set('th', 'Treasure Hunter');
  else if (has(/\/learning\//) && toks.length === 1) set('learn', 'Blue magic learning');
  else if (
    (has(/\/lockstyle\//) && toks.length === 1) ||
    (S.setup && S.setup.lock && S.setup.lock.mode === 'set' && S.setup.lock.key === pkey(path))
  ) {
    w = {};
    pk = 'look';
    label = 'Lockstyle look · picked by appearance, not stats';
  } else if (has(/\/lowmp\//) && toks.length === 1) {
    w = wtw(WT.special.lowmp.weights);
    pk = 'lowmp';
    label = WT.special.lowmp.name;
  } else if (has(/\/lowhp\//) && toks.length === 1) {
    w = wtw(WT.special.lowhp.weights);
    pk = 'lowhp';
    label = WT.special.lowhp.name;
  } else if (has(/\/doom\//)) {
    set('doom', 'Doom');
    bonus.push('doom');
  } else if (has(/^\/(engaged|tp)\//)) {
    const E = WT.engaged;
    w = wtw(E.base);
    w.dw = DW_JOBS.has(job) ? E.dualWield.dwJobs : E.dualWield.otherJobs;
    if (E.jobs[job]) Object.assign(w, wtw(E.jobs[job]));
    if (has(/\/(dw|melee)\//)) w.dw = E.dualWield.dwSet;
    if (has(/\/(petstance|pettank|pet)\//)) Object.assign(w, wtw(E.pet.weights));
    label = 'Engaged · TP';
    if (tank && !has(/\/(dd|dps|damage|tp)\//)) {
      Object.assign(w, wtw(E.tank.weights));
      label = 'Engaged · tank (Enmity, DEF, damage taken)';
      // an evasion tank: Utsusemi soaks the hits, so Evasion, AGI and Haste (faster recasts) matter more than DEF
      if (job === 'NIN') {
        Object.assign(w, wtw(E.ninTank.weights));
        label = 'Engaged · evasion tank (Yonin: Enmity, Evasion, damage taken)';
      }
    }
    if (has(/\/innin\//)) {
      Object.assign(w, wtw(E.innin.weights));
      label = 'Engaged · Innin (critical hits, DEX, accuracy)';
    }
  } else if (has(/^\/(kiting)\//) || has(/\/movement/)) set('kiting', 'Movement speed');
  else if (has(/^\/resting\//)) set('resting', 'Resting');
  else if (has(/^\/(idle|latent_refresh)\//)) {
    const I = WT.idle;
    if (MAGES.has(job)) w = wtw(I.mage);
    else {
      w = wtw(I.other);
      w.refresh = HYBRID.has(job) ? I.refreshHybrid : I.refreshOther;
    }
    label = 'Idle';
    // towns are safe, so moving fast is what counts there; a little refresh and regen only break ties
    if (has(/\/town\//)) {
      w = wtw(I.town.weights);
      label = 'Idle · town (movement speed)';
    }
    if (has(/\/mounted\//)) {
      w = wtw(I.mounted.weights);
      label = 'Idle · mounted (looks, mostly)';
    }
    if (has(/\/(refresh|mp)\//) || has(/^\/latent_refresh\//)) {
      w.refresh = I.refreshSet.refresh;
      label = 'Idle · refresh';
    }
  } else if (has(/\/(mdt|magicaldef)\//)) set('mdt', 'Magic defense');
  else if (has(/^\/(defense|dt|pdt|reraise)\//) || has(/\/(hybrid|evasion|physicaldef)\//))
    set('pdt', 'Physical defense');
  else set('generic', 'General');

  // modifiers
  const M = WT.modifiers;
  if (has(/\/(acc|wsacc|accuracy)\//) && !/accuracy/.test(label)) {
    ['acc', 'racc'].forEach(k => (w[k] = (w[k] || M.accuracy.start) * M.accuracy.times + M.accuracy.plus));
    if (w.macc) w.macc *= M.accuracy.maccTimes;
    label += ' · accuracy';
  }
  if (has(/\/resistant\//)) {
    w.macc = (w.macc || M.resistant.start) * M.resistant.times + M.resistant.plus;
    label += ' · resistant';
  }
  if (!/defense|Idle/.test(label) && has(/\/(pdt|dt|hybrid|physicaldef)\//)) {
    wtAdd(w, wtw(M.physicalDefense.weights));
    label += ' · damage taken';
  }
  if (!/defense/.test(label) && has(/\/(mdt|magicaldef)\//)) wtAdd(w, wtw(M.magicDefense.weights));
  if (has(/\/(mb|burst)\//) && label.indexOf('burst') < 0) {
    wtAdd(w, wtw(M.burst.weights));
    label += ' · burst';
  }
  // spells whose effect some gear enhances by name (Sheltered Ring, Skulker's Cape…)
  if (!/Weapon skill/.test(label)) {
    const ENH_BY_NAME = {
      protect: ['protect'],
      protectra: ['protect'],
      shell: ['shell'],
      shellra: ['shell'],
      sneak: ['sneak'],
      invisible: ['invisible'],
      deodorize: ['deodorize'],
      blink: ['blink']
    };
    for (const t of toks) {
      const base = t.replace(/\s+(ii|iii|iv|v|vi)$/, '');
      (ENH_BY_NAME[base] || []).forEach(x => {
        if (!bonus.includes(x)) bonus.push(x);
      });
    }
    // any job ability named in the set (sets.buff.Sublimation, idle.Sublimation…): gear that names it helps
    // in idle or engaged sets the other weights are much larger, so scale the bonus to match
    for (const t of toks)
      if (JA_NAMES.has(t) && DB.qterms && DB.qterms.has(t) && !bonus.includes(t)) {
        bonus.push(t);
        if (pk !== 'ja') bscale = Math.max(1, Object.values(w).reduce((a, v) => a + Math.abs(v), 0) / 12);
      }
    if (bonus.length && !/enhances/.test(label)) label += ' · enhances ' + bonus.join(' / ');
  }
  // Scholar: "Enhances Light Arts / Dark Arts" raises the skill bonus those Arts give their magic
  if (job === 'SCH' && pk) {
    const arts = SCH_ARTS[pk] || [];
    for (const a of arts) if (!bonus.includes(a)) bonus.push(a);
    if (arts.length) label += ' · ' + arts.map(a => a.replace(/\b\w/g, c => c.toUpperCase())).join(' / ') + ' gear';
  }
  const drawn = /^Weapon skill|Generic Weapon|^Engaged|^Ranged midcast|^Step|^Flourish/.test(label)
    ? true
    : /^Idle|^Resting|^Movement|^Pet idle|^Avatar idle/.test(label)
      ? false
      : null;
  const OBIS = /^(Karin Obi|Dorin Obi|Suirin Obi|Furin Obi|Hyorin Obi|Rairin Obi|Korin Obi|Anrin Obi)$/;
  if ((w.mab || 0) >= 2 || (w.p_mab || 0) >= 2) {
    sit.push([/^Hachirin-no-Obi$/, 95, 'Day or weather matches the element']);
    sit.push([OBIS, 85, 'Day or weather matches its element']);
  }
  if (/^Cure|healing$/.test(label)) sit.push([/^(Hachirin-no-Obi|Korin Obi)$/, 50, 'Light day or weather']);
  // Bard songs: the instrument (range slot) is part of every song set, and gear naming the song's family counts
  if (['song', 'songDebuff', 'fcSong', 'songRecast'].includes(pk)) {
    p_instrument = job === 'BRD' || S.sub === 'BRD';
    for (const t of toks) {
      const f = SONG_FAMILIES.find(x => t === x || t.endsWith(' ' + x) || t.split(' ').includes(x));
      if (f && !bonus.includes(f) && DB.qterms && DB.qterms.has(f)) bonus.push(f);
    }
  }
  if (pk === 'ninBuff' && DB.qterms && DB.qterms.has('migawari') && !bonus.includes('migawari')) bonus.push('migawari');
  // tanks: hate and staying alive matter in more than the fighting set
  if (tank && !/Weapon skill/.test(label)) {
    const add = o => wtAdd(w, o),
      T = WT.tankExtras;
    if (pk === 'pdt' || pk === 'mdt') {
      add(wtw(T.defense.weights));
      label += ' · tank';
    } else if (/^Idle/.test(label) && !/town|mounted/.test(label)) {
      add(wtw(T.idle.weights));
      label += ' · tank';
    } else if (pk === 'ja' && !/chivalry|divine emblem/.test(J)) {
      add(wtw(T.jobAbility.weights));
      if (!/enmity/i.test(label)) label += ' · enmity';
    } else if (
      ['cure', 'heal', 'enmity', 'divine', 'enhSkill', 'enh', 'fr', 'refresh', 'regen', 'stoneskin'].includes(pk)
    ) {
      const m = wtw(T.magic.weights);
      if (pk === 'enmity') m.enmity = 0;
      add(m);
      label += ' · tank (Enmity, spell interruption)';
    }
  }
  const wsT =
    /Weapon skill/.test(label) &&
    META.wsi &&
    toks.map(t => Object.keys(META.wsi).find(n => n.toLowerCase() === t)).find(Boolean);
  const shoots =
    pk === 'snap' ||
    pk === 'ramid' ||
    has(/\/(ra|ranged|preshot|midshot)\//) ||
    !!(wsT && ['Archery', 'Marksmanship'].includes(META.wsi[wsT][0]));
  if (!dmgSlots) dmgSlots = /^Engaged/.test(label) ? ['main', 'sub'] : pk === 'ramid' ? ['range', 'ammo'] : null;
  return {
    w,
    label,
    bonus,
    bscale,
    nb,
    sit,
    drawn: weaponsOnly ? true : drawn,
    ws: /Weapon skill/.test(label),
    instrument: p_instrument || p_bell,
    bell: p_bell,
    consume: p_consume,
    jug: p_jug,
    convert: p_convert,
    gather: p_gather,
    shoots,
    dmgSlots,
    weaponsOnly,
    subWant
  };
}
// latent conditions the app can know from job, sub job, level and set type; everything else is situational
// conditions a player can plan around: day, time, weather, moon
const PLANNABLE = new Set([9, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 42, 52, 95, 96, 98]);
// Summoner avatars: [LandSandBoat pet id, name, element index: fire ice wind earth thunder water light dark]
const AVATARS = [
  [8, 'Carbuncle', 6],
  [20, 'Cait Sith', 6],
  [10, 'Ifrit', 0],
  [14, 'Shiva', 1],
  [13, 'Garuda', 2],
  [76, 'Siren', 2],
  [11, 'Titan', 3],
  [15, 'Ramuh', 4],
  [12, 'Leviathan', 5],
  [9, 'Fenrir', 7],
  [16, 'Diabolos', 7],
  [0, 'Fire Spirit', 0],
  [1, 'Ice Spirit', 1],
  [2, 'Air Spirit', 2],
  [3, 'Earth Spirit', 3],
  [4, 'Thunder Spirit', 4],
  [5, 'Water Spirit', 5],
  [6, 'Light Spirit', 6],
  [7, 'Dark Spirit', 7]
];
const ELEMENTS = ['Fire', 'Ice', 'Wind', 'Earth', 'Thunder', 'Water', 'Light', 'Dark'];
const avatarInfo = () => (S.avatar === '' || S.avatar == null ? null : AVATARS.find(a => a[0] === +S.avatar) || null);
// LandSandBoat's perpetuation cost table (MP per tick) by avatar and level
function perpCost(id, lvl) {
  const T =
    id <= 7
      ? [19, 38, 57, 75, 81, 91]
      : id === 8 || id === 20
        ? [10, 18, 27, 36, 45, 54, 63, 72, 81, 91]
        : id === 9
          ? [8, 15, 22, 30, 37, 45, 51, 59, 66, 73, 81, 91]
          : [10, 19, 28, 38, 47, 56, 65, 68, 71, 74, 81, 91];
  const i = T.findIndex(t => lvl < t);
  return i < 0 ? T.length + 1 : i + 1;
}
const smnActive = () => S.job === 'SMN' || S.sub === 'SMN';
// element of the spell(s) a set is for, when its name says so
const SPELL_EL = [
  [0, /\/(fire|fira|firaga|flare|burn|katon|enfire|firestorm|fire threnody|ifrit)/],
  [1, /\/(blizza|freeze|frost|hyoton|paralyz|bind|enblizzard|shiva|ice )/],
  [2, /\/(aero|tornado|choke|huton|silence|gravity|garuda|siren)/],
  [3, /\/(stone|quake|rasp|doton|slow|stoneskin|titan)/],
  [4, /\/(thunder|burst|shock|raiton|stun|ramuh)/],
  [5, /\/(water|flood|drown|suiton|poison|leviathan)/],
  [6, /\/(cure|cura|banish|holy|dia|flash|healing magic|regen|raise|protect|shell|carbuncle|cait)/],
  [7, /\/(drain|aspir|bio|absorb|dispel|sleep|dark magic|impact|blind|fenrir|diabolos|endark|kaustra)/]
];
function pathElement(path) {
  const J = '/' + pathTokens(path).join('/');
  for (const [e, re] of SPELL_EL) if (re.test(J)) return e;
  return null;
}
function latentState(l, prof, slotK) {
  const c = l[0],
    p = l[1];
  if (c === 97) return slotK ? (p === 2 ? slotK === 'ear2' : slotK === 'ear1') : null;
  if (c === 50) return S.level < p;
  if (c === 51) return S.level >= p;
  if (c === 62) return jobId(S.job) === p;
  if (c === 8) return S.sub ? jobId(S.sub) === p : null;
  if (c === 10) return prof.drawn == null ? null : prof.drawn;
  if (c === 11) return prof.drawn == null ? null : !prof.drawn;
  if (c === 41) return !!prof.ws;
  if (c === 9) {
    const av = avatarInfo();
    return av ? av[0] === p : null;
  }
  if (c === 96) {
    if (p === -1) return true;
    const av = avatarInfo();
    return av ? av[2] === p : null;
  }
  if (c === 95) return p === -1 ? true : prof.elem == null ? null : prof.elem === p;
  return null;
}
// perpetuation an item cancels (MP/tick), using halving effects against the current avatar's cost
function perpRed(it, prof, slotK) {
  const st = effStats(it, prof, slotK);
  let r = -(st.perp || 0);
  if (st.perph && prof.capCost) r += prof.capCost - Math.floor(prof.capCost / 2); // halved, rounded down
  return r;
}
// what kind of condition a latent (or conditional hidden effect) has, for per-set ranking control
const LAT_CATS = [
  ['level', 'Level'],
  ['job', 'Main or sub job'],
  ['weapon', 'Weapon drawn / sheathed / WS'],
  ['ear', 'Ear side'],
  ['avatar', 'Avatar or pet'],
  ['element', 'Spell element (staff affinity)'],
  ['day', 'Day of the week'],
  ['avday', 'Avatar matches the day'],
  ['avweather', 'Avatar matches the weather'],
  ['avboth', 'Avatar matches the day or weather'],
  ['time', 'Time of day'],
  ['moon', 'Moon phase'],
  ['weather', 'Weather'],
  ['vitals', 'HP / MP / TP thresholds'],
  ['status', 'Status effects and buffs'],
  ['food', 'Food'],
  ['party', 'Party makeup'],
  ['area', 'Zone or area (Dynamis, Assault, nation…)'],
  ['target', 'Vs. monster type'],
  ['other', 'Other']
];
function latCat(l) {
  const c = l[0];
  if (c === 50 || c === 51) return 'level';
  if (c === 62 || c === 8) return 'job';
  if ([10, 11, 41, 43, 47, 56].includes(c)) return 'weapon';
  if (c === 97) return 'ear';
  if ([9, 21, 96].includes(c)) return 'avatar';
  if (c === 95) return 'element';
  if ([28, 29, 30, 31, 32, 34, 35, 36, 38, 39].includes(c)) return 'day';
  if (c === 26 || c === 27) return 'time';
  if (c === 37) return 'moon';
  if (c === 42 || c === 52) return 'weather';
  if ([0, 1, 2, 3, 4, 5, 6, 7, 45, 46, 55].includes(c)) return 'vitals';
  if ([13, 25, 57].includes(c)) return 'status';
  if (c === 14 || c === 49) return 'food';
  if ([15, 16, 22].includes(c)) return 'party';
  if ([12, 17, 18, 19, 20, 23, 24, 44, 48, 53, 54, 58, 63, 64, 65, 66].includes(c)) return 'area';
  if ([59, 60, 61].includes(c)) return 'target';
  if (c === 98 && (l[3].perp || l[3].perph)) {
    const t = l[2];
    if (/weather/i.test(t) && !/day/i.test(t)) return 'avweather';
    if (/day/i.test(t) && !/weather/i.test(t)) return 'avday';
    return 'avboth';
  }
  if (c === 98) {
    const t = l[2];
    return /moon/i.test(t)
      ? 'moon'
      : /weather/i.test(t)
        ? 'weather'
        : /matches the day|\bday\b/i.test(t)
          ? 'day'
          : /daytime|nighttime|dusk|dawn/i.test(t)
            ? 'time'
            : /avatar/i.test(t)
              ? 'avatar'
              : 'day';
  }
  return 'other';
}
const isHiddenFx = l => l[0] === 95 || l[0] === 96 || !!l[3].perph;
// how much of a latent to count: the set's override for its kind, else whether its condition is met here
function latentFactor(l, prof, slotK) {
  const o = prof.lat && prof.lat[latCat(l)];
  if (o != null && o !== 'auto') return +o;
  const a = latentState(l, prof, slotK);
  return a === true || (a === null && S.situational) ? 1 : 0;
}
const latentCounts = (l, prof, slotK) => latentFactor(l, prof, slotK) > 0;
function effStats(it, prof, slotK) {
  if (!it.lt || !it.lt.length) return it.st;
  let st = null;
  for (const l of it.lt) {
    const f = latentFactor(l, prof, slotK);
    if (f > 0) {
      st = st || Object.assign({}, it.st);
      for (const k in l[3]) st[k] = (st[k] || 0) + l[3][k] * f;
    }
  }
  return st || it.st;
}
function scoreItem(it, prof, slotK) {
  let s = 0;
  const st = effStats(it, prof, slotK);
  for (const k in prof.w) {
    if (prof.cap != null && k === 'perp') continue;
    const v = st[k];
    if (!v) continue;
    if (STAT_CAPS[k] && prof.capsLeft) {
      const g = capGood(prof, k, v);
      s +=
        g > 0
          ? Math.abs(prof.w[k]) * Math.min(g, Math.max(0, prof.capsLeft[k] == null ? STAT_CAPS[k] : prof.capsLeft[k]))
          : prof.w[k] * v;
    } else s += prof.w[k] * v;
  }
  if (st.cv && prof.w.cv == null) s += wOf(prof, 'cv') * st.cv;
  if (prof.cap != null) {
    const r = perpRed(it, prof, slotK);
    if (r) s += -prof.w.perp * (r < 0 ? r : Math.min(r, Math.max(0, prof.capLeft == null ? prof.cap : prof.capLeft)));
  }
  if (st.dmg && st.delay && (prof.w.dps || prof.w.dmg) && (!prof.dmgSlots || prof.dmgSlots.includes(slotK)))
    s += (((prof.w.dps || 0) * st.dmg) / st.delay) * 100 + (prof.w.dmg || 0) * st.dmg;
  if (prof.gather) s += ((GATHER[prof.gather] || {})[it.n] || 0) * 10;
  if (prof.bonus.length && it.q.length) for (const b of prof.bonus) if (it.q.includes(b)) s += bonusPts(it, b, prof);
  for (const [re, v] of prof.nb) if (re.test(it.n)) s += v;
  if (S.situational) for (const [re, v] of prof.sit) if (re.test(it.n)) s += v;
  return s;
}
// extra score an item would get if its situational conditions were met
function sitExtra(it, prof, slotK) {
  let extra = 0;
  const labels = [];
  for (const l of it.lt || []) {
    const o = prof.lat && prof.lat[latCat(l)];
    if ((o != null && o !== 'auto') || !PLANNABLE.has(l[0]) || latentState(l, prof, slotK) !== null) continue;
    let e = 0;
    for (const k in l[3]) if (prof.w[k]) e += prof.w[k] * l[3][k];
    if (e > 0) {
      extra += e;
      labels.push(l[2]);
    }
  }
  for (const [re, v, lab] of prof.sit)
    if (re.test(it.n)) {
      extra += v;
      labels.push(lab);
    }
  const u = [...new Set(labels)];
  return { extra, label: u.length > 2 ? u.slice(0, 2).join(' / ') + ' …' : u.join(' / ') };
}
// points for an item that names the action: 60 for "Enhances X", or 40-100 for "X"+N scaled to the best +N in the game
function bonusPts(it, b, prof) {
  const v = it.qv && it.qv[b],
    mx = DB.qmax && DB.qmax[b];
  return (v && mx ? 40 + 60 * Math.min(1, v / mx) : 60) * ((prof && prof.bscale) || 1);
}
// what changes if you swap `from` for `to` in this slot: stats this set weighs first, then the rest. [[key, diff, weighted]]
const DIFF_SKIP = new Set(['dmg', 'delay', 'dps']);
function statDiff(to, from, prof, slotK) {
  const a = to ? effStats(to, prof, slotK) : {},
    b = from ? effStats(from, prof, slotK) : {};
  const out = [];
  for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) {
    if (DIFF_SKIP.has(k) || (!STATL[k] && !k.startsWith('p_'))) continue;
    const d = Math.round(((a[k] || 0) - (b[k] || 0)) * 10) / 10;
    if (!d) continue;
    out.push([k, d, !!wOf(prof, k)]);
  }
  if (to && from && to.st.dmg && from.st.dmg && (to.st.dmg !== from.st.dmg || to.st.delay !== from.st.delay))
    out.push(['dmg', `${from.st.dmg}/${from.st.delay} → ${to.st.dmg}/${to.st.delay}`, !!(prof.w.dps || prof.w.dmg)]);
  return out.sort(
    (x, y) =>
      y[2] - x[2] ||
      Math.abs(wOf(prof, y[0])) * Math.abs(typeof y[1] === 'number' ? y[1] : 1) -
        Math.abs(wOf(prof, x[0])) * Math.abs(typeof x[1] === 'number' ? x[1] : 1) ||
      az(statLabel(x[0]), statLabel(y[0]))
  );
}
// the diff as chips: green when the change helps this set, red when it hurts, grey when this set doesn't count that stat
function diffChips(to, from, prof, slotK, max) {
  const d = statDiff(to, from, prof, slotK);
  if (!d.length) return '<span class="muted">same listed stats</span>';
  const show = d.slice(0, max || 99);
  return (
    show
      .map(([k, v, w]) => {
        if (k === 'dmg') return `<span class="dchip${w ? '' : ' off'}">DMG/Delay ${esc(v)}</span>`;
        const good = wOf(prof, k) * v > 0,
          bad = wOf(prof, k) * v < 0;
        return `<span class="dchip${good ? ' up' : bad ? ' down' : ' off'}">${esc(statVal(k, v))}</span>`;
      })
      .join('') + (d.length > show.length ? `<span class="muted"> +${d.length - show.length} more</span>` : '')
  );
}
function contributions(it, prof, slotK) {
  const out = [];
  const st = effStats(it, prof, slotK);
  for (const k in prof.w) {
    if (prof.cap != null && k === 'perp') continue;
    if (k === 'dps' || k === 'dmg') continue;
    const v = st[k];
    if (v) out.push([k, v, prof.w[k] * v, st !== it.st && (it.st[k] || 0) !== v]);
  }
  if (st.cv && prof.w.cv == null && wOf(prof, 'cv')) out.push(['cv', st.cv, wOf(prof, 'cv') * st.cv, false]);
  if (st.dmg && st.delay && (prof.w.dps || prof.w.dmg) && (!prof.dmgSlots || prof.dmgSlots.includes(slotK)))
    out.push([
      'dmg',
      st.dmg + ' / ' + st.delay,
      (((prof.w.dps || 0) * st.dmg) / st.delay) * 100 + (prof.w.dmg || 0) * st.dmg,
      false
    ]);
  if (prof.cap != null) {
    const r = perpRed(it, prof, slotK);
    if (r) {
      const used = r < 0 ? r : Math.min(r, Math.max(0, prof.capLeft == null ? prof.cap : prof.capLeft));
      out.push(['perp', -r, -prof.w.perp * used, st !== it.st || !!st.perph]);
    }
  }
  out.sort((a, b) => b[2] - a[2]);
  for (const b of prof.bonus)
    if (it.q.includes(b))
      out.unshift([
        '_bonus',
        it.qv && it.qv[b]
          ? `${b.replace(/\b\w/g, c => c.toUpperCase())} +${it.qv[b]}`
          : b.replace(/\b\w/g, c => c.toUpperCase()),
        bonusPts(it, b, prof)
      ]);
  return out.filter(x => x[2] > 0).slice(0, 4);
}
function ranked(slotK, prof, opts) {
  if (opts && opts.capLeft != null) prof = Object.assign({}, prof, { capLeft: opts.capLeft });
  if (opts && opts.capsLeft) prof = Object.assign({}, prof, { capsLeft: opts.capsLeft });
  const mainIt = slotK === 'sub' && opts && opts.mainIt;
  const wc = opts && opts.wclass;
  const sw = slotK === 'sub' && prof.subWant;
  const bellOnly = slotK === 'range' && prof.bell;
  const wcOk = it =>
    (!bellOnly || it.sk === 45) &&
    (!sw || (sw === 'shield' ? it.shield : subKind(it) === 'weapon' && (!wc || it.sk === wc))) &&
    (!wc ||
      !((slotK === 'main' && !RANGED_SKILLS.has(wc)) || (slotK === 'range' && RANGED_SKILLS.has(wc))) ||
      it.sk === wc);
  const list = candidates(slotK, S.job, (opts && opts.level) || S.level, opts && opts.all);
  const out = [];
  const ulsX = slotK === 'ammo' && !(opts && opts.keepZero) ? ulsNames() : null;
  for (const it of list) {
    if (it.x && !(opts && opts.keepZero)) continue;
    if (ulsX && ulsX.length && ulsX.includes(it.n.toLowerCase())) continue;
    if (mainIt && !(opts && opts.keepZero) && subProblem(it, mainIt)) continue;
    if (opts && opts.rangeIt && !opts.keepZero && ammoProblem(it, opts.rangeIt, prof)) continue;
    if (!(opts && opts.keepZero) && !wcOk(it)) continue;
    const sc = scoreItem(it, prof, slotK);
    if (sc > 0 || (opts && opts.keepZero)) out.push([it, sc]);
  }
  // equal scores: HQ (or a higher +N) first, then item level, then level
  out.sort(
    (a, b) =>
      (Math.abs(b[1] - a[1]) > 1e-6 ? b[1] - a[1] : 0) || b[0].hq - a[0].hq || b[0].il - a[0].il || b[0].l - a[0].l
  );
  return out;
}
// ---------- gear set bonuses (LandSandBoat scripts/globals/gear_sets.lua) ----------
const GEARSETS = { list: [], byItem: new Map() };
async function loadGearSets() {
  try {
    const r = await fetch('gearsets.json?v=' + APPV);
    GEARSETS.list = await r.json();
  } catch (e) {
    GEARSETS.list = [];
  }
  for (const g of GEARSETS.list)
    for (const n of g.items) {
      const k = n.toLowerCase();
      if (!GEARSETS.byItem.has(k)) GEARSETS.byItem.set(k, []);
      GEARSETS.byItem.get(k).push(g);
    }
}
// ---------- abilities that use up what's in the ammo slot ----------
// Reward eats pet food, Repair and Maintenance use automaton oil (better ones heal more: LandSandBoat petFoodData / oilData),
// Call Beast and Bestial Loyalty need a jug (picked in Setup, since which pet you want is your call)
const JA_AMMO = {
  reward: [
    'Pet Food Theta',
    'Pet Food Eta',
    'Pet Food Zeta',
    'Pet Fd. Epsilon',
    'Pet Food Delta',
    'Pet Fd. Gamma',
    'Pet Food Beta',
    'Pet Food Alpha'
  ],
  repair: ['Automat. Oil +3', 'Automat. Oil +2', 'Automat. Oil +1', 'Automaton Oil'],
  maintenance: ['Automat. Oil +3', 'Automat. Oil +2', 'Automat. Oil +1', 'Automaton Oil']
};
const JA_JUG = new Set(['call beast', 'bestial loyalty']);
// the best one you can use at your level (these are cheap and stack, so it doesn't wait for you to mark them as owned)
function jaAmmo(n) {
  const list = JA_AMMO[n];
  if (!list) return null;
  for (const nm of list) {
    const it = findItem(nm);
    if (it && it.l <= S.level && canWear(it, 'ammo', S.job, S.level)) return it;
  }
  return null;
}
// jug pets: [jug, level, pet]
const JUGS = { list: [] };
// any-job gear: which items help Fishing, HELM, chocobo Digging and Crafting (from the item text; numbers where it gives one)
const GATHER = {};
// what each spell does, in a line (from the scroll that teaches it; blue magic and a few others written by hand)
const SPDESC = {};
async function loadSpDesc() {
  await Promise.all(
    ['spells_desc.json', 'ability_desc.json'].map(async f => {
      try {
        const r = await fetch(f + '?v=' + APPV);
        Object.assign(SPDESC, await r.json());
      } catch (e) {}
    })
  );
}
const dsc = n => (SPDESC[n] ? ' — ' + SPDESC[n] : '');
// gear that takes up more than its own slot: a cloak covers your head, a Moogle Suit your hands, legs and feet
const LOCKS = {};
async function loadLocks() {
  try {
    const r = await fetch('locks.json?v=' + APPV);
    Object.assign(LOCKS, await r.json());
  } catch (e) {}
}
const locksOf = n => {
  const m = n && LOCKS[typeof n === 'string' ? n : n.n];
  return m ? SLOTS.filter(sl => (m >> sl.b) & 1).map(sl => sl.k) : [];
};
const slotNames = ks => ks.map(k => SLOT[k].L).join(', ');
// which item in this gear (slot -> {name}) takes up slot k, if any
function lockedBy(gear, k) {
  for (const sl of SLOTS) {
    const g = gear[sl.k];
    if (sl.k !== k && g && !g.special && locksOf(findItem(g.name) || g.name).includes(k))
      return { slot: sl.k, name: findItem(g.name) ? findItem(g.name).n : g.name };
  }
  return null;
}
async function loadGather() {
  try {
    const r = await fetch('gather.json?v=' + APPV);
    Object.assign(GATHER, await r.json());
  } catch (e) {}
}
const CRAFT_SETS = [
  'Woodworking',
  'Smithing',
  'Goldsmithing',
  'Clothcraft',
  'Leathercraft',
  'Bonecraft',
  'Alchemy',
  'Cooking'
];
const SHARED_IDEAS = [
  ['Fishing', 'Fishing'],
  ['HELM', 'Mining, logging, harvesting'],
  ['Digging', 'Chocobo digging'],
  ...CRAFT_SETS.map(c => [c, 'crafting']),
  ['Synergy', 'Synergy damage taken'],
  ['Crafting', 'any craft']
];
const gatherOf = name => {
  const n = String(name).toLowerCase();
  if (/fish/.test(n)) return 'Fishing';
  if (/helm|mining|logging|harvest|excavat/.test(n)) return 'HELM';
  if (/dig|chocobo/.test(n)) return 'Digging';
  if (/synergy/.test(n)) return 'Synergy';
  if (/wood|carpent/.test(n)) return 'Woodworking';
  if (/goldsmith|^gs$/.test(n)) return 'Goldsmithing';
  if (/smith|^bs$/.test(n)) return 'Smithing';
  if (/cloth|weav/.test(n)) return 'Clothcraft';
  if (/leather|tann/.test(n)) return 'Leathercraft';
  if (/bone/.test(n)) return 'Bonecraft';
  if (/alchem/.test(n)) return 'Alchemy';
  if (/cook|culin/.test(n)) return 'Cooking';
  if (/craft|synth|desynth/.test(n)) return 'Crafting';
  return null;
};
async function loadJugs() {
  try {
    const r = await fetch('jugs.json?v=' + APPV);
    JUGS.list = await r.json();
  } catch (e) {
    JUGS.list = [];
  }
}
const jugPet = n => (JUGS.list.find(j => j[0].toLowerCase() === String(n || '').toLowerCase()) || [])[2] || '';
const gsOf = it => (it && GEARSETS.byItem.get(it.n.toLowerCase())) || [];
// the bonus with `count` pieces on: each mod lists its value from the minimum count up
function gsBonus(g, count) {
  if (count < g.min) return {};
  const tier = Math.min(count, g.max || 99) - g.min,
    out = {};
  for (const [k, vals] of g.mods) {
    const v = vals[Math.min(tier, vals.length - 1)];
    if (v && k[0] !== '_') out[k] = (out[k] || 0) + v;
  }
  return out;
}
const gsWorth = (prof, st) => Object.entries(st).reduce((a, [k, v]) => a + (prof.w[k] || 0) * v, 0);
const gsText = st =>
  Object.entries(st)
    .map(([k, v]) => statVal(k, v))
    .join(', ');
// pieces on in this gear: [{g, count, bonus}]
function gsActive(res) {
  const n = new Map();
  for (const sl of SLOTS) {
    const it = res[sl.k] && !res[sl.k].special && findItem(res[sl.k].name);
    if (it && it.l <= S.level) for (const g of gsOf(it)) n.set(g, (n.get(g) || 0) + 1);
  }
  return [...n].map(([g, count]) => ({ g, count, bonus: gsBonus(g, count) }));
}
// swap set pieces into the best picks when the bonus beats what the swapped-out slots lose
function applyGearSets(set, prof, best) {
  if (!GEARSETS.list.length) return;
  const used = new Set();
  prof.gsPicks = [];
  for (let round = 0; round < 3; round++) {
    let top = null;
    for (const g of GEARSETS.list) {
      if (!g.mods.some(([k]) => prof.w[k])) continue;
      // each piece's cheapest slot: what that slot's best pick scores minus what the piece scores there
      const opts = [];
      for (const n of g.items) {
        const it = findItem(n);
        if (!it || it.x) continue;
        let bestOpt = null;
        for (const sl of SLOTS) {
          if (used.has(sl.k) || (WEAPON_SLOTS.has(sl.k) && !best[sl.k])) continue;
          if (!((it.s >> sl.b) & 1) || !candidates(sl.k, S.job, S.level).includes(it)) continue;
          const loss = (best[sl.k] ? best[sl.k][1] : 0) - scoreItem(it, prof, sl.k);
          if (!bestOpt || loss < bestOpt[1]) bestOpt = [sl.k, loss];
        }
        if (bestOpt) opts.push([it, ...bestOpt]);
      }
      if (opts.length < g.min) continue;
      opts.sort((a, b) => a[2] - b[2]);
      const taken = new Set(),
        pick = [];
      for (const o of opts)
        if (!taken.has(o[1]) && !pick.some(p => p[0] === o[0] && o[0].rare)) {
          taken.add(o[1]);
          pick.push(o);
        }
      let loss = 0;
      for (let k = 1; k <= pick.length; k++) {
        loss += Math.max(0, pick[k - 1][2]);
        const gain = gsWorth(prof, gsBonus(g, k)) - loss;
        if (k >= g.min && gain > 0.5 && (!top || gain > top.gain))
          top = { g, gain, pieces: pick.slice(0, k), count: k };
      }
    }
    if (!top) break;
    for (const [it, sk] of top.pieces) {
      best[sk] = [it, scoreItem(it, prof, sk), top.g.name];
      used.add(sk);
    }
    prof.gsPicks.push({ name: top.g.name, count: top.count, of: top.g.items.length, bonus: gsBonus(top.g, top.count) });
  }
}
function bestForSet(set) {
  const prevDW = DW_SET;
  DW_SET = isWeaponSetPath(set.path) && weaponSetSub(weaponSetName(set.path)) === 'weapon';
  try {
    return bestForSet0(set);
  } finally {
    DW_SET = prevDW;
  }
}
// an item that covers other slots is only worth it when it beats the best other pick for its slot plus what it covers
function settleLocks(best, prof) {
  for (const sl of SLOTS) {
    const p = best[sl.k];
    if (!p) continue;
    const ls = locksOf(p[0]);
    if (!ls.length) continue;
    const covered = ls.reduce((t, k) => t + (best[k] && best[k][1] > 0 ? best[k][1] : 0), 0);
    const alt = ranked(sl.k, prof).find(x => x[0] !== p[0] && !locksOf(x[0]).length);
    if (alt && alt[1] + covered > p[1] + 1e-6) best[sl.k] = alt;
    else for (const k of ls) delete best[k];
  }
}
function bestForSet0(set) {
  const prof = profileFor(set.path, S.job);
  const best = {},
    situ = {};
  const own = resolveGear(set);
  // songs use Singing plus the skill of the instrument you hold (String or Wind), so only that one counts
  if (prof.instrument && !prof.bell && !prof.custom) {
    const cur = own.range && !own.range.special && findItem(own.range.name);
    const inst =
      cur && (cur.sk === 41 || cur.sk === 42)
        ? cur
        : (ranked('range', prof, {}).find(x => x[0].sk === 41 || x[0].sk === 42) || [])[0];
    if (inst) {
      const keep = inst.sk === 41 ? 'string' : 'wind',
        drop = keep === 'string' ? 'wind' : 'string';
      const ws = Math.max(prof.w[keep] || 0, prof.w.sing || 0);
      prof.w = Object.assign({}, prof.w, { [keep]: ws, [drop]: 0 });
      prof.label += ` · ${keep === 'string' ? 'String' : 'Wind'} instrument (${inst.n})`;
      prof.instName = inst.n;
    }
  }
  // what the set already wears counts as yours, even when it isn't in your gear list (or locks another slot, like Royal Cloak)
  const withWorn = (pick, slotK) => {
    const cur = own[slotK] && !own[slotK].special && findItem(own[slotK].name);
    const pt = PARTNER[slotK];
    if (
      !cur ||
      !canWear(cur, slotK, S.job, S.level) ||
      (pt && best[pt] && best[pt][0] !== cur && clash(cur, best[pt][0]))
    )
      return pick;
    const sc = scoreItem(cur, prof, slotK);
    return sc > 0 && (!pick || sc > pick[1] + 1e-6) ? [cur, sc] : pick;
  };
  for (const sl of SLOTS) {
    const mainIt =
      sl.k === 'sub'
        ? (own.main && findItem(own.main.name)) ||
          ((S.includeWeapons || prof.weaponsOnly) && best.main ? best.main[0] : null)
        : null;
    if (sl.k === 'sub' && mainKind(mainIt) === 'h2h') continue;
    const rangeIt =
      sl.k === 'ammo'
        ? (own.range && !own.range.special && findItem(own.range.name)) || (best.range ? best.range[0] : null)
        : null;
    const r = ranked(
      sl.k,
      prof,
      Object.assign({ wclass: setWeaponClass(set) }, mainIt ? { mainIt } : {}, rangeIt ? { rangeIt } : {})
    );
    const pt = PARTNER[sl.k];
    let pick = withWorn(
      r.find(x => !(pt && best[pt] && clash(x[0], best[pt][0]))),
      sl.k
    );
    if (pick) best[sl.k] = pick;
    if (!S.situational && !skipWeapon(sl.k, prof)) {
      const floor = pick ? pick[1] : 0;
      let top = null;
      for (const it of candidates(sl.k, S.job, S.level)) {
        if (it.x) continue;
        const se = sitExtra(it, prof, sl.k);
        if (!se.extra) continue;
        const total = scoreItem(it, prof, sl.k) + se.extra;
        const pt = PARTNER[sl.k];
        const twin = pt && ((situ[pt] && clash(it, situ[pt][0])) || (best[pt] && clash(it, best[pt][0])));
        if (!twin && total > floor && (!top || total > top[1]) && (!pick || it !== pick[0]))
          top = [it, total, se.label];
      }
      if (top) situ[sl.k] = top;
    }
  }
  if (prof.consume) {
    const it = jaAmmo(prof.consume);
    if (it) best.ammo = [it, 1];
    else delete best.ammo;
  }
  if (prof.jug) delete best.ammo;
  // capped stats: re-pick each slot knowing what the other slots already supply, until nothing changes
  const capped = Object.keys(STAT_CAPS).filter(k => prof.w[k]);
  if (capped.length) {
    const supply = (k, pick, sl) => (pick ? Math.max(0, capGood(prof, k, effStats(pick[0], prof, sl)[k] || 0)) : 0);
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (const sl of SLOTS) {
        if (sl.k === 'sub' && best.main && mainKind(best.main[0]) === 'h2h') continue;
        const capsLeft = {};
        for (const k of capped) {
          let o = 0;
          for (const s2 of SLOTS) if (s2.k !== sl.k) o += supply(k, best[s2.k], s2.k);
          capsLeft[k] = Math.max(0, STAT_CAPS[k] - o);
        }
        const mainIt =
          sl.k === 'sub'
            ? (own.main && findItem(own.main.name)) ||
              ((S.includeWeapons || prof.weaponsOnly) && best.main ? best.main[0] : null)
            : null;
        const rangeIt =
          sl.k === 'ammo'
            ? (own.range && !own.range.special && findItem(own.range.name)) || (best.range ? best.range[0] : null)
            : null;
        const r = ranked(
          sl.k,
          prof,
          Object.assign({ capsLeft, wclass: setWeaponClass(set) }, mainIt ? { mainIt } : {}, rangeIt ? { rangeIt } : {})
        );
        const pt = PARTNER[sl.k];
        const pick = withWorn(
          r.find(x => !(pt && best[pt] && clash(x[0], best[pt][0]))),
          sl.k
        );
        if ((pick && pick[0]) !== (best[sl.k] && best[sl.k][0])) {
          changed = true;
          if (pick) best[sl.k] = pick;
          else delete best[sl.k];
        }
      }
      if (!changed) break;
    }
    prof.capTotals = {};
    for (const k of capped) {
      let t = 0;
      for (const sl of SLOTS) t += supply(k, best[sl.k], sl.k);
      prof.capTotals[k] = t;
    }
  }
  if (prof.cap != null) {
    const red = (k, pick) => (pick ? Math.max(0, perpRed(pick[0], prof, k)) : 0);
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (const sl of SLOTS) {
        let others = 0;
        for (const s2 of SLOTS) if (s2.k !== sl.k) others += red(s2.k, best[s2.k]);
        const r = ranked(sl.k, prof, { capLeft: Math.max(0, prof.cap - others) });
        const pt = PARTNER[sl.k];
        const pick = withWorn(
          r.find(x => !(pt && best[pt] && clash(x[0], best[pt][0]))),
          sl.k
        );
        if ((pick && pick[0]) !== (best[sl.k] && best[sl.k][0])) {
          changed = true;
          if (pick) best[sl.k] = pick;
          else delete best[sl.k];
        }
      }
      if (!changed) break;
    }
    let tot = 0;
    for (const sl of SLOTS) tot += red(sl.k, best[sl.k]);
    prof.bestRed = tot;
  }
  settleLocks(best, prof);
  applyGearSets(set, prof, best);
  // Convert balances HP against MP as a whole, so it gets the last word over set bonuses
  if (prof.convert) convertBalance(best, prof);
  return { prof, best, situ };
}

// ---------- Lua scanning ----------
function longBracket(s, i) {
  const m = /^\[(=*)\[/.exec(s.slice(i, i + 24));
  if (!m) return null;
  const close = ']' + m[1] + ']';
  const st = i + m[0].length;
  const e = s.indexOf(close, st);
  return { end: e < 0 ? s.length : e + close.length, content: s.slice(st, e < 0 ? s.length : e) };
}
function skipWS(s, i) {
  for (;;) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (s[i] === '-' && s[i + 1] === '-') {
      const lb = s[i + 2] === '[' ? longBracket(s, i + 2) : null;
      if (lb) {
        i = lb.end;
        continue;
      }
      const nl = s.indexOf('\n', i);
      i = nl < 0 ? s.length : nl + 1;
      continue;
    }
    return i;
  }
}
function readString(s, i) {
  const q = s[i];
  if (q === '"' || q === "'") {
    let j = i + 1,
      out = '';
    while (j < s.length && s[j] !== q && s[j] !== '\n') {
      if (s[j] === '\\') {
        out += s[j + 1];
        j += 2;
      } else out += s[j++];
    }
    return { end: j + 1, value: out };
  }
  if (q === '[') {
    const lb = longBracket(s, i);
    if (lb) return { end: lb.end, value: lb.content };
  }
  return null;
}
function scanExpr(s, i, stops) {
  let depth = 0,
    j = i;
  while (j < s.length) {
    const c = s[j];
    if (c === '-' && s[j + 1] === '-') {
      const k = skipWS(s, j);
      if (depth === 0 && stops.includes('\n')) return j;
      j = k;
      continue;
    }
    if (c === '"' || c === "'") {
      j = readString(s, j).end;
      continue;
    }
    if (c === '[' && /^\[=*\[/.test(s.slice(j, j + 12))) {
      j = longBracket(s, j).end;
      continue;
    }
    if (c === '(' || c === '{' || c === '[') depth++;
    else if (c === ')' || c === '}' || c === ']') {
      if (depth === 0) return j;
      depth--;
    } else if (depth === 0 && stops.includes(c)) return j;
    j++;
  }
  return j;
}
function blankComments(s) {
  const a = s.split('');
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '-' && s[i + 1] === '-') {
      const e = skipWS(s, i);
      for (let k = i; k < e; k++) if (a[k] !== '\n') a[k] = ' ';
      i = e;
      continue;
    }
    if (c === '"' || c === "'") {
      i = readString(s, i).end;
      continue;
    }
    if (c === '[' && /^\[=*\[/.test(s.slice(i, i + 12))) {
      i = longBracket(s, i).end;
      continue;
    }
    i++;
  }
  return a.join('');
}
const lineIndent = (s, i) => {
  const ls = s.lastIndexOf('\n', i - 1) + 1;
  return /^[ \t]*/.exec(s.slice(ls, i))[0];
};
const SEG_RE = /\.\s*([A-Za-z_]\w*)|\[\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\s*\]/g;
function parseSegs(t) {
  const out = [];
  let m;
  SEG_RE.lastIndex = 0;
  while ((m = SEG_RE.exec(t))) out.push(m[1] != null ? m[1] : (m[2] != null ? m[2] : m[3]).replace(/\\(.)/g, '$1'));
  return out;
}
function pathFromExpr(e) {
  const m = /^\s*(?:profile\s*\.\s*Sets|[Ss]ets)((?:\s*\.\s*[A-Za-z_]\w*|\s*\[\s*(?:'[^']*'|"[^"]*")\s*\])+)\s*$/.exec(
    e || ''
  );
  return m ? parseSegs(m[1]) : null;
}
const pkey = p => p.join('␟');
const az = (x, y) => String(x).localeCompare(String(y), undefined, { sensitivity: 'base', numeric: true });
const keysAZ = keys =>
  keys.slice().sort((p, q) => az(luaPathLabel(S.sets.get(p).path), luaPathLabel(S.sets.get(q).path)));

function parseItemValue(raw, ctx) {
  const r = raw.trim();
  if (/^empty$/.test(r)) return { name: 'empty', special: 'empty', raw };
  if (/^["']/.test(r) || /^\[=*\[/.test(r)) {
    const st = readString(r, 0);
    const v = st ? st.value : r;
    if (/^remove$/i.test(v)) return { name: 'remove', special: 'empty', raw };
    return { name: v, raw };
  }
  if (r[0] === '{') {
    const nm = /\b[Nn]ame\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(r);
    const aug = [];
    const am = /\b[Aa]ugments?\s*=\s*(\{[\s\S]*?\}|"[^"]*"|'[^']*')/.exec(r);
    if (am) {
      const body = am[1];
      const sre = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g;
      let m;
      while ((m = sre.exec(body))) aug.push((m[1] != null ? m[1] : m[2]).replace(/\\(.)/g, '$1'));
    }
    return { name: nm ? (nm[1] != null ? nm[1] : nm[2]) : r, aug: aug.length ? aug : null, raw };
  }
  const resolved = ctx && ctx.gearVars[r];
  const src = ctx && ctx.gearItems && ctx.gearItems[r];
  return { name: resolved || r, expr: r, raw, aug: src && src.aug ? src.aug : null };
}

function parseTable(s, open, path, ctx, info) {
  const close = scanExpr(s, open + 1, '');
  const t = { open, close, entries: {}, order: [], n: 0, hasChild: false, firstIndent: null, children: [] };
  let i = open + 1;
  while (true) {
    i = skipWS(s, i);
    if (i >= close) break;
    const keyStart = i;
    let key = null;
    const m = /^[A-Za-z_]\w*/.exec(s.slice(i, i + 64));
    if (m) {
      const k2 = skipWS(s, i + m[0].length);
      if (s[k2] === '=' && s[k2 + 1] !== '=') {
        key = m[0];
        i = k2 + 1;
      }
    } else if (s[i] === '[') {
      const k1 = skipWS(s, i + 1);
      const st = readString(s, k1);
      if (st) {
        const k3 = skipWS(s, st.end);
        if (s[k3] === ']') {
          const k4 = skipWS(s, k3 + 1);
          if (s[k4] === '=') {
            key = st.value;
            i = k4 + 1;
          }
        }
      }
    }
    i = skipWS(s, i);
    const valStart = i;
    const valEnd0 = scanExpr(s, i, ',;');
    let ve = valEnd0;
    while (ve > valStart && /\s/.test(s[ve - 1])) ve--;
    // strip a trailing line comment inside the value span
    const sep = s[valEnd0] === ',' || s[valEnd0] === ';';
    const after = sep ? valEnd0 + 1 : valEnd0;
    t.n++;
    if (t.firstIndent == null) t.firstIndent = lineIndent(s, keyStart);
    const slot = key != null ? canonSlot(key) : null;
    if (slot && !(path.length === 0)) {
      const raw = s.slice(valStart, ve);
      t.entries[slot] = {
        keyText: key,
        keyStart,
        valStart,
        valEnd: ve,
        sepEnd: after,
        raw: raw.trim(),
        item: parseItemValue(raw, ctx)
      };
      t.order.push(slot);
      if (/^[A-Z]/.test(key)) ctx.upper++;
      else ctx.lower++;
      ctx.keyStyle[slot] = ctx.keyStyle[slot] || key;
    } else if (key != null && s[valStart] === '{') {
      t.hasChild = true;
      const child = parseTable(s, valStart, path.concat([key]), ctx, {
        inRoot: path.length === 0 || (info && info.inRoot),
        entry: { keyStart, sepEnd: after }
      });
      t.children.push(child);
    }
    t.lastEnd = after;
    t.lastValEnd = ve;
    t.lastSep = sep;
    i = after;
    if (!sep) {
      i = skipWS(s, i);
      if (i < close) i++;
    }
  }
  if (path.length && !(info && info.noReg))
    registerSet(ctx, path, {
      kind: 'table',
      table: t,
      inRoot: !!(info && info.inRoot),
      stmt: info && info.stmt,
      entry: info && info.entry
    });
  return t;
}
function registerSet(ctx, path, origin) {
  const t = origin.table;
  if (t && t.hasChild && t.order.length === 0) return; // namespace table
  const key = pkey(path);
  const gear = {};
  if (t) for (const k of t.order) gear[k] = Object.assign({}, t.entries[k].item);
  const basePath = origin.baseExpr ? pathFromExpr(origin.baseExpr) : null;
  const extras = (origin.extraExprs || []).map(e => pkey(pathFromExpr(e)));
  const set = {
    path,
    gear,
    base: basePath ? pkey(basePath) : null,
    baseExpr: origin.baseExpr || null,
    origin,
    origBase: basePath ? pkey(basePath) : null,
    extras,
    origExtras: extras.join('|')
  };
  if (!ctx.sets.has(key)) ctx.order.push(key);
  ctx.sets.set(key, set);
}
function parseLua(text) {
  const ctx = {
    sets: new Map(),
    order: [],
    root: null,
    stmtEnd: -1,
    stmtIndent: '    ',
    gearVars: {},
    gearItems: {},
    modes: {},
    keyStyle: {},
    upper: 0,
    lower: 0,
    ranges: []
  };
  const blank = blankComments(text);
  let m;
  const gv = /(^|[^\w.])(gear(?:\.[A-Za-z_]\w*)+)\s*=\s*("[^"\n]*"|'[^'\n]*'|\{[^}\n]*\})/g;
  while ((m = gv.exec(blank))) {
    const it = parseItemValue(m[3]);
    ctx.gearVars[m[2]] = it.name;
    ctx.gearItems[m[2]] = it;
  }
  // plain variables that hold an item, like staff = {name="Grioavolr", augments={...}}
  const lv =
    /(^|\n)[ \t]*(?:local[ \t]+)?([A-Za-z_]\w*)[ \t]*=[ \t]*("[^"\n]*"|'[^'\n]*'|\{[^}\n]*\b[Nn]ame\s*=[^}\n]*\})/g;
  while ((m = lv.exec(blank))) {
    if (/^(sets|gear|state|local)$/.test(m[2])) continue;
    const it = parseItemValue(m[3]);
    ctx.gearVars[m[2]] = it.name;
    ctx.gearItems[m[2]] = it;
  }
  const mo = /state\.(\w+?)Mode\s*:\s*options\s*\(([^)]*)\)/g;
  while ((m = mo.exec(blank))) ctx.modes[m[1]] = (m[2].match(/'[^']*'|"[^"]*"/g) || []).map(x => x.slice(1, -1));
  const re =
    /(^|[^\w.\]:])((?:profile\s*\.\s*Sets)|[Ss]ets)((?:\s*\.\s*[A-Za-z_]\w*|\s*\[\s*(?:'[^'\n]*'|"[^"\n]*")\s*\])*)\s*=(?!=)/g;
  while ((m = re.exec(blank))) {
    const start = m.index + m[1].length;
    if (ctx.ranges.some(r => start > r[0] && start < r[1])) continue;
    const rootTxt = m[2].replace(/\s+/g, '');
    const path = parseSegs(m[3] || '');
    let j = skipWS(text, m.index + m[0].length);
    const stmt = { start, rootTxt, indent: lineIndent(text, start) };
    if (text[j] === '{') {
      if (path.length === 0) {
        const t = parseTable(text, j, [], ctx, { inRoot: true });
        ctx.root = { t, rootTxt, indent: t.firstIndent || '    ' };
        ctx.ranges.push([j, t.close]);
        re.lastIndex = t.close + 1;
        continue;
      }
      const t = parseTable(text, j, path, ctx, { stmt });
      stmt.end = t.close + 1;
      stmt.rhsStart = j;
      stmt.rhsEnd = t.close + 1;
      ctx.ranges.push([j, t.close]);
    } else {
      const cm = /^(set_combine|gFunc\s*\.\s*Combine)\s*\(/.exec(text.slice(j, j + 40));
      if (cm) {
        let k = j + cm[0].length;
        const args = [];
        for (;;) {
          k = skipWS(text, k);
          const a = k;
          const e = scanExpr(text, k, ',');
          let ae = e;
          while (ae > a && /\s/.test(text[ae - 1])) ae--;
          args.push({ start: a, end: ae });
          if (text[e] === ',') k = e + 1;
          else {
            k = e;
            break;
          }
        }
        const closeP = k;
        stmt.end = closeP + 1;
        stmt.rhsStart = j;
        stmt.rhsEnd = closeP + 1;
        stmt.fn = cm[1].replace(/\s+/g, '');
        const baseExpr = args.length ? text.slice(args[0].start, args[0].end) : null;
        let tableArg = null;
        for (let a = args.length - 1; a >= 1; a--)
          if (text[args[a].start] === '{') {
            tableArg = args[a];
            break;
          }
        const middle = args.slice(1, -1).map(x => text.slice(x.start, x.end));
        if (tableArg && args.indexOf(tableArg) === args.length - 1 && middle.every(x => pathFromExpr(x))) {
          const t2 = parseTable(text, tableArg.start, path, ctx, { stmt, noReg: true });
          registerSet(ctx, path, { kind: 'combine', table: t2, stmt, baseExpr, extraExprs: middle });
        } else if (!tableArg && args.length >= 2 && args.every(x => pathFromExpr(text.slice(x.start, x.end)))) {
          // set_combine(a, b, c) with no table of its own
          registerSet(ctx, path, {
            kind: 'alias',
            stmt,
            baseExpr,
            extraExprs: args.slice(1).map(x => text.slice(x.start, x.end))
          });
        } else {
          registerSet(ctx, path, { kind: 'alias', stmt, baseExpr, complex: !!tableArg || args.length > 2 });
        }
        ctx.ranges.push([j, closeP]);
      } else {
        const e = scanExpr(text, j, '\n;');
        let ae = e;
        while (ae > j && /\s/.test(text[ae - 1])) ae--;
        const rhs = text.slice(j, ae);
        stmt.end = ae;
        stmt.rhsStart = j;
        stmt.rhsEnd = ae;
        const bp = pathFromExpr(rhs);
        if (bp && path.length) registerSet(ctx, path, { kind: 'alias', stmt, baseExpr: rhs });
        else if (path.length >= 2 && canonSlot(path[path.length - 1]) && ctx.sets.has(pkey(path.slice(0, -1)))) {
          // sets.X.main = item: one slot set on its own line
          const parent = ctx.sets.get(pkey(path.slice(0, -1)));
          const slot = canonSlot(path[path.length - 1]);
          const item = parseItemValue(rhs, ctx);
          parent.gear[slot] = item;
          const o = parent.origin;
          o.fields = o.fields || {};
          o.fields[slot] = { start, end: ae, rhsStart: j, rhsEnd: ae, raw: rhs.trim() };
          re.lastIndex = Math.max(re.lastIndex, ae);
          continue;
        } else if (path.length) {
          /* non-set expression; ignore */ continue;
        }
      }
    }
    if (path.length && stmt.end > ctx.stmtEnd) {
      ctx.stmtEnd = stmt.end;
      ctx.stmtIndent = stmt.indent;
      ctx.stmtRoot = rootTxt;
    }
    re.lastIndex = Math.max(re.lastIndex, stmt.end || 0);
  }
  return ctx;
}
// ---------- state ----------
const S = {
  format: 'mote',
  job: 'WHM',
  level: 99,
  charName: '',
  sets: new Map(),
  order: [],
  current: null,
  source: null, // {text, name, ctx}
  modes: null,
  includeWeapons: false,
  outTab: 'file',
  sub: '',
  situational: false,
  overrides: {},
  avatar: '',
  rules: [],
  view: 'sets',
  removed: [],
  setup: null,
  race: 0
};
const LS_KEY = 'swapsmith.v1';
function snapshot() {
  return {
    format: S.format,
    job: S.job,
    sub: S.sub,
    race: S.race,
    avatar: S.avatar,
    rules: S.rules,
    setup: S.setup,
    view: S.view,
    removed: S.removed.map(x => x.key),
    situational: S.situational,
    overrides: S.overrides,
    level: S.level,
    charName: S.charName,
    current: S.current,
    includeWeapons: S.includeWeapons,
    source: S.source ? { text: S.source.text, name: S.source.name } : null,
    sets: S.order.map(k => {
      const st = S.sets.get(k);
      return {
        path: st.path,
        gear: st.gear,
        base: st.base,
        extras: st.extras || [],
        wclass: st.wclass || null,
        isNew: !st.origin
      };
    })
  };
}
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(snapshot()));
    } catch (e) {}
    if (typeof FILES !== 'undefined' && FILES.cur) stashCurrent();
    if (typeof renderFiles === 'function') renderFiles();
  }, 300);
}
function restore() {
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
  } catch (e) {}
  if (!d) return false;
  restoreFrom(d);
  return true;
}
const VIEWS = ['sets', 'rules', 'setup', 'macros', 'deck'];
let VIEW_PICKED = false;
function restoreFrom(d) {
  const keepView = S.view;
  Object.assign(S, {
    format: d.format || 'mote',
    job: d.job || 'WHM',
    sub: d.sub || '',
    race: +d.race || 0,
    avatar: d.avatar == null ? '' : d.avatar,
    situational: !!d.situational,
    overrides: d.overrides || {},
    level: d.level || 99,
    charName: d.charName || '',
    includeWeapons: !!d.includeWeapons
  });
  if (d.source) {
    importText(d.source.text, d.source.name, true);
    S.job = d.job || S.job;
    S.charName = d.charName || S.charName;
    (d.removed || []).forEach(k => removeSet(k, true));
  } else {
    S.source = null;
    S.modes = null;
    S.removed = [];
    S.sets = new Map();
    S.order = [];
  }
  S.rules = (d.rules || []).map(r => newRule(r));
  S.setup = d.setup ? normSetup(d.setup) : S.setup || normSetup(null);
  // once you've picked a tab, switching job or file keeps you on it
  S.view = VIEW_PICKED && VIEWS.includes(keepView) ? keepView : VIEWS.includes(d.view) ? d.view : 'sets';
  for (const s of d.sets || []) {
    const k = pkey(s.path);
    if (S.sets.has(k)) {
      const st = S.sets.get(k);
      st.gear = s.gear;
      st.base = s.base;
      st.extras = s.extras || [];
      st.wclass = s.wclass || null;
    } else {
      addSet(s.path, s.gear, s.base);
      S.sets.get(k).extras = s.extras || [];
      S.sets.get(k).wclass = s.wclass || null;
    }
  }
  S.current = d.current && S.sets.has(d.current) ? d.current : S.order[0] || null;
  if (d._undo) S.view = keepView;
}
// ---------- undo / redo: every change that reaches renderAll is a step ----------
const UNDO = { past: [], future: [], last: null, busy: false };
function undoKey() {
  const s = snapshot();
  delete s.view;
  delete s.current;
  return JSON.stringify(s);
}
function recordStep() {
  if (UNDO.busy) return;
  const k = undoKey();
  if (UNDO.last != null && k !== UNDO.last) {
    UNDO.past.push(UNDO.last);
    if (UNDO.past.length > 150) UNDO.past.shift();
    UNDO.future = [];
  }
  UNDO.last = k;
}
function stepTo(from, to) {
  if (!from.length) {
    toast(to === UNDO.future ? 'Nothing to undo' : 'Nothing to redo');
    return;
  }
  const cur = S.current;
  to.push(UNDO.last);
  const k = from.pop();
  UNDO.busy = true;
  try {
    const d = JSON.parse(k);
    d._undo = true;
    d.current = cur;
    restoreFrom(d);
    DB.cache.clear();
    UNDO.last = k;
    renderAll();
  } finally {
    UNDO.busy = false;
  }
}
const undo = () => stepTo(UNDO.past, UNDO.future);
const redo = () => stepTo(UNDO.future, UNDO.past);
function undoButtons() {
  const u = $('#undoBtn'),
    r = $('#redoBtn');
  if (u) u.disabled = !UNDO.past.length;
  if (r) r.disabled = !UNDO.future.length;
}
// delete a set; its children inherit from its parent instead. Imported sets are cut from the file on save.
function removeSet(key, quiet) {
  const st = S.sets.get(key);
  if (!st) return;
  const up = st.base && S.sets.has(st.base) ? st.base : null;
  // children keep the gear they were inheriting from the deleted set
  S.order.forEach(k => {
    const c = S.sets.get(k);
    if (c.extras && c.extras.includes(key)) c.extras = c.extras.filter(x => x !== key);
  });
  S.order.forEach(k => {
    const c = S.sets.get(k);
    if (c.base === key) {
      for (const sl in st.gear)
        if (st.gear[sl] && !c.gear[sl]) {
          const it = Object.assign({}, st.gear[sl]);
          it.dirty = true;
          c.gear[sl] = it;
        }
      c.base = up;
      if (!up) c.baseExpr = null;
    }
  });
  if (st.origin) S.removed.push({ key, origin: st.origin });
  S.sets.delete(key);
  S.order = S.order.filter(k => k !== key);
  if (S.overrides[key]) delete S.overrides[key];
  if (S.current === key) S.current = up || S.order[0] || null;
  let refs = 0;
  if (st.origin && S.source) {
    const ex = pathExpr(st.path).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    refs = (S.source.text.match(new RegExp(ex + '(?![\\w.\\[])', 'g')) || []).length - 1;
  }
  if (!quiet)
    toast(
      refs > 0
        ? `Deleted. Your file still mentions ${luaPathLabel(st.path)} ${refs} more time${refs === 1 ? '' : 's'} outside its definition; check those lines.`
        : 'Deleted set. Its child sets now inherit from its parent.'
    );
}
// Mote (and plain GearSwap files built the same way) wear sets.idle.Town, sets.engaged.Acc, sets.precast.FC.Cure… INSTEAD of
// their parent set, so a slot left empty keeps whatever was on before. New sets like these start out built on their parent.
function substParent(path) {
  if (isLac() || path.length < 2) return null;
  const top = String(path[0]);
  // no gear lowers only Rage or only Ward delay, so the Rage set starts as a copy of the Ward one
  if (top === 'precast' && path.length === 2 && path[1] === 'BloodPactRage') {
    const wk = pkey(['precast', 'BloodPactWard']);
    return S.sets.has(wk) ? wk : null;
  }
  if (
    !(
      ['idle', 'engaged', 'resting', 'defense'].includes(top) ||
      (top === 'precast' &&
        ['FC', 'WS', 'Waltz', 'Samba', 'Jig', 'Step', 'Flourish1', 'Flourish2', 'Flourish3', 'JA'].includes(
          String(path[1])
        ) &&
        path.length > 2 &&
        String(path[1]) !== 'JA')
    )
  )
    return null;
  const pk = pkey(path.slice(0, -1));
  return S.sets.has(pk) ? pk : null;
}
function addSet(path, gear, base) {
  const k = pkey(path);
  if (base === undefined) base = substParent(path);
  if (!S.sets.has(k)) {
    S.sets.set(k, { path, gear: gear || {}, base: base || null, origin: null });
    S.order.push(k);
  }
  return k;
}
function detectFormat(text) {
  if (/gFunc|gData|profile\.Sets/.test(text)) return 'lac';
  if (/Mote-Include|init_gear_sets/.test(text)) return 'mote';
  return 'gs';
}
function importText(text, name, quiet) {
  const ex = extractRulesBlock(text);
  text = ex.text;
  S.rules = ex.rules || [];
  S.setup = ex.setup ? normSetup(ex.setup) : detectSetup(text);
  S.removed = [];
  const ctx = parseLua(text);
  S.source = { text, name, ctx };
  S.format = detectFormat(text);
  S.modes = ctx.modes;
  S.sets = new Map();
  S.order = [];
  for (const k of ctx.order) {
    const st = ctx.sets.get(k);
    S.sets.set(k, st);
    S.order.push(k);
  }
  const jm =
    /(?:^|[_\-\s/\\])(WAR|MNK|WHM|BLM|RDM|THF|PLD|DRK|BST|BRD|RNG|SAM|NIN|DRG|SMN|BLU|COR|PUP|DNC|SCH|GEO|RUN)(?:\.lua)?$/i.exec(
      name || ''
    );
  if (jm) S.job = jm[1].toUpperCase();
  const cm = /^([A-Za-z]+)_[A-Za-z]{3}\.lua$/.exec(name || '');
  if (cm) S.charName = cm[1];
  S.current = S.order[0] || null;
  if (!quiet)
    toast(
      `Opened ${name || 'file'} · ${S.order.length} sets${S.rules.length ? ' · ' + S.rules.length + ' rules' : ''} · ${fmtName(S.format)}`
    );
}
function newFile(opts) {
  opts = opts || {};
  // a new file is never the any-job file, and follows the "all my job files" switch
  S.setup = normSetup(Object.assign({}, S.setup, { shared: { file: false, use: null } }));
  S.source = null;
  S.modes = null;
  S.sets = new Map();
  S.order = [];
  S.removed = [];
  if (opts.fresh) {
    S.rules = [];
    S.overrides = {};
  }
  if (opts.empty) {
    S.current = null;
    return;
  }
  const core = [
    ['idle'],
    ['idle', 'Town'],
    ['engaged'],
    ['engaged', 'Acc'],
    ['defense', 'PDT'],
    ['defense', 'MDT'],
    ['Kiting'],
    ['precast', 'WS']
  ];
  const d = JOBDATA[S.job];
  if (d.magic.length || S.job === 'NIN') core.unshift(['precast', 'FC'], ['midcast', 'FastRecast']);
  core.forEach(p => addSet(S.format === 'lac' ? [lacName(p)] : p));
  S.current = S.order[0];
}
const fmtName = f => ({ mote: 'Mote-Libs GearSwap', gs: 'GearSwap', lac: 'LuAshitacast' })[f];

// in an imported file, is set `a` defined below set `b`? (then b can't use it)
function definedAfter(a, b) {
  const A = S.sets.get(a),
    B = S.sets.get(b);
  const pos = st =>
    st && st.origin
      ? st.origin.stmt
        ? st.origin.stmt.start
        : st.origin.entry
          ? st.origin.entry.keyStart
          : st.origin.table
            ? st.origin.table.open
            : null
      : null;
  const pa = pos(A),
    pb = pos(B);
  return pa != null && pb != null && pa > pb;
}
function descendantsOf(key) {
  const out = new Set();
  let grew = true;
  while (grew) {
    grew = false;
    for (const k of S.order) {
      const st = S.sets.get(k);
      const srcs = [st.base].concat(st.extras || []);
      if (!out.has(k) && srcs.some(b => b === key || out.has(b))) {
        out.add(k);
        grew = true;
      }
    }
  }
  return out;
}
function resolveGear(set, seen) {
  seen = seen || new Set();
  const out = {};
  for (const src of [set.base].concat(set.extras || [])) {
    if (!src || !S.sets.has(src) || seen.has(src)) continue;
    const inh = resolveGear(S.sets.get(src), new Set([...seen, src]));
    for (const k in inh) out[k] = Object.assign({}, inh[k], { inherited: inh[k].inherited || src });
  }
  for (const k in set.gear) if (set.gear[k]) out[k] = set.gear[k];
  return out;
}

// ---------- emitting Lua ----------
const isIdent = s =>
  /^[A-Za-z_]\w*$/.test(s) &&
  !/^(and|break|do|else|elseif|end|false|for|function|goto|if|in|local|nil|not|or|repeat|return|then|true|until|while)$/.test(
    s
  );
const luaStr = (v, pref) => {
  pref = pref || '"';
  if (pref === "'" && v.indexOf("'") >= 0) pref = '"';
  if (pref === '"' && v.indexOf('"') >= 0) pref = "'";
  return pref + v.replace(/\\/g, '\\\\').replace(new RegExp(pref, 'g'), '\\' + pref) + pref;
};
function pathExpr(path, root) {
  root = root || 'sets';
  return root + path.map(s => (isIdent(s) ? '.' + s : '[' + luaStr(s, "'") + ']')).join('');
}
function isLac() {
  return S.format === 'lac';
}
function slotKey(k) {
  if (isLac())
    return {
      main: 'Main',
      sub: 'Sub',
      range: 'Range',
      ammo: 'Ammo',
      head: 'Head',
      neck: 'Neck',
      ear1: 'Ear1',
      ear2: 'Ear2',
      body: 'Body',
      hands: 'Hands',
      ring1: 'Ring1',
      ring2: 'Ring2',
      back: 'Back',
      waist: 'Waist',
      legs: 'Legs',
      feet: 'Feet'
    }[k];
  const ks = S.source && S.source.ctx.keyStyle;
  if (ks) {
    const ear = ks.ear1 || ks.ear2 || '';
    const ring = ks.ring1 || ks.ring2 || '';
    if (k === 'ear1' && ks.ear1) return ks.ear1;
    if (k === 'ear2' && ks.ear2) return ks.ear2;
    if (k === 'ring1' && ks.ring1) return ks.ring1;
    if (k === 'ring2' && ks.ring2) return ks.ring2;
    if (/^left_|^right_/.test(ear) && /ear/.test(k)) return k === 'ear1' ? 'left_ear' : 'right_ear';
    if (/^left_|^right_/.test(ring) && /ring/.test(k)) return k === 'ring1' ? 'left_ring' : 'right_ring';
    if (k === 'range' && ks.range) return ks.range;
    if (S.source.ctx.upper > S.source.ctx.lower) return k.charAt(0).toUpperCase() + k.slice(1);
  }
  return k;
}
function emitItem(it) {
  if (!it) return 'nil';
  if (it.raw != null && !it.dirty) return it.raw.trim();
  if (it.special === 'empty') return isLac() ? "'remove'" : 'empty';
  if (it.expr) return it.expr;
  const q = isLac() ? "'" : '"';
  if (it.aug && it.aug.length) {
    const augs = it.aug.map(a => luaStr(a, "'")).join(', ');
    return isLac()
      ? `{ Name = ${luaStr(it.name, q)}, Augment = { ${augs} } }`
      : `{ name=${luaStr(it.name, q)}, augments={${augs}} }`;
  }
  return luaStr(it.name, q);
}
function emitTable(gear, indent) {
  const keys = SLOTS.map(s => s.k).filter(k => gear[k]);
  if (!keys.length) return '{}';
  const eq = isLac() ? ' = ' : '=';
  return (
    '{\n' + keys.map(k => indent + '    ' + slotKey(k) + eq + emitItem(gear[k]) + ',').join('\n') + '\n' + indent + '}'
  );
}
function setRef(key) {
  const st = S.sets.get(key);
  return st ? pathExpr(st.path, isLac() ? 'sets' : 'sets') : null;
}
function emitRHS(set, indent) {
  const tbl = emitTable(set.gear, indent);
  const extras = (set.extras || []).filter(k => S.sets.has(k)).map(setRef);
  if (set.base || extras.length) {
    const b = set.base ? (S.sets.has(set.base) ? setRef(set.base) : set.baseExpr || 'sets') : extras.shift();
    const parts = [b].concat(extras);
    const own = Object.keys(set.gear).some(k => set.gear[k]);
    if (isLac()) {
      // gFunc.Combine takes two sets at a time
      let e = parts[0];
      for (const x of parts.slice(1)) e = `gFunc.Combine(${e}, ${x})`;
      return own || parts.length === 1 ? `gFunc.Combine(${e}, ${tbl})` : e;
    }
    return `set_combine(${parts.join(', ')}${own || parts.length === 1 ? ', ' + tbl : ''})`;
  }
  return tbl;
}

// order keys so parents and bases come first
function orderedKeys(keys) {
  const out = [],
    seen = new Set(),
    inKeys = new Set(keys);
  const visit = k => {
    if (seen.has(k)) return;
    seen.add(k);
    const st = S.sets.get(k);
    if (!st) return;
    if (st.base && inKeys.has(st.base)) visit(st.base);
    (st.extras || []).forEach(x => {
      if (inKeys.has(x)) visit(x);
    });
    for (let i = 1; i < st.path.length; i++) {
      const pk = pkey(st.path.slice(0, i));
      if (inKeys.has(pk)) visit(pk);
    }
    out.push(k);
  };
  const g = k => GROUP_ORDER.indexOf(groupOf(S.sets.get(k).path));
  keys
    .slice()
    .sort((a, b) => g(a) - g(b))
    .forEach(visit);
  return out;
}
function namespaceLines(keys, indent, existing) {
  const lines = [],
    done = new Set();
  for (const k of keys) {
    const p = S.sets.get(k).path;
    for (let i = 1; i < p.length; i++) {
      const sub = p.slice(0, i);
      const sk = pkey(sub);
      if (done.has(sk) || existing.has(sk) || keys.includes(sk)) continue;
      if (S.format === 'mote' && MOTE_NS.includes(sub.join('.'))) continue;
      done.add(sk);
      lines.push({ before: k, text: `${indent}${pathExpr(sub)} = ${pathExpr(sub)} or {}` });
    }
  }
  return lines;
}
function emitStatements(keys, indent, existing) {
  const ord = orderedKeys(keys);
  const ns = namespaceLines(ord, indent, existing || new Set());
  const out = [];
  let lastGroup = null;
  for (const k of ord) {
    const st = S.sets.get(k);
    const g = groupOf(st.path);
    if (g !== lastGroup) {
      out.push('');
      out.push(`${indent}-- ${g}`);
      lastGroup = g;
    }
    ns.filter(n => n.before === k).forEach(n => out.push(n.text));
    out.push(`${indent}${pathExpr(st.path)} = ${emitRHS(st, indent)}`);
  }
  return out.join('\n');
}

// Mote only needs a mode declared when some set name uses it; read the modes from the set names
const HYBRID_WORDS = new Set(['DT', 'PDT', 'MDT', 'Hybrid', 'Refresh', 'Reraise']);
const IDLE_SCOPES = new Set(['Town', 'Field', 'Weak', 'Pet', 'Avatar', 'Spirit', 'Indi', 'Engaged', 'Mounted']);
function inferModes() {
  const off = new Set(),
    hyb = new Set(),
    idle = new Set(),
    cast = new Set(),
    ws = new Set();
  const wsNames = new Set(META.ws.map(w => w[0]));
  for (const k of S.order) {
    const p = S.sets.get(k).path;
    if (p[0] === 'engaged') p.slice(1).forEach(x => (HYBRID_WORDS.has(x) ? hyb : off).add(x));
    else if (p[0] === 'idle') {
      for (const x of p.slice(1)) {
        if (x === 'Pet') break;
        if (!IDLE_SCOPES.has(x)) idle.add(x);
      }
    } else if (p[0] === 'midcast' && p[1] !== 'Pet' && p.length >= 3) {
      if (
        !(p[1] === 'Blue Magic' && p.length === 3 && BLU_MAP[p[2]]) &&
        !(p[1] === 'Geomancy' && p.length === 3 && p[2] === 'Indi')
      )
        cast.add(p[p.length - 1]);
    } else if (p[0] === 'precast' && p[1] === 'WS' && p.length >= 3) {
      const last = p[p.length - 1];
      if (p.length >= 4 || !wsNames.has(last)) ws.add(last);
    }
  }
  const out = [];
  const add = (name, set) => {
    set.delete('Normal');
    if (set.size) out.push(`    state.${name}:options(${['Normal', ...set].map(x => luaStr(x, "'")).join(', ')})`);
  };
  add('OffenseMode', off);
  add('HybridMode', hyb);
  add('WeaponskillMode', ws);
  add('CastingMode', cast);
  add('IdleMode', idle);
  return out;
}
function genMote() {
  const body = emitStatements(S.order, '    ');
  const modes = inferModes();
  return `-------------------------------------------------------------------------------------------------------------------
-- ${S.charName ? S.charName + ' · ' : ''}${JOB_NAMES[S.job]} (${S.job}) · Mote-Libs job file · built with Swapsmith
-------------------------------------------------------------------------------------------------------------------

function get_sets()
    mote_include_version = 2
    include('Mote-Include.lua')
end
${
  modes.length
    ? `
-- Modes your sets use (Mote picks sets like engaged.Acc only when the mode exists).
function user_setup()
${modes.join('\n')}
end
`
    : ''
}
function init_gear_sets()${body}
end
`;
}
function genGS() {
  const body = emitStatements(S.order, '    ', new Set([pkey(['precast']), pkey(['midcast'])]));
  return `-- ${S.charName ? S.charName + ' · ' : ''}${JOB_NAMES[S.job]} (${S.job}) · GearSwap · built with Swapsmith
-- Commands: //gs c acc  (toggle accuracy sets)   //gs c dt  (toggle damage-taken sets)

function get_sets()
    sets.precast = sets.precast or {}
    sets.midcast = sets.midcast or {}${body}
end

local modes = { offense = 'Normal', dt = false }

local function eq(set) if set then equip(set) end end
local function sub(t, k) if type(t) == 'table' and k then return t[k] end end
local function first(...)
    for i = 1, select('#', ...) do local v = select(i, ...); if v then return v end end
end

local SONG_DEBUFF = { Lullaby = true, Threnody = true, Requiem = true, Elegy = true, Finale = true, Nocturne = true }${
    isBlu()
      ? `
-- blue magic families: sets.midcast['Blue Magic'].PhysicalDex and so on
local BLU_MAP = ${bluLuaTable()}`
      : ''
  }
local function spell_map(spell)
    local n = spell.english or ''${
      isBlu()
        ? `
    if spell.skill == 'Blue Magic' and BLU_MAP[n] then return BLU_MAP[n] end`
        : ''
    }
    if spell.skill == 'Enfeebling Magic' then
        -- White Magic enfeebles use MND, Black Magic INT; Distract and Frazzle are Black Magic but use MND
        if spell.type == 'WhiteMagic' or n:find('^Distract') or n:find('^Frazzle') then return 'MndEnfeebles' end
        return 'IntEnfeebles'
    end
    if n:find('^Cure') then return 'Cure' end
    if n:find('^Cura') then return 'Curaga' end
    if n:find('^Refresh') then return 'Refresh' end
    if n:find('^Regen') then return 'Regen' end
    if n:find('^Bar') then return 'BarElement' end
    if n:find('^Utsusemi') then return 'Utsusemi' end
    if n:find('^Aspir') then return 'Aspir' end
    if n:find('^Drain') then return 'Drain' end
    if n:find('^Geo%-') then return 'Geomancy' end
    if n:find('^Indi%-') then return 'Indi' end
    if spell.skill == 'Ninjutsu' then
        for _, k in ipairs({'Katon','Suiton','Raiton','Doton','Huton','Hyoton'}) do if n:find('^'..k) then return 'ElementalNinjutsu' end end
        for _, k in ipairs({'Kurayami','Hojo','Dokumori','Jubaku','Aisha','Yurin'}) do if n:find('^'..k) then return 'NinjutsuDebuff' end end
        for _, k in ipairs({'Tonko','Monomi','Migawari','Kakka','Myoshu','Gekka','Yain'}) do if n:find('^'..k) then return 'NinjutsuBuff' end end
    end
    if spell.type == 'BardSong' then
        for _, k in ipairs({'Ballad','March','Minuet','Madrigal','Minne','Paeon','Carol','Mazurka','Etude','Mambo','Prelude','Scherzo','Lullaby','Threnody','Requiem','Elegy','Finale','Nocturne'}) do
            if n:find(k) then return k end
        end
    end
end

local TOWNS = {}
for _, z in ipairs({${TOWNS.map(t => luaStr(t, '"')).join(', ')}}) do TOWNS[z] = true end

local function status_set()
    if player.status == 'Engaged' then
        local e = first(sub(sets.engaged, modes.offense), sets.engaged)
        if modes.dt then return first(sub(e, 'DT'), sub(sets.engaged, 'DT'), e) end
        return e
    elseif player.status == 'Resting' and sets.resting then
        return sets.resting
    end
    local idle = sets.idle or {}
    if idle.Town and TOWNS[world.area] then idle = idle.Town end
    if pet.isvalid and idle.Pet then
        idle = idle.Pet
        if pet.status == 'Engaged' and idle.Engaged then idle = idle.Engaged end
    end
    if modes.dt then return first(sub(idle, 'DT'), sub(sets.idle, 'DT'), idle) end
    return idle
end

function precast(spell, action)
    local p = sets.precast
    if spell.action_type == 'Magic' then
        local map = spell_map(spell)
        local fc = p.FC
        eq(first(sub(fc, spell.english), sub(fc, map), spell.type == 'BardSong' and sub(fc, 'BardSong') or nil, sub(fc, spell.skill), fc))
    elseif spell.type == 'WeaponSkill' then
        eq(first(sub(p.WS, spell.english), p.WS))
    elseif spell.action_type == 'Ranged Attack' then
        eq(p.RA)
    elseif p[spell.type] then
        eq(first(sub(p[spell.type], spell.english), p[spell.type]))
    elseif sub(p.JA, spell.english) then
        eq(p.JA[spell.english])
    end
end

function midcast(spell, action)
    local m = sets.midcast
    if spell.action_type == 'Magic' then
        local map = spell_map(spell)
        local song = nil
        if spell.type == 'BardSong' then song = (map and SONG_DEBUFF[map]) and m.SongDebuff or m.SongEffect end
        eq(first(sub(m, spell.english), sub(m, map), song, sub(sub(m, spell.skill), spell.english), sub(sub(m, spell.skill), map), sub(m, spell.skill), m.FastRecast))
    elseif spell.action_type == 'Ranged Attack' then
        eq(first(sub(m.RA, modes.offense), m.RA))
    end
end

function pet_midcast(spell, action)
    local pm = sub(sets.midcast, 'Pet')
    if not pm then return end
    eq(first(sub(pm, spell.english), sub(pm, spell.type), pm.WS))
end

function aftercast(spell, action) eq(status_set()) end
function pet_aftercast(spell, action) eq(status_set()) end
function status_change(new, old) eq(status_set()) end

function self_command(cmd)
    if cmd == 'acc' then modes.offense = (modes.offense == 'Acc') and 'Normal' or 'Acc'
    elseif cmd == 'dt' then modes.dt = not modes.dt end
    add_to_chat(122, 'Offense: ' .. modes.offense .. '  DT: ' .. tostring(modes.dt))
    eq(status_set())
end
`;
}
function genLAC() {
  const isComb = k => {
    const st = S.sets.get(k);
    return !!(st.base || (st.extras || []).length);
  };
  const plain = S.order.filter(k => !isComb(k));
  const combined = orderedKeys(S.order.filter(isComb));
  const tbl = plain
    .map(k => {
      const st = S.sets.get(k);
      const name = st.path.length === 1 ? st.path[0] : lacName(st.path);
      return `    [${luaStr(name, "'")}] = ${emitTable(st.gear, '    ')},`;
    })
    .join('\n');
  const comb = combined
    .map(k => {
      const st = S.sets.get(k);
      return `sets[${luaStr(st.path.length === 1 ? st.path[0] : lacName(st.path), "'")}] = ${emitRHS(st, '')}`;
    })
    .join('\n');
  return `-- ${S.charName ? S.charName + ' · ' : ''}${JOB_NAMES[S.job]} (${S.job}) · LuAshitacast profile · built with Swapsmith
-- Commands: /lac fwd acc  (toggle accuracy sets)   /lac fwd dt  (toggle damage-taken layer)
local profile = {}

local sets = {
${tbl}
}
${comb ? comb + '\n' : ''}profile.Sets = sets

profile.Packer = {}

local modes = { acc = false, dt = false }
local TOWNS = {}
for _, z in ipairs({${TOWNS.map(t => luaStr(t, "'")).join(', ')}}) do TOWNS[z] = true end
local function equip(set) if set then gFunc.EquipSet(set) end end
local function first(...)
    for i = 1, select('#', ...) do local v = select(i, ...); if v then return v end end
end
local MND_ENFEEBLES = {}
for _, n in ipairs({${MND_ENF_NAMES()
    .map(n => luaStr(n, "'"))
    .join(', ')}}) do MND_ENFEEBLES[n] = true end
${
  isBlu()
    ? `-- blue magic families: Midcast_Blue Magic_PhysicalDex and so on
local BLU_MAP = ${bluLuaTable()}
`
    : ''
}local function spell_map(name, skill)${
    isBlu()
      ? `
    if skill == 'Blue Magic' and BLU_MAP[name] then return BLU_MAP[name] end`
      : ''
  }
    if skill == 'Enfeebling Magic' then return MND_ENFEEBLES[name] and 'MndEnfeebles' or 'IntEnfeebles' end
    if name:find('^Cure') then return 'Cure' end
    if name:find('^Cura') then return 'Curaga' end
    if name:find('^Refresh') then return 'Refresh' end
    if name:find('^Regen') then return 'Regen' end
    if name:find('^Bar') then return 'BarElement' end
    if name:find('^Utsusemi') then return 'Utsusemi' end
    if name:find('^Drain') then return 'Drain' end
    if name:find('^Aspir') then return 'Aspir' end
    if name:find('^Indi%-') then return 'Indi' end
    if skill == 'Ninjutsu' then
        for _, k in ipairs({'Katon','Suiton','Raiton','Doton','Huton','Hyoton'}) do if name:find('^'..k) then return 'ElementalNinjutsu' end end
        for _, k in ipairs({'Kurayami','Hojo','Dokumori','Jubaku','Aisha','Yurin'}) do if name:find('^'..k) then return 'NinjutsuDebuff' end end
        for _, k in ipairs({'Tonko','Monomi','Migawari','Kakka','Myoshu','Gekka','Yain'}) do if name:find('^'..k) then return 'NinjutsuBuff' end end
    end
end

profile.OnLoad = function()
    gSettings.AllowAddSet = true
end

profile.OnUnload = function()
end

profile.HandleCommand = function(args)
    if args[1] == 'acc' then modes.acc = not modes.acc
    elseif args[1] == 'dt' then modes.dt = not modes.dt end
    gFunc.Message('Acc: ' .. tostring(modes.acc) .. '  DT: ' .. tostring(modes.dt))
end

profile.HandleDefault = function()
    local player = gData.GetPlayer()
    local pet = gData.GetPet()
    if player.Status == 'Engaged' then
        equip(modes.acc and first(sets.Engaged_Acc, sets.Engaged) or sets.Engaged)
    elseif player.Status == 'Resting' and sets.Resting then
        equip(sets.Resting)
    elseif pet ~= nil and sets.Idle_Pet then
        equip((pet.Status == 'Engaged' and sets.Idle_Pet_Engaged) or sets.Idle_Pet)
    else
        local env = gData.GetEnvironment()
        equip((sets.Idle_Town and env and TOWNS[env.Area]) and sets.Idle_Town or sets.Idle)
    end
    if modes.dt then equip(sets.DT) end
    local petAction = gData.GetPetAction()
    if petAction ~= nil then
        equip(first(sets['Pet_' .. petAction.Name], sets.Pet_Midcast))
    end
end

profile.HandleAbility = function()
    local action = gData.GetAction()
    local n = action.Name
    if n:find('Waltz') then equip(sets.JA_Waltz or sets.Precast_Waltz) return end
    if n:find(' Step$') then equip(sets.Precast_Step) return end
    if n:find(' Roll$') then equip(first(sets['Precast_CorsairRoll_' .. n], sets.Precast_CorsairRoll)) return end
    if n:find(' Shot$') and sets.Precast_CorsairShot then equip(sets.Precast_CorsairShot) return end
    equip(sets['JA_' .. n])
end

profile.HandleItem = function()
end

profile.HandlePrecast = function()
    local action = gData.GetAction()
    equip(first(sets['Precast_' .. action.Name], sets['Precast_' .. (spell_map(action.Name, action.Skill) or '')], sets['Precast_' .. (action.Skill or '')], sets.Precast))
end

profile.HandleMidcast = function()
    local action = gData.GetAction()
    equip(first(sets['Midcast_' .. action.Name], sets['Midcast_' .. (spell_map(action.Name, action.Skill) or '')], sets['Midcast_' .. (action.Skill or '') .. '_' .. (spell_map(action.Name, action.Skill) or '')], sets['Midcast_' .. (action.Skill or '')], sets.Midcast))
    if modes.dt and sets.DT_Midcast then equip(sets.DT_Midcast) end
end

profile.HandlePreshot = function()
    equip(sets.Preshot)
end

profile.HandleMidshot = function()
    equip(modes.acc and first(sets.Midshot_Acc, sets.Midshot) or sets.Midshot)
end

profile.HandleWeaponskill = function()
    local action = gData.GetAction()
    equip(first(sets['WS_' .. action.Name], sets.WS))
end

return profile
`;
}

// splice edits into an imported file
function exportImported() {
  const src = S.source;
  const s = src.text;
  const ctx = src.ctx;
  const edits = [];
  const newKeys = [];
  let changed = 0;
  for (const k of S.order) {
    const st = S.sets.get(k);
    const o = st.origin;
    if (!o) {
      newKeys.push(k);
      continue;
    }
    const baseChanged =
      (st.base || null) !== (st.origBase || null) || (st.extras || []).join('|') !== (st.origExtras || '');
    const gearKeys = SLOTS.map(x => x.k).filter(x => st.gear[x]);
    const indent = (o.stmt && o.stmt.indent) || '    ';
    if (o.kind === 'alias' || (baseChanged && !o.inRoot && !(o.table && o.table.hasChild))) {
      if (o.kind === 'alias' && !baseChanged && !gearKeys.length) continue;
      if (o.complex && !baseChanged && !gearKeys.length) continue;
      if (!o.stmt) continue;
      edits.push({ a: o.stmt.rhsStart, b: o.stmt.rhsEnd, t: emitRHS(st, indent) });
      changed++;
      continue;
    }
    const t = o.table;
    if (!t) continue;
    let did = false;
    const fresh = [];
    for (const slot of SLOTS.map(x => x.k)) {
      const fe = o.fields && o.fields[slot];
      if (fe) {
        const cur = st.gear[slot];
        if (!cur) {
          edits.push(removalEdit(s, { keyStart: fe.start, sepEnd: fe.end }));
          did = true;
        } else {
          const em = emitItem(cur);
          if (em !== fe.raw) {
            edits.push({ a: fe.rhsStart, b: fe.rhsEnd, t: em });
            did = true;
          }
        }
        continue;
      }
      const e = t.entries[slot];
      const cur = st.gear[slot];
      if (e) {
        if (!cur) {
          edits.push(removalEdit(s, e));
          did = true;
        } else {
          const em = emitItem(cur);
          if (em !== e.raw) {
            edits.push({ a: e.valStart, b: e.valEnd, t: em });
            did = true;
          }
        }
      } else if (cur) fresh.push(slot);
    }
    if (fresh.length) {
      did = true;
      const eq = isLac() || /\s=\s/.test(s.slice(t.open, t.close)) ? ' = ' : '=';
      if (t.n === 0) {
        edits.push({
          a: t.open,
          b: t.close + 1,
          t: emitTable(
            Object.fromEntries(fresh.map(f => [f, st.gear[f]])),
            o.inRoot ? (ctx.root ? ctx.root.indent : '    ') : indent
          )
        });
      } else {
        const ind = t.firstIndent || indent + '    ';
        const sameLine = s.slice(t.open, t.close).indexOf('\n') < 0;
        const txt = sameLine
          ? fresh.map(f => slotKey(f) + eq + emitItem(st.gear[f]) + ',').join('')
          : fresh.map(f => '\n' + ind + slotKey(f) + eq + emitItem(st.gear[f]) + ',').join('');
        edits.push({ a: t.open + 1, b: t.open + 1, t: txt });
      }
    }
    if (did) changed++;
  }
  // new sets
  if (newKeys.length) {
    const lacRoot = ctx.root && isLac();
    if (lacRoot) {
      const plain = newKeys.filter(k => {
        const st = S.sets.get(k);
        return !(st.base || (st.extras || []).length);
      });
      const comb = newKeys.filter(k => {
        const st = S.sets.get(k);
        return st.base || (st.extras || []).length;
      });
      const ind = ctx.root.indent || '    ';
      if (plain.length) {
        const rt = ctx.root.t;
        const txt = plain
          .map(k => {
            const st = S.sets.get(k);
            const nm = st.path.length === 1 ? st.path[0] : lacName(st.path);
            return '\n' + ind + '[' + luaStr(nm, "'") + '] = ' + emitTable(st.gear, ind) + ',';
          })
          .join('');
        if (rt.n && !rt.lastSep) edits.push({ a: rt.lastValEnd, b: rt.lastValEnd, t: ',' + txt });
        else edits.push({ a: rt.n ? rt.lastEnd : rt.open + 1, b: rt.n ? rt.lastEnd : rt.open + 1, t: txt });
      }
      if (comb.length) {
        const rt = ctx.root.t;
        let at = rt.close + 1;
        if (s[at] === ';') at++;
        const txt = comb
          .map(k => {
            const st = S.sets.get(k);
            const nm = st.path.length === 1 ? st.path[0] : lacName(st.path);
            return '\n' + ctx.root.rootTxt + '[' + luaStr(nm, "'") + '] = ' + emitRHS(st, '');
          })
          .join('');
        edits.push({ a: at, b: at, t: txt });
      }
    } else {
      const existing = new Set(ctx.order);
      const indent = ctx.stmtEnd >= 0 ? ctx.stmtIndent : '    ';
      let at = ctx.stmtEnd;
      if (at < 0) {
        const m = /function\s+(init_gear_sets|get_sets)\s*\(\s*\)/.exec(s);
        at = m ? m.index + m[0].length : s.length;
      }
      const txt =
        '\n' +
        emitStatements(newKeys, indent, existing)
          .replace(/^\n/, '')
          .replace(/^(\s*)-- (.*)$/m, '$1-- $2 (added by Swapsmith)');
      edits.push({ a: at, b: at, t: '\n' + txt });
    }
  }
  for (const rm of S.removed) {
    const o = rm.origin;
    let span = null;
    if (o.stmt && o.stmt.end) span = [o.stmt.start, o.stmt.end];
    else if (o.entry) span = [o.entry.keyStart, o.entry.sepEnd];
    if (!span) continue;
    let [x, y] = span;
    const ls = s.lastIndexOf('\n', x - 1) + 1;
    let le = s.indexOf('\n', y);
    if (le < 0) le = s.length;
    if (!s.slice(ls, x).trim() && (!s.slice(y, le).trim() || /^\s*[;,]?\s*(--.*)?$/.test(s.slice(y, le)))) {
      x = ls;
      y = Math.min(s.length, le + 1);
    }
    edits.push({ a: x, b: y, t: '' });
    changed++;
  }
  edits.sort((x, y) => y.a - x.a || y.b - x.b);
  let out = s;
  let lastA = Infinity;
  for (const e of edits) {
    if (e.b > lastA) continue;
    out = out.slice(0, e.a) + e.t + out.slice(e.b);
    lastA = e.a;
  }
  return { text: out, changed, added: newKeys.length };
}
function removalEdit(s, e) {
  const ls = s.lastIndexOf('\n', e.keyStart - 1) + 1;
  let le = s.indexOf('\n', e.sepEnd);
  if (le < 0) le = s.length;
  const pre = s.slice(ls, e.keyStart),
    post = s.slice(e.sepEnd, le);
  if (!pre.trim() && (!post.trim() || /^\s*--/.test(post))) return { a: ls, b: Math.min(s.length, le + 1), t: '' };
  let b = e.sepEnd;
  while (s[b] === ' ' || s[b] === '\t') b++;
  return { a: e.keyStart, b, t: '' };
}
function exportFile() {
  if (isSharedFile()) return { text: sharedFileLua(), changed: 0, added: S.order.length, generated: true };
  if (S.source) {
    const r = exportImported();
    r.text = withRules(r.text);
    return r;
  }
  const text = S.format === 'mote' ? genMote() : S.format === 'gs' ? genGS() : genLAC();
  return { text: withRules(text), changed: 0, added: S.order.length, generated: true };
}
// GearSwap loads <Name>_<JOB>.lua first, then <JOB>.lua; one character only needs the short name
const GSNAME_KEY = 'swapsmith.gsnames';
const gsNames = () => {
  try {
    return localStorage.getItem(GSNAME_KEY) === 'name' ? 'name' : 'job';
  } catch (e) {
    return 'job';
  }
};
function fileName() {
  if (isSharedFile()) return sharedFileName();
  // the standard names follow your choice; a name of your own (like WHM_gear.lua) is kept
  if (!isLac() && (!S.source || !S.source.name || /^([A-Za-z]+_)?[A-Za-z]{3}\.lua$/i.test(S.source.name)))
    return (gsNames() === 'name' && S.charName ? charNameOf() + '_' : '') + S.job + '.lua';
  // a plain JOB.lua takes your character's name for GearSwap, which looks for Name_JOB.lua
  if (S.source && S.source.name && !(S.charName && !isLac() && /^[A-Za-z]{3}\.lua$/i.test(S.source.name)))
    return S.source.name.replace(/\.zip$/, '');
  if (isLac()) return S.job + '.lua';
  return (S.charName ? charNameOf() + '_' : '') + S.job + '.lua';
}

// ---------- grouping ----------
const GROUP_ORDER = [
  'Any-job sets',
  'Weapon sets',
  'Precast',
  'Midcast',
  'Weapon skills',
  'Abilities & buffs',
  'Dances',
  'Rolls & Quick Draw',
  'Ranged',
  'Pet',
  'Idle',
  'Engaged',
  'Defense & utility',
  'Other'
];
// Dancer's moves, in the order they sit in the list: Waltz, Samba, Jig, Step, Flourishes, then other dances
const DANCE_FAMILIES = [
  /\/(waltz|[a-z ]*waltz( ii| iii| iv| v)?|divine waltz( ii)?)\//,
  /\/([a-z ]*samba( ii| iii)?)\//,
  /\/([a-z ]*jig( ii)?)\//,
  /\/([a-z ]*step|presto)\//,
  /\/(flourish\d?|[a-z ]*flourish)\//,
  /\/(saber dance|fan dance|no foot rise|contradance|trance|grand pas)\//
];
function danceFamily(J) {
  for (let i = 0; i < DANCE_FAMILIES.length; i++) if (DANCE_FAMILIES[i].test(J)) return i;
  return null;
}
function groupOf(path) {
  const J = '/' + pathTokens(path).join('/') + '/';
  if (isWeaponSetPath(path)) return 'Weapon sets';
  if (isSharedPath(path)) return 'Any-job sets';
  if (/\/ws\//.test(J) && !/\/pet\//.test(J)) return 'Weapon skills';
  if (danceFamily(J) != null) return 'Dances';
  if (
    /\/(corsairroll|corsairshot|luzafring|folddoublebust|phantom roll|quick draw|double-up|fold|snake eye|wild card|cutting cards|crooked cards)\//.test(
      J
    ) ||
    /\/[a-z' ]+ roll\//.test(J) ||
    /\/(fire|ice|wind|earth|thunder|water|light|dark) shot\//.test(J)
  )
    return 'Rolls & Quick Draw';
  if (/^\/(precast\/ja|ja|buff)\//.test(J)) return 'Abilities & buffs';
  if (/^\/(precast\/ra|preshot|midcast\/ra|midshot)\//.test(J)) return 'Ranged';
  if (/\/(pet|avatar|spirit|perp|luopan)\//.test(J) || /\/(precast\/bloodpact)/.test(J)) return 'Pet';
  if (/^\/precast\//.test(J)) return 'Precast';
  if (/^\/midcast\//.test(J) || /^\/(magic_burst|mb)\//.test(J)) return 'Midcast';
  if (/^\/(idle|resting|kiting|latent_refresh|town)\//.test(J)) return 'Idle';
  if (/^\/(engaged|tp)\//.test(J)) return 'Engaged';
  if (/^\/(defense|dt|mdt|pdt|enmity|reraise|treasurehunter|th)\//.test(J)) return 'Defense & utility';
  return 'Other';
}
function setLabel(path) {
  let p = path.slice();
  if (p.length === 1 && isLac()) p = p[0].split('_');
  if (/^(precast|midcast)$/i.test(p[0]) && p.length > 1) p = p.slice(1);
  if (/^(WS|JA)$/i.test(p[0]) && p.length > 1) p = p.slice(1);
  if (/^(FC|precast)$/i.test(p[0]) && p.length === 1) return 'Fast Cast';
  if (/^midcast$/i.test(p[0]) && p.length === 1) return 'Fast recast';
  return p.length ? p.join(' › ') : 'Default';
}
const luaPathLabel = path =>
  isLac() ? (path.length === 1 ? `sets['${path[0]}']` : `sets['${lacName(path)}']`) : pathExpr(path);

// ---------- UI helpers ----------
const $ = (sel, el) => (el || document).querySelector(sel);
const esc = s =>
  String(s == null ? '' : s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
let toastT = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.hidden = true), 2600);
}

function wearIssue(item, slotK) {
  if (!item || item.special || item.expr) return null;
  const it = findItem(item.name);
  if (!it) return { kind: 'unknown', text: 'Not in item list' };
  if (!((it.s >> SLOT[slotK].b) & 1)) return { kind: 'bad', text: 'Wrong slot' };
  if (!((it.j >> jobId(S.job)) & 1)) return { kind: 'bad', text: S.job + ' can’t equip' };
  if (it.l > S.level) return { kind: 'bad', text: 'Needs Lv ' + it.l };
  if (!raceOk(it)) return { kind: 'bad', text: 'Not for ' + RACES.find(r => r[0] === +S.race)[1] };
  return null;
}
// some earrings (and rings) only give part of their stats in one ear: Left ear / Right ear in the description
const sideOf = it => {
  const l = it && (it.lt || []).find(x => x[0] === 97);
  return l ? (l[1] === 2 ? 'R' : 'L') : null;
};
function sideIssue(res, slotK) {
  if (!/^(ear|ring)[12]$/.test(slotK) || !res[slotK] || res[slotK].special) return null;
  const it = findItem(res[slotK].name),
    side = sideOf(it);
  if (!side) return null;
  const here = slotK.endsWith('1') ? 'L' : 'R';
  if (side === here) return null;
  const word = slotK.startsWith('ear') ? 'Ear' : 'Ring';
  return { kind: 'unknown', text: `Bonus only in ${side}. ${word}`, swap: true };
}
// the item's own stats in its slot box: DMG/Delay, then what this set ranks for (biggest weight first), then the rest
function slotStats(it, prof, slotK) {
  const st = effStats(it, prof, slotK),
    out = [];
  if (st.dmg) out.push([`DMG ${st.dmg}${st.delay ? ' · Delay ' + st.delay : ''}`, 'w']);
  const keys = Object.keys(st).filter(k => k !== 'dmg' && k !== 'delay' && k !== 'def' && st[k] && !/^_/.test(k));
  const wt = k => Math.abs(wOf(prof, k));
  keys.sort((a, b) => wt(b) - wt(a) || (STATL[a] ? 0 : 1) - (STATL[b] ? 0 : 1));
  for (const k of keys)
    out.push([statVal(k, Math.round(st[k] * 10) / 10), wt(k) ? (wOf(prof, k) > 0 === st[k] > 0 ? 'w' : 'bad') : '']);
  if (st.def) out.push([`DEF ${st.def}`, wt('def') ? 'w' : '']);
  const q = (it.q || [])
    .filter(x => !keys.some(k => statLabel(k).toLowerCase() === x))
    .slice(0, 3)
    .map(x => [`“${x.replace(/\b\w/g, c => c.toUpperCase())}”`, '']);
  const all = out.concat(q);
  if (!all.length) return '';
  const max = 7,
    shown = all.slice(0, max);
  return `<span class="slot-st">${shown.map(([t, c]) => `<span${c ? ` class="${c}"` : ''}>${esc(t)}</span>`).join('')}${all.length > max ? `<span class="muted">+${all.length - max}</span>` : ''}</span>`;
}
function rareIssue(res, slotK) {
  const pt = PARTNER[slotK];
  if (!pt || !res[slotK] || !res[pt]) return null;
  const a = findItem(res[slotK].name),
    b = findItem(res[pt].name);
  return clash(a, b) ? { kind: 'bad', text: 'Rare: you can only own one' } : null;
}
function setIssues(set) {
  let n = 0;
  const res = resolveGear(set);
  for (const k in set.gear)
    if (set.gear[k]) {
      const w =
        wearIssue(set.gear[k], k) ||
        rareIssue(res, k) ||
        (k === 'sub' && res.main && subProblem(findItem(set.gear[k].name), findItem(res.main.name)));
      if (w && (w === true || typeof w === 'string' || w.kind === 'bad')) n++;
    }
  return n;
}

// ---------- render: tree ----------
let treeFilter = '';
let treeDelArm = null,
  treeDelT = null,
  selMode = false;
const selKeys = new Set();
function updateSelBar() {
  const bar = $('#selBar');
  if (!bar) return;
  bar.hidden = !selMode;
  const b = $('#selDelete');
  if (!b.dataset.armed) b.textContent = selKeys.size ? `Delete ${selKeys.size} selected` : 'Select sets to delete';
  b.disabled = !selKeys.size;
  const m = $('#selMode');
  if (m) m.setAttribute('aria-pressed', String(selMode));
  const sa = $('#selAll');
  if (sa) sa.textContent = S.order.length && S.order.every(k => selKeys.has(k)) ? 'Select none' : 'Select all';
}
const collapsed = new Set(); // collapsed groups
const closedNodes = new Set(); // collapsed branches (set keys)
let showSugg = true;
try {
  const t = JSON.parse(localStorage.getItem('swapsmith.tree') || '{}');
  (t.g || []).forEach(x => collapsed.add(x));
  (t.n || []).forEach(x => closedNodes.add(x));
  if (t.s === false) showSugg = false;
  if (t.h) hideUnusable = true;
} catch (e) {}
function saveTree() {
  try {
    localStorage.setItem(
      'swapsmith.tree',
      JSON.stringify({ g: [...collapsed], n: [...closedNodes], s: showSugg, h: hideUnusable })
    );
  } catch (e) {}
}
// tree parent: the set it inherits from (same group), else the nearest existing set up its path (same group)
function treeParent(k, inGroup) {
  const st = S.sets.get(k);
  if (st.base && st.base !== k && inGroup.has(st.base)) return { k: st.base, inh: true };
  for (let i = st.path.length - 1; i >= 1; i--) {
    const pk = pkey(st.path.slice(0, i));
    if (pk !== k && inGroup.has(pk)) return { k: pk, inh: false };
  }
  return null;
}
function revealInTree(k) {
  const st = S.sets.get(k);
  if (!st) return;
  collapsed.delete(groupOf(st.path));
  let cur = k,
    guard = 0;
  const inGroup = new Set(S.order.filter(x => groupOf(S.sets.get(x).path) === groupOf(st.path)));
  while (guard++ < 50) {
    const p = treeParent(cur, inGroup);
    if (!p) break;
    closedNodes.delete(p.k);
    cur = p.k;
  }
  saveTree();
}
// ---------- can this job/sub/level use the ability or spell a set is for? ----------
// ability levels come from LandSandBoat (meta.ja: [name, type, jobId, level]); spell levels from Windower (meta.spells[3])
const USE_REP = {
  waltz: 'Curing Waltz',
  step: 'Quickstep',
  samba: 'Drain Samba',
  jig: 'Spectral Jig',
  flourish1: 'Violent Flourish',
  flourish2: 'Reverse Flourish',
  flourish3: 'Climactic Flourish',
  utsusemi: 'Utsusemi: Ichi',
  corsairroll: 'Phantom Roll',
  corsairshot: 'Quick Draw',
  bloodpactward: 'Blood Pact: Ward',
  bloodpactrage: 'Blood Pact: Rage'
};
let USE_IDX = null;
function useIndex() {
  if (USE_IDX) return USE_IDX;
  USE_IDX = { ja: new Map(), sp: new Map() };
  for (const j of META.ja || [])
    if (j[2]) USE_IDX.ja.set(String(j[0]).toLowerCase(), { name: j[0], job: j[2], lv: j[3], main: !!j[4] });
  for (const s of META.spells || []) USE_IDX.sp.set(String(s[0]).toLowerCase(), { name: s[0], lv: s[3] || {} });
  return USE_IDX;
}
const SUB_ORDER = [
  'WAR',
  'NIN',
  'DNC',
  'WHM',
  'RDM',
  'BLM',
  'SCH',
  'SAM',
  'THF',
  'DRK',
  'RUN',
  'PLD',
  'MNK',
  'BST',
  'RNG',
  'COR',
  'DRG',
  'SMN',
  'BLU',
  'PUP',
  'BRD',
  'GEO'
];
// {ok, tag, why} for the thing a set is for, or null when the set isn't tied to one (idle, WS, skill groups…)
function setUse(path) {
  if (!META.ja || !META.ja.length) return null;
  const toks = pathTokens(path);
  if (toks.includes('ws') || toks.includes('pet') || toks.includes('buff')) return null;
  // blue magic families: usable once BLU can set one of their spells
  const bc = String(path.join(' ')).includes('Blue Magic')
    ? path.map(x => String(x).replace(/^.*_/, '')).find(x => BLU_MAP[x])
    : null;
  if (bc) {
    if (!isBlu()) return { ok: false, tag: 'BLU', why: 'Blue magic needs BLU' };
    const k = bluKnown(bc);
    if (k.length) return { ok: true };
    const lvs = BLU_MAP[bc].map(bluLevel).filter(l => l != null);
    const m = lvs.length ? Math.min(...lvs) : null;
    return {
      ok: false,
      tag: m ? 'Lv ' + (S.job === 'BLU' ? m : m * 2) : 'BLU',
      why: m ? `The first ${bc} spell is learnable at BLU level ${m}` : 'No spell in this family'
    };
  }
  const ix = useIndex(),
    lv = S.level,
    sl = S.sub ? subCap(lv) : 0;
  for (let i = toks.length - 1; i >= 0; i--) {
    const t = toks[i];
    if (MODE_WORDS.has(t)) continue;
    const rep = USE_REP[t] ? USE_REP[t].toLowerCase() : null;
    const a = ix.ja.get(rep || t);
    if (a) {
      const J = JOBS[a.job - 1];
      if (!J) return null;
      if (J === S.job)
        return lv >= a.lv
          ? { ok: true }
          : { ok: false, tag: 'Lv ' + a.lv, why: `${a.name}: ${J} learns it at level ${a.lv}` };
      if (a.main)
        return {
          ok: false,
          tag: J + ' main',
          why: `${a.name} only works with ${J} as your main job (one-hour, merit and job-specific abilities don’t carry over to a support job)`
        };
      if (J === S.sub)
        return sl >= a.lv
          ? { ok: true }
          : {
              ok: false,
              tag: `/${J} Lv ${a.lv}`,
              why: `${a.name}: your support ${J} needs level ${a.lv} (main level ${a.lv * 2})`
            };
      return {
        ok: false,
        tag: '/' + J,
        why: `${a.name} is a ${J} ability${lv >= a.lv * 2 ? `; it works with /${J}` : ` (as a support job from main level ${a.lv * 2})`}`
      };
    }
    const s = ix.sp.get(rep || t);
    if (s) {
      const m = s.lv[jobId(S.job)],
        b = S.sub ? subSpLv({ 0: s.name, 3: s.lv }, S.sub) : null;
      if (mainSpOk(m, S.job, lv) || (b != null && b <= sl)) return { ok: true };
      if (m != null)
        return {
          ok: false,
          tag: lvTag(m),
          why:
            m > 99
              ? `${s.name}: ${S.job} gets it with ${m} job points spent (set job points in “Set all job levels…”)`
              : `${s.name}: ${S.job} learns it at level ${m}`
        };
      if (b != null)
        return { ok: false, tag: `/${S.sub} Lv ${b}`, why: `${s.name}: your support ${S.sub} needs level ${b}` };
      const who =
        SUB_ORDER.find(j => s.lv[jobId(j)] != null && s.lv[jobId(j)] * 2 <= Math.max(lv, 2)) ||
        SUB_ORDER.find(j => s.lv[jobId(j)] != null);
      return who ? { ok: false, tag: '/' + who, why: `${s.name} needs ${who} as main or support job` } : null;
    }
  }
  return null;
}
const useIdxJA = ix => ix.ja.values();
// ability sets worth suggesting for the support job
function subSuggestions() {
  const sub = S.sub;
  if (!sub) return [];
  const d = JOBDATA[sub] || { ja: [] },
    out = [];
  d.ja.forEach(j => out.push(['precast', 'JA', j]));
  if (sub === 'DNC')
    out.push(
      ['precast', 'Waltz'],
      ['precast', 'Step'],
      ['precast', 'Samba'],
      ['precast', 'Jig'],
      ['precast', 'Flourish1', 'Violent Flourish']
    );
  if (sub === 'NIN') out.push(['precast', 'FC', 'Utsusemi'], ['midcast', 'Utsusemi']);
  if (sub === 'WHM' || sub === 'RDM' || sub === 'SCH') out.push(['precast', 'FC', 'Cure'], ['midcast', 'Cure']);
  return out.filter(p => {
    const u = setUse(p);
    return !u || u.ok;
  });
}
let hideUnusable = false;
function renderTree() {
  const el = $('#tree');
  const existing = new Set(S.order);
  const sugg = showSugg
    ? suggestedPaths(S.job, S.modes && { Offense: S.modes.Offense, Idle: S.modes.Idle, Hybrid: S.modes.Hybrid })
        .concat(subSuggestions())
        .map(p => (isLac() ? [lacName(p)] : p))
        .filter(p => !existing.has(pkey(p)))
        .filter(p => {
          const u = hideUnusable && setUse(p);
          return !u || u.ok;
        })
    : [];
  const seenS = new Set();
  const suggU = sugg.filter(p => {
    const k = pkey(p);
    if (seenS.has(k)) return false;
    seenS.add(k);
    return true;
  });
  const f = treeFilter.toLowerCase();
  const match = p => !f || luaPathLabel(p).toLowerCase().includes(f) || setLabel(p).toLowerCase().includes(f);
  const groups = {},
    sgroups = {};
  const unusable = k => {
    const u = setUse(S.sets.get(k).path);
    return u && !u.ok;
  };
  let hiddenN = 0;
  S.order.forEach(k => {
    if (hideUnusable && k !== S.current && unusable(k)) {
      hiddenN++;
      return;
    }
    const st = S.sets.get(k);
    (groups[groupOf(st.path)] = groups[groupOf(st.path)] || []).push(k);
  });
  suggU.forEach(p => {
    if (!match(p)) return;
    const g = groupOf(p);
    (sgroups[g] = sgroups[g] || []).push(p);
  });
  const row = (k, depth, hasKids, inh, extBase) => {
    const st = S.sets.get(k);
    const n = Object.values(resolveGear(st)).length;
    const iss = setIssues(st);
    const open = !closedNodes.has(k);
    const tog = hasKids
      ? `<span class="tw" data-node="${esc(k)}" role="button" tabindex="0" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(setLabel(st.path))}" aria-expanded="${open}">${open ? '▾' : '▸'}</span>`
      : '<span class="tw sp"></span>';
    const hint =
      extBase && S.sets.has(extBase)
        ? `<span class="tr-from" title="Inherits from ${esc(luaPathLabel(S.sets.get(extBase).path))}">⤷ ${esc(setLabel(S.sets.get(extBase).path))}</span>`
        : '';
    const armed = treeDelArm === k;
    const pick = selMode
      ? `<input type="checkbox" class="tr-sel" data-sel="${esc(k)}"${selKeys.has(k) ? ' checked' : ''} aria-label="Select ${esc(setLabel(st.path))}">`
      : '';
    const del = selMode
      ? ''
      : `<button class="tr-x${armed ? ' armed' : ''}" data-del="${esc(k)}" title="Delete this set" aria-label="Delete ${esc(setLabel(st.path))}">${armed ? 'Delete?' : '×'}</button>`;
    const use = setUse(st.path);
    const need =
      use && !use.ok
        ? `<span class="tr-need" title="${esc(use.why)}. The set stays in your file; it just won’t be used until then.">${esc(use.tag)}</span>`
        : '';
    return `<li><div class="trw" style="--d:${depth}">${tog}${pick}<button class="tr${S.current === k ? ' on' : ''}${need ? ' unusable' : ''}" data-set="${esc(k)}" draggable="${selMode ? 'false' : 'true'}">${inh ? '<span class="inh-i" title="Inherits from the set above">⤷</span>' : ''}<span class="tr-l" title="${esc(nameOf(st.path) + ' · ' + luaPathLabel(st.path))}">${esc((depth > 0 ? nameOf(st.path).replace(/^(Weapon skill|Fast Cast|Not fighting|Fighting|Ranged attack|Defense|Pet or avatar move): /, '') : nameOf(st.path)).replace(/^Blue Magic \u203a (?=[A-Z][A-Za-z]+$)/, depth > 0 ? '' : '\u21b3 '))}${hint}</span>${need}${iss ? `<span class="dot bad" title="${iss} item(s) not wearable">${iss}</span>` : ''}<span class="tr-c">${n}/16</span></button>${del}</div></li>`;
  };
  let html = '';
  for (const g of GROUP_ORDER) {
    const keys = groups[g] || [],
      sg = sgroups[g] || [];
    const shownKeys = f ? keys.filter(k => match(S.sets.get(k).path)) : keys;
    if (!shownKeys.length) continue;
    const isC = collapsed.has(g) && !f;
    html += `<div class="tg"><button class="tg-h" data-group="${esc(g)}" aria-expanded="${!isC}"><span class="chev">${isC ? '▸' : '▾'}</span>${esc(G() ? G_GROUP[g] || g : g)}<span class="tg-n">${keys.length}</span></button>`;
    if (!isC) {
      html += '<ul>';
      if (f) shownKeys.forEach(k => (html += row(k, 0, false, false, S.sets.get(k).base)));
      else {
        const inGroup = new Set(keys);
        const kids = {};
        const roots = [];
        keys.forEach(k => {
          const p = treeParent(k, inGroup);
          if (p) (kids[p.k] = kids[p.k] || []).push([k, p.inh]);
          else roots.push(k);
        });
        const seen = new Set();
        const walk = (k, d, inh) => {
          if (seen.has(k)) return;
          seen.add(k);
          const ch = kids[k] || [];
          const b = S.sets.get(k).base;
          html += row(k, d, ch.length > 0, inh, d === 0 && b && !inGroup.has(b) ? b : null);
          if (ch.length && !closedNodes.has(k)) ch.forEach(([c, ci]) => walk(c, d + 1, ci));
          else ch.forEach(([c]) => markSeen(c));
        };
        const markSeen = k => {
          if (seen.has(k)) return;
          seen.add(k);
          (kids[k] || []).forEach(([c]) => markSeen(c));
        };
        if (g === 'Dances')
          roots.sort(
            (a, b) =>
              danceFamily('/' + pathTokens(S.sets.get(a).path).join('/') + '/') -
                danceFamily('/' + pathTokens(S.sets.get(b).path).join('/') + '/') ||
              S.order.indexOf(a) - S.order.indexOf(b)
          );
        roots.forEach(k => walk(k, 0, false));
        keys.forEach(k => {
          if (!seen.has(k)) walk(k, 0, false);
        }); // safety for loops
      }
      html += '</ul>';
    }
    html += '</div>';
  }
  const unN = hideUnusable ? hiddenN : S.order.filter(unusable).length;
  if (unN)
    html =
      `<p class="use-note">${hideUnusable ? `${unN} set${unN === 1 ? '' : 's'} hidden: ${S.job}${S.sub ? '/' + S.sub : ''} Lv ${S.level} can’t use ${unN === 1 ? 'it' : 'them'} yet. They stay in your file.` : `${unN} set${unN === 1 ? ' is' : 's are'} for abilities or spells ${S.job}${S.sub ? '/' + S.sub : ''} Lv ${S.level} can’t use (marked with the job or level ${unN === 1 ? 'it needs' : 'they need'}).`} <button class="lnk" id="useT">${hideUnusable ? 'Show them' : 'Hide them'}</button></p>` +
      html;
  if (!html)
    html = S.order.length
      ? '<p class="empty">No sets match.</p>'
      : '<p class="empty">Your file has no sets yet. Add one from the suggestions below or the Add box.</p>';
  // suggestions live in their own section so they never look like sets in the file
  const sgN = Object.values(sgroups).reduce((n, x) => n + x.length, 0);
  if (sgN) {
    const sc = collapsed.has('__sugg') && !f;
    html += `<div class="tg sugg-sec"><button class="tg-h" data-group="__sugg" aria-expanded="${!sc}"><span class="chev">${sc ? '▸' : '▾'}</span>${G() ? 'More sets you can add' : 'Suggested for ' + esc(S.job) + ' · not in your file'}<span class="tg-n">${sgN}</span></button>`;
    if (!sc) {
      html += '<p class="sugg-note">Click one to add it to your file.</p>';
      for (const g of GROUP_ORDER) {
        const sg = sgroups[g];
        if (!sg) continue;
        html +=
          `<div class="sg-h">${esc(G() ? G_GROUP[g] || g : g)}</div><ul>` +
          sg
            .map(p => [p, setUse(p)])
            .sort((x, y) => (x[1] && !x[1].ok ? 1 : 0) - (y[1] && !y[1].ok ? 1 : 0))
            .map(
              ([p, u]) =>
                `<li><div class="trw" style="--d:0"><span class="tw sp"></span><button class="tr sugg${u && !u.ok ? ' unusable' : ''}" data-add="${esc(pkey(p))}" title="Add ${esc(luaPathLabel(p))} to your file${u && !u.ok ? '. ' + esc(u.why) : ''}"><span class="plus">+</span><span class="tr-l">${esc(nameOf(p))}</span>${u && !u.ok ? `<span class="tr-need">${esc(u.tag)}</span>` : ''}</button></div></li>`
            )
            .join('') +
          '</ul>';
      }
    }
    html += '</div>';
  }
  el.innerHTML = html;
  $('#suggT').setAttribute('aria-pressed', String(showSugg));
}

// ---------- render: editor ----------
// ---------- TP per hit (formulas from LandSandBoat scripts/combat/basic/tp.lua, matching BG-Wiki "Tactical Points") ----------
// job traits from LandSandBoat sql/traits.sql: [job, level, value]
const TRAIT_STP = [
  ['SAM', 10, 10],
  ['SAM', 30, 15],
  ['SAM', 50, 20],
  ['SAM', 70, 25],
  ['SAM', 90, 30]
];
const TRAIT_DW = [
  ['NIN', 10, 10],
  ['NIN', 25, 15],
  ['NIN', 45, 25],
  ['NIN', 65, 30],
  ['NIN', 85, 35],
  ['DNC', 20, 10],
  ['DNC', 40, 15],
  ['DNC', 60, 25],
  ['DNC', 80, 30],
  ['THF', 83, 10],
  ['THF', 90, 15],
  ['THF', 98, 25]
];
const TRAIT_MA = [
  ['MNK', 1, 80],
  ['MNK', 16, 100],
  ['MNK', 31, 120],
  ['MNK', 46, 140],
  ['MNK', 61, 160],
  ['MNK', 75, 180],
  ['MNK', 82, 200],
  ['PUP', 25, 80],
  ['PUP', 50, 100],
  ['PUP', 75, 120],
  ['PUP', 87, 140],
  ['PUP', 97, 160]
];
// best tier from main job, else sub job at half level (whichever is higher)
function traitVal(table, job = S.job, sub = S.sub, lv = S.level) {
  let best = 0,
    from = '';
  const sl = subCap(lv, job);
  for (const [j, l, v] of table) {
    if (j === job && lv >= l && v > best) {
      best = v;
      from = j;
    }
    if (sub && j === sub && sl >= l && v > best) {
      best = v;
      from = '/' + j;
    }
  }
  return { v: best, from };
}
// base TP for one hit at a given (modified) delay. retail = the player formula since 2013; classic = the original formula (still used for monsters)
function baseTP(delay, formula) {
  let t;
  if (formula === 'classic') {
    if (delay > 530) t = 145 + ((delay - 530) * 35) / 470;
    else if (delay > 480) t = 130 + ((delay - 480) * 15) / 50;
    else if (delay > 450) t = 115 + ((delay - 450) * 15) / 30;
    else if (delay > 180) t = 50 + ((delay - 180) * 65) / 270;
    else t = 50 + ((delay - 180) * 15) / 180;
  } else {
    if (delay > 900) t = 173 + ((delay - 900) * 28) / 360;
    else if (delay > 720) t = 161 + ((delay - 720) * 24) / 360;
    else if (delay > 630) t = 154 + ((delay - 630) * 28) / 360;
    else if (delay > 540) t = 149 + ((delay - 540) * 20) / 360;
    else if (delay > 180) t = 61 + ((delay - 180) * 88) / 360;
    else t = 61 + ((delay - 180) * 63) / 360;
  }
  return Math.floor(t);
}
const tpPerHit = (base, stp) => Math.floor(base * (1 + stp / 100));
// Store TP you could lose and still keep the same hit count
function stpSlack(base, stp, hits) {
  let s2 = stp;
  while (s2 > -100 && Math.ceil(1000 / Math.max(1, tpPerHit(base, s2 - 1))) === hits) s2--;
  return stp - s2;
}
// smallest extra Store TP that takes one hit off the count (null if out of reach)
function stpForFewer(base, stp, hits) {
  if (hits <= 1) return null;
  const need = Math.ceil(1000 / (hits - 1));
  for (let s = stp + 1; s <= stp + 150; s++) if (tpPerHit(base, s) >= need) return s - stp;
  return null;
}
const TP_DEF = { f: 'retail', stp: 0, dw: 0, md: '', rd: '' };
function tpOpts() {
  return Object.assign({}, TP_DEF, UI.tp || {});
}
function tpKindOf(st) {
  const p = st.path.join('.');
  const ranged =
    /(^|\.|_)(RA|Ranged|Preshot|Midshot|Shoot|Snapshot)(\.|_|$)/i.test(p) || /midcast\.RA|precast\.RA/i.test(p);
  const melee = /engaged|melee|^TP(\.|$)|Tp$/i.test(p);
  return { ranged, melee };
}
// weapons for the math: this set's own, else the first set in the file that names one
function tpWeapons(st, res) {
  const pick = (r, ks) =>
    ks.every(k => !r[k])
      ? null
      : Object.fromEntries(ks.map(k => [k, r[k] && !r[k].special ? findItem(r[k].name) : null]));
  const own = { melee: pick(res, ['main', 'sub']), ranged: pick(res, ['range', 'ammo']), from: {} };
  const order = S.order.slice().sort((a, b) => (/idle|engaged/i.test(b) ? 1 : 0) - (/idle|engaged/i.test(a) ? 1 : 0));
  for (const kind of ['melee', 'ranged']) {
    if (own[kind] && Object.values(own[kind]).some(Boolean)) continue;
    for (const k of order) {
      if (k === S.current) continue;
      const r = resolveGear(S.sets.get(k));
      const w = pick(r, kind === 'melee' ? ['main', 'sub'] : ['range', 'ammo']);
      if (
        w &&
        Object.values(w).some(Boolean) &&
        (kind === 'ranged' ? (w.range && w.range.st.delay) || (w.ammo && w.ammo.st.delay) : w.main && w.main.st.delay)
      ) {
        own[kind] = w;
        own.from[kind] = k;
        break;
      }
    }
  }
  return own;
}
function tpCalc(st, prof, res) {
  const o = tpOpts();
  let gearStp = 0;
  const stpParts = [];
  for (const sl of SLOTS) {
    const g = res[sl.k];
    if (!g || g.special) continue;
    const it = findItem(g.name);
    if (!it) continue;
    const v = effStats(it, prof, sl.k).stp || 0;
    if (v) {
      gearStp += v;
      stpParts.push([it.n, v]);
    }
  }
  gearStp = Math.round(gearStp);
  const tr = traitVal(TRAIT_STP);
  const stp = gearStp + tr.v + (+o.stp || 0);
  const W = tpWeapons(st, res);
  let melee = null,
    ranged = null;
  const m = W.melee && W.melee.main,
    s = W.melee && W.melee.sub;
  const mdOver = parseInt(o.md, 10);
  if ((m && m.st.delay) || mdOver > 0 || ['MNK', 'PUP'].includes(S.job)) {
    const h2h = m ? m.sk === 1 : !(mdOver > 0);
    const subW = s && s.st.delay && s.sk && !s.shield && !RANGED_SKILLS.has(s.sk) ? s : null;
    let delay,
      note,
      perRound = 1;
    if (h2h) {
      const ma = traitVal(TRAIT_MA),
        maGear = Math.round(
          Object.values(res).reduce((a, g) => {
            const it = g && !g.special && findItem(g.name);
            return a + (it && typeof it.st.ma === 'number' ? it.st.ma : 0);
          }, 0)
        );
      const raw = mdOver > 0 ? mdOver : m ? m.st.delay : 480;
      delay = Math.floor(Math.max((raw - ma.v - maGear) / 2, 48));
      perRound = 2;
      note = `Hand-to-hand: (${raw}${ma.v ? ` − ${ma.v} Martial Arts (${ma.from})` : ''}${maGear ? ` − ${maGear} gear` : ''}) ÷ 2 per fist`;
    } else if (subW) {
      const tdw = traitVal(TRAIT_DW),
        gdw = Math.round(
          Object.values(res).reduce((a, g) => {
            const it = g && !g.special && findItem(g.name);
            return a + (it ? effStats(it, prof, 'x').dw || 0 : 0);
          }, 0)
        );
      const dw = tdw.v + gdw + (+o.dw || 0);
      const md = mdOver > 0 ? mdOver : m.st.delay;
      delay = Math.floor(((md + subW.st.delay) * (100 - dw)) / 100 / 2);
      perRound = 2;
      note = `Dual Wield: (${md} + ${subW.st.delay}) × ${100 - dw}% ÷ 2 (Dual Wield ${dw}%${tdw.v ? `: ${tdw.v} from ${tdw.from}` : ''}${gdw ? `, ${gdw} from gear` : ''}${+o.dw ? `, ${+o.dw} extra` : ''})`;
    } else {
      delay = mdOver > 0 ? mdOver : m.st.delay;
      note = m ? `${SKILL_NAME[m.sk] || 'Weapon'} delay ${delay}` : `Delay ${delay}`;
    }
    const base = baseTP(delay, o.f),
      per = tpPerHit(base, stp),
      hits = Math.ceil(1000 / per);
    melee = {
      slack: stpSlack(base, stp, hits),
      weapon: mdOver > 0 ? null : m,
      sub: subW,
      delay,
      note,
      base,
      per,
      hits,
      rounds: Math.ceil(hits / perRound),
      perRound,
      fewer: stpForFewer(base, stp, hits),
      from: W.from.melee
    };
  }
  const r = W.ranged && W.ranged.range,
    a = W.ranged && W.ranged.ammo;
  const rdOver = parseInt(o.rd, 10);
  let rdelay = 0,
    rnote = '';
  if (rdOver > 0) {
    rdelay = rdOver;
    rnote = `Delay ${rdOver} (typed)`;
  } else if (r && r.st.delay && r.sk === 27) {
    rdelay = r.st.delay;
    rnote = `Throwing: ${r.n} delay ${rdelay}`;
  } else if (r && r.st.delay && a && a.st.delay) {
    rdelay = r.st.delay + a.st.delay;
    rnote = `${r.n} ${r.st.delay} + ${a.n} ${a.st.delay}`;
  } else if (!r && a && a.st.delay && a.sk === 27) {
    rdelay = a.st.delay;
    rnote = `Throwing: ${a.n} delay ${rdelay}`;
  }
  if (rdelay) {
    const base = baseTP(rdelay, o.f),
      per = tpPerHit(base, stp),
      hits = Math.ceil(1000 / per);
    ranged = {
      slack: stpSlack(base, stp, hits),
      delay: rdelay,
      note: rnote,
      base,
      per,
      hits,
      fewer: stpForFewer(base, stp, hits),
      from: W.from.ranged
    };
  } else if (r && r.st.delay && !a) ranged = { missing: `${r.n} needs ammo in the Ammo slot` };
  return { o, stp, gearStp, stpParts, trait: tr, melee, ranged };
}
function tpPanel(st, prof, res) {
  const kind = tpKindOf(st);
  if (!kind.melee && !kind.ranged && !UI.tpAll) return '';
  const c = tpCalc(st, prof, res),
    o = c.o,
    g = G();
  const fromTxt = k =>
    k && S.sets.has(k) ? ` <span class="muted">(weapon from ${esc(setLabel(S.sets.get(k).path))})</span>` : '';
  const line = (lab, x, swing) =>
    x
      ? x.missing
        ? `<div class="tp-row"><span class="tp-lab">${lab}</span><span class="muted">${esc(x.missing)}</span></div>`
        : `<div class="tp-row"><span class="tp-lab">${lab}</span>
      <span class="tp-big"><b>${x.hits}</b> ${x.hits === 1 ? 'hit' : 'hits'} to 1000 TP</span>
      <span class="tp-per">${x.per} TP per ${swing}${x.rounds && x.perRound > 1 ? ` · about ${x.rounds} attack rounds (${x.perRound} hits a round)` : ''}</span>
      <span class="tp-how">${esc(x.note)} → base ${x.base} TP${c.stp ? ` × ${100 + c.stp}% Store TP` : ''}${fromTxt(x.from)}</span>
      <span class="tp-next"><span class="${x.slack ? 'pp-over' : 'pp-ok'}">${x.slack ? `${x.slack} Store TP over` : 'Right on'} the ${x.hits}-hit step</span>${x.fewer ? ` · <span class="pp-short">${x.fewer} under the ${x.hits - 1}-hit step</span>` : ''}</span>${x.slack ? `<span class="tp-how">You could drop ${x.slack} Store TP for something else and still need ${x.hits} hits.</span>` : ''}</div>`
      : '';
  const show =
    kind.melee || UI.tpAll
      ? line(
          g ? 'Melee' : 'Melee',
          c.melee || {
            missing: g
              ? 'Put a weapon in Main (here or in any set) or type its delay below.'
              : 'No main weapon found in this set or any other set. Type a delay below.'
          },
          'hit'
        )
      : '';
  const showR =
    kind.ranged || UI.tpAll || (c.ranged && !c.ranged.missing && kind.melee && res.range && !res.range.special)
      ? line(
          'Ranged',
          c.ranged || {
            missing: g
              ? 'Put a ranged weapon and ammo in this set (or any set), or type the delay below.'
              : 'No ranged weapon found. Type the combined delay below.'
          },
          'shot'
        )
      : '';
  const parts = c.stpParts.map(([n, v]) => `${esc(n)} ${v > 0 ? '+' : ''}${+v.toFixed(1)}`).join(', ');
  return `<section class="tpcalc" aria-label="TP per hit">
    <div class="tp-head"><h3>${g ? 'How fast you build TP' : 'TP per hit'}</h3>
      <span class="tp-stp">Store TP <b>${c.stp}</b>${c.stp ? ` <span class="muted">(${[c.gearStp ? 'gear ' + c.gearStp : '', c.trait.v ? `trait ${c.trait.v} from ${c.trait.from}` : '', +o.stp ? 'extra ' + +o.stp : ''].filter(Boolean).join(' + ')})</span>` : ''}</span></div>
    ${show}${showR}
    <details class="tp-opts"${UI.tpOpen ? ' open' : ''}><summary>${g ? 'Settings and how this is worked out' : 'Inputs and notes'}</summary>
      <div class="row">
        <label class="field">Game version<select id="tpF"><option value="retail"${o.f === 'retail' ? ' selected' : ''}>Retail today</option><option value="classic"${o.f === 'classic' ? ' selected' : ''}>Classic (before Seekers of Adoulin)</option></select></label>
        <label class="field">Extra Store TP${g ? ' (merits, food, songs)' : ' (merits, food, buffs)'}<input type="number" id="tpStp" value="${esc(String(o.stp || ''))}" placeholder="0" min="-100" max="200"></label>
        <label class="field">Extra Dual Wield %<input type="number" id="tpDw" value="${esc(String(o.dw || ''))}" placeholder="0" min="0" max="80" title="Blue Magic traits, Haste Samba and so on"></label>
        <label class="field">Main weapon delay<input type="number" id="tpMd" value="${esc(String(o.md || ''))}" placeholder="auto" min="0" max="999"></label>
        <label class="field">Ranged + ammo delay<input type="number" id="tpRd" value="${esc(String(o.rd || ''))}" placeholder="auto" min="0" max="999"></label>
      </div>
      <label class="chk"><input type="checkbox" id="tpAll"${UI.tpAll ? ' checked' : ''}> Show this on every set</label>
      <p class="fine">Uses the same math as LandSandBoat and BG-Wiki: base TP from the weapon’s delay (Dual Wield and hand-to-hand split the delay per hit), then × (100 + Store TP)%, rounded down. Ranged uses the ranged weapon’s delay plus the ammo’s. Each hit that lands counts, including Double and Triple Attack hits; misses give nothing. Pick “Classic” for 75-cap and most private servers: the player formula changed in 2013 and gives more TP per hit at most delays. Haste and Snapshot shorten the wait between attacks but don’t change TP per hit. Not counted: Zanshin, Ikishoten, Regain, and TP from being hit.</p>
    </details>
  </section>`;
}

// ---------- Summoner perpetuation: the four cost groups (LandSandBoat petutils PerpetuationCost) ----------
const PERP_CATS = [
  ['Elemental spirits', [0, 1, 2, 3, 4, 5, 6, 7]],
  ['Carbuncle and Cait Sith', [8, 20]],
  ['Fenrir', [9]],
  ['Other avatars', [10, 14, 13, 76, 11, 15, 12, 16]]
];
const perpCatOf = id => PERP_CATS.findIndex(c => c[1].includes(id));
// MP per tick one avatar costs while wearing this set: halve (Carbuncle Mitts and the like), subtract reductions, never below 1
// Avatar's Favor: every avatar (not spirits) costs 20% more, worked out after all reductions and rounded down, still never below 1
const favorOn = st => !!UI.ppFavor || (st && st.path.some(x => /avatar'?s favor/i.test(String(x))));
function perpWith(av, res, prof, favor) {
  const keep = S.avatar;
  S.avatar = String(av[0]);
  try {
    const cost = perpCost(av[0], S.level);
    let red = 0,
      half = false;
    for (const sl of SLOTS) {
      const g = res[sl.k];
      if (!g || g.special) continue;
      const it = findItem(g.name);
      if (!it) continue;
      const st = effStats(it, prof, sl.k);
      red += -(st.perp || 0);
      if (st.perph) half = true;
    }
    red = Math.round(red);
    const after = half ? Math.floor(cost / 2) : cost;
    const fav = favor && av[0] >= 8;
    const raw = Math.max(0, after - red),
      net = Math.max(1, fav ? Math.floor(raw * 1.2) : raw);
    // under Favor the floor is still 1 MP, and anything that would bring the pre-Favor cost to 0 is wasted
    return { cost, red, half, fav, net, over: Math.max(0, red - (after - 1)), short: Math.max(0, after - 1 - red) };
  } finally {
    S.avatar = keep;
  }
}
function perpPanel(st, prof, res) {
  if (!smnActive() || prof.cap == null) return '';
  const g = G();
  let refresh = 0;
  for (const sl of SLOTS) {
    const it = res[sl.k] && !res[sl.k].special && findItem(res[sl.k].name);
    if (it) refresh += effStats(it, prof, sl.k).refresh || 0;
  }
  refresh = Math.round(refresh);
  const named = prof.capFor && AVATARS.find(a => a[1] === prof.capFor),
    favor = favorOn(st);
  const rows = PERP_CATS.map(([lab, ids]) => {
    const avs = ids.map(id => AVATARS.find(a => a[0] === id));
    const r = avs.map(a => [a, perpWith(a, res, prof, favor)]);
    const lo = Math.min(...r.map(x => x[1].net)),
      hi = Math.max(...r.map(x => x[1].net));
    const best = r.filter(x => x[1].net === lo).map(x => x[0][1]);
    const base = r[0][1].cost;
    const ref = r.find(x => x[1].net === hi)[1];
    const over = Math.max(...r.map(x => x[1].over));
    const mp = refresh - hi,
      mpLo = refresh - lo;
    const sel = named && ids.includes(named[0]);
    const who =
      lo !== hi
        ? ` <span class="muted">(${esc(best.length > 2 ? best.slice(0, 2).join(', ') + '…' : best.join(', '))}: ${lo})</span>`
        : '';
    const overWho = r.filter(x => x[1].over === over).map(x => x[0][1]);
    const status =
      (ref.short
        ? `<span class="pp-short">${ref.short} under the 1 MP floor</span>`
        : '<span class="pp-ok">at the 1 MP floor</span>') +
      (over
        ? ` · <span class="pp-over">${over} over${ids.length > 1 ? ` for ${esc(overWho.length > 2 ? overWho.slice(0, 2).join(', ') + '…' : overWho.join(', '))}` : ''} (wasted)</span>`
        : '');
    return `<tr${sel ? ' class="sel"' : ''}><th scope="row">${esc(lab)}<span class="pp-mem">${esc(avs.map(a => a[1].replace(' Spirit', '')).join(', '))}${ids.length === 8 && ids[0] === 0 ? ' Spirits' : ''}</span></th>
      <td class="num">${base}</td><td class="num">${hi}${who}</td><td>${status}</td><td class="num ${mp >= 0 ? 'pos' : 'neg'}">${mp > 0 ? '+' : ''}${mp}${mpLo !== mp ? ` / ${mpLo > 0 ? '+' : ''}${mpLo}` : ''}</td></tr>`;
  }).join('');
  return `<section class="tpcalc perpcalc" aria-label="Avatar perpetuation">
    <div class="tp-head"><h3>${g ? 'What keeping an avatar out costs' : 'Perpetuation by avatar group'}</h3><span class="tp-stp">Refresh in this set <b>${refresh}</b> · Lv ${S.level}${S.job === 'SMN' && S.level >= 55 ? ` · <label class="chk" style="display:inline-flex"><input type="checkbox" id="ppFavor"${favor ? ' checked' : ''}${st.path.some(x => /avatar'?s favor/i.test(String(x))) ? ' disabled title="This is an Avatar\u2019s Favor set"' : ''}> With Avatar’s Favor</label>` : ''}</span></div>
    <div class="pp-wrap"><table class="pp"><thead><tr><th>Group</th><th class="num">Base</th><th class="num">${g ? 'With this set' : 'With set'}</th><th>Reduction</th><th class="num">${g ? 'MP each tick' : 'Net MP/tick'}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="fine">Costs are MP every 3 seconds. Gear lowers the cost but it never goes below 1, so reduction past that is wasted and Refresh, damage taken or Summoning skill help more. Carbuncle Mitts halve Carbuncle’s cost first (rounded down), then other reductions apply.${favor ? ' <b>Avatar’s Favor</b> then adds 20% to avatars (not spirits), rounded down, so every point of reduction is worth a little more while it’s up.' : ''} Staves and other element gear only help the avatar of their element, so a group shows its worst case with the best avatar in brackets. Net MP adds this set’s Refresh only; add your own for Refresh spells${named ? `. Ranking for this set uses ${esc(named[1])}’s cost` : `. Ranking uses Ifrit’s cost until you pick an avatar at the top or name one in the set`}.</p>
  </section>`;
}

// set bonuses: what this gear has on, and what the best picks would complete
function gsLine(prof, res) {
  const act = gsActive(res).filter(a => a.count >= 1);
  const bits = act.map(a => {
    const need = a.g.min - a.count,
      on = Object.keys(a.bonus).length > 0,
      raw = a.g.mods.filter(([k]) => k[0] === '_').map(([k]) => k.slice(1).replace(/_/g, ' '));
    return `${esc(a.g.name)} <b>${a.count}/${a.g.items.length}</b> · ${on ? `<span class="pp-ok">on: ${esc(gsText(a.bonus))}</span>` : `<span class="pp-short">${need} more for ${esc(gsText(gsBonus(a.g, a.g.min)) || raw.join(', ') || 'its bonus')}</span>`}`;
  });
  const picks = (prof.gsPicks || []).filter(p => !act.some(a => a.g.name === p.name && a.count >= p.count));
  const pk = picks.map(p => `${esc(p.name)} ${p.count}/${p.of} (${esc(gsText(p.bonus))})`);
  if (!bits.length && !pk.length) return '';
  return `<p class="capnow"><span class="rank-l">Set bonuses</span> ${bits.join('<span class="sep">·</span>')}${pk.length ? `${bits.length ? '<span class="sep">·</span>' : ''}<span class="muted">best picks complete ${pk.join(', ')}</span>` : ''}</p>`;
}
// capped stats in the gear this set wears now, with how far over or under the cap they are
function capLine(prof, res) {
  const ks = Object.keys(STAT_CAPS).filter(k => prof.w[k]);
  if (!ks.length) return '';
  const bits = ks
    .map(k => {
      let t = 0;
      for (const sl of SLOTS) {
        const it = res[sl.k] && !res[sl.k].special && findItem(res[sl.k].name);
        if (it) t += capGood(prof, k, effStats(it, prof, sl.k)[k] || 0);
      }
      t = Math.round(t);
      const c = STAT_CAPS[k],
        u = k === 'dt' || k === 'bpdelay' || k === 'bpdelay2' ? '' : '%';
      if (!t) return null;
      const d = t - c;
      return `${esc(capLabel[k])} <b>${t}${u}</b> of ${c}${u} · ${d > 0 ? `<span class="pp-over">${d} over (wasted)</span>` : d < 0 ? `<span class="pp-short">${-d} under</span>` : '<span class="pp-ok">capped</span>'}`;
    })
    .filter(Boolean);
  return bits.length
    ? `<p class="capnow"><span class="rank-l">${G() ? 'Limits in this set' : 'Caps in this set'}</span> ${bits.join('<span class="sep">·</span>')}</p>`
    : '';
}

// ---------- your character's HP, MP and attributes (LandSandBoat grades.yaml / stats.yaml) ----------
let STATS = null;
async function loadStats() {
  try {
    const r = await fetch('stats.json?v=' + APPV);
    STATS = await r.json();
  } catch (e) {
    STATS = null;
  }
}
const RACE_KEY = r =>
  ({ 1: 'hume', 2: 'hume', 3: 'elvaan', 4: 'elvaan', 5: 'tarutaru', 6: 'tarutaru', 7: 'mithra', 8: 'galka' })[+r] ||
  null;
// Max HP / Max MP Boost traits (LandSandBoat traits.sql); the later ones only exist after the 75 era
const HPMP_TRAITS = {
  hp: {
    WAR: [
      [30, 30, 1],
      [50, 60, 1],
      [70, 120, 1],
      [90, 180, 1]
    ],
    MNK: [
      [15, 30],
      [25, 60],
      [35, 120],
      [45, 180],
      [55, 240, 1],
      [65, 280, 1]
    ],
    PLD: [
      [45, 30, 1],
      [85, 60, 1]
    ],
    NIN: [
      [20, 30, 1],
      [40, 60, 1],
      [60, 120, 1],
      [80, 180, 1],
      [99, 240, 1]
    ],
    RUN: [
      [20, 30, 1],
      [40, 60, 1],
      [60, 120, 1],
      [80, 180, 1],
      [99, 240, 1]
    ]
  },
  mp: {
    SMN: [
      [10, 10],
      [30, 20],
      [50, 40],
      [70, 60],
      [76, 80, 1],
      [96, 100, 1]
    ],
    SCH: [
      [30, 10],
      [88, 20, 1]
    ]
  }
};
function traitHPMP(kind, job, lv, classic) {
  let best = 0;
  for (const [l, v, late] of HPMP_TRAITS[kind][job] || []) if (lv >= l && !(classic && late) && v > best) best = v;
  return best;
}
// the support job's level: half your main level, but no more than that job's own level when you've entered it
// spells only a main job can cast (Tabula Rasa ones), and job point spells, never come through a sub job
const MAIN_ONLY_SP = new Set(['Embrava', 'Kaustra']);
// in the game's data with job levels, but no player can ever learn them (Slowga is also Leviathan's Blood Pact)
const UNLEARNABLE_SP = new Set(['Paralyga', 'Slowga', 'Silencega']);
const subSpLv = (s, job) => {
  const b = job ? s[3][jobId(job)] : null;
  return b == null || b > 99 || MAIN_ONLY_SP.has(s[0]) ? null : b;
};
const subLvOf = job => {
  if (!job) return 0;
  const half = subCap(),
    own = recallLevel(job);
  return own ? Math.min(half, own) : half;
};
// the sub jobs the macro Insert list draws on, chosen per main job (you'd never sub WAR on BLM)
const MSUB_KEY = 'swapsmith.macsubs';
function macSubs() {
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem(MSUB_KEY) || '{}') || {};
  } catch (e) {}
  if (Array.isArray(all[S.job])) return all[S.job].filter(j => JOBS.includes(j) && j !== S.job);
  const d = [S.sub]
    .concat(((S.setup && S.setup.macro && S.setup.macro.subs) || []).map(x => x.sub))
    .filter(j => j && j !== S.job);
  return [...new Set(d)];
}
const MFUT_KEY = 'swapsmith.macfuture';
const macFuture = () => {
  try {
    return localStorage.getItem(MFUT_KEY) === '1';
  } catch (e) {
    return false;
  }
};
function macSubsSet(list) {
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem(MSUB_KEY) || '{}') || {};
  } catch (e) {}
  all[S.job] = list;
  try {
    localStorage.setItem(MSUB_KEY, JSON.stringify(all));
  } catch (e) {}
}
function subLevel() {
  if (!S.sub) return 0;
  const half = subCap(),
    own = recallLevel(S.sub);
  return own ? Math.min(half, own) : half;
}
function baseStats() {
  const race = RACE_KEY(S.race);
  if (!STATS || !race) return null;
  const ver = STATS[tpOpts().f === 'classic' ? 'classic' : 'retail'];
  const mj = STATS.jobs[S.job],
    sj = S.sub ? STATS.jobs[S.sub] : null,
    lv = S.level,
    sl = subLevel();
  const at = (tbl, g, l) => (g && tbl[g] ? tbl[g][l] || 0 : 0);
  const hp = ver.hpRace[race][lv] + at(ver.hp, mj.hp, lv) + Math.floor(at(ver.hp, sj && sj.hp, sl) / 2);
  let mp = 0;
  if (mj.mp) mp = ver.mpRace[race][lv] + at(ver.mp, mj.mp, lv) + Math.floor(at(ver.mp, sj && sj.mp, sl) / 2);
  else if (sj && sj.mp) mp = Math.floor(ver.mpRace[race][sl] / 2) + Math.floor(at(ver.mp, sj.mp, sl) / 2);
  const out = { hp, mp };
  for (const k of ['str', 'dex', 'vit', 'agi', 'int', 'mnd', 'chr']) {
    const r = at(ver.half, STATS.races[race][k], lv),
      j = at(ver.half, mj[k], lv),
      s = sj ? at(ver.half, sj[k], sl) : 0;
    out[k] =
      (ver.round_once
        ? Math.floor((r + j + Math.floor(s / 2)) / 2)
        : Math.floor(r / 2) + Math.floor(j / 2) + Math.floor(s / 4)) + (ver.over75[lv] || 0);
  }
  const classic = tpOpts().f === 'classic';
  out.hpTrait = Math.max(traitHPMP('hp', S.job, lv, classic), S.sub ? traitHPMP('hp', S.sub, sl, classic) : 0);
  out.mpTrait = Math.max(traitHPMP('mp', S.job, lv, classic), S.sub ? traitHPMP('mp', S.sub, sl, classic) : 0);
  return out;
}
// max HP and MP the way LandSandBoat works them out: base, merits, traits and flat gear first; then the HP↔MP
// converting pieces, netted (HP to MP against MP to HP) and only as much as you have (HP can't go below 1);
// then HP% and MP% on the lot
function hpmpCalc(hpBase, mpBase, g) {
  let hp = hpBase + Math.round(g.hp || 0),
    mp = mpBase + Math.round(g.mp || 0);
  const cv = Math.round(g.cv || 0);
  if (cv > 0) {
    const n = Math.max(0, Math.min(hp - 1, cv));
    hp -= n;
    mp += n;
  } else if (cv < 0) {
    const n = Math.max(0, Math.min(mp, -cv));
    mp -= n;
    hp += n;
  }
  return {
    HP: Math.max(1, Math.floor(hp * (1 + (g.hpp || 0) / 100))),
    MP: Math.max(0, Math.floor(mp * (1 + (g.mpp || 0) / 100)))
  };
}
// your max HP and MP wearing these items ({slot: item}), the way the stats panel works them out
function hpmpWith(items, prof) {
  const b = baseStats();
  if (!b) return null;
  const MER = meritsFor(),
    g = { hp: 0, mp: 0, hpp: 0, mpp: 0, cv: 0 };
  for (const k in items) {
    const it = items[k];
    if (!it || it.l > S.level) continue;
    const st = effStats(it, prof, k);
    for (const x in g) g[x] += st[x] || 0;
  }
  return hpmpCalc(b.hp + (+MER.hp || 0) + b.hpTrait, b.mp + (+MER.mp || 0) + b.mpTrait, g);
}
// Convert: after it, your MP is your HP from before (up to your max MP), so the best set makes the smaller of max HP and max MP as big as it can.
// Try each slot's HP and MP pieces in turn and keep any swap that raises that (ties go to more total), a few rounds over
function convertBalance(best, prof) {
  if (!baseStats()) return;
  const cands = {};
  for (const sl of SLOTS) {
    if (skipWeapon(sl.k, prof)) continue;
    const seen = new Map();
    for (const w of [
      { hp: 1, hpp: 8 },
      { mp: 1, mpp: 8 },
      { hp: 1, mp: 1, hpp: 8, mpp: 8 }
    ]) {
      for (const x of ranked(sl.k, Object.assign({}, prof, { w, bonus: [], sit: null }), {}).slice(0, 10))
        seen.set(x[0].n, x[0]);
    }
    cands[sl.k] = [null, ...seen.values()];
  }
  const cur = {};
  for (const k in cands) cur[k] = best[k] ? best[k][0] : null;
  const score = m => {
    const t = hpmpWith(m, prof);
    return t ? Math.min(t.HP, t.MP) * 1000 + t.HP + t.MP : 0;
  };
  let s0 = score(cur);
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    for (const k in cands) {
      const pt = PARTNER[k];
      for (const it of cands[k]) {
        if (it === cur[k] || (it && pt && cur[pt] && clash(it, cur[pt]))) continue;
        const m = Object.assign({}, cur, { [k]: it }),
          sc = score(m);
        if (sc > s0) {
          cur[k] = it;
          s0 = sc;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  for (const k in cands) {
    if (cur[k]) best[k] = [cur[k], scoreItem(cur[k], prof, k) || 0.01];
    else delete best[k];
  }
  const t = hpmpWith(cur, prof);
  if (t) prof.label += ` · balanced to HP ${t.HP} / MP ${t.MP}`;
}
// merits belong to the character, not the job: one list per character name, used by every job
const MERITKEY = 'swapsmith.merits',
  MERIT_KEYS = ['hp', 'mp', 'str', 'dex', 'vit', 'agi', 'int', 'mnd', 'chr'];
function allMerits() {
  try {
    return JSON.parse(localStorage.getItem(MERITKEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function meritsFor() {
  const all = allMerits(),
    m = Object.assign({}, all[S.charName || ''] || {});
  if (!S.charName && !all[''] && (UI.meritHP || UI.meritMP)) {
    m.hp = m.hp || UI.meritHP || 0;
    m.mp = m.mp || UI.meritMP || 0;
  }
  return m;
}
function setMerit(k, v) {
  const all = allMerits(),
    who = S.charName || '';
  all[who] = Object.assign({}, meritsFor(), { [k]: Math.max(0, parseInt(v, 10) || 0) });
  try {
    localStorage.setItem(MERITKEY, JSON.stringify(all));
  } catch (e) {}
}
function statsPanel(st, prof, res) {
  const g = G();
  const b = baseStats();
  if (!b)
    return `<details class="tp-opts statcalc"${UI.statsOpen ? ' open' : ''}><summary>${g ? 'Your HP, MP and stats in this set' : 'Character stats'}</summary><p class="fine">${STATS ? 'Pick your race at the top to see these.' : 'Couldn’t load the stat tables.'}</p></details>`;
  const gear = {};
  const add = (k, v) => {
    gear[k] = (gear[k] || 0) + v;
  };
  for (const sl of SLOTS) {
    const it = res[sl.k] && !res[sl.k].special && findItem(res[sl.k].name);
    if (!it || it.l > S.level) continue;
    const s2 = effStats(it, prof, sl.k);
    for (const k of ['hp', 'mp', 'hpp', 'mpp', 'cv', 'str', 'dex', 'vit', 'agi', 'int', 'mnd', 'chr'])
      if (s2[k]) add(k, s2[k]);
  }
  for (const a of gsActive(res)) for (const k in a.bonus) add(k, a.bonus[k]);
  const MER = meritsFor(),
    mh = +MER.hp || 0,
    mm = +MER.mp || 0;
  const hpBase = b.hp + mh + b.hpTrait,
    mpBase = b.mp + mm + b.mpTrait;
  const { HP, MP } = hpmpCalc(hpBase, mpBase, gear);
  const row = (lab, base, extra, tot) =>
    `<tr><th scope="row">${lab}</th><td class="num">${base}</td><td class="num">${extra ? (extra > 0 ? '+' : '') + extra : ''}</td><td class="num"><b>${tot}</b></td></tr>`;
  const attrs = ['str', 'dex', 'vit', 'agi', 'int', 'mnd', 'chr']
    .map(k => {
      const base = b[k] + (+MER[k] || 0);
      return row(k.toUpperCase(), base, Math.round(gear[k] || 0), base + Math.round(gear[k] || 0));
    })
    .join('');
  const conv = S.job === 'RDM' || S.sub === 'RDM';
  const diff = HP - MP;
  return `<details class="tp-opts statcalc"${UI.statsOpen ? ' open' : ''}><summary>${g ? 'Your HP, MP and stats in this set' : 'Character stats'}: <b>HP ${HP}</b> · <b>MP ${MP}</b>${conv ? ` <span class="${Math.abs(diff) <= Math.max(10, MP * 0.03) ? 'pp-ok' : 'pp-short'}">(${diff === 0 ? 'even' : diff > 0 ? 'HP ' + diff + ' higher' : 'MP ' + -diff + ' higher'})</span>` : ''}</summary>
    <div class="pp-wrap"><table class="pp"><thead><tr><th></th><th class="num">${esc(S.job)}${S.sub ? '/' + esc(S.sub) + ' ' + subLevel() : ''} base</th><th class="num">Gear</th><th class="num">Total</th></tr></thead><tbody>
      ${row('HP', hpBase, HP - hpBase, HP)}${row('MP', mpBase, MP - mpBase, MP)}${attrs}</tbody></table></div>
    <span class="rank-l">Merits${S.charName ? ' for ' + esc(charShown()) : ''} · every job</span>
    <div class="row merit-row">${MERIT_KEYS.map(k => `<label class="field">${k.toUpperCase()}<input type="number" data-merit="${k}" value="${+MER[k] || ''}" placeholder="0" min="0" max="${k === 'hp' || k === 'mp' ? 400 : 60}" title="${k === 'hp' || k === 'mp' ? 'Total Max ' + k.toUpperCase() + ' your merits give' : 'Points your ' + k.toUpperCase() + ' merits give'}"></label>`).join('')}</div>
    <div class="row">
      <label class="field">Game version<select id="tpF2"><option value="retail"${tpOpts().f === 'retail' ? ' selected' : ''}>Retail today</option><option value="classic"${tpOpts().f === 'classic' ? ' selected' : ''}>Classic (before 2014 growth update)</option></select></label>
    </div>
    <p class="fine">Base values use LandSandBoat’s growth tables for ${esc((RACES.find(r => r[0] === +S.race) || [0, ''])[1])} ${esc(S.job)} Lv ${S.level}${S.sub ? ` with ${esc(S.sub)} at Lv ${subLevel()}${recallLevel(S.sub) && recallLevel(S.sub) < Math.floor(S.level / 2) ? ' (your ' + esc(S.sub) + ' level caps it)' : ''}` : ''}${b.hpTrait ? `, plus Max HP Boost +${b.hpTrait}` : ''}${b.mpTrait ? `, plus Max MP Boost +${b.mpTrait}` : ''}. Gear counts flat HP/MP, then the pieces that convert HP to MP or MP to HP (they cancel each other out, and only convert what you have), then HP%/MP% on all of it, as LandSandBoat does; also active latents and set bonuses. Merits are your character’s, so they apply to every job (set a character name at the top to keep separate lists for each character); job-specific merit groups aren’t counted. Not counted: food, buffs and job points.${conv ? ' Convert swaps your current HP and MP, so the closer the two maxes are, the less you lose.' : ''} Pick your other job levels with the “Set all job levels…” button next to Level.</p>
  </details>`;
}
// all your job levels in one place, laid out like the in-game Job Levels window
function openJobLevels() {
  const dlg = $('#jlDlg');
  const pairs = [];
  for (let i = 0; i < JOBS.length; i += 2) pairs.push([JOBS[i], JOBS[i + 1]]);
  const cell = j =>
    j
      ? `<label class="jl-cell${j === S.job ? ' cur' : ''}"><span>${esc(JOB_NAMES[j])}</span><input type="number" min="0" max="99" data-jl="${j}" value="${j === S.job ? S.level : recallLevel(j) || ''}" placeholder="—" inputmode="numeric" aria-label="${esc(JOB_NAMES[j])} level"><input type="number" min="0" max="50" data-jml="${j}" value="${masterLevel(j) || ''}" placeholder="ML" inputmode="numeric" aria-label="${esc(JOB_NAMES[j])} master level" title="Master level (0 to 50)" class="jl-ml${(j === S.job ? S.level : recallLevel(j)) >= 99 ? '' : ' jl-off'}"><input type="number" min="0" max="2100" step="1" data-jjp="${j}" value="${masterLevel(j) ? '' : jobPointsAll()[(S.charName || '') + '|' + j] || ''}" placeholder="${masterLevel(j) ? '2100' : 'JP'}" inputmode="numeric" aria-label="${esc(JOB_NAMES[j])} job points spent" title="Job points spent (0 to 2100). Any master level means all 2100." class="jl-ml jl-jp${(j === S.job ? S.level : recallLevel(j)) >= 99 ? '' : ' jl-off'}"></label>`
      : '<span></span>';
  const r = subRule();
  $('#jlBody').innerHTML = `<div class="jl-grid">${pairs.map(([a, b]) => cell(a) + cell(b)).join('')}</div>
    <div class="row setup-row" style="margin-top:10px"><label class="field" style="flex:1">Support job level<select id="jlRule" style="max-width:none"><option value="2:1"${r === '2:1' ? ' selected' : ''}>Half your main level (retail, 2:1)</option><option value="3:2"${r === '3:2' ? ' selected' : ''}>Two thirds (3:2)</option><option value="1:1"${r === '1:1' ? ' selected' : ''}>Same as your main level (1:1)</option></select><span class="fhint">Some private servers change this</span></label></div>
    <p class="fine">Leave a job blank if you haven’t unlocked it. The third box is job points spent (0 to 2100): spells like Utsusemi: San and Full Cure are job point gifts at level 99. The second box is the master level (ML, 0 to 50); having master levels means all 2100 job points are spent: at level 99, every 5 master levels on your main job add 1 to your support job’s level, so ML50 gives a level 59 support job. Your support job can never go above its own level.${S.charName ? ` Saved for ${esc(S.charName)}.` : ''}</p>`;
  const ws = filesWithSub();
  $('#jlBody').insertAdjacentHTML(
    'beforeend',
    `<div class="row setup-row" style="margin-top:10px; align-items:center">${ws.length ? `<span class="fine" style="flex:1">Job files with a support job set: ${ws.map(f => esc(f.job + '/' + f.sub)).join(', ')}</span><button class="mini" id="jlClearSubs">Set them all to no support job</button>` : '<span class="fine">None of your job files has a support job set.</span>'}</div>`
  );
  dlg.hidden = false;
}
// every saved job file that has a support job set: [{id, job, sub}]
function filesWithSub() {
  stashCurrent();
  return FILES.list
    .filter(f => !S.charName || !f.char || f.char === S.charName)
    .map(f => {
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      } catch (e) {}
      return d && d.sub ? { id: f.id, job: d.job || f.job, sub: d.sub } : null;
    })
    .filter(Boolean);
}
function clearAllSubs() {
  let n = 0;
  for (const f of filesWithSub()) {
    try {
      const d = JSON.parse(localStorage.getItem(FPRE + f.id));
      d.sub = '';
      localStorage.setItem(FPRE + f.id, JSON.stringify(d));
      n++;
    } catch (e) {}
  }
  S.sub = '';
  stashCurrent();
  renderAll();
  return n;
}
function saveJobLevels() {
  const m = jobLevels();
  document.querySelectorAll('#jlBody [data-jl]').forEach(inp => {
    const j = inp.dataset.jl,
      v = parseInt(inp.value, 10);
    const keys = [(S.charName || '') + '|' + j];
    if (v >= 1 && v <= 99) keys.forEach(k => (m[k] = v));
    else keys.forEach(k => delete m[k]);
  });
  try {
    localStorage.setItem(LVKEY, JSON.stringify(m));
  } catch (e) {}
  const ml = masterLevels();
  document.querySelectorAll('#jlBody [data-jml]').forEach(inp => {
    const k = (S.charName || '') + '|' + inp.dataset.jml,
      v = parseInt(inp.value, 10);
    if (v >= 1 && v <= 50) ml[k] = v;
    else delete ml[k];
  });
  const jp = jobPointsAll();
  document.querySelectorAll('#jlBody [data-jjp]').forEach(inp => {
    const k = (S.charName || '') + '|' + inp.dataset.jjp,
      v = parseInt(inp.value, 10);
    if (v >= 1 && v <= 2100) jp[k] = v;
    else delete jp[k];
  });
  try {
    localStorage.setItem(JPKEY, JSON.stringify(jp));
  } catch (e) {}
  try {
    localStorage.setItem(MLKEY, JSON.stringify(ml));
    localStorage.setItem(SUBRULE_KEY(), $('#jlRule').value);
  } catch (e) {}
  USE_IDX = null;
  DB.cache.clear();
  const mine = recallLevel(S.job);
  if (mine && mine !== S.level) {
    S.level = mine;
    DB.cache.clear();
  }
  $('#jlDlg').hidden = true;
  renderAll();
  toast('Job levels saved');
}
function renderEditor() {
  document
    .querySelectorAll('[data-view]')
    .forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === S.view)));
  const rc = $('#ruleCount');
  if (rc) rc.textContent = S.rules.length ? S.rules.length : '';
  const sc = $('#setupDot');
  if (sc) sc.textContent = setupActive() ? 'on' : '';
  const vt = {
    sets: G() ? 'Your sets' : 'Gear sets',
    rules: G() ? 'Extras' : 'Rules',
    setup: G() ? 'Macro pages & look' : 'Setup',
    macros: 'Macros',
    deck: 'Stream Deck'
  };
  document.querySelectorAll('[data-view]').forEach(b => {
    const f = b.firstChild;
    if (f && f.nodeType === 3) f.textContent = vt[b.dataset.view] + ' ';
  });
  if (S.view === 'rules') return G() ? renderExtras() : renderRules();
  if (S.view === 'setup') return renderSetup();
  if (S.view === 'macros') return renderMacros();
  if (S.view === 'deck') return renderDeck();
  const el = $('#editor');
  const st = S.current && S.sets.get(S.current);
  if (!st) {
    el.innerHTML =
      G() && !S.order.length
        ? `<div class="empty-ed"><h2>Let’s make your ${esc(JOB_NAMES[S.job])} file</h2><p>Answer three quick questions and Swapsmith builds your sets.</p><p><button class="btn primary" id="startWz">Get started</button></p></div>`
        : '<div class="empty-ed"><h2>No set selected</h2><p>Pick a set on the left, or add one of the suggested sets marked “+”.</p></div>';
    return;
  }
  const { prof, best, situ } = bestForSet(st);
  const ups = ownedActive() ? upgradesForSet(st, best) : {};
  const res = resolveGear(st);
  const lookSet = /^Lockstyle look/.test(prof.label);
  const desc = descendantsOf(S.current);
  const kids = S.order.filter(k => S.sets.get(k).base === S.current);
  const baseOpts = ['<option value="">None</option>'].concat(
    keysAZ(S.order.filter(k => k !== S.current && !desc.has(k))).map(
      k =>
        `<option value="${esc(k)}"${st.base === k ? ' selected' : ''}>${esc(luaPathLabel(S.sets.get(k).path))}</option>`
    )
  );
  if (st.base && !S.sets.has(st.base))
    baseOpts.push(`<option value="${esc(st.base)}" selected>${esc(st.baseExpr || st.base)}</option>`);
  const lockBase = st.origin && (st.origin.inRoot || (st.origin.table && st.origin.table.hasChild));
  let cells = '';
  for (const sl of SLOTS) {
    const it = res[sl.k];
    const own = st.gear[sl.k];
    const b = best[sl.k];
    const pairErr =
      sl.k === 'sub' && it && res.main
        ? subProblem(findItem(it.name), findItem(res.main.name))
        : sl.k === 'ammo' && it && !it.special && res.range && !res.range.special
          ? ammoProblem(findItem(it.name), findItem(res.range.name), prof)
          : null;
    const lk = lockedBy(res, sl.k);
    const iss =
      it && lk && !it.special
        ? { kind: 'bad', text: `Covered by ${lk.name}` }
        : it
          ? (!it.inherited ? wearIssue(it, sl.k) : null) ||
            rareIssue(res, sl.k) ||
            (pairErr ? { kind: 'bad', text: pairErr } : null) ||
            sideIssue(res, sl.k)
          : null;
    const isBest = it && b && b[0].n.toLowerCase() === String(it.name).toLowerCase();
    let sub = '';
    if (isBest)
      sub = `<span class="best-tag">★ ${ownedActive() ? 'Best you own' : 'Best ranked'}</span>${b[2] ? ` <span class="muted">(${esc(b[2])} piece)</span>` : ''}`;
    else if (b)
      sub = `<span class="sug">${ownedActive() ? 'Best you own' : 'Best'}: <button class="lnk" data-apply="${esc(sl.k)}" data-name="${esc(b[0].n)}">${esc(b[0].n)}</button>${b[2] ? ` <span class="muted">(for the ${esc(b[2])} bonus)</span>` : ''}${it && !it.special && findItem(it.name) ? `<span class="dchips">${diffChips(b[0], findItem(it.name), prof, sl.k, 5)}</span>` : ''}</span>`;
    else if (lk) sub = `<span class="sug muted">Leave empty while you wear ${esc(lk.name)}</span>`;
    else
      sub = `<span class="sug muted">${ownedActive() ? 'Nothing in your gear list helps here' : G() ? 'Nothing at your level helps here' : 'No ranked item'}</span>`;
    const up = ups[sl.k];
    if (up)
      sub += `<span class="sug upg" title="Better gear that isn’t in your gear list. Have it? Open it and click “I have this”.">To get: <button class="lnk" data-info="${esc(up.item.n)}">${esc(up.item.n)}</button><span class="dchips">${diffChips(up.item, it && !it.special ? findItem(it.name) : null, prof, sl.k, 5)}</span></span>`;
    const sp = lk ? null : situ[sl.k];
    if (sp && !(it && sp[0].n.toLowerCase() === String(it.name).toLowerCase()))
      sub += `<span class="sug sitp">Situational: <button class="lnk" data-apply="${esc(sl.k)}" data-name="${esc(sp[0].n)}">${esc(sp[0].n)}</button> · ${esc(sp[2])}</span>`;
    else if (sp) sub += `<span class="sug sitp">Situational pick · ${esc(sp[2])}</span>`;
    const dbi = it && !it.special ? findItem(it.name) : null;
    let latChip = '';
    if (dbi && dbi.lt && dbi.lt.length) {
      const on = dbi.lt.some(l => latentState(l, prof, sl.k) === true);
      const sit = dbi.lt.some(l => latentState(l, prof, sl.k) === null);
      latChip = on
        ? '<span class="chip lat">Latent on</span>'
        : sit
          ? '<span class="chip unknown">Latent: situational</span>'
          : '<span class="chip unknown">Latent off</span>';
    }
    const nameHtml = it
      ? it.special === 'empty'
        ? '<em>empty (unequip)</em>'
        : esc(it.expr ? it.expr + (it.name !== it.expr ? ' → ' + it.name : '') : it.name)
      : '<span class="muted">—</span>';
    cells += `<div class="slot${it && it.inherited && !own ? ' inh' : ''}${iss && iss.kind === 'bad' ? ' bad' : ''}">
      <button class="slot-btn" data-slot="${sl.k}" aria-label="Choose ${sl.L}">
        <span class="slot-k">${sl.L}${iss ? `<span class="chip ${iss.kind}">${esc(iss.text)}</span>` : ''}${latChip}</span>
        <span class="slot-n">${nameHtml}</span>
        ${dbi ? slotStats(dbi, prof, sl.k) : ''}
        ${dbi && locksOf(dbi).length ? `<span class="lock-l">Also covers: ${esc(slotNames(locksOf(dbi)))}</span>` : ''}
        ${lk && !it ? `<span class="lock-l">Covered by ${esc(lk.name)} (${esc(SLOT[lk.slot].L)})</span>` : ''}
        ${it && it.aug ? `<span class="aug">${esc(it.aug.join(' · '))}</span>` : ''}
        ${it && it.inherited && !own ? `<span class="inh-l">from ${esc(luaPathLabel(S.sets.get(it.inherited).path))}</span>` : ''}
      </button>${iss && iss.swap ? `<button class="mini swap-side" data-swapside="${sl.k}">⇄ Swap ${sl.k.startsWith('ear') ? 'earrings' : 'rings'}</button>` : ''}${sub}${dbi ? `<button class="lnk info-l" data-info="${esc(dbi.n)}">Stats</button>` : ''}</div>`;
  }
  const w = Object.entries(prof.w)
    .filter(x => x[1] !== 0)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 7)
    .map(([k, v]) => `<span class="wchip">${esc(statLabel(k))}${v < 0 ? ' ↓' : ''}</span>`)
    .join('');
  el.innerHTML = `
    <div class="ed-head">
      <div class="ed-title"><h2>${esc(nameOf(st.path))}</h2>${G() ? `<p class="when">${esc(friendly(st.path).when)}</p>` : ''}<code${G() ? ' class="adv-only"' : ''}>${esc(luaPathLabel(st.path))}</code></div>
      <div class="ed-actions">
        <button class="btn" id="fillEmpty">${G() ? 'Fill empty slots with the best gear' : 'Fill empty with best'}</button>
        <button class="btn" id="fillAll">${G() ? 'Replace everything with the best' : 'Use best everywhere'}</button>
        ${phaseTwin(st.path) ? `<button class="btn ghost adv-only" id="copyPhase">Copy to ${/^(precast|Precast)/.test(st.path[0]) ? 'midcast' : 'precast'}</button>` : ''}
        <button class="btn ghost" id="clearSet">Clear slots</button>
        <button class="btn ghost adv-only" id="mkMacro" title="Add an in-game macro that wears this set">Make a macro</button>
        <button class="btn ghost danger" id="delSet">${delArm === S.current ? 'Click again to delete' : 'Delete set'}</button>
      </div>
    </div>
    ${!st.base && substParent(st.path) && !lockBase ? `<div class="subst-warn"><b>${S.format === 'mote' ? 'Mote wears this set instead of' : 'This set is worn instead of'} ${esc(luaPathLabel(S.sets.get(substParent(st.path)).path))}</b>${/town/i.test(String(st.path[st.path.length - 1])) ? ' whenever you’re in a city' : ''}, so any slot left empty here keeps whatever you had on (like your cast gear). <button class="btn" id="substFix">Build it on ${esc(setLabel(S.sets.get(substParent(st.path)).path))}</button> <span class="muted">Empty slots then use that set’s gear.</span></div>` : ''}
    ${enfSplitHint(st)}${bluHint(st)}${convHint(st, prof, res)}
    ${G() ? `<div class="gtip"><span>Good gear here has <b>${esc(goodGearText(prof))}</b>.</span>${OWNED.items.length ? `<label class="chk"><input type="checkbox" id="ownToggle"${OWNED.on ? ' checked' : ''}> Only suggest gear I own (${OWNED.items.length})</label>${OWNED.on ? '<button class="lnk" id="upOpen2">Upgrade ideas →</button>' : ''}` : '<button class="lnk" id="ownOpen2">Tell Swapsmith what gear you own →</button>'}</div>` : ''}
    <div class="ed-meta">
      <div class="field combine adv-only">Also combine with<div class="kids">${(st.extras || [])
        .filter(k => S.sets.has(k))
        .map(k => {
          const later = definedAfter(k, S.current);
          const lab = esc(luaPathLabel(S.sets.get(k).path));
          return `<span class="kid xchip${later ? ' late' : ''}"${later ? ' title="Defined further down your file than this set. Move its definition above this one, or Lua will see it as missing."' : ''}>${later ? '⚠ ' : ''}${lab}<button class="x sm" data-xrm="${esc(k)}" aria-label="Stop combining ${lab}">×</button></span>`;
        })
        .join(
          ''
        )}<select id="extraAdd" aria-label="Combine with another set"${lockBase ? ' disabled' : ''}><option value="">+ Add a set…</option>${keysAZ(
        S.order.filter(k => k !== S.current && !desc.has(k) && k !== st.base && !(st.extras || []).includes(k))
      )
        .map(k => `<option value="${esc(k)}">${esc(luaPathLabel(S.sets.get(k).path))}</option>`)
        .join('')}</select></div></div>
      <label class="field adv-only">Inherits from<select id="baseSel"${lockBase ? ' disabled title="Sets inside a LuAshitacast sets table cannot inherit in place"' : ''}>${baseOpts.join('')}</select></label>
      <div class="rank adv-only"><span class="rank-l">Ranked for</span> <strong>${esc(prof.label)}</strong> <button class="lnk" id="rkToggle" aria-expanded="${rankOpen}">${rankOpen ? 'Done adjusting' : 'Adjust ranking'}</button><div class="wchips">${w}</div></div>
      ${weaponClassSelect(st)}
      <div class="chks"><label class="chk"><input type="checkbox" id="incW"${S.includeWeapons ? ' checked' : ''}> ${G() ? 'Also pick weapons for me' : 'Include weapons in “best” fills'}</label>
      <label class="chk adv-only"><input type="checkbox" id="sitL"${S.situational ? ' checked' : ''}> Count situational latents (day, weather, HP/TP, buffs, zones)</label></div>
    </div>
    ${rankOpen ? rankEditor(st, prof) : ''}
    ${lookSet ? `<div class="look-wrap"><div class="grid">${cells}</div><div id="lookLive"></div></div>` : `<div class="grid">${cells}</div>`}
    ${gsLine(prof, res)}
    ${capLine(prof, res)}
    ${statsPanel(st, prof, res)}
    ${tpPanel(st, prof, res)}
    <div class="kin adv-only">
      <div class="kin-col"><span class="rank-l">Parent</span><div class="kids">${st.base && S.sets.has(st.base) ? `<button class="kid" data-go="${esc(st.base)}">${esc(setLabel(S.sets.get(st.base).path))}</button>` : '<span class="muted">None. Pick one under “Inherits from”.</span>'}</div></div>
      <div class="kin-col"><span class="rank-l">Child sets built on this one</span><div class="kids">${kids.length ? kids.map(k => `<button class="kid" data-go="${esc(k)}">${esc(setLabel(S.sets.get(k).path))}</button>`).join('') : '<span class="muted">None yet</span>'}</div>
        <form id="childForm" class="row"><input id="childName" placeholder="${/engaged|idle/i.test(st.path.join(' ')) ? 'DT' : 'Acc'}" autocomplete="off" aria-label="Child set name"><button class="btn" type="submit">Add child set</button></form></div>
    </div>
    ${
      prof.capTotals && Object.keys(prof.capTotals).length
        ? `<p class="fine adv-only"><strong>Caps:</strong> ${Object.entries(prof.capTotals)
            .map(([k, t]) => `${capLabel[k]} ${t} of ${STAT_CAPS[k]}${t >= STAT_CAPS[k] ? ' (capped)' : ''}`)
            .join(
              ' · '
            )} in the best picks. Once a cap is reached, more of that stat scores nothing, so other stats decide the remaining slots.</p>`
        : ''
    }
    ${perpPanel(st, prof, res)}
    ${G() ? `<p class="fine">Click a slot to pick something else. Suggestions only show gear a level ${S.level} ${esc(JOB_NAMES[S.job])}${S.race ? ' ' + esc(RACES.find(r => r[0] === +S.race)[1]) : ''} can wear${OWNED.on && OWNED.items.length ? ' and that you own' : ''}. “Best” uses each item’s listed stats; extra stats on augmented gear aren’t counted.</p>` : ''}
    <p class="fine adv-only">Rankings use each item’s base stats for ${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''} at level ${S.level}, plus latent effects from LandSandBoat. Latents tied to level, job, sub job, weapon drawn or sheathed, and weapon skills are counted automatically when they apply to this set${prof.drawn === true ? ' (weapon drawn)' : prof.drawn === false ? ' (weapon sheathed)' : ''}. Augments and set bonuses aren’t counted, so keep the pieces you know are better.</p>`;
  if (lookSet) mountLookLive(res);
}

let rankOpen = false,
  delArm = null,
  delT = null;
const STAT_KEYS = Object.keys(STATL).concat([
  'p_atk',
  'p_acc',
  'p_racc',
  'p_macc',
  'p_mab',
  'p_dt',
  'p_regen',
  'p_haste',
  'p_da',
  'p_crit',
  'p_stp',
  'p_hp',
  'p_mdmg',
  'p_wsd'
]);
function rankEditor(st, prof) {
  const ov = S.overrides[S.current];
  const rows = Object.entries(prof.w)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .map(
      ([k, v]) =>
        `<li><span>${esc(statLabel(k))}</span><input type="number" step="0.1" value="${+v.toFixed(3)}" data-wk="${esc(k)}" aria-label="Weight for ${esc(statLabel(k))}"><button class="x sm" data-wdel="${esc(k)}" aria-label="Remove ${esc(statLabel(k))}">×</button></li>`
    )
    .join('');
  const have = new Set(Object.keys(prof.w));
  const addOpts = STAT_KEYS.filter(k => !have.has(k))
    .sort((p, q) => az(statLabel(p), statLabel(q)))
    .map(k => `<option value="${k}">${esc(statLabel(k))}</option>`)
    .join('');
  return `<div class="rank-ed">
    <div class="row"><label class="field">Start from<select id="rkPreset"><option value="">Keep current</option>${PRESETS.slice()
      .sort((p, q) => az(p[1], q[1]))
      .map(([k, l]) => `<option value="${k}">${esc(l)}</option>`)
      .join('')}</select></label>
      <label class="field">Add a stat<select id="rkAdd"><option value="">Choose…</option>${addOpts}</select></label>
      ${ov ? '<button class="btn ghost" id="rkReset">Reset to default</button>' : ''}
      ${descendantsOf(S.current).size ? '<button class="btn ghost" id="rkKids">Copy to child sets</button>' : ''}</div>
    <ul class="wlist">${rows || '<li class="muted">No stats weighted. Add one, or start from a preset.</li>'}</ul>
    ${latEditor(prof)}
    <p class="fine">Each weight is the points one unit of that stat is worth, so Fast Cast 10 means each 1% counts 10. Use a negative weight where lower is better: Damage taken, cast time, BP delay, or Enmity for cures. Changes apply only to this set.</p>
  </div>`;
}
function latEditor(prof) {
  // only list kinds of condition that some wearable item for this set actually has
  const seen = new Map();
  for (const sl of SLOTS)
    for (const it of candidates(sl.k, S.job, S.level))
      for (const l of it.lt || []) {
        const c = latCat(l);
        seen.set(c, (seen.get(c) || 0) + 1);
      }
  const rows = LAT_CATS.filter(([c]) => seen.has(c))
    .map(([c, lab]) => {
      const v = prof.lat[c] == null ? 'auto' : String(prof.lat[c]);
      const opt = (val, t) => `<option value="${val}"${v === val ? ' selected' : ''}>${t}</option>`;
      return `<li><span title="${seen.get(c)} items">${esc(lab)}</span><select data-lat="${c}" aria-label="${esc(lab)}">${opt('auto', 'Auto')}${opt('1', 'Always count')}${opt('0.5', 'Count half')}${opt('0', 'Never count')}</select></li>`;
    })
    .join('');
  return rows
    ? `<div><span class="rank-l">Latent and conditional effects</span><ul class="wlist lats">${rows}</ul>
    <p class="fine">Auto counts an effect only when its condition is known to be met here: your level, job and sub job, weapon drawn for engaged and weapon skill sets, sheathed for idle, your avatar, and the spell’s element when the set name says it. “Always count” assumes the condition is met, so you can rank for Firesday or for low HP; “Count half” treats it as up about half the time.</p></div>`
    : '';
}
function setOverride(w, label) {
  const def = profileDefault(S.sets.get(S.current).path, S.job);
  const old = S.overrides[S.current] || {};
  S.overrides[S.current] = { w, label: label || old.label || def.label, lat: old.lat };
  renderAll();
}
function weaponClassSelect(st) {
  const have = new Set(
    candidates('main', S.job, S.level)
      .map(it => it.sk)
      .filter(x => SKILL_NAME[x])
  );
  candidates('range', S.job, S.level).forEach(it => {
    if (RANGED_SKILLS.has(it.sk)) have.add(it.sk);
  });
  const auto = setWeaponClass(Object.assign({}, st, { wclass: null }));
  const opts = [...have]
    .sort((x, y) => az(SKILL_NAME[x], SKILL_NAME[y]))
    .map(x => `<option value="${x}"${+st.wclass === x ? ' selected' : ''}>${esc(SKILL_NAME[x])}</option>`)
    .join('');
  return `<label class="field">Weapon type<select id="wclassSel"><option value="">${auto ? 'Auto: ' + esc(SKILL_NAME[auto]) + ' (this weapon skill)' : 'Auto: highest ranked'}</option>${opts}</select></label>`;
}
// ---------- item details ----------
let DESCS = null;
async function loadDescs() {
  if (DESCS) return DESCS;
  try {
    const r = await fetch('descs.json?v=' + APPV);
    DESCS = await r.json();
  } catch (e) {
    DESCS = {};
  }
  return DESCS;
}
const bitsList = (mask, list) => list.filter(([id]) => (mask >> id) & 1).map(x => x[1]);
// the game's Rare and Ex marks
function rexBadges(it) {
  return (
    (it.rare ? '<span class="rx" title="Rare: you can only hold one">Rare</span>' : '') +
    (it.ex ? '<span class="rx" title="Exclusive: can’t be traded, sent or sold on the auction house">Ex</span>' : '')
  );
}
let CRAFTS = null;
async function loadCrafts() {
  if (CRAFTS) return CRAFTS;
  try {
    const r = await fetch('crafts.json?v=' + APPV);
    CRAFTS = await r.json();
  } catch (e) {
    CRAFTS = {};
  }
  return CRAFTS;
}
// the item's full name for wiki searches ("mst. jackcoat +2" → "Master Jackcoat +2" via the long log name)
const fullName = it => (it.enl ? it.enl.replace(/(^|[\s(\-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : it.n);
function whereToGet(it, crafts) {
  const q = encodeURIComponent(fullName(it));
  const craft = crafts[it.n];
  return `<h4>Where to get it</h4>
    ${craft ? `<p>Crafted: ${esc(craft)}.</p>` : ''}
    <p class="info-links"><a href="https://www.bg-wiki.com/index.php?search=${q}&title=Special%3ASearch&go=Go" target="_blank" rel="noopener">BG-Wiki</a> <span class="muted">drops, quests, vendors and recipes</span>${
      it.ex || it.noah
        ? ''
        : `<br>
    <a href="https://www.ffxiah.com/search/item?q=${q}" target="_blank" rel="noopener">FFXIAH</a> <span class="muted">retail auction prices</span>`
    }</p>
    ${it.ex ? '<p class="fine">Exclusive (Ex): it can’t be bought, traded or sent, so you have to get it yourself.</p>' : it.noah ? '<p class="fine">Can’t be sold on the auction house, but it can be traded.</p>' : ''}
    ${it.rare ? '<p class="fine">Rare: you can only hold one.</p>' : ''}`;
}
async function openDetails(name) {
  const it = findItem(name);
  if (!it) {
    toast('That item isn’t in the item list');
    return;
  }
  $('#infoDlg').hidden = false;
  $('#infoTitle').textContent = it.n;
  $('#infoBody').innerHTML = '<p class="muted">Loading…</p>';
  const [d, crafts] = await Promise.all([loadDescs(), loadCrafts()]);
  const jobs = JOBS.filter(j => (it.j >> jobId(j)) & 1);
  const slots = SLOTS.filter(s => (it.s >> s.b) & 1).map(s => s.L.replace(/^[LR]\. /, ''));
  const races = it.races && it.races !== 510 ? bitsList(it.races, RACES).join(', ') : 'All races';
  const stats = Object.entries(it.st)
    .filter(([k]) => STATL[k] || k.startsWith('p_'))
    .sort((p, q) => az(statLabel(p[0]), statLabel(q[0])));
  const own = stats.filter(([k]) => !k.startsWith('p_')),
    pet = stats.filter(([k]) => k.startsWith('p_'));
  const row = ([k, v]) =>
    `<tr${(it.hk || []).includes(k) ? ' class="hid"' : ''}><td>${esc(k === 'cv' ? 'Converts' : statLabel(k))}</td><td>${esc(k === 'cv' ? Math.abs(v) + (v > 0 ? ' HP to MP' : ' MP to HP') : String(v))}${PCT.has(k.replace(/^p_/, '')) ? '%' : ''}${(it.hk || []).includes(k) ? ' <span class="chip unknown">hidden</span>' : (it.unn || []).includes(k) ? ' <span class="chip unknown" title="The in-game text names this effect but gives no number; the amount is from LandSandBoat">amount not shown in game</span>' : ''}</td></tr>`;
  const prof = S.current && S.sets.get(S.current) ? profileFor(S.sets.get(S.current).path, S.job) : null;
  const lts = (it.lt || [])
    .map(l => {
      const a = prof ? latentState(l, prof) : null;
      return `<li><span class="chip ${a === true ? 'lat' : 'unknown'}">${isHiddenFx(l) ? 'Hidden' : 'Latent'}${prof ? ' · ' + (a === true ? 'on here' : a === false ? 'off here' : 'situational') : ''}</span> ${esc(l[2])}: ${esc(
        Object.entries(l[3])
          .map(([k, v]) => (k === 'perph' ? 'halves perpetuation' : statVal(k, v)))
          .join(', ')
      )}</li>`;
    })
    .join('');
  $('#infoBody').innerHTML = `
    ${it.enl ? `<p class="muted info-enl">${esc(it.enl)}</p>` : ''}
    <div class="info-tags">${rexBadges(it)}${it.hq ? `<span class="tag">${/ \+\d$/.test(it.n) ? '+' + it.hq : 'HQ'}</span>` : ''}${it.custom ? '<span class="tag">Custom</span>' : ''}${it.x || locksOf(it).length ? `<span class="tag no">${locksOf(it).length ? 'Also covers ' + esc(slotNames(locksOf(it))) : 'Locks other slots'}</span>` : ''}</div>
    <dl class="info-dl">
      <dt>Level</dt><dd>${it.l}${it.il ? ' · item level ' + it.il : ''}</dd>
      <dt>Slot</dt><dd>${esc([...new Set(slots)].join(', '))}</dd>
      ${it.sk && SKILL_NAME[it.sk] ? `<dt>Weapon</dt><dd>${esc(SKILL_NAME[it.sk])}${it.st.dmg ? ` · DMG ${it.st.dmg} · Delay ${it.st.delay}` : ''}</dd>` : ''}
      <dt>Jobs</dt><dd>${jobs.length >= 22 ? 'All jobs' : esc(jobs.join(' '))}</dd>
      <dt>Races</dt><dd>${esc(races)}</dd>
    </dl>
    <h4>In-game text</h4><pre class="info-text">${esc(d[it.n] || '(no description)')}</pre>
    <h4>Stats Swapsmith counts</h4>
    ${own.length ? `<table class="info-tbl">${own.map(row).join('')}</table>` : '<p class="muted">None on their own.</p>'}
    ${pet.length ? `<h4>Pet stats</h4><table class="info-tbl">${pet.map(row).join('')}</table>` : ''}
    ${lts ? `<h4>Latent and conditional effects</h4><ul class="info-lts">${lts}</ul>` : ''}
    ${gsOf(it)
      .map(
        g =>
          `<h4>Set: ${esc(g.name)}</h4><p>${esc(g.items.join(', '))}</p><p class="fine">${g.mods.map(([k, v]) => `${esc(k[0] === '_' ? k.slice(1).replace(/_/g, ' ') : statLabel(k))}: ${v.map((x, i) => `${g.min + i}${i === v.length - 1 && v.length > 1 && !g.max ? '+' : ''} pieces ${x}`).join(', ')}`).join(' · ')}. From LandSandBoat’s set list; ${g.title.includes('guess') ? 'its note says the value is a guess.' : 'retail may differ.'}</p>`
      )
      .join('')}
    ${it.custom ? '' : whereToGet(it, crafts)}
    ${it.custom ? '' : `<p class="own-line">${OWNED.set.has(it.n.toLowerCase()) ? `✓ In your gear list${S.charName ? ' for ' + esc(S.charName) : ''} <button class="mini" data-ownrm="${esc(it.n)}">Remove</button>` : `<button class="btn" data-ownadd="${esc(it.n)}">I have this</button> <span class="muted">Adds it to your gear list${S.charName ? ' for ' + esc(S.charName) : ''}</span>`}</p>`}`;
}
// ---------- render: output ----------
function renderOutput() {
  if (G()) {
    renderSave();
    return;
  }
  const r = exportFile();
  const st = S.current && S.sets.get(S.current);
  const text =
    S.view === 'macros' && S.outTab === 'set'
      ? macText()
      : S.view === 'deck' && S.outTab === 'set'
        ? deckOverlayLua()
        : S.outTab === 'set' && (S.view === 'rules' || S.view === 'setup')
          ? rulesLua() ||
            (S.view === 'setup'
              ? '-- Job setup is off. Turn on macro switching or lockstyle.'
              : '-- No active rules yet')
          : S.outTab === 'set' && st
            ? isLac()
              ? `sets[${luaStr(st.path.length === 1 ? st.path[0] : lacName(st.path), "'")}] = ${emitRHS(st, '')}`
              : `${pathExpr(st.path)} = ${emitRHS(st, '')}`
            : r.text;
  $('#out').textContent = text;
  $('#outName').textContent = fileName();
  {
    const g = $('#gsnSel');
    if (g) {
      const show = !isLac() && !isSharedFile();
      g.hidden = !show;
      if (show)
        g.innerHTML = `<option value="job"${gsNames() === 'job' ? ' selected' : ''}>Name: ${esc(S.job)}.lua</option><option value="name"${gsNames() === 'name' ? ' selected' : ''}>Name: ${esc(charNameOf() || 'Name')}_${esc(S.job)}.lua</option>`;
    }
  }
  const tb = document.querySelector('[data-tab="set"]');
  if (tb)
    tb.textContent =
      S.view === 'rules'
        ? 'Rules'
        : S.view === 'setup'
          ? 'Setup'
          : S.view === 'macros'
            ? 'Macro set'
            : S.view === 'deck'
              ? 'Deck file'
              : 'This set';
  $('#outInfo').textContent = S.source
    ? r.changed || r.added
      ? `${r.changed} set${r.changed === 1 ? '' : 's'} edited · ${r.added} added`
      : 'No changes yet'
    : `New ${fmtName(S.format)} file · ${S.order.length} sets`;
  document
    .querySelectorAll('[data-tab]')
    .forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === S.outTab)));
}
function renderTop() {
  document.body.dataset.mode = UI.mode;
  document
    .querySelectorAll('[data-uimode]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.uimode === UI.mode)));
  const oc = $('#ownCount');
  if (oc) oc.textContent = OWNED.items.length ? (OWNED.on ? OWNED.items.length + ', on' : OWNED.items.length) : '';
  const cs = $('#clientSum');
  if (cs)
    cs.textContent = isLac()
      ? 'Ashita (LuAshitacast)'
      : S.format === 'gs'
        ? 'Windower (plain GearSwap)'
        : 'Windower (GearSwap + Mote-Libs)';
  $('#job').value = S.job;
  $('#sub').value = S.sub;
  {
    const sl = $('#subLv');
    if (sl) {
      const v = S.sub ? subLevel() : 0;
      sl.textContent = v ? 'Lv ' + v : '';
      sl.title = v
        ? `${S.sub} at level ${v}: ${subRule() === '2:1' ? 'half your level' : subRule() === '3:2' ? 'two thirds of your level' : 'your level'}${masterLevel() && S.level >= 99 ? ` + ${Math.floor(masterLevel() / 5)} from ML${masterLevel()}` : ''}${recallLevel(S.sub) && recallLevel(S.sub) < subCap() ? `, capped by your ${S.sub} level (${recallLevel(S.sub)})` : ''}. Change it with “Set all job levels…”.`
        : '';
    }
  }
  $('#race').value = String(S.race || 0);
  $('#avatarCtl').hidden = !smnActive();
  $('#avatar').value = S.avatar;
  if (document.activeElement !== $('#level')) $('#level').value = S.level;
  $('#charName').value = charNameOf();
  if (document.activeElement !== $('#server')) renderServer();
  document
    .querySelectorAll('[data-fmt]')
    .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fmt === S.format)));
  $('#srcName').textContent = S.source ? S.source.name : 'New file (generated)';
  const modes =
    S.modes && Object.keys(S.modes).length
      ? Object.entries(S.modes)
          .map(([k, v]) => `<span class="mode"><b>${esc(k)}</b> ${esc(v.join(' / '))}</span>`)
          .join('')
      : '';
  $('#modes').innerHTML = modes;
  $('#modes').hidden = !modes;
}
// Re-rendering rebuilds the panes, which would put every scrolled list back at the top. Scroll positions are
// kept across a render as long as you're still on the same tab and set (switching to another one starts at the top).
let SCROLL_CTX = null;
function scrollPath(el) {
  const parts = [];
  for (let n = el; n && n !== document.body; ) {
    if (n.id) {
      parts.unshift('#' + n.id);
      return parts;
    }
    const p = n.parentElement;
    if (!p) break;
    parts.unshift([n.tagName, [...p.children].indexOf(n)]);
    n = p;
  }
  parts.unshift(null);
  return parts;
}
function scrollFind(path) {
  let n = path[0] ? document.getElementById(path[0].slice(1)) : document.body;
  for (const step of path.slice(1)) {
    if (!n) return null;
    const c = n.children[step[1]];
    if (!c || c.tagName !== step[0]) return null;
    n = c;
  }
  return n;
}
let SCROLL_BUSY = false;
function keepScroll(render) {
  if (SCROLL_BUSY) return render(); // already inside a render that keeps scroll
  SCROLL_BUSY = true;
  try {
    keepScrollRun(render);
  } finally {
    SCROLL_BUSY = false;
  }
}
function keepScrollRun(render) {
  let file = '';
  try {
    file = FILES.cur;
  } catch (e) {}
  const ctx = S.view + '|' + (S.view === 'sets' ? S.current : '') + '|' + file,
    same = ctx === SCROLL_CTX,
    saved = [];
  SCROLL_CTX = ctx;
  if (same)
    for (const el of document.querySelectorAll('body *'))
      if ((el.scrollTop > 0 || el.scrollLeft > 0) && !el.closest('.overlay, #ctxMenu'))
        saved.push([scrollPath(el), el.scrollTop, el.scrollLeft]);
  const winY = scrollY;
  render();
  if (!same) return;
  for (const [path, top, left] of saved) {
    const el = scrollFind(path);
    if (el) {
      el.scrollTop = top;
      el.scrollLeft = left;
    }
  }
  if (scrollY !== winY) scrollTo(scrollX, winY);
}
function renderAll() {
  {
    const cur = S.current && S.sets.get(S.current);
    DW_SET = !!(cur && isWeaponSetPath(cur.path) && weaponSetSub(weaponSetName(cur.path)) === 'weapon');
  }
  recordStep();
  keepScroll(() => {
    renderTop();
    renderTree();
    renderEditor();
    renderOutput();
  });
  persist();
  undoButtons();
}

// ---------- picker ----------
let PK = null,
  pkAZ = false,
  pkMain = null;
let pkHi = false,
  pkUnowned = false;
function openPicker(slotK) {
  const st = S.sets.get(S.current);
  if (!st) return;
  PK = { slot: slotK, q: '', all: false, mine: false, az: pkAZ, hi: pkHi, unowned: pkUnowned };
  $('#pkSort').value = PK.az ? 'az' : 'best';
  const cur = st.gear[slotK];
  $('#pkTitle').textContent = SLOT[slotK].L + ' · ' + setLabel(st.path);
  $('#pkSearch').value = '';
  $('#pkAll').checked = false;
  $('#pkMine').checked = false;
  $('#pkHi').checked = !!PK.hi;
  $('#pkUnowned').checked = !!PK.unowned;
  $('#pkUnownedL').hidden = !ownedActive();
  $('#pkName').value = cur && !cur.special ? cur.expr || cur.name : '';
  $('#pkAug').value = cur && cur.aug ? cur.aug.join('\n') : '';
  $('#picker').hidden = false;
  renderPicker();
  setTimeout(() => $('#pkSearch').focus(), 30);
}
function namesInFile() {
  const out = new Set();
  S.sets.forEach(st => {
    for (const k in st.gear) if (st.gear[k] && st.gear[k].name) out.add(String(st.gear[k].name).toLowerCase());
  });
  return out;
}
function renderPicker() {
  const st = S.sets.get(S.current);
  if (!st || !PK) return;
  const prof = profileFor(st.path, S.job);
  $('#pkProf').textContent = 'Ranked for ' + prof.label + ' · ' + S.job + ' Lv ' + S.level + '';
  let capNote = '';
  const resP = resolveGear(st);
  pkMain = PK.slot === 'sub' && resP.main ? findItem(resP.main.name) : null;
  if (PK.slot === 'sub')
    capNote += pkMain
      ? ` · Main: ${pkMain.n} (${{ h2h: 'hand-to-hand', '2h': 'two-handed', '1h': 'one-handed' }[mainKind(pkMain)] || 'weapon'}), so only ${{ h2h: 'nothing', '2h': 'grips', '1h': hasDualWield() ? 'shields and off-hand weapons' : 'shields' }[mainKind(pkMain)] || 'matching items'} fit`
      : ' · Set a Main weapon to see only Sub items that fit with it';
  if (prof.cap != null) {
    const res = resolveGear(st);
    let others = 0;
    for (const sl of SLOTS)
      if (sl.k !== PK.slot && res[sl.k]) {
        const di = findItem(res[sl.k].name);
        if (di) others += Math.max(0, perpRed(di, prof, sl.k));
      }
    prof.capLeft = Math.max(0, prof.cap - others);
    capNote = ` · Perpetuation: ${prof.capCost} MP/tick for ${prof.capFor} (it never drops below 1), ${others} already cancelled by other slots, ${prof.capLeft} more helps`;
  }
  const cappedK = Object.keys(STAT_CAPS).filter(k => prof.w[k]);
  if (cappedK.length) {
    prof.capsLeft = {};
    const notes = [];
    for (const k of cappedK) {
      let o = 0;
      for (const sl of SLOTS)
        if (sl.k !== PK.slot && resP[sl.k]) {
          const di = findItem(resP[sl.k].name);
          if (di) o += Math.max(0, capGood(prof, k, effStats(di, prof, sl.k)[k] || 0));
        }
      prof.capsLeft[k] = Math.max(0, STAT_CAPS[k] - o);
      notes.push(`${capLabel[k]} ${o}/${STAT_CAPS[k]}${k === 'dt' || k === 'bpdelay' || k === 'bpdelay2' ? '' : '%'}`);
    }
    capNote += ' · From other slots: ' + notes.join(', ');
  }
  const wcP = setWeaponClass(st);
  if (wcP && ((PK.slot === 'main' && !RANGED_SKILLS.has(wcP)) || (PK.slot === 'range' && RANGED_SKILLS.has(wcP))))
    capNote += ` · Weapon type: ${SKILL_NAME[wcP]} first`;
  let list;
  IGNORE_OWNED = !!PK.unowned;
  try {
    list = ranked(PK.slot, prof, { all: PK.all, keepZero: true, capsLeft: prof.capsLeft, level: PK.hi ? 99 : null });
  } finally {
    IGNORE_OWNED = false;
  }
  if (wcP && ((PK.slot === 'main' && !RANGED_SKILLS.has(wcP)) || (PK.slot === 'range' && RANGED_SKILLS.has(wcP))))
    list = list.filter(x => x[0].sk === wcP).concat(list.filter(x => x[0].sk !== wcP));
  const sitInfo = new Map();
  let sitTop = null;
  if (!S.situational)
    for (const [it, sc] of list) {
      const se = sitExtra(it, prof, PK.slot);
      if (se.extra) {
        sitInfo.set(it, se);
        if (!it.x && canWear(it, PK.slot, S.job, S.level) && (!sitTop || sc + se.extra > sitTop[1]))
          sitTop = [it, sc + se.extra];
      }
    }
  const q = PK.q.trim().toLowerCase();
  if (!S.situational && !q && !PK.all)
    list = list
      .filter(([it, sc]) => sc > 0 || sitInfo.has(it))
      .concat(list.filter(([it, sc]) => !(sc > 0 || sitInfo.has(it))));
  if (q) list = list.filter(([it]) => it.n.toLowerCase().includes(q) || (it.enl && it.enl.toLowerCase().includes(q)));
  if (PK.mine) {
    const mine = namesInFile();
    list = list.filter(([it]) => mine.has(it.n.toLowerCase()) || (it.enl && mine.has(it.enl.toLowerCase())));
  }
  const top = list.length ? Math.max(1, list[0][1]) : 1;
  const mine = namesInFile();
  const cur = st.gear[PK.slot];
  const curName = cur ? String(cur.name).toLowerCase() : '';
  if (PK.slot === 'sub' && pkMain)
    list = list.filter(x => !subProblem(x[0], pkMain)).concat(list.filter(x => subProblem(x[0], pkMain)));
  const pkRange = PK.slot === 'ammo' && resP.range && !resP.range.special ? findItem(resP.range.name) : null;
  if (pkRange)
    list = list
      .filter(x => !ammoProblem(x[0], pkRange, prof))
      .concat(list.filter(x => ammoProblem(x[0], pkRange, prof)));
  if (PK.az) list = list.slice().sort((p, q) => az(p[0].n, q[0].n));
  const shown = list.slice(0, PK.az ? 400 : 120);
  const ptIt =
    PARTNER[PK.slot] && resolveGear(st)[PARTNER[PK.slot]] ? findItem(resolveGear(st)[PARTNER[PK.slot]].name) : null;
  let bestIdx = list.findIndex(
    x =>
      x[1] > 0 &&
      !x[0].x &&
      canWear(x[0], PK.slot, S.job, S.level) &&
      !clash(x[0], ptIt) &&
      !(PK.slot === 'sub' && pkMain && subProblem(x[0], pkMain)) &&
      !(pkRange && ammoProblem(x[0], pkRange, prof))
  );
  $('#pkList').innerHTML =
    shown
      .map(([it, sc], i) => {
        const partnerIt = PARTNER[PK.slot] ? resolveGear(st)[PARTNER[PK.slot]] || null : null;
        const taken = partnerIt && it.rare && findItem(partnerIt.name) === it;
        const pairing =
          PK.slot === 'sub' && pkMain ? subProblem(it, pkMain) : pkRange ? ammoProblem(it, pkRange, prof) : null;
        const wear = canWear(it, PK.slot, S.job, S.level) && !taken && !pairing;
        const chips = contributions(it, prof, PK.slot)
          .map(([k, v, , lat]) =>
            k === '_bonus'
              ? `<span class="sc bonus">${esc(typeof v === 'string' && v ? v : 'Enhances action')}</span>`
              : `<span class="sc${lat ? ' lat' : ''}">${esc(statVal(k, v))}${lat ? ' ◆' : ''}</span>`
          )
          .join('');
        const lts = (it.lt || [])
          .map(l => {
            const f = latentFactor(l, prof, PK.slot);
            const a = latentState(l, prof, PK.slot);
            const forced = prof.lat[latCat(l)] != null && prof.lat[latCat(l)] !== 'auto';
            const cls = f >= 1 ? 'on' : f > 0 ? 'on half' : a === null ? 'sit' : 'off';
            const why = forced
              ? `Counted at ${Math.round(f * 100)}% (your setting for this set)`
              : a === true
                ? 'Active here'
                : a === false
                  ? 'Not active here'
                  : f
                    ? 'Situational, counted'
                    : 'Situational, not counted';
            const kind = isHiddenFx(l) ? 'Hidden' : 'Latent';
            const vals = Object.entries(l[3])
              .map(([k, v]) => (k === 'perph' ? 'halves perpetuation' : statVal(k, v)))
              .join(', ');
            return `<span class="lt ${cls}" title="${why}">${kind} · ${esc(l[2])}: ${esc(vals)}${f > 0 && f < 1 ? ' (½)' : ''}</span>`;
          })
          .join('');
        const hks = (it.hk || []).length
          ? `<span class="lt hid" title="Always on. Read from LandSandBoat’s item data because the in-game text doesn’t show it (a hidden effect) or words it in a way Swapsmith doesn’t parse.">Hidden or unlisted · always on: ${esc(it.hk.map(k => statVal(k, it.st[k])).join(', '))}</span>`
          : '';
        const unns = (it.unn || []).length
          ? `<span class="lt" title="The in-game text names the effect without a number; the amount is from LandSandBoat">${esc(it.unn.map(k => statVal(k, it.st[k])).join(', '))} · amount from LandSandBoat</span>`
          : '';
        const pct = Math.max(0, Math.min(100, (sc / top) * 100));
        const si = sitInfo.get(it);
        const sitPct = si ? Math.max(0, Math.min(100 - pct, (si.extra / top) * 100)) : 0;
        return `<li><button class="pk-row${it.n.toLowerCase() === curName ? ' cur' : ''}${wear ? '' : ' nowear'}" data-pick="${esc(it.n)}">
      <span class="pk-n">${esc(it.n)}${i === bestIdx ? '<span class="tag best">Best</span>' : ''}${sitTop && sitTop[0] === it && sitTop[1] > (list[bestIdx] ? list[bestIdx][1] : 0) ? '<span class="tag sitb">Best situational</span>' : ''}${mine.has(it.n.toLowerCase()) ? '<span class="tag mine">In file</span>' : ''}${it.custom ? '<span class="tag">Custom</span>' : ''}${it.x || locksOf(it).length ? `<span class="tag no">${locksOf(it).length ? 'Also covers ' + esc(slotNames(locksOf(it))) : 'Locks other slots'}</span>` : ''}${it.hq ? `<span class="tag">${/ \+\d$/.test(it.n) ? '+' + it.hq : 'HQ'}</span>` : ''}${rexBadges(it)}${
        gsOf(it).length
          ? `<span class="tag" title="${esc(
              gsOf(it)
                .map(g => g.title)
                .join('; ')
            )}">Set: ${esc(gsOf(it)[0].name)}</span>`
          : ''
      }${
        it.races && it.races !== 510
          ? `<span class="tag${raceOk(it) ? '' : ' no'}">${esc(
              RACES.filter(r => (it.races >> r[0]) & 1)
                .map(r => r[1])
                .join(', ')
            )} only</span>`
          : ''
      }${taken ? `<span class="tag no">Already in ${SLOT[PARTNER[PK.slot]].L}</span>` : ''}${pairing ? `<span class="tag no">${esc(pairing)}</span>` : ''}${PK.slot === 'sub' ? `<span class="tag">${{ shield: 'Shield', grip: 'Grip', weapon: 'Off-hand weapon' }[subKind(it)]}</span>` : ''}${!wear ? (it.l > S.level && canWear(it, PK.slot, S.job, 99) && !taken && !pairing ? `<span class="tag lvl" title="You can plan with it now; it’s flagged in the set until you reach level ${it.l}">Needs Lv ${it.l}</span>` : '<span class="tag no">Not wearable</span>') : ''}${PK.unowned && ownedActive() && !ownedOk(it) && !OWNED.set.has(it.n.toLowerCase()) ? '<span class="tag">Not owned</span>' : ''}</span>
      <span class="pk-lv">Lv ${it.l}${it.il ? ' · iLv ' + it.il : ''}</span>
      <span class="pk-bar"><span style="width:${pct.toFixed(1)}%"></span>${sitPct ? `<span class="sitbar" style="width:${sitPct.toFixed(1)}%"></span>` : ''}</span>
      <span class="pk-st">${chips || (si ? '' : '<span class="sc muted">No ranked stats</span>')}${si ? `<span class="sc sit">▲ when ${esc(si.label)}</span>` : ''}</span>${lts || hks || unns ? `<span class="pk-lt">${hks}${unns}${lts}</span>` : ''}
    </button><button class="pk-info" data-info="${esc(it.n)}" title="Full stats" aria-label="Full stats for ${esc(it.n)}">ⓘ</button></li>`;
      })
      .join('') || '<li class="empty">No items match. Type a name below to use it anyway.</li>';
  if (capNote) $('#pkProf').textContent += capNote;
  $('#pkCount').textContent =
    list.length > shown.length
      ? `Showing ${shown.length} of ${list.length}`
      : `${list.length} item${list.length === 1 ? '' : 's'}`;
}
function setSlot(slotK, item) {
  const st = S.sets.get(S.current);
  if (!st) return;
  if (item) {
    item.dirty = true;
    delete item.raw;
    st.gear[slotK] = item;
  } else delete st.gear[slotK];
  renderAll();
}
function closePicker() {
  $('#picker').hidden = true;
  PK = null;
}

// ---------- zip (store) for download ----------
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
// ---------- in-game macros (FINAL FANTASY XI/USER/<id>/mcr*.dat) ----------
// Layout, from POLUtils' macro manager: a .dat is 4 bytes version (1), 4 bytes unknown, 16 bytes MD5 of the rest, then
// 20 macros (Ctrl 1-10, Alt 1-10) of 380 bytes: 4 bytes unknown, 6 lines of 61 bytes, a 10-byte name. Book b, set s is
// mcr<(b-1)*10+(s-1)>.dat, with 0 written as plain mcr.dat. Book titles: mcr.ttl (books 1-20) and mcr_2.ttl (21-40), 16 bytes each.
function md5(bytes) {
  const K = [],
    S4 = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const len = bytes.length,
    n = ((len + 8) >> 6) + 1,
    M = new Uint32Array(n * 16);
  for (let i = 0; i < len; i++) M[i >> 2] |= bytes[i] << ((i % 4) * 8);
  M[len >> 2] |= 0x80 << ((len % 4) * 8);
  M[n * 16 - 2] = (len * 8) >>> 0;
  M[n * 16 - 1] = Math.floor(len / 536870912);
  let a0 = 0x67452301,
    b0 = 0xefcdab89,
    c0 = 0x98badcfe,
    d0 = 0x10325476;
  for (let o = 0; o < M.length; o += 16) {
    let A = a0,
      B = b0,
      C = c0,
      D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const s = S4[(i >> 4) * 4 + (i % 4)],
        t = (A + F + K[i] + M[o + g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + ((t << s) | (t >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }
  const out = new Uint8Array(16);
  [a0, b0, c0, d0].forEach((v, i) => {
    for (let j = 0; j < 4; j++) out[i * 4 + j] = (v >>> (8 * j)) & 255;
  });
  return out;
}
const AT = { byId: {}, byName: {} };
// which Blood Pacts each avatar has and which Ready moves each jug pet has (LandSandBoat pet and skill lists)
const PETMOVES = { avatars: {}, jugs: {} };
async function loadPetMoves() {
  if (Object.keys(PETMOVES.jugs).length) return;
  try {
    const r = await fetch('petmoves.json?v=' + APPV);
    Object.assign(PETMOVES, await r.json());
  } catch (e) {}
}
async function loadAT() {
  if (Object.keys(AT.byId).length) return;
  try {
    const r = await fetch('at.json?v=' + APPV);
    AT.byId = await r.json();
    for (const k in AT.byId) if (!(AT.byId[k].toLowerCase() in AT.byName)) AT.byName[AT.byId[k].toLowerCase()] = +k;
  } catch (e) {}
}
const SJ = (() => {
  try {
    return new TextDecoder('shift_jis');
  } catch (e) {
    return null;
  }
})();
// bytes → text: plain ASCII as is, auto-translate phrases as «Phrase», anything else kept as «#hex» so it survives a save
function macDecode(b) {
  let s = '',
    i = 0;
  while (i < b.length && b[i]) {
    const c = b[i];
    if (c === 0xfd && i + 5 < b.length && b[i + 5] === 0xfd) {
      const id = b[i + 1] === 2 ? (b[i + 3] << 8) | b[i + 4] : -1,
        nm = id >= 0 && AT.byId[id];
      s += nm ? `«${nm}»` : `«#${[...b.slice(i + 1, i + 5)].map(x => x.toString(16).padStart(2, '0')).join('')}»`;
      i += 6;
      continue;
    }
    if (c >= 0x20 && c < 0x7f) {
      s += String.fromCharCode(c);
      i++;
      continue;
    }
    let j = i;
    while (j < b.length && b[j] && !(b[j] >= 0x20 && b[j] < 0x7f) && b[j] !== 0xfd) j++;
    const run = b.slice(i, Math.max(j, i + 1));
    s += `«$${[...run].map(x => x.toString(16).padStart(2, '0')).join('')}»`;
    i = Math.max(j, i + 1);
  }
  return s;
}
function macEncode(text) {
  const out = [];
  const re = /«([^»]*)»/g;
  let last = 0,
    m;
  const ascii = t => {
    for (const ch of t) {
      const c = ch.charCodeAt(0);
      out.push(c >= 0x20 && c < 0x7f ? c : 0x3f);
    }
  };
  while ((m = re.exec(text))) {
    ascii(text.slice(last, m.index));
    last = re.lastIndex;
    const v = m[1];
    if (/^#[0-9a-f]{8}$/i.test(v)) {
      out.push(
        0xfd,
        ...v
          .slice(1)
          .match(/../g)
          .map(h => parseInt(h, 16)),
        0xfd
      );
      continue;
    }
    if (/^\$([0-9a-f]{2})+$/i.test(v)) {
      out.push(
        ...v
          .slice(1)
          .match(/../g)
          .map(h => parseInt(h, 16))
      );
      continue;
    }
    const id = AT.byName[v.toLowerCase()];
    if (id != null) out.push(0xfd, 2, 2, (id >> 8) & 255, id & 255, 0xfd);
    else ascii('«' + v + '»');
  }
  ascii(text.slice(last));
  return out;
}
const macBytes = t => macEncode(t).length;
const MAC_LINE = 60,
  MAC_NAME = 8;
const macFileName = (b, s) => {
  const i = (b - 1) * 10 + (s - 1);
  return 'mcr' + (i ? i : '') + '.dat';
};
const blankMacro = () => ({ n: '', l: ['', '', '', '', '', ''] });
function parseMacroDat(buf) {
  const b = new Uint8Array(buf);
  if (b.length !== 7624) throw new Error('not a macro file (wrong size)');
  const dv = new DataView(b.buffer, b.byteOffset);
  if (dv.getUint32(0, true) !== 1) throw new Error('not a macro file');
  const data = b.slice(24),
    sum = md5(data),
    ok = sum.every((x, i) => x === b[8 + i]);
  const mac = [];
  for (let m = 0; m < 20; m++) {
    const o = m * 380,
      lines = [];
    for (let l = 0; l < 6; l++) lines.push(macDecode(data.slice(o + 4 + l * 61, o + 4 + (l + 1) * 61)));
    mac.push({ n: macDecode(data.slice(o + 370, o + 380)), l: lines });
  }
  return { mac, ok };
}
function buildMacroDat(mac) {
  const b = new Uint8Array(7624),
    dv = new DataView(b.buffer);
  dv.setUint32(0, 1, true);
  for (let m = 0; m < 20; m++) {
    const o = 24 + m * 380,
      x = mac[m] || blankMacro();
    for (let l = 0; l < 6; l++) b.set(macEncode(x.l[l] || '').slice(0, MAC_LINE), o + 4 + l * 61);
    b.set(macEncode(x.n || '').slice(0, MAC_NAME), o + 370);
  }
  b.set(md5(b.slice(24)), 8);
  return b;
}
function parseTitles(buf) {
  const b = new Uint8Array(buf);
  if ((b.length - 24) % 16) throw new Error('not a title file');
  const out = [];
  for (let i = 24; i < b.length; i += 16) out.push(macDecode(b.slice(i, i + 16)));
  return out;
}
function buildTitles(list) {
  const b = new Uint8Array(24 + 16 * list.length),
    dv = new DataView(b.buffer);
  dv.setUint32(0, 1, true);
  list.forEach((t, i) => b.set(macEncode(t || '').slice(0, 15), 24 + i * 16));
  b.set(md5(b.slice(24)), 8);
  return b;
}
// what Swapsmith keeps: per character, only the sets you've opened or edited
const MKEY = () => 'swapsmith.macros.' + (S.charName || '');
const MAC = { d: null, book: 1, set: 1, sel: 0 };
function macData() {
  if (!MAC.d || MAC.d._k !== MKEY()) {
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(MKEY()) || 'null');
    } catch (e) {}
    MAC.d = Object.assign({ titles: null, titlesDirty: false, sets: {}, dirty: {} }, d || {}, { _k: MKEY() });
  }
  return MAC.d;
}
function macSave() {
  const d = macData();
  try {
    const c = Object.assign({}, d);
    delete c._k;
    localStorage.setItem(MKEY(), JSON.stringify(c));
  } catch (e) {
    toast('Could not save macros in this browser');
  }
}
const macKey = (b, s) => b + ',' + s;
const macSetOf = (b, s) => macData().sets[macKey(b, s)] || null;
function macEnsure(b, s) {
  const d = macData(),
    k = macKey(b, s);
  if (!d.sets[k]) d.sets[k] = Array.from({ length: 20 }, blankMacro);
  return d.sets[k];
}
async function importMacroFiles(files) {
  await loadAT();
  const d = macData();
  let n = 0,
    bad = [],
    warn = [];
  for (const f of files) {
    const nm = f.name.toLowerCase(),
      buf = await f.arrayBuffer();
    try {
      let m = /^mcr(\d*)\.dat$/.exec(nm);
      if (m) {
        const i = m[1] ? +m[1] : 0,
          b = Math.floor(i / 10) + 1,
          s = (i % 10) + 1;
        if (b > 40) continue;
        const r = parseMacroDat(buf);
        d.sets[macKey(b, s)] = r.mac;
        delete d.dirty[macKey(b, s)];
        if (!r.ok) warn.push(f.name);
        n++;
        continue;
      }
      m = /^mcr(_2)?\.ttl$/.exec(nm);
      if (m) {
        const t = parseTitles(buf),
          base = m[1] ? 20 : 0;
        d.titles = d.titles || Array(40).fill('');
        t.slice(0, 20).forEach((x, i) => (d.titles[base + i] = x));
        n++;
        continue;
      }
      bad.push(f.name);
    } catch (e) {
      bad.push(f.name + ' (' + e.message + ')');
    }
  }
  macSave();
  toast(
    `Read ${n} macro file${n === 1 ? '' : 's'}` +
      (bad.length ? `; skipped ${bad.length}` : '') +
      (warn.length ? `; ${warn.length} had a bad checksum (read anyway)` : '')
  );
}
// what to put in a macro: this job's spells, abilities and weapon skills, this file's sets, and Swapsmith's own commands
// who a spell goes on, from its skill and name (the spell data has no target field)
const SONG_DEBUFF_RE =
  /^(Foe Lullaby|Horde Lullaby|.*Requiem|.*Threnody|.*Elegy|Magic Finale|Maiden's Virelai|Pining Nocturne)/;
const SELF_ENH =
  /^(Teleport-|Recall-|Warp$|Escape$|Protectra|Shellra|Bar|Stoneskin|Blink|Aquaveil|Phalanx|En[a-z]+( II)?$|.*Spikes|Reraise|Klimaform|.*storm( II)?$|Temper|Gain-|Boost-|Crusade|Utsusemi|Tonko|Monomi|Migawari|Kakka|Myoshu|Gekka|Yain)/;
const tgtOf = sp => {
  const [n, sk] = sp;
  if (sk === 'Summoning Magic' || /^Indi-/.test(n)) return '<me>';
  if (/^Geo-/.test(n)) return '<bt>';
  if (sk === 'Singing') return SONG_DEBUFF_RE.test(n) ? '<t>' : '<me>';
  if (sk === 'Blue Magic') return /^(Buff|SkillBasedBuff|Healing)$/.test(BLU_OF[n] || '') ? '<me>' : '<t>';
  if (SELF_ENH.test(n)) return '<me>';
  // <stal> cycles your party and alliance; raising and Tractor can be for anyone, so those keep <stpc>
  if (n === 'Tractor' || /^(Raise|Arise)/.test(n)) return '<stpc>';
  if (sk === 'Healing Magic' || sk === 'Enhancing Magic') return '<stal>';
  return '<t>';
};
const spellTgt = n => {
  const s = (META.spells || []).find(x => x[0] === n);
  return s ? tgtOf(s) : '<t>';
};
// the Insert list, narrowed by the kind picker and the filter words (every word has to appear in the name or the command)
function macInsert(t) {
  const opt = t.selectedOptions[0];
  if (!opt || !t.value) return;
  const set = macEnsure(MAC.book, MAC.set),
    m = set[MAC.sel];
  const add = t.value.split('\n'),
    free = m.l.map((x, j) => (x.trim() ? -1 : j)).filter(j => j >= 0);
  if (free.length < add.length) {
    toast(
      add.length > 1
        ? `That needs ${add.length} empty lines and this macro has ${free.length}. Pick an empty button, or clear some lines.`
        : 'All 6 lines are used. Clear one first.'
    );
    t.value = '';
    return;
  }
  macSnap(MAC.book, MAC.set);
  add.forEach((x, j) => {
    m.l[free[j]] = x;
  });
  const nm = opt.dataset.n;
  if (!m.n && nm) m.n = nm.slice(0, MAC_NAME);
  if (!m.n)
    m.n = (opt.textContent || '')
      .replace(/ · .*$/, '')
      .replace(/^(Any-job|Weapons|Switch): /, '')
      .replace(/[^A-Za-z0-9 ]/g, '')
      .slice(0, MAC_NAME);
  macTouch();
  const refocus = !!t.size;
  renderMacros();
  toast(`Added to ${MAC.sel < 10 ? 'Ctrl' : 'Alt'} ${((MAC.sel % 10) + 1) % 10}`);
  if (refocus) {
    const f = $('#macFind');
    if (f) {
      f.focus();
      f.select();
    }
  }
}
function macInsOpts(ins) {
  const words = (MAC.find || '').toLowerCase().split(/\s+/).filter(Boolean),
    hit = (v, t) => words.every(w => (t + ' ' + v).toLowerCase().includes(w));
  let n = 0;
  const html = ins
    .filter(([g]) => !MAC.cat || g === MAC.cat)
    .map(([g, l]) => {
      const m = l.filter(([v, t]) => hit(v, t));
      n += m.length;
      return m.length
        ? `<optgroup label="${esc(g)}">${m.map(([v, t, nm]) => `<option value="${esc(v)}"${nm ? ` data-n="${esc(nm)}"` : ''}>${esc(t)}</option>`).join('')}</optgroup>`
        : '';
    })
    .join('');
  return (
    (MAC.find || MAC.cat ? '' : '<option value="">— pick what to add —</option>') +
    (n ? html : `<option value="" disabled>Nothing matches “${esc(MAC.find)}”</option>`)
  );
}
// macro button name for a weapon skill: Blade: Jin and Tachi: Gekko go by their own name (Jin, Gekko)
const wsMacName = n =>
  n
    .replace(/^(Blade|Tachi): /, '')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .slice(0, MAC_NAME);
// o.subs / o.future: the Stream Deck tab asks for exactly the sub job it's laying out, and nothing "not yet"
function macInsertOptions(o = {}) {
  const L = isLac(),
    q = s => `"${s}"`,
    out = []; // names always in quotes, the way the game's own menus write them
  const subs = o.subs || macSubs(),
    mjob = jobId(S.job);
  // where a spell comes from: your main job, or the lowest-level of the sub jobs you picked for this list
  // with "show what I can't use yet" on, anything the job (or a picked sub) ever gets is listed, marked "not yet"
  const F = o.future != null ? o.future : macFuture();
  const spFrom = s => {
    const a = s[3][mjob];
    if (mainSpOk(a)) return { lv: a };
    let best = null;
    for (const j of subs) {
      const b = subSpLv(s, j);
      if (b != null && b <= subLvOf(j) && (!best || b < best.lv)) best = { lv: b, sub: j };
    }
    if (best || !F) return best;
    if (a != null) return { lv: a, later: true };
    // a sub job only ever reaches your sub job cap at level 99 (half, 2/3 or all of it, plus master levels), so nothing above that
    for (const j of subs) {
      const b = subSpLv(s, j);
      if (b != null && b <= subCap(99) && (!best || b < best.lv)) best = { lv: b, sub: j, later: true };
    }
    return best;
  };
  const sp = (META.spells || []).filter(s => !UNLEARNABLE_SP.has(s[0]) && spFrom(s)).sort((a, b) => az(a[0], b[0]));
  // spells by skill, so a mage's list splits into Healing, Elemental and so on
  const spLv = s => {
    const f = spFrom(s);
    return (f.sub ? `/${f.sub} Lv ${f.lv}` : lvTag(f.lv)) + (f.later ? ' (not yet)' : '');
  };
  for (const sk of [...new Set(sp.map(s => s[1] || 'Other'))].sort(az))
    out.push([
      `Spells · ${sk}`,
      sp
        .filter(s => (s[1] || 'Other') === sk)
        .map(s => [
          `/ma ${q(s[0])} ${tgtOf(s)}`,
          `${s[0]} · ${spLv(s)}${SPDESC[s[0]] ? ' — ' + SPDESC[s[0]] : ''}`,
          s[0].replace(/[^A-Za-z0-9 ]/g, '').slice(0, MAC_NAME)
        ])
    ]);
  // abilities the job (or sub, at half level and not main-only) has by now, lowest level first; pet moves go through /pet
  const mj = jobId(S.job),
    subIds = new Map(subs.map(j => [jobId(j), j]));
  const jaSub = j => (j[2] === mj ? null : subIds.get(j[2]));
  const jaNow = j =>
    (j[2] === mj && (j[3] || 1) <= S.level) || (subIds.has(j[2]) && !j[4] && (j[3] || 1) <= subLvOf(subIds.get(j[2])));
  const jas = (META.ja || [])
    .filter(j => jaNow(j) || (F && (j[2] === mj || (subIds.has(j[2]) && !j[4] && (j[3] || 1) <= subCap(99)))))
    .filter((j, i, a) => a.findIndex(x => x[0] === j[0]) === i) // a sub's copy of an ability your main job already has
    .sort((a, b) => !!jaSub(a) - !!jaSub(b) || (a[3] || 0) - (b[3] || 0) || az(a[0], b[0]));
  const tgtJA = j =>
    /Steal|Mug|Provoke|Jump|Shadowbind|Quick Draw|Shot$|Step|Flourish|Animated|Box Step|Chi Blast|Sneak|Tomahawk|Angon|Despoil|Feral|Gauge|Charm|Snarl/i.test(
      j[0] + ' ' + j[1]
    )
      ? '<t>'
      : /Waltz/.test(j[0]) && !/Divine Waltz|Healing Waltz/.test(j[0])
        ? '<stal>'
        : '<me>';
  // menu headings (Sambas, Steps, Blood Pact: Rage, Phantom Roll...) aren't abilities you can type
  const MENU =
    /^(Sambas|Waltzes|Jigs|Steps|Flourishes I+|Stratagems|Phantom Roll|Quick Draw|Rune Enchantment|Ward|Effusion|Blood Pact: (Rage|Ward)|Ready)$/;
  const pet = jas.filter(j => /^(BloodPact|Monster)/.test(j[1] || '') || (j[1] === 'PetCommand' && !MENU.test(j[0]))),
    own = jas.filter(j => !/^(BloodPact|Monster|PetCommand)/.test(j[1] || '') && !MENU.test(j[0]));
  // the game's own sub-menus get their own groups: Phantom Rolls, Quick Draw, Sambas, Waltzes, Steps, Flourishes, Stratagems, Runes...
  const JA_GROUP = {
    CorsairRoll: 'Phantom Rolls',
    CorsairShot: 'Quick Draw',
    Samba: 'Sambas',
    Waltz: 'Waltzes',
    Jig: 'Jigs',
    Step: 'Steps',
    Flourish1: 'Flourishes',
    Flourish2: 'Flourishes',
    Flourish3: 'Flourishes',
    Scholar: 'Stratagems',
    Rune: 'Runes',
    Ward: 'Wards',
    Effusion: 'Effusions'
  };
  const jaGroup = j => JA_GROUP[j[1]] || (/ Maneuver$/.test(j[0]) ? 'Maneuvers' : 'Job abilities');
  const jaOpt = j => [
    `/ja ${q(j[0])} ${tgtJA(j)}`,
    `${j[0]} · ${jaSub(j) ? '/' + jaSub(j) + ' ' : ''}Lv ${j[3] || 1}${jaNow(j) ? '' : ' (not yet)'}${dsc(j[0])}`
  ];
  for (const g of ['Job abilities', ...new Set(Object.values(JA_GROUP))]) {
    const l = own.filter(j => jaGroup(j) === g);
    if (l.length) out.push([g, l.map(jaOpt)]);
  }
  // pet commands are typed with /pet; PUP's maneuvers get their own group
  const pcmd = jas.filter(j => j[1] === 'PetCommand' && !MENU.test(j[0]) && !/^Blood Pact/.test(j[0]));
  const petOpt = j => [
    `/pet ${q(j[0])} ${/^(Fight|Assault|Deploy|Sic|Smiting Breath)$/.test(j[0]) ? '<t>' : '<me>'}`,
    `${j[0]} · ${jaSub(j) ? '/' + jaSub(j) + ' ' : ''}Lv ${j[3] || 1}${jaNow(j) ? '' : ' (not yet)'}${dsc(j[0])}`
  ];
  const man = pcmd.filter(j => / Maneuver$/.test(j[0])),
    pc = pcmd.filter(j => !/ Maneuver$/.test(j[0]));
  if (man.length) out.push(['Maneuvers', man.map(petOpt)]);
  if (pc.length) out.push(['Pet commands', pc.map(petOpt)]);
  // ranged attacks: /ra fires whatever is in the range/ammo slots (bow, gun, crossbow, or thrown ammo like shuriken); GearSwap and
  // LuAshitacast swap to your RA sets on their own. Several-line entries fill that many empty lines.
  const has = n => own.some(j => j[0] === n),
    ra = [
      ['/ra <t>', 'Ranged attack · your target', 'Shoot'],
      ['/ra <bt>', 'Ranged attack · the party’s battle target', 'Shoot BT'],
      ['/ra <stnpc>', 'Ranged attack · pick the target first (good for pulling)', 'Pull'],
      ['/p Pulling <t>\n/ra <t>', 'Pull: tell the party, then shoot (2 lines)', 'Pull']
    ];
  for (const [ja, nm] of [
    ['Sharpshot', 'Sharp'],
    ['Barrage', 'Barrage'],
    ['Double Shot', 'Dbl Shot'],
    ['Triple Shot', 'Trpl Sht'],
    ['Unlimited Shot', 'Unlim']
  ])
    if (has(ja)) ra.push([`/ja ${q(ja)} <me>\n/wait 1\n/ra <t>`, `${ja}, then shoot (3 lines)`, nm]);
  if (has('Sharpshot') && has('Barrage'))
    ra.push([
      `/ja ${q('Sharpshot')} <me>\n/wait 1\n/ja ${q('Barrage')} <me>\n/wait 1\n/ra <t>`,
      'Sharpshot + Barrage, then shoot (5 lines)',
      'SS Barr'
    ]);
  // ammo you own or use in a set, for when you run out: /equip puts it on (the next ranged attack's swap keeps it unless a set names other ammo)
  const ammoN = new Set();
  const isAmmo = it => it && it.sk >= 25 && it.sk <= 27 && (it.s >> SLOT.ammo.b) & 1;
  for (const st of S.sets.values()) {
    const g = st.gear.ammo;
    if (g && !g.special && isAmmo(findItem(g.name))) ammoN.add(findItem(g.name).n);
  }
  if (typeof OWNED !== 'undefined')
    for (const n of OWNED.set) {
      const it = findItem(n);
      if (isAmmo(it) && ((it.j >> jobId(S.job)) & 1 || (S.sub && (it.j >> jobId(S.sub)) & 1))) ammoN.add(it.n);
    }
  for (const n of [...ammoN].sort(az))
    ra.push([`/equip ammo ${q(n)}`, `Equip ammo: ${n}`, n.replace(/[^A-Za-z0-9 ]/g, '')]);
  out.push(['Ranged attack', ra]);
  // Corsair rolls with their lucky and unlucky numbers, told to the party or echoed just to you
  const rollsHave = (META.rolls || []).filter(r => own.some(j => j[0] === r[0]));
  // each says what the roll does and how much: the usual 1 to 11 range, what lucky gives, and what unlucky gives
  if (rollsHave.length)
    out.push([
      'Phantom Roll with lucky / unlucky',
      rollsHave
        .slice()
        .sort((x, y) => ((own.find(j => j[0] === x[0]) || [])[3] || 0) - ((own.find(j => j[0] === y[0]) || [])[3] || 0))
        .flatMap(([n, , l, u, stat, unit, p]) => {
          const nm = n
              .replace(/'s Roll$| Roll$/, '')
              .replace(/[^A-Za-z0-9 ]/g, '')
              .slice(0, MAC_NAME),
            info = `${n} (${stat}): lucky ${l}, unlucky ${u}`;
          const lv = (own.find(j => j[0] === n) || [])[3],
            v = i => `${p[i - 1] < 0 ? '' : '+'}${p[i - 1]}${unit}`;
          const what = `${/^Pet /.test(stat) ? stat.replace(/^Pet (.)/, (_, c) => c.toUpperCase()) + ' for your party’s pets (avatars, wyverns, automatons, beasts)' : stat + ' for your party'}: ${v(1)} at 1 up to ${v(11)} at 11; lucky ${l} = ${v(l)}, unlucky ${u} = ${v(u)}`;
          return [
            [`/ja ${q(n)} <me>\n/p ${info}`, `${n} · Lv ${lv || '?'} · tell party — ${what}`, nm],
            [`/ja ${q(n)} <me>\n/echo ${info}`, `${n} · Lv ${lv || '?'} · echo to yourself — ${what}`, nm]
          ];
        })
    ]);
  // tiered spells: the best tier you have now, then lower ones; the add-on version is one line, the plain version fills a line per tier
  const nowSet = new Set(tierFamilies(false).flatMap(x => x.list));
  const fams = tierFamilies(F).filter(x => x.list.length > 1),
    tOn = tiersOn(),
    use = new Set(tOn ? tierUse().map(x => x.f) : []),
    best = [],
    plain = [];
  for (const x of fams) {
    const tg = spellTgt(x.list[0]),
      nm = x.f.replace(/[^A-Za-z0-9 ]/g, '').slice(0, MAC_NAME);
    if (use.has(x.f))
      best.push([
        L ? `${tierCmd()} ${x.f} ${tg.replace(/[<>]/g, '')}` : `/ma ${q(x.list[0])} ${tg}`,
        `${x.f}: best of ${x.list.join(', ')}${nowSet.has(x.list[0]) ? '' : ' (top tier not yet)'}${SPDESC[x.list[0]] ? ' — ' + SPDESC[x.list[0]] : ''}`,
        nm
      ]);
    // <lastst> is the last target you picked with a <st..> prompt, so line 1 has to prompt: <stnpc> for enemies, <stal>/<stpc> for players
    const ls = x.list.slice(0, 6),
      first = tg === '<me>' || tg === '<stpc>' || tg === '<stal>' ? tg : '<stnpc>';
    plain.push([
      ls.map((n, i) => `/ma ${q(n)} ${tg === '<me>' ? '<me>' : i ? '<lastst>' : first}`).join('\n'),
      `${ls.join(' → ')} (${ls.length} lines)${nowSet.has(ls[0]) ? '' : ' (top tier not yet)'}${SPDESC[ls[0]] ? ' — ' + SPDESC[ls[0]] : ''}`,
      nm
    ]);
  }
  if (best.length) out.push([`Best tier (${L ? 'one line' : 'your file steps down'})`, best]);
  if (plain.length) out.push(['Best tier, one line per tier (works without an add-on)', plain]);
  // pet moves grouped by who uses them: Blood Pacts per avatar (your level), Ready moves per jug pet (your listed jugs, or all you can call)
  if (pet.length || S.job === 'BST' || S.sub === 'BST') {
    const bpLv = new Map(
      (META.ja || []).filter(j => /^BloodPact/.test(j[1] || '')).map(j => [j[0], [j[1], j[3] || 1]])
    );
    // with "show what I can't use yet", every pact up to what this job (or sub job at its cap) ever reaches
    if (S.job === 'SMN' || S.sub === 'SMN' || (F && subs.includes('SMN'))) {
      const lv = S.job === 'SMN' ? S.level : subLvOf('SMN'),
        top = F ? (S.job === 'SMN' ? 99 : subCap(99)) : lv;
      for (const [av, moves] of Object.entries(PETMOVES.avatars || {})) {
        const l = moves.filter(n => bpLv.has(n) && bpLv.get(n)[1] <= top);
        if (l.length)
          out.push([
            `Blood Pacts · ${av}`,
            l
              .sort((a, b) => bpLv.get(a)[1] - bpLv.get(b)[1])
              .map(n => [
                `/pet ${q(n)} ${/Ward/.test(bpLv.get(n)[0]) ? '<me>' : '<t>'}`,
                `${n} · ${/Ward/.test(bpLv.get(n)[0]) ? 'Ward' : 'Rage'} · Lv ${bpLv.get(n)[1]}${bpLv.get(n)[1] > lv ? ' (not yet)' : ''}`,
                n.replace(/[^A-Za-z0-9]/g, '').slice(0, MAC_NAME)
              ])
          ]);
      }
    }
    // jug pets are BST main only: the jugs can only be equipped by BST
    if (S.job === 'BST') {
      const lv = S.level,
        listed = (S.setup && S.setup.jug && S.setup.jug.list) || [];
      const jugs = listed.length
        ? listed.map(n => JUGS.list.find(j => j[0] === n)).filter(Boolean)
        : JUGS.list
            .filter(j => j[1] <= (F ? 99 : lv))
            .slice()
            .reverse();
      for (const j of jugs) {
        const mv = (PETMOVES.jugs || {})[
          String(j[2])
            .toLowerCase()
            .replace(/[^a-z]/g, '')
        ];
        if (mv && mv.length) out.push([`Ready · ${j[2]} (${j[0]})`, mv.map(n => [`/pet ${q(n)} <me>`, n])]);
      }
    }
  }
  const wsl = wsForJob().filter(w => !w.special),
    types = [...new Set(wsl.map(w => w.type))];
  for (const ty of types)
    out.push([
      'Weapon skills · ' + ty,
      wsl
        .filter(w => w.type === ty)
        .map(w => [`/ws ${q(w.n)} <t>`, (w.lv ? `${w.n} · skill ${w.lv}` : w.n) + dsc(w.n), wsMacName(w.n)])
    ]);
  const sets = S.order.map(k => S.sets.get(k)).filter(st => !isSharedPath(st.path));
  out.push([
    'Wear a set from this file',
    sets.map(st =>
      L
        ? [`/lac set ${ruleSetName(st)} 10`, ruleSetName(st)]
        : [`/console gs equip ${pathExpr(st.path)}`, luaPathLabel(st.path)]
    )
  ]);
  const cmd = c => (L ? `/lac fwd ${c}` : `/console gs c ${c}`),
    sc = ssCommandWords(L).map(([w, label]) => [cmd(w), label]);
  if (!L) sc.push(['/console gs c acc', 'Accuracy sets on/off'], ['/console gs c dt', 'Damage-taken sets on/off']);
  out.push(['Swapsmith commands', sc]);
  out.push([
    'Other',
    [
      ['/wait 1', 'Wait 1 second'],
      ['/wait 2', 'Wait 2 seconds'],
      ['/lockstyle on', 'Lock your look'],
      ['/equipset 1', 'Equip in-game set 1'],
      ['/lockstyleset 1', 'Lockstyle to in-game set 1'],
      ['/macro set 2', 'Switch macro set'],
      ['/p ', 'Party chat']
    ]
  ]);
  return out.filter(g => g[1].length);
}
// the open macro set as plain text, for the side panel
function macText() {
  const set = macSetOf(MAC.book, MAC.set);
  if (!set) return `-- Macro book ${MAC.book}, set ${MAC.set}: nothing read yet`;
  return (
    `-- Macro book ${MAC.book}, set ${MAC.set} (${macFileName(MAC.book, MAC.set)})\n\n` +
    set
      .map((m, i) =>
        m.n || m.l.some(x => x)
          ? `${i < 10 ? 'Ctrl' : 'Alt'} ${((i % 10) + 1) % 10}  [${m.n}]\n` +
            m.l
              .filter(x => x)
              .map(x => '    ' + x)
              .join('\n')
          : ''
      )
      .filter(Boolean)
      .join('\n\n')
  );
}
// follow the file: when you switch files or jobs (or change the macro page in Setup), open that job's book and set,
// using the sub job's own page when Setup has one for your current sub
function macFollow() {
  const m = S.setup && S.setup.macro;
  if (!m || !m.on) {
    MAC.follow = null;
    return;
  }
  const sp = (m.subs || []).find(x => x.sub === S.sub),
    book = +(sp && sp.book !== '' ? sp.book : m.book) || 1,
    set = +(sp ? sp.set : m.set) || 1;
  const sig = [FILES.cur, S.job, S.sub, book, set].join('|');
  if (MAC.follow !== sig) {
    MAC.follow = sig;
    MAC.book = book;
    MAC.set = set;
    MAC.sel = 0;
  }
}
// called on its own a lot (every macro edit), so it keeps scroll positions itself too
function renderMacros() {
  keepScroll(renderMacrosNow);
}
function renderMacrosNow() {
  macFollow();
  if (!Object.keys(PETMOVES.jugs).length) {
    loadPetMoves().then(() => {
      if (S.view === 'macros') renderMacros();
    });
  }
  loadAT();
  const d = macData(),
    b = MAC.book,
    s = MAC.set,
    set = macSetOf(b, s),
    sel = MAC.sel,
    cur = set ? set[sel] : blankMacro();
  const title = (d.titles && d.titles[b - 1]) || '';
  const tile = (m, i) =>
    `<button class="mac-tile${i === sel ? ' on' : ''}" data-mac="${i}" aria-pressed="${i === sel}" draggable="true" title="Drag onto another button to swap them (hold Ctrl while dropping to copy instead)"><span class="mac-k">${i < 10 ? 'Ctrl' : 'Alt'} ${(i % 10) + 1 === 10 ? 0 : (i % 10) + 1}</span><span class="mac-n">${esc((m && m.n) || '')}</span><span class="mac-l">${esc((m && m.l.find(x => x)) || '')}</span></button>`;
  const lines = cur.l
    .map((t, i) => {
      const n = macBytes(t);
      return `<label class="mac-line"><span class="muted">${i + 1}</span><input data-macl="${i}" value="${esc(t)}" aria-label="Line ${i + 1}" autocomplete="off" spellcheck="false"><span class="mac-cnt${n > MAC_LINE ? ' bad' : ''}">${n}/${MAC_LINE}</span></label>`;
    })
    .join('');
  const dirtyN = Object.keys(d.dirty).length + (d.titlesDirty ? 1 : 0);
  const ins = macInsertOptions();
  $('#editor').innerHTML = `
    <div class="ed-head"><div class="ed-title"><h2>Macros</h2><code>In-game macro book ${b}, set ${s}</code></div></div>
    <div class="setup-card">
      <p class="fine">Open your macro files from <code>FINAL FANTASY XI/USER/&lt;your id folder&gt;/</code> (the mcr*.dat files, plus mcr.ttl for book names), edit them here, then download the changed files and copy them back. <b>Copy them back only while you’re logged out</b> (at the character list or with the game closed): the game saves its own copy when you log out, which would overwrite yours.</p>
      <div class="row setup-row"><label class="btn file-btn">Open macro files<input type="file" id="macFiles" accept=".dat,.ttl" multiple></label><button class="btn primary" id="macDl"${dirtyN ? '' : ' disabled'}>Download changed files${dirtyN ? ` (${dirtyN})` : ''}</button><button class="btn" id="macDlAll" title="Every book and set Swapsmith has, changed or not, as a backup">Download all macros</button>${DESK ? `<button class="btn" id="dkMacRead">Read from game</button><button class="btn primary" id="dkMacWriteCh"${dirtyN ? '' : ' disabled'}>Write changed to game${dirtyN ? ` (${dirtyN})` : ''}…</button><button class="btn" id="dkMacWrite">Write all to game…</button>` : ''}${S.setup && S.setup.macro && S.setup.macro.on ? `<button class="mini" id="macJob">Back to ${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''}’s page</button>` : ''}</div>
    </div>
    <div class="row setup-row" style="margin-top:12px">
      <button class="btn" id="macArrange" title="Move whole books around; each job's macro book follows">Arrange books…</button>
      <label class="field">Book<select id="macBook">${Array.from({ length: 40 }, (_, i) => `<option value="${i + 1}"${i + 1 === b ? ' selected' : ''}>${i + 1}${d.titles && d.titles[i] ? ' · ' + esc(d.titles[i]) : ''}</option>`).join('')}</select></label>
      <label class="field">Book name<input id="macTitle" value="${esc(title)}" maxlength="15" placeholder="${d.titles ? '' : DESK ? 'Read from game to get your book names' : 'Open mcr.ttl to get your book names'}" aria-label="Book name"></label>
    </div>
    <div class="row" style="align-items:center; gap:10px; flex-wrap:wrap"><div class="mac-sets" role="tablist" aria-label="Macro set">${Array.from({ length: 10 }, (_, i) => `<button role="tab" data-macset="${i + 1}" aria-selected="${i + 1 === s}"${macSetOf(b, i + 1) ? ' class="has"' : ''} draggable="true" title="Drag onto another set to swap the pages (hold Ctrl when dropping to copy)">${i + 1}${d.dirty[macKey(b, i + 1)] ? '•' : ''}</button>`).join('')}</div>
      <button class="mini" id="macPgCopy"${set ? '' : ' disabled'}>Copy page</button><button class="mini" id="macPgPaste"${MAC.clipPage ? '' : ' disabled'} title="${MAC.clipPage ? `Replace all 20 macros in book ${b}, set ${s} with the copied page` : 'Copy a page first'}">Paste page${MAC.clipPage ? ` (from book ${MAC.clipPage.b}, set ${MAC.clipPage.s})` : ''}</button></div>
    ${(() => {
      const m = (S.setup && S.setup.macro) || {},
        sp = S.sub ? (m.subs || []).find(x => x.sub === S.sub) : null;
      const isJob = m.on && +m.book === b && +m.set === s,
        isSub = m.on && sp && +(sp.book !== '' ? sp.book : m.book) === b && +sp.set === s;
      return `<div class="row mac-load" style="align-items:center; gap:8px; flex-wrap:wrap; margin:6px 0"><span class="muted">Switch to this page when your file loads:</span>
        <button class="mini${isJob ? ' on' : ''}" id="macUseJob" aria-pressed="${isJob}">${isJob ? '✓ ' : ''}${esc(S.job)} default</button>
        ${S.sub ? `<button class="mini${isSub ? ' on' : ''}" id="macUseSub" aria-pressed="${!!isSub}">${isSub ? '✓ ' : ''}${esc(S.job)}/${esc(S.sub)}</button>` : ''}</div>`;
    })()}
    ${set ? '' : `<p class="fine">Nothing read for book ${b}, set ${s} yet. Open its file (<code>${macFileName(b, s)}</code>), or start typing to make a new one; it will replace whatever is in that set in game.</p>`}
    <div class="mac-grid">${Array.from({ length: 20 }, (_, i) => tile(set && set[i], i)).join('')}</div>
    <div class="setup-card mac-ed">
      <div class="row setup-row"><label class="field mac-namef">Name<input id="macName" value="${esc(cur.n)}" maxlength="8" aria-label="Macro name, up to 8 letters" autocomplete="off"><span class="fhint">${sel < 10 ? 'Ctrl' : 'Alt'} ${(sel % 10) + 1 === 10 ? 0 : (sel % 10) + 1} · up to 8 letters</span></label>
      <div class="field mac-insf"><span class="lbl" id="macInsL">Insert</span>
        <div class="inrow"><select id="macCat" aria-label="Kind of thing to insert"><option value="">Everything</option>${ins.map(([g]) => `<option${MAC.cat === g ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select>
        <input id="macFind" type="search" placeholder="Name or effect: cure, raging, blind…" value="${esc(MAC.find || '')}" aria-label="Filter what to insert" autocomplete="off"></div>
        <div class="msubs"><span class="muted">Sub jobs in this list:</span> ${
          macSubs()
            .map(
              j =>
                `<span class="chip">/${esc(j)} <button class="x sm" data-msubdel="${esc(j)}" aria-label="Leave /${esc(j)} out of the list">×</button></span>`
            )
            .join('') || '<span class="muted">none</span>'
        }
          <label class="chk" style="margin-left:auto"><input type="checkbox" id="macFuture"${macFuture() ? ' checked' : ''}> Show what I can’t use yet</label>
          <select id="macSubAdd" aria-label="Add a sub job to the list"><option value="">+ sub job</option>${JOBS.filter(
            j => j !== S.job && !macSubs().includes(j)
          )
            .map(
              j =>
                `<option value="${j}">${j} · ${esc(JOB_NAMES[j])}${recallLevel(j) ? ` (Lv ${subLvOf(j)} as sub)` : ''}</option>`
            )
            .join('')}</select></div>
        <select id="macIns" aria-labelledby="macInsL"${MAC.find || MAC.cat ? ' size="8"' : ''}>${macInsOpts(ins)}</select>
        <span class="fhint">Goes on the first empty line(s)${MAC.find || MAC.cat ? '. Enter adds the first match; click one, or use ↓ to choose' : ''}</span></div></div>
      <div class="mac-lines">${lines}</div>${(() => {
        const seen = [
          ...new Set(
            (cur.l || [])
              .map(
                l =>
                  (/^\/(?:ma|magic|nin|ninjutsu|song|sing|blue|geo|summon|ja|jobability|ws|weaponskill|pet)\s+"([^"]+)"/i.exec(
                    l.trim()
                  ) || [])[1]
              )
              .filter(n => n && SPDESC[n])
          )
        ];
        return seen.length
          ? `<ul class="mac-what">${seen.map(n => `<li><b>${esc(n)}</b>: ${esc(SPDESC[n])}</li>`).join('')}</ul>`
          : '';
      })()}
      <p class="fine">«Phrase» is an auto-translate phrase; keep the « » marks to keep it. ${isLac() ? '<code>/lac set Name 10</code> wears a set for 10 seconds.' : '<code>/console gs equip sets.X</code> wears a set until the next swap.'}</p>
      <div class="row" style="flex-wrap:wrap; gap:6px"><button class="mini" id="macCopy">Copy</button><button class="mini" id="macCut">Cut</button><button class="mini" id="macPaste"${MAC.clip ? '' : ' disabled'} title="${MAC.clip ? 'Paste “' + esc(MAC.clip.n || 'macro') + '” here, replacing this one' : 'Copy or cut a macro first'}">Paste${MAC.clip ? ' “' + esc(MAC.clip.n || 'macro') + '”' : ''}</button><button class="mini" id="macClear">Clear this macro</button><span class="muted" style="font-size:12px">Shortcuts: Ctrl+C, Ctrl+X, Ctrl+V, Delete, arrow keys, Ctrl+Z. Right-click a button or set tab for more. Drag a button onto another to swap them; hold Ctrl when you drop to copy.</span></div>
    </div>`;
}
// ---------- copy to another character (a retail and a private server one, or two of either) ----------
function openCopyToChar() {
  stashCurrent();
  const me = S.charName || '',
    others = knownChars().filter(k => k !== me);
  const mine = FILES.list.filter(f => (f.char || '') === me || (!f.char && me));
  const hasMac = Object.keys(macData().sets).length > 0;
  deskModal(
    'Copy to another character',
    `From ${esc(charShown() || 'no name')}`,
    `
    <label class="field">To<select id="cpTo">${others.map(k => `<option value="${esc(k)}">${esc(charShown(k))}</option>`).join('')}<option value="+">A new character…</option></select></label>
    <div id="cpNew" class="row setup-row" ${others.length ? 'hidden' : ''}><label class="field">Name<input id="cpName" maxlength="15" autocomplete="off"></label><label class="field">Server<input id="cpSrv" list="cpSrvL" maxlength="24" placeholder="Retail" autocomplete="off"><datalist id="cpSrvL">${serverList()
      .map(n => `<option value="${esc(n)}">`)
      .join('')}</datalist></label></div>
    <div class="dk-list col" style="margin-top:8px">
      <label class="chk"><input type="radio" name="cpF" value="one" checked> This job file only (${esc(S.job)})</label>
      <label class="chk"><input type="radio" name="cpF" value="all"> All ${mine.length} job file${mine.length === 1 ? '' : 's'}</label>
      <label class="chk"><input type="radio" name="cpF" value="none"> No job files</label>
      <label class="chk"><input type="checkbox" id="cpMac"${hasMac ? '' : ' disabled'}> Macros (every book and set${hasMac ? '' : '; none read yet'})</label>
      <label class="chk"><input type="checkbox" id="cpGear"> Gear list</label>
      <label class="chk"><input type="checkbox" id="cpLv"> Job levels, master levels, job points and merits</label>
    </div>
    <p class="fine">A file for a job they already have replaces theirs. Copied macros are marked changed, so writing them puts them in that character’s own macro folder.</p>`,
    [
      { id: 'cancel', label: 'Cancel' },
      { id: 'go', label: 'Copy', primary: true }
    ],
    id => {
      if (id !== 'go') return false;
      let to = $('#cpTo').value;
      if (to === '+' || !others.length) {
        const sv = /^retail$/i.test($('#cpSrv').value.trim()) ? '' : addServer($('#cpSrv').value);
        to = charKeyOf($('#cpName').value, sv);
      }
      if (!to) {
        toast('Type the other character’s name');
        return true;
      }
      if (to === me) {
        toast('That’s this character');
        return true;
      }
      const mode = (document.querySelector('[name="cpF"]:checked') || {}).value,
        n = copyToChar(to, {
          files: mode,
          macros: $('#cpMac').checked,
          gear: $('#cpGear').checked,
          levels: $('#cpLv').checked
        });
      toast(
        `Copied to ${charShown(to)}: ${[n.files ? n.files + ' file' + (n.files === 1 ? '' : 's') : '', n.macros ? 'macros' : '', n.gear ? 'gear list' : '', n.levels ? 'levels' : ''].filter(Boolean).join(', ') || 'nothing ticked'}. Switch with “Other characters” or the name box.`
      );
      return false;
    }
  );
  const sel = $('#cpTo');
  if (sel)
    sel.addEventListener('change', () => {
      $('#cpNew').hidden = sel.value !== '+';
    });
}
function copyToChar(to, o) {
  stashCurrent();
  const me = S.charName || '',
    n = { files: 0, macros: false, gear: false, levels: false };
  const d = charData();
  if (!d.prof[to]) {
    d.prof[to] = Object.assign({}, d.prof[me] || { race: S.race || 0 });
    saveCharData(d);
  }
  if (serverOf(to)) addServer(serverOf(to));
  if (o.files && o.files !== 'none') {
    const src =
      o.files === 'one'
        ? FILES.list.filter(f => f.id === FILES.cur)
        : FILES.list.filter(f => (f.char || '') === me || (!f.char && me));
    for (const f of src) {
      let data = null;
      try {
        data = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      } catch (e) {}
      if (!data) continue;
      data.charName = to;
      const shared = /swapsmith-shared/i.test(f.name || '');
      const theirs = FILES.list.find(
        x => x.char === to && x.job === f.job && /swapsmith-shared/i.test(x.name || '') === shared
      );
      const id = theirs ? theirs.id : 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      try {
        localStorage.setItem(FPRE + id, JSON.stringify(data));
      } catch (e) {
        toast('Out of browser storage');
        break;
      }
      const meta = Object.assign({}, f, { id, char: to, at: Date.now() });
      delete meta.saved;
      if (theirs) Object.assign(theirs, meta);
      else FILES.list.push(meta);
      n.files++;
    }
    saveFilesIndex();
  }
  const copyKey = (from, too) => {
    try {
      const v = localStorage.getItem(from);
      if (v != null) localStorage.setItem(too, v);
      return v != null;
    } catch (e) {
      return false;
    }
  };
  if (o.macros) {
    const md = Object.assign({}, macData());
    delete md._k;
    md.dirty = {};
    for (const k of Object.keys(md.sets)) md.dirty[k] = true;
    md.titlesDirty = !!md.titles;
    try {
      localStorage.setItem('swapsmith.macros.' + to, JSON.stringify(md));
      n.macros = true;
    } catch (e) {}
  }
  if (o.gear) n.gear = copyKey(ownKey(me), ownKey(to));
  if (o.levels) {
    for (const K of [LVKEY, MLKEY, JPKEY]) {
      try {
        const m = JSON.parse(localStorage.getItem(K) || '{}') || {};
        for (const k of Object.keys(m)) if (k.startsWith(me + '|')) m[to + k.slice(me.length)] = m[k];
        localStorage.setItem(K, JSON.stringify(m));
      } catch (e) {}
    }
    try {
      const all = allMerits();
      if (all[me]) {
        all[to] = Object.assign({}, all[me]);
        localStorage.setItem(MERITKEY, JSON.stringify(all));
      }
    } catch (e) {}
    copyKey('swapsmith.subrule.' + me, 'swapsmith.subrule.' + to);
    n.levels = true;
  }
  renderFiles();
  renderServer();
  return n;
}
// ---------- food: what to eat for this job and level (one food covers the whole fight, so it isn't part of any set) ----------
const FOODS = {};
async function loadFoods() {
  try {
    const r = await fetch('foods.json?v=' + APPV);
    Object.assign(FOODS, await r.json());
  } catch (e) {}
}
// what a percentage food is worth at a level: a share of your usual stat, up to the food's cap
const FOOD_BASE = {
  acc: L => 3 * L,
  racc: L => 3 * L,
  atk: L => 3.5 * L + 8,
  ratk: L => 3.5 * L + 8,
  def: L => 3.2 * L + 10,
  eva: L => 3 * L,
  meva: L => 2.5 * L,
  hpp: L => 15 * L,
  mpp: L => 10 * L,
  macc: L => 3 * L,
  mab: L => 0
};
function foodStats(name, L) {
  const f = FOODS[name];
  if (!f) return {};
  const out = {};
  for (const [k, v] of Object.entries(f[0])) {
    if (Array.isArray(v)) {
      const base = FOOD_BASE[k] ? FOOD_BASE[k](L) : 0;
      let x = Math.round((v[0] / 100) * base);
      if (v[1]) x = Math.min(v[1], x);
      const kk = k === 'hpp' ? 'hp' : k === 'mpp' ? 'mp' : k;
      out[kk] = (out[kk] || 0) + x;
    } else out[k] = (out[k] || 0) + v;
  }
  return out;
}
// the food roles and their weights, from consumable_weights.json (kept apart from the gear weights in weights.json)
let FOOD_ROLES = [];
async function loadFoodWeights() {
  const r = await fetch('consumable_weights.json?v=' + APPV);
  if (!r.ok) throw new Error('consumable_weights.json');
  const d = await r.json(),
    bad = new Set(WT_BAD);
  FOOD_ROLES = Object.entries(d.food || {}).map(([id, x]) => ({
    id,
    label: x.name || id,
    jobs: x.jobs || '',
    path: x.from ? String(x.from).split('.') : ['engaged'],
    w: x.weights ? wtw(x.weights) : null,
    add: x.plus ? wtw(x.plus) : null,
    why: x.why || ''
  }));
  const typo = [...WT_BAD].filter(n => !bad.has(n));
  if (typo.length)
    setTimeout(
      () =>
        toast(
          'consumable_weights.json has stat names it doesn’t know: ' + typo.join(', ') + '. Those weights are ignored.'
        ),
      1800
    );
}
// how easy a food is to get, from LandSandBoat's shops and recipes: 1 easy, 2 some work, 3 hard
const FOOD_PREF_KEY = 'swapsmith.food';
const foodPref = () => {
  try {
    return Object.assign({ ease: 2, curio: false, hide: [] }, JSON.parse(localStorage.getItem(FOOD_PREF_KEY) || '{}'));
  } catch (e) {
    return { ease: 2, curio: false, hide: [] };
  }
};
const foodPrefSave = p => {
  try {
    localStorage.setItem(FOOD_PREF_KEY, JSON.stringify(p));
  } catch (e) {}
};
const FOOD_ERA = {
  ROTZ: 'Zilart',
  COP: 'Promathia',
  TOAU: 'Aht Urhgan',
  WOTG: 'Altana',
  ABYSSEA: 'Abyssea',
  SOA: 'Adoulin',
  ROV: 'Rhapsodies',
  TVR: 'Voracious Resurgence'
};
const foodHave = n => !!(OWNED.set && OWNED.set.has(n.toLowerCase()));
function foodEase(n, pref) {
  const s = (FOODS._src || {})[n];
  if (!s) return 3;
  return s.cur && pref.curio ? 1 : s.e;
}
function foodWhere(n) {
  const s = (FOODS._src || {})[n] || {},
    out = [],
    g = v => Number(v).toLocaleString('en-US');
  if (s.npc) out.push(`Shop: ${s.npc[1]}, ${s.npc[2]} · ${g(s.npc[0])} gil`);
  if (s.guild) out.push(`Guild shop: ${s.guild[1]} · up to ${g(s.guild[0])} gil`);
  if (s.cur) out.push(`Curio Vendor Moogle · ${g(s.cur[0])} gil`);
  if (s.cook)
    out.push(
      `Cooking ${s.cook[0]}${s.cook[1] ? ' (high-quality result)' : ''}${s.cook[3] ? ', ingredients sold in shops' : ''}${s.cook[2] && FOOD_ERA[s.cook[2]] ? ` · ${FOOD_ERA[s.cook[2]]} era` : ''}`
    );
  if (!out.length) out.push('No shop or recipe: drops, quests or events');
  return out.join(' · ');
}
function foodRank(role, L, opt) {
  opt = opt || {};
  const p = profileFor(role.path, S.job),
    w = Object.assign({}, role.w || p.w, role.add || {});
  const X = FOODS._x || {},
    pref = opt.pref || foodPref(),
    hide = new Set(pref.hide),
    rows = [];
  for (const n of Object.keys(FOODS)) {
    if (n[0] === '_') continue;
    const have = foodHave(n);
    if (opt.mine && !have) continue;
    if (!have && !opt.all) {
      if (X[n] && !opt.special) continue;
      if (hide.has(n) || foodEase(n, pref) > pref.ease) continue;
    }
    const st = foodStats(n, L);
    let sc = 0;
    for (const [k, v] of Object.entries(st)) sc += (w[k] || 0) * v;
    if (sc > 0.5) rows.push([n, sc, st]);
  }
  return rows.sort((a, b) => b[1] - a[1] || az(a[0], b[0]));
}
function openFood() {
  const L = S.level,
    roles = FOOD_ROLES.filter(r => r.jobs.split(' ').includes(S.job));
  if (!roles.length) {
    toast('No food suggestions for ' + S.job + ' yet');
    return;
  }
  const owned = !!(OWNED.set && OWNED.set.size),
    pref = foodPref();
  let mine = false,
    special = false,
    showHidden = false,
    pick = roles[0].id;
  const EASE = [
      [1, 'Easy to get'],
      [2, 'Easy or some work'],
      [3, 'Anything']
    ],
    EL = { 1: 'easy', 2: 'some work', 3: 'hard' };
  const draw = ov => {
    const role = roles.find(r => r.id === pick) || roles[0];
    const rows = foodRank(role, L, { mine, special, pref }).slice(0, 12),
      w = Object.assign({}, role.w || profileFor(role.path, S.job).w, role.add || {});
    const hidden = pref.hide.filter(n => FOODS[n]);
    ov.querySelector('.dk-body').innerHTML =
      `<div class="row" style="gap:6px; flex-wrap:wrap; align-items:center">${roles.map(r => `<button class="mini${r.id === pick ? ' on' : ''}" data-dk="role" data-r="${r.id}" aria-pressed="${r.id === pick}">${esc(r.label)}</button>`).join('')}</div>
      <div class="row food-opts">
        <label>How easy to get <select id="foodEase">${EASE.map(([v, t]) => `<option value="${v}"${pref.ease === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="chk" title="Curio Vendor Moogles sell food in some towns, but many private servers turn them off"><input type="checkbox" id="foodCurio"${pref.curio ? ' checked' : ''}> My server has Curio Vendor Moogles</label>
        <label class="chk" title="Event rewards, Rare/Ex food and party stewpots that feed the whole party"><input type="checkbox" id="foodSpec"${special ? ' checked' : ''}> Event and party food</label>
        ${owned ? `<label class="chk"><input type="checkbox" id="foodMine"${mine ? ' checked' : ''}> Only food in my gear list</label>` : ''}</div>
      <p class="fine">For ${esc(S.job)} at level ${L}, ranked by what ${esc(role.label.toLowerCase())} gear is ranked on. Percentage foods show what they add at your level. Food has no level requirement, so cheap food is often just as good early on. <b>Easy</b> means a shop sells it, or it’s Cooking 40 or under with shop ingredients; <b>some work</b> is Cooking up to 80; <b>hard</b> is anything higher, high-quality results, or drops. Shops and recipes are from LandSandBoat, so your server may differ.</p>
      ${
        rows.length
          ? `<ol class="food-l">${rows
              .map(([n, sc, st]) => {
                const e = foodEase(n, pref),
                  have = owned && foodHave(n);
                return `<li><div class="food-n"><b>${esc(n)}</b>${have ? ' <span class="tag ok">have</span>' : ` <span class="tag e${e}">${EL[e]}</span>`}${(FOODS._x || {})[n] ? ` <span class="tag">${FOODS._x[n] === 'party' ? 'party food' : 'event / Rare Ex'}</span>` : ''}
        ${have ? '' : `<button class="mini food-x" data-dk="hide" data-n="${esc(n)}" title="Hide this food: you can’t get it on your server">Can’t get</button>`}</div>
        <span class="food-s">${Object.entries(st)
          .sort((a, b) => Math.abs((w[b[0]] || 0) * b[1]) - Math.abs((w[a[0]] || 0) * a[1]))
          .map(
            ([k, v]) =>
              `<span class="${(w[k] || 0) * v > 0 ? 'good' : (w[k] || 0) * v < 0 ? 'bad' : 'muted'}">${esc(statVal(k, v))}</span>`
          )
          .join(' ')}${FOODS[n][1] ? ` <span class="muted">${esc(FOODS[n][1].join(', '))}</span>` : ''}</span>
        <span class="food-w muted">${esc(foodWhere(n))}</span></li>`;
              })
              .join('')}</ol>`
          : `<p>${mine ? 'None of the food in your gear list helps here.' : 'Nothing that easy to get helps here. Try “Anything”.'}</p>`
      }
      ${
        hidden.length
          ? `<p class="fine">${hidden.length} food${hidden.length > 1 ? 's' : ''} hidden as “can’t get”. <button class="mini" data-dk="showhid">${showHidden ? 'Hide list' : 'Show'}</button></p>
        ${showHidden ? `<div class="row" style="gap:6px; flex-wrap:wrap">${hidden.map(n => `<button class="mini" data-dk="unhide" data-n="${esc(n)}" title="Show this food again">${esc(n)} ✕</button>`).join('')}</div>` : ''}`
          : ''
      }
      <p class="fine">Food lasts 30 minutes to a few hours and you can only have one at a time, so it isn’t part of any gear set. Eat before the fight; most foods can’t be replaced until they wear off.</p>`;
    const on = (id, f) => {
      const el = ov.querySelector(id);
      if (el)
        el.addEventListener('change', () => {
          f(el);
          draw(ov);
        });
    };
    on('#foodEase', el => {
      pref.ease = +el.value;
      foodPrefSave(pref);
    });
    on('#foodCurio', el => {
      pref.curio = el.checked;
      foodPrefSave(pref);
    });
    on('#foodSpec', el => {
      special = el.checked;
    });
    on('#foodMine', el => {
      mine = el.checked;
    });
  };
  const ov = deskModal(
    `Food for ${S.job} · level ${L}`,
    'What to eat before a fight',
    '',
    [{ id: 'close2', label: 'Close', primary: true }],
    (id, ov, b) => {
      if (id === 'role') pick = b.dataset.r;
      else if (id === 'hide') {
        if (!pref.hide.includes(b.dataset.n)) pref.hide.push(b.dataset.n);
        foodPrefSave(pref);
      } else if (id === 'unhide') {
        pref.hide = pref.hide.filter(n => n !== b.dataset.n);
        foodPrefSave(pref);
      } else if (id === 'showhid') showHidden = !showHidden;
      else return false;
      draw(ov);
      return true;
    }
  );
  ov.querySelector('.dlg').classList.add('food-dlg');
  draw(ov);
}
// ---------- arrange macro books: move them around, and every job's book choices follow ----------
// which jobs point at each book: {book: ['SMN', 'SMN/WHM', 'SMN pet: Ifrit', ...]}
function bookUsers() {
  stashCurrent();
  const out = {},
    add = (b, t) => {
      b = +b;
      if (b >= 1 && b <= 40) (out[b] = out[b] || []).includes(t) || out[b].push(t);
    };
  for (const f of FILES.list) {
    if (S.charName && f.char && f.char !== S.charName) continue;
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
    } catch (e) {}
    const su = f.id === FILES.cur ? S.setup : d && d.setup;
    if (!su) continue;
    const job = f.id === FILES.cur ? S.job : d.job || f.job;
    const m = su.macro || {},
      p = su.pages || {};
    if (m.on && m.book) add(m.book, job);
    for (const x of m.subs || []) if (x.sub) add(x.book !== '' && x.book != null ? x.book : m.book, `${job}/${x.sub}`);
    if (p.on) {
      for (const r of p.rows || []) add(r.book, `${job} ${r.kind === 'buff' ? '' : 'pet: '}${r.name}`);
      if (p.hub && p.hubBook) add(p.hubBook, `${job} hub`);
    }
  }
  return out;
}
// move books: order[i] is the old book number that becomes book i+1
function applyBookOrder(order) {
  const d = macData(),
    map = {};
  order.forEach((old, i) => {
    map[old] = i + 1;
  });
  const nb = b => map[+b] || +b;
  // macro sets: re-key them; a spot that held a set before and is empty now gets a blank set, so the game's old file is overwritten
  const had = new Set(Object.keys(d.sets)),
    sets = {},
    dirty = {};
  for (const [k, v] of Object.entries(d.sets)) {
    const [b, s] = k.split(',').map(Number);
    const nk = macKey(nb(b), s);
    sets[nk] = v;
    if (nb(b) !== b || d.dirty[k]) dirty[nk] = true;
  }
  for (const k of had)
    if (!sets[k]) {
      sets[k] = Array.from({ length: 20 }, blankMacro);
      dirty[k] = true;
    }
  d.sets = sets;
  d.dirty = dirty;
  if (d.titles) {
    const t = Array(40).fill('');
    order.forEach((old, i) => {
      t[i] = d.titles[old - 1] || '';
    });
    d.titles = t;
    d.titlesDirty = true;
  }
  macSave();
  // every job file's macro book, sub job books and page rows follow
  const fix = su => {
    if (!su) return su;
    const m = su.macro,
      p = su.pages;
    if (m) {
      if (m.book) m.book = nb(m.book);
      for (const x of m.subs || []) if (x.book !== '' && x.book != null) x.book = nb(x.book);
    }
    if (p) {
      for (const r of p.rows || []) r.book = nb(r.book);
      if (p.hubBook) p.hubBook = nb(p.hubBook);
    }
    return su;
  };
  stashCurrent();
  for (const f of FILES.list) {
    if (f.id === FILES.cur) continue;
    try {
      const x = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      if (x && x.setup) {
        fix(x.setup);
        localStorage.setItem(FPRE + f.id, JSON.stringify(x));
      }
    } catch (e) {}
  }
  S.setup = normSetup(fix(S.setup));
  MAC.book = nb(MAC.book);
  MAC.follow = [FILES.cur, S.job, S.sub, MAC.book, MAC.set].join('|');
  stashCurrent();
  renderAll();
}
function openBookArranger() {
  const d = macData(),
    users = bookUsers();
  let order = Array.from({ length: 40 }, (_, i) => i + 1),
    sel = null;
  const used = b => Object.keys(d.sets).some(k => +k.split(',')[0] === b && d.sets[k].some(m => !macEmpty(m)));
  const title = b => (d.titles && d.titles[b - 1]) || '';
  const draw = ov => {
    ov.querySelector('.dk-body').innerHTML =
      `<p class="fine">Drag a book, or pick one and use the arrows. The books after it shift to make room. Each job’s macro book, sub job books and pet or buff pages follow along. ${d.titles ? '' : 'Read your book names (mcr.ttl) to see them here. '}Swapsmith can only move books it has read, so read all your macros first.</p>
      <ol class="bk-list">${order
        .map(
          (
            old,
            i
          ) => `<li draggable="true" data-bk="${i}" class="${sel === i ? 'on' : ''}${old !== i + 1 ? ' moved' : ''}" tabindex="0" aria-label="Book ${i + 1}: ${esc(title(old) || 'no name')}">
        <span class="bk-n">${i + 1}</span><span class="bk-t">${esc(title(old)) || '<span class="muted">—</span>'}</span>
        <span class="bk-u">${(users[old] || []).map(u => `<span class="chip">${esc(u)}</span>`).join('')}${used(old) ? '' : '<span class="muted">empty</span>'}</span>
        ${old !== i + 1 ? `<span class="fine bk-was">was ${old}</span>` : ''}</li>`
        )
        .join('')}</ol>`;
  };
  const move = (from, to) => {
    if (to < 0 || to > 39 || from === to) return;
    const [x] = order.splice(from, 1);
    order.splice(to, 0, x);
    sel = to;
  };
  const ov = deskModal(
    'Arrange macro books',
    'Move books around; job assignments follow',
    '',
    [
      { id: 'up', label: '↑ Move up' },
      { id: 'down', label: '↓ Move down' },
      { id: 'sort', label: 'Sort named books A–Z' },
      { id: 'reset', label: 'Undo all' },
      { id: 'cancel', label: 'Cancel' },
      { id: 'apply', label: 'Apply', primary: true }
    ],
    (id, ov) => {
      if (id === 'cancel') return false;
      if (id === 'up' || id === 'down') {
        if (sel == null) {
          toast('Pick a book first');
          return true;
        }
        move(sel, sel + (id === 'up' ? -1 : 1));
        draw(ov);
        return true;
      }
      if (id === 'reset') {
        order = Array.from({ length: 40 }, (_, i) => i + 1);
        sel = null;
        draw(ov);
        return true;
      }
      if (id === 'sort') {
        const named = order.filter(b => title(b) || used(b)).sort((a, b) => az(title(a) || '~', title(b) || '~'));
        const rest = order.filter(b => !named.includes(b));
        order = named.concat(rest);
        sel = null;
        draw(ov);
        return true;
      }
      if (id === 'apply') {
        if (order.every((b, i) => b === i + 1)) return false;
        applyBookOrder(order);
        toast('Books moved. Download or write your changed macros to put them in the game.');
        return false;
      }
      return true;
    }
  );
  ov.querySelector('.dlg').classList.add('bk-dlg');
  const body = ov.querySelector('.dk-body');
  body.addEventListener('click', e => {
    const li = e.target.closest('[data-bk]');
    if (li) {
      sel = +li.dataset.bk;
      draw(ov);
      const n = body.querySelector(`[data-bk="${sel}"]`);
      if (n) n.focus({ preventScroll: true });
    }
  });
  body.addEventListener('keydown', e => {
    const li = e.target.closest('[data-bk]');
    if (!li) return;
    const i = +li.dataset.bk;
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      move(i, i + (e.key === 'ArrowUp' ? -1 : 1));
      draw(ov);
      body.querySelector(`[data-bk="${sel}"]`).focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const n = body.querySelector(`[data-bk="${i + (e.key === 'ArrowUp' ? -1 : 1)}"]`);
      if (n) n.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      sel = i;
      draw(ov);
      body.querySelector(`[data-bk="${i}"]`).focus();
    }
  });
  let dragFrom = null;
  body.addEventListener('dragstart', e => {
    const li = e.target.closest('[data-bk]');
    if (li) {
      dragFrom = +li.dataset.bk;
      e.dataTransfer.effectAllowed = 'move';
      try {
        e.dataTransfer.setData('text/plain', 'bk');
      } catch (x) {}
    }
  });
  body.addEventListener('dragover', e => {
    const li = e.target.closest('[data-bk]');
    if (dragFrom == null || !li) return;
    e.preventDefault();
    body.querySelectorAll('.drop').forEach(x => x.classList.remove('drop'));
    li.classList.add('drop');
  });
  body.addEventListener('drop', e => {
    const li = e.target.closest('[data-bk]');
    if (dragFrom == null || !li) return;
    e.preventDefault();
    move(dragFrom, +li.dataset.bk);
    dragFrom = null;
    draw(ov);
  });
  body.addEventListener('dragend', () => {
    dragFrom = null;
    body.querySelectorAll('.drop').forEach(x => x.classList.remove('drop'));
  });
  draw(ov);
}
// ---------- right-click menus, Ctrl+C / X / V, Delete, arrow keys ----------
const CLIP = { kind: null, data: null, text: null, label: '' };
const MAC_HIST = [];
function macSnap(b, s) {
  const d = macData(),
    k = macKey(b, s);
  MAC_HIST.push({ k, b, s, m: d.sets[k] ? JSON.parse(JSON.stringify(d.sets[k])) : null });
  if (MAC_HIST.length > 60) MAC_HIST.shift();
}
function macUndo() {
  const h = MAC_HIST.pop();
  if (!h) {
    toast('Nothing to undo on the macro pages');
    return;
  }
  const d = macData();
  if (h.m) d.sets[h.k] = h.m;
  else delete d.sets[h.k];
  d.dirty[h.k] = true;
  macSave();
  MAC.book = h.b;
  MAC.set = h.s;
  toast(`Undid the last change to book ${h.b}, set ${h.s}`);
  renderMacros();
}
const macEmpty = m => !m || !(m.n || m.l.some(x => x.trim()));
const GS_SLOT = { ear1: 'left_ear', ear2: 'right_ear', ring1: 'left_ring', ring2: 'right_ring' };
const gearText = gear =>
  '{ ' +
  SLOTS.filter(sl => gear[sl.k])
    .map(sl => `${GS_SLOT[sl.k] || sl.k}=${gear[sl.k].special === 'empty' ? 'empty' : JSON.stringify(gear[sl.k].name)}`)
    .join(', ') +
  ' }';
const cpItem = g => {
  if (!g) return null;
  const c = Object.assign({}, g, { dirty: true });
  delete c.inherited;
  delete c.raw;
  return c;
};
function clipSet(kind, data, text, label) {
  CLIP.kind = kind;
  CLIP.data = JSON.parse(JSON.stringify(data));
  CLIP.text = text;
  CLIP.label = label;
}
// what to paste: our own copy when the clipboard still holds it, otherwise the plain text from elsewhere
function clipFrom(text) {
  if (text == null || (CLIP.text != null && text.replace(/\r/g, '') === CLIP.text.replace(/\r/g, '')))
    return CLIP.kind ? { kind: CLIP.kind, data: CLIP.data } : null;
  return text.trim() ? { kind: 'text', data: text } : null;
}
function gearFromText(t) {
  const g = {};
  const re = /([A-Za-z_]+[12]?)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|empty\b|\{[^{}]*\})/g;
  let m;
  while ((m = re.exec(t))) {
    const k = canonSlot(m[1]);
    if (!k) {
      re.lastIndex = m.index + m[1].length;
      continue;
    }
    const v = parseItemValue(m[2]);
    if (v && v.name) {
      delete v.raw;
      v.dirty = true;
      g[k] = v;
    }
  }
  return g;
}
// macros
function macOp(op, i, text) {
  const b = MAC.book,
    s = MAC.set;
  i = i == null ? MAC.sel : i;
  const cur = (macSetOf(b, s) || [])[i];
  if (op === 'copy' || op === 'cut') {
    const m = cur || blankMacro();
    if (macEmpty(m)) {
      toast('That button is empty');
      return null;
    }
    const t = m.l.filter(x => x.trim()).join('\n');
    clipSet('macro', m, t, m.n || 'macro');
    if (op === 'cut') {
      macSnap(b, s);
      macEnsure(b, s)[i] = blankMacro();
      macTouch();
    }
    toast((op === 'cut' ? 'Cut “' : 'Copied “') + (m.n || 'macro') + '”. Pick a button and press Ctrl+V.');
    renderMacros();
    return t;
  }
  if (op === 'paste') {
    const c = clipFrom(text);
    if (!c) {
      toast('Copy a macro first');
      return;
    }
    let m;
    if (c.kind === 'macro') m = JSON.parse(JSON.stringify(c.data));
    else if (c.kind === 'text') {
      const ls = c.data
        .replace(/\r/g, '')
        .split('\n')
        .map(x => x.trimEnd())
        .filter(x => x.trim());
      if (!ls.length) return;
      m = cur && !macEmpty(cur) ? JSON.parse(JSON.stringify(cur)) : blankMacro();
      m.l = ls.slice(0, 6).concat(Array(6).fill('')).slice(0, 6);
      if (!m.n) {
        const q = /"([^"]+)"/.exec(ls[0]) || /^\/\w+\s+(\S+)/.exec(ls[0]);
        m.n = q ? q[1].replace(/[^A-Za-z0-9 ]/g, '').slice(0, MAC_NAME) : '';
      }
      if (ls.length > 6) toast('Only the first 6 lines fit in one macro');
    } else {
      toast(
        c.kind === 'page' ? 'That’s a whole page. Point at a set tab and press Ctrl+V.' : 'That’s gear, not a macro'
      );
      return;
    }
    macSnap(b, s);
    macEnsure(b, s)[i] = m;
    macTouch();
    MAC.sel = i;
    renderMacros();
    return;
  }
  if (op === 'clear') {
    if (macEmpty(cur)) return;
    macSnap(b, s);
    macEnsure(b, s)[i] = blankMacro();
    macTouch();
    toast('Cleared. Ctrl+Z puts it back.');
    renderMacros();
  }
}
function pageOp(op, sn, text) {
  const b = MAC.book,
    s = sn || MAC.set,
    set = macSetOf(b, s);
  if (op === 'copy') {
    if (!set || set.every(macEmpty)) {
      toast('That page is empty');
      return null;
    }
    const t = set
      .map((m, i) =>
        macEmpty(m)
          ? ''
          : `[${i < 10 ? 'Ctrl' : 'Alt'} ${((i % 10) + 1) % 10}] ${m.n}\n` + m.l.filter(x => x.trim()).join('\n')
      )
      .filter(Boolean)
      .join('\n\n');
    clipSet('page', { b, s, m: set }, t, `book ${b}, set ${s}`);
    MAC.clipPage = { b, s, m: JSON.parse(JSON.stringify(set)) };
    toast(`Copied book ${b}, set ${s}. Point at another set tab and press Ctrl+V.`);
    renderMacros();
    return t;
  }
  if (op === 'paste') {
    const c = clipFrom(text);
    const pg = c && c.kind === 'page' ? c.data : MAC.clipPage;
    if (!pg) {
      toast('Copy a page first');
      return;
    }
    if (pg.b === b && pg.s === s) {
      toast('That’s the page you copied. Pick another set first.');
      return;
    }
    macSnap(b, s);
    macData().sets[macKey(b, s)] = JSON.parse(JSON.stringify(pg.m));
    MAC.set = s;
    macTouch();
    toast(`Pasted into book ${b}, set ${s}. Ctrl+Z undoes it.`);
    renderMacros();
    return;
  }
  if (op === 'clear') {
    if (!set || set.every(macEmpty)) return;
    macSnap(b, s);
    macData().sets[macKey(b, s)] = Array.from({ length: 20 }, blankMacro);
    MAC.set = s;
    macTouch();
    toast(`Cleared book ${b}, set ${s}. Ctrl+Z puts it back.`);
    renderMacros();
  }
}
// gear
function slotOp(op, k, text) {
  const st = S.sets.get(S.current);
  if (!st) return;
  const res = resolveGear(st),
    it = res[k];
  if (op === 'copy' || op === 'cut') {
    if (!it) {
      toast('That slot is empty');
      return null;
    }
    const t = it.special === 'empty' ? 'empty' : it.name;
    clipSet('item', cpItem(it), t, t);
    if (op === 'cut') {
      delete st.gear[k];
      renderAll();
    }
    toast(
      (op === 'cut' ? 'Cut ' : 'Copied ') +
        t +
        (op === 'cut' && res[k] && st.base ? '' : '') +
        '. Ctrl+V on another slot or set pastes it.'
    );
    return t;
  }
  if (op === 'paste') {
    const c = clipFrom(text);
    if (!c) {
      toast('Copy an item first');
      return;
    }
    if (c.kind === 'item') {
      setSlot(k, JSON.parse(JSON.stringify(c.data)));
      return;
    }
    if (c.kind === 'set') {
      setOp('paste', S.current, text);
      return;
    }
    if (c.kind === 'text') {
      const g = gearFromText(c.data);
      if (Object.keys(g).length) {
        setOp('paste', S.current, text);
        return;
      }
      const nm = c.data
        .trim()
        .split('\n')[0]
        .trim()
        .replace(/^["']|["'],?$/g, '');
      if (!nm || nm.length > 40) return;
      const f = findItem(nm);
      setSlot(k, { name: f ? f.n : nm });
      if (!f) toast(`“${nm}” isn’t in the item list, but it’s in the set as typed`);
      return;
    }
    toast('That’s a macro, not gear');
    return;
  }
  if (op === 'clear') {
    if (!st.gear[k]) {
      toast(
        it
          ? 'That item comes from the set this one builds on. Use “Leave this slot empty” to take it off.'
          : 'Already empty'
      );
      return;
    }
    delete st.gear[k];
    renderAll();
    return;
  }
  if (op === 'empty') {
    setSlot(k, { name: 'empty', special: 'empty' });
    return;
  }
}
function setOp(op, key, text, onlyEmpty) {
  const st = S.sets.get(key);
  if (!st) return;
  if (op === 'copy') {
    const res = resolveGear(st),
      g = {};
    SLOTS.forEach(sl => {
      if (res[sl.k]) g[sl.k] = cpItem(res[sl.k]);
    });
    if (!Object.keys(g).length) {
      toast('That set has no gear yet');
      return null;
    }
    const t = gearText(g);
    clipSet('set', g, t, setLabel(st.path));
    toast(`Copied the gear in ${setLabel(st.path)}. Ctrl+V on another set pastes it.`);
    return t;
  }
  if (op === 'paste') {
    const c = clipFrom(text);
    let g =
      c && c.kind === 'set'
        ? c.data
        : c && c.kind === 'item'
          ? null
          : c && c.kind === 'text'
            ? gearFromText(c.data)
            : null;
    if (c && c.kind === 'item') {
      toast('Pick a slot for the item: right-click a slot, or point at it and press Ctrl+V');
      return;
    }
    if (!g || !Object.keys(g).length) {
      toast('Copy a set (or some gear text like head="Walahra Turban") first');
      return;
    }
    let n = 0;
    for (const k in g) {
      if (onlyEmpty && resolveGear(st)[k]) continue;
      st.gear[k] = JSON.parse(JSON.stringify(g[k]));
      n++;
    }
    S.current = key;
    renderAll();
    toast(
      n
        ? `Pasted ${n} item${n === 1 ? '' : 's'} into ${setLabel(st.path)}. Ctrl+Z undoes it.`
        : 'No empty slots to fill'
    );
    return;
  }
  if (op === 'clear') {
    if (!Object.keys(st.gear).length) return;
    st.gear = {};
    S.current = key;
    renderAll();
    toast(`Cleared ${setLabel(st.path)}. Ctrl+Z undoes it.`);
  }
}
function ctxClose() {
  const m = $('#ctxMenu');
  if (m) {
    const back = m._back;
    m.remove();
    if (back && document.body.contains(back)) back.focus({ preventScroll: true });
  }
}
function ctxOpen(x, y, title, items, back) {
  ctxClose();
  items = items.filter(Boolean);
  const m = document.createElement('div');
  m.id = 'ctxMenu';
  m.className = 'ctx';
  m.setAttribute('role', 'menu');
  m.setAttribute('aria-label', title);
  m._back = back;
  m.innerHTML =
    `<div class="ctx-t">${esc(title)}</div>` +
    items
      .map((it, i) =>
        it === '-'
          ? '<div class="ctx-sep" role="separator"></div>'
          : `<button role="menuitem" data-cm="${i}"${it.off ? ' disabled' : ''}${it.danger ? ' class="danger"' : ''}><span>${esc(it.l)}</span>${it.k ? `<kbd>${esc(it.k)}</kbd>` : ''}</button>`
      )
      .join('');
  document.body.appendChild(m);
  const r = m.getBoundingClientRect();
  m.style.left = Math.max(4, Math.min(x, innerWidth - r.width - 4)) + 'px';
  m.style.top = Math.max(4, Math.min(y, innerHeight - r.height - 4)) + 'px';
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-cm]');
    if (!b || b.disabled) return;
    const it = items[+b.dataset.cm];
    ctxClose();
    it.f();
  });
  m.addEventListener('keydown', e => {
    const bs = [...m.querySelectorAll('button:not([disabled])')],
      i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      bs[e.key === 'Home' ? 0 : bs.length - 1].focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      ctxClose();
    }
  });
  const f = m.querySelector('button:not([disabled])');
  if (f) f.focus({ preventScroll: true });
}
const K = (navigator.platform || '').startsWith('Mac') ? '⌘' : 'Ctrl+';
function ctxItems(t) {
  const pasteL = kinds =>
    CLIP.kind && kinds.includes(CLIP.kind)
      ? CLIP.kind === 'set' && kinds.length > 1
        ? ` set “${CLIP.label}”`
        : ` “${CLIP.label}”`
      : '';
  let el;
  if (S.view === 'macros' && (el = t.closest('[data-mac]'))) {
    const i = +el.dataset.mac;
    if (MAC.sel !== i) {
      MAC.sel = i;
      renderMacros();
    }
    const m = (macSetOf(MAC.book, MAC.set) || [])[i],
      e = macEmpty(m);
    return [
      `${i < 10 ? 'Ctrl' : 'Alt'} ${((i % 10) + 1) % 10}${m && m.n ? ' · ' + m.n : ''}`,
      [
        { l: 'Copy', k: K + 'C', off: e, f: () => macOp('copy', i) },
        { l: 'Cut', k: K + 'X', off: e, f: () => macOp('cut', i) },
        { l: 'Paste' + pasteL(['macro']), k: K + 'V', off: CLIP.kind !== 'macro', f: () => macOp('paste', i) },
        { l: 'Clear', k: 'Del', off: e, danger: true, f: () => macOp('clear', i) },
        '-',
        { l: 'Copy this page', f: () => pageOp('copy') },
        {
          l: 'Paste page' + (MAC.clipPage ? ` (book ${MAC.clipPage.b}, set ${MAC.clipPage.s})` : ''),
          k: K + 'Shift+V',
          off: !MAC.clipPage,
          f: () => pageOp('paste')
        },
        MAC_HIST.length ? { l: 'Undo last macro change', k: K + 'Z', f: macUndo } : null
      ]
    ];
  }
  if (S.view === 'macros' && (el = t.closest('[data-macset]'))) {
    const sn = +el.dataset.macset,
      set = macSetOf(MAC.book, sn),
      e = !set || set.every(macEmpty);
    return [
      `Book ${MAC.book}, set ${sn}`,
      [
        {
          l: 'Open',
          f: () => {
            MAC.set = sn;
            MAC.sel = 0;
            renderMacros();
          }
        },
        { l: 'Copy page', k: K + 'C', off: e, f: () => pageOp('copy', sn) },
        {
          l: 'Paste page' + (MAC.clipPage ? ` (book ${MAC.clipPage.b}, set ${MAC.clipPage.s})` : ''),
          k: K + 'V',
          off: !MAC.clipPage || (MAC.clipPage.b === MAC.book && MAC.clipPage.s === sn),
          f: () => pageOp('paste', sn)
        },
        { l: 'Clear page', off: e, danger: true, f: () => pageOp('clear', sn) }
      ]
    ];
  }
  if (S.view !== 'macros' && (el = t.closest('.slot'))) {
    const sb = el.querySelector('[data-slot]');
    if (!sb) return null;
    const k = sb.dataset.slot,
      st = S.sets.get(S.current),
      it = resolveGear(st)[k],
      own = st.gear[k],
      db = it && !it.special ? findItem(it.name) : null;
    const pair = /^(ear|ring)[12]$/.test(k) ? k.replace(/[12]$/, d => (d === '1' ? '2' : '1')) : null;
    return [
      `${SLOT[k].L}${it ? ' · ' + (it.special === 'empty' ? 'empty' : it.name) : ''}`,
      [
        { l: 'Choose item…', k: 'Enter', f: () => openPicker(k) },
        db ? { l: 'Stats', f: () => openDetails(db.n) } : null,
        '-',
        { l: 'Copy item', k: K + 'C', off: !it, f: () => slotOp('copy', k) },
        { l: 'Cut item', k: K + 'X', off: !own, f: () => slotOp('cut', k) },
        {
          l: 'Paste' + pasteL(['item', 'set']),
          k: K + 'V',
          off: !['item', 'set'].includes(CLIP.kind),
          f: () => slotOp('paste', k)
        },
        '-',
        pair
          ? {
              l: `Swap with ${SLOT[pair].L}`,
              f: () => {
                const res = resolveGear(st),
                  a = cpItem(res[k]),
                  b = cpItem(res[pair]);
                if (b) st.gear[k] = b;
                else delete st.gear[k];
                if (a) st.gear[pair] = a;
                else delete st.gear[pair];
                renderAll();
              }
            }
          : null,
        {
          l: st.base ? 'Clear (use the parent set’s item)' : 'Clear',
          k: 'Del',
          off: !own,
          f: () => slotOp('clear', k)
        },
        { l: 'Leave this slot empty (unequip)', off: it && it.special === 'empty', f: () => slotOp('empty', k) }
      ]
    ];
  }
  if ((el = t.closest('[data-set]')) && !t.closest('[data-del]')) {
    const key = el.dataset.set,
      st = S.sets.get(key);
    if (!st) return null;
    const has = Object.keys(resolveGear(st)).length;
    return [
      setLabel(st.path),
      [
        {
          l: 'Open',
          f: () => {
            S.current = key;
            renderAll();
          }
        },
        '-',
        { l: 'Copy gear', k: K + 'C', off: !has, f: () => setOp('copy', key) },
        {
          l: 'Paste gear' + pasteL(['set']) + ' (replace)',
          k: K + 'V',
          off: CLIP.kind !== 'set',
          f: () => setOp('paste', key)
        },
        { l: 'Paste gear into empty slots only', off: CLIP.kind !== 'set', f: () => setOp('paste', key, null, true) },
        {
          l: 'Clear this set’s own gear',
          off: !Object.keys(st.gear).length,
          danger: true,
          f: () => setOp('clear', key)
        }
      ]
    ];
  }
  return null;
}
function bindCtx() {
  document.addEventListener('contextmenu', e => {
    if (e.shiftKey && e.button === 2) return; // Shift+right-click keeps the browser's own menu
    const t = e.target;
    if (!t.closest || t.closest('input, textarea, select, #ctxMenu, [contenteditable]')) return;
    const gpin = S.view === 'deck' && t.closest('[data-dgpin]');
    if (gpin) {
      e.preventDefault();
      const b = gpin.getBoundingClientRect();
      deckGridPinMenu(e.clientX || b.left + 8, e.clientY || b.bottom + 2, gpin);
      return;
    }
    const gcell = S.view === 'deck' && t.closest('[data-dgcell]');
    if (gcell) {
      e.preventDefault();
      const b = gcell.getBoundingClientRect();
      deckGridMenu(e.clientX || b.left + 8, e.clientY || b.bottom + 2, gcell);
      return;
    }
    const key = S.view === 'deck' && t.closest('[data-dkcell]');
    if (key) {
      e.preventDefault();
      const b = key.getBoundingClientRect();
      deckKeyMenu(e.clientX || b.left + 8, e.clientY || b.bottom + 2, key);
      return;
    }
    const r = ctxItems(t);
    if (!r) return;
    e.preventDefault();
    let x = e.clientX,
      y = e.clientY;
    if (!x && !y) {
      const b = (t.closest('[data-mac], [data-macset], .slot, [data-set]') || t).getBoundingClientRect();
      x = b.left + 12;
      y = b.top + Math.min(b.height, 28);
    }
    ctxOpen(x, y, r[0], r[1], t.closest('button, [tabindex]') || null);
  });
  document.addEventListener(
    'mousedown',
    e => {
      if (!e.target.closest('#ctxMenu')) ctxClose();
    },
    true
  );
  addEventListener('blur', ctxClose);
  addEventListener('resize', ctxClose);
  document.addEventListener(
    'scroll',
    e => {
      if (!(e.target.closest && e.target.closest('#ctxMenu'))) ctxClose();
    },
    true
  );
  const busy = () => {
    const a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
    if ($('#ctxMenu')) return true;
    if (['#picker', '#infoDlg', '#pasteDlg'].some(q => $(q) && !$(q).hidden)) return true;
    const s = getSelection();
    return !!(s && String(s).trim());
  };
  let hoverSlot = null,
    hoverTab = null;
  document.addEventListener('mouseover', e => {
    const tb = e.target.closest && e.target.closest('[data-macset]');
    hoverTab = tb ? +tb.dataset.macset : null;
  });
  document.addEventListener('mouseover', e => {
    const s = e.target.closest && e.target.closest('.slot [data-slot], .slot');
    hoverSlot = s
      ? s.dataset.slot || (s.querySelector('[data-slot]') || {}).dataset.slot
      : hoverSlot && e.target.closest && e.target.closest('#editor')
        ? hoverSlot
        : null;
  });
  const target = () => {
    const a = document.activeElement;
    if (S.view === 'macros') {
      const tb = a && a.closest && a.closest('[data-macset]');
      if (tb) return { kind: 'page', s: +tb.dataset.macset };
      if (hoverTab) return { kind: 'page', s: hoverTab };
      return { kind: 'macro' };
    }
    if (S.view !== 'sets') return null;
    if (a && a.closest && a.closest('[data-slot]')) return { kind: 'slot', k: a.closest('[data-slot]').dataset.slot };
    if (a && a.closest && a.closest('[data-set]')) return { kind: 'set', key: a.closest('[data-set]').dataset.set };
    if (hoverSlot) return { kind: 'slot', k: hoverSlot };
    return S.current ? { kind: 'set', key: S.current } : null;
  };
  const run = (op, text, shift) => {
    const t = target();
    if (!t) return null;
    if (t.kind === 'macro') return shift && op === 'paste' ? pageOp(op, null, text) : macOp(op, null, text);
    if (t.kind === 'page') return pageOp(op === 'cut' ? 'copy' : op, t.s, text);
    if (t.kind === 'slot') return slotOp(op, t.k, text);
    if (t.kind === 'set') return op === 'cut' ? setOp('copy', t.key) : setOp(op, t.key, text);
  };
  let shiftHeld = false;
  document.addEventListener(
    'keydown',
    e => {
      shiftHeld = e.shiftKey;
    },
    true
  );
  for (const op of ['copy', 'cut'])
    document.addEventListener(op, e => {
      if (busy()) return;
      const t = run(op, null, shiftHeld);
      if (t == null) return;
      e.preventDefault();
      try {
        e.clipboardData.setData('text/plain', t);
      } catch (x) {}
    });
  document.addEventListener('paste', e => {
    if (busy()) return;
    let t = null;
    try {
      t = e.clipboardData.getData('text/plain');
    } catch (x) {}
    e.preventDefault();
    run('paste', t, shiftHeld);
  });
  document.addEventListener(
    'keydown',
    e => {
      if (busy()) return;
      const mod = e.ctrlKey || e.metaKey;
      if (S.view === 'macros') {
        if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
          e.preventDefault();
          e.stopImmediatePropagation();
          macUndo();
          return;
        }
        const a = document.activeElement,
          onTab = a && a.closest && a.closest('[data-macset]');
        if (!mod && (e.key === 'Delete' || e.key === 'Backspace')) {
          e.preventDefault();
          if (onTab) pageOp('clear', +onTab.dataset.macset);
          else macOp('clear');
          return;
        }
        if (!mod && !onTab && /^Arrow/.test(e.key) && (!a || a === document.body || a.closest('[data-mac]'))) {
          const cols = innerWidth <= 1100 ? 5 : 10,
            d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
          const n = MAC.sel + d;
          if (n < 0 || n > 19) return;
          e.preventDefault();
          MAC.sel = n;
          renderMacros();
          const b = $(`[data-mac="${n}"]`);
          if (b) b.focus({ preventScroll: true });
          return;
        }
        return;
      }
      if (!mod && (e.key === 'Delete' || e.key === 'Backspace')) {
        const t = target();
        if (t && t.kind === 'slot' && (document.activeElement.closest('[data-slot]') || hoverSlot)) {
          e.preventDefault();
          slotOp('clear', t.k);
        }
      }
    },
    true
  );
}
const isRangedSet = p => /(^|\.)(RA|Ranged|Preshot|Midshot)(\.|$)|Ranged Attack|Preshot|Midshot/i.test(p.join('.'));
function macTouch() {
  const d = macData();
  d.dirty[macKey(MAC.book, MAC.set)] = true;
  macSave();
}
function bindMacros() {
  const ed = $('#editor');
  ed.addEventListener('click', e => {
    if (S.view !== 'macros') return;
    const t = e.target.closest('[data-mac]');
    if (t) {
      MAC.sel = +t.dataset.mac;
      renderMacros();
      return;
    }
    const st = e.target.closest('[data-macset]');
    if (st) {
      MAC.set = +st.dataset.macset;
      renderMacros();
      return;
    }
    if (e.target.id === 'macJob') {
      MAC.follow = null;
      renderMacros();
      return;
    }
    if (e.target.id === 'macUseJob' || e.target.id === 'macUseSub') {
      const m = S.setup.macro;
      m.on = true;
      if (e.target.id === 'macUseJob') {
        m.book = MAC.book;
        m.set = MAC.set;
        toast(`${S.job} now switches to macro book ${MAC.book}, set ${MAC.set} when it loads`);
      } else {
        const sp = m.subs.find(x => x.sub === S.sub);
        if (sp) {
          sp.book = MAC.book;
          sp.set = MAC.set;
        } else m.subs.push({ sub: S.sub, book: MAC.book, set: MAC.set });
        toast(`${S.job}/${S.sub} now switches to macro book ${MAC.book}, set ${MAC.set}`);
      }
      S.setup = normSetup(S.setup);
      MAC.follow = [FILES.cur, S.job, S.sub, MAC.book, MAC.set].join('|');
      renderAll();
      return;
    }
    if (e.target.id === 'macDlAll') {
      downloadMacrosAll();
      return;
    }
    if (e.target.id === 'macArrange') {
      openBookArranger();
      return;
    }
    if (e.target.id === 'dkMacRead') {
      deskMacRead();
      return;
    }
    if (e.target.id === 'dkMacWrite') {
      deskMacWrite(false);
      return;
    }
    if (e.target.id === 'dkMacWriteCh') {
      deskMacWrite(true);
      return;
    }
    if (e.target.id === 'macPgCopy') {
      const set = macSetOf(MAC.book, MAC.set);
      if (!set) return;
      MAC.clipPage = { b: MAC.book, s: MAC.set, m: JSON.parse(JSON.stringify(set)) };
      toast(`Copied book ${MAC.book}, set ${MAC.set}. Pick another set (or book) and Paste page.`);
      renderMacros();
      return;
    }
    if (e.target.id === 'macPgPaste' && MAC.clipPage) {
      if (MAC.clipPage.b === MAC.book && MAC.clipPage.s === MAC.set) {
        toast('That’s the page you copied. Pick another set first.');
        return;
      }
      if (
        !e.target.dataset.armed &&
        macSetOf(MAC.book, MAC.set) &&
        macSetOf(MAC.book, MAC.set).some(m => m.n || m.l.some(x => x.trim()))
      ) {
        e.target.dataset.armed = '1';
        e.target.textContent = 'Click again to replace this page';
        return;
      }
      macSnap(MAC.book, MAC.set);
      const d = macData();
      d.sets[macKey(MAC.book, MAC.set)] = JSON.parse(JSON.stringify(MAC.clipPage.m));
      macTouch();
      toast(`Pasted into book ${MAC.book}, set ${MAC.set}`);
      renderMacros();
      return;
    }
    if (e.target.id === 'macCopy' || e.target.id === 'macCut') {
      const set = macEnsure(MAC.book, MAC.set),
        m = set[MAC.sel];
      MAC.clip = JSON.parse(JSON.stringify(m));
      if (e.target.id === 'macCut') {
        set[MAC.sel] = blankMacro();
        macTouch();
      }
      toast((e.target.id === 'macCut' ? 'Cut ' : 'Copied ') + (m.n || 'the macro') + '. Pick a button and Paste.');
      renderMacros();
      return;
    }
    if (e.target.id === 'macPaste' && MAC.clip) {
      const set = macEnsure(MAC.book, MAC.set);
      set[MAC.sel] = JSON.parse(JSON.stringify(MAC.clip));
      macTouch();
      renderMacros();
      return;
    }
    if (e.target.id === 'macClear') {
      const set = macEnsure(MAC.book, MAC.set);
      set[MAC.sel] = blankMacro();
      macTouch();
      renderMacros();
      return;
    }
    if (e.target.id === 'macDl') {
      downloadMacros();
      return;
    }
  });
  // drag one button onto another: swap them (Ctrl/⌘ held on drop: copy)
  let dragFrom = null;
  let dragSet = null;
  ed.addEventListener('dragstart', e => {
    if (S.view !== 'macros') return;
    const st = e.target.closest && e.target.closest('[data-macset]');
    if (st) {
      dragSet = +st.dataset.macset;
      e.dataTransfer.effectAllowed = 'copyMove';
      try {
        e.dataTransfer.setData('text/plain', 'set' + dragSet);
      } catch (x) {}
    }
  });
  ed.addEventListener('dragover', e => {
    if (S.view !== 'macros' || dragSet == null) return;
    const t = e.target.closest && e.target.closest('[data-macset]');
    if (!t) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = e.ctrlKey || e.metaKey ? 'copy' : 'move';
    document.querySelectorAll('.mac-sets .drop').forEach(x => x !== t && x.classList.remove('drop'));
    t.classList.add('drop');
  });
  ed.addEventListener('drop', e => {
    if (S.view !== 'macros' || dragSet == null) return;
    const t = e.target.closest && e.target.closest('[data-macset]');
    if (!t) return;
    e.preventDefault();
    const to = +t.dataset.macset,
      from = dragSet,
      d = macData(),
      b = MAC.book,
      copy = e.ctrlKey || e.metaKey;
    dragSet = null;
    if (to !== from) {
      const a = d.sets[macKey(b, from)] || Array.from({ length: 20 }, blankMacro),
        c = d.sets[macKey(b, to)] || Array.from({ length: 20 }, blankMacro);
      if (copy) d.sets[macKey(b, to)] = JSON.parse(JSON.stringify(a));
      else {
        d.sets[macKey(b, to)] = a;
        d.sets[macKey(b, from)] = c;
        d.dirty[macKey(b, from)] = true;
      }
      d.dirty[macKey(b, to)] = true;
      macSave();
      MAC.set = to;
      toast(copy ? `Copied set ${from} to set ${to}` : `Swapped sets ${from} and ${to}`);
    }
    renderMacros();
  });
  ed.addEventListener('dragend', () => {
    dragSet = null;
    document.querySelectorAll('.mac-sets .drop').forEach(x => x.classList.remove('drop'));
  });
  ed.addEventListener('dragstart', e => {
    if (S.view !== 'macros') return;
    const t = e.target.closest && e.target.closest('[data-mac]');
    if (!t) return;
    dragFrom = +t.dataset.mac;
    e.dataTransfer.effectAllowed = 'copyMove';
    try {
      e.dataTransfer.setData('text/plain', String(dragFrom));
    } catch (x) {}
  });
  ed.addEventListener('dragover', e => {
    if (S.view !== 'macros' || dragFrom == null) return;
    const t = e.target.closest && e.target.closest('[data-mac]');
    if (!t) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = e.ctrlKey || e.metaKey ? 'copy' : 'move';
    document.querySelectorAll('.mac-tile.drop').forEach(x => x !== t && x.classList.remove('drop'));
    t.classList.add('drop');
  });
  ed.addEventListener('dragleave', e => {
    const t = e.target.closest && e.target.closest('[data-mac]');
    if (t) t.classList.remove('drop');
  });
  ed.addEventListener('drop', e => {
    if (S.view !== 'macros' || dragFrom == null) return;
    const t = e.target.closest && e.target.closest('[data-mac]');
    if (!t) return;
    e.preventDefault();
    const to = +t.dataset.mac,
      set = macEnsure(MAC.book, MAC.set),
      copy = e.ctrlKey || e.metaKey;
    if (to !== dragFrom) {
      if (copy) set[to] = JSON.parse(JSON.stringify(set[dragFrom]));
      else [set[to], set[dragFrom]] = [set[dragFrom], set[to]];
      macTouch();
      MAC.sel = to;
      toast(copy ? 'Copied' : 'Swapped');
    }
    dragFrom = null;
    renderMacros();
  });
  ed.addEventListener('dragend', () => {
    dragFrom = null;
    document.querySelectorAll('.mac-tile.drop').forEach(x => x.classList.remove('drop'));
  });
  ed.addEventListener('keydown', e => {
    if (S.view !== 'macros') return;
    const t = e.target,
      sel = $('#macIns');
    if (!sel) return;
    if (t.id === 'macFind') {
      if (e.key === 'Enter') {
        e.preventDefault();
        const o = [...sel.options].find(o => o.value && !o.disabled);
        if (o) {
          sel.value = o.value;
          macInsert(sel);
        }
      } else if (e.key === 'ArrowDown' && sel.size) {
        e.preventDefault();
        sel.focus();
        if (sel.selectedIndex < 0) {
          const k = [...sel.options].findIndex(o => o.value && !o.disabled);
          if (k >= 0) sel.selectedIndex = k;
        }
      } else if (e.key === 'Escape' && t.value) {
        e.preventDefault();
        t.value = '';
        MAC.find = '';
        sel.innerHTML = macInsOpts(macInsertOptions());
        if (!MAC.cat) sel.removeAttribute('size');
      }
    } else if (t.id === 'macIns' && sel.size && e.key === 'Enter') {
      e.preventDefault();
      macInsert(sel);
    }
  });
  ed.addEventListener('click', e => {
    if (S.view !== 'macros') return;
    const del = e.target.closest && e.target.closest('[data-msubdel]');
    if (del) {
      macSubsSet(macSubs().filter(j => j !== del.dataset.msubdel));
      renderMacros();
      return;
    }
    const sel = e.target.closest && e.target.closest('#macIns');
    if (sel && sel.size && sel.value && e.target.tagName === 'OPTION') macInsert(sel);
  });
  ed.addEventListener('input', e => {
    if (S.view !== 'macros') return;
    const t = e.target;
    if (t.dataset.macl != null) {
      const set = macEnsure(MAC.book, MAC.set);
      set[MAC.sel].l[+t.dataset.macl] = t.value;
      macTouch();
      const n = macBytes(t.value),
        c = t.parentElement.querySelector('.mac-cnt');
      c.textContent = n + '/' + MAC_LINE;
      c.classList.toggle('bad', n > MAC_LINE);
      updTile();
      return;
    }
    if (t.id === 'macFind') {
      MAC.find = t.value;
      const sel = $('#macIns'),
        ins = macInsertOptions();
      sel.innerHTML = macInsOpts(ins);
      if (MAC.find || MAC.cat) sel.size = 8;
      else sel.removeAttribute('size');
      return;
    }
    if (t.id === 'macName') {
      const set = macEnsure(MAC.book, MAC.set);
      set[MAC.sel].n = t.value.slice(0, MAC_NAME);
      macTouch();
      updTile();
      return;
    }
    if (t.id === 'macTitle') {
      const d = macData();
      d.titles = d.titles || Array(40).fill('');
      d.titles[MAC.book - 1] = t.value.slice(0, 15);
      d.titlesDirty = true;
      macSave();
      return;
    }
  });
  const updTile = () => {
    const set = macSetOf(MAC.book, MAC.set),
      m = set[MAC.sel],
      tl = $(`[data-mac="${MAC.sel}"]`);
    if (tl) {
      tl.querySelector('.mac-n').textContent = m.n;
      tl.querySelector('.mac-l').textContent = m.l.find(x => x) || '';
    }
    const b = $('#macDl');
    const d = macData();
    const n = Object.keys(d.dirty).length + (d.titlesDirty ? 1 : 0);
    if (b) {
      b.disabled = !n;
      b.textContent = 'Download changed files' + (n ? ` (${n})` : '');
    }
  };
  ed.addEventListener('change', async e => {
    if (S.view !== 'macros') return;
    const t = e.target;
    if (t.id === 'macFiles' && t.files.length) {
      await importMacroFiles([...t.files]);
      renderMacros();
      return;
    }
    if (t.id === 'macBook') {
      MAC.book = +t.value;
      renderMacros();
      return;
    }
    if (t.id === 'macFuture') {
      try {
        localStorage.setItem(MFUT_KEY, t.checked ? '1' : '0');
      } catch (x) {}
      renderMacros();
      return;
    }
    if (t.id === 'macSubAdd' && t.value) {
      macSubsSet(macSubs().concat([t.value]));
      renderMacros();
      return;
    }
    if (t.id === 'macCat') {
      MAC.cat = t.value;
      renderMacros();
      const f = $('#macFind');
      if (f) f.focus();
      return;
    }
    if (t.id === 'macIns' && t.value && !t.size) {
      macInsert(t);
      return;
    }
  });
}
// every macro book and set Swapsmith holds, changed or not, plus book names: a backup you can copy back in
function allMacroFiles(prefix = '') {
  const d = macData(),
    out = [];
  for (const k of Object.keys(d.sets).sort((x, y) => {
    const [a, b] = x.split(',').map(Number),
      [c, e] = y.split(',').map(Number);
    return a - c || b - e;
  })) {
    const [b, s] = k.split(',').map(Number),
      set = d.sets[k];
    if (set && (set.some(m => !macEmpty(m)) || d.dirty[k]))
      out.push({ name: prefix + macFileName(b, s), bytes: buildMacroDat(set) });
  }
  if (d.titles) {
    out.push({ name: prefix + 'mcr.ttl', bytes: buildTitles(d.titles.slice(0, 20)) });
    if (d.titles.slice(20).some(x => x))
      out.push({ name: prefix + 'mcr_2.ttl', bytes: buildTitles(d.titles.slice(20, 40)) });
  }
  return out;
}
// everything Swapsmith keeps in this browser (files, gear lists, levels, macros, settings) in one file Open can read back
function backupJson() {
  const keys = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('swapsmith')) keys[k] = localStorage.getItem(k);
  }
  return JSON.stringify({ swapsmith_backup: 1, saved: new Date().toISOString(), keys }, null, 1);
}
function restoreBackup(text) {
  let b = null;
  try {
    b = JSON.parse(text);
  } catch (e) {}
  if (!b || b.swapsmith_backup !== 1 || !b.keys) return false;
  const n = Object.keys(b.keys).length;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="rbT" style="max-width:520px"><div class="dlg-h"><div><h3 id="rbT">Restore a backup?</h3><p>Saved ${esc(String(b.saved || '').slice(0, 10))}, ${n} items</p></div></div>
    <p>This replaces everything Swapsmith has in this browser: your job files, gear lists, job levels, macros and settings. Anything you’ve done since the backup is lost, so download a fresh one first if you might want it.</p>
    <div class="row" style="justify-content:flex-end; gap:8px; margin-top:10px"><button class="btn" data-rb="no">Cancel</button><button class="btn primary" data-rb="yes">Restore</button></div></div>`;
  document.body.appendChild(ov);
  ov.querySelector('[data-rb="no"]').focus();
  ov.addEventListener('click', e => {
    const v = e.target.dataset && e.target.dataset.rb;
    if (!v) return;
    ov.remove();
    if (v !== 'yes') return;
    for (const k of Object.keys(localStorage).filter(k => k.startsWith('swapsmith'))) localStorage.removeItem(k);
    for (const [k, v2] of Object.entries(b.keys)) {
      try {
        localStorage.setItem(k, v2);
      } catch (x) {}
    }
    location.reload();
  });
  return true;
}
async function downloadMacrosAll() {
  const files = allMacroFiles();
  if (!files.length) {
    toast('No macros read or made yet. Open your macro files first.');
    return;
  }
  const readme = [
    'Swapsmith macro backup: every macro book and set Swapsmith has, plus book names.',
    '',
    'To put them back: copy these into FINAL FANTASY XI/USER/<your character id folder>/ while logged out (character select or the game closed).',
    'Keep a copy of that folder first.'
  ].join('\r\n');
  const dl =
    DLAPI ||
    (await (async () => {
      try {
        return await window.claude.use('downloads');
      } catch (e) {
        return null;
      }
    })());
  if (!dl) {
    toast('Download isn’t available here');
    return;
  }
  try {
    await dl.save({
      filename: `Swapsmith macros backup ${new Date().toISOString().slice(0, 10)}.zip`,
      data: zipMany([...files, { name: 'README.txt', text: readme }])
    });
    toast(`Saved ${files.length} macro file${files.length === 1 ? '' : 's'}`);
  } catch (e) {
    if (e && e.code === 'declined') return;
    toast('Download failed');
  }
}
async function downloadMacros() {
  const d = macData(),
    files = [];
  for (const k of Object.keys(d.dirty)) {
    const [b, s] = k.split(',').map(Number);
    const set = d.sets[k];
    if (set) files.push({ name: macFileName(b, s), bin: buildMacroDat(set) });
  }
  if (d.titlesDirty && d.titles) {
    files.push({ name: 'mcr.ttl', bin: buildTitles(d.titles.slice(0, 20)) });
    if (d.titles.slice(20).some(x => x)) files.push({ name: 'mcr_2.ttl', bin: buildTitles(d.titles.slice(20, 40)) });
  }
  const too = [];
  for (const k of Object.keys(d.dirty)) {
    const set = d.sets[k];
    (set || []).forEach((m, i) =>
      m.l.forEach((l, j) => {
        if (macBytes(l) > MAC_LINE)
          too.push(`book ${k.replace(',', ' set ')}, ${i < 10 ? 'Ctrl' : 'Alt'} ${(i % 10) + 1} line ${j + 1}`);
      })
    );
  }
  const readme = [
    'Swapsmith macro files',
    '',
    'Copy these into FINAL FANTASY XI/USER/<your character id folder>/ (where the mcr*.dat files already are),',
    'ONLY while logged out: at the character select screen, or with the game closed. The game saves its own copy',
    'when you log out and would overwrite these. Keep a backup of the old files first.',
    '',
    ...files.map(f => '  ' + f.name),
    ...(too.length ? ['', 'Lines cut to 60 characters:', ...too.map(x => '  ' + x)] : [])
  ].join('\r\n');
  const zip = zipMany([...files.map(f => ({ name: f.name, bytes: f.bin })), { name: 'README.txt', text: readme }]);
  const dl =
    DLAPI ||
    (await (async () => {
      try {
        return await window.claude.use('downloads');
      } catch (e) {
        return null;
      }
    })());
  if (!dl) {
    toast('Download isn’t available here');
    return;
  }
  try {
    await dl.save({ filename: 'Swapsmith macros.zip', data: zip });
    d.dirty = {};
    d.titlesDirty = false;
    macSave();
    renderMacros();
    toast(`Saved ${files.length} macro file${files.length === 1 ? '' : 's'}. Copy them in while logged out.`);
  } catch (e) {
    if (e && e.code === 'declined') return;
    toast('Download failed');
  }
}

// several files in one zip, folders included in the names (stored, not compressed)
function zipMany(files) {
  const enc = new TextEncoder(),
    parts = [],
    cens = [];
  let off = 0;
  for (const f of files) {
    const data = f.bytes || enc.encode(f.text.replace(/\r?\n/g, '\r\n')),
      nm = enc.encode(f.name),
      crc = crc32(data);
    const loc = new Uint8Array(30 + nm.length),
      dv = new DataView(loc.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0x21, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, nm.length, true);
    dv.setUint16(28, 0, true);
    loc.set(nm, 30);
    const cen = new Uint8Array(46 + nm.length),
      cv = new DataView(cen.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nm.length, true);
    cv.setUint32(42, off, true);
    cen.set(nm, 46);
    parts.push(loc, data);
    cens.push(cen);
    off += loc.length + data.length;
  }
  const cenLen = cens.reduce((a, c) => a + c.length, 0);
  const end = new Uint8Array(22),
    ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cenLen, true);
  ev.setUint32(16, off, true);
  return new Blob([...parts, ...cens, end]);
}
// every saved file, generated and laid out the way the addons look for them:
// GearSwap reads Windower/addons/GearSwap/data/<Name>_<JOB>.lua; LuAshitacast reads Ashita/config/addons/luashitacast/<Name>_<id>/<JOB>.lua
function allFilesForZip() {
  stashCurrent();
  const here = FILES.cur,
    keep = snapshot(),
    out = [],
    seen = new Set();
  UNDO.busy = true;
  try {
    for (const f of FILES.list) {
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      } catch (e) {}
      if (!d) continue;
      restoreFrom(d);
      DB.cache.clear();
      if (!hasWork() && f.id !== here) continue;
      const r = exportFile(),
        nm = fileName(),
        who = charNameOf() || 'Character';
      let path = isLac() ? `LuAshitacast/${who}_ID/${isSharedFile() ? 'shared' : S.job}.lua` : `GearSwap/data/${nm}`;
      for (let i = 2; seen.has(path.toLowerCase()); i++) path = path.replace(/(?: \(\d+\))?\.lua$/i, ` (${i}).lua`);
      seen.add(path.toLowerCase());
      out.push({ name: path, text: r.text, fmt: S.format, job: S.job, char: S.charName });
    }
  } finally {
    restoreFrom(keep);
    DB.cache.clear();
    UNDO.busy = false;
  }
  const gs = out.filter(x => x.fmt !== 'lac'),
    lac = out.filter(x => x.fmt === 'lac');
  const readme = [
    'Swapsmith files',
    '',
    'Made ' + new Date().toLocaleString() + '. ' + out.length + ' file' + (out.length === 1 ? '' : 's') + '.',
    ''
  ];
  if (gs.length)
    readme.push(
      'GearSwap and Mote-Libs (Windower):',
      '  Copy the files in GearSwap/data into Windower/addons/GearSwap/data.',
      '  GearSwap loads <Name>_<JOB>.lua for your character on login and job change, or type //gs load <file>.',
      '  Mote-Libs files need the Mote libraries, which come with GearSwap (addons/GearSwap/libs).',
      ...gs.map(x => '  - ' + x.name.replace('GearSwap/data/', '') + (x.fmt === 'mote' ? ' (Mote-Libs)' : '')),
      ''
    );
  if (lac.length)
    readme.push(
      'LuAshitacast (Ashita v4):',
      '  Each character folder is named <Name>_ID here. LuAshitacast uses <Name>_<your character id>:',
      '  type /lac newlua once in game to see the real folder under Ashita/config/addons/luashitacast,',
      '  then copy the .lua files into it (or rename this folder to match), and /lac load.',
      ...lac.map(x => '  - ' + x.name.replace('LuAshitacast/', '')),
      ''
    );
  readme.push(
    '',
    'Macros (FINAL FANTASY XI USER folder), if there: every macro book and set Swapsmith has. Copy them into FINAL FANTASY XI/USER/<your character id folder>/ only while logged out, and keep a copy of that folder first.',
    '',
    'Swapsmith backup.json: everything Swapsmith keeps in your browser (files, gear lists, job levels, macros, settings). If your browser data is ever lost, use Open .lua file and pick this file to put it all back.'
  );
  out.push({ name: 'README.txt', text: readme.join('\n') });
  return out;
}
async function downloadAll(dl) {
  const files = allFilesForZip(),
    n = files.length - 1;
  if (!n) {
    toast('No files with sets in them yet');
    return;
  }
  const stamp = new Date().toISOString().slice(0, 10);
  const mac = allMacroFiles('Macros (FINAL FANTASY XI USER folder)/');
  files.push(...mac, { name: 'Swapsmith backup.json', text: backupJson() });
  try {
    await dl.save({ filename: `Swapsmith files ${stamp}.zip`, data: zipMany(files) });
    if (!DESK) markSaved(exportEach().map(x => ({ id: x.id, text: x.text })));
    toast(
      `Saved ${n} file${n === 1 ? '' : 's'}${mac.length ? ` and ${mac.length} macro file${mac.length === 1 ? '' : 's'}` : ''}, plus a Swapsmith backup you can open to restore everything`
    );
  } catch (e) {
    if (e && e.code === 'declined') return;
    toast('Download isn’t available here. Use Copy instead.');
  }
  renderAll();
}
function zipOne(name, text) {
  const data = new TextEncoder().encode(text.replace(/\n/g, '\r\n'));
  const nm = new TextEncoder().encode(name);
  const crc = crc32(data);
  const loc = new Uint8Array(30 + nm.length);
  const dv = new DataView(loc.buffer);
  dv.setUint32(0, 0x04034b50, true);
  dv.setUint16(4, 20, true);
  dv.setUint16(6, 0x0800, true);
  dv.setUint16(8, 0, true);
  dv.setUint16(10, 0, true);
  dv.setUint16(12, 0x21, true);
  dv.setUint32(14, crc, true);
  dv.setUint32(18, data.length, true);
  dv.setUint32(22, data.length, true);
  dv.setUint16(26, nm.length, true);
  dv.setUint16(28, 0, true);
  loc.set(nm, 30);
  const cen = new Uint8Array(46 + nm.length);
  const cv = new DataView(cen.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(4, 20, true);
  cv.setUint16(6, 20, true);
  cv.setUint16(8, 0x0800, true);
  cv.setUint16(10, 0, true);
  cv.setUint16(12, 0, true);
  cv.setUint16(14, 0x21, true);
  cv.setUint32(16, crc, true);
  cv.setUint32(20, data.length, true);
  cv.setUint32(24, data.length, true);
  cv.setUint16(28, nm.length, true);
  cv.setUint32(42, 0, true);
  cen.set(nm, 46);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, 1, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(12, cen.length, true);
  ev.setUint32(16, loc.length + data.length, true);
  return new Blob([loc, data, cen, end]);
}

// ---------- events ----------
function bind() {
  JOBS.forEach(j => $('#job').insertAdjacentHTML('beforeend', `<option value="${j}">${j} · ${JOB_NAMES[j]}</option>`));
  $('#job').addEventListener('change', e => changeJob(e.target.value));
  const lv = $('#level');
  const applyLevel = v => {
    const n = parseInt(v, 10);
    if (!(n >= 1 && n <= 99) || n === S.level) return;
    S.level = n;
    rememberLevel();
    DB.cache.clear();
    recordStep();
    renderTree();
    renderEditor();
    persist();
    undoButtons();
  };
  lv.addEventListener('input', e => applyLevel(e.target.value));
  lv.addEventListener('change', e => {
    const n = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || S.level));
    e.target.value = n;
    applyLevel(n);
  });
  lv.addEventListener('keydown', e => {
    if (e.key === 'Enter') e.target.blur();
  });
  document.querySelectorAll('[data-lv]').forEach(b =>
    b.addEventListener('click', () => {
      lv.value = b.dataset.lv;
      applyLevel(b.dataset.lv);
    })
  );
  $('#sub').insertAdjacentHTML(
    'beforeend',
    JOBS.map(j => `<option value="${j}">${j} · ${JOB_NAMES[j]}</option>`).join('')
  );
  $('#sub').addEventListener('change', e => {
    S.sub = e.target.value;
    renderAll();
  });
  $('#race').insertAdjacentHTML('beforeend', RACES.map(r => `<option value="${r[0]}">${r[1]}</option>`).join(''));
  $('#race').addEventListener('change', e => {
    S.race = +e.target.value || 0;
    rememberChar();
    DB.cache.clear();
    renderAll();
    toast(
      S.race ? 'Showing only gear ' + RACES.find(r => r[0] === S.race)[1] + ' can wear' : 'Showing gear for every race'
    );
  });
  $('#avatar').insertAdjacentHTML(
    'beforeend',
    PERP_CATS.map(
      ([lab, ids]) =>
        `<optgroup label="${esc(lab)}">${ids
          .map(id => AVATARS.find(a => a[0] === id))
          .sort((p, q) => az(p[1], q[1]))
          .map(a => `<option value="${a[0]}">${a[1]} (${ELEMENTS[a[2]]})</option>`)
          .join('')}</optgroup>`
    ).join('')
  );
  $('#avatar').addEventListener('change', e => {
    S.avatar = e.target.value;
    DB.cache.clear();
    renderAll();
  });
  $('#charName').addEventListener('input', e => {
    const v = e.target.value.replace(/[^A-Za-z]/g, '');
    if (v !== e.target.value) e.target.value = v;
  });
  $('#charName').addEventListener('change', e => switchCharacter(charKeyOf(e.target.value, serverOf())));
  $('#charSel').addEventListener('change', e => {
    const v = e.target.value;
    e.target.blur();
    if (v === '+new' || v === '+move') {
      renderCharSel();
      charDialog(v === '+move');
      return;
    }
    if (v === '+del') {
      renderCharSel();
      deleteCharDialog();
      return;
    }
    switchCharacter(v);
  });
  $('#server').addEventListener('change', e => {
    if (e.target.value !== '+') {
      switchCharacter(charKeyOf(charNameOf() || '', e.target.value));
      if (!charNameOf()) toast('Type the character name too');
      return;
    }
    e.target.value = serverOf();
    deskModal(
      'Add a private server',
      '',
      '<label class="field">Server name<input id="srvName" maxlength="24" placeholder="Horizon, Eden, CatsEyeXI…" autocomplete="off"></label><p class="fine">Characters on it are kept apart from your retail ones: their own files, gear list, levels and macros. In the desktop app it gets its own game folders too.</p>',
      [
        { id: 'cancel', label: 'Cancel' },
        { id: 'ok', label: 'Add', primary: true }
      ],
      id => {
        if (id !== 'ok') return false;
        const n = addServer($('#srvName').value);
        if (!n) {
          toast('Type a name (not Retail)');
          return true;
        }
        renderServer();
        switchCharacter(charKeyOf(charNameOf() || '', n));
        return false;
      }
    );
    setTimeout(() => {
      const i = $('#srvName');
      if (i) {
        i.focus();
        i.addEventListener('keydown', ev => {
          if (ev.key === 'Enter') document.querySelector('[data-dk="ok"]').click();
        });
      }
    }, 0);
  });
  $('#copyChar').addEventListener('click', openCopyToChar);
  $('#charName').addEventListener('keydown', e => {
    if (e.key === 'Enter') e.target.blur();
  });
  $('#charName').addEventListener('focus', () => {
    const dl = $('#dlChars');
    if (dl)
      dl.innerHTML = knownChars()
        .filter(k => serverOf(k) === serverOf())
        .map(k => `<option value="${esc(charNameOf(k))}">`)
        .join('');
  });
  document.querySelectorAll('[data-fmt]').forEach(b => b.addEventListener('click', () => switchFormat(b.dataset.fmt)));
  $('#fileInG').addEventListener('change', e => {
    const t = $('#fileIn');
    const dt = new DataTransfer();
    [...e.target.files].forEach(f => dt.items.add(f));
    t.files = dt.files;
    t.dispatchEvent(new Event('change'));
    e.target.value = '';
  });
  // the Open menu closes once you pick something, or click elsewhere
  document.addEventListener('click', e => {
    const m = $('#openMenu');
    if (m && m.open && (!m.contains(e.target) || e.target.closest('.menu-pop button'))) m.open = false;
  });
  $('#fileIn').addEventListener('change', async e => {
    const m = $('#openMenu');
    if (m) m.open = false;
  });
  $('#fileIn').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    const t = await f.text();
    if (/\.json$/i.test(f.name) && restoreBackup(t)) {
      e.target.value = '';
      return;
    }
    asNewFile(() => importText(t, f.name));
    S.view = 'sets';
    renderAll();
    e.target.value = '';
  });
  $('#newBtn').addEventListener('click', () => {
    $('#newBar').hidden = !$('#newBar').hidden;
  });
  $('#newCancel').addEventListener('click', () => {
    $('#newBar').hidden = true;
  });
  $('#newStarter').addEventListener('click', () => {
    asNewFile(() => newFile({ fresh: true }));
    $('#newBar').hidden = true;
    S.view = 'sets';
    renderAll();
    toast('New ' + fmtName(S.format) + ' file with starter sets. Your previous file is kept in the file list.');
  });
  $('#newEmpty').addEventListener('click', () => {
    asNewFile(() => newFile({ fresh: true, empty: true }));
    $('#newBar').hidden = true;
    S.view = 'sets';
    renderAll();
    toast('New empty ' + fmtName(S.format) + ' file. Your previous file is kept in the file list.');
  });
  $('#selAll').addEventListener('click', () => {
    const all = S.order.every(k => selKeys.has(k));
    if (all) selKeys.clear();
    else S.order.forEach(k => selKeys.add(k));
    renderTree();
    updateSelBar();
  });
  $('#pasteBtn').addEventListener('click', () => {
    $('#pasteDlg').hidden = false;
    $('#pasteTxt').focus();
  });
  $('#pasteCancel').addEventListener('click', () => ($('#pasteDlg').hidden = true));
  $('#pasteOk').addEventListener('click', () => {
    const t = $('#pasteTxt').value;
    if (!t.trim()) return;
    const nm = $('#pasteNm').value.trim() || 'pasted.lua';
    asNewFile(() => importText(t, nm));
    $('#pasteDlg').hidden = true;
    $('#pasteTxt').value = '';
    renderAll();
  });
  $('#treeSearch').addEventListener('input', e => {
    treeFilter = e.target.value;
    renderTree();
  });
  $('#selMode').addEventListener('click', () => {
    selMode = !selMode;
    selKeys.clear();
    renderTree();
    updateSelBar();
  });
  $('#selCancel').addEventListener('click', () => {
    selMode = false;
    selKeys.clear();
    renderTree();
    updateSelBar();
  });
  $('#selDelete').addEventListener('click', () => {
    if (!selKeys.size) return;
    const b = $('#selDelete');
    if (!b.dataset.armed) {
      b.dataset.armed = '1';
      b.textContent = `Click again to delete ${selKeys.size}`;
      setTimeout(() => {
        delete b.dataset.armed;
        updateSelBar();
      }, 4000);
      return;
    }
    const n = selKeys.size;
    [...selKeys].forEach(k => removeSet(k, true));
    selKeys.clear();
    selMode = false;
    delete b.dataset.armed;
    renderAll();
    updateSelBar();
    toast(`Deleted ${n} set${n === 1 ? '' : 's'}. Undo brings them back.`);
  });
  $('#collapseAll').addEventListener('click', () => {
    S.order.forEach(k => closedNodes.add(k));
    saveTree();
    renderTree();
  });
  $('#expandAll').addEventListener('click', () => {
    closedNodes.clear();
    collapsed.clear();
    saveTree();
    renderTree();
  });
  $('#suggT').addEventListener('click', () => {
    showSugg = !showSugg;
    saveTree();
    renderTree();
  });
  $('#tree').addEventListener('click', e => {
    if (e.target.id === 'useT') {
      hideUnusable = !hideUnusable;
      saveTree();
      renderTree();
    }
  });
  // drag a set onto another in the same group to move it there; Alt+↑/↓ moves the focused set
  let dragK = null;
  const sameGroup = (a, b) => groupOf(S.sets.get(a).path) === groupOf(S.sets.get(b).path);
  const clearDrop = () =>
    document
      .querySelectorAll('#tree .drop-before, #tree .drop-after')
      .forEach(x => x.classList.remove('drop-before', 'drop-after'));
  function moveSet(k, target, after) {
    if (!k || k === target || !S.sets.has(target)) return false;
    const o = S.order.filter(x => x !== k);
    let i = o.indexOf(target);
    if (after) i++;
    o.splice(i, 0, k);
    S.order = o;
    renderAll();
    return true;
  }
  $('#tree').addEventListener('dragstart', e => {
    const b = e.target.closest('[data-set]');
    if (!b) return;
    dragK = b.dataset.set;
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', dragK);
    } catch (err) {}
    b.classList.add('dragging');
  });
  $('#tree').addEventListener('dragend', () => {
    dragK = null;
    clearDrop();
    document.querySelectorAll('#tree .dragging').forEach(x => x.classList.remove('dragging'));
  });
  $('#tree').addEventListener('dragover', e => {
    const b = e.target.closest('[data-set]');
    if (!b || !dragK || b.dataset.set === dragK || !sameGroup(dragK, b.dataset.set)) return;
    e.preventDefault();
    const r = b.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    clearDrop();
    b.classList.add(after ? 'drop-after' : 'drop-before');
  });
  $('#tree').addEventListener('dragleave', e => {
    const b = e.target.closest('[data-set]');
    if (b) b.classList.remove('drop-before', 'drop-after');
  });
  $('#tree').addEventListener('drop', e => {
    const b = e.target.closest('[data-set]');
    if (!b || !dragK) return;
    e.preventDefault();
    const after = b.classList.contains('drop-after');
    const k = dragK;
    clearDrop();
    if (moveSet(k, b.dataset.set, after))
      toast('Moved ' + nameOf(S.sets.get(k).path) + '. Sets it builds on still come first in the file.');
  });
  $('#tree').addEventListener('keydown', e => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const b = e.target.closest('[data-set]');
    if (!b) return;
    e.preventDefault();
    const k = b.dataset.set,
      st = S.sets.get(k);
    const sib = S.order.filter(x => x !== k && sameGroup(x, k) && (S.sets.get(x).base || null) === (st.base || null));
    const i = S.order.indexOf(k);
    const t =
      e.key === 'ArrowUp' ? sib.filter(x => S.order.indexOf(x) < i).pop() : sib.find(x => S.order.indexOf(x) > i);
    if (t && moveSet(k, t, e.key === 'ArrowDown'))
      setTimeout(() => {
        const nb = document.querySelector(`#tree [data-set="${CSS.escape(k)}"]`);
        if (nb) nb.focus();
      }, 0);
  });
  $('#tree').addEventListener('keydown', e => {
    const nd = e.target.closest('[data-node]');
    if (nd && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nd.click();
    }
  });
  $('#tree').addEventListener('click', e => {
    const dx = e.target.closest('[data-del]');
    if (dx) {
      const k = dx.dataset.del;
      if (treeDelArm !== k) {
        treeDelArm = k;
        renderTree();
        clearTimeout(treeDelT);
        treeDelT = setTimeout(() => {
          treeDelArm = null;
          renderTree();
        }, 4000);
        return;
      }
      treeDelArm = null;
      removeSet(k);
      renderAll();
      return;
    }
    const sx = e.target.closest('[data-sel]');
    if (sx) {
      const k = sx.dataset.sel;
      sx.checked ? selKeys.add(k) : selKeys.delete(k);
      updateSelBar();
      return;
    }
    const nd = e.target.closest('[data-node]');
    if (nd) {
      e.stopPropagation();
      const n = nd.dataset.node;
      closedNodes.has(n) ? closedNodes.delete(n) : closedNodes.add(n);
      saveTree();
      renderTree();
      return;
    }
    const g = e.target.closest('[data-group]');
    if (g) {
      const n = g.dataset.group;
      collapsed.has(n) ? collapsed.delete(n) : collapsed.add(n);
      saveTree();
      renderTree();
      return;
    }
    const a = e.target.closest('[data-add]');
    if (a) {
      const p = a.dataset.add.split('␟');
      S.current = addSet(p);
      S.view = 'sets';
      renderAll();
      return;
    }
    const s = e.target.closest('[data-set]');
    if (s) {
      S.current = s.dataset.set;
      S.view = 'sets';
      renderAll();
      if (matchMedia('(max-width: 760px)').matches) $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  $('#editor').addEventListener('submit', e => {
    if (e.target.id !== 'childForm') return;
    e.preventDefault();
    const nm = $('#childName')
      .value.trim()
      .replace(/^[.\[\]'"]+|[.\[\]'"]+$/g, '');
    if (!nm) {
      toast('Name the child set first, like Acc or DT');
      return;
    }
    const st = S.sets.get(S.current);
    const path = isLac() ? [(st.path.length === 1 ? st.path[0] : lacName(st.path)) + '_' + nm] : st.path.concat([nm]);
    if (S.sets.has(pkey(path))) {
      S.current = pkey(path);
      renderAll();
      toast('That set already exists');
      return;
    }
    const parent = S.current;
    S.current = addSet(path, {}, parent);
    closedNodes.delete(parent);
    saveTree();
    renderAll();
    toast('Added ' + luaPathLabel(path) + ', inheriting from ' + luaPathLabel(st.path));
  });
  $('#editor').addEventListener('click', e => {
    if (e.target.id === 'enfSplit') {
      const base = S.current;
      const made = ['MndEnfeebles', 'IntEnfeebles']
        .filter(n => !S.sets.has(pkey(['midcast', n])))
        .map(n => addSet(['midcast', n], {}, base));
      renderAll();
      toast(
        'Added ' + made.map(k => luaPathLabel(S.sets.get(k).path)).join(' and ') + '. Fill them from their own pages.'
      );
      return;
    }
    if (e.target.id === 'substFix') {
      const st = S.sets.get(S.current);
      const pk = substParent(st.path);
      if (pk) {
        st.base = pk;
        st.baseExpr = null;
        renderAll();
        toast(
          'Now built on ' + luaPathLabel(S.sets.get(pk).path) + '. Its gear fills the slots this set leaves empty.'
        );
      }
      return;
    }
    if (e.target.id === 'rkToggle') {
      rankOpen = !rankOpen;
      renderEditor();
      return;
    }
    if (e.target.id === 'rkReset') {
      delete S.overrides[S.current];
      renderAll();
      toast('Ranking reset to the default for this set');
      return;
    }
    if (e.target.id === 'rkKids') {
      const ov = S.overrides[S.current];
      const prof = profileFor(S.sets.get(S.current).path, S.job);
      let n = 0;
      descendantsOf(S.current).forEach(k => {
        S.overrides[k] = {
          w: Object.assign({}, prof.w),
          label: ov ? ov.label : prof.label,
          lat: Object.assign({}, prof.lat)
        };
        n++;
      });
      renderAll();
      toast(`Copied this ranking to ${n} child set${n === 1 ? '' : 's'}`);
      return;
    }
    const wd = e.target.closest('[data-wdel]');
    if (wd) {
      const prof = profileFor(S.sets.get(S.current).path, S.job);
      const w = Object.assign({}, prof.w);
      delete w[wd.dataset.wdel];
      setOverride(w);
      return;
    }
    const xr = e.target.closest('[data-xrm]');
    if (xr) {
      const st = S.sets.get(S.current);
      st.extras = (st.extras || []).filter(x => x !== xr.dataset.xrm);
      renderAll();
      return;
    }
    const go = e.target.closest('[data-go]');
    if (go) {
      S.current = go.dataset.go;
      revealInTree(S.current);
      renderAll();
      return;
    }
    const ap = e.target.closest('[data-apply]');
    if (ap) {
      setSlot(ap.dataset.apply, { name: ap.dataset.name });
      return;
    }
    const sw = e.target.closest('[data-swapside]');
    if (sw) {
      const k = sw.dataset.swapside,
        o = k.replace(/[12]$/, d => (d === '1' ? '2' : '1')),
        st = S.sets.get(S.current),
        res = resolveGear(st);
      const cp = g => {
          if (!g) return null;
          const c = Object.assign({}, g, { dirty: true });
          delete c.inherited;
          delete c.raw;
          return c;
        },
        a = cp(res[k]),
        b = cp(res[o]);
      st.gear[k] = b;
      st.gear[o] = a;
      if (!b) delete st.gear[k];
      if (!a) delete st.gear[o];
      toast('Swapped ' + SLOT[k].L + ' and ' + SLOT[o].L);
      renderAll();
      return;
    }
    const sb = e.target.closest('[data-slot]');
    if (sb) {
      openPicker(sb.dataset.slot);
      return;
    }
    if (e.target.id === 'fillEmpty' || e.target.id === 'fillAll') {
      const st = S.sets.get(S.current);
      const { best, prof } = bestForSet(st);
      const res = resolveGear(st);
      let n = 0;
      for (const sl of SLOTS) {
        if (skipWeapon(sl.k, prof)) continue;
        const b = best[sl.k];
        if (!b) continue;
        if (e.target.id === 'fillEmpty' && res[sl.k]) continue;
        if (st.gear[sl.k] && st.gear[sl.k].name === b[0].n) continue;
        st.gear[sl.k] = { name: b[0].n, dirty: true };
        n++;
      }
      toast(n ? `Filled ${n} slot${n === 1 ? '' : 's'} with best-ranked gear` : 'Nothing to change');
      renderAll();
      return;
    }
    if (e.target.id === 'copyPhase') {
      const st = S.sets.get(S.current),
        tp = phaseTwin(st.path),
        k = pkey(tp);
      if (S.sets.has(k)) {
        S.current = k;
        toast('That set already exists, so it’s opened');
      } else {
        const g = {};
        for (const sl in st.gear)
          if (st.gear[sl]) {
            g[sl] = Object.assign({}, st.gear[sl], { dirty: true });
            delete g[sl].raw;
          }
        S.current = addSet(tp, g, null);
        toast('Copied to ' + luaPathLabel(tp));
      }
      revealInTree(S.current);
      renderAll();
      return;
    }
    if (e.target.id === 'clearSet') {
      S.sets.get(S.current).gear = {};
      toast('Cleared every slot in this set');
      renderAll();
      return;
    }
    if (e.target.id === 'mkMacro') {
      // an in-game macro that wears this set: goes in the first empty slot of this job's macro book and set
      const st = S.sets.get(S.current),
        m = S.setup && S.setup.macro;
      if (m && m.on) {
        MAC.follow = null;
        macFollow();
      }
      const set = macEnsure(MAC.book, MAC.set);
      let i = set.findIndex(x => !x.n && !x.l.some(l => l.trim()));
      if (i < 0) i = 0;
      const isRA = isRangedSet(st.path);
      set[i] = isRA
        ? { n: 'Shoot', l: ['/ra <t>', '', '', '', '', ''] }
        : {
            n: setLabel(st.path)
              .replace(/[^A-Za-z0-9 ]/g, '')
              .slice(0, MAC_NAME),
            l: [
              isLac() ? `/lac set ${ruleSetName(st)} 10` : `/console gs equip ${pathExpr(st.path)}`,
              '',
              '',
              '',
              '',
              ''
            ]
          };
      MAC.sel = i;
      macTouch();
      S.view = 'macros';
      renderAll();
      toast(
        `Added to macro book ${MAC.book}, set ${MAC.set}, ${i < 10 ? 'Ctrl' : 'Alt'} ${((i % 10) + 1) % 10}` +
          (isRA ? '. It’s a ranged attack (/ra <t>); your file puts this set on as you shoot.' : '')
      );
      return;
    }
    if (e.target.id === 'delSet') {
      if (delArm !== S.current) {
        delArm = S.current;
        renderEditor();
        clearTimeout(delT);
        delT = setTimeout(() => {
          delArm = null;
          if (S.view === 'sets') renderEditor();
        }, 4000);
        return;
      }
      delArm = null;
      const used = S.rules.some(r => ruleEquips(r).some(a => a.k === S.current));
      removeSet(S.current);
      if (used) toast('Deleted. A rule still pointed at that set; it’s marked in Rules.');
      renderAll();
    }
  });
  $('#editor').addEventListener(
    'toggle',
    e => {
      if (e.target.classList && e.target.classList.contains('statcalc')) {
        UI.statsOpen = e.target.open;
        saveUI();
        return;
      }
      if (e.target.classList && e.target.classList.contains('tp-opts')) {
        UI.tpOpen = e.target.open;
        saveUI();
      }
    },
    true
  );
  $('#editor').addEventListener('change', e => {
    if (e.target.id === 'wclassSel') {
      const st = S.sets.get(S.current);
      st.wclass = e.target.value ? +e.target.value : null;
      renderAll();
      return;
    }
    if (e.target.id === 'extraAdd' && e.target.value) {
      const st = S.sets.get(S.current);
      st.extras = (st.extras || []).concat([e.target.value]);
      renderAll();
      return;
    }
    if (e.target.id === 'baseSel') {
      const st = S.sets.get(S.current);
      st.base = e.target.value || null;
      if (st.base && S.sets.has(st.base)) st.baseExpr = null;
      renderAll();
    }
    if (e.target.id === 'incW') {
      S.includeWeapons = e.target.checked;
      persist();
    }
    if (e.target.dataset && e.target.dataset.merit) {
      setMerit(e.target.dataset.merit, e.target.value);
      UI.statsOpen = true;
      saveUI();
      renderEditor();
      return;
    }
    if (e.target.id === 'ppFavor') {
      UI.ppFavor = e.target.checked;
      saveUI();
      renderEditor();
      return;
    }
    if (e.target.id === 'tpF2') {
      UI.tp = Object.assign(tpOpts(), { f: e.target.value });
      UI.statsOpen = true;
      saveUI();
      renderEditor();
      return;
    }
    if (/^tp(F|Stp|Dw|Md|Rd)$/.test(e.target.id)) {
      const k = { tpF: 'f', tpStp: 'stp', tpDw: 'dw', tpMd: 'md', tpRd: 'rd' }[e.target.id];
      UI.tp = Object.assign(tpOpts(), { [k]: e.target.value });
      UI.tpOpen = true;
      saveUI();
      renderEditor();
      return;
    }
    if (e.target.id === 'tpAll') {
      UI.tpAll = e.target.checked;
      UI.tpOpen = true;
      saveUI();
      renderEditor();
      return;
    }
    if (e.target.id === 'sitL') {
      S.situational = e.target.checked;
      renderAll();
    }
    const wk = e.target.dataset && e.target.dataset.wk;
    if (wk) {
      const prof = profileFor(S.sets.get(S.current).path, S.job);
      const v = parseFloat(e.target.value);
      const w = Object.assign({}, prof.w);
      if (isFinite(v)) w[wk] = v;
      setOverride(w);
    }
    if (e.target.id === 'rkAdd' && e.target.value) {
      const prof = profileFor(S.sets.get(S.current).path, S.job);
      const w = Object.assign({}, prof.w);
      w[e.target.value] = 1;
      setOverride(w);
    }
    const lc = e.target.dataset && e.target.dataset.lat;
    if (lc) {
      const ov = S.overrides[S.current] || {};
      const lat = Object.assign({}, ov.lat);
      if (e.target.value === 'auto') delete lat[lc];
      else lat[lc] = +e.target.value;
      ov.lat = lat;
      if (!ov.w && !Object.keys(lat).length) delete S.overrides[S.current];
      else S.overrides[S.current] = ov;
      renderAll();
      return;
    }
    if (e.target.id === 'rkPreset' && e.target.value) {
      const p = PRESETS.find(x => x[0] === e.target.value);
      setOverride(presetWeights(p[0], S.job), p[1]);
    }
  });
  // picker
  $('#pkSearch').addEventListener('input', e => {
    PK.q = e.target.value;
    renderPicker();
  });
  $('#pkAll').addEventListener('change', e => {
    PK.all = e.target.checked;
    renderPicker();
  });
  $('#pkHi').addEventListener('change', e => {
    PK.hi = pkHi = e.target.checked;
    renderPicker();
  });
  $('#pkUnowned').addEventListener('change', e => {
    PK.unowned = pkUnowned = e.target.checked;
    renderPicker();
  });
  $('#pkMine').addEventListener('change', e => {
    PK.mine = e.target.checked;
    renderPicker();
  });
  $('#pkSort').addEventListener('change', e => {
    PK.az = pkAZ = e.target.value === 'az';
    renderPicker();
  });
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest('[data-info]');
      if (b) {
        e.stopPropagation();
        openDetails(b.dataset.info);
      }
    },
    true
  );
  $('#infoClose').addEventListener('click', () => {
    $('#infoDlg').hidden = true;
  });
  $('#infoBody').addEventListener('click', e => {
    const a = e.target.closest('[data-ownadd]'),
      r = e.target.closest('[data-ownrm]');
    if (!a && !r) return;
    const n = (a || r).dataset[a ? 'ownadd' : 'ownrm'];
    if (a) {
      addOwned([n]);
      if (!OWNED.on) {
        OWNED.on = true;
        saveOwned();
      }
      toast(n + ' added to your gear');
    } else {
      OWNED.items = OWNED.items.filter(x => x.toLowerCase() !== n.toLowerCase());
      saveOwned();
      toast(n + ' removed from your gear');
    }
    renderAll();
    openDetails(n);
  });
  $('#infoDlg').addEventListener('click', e => {
    if (e.target.id === 'infoDlg') $('#infoDlg').hidden = true;
  });
  $('#pkList').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    const cur = S.sets.get(S.current).gear[PK.slot];
    const keepAug = cur && cur.aug && String(cur.name).toLowerCase() === b.dataset.pick.toLowerCase();
    setSlot(PK.slot, { name: b.dataset.pick, aug: keepAug ? cur.aug : null });
    closePicker();
  });
  $('#pkUse').addEventListener('click', () => {
    const n = $('#pkName').value.trim();
    if (!n) {
      toast('Type an item name first');
      return;
    }
    const aug = $('#pkAug')
      .value.split('\n')
      .map(x => x.trim())
      .filter(Boolean);
    const item = /^gear\./.test(n)
      ? { name: (S.source && S.source.ctx.gearVars[n]) || n, expr: n }
      : { name: (findItem(n) || { n }).n, aug: aug.length ? aug : null };
    setSlot(PK.slot, item);
    closePicker();
  });
  $('#pkEmpty').addEventListener('click', () => {
    setSlot(PK.slot, { name: 'empty', special: 'empty' });
    closePicker();
  });
  $('#pkClear').addEventListener('click', () => {
    setSlot(PK.slot, null);
    closePicker();
  });
  $('#pkClose').addEventListener('click', closePicker);
  $('#picker').addEventListener('click', e => {
    if (e.target.id === 'picker') closePicker();
  });
  // spans acting as buttons (inside other buttons, where a real button can't go) answer Enter and Space too
  document.addEventListener(
    'keydown',
    e => {
      const rb = e.target.closest && e.target.closest('[role=button]:not(button)');
      if (rb && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopPropagation();
        rb.click();
      }
    },
    true
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#infoDlg').hidden) {
      $('#infoDlg').hidden = true;
      return;
    }
    if (e.key === 'Escape') {
      if (!$('#picker').hidden) closePicker();
      $('#pasteDlg').hidden = true;
    }
  });
  // output
  document.querySelectorAll('[data-tab]').forEach(b =>
    b.addEventListener('click', () => {
      S.outTab = b.dataset.tab;
      renderOutput();
    })
  );
  $('#copyBtn').addEventListener('click', async () => {
    const t = $('#out').textContent;
    try {
      await navigator.clipboard.writeText(t);
      toast('Copied ' + (S.outTab === 'set' ? 'set' : fileName()));
    } catch (e) {
      const r = document.createRange();
      r.selectNodeContents($('#out'));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      toast('Selected. Press Ctrl+C to copy');
    }
  });
  document.querySelectorAll('[data-view]').forEach(b =>
    b.addEventListener('click', () => {
      S.view = b.dataset.view;
      VIEW_PICKED = true;
      renderAll();
    })
  );
  bindGuided();
  $('#convCancel').addEventListener('click', () => {
    $('#convDlg').hidden = true;
    renderTop();
  });
  $('#convGo').addEventListener('click', () => {
    readConvert();
    $('#convDlg').hidden = true;
    doConvert(CONV.f, CONV.plan);
  });
  $('#convDlg').addEventListener('change', e => {
    const cb = e.target.closest('[data-ci]');
    if (cb) cb.closest('tr').classList.toggle('skip', !cb.checked);
  });
  bindRules();
  bindSetup();
  bindMacros();
  bindCtx();
  bindNewSet();
  $('#undoBtn').addEventListener('click', undo);
  $('#redoBtn').addEventListener('click', redo);
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
      e.preventDefault();
      redo();
    }
  });
  initDownloads();
  deskInit();
}
// ---------- Swapsmith desktop: your game folders, read and written directly ----------
const DESK = window.swapsmithDesktop || null;
const deskBytes = async d =>
  d instanceof Blob
    ? new Uint8Array(await d.arrayBuffer())
    : typeof d === 'string'
      ? d
      : d instanceof Uint8Array
        ? d
        : new Uint8Array(d);
// a small dialog: body html, buttons [{id, label, primary}]; onClick(id, overlay) returning true keeps it open
function deskModal(title, sub, body, buttons, onClick) {
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `<div class="dlg desk-dlg" role="dialog" aria-modal="true" aria-labelledby="dkT"><div class="dlg-h"><div><h3 id="dkT">${esc(title)}</h3>${sub ? `<p>${sub}</p>` : ''}</div><button class="x" data-dk="close" aria-label="Close">×</button></div>
    <div class="dk-body">${body}</div>${buttons && buttons.length ? `<div class="row" style="justify-content:flex-end; gap:8px; margin-top:12px">${buttons.map(b => `<button class="btn${b.primary ? ' primary' : ''}" data-dk="${b.id}">${esc(b.label)}</button>`).join('')}</div>` : ''}</div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  // a click outside closes it, but not a dialog with something to save (Cancel or × does), and not a drag that
  // started inside (selecting text in a field and letting go outside)
  const keepOpen = (buttons || []).some(b => b.primary);
  let downOut = false;
  ov.addEventListener('mousedown', e => (downOut = e.target === ov));
  ov.addEventListener('click', async e => {
    const b = e.target.closest('[data-dk]');
    if (!b) {
      if (e.target === ov && downOut && !keepOpen) close();
      return;
    }
    if (b.dataset.dk === 'close') {
      close();
      return;
    }
    const keep = await onClick(b.dataset.dk, ov, b);
    if (!keep) close();
  });
  ov.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
  const f = ov.querySelector('.dk-body button, .dk-body input, [data-dk]:not([data-dk="close"])');
  if (f) f.focus();
  return ov;
}
const DK_KINDS = [
  ['windower', 'Windower', 'For GearSwap and Mote-Libs. The folder with Windower.exe and an addons folder in it.'],
  ['ashita', 'Ashita', 'For LuAshitacast. The folder with Ashita’s addons and config folders in it.'],
  [
    'ffxi',
    'FINAL FANTASY XI',
    'For macros. The game’s folder, the one with a USER folder in it (usually …\\PlayOnline\\SquareEnix\\FINAL FANTASY XI).'
  ]
];
async function deskFolders(after) {
  const draw = async ov => {
    const f = await DESK.folders();
    ov.querySelector('.dk-body').innerHTML =
      DK_KINDS.map(([k, label, hint]) => {
        const x = f[k];
        return `<div class="dk-row"><div class="dk-l"><b>${label}</b><span class="fine">${esc(hint)}</span>
        <code class="dk-p">${x.path ? esc(x.path) : 'Not set'}</code>${x.path && !x.ok ? '<span class="bad-t">That folder isn’t there any more</span>' : ''}
        ${!x.path && x.retail ? `<span class="fine">Retail uses <button class="mini" data-dk="use" data-k="${k}" data-p="${esc(x.retail)}">${esc(x.retail)}</button> (pick it only if this server shares that install)</span>` : ''}
        ${!x.path && !x.retail && x.found.length ? `<span class="fine">Found on this computer: ${x.found.map(p => `<button class="mini" data-dk="use" data-k="${k}" data-p="${esc(p)}">${esc(p)}</button>`).join(' ')}</span>` : ''}</div>
        <div class="dk-b"><button class="btn" data-dk="pick" data-k="${k}">${x.path ? 'Change…' : 'Find…'}</button>${x.path ? `<button class="mini" data-dk="clear" data-k="${k}">Clear</button>` : ''}</div></div>`;
      }).join('') +
      (() => {
        let uid = '';
        try {
          uid = localStorage.getItem(DK_UID()) || '';
        } catch (e) {}
        return S.charName
          ? `<div class="dk-row"><div class="dk-l"><b>Macro folder for ${esc(charShown())}</b><span class="fine">Inside FINAL FANTASY XI\\USER; each character has its own. Swapsmith remembers it.</span><code class="dk-p">${uid ? 'USER\\' + esc(uid) : 'Not picked yet (you’ll be asked the first time you read or write macros)'}</code></div><div class="dk-b"><button class="btn" data-dk="uid">${uid ? 'Change…' : 'Pick…'}</button></div></div>`
          : '';
      })() +
      (f.ashita && f.ashita.path && f.ashita.ok
        ? `<div class="dk-row"><div class="dk-l"><b>LuAshitacast character folder${S.charName ? ' for ' + esc(charShown()) : ''}</b><span class="fine">Inside Ashita’s config\\addons\\luashitacast; each character has its own. Swapsmith remembers it.</span><code class="dk-p">${lacSaved() ? esc(lacSaved()) : 'Not picked yet (you’ll be asked the first time you save a LuAshitacast file)'}</code></div><div class="dk-b"><button class="btn" data-dk="lacdir">${lacSaved() ? 'Change…' : 'Pick…'}</button></div></div>`
        : '') +
      '<p class="fine">You only need the ones you use. Swapsmith only reads and writes inside these folders, and keeps a copy of any file it replaces in a swapsmith-backups folder next to it.</p>';
  };
  const ov = deskModal(
    'Game folders',
    `Where Swapsmith saves files and macros for ${serverOf() ? esc(serverOf()) + ' (private server)' : 'retail'}${serverOf() ? '' : '. Each private server gets its own set'}`,
    '',
    [{ id: 'done', label: 'Done', primary: true }],
    async (id, ov, b) => {
      if (id === 'done') {
        if (after) after();
        return false;
      }
      const k = b.dataset.k;
      if (id === 'pick') {
        const p = await DESK.pickFolder(k);
        if (!p) return true;
        const r = await DESK.setFolder(k, p);
        if (r && r.ok === false) toast(r.why);
        else if (r && r.looks === false)
          toast(
            'Saved, but that folder doesn’t look like ' +
              DK_KINDS.find(x => x[0] === k)[1] +
              '. Check it’s the right one.'
          );
      }
      if (id === 'use') await DESK.setFolder(k, b.dataset.p);
      if (id === 'clear') await DESK.setFolder(k, '');
      if (id === 'lacdir') await deskLacFolder(true);
      if (id === 'uid') {
        if ((await deskNeed('ffxi')) && (await deskUserFolder(true)) && !Object.keys(macData().sets).length)
          await deskMacRead();
      }
      await draw(ov);
      return true;
    }
  );
  await draw(ov);
}
// a folder must be set before using it; offers to set it
async function deskNeed(kind) {
  const f = await DESK.folders();
  if (f[kind].path && f[kind].ok) return true;
  toast(`Set your ${DK_KINDS.find(x => x[0] === kind)[1]} folder first`);
  deskFolders();
  return false;
}
const deskErr = e => toast(e && e.code === 'nofolder' ? e.message : 'Couldn’t do that: ' + ((e && e.message) || e));
// LuAshitacast keeps each character's files in config/addons/luashitacast/<Name>_<id>; pick yours.
// The pick is remembered (per character in Swapsmith, or once if you haven't named one); force asks again.
const DK_LAC = () => 'swapsmith.lacdir.' + (S.charName || '');
const lacSaved = () => {
  try {
    return localStorage.getItem(DK_LAC()) || '';
  } catch (e) {
    return '';
  }
};
async function deskLacFolder(force) {
  const r = await DESK.list('lac', '');
  const dirs = (r.items || []).filter(x => x.dir).map(x => x.name);
  const saved = lacSaved();
  if (!force && saved && dirs.includes(saved)) return saved;
  const mine = S.charName ? dirs.filter(d => d.toLowerCase().startsWith(charNameOf().toLowerCase() + '_')) : [];
  if (!force && mine.length === 1) return mine[0];
  const keep = d => {
    try {
      if (d) localStorage.setItem(DK_LAC(), d);
    } catch (e) {}
    return d;
  };
  return new Promise(res => {
    const list = mine.length && !force ? mine : dirs;
    deskModal(
      'Which character folder?',
      'LuAshitacast keeps each character’s files in its own folder',
      list.length
        ? `<div class="dk-list">${list.map(d => `<button class="btn${d === saved ? ' primary' : ''}" data-dk="pick" data-d="${esc(d)}">${esc(d)}</button>`).join('')}</div><p class="fine">Swapsmith remembers it${S.charName ? ' for ' + esc(charShown()) : ''}. Change it any time in Game folders.</p>`
        : `<p>There’s no character folder in <code>${esc(r.path)}</code> yet. Log in with that character and type <code>/lac newlua</code> once: LuAshitacast makes the folder, then save again.</p>`,
      [{ id: 'cancel', label: 'Cancel' }],
      (id, ov, b) => {
        res(id === 'pick' ? keep(b.dataset.d) : null);
        return false;
      }
    );
  });
}
async function deskSave() {
  try {
    stashCurrent();
    const r = exportFile(),
      lac = isLac();
    if (!(await deskNeed(lac ? 'ashita' : 'windower'))) return;
    let rel = fileName(),
      res;
    if (lac) {
      const d = await deskLacFolder();
      if (!d) return;
      rel = d + '/' + (isSharedFile() ? 'shared.lua' : S.job + '.lua');
    } else if (gsNames() === 'name' && !S.charName && !isSharedFile()) {
      toast('Add your character first (top left), or switch file names to ' + S.job + '.lua');
      charDialog(false);
      return;
    }
    res = await DESK.write(lac ? 'lac' : 'gearswap', rel, r.text);
    markSaved([{ id: FILES.cur, text: r.text }]);
    const retired = lac ? [] : await deskRetire(rel);
    deskModal(
      'Saved',
      '',
      `<p>Saved <code>${esc(res.path)}</code>.</p>${res.backup ? `<p class="fine">Your old file is kept at <code>${esc(res.backup)}</code>.</p>` : ''}${retired.length ? `<p class="fine">Moved ${retired.map(n => `<code>${esc(n)}</code>`).join(', ')} into swapsmith-backups, since GearSwap would load ${retired.length === 1 ? 'it' : 'them'} instead.</p>` : ''}
      <p>In game, load it with <code>${lac ? '/lac load' : '//gs reload'}</code>${lac ? ' (or /lac reload)' : ''}.</p>`,
      [
        { id: 'show', label: 'Show in folder' },
        { id: 'ok', label: 'OK', primary: true }
      ],
      async id => {
        if (id === 'show') DESK.show(lac ? 'lac' : 'gearswap', rel);
        return false;
      }
    );
  } catch (e) {
    deskErr(e);
  }
}
// GearSwap loads Name_JOB.lua before JOB.lua: when saving one, the other name for the same job moves to backups so the right file loads
async function deskRetire(rel) {
  const m = /^(?:([A-Za-z]+)_)?([A-Za-z]{3})\.lua$/.exec(rel);
  if (!m) return [];
  const job = m[2].toUpperCase(),
    r = await DESK.list('gearswap', ''),
    out = [];
  for (const x of (r.items || []).filter(x => !x.dir)) {
    const n = /^(?:([A-Za-z]+)_)?([A-Za-z]{3})\.lua$/.exec(x.name);
    if (!n || n[2].toUpperCase() !== job || x.name.toLowerCase() === rel.toLowerCase()) continue;
    // short name saved: a Name_JOB.lua for this character would win. Long name saved: a JOB.lua is only a fallback, leave it
    if (!m[1] && n[1] && (!S.charName || n[1].toLowerCase() === charNameOf().toLowerCase())) {
      await DESK.retire('gearswap', x.name);
      out.push(x.name);
    }
  }
  return out;
}
// save every job file into the game folders; you pick which, changed ones ticked
async function deskSaveAll() {
  try {
    const all = exportEach()
      .filter(x => !x.char || !S.charName || x.char === S.charName)
      .sort((a, b) => a.shared - b.shared || JOBS.indexOf(a.job) - JOBS.indexOf(b.job));
    const f = await DESK.folders();
    deskModal(
      'Save all to game',
      `${all.length} file${all.length === 1 ? '' : 's'}; ticked ones have changed since you last saved them`,
      `<div class="dk-sa">${all.map((x, i) => `<label class="chk" title="${esc(x.name)} · ${x.lac ? 'LuAshitacast' : 'GearSwap'}"><input type="checkbox" data-sa="${i}"${fileChanged(x.f) ? ' checked' : ''}> <code>${esc(x.name)}</code> <span class="fine">${fileChanged(x.f) ? (x.f.saved ? 'changed' : 'not saved yet') : 'up to date'}${(x.lac ? f.ashita.ok : f.windower.ok) ? '' : ' · set the ' + (x.lac ? 'Ashita' : 'Windower') + ' folder first'}</span></label>`).join('')}</div>
      <p class="fine"><button class="mini" data-dk="allon">Tick all</button> <button class="mini" data-dk="alloff">Untick all</button> · Each file it replaces is kept in swapsmith-backups.</p>`,
      [
        { id: 'cancel', label: 'Cancel' },
        { id: 'go', label: 'Save ticked files', primary: true }
      ],
      async (id, ov) => {
        if (id === 'allon' || id === 'alloff') {
          ov.querySelectorAll('[data-sa]').forEach(c => (c.checked = id === 'allon'));
          return true;
        }
        if (id !== 'go') return false;
        const pick = [...ov.querySelectorAll('[data-sa]:checked')].map(c => all[+c.dataset.sa]);
        if (!pick.length) {
          toast('Nothing ticked');
          return true;
        }
        let lacDir = null,
          done = [],
          skipped = [];
        for (const x of pick) {
          if (!(x.lac ? f.ashita.ok : f.windower.ok)) {
            skipped.push(x.name);
            continue;
          }
          let rel = x.name;
          if (x.lac) {
            if (lacDir == null) lacDir = (await deskLacFolder()) || '';
            if (!lacDir) {
              skipped.push(x.name);
              continue;
            }
            rel = lacDir + '/' + (x.shared ? 'shared.lua' : x.job + '.lua');
          }
          await DESK.write(x.lac ? 'lac' : 'gearswap', rel, x.text);
          done.push(x);
          if (!x.lac) await deskRetire(rel);
        }
        markSaved(done.map(x => ({ id: x.id, text: x.text })));
        toast(
          `Saved ${done.length} file${done.length === 1 ? '' : 's'} to the game${skipped.length ? `; skipped ${skipped.length} (folder not set)` : ''}. Type ${done.some(x => x.lac) ? '/lac reload' : '//gs reload'} in game.`
        );
        return false;
      }
    );
  } catch (e) {
    deskErr(e);
  }
}
// open a file straight from your GearSwap data folder or a LuAshitacast character folder
async function deskOpen() {
  try {
    const f = await DESK.folders(),
      rows = [];
    if (f.windower.ok) {
      const r = await DESK.list('gearswap', '');
      for (const x of (r.items || []).filter(x => !x.dir && /\.lua$/i.test(x.name)))
        rows.push({ where: 'gearswap', rel: x.name, label: x.name, grp: 'GearSwap data', mtime: x.mtime });
    }
    if (f.ashita.ok) {
      const r = await DESK.list('lac', '');
      for (const d of (r.items || []).filter(x => x.dir)) {
        const r2 = await DESK.list('lac', d.name);
        for (const x of (r2.items || []).filter(x => !x.dir && /\.lua$/i.test(x.name)))
          rows.push({
            where: 'lac',
            rel: d.name + '/' + x.name,
            label: x.name,
            grp: 'LuAshitacast · ' + d.name,
            mtime: x.mtime
          });
      }
    }
    if (!f.windower.ok && !f.ashita.ok) {
      toast('Set your Windower or Ashita folder first');
      deskFolders();
      return;
    }
    const me = charNameOf().toLowerCase();
    rows.sort(
      (a, b) =>
        (b.label.toLowerCase().startsWith(me + '_') && me ? 1 : 0) -
          (a.label.toLowerCase().startsWith(me + '_') && me ? 1 : 0) || az(a.grp + a.label, b.grp + b.label)
    );
    const grps = [...new Set(rows.map(r => r.grp))];
    deskModal(
      'Open from your game folders',
      rows.length + ' Lua file' + (rows.length === 1 ? '' : 's'),
      rows.length
        ? `<input type="search" id="dkFind" placeholder="Filter: your name, a job…" style="width:100%; margin-bottom:8px">` +
            grps
              .map(
                g =>
                  `<h4 class="dk-g">${esc(g)}</h4><div class="dk-list">${rows.map((r, i) => (r.grp === g ? `<button class="btn" data-dk="open" data-i="${i}" data-q="${esc((r.grp + ' ' + r.label).toLowerCase())}">${esc(r.label)}</button>` : '')).join('')}</div>`
              )
              .join('')
        : '<p>No .lua files found.</p>',
      [],
      async (id, ov, b) => {
        if (id !== 'open') return true;
        const r = rows[+b.dataset.i];
        const t = await DESK.readText(r.where, r.rel);
        asNewFile(() => importText(t, r.label));
        S.view = 'sets';
        renderAll();
        toast('Opened ' + r.label);
        return false;
      }
    );
    const fi = $('#dkFind');
    if (fi) {
      fi.focus();
      fi.addEventListener('input', () => {
        const q = fi.value.toLowerCase().split(/\s+/).filter(Boolean);
        document.querySelectorAll('.dk-list [data-q]').forEach(b => {
          b.hidden = !q.every(w => b.dataset.q.includes(w));
        });
      });
    }
  } catch (e) {
    deskErr(e);
  }
}
// macros live in FINAL FANTASY XI/USER/<character id>; the id folder is remembered per character
const DK_UID = () => 'swapsmith.userid.' + (S.charName || '');
async function deskUserFolder(force) {
  let saved = '';
  try {
    saved = localStorage.getItem(DK_UID()) || '';
  } catch (e) {}
  const r = await DESK.list('user', '');
  const dirs = (r.items || []).filter(x => x.dir && /^[0-9a-f]+$/i.test(x.name)).sort((a, b) => b.mtime - a.mtime);
  if (!force && saved && dirs.some(d => d.name === saved)) return saved;
  if (dirs.length === 1 && !force) return dirs[0].name;
  // book names help tell characters apart
  const names = {};
  for (const d of dirs) {
    try {
      const u8 = await DESK.readBytes('user', d.name + '/mcr.ttl'),
        t = parseTitles(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
      names[d.name] = t.filter(Boolean).slice(0, 4).join(', ');
    } catch (e) {}
  }
  return new Promise(res =>
    deskModal(
      'Which character?',
      'Each character’s macros are in its own folder under USER',
      dirs.length
        ? `<div class="dk-list col">${dirs.map(d => `<button class="btn" data-dk="pick" data-d="${esc(d.name)}"><b>${esc(d.name)}</b> <span class="fine">changed ${new Date(d.mtime).toLocaleDateString()}${names[d.name] ? ' · books: ' + esc(names[d.name]) : ''}</span></button>`).join('')}</div><p class="fine">The most recently changed one is usually the character you played last.</p>`
        : `<p>No character folders in <code>${esc(r.path)}</code>. Check your FINAL FANTASY XI folder in Game folders.</p>`,
      [{ id: 'cancel', label: 'Cancel' }],
      (id, ov, b) => {
        const v = id === 'pick' ? b.dataset.d : null;
        if (v)
          try {
            localStorage.setItem(DK_UID(), v);
          } catch (e) {}
        res(v);
        return false;
      }
    )
  );
}
async function deskMacRead(force) {
  try {
    if (!(await deskNeed('ffxi'))) return;
    const id = await deskUserFolder(force);
    if (!id) return;
    const r = await DESK.list('user', id);
    const fl = (r.items || []).filter(x => !x.dir && /^mcr(\d*|_2)\.(dat|ttl)$/i.test(x.name));
    const files = await Promise.all(
      fl.map(async x => {
        const b = await DESK.readBytes('user', id + '/' + x.name);
        return { name: x.name, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
      })
    );
    await importMacroFiles(files);
    renderMacros();
    toast(`Read ${files.length} macro file${files.length === 1 ? '' : 's'} from USER\\${id}`);
  } catch (e) {
    deskErr(e);
  }
}
async function deskMacWrite(onlyChanged) {
  try {
    if (!(await deskNeed('ffxi'))) return;
    const id = await deskUserFolder();
    if (!id) return;
    const d = macData(),
      changed = Object.keys(d.dirty).length;
    if (onlyChanged && !changed && !d.titlesDirty) {
      toast('No changed macros to write. Use Write all to game to write everything.');
      return;
    }
    deskModal(
      'Write macros to the game?',
      `USER\\${esc(id)}`,
      `<p><b>Only do this while logged out</b>: at the character select screen, or with the game closed. The game saves its own copy of your macros when you log out, which would undo this.</p>
      <p>${onlyChanged ? `Swapsmith writes the ${changed} macro set${changed === 1 ? '' : 's'} you changed${d.titlesDirty ? ' and your book names' : ''}.` : `Swapsmith writes every book and set it has${changed ? ` (${changed} changed)` : ''} and your book names.`} Each file it replaces is kept in <code>USER\\${esc(id)}\\swapsmith-backups</code>.</p>`,
      [
        { id: 'other', label: 'Different character…' },
        { id: 'cancel', label: 'Cancel' },
        { id: 'go', label: 'Write macros', primary: true }
      ],
      async k => {
        if (k === 'other') {
          deskUserFolder(true).then(v => v && deskMacWrite(onlyChanged));
          return false;
        }
        if (k !== 'go') return false;
        const files = onlyChanged
          ? Object.keys(d.dirty)
              .map(x => {
                const [b, s2] = x.split(',').map(Number),
                  set = d.sets[x];
                return set ? { name: macFileName(b, s2), bytes: buildMacroDat(set) } : null;
              })
              .filter(Boolean)
              .concat(d.titlesDirty && d.titles ? allMacroFiles().filter(f => /\.ttl$/.test(f.name)) : [])
          : allMacroFiles();
        let n = 0;
        for (const f of files) {
          await DESK.write('user', id + '/' + f.name, await deskBytes(f.bytes));
          n++;
        }
        d.dirty = {};
        d.titlesDirty = false;
        macSave();
        renderMacros();
        toast(`Wrote ${n} macro file${n === 1 ? '' : 's'} to USER\\${id}`);
        return false;
      }
    );
  } catch (e) {
    deskErr(e);
  }
}
function deskInit() {
  if (!DESK) return;
  document.body.classList.add('desktop');
  const g = document.querySelector('.tgroup[aria-label="File"]');
  if (g)
    g.insertAdjacentHTML(
      'afterbegin',
      '<button class="btn primary" id="dkSave" title="Save this file straight into your GearSwap or LuAshitacast folder (Ctrl+S)">Save to game</button>'
    );
  const pop = document.querySelector('#openMenu .menu-pop');
  if (pop)
    pop.insertAdjacentHTML(
      'afterbegin',
      '<button class="btn" id="dkOpen" role="menuitem">From your game folders…</button>'
    );
  const nb = $('#newBtn');
  if (nb)
    nb.insertAdjacentHTML(
      'afterend',
      '<button class="btn ghost" id="dkFolders" title="Where your Windower, Ashita and FINAL FANTASY XI folders are">Game folders…</button>'
    );
  $('#dkSave').addEventListener('click', deskSave);
  $('#dkOpen').addEventListener('click', deskOpen);
  $('#dkFolders').addEventListener('click', () => deskFolders());
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      deskSave();
    }
  });
  // first run: point it at your folders
  DESK.folders()
    .then(f => {
      if (!f.windower.path && !f.ashita.path && !f.ffxi.path) deskFolders();
    })
    .catch(() => {});
}
let DLAPI = null;
async function initDownloads() {
  const btn = $('#dlBtn');
  let dl = null;
  // the desktop app saves through a normal Save dialog
  if (DESK)
    dl = {
      save: async ({ filename, data }) => {
        const r = await DESK.saveAs(filename, await deskBytes(data));
        if (r && r.canceled) {
          const e = new Error('declined');
          e.code = 'declined';
          throw e;
        }
        return r;
      }
    };
  else
    try {
      dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    } catch (e) {
      dl = null;
    }
  if (!dl) {
    btn.hidden = true;
    return;
  }
  btn.hidden = false;
  DLAPI = dl;
  const all = $('#dlAllBtn');
  if (all) {
    all.hidden = false;
    all.addEventListener('click', () => downloadAll(dl));
  }
  btn.addEventListener('click', async () => {
    const r = exportFile();
    const nm = fileName();
    try {
      await dl.save({ filename: nm.replace(/\.lua$/i, '') + '.zip', data: zipOne(nm, r.text) });
      toast('Saved ' + nm + ' (zipped)');
      if (!DESK) markSaved([{ id: FILES.cur, text: r.text }]);
    } catch (e) {
      if (e && e.code === 'declined') return;
      toast('Download isn’t available here. Use Copy instead.');
    }
  });
}
function switchFormat(f) {
  if (f === S.format) return;
  if (S.source) {
    openConvert(f);
    return;
  }
  doConvert(f, null);
}
// the plan for converting: each set's new name, and which to leave out
function convertPlan(f) {
  const from = S.format;
  const hasKids = k => S.order.some(x => x !== k && x.startsWith(k + '␟'));
  return S.order.map(k => {
    const st = S.sets.get(k);
    const std = toStdPath(st.path, from);
    const np = f === 'lac' ? [lacName(std)] : std;
    const empty = !Object.keys(st.gear).some(s => st.gear[s]) && !st.base && !(st.extras || []).length;
    return { key: k, from: st.path, to: np, keep: !(empty && hasKids(k)), empty };
  });
}
let CONV = null;
function openConvert(f) {
  CONV = { f, plan: convertPlan(f) };
  const fns = S.source
    ? [
        ...new Set(
          (S.source.text.match(/function\s+([\w.:]+)\s*\(/g) || []).map(x => x.replace(/function\s+|\s*\(/g, ''))
        )
      ].filter(
        n => !/^(get_sets|init_gear_sets|job_setup|user_setup|select_default_macro_book)$/.test(n) && !/^ss_/.test(n)
      )
    : [];
  const fmtLabel = x => (isLac() === (f === 'lac') ? x : x);
  $('#convTitle').textContent = 'Convert to ' + fmtName(f);
  $('#convBody').innerHTML = `
    <p class="fine">Your sets and gear come along. Set names are changed to the ones ${esc(fmtName(f))} files look for, so the right gear is worn at the right time. Check the new names below; you can edit any of them.</p>
    ${fns.length ? `<p class="conv-warn"><b>Code that won’t come along:</b> ${fns.map(n => `<code>${esc(n)}</code>`).join(' ')}. The new file uses Swapsmith’s standard handlers, which pick sets by name. If your code did something special, like a custom mode or a weather check, add it back with Rules after converting.</p>` : ''}
    <table class="conv-tbl"><thead><tr><th></th><th>Now</th><th>Becomes</th></tr></thead><tbody>
    ${CONV.plan
      .map((r, i) => {
        const changed = pkey(r.to) !== pkey(r.from) || (S.format === 'lac') !== (f === 'lac');
        const toTxt = f === 'lac' ? r.to[0] : luaPathLabel(r.to).replace(/^sets[.]?/, '');
        return `<tr class="${r.keep ? '' : 'skip'}"><td><input type="checkbox" data-ci="${i}"${r.keep ? ' checked' : ''} aria-label="Include"></td><td><code>${esc(luaPathLabel(r.from))}</code>${r.empty ? ' <span class="chip unknown">empty</span>' : ''}</td><td><input class="conv-in${changed ? ' chg' : ''}" data-cn="${i}" value="${esc(toTxt)}" aria-label="New name"></td></tr>`;
      })
      .join('')}
    </tbody></table>
    <p class="fine">Empty sets that only hold other sets are left out, since every format makes those for you. Gear stored in variables (like <code>staff = {name=…}</code>) is written out as the item itself.</p>`;
  $('#convDlg').hidden = false;
}
function readConvert() {
  const f = CONV.f;
  for (const [i, r] of CONV.plan.entries()) {
    const cb = document.querySelector(`[data-ci="${i}"]`),
      inp = document.querySelector(`[data-cn="${i}"]`);
    if (cb) r.keep = cb.checked;
    if (inp) {
      const v = inp.value.trim();
      if (v) {
        if (f === 'lac') r.to = [v.replace(/^sets\[['"]|['"]\]$/g, '')];
        else {
          const pp = pathFromExpr(v.startsWith('sets') ? v : 'sets.' + v);
          if (pp) r.to = pp;
        }
      }
    }
  }
}
function doConvert(f, plan) {
  const from = S.format;
  plan = plan || convertPlan(f);
  const entries = new Map(S.order.map(k => [k, S.sets.get(k)]));
  const map = new Map(),
    order = [],
    keyMap = {};
  for (const r of plan) {
    if (!r.keep) continue;
    const st = entries.get(r.key);
    const k = pkey(r.to);
    keyMap[r.key] = k;
    const gear = {};
    for (const sl in st.gear) {
      const it = st.gear[sl];
      if (!it) continue;
      const c = Object.assign({}, it);
      delete c.raw;
      c.dirty = true;
      // a variable from the old file won't exist in the new one: write the item itself
      if (c.expr && c.name && c.name !== c.expr) delete c.expr;
      gear[sl] = c;
    }
    if (map.has(k)) Object.assign(map.get(k).gear, gear);
    else {
      order.push(k);
      map.set(k, {
        path: r.to,
        gear,
        base: st.base,
        extras: (st.extras || []).slice(),
        wclass: st.wclass || null,
        origin: null
      });
    }
  }
  map.forEach(st => {
    st.base = st.base ? keyMap[st.base] || null : null;
    st.extras = st.extras.map(x => keyMap[x]).filter(Boolean);
    if (st.base === pkey(st.path)) st.base = null;
  });
  const dropped = plan.filter(r => !r.keep).map(r => r.key);
  // rules and ranking tweaks follow their sets
  S.rules = S.rules.map(r =>
    mapActs(r, a => (a.t === 'set' && a.k ? Object.assign({}, a, { k: keyMap[a.k] || a.k }) : a))
  );
  const ov = {};
  for (const k in S.overrides) if (keyMap[k]) ov[keyMap[k]] = S.overrides[k];
  S.overrides = ov;
  const hadSource = !!S.source;
  S.format = f;
  S.source = null;
  S.removed = [];
  S.sets = map;
  S.order = order;
  S.current = keyMap[S.current] || order[0] || null;
  DB.cache.clear();
  renderAll();
  toast(
    `Converted to ${fmtName(f)}: ${order.length} sets${dropped.length ? ', ' + dropped.length + ' empty holder sets left out' : ''}.${hadSource ? ' Download the new file; your original is unchanged.' : ''}`
  );
}

// ---------- rules: when X happens, if conditions, equip a set or item ----------
const RULE_WHEN = [
  ['precast', 'Spell starts casting (precast, spells only)'],
  ['midcast', 'Spell goes off (midcast, spells only)'],
  ['ws', 'Weapon skill'],
  ['ja', 'Job ability (incl. Blood Pact, Ready, Rolls, Waltz, Steps)'],
  ['ranged', 'Ranged attack'],
  ['pet', 'Pet or avatar action goes off'],
  ['idle', 'Idle'],
  ['mount', 'On a mount or chocobo'],
  ['engaged', 'Engaged'],
  ['always', 'Any time (layered on everything)']
];
const ACTION_EVENTS = new Set(['precast', 'midcast', 'ws', 'ja', 'ranged', 'pet']);
const SKILLS = [
  'Healing Magic',
  'Enhancing Magic',
  'Enfeebling Magic',
  'Elemental Magic',
  'Dark Magic',
  'Divine Magic',
  'Ninjutsu',
  'Singing',
  'Blue Magic',
  'Geomancy',
  'Summoning Magic'
];
const DAYS = ['Firesday', 'Earthsday', 'Watersday', 'Windsday', 'Iceday', 'Lightningday', 'Lightsday', 'Darksday'];
const TOWNS = [
  "Ru'Lude Gardens",
  'Upper Jeuno',
  'Lower Jeuno',
  'Port Jeuno',
  'Port Windurst',
  'Windurst Waters',
  'Windurst Woods',
  'Windurst Walls',
  'Heavens Tower',
  "Port San d'Oria",
  "Northern San d'Oria",
  "Southern San d'Oria",
  "Chateau d'Oraguille",
  'Port Bastok',
  'Bastok Markets',
  'Bastok Mines',
  'Metalworks',
  'Aht Urhgan Whitegate',
  'Nashmau',
  'Tavnazian Safehold',
  'Selbina',
  'Mhaura',
  'Rabao',
  'Kazham',
  'Norg',
  'Western Adoulin',
  'Eastern Adoulin',
  'Celennia Memorial Library',
  'Mog Garden',
  'Leafallia',
  'Chocobo Circuit'
];
// the Wings of the Goddess cities can be attacked during Campaign, so they don't count as safe towns for the town idle set
const WOTG_CITIES = ['Bastok Markets [S]', "Southern San d'Oria [S]", 'Windurst Waters [S]'];
// Mote's own list of cities includes them; a Mote file with sets.idle.Town takes them back out
const moteTownFix = () =>
  S.format === 'mote' && [...S.sets.values()].some(st => st.path[0] === 'idle' && st.path.includes('Town'));
const moteTownLua = () => [
  '-- Town idle: Mote counts the Wings of the Goddess [S] cities as towns, but Campaign battles happen there, so keep your normal idle set',
  'local ss_town_prev_setup = user_setup',
  'function user_setup()',
  '    if ss_town_prev_setup then ss_town_prev_setup() end',
  `    if areas and areas.Cities then for _, z in ipairs({ ${WOTG_CITIES.map(z => luaStr(z, '"')).join(', ')} }) do areas.Cities[z] = nil end end`,
  'end'
];
const COND = {
  name: { label: 'Action name is one of', kind: 'text', ph: 'Cure IV, Cure V', act: true },
  namehas: { label: 'Action name contains', kind: 'text', ph: 'Cure', act: true },
  skill: { label: 'Magic skill is', kind: 'select', opts: SKILLS, act: true },
  element: { label: 'Spell element is', kind: 'select', opts: ELEMENTS, act: true },
  elemboth: { label: 'Spell element matches the day or weather', kind: 'none', act: true },
  elemday: { label: 'Spell element matches the day', kind: 'none', act: true },
  elemweather: { label: 'Spell element matches the weather', kind: 'none', act: true },
  bptype: { label: 'Blood Pact type is', kind: 'select', opts: ['Ward', 'Rage'], act: true },
  buff: { label: 'Buff is active', kind: 'text', ph: 'Sneak Attack', list: 'dlBuffs' },
  nobuff: { label: 'Buff is not active', kind: 'text', ph: 'Aftermath', list: 'dlBuffs' },
  hpp: { label: 'HP %', kind: 'num', ph: '50' },
  hp: { label: 'HP (points)', kind: 'num', ph: '1000' },
  hpmiss: { label: 'HP missing (points below max)', kind: 'num', ph: '300', op: '>=' },
  mpp: { label: 'MP %', kind: 'num', ph: '50' },
  mp: { label: 'MP (points)', kind: 'num', ph: '300' },
  mpmiss: { label: 'MP missing (points below max)', kind: 'num', ph: '100', op: '>=' },
  tp: { label: 'TP', kind: 'num', ph: '1000' },
  day: { label: 'Day is', kind: 'select', opts: DAYS },
  time: {
    label: 'Vana’diel time is',
    kind: 'select',
    opts: [
      'Daytime (6:00 to 18:00)',
      'Nighttime (18:00 to 6:00)',
      'Dusk to dawn (17:00 to 7:00)',
      'Dawn (6:00 to 7:00)',
      'Dusk (17:00 to 18:00)'
    ]
  },
  weather: { label: 'Weather element is', kind: 'select', opts: ELEMENTS },
  town: { label: 'In a town', kind: 'none' },
  notown: { label: 'Not in a town', kind: 'none' },
  zone: { label: 'Zone is', kind: 'text', ph: 'Dynamis - Jeuno' },
  sub: { label: 'Sub job is', kind: 'select', opts: JOBS },
  pet: { label: 'Pet or avatar is out', kind: 'none' },
  nopet: { label: 'No pet or avatar', kind: 'none' },
  petname: { label: 'Pet or avatar name is', kind: 'text', ph: 'Ifrit' },
  avatar: {
    label: 'Avatar is',
    kind: 'select',
    opts: [
      'Alexander',
      'Atomos',
      'Cait Sith',
      'Carbuncle',
      'Diabolos',
      'Fenrir',
      'Garuda',
      'Ifrit',
      'Leviathan',
      'Odin',
      'Ramuh',
      'Shiva',
      'Siren',
      'Titan',
      'Air Spirit',
      'Dark Spirit',
      'Earth Spirit',
      'Fire Spirit',
      'Ice Spirit',
      'Light Spirit',
      'Thunder Spirit',
      'Water Spirit'
    ]
  },
  petengaged: { label: 'Pet is engaged', kind: 'none' },
  petday: { label: 'Avatar’s element matches the day', kind: 'none' },
  petweather: { label: 'Avatar’s element matches the weather', kind: 'none' },
  petidle: { label: 'Pet is out but not engaged', kind: 'none' },
  incombat: { label: 'I’m in combat (a monster has hate on me)', kind: 'none' },
  nocombat: { label: 'I’m not in combat', kind: 'none' },
  aggro: { label: 'Monsters attacking me', kind: 'num', ph: '1', op: '>=' },
  pettargeted: { label: 'A monster is attacking my pet or avatar', kind: 'none' },
  claim: { label: 'My target is claimed by', kind: 'select', opts: ['Me', 'Me or my party', 'Someone else', 'Nobody'] },
  status: { label: 'Player status is', kind: 'select', opts: ['Engaged', 'Idle', 'Resting'] },
  mainweapon: { label: 'Main weapon is', kind: 'text', ph: 'Naegling' },
  mode: { label: 'Mote mode is', kind: 'mode', fmt: 'mote' },
  toggle: { label: 'Toggle is on', kind: 'select', opts: ['acc', 'dt'], fmt: 'gen' },
  lock: { label: 'My on/off switch is on', kind: 'text', ph: 'Learning' }
};
let ruleSeq = 1;
// a rule is a branch: {match, conds, acts, elifs: [{match, conds, acts}], els: {acts} | null}; an act can itself be a nested branch {t: 'if', ...}
const normBranch = b => {
  b.match = b.match || 'all';
  b.conds = b.conds || [];
  b.acts = (b.acts || []).map(x => (x.t === 'if' ? normBranch(x) : x));
  b.elifs = (b.elifs || []).map(e => ({
    match: e.match || 'all',
    conds: e.conds || [],
    acts: (e.acts || []).map(x => (x.t === 'if' ? normBranch(x) : x))
  }));
  b.els = b.els ? { acts: (b.els.acts || []).map(x => (x.t === 'if' ? normBranch(x) : x)) } : null;
  return b;
};
const newRule = o =>
  normBranch(
    Object.assign(
      {
        id: 'r' + Date.now().toString(36) + ruleSeq++,
        on: true,
        name: '',
        when: 'midcast',
        match: 'all',
        conds: [],
        acts: [],
        elifs: [],
        els: null
      },
      o || {}
    )
  );
const newIf = () => ({ t: 'if', match: 'all', conds: [], acts: [], elifs: [], els: null });
// every branch-like node in a rule (rule itself, nested ifs, else-ifs, else)
function walkBranches(b, fn) {
  fn(b);
  (b.acts || []).forEach(x => {
    if (x.t === 'if') walkBranches(x, fn);
  });
  (b.elifs || []).forEach(e => walkBranches(e, fn));
  if (b.els) walkBranches(b.els, fn);
}
const ruleConds = r => {
  const out = [];
  walkBranches(r, b => (b.conds || []).forEach(c => out.push(c)));
  return out;
};
const ruleEquips = r => {
  const out = [];
  walkBranches(r, b =>
    (b.acts || []).forEach(x => {
      if (x.t !== 'if') out.push(x);
    })
  );
  return out;
};
// on/off switches the rules define (a Learning lock and so on); a word, so it can be typed after //gs c or /lac fwd
const lockName = v => {
  const w = String(v || '').replace(/[^A-Za-z0-9]/g, '');
  return w ? w.charAt(0).toUpperCase() + w.slice(1) : '';
};
const locksUsed = rules => [
  ...new Set(
    rules
      .flatMap(r => ruleConds(r))
      .filter(c => c.t === 'lock')
      .map(c => lockName(c.v))
      .filter(Boolean)
  )
];
const lockCmd = nm =>
  isLac() ? `/lac fwd ${nm.toLowerCase()}` : S.format === 'mote' ? `//gs c toggle ${nm}` : `//gs c ${nm.toLowerCase()}`;
function condAllowed(t, when) {
  const c = COND[t];
  if (c.act && !ACTION_EVENTS.has(when)) return false;
  if (c.fmt === 'mote' && S.format !== 'mote') return false;
  if (c.fmt === 'gen' && (S.source || S.format === 'mote')) return false;
  return true;
}
const NUM_OPS = ['<', '<=', '>', '>=', '=='];
// Lua for one condition. fmt 'gs' covers GearSwap and Mote-Libs; 'lac' is LuAshitacast.
function condLua(c, fmt) {
  const L = fmt === 'lac';
  const v = String(c.v == null ? '' : c.v);
  const s = x => luaStr(x, "'");
  const op = NUM_OPS.includes(c.op) ? (c.op === '==' ? '==' : c.op) : '<';
  const n = isFinite(parseFloat(c.v)) ? parseFloat(c.v) : 0;
  const list = v
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);
  switch (c.t) {
    case 'name':
      return `ss_in(${L ? 'action.Name' : 'spell.english'}, {${list.map(s).join(', ')}})`;
    case 'namehas':
      return `(${L ? 'action.Name' : 'spell.english'} or ''):find(${s(v)}, 1, true) ~= nil`;
    case 'skill':
      return `${L ? 'action.Skill' : 'spell.skill'} == ${s(v)}`;
    case 'element':
      return `${L ? 'action.Element' : 'spell.element'} == ${s(v)}`;
    case 'bptype':
      return L ? `ss_bp_type[action.Name] == ${s(v)}` : `spell.type == ${s('BloodPact' + v)}`;
    case 'elemday':
      return L ? 'action.Element == env.DayElement' : 'spell.element == world.day_element';
    case 'elemweather':
      return L ? 'action.Element == ss_wx(env)' : 'spell.element == world.weather_element';
    case 'elemboth':
      return L
        ? '(action.Element == env.DayElement or action.Element == ss_wx(env))'
        : '(spell.element == world.day_element or spell.element == world.weather_element)';
    case 'buff':
      return L ? `gData.GetBuffCount(${s(v)}) > 0` : `buffactive[${s(v)}] ~= nil`;
    case 'nobuff':
      return L ? `gData.GetBuffCount(${s(v)}) == 0` : `buffactive[${s(v)}] == nil`;
    case 'hpp':
      return `${L ? 'player.HPP' : 'player.hpp'} ${op} ${n}`;
    case 'mpp':
      return `${L ? 'player.MPP' : 'player.mpp'} ${op} ${n}`;
    case 'hp':
      return `${L ? 'player.HP' : 'player.hp'} ${op} ${n}`;
    case 'mp':
      return `${L ? 'player.MP' : 'player.mp'} ${op} ${n}`;
    case 'hpmiss':
      return `(${L ? 'player.MaxHP - player.HP' : 'player.max_hp - player.hp'}) ${op} ${n}`;
    case 'mpmiss':
      return `(${L ? 'player.MaxMP - player.MP' : 'player.max_mp - player.mp'}) ${op} ${n}`;
    case 'tp':
      return `${L ? 'player.TP' : 'player.tp'} ${op} ${n}`;
    case 'day':
      return `${L ? 'env.Day' : 'world.day'} == ${s(v)}`;
    case 'time':
      return `ss_time(${s(/^Dusk to/.test(v) ? 'dusktodawn' : /^Night/.test(v) ? 'night' : /^Dawn/.test(v) ? 'dawn' : /^Dusk/.test(v) ? 'dusk' : 'day')})`;
    case 'weather':
      return `${L ? 'ss_wx(env)' : 'world.weather_element'} == ${s(v)}`;
    case 'town':
      return `ss_in(${L ? 'env.Area' : 'world.area'}, ss_towns)`;
    case 'notown':
      return `not ss_in(${L ? 'env.Area' : 'world.area'}, ss_towns)`;
    case 'zone':
      return `${L ? 'env.Area' : 'world.area'} == ${s(v)}`;
    case 'sub':
      return `${L ? 'player.SubJob' : 'player.sub_job'} == ${s(v)}`;
    case 'pet':
      return L ? 'pet ~= nil' : 'pet.isvalid';
    case 'nopet':
      return L ? 'pet == nil' : 'not pet.isvalid';
    case 'petname':
      return L ? `(pet ~= nil and pet.Name == ${s(v)})` : `(pet.isvalid and pet.name == ${s(v)})`;
    case 'avatar':
      return L ? `(pet ~= nil and pet.Name == ${s(v)})` : `(pet.isvalid and pet.name == ${s(v)})`;
    case 'petday':
      return L
        ? '(pet ~= nil and ss_pet_el[pet.Name] ~= nil and ss_pet_el[pet.Name] == env.DayElement)'
        : '(pet.isvalid and pet.element == world.day_element)';
    case 'petweather':
      return L
        ? '(pet ~= nil and ss_pet_el[pet.Name] ~= nil and ss_pet_el[pet.Name] == ss_wx(env))'
        : '(pet.isvalid and pet.element == world.weather_element)';
    case 'petengaged':
      return L ? "(pet ~= nil and pet.Status == 'Engaged')" : "(pet.isvalid and pet.status == 'Engaged')";
    case 'petidle':
      return L ? "(pet ~= nil and pet.Status ~= 'Engaged')" : "(pet.isvalid and pet.status ~= 'Engaged')";
    case 'incombat':
      return 'ss_combat()';
    case 'nocombat':
      return 'not ss_combat()';
    case 'aggro':
      return `ss_aggro() ${NUM_OPS.includes(c.op) ? c.op : '>='} ${n}`;
    case 'pettargeted':
      return 'ss_pet_aggro() > 0';
    case 'claim':
      return (
        {
          Me: "ss_claim() == 'me'",
          'Me or my party': "(ss_claim() == 'me' or ss_claim() == 'party')",
          'Someone else': "ss_claim() == 'other'",
          Nobody: "ss_claim() == 'none'"
        }[v] || 'false'
      );
    case 'status':
      return `${L ? 'player.Status' : 'player.status'} == ${s(v)}`;
    case 'mainweapon':
      return L ? `ss_main() == ${s(v)}` : `player.equipment.main == ${s(v)}`;
    case 'mode': {
      const m = /^\s*(\w+?)(?:Mode)?\s*=\s*(.+?)\s*$/.exec(v);
      return m ? `state.${m[1]}Mode.value == ${s(m[2])}` : 'false';
    }
    case 'lock': {
      const nm = lockName(v);
      return !nm
        ? 'false'
        : S.format === 'mote' && !L
          ? `(state.${nm} ~= nil and state.${nm}.value)`
          : `ss_lock[${s(nm.toLowerCase())}] == true`;
    }
    case 'toggle':
      return L ? `modes.${v === 'acc' ? 'acc' : 'dt'}` : v === 'acc' ? "modes.offense == 'Acc'" : 'modes.dt';
  }
  return 'true';
}
function condsLua(b, when, fmt) {
  const parts = (b.conds || []).filter(c => COND[c.t] && condAllowed(c.t, when)).map(c => condLua(c, fmt));
  if (!parts.length) return 'true';
  return parts.map(p => (parts.length > 1 ? '(' + p + ')' : p)).join(b.match === 'any' ? ' or ' : ' and ');
}
const ruleSetName = st => (st.path.length === 1 ? st.path[0] : lacName(st.path));
const LAC_SLOT = {
  main: 'Main',
  sub: 'Sub',
  range: 'Range',
  ammo: 'Ammo',
  head: 'Head',
  neck: 'Neck',
  ear1: 'Ear1',
  ear2: 'Ear2',
  body: 'Body',
  hands: 'Hands',
  ring1: 'Ring1',
  ring2: 'Ring2',
  back: 'Back',
  waist: 'Waist',
  legs: 'Legs',
  feet: 'Feet'
};
// one equip action as Lua: an equip call, or a set_combine onto `into` for Mote's customize hooks
function equipLua(a, fmt, into) {
  if (a.t === 'set') {
    const st = S.sets.get(a.k);
    if (!st) return null;
    if (fmt === 'lac') return `gFunc.EquipSet(ss_set(${luaStr(ruleSetName(st), "'")}))`;
    return into ? `${into} = set_combine(${into}, ${pathExpr(st.path)})` : `equip(${pathExpr(st.path)})`;
  }
  if (a.t === 'item' && a.name && SLOT[a.slot]) {
    const val = a.name === 'empty' ? (fmt === 'lac' ? "'remove'" : 'empty') : luaStr(a.name, fmt === 'lac' ? "'" : '"');
    if (fmt === 'lac') return `gFunc.Equip(${luaStr(LAC_SLOT[a.slot], "'")}, ${val})`;
    return into ? `${into} = set_combine(${into}, {${a.slot}=${val}})` : `equip({${a.slot}=${val}})`;
  }
  return null;
}
function actsLua(acts, when, fmt, ind, into) {
  const out = [];
  for (const a of acts || []) {
    if (a.t === 'if') {
      const l = branchLua(a, when, fmt, ind, into);
      if (l.length) out.push(...l);
    } else {
      const l = equipLua(a, fmt, into);
      if (l) out.push(ind + l);
    }
  }
  return out;
}
// if / elseif / else / end, recursively; empty branches are dropped
function branchLua(b, when, fmt, ind, into) {
  const parts = [{ c: condsLua(b, when, fmt), body: actsLua(b.acts, when, fmt, ind + '    ', into) }];
  (b.elifs || []).forEach(e =>
    parts.push({ c: condsLua(e, when, fmt), body: actsLua(e.acts, when, fmt, ind + '    ', into) })
  );
  const elseBody = b.els ? actsLua(b.els.acts, when, fmt, ind + '    ', into) : [];
  if (!parts.some(p => p.body.length) && !elseBody.length) return [];
  // no conditions and no branches: the equips just run
  if (parts.length === 1 && parts[0].c === 'true' && !b.els) return actsLua(b.acts, when, fmt, ind, into);
  const lines = [];
  parts.forEach((p, i) => {
    lines.push(`${ind}${i ? 'elseif' : 'if'} ${p.c} then`);
    lines.push(...(p.body.length ? p.body : [`${ind}    -- nothing`]));
  });
  if (elseBody.length) {
    lines.push(`${ind}else`);
    lines.push(...elseBody);
  }
  lines.push(`${ind}end`);
  return lines;
}
function ruleBlock(rules, fmt, ind, into) {
  const lines = [];
  for (const r of rules) {
    const l = branchLua(r, r.when, fmt, ind, into);
    if (!l.length) continue;
    lines.push(`${ind}-- ${r.name || RULE_WHEN.find(w => w[0] === r.when)[1]}`);
    lines.push(...l);
  }
  return lines.join('\n');
}
const ruleHasEquips = r => ruleEquips(r).some(a => equipLua(a, 'gs', null));
const RULES_BEGIN = '-- >>> Swapsmith rules',
  RULES_END = '-- <<< Swapsmith rules';
function mapActs(b, fn) {
  const c = Object.assign({}, b);
  c.acts = (b.acts || []).map(x => (x.t === 'if' ? mapActs(x, fn) : fn(x)));
  if (b.elifs) c.elifs = b.elifs.map(e => mapActs(e, fn));
  if (b.els) c.els = mapActs(b.els, fn);
  return c;
}
function encodeRules() {
  try {
    return btoa(
      unescape(
        encodeURIComponent(
          JSON.stringify({
            rules: S.rules.map(r =>
              mapActs(r, a =>
                a.t === 'set' && S.sets.get(a.k) ? Object.assign({}, a, { path: S.sets.get(a.k).path }) : a
              )
            ),
            setup: S.setup
          })
        )
      )
    );
  } catch (e) {
    return '';
  }
}
function decodeRules(b64) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(b64))));
    const arr = Array.isArray(d) ? d : d.rules || [];
    return {
      rules: arr.map(r => newRule(mapActs(r, a => (a.path ? Object.assign({}, a, { k: pkey(a.path) }) : a)))),
      setup: Array.isArray(d) ? null : d.setup || null
    };
  } catch (e) {
    return null;
  }
}
// pull a previous Swapsmith rules block out of a file, returning the file without it and the rules it carried
function extractRulesBlock(text) {
  const a = text.indexOf(RULES_BEGIN);
  if (a < 0) return { text, rules: null, setup: null };
  const b = text.indexOf(RULES_END, a);
  if (b < 0) return { text, rules: null, setup: null };
  const blk = text.slice(a, b);
  const m = /--\s*swapsmith-rules:\s*([A-Za-z0-9+/=]+)/.exec(blk);
  let start = a;
  while (start > 0 && text[start - 1] === '\n' && text[start - 2] === '\n') start--;
  let end = b + RULES_END.length;
  if (text[end] === '\n') end++;
  const dec = m ? decodeRules(m[1]) : null;
  return { text: text.slice(0, start) + text.slice(end), rules: dec ? dec.rules : null, setup: dec ? dec.setup : null };
}
// Mote files only reach sets.midcast.MndEnfeebles / IntEnfeebles through a spell map; add one unless the file has its own
function enfeebleMapNeeded() {
  if (S.format !== 'mote') return false;
  const has = S.order.some(k => {
    const p = S.sets.get(k).path;
    return p[0] === 'midcast' && /^(Mnd|Int)Enfeebles$/.test(p[1]);
  });
  if (!has) return false;
  return !(S.source && /return\s*['"](Mnd|Int)Enfeebles['"]/.test(S.source.text));
}
// Mote-Mappings sends elemental ninjutsu to ElementalNinjutsu but has no map for the debuff or buff ninjutsu
function ninjutsuMapNeeded() {
  if (S.format !== 'mote') return false;
  const has = S.order.some(k => {
    const p = S.sets.get(k).path;
    return p[0] === 'midcast' && /^Ninjutsu(Debuff|Buff)$/.test(p[1]);
  });
  return has && !(S.source && /return\s*['"]Ninjutsu(Debuff|Buff)['"]/.test(S.source.text));
}
// Mote-Mappings knows no blue magic families; Mote's own BLU file carries blue_magic_maps, so add ours unless the file has one
function bluMapNeeded() {
  if (S.format !== 'mote' || !isBlu()) return false;
  const has = S.order.some(k => {
    const p = S.sets.get(k).path;
    return (p[0] === 'midcast' || p[0] === 'precast') && p.some(x => BLU_MAP[x]);
  });
  return has && !(S.source && /blue_magic_maps|BLU_MAP/.test(S.source.text));
}
// ---------- combat awareness for rules: in combat, monsters attacking me or my pet, who claimed my target ----------
const COMBAT_CONDS = new Set(['incombat', 'nocombat', 'aggro', 'pettargeted', 'claim']);
const usesCombat = rules => rules.some(r => ruleConds(r).some(c => COMBAT_CONDS.has(c.t)));
// HP/MP/TP thresholds in idle, engaged and always rules: regen ticks and damage don't fire GearSwap events, so a watcher checks them
const VITAL_CONDS = new Set(['hpp', 'mpp', 'hp', 'mp', 'hpmiss', 'mpmiss', 'tp', 'time']); // these change on their own, so a watcher re-checks them
const vitalConds = rules =>
  rules
    .filter(r => ['idle', 'engaged', 'always', 'resting'].includes(r.when))
    .flatMap(r => ruleConds(r))
    .filter(c => VITAL_CONDS.has(c.t));
// the signature the watcher compares: combat state plus each threshold's yes/no
function watchSig(rules, fmt) {
  const combat = usesCombat(rules),
    vit = vitalConds(rules);
  const parts = combat ? ['tostring(ss_combat())', 'ss_aggro()', 'ss_pet_aggro()', 'ss_claim()'] : [];
  const gsv = e => e.replace(/player\.(max_hp|max_mp|hpp|mpp|hp|mp|tp)\b/g, 'ss_v.$1');
  const seen = new Set(),
    vs = [];
  for (const c of vit) {
    const e = condLua(c, fmt);
    if (!seen.has(e)) {
      seen.add(e);
      vs.push(e);
    }
  }
  return {
    any: combat || vs.length > 0,
    vit: vs.length > 0,
    gs: parts.concat(vs.map(e => `tostring(${gsv(e)})`)).join(' .. ') || "''",
    lac: parts.concat(vs.map(e => `tostring(${e})`)).join(' .. ') || "''"
  };
}
// Windower: player.in_combat comes from the client; each monster's target_index says who it is attacking; claim_id who claimed it
const COMBAT_LUA_GS = [
  '-- Combat checks. The game never sends the enmity list itself, so these use what the client knows:',
  '-- the in-combat flag, which monsters are attacking you or your pet, and who claimed your target.',
  'local ss_cache = {t = -1}',
  'local function ss_scan()',
  '    local now = os.clock()',
  '    if now - ss_cache.t < 0.25 then return ss_cache end',
  '    ss_cache.t = now; ss_cache.me, ss_cache.pet = 0, 0',
  '    local me = windower.ffxi.get_player()',
  "    local pt = windower.ffxi.get_mob_by_target('pet')",
  '    if not me then return ss_cache end',
  '    for _, m in pairs(windower.ffxi.get_mob_array()) do',
  '        if m.is_npc and m.spawn_type == 16 and m.status == 1 and (m.hpp or 0) > 0 and m.target_index and m.target_index > 0 then',
  '            if m.target_index == me.index then ss_cache.me = ss_cache.me + 1',
  '            elseif pt and m.target_index == pt.index then ss_cache.pet = ss_cache.pet + 1 end',
  '        end',
  '    end',
  '    return ss_cache',
  'end',
  'local function ss_aggro() return ss_scan().me end',
  'local function ss_pet_aggro() return ss_scan().pet end',
  'local function ss_combat() local p = windower.ffxi.get_player(); return (p and p.in_combat) or ss_aggro() > 0 end',
  'local function ss_claim()',
  "    local t = windower.ffxi.get_mob_by_target('t')",
  "    if not t or not t.is_npc or t.spawn_type ~= 16 then return 'none' end",
  '    local c = t.claim_id or 0',
  "    if c == 0 then return 'none' end",
  '    local p = windower.ffxi.get_player()',
  "    if p and c == p.id then return 'me' end",
  "    for i = 1, 5 do local m = windower.ffxi.get_mob_by_target('p' .. i); if m and m.id == c then return 'party' end end",
  "    return 'other'",
  'end'
];
// GearSwap only runs on events, so check twice a second and re-equip when the answer changes
const combatWatchGS = (cmd, sig) => [
  '-- Re-equip when combat or your HP/MP/TP thresholds change while you stand still (GearSwap has no event for those)',
  'local ss_watch = {t = 0, sig = nil}',
  "windower.raw_register_event('prerender', function()",
  '    local now = os.clock()',
  '    if now - ss_watch.t < 0.5 then return end',
  '    ss_watch.t = now',
  ...(sig.vit
    ? [
        '    local p = windower.ffxi.get_player(); if not p then return end',
        '    local ss_v = p.vitals or {}; ss_v.max_hp = ss_v.max_hp or 0; ss_v.max_mp = ss_v.max_mp or 0'
      ]
    : []),
  `    local sig = ${sig.gs}`,
  '    if sig == ss_watch.sig then return end',
  '    if midaction and midaction() then return end',
  '    if pet_midaction and pet_midaction() then return end',
  '    local first = ss_watch.sig == nil',
  '    ss_watch.sig = sig',
  `    if not first then windower.send_command('gs c ${cmd}') end`,
  'end)'
];
// Ashita: no in-combat flag, so "in combat" means a monster is attacking you or you are fighting your claimed target
const COMBAT_LUA_LAC = [
  '-- Combat checks. The game never sends the enmity list, and Ashita has no in-combat flag, so these use',
  '-- which monsters are attacking you or your pet, and who claimed your target.',
  'local ss_cache = {t = -1}',
  'local function ss_scan()',
  '    local now = os.clock()',
  '    if now - ss_cache.t < 0.25 then return ss_cache end',
  '    ss_cache.t = now; ss_cache.me, ss_cache.pet = 0, 0',
  '    local mm = AshitaCore:GetMemoryManager()',
  '    local ent, party = mm:GetEntity(), mm:GetParty()',
  '    local myIdx = party:GetMemberTargetIndex(0)',
  '    local petIdx = ent:GetPetTargetIndex(myIdx)',
  '    for i = 1, 1023 do',
  '        if bit.band(ent:GetSpawnFlags(i), 0x10) ~= 0 and ent:GetStatus(i) == 1 and ent:GetHPPercent(i) > 0 then',
  '            local t = ent:GetTargetedIndex(i)',
  '            if t == myIdx then ss_cache.me = ss_cache.me + 1',
  '            elseif petIdx ~= 0 and t == petIdx then ss_cache.pet = ss_cache.pet + 1 end',
  '        end',
  '    end',
  '    return ss_cache',
  'end',
  'local function ss_aggro() return ss_scan().me end',
  'local function ss_pet_aggro() return ss_scan().pet end',
  'local function ss_claim()',
  '    local mm = AshitaCore:GetMemoryManager()',
  '    local ent, party = mm:GetEntity(), mm:GetParty()',
  '    local tgt = mm:GetTarget()',
  '    local t = tgt:GetTargetIndex(tgt:GetIsSubTargetActive())',
  "    if t == 0 or bit.band(ent:GetSpawnFlags(t), 0x10) == 0 then return 'none' end",
  '    local c = bit.band(ent:GetClaimStatus(t), 0xFFFF)',
  "    if c == 0 then return 'none' end",
  "    if c == bit.band(party:GetMemberServerId(0), 0xFFFF) then return 'me' end",
  "    for i = 1, 5 do if party:GetMemberIsActive(i) == 1 and c == bit.band(party:GetMemberServerId(i), 0xFFFF) then return 'party' end end",
  "    return 'other'",
  'end',
  "local function ss_combat() if ss_aggro() > 0 then return true end local p = gData.GetPlayer(); local c = ss_claim(); return p.Status == 'Engaged' and (c == 'me' or c == 'party') end"
];
function rulesLua() {
  const on = (S.rules || []).filter(r => r.on && ruleHasEquips(r));
  const setupOn = setupActive();
  const enfMap = enfeebleMapNeeded(),
    ninMap = ninjutsuMapNeeded(),
    bluMap = bluMapNeeded();
  if (!on.length && !setupOn && !enfMap && !ninMap && !bluMap && !moteTownFix()) return '';
  const by = w => on.filter(r => r.when === w);
  const fmt = isLac() ? 'lac' : 'gs';
  const head = [
    RULES_BEGIN,
    '-- Generated by Swapsmith from your rules and job setup. Edit them in Swapsmith: this block is rewritten on each save.',
    '-- swapsmith-rules: ' + encodeRules()
  ];
  const helpers = [
    `local ss_towns = {${TOWNS.map(t => luaStr(t, '"')).join(', ')}}`,
    'local function ss_in(v, list) if v == nil then return false end for _, x in ipairs(list) do if x == v then return true end end return false end',
    // a Scholar storm on you counts as your weather (GearSwap already folds it into world.weather_element; LuAshitacast reports only the zone's)
    ...(fmt === 'lac'
      ? [
          "-- a Scholar storm on you counts as your weather; LuAshitacast only reports the zone's",
          "ss_wx = ss_wx or function(env) local st = {Firestorm='Fire', Hailstorm='Ice', Windstorm='Wind', Sandstorm='Earth', Thunderstorm='Thunder', Rainstorm='Water', Aurorastorm='Light', Voidstorm='Dark'} for n, el in pairs(st) do if gData.GetBuffCount(n) > 0 or gData.GetBuffCount(n .. ' II') > 0 then return el end end return env.WeatherElement end"
        ]
      : []),
    // Vana'diel hour: GearSwap counts minutes since midnight in world.time; LuAshitacast gives the hour in its environment
    ...(on.some(r => ruleConds(r).some(c => c.t === 'time'))
      ? [
          fmt === 'lac'
            ? 'local function ss_hour() local e = gData.GetEnvironment(); if e.Timestamp and e.Timestamp.hour then return e.Timestamp.hour end return math.floor(tonumber(e.Time) or 0) end'
            : 'local function ss_hour() return math.floor((world.time or 0) / 60) end',
          '-- daytime 6:00-18:00, nighttime 18:00-6:00, dusk to dawn 17:00-7:00 (the times gear latents use)',
          "local function ss_time(w) local h = ss_hour() if w == 'day' then return h >= 6 and h < 18 elseif w == 'night' then return h >= 18 or h < 6 elseif w == 'dawn' then return h == 6 elseif w == 'dusk' then return h == 17 end return h >= 17 or h < 7 end"
        ]
      : [])
  ];
  const combatC = on.length && usesCombat(on);
  if (combatC) helpers.push(...(fmt === 'lac' ? COMBAT_LUA_LAC : COMBAT_LUA_GS));
  const wsig = watchSig(on, fmt),
    combat = on.length && wsig.any;
  const locks = locksUsed(on);
  if (locks.length && S.format !== 'mote') helpers.push('ss_lock = ss_lock or {}');
  const out = head.slice();
  const always = by('always');
  if (!on.length) {
    /* only job setup below */
  } else if (fmt === 'gs' && S.format === 'mote') {
    out.push(...helpers);
    out.push(
      'local ss_prev = { post_precast = job_post_precast, post_midcast = job_post_midcast, pet_midcast = job_pet_midcast, idle = customize_idle_set, melee = customize_melee_set, buff = job_buff_change }'
    );
    const pre = by('precast'),
      ws = by('ws'),
      ja = by('ja'),
      mid = by('midcast'),
      rng = by('ranged'),
      pt = by('pet'),
      idle = by('idle'),
      eng = by('engaged');
    if (pre.length || ws.length || ja.length || always.length) {
      out.push(
        'function job_post_precast(spell, action, spellMap, eventArgs)',
        '    if ss_prev.post_precast then ss_prev.post_precast(spell, action, spellMap, eventArgs) end'
      );
      if (pre.length) out.push("    if spell.action_type == 'Magic' then", ruleBlock(pre, fmt, '        '), '    end');
      if (ws.length) out.push("    if spell.type == 'WeaponSkill' then", ruleBlock(ws, fmt, '        '), '    end');
      if (ja.length)
        out.push(
          "    if spell.action_type == 'Ability' and spell.type ~= 'WeaponSkill' then",
          ruleBlock(ja, fmt, '        '),
          '    end'
        );
      if (always.length) out.push(ruleBlock(always, fmt, '    '));
      out.push('end');
    }
    if (mid.length || rng.length || always.length) {
      out.push(
        'function job_post_midcast(spell, action, spellMap, eventArgs)',
        '    if ss_prev.post_midcast then ss_prev.post_midcast(spell, action, spellMap, eventArgs) end'
      );
      if (mid.length) out.push("    if spell.action_type == 'Magic' then", ruleBlock(mid, fmt, '        '), '    end');
      if (rng.length)
        out.push("    if spell.action_type == 'Ranged Attack' then", ruleBlock(rng, fmt, '        '), '    end');
      if (always.length) out.push(ruleBlock(always, fmt, '    '));
      out.push('end');
    }
    const mnt = by('mount');
    if (mnt.length)
      out.push(
        'local ss_prev_heg = job_handle_equipping_gear',
        '-- Mote equips nothing while mounted, so mounted rules run here',
        'function job_handle_equipping_gear(playerStatus, eventArgs)',
        '    if ss_prev_heg then ss_prev_heg(playerStatus, eventArgs) end',
        "    if playerStatus == 'Mount' or playerStatus == 'Chocobo' or buffactive['Mounted'] then",
        ruleBlock(mnt, fmt, '        '),
        '        eventArgs.handled = true',
        '    end',
        'end'
      );
    if (pt.length)
      out.push(
        'function job_pet_midcast(spell, action, spellMap, eventArgs)',
        '    if ss_prev.pet_midcast then ss_prev.pet_midcast(spell, action, spellMap, eventArgs) end',
        ruleBlock(pt, fmt, '    '),
        'end'
      );
    if (idle.length || always.length)
      out.push(
        'function customize_idle_set(idleSet)',
        '    if ss_prev.idle then idleSet = ss_prev.idle(idleSet) end',
        ruleBlock(idle.concat(always), fmt, '    ', 'idleSet'),
        '    return idleSet',
        'end'
      );
    if (eng.length || always.length)
      out.push(
        'function customize_melee_set(meleeSet)',
        '    if ss_prev.melee then meleeSet = ss_prev.melee(meleeSet) end',
        ruleBlock(eng.concat(always), fmt, '    ', 'meleeSet'),
        '    return meleeSet',
        'end'
      );
    if (combat) out.push(...combatWatchGS('update', wsig));
    if (locks.length)
      out.push(
        '-- On/off switches: ' + locks.map(n => lockCmd(n)).join(', '),
        'local ss_prev_user_setup = user_setup',
        'function user_setup()',
        '    if ss_prev_user_setup then ss_prev_user_setup() end',
        ...locks.map(n => `    state.${n} = M(false, ${luaStr(n, "'")})`),
        'end'
      );
    if (on.some(r => ruleConds(r).some(c => /buff|hpp|mpp|tp|weather|day/.test(c.t))))
      out.push(
        'function job_buff_change(buff, gain)',
        '    if ss_prev.buff then ss_prev.buff(buff, gain) end',
        '    if not midaction() then handle_equipping_gear(player.status) end',
        'end'
      );
  } else if (fmt === 'gs') {
    out.push(...helpers);
    out.push(
      'local ss_prev = { precast = precast, midcast = midcast, pet_midcast = pet_midcast, aftercast = aftercast, status_change = status_change, buff_change = buff_change }'
    );
    const idle = by('idle'),
      eng = by('engaged');
    out.push(
      'local function ss_status_rules()',
      "    if player.status == 'Mount' or player.status == 'Chocobo' or buffactive['Mounted'] then",
      ruleBlock(by('mount'), fmt, '        ') || '        -- no mounted rules',
      "    elseif player.status == 'Engaged' then",
      ruleBlock(eng, fmt, '        ') || '        -- no engaged rules',
      '    else',
      ruleBlock(idle, fmt, '        ') || '        -- no idle rules',
      '    end',
      ruleBlock(always, fmt, '    '),
      'end'
    );
    out.push(
      'function precast(spell, action)',
      '    if ss_prev.precast then ss_prev.precast(spell, action) end',
      "    if spell.action_type == 'Magic' then",
      ruleBlock(by('precast'), fmt, '        '),
      '    end',
      "    if spell.type == 'WeaponSkill' then",
      ruleBlock(by('ws'), fmt, '        '),
      '    end',
      "    if spell.action_type == 'Ability' and spell.type ~= 'WeaponSkill' then",
      ruleBlock(by('ja'), fmt, '        '),
      '    end',
      ruleBlock(always, fmt, '    '),
      'end'
    );
    out.push(
      'function midcast(spell, action)',
      '    if ss_prev.midcast then ss_prev.midcast(spell, action) end',
      "    if spell.action_type == 'Magic' then",
      ruleBlock(by('midcast'), fmt, '        '),
      '    end',
      "    if spell.action_type == 'Ranged Attack' then",
      ruleBlock(by('ranged'), fmt, '        '),
      '    end',
      ruleBlock(always, fmt, '    '),
      'end'
    );
    out.push(
      'function pet_midcast(spell, action)',
      '    if ss_prev.pet_midcast then ss_prev.pet_midcast(spell, action) end',
      ruleBlock(by('pet'), fmt, '    '),
      'end'
    );
    out.push(
      'function aftercast(spell, action)',
      '    if ss_prev.aftercast then ss_prev.aftercast(spell, action) end',
      '    ss_status_rules()',
      'end'
    );
    out.push(
      'function status_change(new, old)',
      '    if ss_prev.status_change then ss_prev.status_change(new, old) end',
      '    ss_status_rules()',
      'end'
    );
    out.push(
      'function buff_change(name, gain, buff_details)',
      '    if ss_prev.buff_change then ss_prev.buff_change(name, gain, buff_details) end',
      '    if not midaction() then ss_status_rules() end',
      'end'
    );
    if (combat)
      out.push(
        'local ss_prev_cmd = self_command',
        'function self_command(cmd)',
        "    if cmd == 'ss_combat' then",
        '        if ss_prev.status_change then ss_prev.status_change(player.status, player.status) end',
        '        ss_status_rules()',
        '        return',
        '    end',
        '    if ss_prev_cmd then ss_prev_cmd(cmd) end',
        'end',
        ...combatWatchGS('ss_combat', wsig)
      );
    if (locks.length)
      out.push(
        '-- On/off switches: ' + locks.map(n => lockCmd(n)).join(', '),
        'local ss_prev_cmd_lock = self_command',
        'function self_command(cmd)',
        "    local c = type(cmd) == 'string' and cmd:lower() or ''",
        `    local names = { ${locks.map(n => `${n.toLowerCase()} = ${luaStr(n, "'")}`).join(', ')} }`,
        '    if names[c] then',
        '        ss_lock[c] = not ss_lock[c]',
        "        add_to_chat(122, names[c] .. ' is now ' .. (ss_lock[c] and 'on' or 'off'))",
        '        if ss_prev.status_change then ss_prev.status_change(player.status, player.status) end',
        '        ss_status_rules()',
        '        return',
        '    end',
        '    if ss_prev_cmd_lock then ss_prev_cmd_lock(cmd) end',
        'end'
      );
  } else {
    out.push(
      'do',
      ...helpers.map(h => '    ' + h),
      '    local function ss_set(n) return (profile.Sets and profile.Sets[n]) or (sets and sets[n]) end',
      "    local function ss_main() local e = gData.GetEquipment(); return e and e.Main and e.Main.Name or '' end",
      '    local ss_prev = { default = profile.HandleDefault, precast = profile.HandlePrecast, midcast = profile.HandleMidcast, ws = profile.HandleWeaponskill, ja = profile.HandleAbility, midshot = profile.HandleMidshot }',
      '    local function ss_ctx() return gData.GetPlayer(), gData.GetEnvironment(), gData.GetPet() end'
    );
    if (on.some(r => ruleConds(r).some(c => c.t === 'petday' || c.t === 'petweather'))) {
      // Ashita doesn't report a pet's element, so carry the avatar → element list
      out.push(
        '    local ss_pet_el = { ' + AVATARS.map(x => `[${luaStr(x[1], "'")}] = '${ELEMENTS[x[2]]}'`).join(', ') + ' }'
      );
    }
    if (on.some(r => ruleConds(r).some(c => c.t === 'bptype'))) {
      // Ashita doesn't report a pet move's type, so carry the Ward / Rage list from the game data
      const bp = META.ja
        .filter(j => /^BloodPact(Ward|Rage)$/.test(j[1]))
        .map(j => `[${luaStr(j[0], "'")}] = '${j[1].slice(9)}'`);
      out.push(
        '    local ss_bp_type = {',
        ...bp.map((x, i) => '        ' + x + (i < bp.length - 1 ? ',' : '')),
        '    }'
      );
    }
    const handler = (name, prevKey, body) =>
      out.push(
        `    profile.${name} = function()`,
        `        if ss_prev.${prevKey} then ss_prev.${prevKey}() end`,
        '        local player, env, pet = ss_ctx()',
        ...body,
        '    end'
      );
    const actBody = rs => [
      '        local action = gData.GetAction()',
      '        if action == nil then return end',
      ruleBlock(rs, fmt, '        '),
      ruleBlock(always, fmt, '        ')
    ];
    handler('HandleDefault', 'default', [
      "        if player.Status == 'Mount' or player.Status == 'Chocobo' or gData.GetBuffCount('Mounted') > 0 then",
      ruleBlock(by('mount'), fmt, '            ') || '            -- no mounted rules',
      "        elseif player.Status == 'Engaged' then",
      ruleBlock(by('engaged'), fmt, '            ') || '            -- no engaged rules',
      '        else',
      ruleBlock(by('idle'), fmt, '            ') || '            -- no idle rules',
      '        end',
      '        local action = gData.GetPetAction()',
      '        if action ~= nil then',
      ruleBlock(by('pet'), fmt, '            ') || '            -- no pet rules',
      '        end',
      ruleBlock(always, fmt, '        ')
    ]);
    handler('HandlePrecast', 'precast', actBody(by('precast')));
    handler('HandleMidcast', 'midcast', actBody(by('midcast')));
    handler('HandleWeaponskill', 'ws', actBody(by('ws')));
    handler('HandleAbility', 'ja', actBody(by('ja')));
    handler('HandleMidshot', 'midshot', actBody(by('ranged')));
    if (combat)
      out.push(
        '    -- Re-run HandleDefault when combat or an HP/MP/TP threshold changes (needed with Horizon Mode, which only runs it after actions)',
        '    local ss_watch = {t = 0, sig = nil}',
        "    ashita.events.unregister('d3d_present', 'swapsmith_combat')",
        "    ashita.events.register('d3d_present', 'swapsmith_combat', function()",
        '        local now = os.clock()',
        '        if now - ss_watch.t < 0.5 then return end',
        '        ss_watch.t = now',
        ...(wsig.vit ? ['        local player = gData.GetPlayer(); if player == nil then return end'] : []),
        `        local sig = ${wsig.lac}`,
        '        if sig == ss_watch.sig then return end',
        '        local first = ss_watch.sig == nil',
        '        ss_watch.sig = sig',
        "        if not first then AshitaCore:GetChatManager():QueueCommand(1, '/lac fwd ss_combat') end",
        '    end)',
        '    local ss_prev_cmd, ss_prev_unload = profile.HandleCommand, profile.OnUnload',
        "    profile.HandleCommand = function(args) if args and args[1] == 'ss_combat' then return end if ss_prev_cmd then ss_prev_cmd(args) end end",
        "    profile.OnUnload = function() ashita.events.unregister('d3d_present', 'swapsmith_combat') if ss_prev_unload then ss_prev_unload() end end"
      );
    if (locks.length)
      out.push(
        '    -- On/off switches: ' + locks.map(n => lockCmd(n)).join(', '),
        '    local ss_prev_cmd_lock = profile.HandleCommand',
        `    local ss_lock_names = { ${locks.map(n => `${n.toLowerCase()} = ${luaStr(n, "'")}`).join(', ')} }`,
        '    profile.HandleCommand = function(args)',
        "        local c = args and args[1] and args[1]:lower() or ''",
        '        if ss_lock_names[c] then',
        '            ss_lock[c] = not ss_lock[c]',
        "            gFunc.Message(ss_lock_names[c] .. ' is now ' .. (ss_lock[c] and 'on' or 'off'))",
        '            profile.HandleDefault()',
        '            return',
        '        end',
        '        if ss_prev_cmd_lock then ss_prev_cmd_lock(args) end',
        '    end'
      );
    out.push('end');
  }
  if (setupOn) out.push(...setupLua(fmt));
  if (enfMap || ninMap || bluMap) {
    const what = [
      enfMap && 'enfeebles to MndEnfeebles or IntEnfeebles (Distract and Frazzle are Black Magic but use MND)',
      ninMap && 'ninjutsu debuffs to NinjutsuDebuff and ninjutsu buffs to NinjutsuBuff',
      bluMap && "blue magic to its family set (sets.midcast['Blue Magic'].PhysicalDex and so on)"
    ].filter(Boolean);
    if (bluMap) out.push('ss_blu_map = ' + bluLuaTable());
    out.push(
      '-- Send ' + what.join('; send '),
      'local ss_prev_spell_map = job_get_spell_map',
      'function job_get_spell_map(spell, default_spell_map)',
      '    local m = ss_prev_spell_map and ss_prev_spell_map(spell, default_spell_map)',
      '    if m then return m end'
    );
    if (enfMap)
      out.push(
        "    if spell.skill == 'Enfeebling Magic' then",
        "        if spell.type == 'WhiteMagic' or spell.english:find('^Distract') or spell.english:find('^Frazzle') then return 'MndEnfeebles' end",
        "        return 'IntEnfeebles'",
        '    end'
      );
    if (bluMap)
      out.push(
        "    if spell.skill == 'Blue Magic' and ss_blu_map[spell.english] then return ss_blu_map[spell.english] end"
      );
    if (ninMap)
      out.push(
        "    if spell.skill == 'Ninjutsu' then",
        "        for _, k in ipairs({'Kurayami','Hojo','Dokumori','Jubaku','Aisha','Yurin'}) do if spell.english:find('^'..k) then return 'NinjutsuDebuff' end end",
        "        for _, k in ipairs({'Tonko','Monomi','Migawari','Kakka','Myoshu','Gekka','Yain'}) do if spell.english:find('^'..k) then return 'NinjutsuBuff' end end",
        '    end'
      );
    out.push('end');
  }
  if (moteTownFix()) out.push(...moteTownLua());
  out.push(RULES_END);
  return out.filter(l => l !== '').join('\n');
}
function withRules(text) {
  const blk = rulesLua();
  if (!blk) return text;
  if (isLac()) {
    const re = /\n[ \t]*return\s+profile\s*;?\s*$/;
    const m = re.exec(text);
    if (m) return text.slice(0, m.index) + '\n\n' + blk + '\n' + text.slice(m.index);
  }
  return text.replace(/\s*$/, '') + '\n\n' + blk + '\n';
}

// ---------- rule templates ----------
function findSetKey(pred) {
  return S.order.find(k => pred(S.sets.get(k).path)) || null;
}
function ensureSet(path) {
  const p = isLac() ? [lacName(path)] : path;
  return S.sets.has(pkey(p)) ? pkey(p) : addSet(p);
}
const RULE_TEMPLATES = [
  [
    'obi',
    'Elemental obi on a matching day or weather',
    () =>
      newRule({
        name: 'Obi on matching day or weather',
        when: 'midcast',
        match: 'all',
        conds: [{ t: 'elemboth' }, { t: 'skill', v: 'Elemental Magic' }],
        acts: [{ t: 'item', slot: 'waist', name: 'Hachirin-no-Obi' }]
      })
  ],
  [
    'cureobi',
    'Obi for Cures on light day or weather',
    () =>
      newRule({
        name: 'Obi for Cures on light day or weather',
        when: 'midcast',
        match: 'all',
        conds: [{ t: 'namehas', v: 'Cur' }, { t: 'elemboth' }],
        acts: [{ t: 'item', slot: 'waist', name: 'Hachirin-no-Obi' }]
      })
  ],
  [
    'doom',
    'Doomed: wear the Doom set',
    () =>
      newRule({
        name: 'Doom',
        when: 'always',
        conds: [{ t: 'buff', v: 'Doom' }],
        acts: [{ t: 'set', k: ensureSet(['buff', 'Doom']) }]
      })
  ],
  [
    'lowhp',
    'HP under 40%: damage-taken set',
    () =>
      newRule({
        name: 'Low HP: damage taken down',
        when: 'always',
        conds: [{ t: 'hpp', op: '<', v: 40 }],
        acts: [{ t: 'set', k: findSetKey(p => /defense|^DT$/i.test(p[0])) || ensureSet(['defense', 'PDT']) }]
      })
  ],
  [
    'moonshade',
    'Moonshade Earring only below 2750 TP',
    () =>
      newRule({
        name: 'Moonshade below 2750 TP',
        when: 'ws',
        conds: [{ t: 'tp', op: '<', v: 2750 }],
        acts: [{ t: 'item', slot: 'ear2', name: 'Moonshade Earring' }]
      })
  ],
  [
    'town',
    'Town: movement-speed idle',
    () =>
      newRule({
        name: 'Town idle',
        when: 'idle',
        conds: [{ t: 'town' }],
        acts: [{ t: 'set', k: findSetKey(p => /town/i.test(p.join(' '))) || ensureSet(['idle', 'Town']) }]
      })
  ],
  [
    'sa',
    'Sneak or Trick Attack weapon skills',
    () =>
      newRule({
        name: 'Sneak/Trick Attack WS',
        when: 'ws',
        match: 'any',
        conds: [
          { t: 'buff', v: 'Sneak Attack' },
          { t: 'buff', v: 'Trick Attack' }
        ],
        acts: [{ t: 'set', k: ensureSet(['buff', 'Sneak Attack']) }]
      })
  ],
  [
    'bpfire',
    'Fire Blood Pact: Vulcan’s Staff while the avatar acts',
    () =>
      newRule({
        name: 'Fire Blood Pact: Vulcan’s Staff',
        when: 'pet',
        conds: [{ t: 'element', v: 'Fire' }],
        acts: [{ t: 'item', slot: 'main', name: "Vulcan's Staff" }]
      })
  ],
  [
    'bpward',
    'Ward Blood Pacts: Ward potency set while the avatar acts',
    () =>
      newRule({
        name: 'Ward Blood Pact potency',
        when: 'pet',
        conds: [{ t: 'bptype', v: 'Ward' }],
        acts: [
          {
            t: 'set',
            k:
              findSetKey(p => /BloodPactWard/i.test(p.join(' ')) && /pet/i.test(p.join(' '))) ||
              ensureSet(['midcast', 'Pet', 'BloodPactWard'])
          }
        ]
      })
  ],
  [
    'carbymitts',
    'Carbuncle out: Carbuncle Mitts',
    () =>
      newRule({
        name: 'Carbuncle Mitts with Carbuncle',
        when: 'idle',
        conds: [{ t: 'avatar', v: 'Carbuncle' }],
        acts: [{ t: 'item', slot: 'hands', name: 'Carbuncle Mitts' }]
      })
  ],
  [
    'night',
    'Nighttime: an idle set for night (gear with a Nighttime or Dusk to dawn latent)',
    () =>
      newRule({
        name: 'Night idle',
        when: 'idle',
        conds: [{ t: 'time', v: 'Nighttime (18:00 to 6:00)' }],
        acts: [{ t: 'set', k: findSetKey(p => /night/i.test(p.join(' '))) || ensureSet(['idle', 'Night']) }]
      })
  ],
  [
    'day',
    'Daytime: an idle set for day (gear with a Daytime latent)',
    () =>
      newRule({
        name: 'Day idle',
        when: 'idle',
        conds: [{ t: 'time', v: 'Daytime (6:00 to 18:00)' }],
        acts: [{ t: 'set', k: findSetKey(p => /\bday\b|daytime/i.test(p.join(' '))) || ensureSet(['idle', 'Day']) }]
      })
  ],
  [
    'petday',
    'Avatar matches the day or weather: perpetuation set',
    () =>
      newRule({
        name: 'Avatar matches day or weather',
        when: 'idle',
        match: 'any',
        conds: [{ t: 'petday' }, { t: 'petweather' }],
        acts: [
          {
            t: 'set',
            k:
              findSetKey(p => /pet/i.test(p.join(' ')) && /day/i.test(p.join(' '))) || ensureSet(['idle', 'Pet', 'Day'])
          }
        ]
      })
  ],
  [
    'aggro',
    'Attacked while not fighting: damage-taken idle',
    () =>
      newRule({
        name: 'Attacked while idle: damage taken down',
        when: 'idle',
        conds: [{ t: 'aggro', op: '>=', v: 1 }],
        acts: [
          {
            t: 'set',
            k:
              findSetKey(p => /^idle$/i.test(p[0]) && /DT|PDT/i.test(p.join(' '))) ||
              findSetKey(p => /defense|^DT$/i.test(p[0])) ||
              ensureSet(['defense', 'PDT'])
          }
        ]
      })
  ],
  [
    'petaggro',
    'Avatar being attacked: avatar damage-taken set',
    () =>
      newRule({
        name: 'Avatar attacked: pet damage taken down',
        when: 'idle',
        conds: [{ t: 'pet' }, { t: 'pettargeted' }],
        acts: [
          {
            t: 'set',
            k: findSetKey(p => /pet/i.test(p.join(' ')) && /DT/i.test(p.join(' '))) || ensureSet(['idle', 'Pet', 'DT'])
          }
        ]
      })
  ],
  [
    'yonin',
    'Yonin up: tank set while fighting',
    () =>
      newRule({
        name: 'Yonin: tank set',
        when: 'engaged',
        conds: [{ t: 'buff', v: 'Yonin' }],
        acts: [{ t: 'set', k: findSetKey(p => /yonin/i.test(p.join(' '))) || ensureSet(['engaged', 'Yonin']) }]
      })
  ],
  [
    'innin',
    'Innin up: damage set while fighting',
    () =>
      newRule({
        name: 'Innin: damage set',
        when: 'engaged',
        conds: [{ t: 'buff', v: 'Innin' }],
        acts: [{ t: 'set', k: findSetKey(p => /innin/i.test(p.join(' '))) || ensureSet(['engaged', 'Innin']) }]
      })
  ],
  [
    'lowmp',
    'MP below 75% while idle: Refresh set',
    () =>
      newRule({
        name: 'Low MP: Refresh',
        when: 'idle',
        conds: [{ t: 'mpp', op: '<', v: 75 }],
        acts: [{ t: 'set', k: ensureSet(['LowMP']) }]
      })
  ],
  [
    'lowhpregen',
    'HP below 75% while idle: Regen set',
    () =>
      newRule({
        name: 'Low HP: Regen',
        when: 'idle',
        conds: [{ t: 'hpp', op: '<', v: 75 }],
        acts: [{ t: 'set', k: ensureSet(['LowHP']) }]
      })
  ],
  [
    'learning',
    'Blue magic learning: lock the Learning set on with a switch',
    () =>
      newRule({
        name: 'Learning lock',
        when: 'always',
        conds: [{ t: 'lock', v: 'Learning' }],
        acts: [{ t: 'set', k: ensureSet(['Learning']) }]
      })
  ],
  ['blank', 'Blank rule', () => newRule({ when: 'midcast' })]
];

// ---------- rules view ----------
// node paths: R<i> is a rule; .a<n> a nested if in acts; .e<n> an else-if; .x the else
function nodeAt(path) {
  const segs = path.split('.');
  let node = S.rules[+segs[0].slice(1)];
  for (const s of segs.slice(1)) {
    if (!node) return null;
    node = s[0] === 'a' ? node.acts[+s.slice(1)] : s[0] === 'e' ? node.elifs[+s.slice(1)] : node.els;
  }
  return node;
}
function condRow(c, ci, when) {
  const def = COND[c.t] || COND.name;
  const ok = condAllowed(c.t, when);
  const typeOpts = Object.entries(COND)
    .filter(([t]) => condAllowed(t, when) || t === c.t)
    .sort((p, q) => az(p[1].label, q[1].label))
    .map(([t, d]) => `<option value="${t}"${t === c.t ? ' selected' : ''}>${esc(d.label)}</option>`)
    .join('');
  let val = '';
  if (def.kind === 'text')
    val = `<input data-c="v" value="${esc(c.v || '')}" placeholder="${esc(def.ph || '')}" aria-label="Value"${def.list ? ` list="${def.list}" autocomplete="off" title="Type or pick a buff. A spell or ability name (Protect IV, Utsusemi: Ni) changes to the buff it gives."` : ''}>`;
  else if (def.kind === 'select')
    val = `<select data-c="v" aria-label="Value">${def.opts.map(o => `<option${String(c.v) === String(o) ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  else if (def.kind === 'num')
    val = `<select data-c="op" aria-label="Comparison">${NUM_OPS.map(o => `<option${(c.op || def.op || '<') === o ? ' selected' : ''}>${o}</option>`).join('')}</select><input data-c="v" type="number" value="${esc(c.v == null ? '' : c.v)}" placeholder="${esc(def.ph || '')}" aria-label="Number">`;
  else if (def.kind === 'mode') {
    const modes = S.modes ? Object.entries(S.modes).flatMap(([m, vs]) => vs.map(v => `${m}Mode = ${v}`)) : [];
    val = modes.length
      ? `<select data-c="v">${modes.map(o => `<option${c.v === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input data-c="v" value="${esc(c.v || '')}" placeholder="OffenseMode = Acc">`;
  }
  return `<li class="cond${ok ? '' : ' off'}" data-ci="${ci}"><select data-c="t" aria-label="Condition">${typeOpts}</select>${val}${c.t === 'lock' && lockName(c.v) ? `<span class="muted" style="font-size:12px">Type <code>${esc(lockCmd(lockName(c.v)))}</code> in game to switch it on or off</span>` : ''}${ok ? '' : '<span class="chip bad">Not available for this trigger</span>'}<button class="x sm" data-cdel aria-label="Remove condition">×</button></li>`;
}
function equipRow(a, ai) {
  const setOpts = sel =>
    keysAZ(S.order)
      .map(
        k =>
          `<option value="${esc(k)}"${sel === k ? ' selected' : ''}>${esc(luaPathLabel(S.sets.get(k).path))}</option>`
      )
      .join('');
  const body =
    a.t === 'set'
      ? `<select data-a="k" aria-label="Set">${a.k && !S.sets.has(a.k) ? '<option selected value="">(set was removed)</option>' : ''}${setOpts(a.k)}</select>`
      : `<select data-a="slot" aria-label="Slot">${SLOTS.map(s => `<option value="${s.k}"${a.slot === s.k ? ' selected' : ''}>${s.L}</option>`).join('')}</select><input data-a="name" value="${esc(a.name || '')}" list="dl-${esc(a.slot || 'waist')}" placeholder="Item name" aria-label="Item">`;
  return `<li data-ai="${ai}"><select data-a="t" aria-label="Action"><option value="set"${a.t === 'set' ? ' selected' : ''}>Equip set</option><option value="item"${a.t === 'item' ? ' selected' : ''}>Equip item</option></select>${body}<button class="x sm" data-adel aria-label="Remove">×</button></li>`;
}
// kind: 'rule' | 'if' | 'elif' | 'else'
function branchHtml(b, path, when, kind, depth) {
  const head =
    kind === 'else'
      ? ''
      : `<div class="rule-line"><span class="kw">${kind === 'elif' ? 'Else if' : 'If'}</span><select data-b="match" aria-label="Match"><option value="all"${b.match !== 'any' ? ' selected' : ''}>all of these</option><option value="any"${b.match === 'any' ? ' selected' : ''}>any of these</option></select>${kind === 'elif' ? '<button class="mini danger" data-bdel>× Remove else if</button>' : ''}</div>
    <ul class="conds">${b.conds.map((c, i) => condRow(c, i, when)).join('') || `<li class="muted">${kind === 'rule' ? 'No conditions: always runs.' : 'No conditions: always true.'}</li>`}</ul>
    <button class="mini" data-cadd>+ Condition</button>`;
  const acts = b.acts
    .map((x, i) =>
      x.t === 'if' ? `<li class="nest">${branchHtml(x, path + '.a' + i, when, 'if', depth + 1)}</li>` : equipRow(x, i)
    )
    .join('');
  const tail =
    kind === 'rule' || kind === 'if'
      ? `
    ${b.elifs.map((e, i) => branchHtml(e, path + '.e' + i, when, 'elif', depth)).join('')}
    ${b.els ? branchHtml(b.els, path + '.x', when, 'else', depth) : ''}
    <div class="row"><button class="mini" data-eadd>+ Else if</button>${b.els ? '' : '<button class="mini" data-xadd>+ Else</button>'}</div>`
      : '';
  const bar =
    kind === 'if'
      ? `<div class="nest-bar"><span class="kw">Nested if</span><button class="mini" data-bunwrap title="Remove this If but keep what it equips">Unwrap</button><button class="mini danger" data-bdel title="Remove this If and everything in it">× Remove</button></div>`
      : '';
  return `<div class="br br-${kind}" data-bp="${path}" style="--depth:${depth}">
    ${bar}${head}
    <div class="rule-line"><span class="kw">${kind === 'else' ? 'Else' : 'Then'}</span>${kind === 'else' ? '<button class="mini" data-bdel>Remove else</button>' : ''}</div>
    <ul class="acts">${acts || '<li class="muted">Nothing yet.</li>'}</ul>
    <div class="row"><button class="mini" data-aadd>+ Equip</button><button class="mini" data-iadd>+ Nested if</button></div>
    ${tail}
  </div>`;
}
function renderRules() {
  const el = $('#editor');
  const cards = S.rules
    .map(
      (r, i) => `<article class="rule${r.on ? '' : ' disabled'}" data-ri="${i}">
      <header class="rule-h">
        <label class="chk"><input type="checkbox" data-r="on"${r.on ? ' checked' : ''} aria-label="Rule on"></label>
        <input class="rule-name" data-r="name" value="${esc(r.name)}" placeholder="Rule name" aria-label="Rule name">
        <span class="ord">${i + 1}</span>
        <button class="mini" data-rmove="-1" aria-label="Move up"${i === 0 ? ' disabled' : ''}>↑</button><button class="mini" data-rmove="1" aria-label="Move down"${i === S.rules.length - 1 ? ' disabled' : ''}>↓</button>
        <button class="mini" data-rdel>Delete</button>
      </header>
      <div class="rule-line"><span class="kw">When</span><select data-r="when" aria-label="Trigger">${RULE_WHEN.map(([w, l]) => `<option value="${w}"${r.when === w ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      ${branchHtml(r, 'R' + i, r.when, 'rule', 0)}
      <details class="rule-lua"><summary>Lua for this rule</summary><pre>${esc(ruleBlock([r], isLac() ? 'lac' : 'gs', '', null) || '-- nothing to equip yet')}</pre></details>
    </article>`
    )
    .join('');
  const dls = SLOTS.map(
    s =>
      `<datalist id="dl-${s.k}">${ranked(s.k, { w: {}, bonus: [], nb: [], sit: [], lat: {} }, { keepZero: true })
        .slice(0, 400)
        .map(([it]) => `<option value="${esc(it.n)}">`)
        .join('')}</datalist>`
  ).join('');
  el.innerHTML = `
    <div class="ed-head"><div class="ed-title"><h2>Rules</h2><code>${S.rules.filter(r => r.on).length} active · checked from top to bottom, later rules win</code></div>
      <div class="ed-actions"><select id="ruleTpl" aria-label="Add a rule"><option value="">Add a rule…</option>${RULE_TEMPLATES.filter(
        t => t[0] !== 'blank'
      )
        .sort((p, q) => az(p[1], q[1]))
        .concat(RULE_TEMPLATES.filter(t => t[0] === 'blank'))
        .map(([k, l]) => `<option value="${k}">${esc(l)}</option>`)
        .join('')}</select></div></div>
    <p class="fine">Your sets cover the usual cases (${S.format === 'mote' ? 'Mote-Libs already picks precast, midcast, weapon skill, idle and engaged sets by name' : 'the generated handlers pick sets by spell, skill and weapon skill name'}). Rules add the exceptions. Each rule can branch with Else if and Else, and any branch can hold a nested If. They run after the normal set is equipped, so whatever a rule equips wins. Swapsmith writes them into ${S.format === 'mote' ? 'Mote’s job_post_precast, job_post_midcast and customize_idle/melee_set hooks' : S.format === 'gs' ? 'your precast, midcast, aftercast and status_change functions' : 'your profile’s Handle functions'}, wrapping any you already have.</p>
    <div class="rules">${cards || '<div class="empty-ed"><h2>No rules yet</h2><p>Pick one from “Add a rule…” to start, like the elemental obi or Doom rule.</p></div>'}</div>
    ${dls}`;
}
function bindRules() {
  const ed = $('#editor');
  const ctxOf = e => {
    const card = e.target.closest('[data-ri]');
    if (!card) return null;
    const bp = e.target.closest('[data-bp]');
    return {
      i: +card.dataset.ri,
      r: S.rules[+card.dataset.ri],
      path: bp ? bp.dataset.bp : null,
      node: bp ? nodeAt(bp.dataset.bp) : null
    };
  };
  ed.addEventListener('change', e => {
    if (S.view !== 'rules') return;
    if (e.target.id === 'ruleTpl' && e.target.value) {
      const t = RULE_TEMPLATES.find(x => x[0] === e.target.value);
      S.rules.push(t[2]());
      renderAll();
      toast('Added rule: ' + t[1]);
      return;
    }
    const c = ctxOf(e);
    if (!c) return;
    const d = e.target.dataset;
    if (d.r === 'on') c.r.on = e.target.checked;
    else if (d.r === 'name') c.r.name = e.target.value;
    else if (d.r === 'when') c.r.when = e.target.value;
    else if (d.b === 'match' && c.node) c.node.match = e.target.value;
    else if (d.c && c.node) {
      const cd = c.node.conds[+e.target.closest('[data-ci]').dataset.ci];
      if (d.c === 't') {
        cd.t = e.target.value;
        cd.v = COND[cd.t].kind === 'select' ? COND[cd.t].opts[0] : '';
      } else cd[d.c] = e.target.value;
    } else if (d.a && c.node) {
      const ac = c.node.acts[+e.target.closest('[data-ai]').dataset.ai];
      if (d.a === 't') {
        ac.t = e.target.value;
        if (ac.t === 'set') ac.k = S.current || S.order[0];
        else {
          ac.slot = ac.slot || 'waist';
          ac.name = ac.name || '';
        }
      } else ac[d.a] = e.target.value;
    }
    renderAll();
  });
  ed.addEventListener('click', e => {
    if (S.view !== 'rules') return;
    const c = ctxOf(e);
    if (!c) return;
    const { r, i, node, path } = c;
    if (e.target.closest('[data-rdel]')) {
      S.rules.splice(i, 1);
      renderAll();
      toast('Deleted rule');
      return;
    }
    const mv = e.target.closest('[data-rmove]');
    if (mv) {
      const j = i + +mv.dataset.rmove;
      if (j < 0 || j >= S.rules.length) return;
      [S.rules[i], S.rules[j]] = [S.rules[j], S.rules[i]];
      renderAll();
      return;
    }
    if (!node) return;
    if (e.target.closest('[data-cadd]')) {
      const t = Object.keys(COND).find(t => condAllowed(t, r.when));
      node.conds.push({ t, v: COND[t].kind === 'select' ? COND[t].opts[0] : '' });
      renderAll();
      return;
    }
    if (e.target.closest('[data-aadd]')) {
      node.acts.push({ t: 'set', k: S.current || S.order[0] });
      renderAll();
      return;
    }
    if (e.target.closest('[data-iadd]')) {
      node.acts.push(newIf());
      renderAll();
      return;
    }
    if (e.target.closest('[data-eadd]')) {
      node.elifs.push({ match: 'all', conds: [], acts: [] });
      renderAll();
      return;
    }
    if (e.target.closest('[data-xadd]')) {
      node.els = { acts: [] };
      renderAll();
      return;
    }
    if (e.target.closest('[data-bunwrap]')) {
      const segs = path.split('.');
      const last = segs.pop();
      const parent = nodeAt(segs.join('.'));
      if (parent && last[0] === 'a') {
        const at = +last.slice(1);
        parent.acts.splice(at, 1, ...node.acts);
      }
      renderAll();
      toast('Unwrapped: its equips now run without its conditions');
      return;
    }
    if (e.target.closest('[data-bdel]')) {
      const segs = path.split('.');
      const last = segs.pop();
      const parent = nodeAt(segs.join('.'));
      if (parent) {
        if (last[0] === 'a') parent.acts.splice(+last.slice(1), 1);
        else if (last[0] === 'e') parent.elifs.splice(+last.slice(1), 1);
        else parent.els = null;
      }
      renderAll();
      return;
    }
    const cd = e.target.closest('[data-cdel]');
    if (cd) {
      node.conds.splice(+cd.closest('[data-ci]').dataset.ci, 1);
      renderAll();
      return;
    }
    const ad = e.target.closest('[data-adel]');
    if (ad) {
      node.acts.splice(+ad.closest('[data-ai]').dataset.ai, 1);
      renderAll();
      return;
    }
  });
}
// ---------- job setup: macro book / set and lockstyle ----------
function normSetup(s) {
  s = s || {};
  const m = s.macro || {},
    l = s.lock || {};
  return {
    macro: {
      on: !!m.on,
      book: clampInt(m.book, 1, 40, 1),
      set: clampInt(m.set, 1, 10, 1),
      subs: (m.subs || [])
        .filter(x => x && JOBS.includes(x.sub))
        .map(x => ({
          sub: x.sub,
          book: x.book === '' || x.book == null ? '' : clampInt(x.book, 1, 40, 1),
          set: clampInt(x.set, 1, 10, 1)
        })),
      found: !!m.found
    },
    lock: {
      on: !!l.on,
      mode: l.mode === 'set' ? 'set' : 'equipset',
      key: typeof l.key === 'string' ? l.key : '',
      set: clampInt(l.set, 1, 200, 1),
      delay: clampInt(l.delay, 0, 30, 3),
      found: !!l.found
    },
    siph: (p => ({ on: !!p.on, set: p.set || '', resummon: p.resummon !== false }))(s.siph || {}),
    roll: (p => ({ on: !!p.on, where: p.where === 'party' ? 'party' : 'echo' }))(s.roll || {}),
    uls: (p => ({ on: !!p.on, arrow: p.arrow || '', bolt: p.bolt || '', bullet: p.bullet || '' }))(s.uls || {}),
    wsets: (w => ({ on: !!w.on, dw: w.dw || '', other: w.other || '' }))(s.wsets || {}),
    pages: (p => ({
      on: !!p.on,
      rows: Array.isArray(p.rows)
        ? p.rows
            .filter(r => r && r.name)
            .map(r => ({
              kind: r.kind === 'buff' ? 'buff' : 'pet',
              name: String(r.name).slice(0, 40),
              book: clampInt(r.book, 1, 40, 1),
              set: clampInt(r.set, 1, 10, 1)
            }))
            .slice(0, 40)
        : [],
      hub: !!p.hub,
      hubBook: clampInt(p.hubBook, 1, 40, 1),
      hubSet: clampInt(p.hubSet, 1, 10, 1),
      hubTouched: !!p.hubTouched,
      delay: clampInt(p.delay, 0, 30, 3)
    }))(s.pages || {}),
    shared: (x => ({ file: !!x.file, use: x.use == null ? null : !!x.use }))(s.shared || {}),
    th: (x => ({ on: !!x.on, mode: x.mode === 'full' ? 'full' : 'tag' }))(s.th || {}),
    conv: (c => ({
      on: !!c.on,
      cure: ['Cure', 'Cure II', 'Cure III', 'Cure IV', 'Cure V', 'Cure VI'].includes(c.cure) ? c.cure : 'Cure IV',
      wait: Math.max(3, Math.min(12, +c.wait || 6))
    }))(s.conv || {}),
    tiers: (t => ({
      on: !!t.on,
      off: Array.isArray(t.off) ? t.off.filter(x => typeof x === 'string').slice(0, 200) : [],
      keep: (k => {
        const o = {};
        for (const f in k) {
          const n = clampInt(k[f], 1, 3, 1);
          if (n > 1) o[f] = n;
        }
        return o;
      })(t.keep && typeof t.keep === 'object' ? t.keep : {})
    }))(s.tiers || {}),
    jug: (j => ({
      on: !!j.on,
      list: Array.isArray(j.list) ? j.list.filter(x => typeof x === 'string' && x).slice(0, 30) : []
    }))(s.jug || {}),
    deck: (d => ({
      on: !!d.on,
      layouts: normDeckLayouts(d.layouts),
      pins: normDeckPins(d.pins),
      menu: normDeckMenu(d.menu),
      grids: normDeckGrids(d.grids),
      pages: normDeckPageList(d.pages),
      party: normDeckParty(d.party)
    }))(s.deck || {}),
    weap: (w => ({
      on: !!w.on,
      slots: ['main', 'sub', 'range', 'ammo'].filter(x => (w.slots || ['main', 'sub', 'range']).includes(x)),
      when: w.when === 'tp' ? 'tp' : 'engaged',
      tp: clampInt(w.tp, 1, 3000, 1000)
    }))(s.weap || {})
  };
}
function clampInt(v, lo, hi, def) {
  const n = parseInt(v, 10);
  return isFinite(n) ? Math.max(lo, Math.min(hi, n)) : def;
}
// weapon sets in the file, in order: [{k, name}]
const weaponSets = () =>
  S.order
    .map(k => ({ k, p: S.sets.get(k).path }))
    .filter(x => isWeaponSetPath(x.p))
    .map(x => ({ k: x.k, name: weaponSetName(x.p) }))
    .filter(x => /^[A-Za-z][A-Za-z0-9]*$/.test(x.name));
const wsetsOn = () => !!(S.setup && S.setup.wsets && S.setup.wsets.on && weaponSets().length);
// the two picks made for you when the file loads and when the sub job changes
function wsetDefaults() {
  const ws = weaponSets().map(x => x.name),
    st = (S.setup && S.setup.wsets) || {};
  const dual = ws.filter(n => weaponSetSub(n) === 'weapon'),
    single = ws.filter(n => weaponSetSub(n) !== 'weapon');
  return {
    dw: ws.includes(st.dw) ? st.dw : dual[0] || single[0] || '',
    other: ws.includes(st.other) ? st.other : single[0] || ws[0] || ''
  };
}
// the weapon sets this job can make: one-handed types with a shield and as a pair, two-handed and hand-to-hand alone
function weaponSetIdeas() {
  // the weapon types the job has weapon skills for (a WHM gets Club and Staff, not every all-jobs weapon)
  const have = new Set(
    wsForJob()
      .filter(w => !w.special)
      .map(w => SKILL_ID[w.type])
      .filter(x => x && !RANGED_SKILLS.has(x))
  );
  const out = [];
  for (const sk of [...have].sort((a, b) => a - b)) {
    const t = SKILL_NAME[sk].replace(/[^A-Za-z]/g, '');
    if (sk === 1) out.push([t, 'Hand-to-hand']);
    else if (TWO_HANDED.has(sk)) out.push([t, SKILL_NAME[sk]]);
    else {
      out.push([t + 'Shield', SKILL_NAME[sk] + ' + shield']);
      out.push(['Dual' + t, 'Two ' + SKILL_NAME[sk].toLowerCase() + (sk === 9 ? '' : 's') + ' (dual wield)']);
    }
  }
  return out;
}
// ---------- Convert helper: hold the Convert set, cure to full, then Convert ----------
const convSetKey = () =>
  S.order.find(k => {
    const p = S.sets.get(k).path;
    return (
      (p[0] === 'precast' && p[1] === 'JA' && p[2] === 'Convert') ||
      /^(Precast_)?JA_Convert$|^Convert$/.test(String(p[0]))
    );
  });
const convOn = () =>
  !!(S.setup && S.setup.conv && S.setup.conv.on && (S.job === 'RDM' || S.sub === 'RDM') && convSetKey());
const convCmd = () => (isLac() ? '/lac fwd convert' : '//gs c convert');
function convLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    c = S.setup.conv,
    st = S.sets.get(convSetKey());
  const ref = L ? `ss_cset(${luaStr(ruleSetName(st), "'")})` : pathExpr(st.path);
  const head = [
    `-- Convert helper: ${convCmd()} puts on your Convert set and holds it, casts ${c.cure} on you if HP isn't full,`,
    '-- then uses Convert, so the HP you swap is the bigger max HP the set gives. Normal swaps resume after Convert (or after 20 seconds).'
  ];
  if (L)
    return head.concat([
      'do',
      "    local slots = { 'Main', 'Sub', 'Range', 'Ammo', 'Head', 'Neck', 'Ear1', 'Ear2', 'Body', 'Hands', 'Ring1', 'Ring2', 'Back', 'Waist', 'Legs', 'Feet' }",
      '    local function ss_cset(n) return (profile.Sets and profile.Sets[n]) or (sets and sets[n]) end',
      '    local hold, stamp = false, 0',
      '    local function later(sec, fn) if ashita and ashita.tasks and ashita.tasks.once then ashita.tasks.once(sec, fn) else coroutine.sleep(sec); fn() end end',
      '    local function say(m) gFunc.Message(m) end',
      '    local function cmd(c) AshitaCore:GetChatManager():QueueCommand(1, c) end',
      '    local function release() if hold then hold = false; for _, s in ipairs(slots) do gFunc.Enable(s) end end end',
      '    local ss_prev_cmd_conv, ss_prev_ja_conv = profile.HandleCommand, profile.HandleAbility',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'convert' then",
      `            local set = ${ref}`,
      "            if set == nil then say('No Convert set in this file') return end",
      '            release(); gFunc.ForceEquipSet(set); for _, s in ipairs(slots) do gFunc.Disable(s) end',
      '            hold = true; stamp = os.clock(); local mine = stamp',
      '            later(1, function()',
      '                if not hold or stamp ~= mine then return end',
      '                local p = gData.GetPlayer()',
      `                if p and p.HPP < 100 then cmd(${luaStr('/ma "' + c.cure + '" <me>', "'")}); later(${c.wait}, function() if hold and stamp == mine then cmd('/ja "Convert" <me>') end end)`,
      '                else cmd(\'/ja "Convert" <me>\') end',
      '            end)',
      '            later(20, function() if stamp == mine then release() end end)',
      '            return',
      '        end',
      '        if ss_prev_cmd_conv then ss_prev_cmd_conv(args) end',
      '    end',
      '    profile.HandleAbility = function()',
      '        if ss_prev_ja_conv then ss_prev_ja_conv() end',
      "        local act = gData.GetAction(); if act and act.Name == 'Convert' and hold then later(2, release) end",
      '    end',
      'end'
    ]);
  const out = head.concat([
    "local ss_conv_slots = { 'main', 'sub', 'range', 'ammo', 'head', 'neck', 'left_ear', 'right_ear', 'body', 'hands', 'left_ring', 'right_ring', 'back', 'waist', 'legs', 'feet' }",
    'ss_conv_hold = false',
    'local function ss_conv_release() if ss_conv_hold then ss_conv_hold = false; enable(unpack(ss_conv_slots)) end end',
    'local function ss_conv_command(word)',
    "    if word == 'convert' then",
    `        local set = ${ref}`,
    "        if not set then add_to_chat(123, 'No Convert set in this file') return true end",
    '        ss_conv_release(); equip(set); disable(unpack(ss_conv_slots)); ss_conv_hold = true',
    "        send_command('wait 1; gs c ss_conv_step'); send_command('wait 20; gs c ss_conv_release')",
    '        return true',
    "    elseif word == 'ss_conv_step' then",
    '        if not ss_conv_hold then return true end',
    `        if player.hpp < 100 then send_command(${luaStr('input /ma "' + c.cure + '" <me>; wait ' + c.wait + '; gs c ss_conv_go', "'")})`,
    "        else send_command('gs c ss_conv_go') end",
    '        return true',
    "    elseif word == 'ss_conv_go' then",
    '        if ss_conv_hold then send_command(\'input /ja "Convert" <me>\') end',
    '        return true',
    "    elseif word == 'ss_conv_release' then ss_conv_release() return true end",
    '    return false',
    'end'
  ]);
  if (mote)
    out.push(
      'local ss_conv_prev = { cmd = job_self_command, after = job_aftercast }',
      'function job_self_command(cmdParams, eventArgs)',
      "    if ss_conv_command((cmdParams[1] or ''):lower()) then eventArgs.handled = true return end",
      '    if ss_conv_prev.cmd then ss_conv_prev.cmd(cmdParams, eventArgs) end',
      'end',
      'function job_aftercast(spell, action, spellMap, eventArgs)',
      "    if spell.english == 'Convert' then ss_conv_release() end",
      '    if ss_conv_prev.after then ss_conv_prev.after(spell, action, spellMap, eventArgs) end',
      'end'
    );
  else
    out.push(
      'local ss_conv_prev = { cmd = self_command, after = aftercast }',
      'function self_command(cmd)',
      "    if ss_conv_command(((type(cmd) == 'string' and cmd or ''):match('^(%S*)') or ''):lower()) then return end",
      '    if ss_conv_prev.cmd then ss_conv_prev.cmd(cmd) end',
      'end',
      'function aftercast(spell, action)',
      "    if spell.english == 'Convert' then ss_conv_release() end",
      '    if ss_conv_prev.after then ss_conv_prev.after(spell, action) end',
      'end'
    );
  return out;
}
// ---------- any-job sets (gathering, crafting): one file every job file loads ----------
const isSharedFile = () => !!(S.setup && S.setup.shared && S.setup.shared.file);
const sharedFileName = (who = S.charName) =>
  isLac() ? 'shared.lua' : who ? who + '-shared.lua' : 'swapsmith-shared.lua';
// the shared file for this character: names of its sets, read from storage
function sharedInfo() {
  // no stash here: this runs while files are swapped in for Download all, and must not write to storage
  if (isSharedFile())
    return {
      id: FILES.cur,
      fmt: S.format,
      names: S.order
        .map(k => S.sets.get(k).path)
        .filter(isSharedPath)
        .map(sharedName),
      here: true
    };
  for (const f of FILES.list) {
    if (f.id === FILES.cur) continue;
    if (S.charName && f.char && f.char !== S.charName) continue;
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
    } catch (e) {}
    if (!d || !d.setup || !d.setup.shared || !d.setup.shared.file) continue;
    const names = (d.sets || [])
      .map(st => st.path)
      .filter(isSharedPath)
      .map(sharedName)
      .filter(n => /^[A-Za-z][A-Za-z0-9]*$/.test(n));
    return { id: f.id, fmt: d.format, names, here: f.id === FILES.cur };
  }
  return null;
}
// "every job file" switch, per character: files that haven't said otherwise follow it, new ones included
const SHALL_KEY = () => 'swapsmith.sharedAll.' + (S.charName || '');
const sharedAllOn = () => {
  try {
    return localStorage.getItem(SHALL_KEY()) === '1';
  } catch (e) {
    return false;
  }
};
const sharedUseOn = () =>
  !!(
    S.setup &&
    S.setup.shared &&
    !isSharedFile() &&
    (S.setup.shared.use === true || (S.setup.shared.use == null && sharedAllOn())) &&
    sharedInfo()
  );
// turn it on (or off) in every saved job file for this character
function sharedAll(on) {
  try {
    localStorage.setItem(SHALL_KEY(), on ? '1' : '0');
  } catch (e) {}
  stashCurrent();
  let n = 0;
  for (const f of FILES.list) {
    if ((f.char || '') !== (S.charName || '')) continue;
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
    } catch (e) {}
    if (!d) continue;
    d.setup = d.setup || {};
    const sh = d.setup.shared || {};
    if (sh.file) continue;
    d.setup.shared = Object.assign({}, sh, { use: on });
    n++;
    try {
      localStorage.setItem(FPRE + f.id, JSON.stringify(d));
    } catch (e) {}
    if (f.id === FILES.cur) S.setup.shared.use = on;
  }
  return n;
}
const sharedCmd = () => (isLac() ? '/lac fwd gear' : '//gs c gear');
function sharedFileLua() {
  const L = isLac(),
    sets = S.order.map(k => S.sets.get(k)).filter(st => isSharedPath(st.path));
  const names = sets.map(st => sharedName(st.path));
  const head = [
    `-- ${sharedFileName()}: gear for every job (gathering, crafting), made with Swapsmith.`,
    `-- Your job files load this when "Use my any-job sets" is on in their Setup. In game: ${sharedCmd()} <name> wears one and holds it, ${sharedCmd()} off goes back.`,
    `-- Sets: ${names.join(', ') || 'none yet'}`
  ];
  if (L)
    return (
      head
        .concat([
          'local shared = {}',
          ...sets.map(st => `shared[${luaStr(sharedName(st.path), "'")}] = ${emitRHS(st, '')}`),
          'return shared'
        ])
        .join('\n') + '\n'
    );
  return (
    head
      .concat([
        'sets = sets or {}',
        'sets.shared = sets.shared or {}',
        ...sets.map(st => `${pathExpr(st.path)} = ${emitRHS(st, '')}`)
      ])
      .join('\n') + '\n'
  );
}
// in a job file: load the shared file, and a command that wears one of its sets and holds it until "off"
function sharedUseLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    fn = sharedFileName();
  const head = [
    `-- Any-job sets from ${fn}: ${sharedCmd()} <name> (Fishing, HELM...) wears one and holds it; ${sharedCmd()} off goes back to normal.`
  ];
  if (L)
    return head.concat([
      'do',
      `    local shared = gFunc.LoadFile(${luaStr(fn, "'")}) or {}`,
      '    local held = nil',
      '    local ss_prev_cmd_sh = profile.HandleCommand',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'gear' then",
      "            local want = args[2] and args[2]:lower() or 'off'",
      '            if held then for s, _ in pairs(held) do gFunc.Enable(s) end; held = nil end',
      "            if want == 'off' then gFunc.Message('Any-job gear off'); profile.HandleDefault(); return end",
      '            for n, set in pairs(shared) do',
      '                if n:lower() == want then',
      '                    gFunc.ForceEquipSet(set); held = {}',
      '                    for s, _ in pairs(set) do held[s] = true; gFunc.Disable(s) end',
      "                    gFunc.Message('Wearing ' .. n .. ' (' .. 'type /lac fwd gear off to go back)')",
      '                    return',
      '                end',
      '            end',
      '            local list = {}; for n, _ in pairs(shared) do list[#list + 1] = n end',
      "            gFunc.Message('No any-job set named ' .. args[2] .. '. Sets: ' .. table.concat(list, ', '))",
      '            return',
      '        end',
      '        if ss_prev_cmd_sh then ss_prev_cmd_sh(args) end',
      '    end',
      'end'
    ]);
  const out = head.concat([
    'local ss_sh_prev_get_sets = get_sets',
    'function get_sets()',
    '    if ss_sh_prev_get_sets then ss_sh_prev_get_sets() end',
    `    local ok, err = pcall(include, ${luaStr(fn, "'")})`,
    `    if not ok then add_to_chat(123, 'Could not load ${fn}: put it in GearSwap/data') end`,
    'end',
    'local ss_sh_held = nil',
    'local function ss_sh_command(word, arg)',
    "    if word ~= 'gear' then return false end",
    "    local want = arg and arg:lower() or 'off'",
    '    if ss_sh_held then enable(unpack(ss_sh_held)); ss_sh_held = nil end',
    "    if want == 'off' then",
    "        add_to_chat(122, 'Any-job gear off')",
    mote
      ? "        send_command('gs c update')"
      : '        if ss_prev and ss_prev.status_change then ss_prev.status_change(player.status, player.status) elseif status_change then status_change(player.status, player.status) end',
    '        return true',
    '    end',
    '    for n, set in pairs((sets and sets.shared) or {}) do',
    '        if n:lower() == want then',
    '            equip(set); ss_sh_held = {}',
    '            for s, _ in pairs(set) do ss_sh_held[#ss_sh_held + 1] = s end',
    '            disable(unpack(ss_sh_held))',
    `            add_to_chat(122, 'Wearing ' .. n .. ' (${sharedCmd()} off to go back)')`,
    '            return true',
    '        end',
    '    end',
    '    local list = {}; for n, _ in pairs((sets and sets.shared) or {}) do list[#list + 1] = n end',
    "    add_to_chat(123, 'No any-job set named ' .. tostring(arg) .. '. Sets: ' .. table.concat(list, ', '))",
    '    return true',
    'end'
  ]);
  if (mote)
    out.push(
      'local ss_sh_prev_cmd = job_self_command',
      'function job_self_command(cmdParams, eventArgs)',
      "    if ss_sh_command((cmdParams[1] or ''):lower(), cmdParams[2]) then eventArgs.handled = true return end",
      '    if ss_sh_prev_cmd then ss_sh_prev_cmd(cmdParams, eventArgs) end',
      'end'
    );
  else
    out.push(
      'local ss_sh_prev_cmd = self_command',
      'function self_command(cmd)',
      "    local word, arg = (type(cmd) == 'string' and cmd or ''):match('^(%S*)%s*(.-)%s*$')",
      "    if ss_sh_command(word:lower(), arg ~= '' and arg or nil) then return end",
      '    if ss_sh_prev_cmd then ss_sh_prev_cmd(cmd) end',
      'end'
    );
  return out;
}
// ---------- macro pages that follow your pet or a buff (an avatar's page, Light/Dark Arts), back to a hub when the pet is gone ----------
const pagesOn = () =>
  !!(S.setup && S.setup.pages && S.setup.pages.on && (S.setup.pages.rows.length || S.setup.pages.hub));
const PAGE_BUFF_IDEAS = {
  SCH: ['Light Arts', 'Dark Arts', 'Addendum: White', 'Addendum: Black'],
  BLU: ['Unbridled Learning'],
  COR: [],
  RUN: []
};
function pagesLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    p = S.setup.pages;
  const tbl = kind =>
    '{ ' +
    p.rows
      .filter(r => r.kind === kind)
      .map(r => `[${luaStr(r.name, "'")}] = { ${r.book}, ${r.set} }`)
      .join(', ') +
    ' }';
  const head = [
    '-- Macro pages follow your pet and buffs' +
      (p.hub
        ? `; ${p.delay}s after your pet is gone (and you're not mid-cast), back to book ${p.hubBook} set ${p.hubSet}`
        : '')
  ];
  if (L)
    return head.concat([
      'do',
      `    local pet_pages, buff_pages = ${tbl('pet')}, ${tbl('buff')}`,
      `    local hub = ${p.hub ? `{ ${p.hubBook}, ${p.hubSet} }` : 'nil'}`,
      '    local last_pet, lost_at, had = false, nil, {}',
      "    local function go(pg) local c = AshitaCore:GetChatManager(); c:QueueCommand(1, '/macro book ' .. pg[1]); c:QueueCommand(1, '/macro set ' .. pg[2]) end",
      '    local ss_prev_default_pg = profile.HandleDefault',
      '    profile.HandleDefault = function()',
      '        if ss_prev_default_pg then ss_prev_default_pg() end',
      '        local pet = gData.GetPet(); local pn = pet and pet.Name or nil',
      '        if pn ~= last_pet then',
      '            if pn and pet_pages[pn] then go(pet_pages[pn]); lost_at = nil',
      '            elseif not pn and last_pet then lost_at = os.clock() end',
      '            last_pet = pn',
      '        end',
      `        if hub and lost_at and not pn and os.clock() - lost_at >= ${p.delay} then go(hub); lost_at = nil end`,
      '        for name, pg in pairs(buff_pages) do',
      '            local on = gData.GetBuffCount(name) > 0',
      '            if on and not had[name] then go(pg) end',
      '            had[name] = on',
      '        end',
      '    end',
      'end'
    ]);
  const go = mote
    ? 'set_macro_page(pg[2], pg[1])'
    : "send_command('input /macro book ' .. pg[1] .. '; wait 1.1; input /macro set ' .. pg[2])";
  const out = head.concat([
    `local ss_pet_pages, ss_buff_pages = ${tbl('pet')}, ${tbl('buff')}`,
    `local ss_hub = ${p.hub ? `{ ${p.hubBook}, ${p.hubSet} }` : 'nil'}`,
    `local function ss_go_page(pg) ${go} end`,
    'local ss_hub_tries = 0',
    'local function ss_page_cmd(word)',
    "    if word ~= 'ss_page_hub' then return false end",
    '    if not ss_hub or (pet and pet.isvalid) then return true end',
    "    -- a pet that dies mid-cast doesn't flip your page under your fingers: wait until the cast is done",
    "    if midaction() and ss_hub_tries < 10 then ss_hub_tries = ss_hub_tries + 1; send_command('wait 1; gs c ss_page_hub') return true end",
    '    ss_hub_tries = 0; ss_go_page(ss_hub)',
    '    return true',
    'end',
    'local function ss_on_pet(p, gain)',
    '    if gain and p and ss_pet_pages[p.name] then ss_go_page(ss_pet_pages[p.name])',
    `    elseif not gain and ss_hub then ss_hub_tries = 0; send_command('wait ${p.delay}; gs c ss_page_hub') end`,
    'end',
    'local function ss_on_buff(name, gain) if gain and ss_buff_pages[name] then ss_go_page(ss_buff_pages[name]) end end'
  ]);
  if (mote)
    out.push(
      'local ss_pg_prev = { pet = job_pet_change, buff = job_buff_change, cmd = job_self_command }',
      'function job_pet_change(p, gain, eventArgs)',
      '    if ss_pg_prev.pet then ss_pg_prev.pet(p, gain, eventArgs) end',
      '    ss_on_pet(p, gain)',
      'end',
      'function job_buff_change(name, gain, eventArgs)',
      '    if ss_pg_prev.buff then ss_pg_prev.buff(name, gain, eventArgs) end',
      '    ss_on_buff(name, gain)',
      'end',
      'function job_self_command(cmdParams, eventArgs)',
      "    if ss_page_cmd((cmdParams[1] or ''):lower()) then eventArgs.handled = true return end",
      '    if ss_pg_prev.cmd then ss_pg_prev.cmd(cmdParams, eventArgs) end',
      'end'
    );
  else
    out.push(
      'local ss_pg_prev = { pet = pet_change, buff = buff_change, cmd = self_command }',
      'function pet_change(p, gain)',
      '    if ss_pg_prev.pet then ss_pg_prev.pet(p, gain) end',
      '    ss_on_pet(p, gain)',
      'end',
      'function buff_change(name, gain, ...)',
      '    if ss_pg_prev.buff then ss_pg_prev.buff(name, gain, ...) end',
      '    ss_on_buff(name, gain)',
      'end',
      'function self_command(cmd)',
      "    if ss_page_cmd(((type(cmd) == 'string' and cmd or ''):match('^(%S*)') or ''):lower()) then return end",
      '    if ss_pg_prev.cmd then ss_pg_prev.cmd(cmd) end',
      'end'
    );
  return out;
}
const jugOn = () => !!(S.setup && S.setup.jug && S.setup.jug.on && S.setup.jug.list.length && S.job === 'BST');
const jugCmd = () => (isLac() ? '/lac fwd jug' : '//gs c jug');
// Call Beast and Bestial Loyalty put the chosen jug in Ammo; a command picks which
function jugLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    list = S.setup.jug.list;
  const tbl = list.map(n => `{ ${luaStr(n, "'")}, ${luaStr(jugPet(n) || '', "'")} }`).join(', ');
  const head = [
    `-- Jug pets: ${jugCmd()} switches to the next jug, ${jugCmd()} <jug or pet name> picks one (part of the name is enough).`,
    '-- Call Beast (uses up the jug) and Bestial Loyalty (keeps it) put the chosen jug in Ammo.'
  ];
  const pick = ind => [
    `${ind}local want = arg and arg:lower() or nil`,
    `${ind}local pick = nil`,
    `${ind}for i, j in ipairs(ss_jugs) do`,
    `${ind}    if want and not pick and (j[1]:lower():find(want, 1, true) or j[2]:lower():find(want, 1, true)) then pick = i end`,
    `${ind}end`,
    `${ind}if not want then pick = ss_jug % #ss_jugs + 1 end`,
    `${ind}if pick then ss_jug = pick; say('Jug: ' .. ss_jugs[pick][1] .. (ss_jugs[pick][2] ~= '' and (' (' .. ss_jugs[pick][2] .. ')') or ''))`,
    `${ind}else say('No jug matches ' .. tostring(arg)) end`
  ];
  if (L)
    return head.concat([
      'do',
      `    local ss_jugs = { ${tbl} }`,
      '    local ss_jug = 1',
      '    local function say(m) gFunc.Message(m) end',
      '    local ss_prev_ja, ss_prev_cmd_jug = profile.HandleAbility, profile.HandleCommand',
      '    profile.HandleAbility = function()',
      '        if ss_prev_ja then ss_prev_ja() end',
      '        local act = gData.GetAction()',
      "        if act and (act.Name == 'Call Beast' or act.Name == 'Bestial Loyalty') then gFunc.Equip('Ammo', ss_jugs[ss_jug][1]) end",
      '    end',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'jug' then",
      "            local arg = args[2] and table.concat(args, ' ', 2) or nil",
      ...pick('            '),
      '            return',
      '        end',
      '        if ss_prev_cmd_jug then ss_prev_cmd_jug(args) end',
      '    end',
      'end'
    ]);
  const out = head.concat([
    `local ss_jugs = { ${tbl} }`,
    'ss_jug = 1',
    'local function say(m) add_to_chat(122, m) end',
    'local function ss_jug_command(word, arg)',
    "    if word ~= 'jug' then return false end",
    ...pick('    '),
    '    return true',
    'end',
    "local function ss_jug_ammo(spell) if spell.english == 'Call Beast' or spell.english == 'Bestial Loyalty' then equip({ammo = ss_jugs[ss_jug][1]}) end end"
  ]);
  if (mote)
    out.push(
      'local ss_jug_prev = { cmd = job_self_command, post = job_post_precast }',
      'function job_self_command(cmdParams, eventArgs)',
      "    local arg = cmdParams[2] and table.concat(cmdParams, ' ', 2) or nil",
      "    if ss_jug_command((cmdParams[1] or ''):lower(), arg) then eventArgs.handled = true return end",
      '    if ss_jug_prev.cmd then ss_jug_prev.cmd(cmdParams, eventArgs) end',
      'end',
      'function job_post_precast(spell, action, spellMap, eventArgs)',
      '    if ss_jug_prev.post then ss_jug_prev.post(spell, action, spellMap, eventArgs) end',
      '    ss_jug_ammo(spell)',
      'end'
    );
  else
    out.push(
      'local ss_jug_prev = { cmd = self_command, precast = precast }',
      'function self_command(cmd)',
      "    local word, arg = (type(cmd) == 'string' and cmd or ''):match('^(%S*)%s*(.-)%s*$')",
      "    if ss_jug_command(word:lower(), arg ~= '' and arg or nil) then return end",
      '    if ss_jug_prev.cmd then ss_jug_prev.cmd(cmd) end',
      'end',
      'function precast(spell, action)',
      '    if ss_jug_prev.precast then ss_jug_prev.precast(spell, action) end',
      '    ss_jug_ammo(spell)',
      'end'
    );
  return out;
}
// ---------- tiered spells: cast the best tier you can right now (learned, your level, enough MP, off recast) ----------
const ETUDE_PAIR = {
  Sinewy: 'STR',
  Herculean: 'STR',
  Dextrous: 'DEX',
  Uncanny: 'DEX',
  Vivacious: 'VIT',
  Vital: 'VIT',
  Quick: 'AGI',
  Swift: 'AGI',
  Learned: 'INT',
  Sage: 'INT',
  Spirited: 'MND',
  Logical: 'MND',
  Enchanting: 'CHR',
  Bewitching: 'CHR'
};
const SONG_MERGE = /^(.+) (March|Madrigal|Prelude|Mambo|Elegy|Mazurka)$/;
const TIER_SKIP = /^(Phalanx|Lullaby|Warp|Meteor)$/; // Phalanx II and Warp II go on others, Phalanx and Warp only on you, so they aren't steps of one spell
function tierFam(n, type) {
  let m;
  if ((m = /^(.+): (Ichi|Ni|San)$/.exec(n))) return m[1];
  if (type === 'BardSong') {
    if ((m = /^(\S+) Etude$/.exec(n)) && ETUDE_PAIR[m[1]]) return ETUDE_PAIR[m[1]] + ' Etude';
    if ((m = SONG_MERGE.exec(n))) return m[2];
  }
  if ((m = /^(.+) (II|III|IV|V|VI)$/.exec(n))) return m[1];
  return n;
}
const songBuff = fam => fam.replace(/^.* /, '');
// families this job (and sub) can use, each high tier to low: [{f, list:[names], lv:{name:level}, song}]
function tierFamilies(all) {
  const mj = jobId(S.job),
    sj = S.sub ? jobId(S.sub) : null,
    g = new Map();
  for (const s of META.spells || []) {
    const a = s[3][mj],
      b0 = subSpLv(s, S.sub),
      b = b0 != null && b0 <= subCap(99) ? b0 : null;
    if (a == null && b == null) continue; // a sub job never goes past your sub job cap at 99
    const lv = a != null ? a : b * 2; // sub job spells sort by the main level they'd need
    const usable = mainSpOk(a) || (b != null && b <= subLevel());
    if (!all && !usable) continue;
    const f = tierFam(s[0], s[2]);
    if (TIER_SKIP.test(f)) continue;
    if (!g.has(f)) g.set(f, { f, items: [], song: s[2] === 'BardSong' });
    const e = g.get(f).items.find(i => i[0] === s[0]);
    if (e) e[1] = Math.min(e[1], lv);
    else g.get(f).items.push([s[0], lv]);
  }
  return [...g.values()]
    .filter(x => x.items.length > 1)
    .map(x => ({ f: x.f, song: x.song, list: x.items.sort((p, q) => q[1] - p[1] || az(q[0], p[0])).map(i => i[0]) }))
    .sort((p, q) => az(p.f, q.f));
}
const tiersOn = () => !!(S.setup && S.setup.tiers && S.setup.tiers.on && tierUse().length);
const tierUse = () => {
  const t = (S.setup && S.setup.tiers) || { off: [] };
  return tierFamilies(true).filter(x => !t.off.includes(x.f));
};
const tierKeep = f => Math.max(1, Math.min(3, ((S.setup && S.setup.tiers && S.setup.tiers.keep) || {})[f] || 1));
const tierCmd = () => (isLac() ? '/lac fwd tier' : '//gs c tier');
function tiersLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    fams = tierUse();
  const tbl = fams.map(x => `    [${luaStr(x.f, "'")}] = { ${x.list.map(n => luaStr(n, "'")).join(', ')} },`);
  const keeps = fams.filter(x => x.song && spellTgt(x.list[0]) === '<me>' && tierKeep(x.f) > 1);
  const head = [
    "-- Tiered spells: when the tier you ask for isn't learned, isn't at your level, needs more MP than you have or is on recast,",
    `-- the next tier down is cast instead, on the same target. ${tierCmd()} Cure stal casts the best Cure you can (the last word is the target, no brackets).`
  ].concat(
    keeps.length
      ? [
          '-- Songs: ss_tier_keep is how many tiers of a song you keep on you. With 2, asking for Valor Minuet IV while IV is up',
          '-- sings III instead; once both are up it re-sings whichever has been up longest.'
        ]
      : []
  );
  const core = (ind, ok) => [
    `${ind}local ss_tiers = {`,
    ...tbl.map(x => ind + x),
    `${ind}}`,
    `${ind}local ss_tier_tgt = { ${fams.map(x => `[${luaStr(x.f, "'")}] = '${spellTgt(x.list[0]).replace(/[<>]/g, '')}'`).join(', ')} }   -- target when you don't name one`,
    `${ind}local ss_tier_keep = { ${keeps.map(x => `[${luaStr(x.f, "'")}] = ${tierKeep(x.f)}`).join(', ')} }`,
    `${ind}local ss_tier_of = {}`,
    `${ind}for fam, list in pairs(ss_tiers) do for i, n in ipairs(list) do ss_tier_of[n] = { fam, i } end end`,
    `${ind}local ss_tier_up = {}   -- your songs on you, per family, oldest first`,
    ...ok.map(x => ind + x),
    `${ind}local function ss_tier_active(fam)`,
    `${ind}    local up = ss_tier_up[fam] or {}`,
    `${ind}    local n = ss_buffs(fam:match('(%S+)$'))`,
    `${ind}    while #up > n do table.remove(up, 1) end   -- one wore off: the oldest goes first`,
    `${ind}    ss_tier_up[fam] = up`,
    `${ind}    local on = {} for _, e in ipairs(up) do on[e] = true end`,
    `${ind}    return on, up`,
    `${ind}end`,
    `${ind}-- the tier to cast; from = the tier asked for (only steps down), song = a song going on you`,
    `${ind}local function ss_tier_pick(fam, from, song)`,
    `${ind}    local list, keep = ss_tiers[fam], song and ss_tier_keep[fam] or 1`,
    `${ind}    if keep > 1 then`,
    `${ind}        local on, up = ss_tier_active(fam)`,
    `${ind}        if #up < keep then`,
    `${ind}            for i = from, #list do if not on[list[i]] and ss_tier_ok(list[i]) then return list[i] end end`,
    `${ind}        else`,
    `${ind}            for _, n in ipairs(up) do local t = ss_tier_of[n] if t and t[2] >= from and ss_tier_ok(n) then return n end end`,
    `${ind}        end`,
    `${ind}    end`,
    `${ind}    for i = from, #list do if ss_tier_ok(list[i]) then return list[i] end end`,
    `${ind}    return nil`,
    `${ind}end`,
    `${ind}local function ss_tier_landed(name)`,
    `${ind}    local t = ss_tier_of[name]`,
    `${ind}    if not t or (ss_tier_keep[t[1]] or 1) < 2 then return end`,
    `${ind}    local up = ss_tier_up[t[1]] or {}`,
    `${ind}    for i = #up, 1, -1 do if up[i] == name then table.remove(up, i) end end`,
    `${ind}    up[#up + 1] = name`,
    `${ind}    ss_tier_up[t[1]] = up`,
    `${ind}end`,
    `${ind}local function ss_tier_family(word)`,
    `${ind}    word = (word or ''):lower()`,
    `${ind}    for fam in pairs(ss_tiers) do if fam:lower() == word then return fam end end`,
    `${ind}    for fam in pairs(ss_tiers) do if fam:lower():find(word, 1, true) then return fam end end`,
    `${ind}    for n, t in pairs(ss_tier_of) do if n:lower() == word then return t[1] end end`,
    `${ind}    return nil`,
    `${ind}end`
  ];
  if (L)
    return head.concat([
      'do',
      ...core('    ', [
        'local function ss_buffs(n) return gData.GetBuffCount(n) or 0 end',
        'local function ss_tier_ok(name)',
        '    local r = AshitaCore:GetResourceManager():GetSpellByName(name, 0)',
        '    if not r then return false end',
        '    local mm = AshitaCore:GetMemoryManager()',
        '    local pl = mm:GetPlayer()',
        '    if not pl:HasSpell(r.Index) then return false end',
        '    local ml, sl = r.LevelRequired[pl:GetMainJob() + 1], r.LevelRequired[pl:GetSubJob() + 1]',
        '    if not ((ml and ml > 0 and ml <= pl:GetMainJobLevel()) or (sl and sl > 0 and sl <= pl:GetSubJobLevel())) then return false end',
        '    if mm:GetRecast():GetSpellTimer(r.Index) > 0 then return false end',
        "    if r.ManaCost > gData.GetPlayer().MP and ss_buffs('Manafont') == 0 and ss_buffs('Manawell') == 0 then return false end",
        '    return true',
        'end'
      ]),
      '    local ss_prev_cmd_tier, ss_prev_mid_tier = profile.HandleCommand, profile.HandleMidcast',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'tier' then",
      "            local fam = ss_tier_family(table.concat(args, ' ', 2))",
      '            local tg = nil',
      "            if not fam and #args > 2 then fam = ss_tier_family(table.concat(args, ' ', 2, #args - 1)); tg = args[#args] end",
      "            tg = tg or (fam and ss_tier_tgt[fam]) or 't'",
      "            if not fam then gFunc.Message('No tiered spell called ' .. tostring(args[2])) return end",
      "            local pick = ss_tier_pick(fam, 1, tg:gsub('[<>]', '') == 'me' and ss_buffs('Pianissimo') == 0)",
      "            if not pick then gFunc.Message('No ' .. fam .. ' you can cast right now') return end",
      "            AshitaCore:GetChatManager():QueueCommand(1, '/ma \"' .. pick .. '\" <' .. tg:gsub('[<>]', '') .. '>')",
      '            return',
      '        end',
      '        if ss_prev_cmd_tier then ss_prev_cmd_tier(args) end',
      '    end',
      '    profile.HandleMidcast = function()',
      '        if ss_prev_mid_tier then ss_prev_mid_tier() end',
      '        local act = gData.GetAction()',
      "        if act and act.Type == 'Bard Song' and ss_buffs('Pianissimo') == 0 then ss_tier_landed(act.Name) end",
      '    end',
      'end'
    ]);
  const out = head.concat(
    core('', [
      'local function ss_buffs(n) return (n and buffactive[n]) or 0 end',
      "local ss_res = res or require('resources')",
      'local function ss_tier_ok(name)',
      "    local sp = ss_res.spells:with('en', name)",
      '    if not sp or not windower.ffxi.get_spells()[sp.id] then return false end',
      '    local p = windower.ffxi.get_player()',
      '    local m, s = sp.levels[p.main_job_id], p.sub_job_id and sp.levels[p.sub_job_id]',
      '    local lv_ok = (m and (m <= p.main_job_level or (m > 99 and p.main_job_level >= 99))) or (s and s <= (p.sub_job_level or 0))',
      '    if not lv_ok then return false end',
      '    if (windower.ffxi.get_spell_recasts()[sp.recast_id] or 0) > 0 then return false end',
      "    if (sp.mp_cost or 0) > player.mp and ss_buffs('Manafont') == 0 and ss_buffs('Manawell') == 0 then return false end",
      '    return true',
      'end'
    ]),
    [
      'local ss_tier_sent = nil',
      "local function ss_tier_cast(name, target) ss_tier_sent = name; send_command('@input /ma \"' .. name .. '\" ' .. target) end",
      "-- a tiered spell on its way out: swap in a lower tier when this one can't go; true = cancelled",
      'local function ss_tier_step(spell)',
      '    local t = ss_tier_of[spell.english]',
      '    if not t then return false end',
      '    if ss_tier_sent == spell.english then ss_tier_sent = nil return false end',
      '    if midaction() then cancel_spell() return true end   -- a later line of a step-down macro while you cast: keeps your casting gear on',
      "    local pick = ss_tier_pick(t[1], t[2], spell.type == 'BardSong' and ss_buffs('Pianissimo') == 0)",
      '    if not pick or pick == spell.english then return false end',
      '    cancel_spell()',
      "    add_to_chat(122, spell.english .. (ss_tier_ok(spell.english) and ' is already up: ' or ' can\\'t go now: ') .. pick)",
      "    ss_tier_cast(pick, (spell.target and spell.target.raw) or '<t>')",
      '    return true',
      'end',
      'local function ss_tier_command(word, arg)',
      "    if word ~= 'tier' then return false end",
      "    local name, tg = (arg or ''):match('^(.-)%s+(%S+)$')",
      "    if not name or name == '' or not tg:match('^<?%a+>?$') or ss_tier_family(arg) then name, tg = arg, nil end",
      '    local fam = ss_tier_family(name)',
      "    if not fam then add_to_chat(122, 'No tiered spell called ' .. tostring(name)) return true end",
      "    tg = (tg or ss_tier_tgt[fam] or 't'):gsub('[<>]', '')",
      "    local pick = ss_tier_pick(fam, 1, tg == 'me' and ss_buffs('Pianissimo') == 0)",
      "    if not pick then add_to_chat(122, 'No ' .. fam .. ' you can cast right now') return true end",
      "    ss_tier_cast(pick, '<' .. tg .. '>')",
      '    return true',
      'end',
      "local function ss_tier_after(spell) if spell.type == 'BardSong' and not spell.interrupted and spell.target and spell.target.type == 'SELF' then ss_tier_landed(spell.english) end end"
    ]
  );
  if (mote)
    out.push(
      'local ss_tier_prev = { pre = job_pretarget, filt = job_filtered_action, after = job_aftercast, cmd = job_self_command }',
      'function job_pretarget(spell, action, spellMap, eventArgs)',
      '    if ss_tier_step(spell) then eventArgs.cancel = true return end',
      '    if ss_tier_prev.pre then ss_tier_prev.pre(spell, action, spellMap, eventArgs) end',
      'end',
      "function job_filtered_action(spell, eventArgs)   -- a tier you haven't learned yet comes here",
      '    if ss_tier_step(spell) then eventArgs.cancel = true return end',
      '    if ss_tier_prev.filt then ss_tier_prev.filt(spell, eventArgs) end',
      'end',
      'function job_aftercast(spell, action, spellMap, eventArgs)',
      '    if ss_tier_prev.after then ss_tier_prev.after(spell, action, spellMap, eventArgs) end',
      '    ss_tier_after(spell)',
      'end',
      'function job_self_command(cmdParams, eventArgs)',
      "    if ss_tier_command((cmdParams[1] or ''):lower(), cmdParams[2] and table.concat(cmdParams, ' ', 2) or nil) then eventArgs.handled = true return end",
      '    if ss_tier_prev.cmd then ss_tier_prev.cmd(cmdParams, eventArgs) end',
      'end'
    );
  else
    out.push(
      'local ss_tier_prev = { pre = pretarget, filt = filtered_action, after = aftercast, cmd = self_command }',
      'function pretarget(spell, action)',
      '    if ss_tier_step(spell) then return end',
      '    if ss_tier_prev.pre then ss_tier_prev.pre(spell, action) end',
      'end',
      "function filtered_action(spell)   -- a tier you haven't learned yet comes here",
      '    if ss_tier_step(spell) then return end',
      '    if ss_tier_prev.filt then ss_tier_prev.filt(spell) end',
      'end',
      'function aftercast(spell, action)',
      '    if ss_tier_prev.after then ss_tier_prev.after(spell, action) end',
      '    ss_tier_after(spell)',
      'end',
      'function self_command(cmd)',
      "    local word, arg = (type(cmd) == 'string' and cmd or ''):match('^(%S*)%s*(.-)%s*$')",
      "    if ss_tier_command(word:lower(), arg ~= '' and arg or nil) then return end",
      '    if ss_tier_prev.cmd then ss_tier_prev.cmd(cmd) end',
      'end'
    );
  return out;
}
const wsetCmd = () => (isLac() ? '/lac fwd weapons' : '//gs c weapons');
const siphOn = () => !!(S.setup && S.setup.siph && S.setup.siph.on && S.job === 'SMN');
const setupActive = () =>
  !!(
    S.setup &&
    (S.setup.macro.on ||
      S.setup.lock.on ||
      !!holActive() ||
      S.setup.weap.on ||
      wsetsOn() ||
      jugOn() ||
      convOn() ||
      thOn() ||
      sharedUseOn() ||
      pagesOn() ||
      siphOn() ||
      rollOn() ||
      ulsOn() ||
      tiersOn() ||
      deckOn())
  );
// read macro pages and lockstyle from an existing file so the Setup tab starts with what you already use
function detectSetup(text) {
  const s = normSetup(null);
  const body = (/function\s+select_default_macro_book\s*\([^)]*\)([\s\S]*?)\n\s*end\s*\n/.exec(text) || [])[1] || '';
  const re =
    /(?:(?:else)?if\s+player\.sub_job\s*==\s*['"](\w+)['"]\s*then\s*)?set_macro_page\(\s*(\d+)\s*,\s*(\d+)\s*\)/g;
  let m;
  while ((m = re.exec(body))) {
    if (m[1] && JOBS.includes(m[1])) s.macro.subs.push({ sub: m[1], set: +m[2], book: +m[3] });
    else {
      s.macro.set = clampInt(m[2], 1, 10, 1);
      s.macro.book = clampInt(m[3], 1, 40, 1);
    }
    s.macro.found = true;
  }
  const lb = /\/macro\s+book\s+(\d+)/.exec(text),
    ls = /\/macro\s+set\s+(\d+)/.exec(text);
  if (!s.macro.found && lb) {
    s.macro.book = clampInt(lb[1], 1, 40, 1);
    if (ls) s.macro.set = clampInt(ls[1], 1, 10, 1);
    s.macro.found = true;
  }
  const lk = /\/lockstyleset\s+(\d+)/.exec(text);
  if (lk) {
    s.lock.set = clampInt(lk[1], 1, 200, 1);
    s.lock.found = true;
  }
  return s;
}
// ---------- Summoner: Elemental Siphon helper ----------
// Picks the spirit whose element gets the biggest day/weather bonus (LandSandBoat: weather +10% single / +25% double,
// day +10%, the same as penalties for the element that beats it; SCH storms count as weather), then:
// release the avatar → summon that spirit → Elemental Siphon in the chosen set → release the spirit → summon the avatar again.
function siphSetExpr(fmt) {
  const k = S.setup.siph.set;
  const st = k && S.sets.get(k);
  if (!st) return null;
  return fmt === 'lac' ? luaStr(ruleSetName(st), "'") : pathExpr(st.path);
}
function siphLua(fmt) {
  const sp = S.setup.siph,
    setE = siphSetExpr(fmt),
    back = sp.resummon;
  const head = [
    '-- Elemental Siphon helper: use Elemental Siphon (or ' +
      (fmt === 'lac' ? '/lac fwd siphon' : '//gs c siphon') +
      ') and this swaps in the best spirit for the day and weather,',
    '-- siphons in your Summoning skill set, releases the spirit' + (back ? ' and calls your avatar back.' : '.')
  ];
  if (fmt === 'lac')
    return head.concat([
      'do',
      "    local ss_weak = { Fire = 'Water', Ice = 'Fire', Wind = 'Ice', Earth = 'Wind', Thunder = 'Earth', Water = 'Thunder', Light = 'Dark', Dark = 'Light' }",
      "    local ss_spirit = { Fire = 'Fire Spirit', Ice = 'Ice Spirit', Wind = 'Air Spirit', Earth = 'Earth Spirit', Thunder = 'Thunder Spirit', Water = 'Water Spirit', Light = 'Light Spirit', Dark = 'Dark Spirit' }",
      '    local ss_is_spirit = {}; for _, v in pairs(ss_spirit) do ss_is_spirit[v] = true end',
      "    -- a Scholar storm on you counts as your weather; LuAshitacast only reports the zone's",
      "    ss_wx = ss_wx or function(env) local st = {Firestorm='Fire', Hailstorm='Ice', Windstorm='Wind', Sandstorm='Earth', Thunderstorm='Thunder', Rainstorm='Water', Aurorastorm='Light', Voidstorm='Dark'} for n, el in pairs(st) do if gData.GetBuffCount(n) > 0 or gData.GetBuffCount(n .. ' II') > 0 then return el end end return env.WeatherElement end",
      '    local ss_sp = { step = nil, prev = nil, spirit = nil, t = 0, wait = 0 }',
      "    local function ss_say(m) print('[Swapsmith] Elemental Siphon: ' .. m) end",
      '    local function ss_cmd(c) AshitaCore:GetChatManager():QueueCommand(1, c) end',
      '    local function ss_best()',
      '        local env = gData.GetEnvironment()',
      '        local we, de = ss_wx(env), env.DayElement',
      "        local wb = (env.Weather or ''):find('x2') and 0.25 or 0.1",
      '        local best, bs = nil, -9',
      "        for _, e in ipairs({ 'Fire', 'Ice', 'Wind', 'Earth', 'Thunder', 'Water', 'Light', 'Dark' }) do",
      '            local s = 0',
      '            if we == e then s = s + wb elseif we == ss_weak[e] then s = s - wb end',
      '            if de == e then s = s + 0.1 elseif de == ss_weak[e] then s = s - 0.1 end',
      '            if s > bs or (s == bs and e == we) then best, bs = e, s end',
      '        end',
      '        return ss_spirit[best], bs',
      '    end',
      '    local function ss_go(step, cmd, wait) ss_sp.step, ss_sp.t, ss_sp.wait = step, os.clock(), wait or 0; if cmd then ss_cmd(cmd) end end',
      '    local function ss_start()',
      "        if ss_sp.step then ss_say('already running') return end",
      '        local sp, bonus = ss_best()',
      '        local pet = gData.GetPet()',
      '        ss_sp.spirit = sp; ss_sp.prev = ' +
        (back ? '(pet ~= nil and pet.Name ~= sp) and pet.Name or nil' : 'nil'),
      "        ss_say(sp .. string.format(' (day/weather %+d%%)', math.floor(bonus * 100 + 0.5)))",
      "        if pet ~= nil and pet.Name == sp then ss_go('siphon', '/ja \"Elemental Siphon\" <me>', 3)",
      "        elseif pet ~= nil then ss_go('release1', '/pet \"Release\" <me>')",
      "        else ss_go('summon', '/ma \"' .. sp .. '\" <me>') end",
      '    end',
      "    ashita.events.unregister('d3d_present', 'swapsmith_siphon')",
      "    ashita.events.register('d3d_present', 'swapsmith_siphon', function()",
      '        if not ss_sp.step then return end',
      '        local now = os.clock()',
      '        if now - ss_sp.t < 0.5 + ss_sp.wait then return end',
      '        local pet = gData.GetPet()',
      "        if now - ss_sp.t > 25 then ss_say('stopped: ' .. ss_sp.step .. ' took too long'); ss_sp.step = nil; return end",
      "        if ss_sp.step == 'release1' and pet == nil then ss_go('summon', '/ma \"' .. ss_sp.spirit .. '\" <me>', 1)",
      "        elseif ss_sp.step == 'summon' and pet ~= nil and pet.Name == ss_sp.spirit then ss_go('siphon', '/ja \"Elemental Siphon\" <me>', 1.5)",
      "        elseif ss_sp.step == 'siphon' then ss_go('release2', '/pet \"Release\" <me>', 2)",
      "        elseif ss_sp.step == 'release2' and pet == nil then",
      "            if ss_sp.prev then ss_go('resummon', '/ma \"' .. ss_sp.prev .. '\" <me>', 1) else ss_sp.step = nil; ss_say('done') end",
      "        elseif ss_sp.step == 'resummon' and pet ~= nil and pet.Name == ss_sp.prev then ss_sp.step = nil; ss_say('done') end",
      '    end)',
      '    local ss_prev_ab, ss_prev_cmd, ss_prev_unload = profile.HandleAbility, profile.HandleCommand, profile.OnUnload',
      '    profile.HandleAbility = function()',
      '        local action = gData.GetAction()',
      "        if action ~= nil and action.Name == 'Elemental Siphon' then",
      '            local pet = gData.GetPet()',
      '            if not ss_sp.step and (pet == nil or pet.Name ~= ss_best()) then gFunc.CancelAction(); ss_start(); return end',
      '            if ss_prev_ab then ss_prev_ab() end',
      setE
        ? `            local s = (profile.Sets and profile.Sets[${setE}]) or (sets and sets[${setE}]); if s then gFunc.EquipSet(s) end`
        : '            -- no set chosen: your normal ability gear is used',
      '            return',
      '        end',
      '        if ss_prev_ab then ss_prev_ab() end',
      '    end',
      "    profile.HandleCommand = function(args) if args and args[1] == 'siphon' then ss_start() return end if ss_prev_cmd then ss_prev_cmd(args) end end",
      "    profile.OnUnload = function() ashita.events.unregister('d3d_present', 'swapsmith_siphon') if ss_prev_unload then ss_prev_unload() end end",
      'end'
    ]);
  const mote = S.format === 'mote';
  const out = head.concat([
    "local ss_weak = { Fire = 'Water', Ice = 'Fire', Wind = 'Ice', Earth = 'Wind', Lightning = 'Earth', Water = 'Lightning', Light = 'Dark', Dark = 'Light' }",
    "local ss_spirit = { Fire = 'Fire Spirit', Ice = 'Ice Spirit', Wind = 'Air Spirit', Earth = 'Earth Spirit', Lightning = 'Thunder Spirit', Water = 'Water Spirit', Light = 'Light Spirit', Dark = 'Dark Spirit' }",
    'local ss_sp = { step = nil, prev = nil, spirit = nil, t = 0 }',
    "local function ss_say(m) add_to_chat(122, '[Swapsmith] Elemental Siphon: ' .. m) end",
    "local function ss_cmd(c, w) send_command('wait ' .. (w or 1.5) .. '; input ' .. c) end",
    '-- the spirit with the best day/weather bonus; storms (SCH) are already folded into world.weather_element',
    'local function ss_best()',
    '    local we, de = world.weather_element, world.day_element',
    '    local wb = (world.weather_intensity or 1) >= 2 and 0.25 or 0.1',
    '    local best, bs = nil, -9',
    "    for _, e in ipairs({ 'Fire', 'Ice', 'Wind', 'Earth', 'Lightning', 'Water', 'Light', 'Dark' }) do",
    '        local s = 0',
    '        if we == e then s = s + wb elseif we == ss_weak[e] then s = s - wb end',
    '        if de == e then s = s + 0.1 elseif de == ss_weak[e] then s = s - 0.1 end',
    '        if s > bs or (s == bs and e == we) then best, bs = e, s end',
    '    end',
    '    return ss_spirit[best], bs',
    'end',
    'local function ss_stop(m) ss_sp.step = nil; if m then ss_say(m) end end',
    'local function ss_go(step, cmd, w) ss_sp.step, ss_sp.t = step, os.clock(); if cmd then ss_cmd(cmd, w) end end',
    'local function ss_start()',
    "    if ss_sp.step then ss_say('already running') return end",
    '    local r = windower.ffxi.get_ability_recasts()[175]',
    "    if r and r > 0 then ss_say(string.format('not ready for %d:%02d', math.floor(r / 60), math.floor(r % 60))) return end",
    '    local sp, bonus = ss_best()',
    '    ss_sp.spirit = sp',
    '    ss_sp.prev = ' + (back ? '(pet.isvalid and pet.name ~= sp) and pet.name or nil' : 'nil'),
    "    ss_say(sp .. string.format(' (day/weather %+d%%)', math.floor(bonus * 100 + 0.5)))",
    "    if pet.isvalid and pet.name == sp then ss_go('siphon', '/ja \"Elemental Siphon\" <me>', 0.5)",
    "    elseif pet.isvalid then ss_go('release1', '/pet \"Release\" <me>', 0.2)",
    "    else ss_go('summon', '/ma \"' .. sp .. '\" <me>', 0.2) end",
    'end',
    '-- each step waits for the game to confirm the last one (pet gone, spirit out, ability used)',
    'local function ss_pet_event(p, gain)',
    '    if not ss_sp.step then return end',
    '    ss_sp.t = os.clock()',
    "    if ss_sp.step == 'release1' and not gain then ss_go('summon', '/ma \"' .. ss_sp.spirit .. '\" <me>')",
    "    elseif ss_sp.step == 'summon' and gain and p.name == ss_sp.spirit then ss_go('siphon', '/ja \"Elemental Siphon\" <me>', 2)",
    "    elseif ss_sp.step == 'release2' and not gain then",
    "        if ss_sp.prev then ss_go('resummon', '/ma \"' .. ss_sp.prev .. '\" <me>') else ss_stop('done') end",
    "    elseif ss_sp.step == 'resummon' and gain then ss_stop('done') end",
    'end',
    'local function ss_after(spell)',
    '    if not ss_sp.step then return end',
    "    if ss_sp.step == 'summon' and spell.english == ss_sp.spirit and spell.interrupted then ss_stop('the spirit wasn’t summoned (interrupted or not enough MP)')",
    "    elseif ss_sp.step == 'siphon' and spell.english == 'Elemental Siphon' then ss_go('release2', '/pet \"Release\" <me>', 1.5)",
    "    elseif ss_sp.step == 'resummon' and spell.english == ss_sp.prev and spell.interrupted then ss_stop(ss_sp.prev .. ' wasn’t summoned back') end",
    'end',
    '-- true when this Elemental Siphon should be cancelled and the helper run instead',
    'local function ss_take_over(spell)',
    "    if spell.english ~= 'Elemental Siphon' or ss_sp.step then return false end",
    '    if pet.isvalid and pet.name == ss_best() then return false end',
    '    ss_start()',
    '    return true',
    'end',
    "windower.raw_register_event('prerender', function()",
    "    if ss_sp.step and os.clock() - ss_sp.t > 25 then ss_stop('stopped: ' .. ss_sp.step .. ' took too long') end",
    'end)'
  ]);
  const eq = setE ? `        equip(${setE})` : null;
  if (mote)
    out.push(
      'local ss_sp_prev = { precast = job_precast, post_precast = job_post_precast, aftercast = job_aftercast, pet_change = job_pet_change, cmd = job_self_command }',
      'function job_precast(spell, action, spellMap, eventArgs)',
      '    if ss_take_over(spell) then eventArgs.cancel = true return end',
      '    if ss_sp_prev.precast then ss_sp_prev.precast(spell, action, spellMap, eventArgs) end',
      'end',
      'function job_post_precast(spell, action, spellMap, eventArgs)',
      '    if ss_sp_prev.post_precast then ss_sp_prev.post_precast(spell, action, spellMap, eventArgs) end',
      ...(eq ? ["    if spell.english == 'Elemental Siphon' then", eq, '    end'] : []),
      'end',
      'function job_aftercast(spell, action, spellMap, eventArgs)',
      '    ss_after(spell)',
      '    if ss_sp_prev.aftercast then ss_sp_prev.aftercast(spell, action, spellMap, eventArgs) end',
      'end',
      'function job_pet_change(p, gain, eventArgs)',
      '    ss_pet_event(p, gain)',
      '    if ss_sp_prev.pet_change then ss_sp_prev.pet_change(p, gain, eventArgs) end',
      'end',
      'function job_self_command(cmdParams, eventArgs)',
      "    if cmdParams[1] == 'siphon' then ss_start(); eventArgs.handled = true return end",
      '    if ss_sp_prev.cmd then ss_sp_prev.cmd(cmdParams, eventArgs) end',
      'end'
    );
  else
    out.push(
      'local ss_sp_prev = { precast = precast, aftercast = aftercast, pet_change = pet_change, cmd = self_command }',
      'function precast(spell, action)',
      '    if ss_take_over(spell) then cancel_spell() return end',
      '    if ss_sp_prev.precast then ss_sp_prev.precast(spell, action) end',
      ...(eq ? ["    if spell.english == 'Elemental Siphon' then", eq, '    end'] : []),
      'end',
      'function aftercast(spell, action)',
      '    ss_after(spell)',
      '    if ss_sp_prev.aftercast then ss_sp_prev.aftercast(spell, action) end',
      'end',
      'function pet_change(p, gain)',
      '    ss_pet_event(p, gain)',
      '    if ss_sp_prev.pet_change then ss_sp_prev.pet_change(p, gain) end',
      'end',
      'function self_command(cmd)',
      "    if cmd == 'siphon' then ss_start() return end",
      '    if ss_sp_prev.cmd then ss_sp_prev.cmd(cmd) end',
      'end'
    );
  return out;
}
// ---------- Corsair: say each roll's number, effect, lucky/unlucky and Double-Up bust chance ----------
// roll values from LandSandBoat scripts/globals/job_utils/corsair.lua (base values, before Phantom Roll+ gear and job bonuses)
const rollOn = () => !!(S.setup && S.setup.roll && S.setup.roll.on && (S.job === 'COR' || S.sub === 'COR') && !isLac());
function rollLua() {
  const r = S.setup.roll,
    rolls = META.rolls || [];
  const say = r.where === 'party' ? "send_command('input /p ' .. m)" : 'add_to_chat(207, m)';
  return [
    '-- Phantom Roll report: after each roll and Double-Up, ' +
      (r.where === 'party' ? 'tells your party' : 'shows in your chat log') +
      ' the number, its effect, the lucky and unlucky numbers and the chance Double-Up busts',
    'local ss_rolls = {',
    ...rolls.map(
      ([n, id, l, u, stat, unit, p, bust], i) =>
        `    [${id}] = { n = ${luaStr(n, "'")}, l = ${l}, u = ${u}, s = ${luaStr(stat, "'")}, pct = '${unit}', p = { ${p.join(', ')} }, b = ${bust} }${i < rolls.length - 1 ? ',' : ''}`
    ),
    '}',
    'local ss_roll_last = nil',
    'local function ss_roll_say(m) ' + say + ' end',
    "windower.raw_register_event('action', function(act)",
    '    if not act or act.category ~= 6 then return end',
    '    local me = windower.ffxi.get_player(); if not me or act.actor_id ~= me.id then return end',
    '    local r = ss_rolls[act.param]',
    '    if r then ss_roll_last = r',
    '    elseif act.param == 123 and ss_roll_last then r = ss_roll_last   -- Double-Up',
    '    else return end',
    '    local a = act.targets and act.targets[1] and act.targets[1].actions and act.targets[1].actions[1]',
    '    if not a then return end',
    '    local n = a.param or 0',
    "    if n >= 12 or a.message == 426 then ss_roll_say(r.n .. ': BUST! (" +
      "'" +
      " .. r.s .. ' -' .. r.b .. r.pct .. ')') ss_roll_last = nil return end",
    "    local tag = n == 11 and ' XI!' or n == r.l and ' LUCKY' or n == r.u and ' unlucky' or ''",
    '    local bust = n >= 6 and math.floor((n - 5) / 6 * 100 + 0.5) or 0',
    "    local tail = n == 11 and '' or (' | Double-Up busts ' .. bust .. '%')",
    "    ss_roll_say(r.n .. ' ' .. n .. tag .. ': ' .. r.s .. (r.p[n] < 0 and ' ' or ' +') .. r.p[n] .. r.pct .. ' | lucky ' .. r.l .. ', unlucky ' .. r.u .. tail)",
    'end)'
  ];
}
// ---------- Ranger: Unlimited Shot ammo ----------
// Unlimited Shot spares the next shot's ammo, so that's when to fire the special (often Rare/Ex) arrow, bolt or bullet.
// The ammo follows the ranged weapon you hold: bows take arrows, crossbows bolts, guns bullets.
const ulsOn = () => !!(S.setup && S.setup.uls && S.setup.uls.on && S.job === 'RNG');
const ulsNames = () => {
  const u = (S.setup && S.setup.uls) || {};
  return ulsOn() ? [u.arrow, u.bolt, u.bullet].filter(Boolean).map(x => x.toLowerCase()) : [];
};
function ulsCandidates(kind) {
  const prof = profileFor(['midcast', 'RA'], S.job);
  return DB.items
    .filter(
      it =>
        (it.s >> SLOT.ammo.b) & 1 &&
        it.st.delay &&
        (it.j >> jobId(S.job)) & 1 &&
        (kind === 'arrow' ? it.sk === 25 : it.sk === 26 && (it.sub || 0) === (kind === 'bullet' ? 1 : 0))
    )
    .map(it => [it, scoreItem(it, prof, 'ammo')])
    .sort(
      (a, b) => b[0].l - a[0].l || b[0].rare + b[0].ex - (a[0].rare + a[0].ex) || b[1] - a[1] || az(a[0].n, b[0].n)
    );
}
function ulsLua(fmt) {
  const u = S.setup.uls,
    L = fmt === 'lac';
  const guns = DB.items
    .filter(it => it.sk === 26 && it.sub === 1 && (it.s >> SLOT.range.b) & 1 && (it.j >> jobId('RNG')) & 1)
    .map(it => it.n);
  const q = x => luaStr(x || '', "'");
  const head = [
    '-- Unlimited Shot: the next shot keeps its ammo, so fire the special ammo for your ranged weapon (arrow / bolt / bullet)',
    `local ss_uls = { arrow = ${q(u.arrow)}, bolt = ${q(u.bolt)}, bullet = ${q(u.bullet)} }`,
    'local ss_guns = {}; for _, n in ipairs({ ' +
      guns.map(n => luaStr(n, "'")).join(', ') +
      ' }) do ss_guns[n] = true end'
  ];
  if (L)
    return head
      .map(l => l)
      .concat([
        'do',
        '    local function ss_uls_ammo()',
        "        if gData.GetBuffCount('Unlimited Shot') == 0 then return nil end",
        '        local e = gData.GetEquipment(); local r = e and e.Range',
        '        if not r or not r.Resource then return nil end',
        '        local sk = r.Resource.Skill',
        "        local kind = sk == 25 and 'arrow' or (sk == 26 and (ss_guns[r.Name] and 'bullet' or 'bolt')) or nil",
        "        local n = kind and ss_uls[kind] or ''",
        "        return n ~= '' and n or nil",
        '    end',
        '    local ss_prev_shot, ss_prev_ws = profile.HandleMidshot, profile.HandleWeaponskill',
        "    profile.HandleMidshot = function() if ss_prev_shot then ss_prev_shot() end local a = ss_uls_ammo(); if a then gFunc.Equip('Ammo', a) end end",
        "    profile.HandleWeaponskill = function() if ss_prev_ws then ss_prev_ws() end local act = gData.GetAction(); if act and (act.Skill == 'Archery' or act.Skill == 'Marksmanship') then local a = ss_uls_ammo(); if a then gFunc.Equip('Ammo', a) end end end",
        'end'
      ]);
  const mote = S.format === 'mote';
  const out = head.concat([
    'local function ss_uls_ammo()',
    "    if not buffactive['Unlimited Shot'] then return nil end",
    '    local rn = player.equipment.range',
    "    if not rn or rn == 'empty' or rn == '' then return nil end",
    "    local it = res.items:with('en', rn); if not it then return nil end",
    "    local kind = it.skill == 25 and 'arrow' or (it.skill == 26 and (ss_guns[rn] and 'bullet' or 'bolt')) or nil",
    "    local n = kind and ss_uls[kind] or ''",
    "    return n ~= '' and n or nil",
    'end',
    "local function ss_uls_ws(spell) return spell.type == 'WeaponSkill' and (spell.skill == 'Archery' or spell.skill == 'Marksmanship') end"
  ]);
  if (mote)
    out.push(
      'local ss_uls_prev = { post_midcast = job_post_midcast, post_precast = job_post_precast }',
      'function job_post_midcast(spell, action, spellMap, eventArgs)',
      '    if ss_uls_prev.post_midcast then ss_uls_prev.post_midcast(spell, action, spellMap, eventArgs) end',
      "    if spell.action_type == 'Ranged Attack' then local a = ss_uls_ammo(); if a then equip({ammo = a}) end end",
      'end',
      'function job_post_precast(spell, action, spellMap, eventArgs)',
      '    if ss_uls_prev.post_precast then ss_uls_prev.post_precast(spell, action, spellMap, eventArgs) end',
      '    if ss_uls_ws(spell) then local a = ss_uls_ammo(); if a then equip({ammo = a}) end end',
      'end'
    );
  else
    out.push(
      'local ss_uls_prev = { midcast = midcast, precast = precast }',
      'function midcast(spell, action)',
      '    if ss_uls_prev.midcast then ss_uls_prev.midcast(spell, action) end',
      "    if spell.action_type == 'Ranged Attack' then local a = ss_uls_ammo(); if a then equip({ammo = a}) end end",
      'end',
      'function precast(spell, action)',
      '    if ss_uls_prev.precast then ss_uls_prev.precast(spell, action) end',
      '    if ss_uls_ws(spell) then local a = ss_uls_ammo(); if a then equip({ammo = a}) end end',
      'end'
    );
  return out;
}
// ---------- Treasure Hunter: tag each mob with your TH gear (Dynamis and other farming) ----------
// On LandSandBoat a mob keeps the highest TH of any direct action on it (a melee hit, a spell, an ability), up to
// TH8 if you're THF main and TH4 otherwise; THF main's first-swing hits can also raise it, up to TH12.
const thSetKey = () => S.order.find(k => S.sets.get(k).path.length === 1 && S.sets.get(k).path[0] === 'TreasureHunter');
const thOn = () => !!(S.setup && S.setup.th && S.setup.th.on && thSetKey());
const thCmd = () => (isLac() ? '/lac fwd th' : '//gs c th');
// your TH in the Treasure Hunter set: gear, plus the THF trait (main or sub), and the server's cap for your job
function thTotal() {
  const k = thSetKey(),
    out = { gear: 0, trait: 0, cap: S.job === 'THF' ? 8 : 4 };
  if (k) {
    const g = resolveGear(S.sets.get(k));
    for (const sl of SLOTS) {
      const it = g[sl.k] && g[sl.k].name && findItem(g[sl.k].name);
      if (it && it.l <= S.level) out.gear += effStats(it, profileFor(['TreasureHunter'], S.job), sl.k).th || 0;
    }
  }
  const lv = S.job === 'THF' ? S.level : S.sub === 'THF' ? subLevel() : 0;
  out.trait = lv >= 90 && S.job === 'THF' ? 3 : lv >= 45 ? 2 : lv >= 15 ? 1 : 0;
  out.total = Math.min(out.cap, out.gear + out.trait);
  return out;
}
function thLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    st = S.sets.get(thSetKey()),
    start = S.setup.th.mode === 'full' ? 'Full time' : 'Tag';
  const head = [
    `-- Treasure Hunter: ${thCmd()} switches Off, Tag and Full time; ${thCmd()} off|tag|full picks one. Starts on ${start}.`,
    "-- Tag: your Treasure Hunter set goes on for each mob you haven't hit yet (fighting it, or a spell, ability or shot",
    '-- at it), then your normal gear comes back. Full time: it stays on while you fight and act on mobs.',
    '-- A mob keeps the highest Treasure Hunter that touched it, so one tag is enough. Mobs that die or zone away are forgotten.'
  ];
  if (L)
    return head.concat([
      'do',
      `    local mode = ${luaStr(start, "'")}`,
      '    local tagged = {}',
      `    local function thset() return (profile.Sets and profile.Sets[${luaStr(ruleSetName(st), "'")}]) or (sets and sets[${luaStr(ruleSetName(st), "'")}]) end`,
      "    local function want(t) if mode == 'Off' or t == nil or t.Type ~= 'Monster' or t.Id == nil then return false end return mode == 'Full time' or tagged[t.Id] == nil end",
      '    local function wear(t) if want(t) then local s = thset(); if s then gFunc.EquipSet(s) end end end',
      '    local prev = { default = profile.HandleDefault, ja = profile.HandleAbility, ws = profile.HandleWeaponskill, mid = profile.HandleMidcast, shot = profile.HandleMidshot, cmd = profile.HandleCommand, unload = profile.OnUnload }',
      '    profile.HandleDefault = function(...)',
      '        if prev.default then prev.default(...) end',
      "        local p = gData.GetPlayer(); if p and p.Status == 'Engaged' then wear(gData.GetTarget()) end",
      '    end',
      '    profile.HandleAbility = function() if prev.ja then prev.ja() end wear(gData.GetActionTarget()) end',
      '    profile.HandleWeaponskill = function() if prev.ws then prev.ws() end wear(gData.GetActionTarget()) end',
      '    profile.HandleMidcast = function() if prev.mid then prev.mid() end wear(gData.GetActionTarget()) end',
      '    profile.HandleMidshot = function() if prev.shot then prev.shot() end wear(gData.GetActionTarget()) end',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'th' then",
      "            local a = args[2] and args[2]:lower() or ''",
      "            if a == 'off' then mode = 'Off' elseif a == 'tag' then mode = 'Tag' elseif a:sub(1, 4) == 'full' then mode = 'Full time'",
      "            else mode = (mode == 'Off' and 'Tag') or (mode == 'Tag' and 'Full time') or 'Off' end",
      "            gFunc.Message('Treasure Hunter: ' .. mode)",
      '            return',
      '        end',
      '        if prev.cmd then prev.cmd(args) end',
      '    end',
      '    -- what you act on gets tagged; a mob that dies, or zoning, clears it; 3 minutes with no action on it forgets it too',
      "    ashita.events.unregister('packet_in', 'swapsmith_th')",
      "    ashita.events.register('packet_in', 'swapsmith_th', function(e)",
      '        if e.id == 0x28 then',
      "            local actor = struct.unpack('L', e.data, 0x05 + 1)",
      '            local cat = ashita.bits.unpack_be(e.data_raw, 10, 2, 4)',
      '            local target = ashita.bits.unpack_be(e.data_raw, 18, 6, 32)',
      '            local me = AshitaCore:GetMemoryManager():GetParty():GetMemberServerId(0)',
      '            local now = os.time()',
      '            if actor == me and (cat == 1 or cat == 2 or cat == 3 or cat == 4 or cat == 6 or cat == 14 or cat == 15) then tagged[target] = now',
      '            elseif tagged[actor] then tagged[actor] = now',
      '            elseif tagged[target] then tagged[target] = now end',
      '            for id, t in pairs(tagged) do if now - t > 180 then tagged[id] = nil end end',
      '        elseif e.id == 0x29 then',
      "            local id = struct.unpack('L', e.data, 0x08 + 1)",
      "            local msg = struct.unpack('H', e.data, 0x18 + 1) % 32768",
      '            if msg == 6 or msg == 20 then tagged[id] = nil end',
      '        elseif e.id == 0x0A then',
      '            tagged = {}',
      '        end',
      '    end)',
      "    profile.OnUnload = function() ashita.events.unregister('packet_in', 'swapsmith_th') if prev.unload then prev.unload() end end",
      'end'
    ]);
  const out = head.concat([
    `ss_th_mode = ${luaStr(start, "'")}`,
    'ss_th_tagged = {}',
    `local function ss_th_set() return ${pathExpr(st.path)} end`,
    'local function ss_th_want(t)',
    "    if ss_th_mode == 'Off' or not t or t.type ~= 'MONSTER' or not t.id then return false end",
    "    return ss_th_mode == 'Full time' or not ss_th_tagged[t.id]",
    'end',
    `local function ss_th_refresh() ${mote ? "send_command('gs c update')" : 'status_change(player.status, player.status)'} end`,
    'local function ss_th_command(arg)',
    "    arg = (arg or ''):lower()",
    "    if arg == 'off' then ss_th_mode = 'Off' elseif arg == 'tag' then ss_th_mode = 'Tag' elseif arg:sub(1, 4) == 'full' then ss_th_mode = 'Full time'",
    "    else ss_th_mode = (ss_th_mode == 'Off' and 'Tag') or (ss_th_mode == 'Tag' and 'Full time') or 'Off' end",
    "    add_to_chat(122, 'Treasure Hunter: ' .. ss_th_mode)",
    '    ss_th_refresh()',
    'end',
    '-- what you act on gets tagged; a mob that dies, or zoning, clears it; 3 minutes with no action on it forgets it too',
    "windower.raw_register_event('action', function(act)",
    '    local now = os.time()',
    '    local c = act.category',
    '    if act.actor_id == player.id and (c == 1 or c == 2 or c == 3 or c == 4 or c == 6 or c == 14 or c == 15) then',
    '        local fresh = false',
    '        for _, t in ipairs(act.targets or {}) do',
    '            if not ss_th_tagged[t.id] then fresh = true end',
    '            ss_th_tagged[t.id] = now',
    '        end',
    "        if fresh and ss_th_mode == 'Tag' and player.status == 'Engaged' then ss_th_refresh() end",
    '    elseif ss_th_tagged[act.actor_id] then ss_th_tagged[act.actor_id] = now',
    '    else',
    '        for _, t in ipairs(act.targets or {}) do if ss_th_tagged[t.id] then ss_th_tagged[t.id] = now end end',
    '    end',
    '    for id, t in pairs(ss_th_tagged) do if now - t > 180 then ss_th_tagged[id] = nil end end',
    'end)',
    "windower.raw_register_event('incoming chunk', function(id, data)",
    '    if id == 0x29 then',
    "        local target, msg = data:unpack('I', 0x09), data:unpack('H', 0x19) % 32768",
    '        if msg == 6 or msg == 20 then ss_th_tagged[target] = nil end',
    '    end',
    'end)',
    "windower.raw_register_event('zone change', function() ss_th_tagged = {} end)",
    "windower.raw_register_event('target change', function() if player.status == 'Engaged' and ss_th_mode ~= 'Off' then ss_th_refresh() end end)"
  ]);
  if (mote)
    out.push(
      'local ss_th_prev = { cmd = job_self_command, melee = customize_melee_set, pre = job_post_precast, mid = job_post_midcast }',
      'function job_self_command(cmdParams, eventArgs)',
      "    if (cmdParams[1] or ''):lower() == 'th' then ss_th_command(cmdParams[2]) eventArgs.handled = true return end",
      '    if ss_th_prev.cmd then ss_th_prev.cmd(cmdParams, eventArgs) end',
      'end',
      'function customize_melee_set(meleeSet)',
      '    if ss_th_prev.melee then meleeSet = ss_th_prev.melee(meleeSet) end',
      '    local s = ss_th_set()',
      '    return (s and ss_th_want(player.target)) and set_combine(meleeSet, s) or meleeSet',
      'end',
      'function job_post_precast(spell, action, spellMap, eventArgs)',
      '    if ss_th_prev.pre then ss_th_prev.pre(spell, action, spellMap, eventArgs) end',
      "    if spell.action_type == 'Ability' and ss_th_want(spell.target) then local s = ss_th_set(); if s then equip(s) end end",
      'end',
      'function job_post_midcast(spell, action, spellMap, eventArgs)',
      '    if ss_th_prev.mid then ss_th_prev.mid(spell, action, spellMap, eventArgs) end',
      '    if ss_th_want(spell.target) then local s = ss_th_set(); if s then equip(s) end end',
      'end'
    );
  else
    out.push(
      'local ss_th_prev = { cmd = self_command, pre = precast, mid = midcast, after = aftercast, status = status_change }',
      'local function ss_th_engaged()',
      "    if player.status == 'Engaged' and ss_th_want(player.target) then local s = ss_th_set(); if s then equip(s) end end",
      'end',
      'function self_command(cmd)',
      "    local word, arg = (type(cmd) == 'string' and cmd or ''):match('^(%S*)%s*(.-)%s*$')",
      "    if word:lower() == 'th' then ss_th_command(arg) return end",
      '    if ss_th_prev.cmd then ss_th_prev.cmd(cmd) end',
      'end',
      'function precast(spell, action)',
      '    if ss_th_prev.pre then ss_th_prev.pre(spell, action) end',
      "    if spell.action_type == 'Ability' and ss_th_want(spell.target) then local s = ss_th_set(); if s then equip(s) end end",
      'end',
      'function midcast(spell, action)',
      '    if ss_th_prev.mid then ss_th_prev.mid(spell, action) end',
      '    if ss_th_want(spell.target) then local s = ss_th_set(); if s then equip(s) end end',
      'end',
      'function aftercast(spell, action)',
      '    if ss_th_prev.after then ss_th_prev.after(spell, action) end',
      '    ss_th_engaged()',
      'end',
      'function status_change(new, old)',
      '    if ss_th_prev.status then ss_th_prev.status(new, old) end',
      '    ss_th_engaged()',
      'end'
    );
  return out;
}
// ---------- Stream Deck: party watch ----------
// Buffs to keep up: on each party member (Haste, Refresh, Phalanx II...) or on the whole party at once (Protectra,
// Shellra). Party: me / Party: 1-5 keys show HP and missing buffs and cast the first missing one on that member;
// Party buff: X keys count who lacks X and cast it.
const DECK_BUFFS = [
  'Protect',
  'Shell',
  'Haste',
  'Refresh',
  'Regen',
  'Phalanx',
  'Flurry',
  'Temper',
  'Blink',
  'Stoneskin',
  'Aquaveil',
  'Regain',
  'Firestorm',
  'Hailstorm',
  'Windstorm',
  'Sandstorm',
  'Thunderstorm',
  'Rainstorm',
  'Aurorastorm',
  'Voidstorm',
  'Embrava',
  'Reraise',
  'Barfire',
  'Barblizzard',
  'Baraero',
  'Barstone',
  'Barthunder',
  'Barwater',
  'Gain-STR',
  'Gain-DEX',
  'Gain-VIT',
  'Gain-AGI',
  'Gain-INT',
  'Gain-MND',
  'Gain-CHR'
];
const DECK_PARTY_PRESETS = {
  member: [
    ['Haste', 'Haste (highest)'],
    ['Refresh', 'Refresh (highest)'],
    ['Phalanx', 'Phalanx II'],
    ['Regen', 'Regen (highest)'],
    ['Flurry', 'Flurry (highest)']
  ],
  party: [
    ['Protect', 'Protectra (highest)'],
    ['Shell', 'Shellra (highest)']
  ]
};
function normDeckParty(v) {
  const out = { member: [], party: [] };
  for (const k of ['member', 'party'])
    for (const e of (v && Array.isArray(v[k]) ? v[k] : []).slice(0, 12))
      if (e && typeof e.buff === 'string' && typeof e.cast === 'string')
        out[k].push({ buff: e.buff.trim().slice(0, 30), cast: e.cast.trim().slice(0, 60) });
  return out;
}
const deckParty = () => (S.setup.deck.party = S.setup.deck.party || { member: [], party: [] });
function deckPartyHtml() {
  const p = deckParty(),
    casts = [
      ...new Set(
        deckPickGroups()
          .filter(([g]) => /^Spells|^Best tier|Job abilities|Waltzes|Sambas/.test(g))
          .flatMap(([, n]) => n)
      )
    ].sort(az);
  const rows = k =>
    p[k]
      .map(
        (e, i) => `<div class="row" style="gap:6px;align-items:center;margin:3px 0">
        <input data-dpk="${k}" data-dpi="${i}" data-dpf="buff" value="${esc(e.buff)}" list="dlDeckBuffs" placeholder="Buff" aria-label="Buff to watch" style="width:130px;${DECK_INPUT_CSS}">
        <span class="muted">→ cast</span>
        <input data-dpk="${k}" data-dpi="${i}" data-dpf="cast" value="${esc(e.cast)}" list="dlDeckCasts" placeholder="Spell" aria-label="Spell to cast" style="width:190px;${DECK_INPUT_CSS}">
        <button class="x sm" data-dprm="${k}:${i}" aria-label="Remove">×</button></div>`
      )
      .join('');
  const presets = k =>
    DECK_PARTY_PRESETS[k]
      .filter(([b]) => !p[k].some(e => e.buff === b))
      .map(
        ([b, c]) => `<button class="mini" data-dpadd="${k}" data-b="${esc(b)}" data-c="${esc(c)}">+ ${esc(b)}</button>`
      )
      .join(' ');
  return `<h4 style="margin:0 0 4px">Party watch</h4>
    <p class="fine">Buffs to keep up. Place <b>Party: me</b> and <b>Party: 1</b>–<b>5</b> keys (Party group) for each member: HP and the watched buffs they’re missing, and a press casts the first missing one on them. <b>Party buff</b> keys count who lacks a party-wide buff, and a press casts it. Buffs on others show once the game has sent them (a few seconds after joining a party).</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap">
      <fieldset style="border:1px solid #8885;border-radius:8px;padding:4px 10px 8px;margin:0;min-width:380px"><legend style="font-size:12px;padding:0 4px;color:#a1a1aa">On each party member</legend>
        ${rows('member') || '<p class="fine">Nothing watched yet.</p>'}
        <div style="margin-top:4px">${presets('member')} <button class="mini" data-dpadd="member" data-b="" data-c="">+ Other</button></div>
      </fieldset>
      <fieldset style="border:1px solid #8885;border-radius:8px;padding:4px 10px 8px;margin:0;min-width:380px"><legend style="font-size:12px;padding:0 4px;color:#a1a1aa">On the whole party</legend>
        ${rows('party') || '<p class="fine">Nothing watched yet.</p>'}
        <div style="margin-top:4px">${presets('party')} <button class="mini" data-dpadd="party" data-b="" data-c="">+ Other</button></div>
      </fieldset>
    </div>
    <datalist id="dlDeckBuffs">${DECK_BUFFS.map(b => `<option value="${esc(b)}">`).join('')}</datalist>
    <datalist id="dlDeckCasts">${casts.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
}
const DECK_INPUT_CSS =
  'background:var(--sunk);border:1px solid var(--line);border-radius:5px;padding:4px 6px;color:var(--fg);font:inherit';
function deckPartyClick(t) {
  const p = deckParty(),
    add = t.closest('[data-dpadd]'),
    rm = t.closest('[data-dprm]');
  if (add) p[add.dataset.dpadd].push({ buff: add.dataset.b, cast: add.dataset.c });
  else if (rm) {
    const [k, i] = rm.dataset.dprm.split(':');
    p[k].splice(+i, 1);
  } else return false;
  S.setup = normSetup(S.setup);
  renderAll();
  return true;
}
function deckPartyChange(t) {
  if (!t.dataset || !t.dataset.dpk) return false;
  const e = deckParty()[t.dataset.dpk][+t.dataset.dpi];
  if (e) e[t.dataset.dpf] = t.value.trim();
  return true;
}
function deckPartyLua() {
  const q = s => luaStr(String(s), "'"),
    p = normDeckParty(S.setup.deck.party),
    list = k =>
      p[k].filter(e => e.buff && e.cast).map(e => `            { buff = ${q(e.buff)}, cast = ${q(e.cast)} },`);
  if (!list('member').length && !list('party').length) return [];
  return [
    '    party = {',
    '        member = {',
    ...list('member'),
    '        },',
    '        party = {',
    ...list('party'),
    '        },',
    '    },'
  ];
}
// ---------- Stream Deck: page grid (drag actions onto the keys of a page, per device) ----------
// Saved as deviceLayouts[device][page]: the page's content keys row by row, '-' for an empty key.
// The bottom row on XL / Galleon / Standard is the menu row, so it isn't part of the grid.
// your own pages use the whole device: every row is yours (no menu row)
const deckContentRows = rows => rows;
const DECK_PAGE_RE = /^[^|'"\\]{1,30}$/;
function normDeckPageList(v) {
  const out = [];
  for (const x of Array.isArray(v) ? v : []) {
    const n = typeof x === 'string' ? x.trim() : '';
    if (n && DECK_PAGE_RE.test(n) && !out.some(o => o.toLowerCase() === n.toLowerCase()) && out.length < 24)
      out.push(n);
  }
  return out;
}
function normDeckGrids(v) {
  const out = {};
  if (!v || typeof v !== 'object') return out;
  for (const [dev, , cols, rows] of DECK_DEVICES) {
    const pages = v[dev];
    if (!pages || typeof pages !== 'object') continue;
    const keep = {};
    for (const page of Object.keys(pages).slice(0, 64)) {
      const [pname, pcond] = deckSplitKey(page);
      if (
        !DECK_PAGE_RE.test(pname) ||
        (pcond && !DECK_COND_RE.test(pcond)) ||
        !pages[page] ||
        typeof pages[page] !== 'object'
      )
        continue;
      const cells = {};
      for (const k of Object.keys(pages[page])) {
        const m = /^(\d+),(\d+)$/.exec(k),
          name = typeof pages[page][k] === 'string' ? pages[page][k].trim().slice(0, 60) : '';
        if (m && name && +m[1] >= 1 && +m[1] <= deckContentRows(rows) && +m[2] >= 1 && +m[2] <= cols) cells[k] = name;
      }
      if (Object.keys(cells).length) keep[page] = cells;
    }
    if (Object.keys(keep).length) out[dev] = keep;
  }
  return out;
}
const deckHasGrids = () => !!(S.setup && S.setup.deck && Object.keys(S.setup.deck.grids || {}).length);
const deckGridPageKey = () => (deckGridCond ? deckPageNow() + '|' + deckGridCond : deckPageNow());
function deckGridCells(create) {
  const d = S.setup.deck,
    page = deckGridPageKey();
  if (!create) return ((d.grids || {})[deckDevSel] || {})[page] || {};
  d.grids = d.grids || {};
  d.grids[deckDevSel] = d.grids[deckDevSel] || {};
  return (d.grids[deckDevSel][page] = d.grids[deckDevSel][page] || {});
}
// the actions that belong on a page, in groups (same groups as the picker)
function deckPageGroups(page) {
  return deckPickGroups();
}
function deckPageGroupsOld(page) {
  const all = deckPickGroups();
  const is = re => all.filter(([g]) => re.test(g));
  if (page === 'WeaponSkills') return is(/^Weapon skills/);
  if (page === 'BlueMagic') return is(/^Spells · Blue Magic/);
  if (page === 'Gear') return is(/^Gear page$/);
  if (page.startsWith('Magic.'))
    return [...is(/^Stratagems that follow/), ...is(new RegExp('^Spells · ' + page.slice(6) + ' Magic'))];
  if (page === 'Abilities')
    return all.filter(([g]) => !/^(Spells|Weapon skills|Gear page|Status|Blood pacts|Ranged)/.test(g));
  return all;
}
// search over the action list beside the grid: every word must appear in the name or its group
let deckFind = '';
function deckFindApply(root) {
  const words = deckFind.toLowerCase().split(/\s+/).filter(Boolean);
  let any = false;
  root.querySelectorAll('[data-dggroup]').forEach(det => {
    const g = det.dataset.dggroup.toLowerCase();
    let shown = 0;
    det.querySelectorAll('[data-dgname]').forEach(chip => {
      const ok = words.every(w => (chip.dataset.dgname + ' ' + g).toLowerCase().includes(w));
      chip.style.display = ok ? 'inline-block' : 'none';
      if (ok) shown++;
    });
    det.style.display = shown ? '' : 'none';
    if (words.length && shown) det.open = true;
    if (shown) any = true;
  });
  const none = root.querySelector('[data-dgnone]');
  if (none) none.hidden = any || !words.length;
}
function deckGridHtml() {
  const dev = DECK_DEVICES.find(d => d[0] === deckDevSel) || DECK_DEVICES[0],
    [key, , cols, rows] = dev,
    crows = deckContentRows(rows),
    page = deckPageNow(),
    cells = deckGridCells(false),
    placed = new Set(Object.values(cells).map(deckKeyBase)),
    hidden = [],
    pages = deckPages(),
    box = 'border:1px solid #8885;border-radius:8px;padding:4px 10px 8px;margin:0',
    leg = 'font-size:12px;padding:0 4px;color:#a1a1aa';
  const keyStyle = (n, w) =>
    `width:${w}px;height:54px;border-radius:8px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.15;padding:3px;box-sizing:border-box;overflow:hidden;user-select:none;cursor:${n ? 'grab' : 'pointer'};background:${n ? '#1e293b' : '#111'};color:${n ? '#f1f5f9' : '#555'};border:2px solid ${n ? '#64748b' : '#333'}`;
  // pinned keys sit on top of every page, so they show here locked
  const pinned = deckPinsFor(key, deckGridCond),
    pinCell = (r, c) =>
      `<td style="padding:3px"><div data-dgpin="${r},${c}" title="Pinned: ${esc(pinned[r + ',' + c])} · right-click to unpin" style="${keyStyle(1, 84)};cursor:default;background:#2a2410;border:2px dashed #b45309;color:#fcd34d">📌 ${esc(pinned[r + ',' + c])}</div></td>`;
  const under = [];
  let grid = '';
  for (let r = 1; r <= crows; r++) {
    grid += '<tr>';
    for (let c = 1; c <= cols; c++) {
      const n = cells[r + ',' + c];
      if (pinned[r + ',' + c]) {
        if (n) under.push(n);
        grid += pinCell(r, c);
        continue;
      }
      grid += `<td style="padding:3px"><div role="button" tabindex="0" data-dgcell="${r},${c}"${n ? ' draggable="true"' : ''} title="${n ? esc(n) + ' · drag to move, right-click to change, choose who it goes on, or remove' : 'Drag an action here, or click to pick one'}" style="${keyStyle(n, 84)}">${n ? esc(deckKeyBase(n)) + (deckKeyTarget(n) ? `<br><span style="font-size:10px;color:#fbbf24">→ ${esc(deckKeyTarget(n))}</span>` : '') : ''}</div></td>`;
    }
    grid += '</tr>';
  }

  const chip = n =>
    `<span draggable="true" data-dgname="${esc(n)}" title="${esc(n)}${deckDesc(n) ? '\n' + esc(deckDesc(n)) : ''}${DECK_NOT_YET.has(n) ? '\nAbove your level (' + esc(DECK_NOT_YET.get(n)) + '): greyed on the deck until then.' : ''}" style="${DECK_NOT_YET.has(n) && !placed.has(n) ? 'font-style:italic;opacity:.7;border-style:dashed !important;' : ''}display:inline-block;white-space:nowrap;margin:2px;padding:3px 8px;border-radius:6px;font-size:12px;cursor:grab;user-select:none;background:${placed.has(n) ? 'transparent' : '#1e293b'};color:${placed.has(n) ? '#777' : '#e2e8f0'};border:1px solid ${placed.has(n) ? '#444' : '#64748b'}">${placed.has(n) ? '✓ ' : ''}${esc(n)}</span>`;
  const groups = deckPageGroups(page)
    .map(([g, names]) => {
      const list = names.filter(n => !hidden.includes(n));
      return list.length
        ? `<details data-dggroup="${esc(g)}"${list.some(n => !placed.has(n)) ? ' open' : ''}><summary style="cursor:pointer;font-size:12px;margin:4px 0">${esc(g)} <span class="muted">(${list.length})</span></summary><div>${list.map(chip).join('')}</div></details>`
        : '';
    })
    .join('');
  return `<h4 style="margin:0 0 4px">Page layout</h4>
      <p class="fine">Drag actions onto the keys where you want them on this page, or click an empty key to pick one. Drag keys around to move or swap them, or back onto the list to take them off. Right-click a key to <b>pin it here on every page</b> (pinned keys show in amber with 📌; right-click one to unpin it). Only the keys you place show.</p>
      <div class="row setup-row"><label class="field">Device<select id="suDeckGridDev">${DECK_DEVICES.map(
        ([k, l, c, r]) =>
          `<option value="${k}"${k === key ? ' selected' : ''}>${esc(l)} (${c}×${r})${(S.setup.deck.grids || {})[k] ? ' ✓' : ''}</option>`
      ).join('')}</select></label>
      <label class="field">Page<select id="suDeckPage">${pages
        .map(
          ([k, l]) =>
            `<option value="${esc(k)}"${k === page ? ' selected' : ''}>${esc(l)}${Object.keys((S.setup.deck.grids || {})[key] || {}).some(x => deckSplitKey(x)[0] === k) ? ' ✓' : ''}</option>`
        )
        .join('')}</select></label>
      <label class="field">When${deckCondSelect(
        'suDeckGridWhen',
        deckGridCond,
        new Set(
          Object.keys((S.setup.deck.grids || {})[key] || {})
            .filter(x => deckSplitKey(x)[0] === page)
            .map(x => deckSplitKey(x)[1])
        )
      )}</label></div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 4px;align-items:stretch">
        <fieldset style="${box}"><legend style="${leg}">This page: ${esc(page)}${pages[0] && pages[0][0] === page ? ' (main page)' : ''}</legend>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <label class="field" style="margin:0"><input id="suDeckRename" value="${esc(page)}" maxlength="30" autocomplete="off" aria-label="Page name" style="width:150px;background:var(--sunk);border:1px solid var(--line);border-radius:5px;padding:4px 6px;color:var(--fg);font:inherit"></label><button class="mini" id="suDeckPageRename">Rename</button>
            <button class="mini" id="suDeckPageUp" title="The first page is the main page">◀ Move earlier</button><button class="mini" id="suDeckPageDown">Move later ▶</button>
            ${pages.length > 1 ? '<button class="mini" id="suDeckPageDel" style="color:#fca5a5">Delete this page</button>' : ''}
          </div>
        </fieldset>
        <fieldset style="${box}"><legend style="${leg}">Add a page</legend>
          <div style="display:flex;gap:6px;align-items:center"><label class="field" style="margin:0"><input id="suDeckNewPage" placeholder="Nukes" maxlength="30" autocomplete="off" aria-label="New page name" style="width:150px;background:var(--sunk);border:1px solid var(--line);border-radius:5px;padding:4px 6px;color:var(--fg);font:inherit"></label><button class="mini" id="suDeckPageAdd">+ Add</button></div>
        </fieldset>
        <fieldset style="${box}"><legend style="${leg}">Sub jobs</legend>
          <div style="display:flex;gap:6px;align-items:center"><button class="mini" id="suDeckCopy">Copy this layout to sub jobs…</button></div>
          <p class="fine" style="margin:4px 0 0">Puts ${esc(S.job)}’s keys in the same spots in each sub job’s version</p>
        </fieldset>
      </div>
      <p class="fine">The first page is your main page: the deck opens on it, and <b>Main page</b> keys go back to it. Put <b>Page: …</b> keys (in the Pages group) where you want them to switch pages, and pin them so they show on every page. With <b>When</b> set, the layout and the pins you make apply only then (a sub job, a pet, SCH arts).</p>
      ${deckGridCond ? `<p class="fine">This version of the page shows instead of the Always one while: <b>${esc(deckCondLabel(deckGridCond))}</b>.</p>` : ''}
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
        <div><table style="border-collapse:collapse;margin:4px 0">${grid}</table>
          <div style="display:flex;gap:8px;margin-top:4px">
            <div data-dgpal style="padding:8px 14px;border:2px dashed #7f1d1d;border-radius:8px;color:#fca5a5;font-size:12px">Drop a key here to take it off</div>
            ${Object.keys(cells).length ? `<button class="mini" id="suDeckGridClear" title="Empties this page (${esc(deckCondLabel(deckGridCond))}) on this device">Clear this page</button>` : ''}
            <span style="flex:1"></span>
            <button class="mini" id="suDeckReset" style="color:#fca5a5" title="Every page, layout and pinned key for ${esc(S.job)} on every device">Start over (all pages)…</button>
          </div>
          ${under.length ? `<p class="fine" style="color:#fbbf24"><b>Under a pinned key:</b> ${under.map(esc).join(', ')}. The pin wins, so ${under.length === 1 ? 'it moves' : 'they move'} after your other keys. Drag ${under.length === 1 ? 'it' : 'them'} to a free key.</p>` : ''}

        </div>
        <div data-dgpal style="flex:1;min-width:240px;max-height:420px;overflow:auto;border:1px solid #8884;border-radius:8px;padding:0 8px 6px">
          <div style="position:sticky;top:0;z-index:1;background:var(--panel, var(--bg));padding:6px 0"><label class="chk" style="display:flex;margin:0 0 4px;font-size:12px"><input type="checkbox" id="suDeckFuture"${deckShowFuture ? ' checked' : ''}> Show what’s above my level <span class="muted">(dashed; greyed on the deck until you get there)</span></label><input id="suDeckFind" type="search" value="${esc(deckFind)}" placeholder="Search: cure, samba, helix…" autocomplete="off" aria-label="Search actions" style="width:100%;box-sizing:border-box;background:var(--sunk);border:1px solid var(--line);border-radius:5px;padding:5px 8px;color:var(--fg);font:inherit"></div>
          ${groups || '<p class="fine">Nothing to place for this page.</p>'}
          <p class="fine" data-dgnone hidden>Nothing matches.</p>
        </div>
      </div>`;
}
function deckGridSave() {
  const page = deckGridPageKey(),
    g = S.setup.deck.grids;
  if (g && g[deckDevSel] && g[deckDevSel][page] && !Object.keys(g[deckDevSel][page]).length) delete g[deckDevSel][page];
  S.setup = normSetup(S.setup);
  renderAll();
}
function deckGridPlace(cell, name, from) {
  if (deckPinsFor(deckDevSel, deckGridCond)[cell]) return toast('That key is pinned. Change it under Pinned keys.');
  const cells = deckGridCells(true),
    there = cells[cell];
  for (const k of Object.keys(cells)) if (deckKeyBase(cells[k]) === deckKeyBase(name) && k !== from) delete cells[k];
  cells[cell] = name;
  if (from && from !== cell) {
    if (there) cells[from] = there;
    else delete cells[from];
  }
  const lay = deckLayoutOf(deckPageNow());
  lay.hide = lay.hide.filter(x => x !== name);
  deckGridSave();
}
function deckGridHide(name, from) {
  const cells = deckGridCells(true);
  if (from) delete cells[from];
  const lay = deckLayoutOf(deckPageNow());
  if (!lay.hide.includes(name)) lay.hide.push(name);
  deckGridSave();
}
function deckPageRename(from, to) {
  const d = S.setup.deck;
  d.pages = d.pages.map(n => (n === from ? to : n));
  for (const dev of Object.keys(d.grids || {})) {
    const g = d.grids[dev];
    for (const key of Object.keys(g)) {
      const [base, cond] = deckSplitKey(key);
      if (base === from) {
        g[cond ? to + '|' + cond : to] = g[key];
        delete g[key];
      }
    }
  }
  // keys that open the page follow the new name
  const fix = cells => {
    for (const k of Object.keys(cells || {})) if (cells[k] === 'Page: ' + from) cells[k] = 'Page: ' + to;
  };
  for (const k of Object.keys(d.pins || {})) fix(d.pins[k]);
  for (const dev of Object.keys(d.grids || {})) for (const k of Object.keys(d.grids[dev])) fix(d.grids[dev][k]);
}
// ---- copy a page layout to sub job versions ----
// "Main job keys" are what the main job has without any sub job (plus page, Gear and status keys it can use);
// copying only those keeps each sub job version's own keys where they are.
function deckMainNames() {
  const set = new Set();
  for (const [, names] of deckPickGroups([])) for (const n of names) set.add(n);
  return set;
}
function deckCopyLayout(srcKey, targets, mainOnly) {
  const d = S.setup.deck,
    g = (d.grids = d.grids || {}),
    dev = (g[deckDevSel] = g[deckDevSel] || {}),
    [, , cols, rows] = DECK_DEVICES.find(x => x[0] === deckDevSel),
    src = dev[srcKey] || {},
    isMain = (
      n => m =>
        n.has(deckKeyBase(m))
    )(deckMainNames()),
    page = deckPageNow(),
    report = [];
  for (const cond of targets) {
    const key = cond ? page + '|' + cond : page;
    if (key === srcKey) continue;
    if (!mainOnly) {
      dev[key] = Object.assign({}, src);
      continue;
    }
    const tgt = Object.assign({}, dev[key] || {}),
      moved = [];
    for (const c of Object.keys(tgt)) if (isMain(tgt[c])) delete tgt[c];
    for (const [c, n] of Object.entries(src))
      if (isMain(n)) {
        if (tgt[c]) moved.push(tgt[c]);
        tgt[c] = n;
      }
    // a sub job key that sat where a main job key goes moves to the first free key
    const lost = [];
    for (const n of moved) {
      let spot = null;
      for (let r = 1; r <= rows && !spot; r++)
        for (let c = 1; c <= cols && !spot; c++) if (!tgt[r + ',' + c]) spot = r + ',' + c;
      if (spot) tgt[spot] = n;
      else lost.push(n);
    }
    dev[key] = tgt;
    if (moved.length)
      report.push(
        `${deckCondLabel(cond)}: moved ${moved.join(', ')}${lost.length ? ' (no room for ' + lost.join(', ') + ')' : ''}`
      );
  }
  for (const k of Object.keys(dev)) if (!Object.keys(dev[k]).length) delete dev[k];
  return report;
}
function deckCopyDialog() {
  const page = deckPageNow(),
    srcKey = deckGridPageKey(),
    dev = (S.setup.deck.grids || {})[deckDevSel] || {},
    have = new Set(
      Object.keys(dev)
        .filter(k => deckSplitKey(k)[0] === page)
        .map(k => deckSplitKey(k)[1])
    ),
    jobs = JOBS.filter(j => j !== S.job),
    box = (cond, label) =>
      `<label class="chk" style="display:inline-flex;min-width:120px;margin:2px 8px 2px 0"><input type="checkbox" data-cpto="${esc(cond)}"${cond === deckGridCond ? ' disabled' : have.has(cond) ? ' checked' : ''}> ${esc(label)}${have.has(cond) ? ' ✓' : ''}</label>`;
  deskModal(
    'Copy this layout',
    `${esc(page)} · ${esc(deckCondLabel(deckGridCond))} · ${esc((DECK_DEVICES.find(x => x[0] === deckDevSel) || [])[1] || '')}`,
    `<p><label class="chk"><input type="radio" name="cpMode" value="main" checked> <b>Main job keys only</b>: put ${esc(S.job)}’s own keys in the same spots, and keep each sub job’s own keys</label><br>
     <label class="chk"><input type="radio" name="cpMode" value="all"> <b>Everything</b>: replace those layouts with this one</label></p>
     <p class="fine">Copy to (✓ already has its own layout; sub jobs without one use Always):</p>
     <div>${deckGridCond ? box('', 'Always') : ''}${jobs.map(j => box('sub:' + j, j)).join('')}</div>
     <p><button class="mini" data-cpall>Tick the ones with a layout</button> <button class="mini" data-cpevery>Tick every sub job</button> <button class="mini" data-cpnone>Untick all</button></p>`,
    [
      { id: 'cancel', label: 'Cancel' },
      { id: 'go', label: 'Copy', primary: true }
    ],
    async (id, ov, b) => {
      const boxes = [...ov.querySelectorAll('[data-cpto]:not([disabled])')];
      if (id === 'cancel') return false;
      if (id !== 'go') return true;
      const targets = boxes.filter(x => x.checked).map(x => x.dataset.cpto);
      if (!targets.length) {
        toast('Tick at least one');
        return true;
      }
      const mainOnly = (ov.querySelector('input[name="cpMode"]:checked') || {}).value !== 'all';
      const report = deckCopyLayout(srcKey, targets, mainOnly);
      S.setup = normSetup(S.setup);
      renderAll();
      toast(
        `Copied to ${targets.length} layout${targets.length === 1 ? '' : 's'}${report.length ? ' · ' + report.join(' · ') : ''}. Ctrl+Z undoes it.`
      );
      return false;
    }
  );
  // the tick helpers are plain buttons inside the dialog body
  const ov = [...document.querySelectorAll('.overlay')].pop();
  if (ov)
    ov.addEventListener('click', e => {
      const boxes = [...ov.querySelectorAll('[data-cpto]:not([disabled])')];
      if (e.target.closest('[data-cpall]')) boxes.forEach(x => (x.checked = have.has(x.dataset.cpto)));
      else if (e.target.closest('[data-cpevery]')) boxes.forEach(x => (x.checked = x.dataset.cpto.startsWith('sub:')));
      else if (e.target.closest('[data-cpnone]')) boxes.forEach(x => (x.checked = false));
    });
}
function deckPageClick(t) {
  const d = S.setup.deck,
    pages = deckEnsurePages(),
    page = deckPageNow(),
    i = pages.indexOf(page);
  if (t.id === 'suDeckCopy') {
    deckCopyDialog();
    return true;
  }
  if (t.id === 'suDeckPageAdd') {
    const n = (($('#suDeckNewPage') || {}).value || '').trim();
    if (!n || !DECK_PAGE_RE.test(n)) return (toast('Name the page (up to 30 letters, no quotes or |)'), true);
    if (pages.some(p => p.toLowerCase() === n.toLowerCase()))
      return (toast('There is already a page called ' + n), true);
    d.pages = [...pages, n];
    deckPageSel = n;
  } else if (t.id === 'suDeckPageRename') {
    const n = (($('#suDeckRename') || {}).value || '').trim();
    if (!n || n === page) return true;
    if (!DECK_PAGE_RE.test(n)) return (toast('Up to 30 letters, no quotes or |'), true);
    if (pages.some(p => p.toLowerCase() === n.toLowerCase() && p !== page))
      return (toast('There is already a page called ' + n), true);
    deckPageRename(page, n);
    deckPageSel = n;
  } else if (t.id === 'suDeckPageUp' || t.id === 'suDeckPageDown') {
    const j = i + (t.id === 'suDeckPageUp' ? -1 : 1);
    if (j < 0 || j >= pages.length) return true;
    [pages[i], pages[j]] = [pages[j], pages[i]];
    d.pages = pages;
  } else if (t.id === 'suDeckReset') {
    deskModal(
      'Start over?',
      '',
      `<p>This clears every page, layout and pinned key for ${esc(S.job)}, on every device and every When, and leaves one empty <b>Main Page</b>.</p><p class="fine">Ctrl+Z undoes it. Your deck file in Windower changes only when you save it again.</p>`,
      [
        { id: 'cancel', label: 'Cancel' },
        { id: 'go', label: 'Start over', primary: true }
      ],
      async id => {
        if (id !== 'go') return false;
        Object.assign(S.setup.deck, {
          pages: ['Main Page'],
          grids: {},
          pins: {},
          layouts: {},
          menu: { order: [], hide: [] }
        });
        deckPageSel = 'Main Page';
        deckGridCond = '';
        deckPinCond = '';
        S.setup = normSetup(S.setup);
        renderAll();
        toast('Back to a blank Main Page. Ctrl+Z undoes it.');
        return false;
      }
    );
    return true;
  } else if (t.id === 'suDeckPageDel') {
    if (pages.length < 2) return true;
    d.pages = pages.filter(p => p !== page);
    for (const dev of Object.keys(d.grids || {}))
      for (const key of Object.keys(d.grids[dev])) if (deckSplitKey(key)[0] === page) delete d.grids[dev][key];
    deckPageSel = d.pages[0];
    toast(`Deleted the ${page} page. Ctrl+Z undoes it.`);
  } else return false;
  S.setup = normSetup(S.setup);
  renderAll();
  return true;
}
function deckGridClick(e) {
  const t = e.target;
  if (deckPageClick(t)) return true;
  if (t.id === 'suDeckGridClear') {
    const g = S.setup.deck.grids || {};
    if (g[deckDevSel]) delete g[deckDevSel][deckGridPageKey()];
    deckGridSave();
    return true;
  }
  if (t.dataset.dgunhide != null) {
    deckLayoutOf(deckPageNow()).hide.splice(+t.dataset.dgunhide, 1);
    deckGridSave();
    return true;
  }
  const c = t.closest('[data-dgcell]');
  if (!c) return false;
  if (deckGridCells(false)[c.dataset.dgcell]) toast('Right-click the key to change or remove it, or drag it');
  else {
    const r = c.getBoundingClientRect();
    deckGridMenu(r.left + 8, r.bottom + 2, c);
  }
  return true;
}
// the pins this grid sees (Always, or the When chosen for the grid)
const deckGridPinKey = () => (deckGridCond ? deckDevSel + '|' + deckGridCond : deckDevSel);
function deckPinMove(cell, toPin) {
  const d = S.setup.deck;
  d.pins = d.pins || {};
  const pk = deckGridPinKey(),
    pins = (d.pins[pk] = d.pins[pk] || {}),
    cells = deckGridCells(true);
  if (toPin) {
    pins[cell] = cells[cell];
    delete cells[cell];
    toast(`Pinned ${pins[cell]}: it shows on this key on every page`);
  } else {
    // a pin from Always can be unpinned from a When view too
    const own = pins[cell] ? pins : d.pins[deckDevSel] || {};
    cells[cell] = own[cell];
    delete own[cell];
    toast(`${cells[cell]} is on this page only now`);
  }
  deckGridSave();
}
function deckGridPinMenu(x, y, el) {
  const cell = el.dataset.dgpin,
    name = deckPinsFor(deckDevSel, deckGridCond)[cell];
  deckKeyMenu(x, y, el, {
    title: `Pinned: ${name}`,
    cur: null,
    groups: [],
    set: () => {},
    extra: [
      { l: 'Unpin: keep it on this page only', f: () => deckPinMove(cell, false) },
      {
        l: 'Remove the pin',
        f: () => {
          const d = S.setup.deck,
            own = (d.pins[deckGridPinKey()] || {})[cell] ? d.pins[deckGridPinKey()] : d.pins[deckDevSel] || {};
          delete own[cell];
          deckGridSave();
        }
      }
    ]
  });
}
function deckGridMenu(x, y, el) {
  const cell = el.dataset.dgcell,
    groups = deckPageGroups(deckPageNow()),
    cur = deckGridCells(false)[cell];
  deckKeyMenu(x, y, el, {
    title: `Row ${cell.split(',')[0]}, key ${cell.split(',')[1]}`,
    cur,
    extra: cur
      ? [
          { l: 'Pin it here on every page', f: () => deckPinMove(cell, true) },
          ...(deckTargetOptions(cur).length
            ? deckTargetOptions(cur).map(([t, label, tip]) => ({
                l: `${deckKeyTarget(cur) === t ? '✓ ' : ''}Goes on: ${label}${t ? ' (' + t + ')' : ''}`,
                tip,
                f: () => {
                  const cells = deckGridCells(true);
                  cells[cell] = deckKeyBase(cur) + (t ? ' [' + t + ']' : '');
                  deckGridSave();
                }
              }))
            : [])
        ]
      : [],
    groups: groups.length ? groups : deckPickGroups(),
    set: name => {
      if (name) deckGridPlace(cell, name);
      else {
        delete deckGridCells(true)[cell];
        deckGridSave();
      }
    }
  });
}
function deckGridLua() {
  const q = s => luaStr(String(s), "'"),
    grids = (S.setup.deck && S.setup.deck.grids) || {},
    devs = Object.keys(grids);
  if (!devs.length) return [];
  const out = ['    deviceLayouts = {'];
  for (const dev of devs) {
    const [, , cols, rows] = DECK_DEVICES.find(d => d[0] === dev);
    out.push(`        ${dev} = {`);
    for (const [page, cells] of Object.entries(grids[dev])) {
      const tokens = [];
      for (let r = 1; r <= deckContentRows(rows); r++)
        for (let c = 1; c <= cols; c++) tokens.push(cells[r + ',' + c] || '-');
      while (tokens.length && tokens[tokens.length - 1] === '-') tokens.pop();
      out.push(`            [${q(page)}] = { ${tokens.map(q).join(', ')} },`);
    }
    out.push('        },');
  }
  out.push('    },');
  return out;
}
function bindDeckGrid(ed) {
  ed.addEventListener('input', e => {
    if (S.view !== 'deck' || e.target.id !== 'suDeckFind') return;
    deckFind = e.target.value;
    deckFindApply(ed);
  });
  let drag = null; // { name, from }
  const near = (e, sel) => e.target.closest && e.target.closest(sel);
  ed.addEventListener('dragstart', e => {
    if (S.view !== 'deck') return;
    const chip = near(e, '[data-dgname]'),
      cell = near(e, '[data-dgcell][draggable]');
    if (chip) drag = { name: chip.dataset.dgname, from: null };
    else if (cell) drag = { name: deckGridCells(false)[cell.dataset.dgcell], from: cell.dataset.dgcell };
    else return;
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', drag.name);
    } catch (x) {}
  });
  ed.addEventListener('dragover', e => {
    if (drag && (near(e, '[data-dgcell]') || near(e, '[data-dghide]') || near(e, '[data-dgpal]'))) e.preventDefault();
  });
  ed.addEventListener('drop', e => {
    if (!drag) return;
    const d = drag,
      cell = near(e, '[data-dgcell]'),
      hide = near(e, '[data-dghide]'),
      pal = near(e, '[data-dgpal]');
    if (!cell && !hide && !pal) return;
    e.preventDefault();
    drag = null;
    if (cell) deckGridPlace(cell.dataset.dgcell, d.name, d.from);
    else if (hide) deckGridHide(d.name, d.from);
    else if (pal && d.from) {
      delete deckGridCells(true)[d.from];
      deckGridSave();
    }
  });
  ed.addEventListener('dragend', () => (drag = null));
}
// ---------- Stream Deck: menu keys (the page keys: Back, Magic, Abilities…) ----------
// Their order and which ones show, for every page of this job; also the Deck+ Dial 1 list.
const DECK_MENU_DEFAULT = [
  'Debuffs',
  'Healing',
  'Enhancing',
  'Enfeebling',
  'Elemental',
  'Dark',
  'Divine',
  'Elemental Tiers',
  'Blue Magic',
  'Magic',
  'Abilities',
  'Weapon Skills',
  'Proc Sets',
  'Gear',
  'Back'
];
function normDeckMenu(v) {
  const order = (v && Array.isArray(v.order) ? v.order : []).filter(n => DECK_MENU_DEFAULT.includes(n)),
    hide = (v && Array.isArray(v.hide) ? v.hide : []).filter(n => DECK_MENU_DEFAULT.includes(n));
  return { order: [...new Set(order)], hide: [...new Set(hide)] };
}
const deckMenuOrder = () => {
  const m = S.setup.deck.menu || { order: [], hide: [] };
  return [...m.order, ...DECK_MENU_DEFAULT.filter(n => !m.order.includes(n))];
};
const deckMenuCustom = () => {
  const m = S.setup.deck.menu || { order: [], hide: [] };
  return m.hide.length > 0 || deckMenuOrder().join('|') !== DECK_MENU_DEFAULT.join('|');
};
function deckMenuHtml() {
  const m = S.setup.deck.menu || { order: [], hide: [] },
    note = {
      Healing: 'magic school (XL shortcut)',
      Enhancing: 'magic school (XL shortcut)',
      Enfeebling: 'magic school (XL shortcut)',
      Elemental: 'magic school (XL shortcut)',
      Dark: 'magic school (XL shortcut)',
      Divine: 'magic school (XL shortcut)',
      'Blue Magic': 'BLU main or sub',
      'Elemental Tiers': 'NIN: Katon / Hyoton… by tier',
      Debuffs: 'BRD: debuff songs',
      Back: 'goes to the main page; hiding it leaves only Dial 1 or a pinned Main page',
      Gear: 'when there are Gear page keys'
    };
  return `<h4 style="margin:0 0 4px">Menu keys</h4>
      <p class="fine">The keys that open the deck’s pages, on the bottom row of every page (and the Dial 1 list on a Stream Deck +). Drag them into the order you want; untick the ones you never use. Keys only show when this job can use that page.</p>
      <ol style="margin:6px 0;padding-left:22px">${deckMenuOrder()
        .map(
          (n, i) =>
            `<li data-dkmenu="${i}" draggable="true" style="cursor:grab;padding:2px 0"><label class="chk" style="display:inline-flex;min-width:200px"><input type="checkbox" data-dkmshow="${esc(n)}"${m.hide.includes(n) ? '' : ' checked'}> ${esc(n)}</label><button class="mini" data-dkmmv="-1" aria-label="Move up">▲</button><button class="mini" data-dkmmv="1" aria-label="Move down">▼</button>${note[n] ? ` <span class="muted" style="font-size:11px">${esc(note[n])}</span>` : ''}</li>`
        )
        .join('')}</ol>
      ${deckMenuCustom() ? '<button class="mini" id="suDeckMenuReset">Back to the usual order</button>' : ''}`;
}
function deckMenuMove(from, to) {
  const o = deckMenuOrder();
  if (to < 0 || to >= o.length || from === to) return;
  const [n] = o.splice(from, 1);
  o.splice(to, 0, n);
  S.setup.deck.menu.order = o;
  S.setup = normSetup(S.setup);
  renderAll();
}
function deckMenuClick(e) {
  const t = e.target,
    li = t.closest('[data-dkmenu]');
  if (t.id === 'suDeckMenuReset') {
    S.setup.deck.menu = { order: [], hide: [] };
    S.setup = normSetup(S.setup);
    renderAll();
    return true;
  }
  if (li && t.dataset.dkmmv) {
    const i = +li.dataset.dkmenu;
    deckMenuMove(i, i + +t.dataset.dkmmv);
    return true;
  }
  return false;
}
function deckMenuChange(t) {
  if (t.dataset.dkmshow == null) return false;
  const m = S.setup.deck.menu,
    n = t.dataset.dkmshow;
  m.hide = t.checked ? m.hide.filter(x => x !== n) : [...m.hide, n];
  return true;
}
function deckMenuLua() {
  if (!deckMenuCustom()) return [];
  const q = s => luaStr(String(s), "'"),
    m = S.setup.deck.menu || { order: [], hide: [] };
  return [
    '    menu = {',
    `        order = { ${deckMenuOrder().map(q).join(', ')} },`,
    `        hide = { ${m.hide.map(q).join(', ')} },`,
    '    },'
  ];
}
// ---------- Stream Deck: grouped action picker (list above the grid, and the right-click menu on a key) ----------
// Same groups as the macro Insert list: job abilities, sambas, waltzes…, weapon skills by weapon, spells by skill,
// plus the deck's own pages (Menu) and this file's Gear page keys.
const DECK_MENU_PAGES = [
  'Main page',
  'Magic',
  'Abilities',
  'Weapon Skills',
  'Blue Magic',
  'Gear',
  'Proc Sets',
  'Healing',
  'Enhancing',
  'Enfeebling',
  'Elemental',
  'Dark',
  'Divine'
];
// the sub job the deck page is being laid out for: the When's sub job, otherwise this file's sub job
const deckSubsNow = () => {
  const c = typeof deckGridCond === 'string' && deckGridCond.startsWith('sub:') ? deckGridCond.slice(4) : S.sub;
  return c && c !== S.job ? [c] : [];
};
// a key can say who a spell or ability goes on: 'Cure IV [<stpt>]'; without it the deck picks
const DECK_TARGETS = [
  [
    '',
    'Deck’s choice',
    'Selection cursor for spells that can go on others, the enemy for attacks, you for self-only ones'
  ],
  [
    '<stpt>',
    'Party cursor',
    'Opens the arrow on your party only: starts on your target if it’s a party member, else on you'
  ],
  ['<stpc>', 'Any player cursor', 'Opens the arrow on any player'],
  ['<t>', 'Current target', 'Casts right away on whoever you have targeted'],
  ['<me>', 'Me', 'Always on yourself, right away']
];
const deckKeyBase = n => String(n || '').replace(/\s*\[<\w+>\]$/, '');
const deckKeyTarget = n => (/\[(<\w+>)\]$/.exec(String(n || '')) || [])[1] || '';
const deckTargetable = n => {
  const b = deckKeyBase(n);
  return (
    !!b &&
    !/^(Main page|Page: |Party|Blue slot|Stratagem: )/.test(b) &&
    !DECK_KEY_DESC[b] &&
    !deckModes().some(m => (m.label || m.name) === b) &&
    !deckButtons().some(x => x.name === b)
  );
};
// who each spell and ability can go on, from the game's data (targets.json: bit 1 you, 2 other players, 4 party,
// 8 alliance, 32 enemies), so a key only offers the choices that work: none for self-only ones like Stoneskin
const DECK_TGT = {};
let deckTgtLoading = false;
function loadDeckTargets() {
  if (deckTgtLoading || Object.keys(DECK_TGT).length) return;
  deckTgtLoading = true;
  fetch('targets.json?v=' + APPV)
    .then(r => r.json())
    .then(j => {
      Object.assign(DECK_TGT, j);
      if (S.view === 'deck') renderDeck();
    })
    .catch(() => (deckTgtLoading = false));
}
function deckTargetOptions(n) {
  if (!deckTargetable(n)) return [];
  const base = deckKeyBase(n),
    h = /^(.+) \(highest\)$/.exec(base),
    name = h ? [h[1], h[1] + ' II', h[1] + ': Ichi'].find(x => DECK_TGT[x] != null) || h[1] : base,
    m = DECK_TGT[name];
  if (m == null) return DECK_TARGETS;
  const self = m & 1,
    player = m & 2,
    party = m & 12,
    enemy = m & 32;
  if (!player && !party && !enemy) return []; // only ever on you
  if (enemy && !player && !party)
    return [
      ['', 'Deck’s choice', 'Your current target'],
      ['<stnpc>', 'Enemy cursor', 'Opens the arrow on enemies'],
      ['<bt>', 'Battle target', 'Whatever you’re fighting, even with something else targeted']
    ];
  return [
    DECK_TARGETS[0],
    ...(party ? [DECK_TARGETS[1]] : []),
    ...(player ? [DECK_TARGETS[2]] : []),
    DECK_TARGETS[3],
    ...(self ? [DECK_TARGETS[4]] : [])
  ];
}
// what a key does, for the hover text on the action list and the right-click menu
const DECK_KEY_DESC = {
  'Main page': 'Goes back to your main page (the first one).',
  'Party: me': 'You: HP and the watched buffs you’re missing; a press casts the first missing one on you.',
  Arts: 'Shows which arts you are in: Light, Dark or an Addendum.',
  Stratagems: 'Shows stratagem charges left and the time to the next one.',
  Sublimation: 'Sublimation, showing how full its MP charge is.',
  Shadows: 'Shows how many Utsusemi shadows you have left.',
  Discernment: 'Abyssea: the latest hint about what the target is weak to (for procs).',
  'Pet HP': 'Your pet’s name and HP %, with a bar that turns yellow, then red, as it drops.',
  Lockstyle: 'Puts your lockstyle look back on.'
};
const DECK_STRAT_DESC = {
  'Half MP': 'Penury (Light Arts) / Parsimony (Dark Arts): the next spell costs half MP.',
  'Half Cast': 'Celerity / Alacrity: the next spell casts in half the time.',
  AoE: 'Accession / Manifestation: the next spell hits an area.',
  Potency: 'Rapture / Ebullience: the next spell is stronger.',
  'Duration / SC': 'Perpetuance (longer enhancing) / Immanence (elemental magic can skillchain).',
  Accuracy: 'Altruism / Focalization: the next spell is more accurate.',
  Enmity: 'Tranquility / Equanimity: the next spell makes less enmity.'
};
function deckDesc(n) {
  n = deckKeyBase(n);
  if (DECK_KEY_DESC[n]) return DECK_KEY_DESC[n];
  let m;
  if ((m = /^Page: (.+)$/.exec(n))) return `Opens your ${m[1]} page.`;
  if ((m = /^Party: (\d)$/.exec(n)))
    return `Party member ${m[1]}: HP and the watched buffs they’re missing (Party watch, below); a press casts the first missing one on them.`;
  if ((m = /^Party buff: (.+)$/.exec(n))) return `How many party members lack ${m[1]}; a press casts it on the party.`;
  if ((m = /^Blue slot (\d+)$/.exec(n)))
    return `Whatever blue spell is in slot ${m[1]} of your current set (skipping ones you placed on this page).`;
  if ((m = /^Stratagem: (.+)$/.exec(n))) return (DECK_STRAT_DESC[m[1]] || '') + ' Follows your arts.';
  if ((m = /^(.+) \(highest\)$/.exec(n))) {
    const base = m[1],
      d = SPDESC[base] || SPDESC[base + ': Ichi'] || '';
    return `The highest tier of ${base} you can use right now.${d ? ' ' + d : ''}`;
  }
  const mode = deckModes().find(x => (x.label || x.name) === n);
  if (mode) return `Cycles ${mode.name}: ${mode.values.join(' → ')}. Shows the current one.`;
  return SPDESC[n] || '';
}
let deckShowFuture = false;
const DECK_NOT_YET = new Map(); // name -> "Lv 78" for actions above your level, when they're shown
// subsOverride: [] lists only what the main job has on its own (used to tell main-job keys from sub-job keys)
function deckPickGroups(subsOverride) {
  if (!subsOverride) DECK_NOT_YET.clear();
  // keys that open your pages; Main page opens the first one
  const out = [
    [
      'Pages',
      [
        'Main page',
        ...deckEnsurePages()
          .slice(1)
          .map(n => 'Page: ' + n)
      ]
    ]
  ];
  const gear = [...new Set([...deckModes().map(m => m.label || m.name), ...deckButtons().map(b => b.name)])];
  if (gear.length) out.push(['Gear page', gear]);
  // status keys only for the jobs they belong to: the main job, or the sub job this page is for, at its level
  const subs = subsOverride || deckSubsNow(),
    lvOf = j => (S.job === j ? S.level : subs.includes(j) ? subLvOf(j) : 0),
    sch = lvOf('SCH') > 0;
  out.push([
    'Status',
    [
      ...(sch ? ['Arts', 'Stratagems'] : []),
      ...(lvOf('SCH') >= 35 || (deckShowFuture && sch) ? ['Sublimation'] : []),
      ...(lvOf('NIN') >= 12 || (deckShowFuture && lvOf('NIN') > 0) ? ['Shadows'] : []),
      ...(['SMN', 'BST', 'PUP', 'DRG', 'GEO'].some(j => lvOf(j) > 0) ? ['Pet HP'] : []),
      'Discernment'
    ]
  ]);
  // party watch keys
  {
    const pw = (S.setup.deck && S.setup.deck.party) || { member: [], party: [] };
    out.push([
      'Party',
      [
        'Party: me',
        'Party: 1',
        'Party: 2',
        'Party: 3',
        'Party: 4',
        'Party: 5',
        ...pw.party.filter(e => e.buff).map(e => 'Party buff: ' + e.buff)
      ]
    ]);
  }
  // BLU: keys that take whatever blue spell is set in that slot, so a page follows the set you have equipped
  if (lvOf('BLU') > 0)
    out.push([
      'Blue magic slots (follow your set)',
      Array.from({ length: S.job === 'BLU' ? 20 : 10 }, (_, i) => 'Blue slot ' + (i + 1))
    ]);
  // one key per stratagem job: the deck uses the white one in Light Arts / Addendum: White, the black one in Dark Arts
  if (sch)
    out.push([
      'Stratagems that follow your arts',
      ['Half MP', 'Half Cast', 'AoE', 'Potency', 'Duration / SC', 'Accuracy', 'Enmity'].map(x => 'Stratagem: ' + x)
    ]);
  let ins = [];
  try {
    // "Show what's above my level": everything the job (and sub job, at its cap) ever gets, marked on the list
    ins = macInsertOptions({ subs: subsOverride || deckSubsNow(), future: !subsOverride && deckShowFuture });
  } catch (e) {}
  for (const [g, list] of ins) {
    const names = [];
    for (const [cmd, label] of list) {
      const m = /^\/(?:ja|ma|ws|pet|magic|jobability|weaponskill)\s+"([^"]+)"/.exec(cmd || '');
      if (m && !names.includes(m[1])) names.push(m[1]);
      if (m && /\(not yet\)/.test(label || '')) DECK_NOT_YET.set(m[1], (/(?:Lv|JP) \d+|\d+ JP/.exec(label) || [''])[0]);
    }
    if (names.length) out.push([g, deckWithHighest(names)]);
  }
  // laying out a page for one avatar: its Blood Pacts first, the other avatars' left out
  const pc = typeof deckGridCond === 'string' && deckGridCond.startsWith('pet:') ? deckGridCond.slice(4) : '';
  if (pc && !['none', 'any', 'avatar'].includes(pc)) {
    const mine = out.filter(([g]) => g === 'Blood Pacts · ' + pc),
      rest = out.filter(([g]) => !g.startsWith('Blood Pacts · '));
    return mine.length ? [rest[0], ...mine, ...rest.slice(1)] : out;
  }
  return out;
}
// "Protect (highest)" for every family with more than one tier: the deck uses the best tier you can cast now
const DECK_TIER = { II: 2, III: 3, IV: 4, V: 5, VI: 6, Ichi: 1, Ni: 2, San: 3 };
function deckTierBase(n) {
  let m = /^(.*) (II|III|IV|V|VI)$/.exec(n) || /^(.*): (Ichi|Ni|San)$/.exec(n);
  return m ? m[1] : n;
}
function deckWithHighest(names) {
  const count = {};
  for (const n of names) count[deckTierBase(n)] = (count[deckTierBase(n)] || 0) + 1;
  const out = [],
    done = new Set();
  for (const n of names) {
    const b = deckTierBase(n);
    if (count[b] > 1 && !done.has(b)) {
      done.add(b);
      out.push(b + ' (highest)');
    }
    out.push(n);
  }
  return out;
}
let deckPinArmed = '';
function deckPinPickHtml() {
  return `<select id="suDeckPinPick" aria-label="Pick an action by group"><option value="">— pick an action —</option>${deckPickGroups()
    .map(
      ([g, names]) =>
        `<optgroup label="${esc(g)}">${names.map(n => `<option value="${esc(n)}"${n === deckPinArmed ? ' selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`
    )
    .join('')}</select>`;
}
function deckSetPin(cell, name) {
  const d = S.setup.deck;
  d.pins = d.pins || {};
  const cells = (d.pins[deckPinStoreKey()] = d.pins[deckPinStoreKey()] || {});
  if (name) cells[cell] = name;
  else delete cells[cell];
  S.setup = normSetup(S.setup);
  renderAll();
}
// right-click menu on a key: each group opens a side list; Remove at the bottom
function deckKeyMenu(x, y, el, opt) {
  ctxClose();
  const cell = el.dataset.dkcell || el.dataset.dgcell || el.dataset.dgpin,
    [r, c] = cell.split(','),
    cur = opt ? opt.cur : ((S.setup.deck.pins || {})[deckPinStoreKey()] || {})[cell],
    groups = opt ? opt.groups : deckPickGroups(),
    put = opt ? opt.set : name => deckSetPin(cell, name);
  const m = document.createElement('div');
  m.id = 'ctxMenu';
  m.className = 'ctx';
  m.setAttribute('role', 'menu');
  m._back = el;
  m.innerHTML =
    `<div class="ctx-t">${esc(opt && opt.title ? opt.title : `Row ${r}, key ${c}`)}${cur ? ' · ' + esc(cur) : ''}</div>` +
    groups
      .map(
        ([g], i) =>
          `<button role="menuitem" aria-haspopup="true" data-dkg="${i}"><span>${esc(g)}</span><kbd>›</kbd></button>`
      )
      .join('') +
    (cur || (opt && opt.extra && opt.extra.length) ? '<div class="ctx-sep" role="separator"></div>' : '') +
    (opt && opt.extra
      ? opt.extra
          .map(
            (x, i) =>
              `<button role="menuitem" data-dkx="${i}"${x.tip ? ` title="${esc(x.tip)}"` : ''}><span>${esc(x.l)}</span></button>`
          )
          .join('')
      : '') +
    (cur ? '<button role="menuitem" class="danger" data-dkrm><span>Remove from this key</span></button>' : '');
  document.body.appendChild(m);
  const mr = m.getBoundingClientRect();
  m.style.left = Math.max(4, Math.min(x, innerWidth - mr.width - 4)) + 'px';
  m.style.top = Math.max(4, Math.min(y, innerHeight - mr.height - 4)) + 'px';
  let fly = null;
  const openGroup = (btn, focus) => {
    if (fly) fly.remove();
    m.querySelectorAll('[data-dkg]').forEach(b => b.classList.toggle('on', b === btn));
    const [, names] = groups[+btn.dataset.dkg];
    fly = document.createElement('div');
    fly.className = 'ctx';
    fly.setAttribute('role', 'menu');
    fly.style.maxHeight = '60vh';
    fly.style.overflowY = 'auto';
    fly.innerHTML = names
      .map(
        n =>
          `<button role="menuitem" data-dkpick="${esc(n)}" title="${esc(deckDesc(n))}"${n === cur ? ' disabled' : ''}><span>${esc(n)}</span></button>`
      )
      .join('');
    m.appendChild(fly);
    const br = btn.getBoundingClientRect(),
      menu = m.getBoundingClientRect(),
      fr = fly.getBoundingClientRect();
    const left = menu.right + fr.width + 4 <= innerWidth ? menu.right - 2 : Math.max(4, menu.left - fr.width + 2);
    fly.style.left = left + 'px';
    fly.style.top = Math.max(4, Math.min(br.top - 4, innerHeight - fr.height - 4)) + 'px';
    if (focus) {
      const f = fly.querySelector('button:not([disabled])');
      if (f) f.focus({ preventScroll: true });
    }
  };
  m.addEventListener('mouseover', e => {
    const g = e.target.closest('[data-dkg]');
    if (g && !g.classList.contains('on')) openGroup(g, false);
  });
  m.addEventListener('click', e => {
    const g = e.target.closest('[data-dkg]'),
      p = e.target.closest('[data-dkpick]');
    if (g) return openGroup(g, true);
    if (p && !p.disabled) {
      ctxClose();
      put(p.dataset.dkpick);
    } else if (e.target.closest('[data-dkrm]')) {
      ctxClose();
      put('');
    } else if (e.target.closest('[data-dkx]')) {
      const x = opt.extra[+e.target.closest('[data-dkx]').dataset.dkx];
      ctxClose();
      x.f();
    }
  });
  m.addEventListener('keydown', e => {
    const inFly = fly && fly.contains(document.activeElement),
      box = inFly ? fly : m,
      bs = [...box.querySelectorAll(':scope > button:not([disabled])')],
      i = bs.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      bs[(i + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length].focus();
    } else if (e.key === 'ArrowRight' && !inFly && document.activeElement.dataset.dkg != null) {
      e.preventDefault();
      openGroup(document.activeElement, true);
    } else if (e.key === 'ArrowLeft' && inFly) {
      e.preventDefault();
      const on = m.querySelector('[data-dkg].on');
      fly.remove();
      fly = null;
      if (on) on.focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      ctxClose();
    }
  });
  const f = m.querySelector('button');
  if (f) f.focus({ preventScroll: true });
}
// ---------- Stream Deck: conditions ----------
// Pins and page grids can have versions for a sub job or a pet: 'sub:WHM', 'pet:none', 'pet:any', 'pet:avatar',
// 'pet:Ifrit'. Stored as '<device>|<condition>' (pins) and '<page>|<condition>' (grids); the deck picks the match.
const DECK_COND_RE = /^(sub:[A-Z]{3}|pet:[A-Za-z' ]{2,20}|arts:(light|dark))$/;
const DECK_PETS = [
  'Carbuncle',
  'Cait Sith',
  'Fenrir',
  'Diabolos',
  'Ifrit',
  'Shiva',
  'Garuda',
  'Titan',
  'Ramuh',
  'Leviathan',
  'Siren',
  'Alexander',
  'Odin',
  'Atomos',
  'Fire Spirit',
  'Ice Spirit',
  'Air Spirit',
  'Earth Spirit',
  'Thunder Spirit',
  'Water Spirit',
  'Light Spirit',
  'Dark Spirit',
  'Luopan'
];
let deckPinCond = '',
  deckGridCond = '';
const deckCondLabel = c =>
  !c
    ? 'Always'
    : c.startsWith('sub:')
      ? 'Sub job ' + c.slice(4)
      : {
          'pet:none': 'No pet out',
          'pet:any': 'Any pet out',
          'pet:avatar': 'An avatar or spirit out',
          'arts:light': 'Light Arts or Addendum: White',
          'arts:dark': 'Dark Arts or Addendum: Black'
        }[c] || 'Pet: ' + c.slice(4);
function deckCondSelect(id, cur, used) {
  const opt = c =>
    `<option value="${esc(c)}"${c === cur ? ' selected' : ''}>${esc(deckCondLabel(c))}${c && used.has(c) ? ' ✓' : ''}</option>`;
  return `<select id="${id}">${opt('')}<optgroup label="Sub job">${JOBS.filter(j => j !== S.job)
    .map(j => opt('sub:' + j))
    .join(
      ''
    )}</optgroup>${S.job === 'SCH' || S.sub === 'SCH' ? `<optgroup label="Arts">${opt('arts:light')}${opt('arts:dark')}</optgroup>` : ''}<optgroup label="Pet">${['pet:none', 'pet:any', 'pet:avatar', ...DECK_PETS.map(n => 'pet:' + n)].map(opt).join('')}</optgroup></select>`;
}
const deckSplitKey = k => {
  const i = String(k).indexOf('|');
  return i < 0 ? [String(k), ''] : [String(k).slice(0, i), String(k).slice(i + 1)];
};
const deckPinStoreKey = () => (deckPinCond ? deckDevSel + '|' + deckPinCond : deckDevSel);
// pins showing for a device under a condition: the plain ones with that condition's on top
function deckPinsFor(dev, cond) {
  const p = S.setup.deck.pins || {};
  return Object.assign({}, p[dev] || {}, cond ? p[dev + '|' + cond] || {} : {});
}
// ---------- Stream Deck: pinned keys (overlay "pins") ----------
// One action on one physical key, per device model. Rows and columns are 1-based in the file.
const DECK_DEVICES = [
  ['xl', 'Stream Deck XL', 8, 4],
  ['galleon100', 'Galleon 100 SD', 3, 4],
  ['plus', 'Stream Deck +', 4, 2],
  ['standard', 'Stream Deck / MK.2', 5, 3],
  ['mini', 'Stream Deck Mini', 3, 2],
  ['neo', 'Stream Deck Neo', 4, 2]
];
function normDeckPins(v) {
  const out = {};
  if (!v || typeof v !== 'object') return out;
  for (const key of Object.keys(v).slice(0, 200)) {
    const [dev, cond] = deckSplitKey(key),
      d = DECK_DEVICES.find(x => x[0] === dev),
      src = v[key];
    if (!d || (cond && !DECK_COND_RE.test(cond)) || !src || typeof src !== 'object') continue;
    const [, , cols, rows] = d,
      cells = {};
    for (const k of Object.keys(src)) {
      const m = /^(\d+),(\d+)$/.exec(k),
        name = typeof src[k] === 'string' ? src[k].trim().slice(0, 60) : '';
      if (m && name && +m[1] >= 1 && +m[1] <= rows && +m[2] >= 1 && +m[2] <= cols) cells[k] = name;
    }
    if (Object.keys(cells).length) out[key] = cells;
  }
  return out;
}
const deckHasPins = () => !!(S.setup && S.setup.deck && Object.keys(S.setup.deck.pins || {}).length);
let deckDevSel = 'xl';
function deckPinsHtml() {
  const dev = DECK_DEVICES.find(d => d[0] === deckDevSel) || DECK_DEVICES[0],
    [key, , cols, rows] = dev,
    cells = (S.setup.deck.pins || {})[deckPinStoreKey()] || {},
    inherited = deckPinCond ? (S.setup.deck.pins || {})[key] || {} : {};
  let grid = '';
  for (let r = 1; r <= rows; r++) {
    grid += '<tr>';
    for (let c = 1; c <= cols; c++) {
      const n = cells[r + ',' + c],
        inh = !n && inherited[r + ',' + c];
      // keys look like deck keys; a pinned one can be dragged onto another key (they swap) or onto Remove
      grid += `<td style="padding:3px"><div role="button" tabindex="0" data-dkcell="${r},${c}"${n ? ' draggable="true"' : ''} title="${n ? esc(n) + ' · drag to move, right-click to change or remove' : 'Click to pick an action, or drag a pinned key here'}" style="width:84px;height:54px;border-radius:8px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.15;padding:3px;box-sizing:border-box;overflow:hidden;user-select:none;cursor:${n ? 'grab' : 'pointer'};background:${n ? '#1e293b' : '#111'};color:${n ? '#f1f5f9' : '#666'};border:2px solid ${n ? '#64748b' : '#333'}">${n ? esc(n) : inh ? `<span style="opacity:.55" title="From Always; pin something here to replace it">${esc(inh)}</span>` : '+'}</div></td>`;
    }
    grid += '</tr>';
  }
  return `<div class="deck-pins">
      <h4 style="margin:14px 0 4px">Pinned keys</h4>
      <p class="fine">Put an action on a key of your choice. It stays on that key on every page, and the other keys move around it. Lockstyle, the pages (Back, Magic, Abilities, Weapon Skills, Gear) and anything in the list work.</p>
      <div class="row setup-row"><label class="field">Device<select id="suDeckDev">${DECK_DEVICES.map(
        ([k, l, c, r]) =>
          `<option value="${k}"${k === key ? ' selected' : ''}>${esc(l)} (${c}×${r})${Object.keys(S.setup.deck.pins || {}).some(x => deckSplitKey(x)[0] === k) ? ' ✓' : ''}</option>`
      ).join('')}</select></label>
      <label class="field">When${deckCondSelect(
        'suDeckPinWhen',
        deckPinCond,
        new Set(
          Object.keys(S.setup.deck.pins || {})
            .filter(x => deckSplitKey(x)[0] === key)
            .map(x => deckSplitKey(x)[1])
        )
      )}</label>
      <label class="field">Pick an action${deckPinPickHtml()}</label>
      <label class="field">or type one<input id="suDeckPinName" list="dlDeckPin" value="${esc(deckPinArmed)}" placeholder="Chain Affinity" autocomplete="off"></label></div>
      <p class="fine">Then click the key it goes on. Right-click a key for every action by group, or to remove it. Drag keys to move or swap them.${deckPinCond ? ` These pins apply while <b>${esc(deckCondLabel(deckPinCond))}</b>, on top of the Always pins (shown faded).` : ' Use When to add pins that only apply with a sub job or a pet.'}</p>
      <table style="border-collapse:collapse;margin:6px 0">${grid}</table>
      ${Object.keys(cells).length ? '<div data-dktrash style="display:inline-block;margin:2px 0 6px;padding:8px 14px;border:2px dashed #7f1d1d;border-radius:8px;color:#fca5a5;font-size:12px">Drop a key here to remove it</div>' : ''}
      <datalist id="dlDeckPin">${[...new Set([...deckPinExtras(), ...deckNameOptions()])]
        .map(n => `<option value="${esc(n)}">`)
        .join('')}</datalist>
    </div>`;
}
// names that aren't spells or abilities: this file's deck keys and the deck's pages
const deckPinExtras = () => [
  ...deckModes().map(m => m.label || m.name),
  ...deckButtons().map(b => b.name),
  'Main page',
  ...deckEnsurePages().map(n => 'Page: ' + n)
];
function deckPinsClick(e) {
  const b = e.target.closest('[data-dkcell]');
  if (!b) return false;
  const d = S.setup.deck;
  d.pins = d.pins || {};
  const cells = (d.pins[deckPinStoreKey()] = d.pins[deckPinStoreKey()] || {}),
    k = b.dataset.dkcell,
    v = (($('#suDeckPinName') || {}).value || '').trim();
  if (v) {
    // put the picked action here, then start fresh for the next key
    deckPinArmed = '';
    cells[k] = v;
    S.setup = normSetup(S.setup);
    renderAll();
  } else if (cells[k]) toast('Right-click the key to change or remove it, or drag it to move it');
  else {
    const r = b.getBoundingClientRect();
    deckKeyMenu(r.left + 8, r.bottom + 2, b);
  }
  return true;
}
function deckPinsLua() {
  const q = s => luaStr(String(s), "'"),
    pins = (S.setup.deck && S.setup.deck.pins) || {},
    devs = Object.keys(pins);
  if (!devs.length) return [];
  return [
    '    pins = {',
    ...devs.map(dev => {
      const rows = Object.entries(pins[dev])
        .map(([rc, n]) => {
          const [r, c] = rc.split(',');
          return `            { row = ${r}, column = ${c}, name = ${q(n)} },`;
        })
        .join('\n');
      return `        [${q(dev)}] = {\n${rows}\n        },`;
    }),
    '    },'
  ];
}
// ---------- Stream Deck: key order for the deck's pages (overlay "layouts") ----------
// Each page gets an ordered list of action names ('-' = empty key, '|' = next row) and a list of names to hide.
// Anything not listed still shows, after the listed keys, starting on a new row.
function normDeckLayouts(v) {
  const out = {};
  if (!v || typeof v !== 'object') return out;
  const list = a =>
    (Array.isArray(a) ? a : [])
      .filter(x => typeof x === 'string' && x.trim())
      .map(x => x.trim().slice(0, 60))
      .slice(0, 96);
  for (const k of Object.keys(v).slice(0, 64)) {
    if (!/^[A-Za-z][\w.]{0,40}$/.test(k)) continue;
    const order = list(v[k] && v[k].order),
      hide = list(v[k] && v[k].hide).filter(x => x !== '-' && x !== '|');
    if (order.length || hide.length) out[k] = { order, hide };
  }
  return out;
}
const deckHasLayouts = () => !!(S.setup && S.setup.deck && Object.keys(S.setup.deck.layouts || {}).length);
// the deck's pages for this job, by their names without the job ("WeaponSkills" for WAR.WeaponSkills)
// Your own pages for this job, first = main page. Grids made with the old built-in pages become pages of their own.
const DECK_OLD_PAGES = {
  Main: 'Main Page',
  Default: 'Main Page',
  LightArts: 'Light Arts',
  DarkArts: 'Dark Arts',
  AddendumWhite: 'Light Arts',
  AddendumBlack: 'Dark Arts',
  WeaponSkills: 'Weapon Skills',
  Abilities: 'Abilities',
  BlueMagic: 'Blue Magic',
  Gear: 'Gear',
  'Magic.Healing': 'Healing',
  'Magic.Enhancing': 'Enhancing',
  'Magic.Enfeebling': 'Enfeebling',
  'Magic.Elemental': 'Elemental',
  'Magic.Dark': 'Dark',
  'Magic.Divine': 'Divine'
};
function deckEnsurePages() {
  const d = S.setup.deck;
  if (d.pages && d.pages.length) return d.pages;
  const found = [];
  for (const dev of Object.keys(d.grids || {})) {
    const pages = d.grids[dev],
      renamed = {};
    for (const key of Object.keys(pages)) {
      const [base, cond] = deckSplitKey(key),
        name = DECK_OLD_PAGES[base] || base;
      if (!found.includes(name)) found.push(name);
      renamed[cond ? name + '|' + cond : name] = pages[key];
    }
    d.grids[dev] = renamed;
  }
  // every setup starts on a Main Page; old layouts follow it as pages of their own
  d.pages = ['Main Page', ...found.filter(n => n !== 'Main Page')];
  return d.pages;
}
function deckPages() {
  return deckEnsurePages().map((n, i) => [n, i === 0 ? n + ' (main page)' : n]);
}
let deckPageSel = null;
const deckPageNow = () => {
  const pages = deckPages();
  if (!deckPageSel || !pages.some(p => p[0] === deckPageSel)) deckPageSel = pages[0][0];
  return deckPageSel;
};
function deckLayoutOf(page) {
  const d = S.setup.deck;
  d.layouts = d.layouts || {};
  if (!d.layouts[page]) d.layouts[page] = { order: [], hide: [] };
  return d.layouts[page];
}
// names the deck can show for this job: weapon skills, job abilities and spells
function deckNameOptions() {
  const mj = jobId(S.job),
    names = new Set();
  for (const w of wsForJob()) names.add(w.n);
  for (const a of META.ja || []) if (a[2] === mj) names.add(a[0]);
  for (const n of spellsForJob()) names.add(n);
  return [...names].sort(az);
}
function deckLayoutHtml() {
  const page = deckPageNow(),
    lay = (S.setup.deck.layouts || {})[page] || { order: [], hide: [] },
    lab = x => (x === '-' ? '<i>empty key</i>' : x === '|' ? '<i>new row</i>' : esc(x));
  return `<div class="deck-layout">
      <h4 style="margin:12px 0 4px">Key order</h4>
      <p class="fine">Put the keys you look for most where you want them. Drag the rows or use the arrows. Keys you don’t list still show, after these, on a new row.</p>
      <div class="row setup-row"><label class="field">Page<select id="suDeckPage">${deckPages()
        .map(
          ([k, l]) =>
            `<option value="${esc(k)}"${k === page ? ' selected' : ''}>${esc(l)}${(S.setup.deck.layouts || {})[k] ? ' ✓' : ''}</option>`
        )
        .join('')}</select></label></div>
      ${
        lay.order.length
          ? `<ol class="deck-order" style="margin:6px 0;padding-left:22px">${lay.order
              .map(
                (x, i) =>
                  `<li data-dki="${i}" draggable="true" style="cursor:grab;padding:2px 0"><span style="display:inline-block;min-width:180px">${lab(x)}</span><button class="mini" data-dkmv="-1" aria-label="Move up">▲</button><button class="mini" data-dkmv="1" aria-label="Move down">▼</button><button class="x sm" data-dkdel aria-label="Remove">×</button></li>`
              )
              .join('')}</ol>`
          : '<p class="fine">No order set for this page: the deck arranges it.</p>'
      }
      <div class="row setup-row"><label class="field">Add a key<input id="suDeckName" list="dlDeckNames" placeholder="Savage Blade" autocomplete="off"></label><button class="mini" id="suDeckAdd" style="align-self:end">+ Add</button><button class="mini" id="suDeckGap" style="align-self:end">+ Empty key</button><button class="mini" id="suDeckRow" style="align-self:end">+ New row</button></div>
      <div class="row setup-row"><label class="field">Hide a key<input id="suDeckHideName" list="dlDeckNames" placeholder="Fast Blade" autocomplete="off"></label><button class="mini" id="suDeckHide" style="align-self:end">+ Hide</button></div>
      ${lay.hide.length ? `<p class="fine">Hidden on this page: ${lay.hide.map((x, i) => `<span class="chip">${esc(x)} <button class="x sm" data-dkunhide="${i}" aria-label="Show ${esc(x)} again">×</button></span>`).join(' ')}</p>` : ''}
      <datalist id="dlDeckNames">${deckNameOptions()
        .map(n => `<option value="${esc(n)}">`)
        .join('')}</datalist>
    </div>`;
}
function deckLayoutLua() {
  const q = s => luaStr(String(s), "'"),
    lays = (S.setup.deck && S.setup.deck.layouts) || {},
    keys = Object.keys(lays);
  if (!keys.length) return [];
  return [
    '    layouts = {',
    ...keys.map(
      k =>
        `        [${q(k)}] = {\n            order = { ${lays[k].order.map(q).join(', ')} },\n            hide = { ${lays[k].hide.map(q).join(', ')} },\n        },`
    ),
    '    },'
  ];
}
// clicks and drags in the Key order editor; returns true when it handled the click
function deckLayoutClick(e) {
  const t = e.target,
    page = deckPageNow();
  const li = t.closest('[data-dki]');
  const add = v => {
    const lay = deckLayoutOf(page);
    lay.order.push(v);
  };
  if (t.id === 'suDeckAdd') {
    const v = ($('#suDeckName').value || '').trim();
    if (!v) return (toast('Type a weapon skill, ability or spell name'), true);
    add(v);
  } else if (t.id === 'suDeckGap') add('-');
  else if (t.id === 'suDeckRow') add('|');
  else if (t.id === 'suDeckHide') {
    const v = ($('#suDeckHideName').value || '').trim();
    if (!v) return true;
    const lay = deckLayoutOf(page);
    if (!lay.hide.includes(v)) lay.hide.push(v);
  } else if (t.dataset.dkunhide != null) deckLayoutOf(page).hide.splice(+t.dataset.dkunhide, 1);
  else if (li && t.dataset.dkmv) {
    const o = deckLayoutOf(page).order,
      i = +li.dataset.dki,
      j = i + +t.dataset.dkmv;
    if (j < 0 || j >= o.length) return true;
    [o[i], o[j]] = [o[j], o[i]];
  } else if (li && t.closest('[data-dkdel]')) deckLayoutOf(page).order.splice(+li.dataset.dki, 1);
  else return false;
  S.setup = normSetup(S.setup);
  renderAll();
  return true;
}
function bindDeckLayout(ed) {
  // pinned keys: drag one onto another key to move it (they swap), or onto the Remove box
  let pinFrom = null;
  const near = (e, sel) => e.target.closest && e.target.closest(sel);
  ed.addEventListener('dragstart', e => {
    const c = S.view === 'deck' && near(e, '[data-dkcell][draggable]');
    if (!c) return;
    pinFrom = c.dataset.dkcell;
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', pinFrom);
    } catch (x) {}
  });
  ed.addEventListener('dragover', e => {
    if (pinFrom != null && (near(e, '[data-dkcell]') || near(e, '[data-dktrash]'))) e.preventDefault();
  });
  ed.addEventListener('drop', e => {
    if (pinFrom == null) return;
    const to = near(e, '[data-dkcell]'),
      trash = near(e, '[data-dktrash]');
    if (!to && !trash) return;
    e.preventDefault();
    const d = S.setup.deck,
      cells = (d.pins = d.pins || {})[deckPinStoreKey()] || {};
    const moving = cells[pinFrom];
    if (trash) delete cells[pinFrom];
    else if (to.dataset.dkcell !== pinFrom) {
      const there = cells[to.dataset.dkcell];
      cells[to.dataset.dkcell] = moving;
      if (there) cells[pinFrom] = there;
      else delete cells[pinFrom];
    }
    d.pins[deckPinStoreKey()] = cells;
    pinFrom = null;
    S.setup = normSetup(S.setup);
    renderAll();
  });
  ed.addEventListener('dragend', () => (pinFrom = null));
  // menu keys: drag rows into order
  let menuFrom = null;
  ed.addEventListener('dragstart', e => {
    const li = S.view === 'deck' && near(e, '[data-dkmenu]');
    if (li) {
      menuFrom = +li.dataset.dkmenu;
      e.dataTransfer.effectAllowed = 'move';
    }
  });
  ed.addEventListener('dragover', e => {
    if (menuFrom != null && near(e, '[data-dkmenu]')) e.preventDefault();
  });
  ed.addEventListener('drop', e => {
    const li = menuFrom != null && near(e, '[data-dkmenu]');
    if (!li) return;
    e.preventDefault();
    const from = menuFrom;
    menuFrom = null;
    deckMenuMove(from, +li.dataset.dkmenu);
  });
  ed.addEventListener('dragend', () => (menuFrom = null));
  let from = null;
  ed.addEventListener('dragstart', e => {
    const li = S.view === 'deck' && e.target.closest && e.target.closest('[data-dki]');
    if (!li) return;
    from = +li.dataset.dki;
    e.dataTransfer.effectAllowed = 'move';
  });
  ed.addEventListener('dragover', e => {
    if (from != null && e.target.closest && e.target.closest('[data-dki]')) e.preventDefault();
  });
  ed.addEventListener('drop', e => {
    const li = from != null && e.target.closest && e.target.closest('[data-dki]');
    if (!li) return;
    e.preventDefault();
    const o = deckLayoutOf(deckPageNow()).order,
      to = +li.dataset.dki;
    const [moved] = o.splice(from, 1);
    o.splice(to, 0, moved);
    from = null;
    S.setup = normSetup(S.setup);
    renderAll();
  });
  ed.addEventListener('dragend', () => (from = null));
}
// ---------- Stream Deck: an overlay file for FFXIStreamDeck, and mode reporting in the job file ----------
// FFXIStreamDeck builds its pages from the game; the overlay only adds a Gear page with your modes (showing their
// current values) and Swapsmith commands. The job file tells the deck when a mode changes: //ffxisd gearmode <mode> <value>.
const deckOn = () => !!(S.setup && S.setup.deck && S.setup.deck.on);
// Swapsmith's own commands, as the word after "gs c" or "/lac fwd"
function ssCommandWords(L) {
  const sc = [];
  const info = sharedInfo();
  if (info) for (const n of info.names) sc.push(['gear ' + n, 'Any-job: ' + n]);
  if (info) sc.push(['gear off', 'Any-job gear off']);
  if (wsetsOn()) {
    sc.push(['weapons', 'Next weapon set']);
    for (const x of weaponSets()) sc.push(['weapons ' + x.name, 'Weapons: ' + x.name]);
  }
  if (convOn()) sc.push(['convert', 'Cure up, then Convert']);
  if (thOn())
    sc.push(
      ['th', 'Treasure Hunter: next mode'],
      ['th tag', 'Treasure Hunter: tag'],
      ['th full', 'Treasure Hunter: full time'],
      ['th off', 'Treasure Hunter: off']
    );
  if (jugOn()) sc.push(['jug', 'Next jug']);
  for (const r of S.rules || [])
    for (const c of ruleConds(r))
      if (c.t === 'lock' && lockName(c.v))
        sc.push([
          !L && S.format === 'mote' ? `toggle ${lockName(c.v)}` : lockName(c.v).toLowerCase(),
          'Switch: ' + lockName(c.v)
        ]);
  return sc;
}
// the modes a deck key can cycle: { name, label, values (cycle order, first is the default), cycle }
function deckModes() {
  const L = isLac(),
    out = [];
  if (S.format === 'mote') {
    let lists = {};
    if (S.source && S.modes) lists = S.modes;
    else
      for (const line of inferModes()) {
        const m = /state\.(\w+?)Mode:options\((.*)\)/.exec(line);
        if (m) lists[m[1]] = (m[2].match(/'[^']*'|"[^"]*"/g) || []).map(x => x.slice(1, -1));
      }
    for (const [n, vals] of Object.entries(lists))
      if (vals && vals.length) out.push({ name: n + 'Mode', label: n, values: vals, cycle: `gs c cycle ${n}Mode` });
  } else if (!S.source) {
    // the acc / dt switches in files Swapsmith writes
    if (L)
      out.push(
        { name: 'Acc', label: 'Acc', values: ['Off', 'On'], cycle: '/lac fwd acc' },
        { name: 'DT', label: 'DT', values: ['Off', 'On'], cycle: '/lac fwd dt' }
      );
    else
      out.push(
        { name: 'Offense', label: 'Offense', values: ['Normal', 'Acc'], cycle: 'gs c acc' },
        { name: 'DT', label: 'DT', values: ['Off', 'On'], cycle: 'gs c dt' }
      );
  }
  if (wsetsOn() && !L)
    out.push({ name: 'Weapons', label: 'Weapons', values: weaponSets().map(x => x.name), cycle: 'gs c weapons' });
  return out;
}
function deckButtons() {
  const L = isLac(),
    asMode = wsetsOn() && !L,
    lk = S.setup && S.setup.lock;
  const out = ssCommandWords(L)
    .filter(([w]) => !(asMode && w === 'weapons'))
    .map(([w, label]) => ({ name: label, command: (L ? '/lac fwd ' : 'gs c ') + w }));
  // put your look back on (after a zone or a /lockstyle off)
  if (lk && lk.on) {
    if (lk.mode === 'set' && lockSetSt()) {
      if (!L) out.push({ name: 'Lockstyle', command: 'gs c ss_look' });
    } else out.push({ name: 'Lockstyle', command: '/lockstyleset ' + lk.set });
  }
  return out;
}
const deckFileName = () => (S.charName ? charNameOf() + '_' : '') + S.job + '.lua';
function deckOverlayLua() {
  const q = s => luaStr(String(s), "'"),
    modes = deckModes(),
    buttons = deckButtons();
  return [
    `-- FFXIStreamDeck overlay · ${S.charName ? charNameOf() + ' · ' : ''}${JOB_NAMES[S.job]} (${S.job}) · built with Swapsmith`,
    '-- Your deck pages, pinned keys and Gear keys. Format: docs/overlay-format.md in FFXIStreamDeck.',
    'return {',
    '    version = 1,',
    "    generator = 'Swapsmith',",
    '    modes = {',
    ...modes.map(
      m =>
        `        { name = ${q(m.name)}, label = ${q(m.label || m.name)}, values = { ${m.values.map(q).join(', ')} }, cycle = ${q(m.cycle)} },`
    ),
    '    },',
    '    buttons = {',
    ...buttons.map(b => `        { name = ${q(b.name)}, command = ${q(b.command)} },`),
    '    },',
    // your own pages: the deck shows these instead of its built-in ones
    `    pages = { ${deckEnsurePages().map(q).join(', ')} },`,
    ...deckPinsLua(),
    ...deckGridLua(),
    ...deckPartyLua(),
    '}',
    ''
  ].join('\n');
}
// LuAshitacast: nothing to add yet. The Ashita version of FFXIStreamDeck isn't out, and an unknown /ffxisd would
// show a command error in game. The deck still moves the shown value when you press a mode key.
function deckLua(fmt) {
  if (fmt === 'lac') return [];
  const mote = S.format === 'mote',
    W = wsetsOn(),
    gen = !S.source;
  const head = [
    '-- Stream Deck: tell FFXIStreamDeck when a mode changes, so its Gear page shows the current value',
    `local function ss_deck(m, v) send_command('ffxisd gearmode "' .. tostring(m) .. '" "' .. tostring(v) .. '"') end`
  ];
  if (mote) {
    const out = head.concat([
      'local ss_deck_prev = { state = job_state_change, cmd = job_self_command }',
      'function job_state_change(field, new_value, old_value)',
      '    if ss_deck_prev.state then ss_deck_prev.state(field, new_value, old_value) end',
      '    ss_deck(field, new_value)',
      'end'
    ]);
    if (W)
      out.push(
        'function job_self_command(cmdParams, eventArgs)',
        '    if ss_deck_prev.cmd then ss_deck_prev.cmd(cmdParams, eventArgs) end',
        "    if ss_wset then ss_deck('Weapons', ss_wset) end",
        'end'
      );
    return out;
  }
  if (!gen && !W) return [];
  return head.concat([
    'local ss_deck_prev = { cmd = self_command }',
    'function self_command(cmd)',
    '    if ss_deck_prev.cmd then ss_deck_prev.cmd(cmd) end',
    ...(gen
      ? [
          "    if type(modes) == 'table' then ss_deck('Offense', modes.offense); ss_deck('DT', modes.dt and 'On' or 'Off') end"
        ]
      : []),
    ...(W ? ["    if ss_wset then ss_deck('Weapons', ss_wset) end"] : []),
    'end'
  ]);
}
async function deckWrite() {
  const text = deckOverlayLua(),
    L = isLac(),
    name = deckFileName();
  if (DESK) {
    try {
      if (!(await deskNeed(L ? 'ashita' : 'windower'))) return;
      const res = await DESK.write(L ? 'deckash' : 'deck', name, text);
      deskModal(
        'Saved',
        '',
        `<p>Saved <code>${esc(res.path)}</code>.</p>${res.backup ? `<p class="fine">Your old file is kept at <code>${esc(res.backup)}</code>.</p>` : ''}
        <p>${L ? 'The Ashita version of FFXIStreamDeck will read it from there.' : 'In game: <code>//ffxisd overlay reload</code>, then open the Gear page on the deck.'}</p>`,
        [{ id: 'ok', label: 'OK', primary: true }],
        async () => false
      );
    } catch (e) {
      deskErr(e);
    }
    return;
  }
  if (DLAPI) {
    try {
      await DLAPI.save({ filename: name, data: new Blob([text], { type: 'text/plain' }) });
    } catch (e) {}
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied the deck file');
  } catch (e) {
    toast('Couldn’t copy the deck file');
  }
}
function setupLua(fmt) {
  const st = S.setup;
  return (st.macro.on || st.lock.on || holActive() ? macroLockLua(fmt) : [])
    .concat(st.weap.on ? weapLua(fmt) : [])
    .concat(wsetsOn() ? wsetsLua(fmt) : [])
    .concat(jugOn() ? jugLua(fmt) : [])
    .concat(convOn() ? convLua(fmt) : [])
    .concat(thOn() ? thLua(fmt) : [])
    .concat(sharedUseOn() ? sharedUseLua(fmt) : [])
    .concat(pagesOn() ? pagesLua(fmt) : [])
    .concat(siphOn() ? siphLua(fmt) : [])
    .concat(rollOn() ? rollLua() : [])
    .concat(ulsOn() ? ulsLua(fmt) : [])
    .concat(tiersOn() ? tiersLua(fmt) : [])
    .concat(deckOn() ? deckLua(fmt) : []);
}
// weapon sets: a command switches between them, the file picks the dual-wield one when your jobs can dual wield,
// and idle and engaged put the chosen weapons back after anything else swapped them
function wsetsLua(fmt) {
  const L = fmt === 'lac',
    mote = S.format === 'mote',
    ws = weaponSets().map(x => x.name),
    d = wsetDefaults();
  const list = ws.map(n => luaStr(n, "'")).join(', ');
  const dwT = TRAIT_DW.reduce((m, [j, lv]) => (m[j] == null || lv < m[j] ? Object.assign(m, { [j]: lv }) : m), {});
  const dwLua = Object.entries(dwT)
    .map(([j, lv]) => `${j} = ${lv}`)
    .join(', ');
  const head = [
    `-- Weapon sets: ${wsetCmd()} switches to the next one, ${wsetCmd()} <name> picks one (${ws.join(', ')}).`,
    `-- Picked for you when the file loads and when the sub job changes: ${d.dw} when you can dual wield, ${d.other} otherwise.`
  ];
  if (L)
    return head.concat([
      'do',
      `    local ss_wsets = { ${list} }`,
      `    local ss_wset_dw, ss_wset_other = ${luaStr(d.dw, "'")}, ${luaStr(d.other, "'")}`,
      `    local ss_dw_lv = { ${dwLua} }`,
      '    local ss_wset, ss_wset_sub = nil, nil',
      "    local function ss_wset_set(n) local k = 'Weapons_' .. n; return (profile.Sets and profile.Sets[k]) or (sets and sets[k]) end",
      '    local function ss_can_dw(p)',
      "        if p.MainJob == 'BLU' or (ss_dw_lv[p.MainJob] and (p.MainJobLevel or 0) >= ss_dw_lv[p.MainJob]) then return true end",
      "        return (p.SubJob == 'NIN' and (p.SubJobLevel or 0) >= 10) or (p.SubJob == 'DNC' and (p.SubJobLevel or 0) >= 20)",
      '    end',
      '    local function ss_wset_force(n, say)',
      '        local set = ss_wset_set(n); if set == nil then return end',
      '        ss_wset = n',
      '        local relock = ss_weap_is_locked and ss_weap_is_locked()',
      '        if relock then for _, s in ipairs(ss_weap_lock_slots) do gFunc.Enable(s) end end',
      '        gFunc.ForceEquipSet(set)',
      '        if relock then for _, s in ipairs(ss_weap_lock_slots) do gFunc.Disable(s) end end',
      "        if say then gFunc.Message('Weapons: ' .. n) end",
      '    end',
      '    local ss_prev_default, ss_prev_cmd_ws = profile.HandleDefault, profile.HandleCommand',
      '    profile.HandleDefault = function(...)',
      '        if ss_prev_default then ss_prev_default(...) end',
      '        local p = gData.GetPlayer(); if p == nil or p.MainJob == nil then return end',
      '        local sig = tostring(p.SubJob) .. (p.SubJobLevel or 0)',
      '        if sig ~= ss_wset_sub then ss_wset_sub = sig; ss_wset_force(ss_can_dw(p) and ss_wset_dw or ss_wset_other, true); return end',
      '        local set = ss_wset and ss_wset_set(ss_wset); if set then gFunc.EquipSet(set) end',
      '    end',
      '    profile.HandleCommand = function(args)',
      "        if args and args[1] and args[1]:lower() == 'weapons' then",
      '            local want = args[2] and args[2]:lower()',
      '            local pick = nil',
      '            for i, n in ipairs(ss_wsets) do',
      '                if want and n:lower() == want then pick = n end',
      '                if not want and n == ss_wset then pick = ss_wsets[i % #ss_wsets + 1] end',
      '            end',
      '            pick = pick or (not want and ss_wsets[1]) or nil',
      "            if pick then ss_wset_force(pick, true) else gFunc.Message('No weapon set named ' .. tostring(args[2]) .. '. Sets: ' .. table.concat(ss_wsets, ', ')) end",
      '            return',
      '        end',
      '        if ss_prev_cmd_ws then ss_prev_cmd_ws(args) end',
      '    end',
      'end'
    ]);
  const out = head.concat([
    `local ss_wsets = { ${list} }`,
    `local ss_wset_dw, ss_wset_other = ${luaStr(d.dw, "'")}, ${luaStr(d.other, "'")}`,
    `local ss_dw_lv = { ${dwLua} }`,
    'ss_wset = nil',
    'local function ss_wset_set(n) return n and sets.weapons and sets.weapons[n] end',
    'local function ss_can_dw()',
    "    if player.main_job == 'BLU' or (ss_dw_lv[player.main_job] and (player.main_job_level or 0) >= ss_dw_lv[player.main_job]) then return true end",
    "    return (player.sub_job == 'NIN' and (player.sub_job_level or 0) >= 10) or (player.sub_job == 'DNC' and (player.sub_job_level or 0) >= 20)",
    'end',
    '-- an explicit switch gets past "Keep weapons" for a moment, then locks again',
    'local function ss_wset_force(n)',
    '    local set = ss_wset_set(n); if not set then return end',
    '    ss_wset = n',
    '    local relock = ss_weap_is_locked and ss_weap_is_locked()',
    '    if relock then enable(unpack(ss_weap_lock_slots)) end',
    '    equip(set)',
    '    if relock then disable(unpack(ss_weap_lock_slots)) end',
    "    add_to_chat(122, 'Weapons: ' .. n)",
    'end',
    'local function ss_wset_command(word, arg)',
    "    if word == 'ss_wset_init' then ss_wset_force(ss_can_dw() and ss_wset_dw or ss_wset_other) return true end",
    "    if word ~= 'weapons' then return false end",
    '    local want = arg and arg:lower()',
    '    local pick = nil',
    '    for i, n in ipairs(ss_wsets) do',
    '        if want and n:lower() == want then pick = n end',
    '        if not want and n == ss_wset then pick = ss_wsets[i % #ss_wsets + 1] end',
    '    end',
    '    pick = pick or (not want and ss_wsets[1]) or nil',
    "    if pick then ss_wset_force(pick) else add_to_chat(123, 'No weapon set named ' .. tostring(arg) .. '. Sets: ' .. table.concat(ss_wsets, ', ')) end",
    '    return true',
    'end',
    "send_command('wait 2; gs c ss_wset_init')"
  ]);
  if (mote)
    out.push(
      'local ss_wset_prev = { cmd = job_self_command, sub = job_sub_job_change, idle = customize_idle_set, melee = customize_melee_set }',
      'function job_self_command(cmdParams, eventArgs)',
      "    if ss_wset_command((cmdParams[1] or ''):lower(), cmdParams[2]) then eventArgs.handled = true return end",
      '    if ss_wset_prev.cmd then ss_wset_prev.cmd(cmdParams, eventArgs) end',
      'end',
      'function job_sub_job_change(newSubjob, oldSubjob)',
      '    if ss_wset_prev.sub then ss_wset_prev.sub(newSubjob, oldSubjob) end',
      "    send_command('wait 2; gs c ss_wset_init')",
      'end',
      'function customize_idle_set(idleSet)',
      '    if ss_wset_prev.idle then idleSet = ss_wset_prev.idle(idleSet) end',
      '    local w = ss_wset_set(ss_wset)',
      '    return w and set_combine(idleSet, w) or idleSet',
      'end',
      'function customize_melee_set(meleeSet)',
      '    if ss_wset_prev.melee then meleeSet = ss_wset_prev.melee(meleeSet) end',
      '    local w = ss_wset_set(ss_wset)',
      '    return w and set_combine(meleeSet, w) or meleeSet',
      'end'
    );
  else
    out.push(
      'local ss_wset_prev = { cmd = self_command, sub = sub_job_change, aftercast = aftercast, status = status_change }',
      'function self_command(cmd)',
      "    local word, arg = (type(cmd) == 'string' and cmd or ''):match('^(%S*)%s*(.-)%s*$')",
      "    if ss_wset_command(word:lower(), arg ~= '' and arg or nil) then return end",
      '    if ss_wset_prev.cmd then ss_wset_prev.cmd(cmd) end',
      'end',
      'function sub_job_change(new, old)',
      '    if ss_wset_prev.sub then ss_wset_prev.sub(new, old) end',
      "    send_command('wait 2; gs c ss_wset_init')",
      'end',
      '-- after an action and on status changes, put the chosen weapons back (a spell set with a staff swaps them otherwise)',
      'function aftercast(spell, action)',
      '    if ss_wset_prev.aftercast then ss_wset_prev.aftercast(spell, action) end',
      '    local w = ss_wset_set(ss_wset); if w then equip(w) end',
      'end',
      'function status_change(new, old)',
      '    if ss_wset_prev.status then ss_wset_prev.status(new, old) end',
      '    local w = ss_wset_set(ss_wset); if w then equip(w) end',
      'end'
    );
  return out;
}
// keep weapons from swapping while engaged (or while holding TP), so casting doesn't cost TP
function weapLua(fmt) {
  const w = S.setup.weap,
    L = fmt === 'lac';
  const names = w.slots.map(s => (L ? { main: 'Main', sub: 'Sub', range: 'Range', ammo: 'Ammo' }[s] : s));
  const desc = `-- Keep weapons: ${w.slots.join(', ')} stay put while engaged${w.when === 'tp' ? ' or while TP is ' + w.tp + '+' : ''}`;
  if (L)
    return [
      desc,
      'do',
      `    local ss_weap_slots = { ${names.map(n => luaStr(n, "'")).join(', ')} }`,
      '    local ss_weap_locked = false',
      '    ss_weap_is_locked = function() return ss_weap_locked end',
      '    ss_weap_lock_slots = ss_weap_slots',
      '    local function ss_weap_check()',
      '        local p = gData.GetPlayer(); if p == nil then return end',
      `        local want = p.Status == 'Engaged'${w.when === 'tp' ? ` or (p.TP or 0) >= ${w.tp}` : ''}`,
      '        if want ~= ss_weap_locked then',
      '            ss_weap_locked = want',
      '            for _, s in ipairs(ss_weap_slots) do if want then gFunc.Disable(s) else gFunc.Enable(s) end end',
      '        end',
      '    end',
      "    for _, h in ipairs({'HandleDefault', 'HandlePrecast', 'HandleMidcast', 'HandleWeaponskill', 'HandleAbility', 'HandlePreshot', 'HandleMidshot'}) do",
      '        local prev = profile[h]',
      '        profile[h] = function(...) ss_weap_check(); if prev then return prev(...) end end',
      '    end',
      '    local ss_prev_unload = profile.OnUnload',
      '    profile.OnUnload = function() for _, s in ipairs(ss_weap_slots) do gFunc.Enable(s) end if ss_prev_unload then ss_prev_unload() end end',
      'end'
    ];
  const mote = S.format === 'mote';
  const out = [
    desc,
    `local ss_weap_slots = { ${names.map(n => luaStr(n, "'")).join(', ')} }`,
    'local ss_weap_locked = false',
    'function ss_weap_is_locked() return ss_weap_locked end',
    'ss_weap_lock_slots = ss_weap_slots',
    'local function ss_weap_check(status)',
    '    status = status or player.status',
    `    local want = status == 'Engaged'${w.when === 'tp' ? ` or (player.tp or 0) >= ${w.tp}` : ''}`,
    '    if want ~= ss_weap_locked then',
    '        ss_weap_locked = want',
    '        if want then disable(unpack(ss_weap_slots)) else enable(unpack(ss_weap_slots)) end',
    '    end',
    'end'
  ];
  if (mote)
    out.push(
      'local ss_weap_prev = { precast = job_precast, status = job_status_change, unload = user_unload }',
      'function job_precast(spell, action, spellMap, eventArgs)',
      '    ss_weap_check()',
      '    if ss_weap_prev.precast then ss_weap_prev.precast(spell, action, spellMap, eventArgs) end',
      'end',
      'function job_status_change(newStatus, oldStatus, eventArgs)',
      '    ss_weap_check(newStatus)',
      '    if ss_weap_prev.status then ss_weap_prev.status(newStatus, oldStatus, eventArgs) end',
      'end',
      '-- Mote runs user_unload instead of job_file_unload when both exist, so call whichever you had',
      'function user_unload()',
      '    enable(unpack(ss_weap_slots))',
      '    if ss_weap_prev.unload then ss_weap_prev.unload() elseif job_file_unload then job_file_unload() end',
      'end'
    );
  else
    out.push(
      'local ss_weap_prev = { precast = precast, status = status_change, unload = file_unload }',
      'function precast(spell, action)',
      '    ss_weap_check()',
      '    if ss_weap_prev.precast then ss_weap_prev.precast(spell, action) end',
      'end',
      'function status_change(new, old)',
      '    ss_weap_check(new)',
      '    if ss_weap_prev.status then ss_weap_prev.status(new, old) end',
      'end',
      'function file_unload(new_job)',
      '    enable(unpack(ss_weap_slots))',
      '    if ss_weap_prev.unload then ss_weap_prev.unload(new_job) end',
      'end'
    );
  return out;
}
// ---------- your character in a look (desktop app: reads the game's own model files) ----------
const LOOKVIEW_KEY = () => 'swapsmith.lookview.' + (S.charName || '');
function lookViewPref() {
  try {
    const p = Object.assign(
      { race: S.race ? String(S.race) : '5', face: 10 },
      JSON.parse(localStorage.getItem(LOOKVIEW_KEY()) || '{}')
    );
    if (!/^[1-8]$/.test(String(p.race))) p.race = '5'; // older saves said 'tarutaru_m'
    p.race = String(p.race);
    return p;
  } catch (e) {
    return { race: '5', face: 10 };
  }
}
function lookViewSave(p) {
  try {
    localStorage.setItem(LOOKVIEW_KEY(), JSON.stringify(p));
  } catch (e) {}
}
let MODELS = null; // item name -> its model number (models.json, from LandSandBoat's equipment table)
async function loadModels() {
  if (!MODELS) {
    const r = await fetch('models.json?v=' + APPV);
    MODELS = await r.json();
  }
  return MODELS;
}
function loadXiView() {
  return window.XI
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'xiview.js?v=' + APPV;
        s.onload = ok;
        s.onerror = () => no(new Error('Couldn’t load the viewer'));
        document.head.appendChild(s);
      });
}
const XI_CACHE = { index: null, files: new Map() };
let GAMEMODELS = null; // per race: skeleton, motions, faces and gear model paths (gamemodels.json)
async function loadGameModels() {
  if (!GAMEMODELS) {
    const r = await fetch('gamemodels.json?v=' + APPV);
    GAMEMODELS = await r.json();
  }
  return GAMEMODELS;
}
// read a game file: by its path in the game folder ("ROM/27/82"), or by its file number through the game's own index
async function xiRead(fid) {
  if (fid == null) return null;
  if (typeof fid === 'string') {
    if (!XI_CACHE.files.has(fid)) XI_CACHE.files.set(fid, await DESK.readBytes('game', fid + '.DAT'));
    return XI_CACHE.files.get(fid);
  }
  if (!XI_CACHE.index) XI_CACHE.index = await XI.index(p => DESK.readBytes('game', p));
  const p = XI_CACHE.index.get(fid);
  if (!p) return null;
  if (!XI_CACHE.files.has(p)) XI_CACHE.files.set(p, await DESK.readBytes('game', p));
  return XI_CACHE.files.get(p);
}
// the character in this gear: what to draw, and what couldn't be shown
async function xiBuild(gear, pref) {
  await loadXiView();
  const M = await loadModels(),
    G = await loadGameModels(),
    R = G.races[pref.race] || G.races['5'],
    skelFile = await xiRead(R.skeleton),
    parts = XI.chunks(skelFile),
    // standing at ease, as in town: the idle motions idl0 (legs), idl1 (arms and body) and idl2 (the rest), each
    // in one of the race's idle files, first frame. Each bone may also be scaled (the fingers curl into fists).
    pose = {};
  for (const f of R.idle || []) {
    const u8 = f === R.skeleton ? skelFile : await xiRead(f);
    for (const c of u8 ? XI.chunks(u8) : [])
      if (c.type === 43 && /^idl[012]$/.test(c.name) && !pose['_' + c.name]) {
        pose['_' + c.name] = 1;
        Object.assign(pose, XI.motion(c.body, 0));
      }
  }
  const skel = XI.skeleton(parts.find(c => c.type === 41).body, pose);
  const files = [await xiRead(R.faces[pref.face] || R.faces[0])],
    missing = [];
  // each slot's model number; gear that takes over other slots' look (a cloak's hood is its own model in the head
  // slot) puts its number there too, as the server does
  const mids = {};
  for (const slot of XI.SLOTS) {
    const name = gear[slot];
    if (!name) continue;
    const it = findItem(name),
      n = it ? it.n : name;
    if (M[n] == null) {
      missing.push(n + ': no model listed');
      continue;
    }
    mids[slot] = M[n];
    for (const o of (M._covers || {})[n] || []) mids[o] = M[n];
  }
  for (const slot of XI.SLOTS) {
    const mid = mids[slot] || 0,
      b = (R.gear || []).find(g => mid >= g.models[0] && mid <= g.models[1]);
    if (!b) {
      missing.push((gear[slot] || slot) + ': model ' + mid + ' isn’t mapped yet');
      continue;
    }
    try {
      files.push(await xiRead(b[slot] + mid));
    } catch (e) {
      missing.push((gear[slot] || slot) + ': couldn’t read its model file');
    }
  }
  // weapons, sheathed as in town (the stand puts them on the back or hip). The game hides ranged ones until you shoot.
  for (const slot of ['main', 'sub']) {
    const name = gear[slot];
    if (!name) continue;
    const it = findItem(name),
      n = it ? it.n : name,
      mid = M[n];
    if (mid == null) {
      missing.push(n + ': no model listed');
      continue;
    }
    if (!mid) continue; // grips and the like have nothing to draw
    const b = ((R.weapons || {})[slot] || []).find(g => mid >= g.models[0] && mid <= g.models[1]);
    if (!b) missing.push(n + ': model ' + mid + ' isn’t mapped yet');
    else
      try {
        files.push(await xiRead(b.start + mid));
      } catch (e) {
        missing.push(n + ': couldn’t read its model file');
      }
  }
  return { built: XI.build(files, skel), missing };
}
// a panel with the 3D view; call .show(gear) to (re)draw. One per dialog, so the drawing context is kept.
function lookViewPanel() {
  const el = document.createElement('div');
  el.className = 'look3d';
  if (!DESK) {
    el.innerHTML =
      '<p class="fine">In the desktop app, this shows your character in the look, using the models from your own game folder.</p>';
    return { el, show() {}, redraw() {} };
  }
  const pref = lookViewPref();
  el.innerHTML = `<canvas aria-label="Your character in this look. Drag to turn."></canvas>
    <div class="look3d-bar"><label>Race <select class="l3race">${['Hume ♂', 'Hume ♀', 'Elvaan ♂', 'Elvaan ♀', 'Tarutaru ♂', 'Tarutaru ♀', 'Mithra', 'Galka'].map((r, i) => `<option value="${i + 1}"${String(i + 1) === pref.race ? ' selected' : ''}>${r}</option>`).join('')}</select></label>
      <label>Face <select class="l3face">${XI_FACES.map((f, i) => `<option value="${i}"${i === pref.face ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
      <span class="muted">drag to turn</span></div>
    <p class="fine l3note"></p>`;
  let viewer = null,
    last = null,
    busy = 0;
  const note = el.querySelector('.l3note');
  const show = async gear => {
    last = gear;
    const my = ++busy;
    note.textContent = 'Reading your game files…';
    try {
      if (!DESK.folders || !(await DESK.folders()).ffxi.ok) {
        note.textContent = 'Set your FINAL FANTASY XI folder (Game folders…) to see your character.';
        return;
      }
      const r = await xiBuild(gear, pref);
      if (my !== busy) return;
      if (!viewer) viewer = new XI.Viewer(el.querySelector('canvas'));
      viewer.set(r.built);
      note.innerHTML = r.missing.length
        ? 'Not shown: ' + r.missing.map(esc).join('; ') + '.'
        : 'Empty slots show your character without gear there. In game, a lockstyle keeps what you’re wearing in them.';
    } catch (e) {
      if (my === busy) note.textContent = 'Couldn’t draw it: ' + (e.message || e);
    }
  };
  el.querySelector('.l3race').addEventListener('change', e => {
    pref.race = e.target.value;
    lookViewSave(pref);
    if (last) show(last);
  });
  el.querySelector('.l3face').addEventListener('change', e => {
    pref.face = +e.target.value;
    lookViewSave(pref);
    if (last) show(last);
  });
  return { el, show, redraw: () => viewer && viewer.draw() };
}
const XI_FACES = ['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B', '7A', '7B', '8A', '8B'];
// beside a Lockstyle set while you edit it: your character in it, redrawn a moment after the gear changes.
// One viewer, moved into each new render, so the drawing context is kept.
let LOOKLIVE = null,
  LOOKLIVE_KEY = '',
  LOOKLIVE_T = 0;
function mountLookLive(res) {
  const slot = $('#lookLive');
  if (!slot) return;
  if (!LOOKLIVE) LOOKLIVE = lookViewPanel();
  slot.appendChild(LOOKLIVE.el);
  LOOKLIVE.redraw();
  const gear = {};
  for (const sl of SLOTS) {
    const g = res[sl.k];
    if (g && g.name && !g.special) gear[sl.k] = g.name;
  }
  const key = JSON.stringify(gear);
  if (key === LOOKLIVE_KEY) return;
  LOOKLIVE_KEY = key;
  clearTimeout(LOOKLIVE_T);
  LOOKLIVE_T = setTimeout(() => LOOKLIVE.show(gear), 250);
}
// the file's own Lockstyle set (named Lockstyle), as opposed to a set made for something else
const isLockSet = k => S.sets.has(k) && /^lockstyle$/i.test(String(S.sets.get(k).path.slice(-1)[0]));
function lockSetKey() {
  return S.order.find(isLockSet) || ensureSet(['Lockstyle']);
}
// ---------- holiday looks: one lockstyle for every job file of a character, for a while ----------
// Kept per character (not per file). A character can keep several looks (Starlight, Sunbreeze, a costume...);
// every job file locks to the one whose dates cover today, then goes back to its own lockstyle by itself.
const HOL_KEY = () => 'swapsmith.holiday.' + (S.charName || '');
const isoDay = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
// the slots that show in a locked look; the rest (neck, ears, rings, back, waist, ammo) can't be seen
const HOL_SEEN = new Set(['main', 'sub', 'range', 'head', 'body', 'hands', 'legs', 'feet']);
function holClean(h, i) {
  h = h && typeof h === 'object' ? h : {};
  const gear = {};
  if (h.gear && typeof h.gear === 'object')
    for (const sl of SLOTS)
      if (typeof h.gear[sl.k] === 'string' && h.gear[sl.k].trim()) gear[sl.k] = h.gear[sl.k].trim();
  return {
    id: typeof h.id === 'string' && h.id ? h.id : 'l' + Date.now().toString(36) + i,
    on: !!h.on,
    name: typeof h.name === 'string' ? h.name.slice(0, 60) : '',
    from: isoDay(h.from),
    to: isoDay(h.to),
    gear
  };
}
// all of this character's looks; an older single look is read as a list of one
function holList() {
  let h = null;
  try {
    h = JSON.parse(localStorage.getItem(HOL_KEY()) || 'null');
  } catch (e) {}
  if (!h || typeof h !== 'object') return [];
  const list = Array.isArray(h.looks) ? h.looks : h.gear ? [h] : [];
  return list.slice(0, 30).map(holClean);
}
function holPutList(list) {
  try {
    localStorage.setItem(HOL_KEY(), JSON.stringify({ looks: list }));
  } catch (e) {}
}
const todayIso = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const holState = h =>
  !h.on
    ? 'off'
    : !Object.keys(h.gear).length
      ? 'empty'
      : h.to && h.to < todayIso()
        ? 'over'
        : h.from && h.from > todayIso()
          ? 'soon'
          : 'now';
// the looks that go in the files: switched on, with gear, not already over. Dated looks come first, so a holiday
// beats an "always" look; otherwise the list order decides. The file checks the dates itself each time it loads.
function holInFiles() {
  const l = holList().filter(h => ['now', 'soon'].includes(holState(h)));
  return [...l.filter(h => h.from || h.to), ...l.filter(h => !h.from && !h.to)];
}
function holActive() {
  return holInFiles().length ? holInFiles() : null;
}
// the look in use today, if any
const holNow = () => holInFiles().find(h => holState(h) === 'now') || null;
function holLua(looks, fmt, ind) {
  const lac = fmt === 'lac',
    q = v => luaStr(v, lac ? "'" : '"');
  const out = [
    '-- Holiday looks for every job: the first one whose dates cover today is used',
    'local ss_hol_looks = {'
  ];
  for (const h of looks) {
    const gear = SLOTS.filter(sl => h.gear[sl.k])
      .map(sl => `${lac ? LAC_SLOT[sl.k] : sl.k} = ${q(h.gear[sl.k])}`)
      .join(', ');
    out.push(`    { name = ${q(h.name || 'Holiday look')}, from = '${h.from}', to = '${h.to}', set = { ${gear} } },`);
  }
  out.push(
    '}',
    'local function ss_hol_now()',
    "    local d = os.date('%Y-%m-%d')",
    '    for _, h in ipairs(ss_hol_looks) do',
    "        if (h.from == '' or d >= h.from) and (h.to == '' or d <= h.to) then return h.set end",
    '    end',
    'end'
  );
  return out.map(l => ind + l);
}
function holDateText(h) {
  const f = v => {
    const [y, m, d] = v.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };
  return h.from && h.to
    ? `${f(h.from)} to ${f(h.to)}`
    : h.from
      ? 'from ' + f(h.from)
      : h.to
        ? 'until ' + f(h.to)
        : 'whenever no dated look is on';
}
function holSummary() {
  const list = holList(),
    now = holNow(),
    next = holInFiles().find(h => holState(h) === 'soon');
  // always shown, right under the Lockstyle switch, with its button next to the words
  const btn = label =>
    `<button class="btn" id="suHoliday" title="Looks for every job, for a holiday or event">${label}</button>`;
  if (!list.length)
    return `<div class="hol-sum"><span><b>Holiday looks</b> · wear one look on every job for a while, like the Starlight Celebration, then go back by itself.</span>${btn('Set up a holiday look…')}</div>`;
  const nm = h => esc(h.name || 'Holiday look');
  const txt = now
    ? `<b>${nm(now)}</b> · on now, ${esc(holDateText(now))}. Every job file locks to it instead of the lockstyle below.${next ? ` Next: ${nm(next)}, ${esc(holDateText(next))}.` : ''}`
    : next
      ? `<b>${nm(next)}</b> · starts ${esc(holDateText(next))}. Until then, each job uses the lockstyle below.`
      : `<b>Holiday looks</b> · none on right now, so each job uses the lockstyle below.`;
  return `<div class="hol-sum ${now ? 'on' : ''}"><span>${txt} <span class="muted">(${list.length} saved)</span></span>${btn('Holiday looks…')}</div>`;
}
function openHoliday() {
  const list = holList(),
    who = S.charName ? (charShown ? charShown(S.charName) : S.charName) : '';
  if (!list.length) list.push(holClean({ on: true }, 0));
  let cur = 0,
    mine = false,
    viewT = 0;
  // narrowing the suggestions: only level 1 gear, only gear every job can wear (kept for next time)
  const FK = 'swapsmith.holfilter';
  let filt = { lv1: false, all: false, race: true };
  try {
    Object.assign(filt, JSON.parse(localStorage.getItem(FK) || '{}'));
  } catch (e) {}
  const allJobs = it => JOBS.every(j => (it.j >> jobId(j)) & 1);
  // your race and sex: the one the preview shows (the desktop app), else the one set at the top
  const raceNow = () => (DESK ? +lookViewPref().race : +S.race || 0);
  const raceName = () => (RACES.find(r => r[0] === raceNow()) || [, ''])[1];
  const raceFits = it => !raceNow() || !it.races || ((it.races >> raceNow()) & 1) === 1;
  // gear that takes other slots too (a cloak takes the head): from models.json, loaded for the preview
  let COVERS = {};
  loadModels()
    .then(M => {
      COVERS = M._covers || {};
      if (ov && ov.isConnected) applyLocks(ov);
    })
    .catch(() => {});
  const coversOf = v => {
    const it = findItem(v);
    return COVERS[it ? it.n : v] || [];
  };
  // a slot another piece takes is locked: emptied (what was there comes back if that piece goes) and greyed out
  const applyLocks = ov => {
    const by = {};
    ov.querySelectorAll('[data-hol]').forEach(inp => {
      const v = inp.value.trim();
      if (v && !inp.disabled)
        for (const o of coversOf(v)) if (o !== inp.dataset.hol) by[o] = findItem(v) ? findItem(v).n : v;
    });
    ov.querySelectorAll('[data-hol]').forEach(inp => {
      const k = inp.dataset.hol,
        nt = ov.querySelector(`[data-holnote="${k}"]`);
      if (by[k] && !inp.disabled) {
        inp.dataset.keep = inp.value;
        inp.value = '';
        inp.disabled = true;
        inp.placeholder = 'Taken by ' + by[k];
        if (nt) nt.innerHTML = `<span class="muted">${esc(by[k])} takes this slot too</span>`;
      } else if (!by[k] && inp.disabled) {
        inp.disabled = false;
        inp.value = inp.dataset.keep || '';
        delete inp.dataset.keep;
        inp.placeholder = '—';
        if (nt) nt.innerHTML = note(k, inp.value.trim());
      }
    });
  };
  const view = lookViewPanel();
  // a new race beside the preview changes what fits
  view.el.addEventListener('change', e => {
    if (e.target.classList.contains('l3race') && ov && ov.isConnected) {
      readForm(ov);
      draw(ov);
    }
  });
  const owned = () => !!(OWNED.set && OWNED.set.size);
  const have = n => owned() && OWNED.set.has(String(n).toLowerCase());
  const jobsHere = [
    ...new Set(
      FILES.list
        .filter(f => !S.charName || !f.char || f.char === S.charName)
        .map(f => f.job)
        .filter(Boolean)
    )
  ];
  // suggestions for a slot: gear you have first (marked), then everything else unless "only what I have"
  const dlFor = k => {
    const id =
      'dlHol-' +
      k +
      (mine ? '-mine' : '') +
      (filt.lv1 ? '-lv1' : '') +
      (filt.all ? '-all' : '') +
      (filt.race && raceNow() ? '-r' + raceNow() : '');
    let dl = document.getElementById(id);
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = id;
      document.body.appendChild(dl);
    }
    const b = SLOT[k].b,
      names = DB.items
        .filter(
          it =>
            (it.s >> b) & 1 && (!filt.lv1 || it.l <= 1) && (!filt.all || allJobs(it)) && (!filt.race || raceFits(it))
        )
        .map(it => it.n)
        .sort(az),
      yes = names.filter(have),
      no = mine ? [] : names.filter(n => !have(n));
    dl.innerHTML =
      yes.map(n => `<option value="${esc(n)}" label="have">`).join('') +
      no.map(n => `<option value="${esc(n)}">`).join('');
    return id;
  };
  const note = (k, v) => {
    if (!v) return '';
    const it = findItem(v);
    if (!it) return '<span class="bad">Not in the item list</span>';
    if (!((it.s >> SLOT[k].b) & 1)) return '<span class="bad">Doesn’t go in this slot</span>';
    if (!raceFits(it)) return `<span class="bad">A ${esc(raceName())} can’t wear it</span>`;
    const takes = coversOf(it.n).filter(o => o !== k);
    const tk = takes.length
      ? ` · <span class="muted">takes the ${takes.map(o => SLOT[o].L.toLowerCase()).join(' and ')} slot${takes.length > 1 ? 's' : ''} too</span>`
      : '';
    const cant = (jobsHere.length ? jobsHere : JOBS).filter(j => !((it.j >> jobId(j)) & 1));
    const hv = have(it.n)
      ? '<span class="good">have</span> · '
      : owned()
        ? '<span class="warn">not in your gear list</span> · '
        : '';
    return (
      hv +
      (cant.length
        ? `<span class="warn">${esc(cant.join(' '))} can’t wear it, so ${cant.length > 1 ? 'they keep' : 'it keeps'} that slot as is</span>`
        : '<span class="good">every job can wear it</span>') +
      tk +
      (HOL_SEEN.has(k) ? '' : ' · <span class="muted">doesn’t show in your look</span>')
    );
  };
  const stTxt = h =>
    ({ off: 'off', empty: 'no gear yet', over: 'ended', soon: 'starts later', now: 'on now' })[holState(h)];
  // read the open look's boxes back, whatever events did or didn't fire
  const readForm = ov => {
    const h = list[cur];
    if (!h || !ov.querySelector('#holName')) return;
    h.gear = {};
    ov.querySelectorAll('[data-hol]').forEach(inp => {
      const v = inp.value.trim(),
        it = findItem(v);
      if (v) h.gear[inp.dataset.hol] = it ? it.n : v;
    });
    h.on = ov.querySelector('#holOn').checked;
    h.name = ov.querySelector('#holName').value.trim().slice(0, 60);
    h.from = isoDay(ov.querySelector('#holFrom').value);
    h.to = isoDay(ov.querySelector('#holTo').value);
  };
  const draw = ov => {
    const h = list[cur];
    ov.querySelector('.dk-body').innerHTML = `
      <p class="fine">Looks for ${who ? 'all of ' + esc(who) + '’s job files' : 'all your job files'}, for holidays and events. Each job file uses the first look whose dates cover today: it puts that gear on when it loads (and when your sub job changes), locks the look with <code>/lockstyle on</code>, then goes back to your normal gear. A look with dates beats one without. After the last day, each job goes back to its own lockstyle by itself.</p>
      <div class="hol-tabs" role="tablist">${list
        .map(
          (x, i) =>
            `<button class="mini${i === cur ? ' on' : ''}" role="tab" aria-selected="${i === cur}" data-dk="holTab" data-i="${i}">${esc(x.name || 'Untitled look')} <span class="muted">· ${stTxt(x)}</span></button>`
        )
        .join('')}<button class="mini" data-dk="holAdd" title="Start a new look">+ New look</button></div>
      ${
        h
          ? `<div class="hol-head"><label class="chk big"><input type="checkbox" id="holOn"${h.on ? ' checked' : ''}> Use this look</label>
        <label class="field">Name<input id="holName" value="${esc(h.name)}" placeholder="Starlight Celebration" maxlength="60"></label>
        <label class="field">From<input type="date" id="holFrom" value="${h.from}"><span class="fhint">Empty: start now</span></label>
        <label class="field">Until (last day)<input type="date" id="holTo" value="${h.to}"><span class="fhint">Empty: no end</span></label></div>
      <div id="holOver">${holState(h) === 'over' ? '<p class="fine warn">The last day has passed, so this look isn’t in your files. Change the dates to use it again.</p>' : ''}</div>
      <div class="hol-main"><div>
      <p class="fine hol-grid-h">Laid out like the equipment screen in game. The dimmed slots don’t show in a locked look.</p>
      <div class="hol-gear">${SLOTS.map(sl => `<label class="field${HOL_SEEN.has(sl.k) ? '' : ' hol-unseen'}"><span>${sl.L}</span><span class="combo-wrap"><input data-hol="${sl.k}" data-noclear value="${esc(h.gear[sl.k] || '')}" list="${dlFor(sl.k)}" autocomplete="off" placeholder="—"><button type="button" class="combo-btn" tabindex="-1" aria-label="Show the ${esc(sl.L)} list">▾</button></span><span class="fhint" data-holnote="${sl.k}">${note(sl.k, h.gear[sl.k])}</span></label>`).join('')}</div></div><div id="holViewSlot"></div></div>
      <div class="hol-foot">
        <label>Fill from a set in this file <select id="holFill"><option value="">— pick a set —</option>${keysAZ(
          S.order
        )
          .map(k => `<option value="${esc(k)}">${esc(luaPathLabel(S.sets.get(k).path))}</option>`)
          .join('')}</select></label>
        ${owned() ? `<label class="chk" title="Suggest only gear in your gear list (My gear)"><input type="checkbox" id="holMine"${mine ? ' checked' : ''}> Only suggest gear I have</label>` : '<span class="fine">Load your gear in “My gear” and the suggestions show what you have first.</span>'}
        <label class="chk" title="Suggest only gear you can wear from level 1"><input type="checkbox" id="holLv1"${filt.lv1 ? ' checked' : ''}> Level 1 gear only</label>
        <label class="chk" title="Suggest only gear all 22 jobs can wear"><input type="checkbox" id="holAll"${filt.all ? ' checked' : ''}> Gear every job can wear</label>
        ${raceNow() ? `<label class="chk" title="Leave out gear only other races (or the other sex) can wear. Change the race beside the preview."><input type="checkbox" id="holRace"${filt.race ? ' checked' : ''}> Gear a ${esc(raceName())} can wear</label>` : ''}
        <span style="margin-left:auto; display:flex; gap:6px"><button class="mini" data-dk="holCopy" title="Make a copy of this look">Duplicate</button><button class="mini" data-dk="holDel" title="Delete this look">Delete</button></span>
      </div>`
          : '<p class="fine">No looks. Add one with “+ New look”.</p>'
      }
      <p class="fine">Empty slots stay as they are; most people leave the weapons empty. Saved for ${who ? esc(who) : 'this character'}. Use “Save all to game” (or save each job) so your job files get it.</p>`;
    if (!h) return;
    ov.querySelector('#holViewSlot').appendChild(view.el);
    // redraw the character a moment after the gear stops changing
    const redraw = () => {
      clearTimeout(viewT);
      viewT = setTimeout(() => {
        const g = {};
        ov.querySelectorAll('[data-hol]').forEach(inp => {
          if (inp.value.trim()) g[inp.dataset.hol] = inp.value.trim();
        });
        view.show(g);
      }, 350);
    };
    redraw();
    applyLocks(ov);
    ov.querySelectorAll('[data-hol]').forEach(inp => {
      inp.addEventListener('change', () => applyLocks(ov));
      inp.addEventListener('change', redraw);
      const upd = () =>
        (ov.querySelector(`[data-holnote="${inp.dataset.hol}"]`).innerHTML = note(inp.dataset.hol, inp.value.trim()));
      inp.addEventListener('input', upd);
      inp.addEventListener('change', upd);
    });
    const dates = () => {
      readForm(ov);
      ov.querySelector('#holOver').innerHTML =
        holState(h) === 'over'
          ? '<p class="fine warn">The last day has passed, so this look isn’t in your files. Change the dates to use it again.</p>'
          : '';
    };
    ['#holFrom', '#holTo', '#holOn'].forEach(s => ov.querySelector(s).addEventListener('change', dates));
    for (const [id, key] of [
      ['#holLv1', 'lv1'],
      ['#holAll', 'all'],
      ['#holRace', 'race']
    ])
      if (ov.querySelector(id))
        ov.querySelector(id).addEventListener('change', e => {
          readForm(ov);
          filt[key] = e.target.checked;
          try {
            localStorage.setItem(FK, JSON.stringify(filt));
          } catch (er) {}
          draw(ov);
        });
    const mc = ov.querySelector('#holMine');
    if (mc)
      mc.addEventListener('change', () => {
        readForm(ov);
        mine = mc.checked;
        draw(ov);
      });
    ov.querySelector('#holFill').addEventListener('change', e => {
      const set = S.sets.get(e.target.value);
      if (!set) return;
      readForm(ov);
      const g = resolveGear(set, new Set([e.target.value]));
      for (const sl of SLOTS) {
        const it = g[sl.k];
        if (it && it.name && !it.special) h.gear[sl.k] = it.name;
      }
      draw(ov);
    });
  };
  let ov;
  ov = deskModal(
    'Holiday looks',
    'Every job, for a while',
    '',
    [
      { id: 'holCancel', label: 'Cancel' },
      { id: 'holSave', label: 'Save', primary: true }
    ],
    (id, _o, b) => {
      if (id === 'holTab') {
        readForm(ov);
        cur = +b.dataset.i;
      } else if (id === 'holAdd') {
        readForm(ov);
        list.push(holClean({ on: true }, list.length));
        cur = list.length - 1;
      } else if (id === 'holCopy') {
        readForm(ov);
        const c = holClean(JSON.parse(JSON.stringify(list[cur])), list.length);
        c.id = 'l' + Date.now().toString(36) + 'c';
        c.name = (c.name || 'Look') + ' (copy)';
        list.splice(cur + 1, 0, c);
        cur++;
      } else if (id === 'holDel') {
        list.splice(cur, 1);
        cur = Math.max(0, Math.min(cur, list.length - 1));
      } else if (id === 'holSave') {
        readForm(ov);
        const bad = list.find(h => h.from && h.to && h.to < h.from);
        if (bad) {
          cur = list.indexOf(bad);
          draw(ov);
          toast('The last day is before the first day');
          return true;
        }
        holPutList(list.filter(h => h.name || Object.keys(h.gear).length));
        const now = holNow();
        toast(
          now
            ? `${now.name || 'Holiday look'} is on now. Save your job files to game so they get it.`
            : 'Holiday looks saved. Save your job files to game so they get them.'
        );
        renderAll();
        return false;
      } else return false;
      draw(ov);
      return true;
    }
  );
  ov.querySelector('.dlg').classList.add('hol-dlg');
  draw(ov);
}
// the set this file locks its look to (lockstyle from a set), if that's the mode and the set still exists
const lockSetSt = () => {
  const lk = S.setup && S.setup.lock;
  return lk && lk.mode === 'set' && lk.key && S.sets.has(lk.key) ? S.sets.get(lk.key) : null;
};
function macroLockLua(fmt) {
  const st = S.setup,
    m = st.macro,
    lk = st.lock,
    hol = holActive(),
    jobLook = lk.on && lockSetSt();
  const table =
    'local ss_macros = { default = { book = ' +
    m.book +
    ', set = ' +
    m.set +
    ' }' +
    m.subs.map(x => `, ${x.sub} = { book = ${x.book === '' ? m.book : x.book}, set = ${x.set} }`).join('') +
    ' }';
  const out = [
    '-- Job setup: ' + [m.on && 'macro book and set', (lk.on || hol) && 'lockstyle'].filter(Boolean).join(', ')
  ];
  if (fmt === 'lac') {
    out.push('do');
    if (m.on) out.push('    ' + table);
    if (hol) out.push(...holLua(hol, 'lac', '    '));
    out.push(
      '    local function ss_cmd(c, delay)',
      '        if delay > 0 and ashita and ashita.tasks then ashita.tasks.once(delay, function() AshitaCore:GetChatManager():QueueCommand(1, c) end)',
      '        else AshitaCore:GetChatManager():QueueCommand(1, c) end',
      '    end',
      '    local ss_sub = nil',
      '    local function ss_apply_setup()',
      "        local p = gData.GetPlayer(); ss_sub = p and p.SubJob or ''"
    );
    if (m.on)
      out.push(
        '        local m = ss_macros[ss_sub] or ss_macros.default',
        "        ss_cmd('/macro book ' .. m.book, 0)",
        "        ss_cmd('/macro set ' .. m.set, 1)"
      );
    // put a set on, lock the look a second later, then go back to normal gear
    const lacLook = (setExpr, ind) => [
      ind +
        '        local function later(sec, fn) if ashita and ashita.tasks and ashita.tasks.once then ashita.tasks.once(sec, fn) else fn() end end',
      ind + `        later(${lk.delay}, function()`,
      ind + `            local set = ${setExpr}; if set == nil then return end`,
      ind + '            gFunc.ForceEquipSet(set)',
      ind +
        "            later(1, function() AshitaCore:GetChatManager():QueueCommand(1, '/lockstyle on'); later(1.5, function() if profile.HandleDefault then profile.HandleDefault() end end) end)",
      ind + '        end)'
    ];
    const jobLac = ind =>
      jobLook
        ? [
            ind + `        local look = ${luaStr(ruleSetName(jobLook), "'")}`,
            ...lacLook('(profile.Sets and profile.Sets[look]) or (sets and sets[look])', ind)
          ]
        : lk.on
          ? [ind + `        ss_cmd('/lockstyleset ${lk.set}', ${lk.delay})`]
          : [];
    if (hol) {
      const j = jobLac('    ');
      out.push(
        '        if ss_hol_now() then',
        ...lacLook('ss_hol_now()', '    '),
        ...(j.length ? ['        else', ...j] : []),
        '        end'
      );
    } else out.push(...jobLac(''));
    out.push(
      '    end',
      '    local ss_prev_load, ss_prev_default = profile.OnLoad, profile.HandleDefault',
      '    profile.OnLoad = function() if ss_prev_load then ss_prev_load() end ss_apply_setup() end',
      '    profile.HandleDefault = function()',
      '        if ss_prev_default then ss_prev_default() end',
      '        local p = gData.GetPlayer()',
      '        if ss_sub ~= nil and p and p.SubJob and p.SubJob ~= ss_sub then ss_apply_setup() end',
      '    end',
      'end'
    );
    return out;
  }
  const mote = S.format === 'mote';
  if (m.on) out.push(table);
  if (hol) out.push(...holLua(hol, S.format, ''));
  out.push(
    'local ss_setup_prev = { user_setup = user_setup, get_sets = get_sets, sub_change = ' +
      (mote ? 'job_sub_job_change' : 'sub_job_change') +
      ' }'
  );
  // the same command is never sent twice for one load or sub job change, even when several hooks fire
  out.push(
    'local ss_last = { macro = {}, lock = {} }',
    'local function ss_once(kind)',
    '    local l, sub = ss_last[kind], player and player.sub_job or ""',
    '    if l.sub == sub and os.time() - (l.t or 0) < 3 then return false end',
    '    l.sub, l.t = sub, os.time()',
    '    return true',
    'end'
  );
  if (m.on) {
    out.push(
      'function select_default_macro_book()',
      "    if not ss_once('macro') then return end",
      '    local m = ss_macros[player.sub_job] or ss_macros.default'
    );
    out.push(
      mote
        ? '    set_macro_page(m.set, m.book)'
        : "    send_command('input /macro book ' .. m.book .. '; wait 1.1; input /macro set ' .. m.set)"
    );
    out.push('end');
  }
  out.push('local function ss_apply_setup()');
  if (m.on) out.push('    select_default_macro_book()');
  const jobLock = jobLook
    ? `if ss_once('lock') then send_command('wait ${lk.delay}; gs c ss_look') end`
    : lk.on
      ? `if ss_once('lock') then send_command('wait ${lk.delay}; input /lockstyleset ${lk.set}') end`
      : '';
  if (hol)
    out.push(
      '    if ss_hol_now() then',
      `        if ss_once('lock') then send_command('wait ${lk.delay}; gs c ss_look') end`,
      ...(jobLock ? ['    else', '        ' + jobLock] : []),
      '    end'
    );
  else if (jobLock) out.push('    ' + jobLock);
  out.push('end');
  if (jobLook || hol) {
    // lockstyle from a set: wear it, lock the look, then go back to normal gear
    out.push(
      hol
        ? `local ss_look_set = function() local h = ss_hol_now() if h then return h end return ${jobLook ? pathExpr(jobLook.path) : 'nil'} end`
        : `local ss_look_set = function() return ${pathExpr(jobLook.path)} end`,
      'local function ss_look_cmd(word)',
      "    if word == 'ss_look' then local ok, set = pcall(ss_look_set); if ok and set then equip(set) end; send_command('wait 1; input /lockstyle on; wait 1.5; gs c ss_look_done') return true end",
      "    if word == 'ss_look_done' then " +
        (mote
          ? "send_command('gs c update')"
          : 'if ss_setup_prev_status then ss_setup_prev_status(player.status, player.status) elseif status_change then status_change(player.status, player.status) end') +
        ' return true end',
      '    return false',
      'end'
    );
    if (mote)
      out.push(
        'local ss_look_prev_cmd = job_self_command',
        'function job_self_command(cmdParams, eventArgs)',
        "    if ss_look_cmd((cmdParams[1] or ''):lower()) then eventArgs.handled = true return end",
        '    if ss_look_prev_cmd then ss_look_prev_cmd(cmdParams, eventArgs) end',
        'end'
      );
    else
      out.push(
        'local ss_look_prev_cmd = self_command',
        'function self_command(cmd)',
        "    if ss_look_cmd(((type(cmd) == 'string' and cmd or ''):match('^(%S*)') or ''):lower()) then return end",
        '    if ss_look_prev_cmd then ss_look_prev_cmd(cmd) end',
        'end'
      );
  }
  if (mote) {
    out.push(
      'function user_setup()',
      '    if ss_setup_prev.user_setup then ss_setup_prev.user_setup() end',
      '    ss_apply_setup()',
      'end',
      'function job_sub_job_change(newSubjob, oldSubjob)',
      '    if ss_setup_prev.sub_change then ss_setup_prev.sub_change(newSubjob, oldSubjob) end',
      '    ss_apply_setup()',
      'end'
    );
  } else {
    out.push(
      'function get_sets()',
      '    if ss_setup_prev.get_sets then ss_setup_prev.get_sets() end',
      '    ss_apply_setup()',
      'end',
      'function sub_job_change(new, old)',
      '    if ss_setup_prev.sub_change then ss_setup_prev.sub_change(new, old) end',
      '    ss_apply_setup()',
      'end'
    );
  }
  return out;
}
const petJobOn = () => ['SMN', 'BST', 'PUP', 'DRG', 'GEO'].includes(S.job) || ['SMN', 'PUP', 'GEO'].includes(S.sub);
function petNameList() {
  let dl = document.getElementById('dlPets');
  if (!dl) {
    dl = document.createElement('datalist');
    dl.id = 'dlPets';
    document.body.appendChild(dl);
  }
  const has = j => S.job === j || S.sub === j;
  const names = [
    ...(has('SMN')
      ? [
          ...AVATARS.map(a => a[1]),
          ...['Fire', 'Ice', 'Air', 'Earth', 'Thunder', 'Water', 'Light', 'Dark'].map(x => x + ' Spirit')
        ]
      : []),
    ...(has('PUP') ? ['Automaton'] : []),
    ...(S.job === 'DRG' ? ['Wyvern'] : []),
    ...(has('GEO') ? ['Luopan'] : []),
    ...(S.job === 'BST' ? JUGS.list.map(j => j[2]).filter(Boolean) : [])
  ];
  dl.innerHTML = [...new Set(names)].map(n => `<option value="${esc(n)}">`).join('');
}
function renderSetup() {
  petNameList();
  const st = (S.setup = normSetup(S.setup)),
    m = st.macro,
    lk = st.lock;
  const num = (id, v, lo, hi, lab) =>
    `<input type="number" id="${id}" min="${lo}" max="${hi}" value="${v}" aria-label="${esc(lab)}">`;
  const subs = m.subs
    .map(
      (
        x,
        i
      ) => `<li data-si="${i}"><label class="field">Sub job<select data-s="sub">${JOBS.map(j => `<option${x.sub === j ? ' selected' : ''}>${j}</option>`).join('')}</select></label>
      <label class="field">Book<input type="number" data-s="book" min="1" max="40" value="${x.book}" placeholder="${m.book}"></label>
      <label class="field">Set<input type="number" data-s="set" min="1" max="10" value="${x.set}"></label><button class="x sm" data-sdel aria-label="Remove">×</button></li>`
    )
    .join('');
  $('#editor').innerHTML = `
    <div class="ed-head"><div class="ed-title"><h2>Job setup</h2><code>Runs when ${S.job} loads and when your sub job changes</code></div></div>
    <section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suMacro"${m.on ? ' checked' : ''}> Switch macro book and set</label>
      ${m.found && !m.on ? '<p class="fine">Filled in from your file’s current macro code. Turn this on to let Swapsmith manage it, including sub job pages.</p>' : ''}
      <div class="row setup-row"><label class="field">Macro book<span class="inrow">${num('suBook', m.book, 1, 40, 'Default macro book, 1 to 40')}</span><span class="fhint">1 to 40, the book picker in the macro menu</span></label><label class="field">Macro set<span class="inrow">${num('suSet', m.set, 1, 10, 'Default macro set, 1 to 10')}</span><span class="fhint">1 to 10, the page inside that book</span></label></div>
      <span class="rank-l">By sub job</span>
      <ul class="sublist">${subs || '<li class="muted">Every sub job uses the default.</li>'}</ul>
      <button class="mini" id="suAdd">+ Sub job page</button>
    </section>
    ${(() => {
      const p = st.pages,
        pets = [
          ...(S.job === 'SMN' || S.sub === 'SMN' ? AVATARS.map(a => a[1]) : []),
          ...(S.job === 'BST' ? (st.jug.list || []).map(n => jugPet(n)).filter(Boolean) : []),
          ...(S.job === 'PUP' || S.sub === 'PUP' ? ['Automaton'] : []),
          ...(S.job === 'DRG' ? ['Wyvern'] : []),
          ...(S.job === 'GEO' || S.sub === 'GEO' ? ['Luopan'] : [])
        ];
      const buffs = [];
      // a pet you can have: SMN, PUP and GEO bring theirs as a sub job too; jug pets (BST) and the wyvern (DRG) are main job only
      if (!p.rows.length && !petJobOn()) return '';
      const have = new Set(p.rows.map(r => r.kind + ':' + r.name));
      const rows = p.rows
        .map(
          (r, i) =>
            `<li data-pgi="${i}"><span class="chip">${r.kind === 'pet' ? 'Pet' : 'Buff'}</span> <b>${esc(r.name)}</b><label class="field">Book<input type="number" data-pg="book" min="1" max="40" value="${r.book}" aria-label="Book for ${esc(r.name)}"></label><label class="field">Set<input type="number" data-pg="set" min="1" max="10" value="${r.set}" aria-label="Set for ${esc(r.name)}"></label><button class="x sm" data-pgdel aria-label="Remove ${esc(r.name)}">×</button></li>`
        )
        .join('');
      return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suPages"${p.on ? ' checked' : ''}> Macro page follows your pet${buffs.length ? ' and arts' : ''}</label>
      <p class="fine">When a pet comes out, switch to its macro page. ${S.job === 'SMN' ? 'For a page per avatar, add each one with its page.' : ''}</p>
      <ul class="sublist">${rows || '<li class="muted">No pages yet.</li>'}</ul>
      <div class="row setup-row" style="flex-wrap:wrap">${pets
        .filter(n => !have.has('pet:' + n))
        .map(n => `<button class="mini" data-pgadd="pet" data-pgname="${esc(n)}">+ ${esc(n)}</button>`)
        .join('')}${buffs
        .filter(n => !have.has('buff:' + n))
        .map(n => `<button class="mini" data-pgadd="buff" data-pgname="${esc(n)}">+ ${esc(n)}</button>`)
        .join('')}</div>
      <div class="row setup-row"><label class="field">Or another pet by name<input id="suPgName" placeholder="Carbuncle, Ifrit..." autocomplete="off" list="dlPets"></label><button class="mini" id="suPgPet" style="align-self:end">+ Add</button></div>
      ${
        pets.length
          ? `<label class="chk"><input type="checkbox" id="suPgHub"${p.hub ? ' checked' : ''}> When the pet is gone (released, killed or dismissed), go back to a hub page</label>
      ${
        p.hub
          ? `<div class="row setup-row"><label class="field">Hub book<span class="inrow">${num('suPgHubBook', p.hubBook, 1, 40, 'Hub macro book')}</span></label><label class="field">Hub set<span class="inrow">${num('suPgHubSet', p.hubSet, 1, 10, 'Hub macro set')}</span></label><label class="field">Wait first<span class="inrow">${num('suPgDelay', p.delay, 0, 30, 'Seconds to wait before going back')}<span class="unit">seconds</span></span><span class="fhint">Never mid-cast: it waits for the cast to finish</span></label></div>
      <p class="fine">If Carbuncle dies while you’re casting, the page stays put until the spell is done${S.format === 'gs' || S.format === 'mote' ? '' : ''}, then waits the seconds above, and only goes back if you haven’t summoned something new by then.</p>`
          : ''
      }`
          : ''
      }
    </section>`;
    })()}
    <section class="setup-card">
      <div class="row" style="align-items:center; gap:10px"><label class="chk big"><input type="checkbox" id="suLock"${lk.on ? ' checked' : ''}> Lockstyle</label></div>
      ${holSummary()}
      ${lk.found && !lk.on ? '<p class="fine">Found /lockstyleset in your file.</p>' : ''}
      <div class="row setup-row"><label class="chk"><input type="radio" name="suLockMode" value="equipset"${lk.mode === 'equipset' ? ' checked' : ''}> To an equipment set saved in game</label><label class="chk"><input type="radio" name="suLockMode" value="set"${lk.mode === 'set' ? ' checked' : ''}> To a Lockstyle set made here</label></div>
      ${
        lk.mode === 'set'
          ? `<div class="row setup-row"><div class="field">Your Lockstyle set<span class="inrow">${lockSetSt() ? `<code>${esc(luaPathLabel(lockSetSt().path))}</code>` : ''}<button class="mini" id="suLockEdit">${lockSetSt() ? 'Edit the look' : 'Make the Lockstyle set'}</button></span><span class="fhint">A set just for your look, picked by appearance. Your character shows beside it as you change the gear.</span>${lockSetSt() && !isLockSet(lk.key) ? `<span class="fhint">This file locks to a set made for something else. <button class="lnk" id="suLockMk">Copy its gear into a Lockstyle set and use that</button></span>` : ''}</div><label class="field">Wait before locking<span class="inrow">${num('suLockDelay', lk.delay, 0, 30, 'Seconds to wait before locking')}<span class="unit">seconds</span></span><span class="fhint">After the file loads or your sub job changes</span></label></div>
      <p class="fine">The file puts that set on, types <code>/lockstyle on</code> a second later, then goes back to your normal gear. The look stays locked. No in-game equipment set needed.</p>`
          : `<div class="row setup-row"><label class="field">Which equipment set<span class="inrow">${num('suLockSet', lk.set, 1, 200, 'Equipment set number for lockstyle')}</span><span class="fhint">The number you saved it under with /equipset (1 to 200)</span></label><label class="field">Wait before locking<span class="inrow">${num('suLockDelay', lk.delay, 0, 30, 'Seconds to wait before locking')}<span class="unit">seconds</span></span><span class="fhint">After the file loads or your sub job changes</span></label></div>
      <p class="fine">Changing jobs drops your lockstyle, so it’s set again a few seconds after the file loads and after each sub job change. Use the number of an equipment set you saved in game with /equipset.</p>`
      }
    </section>
    ${(() => {
      const sh = st.shared,
        info = sharedInfo(),
        mine = S.order.map(k => S.sets.get(k)).filter(x => isSharedPath(x.path)),
        have = new Set(mine.map(x => sharedName(x.path).toLowerCase()));
      if (sh.file)
        return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suShFile" checked> This is my any-job gear file</label>
      <p class="fine">Gear that doesn’t care what job you’re on, like fishing, HELM, chocobo digging or crafting. This file saves as <code>${esc(sharedFileName())}</code>${isLac() ? ' in your LuAshitacast character folder' : ' in GearSwap/data'}; each job file loads it when “Use my any-job sets” is on in its Setup. The job picked at the top only decides which gear counts as wearable.</p>
      <div class="row setup-row"><label class="chk"><input type="checkbox" id="suShAll"${sharedAllOn() ? ' checked' : ''}> Load it in all my job files${S.charName ? ` for ${esc(S.charName)}` : ''}, and in new ones</label></div>
      <div class="row setup-row" style="flex-wrap:wrap">${mine.length ? mine.map(x => `<button class="mini" data-wsgo="${esc(pkey(x.path))}" title="Open this set">${esc(sharedName(x.path))}</button>`).join('') : '<span class="muted">No sets yet.</span>'}</div>
      ${
        SHARED_IDEAS.some(([n]) => !have.has(n.toLowerCase()))
          ? `<div class="row setup-row" style="flex-wrap:wrap">${SHARED_IDEAS.filter(
              ([n]) => !have.has(n.toLowerCase())
            )
              .map(
                ([n, l]) =>
                  `<button class="mini" data-shadd="${n}">+ ${esc(n)} <span class="muted">· ${esc(l)}</span></button>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="row setup-row"><label class="field">Add your own<input id="suShName" aria-label="New any-job set name, one word" placeholder="Town" autocomplete="off"><span class="fhint">One word, letters and numbers</span></label><button class="mini" id="suShAdd" style="align-self:end">+ Add</button></div>
    </section>`;
      return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suShUse"${sharedUseOn() ? ' checked' : ''}${info ? '' : ' disabled'}> Use my any-job sets</label>
      <p class="fine">Fishing, HELM, digging and crafting gear lives in one file that every job loads, so you build it once. ${info ? `Yours: <code>${esc(sharedFileName())}</code> with ${info.names.length ? info.names.map(esc).join(', ') : 'no sets yet'}. In game, <code>${esc(sharedCmd())} ${esc(info.names[0] || 'Fishing')}</code> wears one and holds it; <code>${esc(sharedCmd())} off</code> goes back.` : 'You don’t have one yet.'}</p>
      <div class="row setup-row">${info ? `<button class="mini" id="suShOpen">Open the any-job file</button><button class="mini" id="suShAllOn">Use it in all my job files</button>` : `<button class="mini" id="suShNew">Start an any-job gear file</button>`}</div>
    </section>`;
    })()}
    ${(() => {
      const h = st.th,
        k = thSetKey(),
        t = thTotal();
      return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suTh"${h.on ? ' checked' : ''}> Treasure Hunter: tag each mob</label>
      <p class="fine">For Dynamis and other farming. On your server a mob keeps the highest Treasure Hunter of anything that hit it (a swing, a spell, an ability, a shot), up to TH8 if you’re THF main and TH4 on other jobs, so one tag with your TH gear is enough. ${S.job === 'THF' ? 'As THF main, your hits can also raise a mob’s TH past that, up to TH12, and they do so more often the more TH you wear.' : ''}</p>
      <div class="row setup-row"><label class="chk"><input type="radio" name="suThMode" value="tag"${h.mode === 'tag' ? ' checked' : ''}> Tag: TH gear until each new mob is hit, then your normal gear</label><label class="chk"><input type="radio" name="suThMode" value="full"${h.mode === 'full' ? ' checked' : ''}> Full time: TH gear on whenever you fight or act on a mob${S.job === 'THF' ? ' (more TH raises)' : ''}</label></div>
      <p class="fine">${k ? `Your <code>${esc(luaPathLabel(S.sets.get(k).path))}</code>: <b>TH${t.total}</b> (gear ${t.gear}${t.trait ? ` + ${t.trait} from the THF trait${S.job === 'THF' ? '' : ' as your sub job'}` : ''}${t.gear + t.trait > t.cap ? `; capped at TH${t.cap}${S.job === 'THF' ? '' : ' unless THF is your main job'}` : ''}).` : 'You don’t have a Treasure Hunter set yet.'} <button class="mini" id="suThEdit">${k ? 'Edit the set' : 'Make the set'}</button></p>
      <p class="fine">In game, <code>${esc(thCmd())}</code> switches Off, Tag and Full time; <code>${esc(thCmd())} off</code>, <code>tag</code> or <code>full</code> picks one. The macro editor has them under Swapsmith commands.</p>
    </section>`;
    })()}
    ${
      S.job === 'RDM' || S.sub === 'RDM'
        ? (() => {
            const ck = convSetKey(),
              c = st.conv,
              cures = ['Cure', 'Cure II', 'Cure III', 'Cure IV', 'Cure V', 'Cure VI'].filter(n =>
                spellsForJob().includes(n)
              );
            return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suConv"${c.on ? ' checked' : ''}${ck ? '' : ' disabled'}> Convert helper: cure up, then Convert</label>
      <p class="fine">Convert swaps your current HP and MP, so you want your HP full in your Convert set. Putting on HP gear raises your max HP but not your current HP. <code>${esc(convCmd())}</code> puts on the Convert set and holds it, casts a Cure on you if your HP isn’t full, then uses Convert. Normal swaps come back after Convert, or after 20 seconds if something stops it.</p>
      ${ck ? `<div class="row setup-row"><label class="field">Cure to cast on yourself<select id="suConvCure">${(cures.length ? cures : ['Cure IV']).map(n => `<option${n === c.cure ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label class="field">Wait for the Cure<span class="inrow"><input type="number" id="suConvWait" min="3" max="12" value="${c.wait}" aria-label="Seconds to wait for the Cure before Convert"><span class="unit">seconds</span></span><span class="fhint">Cast time plus a little; then Convert goes off</span></label></div>` : `<p class="fine"><b>Add a Convert set first</b> (New set → Job ability → Convert).</p>`}
    </section>`;
          })()
        : ''
    }
    ${
      tierFamilies(true).length
        ? (() => {
            const fams = tierFamilies(true),
              t = st.tiers,
              songs = fams.some(x => x.song),
              short = x =>
                x.list
                  .map(n => (n === x.f || !n.startsWith(x.f) ? n : n.slice(x.f.length).replace(/^:? /, '')))
                  .map(n => n || 'I');
            return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suTiers"${t.on ? ' checked' : ''}> Tiered spells: step down when a tier can’t go</label>
      <p class="fine">Cast <code>Cure IV</code> and, if it isn’t learned yet, isn’t at your level${S.sub ? ' (or your sub job’s)' : ''}, needs more MP than you have, or is on recast, your file casts Cure III instead, then II, and so on, on the same target. It only ever steps down. ${isLac() ? `LuAshitacast can’t see a spell the game refuses, so use <code>${esc(tierCmd())} Cure stal</code> in your macro instead of <code>/ma</code>: it casts the best Cure you can (the last word is the target, no brackets).` : `Your normal <code>/ma "Cure IV" &lt;stpc&gt;</code> macros just work. <code>${esc(tierCmd())} Cure stal</code> also casts the best one you can.`}</p>
      ${songs ? `<p class="fine"><b>Songs:</b> “Keep up” is how many tiers of that song you want on you at once. With 2 Minuets, singing Valor Minuet IV while IV is still up sings III instead, and once both are up it re-sings whichever has been up longest, so a staggered rotation keeps working. This counts the songs you sing on yourself or your party, not Pianissimo songs.</p>` : ''}
      ${[
        ['Songs', fams.filter(x => x.song)],
        ['Spells', fams.filter(x => !x.song)]
      ]
        .filter(g => g[1].length)
        .map(
          ([gl, gf]) =>
            `${songs ? `<h4 class="tier-h">${gl}</h4>` : ''}<ul class="sublist tier-list">${gf.map(x => `<li><label class="chk"><input type="checkbox" data-tierfam="${esc(x.f)}"${t.off.includes(x.f) ? '' : ' checked'}${t.on ? '' : ' disabled'}> <b>${esc(x.f)}</b> <span class="muted">${esc(short(x).join(' → '))}</span>${SPDESC[x.list[0]] ? `<span class="tier-d">${esc(SPDESC[x.list[0]])}</span>` : ''}</label>${x.song && spellTgt(x.list[0]) === '<me>' ? `<span class="tier-keep">keep up <select data-tierkeep="${esc(x.f)}"${t.on && !t.off.includes(x.f) ? '' : ' disabled'} aria-label="${esc(x.f)}: how many tiers to keep up at once">${[1, 2, 3].map(n => `<option${tierKeep(x.f) === n ? ' selected' : ''}>${n}</option>`).join('')}</select></span>` : ''}</li>`).join('')}</ul>`
        )
        .join('')}
    </section>`;
          })()
        : ''
    }
    ${
      S.job === 'BST'
        ? (() => {
            const lv = S.job === 'BST' ? S.level : subLevel(),
              usable = JUGS.list.filter(j => j[1] <= lv),
              mine = st.jug.list;
            return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suJug"${st.jug.on ? ' checked' : ''}> Jug pets for Call Beast and Bestial Loyalty</label>
      <p class="fine">Call Beast and Bestial Loyalty need the jug in your Ammo slot. List the jugs you use; <code>${esc(jugCmd())}</code> switches to the next one and <code>${esc(jugCmd())} percival</code> picks by jug or pet name. Call Beast uses up the jug, Bestial Loyalty doesn't.</p>
      <div class="row setup-row" style="flex-wrap:wrap">${mine.length ? mine.map((n, i) => `<span class="chip">${i === 0 ? '<b>' : ''}${esc(n)}${jugPet(n) ? ` <span class="muted">· ${esc(jugPet(n))}</span>` : ''}${i === 0 ? '</b>' : ''} <button class="x sm" data-jugdel="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join('') : '<span class="muted">No jugs listed yet.</span>'}</div>
      <div class="row setup-row"><label class="field">Add a jug<input id="suJugName" list="dlJugs" aria-label="Jug or pet name to add" placeholder="Type a jug or pet name" autocomplete="off"><span class="fhint">Level ${lv} and under</span></label><button class="mini" id="suJugAdd" style="align-self:end">+ Add</button></div>
      <datalist id="dlJugs">${usable
        .slice()
        .reverse()
        .map(j => `<option value="${esc(j[0])}">Lv ${j[1]} · ${esc(j[2])}</option>`)
        .join('')}</datalist>
      <p class="fine">The first jug is the one the file starts with.</p>
    </section>`;
          })()
        : ''
    }
    ${(() => {
      const ws = weaponSets(),
        d = wsetDefaults(),
        have = new Set(ws.map(x => x.name.toLowerCase())),
        ideas = weaponSetIdeas().filter(([n]) => !have.has(n.toLowerCase()));
      const sel = (id, v) =>
        `<select id="${id}">${ws.map(x => `<option value="${esc(x.name)}"${x.name === v ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
      return `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suWsets"${st.wsets.on ? ' checked' : ''}> Weapon sets you switch with a command</label>
      <p class="fine">Each weapon set holds just Main, Sub and Range. Your other sets leave weapons alone, so you switch with <code>${esc(wsetCmd())}</code> (next set) or <code>${esc(wsetCmd())} ${esc((ws[0] || { name: 'Staff' }).name)}</code> (that one). After any spell or ability, idle and engaged put the chosen weapons back.</p>
      <div class="row setup-row" style="flex-wrap:wrap">${ws.length ? ws.map(x => `<button class="mini" data-wsgo="${esc(x.k)}" title="Open this set">${esc(x.name)}</button>`).join('') : '<span class="muted">No weapon sets yet.</span>'}</div>
      ${ideas.length ? `<span class="rank-l">Add for ${esc(S.job)}</span><div class="row setup-row" style="flex-wrap:wrap">${ideas.map(([n, l]) => `<button class="mini" data-wsadd="${esc(n)}" title="sets.weapons.${esc(n)}">+ ${esc(l)}</button>`).join('')}</div>` : ''}
      <div class="row setup-row"><label class="field">Add your own<input id="suWsetName" aria-label="New weapon set name, one word" placeholder="ClubShield" autocomplete="off"><span class="fhint">One word, letters and numbers</span></label><button class="mini" id="suWsetAdd" style="align-self:end">+ Add</button></div>
      ${
        ws.length
          ? `<div class="row setup-row"><label class="field">When you can dual wield${sel('suWsetDw', d.dw)}<span class="fhint">/NIN, /DNC, or NIN, DNC, THF, BLU main</span></label><label class="field">When you can’t${sel('suWsetOther', d.other)}<span class="fhint">Any other sub job</span></label></div>
      <p class="fine">Picked for you when the file loads and when you change sub job. A name with Dual or DW in it ranks a second weapon for Sub; one with Shield ranks a shield.${st.weap.on ? ' Keep weapons is on too: a switch you ask for gets past it, nothing else does.' : ' Turn on Keep weapons below to stop spell sets with weapons in them from swapping yours mid-fight.'}</p>`
          : ''
      }
    </section>`;
    })()}
    <section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suWeap"${st.weap.on ? ' checked' : ''}> Keep weapons from swapping</label>
      <p class="fine">Changing your main weapon resets TP, so a spell set with a staff in it would cost you TP mid-fight. While locked, sets and rules leave these slots alone.</p>
      <div class="row setup-row">${['main', 'sub', 'range', 'ammo'].map(s => `<label class="chk"><input type="checkbox" data-wslot="${s}"${st.weap.slots.includes(s) ? ' checked' : ''}> ${SLOT[s].L}</label>`).join('')}</div>
      <div class="row setup-row"><label class="field">Lock when<select id="suWeapWhen"><option value="engaged"${st.weap.when === 'engaged' ? ' selected' : ''}>Engaged</option><option value="tp"${st.weap.when === 'tp' ? ' selected' : ''}>Engaged, or TP is at least…</option></select></label>${st.weap.when === 'tp' ? `<label class="field">TP at or above<span class="inrow">${num('suWeapTP', st.weap.tp, 1, 3000, 'Lock weapons at or above this TP')}<span class="unit">TP</span></span><span class="fhint">Weapons stay put from here up</span></label>` : ''}</div>
      <p class="fine">Unlocks when you disengage${st.weap.when === 'tp' ? ' and your TP drops below the threshold' : ''}, and when the file unloads. To change weapons while locked, disengage first, or use <code>//gs enable main</code> (GearSwap) or <code>/lac enable</code> (LuAshitacast).</p>
    </section>
    ${
      S.job === 'RNG'
        ? `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suUls"${st.uls.on ? ' checked' : ''}> Unlimited Shot ammo</label>
      <p class="fine">While Unlimited Shot is up, your next ranged attack or ranged weapon skill keeps its ammo, so the file swaps in the special ammo for the weapon you’re holding: bows take the arrow, crossbows the bolt, guns the bullet. Leave one blank to keep your normal ammo for that weapon. These pieces are kept out of your other sets’ suggestions so they aren’t fired by accident.</p>
      <div class="row setup-row">${['arrow', 'bolt', 'bullet']
        .map(
          k =>
            `<label class="field">${k === 'arrow' ? 'Arrow (bows)' : k === 'bolt' ? 'Bolt (crossbows)' : 'Bullet (guns)'}<input id="suUls_${k}" list="dlUls_${k}" value="${esc(st.uls[k])}" placeholder="none" autocomplete="off"><datalist id="dlUls_${k}">${ulsCandidates(
              k
            )
              .slice(0, 80)
              .map(
                ([it]) =>
                  `<option value="${esc(it.n)}" label="${[it.rare ? 'Rare' : '', it.ex ? 'Ex' : '', 'Lv ' + it.l].filter(Boolean).join(' · ')}">`
              )
              .join('')}</datalist></label>`
        )
        .join('')}</div>
    </section>`
        : ''
    }
    ${
      S.job === 'COR' || S.sub === 'COR'
        ? `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suRoll"${st.roll.on ? ' checked' : ''}${isLac() ? ' disabled' : ''}> Phantom Roll report</label>
      <p class="fine">After each roll and Double-Up, posts a line like <code>Chaos Roll 7: Attack +16% | lucky 4, unlucky 8 | Double-Up busts 33%</code>. 11 is marked XI!, and a bust says what it costs you. Double-Up busts when the total passes 11, so the chance is (total − 5) ÷ 6 from 6 up.</p>
      <div class="row setup-row"><label class="field">Post it to<select id="suRollWhere"><option value="echo"${st.roll.where === 'echo' ? ' selected' : ''}>My chat log only</option><option value="party"${st.roll.where === 'party' ? ' selected' : ''}>Party chat</option></select></label></div>
      <p class="fine">Values are the base amounts from LandSandBoat. Phantom Roll+ gear and having the roll’s job in the party add a little more in game.${isLac() ? ' Not available for LuAshitacast yet: it needs Windower’s action event.' : ''}</p>
    </section>`
        : ''
    }
    ${
      S.job === 'SMN'
        ? `<section class="setup-card">
      <label class="chk big"><input type="checkbox" id="suSiph"${st.siph.on ? ' checked' : ''}> Elemental Siphon helper</label>
      <p class="fine">Use Elemental Siphon as usual (or <code>${isLac() ? '/lac fwd siphon' : '//gs c siphon'}</code>). If the best spirit for today’s day and weather isn’t out, the file releases your avatar, summons that spirit, uses Elemental Siphon in the set below, releases the spirit${st.siph.resummon ? ' and summons your avatar again' : ''}. Weather counts double weather and Scholar storms; the element that beats the spirit counts against it. It waits for the game to confirm each step and stops with a chat message if one fails.</p>
      <div class="row setup-row"><label class="field">Wear while siphoning<select id="suSiphSet"><option value="">— your Elemental Siphon ability set —</option>${keysAZ(
        S.order
      )
        .map(
          k =>
            `<option value="${esc(k)}"${st.siph.set === k ? ' selected' : ''}>${esc(luaPathLabel(S.sets.get(k).path))}</option>`
        )
        .join('')}</select></label>
      <label class="chk"><input type="checkbox" id="suSiphBack"${st.siph.resummon ? ' checked' : ''}> Summon the avatar I had out again afterwards</label></div>
      ${st.siph.on && !st.siph.set ? '<p class="fine">No set chosen, so your normal ability gear is used. Pick a set with Summoning skill gear (the Elemental Siphon set Swapsmith made is ranked for it).</p>' : ''}
      ${isLac() ? '<p class="fine">LuAshitacast has no “pet changed” event, so each step is checked twice a second instead. Elemental Siphon’s recast isn’t checked first on Ashita: if it’s still recasting, the spirit is released and your avatar comes back without a siphon.</p>' : ''}
    </section>`
        : ''
    }
    <p class="fine">${S.format === 'mote' ? 'In Mote-Libs files this replaces select_default_macro_book and wraps user_setup and job_sub_job_change, calling your own versions first.' : S.format === 'gs' ? 'This wraps get_sets and sub_job_change, calling your own versions first.' : 'This wraps profile.OnLoad, and HandleDefault watches for a sub job change.'} Preview it under “Setup” in the Lua panel.</p>`;
}
// ---------- Stream Deck tab ----------
function renderDeck() {
  loadDeckTargets();
  // Blood Pacts and Ready moves come from petmoves.json, which loads the first time it's needed
  if (!Object.keys(PETMOVES.avatars || {}).length && (S.job === 'SMN' || S.sub === 'SMN' || S.job === 'BST'))
    loadPetMoves().then(() => {
      if (S.view === 'deck' && Object.keys(PETMOVES.avatars || {}).length) renderDeck();
    });
  const st = (S.setup = normSetup(S.setup));
  deckEnsurePages();
  const has = true;
  $('#editor').innerHTML = `
    <div class="ed-head"><div class="ed-title"><h2>Stream Deck</h2><code>FFXIStreamDeck keys for ${esc(S.job)}${S.charName ? ' · ' + esc(charNameOf()) : ''}</code></div></div>
    <section class="setup-card">
      <p class="fine">Everything here goes into one deck file for this job: your pages and what’s on each key, keys pinned on every page, and keys for this file’s modes${
        deckModes().length
          ? ` (${esc(
              deckModes()
                .map(m => m.label || m.name)
                .join(', ')
            )})`
          : ''
      } and commands. The deck shows only what you set up here.</p>
      <label class="chk big"><input type="checkbox" id="suDeck"${st.deck.on ? ' checked' : ''}${isLac() ? ' disabled' : ''}> Tell the deck when a mode changes</label>
      <p class="fine">${isLac() ? 'Not for LuAshitacast files yet: that waits for the Ashita version of the deck. Until then the deck shows the value it last switched to.' : 'Adds a few lines to the job file so the mode keys stay right however you switch modes. Save the job file again after turning this on.'}</p>
      ${has ? `<div class="row setup-row"><button class="btn primary" id="suDeckWrite">${DESK ? 'Save the deck file to ' + (isLac() ? 'Ashita' : 'Windower') : 'Download the deck file'}</button><span class="fhint">${esc(deckFileName())} in ${isLac() ? 'config/addons/ffxistreamdeck/overlays' : 'addons/FFXIStreamDeck/data/overlays'}. Save it again after changes here; the deck picks it up within a couple of seconds.</span></div>` : '<p class="fine"><b>Nothing for the deck yet.</b> Pin a key or set a key order below. Mote-Libs modes, weapon sets, any-job sets, switches and a lockstyle also add keys.</p>'}
    </section>
    <section class="setup-card">${deckGridHtml()}</section>
    <section class="setup-card">${deckPartyHtml()}</section>`;
  if (deckFind) deckFindApply($('#editor'));
}
function bindSetup() {
  const ed = $('#editor');
  bindDeckLayout(ed);
  bindDeckGrid(ed);
  ed.addEventListener('change', e => {
    if (S.view !== 'setup' && S.view !== 'deck') return;
    const st = S.setup,
      t = e.target,
      id = t.id;
    if (id === 'suMacro') st.macro.on = t.checked;
    else if (id === 'suLock') st.lock.on = t.checked;
    else if (id === 'suBook') st.macro.book = t.value;
    else if (id === 'suSet') st.macro.set = t.value;
    else if (id === 'suLockSet') st.lock.set = t.value;
    else if (t.name === 'suLockMode') {
      st.lock.mode = t.value;
      if (t.value === 'set' && !isLockSet(st.lock.key)) st.lock.key = lockSetKey();
      S.setup = normSetup(S.setup);
      renderAll();
      return;
    } else if (id === 'suLockDelay') st.lock.delay = t.value;
    else if (id === 'suWeap') st.weap.on = t.checked;
    else if (id === 'suWsets') st.wsets.on = t.checked;
    else if (id === 'suJug') st.jug.on = t.checked;
    else if (id === 'suConv') st.conv.on = t.checked;
    else if (id === 'suTh') {
      st.th.on = t.checked;
      if (t.checked && !thSetKey()) {
        ensureSet(['TreasureHunter']);
        toast('Made sets.TreasureHunter. Fill it with your Treasure Hunter gear (Edit the set).');
      }
    } else if (t.name === 'suThMode') st.th.mode = t.value;
    else if (id === 'suTiers') st.tiers.on = t.checked;
    else if (t.dataset.tierfam) {
      const f = t.dataset.tierfam;
      st.tiers.off = t.checked ? st.tiers.off.filter(x => x !== f) : st.tiers.off.concat([f]);
    } else if (t.dataset.tierkeep) {
      st.tiers.keep[t.dataset.tierkeep] = +t.value;
    } else if (id === 'suShUse') st.shared.use = t.checked;
    else if (id === 'suPages') st.pages.on = t.checked;
    else if (id === 'suPgHub') {
      st.pages.hub = t.checked;
      if (t.checked && !st.pages.hubTouched) {
        st.pages.hubBook = +st.macro.book || 1;
        st.pages.hubSet = +st.macro.set || 1;
      }
    } else if (id === 'suPgHubBook') {
      st.pages.hubBook = t.value;
      st.pages.hubTouched = true;
    } else if (id === 'suPgHubSet') {
      st.pages.hubSet = t.value;
      st.pages.hubTouched = true;
    } else if (id === 'suPgDelay') st.pages.delay = t.value;
    else if (id === 'suPgName') return;
    else if (t.dataset.pg) {
      const r = st.pages.rows[+t.closest('[data-pgi]').dataset.pgi];
      r[t.dataset.pg] = t.value;
    } else if (id === 'suShAll') {
      const n = sharedAll(t.checked);
      toast(
        t.checked
          ? `On in ${n} job file${n === 1 ? '' : 's'}; new job files get it too`
          : `Off in ${n} job file${n === 1 ? '' : 's'}`
      );
    } else if (id === 'suShFile') {
      st.shared.file = t.checked;
    } else if (id === 'suShName') return;
    else if (id === 'suConvCure') st.conv.cure = t.value;
    else if (id === 'suConvWait') st.conv.wait = Math.max(3, Math.min(12, +t.value || 6));
    else if (id === 'suJugName') return;
    else if (id === 'suWsetDw') st.wsets.dw = t.value;
    else if (id === 'suWsetOther') st.wsets.other = t.value;
    else if (id === 'suWsetName') return;
    else if (id === 'suUls') st.uls.on = t.checked;
    else if (/^suUls_/.test(id)) {
      const it = findItem(t.value);
      st.uls[id.slice(6)] = it ? it.n : t.value.trim();
    } else if (id === 'suDeck') st.deck.on = t.checked;
    else if (id === 'suDeckPage') deckPageSel = t.value;
    else if (id === 'suDeckDev' || id === 'suDeckGridDev') deckDevSel = t.value;
    else if (id === 'suDeckPinPick') deckPinArmed = t.value;
    else if (id === 'suDeckPinWhen') deckPinCond = t.value;
    else if (id === 'suDeckFuture') deckShowFuture = t.checked;
    else if (id === 'suDeckGridWhen') deckGridCond = t.value;
    else if (S.view === 'deck' && deckPartyChange(t)) {
      /* handled */
    } else if (S.view === 'deck' && deckMenuChange(t)) {
      /* handled */
    } else if (id === 'suDeckName' || id === 'suDeckHideName' || id === 'suDeckPinName' || id === 'suDeckFind') return;
    else if (id === 'suRoll') st.roll.on = t.checked;
    else if (id === 'suRollWhere') st.roll.where = t.value;
    else if (id === 'suSiph') {
      st.siph.on = t.checked;
      if (t.checked && !st.siph.set) {
        st.siph.set = ensureSet(['precast', 'JA', 'Elemental Siphon']);
        toast('Added an Elemental Siphon set ranked for Summoning skill. Fill it from the Gear sets tab.');
      }
    } else if (id === 'suSiphSet') st.siph.set = t.value;
    else if (id === 'suSiphBack') st.siph.resummon = t.checked;
    else if (id === 'suWeapWhen') st.weap.when = t.value;
    else if (id === 'suWeapTP') st.weap.tp = t.value;
    else if (t.dataset.wslot) {
      const s = t.dataset.wslot;
      st.weap.slots = t.checked ? st.weap.slots.concat([s]) : st.weap.slots.filter(x => x !== s);
    } else if (t.dataset.s) {
      const row = st.macro.subs[+t.closest('[data-si]').dataset.si];
      row[t.dataset.s] = t.value;
    } else return;
    S.setup = normSetup(st);
    renderAll();
  });
  ed.addEventListener('click', e => {
    if (S.view === 'deck') {
      if (deckPartyClick(e.target) || deckPinsClick(e) || deckMenuClick(e) || deckGridClick(e) || deckLayoutClick(e))
        return;
      if (e.target.id === 'suDeckWrite') deckWrite();
      return;
    }
    if (S.view !== 'setup') return;
    const sa = e.target.closest('[data-shadd]');
    if (sa || e.target.id === 'suShAdd') {
      const raw = sa ? sa.dataset.shadd : ($('#suShName').value || '').replace(/[^A-Za-z0-9]/g, '');
      if (!raw || !/^[A-Za-z]/.test(raw)) {
        toast('Name it with one word, starting with a letter, like Fishing');
        return;
      }
      const nm = raw.charAt(0).toUpperCase() + raw.slice(1);
      ensureSet(isLac() ? ['Shared_' + nm] : ['shared', nm]);
      renderAll();
      toast(`Added ${nm}. Open it to fill it.`);
      return;
    }
    if (e.target.id === 'suShNew') {
      const fmt = S.format,
        who = S.charName,
        job = S.job,
        lv = S.level;
      asNewFile(() => {
        S.format = fmt;
        S.job = job;
        S.level = lv;
        newFile({ fresh: true });
        S.charName = who;
        S.order.slice().forEach(k => removeSet(k, true));
        S.setup = normSetup(Object.assign({}, S.setup, { shared: { file: true } }));
        for (const n of ['Fishing', 'HELM']) ensureSet(isLac() ? ['Shared_' + n] : ['shared', n]);
        S.current = S.order[0];
        S.view = 'setup';
      });
      renderAll();
      toast('Started your any-job gear file. Fill its sets, then turn on “Use my any-job sets” in each job file.');
      return;
    }
    const pa = e.target.closest('[data-pgadd]');
    if (pa || e.target.id === 'suPgPet' || e.target.id === 'suPgBuff') {
      const kind = pa ? pa.dataset.pgadd : e.target.id === 'suPgPet' ? 'pet' : 'buff',
        name = pa ? pa.dataset.pgname : ($('#suPgName').value || '').trim();
      if (!name) {
        toast('Type a pet or buff name first');
        return;
      }
      const m = S.setup.macro,
        rows = S.setup.pages.rows,
        used = [...rows.map(r => r.set), +m.set];
      let set = 1;
      while (used.includes(set) && set < 10) set++;
      rows.push({ kind, name, book: +m.book || 1, set });
      S.setup.pages.on = true;
      S.setup = normSetup(S.setup);
      renderAll();
      return;
    }
    const pd = e.target.closest('[data-pgdel]');
    if (pd) {
      S.setup.pages.rows.splice(+pd.closest('[data-pgi]').dataset.pgi, 1);
      renderAll();
      return;
    }
    if (e.target.id === 'suHoliday') {
      openHoliday();
      return;
    }
    if (e.target.id === 'suThEdit') {
      const k = thSetKey() || ensureSet(['TreasureHunter']);
      S.current = k;
      S.view = 'sets';
      renderAll();
      return;
    }
    if (e.target.id === 'suLockEdit' || e.target.id === 'suLockMk') {
      const old = S.setup.lock.key,
        made = !S.order.some(isLockSet),
        k = lockSetKey();
      if (e.target.id === 'suLockMk' && S.sets.has(old) && old !== k) {
        const g = resolveGear(S.sets.get(old)),
          to = S.sets.get(k);
        for (const sl of SLOTS) if (g[sl.k] && !g[sl.k].special) to.gear[sl.k] = Object.assign({}, g[sl.k]);
      }
      S.setup.lock.key = k;
      S.setup.lock.on = true;
      S.current = k;
      S.view = 'sets';
      renderAll();
      if (made)
        toast(
          'Made ' + luaPathLabel(S.sets.get(k).path) + '. Pick the gear for your look; your character shows beside it.'
        );
      return;
    }
    if (e.target.id === 'suShAllOn') {
      const n = sharedAll(true);
      renderAll();
      toast(`On in ${n} job file${n === 1 ? '' : 's'}; new job files get it too`);
      return;
    }
    if (e.target.id === 'suShOpen') {
      const info = sharedInfo();
      if (info && !info.here) {
        switchToFile(info.id);
      }
      return;
    }
    const jd = e.target.closest('[data-jugdel]');
    if (jd) {
      S.setup.jug.list.splice(+jd.dataset.jugdel, 1);
      renderAll();
      return;
    }
    if (e.target.id === 'suJugAdd') {
      const v = ($('#suJugName').value || '').trim().toLowerCase();
      const j =
        JUGS.list.find(x => x[0].toLowerCase() === v) ||
        JUGS.list.find(x => x[2].toLowerCase() === v) ||
        JUGS.list.find(x => x[0].toLowerCase().includes(v) || x[2].toLowerCase().includes(v));
      if (!v || !j) {
        toast('Pick a jug from the list');
        return;
      }
      if (!S.setup.jug.list.includes(j[0])) S.setup.jug.list.push(j[0]);
      S.setup.jug.on = true;
      renderAll();
      toast(`Added ${j[0]} (${j[2]})`);
      return;
    }
    const wa = e.target.closest('[data-wsadd]'),
      wg = e.target.closest('[data-wsgo]');
    if (wa || e.target.id === 'suWsetAdd') {
      const raw = wa ? wa.dataset.wsadd : ($('#suWsetName').value || '').replace(/[^A-Za-z0-9]/g, '');
      if (!raw || !/^[A-Za-z]/.test(raw)) {
        toast('Name it with one word, starting with a letter, like ClubShield');
        return;
      }
      const nm = raw.charAt(0).toUpperCase() + raw.slice(1);
      ensureSet(['weapons', nm]);
      S.setup.wsets.on = true;
      S.setup = normSetup(S.setup);
      renderAll();
      toast(`Added sets.weapons.${nm}. Open it to pick the weapons.`);
      return;
    }
    if (wg) {
      S.current = wg.dataset.wsgo;
      S.view = 'sets';
      renderAll();
      return;
    }
    if (e.target.id === 'suAdd') {
      const used = new Set(S.setup.macro.subs.map(x => x.sub));
      const sub =
        ['NIN', 'WHM', 'RDM', 'DNC', 'SCH', 'WAR', 'SAM', 'DRK', 'BLM', 'THF'].find(j => !used.has(j) && j !== S.job) ||
        'WAR';
      S.setup.macro.subs.push({ sub, book: '', set: Math.min(10, S.setup.macro.subs.length + 2) });
      renderAll();
      return;
    }
    const d = e.target.closest('[data-sdel]');
    if (d) {
      S.setup.macro.subs.splice(+d.closest('[data-si]').dataset.si, 1);
      renderAll();
    }
  });
}
// ---------- new set builder ----------
const META = { spells: [], ws: [], ja: [] };
// buff names the game reports, with the spells and abilities that give them (from Windower's resources)
const BUFFS = { list: [], bySource: new Map(), byName: new Map() };
function tierRange(names) {
  const groups = new Map();
  for (const n of names) {
    const m = /^(.*?)\s+(II|III|IV|V|VI)$/.exec(n);
    const b = m ? m[1] : n;
    if (!groups.has(b)) groups.set(b, []);
    groups.get(b).push(m ? m[2] : 'I');
  }
  return [...groups]
    .map(([b, t]) => (t.length > 1 ? `${b} ${t[0]}–${t[t.length - 1]}` : t[0] === 'I' ? b : `${b} ${t[0]}`))
    .join(', ');
}
async function loadBuffs() {
  try {
    const r = await fetch('buffs.json?v=' + APPV);
    BUFFS.list = await r.json();
    for (const [n, g] of BUFFS.list) {
      BUFFS.byName.set(n.toLowerCase(), n);
      for (const x of g) if (!BUFFS.bySource.has(x.toLowerCase())) BUFFS.bySource.set(x.toLowerCase(), n);
    }
    const dl = document.createElement('datalist');
    dl.id = 'dlBuffs';
    dl.innerHTML = BUFFS.list
      .map(([n, g]) => `<option value="${esc(n)}"${g.length ? ` label="from ${esc(tierRange(g))}"` : ''}>`)
      .join('');
    document.body.appendChild(dl);
  } catch (e) {}
}
// the effect names gear would enhance for a buff on you: the abilities and spells that give it, tiers dropped.
// Only real buffs (the game writes ailments in lower case) and never enfeebles, so a Slow set doesn't pull in "Enhances Slow" gear.
// Sublimation: Activated comes from Sublimation; Sublimation: Complete comes from nothing, so it gets none.
function buffBonusTerms(name) {
  const n = String(name || '').trim();
  const k = n.toLowerCase();
  const real = BUFFS.byName.get(k);
  if (!real || real[0] !== real[0].toUpperCase()) return [];
  const g = (BUFFS.list.find(r => r[0] === real) || [, []])[1];
  const bad = new Set(META.spells.filter(sp => /Enfeebling|Dark Magic/.test(sp[1])).map(sp => sp[0].toLowerCase()));
  const out = [];
  for (const x of [real].concat(g)) {
    if (bad.has(x.toLowerCase())) continue;
    const t = x.toLowerCase().replace(/\s+(ii|iii|iv|v|vi)$/, '');
    if (DB.qterms && DB.qterms.has(t) && !out.includes(t)) out.push(t);
  }
  return out;
}
// a spell or ability typed where a buff belongs becomes the buff it gives
function toBuffName(v) {
  const k = String(v || '')
    .trim()
    .toLowerCase();
  if (!k) return v;
  if (BUFFS.byName.has(k)) return BUFFS.byName.get(k);
  if (BUFFS.bySource.has(k)) return BUFFS.bySource.get(k);
  return v;
}
// Our own suggestion list for inputs with list="...": the browser's datalist popup runs off the bottom of the
// window without scrolling (badly in the desktop app), so the input's list is taken over on focus.
const lstOf = t => t && (t.dataset.list || t.getAttribute('list'));
// all: show the whole list (just opened, or the ▾ button), with what's in the field marked; typing narrows it
const COMBO = { el: null, inp: null, at: -1, items: [], all: false };
function comboClose() {
  if (COMBO.el) COMBO.el.remove();
  COMBO.el = null;
  COMBO.inp = null;
  COMBO.at = -1;
}
function comboPick(v) {
  const t = COMBO.inp;
  if (!t) return;
  t.value = v;
  comboClose();
  t.dispatchEvent(new Event('input', { bubbles: true }));
  t.dispatchEvent(new Event('change', { bubbles: true }));
}
function comboDraw() {
  const t = COMBO.inp,
    dl = t && document.getElementById(t.dataset.list);
  if (!dl) return comboClose();
  const q = t.value.trim().toLowerCase(),
    all = [...dl.options].map(o => [o.value, o.label && o.label !== o.value ? o.label : '']);
  const hit = COMBO.all
    ? all
    : q
      ? all
          .filter(([v, l]) => v.toLowerCase().includes(q) || l.toLowerCase().includes(q))
          .sort((a, b) => b[0].toLowerCase().startsWith(q) - a[0].toLowerCase().startsWith(q))
      : all;
  COMBO.items = hit.slice(0, COMBO.all ? hit.length : 200);
  if (COMBO.all && COMBO.at < 0 && q) COMBO.at = COMBO.items.findIndex(([v]) => v.toLowerCase() === q);
  if (!COMBO.items.length || (!COMBO.all && COMBO.items.length === 1 && COMBO.items[0][0].toLowerCase() === q)) {
    if (COMBO.el) COMBO.el.hidden = true;
    return;
  }
  if (!COMBO.el) {
    COMBO.el = document.createElement('div');
    COMBO.el.className = 'combo';
    COMBO.el.setAttribute('role', 'listbox');
    document.body.appendChild(COMBO.el);
    COMBO.el.addEventListener('mousedown', e => {
      e.preventDefault();
      const o = e.target.closest('[data-cv]');
      if (o) comboPick(o.dataset.cv);
    });
  }
  COMBO.el.hidden = false;
  COMBO.at = Math.min(COMBO.at, COMBO.items.length - 1);
  COMBO.el.innerHTML =
    COMBO.items
      .map(
        ([v, l], i) =>
          `<div class="combo-o${i === COMBO.at ? ' on' : ''}" role="option" data-cv="${esc(v)}"><b>${esc(v)}</b>${l ? `<span>${esc(l)}</span>` : ''}</div>`
      )
      .join('') + (hit.length > COMBO.items.length ? '<div class="combo-more">Type to narrow it down…</div>' : '');
  const r = t.getBoundingClientRect(),
    below = innerHeight - r.bottom - 8,
    above = r.top - 8,
    up = below < 180 && above > below;
  Object.assign(COMBO.el.style, {
    left: Math.max(4, Math.min(r.left, innerWidth - Math.max(r.width, 280) - 4)) + 'px',
    minWidth: r.width + 'px',
    maxHeight: Math.min(320, up ? above : below) + 'px',
    top: up ? '' : r.bottom + 2 + 'px',
    bottom: up ? innerHeight - r.top + 2 + 'px' : ''
  });
  const on = COMBO.el.querySelector('.on');
  if (on && COMBO.all) on.scrollIntoView({ block: 'nearest' });
}
function comboOpenAll(t) {
  if (COMBO.inp !== t) comboClose();
  COMBO.inp = t;
  COMBO.all = true;
  COMBO.at = -1;
  comboDraw();
}
document.addEventListener('focusin', e => {
  const t = e.target;
  if (t && t.tagName === 'INPUT' && t.getAttribute('list')) {
    t.dataset.list = t.getAttribute('list');
    t.removeAttribute('list');
  }
  if (t && t.tagName === 'INPUT' && t.dataset.list) {
    comboClose();
    COMBO.inp = t;
    COMBO.all = true;
    requestAnimationFrame(() => {
      if (COMBO.inp === t) comboDraw();
    });
  }
});
document.addEventListener('input', e => {
  if (COMBO.inp && e.target === COMBO.inp) {
    COMBO.at = -1;
    COMBO.all = false;
    comboDraw();
  }
});
// clicking a field whose list was closed (after a pick) opens it again; the ▾ button beside a field opens or closes it
document.addEventListener('click', e => {
  const t = e.target;
  if (t && t.closest && t.closest('.combo-btn')) return e.preventDefault(); // not a click on the field its label holds
  if (t && t.tagName === 'INPUT' && t.dataset.list && (COMBO.inp !== t || !COMBO.el || COMBO.el.hidden))
    comboOpenAll(t);
});
document.addEventListener('mousedown', e => {
  const b = e.target.closest && e.target.closest('.combo-btn');
  if (!b) return;
  e.preventDefault();
  const t = b.parentNode.querySelector('input');
  if (!t) return;
  if (COMBO.inp === t && COMBO.el && !COMBO.el.hidden) return comboClose();
  if (document.activeElement !== t) t.focus();
  comboOpenAll(t);
});
document.addEventListener('focusout', e => {
  if (COMBO.inp && e.target === COMBO.inp) comboClose();
});
document.addEventListener(
  'keydown',
  e => {
    if (!COMBO.inp || e.target !== COMBO.inp || !COMBO.el || COMBO.el.hidden) return;
    const n = COMBO.items.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      COMBO.at = e.key === 'ArrowDown' ? (COMBO.at + 1) % n : COMBO.at <= 0 ? n - 1 : COMBO.at - 1;
      comboDraw();
      const o = COMBO.el.querySelector('.on');
      if (o) o.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && COMBO.at >= 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      comboPick(COMBO.items[COMBO.at][0]);
    } else if (e.key === 'Escape') {
      e.stopImmediatePropagation();
      COMBO.el.hidden = true;
    }
  },
  true
);
addEventListener(
  'scroll',
  e => {
    if (COMBO.el && !COMBO.el.contains(e.target)) comboClose();
  },
  true
);
addEventListener('resize', comboClose);
document.addEventListener('focusin', e => {
  const t = e.target;
  if (!t || t.tagName !== 'INPUT' || !lstOf(t) || !t.value || t.dataset.noclear != null) return;
  t.dataset.was = t.value;
  t.dataset.ph = t.placeholder;
  t.placeholder = t.value;
  t.value = '';
});
document.addEventListener('focusout', e => {
  const t = e.target;
  if (!t || t.tagName !== 'INPUT' || t.dataset.was == null) return;
  if (!t.value) t.value = t.dataset.was;
  t.placeholder = t.dataset.ph || '';
  delete t.dataset.was;
  delete t.dataset.ph;
});
document.addEventListener(
  'change',
  e => {
    const t = e.target;
    if (!t || lstOf(t) !== 'dlBuffs') return;
    const b = toBuffName(t.value);
    if (b !== t.value) {
      const was = t.value.trim();
      t.value = b;
      if (b.toLowerCase() !== was.toLowerCase())
        toast(`${was} shows in game as the “${b}” buff, so that’s what the file checks for.`);
    }
  },
  true
);
async function loadMeta() {
  try {
    const r = await fetch('meta.json?v=' + APPV);
    const d = await r.json();
    META.spells = d.spells.filter(s => s[2] !== 'Trust');
    META.ws = d.ws;
    META.wsi = d.wsi || {};
    META.rolls = d.rolls || [];
    META.wsx = d.wsx || {};
    META.ja = d.ja;
    JA_NAMES = new Set(d.ja.map(j => String(j[0]).toLowerCase()));
  } catch (e) {}
}
const NB_PHASES = [
  ['precast', 'Precast: spell starts casting (Fast Cast)'],
  ['midcast', 'Midcast: spell goes off'],
  ['ws', 'Weapon skill'],
  ['ja', 'Job ability'],
  ['dance', 'Dance (Waltz, Samba, Jig, Step, Flourish)'],
  ['bppre', 'Blood Pact: precast (ability delay, Rage and Ward)'],
  ['rapre', 'Ranged attack: precast (Snapshot)'],
  ['ramid', 'Ranged attack: midcast'],
  ['pet', 'Pet or avatar action (pet midcast)'],
  ['idle', 'Idle'],
  ['engaged', 'Engaged'],
  ['defense', 'Defense (PDT / MDT)'],
  ['resting', 'Resting'],
  ['kiting', 'Kiting (movement)'],
  ['buff', 'While a buff is active']
];
// which kinds of set this job/sub can use (the rest go under Other jobs)
const PET_JOBS = new Set(['SMN', 'BST', 'PUP', 'DRG', 'GEO']);
function phaseUsable(v) {
  const has = j => S.job === j || S.sub === j;
  if (v === 'bppre') return S.job === 'SMN';
  if (v === 'dance') return has('DNC');
  if (v === 'pet') return PET_JOBS.has(S.job) || has('SMN') || has('BST');
  if (v === 'precast' || v === 'midcast') return !!(META.spells && spellsForJob().length);
  return true;
}
// Enfeebling splits by stat: White Magic enfeebles land off MND, Black Magic off INT, except Distract and Frazzle (Black Magic, MND)
const isMndEnfeeble = s => s[2] === 'WhiteMagic' || /^(Distract|Frazzle)/.test(s[0]);
const enfeebleSpells = () => META.spells.filter(s => s[1] === 'Enfeebling Magic');
const MND_ENF_NAMES = () =>
  enfeebleSpells()
    .filter(isMndEnfeeble)
    .map(s => s[0]);
// the general Enfeebling set can't favour MND for white enfeebles and INT for black ones; offer the two sets that do
// Convert: what you'll end up with, and what swapping back to idle throws away
function convHint(st, prof, res) {
  if (!prof.convert) return '';
  const items = {};
  for (const sl of SLOTS) {
    const g = res[sl.k];
    const it = g && !g.special && findItem(g.name);
    if (it) items[sl.k] = it;
  }
  const t = hpmpWith(items, prof);
  if (!t)
    return '<div class="subst-warn" style="border-color:var(--line); background:var(--sunk)">Pick your race at the top to see your HP and MP in this set.</div>';
  const got = Math.min(t.HP, t.MP),
    lost = Math.abs(t.HP - t.MP);
  const ik = S.order.find(k => {
    const p = S.sets.get(k).path;
    return p.length === 1 && /^idle$/i.test(String(p[0]));
  });
  let idle = '';
  if (ik) {
    const r2 = resolveGear(S.sets.get(ik)),
      it2 = {};
    for (const sl of SLOTS) {
      const g = r2[sl.k];
      const it = g && !g.special && findItem(g.name);
      if (it) it2[sl.k] = it;
    }
    const ti = hpmpWith(it2, profileFor(S.sets.get(ik).path));
    if (ti && ti.MP < got)
      idle = ` Your idle set’s max MP is <b>${ti.MP}</b>, so going back to it after Convert drops you to ${ti.MP} MP; keep some MP gear in idle or swap slowly.`;
  }
  return `<div class="subst-warn" style="border-color:var(--line); background:var(--sunk)"><b>Convert</b> swaps current HP and MP. In this set: max HP <b>${t.HP}</b>, max MP <b>${t.MP}</b>. With full HP you come out with about <b>${got} MP</b>${lost ? ` (${lost} ${t.HP > t.MP ? 'HP over your max MP is lost' : 'MP short of full, since your HP is lower'})` : ''}. Your HP afterwards is whatever MP you had.${idle} Turn on the Convert helper in Setup to cure up in this set first.</div>`;
}
// which blue spells a family set covers, split into the ones you can set now and the ones still to learn
function bluHint(st) {
  const c =
    (st.path.includes('Blue Magic') || (['midcast', 'precast'].includes(st.path[0]) && st.path[1] !== 'Pet')
      ? st.path.find(x => BLU_MAP[x])
      : null) || ((isLac() && String(st.path[0]).match(/^(?:Midcast|Precast)_(?:Blue Magic_)?(\w+)$/)) || [])[1];
  if (!c || !BLU_MAP[c] || !isBlu()) return '';
  const cap = bluCap(),
    all = BLU_MAP[c].map(n => [n, bluLevel(n)]).sort((a, b) => (a[1] ?? 999) - (b[1] ?? 999) || az(a[0], b[0]));
  const now = all.filter(x => x[1] != null && x[1] <= cap),
    later = all.filter(x => !(x[1] != null && x[1] <= cap));
  const li = x => `${esc(x[0])}${x[1] != null ? ` <span class="muted">${x[1]}</span>` : ''}`;
  return `<div class="subst-warn" style="border-color:var(--line); background:var(--sunk)"><b>${esc(c)}</b> · ${esc(BLU_DESC[c])}. Worn for ${now.length ? `${now.length} spell${now.length === 1 ? '' : 's'} you can set at Lv ${cap}: ${now.map(li).join(', ')}` : `no spell you can set yet at Lv ${cap}`}.${later.length ? ` <span class="muted">Later: ${later.map(li).join(', ')}.</span>` : ''} Spells you haven't set simply never call this set.</div>`;
}
function enfSplitHint(st) {
  if (isLac() || st.path.join('/') !== 'midcast/Enfeebling Magic') return '';
  const mix = enfeebleMix(S.job, 99, S.sub);
  const miss = ['MndEnfeebles', 'IntEnfeebles'].filter(
    n => (n === 'MndEnfeebles' ? mix.m : mix.i) && !S.sets.has(pkey(['midcast', n]))
  );
  if (!miss.length || !(mix.m || mix.i)) return '';
  return `<div class="subst-warn" style="border-color:var(--line); background:var(--sunk)">${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''} has ${mix.m ? `${mix.m} white enfeeble${mix.m === 1 ? '' : 's'} (MND: Slow, Paralyze, Silence…)` : ''}${mix.m && mix.i ? ' and ' : ''}${mix.i ? `${mix.i} black enfeeble${mix.i === 1 ? '' : 's'} (INT: Sleep, Bind, Gravity…)` : ''}. This set is ranked for both. <button class="btn" id="enfSplit">Add ${miss.map(n => (n === 'MndEnfeebles' ? 'MND' : 'INT')).join(' and ')} version${miss.length > 1 ? 's' : ''}</button> <span class="muted">Built on this set; ${S.format === 'mote' ? 'Mote' : 'the file'} picks the right one for each spell.</span></div>`;
}
function enfeebleMix(job, level, sub) {
  let m = 0,
    i = 0;
  for (const s of enfeebleSpells()) {
    const a = s[3][jobId(job)],
      b = sub ? s[3][jobId(sub)] : null;
    if ((a != null && a <= level) || (b != null && b <= subCap(level, job))) isMndEnfeeble(s) ? m++ : i++;
  }
  return { m, i };
}
const NB_GROUP_LABEL = {
  MndEnfeebles: 'MndEnfeebles (Slow, Paralyze, Silence, Dia, Distract…)',
  IntEnfeebles: 'IntEnfeebles (Sleep, Bind, Gravity, Blind, Poison…)',
  ElementalNinjutsu: 'ElementalNinjutsu (Katon, Hyoton, Huton, Doton, Raiton, Suiton)',
  NinjutsuDebuff: 'NinjutsuDebuff (Kurayami, Hojo, Jubaku, Dokumori, Aisha, Yurin)',
  NinjutsuBuff: 'NinjutsuBuff (Tonko, Monomi, Migawari, Kakka, Myoshu, Gekka, Yain)'
};
const NB_SKILLS = [
  'Blue Magic',
  'Dark Magic',
  'Divine Magic',
  'Elemental Magic',
  'Enfeebling Magic',
  'Enhancing Magic',
  'Geomancy',
  'Healing Magic',
  'Ninjutsu',
  'Singing',
  'Summoning Magic'
];
const NB_GROUPS = [
  'Ballad',
  'Carol',
  'Elegy',
  'Etude',
  'Lullaby',
  'Madrigal',
  'Mambo',
  'March',
  'Mazurka',
  'Minne',
  'Minuet',
  'Paeon',
  'Prelude',
  'Requiem',
  'Threnody',
  'Banish',
  'Holy',
  'Protectra',
  'Shellra',
  'Cure',
  'Curaga',
  'StatusRemoval',
  'Cursna',
  'Raise',
  'Reraise',
  'Teleport',
  'Refresh',
  'Regen',
  'BarElement',
  'Protect',
  'Shell',
  'Stoneskin',
  'Phalanx',
  'Aquaveil',
  'Utsusemi',
  'ElementalNinjutsu',
  'NinjutsuDebuff',
  'NinjutsuBuff',
  'Helix',
  'Storm',
  'Drain',
  'Aspir',
  'Absorb',
  'MndEnfeebles',
  'IntEnfeebles',
  'SongEffect',
  'SongDebuff',
  'Geomancy',
  'Indi'
].sort(az);
const NB_PET = [
  'BloodPactWard',
  'DebuffBloodPactWard',
  'BloodPactRage',
  'PhysicalBloodPactRage',
  'MagicalBloodPactRage',
  'WS',
  'MagicReady',
  'WeaponSkill',
  'Elemental Magic',
  'Cure',
  'HealingBreath',
  'Breath'
].sort(az);
const NB = {
  where: '',
  pet: '',
  avatar: 'Ifrit',
  phase: 'midcast',
  scope: 'skill',
  skill: 'Enhancing Magic',
  group: 'Cure',
  name: '',
  mode: '',
  modeText: '',
  base: 'auto',
  raw: ''
};
// the spells this job/sub can cast at its level, lowest level first: [name, level label]
const spellRowsForJob = () =>
  META.spells
    .filter(s => !UNLEARNABLE_SP.has(s[0]))
    .map(s => {
      const a = s[3][jobId(S.job)],
        b = subSpLv(s, S.sub);
      const okA = mainSpOk(a),
        okB = b != null && b <= subLevel();
      if (!okA && !okB) return null;
      const lv = okA ? a : b * 2;
      return [s[0], lv, okA ? `${S.job} Lv ${a}` : `/${S.sub} Lv ${b}`];
    })
    .filter(Boolean)
    .sort((x, y) => x[1] - y[1] || az(x[0], y[0]));
const spellsForJob = () => spellRowsForJob().map(r => r[0]);
// the set path the builder describes (GearSwap / Mote form; LuAshitacast names are derived from it)
// the job's weapon skills from LandSandBoat (meta.wsi: [weapon type, skill needed, classic skill, jobs bitmask, main job only, needs a quest])
function wsForJob() {
  const wsi = META.wsi || {},
    jb = jobId(S.job),
    classic = tpOpts().f === 'classic',
    out = [];
  for (const n in wsi) {
    const [type, lv, lvc, jobs, main, quest] = wsi[n];
    if (jobs && !((jobs >> jb) & 1)) continue;
    out.push({ n, type, lv: classic ? lvc : lv, jobs, main, quest, special: !lv && !jobs });
  }
  return out.sort((a, b) => a.special - b.special || (a.lv || 9999) - (b.lv || 9999) || az(a.n, b.n));
}
const wsNeed = (w, classic) =>
  w.special
    ? 'needs its relic, mythic or empyrean weapon'
    : !w.lv
      ? 'needs its own weapon' + (w.quest ? ' and a quest' : '')
      : `skill ${w.lv}${w.quest ? ' + quest' : ''}`;
// start on the weapon your fighting set uses, if it has one
function defaultWsType(types) {
  const k = S.order.find(x => S.sets.get(x).path.join('/') === 'engaged') || S.order.find(x => /^engaged/i.test(x));
  if (k) {
    const st = S.sets.get(k);
    const wc = setWeaponClass(st);
    if (wc && types.includes(SKILL_NAME[wc])) return SKILL_NAME[wc];
    const m = resolveGear(st).main;
    const it = m && !m.special && findItem(m.name);
    if (it && types.includes(SKILL_NAME[it.sk])) return SKILL_NAME[it.sk];
  }
  return types[0] || '*';
}
// spell groups (Mote's spell maps) this job or support job has a spell in, at any level
const GROUP_TEST = {
  SongEffect: sp => sp[2] === 'BardSong' && !/lullaby|elegy|requiem|threnody|finale|nocturne|virelai/i.test(sp[0]),
  SongDebuff: sp => sp[2] === 'BardSong' && /lullaby|elegy|requiem|threnody|finale|nocturne|virelai/i.test(sp[0]),
  MndEnfeebles: sp => sp[1] === 'Enfeebling Magic' && isMndEnfeeble(sp),
  IntEnfeebles: sp => sp[1] === 'Enfeebling Magic' && !isMndEnfeeble(sp),
  StatusRemoval: sp => /^(Poisona|Paralyna|Blindna|Silena|Stona|Viruna|Cursna|Erase)$/.test(sp[0]),
  BarElement: sp => /^Bar(fire|blizzard|aero|stone|thunder|water)/i.test(sp[0]),
  ElementalNinjutsu: sp => /^(Katon|Hyoton|Huton|Doton|Raiton|Suiton)/.test(sp[0]),
  NinjutsuDebuff: sp => /^(Kurayami|Hojo|Jubaku|Dokumori|Aisha|Yurin)/.test(sp[0]),
  NinjutsuBuff: sp => /^(Tonko|Monomi|Migawari|Kakka|Myoshu|Gekka|Yain)/.test(sp[0]),
  Storm: sp => /storm( II)?$/.test(sp[0]) && sp[1] === 'Enhancing Magic',
  Helix: sp => /helix/i.test(sp[0]),
  Indi: sp => /^Indi-/.test(sp[0]),
  Geomancy: sp => sp[1] === 'Geomancy',
  Cure: sp => /^Cure/.test(sp[0]),
  Curaga: sp => /^Curaga/.test(sp[0]),
  Raise: sp => /^(Raise|Arise)/.test(sp[0]),
  Reraise: sp => /^Reraise/.test(sp[0]),
  Teleport: sp => /^(Teleport|Recall|Warp|Retrace|Escape)/.test(sp[0]),
  Protect: sp => /^Protect( |$)/.test(sp[0]),
  Shell: sp => /^Shell( |$)/.test(sp[0]),
  Protectra: sp => /^Protectra/.test(sp[0]),
  Shellra: sp => /^Shellra/.test(sp[0])
};
function groupUsable(g) {
  const jm = jobId(S.job),
    js = S.sub ? jobId(S.sub) : 0;
  const t = GROUP_TEST[g] || (sp => new RegExp('(^|\\s)' + g + '(\\s|$)', 'i').test(sp[0]));
  return META.spells.some(sp => (sp[3][jm] != null || (js && sp[3][js] != null)) && t(sp));
}
function nbPath() {
  const n = NB,
    nm = (n.name || '').trim();
  const target = () =>
    n.scope === 'skill' ? n.skill : n.scope === 'group' ? n.group : n.scope === 'spell' ? nm : null;
  let p;
  switch (n.phase) {
    case 'precast':
      p = ['precast', 'FC'];
      if (n.scope !== 'all') {
        if (!target()) return null;
        p.push(target().replace(/^BLU:/, ''));
      }
      break;
    case 'midcast':
      if (n.scope === 'all') p = ['midcast', 'FastRecast'];
      else {
        if (!target()) return null;
        p = /^BLU:/.test(target()) ? ['midcast', 'Blue Magic', target().slice(4)] : ['midcast', target()];
      }
      break;
    case 'ws':
      p = ['precast', 'WS'];
      if (n.scope === 'spell') {
        if (!nm) return null;
        p.push(nm);
      }
      break;
    case 'ja':
      if (!nm) return null;
      p = ['precast', 'JA', nm];
      break;
    case 'dance':
      p = ['precast', n.dkind || 'Waltz'];
      if (nm) p.push(nm);
      break;
    case 'bppre':
      p = ['precast', 'BloodPactWard'];
      break;
    case 'rapre':
      p = ['precast', 'RA'];
      break;
    case 'ramid':
      p = ['midcast', 'RA'];
      break;
    case 'pet':
      p = ['midcast', 'Pet'];
      {
        const t = n.scope === 'spell' ? nm : n.group;
        if (!t) return null;
        p.push(t);
      }
      break;
    case 'idle': {
      if (n.where === 'Mounted') return isLac() ? ['Idle_Mounted'] : ['idle', 'Mounted'];
      p = ['idle'];
      if (n.where === 'Town') p.push('Town');
      const mode = n.mode === 'custom' ? (n.modeText || '').trim() : n.mode;
      if (mode) p.push(mode);
      if (n.pet === 'pet') p.push('Pet');
      else if (n.pet === 'petEngaged') p.push('Pet', 'Engaged');
      else if (n.pet === 'avatar') {
        if (!n.avatar) return null;
        p.push('Pet', n.avatar);
      } else if (n.pet === 'avatarEngaged') {
        if (!n.avatar) return null;
        p.push('Pet', 'Engaged', n.avatar);
      } else if (n.pet === 'day') p.push('Pet', 'Day');
      else if (n.pet === 'weather') p.push('Pet', 'Weather');
      return isLac() ? [lacName(p)] : p;
    }
    case 'engaged':
      p = ['engaged'];
      break;
    case 'defense':
      p = ['defense', n.group === 'MDT' ? 'MDT' : 'PDT'];
      break;
    case 'resting':
      p = ['resting'];
      break;
    case 'kiting':
      p = ['Kiting'];
      break;
    case 'buff':
      if (!nm) return null;
      p = ['buff', nm];
      break;
  }
  const mode = n.mode === 'custom' ? (n.modeText || '').trim() : n.mode;
  if (mode) p.push(mode);
  return isLac() ? [lacName(p)] : p;
}
// nearest existing set up the path, used as the default parent
function nbAutoBase(p) {
  if (isLac()) {
    const parts = p[0].split('_');
    for (let i = parts.length - 1; i >= 1; i--) {
      const k = pkey([parts.slice(0, i).join('_')]);
      if (S.sets.has(k)) return k;
    }
    return null;
  }
  for (let i = p.length - 1; i >= 1; i--) {
    const k = pkey(p.slice(0, i));
    if (S.sets.has(k) && !(p[0] === 'precast' && i === 1)) return k;
  }
  return null;
}
function renderNewSet() {
  const n = NB,
    ph = n.phase;
  const opt = (v, l, cur) =>
    `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(l)}</option>`;
  const spellish = ph === 'precast' || ph === 'midcast';
  let forHtml = '';
  if (spellish) {
    forHtml = `<label class="field">For<select id="nbScope">${opt('all', ph === 'precast' ? 'All spells' : 'All spells (fast recast fallback)', n.scope)}${opt('skill', 'A magic skill', n.scope)}${opt('group', 'A spell group (Cure, BarElement…)', n.scope)}${opt('spell', 'One specific spell', n.scope)}</select></label>`;
    if (n.scope === 'skill')
      forHtml += `<label class="field">Skill<select id="nbSkill">${NB_SKILLS.map(s => opt(s, s, n.skill)).join('')}</select></label>`;
    if (n.scope === 'group') {
      const byL = (a, b) => az(NB_GROUP_LABEL[a] || a, NB_GROUP_LABEL[b] || b),
        mine = NB_GROUPS.filter(groupUsable).sort(byL),
        rest = NB_GROUPS.filter(g => !groupUsable(g)).sort(byL);
      const bluG = isBlu() ? BLU_CATS.map(c => 'BLU:' + c) : [];
      if (!mine.includes(n.group) && !rest.includes(n.group) && !bluG.includes(n.group))
        n.group = bluG.find(g => bluKnown(g.slice(4)).length) || mine[0] || NB_GROUPS[0];
      if (!mine.includes(n.group) && !bluG.includes(n.group) && mine.length && !NB.groupTouched) n.group = mine[0];
      const bluOpts = isBlu()
        ? `<optgroup label="Blue magic families (spells you can set at Lv ${bluCap()})">${BLU_CATS.map(c => {
            const k = bluKnown(c);
            return opt(
              'BLU:' + c,
              `${c} · ${BLU_DESC[c]} · ${k.length ? k.length + ': ' + k.slice(0, 4).join(', ') + (k.length > 4 ? '…' : '') : 'none yet'}`,
              n.group
            );
          }).join('')}</optgroup>`
        : '';
      forHtml += `<label class="field">Group<select id="nbGroup">${bluOpts}${mine.length ? `<optgroup label="${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''} can cast">${mine.map(s => opt(s, NB_GROUP_LABEL[s] || s, n.group)).join('')}</optgroup>` : ''}<optgroup label="Other groups">${rest.map(s => opt(s, NB_GROUP_LABEL[s] || s, n.group)).join('')}</optgroup></select></label>`;
    }
    if (n.scope === 'spell') {
      const rowsS = spellRowsForJob(),
        list = rowsS.map(r => r[0]);
      forHtml += `<label class="field">Spell (${list.length} for ${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''} Lv ${S.level})<input id="nbName" list="nbSpells" value="${esc(n.name)}" placeholder="Cure IV" autocomplete="off"></label><datalist id="nbSpells">${rowsS.map(r => `<option value="${esc(r[0])}" label="${esc(r[2])}">`).join('')}</datalist>`;
    }
  } else if (ph === 'ws') {
    forHtml = `<label class="field">For<select id="nbScope">${opt('all', 'Any weapon skill (default WS set)', n.scope === 'spell' ? 'spell' : 'all')}${opt('spell', 'One weapon skill', n.scope)}</select></label>`;
    if (n.scope === 'spell') {
      // weapon skills this job can learn, by weapon type, lowest skill first
      const L = wsForJob(),
        types = [...new Set(L.map(w => w.type))].sort((a, b) => (SKILL_ID[a] || 99) - (SKILL_ID[b] || 99));
      if (!n.wtype || (n.wtype !== '*' && !types.includes(n.wtype))) n.wtype = defaultWsType(types);
      const show = L.filter(w => n.wtype === '*' || w.type === n.wtype);
      const classic = tpOpts().f === 'classic';
      forHtml += `<label class="field">Weapon type<select id="nbWtype">${types.map(t => opt(t, t + ' (' + L.filter(w => w.type === t).length + ')', n.wtype)).join('')}${opt('*', 'All weapon types', n.wtype)}</select></label>
        <label class="field">Weapon skill<input id="nbName" list="nbWS" value="${esc(n.name)}" placeholder="${esc((show[0] || { n: 'Savage Blade' }).n)}" autocomplete="off"></label><datalist id="nbWS">${show.map(w => `<option value="${esc(w.n)}" label="${esc((n.wtype === '*' ? w.type + ' · ' : '') + wsNeed(w, classic))}">`).join('')}</datalist>`;
    }
  } else if (ph === 'dance') {
    // Mote picks these by the move's type: sets.precast.Waltz, then sets.precast.Waltz['Curing Waltz III'] when it exists
    const kinds = [
      ['Waltz', 'Waltz'],
      ['Samba', 'Samba'],
      ['Jig', 'Jig'],
      ['Step', 'Step'],
      ['Flourish1', 'Flourish I (Animated, Violent, Desperate…)'],
      ['Flourish2', 'Flourish II (Reverse, Building, Wild…)'],
      ['Flourish3', 'Flourish III (Climactic, Striking, Ternary)']
    ];
    if (!n.dkind) n.dkind = 'Waltz';
    const moves = (META.ja || [])
      .filter(j => j[1] === n.dkind)
      .sort((a, b) => (a[3] || 0) - (b[3] || 0) || az(a[0], b[0]))
      .map(j => j[0]);
    forHtml = `<label class="field">Kind<select id="nbDkind">${kinds.map(([k, l]) => opt(k, l, n.dkind)).join('')}</select></label>
      <label class="field">One move (optional)<input id="nbName" list="nbDance" value="${esc(n.name)}" placeholder="all ${esc(n.dkind.replace(/\d$/, ''))}s" autocomplete="off"></label><datalist id="nbDance">${moves.map(m => `<option value="${esc(m)}">`).join('')}</datalist>`;
  } else if (ph === 'ja') {
    const mine = (JOBDATA[S.job] || { ja: [] }).ja;
    // abilities this job/sub/level has first, then the rest with what they need
    const ix = useIndex(),
      sl = subLevel();
    // pet moves (Blood Pacts, Ready moves) live under Pet or avatar action, not here
    const jaType = new Map((META.ja || []).map(j => [j[0], j[1]]));
    const rows = [...useIdxJA(ix)]
      .filter(a => !/^(BloodPact|Monster)/.test(jaType.get(a.name) || ''))
      .map(a => {
        const J = JOBS[a.job - 1];
        const ok = (J === S.job && S.level >= a.lv) || (J === S.sub && !a.main && sl >= a.lv);
        return [
          a.name,
          ok,
          (J === S.sub && J !== S.job ? '/' : '') + `${J} Lv ${a.lv}` + (a.main ? ' · main job only' : ''),
          J === S.job ? 0 : J === S.sub ? 1 : 2,
          a.lv
        ];
      });
    rows.sort((x, y) => y[1] - x[1] || x[3] - y[3] || x[4] - y[4] || az(x[0], y[0]));
    const okN = rows.filter(r => r[1]).length;
    forHtml = `<label class="field">Ability (${okN} usable as ${esc(S.job)}${S.sub ? '/' + esc(S.sub) : ''} Lv ${S.level}; others listed after)<input id="nbName" list="nbJA" value="${esc(n.name)}" placeholder="${esc(mine[0] || 'Provoke')}" autocomplete="off"></label><datalist id="nbJA">${rows.map(r => `<option value="${esc(r[0])}" label="${r[1] ? '✓ ' : ''}${esc(r[2])}">`).join('')}</datalist>`;
  } else if (ph === 'pet') {
    forHtml = `<label class="field">For<select id="nbScope">${opt('group', 'A group (Ward, Rage, Ready…)', n.scope === 'spell' ? 'spell' : 'group')}${opt('spell', 'One specific move', n.scope)}</select></label>`;
    forHtml +=
      n.scope === 'spell'
        ? `<label class="field">Move<input id="nbName" list="nbPet" value="${esc(n.name)}" placeholder="Flaming Crush" autocomplete="off"></label><datalist id="nbPet">${META.ja
            .filter(j => /BloodPact|Monster|PetCommand|Ready/.test(j[1]))
            .map(j => j[0])
            .sort(az)
            .map(s => `<option value="${esc(s)}">`)
            .join('')}</datalist>`
        : `<label class="field">Group<select id="nbGroup">${NB_PET.map(s => opt(s, s, n.group)).join('')}</select></label>`;
  } else if (ph === 'idle') {
    const avs = COND.avatar.opts;
    forHtml =
      `<label class="field">Where<select id="nbWhere">${opt('', 'Anywhere', n.where || '')}${opt('Town', 'In town', n.where)}${opt('Mounted', 'On a mount or chocobo', n.where)}</select></label>` +
      (n.where === 'Mounted'
        ? ''
        : `<label class="field">With a pet<select id="nbPet">${opt('', 'No pet condition', n.pet || '')}${opt('pet', 'Pet or avatar is out', n.pet)}${opt('petEngaged', 'Pet or avatar is engaged', n.pet)}${opt('avatar', 'A specific avatar is out', n.pet)}${opt('avatarEngaged', 'A specific avatar is engaged', n.pet)}${opt('day', 'Avatar matches the day', n.pet)}${opt('weather', 'Avatar matches the weather', n.pet)}</select></label>` +
          '') +
      (n.where !== 'Mounted' && (n.pet === 'avatar' || n.pet === 'avatarEngaged')
        ? `<label class="field">Avatar<select id="nbAvatar">${avs.map(x => opt(x, x, n.avatar || avs[0])).join('')}</select></label>`
        : '');
  } else if (ph === 'bppre') {
    forHtml = `<p class="fine">Blood Pact delay gear lowers Rage and Ward alike (no piece is Rage-only or Ward-only), so this makes one set, <code>precast.BloodPactWard</code>, and a <code>precast.BloodPactRage</code> that copies it. Mote picks the precast set by the pact's type, so both names are needed.</p>`;
  } else if (ph === 'defense') {
    forHtml = `<label class="field">Type<select id="nbGroup">${opt('PDT', 'Physical (PDT)', n.group)}${opt('MDT', 'Magical (MDT)', n.group)}</select></label>`;
  } else if (ph === 'buff') {
    forHtml = `<label class="field">Buff<input id="nbName" list="dlBuffs" value="${esc(n.name)}" placeholder="Doom" autocomplete="off"></label><p class="fine">Pick from the list or type to search. Spells with tiers share one buff: Protect II–V all show as Protect, Utsusemi as Copy Image. If you type a spell or ability, it changes to its buff.</p>`;
  }
  const p = nbPath();
  const exists = p && S.sets.has(pkey(p));
  const auto = p ? nbAutoBase(p) : null;
  const baseSel = `<label class="field">Inherits from<select id="nbBase">${opt('auto', auto ? 'Automatic: ' + luaPathLabel(S.sets.get(auto).path) : 'Automatic: none', n.base)}${opt('', 'None', n.base)}${keysAZ(
    S.order
  )
    .map(k => opt(k, luaPathLabel(S.sets.get(k).path), n.base))
    .join('')}</select></label>`;
  $('#nbBody').innerHTML = `
    <label class="field">Used for<select id="nbPhase">${(() => {
      const all = NB_PHASES.slice().sort((a, b) => az(a[1], b[1])),
        mine = all.filter(([v]) => phaseUsable(v)),
        rest = all.filter(([v]) => !phaseUsable(v));
      return (
        mine.map(([v, l]) => opt(v, l, ph)).join('') +
        (rest.length ? `<optgroup label="Other jobs">${rest.map(([v, l]) => opt(v, l, ph)).join('')}</optgroup>` : '')
      );
    })()}</select></label>
    <div class="row nb-row">${forHtml}</div>
    <div class="row nb-row"><label class="field">Mode (optional)<select id="nbMode">${opt('', 'None', n.mode)}${['Acc', 'Resistant', 'DT', 'MB', 'Low', 'Mid', 'High'].map(m => opt(m, m, n.mode)).join('')}${opt('custom', 'Custom…', n.mode)}</select></label>${n.mode === 'custom' ? `<label class="field">Mode name<input id="nbModeText" value="${esc(n.modeText)}" placeholder="FullTP" autocomplete="off"></label>` : ''}${baseSel}</div>
    <div class="nb-prev">${p ? `<code>${esc(luaPathLabel(p))}</code>${exists ? '<span class="chip unknown">Already in your file: Add opens it</span>' : ''}` : '<span class="muted">Fill in the fields above.</span>'}</div>
    <details class="nb-adv"${n.raw ? ' open' : ''}><summary>Or type the Lua name yourself</summary><input id="nbRaw" aria-label="Lua name of the set" value="${esc(n.raw)}" placeholder="${isLac() ? 'Midcast_Cure_Resistant' : "midcast['Enhancing Magic'].Self"}" autocomplete="off"></details>`;
  $('#nbAdd').disabled = !p && !n.raw.trim();
}
function nbCommit() {
  let p = null;
  if (NB.raw.trim()) {
    const v = NB.raw.trim();
    p = isLac()
      ? [v.replace(/^sets\[['"]|['"]\]$/g, '')]
      : pathFromExpr(v.startsWith('sets') ? v : 'sets.' + v) || null;
    if (!p || !p.length) {
      toast("Write the set like sets.midcast.Cure or precast.WS['Savage Blade']");
      return;
    }
  } else p = nbPath();
  if (!p) return;
  const k = pkey(p);
  if (S.sets.has(k)) {
    S.current = k;
    toast('That set is already in your file, so it’s opened');
  } else {
    const base = NB.raw.trim() ? null : NB.base === 'auto' ? nbAutoBase(p) : NB.base || null;
    S.current = addSet(p, {}, base && S.sets.has(base) ? base : undefined);
    let msg = 'Added ' + luaPathLabel(p) + (base ? ', inheriting from ' + luaPathLabel(S.sets.get(base).path) : '');
    if (!NB.raw.trim() && NB.phase === 'bppre') {
      const rk = pkey(['precast', 'BloodPactRage']);
      if (!S.sets.has(rk)) {
        addSet(['precast', 'BloodPactRage'], {}, isLac() ? null : S.current);
        msg += ', plus precast.BloodPactRage copying it';
      }
    }
    if (!NB.raw.trim() && NB.phase === 'idle' && NB.where === 'Mounted') {
      const k = S.current;
      if (!S.rules.some(r => r.when === 'mount' && ruleEquips(r).some(a => a.k === k))) {
        S.rules.push(newRule({ name: 'Mounted', when: 'mount', conds: [], acts: [{ t: 'set', k }] }));
        msg += '. Added a rule to wear it while mounted';
      }
    }
    // nothing picks a set by avatar name on its own, so add the rule that does
    const petRule = { avatar: 1, avatarEngaged: 1, day: 1, weather: 1 }[NB.pet];
    if (!NB.raw.trim() && NB.phase === 'idle' && NB.where !== 'Mounted' && petRule) {
      const k = S.current;
      const mode = NB.mode === 'custom' ? (NB.modeText || '').trim() : NB.mode;
      const conds =
        NB.pet === 'day'
          ? [{ t: 'petday' }]
          : NB.pet === 'weather'
            ? [{ t: 'petweather' }]
            : [{ t: 'avatar', v: NB.avatar }];
      if (NB.pet === 'avatarEngaged') conds.push({ t: 'petengaged' });
      if (NB.where === 'Town') conds.push({ t: 'town' });
      const what =
        NB.pet === 'day'
          ? 'avatar matches the day'
          : NB.pet === 'weather'
            ? 'avatar matches the weather'
            : NB.avatar + (NB.pet === 'avatarEngaged' ? ' engaged' : '');
      if (mode && S.format === 'mote') conds.push({ t: 'mode', v: 'IdleMode = ' + mode });
      else if (mode === 'DT') conds.push({ t: 'toggle', v: 'dt' });
      if (!S.rules.some(r => ruleEquips(r).some(a => a.k === k))) {
        S.rules.push(
          newRule({
            name: 'Idle: ' + what + (mode ? ' (' + mode + ')' : ''),
            when: 'idle',
            conds,
            acts: [{ t: 'set', k }]
          })
        );
        msg += '. Added a rule to wear it when ' + what;
      }
    }
    toast(msg);
  }
  NB.raw = '';
  $('#newSetDlg').hidden = true;
  S.view = 'sets';
  revealInTree(S.current);
  renderAll();
}
function bindNewSet() {
  $('#newSetBtn').addEventListener('click', () => {
    NB.name = '';
    NB.raw = '';
    NB.modeText = '';
    $('#newSetDlg').hidden = false;
    renderNewSet();
    setTimeout(() => {
      const f = $('#nbPhase');
      if (f && f.focus) f.focus();
    }, 30);
  });
  $('#nbCancel').addEventListener('click', () => {
    $('#newSetDlg').hidden = true;
  });
  $('#newSetDlg').addEventListener('click', e => {
    if (e.target.id === 'newSetDlg') $('#newSetDlg').hidden = true;
  });
  $('#nbAdd').addEventListener('click', nbCommit);
  const body = $('#nbBody');
  const read = (e, rerender) => {
    const t = e.target,
      map = {
        nbWhere: 'where',
        nbPet: 'pet',
        nbAvatar: 'avatar',
        nbPhase: 'phase',
        nbScope: 'scope',
        nbSkill: 'skill',
        nbGroup: 'group',
        nbName: 'name',
        nbMode: 'mode',
        nbModeText: 'modeText',
        nbBase: 'base',
        nbRaw: 'raw',
        nbWtype: 'wtype',
        nbDkind: 'dkind'
      };
    const k = map[t.id];
    if (!k) return;
    NB[k] = t.value;
    if (k === 'wtype' || k === 'dkind') NB.name = '';
    if (k === 'group') NB.groupTouched = true;
    if (k === 'phase') {
      NB.pet = '';
      NB.where = '';
      NB.scope = ['precast', 'midcast'].includes(t.value)
        ? 'skill'
        : ['ws'].includes(t.value)
          ? 'all'
          : t.value === 'pet'
            ? 'group'
            : 'all';
      NB.name = '';
      NB.group =
        t.value === 'pet'
          ? S.job === 'SMN'
            ? 'BloodPactWard'
            : S.job === 'BST'
              ? 'WS'
              : 'WeaponSkill'
          : t.value === 'bppre'
            ? 'BloodPactWard'
            : t.value === 'defense'
              ? 'PDT'
              : 'Cure';
    }
    if (rerender) renderNewSet();
    else {
      const p = nbPath();
      const pv = body.querySelector('.nb-prev');
      if (pv)
        pv.innerHTML = p
          ? `<code>${esc(luaPathLabel(p))}</code>${S.sets.has(pkey(p)) ? '<span class="chip unknown">Already in your file: Add opens it</span>' : ''}`
          : '<span class="muted">Fill in the fields above.</span>';
      $('#nbAdd').disabled = !p && !NB.raw.trim();
    }
  };
  body.addEventListener('change', e => read(e, true));
  body.addEventListener('input', e => {
    if (e.target.tagName === 'INPUT') read(e, false);
  });
  body.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (lstOf(e.target) === 'dlBuffs') e.target.value = toBuffName(e.target.value);
      read(e, false);
      nbCommit();
    }
  });
}
// copy a spell set between precast and midcast
function phaseTwin(path) {
  if (isLac()) {
    const n = path[0];
    if (/^Precast_/.test(n)) return ['Midcast_' + n.slice(8)];
    if (/^Midcast_/.test(n) && n !== 'Midcast') return ['Precast_' + n.slice(8)];
    return null;
  }
  if (path[0] === 'precast' && path[1] === 'FC' && path.length > 2) return ['midcast'].concat(path.slice(2));
  if (path[0] === 'midcast' && path.length > 1 && !['Pet', 'RA', 'FastRecast'].includes(path[1]))
    return ['precast', 'FC'].concat(path.slice(1));
  return null;
}
// ---------- Simple mode (for newer players) ----------
const UIKEY = 'swapsmith.ui',
  OWNKEY = 'swapsmith.owned';
const UI = { mode: 'guided', seenWelcome: false };
const OWNED = { on: false, items: [], set: new Set() };
try {
  const u = JSON.parse(localStorage.getItem(UIKEY) || 'null');
  if (u) Object.assign(UI, u);
  else if (localStorage.getItem(LS_KEY)) ((UI.mode = 'advanced'), (UI.seenWelcome = true));
} catch (e) {}
// each character has its own gear list (no name = the shared list)
const ownKey = name => (name ? OWNKEY + '.' + name : OWNKEY);
function loadOwned(name) {
  OWNED.on = false;
  OWNED.items = [];
  try {
    const o = JSON.parse(localStorage.getItem(ownKey(name)) || 'null');
    if (o) {
      OWNED.on = !!o.on;
      OWNED.items = o.items || [];
    }
  } catch (e) {}
  OWNED.set = new Set(OWNED.items.map(x => x.toLowerCase()));
}
loadOwned('');
OWNED.set = new Set(OWNED.items.map(x => x.toLowerCase()));
const G = () => UI.mode === 'guided';
function saveUI() {
  try {
    localStorage.setItem(UIKEY, JSON.stringify(UI));
  } catch (e) {}
}
function saveOwned() {
  OWNED.set = new Set(OWNED.items.map(x => x.toLowerCase()));
  try {
    localStorage.setItem(ownKey(S.charName), JSON.stringify({ on: OWNED.on, items: OWNED.items }));
  } catch (e) {}
  DB.cache.clear();
}
const ownedOk = it =>
  !OWNED.on ||
  !OWNED.items.length ||
  OWNED.set.has(it.n.toLowerCase()) ||
  (it.enl && OWNED.set.has(it.enl.toLowerCase()));

// plain-language names for sets
const G_GROUP = {
  Dances: 'Dances (Waltz, Samba, Jig, Step, Flourish)',
  'Rolls & Quick Draw': 'Phantom Rolls and Quick Draw',
  Precast: 'Starting a spell',
  Midcast: 'When a spell lands',
  'Weapon skills': 'Weapon skills',
  'Abilities & buffs': 'Job abilities',
  Ranged: 'Ranged attacks',
  Pet: 'Pet or avatar',
  Idle: 'Not fighting',
  Engaged: 'Fighting',
  'Defense & utility': 'Defense and extras',
  Other: 'Other sets'
};
const MODE_WORDS_G = {
  MndEnfeebles: 'Enfeebling (MND spells: Slow, Paralyze, Silence…)',
  IntEnfeebles: 'Enfeebling (INT spells: Sleep, Bind, Gravity…)',
  Acc: 'high accuracy',
  DT: 'taking less damage',
  PDT: 'less physical damage',
  MDT: 'less magic damage',
  Resistant: 'for tough targets',
  MB: 'magic burst',
  Town: 'in town',
  Pet: 'with your pet out',
  Engaged: 'pet fighting',
  Mounted: 'on a mount',
  Day: 'avatar matches the day',
  Weather: 'avatar matches the weather',
  Hybrid: 'balanced',
  Refresh: 'MP recovery'
};
function friendly(path) {
  let p = path.slice();
  if (p.length === 1 && isLac()) p = p[0].split('_');
  const low = p.map(x => String(x).toLowerCase());
  const tail = rest => rest.map(x => MODE_WORDS_G[x] || x).join(', ');
  const g = groupOf(path);
  let title, when;
  if (low[0] === 'precast' && (low[1] === 'fc' || p.length === 1)) {
    const rest = p.slice(2);
    title = rest.length ? 'Fast Cast: ' + tail(rest) : 'Fast Cast (all spells)';
    when = 'Worn for a moment as you start casting, so the spell casts faster.';
  } else if (low[0] === 'precast' && low[1] === 'ws') {
    const rest = p.slice(2);
    title = rest.length ? 'Weapon skill: ' + tail(rest) : 'Weapon skills (default)';
    when = 'Worn the instant you use ' + (rest.length ? rest[0] : 'a weapon skill') + ', to hit harder.';
  } else if (low[0] === 'precast' && low[1] === 'ja') {
    title = 'Ability: ' + tail(p.slice(2));
    when = 'Worn the instant you use ' + (p[2] || 'the ability') + ', to make it stronger.';
  } else if (low[0] === 'precast' && /^bloodpact/.test(low[1] || '')) {
    title = 'Blood Pact: ' + (low[1] === 'bloodpactrage' ? 'Rage' : 'Ward') + ' (recast)';
    when = 'Worn as you call the Blood Pact, so you can use the next one sooner.';
  } else if (low[0] === 'precast' && low[1] === 'ra') {
    title = 'Ranged attack: getting ready';
    when = 'Worn as you draw your ranged weapon, so you shoot sooner (Snapshot).';
  } else if (low[0] === 'midcast' && low[1] === 'ra') {
    title = 'Ranged attack: the shot';
    when = 'Worn while the shot fires, for damage and accuracy.';
  } else if (low[0] === 'midcast' && low[1] === 'pet') {
    title = 'Pet or avatar move: ' + tail(p.slice(2));
    when = 'Worn while your pet or avatar uses that move, to make it stronger.';
  } else if (low[0] === 'midcast' && (low[1] === 'fastrecast' || p.length === 1)) {
    title = 'Spells (general)';
    when = 'Worn while any spell without its own set goes off. Mostly about casting again sooner.';
  } else if (low[0] === 'midcast') {
    title = tail(p.slice(1));
    when = 'Worn while ' + p[1] + ' takes effect, to make it stronger or more accurate.';
  } else if (low[0] === 'idle') {
    const rest = p.slice(1);
    title = rest.length ? 'Not fighting: ' + tail(rest) : 'Not fighting (idle)';
    when = 'Worn when you are not fighting or casting. Usually about recovering MP and taking less damage.';
  } else if (low[0] === 'engaged') {
    const rest = p.slice(1);
    title = rest.length ? 'Fighting: ' + tail(rest) : 'Fighting (weapon out)';
    when = 'Worn while you fight with your weapon drawn.';
  } else if (low[0] === 'defense') {
    title = low[1] === 'mdt' ? 'Defense: magic damage' : 'Defense: physical damage';
    when = 'Worn when you switch on a defense mode, to survive.';
  } else if (low[0] === 'kiting') {
    title = 'Running (movement speed)';
    when = 'Worn when you need to run fast, such as while kiting.';
  } else if (low[0] === 'resting') {
    title = 'Resting (/heal)';
    when = 'Worn while you rest with /heal, to recover HP and MP faster.';
  } else if (low[0] === 'buff') {
    title = 'While ' + tail(p.slice(1)) + ' is on you';
    when = 'Worn while you have ' + (p[1] || 'that effect') + '.';
  } else {
    title = setLabel(path);
    when = '';
  }
  return { title, when, group: G_GROUP[g] || g };
}
const nameOf = path => (G() ? friendly(path).title : setLabel(path));

// glossary
const GLOSSARY = [
  [
    'GearSwap',
    'A Windower add-on that changes your gear automatically for every action. Your job file tells it what to wear.'
  ],
  ['LuAshitacast', 'The same idea for Ashita players. Its files are called profiles.'],
  [
    'Mote-Libs',
    'A popular set of helpers that comes with GearSwap. Most job files shared online use it, and it already knows when to wear each set.'
  ],
  [
    'Windower or Ashita',
    'Programs that run alongside FFXI and add features. If you type commands that start with two slashes, like //gs, you use Windower.'
  ],
  ['Set', 'A list of gear to wear for one situation, like casting Cure or fighting.'],
  ['Precast', 'The moment you start a spell or ability. Fast Cast gear goes here so spells start faster.'],
  ['Midcast', 'The moment the spell takes effect. Gear that makes the spell stronger goes here.'],
  ['Idle', 'Standing around, not fighting. Usually Refresh, Regen and damage taken down.'],
  ['Engaged', 'Fighting with your weapon drawn.'],
  ['Fast Cast', 'Makes spells take less time to cast. Gear only counts up to 80%.'],
  [
    'Damage taken (DT)',
    'Lowers the damage you take. PDT is physical damage, MDT is magic damage. Gear counts up to 50%.'
  ],
  ['Refresh', 'Gives you MP every few seconds.'],
  ['Haste', 'Makes you attack and recast faster.'],
  ['Weapon skill (WS)', 'A special attack you can use at 1000 TP or more.'],
  ['TP', 'Builds up as you fight. Changing your main weapon resets it to zero.'],
  ['Sub job (support job)', 'Your second job, at half your main job’s level.'],
  ['Latent effect', 'A bonus that only works under certain conditions, like a certain day or low HP.'],
  ['Lockstyle', 'Keeps how your character looks the same, no matter what gear GearSwap swaps in.'],
  ['Macro book and set', 'Which page of macros the game shows you. The file can switch it for you per job.'],
  [
    'Augments',
    'Extra stats on some gear, written in the file next to the item. Swapsmith keeps them but can’t rank them.'
  ]
];
function openGlossary(focus) {
  $('#glossDlg').hidden = false;
  $('#glossBody').innerHTML =
    '<dl class="gloss">' +
    GLOSSARY.map(
      ([t, d]) =>
        `<dt${focus && t.toLowerCase().startsWith(focus.toLowerCase()) ? ' class="hl"' : ''}>${esc(t)}</dt><dd>${esc(d)}</dd>`
    ).join('') +
    '</dl>';
  const hl = $('#glossBody').querySelector('.hl');
  if (hl && hl.scrollIntoView) hl.scrollIntoView({ block: 'center' });
}
const helpBtn = term => `<button class="qmark" data-gloss="${esc(term)}" aria-label="What is ${esc(term)}?">?</button>`;

// plain names for the stats that matter in a set
function goodGearText(prof) {
  const top = Object.entries(prof.w)
    .filter(([k, v]) => v && k !== 'def')
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 4);
  return top.map(([k, v]) => (v < 0 ? 'less ' : 'more ') + statLabel(k).replace(/^Pet /, 'pet ')).join(', ');
}

// fill every set's empty slots with the best gear
function fillAllSets(emptyOnly) {
  let n = 0,
    sets = 0;
  for (const k of S.order) {
    const st = S.sets.get(k);
    const { best, prof } = bestForSet(st);
    const res = resolveGear(st);
    let did = false;
    for (const sl of SLOTS) {
      if (skipWeapon(sl.k, prof)) continue;
      const b = best[sl.k];
      if (!b) continue;
      if (emptyOnly && res[sl.k]) continue;
      if (st.gear[sl.k] && st.gear[sl.k].name === b[0].n) continue;
      st.gear[sl.k] = { name: b[0].n, dirty: true };
      n++;
      did = true;
    }
    if (did) sets++;
  }
  return { n, sets };
}

// ---------- welcome ----------
const WZ = { step: 1, client: '', format: 'mote', start: 'build', weapons: false };
function openWelcome() {
  WZ.step = 1;
  WZ.client = isLac() ? 'ashita' : S.format ? 'windower' : '';
  WZ.format = isLac() ? 'mote' : S.format;
  $('#welcomeDlg').hidden = false;
  renderWelcome();
}
function renderWelcome() {
  const body = $('#wzBody'),
    w = WZ;
  const dots = [1, 2, 3]
    .map(i => `<span class="wz-dot${i === w.step ? ' on' : i < w.step ? ' done' : ''}">${i}</span>`)
    .join('');
  let html = `<div class="wz-dots">${dots}</div>`;
  if (w.step === 1)
    html += `
    <h4>How do you play FFXI?</h4>
    <div class="wz-choices">
      <button class="wz-choice${w.client === 'windower' ? ' on' : ''}" data-wz="client" data-v="windower"><b>Windower</b><span>You type commands like <code>//gs</code> with two slashes.</span></button>
      <button class="wz-choice${w.client === 'ashita' ? ' on' : ''}" data-wz="client" data-v="ashita"><b>Ashita</b><span>You use Ashita’s launcher and <code>/addon</code> commands.</span></button>
      <button class="wz-choice${w.client === 'unsure' ? ' on' : ''}" data-wz="client" data-v="unsure"><b>I’m not sure</b><span>Most players use Windower. You can change this later.</span></button>
    </div>
    ${w.client === 'windower' || w.client === 'unsure' ? `<label class="chk wz-sub"><input type="checkbox" id="wzPlain"${w.format === 'gs' ? ' checked' : ''}> Make a plain GearSwap file instead of Mote-Libs (only if you know you want this)</label>` : ''}`;
  if (w.step === 2)
    html += `
    <h4>Tell us about your character</h4>
    <div class="wz-grid">
      <label class="field">Character name<input id="wzName" value="${esc(charNameOf())}" placeholder="Used for the file name" autocomplete="off"></label>
      <label class="field">Job<select id="wzJob">${JOBS.map(j => `<option value="${j}"${S.job === j ? ' selected' : ''}>${JOB_NAMES[j]}</option>`).join('')}</select></label>
      <label class="field">Support job<select id="wzSub"><option value="">None yet</option>${JOBS.map(j => `<option value="${j}"${S.sub === j ? ' selected' : ''}>${JOB_NAMES[j]}</option>`).join('')}</select></label>
      <label class="field">Level<input id="wzLevel" type="number" min="1" max="99" value="${S.level}" inputmode="numeric"></label>
      <label class="field">Race<select id="wzRace"><option value="0">Doesn’t matter</option>${RACES.map(r => `<option value="${r[0]}"${+S.race === r[0] ? ' selected' : ''}>${r[1]}</option>`).join('')}</select></label>
    </div>
    <p class="fine">Level, job and race decide which gear you can wear, so suggestions only show what fits.</p>`;
  if (w.step === 3)
    html += `
    <h4>How do you want to start?</h4>
    <div class="wz-choices">
      <button class="wz-choice${w.start === 'build' ? ' on' : ''}" data-wz="start" data-v="build"><b>Build my sets for me</b><span>Creates the usual sets for a ${esc(JOB_NAMES[S.job])} and fills them with the best gear you can wear at level ${S.level}. Swap in the gear you actually own afterwards.</span></button>
      <button class="wz-choice${w.start === 'empty' ? ' on' : ''}" data-wz="start" data-v="empty"><b>Give me empty sets</b><span>The same sets with nothing in them, so you pick every piece.</span></button>
      <button class="wz-choice${w.start === 'open' ? ' on' : ''}" data-wz="start" data-v="open"><b>Open a file I already have</b><span>Edit a GearSwap or LuAshitacast file you got from a friend or online.</span></button>
    </div>
    ${w.start === 'build' ? `<label class="chk wz-sub"><input type="checkbox" id="wzWeap"${w.weapons ? ' checked' : ''}> Also pick weapons for me (leave this off if you choose your own weapons)</label>` : ''}`;
  body.innerHTML = html;
  $('#wzBack').hidden = w.step === 1;
  $('#wzNext').textContent = w.step < 3 ? 'Next' : w.start === 'open' ? 'Choose a file…' : 'Make my file';
  $('#wzNext').disabled = w.step === 1 && !w.client;
}
function wizardRead() {
  const v = id => {
    const el = $(id);
    return el ? el.value : null;
  };
  if (WZ.step === 1) {
    const p = $('#wzPlain');
    WZ.format = WZ.client === 'ashita' ? 'lac' : p && p.checked ? 'gs' : 'mote';
  }
  if (WZ.step === 2) {
    const wn = charKeyOf(v('#wzName') || '', serverOf());
    if (wn !== S.charName) {
      if (wn && !charData().prof[wn] && !S.charName) adoptUnnamed(wn);
      S.charName = wn;
      loadOwned(wn);
    }
    S.job = v('#wzJob') || S.job;
    S.sub = v('#wzSub') || '';
    S.level = clampInt(v('#wzLevel'), 1, 99, S.level);
    rememberLevel();
    S.race = +v('#wzRace') || 0;
    rememberChar();
    DB.cache.clear();
  }
  if (WZ.step === 3) {
    const c = $('#wzWeap');
    WZ.weapons = !!(c && c.checked);
  }
}
function wizardFinish() {
  S.format = WZ.format;
  UI.seenWelcome = true;
  saveUI();
  $('#welcomeDlg').hidden = true;
  if (WZ.start === 'open') {
    $('#fileIn').click();
    return;
  }
  asNewFile(() => {
    newFile({ fresh: true });
    JOBSTARTER(S.job).forEach(p => addSet(isLac() ? [lacName(p)] : p));
  });
  S.view = 'sets';
  if (WZ.start === 'build') {
    S.includeWeapons = WZ.weapons;
    const r = fillAllSets(true);
    renderAll();
    toast(
      `Made ${S.order.length} sets and filled ${r.n} slots with the best gear you can wear. Click any slot to change it.`
    );
  } else {
    renderAll();
    toast(`Made ${S.order.length} empty sets. Click a slot to pick gear.`);
  }
}
// the usual sets for each job, beyond the basics every job gets
function JOBSTARTER(job) {
  const d = JOBDATA[job] || { ja: [], ws: [], magic: [] };
  const out = [];
  if (d.magic.includes('healing')) out.push(['precast', 'FC', 'Cure'], ['midcast', 'Cure']);
  if (d.magic.includes('enhancing')) out.push(['midcast', 'Enhancing Magic']);
  if (d.magic.includes('enfeebling')) {
    const mix = enfeebleMix(job, 99, S.sub);
    out.push(['midcast', 'Enfeebling Magic']);
    if (mix.m >= 2 && mix.i >= 2) out.push(['midcast', 'MndEnfeebles'], ['midcast', 'IntEnfeebles']);
  }
  if (d.magic.includes('elemental')) out.push(['midcast', 'Elemental Magic']);
  if (d.magic.includes('songs'))
    out.push(['precast', 'FC', 'BardSong'], ['midcast', 'SongEffect'], ['midcast', 'SongDebuff']);
  if (d.magic.includes('ninjutsu')) {
    out.push(['midcast', 'Utsusemi']);
    if (job === 'NIN')
      out.push(['midcast', 'ElementalNinjutsu'], ['midcast', 'NinjutsuDebuff'], ['midcast', 'NinjutsuBuff']);
  }
  if (d.magic.includes('blue')) {
    out.push(['midcast', 'Blue Magic']);
    if (job === 'BLU')
      for (const c of BLU_STARTER) if (bluKnownAt(c, S.level || 99)) out.push(['midcast', 'Blue Magic', c]);
  }
  if (d.magic.includes('geomancy')) out.push(['midcast', 'Geomancy'], ['midcast', 'Geomancy', 'Indi']);
  if (d.pet === 'smn')
    out.push(
      ['precast', 'BloodPactWard'],
      ['precast', 'BloodPactRage'],
      ['midcast', 'Pet', 'BloodPactWard'],
      ['midcast', 'Pet', 'PhysicalBloodPactRage'],
      ['midcast', 'Pet', 'MagicalBloodPactRage'],
      ['idle', 'Pet']
    );
  if (d.pet && d.pet !== 'smn') out.push(['idle', 'Pet']);
  if (d.ranged) out.push(['precast', 'RA'], ['midcast', 'RA']);
  if (d.ws[0]) out.push(['precast', 'WS', d.ws[0]]);
  return out;
}

// ---------- my gear ----------
// the last replace: what changed, and gear you no longer have that sets still use
const OWN_REPORT = { html: '' };
function replaceOwned(names) {
  if (!names.length) {
    toast('No items found in that');
    return;
  }
  const before = new Set(OWNED.items),
    next = [],
    seen = new Set();
  for (const n of names) {
    const it = findItem(n);
    if (it && !seen.has(it.n.toLowerCase())) {
      seen.add(it.n.toLowerCase());
      next.push(it.n);
    }
  }
  const added = next.filter(n => !before.has(n)),
    gone = OWNED.items.filter(n => !seen.has(n.toLowerCase()));
  OWNED.items = next;
  saveOwned();
  const use = itemUsage(),
    stillUsed = gone.filter(n => use.has(n.toLowerCase()));
  OWN_REPORT.html = `<div class="subst-warn" style="border-color:var(--line); background:var(--sunk)"><b>Replaced your list:</b> ${next.length} items, ${added.length} new, ${gone.length} no longer in the export.${added.length ? `<div class="fine">New: ${added.slice(0, 30).map(esc).join(', ')}${added.length > 30 ? '…' : ''}</div>` : ''}${stillUsed.length ? `<div style="margin-top:6px"><b>Still in your sets but not in this export</b> (sold, stored somewhere the export doesn’t read, or on a mule). Your sets keep them; add them back if you still have them:</div><div class="kids own-list">${stillUsed.map(n => `<span class="kid xchip">${esc(n)} <span class="muted" style="font-size:11px">${esc(use.get(n.toLowerCase())[0])}</span><button class="mini" data-ownadd2="${esc(n)}">Keep</button></span>`).join('')}</div><button class="mini" id="ownKeepAll">Keep all of these</button>` : ''}${gone.length && !stillUsed.length ? `<div class="fine">Nothing you dropped is used in a set.</div>` : ''}</div>`;
  toast(`Your list now matches the export (${added.length} new, ${gone.length} gone)`);
}
function openOwned() {
  $('#ownDlg').hidden = false;
  renderOwned();
}
// where each item is used across this character's saved files: name (lowercase) → ['RDM: idle', ...]
function itemUsage() {
  stashCurrent();
  const use = new Map(),
    add = (n, where) => {
      if (!n) return;
      const k = String(n).toLowerCase();
      if (!use.has(k)) use.set(k, []);
      const l = use.get(k);
      if (!l.includes(where) && l.length < 12) l.push(where);
    };
  for (const f of FILES.list) {
    if (S.charName && f.char && f.char !== S.charName) continue;
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
    } catch (e) {}
    if (!d) continue;
    const job = d.job || f.job || '?';
    for (const st of d.sets || [])
      for (const sl in st.gear || {}) {
        const g = st.gear[sl];
        if (g && g.name && !g.special) add(g.name, `${job}: ${luaPathLabel(st.path)}`);
      }
    for (const r of d.rules || [])
      for (const a of r.acts || []) if (a.t === 'item' && a.name) add(a.name, `${job}: rule “${r.name || 'rule'}”`);
    const su = d.setup || {};
    for (const n of (su.jug && su.jug.list) || []) add(n, `${job}: Call Beast jug`);
  }
  // pet food and automaton oil go in by themselves for Reward, Repair and Maintenance
  for (const [ja, list] of Object.entries(JA_AMMO))
    for (const n of list) add(n, `used up by ${ja.replace(/\b\w/g, c => c.toUpperCase())}`);
  return use;
}
function renderUnused() {
  const use = itemUsage(),
    rows = OWNED.items
      .filter(n => !use.has(n.toLowerCase()))
      .map(n => findItem(n) || { n })
      .sort((a, b) => slotIdxOf(a) - slotIdxOf(b) || (b.l || 0) - (a.l || 0) || az(a.n, b.n));
  const nFiles = FILES.list.filter(f => !S.charName || !f.char || f.char === S.charName).length;
  let last = '';
  return `<p class="fine">Gear on your list that no set, rule or setup option uses in ${nFiles === 1 ? 'your file' : `any of your ${nFiles} files`}${S.charName ? ` for ${esc(S.charName)}` : ''}. Good candidates to sell, store or drop. Gear you only swap by hand in game won’t show as used.</p>
    <div class="own-head"><span class="rank-l">${rows.length} unused of ${OWNED.items.length}</span>${rows.length ? '<button class="mini danger" id="ownUnusedAll">Remove all of these from my list</button>' : ''}</div>
    <div class="own-unused">${
      rows
        .map(it => {
          const sl = slotLabelOf(it),
            h = sl !== last ? `<div class="rank-l" style="margin-top:8px">${esc(sl)}</div>` : '';
          last = sl;
          return (
            h +
            `<div class="row" style="gap:8px; align-items:center"><span>${esc(it.n)}</span><span class="muted" style="font-size:12px">${it.l ? 'Lv ' + it.l : ''}${it.j ? ' · ' + esc(jobsText(it)) : ''}</span>${rexBadges(it)}<span style="flex:1"></span><button class="x sm" data-ownrm="${esc(it.n)}" aria-label="Remove ${esc(it.n)} from my list">×</button></div>`
          );
        })
        .join('') || '<span class="muted">Everything on your list is used somewhere.</span>'
    }</div>`;
}
const slotIdxOf = it => {
  const i = SLOTS.findIndex(x => it.s && (it.s >> x.b) & 1);
  return i < 0 ? 99 : i;
};
const slotLabelOf = it => {
  const sl = SLOTS.find(x => it.s && (it.s >> x.b) & 1);
  return sl ? sl.L.replace(/^[LR]\. /, '') : 'Other';
};
const jobsText = it => {
  const js = JOBS.filter(j => (it.j >> jobId(j)) & 1);
  return js.length >= JOBS.length - 1 ? 'All jobs' : js.length > 6 ? js.length + ' jobs' : js.join(' ');
};
function renderOwned() {
  const list = OWNED.items.slice().sort(az);
  if (UI.ownTab === 'unused' && list.length) {
    $('#ownBody').innerHTML =
      `<div class="row up-tabs" style="margin-bottom:8px"><button class="mini" data-owntab="all">My gear</button><button class="mini primary" data-owntab="unused">Not in any set</button></div>` +
      renderUnused();
    return;
  }
  $('#ownBody').innerHTML =
    (list.length
      ? `<div class="row up-tabs" style="margin-bottom:8px"><button class="mini primary" data-owntab="all">My gear</button><button class="mini" data-owntab="unused">Not in any set</button></div>`
      : '') +
    `
    <p class="fine">Add the gear your character has, and Swapsmith can suggest only those pieces. This list is saved in this browser and works for every job.</p>
    <details class="own-how" open><summary>The quick way: copy everything from the game</summary>
      <ol class="steps">
        <li><b>Windower:</b> in game, type <code>//gs export all copy</code>. That copies every item from your inventory, Mog Safe, storage, locker, satchel, sack, case and wardrobes. For only what you carry, use <code>//gs export wearable copy</code>.</li>
        <li>Come back here and paste it into the box below (Ctrl+V), then click <b>Add these</b>.</li>
        <li>No clipboard? Leave off <code>copy</code> and GearSwap saves a file in <code>Windower/addons/GearSwap/data/export/</code>. Upload that file below.</li>
        <li><b>Ashita:</b> there’s no built-in export, so type or paste item names, or use <b>Add everything in my file</b> if your profile already lists your gear.</li>
      </ol>
    </details>
    <label class="chk big"><input type="checkbox" id="ownOn"${OWNED.on ? ' checked' : ''}> Only suggest gear I own</label>
    <div class="row"><input id="ownAdd" list="ownList" aria-label="Item name to add" placeholder="Type an item name" autocomplete="off"><button class="btn" id="ownAddBtn">Add</button></div>
    <datalist id="ownList"></datalist>
    <div class="own-paste"><textarea id="ownPaste" aria-label="Gear export or item list" placeholder="Paste the export here, or a list with one item per line"></textarea><div class="row"><button class="btn primary" id="ownPasteBtn">Add these</button><button class="btn" id="ownReplaceBtn" title="Your list becomes exactly this export. Sets are not touched.">Replace my list with these</button><label class="btn file-btn">Upload an export file<input type="file" id="ownFile" accept=".lua,.txt,.csv,text/plain"></label></div><label class="chk"><input type="checkbox" id="ownReplaceFile"${UI.ownReplace ? ' checked' : ''}> An uploaded file replaces my list</label></div>${OWN_REPORT.html}
    <div class="own-head"><span class="rank-l">${list.length} item${list.length === 1 ? '' : 's'}</span>${list.length ? '<button class="mini" id="ownFromFile">Add everything in my file</button><button class="mini danger" id="ownClear">Remove all</button>' : '<button class="mini" id="ownFromFile">Add everything in my file</button>'}</div>
    <div class="kids own-list">${list.map(n => `<span class="kid xchip">${esc(n)}<button class="x sm" data-ownrm="${esc(n)}" aria-label="Remove ${esc(n)}">×</button></span>`).join('') || '<span class="muted">Nothing yet.</span>'}</div>`;
  const inp = $('#ownAdd'),
    dl = $('#ownList');
  if (inp && dl)
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      dl.innerHTML =
        q.length < 2
          ? ''
          : DB.items
              .filter(it => it.n.toLowerCase().includes(q) || (it.enl && it.enl.toLowerCase().includes(q)))
              .slice(0, 40)
              .map(it => `<option value="${esc(it.n)}">`)
              .join('');
    });
}
// pull item names out of anything: a plain list, a GearSwap export (head="Nyame Helm", { name="..." }), or a CSV
function extractItemNames(text) {
  const out = [],
    seen = new Set();
  const take = s => {
    s = String(s)
      .trim()
      .replace(/^[\s,;{}\[\]=]+|[\s,;{}\[\]]+$/g, '');
    if (s.length < 2) return;
    const it = findItem(s);
    if (it && !seen.has(it.n)) {
      seen.add(it.n);
      out.push(it.n);
    }
  };
  // quoted strings first: catches every export format
  const q = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = q.exec(text))) take((m[1] != null ? m[1] : m[2]).replace(/\\(.)/g, '$1'));
  // then plain lines and CSV cells
  for (const line of text.split(/\r?\n/)) {
    take(line);
    line.split(/[,\t;]/).forEach(take);
  }
  return out;
}
function addOwned(names) {
  let added = 0,
    unknown = [];
  for (const raw of names) {
    const n = raw.trim();
    if (!n) continue;
    const it = findItem(n);
    const nm = it ? it.n : null;
    if (!nm) {
      unknown.push(n);
      continue;
    }
    if (!OWNED.set.has(nm.toLowerCase())) {
      OWNED.items.push(nm);
      OWNED.set.add(nm.toLowerCase());
      added++;
    }
  }
  saveOwned();
  return { added, unknown };
}

// ---------- extras (rules for Simple mode) ----------
const EXTRAS = [
  [
    'doom',
    'Wear your Doom set when you are doomed',
    'Doom kills you when its timer runs out. Gear that helps remove it goes in the Doom set.',
    () => true
  ],
  [
    'lowhp',
    'Switch to damage-taken gear when HP is low',
    'Below 40% HP, wear your defense set so you’re harder to kill.',
    () => true
  ],
  ['town', 'Wear your town set in cities', 'Fast-moving or good-looking gear while you’re in town.', () => true],
  [
    'obi',
    'Elemental obi on a matching day or weather',
    'Hachirin-no-Obi makes nukes stronger when the day or weather matches the spell.',
    j => ['BLM', 'RDM', 'SCH', 'GEO', 'BLU', 'NIN', 'DRK'].includes(j)
  ],
  [
    'cureobi',
    'Elemental obi for Cures on light days',
    'Hachirin-no-Obi makes Cures stronger on Lightsday or in sunshine.',
    j => ['WHM', 'RDM', 'SCH', 'PLD', 'BLU', 'RUN', 'GEO'].includes(j)
  ],
  [
    'moonshade',
    'Moonshade Earring only when TP is low',
    'Moonshade adds TP to weapon skills, which stops helping near 3000 TP.',
    j => !['WHM', 'BLM', 'SMN', 'GEO'].includes(j)
  ],
  [
    'sa',
    'Sneak Attack and Trick Attack weapon skills',
    'A special weapon skill set while Sneak Attack or Trick Attack is up.',
    j => j === 'THF'
  ],
  ['carbymitts', 'Carbuncle Mitts while Carbuncle is out', 'They halve Carbuncle’s MP cost.', j => j === 'SMN'],
  [
    'petday',
    'Avatar gear on a matching day or weather',
    'Some Summoner gear helps more when your avatar’s element matches.',
    j => j === 'SMN'
  ],
  [
    'aggro',
    'Damage-taken gear when something attacks you while you aren’t fighting',
    'While you’re idle with your weapon put away, your file checks twice a second and puts on your defense set when a monster starts attacking you, then switches back.',
    () => true
  ],
  [
    'petaggro',
    'Avatar damage-taken gear when a monster attacks your avatar',
    'Wears your avatar defense set while a monster is hitting your avatar.',
    j => ['SMN', 'BST', 'PUP', 'DRG', 'GEO'].includes(j)
  ],
  [
    'yonin',
    'Tank gear while Yonin is up',
    'Yonin makes you the tank: wear a set ranked for Enmity, Evasion and damage taken while you fight with it on.',
    j => j === 'NIN'
  ],
  [
    'innin',
    'Damage gear while Innin is up',
    'Innin is for dealing damage from behind: wear a set ranked for critical hits and accuracy while you fight with it on.',
    j => j === 'NIN'
  ],
  [
    'bpward',
    'Ward Blood Pact gear while your avatar acts',
    'Wears your Ward set as the avatar uses a Ward.',
    j => j === 'SMN'
  ]
];
// rules made from a template before Simple mode existed are matched by their default name
const EXTRA_NAMES = {
  doom: 'Doom',
  lowhp: 'Low HP: damage taken down',
  town: 'Town idle',
  obi: 'Obi on matching day or weather',
  cureobi: 'Obi for Cures on light day or weather',
  moonshade: 'Moonshade below 2750 TP',
  sa: 'Sneak/Trick Attack WS',
  carbymitts: 'Carbuncle Mitts with Carbuncle',
  petday: 'Avatar matches day or weather',
  bpward: 'Ward Blood Pact potency'
};
const extraRule = key => S.rules.find(r => r.tpl === key || (!r.tpl && r.name === EXTRA_NAMES[key]));
function renderExtras() {
  const rows = EXTRAS.filter(x => x[3](S.job))
    .map(([k, title, why]) => {
      const r = extraRule(k);
      const on = !!(r && r.on);
      const setK = r ? (ruleEquips(r).find(a => a.t === 'set') || {}).k : null;
      const setEmpty = setK && S.sets.has(setK) && !Object.keys(resolveGear(S.sets.get(setK))).length;
      return `<li class="extra${on ? ' on' : ''}"><label class="chk big"><input type="checkbox" data-extra="${k}"${on ? ' checked' : ''}> ${esc(title)}</label><p class="fine">${esc(why)}</p>${on && setK && S.sets.has(setK) ? `<button class="lnk" data-go="${esc(setK)}">${setEmpty ? 'Pick gear for this set →' : 'Edit this set →'}</button>` : ''}</li>`;
    })
    .join('');
  $('#editor').innerHTML = `
    <div class="ed-head"><div class="ed-title"><h2>Extras</h2><p class="when">Small automatic swaps on top of your sets. Turn on the ones you want.</p></div></div>
    <ul class="extras">${rows}</ul>
    <p class="fine">Each extra becomes a rule in your file. Want to write your own rules? Switch to Advanced at the top.</p>`;
}
function toggleExtra(key, on) {
  const r = extraRule(key);
  if (on) {
    if (r) r.on = true;
    else {
      const t = RULE_TEMPLATES.find(x => x[0] === key);
      if (!t) return;
      const nr = t[2]();
      nr.tpl = key;
      S.rules.push(nr);
    }
  } else if (r) S.rules = S.rules.filter(x => x !== r);
  renderAll();
}

// ---------- save your file ----------
function renderSave() {
  const nm = fileName(),
    lac = isLac();
  const dlReady = !$('#dlBtn').hidden;
  $('#saveCard').innerHTML = `
    <h3>Save your file <button class="mini" id="saveHide" title="Hide this panel for more room. Get it back with the Save file button at the top.">Hide</button></h3>
    <p class="save-name"><code>${esc(nm)}</code></p>
    ${!lac && !isSharedFile() ? `<p class="fine gsn">File names: <label class="chk"><input type="radio" name="gsn" value="job"${gsNames() === 'job' ? ' checked' : ''}> ${esc(S.job)}.lua</label> <label class="chk"><input type="radio" name="gsn" value="name"${gsNames() === 'name' ? ' checked' : ''}> ${esc(charNameOf() || 'Name')}_${esc(S.job)}.lua <span class="muted">(only needed with more than one character)</span></label></p>` : ''}
    ${
      DESK
        ? `<div class="row"><button class="btn primary" id="saveDesk">Save to game</button><button class="btn" id="saveCopy">Copy the file</button></div>
    <p class="fine">Saves straight into your ${lac ? 'LuAshitacast character folder' : 'GearSwap data folder'} (Ctrl+S), keeping your old file in a swapsmith-backups folder. Then type <code>${lac ? '/lac reload' : '//gs reload'}</code> in game.</p>
    <details><summary class="fine">Doing it by hand instead</summary>`
        : `<div class="row">${dlReady ? '<button class="btn primary" id="saveDl">Download</button>' : ''}<button class="btn${dlReady ? '' : ' primary'}" id="saveCopy">Copy the file</button></div>`
    }
    <ol class="steps">${
      lac
        ? `
      <li>${dlReady ? 'Download it and unzip it.' : 'Copy it, and paste it into a new text file.'} Name it <code>${esc(S.job)}.lua</code>.</li>
      <li>Put it in <code>Ashita/config/addons/luashitacast/${esc(charNameOf() || 'Name')}_ID/</code>. The folder is your character name and ID; LuAshitacast makes it the first time you load it.</li>
      <li>In game, type <code>/addon load luashitacast</code> if it isn’t loaded, then <code>/lac load</code>.</li>
      <li>After changing the file later, type <code>/lac reload</code>.</li>`
        : `
      <li>${dlReady ? 'Download it and unzip it.' : 'Copy it, and paste it into a new text file.'} The name must be <code>${esc(nm)}</code>${S.charName ? '' : ' (put your character name in front, like Name_' + esc(S.job) + '.lua)'}.</li>
      <li>Put it in <code>Windower/addons/GearSwap/data/</code>.</li>
      <li>In game, type <code>//lua load gearswap</code> if GearSwap isn’t running. It loads your ${esc(S.job)} file when you change to ${esc(S.job)}.</li>
      <li>After changing the file later, type <code>//gs reload</code>.</li>`
    }
    </ol>${DESK ? '</details>' : ''}
    <details class="peek"><summary>Look at the code</summary><pre>${esc(exportFile().text)}</pre></details>`;
}

// the save / Lua panel can be tucked away for more room; a Save file button at the top brings it back
// the set list can be dragged wider; the width is remembered
function applyTreeW() {
  const w = +UI.treeW;
  if (w) document.documentElement.style.setProperty('--treew', w + 'px');
  else document.documentElement.style.removeProperty('--treew');
}
function bindTreeResize() {
  applyTreeW();
  const g = $('#sideGrip');
  if (!g) return;
  const clamp = w => Math.max(200, Math.min(Math.round(window.innerWidth * 0.5), Math.round(w)));
  g.addEventListener('pointerdown', e => {
    e.preventDefault();
    g.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
    const left = g.parentElement.getBoundingClientRect().left;
    const move = ev => {
      UI.treeW = clamp(ev.clientX - left);
      applyTreeW();
    };
    const up = () => {
      document.body.classList.remove('resizing');
      g.removeEventListener('pointermove', move);
      g.removeEventListener('pointerup', up);
      saveUI();
    };
    g.addEventListener('pointermove', move);
    g.addEventListener('pointerup', up);
  });
  g.addEventListener('dblclick', () => {
    UI.treeW = 0;
    applyTreeW();
    saveUI();
  });
  g.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const cur = g.parentElement.getBoundingClientRect().width;
      UI.treeW = clamp(cur + (e.key === 'ArrowRight' ? 20 : -20));
      applyTreeW();
      saveUI();
    }
  });
}
function applyOutHide() {
  document.body.dataset.outhide = UI.outHide ? '1' : '';
  const b = $('#saveOpen');
  if (b) {
    b.hidden = !UI.outHide;
    b.textContent = G() ? 'Save file' : 'Show Lua';
  }
}
function setOutHide(v) {
  UI.outHide = !!v;
  saveUI();
  applyOutHide();
}
function bindGuided() {
  applyOutHide();
  bindTreeResize();
  $('#saveOpen').addEventListener('click', () => setOutHide(false));
  $('#jlBtn').addEventListener('click', openJobLevels);
  $('#jlSave').addEventListener('click', saveJobLevels);
  $('#foodBtn').addEventListener('click', openFood);
  $('#jlBody').addEventListener('click', e => {
    if (e.target.id !== 'jlClearSubs') return;
    if (!e.target.dataset.armed) {
      e.target.dataset.armed = '1';
      e.target.textContent = 'Click again to clear them all';
      return;
    }
    const n = clearAllSubs();
    e.target.closest('.row').innerHTML =
      `<span class="fine">Cleared the support job in ${n} file${n === 1 ? '' : 's'}.</span>`;
    toast(`Support job cleared in ${n} file${n === 1 ? '' : 's'}`);
  });
  $('#jlClose').addEventListener('click', () => {
    $('#jlDlg').hidden = true;
  });
  $('#jlDlg').addEventListener('click', e => {
    if (e.target.id === 'jlDlg') $('#jlDlg').hidden = true;
  });
  $('#jlBody').addEventListener('keydown', e => {
    if (e.key === 'Enter') saveJobLevels();
  });
  // master levels and job points only matter at 99, so those boxes show once the level is 99
  $('#jlBody').addEventListener('input', e => {
    const j = e.target.dataset && e.target.dataset.jl;
    if (!j) return;
    const on = parseInt(e.target.value, 10) >= 99;
    e.target
      .closest('.jl-cell')
      .querySelectorAll('.jl-ml')
      .forEach(x => x.classList.toggle('jl-off', !on));
  });
  $('#luaHide').addEventListener('click', () => setOutHide(true));
  document.addEventListener('click', e => {
    if (e.target.id === 'saveHide') setOutHide(true);
  });
  document.querySelectorAll('[data-uimode]').forEach(b =>
    b.addEventListener('click', () => {
      UI.mode = b.dataset.uimode;
      saveUI();
      applyOutHide();
      if (UI.mode === 'guided' && S.view === 'rules') S.view = 'rules';
      renderAll();
      toast(G() ? 'Simple mode: the essentials, in plain words' : 'Advanced mode: every option');
    })
  );
  // welcome
  $('#wzNext').addEventListener('click', () => {
    wizardRead();
    if (WZ.step < 3) {
      WZ.step++;
      renderWelcome();
    } else wizardFinish();
  });
  $('#wzBack').addEventListener('click', () => {
    wizardRead();
    WZ.step = Math.max(1, WZ.step - 1);
    renderWelcome();
  });
  $('#wzClose').addEventListener('click', () => {
    $('#welcomeDlg').hidden = true;
    UI.seenWelcome = true;
    saveUI();
  });
  $('#wzBody').addEventListener('click', e => {
    const c = e.target.closest('[data-wz]');
    if (!c) return;
    wizardRead();
    WZ[c.dataset.wz] = c.dataset.v;
    if (c.dataset.wz === 'client')
      WZ.format = c.dataset.v === 'ashita' ? 'lac' : WZ.format === 'lac' ? 'mote' : WZ.format;
    renderWelcome();
  });
  $('#wzBody').addEventListener('change', e => {
    if (e.target.id === 'wzJob') {
      const rl = recallLevel(e.target.value);
      if (rl && $('#wzLevel')) $('#wzLevel').value = rl;
    }
    if (e.target.id === 'wzJob' || e.target.id === 'wzLevel') wizardRead();
  });
  $('#welcomeBtn').addEventListener('click', openWelcome);
  // my gear
  $('#ownBtn').addEventListener('click', openOwned);
  $('#upBtn').addEventListener('click', openUpgrades);
  $('#upClose').addEventListener('click', () => {
    $('#upDlg').hidden = true;
  });
  $('#upBody').addEventListener('click', e => {
    const t = e.target.closest('[data-uptab]');
    if (t) {
      UP_TAB = t.dataset.uptab;
      openUpgrades();
      return;
    }
    const u = e.target.closest('[data-upuse]');
    if (u) {
      const r = UP_ROWS[+u.dataset.upuse];
      if (r) {
        useUpgrade(r);
        renderAll();
        toast(`${r.item.n} now in ${r.set}`);
        openUpgrades();
      }
      return;
    }
    if (e.target.closest('[data-upall]')) {
      const n = UP_ROWS.length;
      UP_ROWS.forEach(useUpgrade);
      renderAll();
      toast(`Swapped in ${n} piece${n === 1 ? '' : 's'} you already own`);
      openUpgrades();
    }
  });
  $('#upDlg').addEventListener('click', e => {
    if (e.target.id === 'upDlg') $('#upDlg').hidden = true;
  });
  $('#ownClose').addEventListener('click', () => {
    $('#ownDlg').hidden = true;
    OWN_REPORT.html = '';
    renderAll();
  });
  $('#ownDlg').addEventListener('click', e => {
    if (e.target.id === 'ownDlg') {
      $('#ownDlg').hidden = true;
      renderAll();
      return;
    }
    if (e.target.id === 'ownAddBtn') {
      const v = $('#ownAdd').value;
      const r = addOwned([v]);
      toast(
        r.added
          ? 'Added ' + v
          : r.unknown.length
            ? 'Couldn’t find “' + v + '”. Check the spelling.'
            : 'Already in your list'
      );
      renderOwned();
      return;
    }
    if (e.target.id === 'ownReplaceBtn') {
      replaceOwned(extractItemNames($('#ownPaste').value));
      $('#ownPaste').value = '';
      renderOwned();
      return;
    }
    const k2 = e.target.closest('[data-ownadd2]');
    if (k2) {
      addOwned([k2.dataset.ownadd2]);
      k2.closest('.kid').remove();
      toast('Kept ' + k2.dataset.ownadd2);
      OWN_REPORT.html = $('#ownBody .subst-warn') ? $('#ownBody .subst-warn').outerHTML : '';
      return;
    }
    if (e.target.id === 'ownKeepAll') {
      const ns = [...document.querySelectorAll('#ownBody [data-ownadd2]')].map(b => b.dataset.ownadd2);
      addOwned(ns);
      OWN_REPORT.html = '';
      toast(`Kept ${ns.length}`);
      renderOwned();
      return;
    }
    if (e.target.id === 'ownPasteBtn') {
      const names = extractItemNames($('#ownPaste').value);
      const r = addOwned(names);
      toast(
        names.length
          ? `Found ${names.length} item${names.length === 1 ? '' : 's'}, added ${r.added} new`
          : 'No item names found. Paste the export text or one item per line.'
      );
      renderOwned();
      return;
    }
    if (e.target.id === 'ownFromFile') {
      const names = [];
      S.sets.forEach(st => {
        for (const k in st.gear) if (st.gear[k] && st.gear[k].name && !st.gear[k].special) names.push(st.gear[k].name);
      });
      const r = addOwned(names);
      toast(`Added ${r.added} item${r.added === 1 ? '' : 's'} from your file`);
      renderOwned();
      return;
    }
    if (e.target.id === 'ownClear') {
      if (e.target.dataset.armed) {
        OWNED.items = [];
        saveOwned();
        renderOwned();
      } else {
        e.target.dataset.armed = '1';
        e.target.textContent = 'Click again to remove all';
      }
      return;
    }
    const tb = e.target.closest('[data-owntab]');
    if (tb) {
      UI.ownTab = tb.dataset.owntab;
      saveUI();
      renderOwned();
      return;
    }
    if (e.target.id === 'ownUnusedAll') {
      if (!e.target.dataset.armed) {
        e.target.dataset.armed = '1';
        e.target.textContent = 'Click again to remove them';
        return;
      }
      const use = itemUsage(),
        before = OWNED.items.length;
      OWNED.items = OWNED.items.filter(n => use.has(n.toLowerCase()));
      saveOwned();
      toast(
        `Removed ${before - OWNED.items.length} unused item${before - OWNED.items.length === 1 ? '' : 's'} from your list`
      );
      renderOwned();
      return;
    }
    const rm = e.target.closest('[data-ownrm]');
    if (rm) {
      OWNED.items = OWNED.items.filter(x => x !== rm.dataset.ownrm);
      saveOwned();
      renderOwned();
    }
  });
  $('#ownDlg').addEventListener('change', async e => {
    if (e.target.id === 'ownOn') {
      OWNED.on = e.target.checked;
      saveOwned();
      renderAll();
    }
    if (e.target.id === 'ownReplaceFile') {
      UI.ownReplace = e.target.checked;
      saveUI();
      return;
    }
    if (e.target.id === 'ownFile' && e.target.files[0] && UI.ownReplace) {
      const t = await e.target.files[0].text();
      replaceOwned(extractItemNames(t));
      renderOwned();
      return;
    }
    if (e.target.id === 'ownFile' && e.target.files[0]) {
      const t = await e.target.files[0].text();
      const names = extractItemNames(t);
      const r = addOwned(names);
      toast(
        `Found ${names.length} item${names.length === 1 ? '' : 's'} in ${e.target.files[0].name}, added ${r.added} new`
      );
      renderOwned();
    }
  });
  $('#ownDlg').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'ownAdd') {
      e.preventDefault();
      $('#ownAddBtn').click();
    }
  });
  // glossary
  $('#glossBtn').addEventListener('click', () => openGlossary());
  $('#glossClose').addEventListener('click', () => {
    $('#glossDlg').hidden = true;
  });
  $('#glossDlg').addEventListener('click', e => {
    if (e.target.id === 'glossDlg') $('#glossDlg').hidden = true;
  });
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-gloss]');
    if (q) {
      e.preventDefault();
      openGlossary(q.dataset.gloss);
    }
  });
  // editor bits only Simple mode has
  $('#editor').addEventListener('click', e => {
    if (e.target.id === 'startWz') {
      openWelcome();
      return;
    }
    if (e.target.id === 'ownOpen2') {
      openOwned();
      return;
    }
    if (e.target.id === 'upOpen2') {
      openUpgrades();
      return;
    }
  });
  $('#editor').addEventListener('change', e => {
    if (e.target.id === 'ownToggle') {
      OWNED.on = e.target.checked;
      saveOwned();
      renderAll();
      return;
    }
    const x = e.target.dataset && e.target.dataset.extra;
    if (x) toggleExtra(x, e.target.checked);
  });
  // save panel
  $('#gsnSel').addEventListener('change', e => {
    try {
      localStorage.setItem(GSNAME_KEY, e.target.value);
    } catch (x) {}
    stashCurrent();
    renderAll();
    renderFiles();
  });
  $('#saveCard').addEventListener('change', e => {
    if (e.target.name === 'gsn') {
      try {
        localStorage.setItem(GSNAME_KEY, e.target.value);
      } catch (x) {}
      stashCurrent();
      renderAll();
      toast(
        e.target.value === 'name'
          ? 'GearSwap files are now named ' + (S.charName || 'Name') + '_' + S.job + '.lua'
          : 'GearSwap files are now named ' + S.job + '.lua'
      );
    }
  });
  $('#saveCard').addEventListener('click', async e => {
    if (e.target.id === 'saveDl') $('#dlBtn').click();
    if (e.target.id === 'saveDesk') deskSave();
    if (e.target.id === 'saveCopy') {
      try {
        await navigator.clipboard.writeText(exportFile().text);
        toast('Copied. Paste it into a new text file named ' + fileName());
      } catch (err) {
        const pre = $('#saveCard pre');
        const d = $('#saveCard details');
        if (d) d.open = true;
        if (pre) {
          const r = document.createRange();
          r.selectNodeContents(pre);
          const sel = getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
        }
        toast('Selected. Press Ctrl+C to copy');
      }
    }
  });
  // whole-file fill
  $('#fillAllSets').addEventListener('click', () => {
    const r = fillAllSets(true);
    renderAll();
    toast(
      r.n
        ? `Filled ${r.n} empty slot${r.n === 1 ? '' : 's'} across ${r.sets} set${r.sets === 1 ? '' : 's'}`
        : 'Every slot already has gear'
    );
  });
}
// ---------- saved files: one per job (or more), switch without losing work ----------
const FKEY = 'swapsmith.files',
  FPRE = 'swapsmith.file.';
const FILES = { cur: null, list: [] };
const UNDOS = {};
let fdelArm = null;
const fileMeta = () => ({ job: S.job, name: fileName(), char: S.charName, fmt: S.format, at: Date.now() });
// mark files as saved: [{id, text}]
function markSaved(list) {
  for (const x of list) {
    const f = FILES.list.find(y => y.id === x.id);
    if (f) {
      f.h = strHash(x.text);
      f.saved = f.h;
    }
  }
  saveFilesIndex();
  renderFiles();
}
const fileChanged = f => !f.saved || f.saved !== f.h;
// every job file's Lua, one at a time: [{id, f, name, text, lac, shared, job, char}]
function exportEach() {
  stashCurrent();
  const here = FILES.cur,
    keep = snapshot(),
    out = [];
  UNDO.busy = true;
  try {
    for (const f of FILES.list) {
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      } catch (e) {}
      if (!d) continue;
      restoreFrom(d);
      DB.cache.clear();
      if (!hasWork() && f.id !== here) continue;
      out.push({
        id: f.id,
        f,
        name: fileName(),
        text: exportFile().text,
        lac: isLac(),
        shared: isSharedFile(),
        job: S.job,
        char: S.charName
      });
    }
  } finally {
    restoreFrom(keep);
    DB.cache.clear();
    UNDO.busy = false;
  }
  return out;
}
const hasWork = () =>
  !!(
    S.source ||
    isSharedFile() ||
    S.rules.length ||
    S.order.some(k => Object.keys(S.sets.get(k).gear).some(s => S.sets.get(k).gear[s]))
  );
function saveFilesIndex() {
  try {
    localStorage.setItem(FKEY, JSON.stringify(FILES));
  } catch (e) {}
}
// write the open file into its slot
// a short fingerprint of a file's Lua, to tell whether it changed since you last saved it to the game (or downloaded it)
const strHash = t => {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
function stashCurrent() {
  if (!FILES.cur) return;
  const m = FILES.list.find(x => x.id === FILES.cur);
  if (!m) return;
  Object.assign(m, fileMeta());
  try {
    const sj = strHash(JSON.stringify(snapshot().sets) + fileName() + S.format);
    if (m.sj !== sj) {
      m.sj = sj;
      m.h = strHash(exportFile().text);
    }
  } catch (e) {}
  try {
    localStorage.setItem(FPRE + FILES.cur, JSON.stringify(snapshot()));
  } catch (e) {
    toast('Your browser’s storage for this page is full. Remove a file you don’t need from the file list.');
  }
  saveFilesIndex();
}
function keepUndo() {
  if (FILES.cur) UNDOS[FILES.cur] = { past: UNDO.past, future: UNDO.future, last: UNDO.last };
}
function useUndo(id) {
  const u = UNDOS[id] || { past: [], future: [], last: null };
  UNDO.past = u.past;
  UNDO.future = u.future;
  UNDO.last = u.last;
}
function newFileEntry() {
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  FILES.list.push(Object.assign({ id }, fileMeta()));
  FILES.cur = id;
  useUndo(id);
  saveFilesIndex();
  return id;
}
function switchToFile(id) {
  if (id === FILES.cur) return;
  stashCurrent();
  keepUndo();
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(FPRE + id) || 'null');
  } catch (e) {}
  if (!d) {
    toast('That file couldn’t be loaded from this browser.');
    return;
  }
  FILES.cur = id;
  saveFilesIndex();
  const wasChar = S.charName;
  UNDO.busy = true;
  try {
    restoreFrom(d);
    if (!S.charName && wasChar) S.charName = wasChar; // a file with no name takes the character you're on
    if (S.charName !== wasChar) loadOwned(S.charName);
    const rl = recallLevel(S.job);
    if (rl) S.level = rl;
  } finally {
    UNDO.busy = false;
  }
  useUndo(id);
  DB.cache.clear();
  renderAll();
  toast('Switched to ' + fileName());
}
// open something new without losing what's open now
function asNewFile(fn) {
  const fresh = hasWork();
  if (fresh) {
    stashCurrent();
    keepUndo();
    UNDO.past = [];
    UNDO.future = [];
    UNDO.last = null;
  }
  fn();
  if (fresh) newFileEntry();
  else stashCurrent();
}
// each job keeps its own level (per character name when one is set)
const LVKEY = 'swapsmith.levels';
function jobLevels() {
  try {
    return JSON.parse(localStorage.getItem(LVKEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function rememberLevel() {
  const m = jobLevels();
  m[(S.charName || '') + '|' + S.job] = S.level;
  try {
    localStorage.setItem(LVKEY, JSON.stringify(m));
  } catch (e) {}
}
function recallLevel(job) {
  const m = jobLevels();
  const v = m[(S.charName || '') + '|' + job];
  return v >= 1 && v <= 99 ? v : null;
}
// ---------- characters: each keeps its own files, gear list, job levels, merits and race ----------
const CHARKEY = 'swapsmith.chars';
function charData() {
  try {
    const d = JSON.parse(localStorage.getItem(CHARKEY) || 'null');
    if (d && d.prof) return d;
  } catch (e) {}
  return { prof: {} };
}
function saveCharData(d) {
  try {
    localStorage.setItem(CHARKEY, JSON.stringify(d));
  } catch (e) {}
}
const knownChars = () => Object.keys(charData().prof).sort(az);
// a character is a name plus the server it plays on: "Porisius" on retail, "Porisius@Horizon" on a private server.
// Each is its own character (own files, gear, levels, macros); the name alone is what goes in file names.
const charNameOf = (k = S.charName) => String(k || '').split('@')[0];
const serverOf = (k = S.charName) => String(k || '').split('@')[1] || '';
const charShown = (k = S.charName) => charNameOf(k) + (serverOf(k) ? ` (${serverOf(k)})` : '');
const SERVERS_KEY = 'swapsmith.servers';
function serverList() {
  let l = [];
  try {
    l = JSON.parse(localStorage.getItem(SERVERS_KEY) || '[]') || [];
  } catch (e) {}
  return [
    ...new Set(
      l.concat(
        knownChars()
          .map(k => serverOf(k))
          .filter(Boolean)
      )
    )
  ].sort(az);
}
function addServer(n) {
  n = String(n || '')
    .replace(/[^A-Za-z0-9 ._-]/g, '')
    .trim()
    .slice(0, 24);
  if (!n || /^retail$/i.test(n)) return '';
  const l = serverList();
  if (!l.includes(n)) {
    l.push(n);
    try {
      localStorage.setItem(SERVERS_KEY, JSON.stringify(l));
    } catch (e) {}
  }
  return n;
}
function renderCharSel() {
  const el = $('#charSel');
  if (!el || document.activeElement === el) return;
  const ks = [...new Set(knownChars().concat(S.charName ? [S.charName] : []))].sort((a, b) =>
    az(charNameOf(a) + serverOf(a), charNameOf(b) + serverOf(b))
  );
  el.innerHTML =
    (S.charName ? '' : '<option value="">— No character yet —</option>') +
    ks
      .map(
        k =>
          `<option value="${esc(k)}"${k === S.charName ? ' selected' : ''}>${esc(charNameOf(k))} — ${esc(serverOf(k) || 'Retail')}</option>`
      )
      .join('') +
    `<option value="+new">+ New character…</option>${S.charName ? `<option value="+move">Change ${esc(charNameOf())}’s name or server…</option><option value="+del">Delete ${esc(charNameOf())} — ${esc(serverOf() || 'Retail')}…</option>` : ''}`;
  el.value = S.charName || '';
}
// one dialog for a new character, or for moving this one: name plus server (Retail or a private server)
function charDialog(move) {
  const srvOpts = `<datalist id="cdSrvL"><option value="Retail">${serverList()
    .map(n => `<option value="${esc(n)}">`)
    .join('')}</datalist>`;
  deskModal(
    move ? `Change ${charShown()}` : 'New character',
    move
      ? 'Everything (files, gear list, levels, merits, macros) moves with them'
      : 'A character is a name on a server; each keeps its own files, gear, levels and macros',
    `
    <div class="row setup-row"><label class="field">Name<input id="cdName" maxlength="15" value="${move ? esc(charNameOf()) : ''}" autocomplete="off"></label>
    <label class="field">Server<input id="cdSrv" list="cdSrvL" maxlength="24" value="${move ? esc(serverOf() || 'Retail') : 'Retail'}" autocomplete="off" placeholder="Retail, or a private server's name"></label>${srvOpts}</div>
    <p class="fine">Pick Retail or one of your servers from the list, or type a new server’s name.</p>`,
    [
      { id: 'cancel', label: 'Cancel' },
      { id: 'ok', label: move ? 'Move' : 'Add', primary: true }
    ],
    id => {
      if (id !== 'ok') return false;
      const sv =
          /^retail$/i.test($('#cdSrv').value.trim()) || !$('#cdSrv').value.trim() ? '' : addServer($('#cdSrv').value),
        k = charKeyOf($('#cdName').value, sv);
      if (!k) {
        toast('Type a name (letters only)');
        return true;
      }
      if (move) {
        if (k !== S.charName && knownChars().includes(k)) {
          toast(`${charShown(k)} already exists. Use Copy to… to copy into them.`);
          return true;
        }
        const was = charShown();
        moveChar(S.charName, k);
        toast(`${was} is now ${charShown(k)}.`);
      } else switchCharacter(k);
      return false;
    }
  );
  setTimeout(() => {
    const i = $('#cdName');
    if (i) {
      i.focus();
      i.select();
    }
  }, 0);
}
function renderServer() {
  renderCharSel();
  const el = $('#server');
  if (!el) return;
  const cur = serverOf();
  el.innerHTML = `<option value="">Retail</option>${serverList()
    .map(n => `<option value="${esc(n)}"${n === cur ? ' selected' : ''}>${esc(n)}</option>`)
    .join('')}<option value="+">+ Add a private server…</option>`;
  el.value = cur;
  if (DESK && DESK.useServer) DESK.useServer(cur).catch(() => {});
}
// move a character to a new name or server: everything kept under the old one moves with it
function moveChar(from, to) {
  if (!to || from === to) return false;
  stashCurrent();
  for (const f of FILES.list)
    if ((f.char || '') === from || (!f.char && from && false)) {
      f.char = to;
      try {
        const d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
        if (d) {
          d.charName = to;
          localStorage.setItem(FPRE + f.id, JSON.stringify(d));
        }
      } catch (e) {}
    }
  saveFilesIndex();
  const mv = (a, b) => {
    try {
      const v = localStorage.getItem(a);
      if (v != null && localStorage.getItem(b) == null) {
        localStorage.setItem(b, v);
        localStorage.removeItem(a);
      }
    } catch (e) {}
  };
  for (const p of ['swapsmith.macros.', 'swapsmith.userid.', 'swapsmith.sharedAll.', 'swapsmith.subrule.'])
    mv(p + from, p + to);
  mv(ownKey(from), ownKey(to));
  for (const K of [LVKEY, MLKEY, JPKEY]) {
    try {
      const m = JSON.parse(localStorage.getItem(K) || '{}') || {};
      for (const k of Object.keys(m))
        if (k.startsWith(from + '|')) {
          m[to + k.slice(from.length)] = m[k];
          delete m[k];
        }
      localStorage.setItem(K, JSON.stringify(m));
    } catch (e) {}
  }
  try {
    const all = allMerits();
    if (all[from]) {
      all[to] = all[from];
      delete all[from];
      localStorage.setItem(MERITKEY, JSON.stringify(all));
    }
  } catch (e) {}
  const cd = charData();
  if (cd.prof[from]) {
    cd.prof[to] = Object.assign({}, cd.prof[from], cd.prof[to] || {});
    delete cd.prof[from];
    saveCharData(cd);
  }
  if (serverOf(to)) addServer(serverOf(to));
  if (S.charName === from) {
    S.charName = to;
    MAC.d = null;
    loadOwned(to);
  }
  stashCurrent();
  renderAll();
  renderFiles();
  return true;
}
// remove a character from Swapsmith: their job files, gear list, levels, merits and macros here. Nothing in your game folders is touched.
function deleteCharDialog() {
  const who = S.charName;
  if (!who) return;
  stashCurrent();
  const files = FILES.list.filter(f => (f.char || '') === who),
    hasMac = (() => {
      try {
        return !!localStorage.getItem('swapsmith.macros.' + who);
      } catch (e) {
        return false;
      }
    })();
  deskModal(
    `Delete ${charNameOf(who)} — ${serverOf(who) || 'Retail'}?`,
    'From Swapsmith only',
    `<p>This removes from Swapsmith: <b>${files.length} job file${files.length === 1 ? '' : 's'}</b>${hasMac ? ', <b>their macros</b>' : ''}, their gear list, job levels, master levels, job points and merits.</p>
    <p class="fine">Nothing in your game folders is touched: files already saved to GearSwap or LuAshitacast, and the macros in the game, stay as they are. There’s no undo, so ${DLAPI ? 'click Download a backup first if you might want them back.' : 'keep a backup if you might want them back.'}</p>`,
    [
      ...(DLAPI ? [{ id: 'bk', label: 'Download a backup first' }] : []),
      { id: 'cancel', label: 'Cancel' },
      { id: 'del', label: 'Delete', primary: true }
    ],
    async id => {
      if (id === 'bk') {
        try {
          await DLAPI.save({
            filename: `Swapsmith backup ${new Date().toISOString().slice(0, 10)}.json`,
            data: new Blob([backupJson()], { type: 'application/json' })
          });
          toast('Backup saved');
        } catch (e) {}
        return true;
      }
      if (id !== 'del') return false;
      deleteChar(who);
      return false;
    }
  );
}
function deleteChar(who) {
  const ids = new Set(FILES.list.filter(f => (f.char || '') === who).map(f => f.id));
  for (const id of ids) {
    try {
      localStorage.removeItem(FPRE + id);
      localStorage.removeItem('swapsmith.undo.' + id);
    } catch (e) {}
  }
  FILES.list = FILES.list.filter(f => !ids.has(f.id));
  for (const p of ['swapsmith.macros.', 'swapsmith.userid.', 'swapsmith.sharedAll.', 'swapsmith.subrule.'])
    try {
      localStorage.removeItem(p + who);
    } catch (e) {}
  try {
    localStorage.removeItem(ownKey(who));
  } catch (e) {}
  for (const K of [LVKEY, MLKEY, JPKEY]) {
    try {
      const m = JSON.parse(localStorage.getItem(K) || '{}') || {};
      for (const k of Object.keys(m)) if (k.startsWith(who + '|')) delete m[k];
      localStorage.setItem(K, JSON.stringify(m));
    } catch (e) {}
  }
  try {
    const all = allMerits();
    delete all[who];
    localStorage.setItem(MERITKEY, JSON.stringify(all));
  } catch (e) {}
  const cd = charData();
  delete cd.prof[who];
  saveCharData(cd);
  saveFilesIndex();
  MAC.d = null;
  // carry on as someone else: the character used most recently, or nobody
  const next = FILES.list.filter(f => f.char).sort((a, b) => b.at - a.at)[0];
  const to = next ? next.char : knownChars()[0] || '';
  const shown = charShown(who);
  S.charName = '';
  FILES.cur = '__none';
  if (to) {
    const f = FILES.list.filter(x => x.char === to).sort((a, b) => b.at - a.at)[0];
    S.charName = to;
    if (f) switchToFile(f.id);
    else {
      newFile({ fresh: true });
      newFileEntry();
    }
    loadOwned(to);
  } else {
    const f = FILES.list[0];
    if (f) switchToFile(f.id);
    else {
      newFile({ fresh: true });
      newFileEntry();
    }
    loadOwned('');
  }
  renderAll();
  renderFiles();
  toast(`Deleted ${shown} from Swapsmith${to ? '. Now on ' + charShown(to) : ''}.`);
}
const charKeyOf = (name, server) => {
  name = String(name || '').replace(/[^A-Za-z]/g, '');
  return name ? name + (server ? '@' + server : '') : '';
};
function rememberChar() {
  if (!S.charName) return;
  const d = charData();
  d.prof[S.charName] = Object.assign(d.prof[S.charName] || {}, { race: S.race || 0 });
  saveCharData(d);
}
// the first time you name your character, what you entered without a name becomes theirs
function adoptUnnamed(name) {
  try {
    if (!localStorage.getItem(ownKey(name)) && localStorage.getItem(ownKey('')))
      localStorage.setItem(ownKey(name), localStorage.getItem(ownKey('')));
    const m = jobLevels();
    let moved = false;
    for (const k of Object.keys(m))
      if (k.startsWith('|') && m[name + k] == null) {
        m[name + k] = m[k];
        moved = true;
      }
    if (moved) localStorage.setItem(LVKEY, JSON.stringify(m));
    const all = allMerits();
    if (!all[name] && all['']) {
      all[name] = all[''];
      localStorage.setItem(MERITKEY, JSON.stringify(all));
    }
    // job files made before you typed a name become this character's, so the name carries across all your jobs
    let fx = false;
    for (const f of FILES.list) {
      if (f.char) continue;
      let d = null;
      try {
        d = JSON.parse(localStorage.getItem(FPRE + f.id) || 'null');
      } catch (e) {}
      if (d && d.charName) continue;
      f.char = name;
      fx = true;
      if (d) {
        d.charName = name;
        localStorage.setItem(FPRE + f.id, JSON.stringify(d));
      }
    }
    if (fx) saveFilesIndex();
  } catch (e) {}
}
function switchCharacter(name) {
  name = charKeyOf(charNameOf(name), serverOf(name));
  if (name === S.charName) return;
  const fileChar = (FILES.list.find(f => f.id === FILES.cur) || {}).char || '';
  const isNew = name && !charData().prof[name];
  if (name && !S.charName) adoptUnnamed(name);
  stashCurrent();
  S.charName = name;
  const p = charData().prof[name];
  if (p && p.race != null) S.race = p.race;
  rememberChar();
  loadOwned(name);
  // this file belongs to someone else: open the new character's file for this job, or start one
  if (fileChar && name && fileChar !== name) {
    const theirs = FILES.list.filter(f => f.char === name && f.job === S.job).sort((x, y) => y.at - x.at)[0];
    if (theirs) {
      FILES.cur = '__none';
      switchToFile(theirs.id);
      S.charName = name;
    } else {
      keepUndo();
      UNDO.past = [];
      UNDO.future = [];
      UNDO.last = null;
      newFile({ fresh: true });
      if (G()) JOBSTARTER(S.job).forEach(p2 => addSet(isLac() ? [lacName(p2)] : p2));
      newFileEntry();
    }
  }
  const rl = recallLevel(S.job);
  if (rl) S.level = rl;
  DB.cache.clear();
  stashCurrent();
  renderAll();
  renderFiles();
  renderServer();
  toast(
    name
      ? isNew
        ? `New character ${charShown(name)}: files, gear list, job levels, merits and macros are kept just for them.`
        : `Switched to ${charShown(name)}.`
      : 'No character name: using the shared gear list and levels.'
  );
}
function changeJob(job) {
  if (job === S.job) return;
  stashCurrent();
  const mine = FILES.list
    .filter(f => f.job === job && f.id !== FILES.cur && (!S.charName || !f.char || f.char === S.charName))
    .sort((x, y) => y.at - x.at)[0];
  if (mine) {
    switchToFile(mine.id);
    return;
  }
  const rl = recallLevel(job);
  if (rl) S.level = rl;
  if (!hasWork()) {
    S.job = job;
    S.sub = '';
    S.avatar = '';
    DB.cache.clear();
    newFile();
    if (G()) JOBSTARTER(job).forEach(p => addSet(isLac() ? [lacName(p)] : p));
    stashCurrent();
    renderAll();
    return;
  }
  keepUndo();
  UNDO.past = [];
  UNDO.future = [];
  UNDO.last = null;
  S.job = job;
  S.sub = '';
  S.avatar = '';
  DB.cache.clear();
  newFile({ fresh: true });
  if (G()) JOBSTARTER(job).forEach(p => addSet(isLac() ? [lacName(p)] : p));
  if (!VIEW_PICKED || !VIEWS.includes(S.view)) S.view = 'sets';
  newFileEntry();
  renderAll();
  toast(`Started a ${JOB_NAMES[job]} file. Your other files are saved; switch back any time from the file list.`);
}
function deleteFile(id) {
  const i = FILES.list.findIndex(f => f.id === id);
  if (i < 0) return;
  FILES.list.splice(i, 1);
  try {
    localStorage.removeItem(FPRE + id);
  } catch (e) {}
  delete UNDOS[id];
  if (id === FILES.cur) {
    FILES.cur = null;
    const next = FILES.list.slice().sort((x, y) => y.at - x.at)[0];
    if (next) {
      FILES.cur = '__none';
      switchToFile(next.id);
    } else {
      newFile({ fresh: true });
      newFileEntry();
      renderAll();
    }
  }
  saveFilesIndex();
  renderFiles();
}
function renderFiles() {
  const el = $('#filesBar');
  if (!el) return;
  if (FILES.list.length < 2) {
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  const mineF = f => !S.charName || !f.char || f.char === S.charName;
  // the any-job file goes last and says so; a file named after its job just shows the job
  const shF = f => /swapsmith-shared/i.test(f.name || '');
  const rows = FILES.list.filter(mineF).sort((x, y) => shF(x) - shF(y) || az(x.job + x.name, y.job + y.name));
  // just the job; the file's own name shows only when it isn't one of the standard ones
  const stdName = f => new RegExp('^([a-z]+_)?' + f.job + '\\.lua$', 'i').test(f.name || '');
  const chipL = f =>
    (shF(f) ? '<b>Any job</b>' : stdName(f) ? `<b>${esc(f.job)}</b>` : `<b>${esc(f.job)}</b> ${esc(f.name)}`) +
    (fileChanged(f) ? '<i class="fdot" aria-label="changed since last saved">•</i>' : '');
  const nChanged = rows.filter(fileChanged).length;
  const others = [...new Set(FILES.list.filter(f => !mineF(f)).map(f => f.char))];
  el.innerHTML =
    (DESK
      ? `<button class="mini" data-saveall style="order:98" title="Save every job file into your game folders">Save all to game${nChanged ? ` (${nChanged} changed)` : ''}</button>`
      : '') +
    (DLAPI ? `<button class="mini" data-dlall style="order:99">Download all (${FILES.list.length})</button>` : '') +
    `<span class="rank-l" title="• = changed since you last ${DESK ? 'saved it to the game' : 'downloaded it'}">Your files</span>` +
    rows
      .map(
        f =>
          `<span class="fchip${f.id === FILES.cur ? ' on' : ''}"><button data-file="${esc(f.id)}" title="${esc(f.name)}${fileChanged(f) ? ' · changed since last ' + (DESK ? 'saved to the game' : 'downloaded') : ''}">${chipL(f)}</button><button class="x sm${fdelArm === f.id ? ' armed' : ''}" data-fdel="${esc(f.id)}" aria-label="Remove ${esc(f.name)}">${fdelArm === f.id ? 'Remove?' : '×'}</button></span>`
      )
      .join('') +
    (others.length
      ? `<span class="fother">Other characters: ${others.map(c => `<button class="mini" data-charsw="${esc(c)}">${esc(charShown(c))}</button>`).join(' ')}</span>`
      : '');
}
function initFiles() {
  try {
    const d = JSON.parse(localStorage.getItem(FKEY) || 'null');
    if (d && Array.isArray(d.list)) {
      FILES.list = d.list;
      FILES.cur = d.cur;
    }
  } catch (e) {}
  if (!FILES.cur || !FILES.list.some(f => f.id === FILES.cur)) {
    FILES.cur = null;
    newFileEntry();
  }
  stashCurrent();
}
function bindFiles() {
  $('#filesBar').addEventListener('click', e => {
    if (e.target.closest('[data-dlall]') && DLAPI) {
      downloadAll(DLAPI);
      return;
    }
    if (e.target.closest('[data-saveall]') && DESK) {
      deskSaveAll();
      return;
    }
    const cs = e.target.closest('[data-charsw]');
    if (cs) {
      switchCharacter(cs.dataset.charsw);
      return;
    }
    const s = e.target.closest('[data-file]');
    if (s) {
      switchToFile(s.dataset.file);
      return;
    }
    const d = e.target.closest('[data-fdel]');
    if (d) {
      const id = d.dataset.fdel;
      if (fdelArm !== id) {
        fdelArm = id;
        renderFiles();
        setTimeout(() => {
          if (fdelArm === id) {
            fdelArm = null;
            renderFiles();
          }
        }, 4000);
        return;
      }
      fdelArm = null;
      const nm = (FILES.list.find(f => f.id === id) || {}).name;
      deleteFile(id);
      toast('Removed ' + nm + ' from this browser');
    }
  });
}
// ---------- upgrade ideas: the best gear you don't own yet ----------
const ownedActive = () => OWNED.on && OWNED.items.length > 0;
// per slot: the best item overall, when you don't own it and it beats what this set would use from your gear
function upgradesForSet(st, ownedBest) {
  IGNORE_OWNED = true;
  let all;
  try {
    all = bestForSet(st);
  } finally {
    IGNORE_OWNED = false;
  }
  const res = resolveGear(st),
    out = {};
  for (const sl of SLOTS) {
    if (skipWeapon(sl.k, all.prof) && !res[sl.k]) continue;
    const top = all.best[sl.k];
    if (!top || ownedOk(top[0])) continue;
    const cur = res[sl.k] && !res[sl.k].special ? findItem(res[sl.k].name) : null;
    const base = cur ? scoreItem(cur, all.prof, sl.k) : ownedBest[sl.k] ? ownedBest[sl.k][1] : 0;
    const gain = top[1] - base;
    if (gain <= 0.5) continue;
    out[sl.k] = {
      item: top[0],
      gain,
      pct: Math.round(base > 0 ? (gain / base) * 100 : 100),
      empty: !cur && !ownedBest[sl.k],
      cur: cur || (ownedBest[sl.k] ? ownedBest[sl.k][0] : null),
      prof: all.prof
    };
  }
  return out;
}
// sets wearing something worse than gear you already own: [{k, set, slot, cur, item, gain, pct}]
function ownedUpgrades() {
  const out = [],
    cover = new Map();
  for (const k of S.order) {
    const st = S.sets.get(k);
    const { best, prof } = bestForSet(st);
    const res = resolveGear(st);
    for (const sl of SLOTS) {
      const b = best[sl.k];
      if (!b) continue;
      if (skipWeapon(sl.k, prof) && !res[sl.k]) continue;
      const g = res[sl.k];
      if (g && g.special) continue;
      const cur = g ? findItem(g.name) : null;
      if (cur && cur === b[0]) continue;
      const base = cur ? scoreItem(cur, prof, sl.k) : 0;
      const gain = b[1] - base;
      if (gain <= 0.5) continue;
      // a slot this set takes from its parent: if the parent gets the same piece, it flows down, so list it once
      if (st.base && !st.gear[sl.k] && cover.get(st.base + '|' + sl.k) === b[0]) {
        cover.set(k + '|' + sl.k, b[0]);
        continue;
      }
      cover.set(k + '|' + sl.k, b[0]);
      out.push({
        k,
        prof,
        set: nameOf(st.path),
        slot: sl.k,
        cur: g ? (cur ? cur.n : g.name) : '',
        inh: g && g.inherited,
        item: b[0],
        gain,
        pct: Math.round(base > 0 ? (gain / base) * 100 : 100)
      });
    }
  }
  return out.sort((x, y) => y.gain - x.gain);
}
let UP_TAB = 'own';
function openUpgrades() {
  const byItem = new Map();
  for (const k of S.order) {
    const st = S.sets.get(k);
    const { best } = bestForSet(st);
    const ups = upgradesForSet(st, best);
    for (const sl in ups) {
      const u = ups[sl];
      const e = byItem.get(u.item.n) || {
        item: u.item,
        sets: [],
        slots: new Set(),
        gain: 0,
        ex: { cur: u.cur, prof: u.prof, slot: sl, set: nameOf(st.path) }
      };
      e.sets.push(nameOf(st.path));
      e.slots.add(SLOT[sl].L.replace(/^[LR]\. /, ''));
      e.gain += Math.min(u.pct, 200);
      byItem.set(u.item.n, e);
    }
  }
  const rows = [...byItem.values()].sort((x, y) => y.sets.length - x.sets.length || y.gain - x.gain).slice(0, 40);
  const mine = ownedUpgrades();
  if (!ownedActive()) {
    $('#upBody').innerHTML =
      '<p class="fine">Turn on “Only suggest gear I own” in My gear first. Upgrade ideas compare the gear you have with everything else you could wear.</p>';
    $('#upDlg').hidden = false;
    return;
  }
  const tabs = `<div class="seg up-tabs" role="tablist"><button data-uptab="own" aria-pressed="${UP_TAB === 'own'}">Gear you already own <span class="tg-n">${mine.length}</span></button><button data-uptab="new" aria-pressed="${UP_TAB === 'new'}">Gear to get <span class="tg-n">${rows.length}</span></button></div>`;
  const own = mine.length
    ? `<p class="fine">Your sets are wearing something worse than gear already in your list (or have the slot empty). Use it to swap it in; nothing changes until you do.</p>
      <p><button class="btn primary" data-upall>Use all ${mine.length}</button></p>
      <table class="up-tbl"><thead><tr><th>Set</th><th>Slot</th><th>Now</th><th>Better, and yours</th><th>What changes</th><th></th></tr></thead><tbody>
      ${mine.map((r, i) => `<tr><td>${esc(r.set)}</td><td>${esc(SLOT[r.slot].L)}</td><td>${r.cur ? `<button class="lnk" data-info="${esc(r.cur)}">${esc(r.cur)}</button>${r.inh ? ' <span class="muted">(inherited)</span>' : ''}` : '<span class="muted">empty</span>'}</td><td><button class="lnk" data-info="${esc(r.item.n)}">${esc(r.item.n)}</button></td><td>${diffChips(r.item, r.cur ? findItem(r.cur) : null, r.prof, r.slot, 6)}</td><td><button class="mini" data-upuse="${i}">Use</button></td></tr>`).join('')}
      </tbody></table>`
    : '<p class="fine">Every set already wears the best of what you own.</p>';
  const neu = rows.length
    ? `<p class="fine">Gear you don’t own that would beat what your ${esc(JOB_NAMES[S.job])} sets use now, at level ${S.level}. Items that help the most sets come first. Click a name for its full stats and where to get it.</p>
      <table class="up-tbl"><thead><tr><th>Item</th><th>Slot</th><th>Lv</th><th>Improves</th><th>What changes</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td><button class="lnk" data-info="${esc(r.item.n)}">${esc(r.item.n)}</button>${rexBadges(r.item)}</td><td>${esc([...r.slots].join(', '))}</td><td>${r.item.l}</td><td><b>${r.sets.length} set${r.sets.length === 1 ? '' : 's'}</b> <span class="muted">${esc(r.sets.slice(0, 4).join(', '))}${r.sets.length > 4 ? '…' : ''}</span></td><td>${diffChips(r.item, r.ex.cur, r.ex.prof, r.ex.slot, 6)}<div class="muted" style="font-size:11px">vs ${r.ex.cur ? esc(r.ex.cur.n) : 'an empty slot'} in ${esc(r.ex.set)}</div></td></tr>`).join('')}
      </tbody></table>`
    : '<p class="fine">Nothing to suggest: the gear you own is already the best Swapsmith knows of for these sets at your level.</p>';
  $('#upBody').innerHTML =
    tabs +
    (UP_TAB === 'own' ? own : neu) +
    '<p class="fine">Based on each item’s listed stats, the same way “best” is picked. Augmented gear you own may already be better than it looks here.</p>';
  $('#upBody').dataset.rows = '';
  UP_ROWS = mine;
  $('#upDlg').hidden = false;
}
let UP_ROWS = [];
function useUpgrade(r) {
  const st = S.sets.get(r.k);
  if (!st) return;
  st.gear[r.slot] = { name: r.item.n, dirty: true };
}
// ---------- new gear heads-up ----------
// new_gear.json lists each game update's new gear (scripts/update-gear.mjs keeps it up to date). Until you dismiss an
// update, a card says what's new and which items can't be ranked yet because their stats aren't in the item list.
const NEWGEAR_SEEN = 'swapsmith.newgear.seen';
async function showNewGear() {
  let q, seen;
  try {
    q = await (await fetch('new_gear.json?v=' + APPV)).json();
  } catch (e) {
    return;
  }
  try {
    seen = JSON.parse(localStorage.getItem(NEWGEAR_SEEN) || '[]');
  } catch (e) {
    seen = [];
  }
  const rels = (q.releases || []).filter(r => r.items && r.items.length && !seen.includes(r.release));
  const box = $('#newGear');
  if (!rels.length || !box) return;
  const jobsOf = bits => {
    const js = JOBS.filter(j => (bits >> jobId(j)) & 1);
    return js.length === JOBS.length ? 'All jobs' : js.join(' ');
  };
  const html = rels
    .map(r => {
      // pieces of one set (Nero Armet, Nero Hose...) share a line
      const groups = new Map();
      for (const it of r.items) {
        const first = it.name.split(' ')[0];
        const key = r.items.filter(x => x.name.split(' ')[0] === first).length > 1 ? first + ' set' : it.name;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(it);
      }
      const lis = [...groups]
        .map(([name, its]) => {
          const pending = its.some(it => it.status !== 'added');
          return `<li><b>${esc(name)}</b>${its.length > 1 ? ` (${its.length})` : ''}${pending ? '<span class="ng-pending">stats pending</span>' : ''}<div class="ng-jobs">${esc(jobsOf(its[0].jobs))}${its[0].level ? ' · Lv ' + its[0].level : ''}${its[0].ilvl ? ' · i' + its[0].ilvl : ''}</div></li>`;
        })
        .join('');
      return `<h4>New gear: ${esc(r.label || r.release)}</h4><ul>${lis}</ul>`;
    })
    .join('');
  const anyPending = rels.some(r => r.items.some(it => it.status !== 'added'));
  box.innerHTML =
    html +
    (anyPending
      ? '<p class="ng-fine">Items marked “stats pending” aren’t in the item list yet, so they won’t be suggested. They’ll appear once their stats are added.</p>'
      : '<p class="ng-fine">These are in the item list now, so suggestions can use them.</p>') +
    '<div class="ng-btns"><button type="button" id="newGearOk">Got it</button></div>';
  box.hidden = false;
  $('#newGearOk').onclick = () => {
    box.hidden = true;
    try {
      localStorage.setItem(NEWGEAR_SEEN, JSON.stringify(seen.concat(rels.map(r => r.release))));
    } catch (e) {}
  };
}
// ---------- boot ----------
if (typeof document !== 'undefined')
  (async function () {
    bind();
    const restored = restore();
    if (!restored) {
      newFile();
    }
    initFiles();
    bindFiles();
    renderTop();
    renderTree();
    $('#editor').innerHTML =
      '<div class="empty-ed"><h2>Loading the item list…</h2><p>14,800 pieces of equipment with job, level and stats.</p></div>';
    renderOutput();
    try {
      await Promise.all([
        loadWeights().then(loadFoodWeights),
        loadDB(),
        loadMeta(),
        loadBuffs(),
        loadGearSets(),
        loadStats(),
        loadJugs(),
        loadGather(),
        loadSpDesc(),
        loadLocks(),
        loadFoods()
      ]);
    } catch (e) {
      toast('Could not load the item list.');
    }
    renderAll();
    renderFiles();
    if (G() && !UI.seenWelcome) openWelcome();
    showNewGear();
  })();
