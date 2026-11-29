/* Critical Clash 3D: a blocky arena shooter for Critical.
   Gun game: every kill asks a question (30 s). Answer right to move up the weapon ladder; first kill with the golden control rod wins.
   Deathmatch: bring a gun you bought with coins. Every kill is still a question.
   Uses three.js (MIT licence, vendor/three.min.js). Game code: Copyright (c) u23bodwells-cmyk. All rights reserved. */
(function () {
'use strict';
if (window.CRIT_ARENA) return;
var API = window.CRIT_ARENA_API || { tracks: function () { return []; }, questions: function () { return []; }, result: function () {}, xp: function () {}, crate: function () {}, sfx: function () {}, close: function () {} };
var SKEY = 'critical_arena';
function rd() { try { return JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { return {}; } }
function wr(o) { try { o.rev = (o.rev || 0) + 1; o.at = Date.now(); localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} }
function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function angDiff(a, b) { var d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
function fmt(n) { return Math.round(n).toLocaleString('en-GB'); }

/* ============================================================ data ============================================================ */
var CELL = 3, EYE = 1.62, PR = 0.36, GRAV = 26, JUMPV = 8.6, SPEED = 7.4;
/* every gun: damage, seconds between shots, magazine, reload seconds, spread (radians), range, aim zoom, move speed, price, Clash level to unlock */
var G = {
  pistol: { n: 'Geiger pistol', kind: 'pistol', dmg: 26, rate: 0.24, mag: 12, rel: 1.2, spr: 0.012, rng: 70, ads: 0.82, move: 1.06, head: 1.6, price: 0, lvl: 1, col: '#9aa4b2', d: 'Reliable sidearm. Quick to reload.' },
  smg: { n: 'Neutron SMG', kind: 'smg', dmg: 17, rate: 0.075, mag: 32, rel: 1.5, spr: 0.032, rng: 45, ads: 0.82, move: 1.08, head: 1.5, auto: 1, price: 600, lvl: 1, col: '#5eead4', d: 'Sprays fast up close. Light, so you move quickly.' },
  shotgun: { n: 'Boron shotgun', kind: 'shotgun', dmg: 16, pel: 8, rate: 0.7, mag: 6, rel: 2.2, spr: 0.055, rng: 30, ads: 0.85, move: 1.0, head: 1.3, price: 1300, lvl: 3, col: '#f97316', d: 'Eight pellets. One shot kills up close; useless far away.' },
  rifle: { n: 'Isotope rifle', kind: 'rifle', dmg: 26, rate: 0.1, mag: 30, rel: 1.9, spr: 0.017, rng: 90, ads: 0.72, move: 0.98, head: 1.6, auto: 1, price: 1800, lvl: 4, col: '#60a5fa', d: 'The all-rounder. Accurate and automatic at any range.' },
  burst: { n: 'Burst carbine', kind: 'burst', dmg: 35, burst: 3, rate: 0.42, mag: 30, rel: 1.8, spr: 0.011, rng: 90, ads: 0.72, move: 1.0, head: 1.7, price: 2400, lvl: 5, col: '#a78bfa', d: 'Three-round bursts. Land a whole burst and that\'s a kill.' },
  revolver: { n: 'Turbine revolver', kind: 'revolver', dmg: 72, rate: 0.42, mag: 6, rel: 2.0, spr: 0.006, rng: 90, ads: 0.75, move: 1.04, head: 2.0, price: 900, lvl: 2, col: '#eab308', d: 'Huge accurate hits at any range. Two body shots or one headshot.' },
  lmg: { n: 'Coolant LMG', kind: 'lmg', dmg: 27, rate: 0.08, mag: 80, rel: 3.2, spr: 0.026, rng: 85, ads: 0.75, move: 0.88, head: 1.5, auto: 1, price: 3200, lvl: 7, col: '#38bdf8', d: '80-round magazine and hard-hitting. Long reload, and it slows you down.' },
  sniper: { n: 'Gamma sniper', kind: 'sniper', dmg: 120, rate: 1.0, mag: 5, rel: 2.4, spr: 0.05, aspr: 0, rng: 170, ads: 0.33, scope: 1, move: 0.94, head: 2.0, price: 4000, lvl: 9, col: '#22c55e', d: 'One hit kills. Aim (right-click) for perfect accuracy; it sprays when you don\'t.' },
  mini: { n: 'Plasma minigun', kind: 'mini', dmg: 17, rate: 0.035, mag: 200, rel: 3.8, spr: 0.045, rng: 55, ads: 0.85, move: 0.8, head: 1.4, auto: 1, spin: 0.35, price: 5500, lvl: 11, col: '#f472b6', d: 'Takes a moment to spin up, then shreds anything in front of it.' },
  rocket: { n: 'Fission launcher', kind: 'rocket', dmg: 150, proj: 30, splash: 5, rate: 0.85, mag: 3, rel: 2.4, spr: 0.0001, rng: 120, ads: 0.8, move: 0.92, head: 1, price: 7000, lvl: 14, col: '#ef4444', d: 'Rockets with splash damage. Shoot the floor near them. Rocket-jump!' },
  rail: { n: 'Fusion railgun', kind: 'rail', dmg: 150, pierce: 1, rate: 1.1, mag: 5, rel: 2.2, spr: 0.003, rng: 220, ads: 0.5, scope: 1, move: 0.95, head: 1.5, price: 9000, lvl: 17, col: '#22d3ee', d: 'Goes straight through everyone in a line. One hit kills.' },
  laser: { n: 'Tokamak beam', kind: 'laser', dmg: 21, rate: 0.05, mag: 150, rel: 2.6, spr: 0, rng: 70, ads: 0.8, move: 1.0, head: 1.3, auto: 1, beam: 1, price: 12000, lvl: 21, col: '#e879f9', d: 'A plasma beam that never misses where you point it. The best gun in the game.' },
  rod: { n: 'Golden control rod', kind: 'rod', dmg: 200, rate: 0.45, mag: 0, rel: 0, melee: 2.7, move: 1.12, head: 1, price: -1, lvl: 99, col: '#f5c542', d: 'The gun-game finale. One hit wins.' }
};
var SHOP = ['pistol', 'smg', 'revolver', 'shotgun', 'rifle', 'burst', 'lmg', 'sniper', 'mini', 'rocket', 'rail', 'laser'];
var LADDERS = { full: ['pistol', 'smg', 'shotgun', 'rifle', 'burst', 'sniper', 'mini', 'revolver', 'rocket', 'rod'], quick: ['pistol', 'shotgun', 'sniper', 'rocket', 'rod'], mega: ['pistol', 'smg', 'shotgun', 'rifle', 'burst', 'revolver', 'lmg', 'sniper', 'mini', 'rail', 'laser', 'rocket', 'rod'] };
var DIFF = {
  easy: { n: 'Easy', acc: 0.16, react: 0.95, spd: 1.5, ans: 0.4, fire: 1.6, vis: 12, turn: 3.2, col: '#22c55e' },
  normal: { n: 'Normal', acc: 0.29, react: 0.6, spd: 1.9, ans: 0.6, fire: 1.25, vis: 15, turn: 4.5, col: '#3b82f6' },
  hard: { n: 'Hard', acc: 0.44, react: 0.38, spd: 2.25, ans: 0.75, fire: 1.0, vis: 18, turn: 6, col: '#f97316' },
  insane: { n: 'Insane', acc: 0.6, react: 0.22, spd: 2.6, ans: 0.9, fire: 0.9, vis: 22, turn: 8, col: '#ef4444' }
};
/* the difficulty slider: 0 = Match me, then levels 1 (Beginner) to 10 (Nightmare, tougher than Insane) */
var LVLN = ['Match me', 'Beginner', 'Very easy', 'Easy', 'Fair', 'Normal', 'Tricky', 'Hard', 'Very hard', 'Insane', 'Nightmare'];
var LVLD = ['Bots get better as you get kills and easier when they keep beating you. They remember your level between matches.', 'Bots barely aim and react slowly. Good for learning the controls.', 'Bots miss a lot and are slow to turn.', 'The same as Easy bots.', 'A bit tougher than Easy.', 'The same as Normal bots.', 'Bots aim better and react faster than Normal.', 'The same as Hard bots.', 'Between Hard and Insane.', 'The same as Insane bots.', 'Tougher than Insane: sharp aim, instant reactions, fast on their feet. Good luck.'];
var LVLA = [[1, { acc: 0.07, react: 1.35, spd: 1.2, ans: 0.25, fire: 2.0, vis: 9, turn: 2.4 }], [3, DIFF.easy], [5, DIFF.normal], [7, DIFF.hard], [9, DIFF.insane], [10, { acc: 0.72, react: 0.15, spd: 2.85, ans: 0.95, fire: 0.82, vis: 26, turn: 10 }]];
function lvlCol(l) { return l ? 'hsl(' + Math.round(130 - (l - 1) * 15) + ',78%,' + (l >= 10 ? 62 : 52) + '%)' : '#22d3ee'; }
function lvlDiff(l) {
  l = clamp(Math.round(l) || 5, 1, 10); var a = LVLA[0], b = LVLA[1];
  for (var i = 0; i < LVLA.length - 1; i++) if (l >= LVLA[i][0] && l <= LVLA[i + 1][0]) { a = LVLA[i]; b = LVLA[i + 1]; break; }
  var t = (l - a[0]) / (b[0] - a[0]), o = { n: 'Level ' + l, col: lvlCol(l), lvl: l };
  ['acc', 'react', 'spd', 'ans', 'fire', 'vis', 'turn'].forEach(function (key) { o[key] = lerp(a[1][key], b[1][key], t); }); return o;
}
function diffFor(k, skill) {
  if (k === 'lvl') return lvlDiff(st && st.c ? st.c.botLvl : 5);
  if (k !== 'auto') return DIFF[k] || DIFF.normal;
  var a = DIFF.easy, b = DIFF.insane, t = clamp(skill, 0, 1), o = { n: 'Match me', col: '#22d3ee', auto: 1 };
  ['acc', 'react', 'spd', 'ans', 'fire', 'vis', 'turn'].forEach(function (key) { o[key] = lerp(a[key], b[key], t); }); return o;
}
var BOTNAMES = ['Curie', 'Fermi', 'Meitner', 'Bohr', 'Rutherford', 'Chadwick', 'Szilard', 'Noether', 'Becquerel', 'Franklin', 'Hahn', 'Oppie'];
var BOTCOL = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#06b6d4', '#ec4899'];
var SKINS = ['#f5cd30', '#f1c7a3', '#d29a6e', '#a8704a', '#6e4a32', '#f5cd30'], PANTS = ['#1f2937', '#334155', '#14532d', '#1e3a8a', '#3f3f46', '#7c2d12'], HATS = ['hard', 'cap', 'none', 'helmet', 'phones', 'hard', 'beanie'];
function lvlInfo(xp) { var lv = 1, need = 200, left = xp || 0; while (left >= need && lv < 50) { left -= need; lv++; need = 200 + 60 * (lv - 1); } return { lv: lv, into: left, need: need }; }
var MAPS = {
  turbine: { n: 'Turbine hall', d: 'Big indoor hall with turbines and crates. Good all-rounder.', inner: 5, outer: 9, roof: 9.4, floor: 'concrete', sky: null, bg: '#26313f', fog: ['#26313f', 45, 160], hemi: ['#dfe8ff', '#4a3f30', 1.0], sun: ['#fff1dd', 2.6, [0.45, 1, 0.3]], env: 0.7, grid: [
    '########################',
    '#......#.......#.......#',
    '#.TT...#...P...#...TT..#',
    '#.TT.......P.......TT..#',
    '#......#..c....#.......#',
    '###.####..HHH..####.####',
    '#..c........c..........#',
    '#..PP.......c......PP..#',
    '#.......c..........c...#',
    '#......#.......#.......#',
    '####..##...R...##..#####',
    '#.........RRR..........#',
    '#..c..#....R....#...c..#',
    '#.....#.........#......#',
    '####..###..c..###..#####',
    '#..........c...........#',
    '#..TT....#####....TT...#',
    '#..TT....#...#....TT...#',
    '#..c.....#.......#..c..#',
    '#.....P..........P.....#',
    '#..H.......c...........#',
    '#..H....##.....##...H..#',
    '#.......#...c...#...H..#',
    '########################'] },
  core: { n: 'Reactor core', d: 'Dark corridors round a glowing reactor. Close-range chaos.', inner: 4.4, outer: 6.2, roof: 6.4, floor: 'grate', sky: null, bg: '#06141f', fog: ['#06141f', 16, 75], hemi: ['#9be3ff', '#10181e', 0.75], sun: ['#a7ecff', 1.0, [0.3, 1, 0.4]], env: 0.45, grid: [
    '######################',
    '#....#..........#....#',
    '#.c..#..PP..PP..#..c.#',
    '#....H..........H....#',
    '##.###...####...###.##',
    '#........#RR#........#',
    '#..#..c..#RR#..c..#..#',
    '#..#..............#..#',
    '#..####.##..##.####..#',
    '#.........RR.........#',
    '#.........RR.........#',
    '#..####.##..##.####..#',
    '#..#..............#..#',
    '#..#..c..#RR#..c..#..#',
    '#........#RR#........#',
    '##.###...####...###.##',
    '#....H..........H....#',
    '#.c..#..PP..PP..#..c.#',
    '#....#..........#....#',
    '######################'] },
  towers: { road: 1, n: 'Cooling towers', d: 'Outdoors between giant cooling towers. Long sightlines.', inner: 4, outer: 2.4, roof: 0, floor: 'grass', sky: ['#3f86d6', '#dcebf7'], bg: '#d3e3f0', fog: ['#d3e3f0', 80, 300], hemi: ['#e8f3ff', '#55663f', 1.0], sun: ['#fff4e0', 3.2, [0.5, 0.9, 0.2]], env: 0.6, grid: [
    '##########################',
    '#........................#',
    '#..BBB.........BBB.......#',
    '#..B.B....H....B.B...H...#',
    '#..BBB....H....BBB...H...#',
    '#.........c..............#',
    '#....P...........P....c..#',
    '#....P...TTT.....P...BBB.#',
    '#..c.....T.T.........B.B.#',
    '#........TTT.........BBB.#',
    '#.....H.......c..........#',
    '#.BBB.H......BBB....P....#',
    '#.B.B........B.B....P....#',
    '#.BBB........BBB.........#',
    '#..........H.......c.....#',
    '#....P..c..H.....TTT.....#',
    '#....P...........T.T.....#',
    '#................TTT.....#',
    '#........................#',
    '##########################'] },
  pond: { n: 'Fuel pond', d: 'A spent-fuel pond glowing blue. Wade through the water (it slows you down) or take the walkways round it.', inner: 5, outer: 8.4, roof: 8.6, floor: 'tiles', sky: null, bg: '#13202b', fog: ['#13202b', 34, 130], hemi: ['#d6ecff', '#22303a', 0.9], sun: ['#e6f4ff', 2.0, [0.35, 1, 0.25]], env: 0.65, grid: [
    '########################',
    '#......#........#......#',
    '#.c....#...cc...#....c.#',
    '#......H........H......#',
    '#.P....................#',
    '###.##.WWWWWWWWWW.##.###',
    '#......WWWWWWWWWW......#',
    '#..c...WWWWWWWWWW...c..#',
    '#......WWPWWWWPWW......#',
    '#..H...WWWWWWWWWW...H..#',
    '#......WWWWWWWWWW......#',
    '#..P...WWWWWWWWWW...P..#',
    '#......WWWWWWWWWW......#',
    '#..H...WWPWWWWPWW...H..#',
    '#......WWWWWWWWWW......#',
    '#..c...WWWWWWWWWW...c..#',
    '###.##.WWWWWWWWWW.##.###',
    '#....................P.#',
    '#......H........H......#',
    '#.c....#...cc...#....c.#',
    '#......#........#......#',
    '########################'] },
  /* maps with an upper floor. grid = the ground; up = the upper floor at deck height.
     ground: > < v ^ ramp (arrow points uphill) · ) ( u n slide going down east / west / south / north · K car · b low brick wall · p planter
     up: F floor · R floor with a roof over it · O floor with no railings · # wall · m window (low wall, roofed) · h low wall · c crate · K car */
  visitor: { n: 'Visitor centre', d: 'Two buildings joined by a bridge. Ramps up to the top floors, and slides in the play park.', inner: 5, outer: 2.4, roof: 0, floor: 'paving', out: 'grass', deck: 3.4, upWall: 'brick', plainPillars: 1, slide: '#f97316', pv: '#4b5a3e', sky: ['#4a90d9', '#dceefa'], bg: '#d6e6f2', fog: ['#d6e6f2', 80, 300], hemi: ['#eaf4ff', '#5a6a45', 1.0], sun: ['#fff4e0', 3.0, [0.4, 0.9, 0.3]], env: 0.6, grid: [
    '##########################',
    '#........................#',
    '#..K..K......c.....K..K..#',
    '#.BBBBBBB........BBBBBBB.#',
    '#.B.....b........B.....B.#',
    '#.b..c..B........b..c..b.#',
    '#.......B..P..P..B.......#',
    '#.B.....b....u...B.....B.#',
    '#.BBB.BBB....u...BBB.BBB.#',
    '#..^...............^..u..#',
    '#..^...............^..u..#',
    '#..^...............^.....#',
    '#.....p......c...p.......#',
    '#..c.......p..p.......c..#',
    '#........................#',
    '#........>>>##...........#',
    '#...........##))...WWW...#',
    '#...........u......WWW...#',
    '#..c........u......WWW...#',
    '#.....p...........c......#',
    '#........................#',
    '##########################'], up: [
    '..........................',
    '..........................',
    '..........................',
    '..#m#m#m#........FFFFFFF..',
    '..#RRRRcm........FFcFFFF..',
    '..mRRRRR#........FFFFFFF..',
    '..#RRRRRRFFFFFFFFFFFFFFF..',
    '..#RRRRRm........FFFFcFF..',
    '..#Rm#m##........FFFFFFF..',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '............FF............',
    '............FF............',
    '..........................',
    '..........................',
    '..........................',
    '..........................',
    '..........................'] },
  store: { n: 'Fuel store', d: 'A warehouse with walkways round the walls, a two-storey site office, ramps, and slides back down.', inner: 9.4, outer: 9.4, roof: 9.6, floor: 'concrete', deck: 3.4, upWall: 'concrete', shelves: 1, slide: '#22c55e', pv: '#2a2f36', bg: '#1d2530', fog: ['#1d2530', 40, 150], hemi: ['#dfe8ff', '#3a3226', 0.95], sun: ['#fff1dd', 2.2, [0.4, 1, 0.3]], env: 0.65, grid: [
    '##########################',
    '#........................#',
    '#...c.......H........c...#',
    '#......P....P....P.......#',
    '#.P.........u..........P.#',
    '#...........u.....c......#',
    '#.....###.........###....#',
    '#.....###.........###....#',
    '#.P....................P.#',
    '#...c................((..#',
    '#..<<<..........H........#',
    '#.....###.........###....#',
    '#.P...###.........###..P.#',
    '#....c..............>>>..#',
    '#........................#',
    '#.........#b##b#.........#',
    '#.P.......#....#.......P.#',
    '#......>>>#..............#',
    '#.........#....#...P.....#',
    '#.........##.###.........#',
    '#...c..............c.....#',
    '#........................#',
    '##########################'], up: [
    '..........................',
    '..........................',
    '..........................',
    '.FFFFFFFFFFFFFFFFFFFFFFFF.',
    '.FF....................FF.',
    '.FF....................FF.',
    '.cF....................FF.',
    '.FF....................FF.',
    '.FF....................FF.',
    '.FF....................FF.',
    '.FF....................FF.',
    '.FF....................Fc.',
    '.FF....................FF.',
    '.FF....................FF.',
    '.Fc....................FF.',
    '.FF.......#m##m#.......FF.',
    '.FF.......#RRRR#.......FF.',
    '.FF.......RRRRR#.......FF.',
    '.FF.......#RRRRRFFFFFFFFF.',
    '..........#m##m#..........',
    '..........................',
    '..........................',
    '..........................'] },
  carpark: { n: 'Car park', d: 'A two-level car park: drive-up ramps, cars to hide behind, a security hut and an escape slide.', inner: 4, outer: 1.6, roof: 0, floor: 'asphalt', out: 'grass', deck: 3.4, upWall: 'concrete', plainPillars: 1, slide: '#ef4444', pv: '#34383e', sky: ['#5b8fc9', '#e3ecf3'], bg: '#d9e3ec', fog: ['#d9e3ec', 70, 280], hemi: ['#e6f0ff', '#4c5340', 1.0], sun: ['#fff2dc', 3.0, [0.55, 0.85, 0.25]], env: 0.6, grid: [
    '############################',
    '#..........................#',
    '#..K.K.K.K......K.K.K.K....#',
    '#..........................#',
    '#.............n............#',
    '#....H........n.......H....#',
    '#......P...P....P...P......#',
    '#...>>>.K.K..K.K.K.K.......#',
    '#...>>>....................#',
    '#..H.......................#',
    '#......P...P....P...P......#',
    '#..........................#',
    '#.......K.K..K.K.K.K.......#',
    '#....................<<<...#',
    '#....................<<<...#',
    '#......P...P....P...P......#',
    '#.#b##.....................#',
    '#.#..#<<<..................#',
    '#.b....K.K.K.K.............#',
    '#.####.........H........c..#',
    '#..........................#',
    '############################'], up: [
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '............................',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFKFKFFKFKFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFKFKFFKFKFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '.......FFFFFFFFFFFFFF.......',
    '..#m##......................',
    '..#RRR......................',
    '..mRR#......................',
    '..#m##......................',
    '............................',
    '............................'] }
};
var CODE = { '#': 1, 'H': 2, 'P': 3, 'R': 4, 'T': 5, 'B': 6, 'c': 7, '>': 8, '<': 9, 'v': 10, '^': 11, ')': 12, '(': 13, 'u': 14, 'n': 15, 'K': 16, 'b': 17, 'p': 18 }, TALL = { 1: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, LOWH = { 2: 1.15, 7: 1.25, 16: 1.3, 17: 1.15, 18: 1.0 };
/* ramps and slides: uphill direction [x, z], and 1 for a slide */
var SLOPE = { 8: [1, 0, 0], 9: [-1, 0, 0], 10: [0, 1, 0], 11: [0, -1, 0], 12: [-1, 0, 1], 13: [1, 0, 1], 14: [0, -1, 1], 15: [0, 1, 1] };
var STEP = 0.5, BODY = 1.8, SLAB = 0.3, UPH = 3.0, RAIL = 1.05;

var GSKIN = {
  none: { n: 'Factory finish', p: 0, d: 'How it comes out of the box.' },
  camo: { n: 'Woodland camo', p: 800, d: 'Green and brown camouflage.' },
  carbon: { n: 'Carbon fibre', p: 1200, d: 'Woven black carbon. Light and stealthy.' },
  arctic: { n: 'Arctic', p: 1500, d: 'Snow-white with ice-blue streaks.' },
  uranium: { n: 'Uranium glow', p: 2500, d: 'Glows green. Probably safe.' },
  gold: { n: 'Solid gold', p: 4000, d: 'Pure shiny gold. Show off.' },
  plasma: { n: 'Plasma', p: 6000, d: 'Shifts through every colour as you play.' }
};
var GSKIN_ORDER = Object.keys(GSKIN);
var MODES = {
  dm: { n: 'Deathmatch', ic: '🎯', d: 'Everyone for themselves. First to the kill target wins, or most kills after 6 minutes.' },
  melt: { n: 'Meltdown', ic: '☢️', d: 'Survive 5 waves of bots that all hunt you, with 3 lives. The reactor core heats up over time and when you get answers wrong, and right answers cool it down. If it hits 100%, it melts down and you lose.' },
  koth: { n: 'King of the Hill', ic: '👑', d: 'Stand in the glowing zone to score a point a second, but only while you\'re the only one in it. First to 60 points wins. The zone moves every 45 seconds.' }
};
var CHAL = [
  { id: 'kills', t: 'Get 15 kills', n: 15, r: 150 },
  { id: 'heads', t: 'Get 5 headshots', n: 5, r: 200 },
  { id: 'streak', t: 'Get 4 questions right in a row', n: 4, r: 200, max: 1 },
  { id: 'right', t: 'Answer 12 questions right', n: 12, r: 200 },
  { id: 'win', t: 'Win a match', n: 1, r: 250 },
  { id: 'nade', t: 'Get a kill with a grenade', n: 1, r: 200 },
  { id: 'melt', t: 'Reach wave 3 in Meltdown', n: 3, r: 250, max: 1 },
  { id: 'koth', t: 'Hold the hill for 30 seconds in King of the Hill', n: 30, r: 250 },
  { id: 'typed', t: 'Get 3 typed number answers right', n: 3, r: 200 },
  { id: 'pond', t: 'Get 5 kills on the Fuel pond map', n: 5, r: 200 },
  { id: 'strike', t: 'Call in an air strike (7 right in a row)', n: 1, r: 300 },
  { id: 'flash', t: 'Blind 3 bots with neutron flashes', n: 3, r: 150 }
];

/* ============================================================ sound ============================================================ */
var AC = null, MASTER = null, NB = null;
function audio() { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = 0.4; var comp = AC.createDynamicsCompressor(); MASTER.connect(comp); comp.connect(AC.destination); var b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NB = b; } catch (e) { AC = null; } return AC; }
function nz(t, dur, f, type, vol, q, f2) { var a = AC, s = a.createBufferSource(); s.buffer = NB; var fl = a.createBiquadFilter(), g = a.createGain(); fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); if (q) fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(MASTER); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); }
function tone(t, dur, f1, f2, type, vol) { var a = AC, o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + 0.02); }
function snd(k, vol) {
  var a = audio(); if (!a || !MASTER) return; var t = a.currentTime, v = vol == null ? 1 : vol; if (v < 0.02) return;
  switch (k) {
    case 'pistol': nz(t, 0.14, 2200, 'lowpass', 0.9 * v, 0, 600); tone(t, 0.08, 220, 70, 'square', 0.25 * v); break;
    case 'smg': nz(t, 0.07, 2800, 'lowpass', 0.7 * v, 0, 900); tone(t, 0.05, 180, 80, 'square', 0.15 * v); break;
    case 'shotgun': nz(t, 0.35, 1100, 'lowpass', 1.2 * v, 0, 200); tone(t, 0.25, 110, 40, 'sine', 0.8 * v); break;
    case 'rifle': case 'burst': nz(t, 0.11, 1900, 'lowpass', 0.85 * v, 0, 500); tone(t, 0.07, 160, 60, 'square', 0.2 * v); break;
    case 'revolver': nz(t, 0.3, 1300, 'lowpass', 1.1 * v, 0, 250); tone(t, 0.25, 140, 40, 'sine', 0.7 * v); break;
    case 'lmg': nz(t, 0.1, 1600, 'lowpass', 0.85 * v, 0, 400); tone(t, 0.08, 130, 50, 'square', 0.22 * v); break;
    case 'sniper': nz(t, 0.5, 900, 'lowpass', 1.3 * v, 0, 150); tone(t, 0.4, 120, 30, 'sine', 0.9 * v); break;
    case 'mini': nz(t, 0.05, 3200, 'lowpass', 0.6 * v, 0, 1200); break;
    case 'rocket': nz(t, 0.6, 600, 'bandpass', 0.8 * v, 1.2, 2400); tone(t, 0.3, 90, 50, 'sawtooth', 0.2 * v); break;
    case 'rail': tone(t, 0.35, 1800, 120, 'sawtooth', 0.35 * v); nz(t, 0.4, 5000, 'highpass', 0.4 * v); tone(t, 0.3, 90, 40, 'sine', 0.8 * v); break;
    case 'laser': tone(t, 0.06, 900 + Math.random() * 80, 700, 'sawtooth', 0.08 * v); break;
    case 'rod': nz(t, 0.22, 500, 'bandpass', 0.6 * v, 2, 2500); break;
    case 'boom': nz(t, 1.1, 900, 'lowpass', 1.5 * v, 0, 60); tone(t, 0.8, 80, 25, 'sine', 1.2 * v); break;
    case 'hit': tone(t, 0.05, 1800, 1500, 'square', 0.12 * v); break;
    case 'head': tone(t, 0.08, 2400, 2200, 'triangle', 0.25 * v); tone(t + 0.05, 0.1, 3200, 3000, 'triangle', 0.2 * v); break;
    case 'kill': tone(t, 0.1, 880, 880, 'triangle', 0.3 * v); tone(t + 0.09, 0.16, 1320, 1320, 'triangle', 0.3 * v); tone(t, 0.22, 170, 45, 'sine', 0.75 * v); nz(t, 0.09, 4200, 'highpass', 0.22 * v); break;
    case 'land2': nz(t, 0.22, 260, 'lowpass', 0.75 * v); tone(t, 0.16, 120, 40, 'sine', 0.5 * v); break;
    case 'whoosh': nz(t, 0.28, 500, 'bandpass', 0.3 * v, 1.4, 2200); break;
    case 'death': tone(t, 0.28, 420, 160, 'triangle', 0.5 * v); nz(t, 0.18, 800, 'bandpass', 0.4 * v, 3); break;
    case 'step': nz(t, 0.06, 420, 'lowpass', 0.22 * v); break;
    case 'jump': nz(t, 0.1, 900, 'bandpass', 0.18 * v, 2); break;
    case 'slide': nz(t, 0.85, 700, 'bandpass', 0.32 * v, 1.2, 2600); tone(t, 0.5, 300, 620, 'sine', 0.05 * v); break;
    case 'land': nz(t, 0.12, 300, 'lowpass', 0.4 * v); break;
    case 'empty': tone(t, 0.03, 2000, 1800, 'square', 0.12 * v); break;
    case 'reload': nz(t, 0.05, 2500, 'bandpass', 0.35 * v, 4); nz(t + 0.25, 0.06, 1800, 'bandpass', 0.35 * v, 4); break;
    case 'reloaded': nz(t, 0.06, 3000, 'bandpass', 0.4 * v, 5); tone(t, 0.04, 900, 900, 'square', 0.08 * v); break;
    case 'swap': nz(t, 0.08, 2000, 'bandpass', 0.3 * v, 3); break;
    case 'spin': tone(t, 0.45, 80, 420, 'sawtooth', 0.08 * v); break;
    case 'up': tone(t, 0.12, 523, 523, 'triangle', 0.3 * v); tone(t + 0.1, 0.12, 659, 659, 'triangle', 0.3 * v); tone(t + 0.2, 0.2, 988, 988, 'triangle', 0.3 * v); break;
    case 'tick': tone(t, 0.04, 1000, 1000, 'sine', 0.15 * v); break;
    case 'beat': tone(t, 0.14, 130, 45, 'sine', 0.7 * v); nz(t + 0.23, 0.04, 7000, 'highpass', 0.25 * v); break;
    case 'geiger': nz(t, 0.009, 2600 + Math.random() * 1500, 'bandpass', 0.9 * v, 1.2); break;
    case 'rad': tone(t, 0.5, 220, 110, 'sawtooth', 0.12 * v); nz(t, 0.6, 1800, 'highpass', 0.25 * v); break;
    case 'coin': tone(t, 0.06, 1568, 1568, 'square', 0.1 * v); tone(t + 0.06, 0.12, 2093, 2093, 'square', 0.1 * v); break;
    case 'throw': nz(t, 0.14, 1400, 'bandpass', 0.35 * v, 2, 500); break;
    case 'tink': tone(t, 0.05, 2600, 2100, 'triangle', 0.14 * v); break;
    case 'flash': nz(t, 0.45, 6000, 'highpass', 1.0 * v); nz(t, 0.3, 900, 'lowpass', 0.8 * v); tone(t + 0.05, 1.4, 3900, 3700, 'sine', 0.06 * v); break;
    case 'splash': nz(t, 0.18, 1000, 'bandpass', 0.4 * v, 1.4, 320); break;
    case 'radar': tone(t, 0.16, 1200, 1200, 'sine', 0.22 * v); tone(t + 0.2, 0.16, 1600, 1600, 'sine', 0.2 * v); tone(t + 0.4, 0.3, 2000, 2000, 'sine', 0.18 * v); break;
    case 'shield': tone(t, 0.45, 280, 900, 'triangle', 0.25 * v); nz(t, 0.45, 3200, 'bandpass', 0.2 * v, 3); break;
    case 'shieldhit': tone(t, 0.07, 1500, 900, 'triangle', 0.14 * v); break;
    case 'whistle': tone(t, 1.3, 1900, 420, 'sine', 0.16 * v); break;
    case 'alarm': tone(t, 0.32, 680, 680, 'square', 0.1 * v); tone(t + 0.38, 0.32, 520, 520, 'square', 0.1 * v); break;
    case 'win': [523, 659, 784, 1047].forEach(function (f, i) { tone(t + i * 0.12, 0.3, f, f, 'triangle', 0.3 * v); }); break;
    case 'lose': [392, 330, 262].forEach(function (f, i) { tone(t + i * 0.16, 0.3, f, f * 0.98, 'triangle', 0.3 * v); }); break;
  }
}
/* multi-kill / kill-streak sting: climbs higher the bigger the combo */
function sndMK(n, vol) {
  var a = audio(); if (!a || !MASTER) return; var t = a.currentTime + 0.12, v = vol == null ? 1 : vol, base = 392 * Math.pow(1.122, Math.min(n, 8));
  for (var i = 0; i < Math.min(n, 5); i++) tone(t + i * 0.07, 0.16, base * (1 + i * 0.25), base * (1 + i * 0.25), 'square', 0.07 * v);
  tone(t + Math.min(n, 5) * 0.07, 0.4, base * 2, base * 2.02, 'triangle', 0.22 * v); tone(t, 0.35, 110, 40, 'sine', 0.6 * v);
}

/* ============================================================ styles + shell ============================================================ */
var root = null, st = null, R3 = null; /* R3 = the game renderer */
var CSS = '.arn{position:fixed;inset:0;z-index:2147482000;background:#05080d;color:#e8edf7;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}' +
  '.arn *{box-sizing:border-box}.arnote{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10;background:#111a2b;border:2px solid #fde047;color:#fde047;font-weight:800;padding:10px 16px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.4);max-width:calc(100% - 32px);text-align:center}.arn button{font:inherit;color:inherit;cursor:pointer}.arn canvas.arv,.arn canvas.arh{position:absolute;inset:0;width:100%;height:100%;display:block}.arn canvas.arv{cursor:crosshair}.arn canvas.arh{pointer-events:none}' +
  '.arsetup{position:absolute;inset:0;overflow:auto;padding:max(18px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 28px max(16px,env(safe-area-inset-left));background:radial-gradient(1200px 600px at 20% -10%,rgba(59,130,246,.25),transparent),radial-gradient(900px 500px at 110% 10%,rgba(239,68,68,.18),transparent),#05080d}' +
  '.arwrap{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:14px}.arhd{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.arhd h1{margin:0;font-size:clamp(26px,5vw,40px);letter-spacing:-.02em;line-height:1;background:linear-gradient(90deg,#fde047,#fb923c,#ef4444);-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:900}' +
  '.arhd p{margin:4px 0 0;color:#9aa6bb;max-width:62ch;line-height:1.45}.arx{margin-left:auto;border:1.5px solid #2a3446;background:#0d1320;border-radius:12px;padding:9px 14px;font-weight:800}' +
  '.arwallet{display:flex;gap:8px;flex-wrap:wrap;align-items:stretch}.arwallet>div{background:#0d1422;border:1px solid #1f2a3d;border-radius:14px;padding:8px 12px;display:flex;flex-direction:column;min-width:120px}.arwallet b{font:900 18px ui-monospace,monospace}.arwallet span{font-size:11.5px;color:#93a3bd;font-weight:700;letter-spacing:.06em;text-transform:uppercase}.arwallet i{display:block;height:5px;border-radius:3px;background:#1a2333;margin-top:5px;overflow:hidden}.arwallet i em{display:block;height:100%;background:linear-gradient(90deg,#22d3ee,#a78bfa)}' +
  '.artabs{display:flex;gap:6px}.artab{border:1.5px solid #253045;background:#0d1422;border-radius:12px;padding:9px 16px;font-weight:900}.artab[aria-selected=true]{background:linear-gradient(90deg,#f59e0b,#ef4444);border-color:transparent;color:#fff}' +
  '.arcard{background:linear-gradient(180deg,#0f1625,#0b111d);border:1px solid #1f2a3d;border-radius:18px;padding:14px 16px;min-width:0}.arcard h2{margin:0 0 10px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#93a3bd;font-weight:800}' +
  '.argrid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px}@media(max-width:820px){.argrid{grid-template-columns:1fr}}' +
  '.archips{display:flex;flex-wrap:wrap;gap:8px}.archip{border:1.5px solid #253045;background:#0d1422;border-radius:12px;padding:8px 12px;font-weight:800;display:flex;gap:6px;align-items:center}.archip[aria-pressed=true]{border-color:#fb923c;background:rgba(251,146,60,.14);box-shadow:0 0 0 3px rgba(251,146,60,.15)}.archip:disabled{opacity:.4;cursor:not-allowed}.archip small{font-weight:600;color:#93a3bd;font-size:12px}' +
  '.arlv{flex-direction:column;align-items:flex-start;gap:2px;min-width:104px}.armaps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media(max-width:560px){.armaps{grid-template-columns:1fr}}.armap{border:1.5px solid #253045;background:#0d1422;border-radius:14px;padding:8px;text-align:left;display:flex;flex-direction:column;gap:6px}.armap[aria-pressed=true]{border-color:#fb923c;box-shadow:0 0 0 3px rgba(251,146,60,.15)}.armap canvas{width:100%;height:auto;border-radius:8px;background:#000;image-rendering:pixelated}.armap b{font-size:14px}.armap span{font-size:12px;color:#93a3bd;line-height:1.35}' +
  '.arbots{display:flex;flex-direction:column;gap:6px}.arbot{display:flex;align-items:center;gap:8px;border:1px solid #1f2a3d;background:#0b1220;border-radius:12px;padding:6px 8px}.arbot i{width:14px;height:14px;border-radius:4px;flex:none}.arbot b{flex:1;min-width:0}.arn select{font:inherit;font-weight:700;background:#111a2b;color:#e8edf7;border:1.5px solid #2a3446;border-radius:9px;padding:5px 8px;max-width:100%}.arbot button{border:0;background:none;color:#93a3bd;font-size:18px;width:30px;height:30px;border-radius:8px}.arbot button:hover{background:#1a2333}' +
  '.arrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.arbtn{border-radius:14px;padding:12px 18px;font-weight:900;background:#1a2436;border:1.5px solid #2a3446}.arbtn.go{background:linear-gradient(90deg,#f59e0b,#ef4444);border:0;color:#fff;font-size:18px;padding:14px 26px;box-shadow:0 10px 30px -10px #ef4444}.arbtn.go:disabled{opacity:.5;cursor:not-allowed}.arsmall{font-size:12.5px;color:#93a3bd;line-height:1.45}' +
  '.arsl{display:flex;align-items:center;gap:10px;margin-top:10px}.arsl input{flex:1;min-width:0;accent-color:#fb923c}.ardiff{border:1.5px solid #253045;background:#0b1220;border-radius:12px;padding:10px 12px;margin-bottom:10px}.ardiffh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:800}.ardiffh b{font-size:15px}.ardiff input{width:100%;margin:8px 0 2px;height:26px}.ardiffs{display:flex;justify-content:space-between;font-size:11px;color:#93a3bd}.arsl span{min-width:100px}.arkeys{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:13px;color:#b8c3d6}.arkeys kbd{font:800 11px ui-monospace,monospace;background:#1a2333;border:1px solid #2a3446;border-bottom-width:2px;border-radius:6px;padding:2px 6px;color:#e8edf7;white-space:nowrap}' +
  '.arshop{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px}@media(max-width:820px){.arshop{grid-template-columns:1fr}}.arprev{position:relative;border-radius:18px;overflow:hidden;background:radial-gradient(500px 300px at 50% 30%,#1b2a44,#070b12);border:1px solid #1f2a3d;min-width:0}.arprev canvas{width:100%;height:250px;display:block}.arprev .arpi{padding:4px 16px 16px}.arprev h3{margin:0;font-size:24px;font-weight:900}.arprev p{margin:4px 0 0;color:#9aa6bb;font-size:14px}' +
  '.arstat{display:grid;grid-template-columns:86px 1fr 64px;gap:6px 10px;align-items:center;font-size:12.5px;margin-top:10px}.arstat span{color:#93a3bd;font-weight:700}.arstat i{height:8px;border-radius:5px;background:#1a2333;overflow:hidden}.arstat i em{display:block;height:100%;border-radius:5px}.arstat b{font:800 12px ui-monospace,monospace;text-align:right}' +
  '.argunlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.argun{border:1.5px solid #253045;background:#0d1422;border-radius:14px;padding:10px;text-align:left;display:flex;flex-direction:column;gap:4px;position:relative;overflow:hidden}.argun::before{content:"";position:absolute;left:0;top:0;right:0;height:3px;background:var(--gc)}.argun[aria-pressed=true]{border-color:#fb923c;box-shadow:0 0 0 3px rgba(251,146,60,.15)}.argun b{font-size:14px;padding-right:44px}.argun small{font-size:12px;color:#93a3bd;font-weight:700}.argun .own{color:#4ade80}.argun .lock{color:#f87171}.argun .eq{position:absolute;right:8px;top:9px;font:800 10px ui-monospace,monospace;background:#22c55e;color:#04140a;border-radius:6px;padding:2px 6px}' +
  '.arq{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,6,12,.72);backdrop-filter:blur(3px);padding:16px}.arqbox{width:min(720px,100%);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#111a2c,#0b1220);border:2px solid #2a3a58;border-radius:20px;padding:18px;box-shadow:0 30px 80px -20px #000;display:flex;flex-direction:column;gap:12px}' +
  '.arqtop{display:flex;align-items:center;gap:10px;font:800 12px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#fb923c}.arqtop span:last-child{margin-left:auto;color:#e8edf7;font-size:16px}.artime{height:8px;border-radius:5px;background:#1a2333;overflow:hidden}.artime i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#eab308,#ef4444);transform-origin:left}' +
  '.arqp{font-size:clamp(17px,2.6vw,21px);font-weight:700;line-height:1.4}.arqs{font-size:12px;color:#93a3bd}.aropts{display:grid;gap:8px}.aropt{display:flex;gap:10px;align-items:center;text-align:left;border:2px solid #263249;background:#0d1524;border-radius:14px;padding:12px 14px;font-size:16px;font-weight:600}.aropt:hover{border-color:#fb923c}.aropt kbd{font:800 12px ui-monospace,monospace;background:#1a2333;border-radius:7px;padding:3px 8px;flex:none}.aropt.ok{border-color:#22c55e;background:rgba(34,197,94,.15)}.aropt.no{border-color:#ef4444;background:rgba(239,68,68,.13)}.aropt:disabled{cursor:default}' +
  '.arnum{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.arnum input{flex:1 1 200px;min-width:0;font:700 20px ui-monospace,monospace;color:#e8edf7;background:#0d1524;border:2px solid #263249;border-radius:12px;padding:12px 14px}.arnum input:focus{outline:none;border-color:#fb923c}.arnum span{font-weight:700;color:#93a3bd}' +
  '.arfb{border-radius:14px;padding:12px 14px;font-weight:600;line-height:1.45}.arfb.ok{background:rgba(34,197,94,.14);border:1.5px solid #22c55e}.arfb.no{background:rgba(239,68,68,.12);border:1.5px solid #ef4444}.arfb b{display:block;font-size:17px;margin-bottom:2px}' +
  '.armenu{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,6,12,.78);padding:16px}.armenu .arqbox{max-width:520px;text-align:center;align-items:center}.armenu h2{margin:0;font-size:28px}' +
  '.arres{position:absolute;inset:0;overflow:auto;background:rgba(3,6,12,.9);padding:20px 16px}.arres .arwrap{max-width:820px}.arbig{font-size:clamp(34px,7vw,64px);font-weight:900;letter-spacing:-.03em;margin:0;line-height:1}.arbig.win{background:linear-gradient(90deg,#fde047,#f59e0b);-webkit-background-clip:text;background-clip:text;color:transparent}.arstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.arstats div{background:#0d1524;border:1px solid #1f2a3d;border-radius:14px;padding:10px 12px}.arstats b{display:block;font:900 24px ui-monospace,monospace}.arstats span{font-size:12px;color:#93a3bd;font-weight:700}' +
  '.artable{width:100%;border-collapse:collapse;font-size:14px}.artable td,.artable th{padding:7px 8px;border-bottom:1px solid #1f2a3d;text-align:left}.artable th{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#93a3bd}.artable tr.me td{color:#fde047;font-weight:800}.artw{overflow-x:auto}' +
  '.armiss{display:flex;flex-direction:column;gap:8px}.armiss div{background:#0d1524;border:1px solid #1f2a3d;border-left:4px solid #ef4444;border-radius:10px;padding:10px 12px;font-size:14px;line-height:1.4}.armiss em{display:block;font-style:normal;color:#86efac;font-weight:700;margin-top:4px}' +
  '.artouch{position:absolute;inset:0;pointer-events:none;touch-action:none;-webkit-user-select:none;user-select:none}.artouch .tzone{position:absolute;inset:0;pointer-events:auto;touch-action:none}' +
  '.artouch .tstick{position:absolute;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.28);pointer-events:none}.artouch .tstick i{position:absolute;left:40px;top:40px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.42);box-shadow:0 2px 10px rgba(0,0,0,.4)}' +
  '.artouch .thint{position:absolute;left:calc(26px + env(safe-area-inset-left));bottom:calc(26px + env(safe-area-inset-bottom));width:120px;height:120px;border-radius:50%;border:2px dashed rgba(255,255,255,.2);pointer-events:none;display:grid;place-items:center;text-align:center;color:rgba(255,255,255,.45);font:800 11px/1.2 system-ui,sans-serif}' +
  '.artouch .tb{position:absolute;pointer-events:auto;touch-action:none;border-radius:50%;border:2px solid rgba(255,255,255,.4);color:#fff;font:900 12px system-ui,sans-serif;letter-spacing:.04em;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;padding:0;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .06s}.artouch .tb svg{width:46%;height:46%}.artouch .tb.on{transform:scale(.9);filter:brightness(1.35)}' +
  '.artouch .fire{right:calc(22px + env(safe-area-inset-right));bottom:calc(34px + env(safe-area-inset-bottom));width:96px;height:96px;background:rgba(239,68,68,.5)}.artouch .fire2{left:calc(30px + env(safe-area-inset-left));bottom:calc(178px + env(safe-area-inset-bottom));width:62px;height:62px;background:rgba(239,68,68,.38)}' +
  '.artouch .aim{right:calc(134px + env(safe-area-inset-right));bottom:calc(118px + env(safe-area-inset-bottom));width:62px;height:62px;background:rgba(34,211,238,.28)}.artouch .aim.lit{background:rgba(34,211,238,.7)}.artouch .jump{right:calc(132px + env(safe-area-inset-right));bottom:calc(30px + env(safe-area-inset-bottom));width:64px;height:64px;background:rgba(59,130,246,.38)}.artouch .rel{right:calc(30px + env(safe-area-inset-right));bottom:calc(146px + env(safe-area-inset-bottom));width:56px;height:56px;background:rgba(255,255,255,.14)}' +
  '.artouch .ttop{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));display:flex;gap:8px;pointer-events:auto}.artouch .tsm{width:44px;height:44px;border-radius:12px;background:rgba(5,8,13,.62);border:1px solid rgba(255,255,255,.22);color:#fff;font-size:18px;display:grid;place-items:center;padding:0;touch-action:manipulation}' +
  '@media(max-height:430px){.artouch .fire{width:84px;height:84px;bottom:22px}.artouch .aim{bottom:100px;right:118px;width:54px;height:54px}.artouch .jump{right:116px;bottom:20px;width:56px;height:56px}.artouch .rel{bottom:124px;width:50px;height:50px}.artouch .fire2{bottom:156px;width:56px;height:56px}.artouch .thint{width:104px;height:104px;bottom:18px}}' +
  '@media(max-height:520px){.arqbox{padding:12px 14px;gap:8px;max-height:96vh}.arqp{font-size:16px}.aropts{grid-template-columns:1fr 1fr}.aropt{padding:8px 10px;font-size:14px;gap:8px}.arnum input{font-size:17px;padding:8px 10px}.arfb{padding:8px 10px;font-size:14px}.arfb b{font-size:15px}.arqtop{font-size:11px}}' +
  '.arcon{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);width:min(780px,calc(100% - 20px));background:rgba(4,8,14,.95);border:1.5px solid #22d3ee;border-radius:14px;box-shadow:0 20px 60px -10px #000;font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;color:#cbd5e1;display:flex;flex-direction:column;z-index:5}.arcon .cnhd{display:flex;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid #1f2a3d;flex-wrap:wrap}.arcon .cnhd b{color:#22d3ee;letter-spacing:.08em}.arcon .cnhd span{color:#64748b;font-size:11.5px;flex:1;min-width:0}.arcon .cnhd code{color:#e8edf7}.arcon .cnhd button{border:0;background:none;color:#93a3bd;font-size:16px;margin-left:auto}' +
  '.arcon .cnlog{max-height:min(38vh,320px);min-height:80px;overflow:auto;padding:8px 12px;white-space:pre-wrap;word-break:break-word}.arcon .cnq{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;border-top:1px solid #1f2a3d}.arcon .cnq button{font:700 12px system-ui,sans-serif;border:1px solid #2a3a58;background:#0d1524;color:#e8edf7;border-radius:8px;padding:5px 9px}.arcon .cnq button:hover{border-color:#22d3ee}.arcon .cnin{display:flex;gap:8px;align-items:center;padding:8px 12px 12px;border-top:1px solid #1f2a3d}.arcon .cnin span{color:#22d3ee;font-weight:800}.arcon input{flex:1;min-width:0;font:600 15px ui-monospace,monospace;background:#0b1220;color:#e8edf7;border:1.5px solid #263249;border-radius:9px;padding:8px 10px}.arcon input:focus{outline:none;border-color:#22d3ee}.arcon .cnok{font:800 13px system-ui,sans-serif;border:0;background:#22d3ee;color:#04141a;border-radius:9px;padding:9px 14px}' +
  '.arload{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;color:#93a3bd}' +
  '.argl{color:#93a3bd;font-weight:600;font-size:.82em}.arfb .argl{color:inherit;opacity:.75}body:has(.arn) .calcsheet{z-index:2147483100!important}@media(min-width:1100px){body:has(.arn) .calcsheet.open{justify-content:flex-end;align-items:center;padding-right:24px;background:transparent}body:has(.arn):has(.calcsheet.open) .arq{justify-items:start;padding-left:24px}}.arcalc{display:inline-flex;gap:6px;align-items:center}.arcalc kbd{font:800 11px ui-monospace,monospace;background:#0b1220;border-radius:6px;padding:2px 6px}.arnum input{min-width:0}'+
  '.artabs{flex-wrap:wrap}.ardaily{display:flex;flex-direction:column;gap:8px}.ardaily>div{background:#0b1220;border:1px solid #1f2a3d;border-radius:12px;padding:8px 10px}.ardaily b{display:flex;justify-content:space-between;gap:8px;font-size:14px;align-items:baseline}.ardaily b .t{min-width:0}.ardaily b span:last-child{color:#fde047;font:800 12px ui-monospace,monospace;white-space:nowrap}.ardaily i{display:block;height:6px;border-radius:4px;background:#1a2333;margin-top:6px;overflow:hidden}.ardaily i em{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#a3e635)}.ardaily .dn{border-color:rgba(34,197,94,.45)}.ardaily .dn b .t{color:#86efac}.ardaily small{color:#93a3bd;font-size:12px;font-weight:700}' +
  '.arbars{display:flex;flex-direction:column;gap:9px}.arbars>div{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:center;font-size:13px}.arbars>div>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.arbars>div>b{font:800 12px ui-monospace,monospace;color:#cbd5e1}.arbars>div>i{grid-column:1/-1;height:7px;border-radius:4px;background:#1a2333;overflow:hidden}.arbars>div>i>em{display:block;height:100%;border-radius:4px}' +
  '.arskins{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}.arskin{border:1.5px solid #253045;background:#0d1422;border-radius:14px;padding:8px;text-align:left;display:flex;flex-direction:column;gap:4px}.arskin[aria-pressed=true]{border-color:#fb923c;box-shadow:0 0 0 3px rgba(251,146,60,.15)}.arskin i{height:30px;border-radius:9px;display:block}.arskin b{font-size:13px}.arskin small{font-size:11.5px;color:#93a3bd;font-weight:700}.arskin small.own{color:#4ade80}.arskin i.swp{background-size:300% 100%!important;animation:arsw 3s linear infinite}@keyframes arsw{to{background-position:300% 0}}' +
  '.artouch .nade{right:calc(206px + env(safe-area-inset-right));bottom:calc(32px + env(safe-area-inset-bottom));width:54px;height:54px;background:rgba(132,204,22,.32);font-size:22px}.artouch .flsh{right:calc(206px + env(safe-area-inset-right));bottom:calc(98px + env(safe-area-inset-bottom));width:54px;height:54px;background:rgba(226,232,240,.22);font-size:22px}.artouch .tb b{position:absolute;right:-4px;top:-4px;font:900 11px ui-monospace,monospace;background:#0b1220;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:1px 5px}@media(max-height:430px){.artouch .nade{right:186px;bottom:18px;width:48px;height:48px;font-size:19px}.artouch .flsh{right:186px;bottom:74px;width:48px;height:48px;font-size:19px}}';

function isTouchDev() { try { return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches); } catch (e) { return false; } }
function touchMode(c) { return c.ctrl === 'touch' || (c.ctrl !== 'mouse' && isTouchDev()); }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function loadThree(cb) {
  if (window.THREE && THREE.WebGLRenderer) { cb(true); return; }
  var s = document.createElement('script'); s.src = 'vendor/three.min.js?v=160'; s.onload = function () { cb(!!(window.THREE && THREE.WebGLRenderer)); }; s.onerror = function () { cb(false); }; document.head.appendChild(s);
}
function open() {
  if (root) return;
  if (!document.getElementById('arnCss')) { var s = el('style'); s.id = 'arnCss'; s.textContent = CSS; document.head.appendChild(s); }
  root = el('div', 'arn'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Critical Clash'); document.body.appendChild(root); document.body.classList.add('noscroll');
  /* no browser right-click menu anywhere in the game (letting go of aim as a question pops up used to open it), except in text boxes */
  root.addEventListener('contextmenu', function (e) { if (!(e.target && e.target.closest && e.target.closest('input,textarea'))) e.preventDefault(); });
  root.innerHTML = '<div class="arload">Loading Critical Clash 3D…</div>';
  var warn = console.warn; console.warn = function (m) { if (typeof m === 'string' && /three\.min\.js/.test(m)) return; return warn.apply(console, arguments); };
  loadThree(function (ok) { setTimeout(function () { console.warn = warn; }, 500); if (!root) return; if (!ok) { fail('Couldn\'t load the 3D engine. Check your internet and try again.'); return; } setup(); });
}
function fail(msg) { if (!root) return; root.innerHTML = '<div class="arload" style="text-align:center;padding:20px;line-height:1.5">' + msg + '<br><br><button type="button" class="arbtn" data-a="x">Close</button></div>'; root.querySelector('[data-a=x]').onclick = close; }
var pendingXP = 0;
function close() {
  closeCalc(); exitFull(); stopGame(); stopPreview(); killR3();
  if (root) root.remove(); root = null;
  if (!document.querySelector('.xov')) document.body.classList.remove('noscroll');
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  var gained = pendingXP; pendingXP = 0; if (gained > 0) API.xp(gained);
  try { if (API.race) API.race({ closed: true }); } catch (e) {}
  API.close();
}
function killR3() { if (R3) { try { R3.dispose(); R3.forceContextLoss(); } catch (e) {} R3 = null; } }
function store() {
  var c = rd(), tr = API.tracks();
  if (!c.track || !tr.some(function (t) { return t.id === c.track; })) { var best = tr.slice().sort(function (a, b) { return sum(b) - sum(a); })[0]; c.track = best ? best.id : 'theory'; }
  if (!c.lv) c.lv = 1; if (!MAPS[c.map]) c.map = 'turbine';
  if (!c.bots || !c.bots.length) c.bots = ['auto', 'auto', 'auto', 'auto'];
  if (!c.v3d) { c.v3d = 1; c.bots = c.bots.map(function () { return 'auto'; }); } /* first run of the 3D version: bots match your skill */
  if (!LADDERS[c.ladder] && c.ladder !== 'mine') c.ladder = 'full'; if (!c.sens) c.sens = 5; if (c.onlyDone == null) c.onlyDone = true;
  c.mode = 'dm'; if (!c.dmKills) c.dmKills = 10; if (!c.gfx) c.gfx = isTouchDev() ? 'low' : 'medium'; if (!c.ctrl) c.ctrl = 'auto'; if (c.autoShoot == null) c.autoShoot = true; if (c.gloss == null) c.gloss = true; if (c.autoShootPC == null) c.autoShootPC = false; if (c.aimAssist == null) c.aimAssist = false; if (c.assistT == null) c.assistT = 1; if (!c.events) c.events = 'some'; if (!c.tsens) c.tsens = 5; if (!c.fov) c.fov = 80; if (!c.gspd) c.gspd = 1; c.gspd = clamp(Math.round(+c.gspd * 4) / 4 || 1, 0.5, 3); if (c.botLvl == null) c.botLvl = 0; c.botLvl = clamp(Math.round(c.botLvl) || 0, 0, 10); if (c.mblur == null) c.mblur = isTouchDev() ? 0 : 1;
  if (c.coins == null) c.coins = 0; if (c.cxp == null) c.cxp = 0; if (!c.owned) c.owned = ['pistol']; if (c.owned.indexOf('pistol') < 0) c.owned.unshift('pistol');
  c.owned = SHOP.filter(function (k) { return c.owned.indexOf(k) >= 0; });
  if (!c.primary || c.owned.indexOf(c.primary) < 0) c.primary = c.owned[c.owned.length - 1]; if (c.skill == null) c.skill = 0.35; if (!c.rec) c.rec = {};
  if (!MODES[c.play]) c.play = 'dm'; if (!Array.isArray(c.skins)) c.skins = ['none']; if (c.skins.indexOf('none') < 0) c.skins.unshift('none'); if (!GSKIN[c.skin] || c.skins.indexOf(c.skin) < 0) c.skin = 'none'; if (!c.weak || typeof c.weak !== 'object') c.weak = {}; if (c.weakOn == null) c.weakOn = true; if (!c.stats) c.stats = {}; dailyFix(c);
  return c;
  function sum(t) { return t.levels.reduce(function (a, l) { return a + l.done; }, 0); }
}
function poolDoneLen(c) { return API.questions(c.track, c.lv).filter(function (x) { return x.done; }).length; }
function qpool(c) { var all = API.questions(c.track, c.lv); if (c.onlyDone) { var d = all.filter(function (x) { return x.done; }); if (d.length >= 6) return d; } return all; }
function mapPreview(id, cvs) {
  var MM = MAPS[id], m = MM.grid, up = MM.up, h = m.length, w = m[0].length, s = 4; cvs.width = w * s; cvs.height = h * s; var g = cvs.getContext('2d');
  g.fillStyle = MM.pv || (id === 'pond' ? '#26323c' : id === 'towers' ? '#3f5a34' : id === 'core' ? '#0b1a22' : '#2a2f36'); g.fillRect(0, 0, w * s, h * s);
  var C = { 1: '#6b7684', 2: '#f5c518', 3: '#aeb6c1', 4: '#38d9f5', 5: '#5f8a76', 6: '#c9a27e', 7: '#a16207', 16: '#94a3b8', 17: '#b07a52', 18: '#4d7c0f' };
  for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { if (m[y][x] === 'W') { g.fillStyle = '#1e88c8'; g.fillRect(x * s, y * s, s, s); } else { var t = CODE[m[y][x]]; if (SLOPE[t]) { g.fillStyle = SLOPE[t][2] ? (MM.slide || '#fb923c') : '#cbd5e1'; g.fillRect(x * s, y * s, s, s); } else if (t) { g.fillStyle = C[t]; g.fillRect(x * s, y * s, s, s); } }
    var u = up && up[y][x]; if (u && u !== '.') { g.fillStyle = u === '#' || u === 'm' || u === 'h' ? 'rgba(226,232,240,.85)' : 'rgba(125,211,252,.42)'; g.fillRect(x * s, y * s, s, s); } }
}
function statRows(w) {
  var dps = w.melee ? 0 : (w.dmg * (w.pel || 1) * (w.burst || 1)) / w.rate, rpm = w.melee ? 60 / w.rate : (w.burst ? 60 / w.rate * w.burst : 60 / w.rate);
  var rows = [['Damage', w.dmg * (w.pel || 1), 200, (w.pel ? w.pel + '×' + w.dmg : w.dmg), '#ef4444'], ['Fire rate', rpm, 1300, Math.round(rpm) + ' rpm', '#f59e0b'], ['Magazine', w.mag || 150, 150, w.mag ? w.mag : '∞', '#22c55e'], ['Reload', w.rel ? 5 - w.rel : 5, 5, w.rel ? w.rel.toFixed(1) + ' s' : '—', '#38bdf8'], ['Range', w.melee ? 3 : w.rng, 220, w.melee ? 'melee' : w.rng + ' m', '#a78bfa'], ['Accuracy', w.melee ? 1 : 1 - clamp(w.spr / 0.12, 0, 1), 1, w.melee ? '—' : Math.round((1 - clamp(w.spr / 0.12, 0, 1)) * 100) + '%', '#e879f9'], ['Mobility', w.move, 1.12, Math.round(w.move * 100) + '%', '#94a3b8']];
  return '<div class="arstat">' + rows.map(function (r) { return '<span>' + r[0] + '</span><i><em style="width:' + Math.round(clamp(r[1] / r[2], 0.03, 1) * 100) + '%;background:' + r[4] + '"></em></i><b>' + r[3] + '</b>'; }).join('') + '</div>' + (w.melee ? '' : '<p class="arsmall" style="margin:8px 0 0">About ' + Math.round(dps) + ' damage per second if every shot lands' + (w.head > 1 ? ', ×' + w.head + ' for headshots' : '') + '.</p>');
}

/* ---------- setup screen: Play and Shop tabs ---------- */
var setupTab = 'play', shopSel = null, skinSel = null;
function setup() {
  stopGame(); stopPreview(); var c = store(), tracks = API.tracks();
  root.innerHTML = ''; var S = el('div', 'arsetup'); root.appendChild(S); var W = el('div', 'arwrap'); S.appendChild(W);
  var L = lvlInfo(c.cxp);
  W.appendChild(el('div', 'arhd', '<div><h1>CRITICAL CLASH 3D</h1><p>Blocky arena shooter against AI bots, in three game modes. Pick one gun you own and keep it all match. Every kill asks a question: answer right for coins, health and a damage boost, and string right answers together for a radar ping, a shield and air strikes.</p></div><button type="button" class="arx" data-a="admin">⌨ Admin</button><button type="button" class="arx" data-a="x" style="margin-left:0">✕ Exit</button>'));
  W.appendChild(el('div', 'arwallet', '<div><span>Coins</span><b>🪙 ' + fmt(c.coins) + '</b></div><div><span>Clash level</span><b>' + L.lv + '</b><i><em style="width:' + Math.round(L.into / L.need * 100) + '%"></em></i></div><div><span>Guns owned</span><b>' + c.owned.length + ' / ' + SHOP.length + '</b></div><div><span>Match me skill</span><b>' + Math.round(c.skill * 100) + '%</b></div><div><span>Wins</span><b>' + (c.rec.wins || 0) + '</b></div>'));
  var tabs = el('div', 'artabs', '<button type="button" class="artab" data-tab="play" aria-selected="' + (setupTab === 'play') + '">▶ Play</button><button type="button" class="artab" data-tab="shop" aria-selected="' + (setupTab === 'shop') + '">🛒 Shop</button><button type="button" class="artab" data-tab="stats" aria-selected="' + (setupTab === 'stats') + '">📊 Stats</button>'); W.appendChild(tabs);
  var body = el('div'); W.appendChild(body);
  tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; setupTab = b.dataset.tab; setup(); });
  S.querySelector('[data-a=x]').onclick = close; S.querySelector('[data-a=admin]').onclick = openCon;
  if (setupTab === 'shop') { shopUI(body, c); return; } if (setupTab === 'stats') { statsUI(body, c); return; }
  var G2 = el('div', 'argrid'); body.appendChild(G2);
  var Lf = el('div'), Rt = el('div'); Lf.style.cssText = Rt.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:0'; G2.appendChild(Lf); G2.appendChild(Rt);
  var gm = el('section', 'arcard'); gm.innerHTML = '<h2>Game mode</h2><div class="archips" data-k="play"></div><p class="arsmall" data-k="playd" style="margin:8px 0 0"></p><div data-k="dmwrap"><h2 style="margin-top:14px">Win by</h2><div class="archips" data-k="dmk"></div></div>'; Lf.appendChild(gm);
  var md = el('section', 'arcard'); md.innerHTML = '<h2>Your gun</h2><div class="archips" data-k="guns"></div><div class="arrow" style="margin-top:10px"><button type="button" class="arbtn" data-a="toshop">🛒 Get more guns and skins</button><span class="arsmall">You keep this one gun for the whole match.</span></div><p class="arsmall" style="margin:10px 0 0">Every kill asks a question: answer right for coins (more for streaks), full health and ammo, a grenade, and +30% damage for 15 seconds. 3 right in a row gives you a 📡 radar ping, 5 a 🛡 shield and 7 an ✈ air strike. The coins you earn from playing are multiplied by your question score, from ×0.5 to ×1.5. Get it wrong and you\'re ☢ irradiated: slower and half-blind for 15 seconds.</p>'; Lf.appendChild(md);
  var cs = el('section', 'arcard'); cs.innerHTML = '<h2>Questions from</h2><div class="archips" data-k="track"></div><div style="height:10px"></div><div class="archips" data-k="lv"></div><p class="arsmall" data-k="qinfo" style="margin:10px 0 0"></p><label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-k="only"> Only lessons I\'ve done</label><label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-k="gloss"> Remind me what symbols and abbreviations stand for, like ρ (reactivity) and PWR (pressurised water reactor)</label><label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-k="weak"> <span>🎯 Weak-topic practice: questions you\'ve got wrong come back more often <b data-k="weakn" style="color:#fca5a5"></b></span></label>'; Lf.appendChild(cs);
  var ms = el('section', 'arcard'); ms.innerHTML = '<h2>Map</h2><div class="armaps"></div>'; Lf.appendChild(ms);
  var dc = el('section', 'arcard'); dc.innerHTML = '<h2>📅 Daily challenges</h2><div class="ardaily"></div><p class="arsmall" style="margin:8px 0 0">Three new ones every day at midnight. Finish one during a match and its coins are added when the match ends.</p>'; Rt.appendChild(dc);
  var bs = el('section', 'arcard'); bs.innerHTML = '<h2>Bots</h2><p class="arsmall" data-k="botsnote" style="margin:0 0 6px">In Meltdown the bots come in waves: 3, then 4, 5, 6 and finally 7 bots, getting tougher every wave. The difficulty slider sets how tough they start.</p><div class="ardiff"><div class="ardiffh"><span>🎚️ Difficulty</span><b data-k="blvlv"></b></div><input type="range" min="0" max="10" step="1" data-k="blvl" aria-label="Bot difficulty" list="arlvlticks"><datalist id="arlvlticks">' + LVLN.map(function (n, i) { return '<option value="' + i + '"></option>'; }).join('') + '</datalist><div class="ardiffs"><span>Match me</span><span>Nightmare</span></div><p class="arsmall" data-k="blvld" style="margin:6px 0 0"></p></div><div class="arbots"></div><div class="arrow" data-k="botctl" style="margin-top:8px"><button type="button" class="arbtn" data-a="add">+ Add bot</button><span class="arsmall">Moving the slider sets every bot. You can still change one bot on its own below.</span></div>'; Rt.appendChild(bs);
  var gs = el('section', 'arcard'); gs.innerHTML = '<h2>Settings</h2><div class="archips" data-k="gfx"><button type="button" class="archip" data-gfx="high">High graphics</button><button type="button" class="archip" data-gfx="medium">Medium</button><button type="button" class="archip" data-gfx="low">Low (faster)</button></div><div class="archips" data-k="ctrl" style="margin-top:10px"><button type="button" class="archip" data-ctrl="auto">Controls: auto</button><button type="button" class="archip" data-ctrl="touch">📱 Touch (phone/tablet)</button><button type="button" class="archip" data-ctrl="mouse">🖱️ Mouse and keyboard</button></div><div class="archips" data-k="evs" style="margin-top:10px"><span class="arsmall" style="align-self:center">Events:</span><button type="button" class="archip" data-evs="off">Off</button><button type="button" class="archip" data-evs="some">🎉 Sometimes</button><button type="button" class="archip" data-evs="chaos">🤪 Chaos!</button><button type="button" class="archip" data-evs="nonstop">🌀 Non-stop</button></div><p class="arsmall" data-k="evsd" style="margin:6px 0 0"></p><div class="arsl"><span class="arsmall">🏃 Speed</span><input type="range" min="0.5" max="3" step="0.25" data-k="gspd" aria-label="How fast everyone runs"><b data-k="gspdv"></b></div><p class="arsmall" data-k="gspdd" style="margin:4px 0 0"></p><div class="archips" data-k="mblur" style="margin-top:10px"><span class="arsmall" style="align-self:center">Motion blur:</span><button type="button" class="archip" data-mb="0">Off</button><button type="button" class="archip" data-mb="1">Light</button><button type="button" class="archip" data-mb="2">Strong</button></div><p class="arsmall" style="margin:6px 0 0">Motion blur smears the picture when you turn quickly, sprint or go down a slide, like a real camera. Your gun stays sharp. Turn it off if the game feels slow.</p><div data-k="touchopt"></div><div class="arsl"><span class="arsmall">Mouse speed</span><input type="range" min="1" max="10" step="1" data-k="sens" aria-label="Mouse speed"><b data-k="sensv"></b></div><div class="arsl"><span class="arsmall">Field of view</span><input type="range" min="65" max="100" step="1" data-k="fov" aria-label="Field of view"><b data-k="fovv"></b></div><div class="arkeys" data-k="keys" style="margin-top:12px"><kbd>WASD</kbd><span>Move</span><kbd>Shift</kbd><span>Sprint (uses stamina, which refills)</span><kbd>Space</kbd><span>Jump (you can jump onto crates and barriers)</span><kbd>Mouse</kbd><span>Look. Left-click shoots, right-click aims</span><kbd>R</kbd><span>Reload</span><kbd>1–4</kbd><span>Answer questions</span><kbd>Tab</kbd><span>Scoreboard</span><kbd>Esc</kbd><span>Pause</span><kbd>`</kbd><span>Admin console</span></div>'; Rt.appendChild(gs);
  var go = el('div', 'arrow'); go.innerHTML = '<button type="button" class="arbtn go" data-a="go">▶ Start match</button><span class="arsmall" data-k="tip"></span>'; body.appendChild(go);
  function q(s) { return S.querySelector(s); }
  function paintSpd() { var v = c.gspd, inp = q('[data-k=gspd]'); inp.value = v; q('[data-k=gspdv]').textContent = Math.round(v * 100) + '%'; inp.style.accentColor = v > 1 ? 'hsl(' + Math.round(40 - (v - 1) * 20) + ',90%,55%)' : v < 1 ? '#38bdf8' : '#fb923c';
    q('[data-k=gspdd]').textContent = v === 1 ? 'How fast you and the bots run. 100% is normal.' : v < 1 ? 'Everyone runs in slow motion.' : 'Everyone runs ' + (v === 2 ? 'twice as fast' : v > 2 ? v + ' times as fast' : Math.round((v - 1) * 100) + '% faster') + '. To keep it fair, the bots miss more the faster it gets.'; }
  function paintLvl() { var l = c.botLvl, inp = q('[data-k=blvl]'); inp.value = l; inp.style.accentColor = lvlCol(l); var v = q('[data-k=blvlv]'); v.textContent = l ? l + ' · ' + LVLN[l] : 'Match me'; v.style.color = lvlCol(l); q('[data-k=blvld]').textContent = LVLD[l]; }
  function paint() {
    q('[data-k=guns]').innerHTML = c.owned.slice().reverse().map(function (k) { var g = G[k]; return '<button type="button" class="archip arlv" data-pg="' + k + '" aria-pressed="' + (k === c.primary) + '" style="border-left:4px solid ' + g.col + '">' + g.n + '<small>' + (g.pel ? g.pel + '×' + g.dmg : g.dmg) + ' dmg · ' + g.mag + ' mag · ' + g.rel.toFixed(1) + ' s reload</small></button>'; }).join('');
    q('[data-k=dmk]').innerHTML = [10, 15, 25].map(function (n) { return '<button type="button" class="archip" data-dmk="' + n + '" aria-pressed="' + (n === c.dmKills) + '">First to ' + n + ' kills</button>'; }).join('');
    var tr = tracks.filter(function (t) { return t.id === c.track; })[0] || tracks[0];
    q('[data-k=track]').innerHTML = tracks.map(function (t) { return '<button type="button" class="archip" data-tr="' + t.id + '" aria-pressed="' + (t.id === c.track) + '">' + t.ic + ' ' + esc(t.name) + '</button>'; }).join('');
    if (tr) {
      var lv = tr.levels.filter(function (l) { return l.lv === c.lv; })[0]; if (!lv || !lv.q) { var f = tr.levels.filter(function (l) { return l.q; })[0]; c.lv = f ? f.lv : 1; }
      q('[data-k=lv]').innerHTML = tr.levels.map(function (l) { return '<button type="button" class="archip arlv" data-lv="' + l.lv + '" aria-pressed="' + (l.lv === c.lv) + '"' + (l.q ? '' : ' disabled') + '>Level ' + l.lv + '<small>' + l.done + '/' + l.tot + ' lessons done</small></button>'; }).join('');
      var qs = qpool(c), all = API.questions(c.track, c.lv).length;
      q('[data-k=qinfo]').textContent = qs.length + ' question' + (qs.length === 1 ? '' : 's') + ' in the mix' + (c.onlyDone && qs.length < all ? ' (from the lessons you\'ve done)' : '') + (c.onlyDone && poolDoneLen(c) < 6 && all ? '. You haven\'t done enough lessons here yet, so it uses the whole level.' : '.');
    }
    q('[data-k=only]').checked = !!c.onlyDone; q('[data-k=gloss]').checked = c.gloss !== false;
    q('[data-k=weak]').checked = c.weakOn !== false; var wn = weakCount(c); q('[data-k=weakn]').textContent = wn ? '(' + wn + ' to fix)' : '';
    q('[data-k=play]').innerHTML = Object.keys(MODES).map(function (k) { return '<button type="button" class="archip" data-play="' + k + '" aria-pressed="' + (k === c.play) + '">' + MODES[k].ic + ' ' + MODES[k].n + '</button>'; }).join('');
    q('[data-k=playd]').textContent = MODES[c.play].d; q('[data-k=dmwrap]').style.display = c.play === 'dm' ? '' : 'none';
    var meltM = c.play === 'melt'; q('.arbots').style.display = q('[data-k=botctl]').style.display = meltM ? 'none' : ''; q('[data-k=botsnote]').style.display = meltM ? '' : 'none';
    q('.ardaily').innerHTML = dailyHTML(c);
    q('.armaps').innerHTML = Object.keys(MAPS).map(function (k) { return '<button type="button" class="armap" data-map="' + k + '" aria-pressed="' + (k === c.map) + '"><canvas></canvas><b>' + MAPS[k].n + '</b><span>' + MAPS[k].d + '</span></button>'; }).join('');
    [].forEach.call(q('.armaps').querySelectorAll('.armap'), function (b) { mapPreview(b.getAttribute('data-map'), b.querySelector('canvas')); });
    q('.arbots').innerHTML = c.bots.map(function (d, i) { return '<div class="arbot"><i style="background:' + BOTCOL[i % BOTCOL.length] + '"></i><b>' + BOTNAMES[i] + '</b><select data-bot="' + i + '" aria-label="' + BOTNAMES[i] + ' difficulty"><option value="auto"' + (d === 'auto' ? ' selected' : '') + '>Match me</option>' + Object.keys(DIFF).map(function (k) { return '<option value="' + k + '"' + (k === d ? ' selected' : '') + '>' + DIFF[k].n + '</option>'; }).join('') + '<option value="lvl"' + (d === 'lvl' ? ' selected' : '') + '>Slider: level ' + (c.botLvl || 5) + '</option></select><button type="button" data-rm="' + i + '" aria-label="Remove ' + BOTNAMES[i] + '"' + (c.bots.length <= 1 ? ' disabled' : '') + '>✕</button></div>'; }).join('');
    q('[data-a=add]').disabled = c.bots.length >= 7; paintLvl();
    [].forEach.call(q('[data-k=mblur]').querySelectorAll('[data-mb]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.mb === c.mblur)); });
    [].forEach.call(q('[data-k=gfx]').querySelectorAll('[data-gfx]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.gfx === c.gfx)); });
    [].forEach.call(q('[data-k=ctrl]').querySelectorAll('[data-ctrl]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.ctrl === c.ctrl)); });
    [].forEach.call(q('[data-k=evs]').querySelectorAll('[data-evs]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.evs === c.events)); });
    q('[data-k=evsd]').textContent = { off: 'No events: a normal match.', some: 'Every minute or so, something silly happens for 25 seconds, like moon gravity or big heads.', chaos: 'Events every 30 seconds or so.', nonstop: 'Events never stop: as soon as one ends, the next one starts. Each lasts 15 seconds.' }[c.events] || ''; paintSpd();
    var tm = touchMode(c);
    q('[data-k=touchopt]').innerHTML = tm ? '<label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-k="auto"' + (c.autoShoot ? ' checked' : '') + '> Auto-shoot when your crosshair is on a bot</label><div class="arrow" style="margin-top:10px"><span class="arsmall">🎯 Aim assist</span><div class="archips">' + [[0, 'Off'], [1, 'Normal'], [2, 'Strong']].map(function (x) { return '<button type="button" class="archip" data-assistt="' + x[0] + '" aria-pressed="' + (c.assistT === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div><p class="arsmall" style="margin:4px 0 0">' + ['Your aim moves exactly where your thumb goes.', 'Your aim slows down on a bot and gently pulls onto it while you move, look or shoot.', 'Your aim pulls hard onto the nearest bot in front of you and stays locked on as it moves.'][c.assistT] + '</p><div class="arsl"><span class="arsmall">Look speed</span><input type="range" min="1" max="10" step="1" data-k="tsens" aria-label="Touch look speed" value="' + c.tsens + '"><b data-k="tsensv">' + c.tsens + '</b></div>' : '<label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-k="autopc"' + (c.autoShootPC ? ' checked' : '') + '> Auto-shoot when your crosshair is on a bot (great on a trackpad). Press F in a match to switch it</label><label class="arsmall" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-k="assist"' + (c.aimAssist ? ' checked' : '') + '> Aim assist: your aim slows down when it\'s on a bot</label>';
    q('[data-k=sens]').closest('.arsl').style.display = tm ? 'none' : '';
    q('[data-k=keys]').innerHTML = tm ? '<kbd>Left thumb</kbd><span>Move (touch anywhere on the left). Push all the way up to sprint</span><kbd>Right thumb</kbd><span>Drag to look around</span><kbd>Red button</kbd><span>Shoot (hold and drag to aim while you shoot)</span><kbd>Blue ring</kbd><span>Aim down the sights</span><kbd>Arrow / circle</kbd><span>Jump / reload</span><kbd>💣 / ✨</kbd><span>Throw a grenade / a neutron flash that blinds bots</span><kbd>Top right</kbd><span>Scoreboard and pause. The game goes full screen and sideways</span>' : '<kbd>WASD</kbd><span>Move</span><kbd>Space</kbd><span>Jump (you can jump onto crates and barriers)</span><kbd>Mouse</kbd><span>Look. Left-click shoots, right-click aims</span><kbd>R</kbd><span>Reload</span><kbd>G</kbd><span>Throw a frag grenade</span><kbd>H</kbd><span>Throw a neutron flash (blinds bots)</span><kbd>F</kbd><span>Auto-shoot on/off</span><kbd>T</kbd><span>Calculator on number questions</span><kbd>1–4</kbd><span>Answer questions</span><kbd>Tab</kbd><span>Scoreboard</span><kbd>Esc</kbd><span>Pause</span>';
    q('[data-k=sens]').value = c.sens; q('[data-k=sensv]').textContent = c.sens; q('[data-k=fov]').value = c.fov; q('[data-k=fovv]').textContent = c.fov + '°';
    var cheap = SHOP.filter(function (k) { return c.owned.indexOf(k) < 0 && G[k].price <= c.coins && G[k].lvl <= L.lv; });
    q('[data-k=tip]').textContent = cheap.length ? 'You can afford the ' + G[cheap[cheap.length - 1]].n + '! Have a look in the gun shop.' : 'Coins: kills and wins × your question score (×0.5 to ×1.5), plus 15+ for every right answer.';
    q('[data-a=go]').disabled = !qpool(c).length; wr(c);
  }
  S.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.dataset.tab || b.dataset.a === 'x' || b.dataset.a === 'admin') return;
    if (b.dataset.a === 'go') { start(c); return; }
    if (b.dataset.a === 'toshop') { wr(c); setupTab = 'shop'; shopSel = null; setup(); return; }
    if (b.dataset.pg) c.primary = b.dataset.pg;
    if (b.dataset.a === 'add') { if (c.bots.length < 7) c.bots.push(c.bots[c.bots.length - 1] || 'auto'); }
    if (b.dataset.assistt != null) c.assistT = +b.dataset.assistt; if (b.dataset.mb != null) c.mblur = +b.dataset.mb; if (b.dataset.play) c.play = b.dataset.play; if (b.dataset.md) c.mode = b.dataset.md; if (b.dataset.tr) c.track = b.dataset.tr; if (b.dataset.lv) c.lv = +b.dataset.lv; if (b.dataset.map) c.map = b.dataset.map;
    if (b.dataset.rm != null && c.bots.length > 1) c.bots.splice(+b.dataset.rm, 1); if (b.dataset.all) c.bots = c.bots.map(function () { return b.dataset.all; });
    if (b.dataset.ld) c.ladder = b.dataset.ld; if (b.dataset.gfx) c.gfx = b.dataset.gfx; if (b.dataset.ctrl) c.ctrl = b.dataset.ctrl; if (b.dataset.evs) c.events = b.dataset.evs; if (b.dataset.dmk) c.dmKills = +b.dataset.dmk;
    paint();
  });
  S.addEventListener('change', function (e) { var t = e.target; if (t.dataset.bot != null) { c.bots[+t.dataset.bot] = t.value; paint(); } if (t.dataset.k === 'only') { c.onlyDone = t.checked; paint(); } if (t.dataset.k === 'auto') { c.autoShoot = t.checked; wr(c); } if (t.dataset.k === 'gloss') { c.gloss = t.checked; wr(c); } if (t.dataset.k === 'weak') { c.weakOn = t.checked; wr(c); paint(); } if (t.dataset.k === 'autopc') { c.autoShootPC = t.checked; wr(c); } if (t.dataset.k === 'assist') { c.aimAssist = t.checked; wr(c); } if (t.dataset.k === 'primary') { c.primary = t.value; paint(); } });
  S.addEventListener('input', function (e) { var k = e.target.dataset.k; if (k === 'sens') { c.sens = +e.target.value; q('[data-k=sensv]').textContent = c.sens; wr(c); } if (k === 'fov') { c.fov = +e.target.value; q('[data-k=fovv]').textContent = c.fov + '°'; wr(c); } if (k === 'tsens') { c.tsens = +e.target.value; q('[data-k=tsensv]').textContent = c.tsens; wr(c); }
    if (k === 'gspd') { c.gspd = +e.target.value; paintSpd(); wr(c); }
    if (k === 'blvl') { c.botLvl = +e.target.value; c.bots = c.bots.map(function () { return c.botLvl ? 'lvl' : 'auto'; }); paintLvl(); [].forEach.call(q('.arbots').querySelectorAll('select'), function (sel) { sel.value = c.botLvl ? 'lvl' : 'auto'; var o = sel.querySelector('option[value=lvl]'); if (o) o.textContent = 'Slider: level ' + (c.botLvl || 5); }); wr(c); } });
  paint(); try { q('[data-a=go]').focus({ preventScroll: true }); } catch (e) {}
}
/* ---------- the shop, with a spinning 3D preview ---------- */
var PV = null;
function stopPreview() { if (PV) { cancelAnimationFrame(PV.raf); try { disposeTree(PV.scene); if (PV.env) PV.env.dispose(); PV.r.dispose(); PV.r.forceContextLoss(); } catch (e) {} PV = null; } }
function shopUI(body, c) {
  if (!shopSel || !G[shopSel]) shopSel = c.primary || 'pistol'; if (!skinSel || !GSKIN[skinSel]) skinSel = c.skin || 'none';
  var L = lvlInfo(c.cxp), box = el('div', 'arshop'); body.appendChild(box);
  var left = el('div', 'arprev', '<canvas aria-label="3D preview of the gun"></canvas><div class="arpi"></div>'), right = el('div', 'arcard'); box.appendChild(left); box.appendChild(right);
  right.innerHTML = '<h2>Guns</h2><div class="argunlist"></div><p class="arsmall" style="margin:10px 0 0">Better guns unlock as your Clash level goes up (you\'re level ' + L.lv + '). Earn Clash XP and coins in every match: kills, right answers and wins. You take one gun into each match, so the better your gun, the better your chances.</p><h2 style="margin-top:18px">Skins</h2><p class="arsmall" style="margin:0 0 8px">Skins change how your gun looks in your hands, on every gun. Tap one to preview it on the gun on the left.</p><div class="arskins"></div>';
  previewInit(left.querySelector('canvas'));
  function skinRow() { var sk = GSKIN[skinSel], own = c.skins.indexOf(skinSel) >= 0, afford = c.coins >= sk.p; return '<div class="arrow" style="margin-top:12px;padding-top:12px;border-top:1px solid #1f2a3d"><span class="arsmall" style="min-width:0;flex:1 1 180px">Skin: <b style="color:#e8edf7">' + sk.n + '</b>. ' + sk.d + '</span>' + (own ? (c.skin === skinSel ? '<span class="archip" style="border-color:#22c55e">✓ Your skin</span>' : '<button type="button" class="arbtn" data-sk="use">Use this skin</button>') : '<button type="button" class="arbtn go" data-sk="buy"' + (afford ? '' : ' disabled') + ' style="font-size:15px;padding:10px 18px">Buy skin for 🪙 ' + fmt(sk.p) + '</button>' + (afford ? '' : '<span class="arsmall">You need ' + fmt(sk.p - c.coins) + ' more coins.</span>')) + '</div>'; }
  function paint() {
    var w = G[shopSel], own = c.owned.indexOf(shopSel) >= 0, locked = L.lv < w.lvl, afford = c.coins >= w.price;
    left.querySelector('.arpi').innerHTML = '<h3 style="color:' + w.col + '">' + w.n + '</h3><p>' + w.d + '</p>' + statRows(w) + '<div class="arrow" style="margin-top:12px">' + (own ? (c.primary === shopSel ? '<span class="archip" style="border-color:#22c55e">✓ Your match gun</span>' : '<button type="button" class="arbtn go" data-buy="eq">Use this gun</button>') : locked ? '<span class="archip" style="border-color:#ef4444">🔒 Unlocks at Clash level ' + w.lvl + '</span>' + (afford ? '' : '<span class="arsmall">and costs 🪙 ' + fmt(w.price) + '</span>') : '<button type="button" class="arbtn go" data-buy="buy"' + (afford ? '' : ' disabled') + '>Buy for 🪙 ' + fmt(w.price) + '</button>' + (afford ? '' : '<span class="arsmall">You need ' + fmt(w.price - c.coins) + ' more coins.</span>')) + '</div>';
    left.querySelector('.arpi').insertAdjacentHTML('beforeend', skinRow());
    right.querySelector('.arskins').innerHTML = GSKIN_ORDER.map(function (k) { var sk = GSKIN[k], o = c.skins.indexOf(k) >= 0; return '<button type="button" class="arskin" data-skn="' + k + '" aria-pressed="' + (k === skinSel) + '"><i class="' + (k === 'plasma' ? 'swp' : '') + '" style="background:' + SKSW[k] + '"></i><b>' + sk.n + '</b><small class="' + (o ? 'own' : '') + '">' + (c.skin === k ? '✓ In use' : o ? '✓ Owned' : '🪙 ' + fmt(sk.p)) + '</small></button>'; }).join('');
    right.querySelector('.argunlist').innerHTML = SHOP.map(function (k) { var g = G[k], o = c.owned.indexOf(k) >= 0, lk = L.lv < g.lvl; return '<button type="button" class="argun" data-g="' + k + '" aria-pressed="' + (k === shopSel) + '" style="--gc:' + g.col + '">' + (c.primary === k ? '<span class="eq">IN USE</span>' : '') + '<b>' + g.n + '</b><small class="' + (o ? 'own' : lk ? 'lock' : '') + '">' + (o ? '✓ Owned' : lk ? '🔒 Level ' + g.lvl + ' · 🪙 ' + fmt(g.price) : '🪙 ' + fmt(g.price)) + '</small><small>' + (g.pel ? g.pel + '×' + g.dmg : g.dmg) + ' dmg · ' + g.mag + ' mag · ' + g.rel.toFixed(1) + ' s reload</small></button>'; }).join('');
    previewGun(shopSel, skinSel);
  }
  box.addEventListener('click', function (e) {
    var g = e.target.closest('[data-g]'); if (g) { shopSel = g.dataset.g; paint(); return; }
    var sn = e.target.closest('[data-skn]'); if (sn) { skinSel = sn.dataset.skn; paint(); return; }
    var sb = e.target.closest('[data-sk]'); if (sb) { var sk = GSKIN[skinSel]; if (sb.dataset.sk === 'buy' && c.coins >= sk.p && c.skins.indexOf(skinSel) < 0) { audio(); c.coins -= sk.p; c.skins.push(skinSel); c.skin = skinSel; wr(c); snd('coin'); setup(); return; } if (sb.dataset.sk === 'use') { c.skin = skinSel; wr(c); paint(); } return; }
    var b = e.target.closest('[data-buy]'); if (!b) return; var w = G[shopSel];
    if (b.dataset.buy === 'buy' && c.coins >= w.price && L.lv >= w.lvl && c.owned.indexOf(shopSel) < 0) { audio(); c.coins -= w.price; c.owned.push(shopSel); c.owned = SHOP.filter(function (k) { return c.owned.indexOf(k) >= 0; }); c.primary = shopSel; wr(c); snd('coin'); setup(); return; }
    if (b.dataset.buy === 'eq') { c.primary = shopSel; wr(c); paint(); }
  });
  paint();
}
function makeEnv(r) {
  var s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  function lm(c, k, side) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: side || THREE.FrontSide }); }
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), lm('#2c3442', 1, THREE.BackSide)));
  var a = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.5), lm('#ffffff', 6)); a.position.set(0, 3.9, 0); a.rotation.x = Math.PI / 2; s.add(a);
  var b = new THREE.Mesh(new THREE.PlaneGeometry(3, 4), lm('#9ec5ff', 3)); b.position.set(-5.9, 1, -1); b.rotation.y = Math.PI / 2; s.add(b);
  var c = new THREE.Mesh(new THREE.PlaneGeometry(3, 4), lm('#ffd9a8', 3)); c.position.set(5.9, 1, 2); c.rotation.y = -Math.PI / 2; s.add(c);
  var f = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), lm('#5a4c3c', 1.2)); f.rotation.x = -Math.PI / 2; f.position.y = -3.9; s.add(f);
  var t = pm.fromScene(s, 0.04).texture; pm.dispose(); disposeTree(s); return t;
}
function previewInit(cv) {
  stopPreview(); if (!window.THREE) return; var r;
  try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50); cam.position.set(0, 0.32, 2.5); cam.lookAt(0, -0.06, 0);
  var env = makeEnv(r); sc.environment = env;
  sc.add(new THREE.HemisphereLight('#dfe8ff', '#202838', 0.8)); var dl = new THREE.DirectionalLight('#ffffff', 2); dl.position.set(2, 3, 2); sc.add(dl); var dl2 = new THREE.DirectionalLight('#7aa7ff', 1.4); dl2.position.set(-2, 1, -2); sc.add(dl2);
  var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.64, 0.05, 48), std({ color: '#141c2b', roughness: 0.4, metalness: 0.6 })); disc.position.y = -0.5; sc.add(disc);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.006, 6, 72), new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.55 })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.47; sc.add(ring);
  PV = { r: r, scene: sc, cam: cam, env: env, raf: 0, holder: null, ring: ring };
  function fr(t) { if (!PV || PV.r !== r) return; var w = cv.clientWidth, h = cv.clientHeight, pr = r.getPixelRatio(); if (w && (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr))) { r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); } if (PV.holder) { PV.holder.rotation.y = -Math.PI / 2 + Math.sin(t * 0.0006) * 0.75; PV.holder.rotation.x = Math.sin(t * 0.0004) * 0.06; PV.holder.position.y = Math.sin(t * 0.0015) * 0.03; } plasmaTick(PV.plasma, t / 1000); r.render(sc, cam); PV.raf = requestAnimationFrame(fr); }
  PV.raf = requestAnimationFrame(fr);
}
function previewGun(key, skin) {
  if (!PV) return; if (PV.holder) { PV.scene.remove(PV.holder); disposeTree(PV.holder); }
  var gun = buildGun(key, skin), bb = new THREE.Box3().setFromObject(gun.g), ctr = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), holder = new THREE.Group();
  gun.g.position.sub(ctr); holder.add(gun.g); holder.scale.setScalar(1.55 / Math.max(sz.x, sz.y, sz.z)); PV.scene.add(holder); PV.holder = holder; PV.plasma = gun.plasma; PV.ring.material.color.set(G[key].col);
}

/* ============================================================ 3D helpers ============================================================ */
var TXC = null, ANISO = 4;
function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function speck(g, w, h, n, a) { for (var i = 0; i < n; i++) { g.fillStyle = (Math.random() < 0.5 ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (Math.random() * a).toFixed(3) + ')'; var s = 1 + Math.random() * 2.5; g.fillRect(Math.random() * w, Math.random() * h, s, s); } }
function canvases() {
  if (TXC) return TXC; TXC = {}; var c, g, i, gr, rg;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#9aa1aa'; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 5000, 0.07); gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(30,34,40,.5)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 252); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); g.fillStyle = 'rgba(25,28,34,.55)'; [[16, 16], [240, 16], [16, 112], [240, 112], [16, 144], [240, 144], [16, 240], [240, 240]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 4, 0, 6.3); g.fill(); }); TXC.concrete = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#1d2026'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f5c518'; for (i = -256; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 0); g.lineTo(i + 32 - 256, 256); g.lineTo(i - 256, 256); g.fill(); } speck(g, 256, 256, 3000, 0.12); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 242, 256, 14); TXC.hazard = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#66707d'; g.fillRect(0, 0, 256, 256); for (i = 0; i < 256; i += 2) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.06) + ')'; g.fillRect(0, i, 256, 1); } g.strokeStyle = 'rgba(20,24,30,.6)'; g.lineWidth = 3; g.strokeRect(6, 6, 244, 244); g.strokeRect(6, 6, 244, 120); g.fillStyle = '#c0392b'; g.fillRect(180, 150, 50, 22); g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.fillText('HOT', 189, 166); TXC.metal = c;
  c = cv(128, 128); g = c.getContext('2d'); g.fillStyle = '#2a333c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#0b0f13'; for (var y = 4; y < 128; y += 16) for (var x = 4; x < 128; x += 16) g.fillRect(x, y, 10, 10); g.strokeStyle = 'rgba(120,140,160,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126); speck(g, 128, 128, 800, 0.1); TXC.grate = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#868b90'; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 7000, 0.06); g.strokeStyle = 'rgba(40,40,40,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, 254, 254); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); TXC.floorc = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#5a8a3a'; g.fillRect(0, 0, 256, 256); for (i = 0; i < 9000; i++) { g.fillStyle = 'hsla(' + (85 + Math.random() * 30) + ',' + (35 + Math.random() * 25) + '%,' + (26 + Math.random() * 22) + '%,.8)'; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 3 + Math.random() * 3); } TXC.grass = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#a8763f'; g.fillRect(0, 0, 256, 256); for (i = 0; i < 256; i += 32) { g.fillStyle = i % 64 ? '#956434' : '#b07f45'; g.fillRect(0, i, 256, 30); for (var k = 0; k < 40; k++) { g.fillStyle = 'rgba(60,35,15,.25)'; g.fillRect(Math.random() * 256, i + Math.random() * 30, 30 + Math.random() * 60, 1); } } g.strokeStyle = '#5c3b1c'; g.lineWidth = 16; g.strokeRect(8, 8, 240, 240); g.beginPath(); g.moveTo(16, 16); g.lineTo(240, 240); g.stroke(); TXC.crate = c;
  c = cv(256, 128); g = c.getContext('2d'); g.fillStyle = '#e8b81c'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#c49612'; g.fillRect(0, 18, 256, 6); g.fillRect(0, 104, 256, 6); speck(g, 256, 128, 1500, 0.1); [64, 192].forEach(function (cx) { g.fillStyle = '#111'; g.beginPath(); g.arc(cx, 64, 7, 0, 6.3); g.fill(); for (var a = 0; a < 3; a++) { g.beginPath(); g.moveTo(cx, 64); g.arc(cx, 64, 30, a * 2.094 - 0.52 - 1.57, a * 2.094 + 0.52 - 1.57); g.fill(); } g.fillStyle = '#e8b81c'; g.beginPath(); g.arc(cx, 64, 11, 0, 6.3); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(cx, 64, 6, 0, 6.3); g.fill(); }); TXC.drum = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#a69c8e'; g.fillRect(0, 0, 256, 256); for (var yy = 0; yy < 256; yy += 32) { var off = (yy / 32) % 2 ? 32 : 0; for (var xx = -64; xx < 256; xx += 64) { g.fillStyle = 'hsl(30,' + (10 + Math.random() * 10) + '%,' + (52 + Math.random() * 12) + '%)'; g.fillRect(xx + off + 2, yy + 2, 60, 28); } } speck(g, 256, 256, 3000, 0.08); TXC.brick = c;
  c = cv(256, 256); g = c.getContext('2d'); g.fillStyle = '#3f6b57'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#355b4a'; for (i = 20; i < 256; i += 40) g.fillRect(0, i, 256, 18); g.fillStyle = '#1b2a24'; for (i = 0; i < 6; i++) g.fillRect(150, 30 + i * 12, 80, 5); g.fillStyle = '#f5c518'; g.fillRect(0, 236, 256, 20); g.fillStyle = '#111'; for (i = 0; i < 256; i += 24) g.fillRect(i, 236, 12, 20); speck(g, 256, 256, 2500, 0.08); TXC.machine = c;
  c = cv(128, 256); g = c.getContext('2d'); gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#b9f6ff'); gr.addColorStop(0.5, '#2fd2f2'); gr.addColorStop(1, '#0a5873'); g.fillStyle = gr; g.fillRect(0, 0, 128, 256); g.strokeStyle = 'rgba(4,30,44,.85)'; g.lineWidth = 6; for (i = 0; i < 128; i += 32) g.strokeRect(i + 3, 3, 26, 250); TXC.glow = c;
  c = cv(256, 512); g = c.getContext('2d'); g.fillStyle = '#d2cfc8'; g.fillRect(0, 0, 256, 512); for (i = 0; i < 400; i++) { g.fillStyle = 'rgba(80,75,70,' + (Math.random() * 0.12) + ')'; g.fillRect(Math.random() * 256, Math.random() * 512, 2, 20 + Math.random() * 120); } for (i = 0; i < 512; i += 64) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, i, 256, 2); } g.fillStyle = 'rgba(190,40,40,.85)'; g.fillRect(0, 470, 256, 10); g.fillRect(0, 488, 256, 10); TXC.tower = c;
  c = cv(64, 64); g = c.getContext('2d'); rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(10,10,10,.95)'); rg.addColorStop(0.45, 'rgba(20,20,20,.8)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); TXC.hole = c;
  c = cv(128, 128); g = c.getContext('2d'); rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,230,160,.9)'); rg.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 6; for (i = 0; i < 6; i++) { var an = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(an) * 62, 64 + Math.sin(an) * 62); g.stroke(); } TXC.flash = c;
  c = cv(128, 128); g = c.getContext('2d'); rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.4, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); TXC.glowdot = c;
  c = cv(128, 128); g = c.getContext('2d'); for (i = 0; i < 18; i++) { rg = g.createRadialGradient(30 + Math.random() * 68, 30 + Math.random() * 68, 0, 64, 64, 30 + Math.random() * 30); rg.addColorStop(0, 'rgba(235,235,235,.22)'); rg.addColorStop(1, 'rgba(235,235,235,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); } TXC.smoke = c;
  TXC.faces = [];
  for (var f = 0; f < 6; f++) {
    c = cv(128, 128); g = c.getContext('2d'); g.fillStyle = '#111'; g.strokeStyle = '#111'; g.lineCap = 'round';
    if (f === 3) { g.fillStyle = '#0b0b0b'; g.fillRect(24, 40, 80, 22); g.fillStyle = '#4b5563'; g.fillRect(28, 44, 30, 12); g.fillRect(70, 44, 30, 12); } else { var ey = f === 4 ? 46 : 48; g.beginPath(); g.ellipse(44, ey, 7, f === 2 ? 4 : 11, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(84, ey, 7, f === 2 ? 4 : 11, 0, 0, 6.3); g.fill(); if (f === 4) { g.lineWidth = 5; g.beginPath(); g.moveTo(34, 30); g.lineTo(52, 36); g.moveTo(94, 30); g.lineTo(76, 36); g.stroke(); } }
    g.lineWidth = 6; g.beginPath(); if (f === 1) { g.moveTo(46, 84); g.quadraticCurveTo(70, 92, 88, 76); } else if (f === 4) { g.moveTo(48, 88); g.lineTo(82, 86); } else if (f === 5) { g.arc(64, 82, 10, 0, 6.3); } else { g.arc(64, 70, 24, 0.35, Math.PI - 0.35); } g.stroke();
    TXC.faces.push(c);
  }
  return TXC;
}
function extraCanvas(name) {
  var c = cv(128, 128), g = c.getContext('2d'), i, x, y;
  if (name === 'camo') { g.fillStyle = '#5b6b3a'; g.fillRect(0, 0, 128, 128); var cc = ['#3d4a26', '#7a6a45', '#2a2f1d', '#6f7d48']; for (i = 0; i < 50; i++) { g.fillStyle = cc[i % 4]; g.beginPath(); g.ellipse(Math.random() * 128, Math.random() * 128, 6 + Math.random() * 14, 4 + Math.random() * 8, Math.random() * 3, 0, 6.3); g.fill(); } }
  else if (name === 'carbon') { for (y = 0; y < 128; y += 8) for (x = 0; x < 128; x += 8) { var o = ((x + y) / 8) % 2; g.fillStyle = o ? '#2a2e35' : '#0c0d10'; g.fillRect(x, y, 8, 8); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, y + (o ? 1 : 5), 8, 2); } }
  else if (name === 'arctic') { g.fillStyle = '#eef4f8'; g.fillRect(0, 0, 128, 128); for (i = 0; i < 28; i++) { g.fillStyle = i % 3 ? 'rgba(148,180,206,.6)' : 'rgba(56,120,170,.5)'; var ax = Math.random() * 128, ay = Math.random() * 128; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 12 + Math.random() * 26, ay + Math.random() * 8 - 4); g.lineTo(ax + 6, ay + 6 + Math.random() * 6); g.closePath(); g.fill(); } }
  else if (name === 'ripple') { g.fillStyle = '#8ec5e6'; g.fillRect(0, 0, 128, 128); for (i = 0; i < 70; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.06 + Math.random() * 0.14) + ')'; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.ellipse(Math.random() * 128, Math.random() * 128, 8 + Math.random() * 20, 2 + Math.random() * 5, 0, 0, 6.3); g.stroke(); } }
  else if (name === 'racks') { g.fillStyle = '#081620'; g.fillRect(0, 0, 128, 128); for (y = 0; y < 4; y++) for (x = 0; x < 4; x++) { var gx = 5 + x * 31, gy = 5 + y * 31; g.fillStyle = '#16384b'; g.fillRect(gx, gy, 26, 26); var rg = g.createRadialGradient(gx + 13, gy + 13, 1, gx + 13, gy + 13, 13); rg.addColorStop(0, '#e0fbff'); rg.addColorStop(0.45, '#38d9f5'); rg.addColorStop(1, 'rgba(20,90,140,.15)'); g.fillStyle = rg; g.fillRect(gx + 3, gy + 3, 20, 20); } }
  else if (name === 'tiles') { g.fillStyle = '#aab6bf'; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 1400, 0.05); g.fillStyle = '#7f8b94'; for (i = 0; i <= 128; i += 32) { g.fillRect(i - 1, 0, 2, 128); g.fillRect(0, i - 1, 128, 2); } }
  else if (name === 'paving') { g.fillStyle = '#c9bea6'; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 1400, 0.06); g.fillStyle = '#a3967c'; for (y = 0; y < 128; y += 32) { g.fillRect(0, y, 128, 2); for (x = (y / 32) % 2 ? 32 : 0; x < 160; x += 64) g.fillRect(x - 1, y, 2, 32); } }
  else if (name === 'asphalt') { g.fillStyle = '#3c3f45'; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 3200, 0.12); }
  else if (name === 'deck') { g.fillStyle = '#8f959c'; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 1500, 0.07); g.fillStyle = 'rgba(40,44,50,.32)'; for (y = 8; y < 128; y += 16) for (x = 8; x < 128; x += 16) g.fillRect(x - 1, y - 1, 3, 3); g.strokeStyle = 'rgba(30,34,40,.45)'; g.lineWidth = 2; g.strokeRect(1, 1, 126, 126); }
  else if (name === 'tread') { g.fillStyle = '#98a0a8'; g.fillRect(0, 0, 128, 128); speck(g, 128, 128, 900, 0.08); for (y = 0; y < 128; y += 16) for (x = 0; x < 128; x += 16) { g.save(); g.translate(x + 8, y + 8); g.rotate(((x + y) / 16) % 2 ? 0.78 : -0.78); g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(-5, -1.6, 10, 3.2); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-5, 1.6, 10, 1); g.restore(); } g.fillStyle = '#f5c518'; g.fillRect(0, 0, 6, 128); g.fillRect(122, 0, 6, 128); }
  else if (name === 'shelf') { c = cv(128, 256); g = c.getContext('2d'); g.fillStyle = '#1b222b'; g.fillRect(0, 0, 128, 256); var bc = ['#a16207', '#b45309', '#78716c', '#1d4ed8', '#15803d', '#ca8a04']; for (y = 0; y < 256; y += 64) { for (x = 10; x < 118;) { var bw = 14 + Math.random() * 26, bh = 22 + Math.random() * 32; if (x + bw > 118) break; g.fillStyle = bc[Math.floor(Math.random() * bc.length)]; g.fillRect(x, y + 58 - bh, bw, bh); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y + 58 - bh, bw, 3); x += bw + 3; } g.fillStyle = '#f97316'; g.fillRect(0, y + 58, 128, 6); } g.fillStyle = '#2563eb'; g.fillRect(0, 0, 10, 256); g.fillRect(118, 0, 10, 256); }
  else if (name === 'beam') { c = cv(16, 128); g = c.getContext('2d'); var gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 16, 128); }
  TXC[name] = c; return c;
}
var TEXCACHE = {};
function T(name, rx, ry) { var k = name + ':' + (rx || 1) + ':' + (ry || 1); if (TEXCACHE[k]) return TEXCACHE[k]; var t = new THREE.CanvasTexture(canvases()[name] || extraCanvas(name)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = ANISO; TEXCACHE[k] = t; return t; }
function TF(i) { var k = 'face' + i; if (TEXCACHE[k]) return TEXCACHE[k]; var t = new THREE.CanvasTexture(canvases().faces[i]); t.colorSpace = THREE.SRGBColorSpace; TEXCACHE[k] = t; return t; }
function std(o) { return new THREE.MeshStandardMaterial(o); }
var MC = {};
function mat(o) { var k = Object.keys(o).sort().map(function (key) { var v = o[key]; return key + '=' + (v && v.isTexture ? v.uuid : v && v.isColor ? v.getHexString() : String(v)); }).join('|'); return MC[k] || (MC[k] = std(o)); }
function mergeGeos(list) {
  var np = 0, ni = 0; list.forEach(function (g) { np += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  var hasC = list.every(function (g) { return g.attributes.color; }), col = hasC ? new Float32Array(np * 3) : null;
  var pos = new Float32Array(np * 3), nor = new Float32Array(np * 3), uv = new Float32Array(np * 2), idx = np > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), po = 0, io = 0;
  list.forEach(function (g) { var c = g.attributes.position.count, i; pos.set(g.attributes.position.array, po * 3); if (g.attributes.normal) nor.set(g.attributes.normal.array, po * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, po * 2); if (hasC) col.set(g.attributes.color.array, po * 3); if (g.index) { var a = g.index.array; for (i = 0; i < a.length; i++) idx[io++] = a[i] + po; } else for (i = 0; i < c; i++) idx[io++] = po + i; po += c; });
  var m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (hasC) m.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.setIndex(new THREE.BufferAttribute(idx, 1)); m.computeBoundingSphere(); return m;
}
function colGeo(geo, c) { c = c && c.isColor ? c : new THREE.Color(c); var n = geo.attributes.position.count, a = new Float32Array(n * 3); for (var i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; }
function canMerge(n) { return n.isMesh && !n.isInstancedMesh && !Array.isArray(n.material) && !n.material.transparent && !n.material.isShaderMaterial && n.material.visible !== false && !n.userData.keep; }
/* fewer draw calls: meshes inside a group that share a material become one mesh */
function mergeGroup(g) {
  var by = {};
  g.children.slice().forEach(function (n) { if (!canMerge(n)) return; n.updateMatrix(); var k = n.material.uuid + (n.castShadow ? 's' : ''); (by[k] = by[k] || { m: n.material, cs: n.castShadow, list: [] }).list.push(n); });
  Object.keys(by).forEach(function (k) { var gp = by[k]; if (gp.list.length < 2) return; var geos = gp.list.map(function (n) { var c = n.geometry.clone(); c.applyMatrix4(n.matrix); n.geometry.dispose(); g.remove(n); return c; }); var mm = new THREE.Mesh(mergeGeos(geos), gp.m); mm.castShadow = gp.cs; geos.forEach(function (c) { c.dispose(); }); g.add(mm); });
  return g;
}
/* the whole static world: merge every mesh by material. Originals are kept (detached) so bullets can still hit them precisely. */
function mergeStatic(sc) {
  sc.updateMatrixWorld(true); var by = {};
  sc.traverse(function (n) { if (!canMerge(n)) return; var k = n.material.uuid + (n.castShadow ? 's' : '') + (n.receiveShadow ? 'r' : ''); (by[k] = by[k] || { m: n.material, cs: n.castShadow, rs: n.receiveShadow, list: [] }).list.push(n); });
  st.detached = [];
  Object.keys(by).forEach(function (k) { var gp = by[k]; if (gp.list.length < 2) return; var geos = gp.list.map(function (n) { var c = n.geometry.clone(); c.applyMatrix4(n.matrixWorld); n.parent.remove(n); st.detached.push(n); return c; }); var mm = new THREE.Mesh(mergeGeos(geos), gp.m); mm.castShadow = gp.cs; mm.receiveShadow = gp.rs; geos.forEach(function (c) { c.dispose(); }); sc.add(mm); });
}
function disposeTree(o) { if (!o) return; o.traverse(function (n) { if (n.geometry) n.geometry.dispose(); if (n.material) { (Array.isArray(n.material) ? n.material : [n.material]).forEach(function (m) { m.dispose(); }); } }); }
function clearTexCache() { Object.keys(TEXCACHE).forEach(function (k) { try { TEXCACHE[k].dispose(); } catch (e) {} }); TEXCACHE = {}; }
function box(w, h, d, mat, x, y, z, parent, rx, ry, rz) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); if (parent) parent.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, parent, rx, ry, rz, seg) { var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), mat); m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); if (parent) parent.add(m); return m; }

/* ---------- gun models (forward is -Z, origin on the barrel line) ---------- */
function buildGun(key, skin) {
  var w = G[key], g = new THREE.Group(), accent = new THREE.Color(w.col);
  var dark = std({ color: '#2a2f38', roughness: 0.38, metalness: 0.75 }), mid = std({ color: '#454e5e', roughness: 0.45, metalness: 0.55 }), grip = std({ color: '#1b1e24', roughness: 0.85 }), wood = std({ color: '#8a5528', roughness: 0.6 }), acc = std({ color: accent, roughness: 0.32, metalness: 0.35, emissive: accent, emissiveIntensity: 0.22 }), gold = std({ color: '#f5c542', roughness: 0.22, metalness: 1, emissive: '#b8860b', emissiveIntensity: 0.5 });
  var sk = skin && skin !== 'none' && key !== 'rod' ? skinMats(skin) : null; if (sk) { dark = sk.dark; mid = sk.mid; }
  var tip = new THREE.Object3D(), spin = null, sight = 0.1, fg = -0.3, P = Math.PI / 2;
  switch (w.kind) {
    case 'pistol': box(0.07, 0.07, 0.27, dark, 0, 0.06, -0.07, g); box(0.064, 0.05, 0.22, mid, 0, 0.015, -0.05, g); box(0.058, 0.16, 0.08, grip, 0, -0.07, 0.04, g, 0.25); box(0.073, 0.012, 0.2, acc, 0, 0.098, -0.07, g); cyl(0.012, 0.012, 0.04, dark, 0, 0.06, -0.22, g, P); box(0.012, 0.02, 0.012, dark, 0, 0.105, -0.19, g); tip.position.set(0, 0.06, -0.25); sight = 0.1; fg = 0; break;
    case 'smg': box(0.08, 0.1, 0.36, mid, 0, 0.04, -0.12, g); box(0.05, 0.022, 0.3, dark, 0, 0.1, -0.12, g); box(0.05, 0.17, 0.06, dark, 0, -0.08, -0.13, g, -0.15); box(0.058, 0.14, 0.07, grip, 0, -0.05, 0.05, g, 0.3); cyl(0.02, 0.02, 0.16, dark, 0, 0.04, -0.38, g, P); box(0.082, 0.014, 0.28, acc, 0, 0.062, -0.13, g); box(0.05, 0.06, 0.18, dark, 0, 0.03, 0.14, g); tip.position.set(0, 0.04, -0.47); sight = 0.115; fg = -0.24; break;
    case 'shotgun': cyl(0.023, 0.023, 0.82, dark, 0, 0.065, -0.4, g, P); cyl(0.02, 0.02, 0.6, dark, 0, 0.02, -0.33, g, P); box(0.075, 0.075, 0.22, wood, 0, 0.025, -0.42, g); box(0.08, 0.1, 0.22, mid, 0, 0.055, 0, g); box(0.06, 0.11, 0.32, wood, 0, 0.0, 0.25, g, 0.1); box(0.055, 0.13, 0.06, grip, 0, -0.04, 0.08, g, 0.3); box(0.082, 0.014, 0.2, acc, 0, 0.11, 0, g); tip.position.set(0, 0.065, -0.82); sight = 0.1; fg = -0.42; break;
    case 'rifle': case 'burst': box(0.08, 0.12, 0.42, mid, 0, 0.05, -0.08, g); box(0.075, 0.09, 0.3, w.kind === 'burst' ? acc : dark, 0, 0.05, -0.43, g); cyl(0.014, 0.014, 0.2, dark, 0, 0.05, -0.68, g, P); box(0.055, 0.19, 0.08, dark, 0, -0.08, -0.08, g, 0.28); box(0.06, 0.11, 0.26, dark, 0, 0.03, 0.22, g); box(0.055, 0.13, 0.065, grip, 0, -0.045, 0.06, g, 0.3); box(0.035, 0.05, 0.09, dark, 0, 0.135, -0.05, g); box(0.04, 0.03, 0.03, acc, 0, 0.15, -0.1, g); box(0.082, 0.014, 0.36, acc, 0, 0.095, -0.12, g); if (w.kind === 'burst') box(0.03, 0.06, 0.24, mid, 0, 0.16, -0.14, g); tip.position.set(0, 0.05, -0.79); sight = w.kind === 'burst' ? 0.19 : 0.155; fg = -0.42; break;
    case 'revolver': box(0.06, 0.085, 0.18, mid, 0, 0.05, -0.04, g); cyl(0.048, 0.048, 0.085, dark, 0, 0.05, -0.04, g, P, 0, 0, 10); box(0.036, 0.042, 0.28, mid, 0, 0.074, -0.24, g); box(0.055, 0.15, 0.07, wood, 0, -0.05, 0.07, g, 0.35); box(0.038, 0.012, 0.26, gold, 0, 0.1, -0.24, g); tip.position.set(0, 0.074, -0.39); sight = 0.11; fg = 0; break;
    case 'lmg': box(0.11, 0.13, 0.5, mid, 0, 0.05, -0.08, g); box(0.09, 0.1, 0.34, dark, 0, 0.05, -0.48, g); cyl(0.02, 0.02, 0.3, dark, 0, 0.05, -0.78, g, P); box(0.14, 0.13, 0.14, acc, 0.06, -0.06, -0.05, g); box(0.06, 0.12, 0.3, dark, 0, 0.02, 0.28, g); box(0.055, 0.13, 0.065, grip, 0, -0.05, 0.1, g, 0.3); box(0.06, 0.03, 0.2, dark, 0, 0.13, -0.1, g); cyl(0.01, 0.01, 0.18, dark, 0.04, -0.06, -0.58, g, 0.4); cyl(0.01, 0.01, 0.18, dark, -0.04, -0.06, -0.58, g, 0.4); tip.position.set(0, 0.05, -0.94); sight = 0.15; fg = -0.45; break;
    case 'sniper': box(0.07, 0.1, 0.42, mid, 0, 0.05, -0.05, g); cyl(0.016, 0.021, 0.78, dark, 0, 0.06, -0.62, g, P); cyl(0.028, 0.028, 0.07, dark, 0, 0.06, -1.03, g, P); cyl(0.036, 0.036, 0.34, dark, 0, 0.155, -0.08, g, P); cyl(0.03, 0.03, 0.01, std({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1, roughness: 0.1 }), 0, 0.155, -0.255, g, P); box(0.065, 0.13, 0.36, acc, 0, 0.02, 0.27, g); box(0.055, 0.12, 0.06, grip, 0, -0.05, 0.08, g, 0.3); tip.position.set(0, 0.06, -1.07); sight = 0.155; fg = -0.4; break;
    case 'mini': box(0.15, 0.17, 0.34, mid, 0, 0.02, 0.02, g); spin = new THREE.Group(); spin.position.set(0, 0.02, -0.42); for (var i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; cyl(0.016, 0.016, 0.62, dark, Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0, spin, P); } cyl(0.075, 0.075, 0.04, mid, 0, 0, -0.2, spin, P); cyl(0.075, 0.075, 0.04, mid, 0, 0, 0.12, spin, P); g.add(spin); box(0.12, 0.14, 0.16, acc, 0.12, -0.03, 0.04, g); box(0.04, 0.04, 0.2, dark, 0, 0.13, 0.0, g); tip.position.set(0, 0.02, -0.75); sight = 0.17; fg = -0.25; break;
    case 'rocket': var olive = std({ color: '#5d6b3d', roughness: 0.65, metalness: 0.2 }); cyl(0.1, 0.1, 1.0, olive, 0, 0.08, -0.15, g, P, 0, 0, 20); cyl(0.13, 0.1, 0.12, dark, 0, 0.08, 0.4, g, P, 0, 0, 20); cyl(0.11, 0.11, 0.05, acc, 0, 0.08, -0.62, g, P, 0, 0, 20); box(0.04, 0.08, 0.12, dark, 0.11, 0.18, -0.08, g); box(0.05, 0.14, 0.07, grip, 0, -0.07, 0.08, g, 0.2); box(0.05, 0.12, 0.07, grip, 0, -0.06, -0.3, g, 0.1); cyl(0.0, 0.07, 0.16, std({ color: '#b91c1c', roughness: 0.5 }), 0, 0.08, -0.72, g, -P, 0, 0, 16); tip.position.set(0, 0.08, -0.7); sight = 0.21; fg = -0.3; break;
    case 'rail': box(0.09, 0.12, 0.5, mid, 0, 0.05, -0.08, g); box(0.025, 0.08, 0.7, dark, 0.035, 0.06, -0.6, g); box(0.025, 0.08, 0.7, dark, -0.035, 0.06, -0.6, g); box(0.02, 0.03, 0.66, std({ color: '#a5f3fc', emissive: '#22d3ee', emissiveIntensity: 2.2, roughness: 0.2 }), 0, 0.06, -0.6, g); for (var r2 = 0; r2 < 4; r2++) cyl(0.07, 0.07, 0.03, acc, 0, 0.06, -0.35 - r2 * 0.14, g, P); box(0.06, 0.12, 0.3, dark, 0, 0.03, 0.27, g); box(0.055, 0.12, 0.06, grip, 0, -0.05, 0.08, g, 0.3); cyl(0.034, 0.034, 0.26, dark, 0, 0.17, -0.06, g, P); tip.position.set(0, 0.06, -0.96); sight = 0.17; fg = -0.4; break;
    case 'laser': box(0.1, 0.12, 0.4, mid, 0, 0.05, -0.05, g); cyl(0.05, 0.05, 0.22, std({ color: '#c026d3', transparent: true, opacity: 0.55, emissive: '#a21caf', emissiveIntensity: 1 }), 0, 0.06, -0.3, g, P); cyl(0.025, 0.025, 0.22, std({ color: '#f5d0fe', emissive: '#e879f9', emissiveIntensity: 2.4, roughness: 0.2 }), 0, 0.06, -0.3, g, P); cyl(0.035, 0.05, 0.22, dark, 0, 0.06, -0.52, g, P); cyl(0.06, 0.06, 0.02, acc, 0, 0.06, -0.63, g, P); box(0.06, 0.12, 0.26, dark, 0, 0.03, 0.24, g); box(0.055, 0.12, 0.06, grip, 0, -0.05, 0.08, g, 0.3); box(0.08, 0.014, 0.3, acc, 0, 0.115, -0.05, g); tip.position.set(0, 0.06, -0.66); sight = 0.14; fg = -0.32; break;
    case 'rod': cyl(0.045, 0.045, 1.15, gold, 0, 0.46, 0, g, 0, 0, 0, 20); cyl(0.06, 0.06, 0.26, grip, 0, -0.18, 0, g); for (var b2 = 0; b2 < 4; b2++) cyl(0.052, 0.052, 0.02, dark, 0, 0.1 + b2 * 0.25, 0, g); cyl(0.07, 0.045, 0.08, gold, 0, 1.06, 0, g); tip.position.set(0, 1.05, 0); sight = 0.2; fg = 0; break;
  }
  if (spin) mergeGroup(spin); mergeGroup(g); g.add(tip);
  return { g: g, tip: tip, spin: spin, sight: sight, fg: fg, key: key, plasma: sk ? sk.plasma || null : null };
}

/* ---------- blocky characters: one vertex-coloured material each, merged per moving part (few draw calls) ---------- */
function makeChar(o) {
  var cm = std({ vertexColors: true, roughness: 0.7, metalness: 0.05 }), rootG = new THREE.Group(), body = new THREE.Group(); rootG.add(body);
  function M(geo, col, x, y, z, parent, rx, ry, rz) { var m = new THREE.Mesh(colGeo(geo, col), cm); m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; parent.add(m); return m; }
  function B(w, h, d, col, x, y, z, parent, rx, ry, rz) { return M(new THREE.BoxGeometry(w, h, d), col, x, y, z, parent, rx, ry, rz); }
  function C(rt, rb, h, col, x, y, z, parent, rx, ry, rz, seg) { return M(new THREE.CylinderGeometry(rt, rb, h, seg || 16), col, x, y, z, parent, rx, ry, rz); }
  function limb(px, py, w, h, col, hand) { var p = new THREE.Group(); p.position.set(px, py, 0); B(w, h, w, col, 0, -h / 2 + 0.02, 0, p); if (hand) B(0.36, 0.2, 0.36, o.skin, 0, -0.74, 0, p); body.add(p); return p; }
  var legL = limb(-0.2, 0.84, 0.38, 0.84, o.pants), legR = limb(0.2, 0.84, 0.38, 0.84, o.pants);
  B(0.4, 0.06, 0.42, '#111827', -0.2, 0.06, -0.02, legL); B(0.4, 0.06, 0.42, '#111827', 0.2, 0.06, -0.02, legR);
  var trunk = new THREE.Group(); body.add(trunk);
  B(0.8, 0.84, 0.42, o.shirt, 0, 1.26, 0, trunk); B(0.82, 0.08, 0.44, '#111827', 0, 0.88, 0, trunk); B(0.16, 0.16, 0.02, '#facc15', -0.2, 1.42, -0.22, trunk); B(0.3, 0.05, 0.02, '#e5e7eb', 0.18, 1.5, -0.22, trunk);
  var armL = limb(-0.6, 1.64, 0.38, 0.82, o.shirt, 1), armR = limb(0.6, 1.64, 0.38, 0.82, o.shirt, 1); armL.rotation.order = 'YXZ'; armR.rotation.order = 'YXZ';
  var head = new THREE.Group(); head.position.set(0, 1.93, 0); body.add(head);
  C(0.27, 0.27, 0.46, o.skin, 0, 0, 0, head, 0, 0, 0, 20);
  var face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: TF(o.face), transparent: true, depthWrite: false })); face.position.set(0, 0, -0.272); face.rotation.y = Math.PI; face.userData.keep = 1; head.add(face);
  var dome = function (r, y, tl, col, sy) { var m = M(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, tl || Math.PI / 2), col, 0, y, 0, head); if (sy) m.scale.y = sy; return m; };
  if (o.hat === 'hard') { dome(0.31, 0.2, 0, '#facc15'); C(0.38, 0.38, 0.03, '#eab308', 0, 0.2, 0, head); B(0.06, 0.06, 0.5, '#eab308', 0, 0.48, 0, head); }
  else if (o.hat === 'cap') { dome(0.29, 0.2, 0, o.shirt); B(0.34, 0.03, 0.24, o.shirt, 0, 0.21, -0.3, head); }
  else if (o.hat === 'helmet') { dome(0.33, 0.12, Math.PI / 1.8, '#4b5563'); B(0.42, 0.12, 0.04, '#7dd3fc', 0, 0.1, -0.31, head); }
  else if (o.hat === 'phones') { M(new THREE.TorusGeometry(0.3, 0.03, 8, 20, Math.PI), '#111827', 0, 0.08, 0, head); C(0.11, 0.11, 0.08, '#111827', -0.3, 0.02, 0, head, 0, 0, Math.PI / 2); C(0.11, 0.11, 0.08, '#ef4444', 0.3, 0.02, 0, head, 0, 0, Math.PI / 2); }
  else if (o.hat === 'beanie') { var bc = pick(['#dc2626', '#0ea5e9', '#16a34a', '#f97316']); dome(0.3, 0.16, 0, bc, 1.15); C(0.3, 0.3, 0.08, bc, 0, 0.17, 0, head); }
  [legL, legR, trunk, armL, armR, head].forEach(mergeGroup);
  var hitM = new THREE.MeshBasicMaterial({ visible: false });
  var hb = box(0.95, 1.72, 0.65, hitM, 0, 0.86, 0, rootG), hh2 = box(0.62, 0.56, 0.62, hitM, 0, 1.97, 0, rootG);
  hb.userData.part = 'body'; hh2.userData.part = 'head';
  var shield = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 14), new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); shield.position.y = 1.1; rootG.add(shield);
  var gunHolder = new THREE.Group(); gunHolder.position.set(0, -0.72, -0.12); gunHolder.rotation.x = -Math.PI / 2; armR.add(gunHolder);
  return { root: rootG, body: body, legs: [legL, legR], arms: [armL, armR], head: head, hit: [hb, hh2], mats: [cm], cm: cm, shield: shield, gunHolder: gunHolder, gunKey: null, aim: 0, parts: [legL, legR, trunk, armL, armR, head] };
}
/* a bot's gun: same look, but flattened to the bot's one material */
function flatGun(gm, cm) {
  var olds = [];
  gm.g.traverse(function (n) { if (!n.isMesh) return; var m = n.material, c = m.color.clone(); if (m.emissive && m.emissiveIntensity) c.add(m.emissive.clone().multiplyScalar(m.emissiveIntensity * 0.4)); colGeo(n.geometry, c); olds.push(m); n.material = cm; n.castShadow = true; });
  olds.forEach(function (m) { m.dispose(); });
  if (gm.spin) mergeGroup(gm.spin); mergeGroup(gm.g);
}
function setCharGun(e) {
  var key = wkey(e); if (e.char.gunKey === key) return; e.char.gunKey = key;
  while (e.char.gunHolder.children.length) { var c = e.char.gunHolder.children[0]; e.char.gunHolder.remove(c); c.traverse(function (n) { if (n.geometry) n.geometry.dispose(); }); }
  var gm = buildGun(key); flatGun(gm, e.char.cm); gm.g.scale.setScalar(key === 'rod' ? 1 : 1.25);
  if (key === 'rod') { gm.g.rotation.x = -Math.PI / 2; gm.g.position.set(0, 0, 0.12); } else gm.g.position.set(0, -0.02, -0.1);
  e.char.gunHolder.add(gm.g); e.char.tipObj = gm.tip; e.char.spin = gm.spin;
}

/* ============================================================ the game ============================================================ */
var keys = {}, mouseDown = false, rmb = false;
function stopGame() {
  if (CON.el) { CON.el.remove(); CON.el = null; } CON.open = false;
  if (st) { st.over = true; cancelAnimationFrame(st.raf); try { disposeTree(st.scene); disposeTree(st.vm.scene); if (st.env) st.env.dispose(); (st.detached || []).forEach(function (n) { n.geometry.dispose(); }); if (st.mb) { st.mb.rt.dispose(); st.mb.mtl.dispose(); } } catch (e) {} MC = {}; clearTexCache(); }
  st = null;
  document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKeyUp, true); document.removeEventListener('mousemove', onMouse); document.removeEventListener('pointerlockchange', onLock); document.removeEventListener('mouseup', onUp); window.removeEventListener('resize', resize); window.removeEventListener('wheel', onWheel); window.removeEventListener('blur', onBlur); document.removeEventListener('visibilitychange', onVis);
  keys = {}; mouseDown = false; rmb = false;
}
function gfxPR(c) { var d = window.devicePixelRatio || 1; return c.gfx === 'high' ? Math.min(d, 2) : c.gfx === 'low' ? Math.min(d, 1) * 0.75 : Math.min(d, 1.25); }
function start(c, opts) {
  stopGame(); stopPreview(); audio(); if (AC && AC.state === 'suspended') AC.resume();
  root.innerHTML = '';
  var canvas = el('canvas', 'arv'), hud = el('canvas', 'arh'); root.appendChild(canvas); root.appendChild(hud);
  killR3();
  try { R3 = new THREE.WebGLRenderer({ canvas: canvas, antialias: c.gfx !== 'low', powerPreference: 'high-performance' }); } catch (e) { fail('Your browser couldn\'t start 3D graphics (WebGL). Try another browser, or turn on hardware acceleration.'); return; }
  R3.outputColorSpace = THREE.SRGBColorSpace; R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.05; R3.autoClear = false;
  R3.shadowMap.enabled = c.gfx !== 'low'; R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.setPixelRatio(gfxPR(c));
  ANISO = Math.min(c.gfx === 'high' ? 8 : 4, R3.capabilities.getMaxAnisotropy());
  var M = MAPS[c.map], grid = M.grid.map(function (r) { return r.split('').map(function (ch) { return CODE[ch] || 0; }); });
  var lad = c.ladder === 'mine' && c.owned.length >= 3 ? c.owned.concat(['rod']) : (LADDERS[c.ladder] || LADDERS.full);
  st = { c: c, mode: c.mode, M: M, grid: grid, gw: grid[0].length, gh: grid.length, lad: lad, ents: [], proj: [], feed: [], t: 0, paused: false, q: null, over: false, result: false,
    qs: shuffle(opts && opts.weakOnly && weakPool(c).length ? weakPool(c) : qpool(c)), weakOnly: !!(opts && opts.weakOnly && weakPool(c).length), qi: 0, asked: 0, right: 0, gc: 0, qc: 0, streak: 0, best: 0, adm: {}, event: null, evNext: c.events === 'off' ? 0 : c.events === 'nonstop' ? 2 : c.events === 'chaos' ? rnd(12, 20) : rnd(40, 70), missed: [], xp: 0, coins: 0, cxp: 0, shots: 0, hits: 0, kills: 0, deaths: 0, heads: 0, skill: c.skill, slow: 0, shake: 0,
    burstLeft: 0, burstT: 0, bob: 0, recoil: 0, adsT: 0, swapT: 0, spin: 0, stepT: 0, swing: 0, popups: [], dnums: [], hitT: 0, headT: 0, dmgT: 0, dmgFrom: 0, banner: null, startT: performance.now(), canvas: canvas, hud: hud, hg: hud.getContext('2d'), solids: [], fps: [], dmEnd: c.play === 'melt' ? 0 : 360, lastSwap: 0 };
  st.play = c.play || 'dm'; st.weak = JSON.parse(JSON.stringify(c.weak || {})); st.daily = JSON.parse(JSON.stringify(c.daily)); st.dailyCoins = 0; st.recentQ = []; st.gren = { frag: 2, flash: 2 }; st.nades = []; st.nadeCD = 0; st.gunKills = {}; st.topic = {}; st.grenKills = 0; st.strikes = 0; st.flashed = 0; st.hillT = 0; st.kothTarget = 60; st.lives = 3; st.core = 15; st.wave = 0; st.waveT = 0; st.shieldHP = 0;
  st.up = M.up ? M.up.map(function (r) { return r.split(''); }) : null; st.multi = !!st.up; st.deck = M.deck || 3.4; if (st.multi) { buildCols(); buildNav(); }
  st.water = M.grid.some(function (r) { return r.indexOf('W') >= 0; }) ? M.grid.map(function (r) { return r.split('').map(function (ch) { return ch === 'W' ? 1 : 0; }); }) : null;
  st.scene = new THREE.Scene(); st.camera = new THREE.PerspectiveCamera(c.fov, 1, 0.05, 700); st.camera.rotation.order = 'YXZ';
  MC = {}; st.env = makeEnv(R3);
  buildWorld(); buildFX(); buildVM();
  var me = mkEnt('You', '#fde047', null); me.me = true; st.me = me; st.ents.push(me);
  me.slots = [c.owned.indexOf(c.primary) >= 0 ? c.primary : 'pistol']; me.slot = 0;
  (st.play === 'melt' ? ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'] : c.bots).forEach(function (d, i) { var b = mkEnt(BOTNAMES[i], BOTCOL[i % BOTCOL.length], d); if (c.mode === 'dm') b.slots = [botGun(b)]; st.ents.push(b); });
  st.ents.forEach(function (e) { if (!e.me) { e.char = makeChar({ shirt: e.col, pants: pick(PANTS), skin: pick(SKINS), face: Math.floor(Math.random() * 6), hat: pick(HATS) }); st.scene.add(e.char.root); setCharGun(e); } spawn(e); });
  if (st.play === 'melt') startWave(1); if (st.play === 'koth') buildHill();
  setVMGun(true);
  resize(); window.addEventListener('resize', resize);
  document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKeyUp, true); document.addEventListener('mousemove', onMouse); document.addEventListener('pointerlockchange', onLock); document.addEventListener('mouseup', onUp); window.addEventListener('wheel', onWheel, { passive: true }); window.addEventListener('blur', onBlur); document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('mousedown', function (e) { if (!st || st.paused || st.q || st.result) return; if (document.pointerLockElement !== canvas && !st.touch) { lock(); return; } if (e.button === 0) { mouseDown = true; tryFire(); } if (e.button === 2) rmb = true; });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  if (touchMode(c)) { touchUI(); goFull(); }
  lock(); feed(st.play === 'melt' ? '☢ Meltdown: survive 5 waves and keep the core below 100%.' : st.play === 'koth' ? '👑 King of the Hill: stand in the zone on your own to score. First to ' + st.kothTarget + ' wins.' : 'First to ' + c.dmKills + ' kills wins! Every kill is a question.', '#fde047'); if (st.weakOnly) feed('🎯 Practice match: only questions you\'ve got wrong before', '#fca5a5'); if (!st.touch) feed('G: grenade  ·  H: neutron flash', '#cbd5e1');
  var last = performance.now();
  function loop(now) {
    if (!st || st.over) return; var rdt = clamp((now - last) / 1000, 0, 0.05); last = now; adapt(rdt); raceTick(now);
    var dt = rdt * (st.slow > 0 ? 0.28 : 1);
    if (st.hitStop > 0) { st.hitStop -= rdt; dt *= 0.08; } /* a split-second freeze on kills so they land with weight */
    if (st.slow > 0) { st.slow -= rdt; if (st.slow <= 0 && st.pendingFinish) { var w = st.pendingFinish; st.pendingFinish = null; results(w, false); } }
    if (!st || st.over) return;
    if (root && (root.clientWidth !== st.sizeW || root.clientHeight !== st.sizeH)) resize();
    if (st.manual) { st.raf = requestAnimationFrame(loop); return; }
    st.portrait = st.touch && root.clientHeight > root.clientWidth * 1.05;
    if (!st.paused && !st.q && !st.result && !st.portrait && !st.console) update(dt, rdt); else updateFX(rdt);
    render(rdt); st.raf = requestAnimationFrame(loop);
  }
  st.raf = requestAnimationFrame(loop);
}
function adapt(dt) { st.fps.push(dt); if (st.fps.length < 120) return; var a = st.fps.reduce(function (x, y) { return x + y; }, 0) / st.fps.length; st.fps = []; var pr = R3.getPixelRatio(); if (a > 0.036 && pr > 0.6) { R3.setPixelRatio(Math.max(0.6, pr - 0.15)); resize(); } }
function mkEnt(name, col, diff) { return { name: name, col: col, diffKey: diff, D: diff ? diffFor(diff, st.skill) : null, x: 0, z: 0, y: 0, vy: 0, a: 0, pitch: 0, hp: 100, tier: 0, kills: 0, deaths: 0, alive: true, spawned: false, respawn: 0, cd: 0, lastHurt: -9, inv: 0, path: [], tgt: null, seenT: 0, strafe: 1, strafeT: 0, stuckT: 0, moving: false, ph: 0, shootAnim: 0, hurtAnim: 0, burstLeft: 0, burstT: 0, lastAtk: null, ammo: {}, reloadT: 0, autoRel: 0, slots: null, slot: 0, onGround: true, pts: 0, blind: 0 }; }
function botGun(b) { var t = b.D.auto ? (b.wsk != null ? b.wsk : st.skill) : clamp((b.D.acc - 0.16) / 0.44, 0, 1), mine = Math.max(0, SHOP.indexOf(st.me.slots[0])), i = clamp(mine + Math.round((t - 0.35) * 4) + Math.floor(Math.random() * 3) - 1, 0, SHOP.length - 1); return SHOP[i]; }
function wkey(e) { if (st.evGun) { var ov = st.evGun(e); if (ov) return ov; } if (st.mode === 'dm') return e.slots[e.slot] || 'pistol'; return st.lad[Math.min(e.tier, st.lad.length - 1)]; }
function W_(e) { return G[wkey(e)]; }
/* Critical Race: tell the race how this player is doing (right answers in a row) about once a second */
function raceTick(now) { if (!API.race || !st || !st.me) return; if (now - (st.raceT || 0) < 700) return; st.raceT = now; try { API.race({ streak: st.streak || 0, right: st.right || 0, asked: st.asked || 0, kills: st.me.kills || 0 }); } catch (e) {} }
function isFinal(e) { return st.mode === 'gun' && e.tier === st.lad.length - 1; }
function fillAmmo(e) { if (st.mode === 'dm') e.slots.forEach(function (k) { e.ammo[k] = G[k].mag; }); else e.ammo[wkey(e)] = W_(e).mag; e.reloadT = 0; }
function ammo(e) { var k = wkey(e); if (e.ammo[k] == null) e.ammo[k] = G[k].mag; return e.ammo[k]; }
function lock() { try { if (st && !st.touch && st.canvas.requestPointerLock) { var p = st.canvas.requestPointerLock(); if (p && p.catch) p.catch(function () {}); } } catch (e) {} }
function onLock() { if (!st || st.over) return; if (document.pointerLockElement !== st.canvas && !st.q && !st.paused && !st.result && !st.touch && st.slow <= 0 && !st.console) pauseMenu(); }
function onVis() { if (document.hidden && st && !st.q && !st.result && !st.paused && st.slow <= 0 && !st.console) pauseMenu(); }
function goFull() { try { var p = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen ? root.webkitRequestFullscreen() : null; if (p && p.then) p.then(function () { try { var o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(function () {}); } catch (e) {} }).catch(function () {}); } catch (e) {} }
function exitFull() { try { if (document.fullscreenElement && document.exitFullscreen) { var p = document.exitFullscreen(); if (p && p.catch) p.catch(function () {}); } } catch (e) {} }
function onBlur() { keys = {}; mouseDown = false; rmb = false; }
function resize() { if (!st || !root) return; var w = root.clientWidth, h = root.clientHeight; R3.setSize(w, h, false); st.camera.aspect = w / Math.max(1, h); st.camera.updateProjectionMatrix(); st.vm.cam.aspect = st.camera.aspect; st.vm.cam.updateProjectionMatrix(); var d = Math.min(2, window.devicePixelRatio || 1); st.hud.width = Math.round(w * d); st.hud.height = Math.round(h * d); st.hdpr = d; st.sizeW = w; st.sizeH = h; st.uiS = clamp(Math.min(w / 1100, h / 620), 0.6, 1); }
function onMouse(e) { if (!st || st.q || st.paused || st.result || document.pointerLockElement !== st.canvas) return; if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return; var z = st.camera.fov / st.c.fov, s = (0.0009 + st.c.sens * 0.00045) * z; if (st.c.aimAssist) { var na = nearestAim(); if (na.o && na.ang < 0.12) s *= 0.5; } st.me.a -= e.movementX * s; st.me.pitch = clamp(st.me.pitch - e.movementY * s, -1.45, 1.45); st.swayX = (st.swayX || 0) + e.movementX * 0.00025; st.swayY = (st.swayY || 0) + e.movementY * 0.00025; }
function onUp(e) { if (e.button === 0) mouseDown = false; if (e.button === 2) rmb = false; }
function onWheel() { if (st && st.mode === 'dm' && !st.q && !st.paused && st.t - st.lastSwap > 0.25) { st.lastSwap = st.t; swapGun(); } }
function calcOpen() { var c = document.querySelector('.calcsheet'); return !!(c && c.classList.contains('open')); }
function openCalc() { try { if (window.CALC) window.CALC.open(); } catch (e) {} }
function closeCalc() { try { if (window.CALC && calcOpen()) window.CALC.close(); } catch (e) {} }
function onKey(e) {
  if (!st) return; var k = e.key;
  if (CON.open) { e.stopPropagation(); conKey(e); return; }
  if (calcOpen()) return; /* the calculator handles its own keys */
  e.stopPropagation();
  if (st.q && st.q.q.t === 'N' && !st.q.done && (k === 't' || k === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey && window.CALC) { e.preventDefault(); openCalc(); return; }
  if (st.q) { if (/^[1-4]$/.test(k) && st.q.q.t !== 'N') { e.preventDefault(); answer(+k - 1); } else if ((k === 'Enter' || k === ' ') && st.q.done) { e.preventDefault(); endQ(); } return; }
  if (st.result) return;
  if ((k === '`' || k === '/') && !st.paused) { e.preventDefault(); openCon(); return; }
  if (k === 'Escape') { if (st.paused) resume(); else pauseMenu(); e.preventDefault(); return; }
  if (k === 'Tab') { e.preventDefault(); st.board = true; return; }
  if (st.paused) return;
  var kl = k.toLowerCase(); keys[kl] = true;
  if (k === ' ') { e.preventDefault(); jump(); }
  if (kl === 'r') startReload(st.me);
  if (kl === 'f' && !st.touch) { st.c.autoShootPC = !st.c.autoShootPC; var sc2 = store(); sc2.autoShootPC = st.c.autoShootPC; wr(sc2); feed('Auto-shoot ' + (st.c.autoShootPC ? 'ON' : 'OFF') + ' (press F to switch)', st.c.autoShootPC ? '#4ade80' : '#9aa6bb'); snd('swap', 0.6); }
  if ((kl === 'g' || kl === 'h') && !e.repeat) throwNade(kl === 'g' ? 'frag' : 'flash');
  if (kl === 'q' || ((k === '1' || k === '2') && st.mode === 'dm')) swapGun(k === '1' ? 0 : k === '2' ? 1 : null);
  if (/^Arrow/.test(k)) e.preventDefault();
}
function onKeyUp(e) { if (!st) return; keys[e.key.toLowerCase()] = false; if (e.key === 'Tab') st.board = false; }

/* ---------- grid ---------- */
function cellAt(x, z) { var ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) return 1; return st.grid[iz][ix]; }
function cellH(x, z) { var ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) return 99; return st.hgt[iz][ix]; }
function blockedFor(x, z, r, feet, bot) {
  if (st.multi) return blocked3(x, z, r, feet);
  var x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
  for (var iz = z0; iz <= z1; iz++) for (var ix = x0; ix <= x1; ix++) { var c = (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) ? 1 : st.grid[iz][ix]; if (!c) continue; if (TALL[c]) return true; if (bot || feet < LOWH[c] - 0.05) return true; }
  return false;
}
function groundAt(x, z, r, feet) { if (st.multi) return ground3(x, z, r, feet == null ? 99 : feet); var gnd = 0, x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL); for (var iz = z0; iz <= z1; iz++) for (var ix = x0; ix <= x1; ix++) { if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) continue; var c = st.grid[iz][ix]; if (LOWH[c]) gnd = Math.max(gnd, LOWH[c]); } return gnd; }
function moveEnt(e, dx, dz, bot) { var n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.3); if (n > 1) { for (var i = 0; i < n; i++) moveEnt1(e, dx / n, dz / n, bot); return; } moveEnt1(e, dx, dz, bot); }
function moveEnt1(e, dx, dz, bot) { var r = bot ? 0.42 : PR; if (!blockedFor(e.x + dx, e.z, r, e.y, bot)) e.x += dx; if (!blockedFor(e.x, e.z + dz, r, e.y, bot)) e.z += dz; if (st.multi && e.onGround !== false && !(e.vy > 0)) { var g = ground3(e.x, e.z, r, e.y); if (g > e.y) e.y = g; } }
function los(ax, az, bx, bz, ay, by) { if (st.multi) return los3(ax, ay == null ? 1.4 : ay, az, bx, by == null ? 1.4 : by, bz); var dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz), n = Math.ceil(d / CELL * 5); for (var i = 1; i < n; i++) { var c = cellAt(ax + dx * i / n, az + dz * i / n); if (TALL[c]) return false; } return true; }
function spawn(e) {
  var best = null, bd = -1;
  if (st.multi) best = spawn3(e); else for (var t = 0; t < 50; t++) { var ix = Math.floor(rnd(1, st.gw - 1)), iz = Math.floor(rnd(1, st.gh - 1)); if (st.grid[iz][ix] || (st.water && st.water[iz][ix])) continue; var x = (ix + 0.5) * CELL, z = (iz + 0.5) * CELL, md = 999; st.ents.forEach(function (o) { if (o !== e && o.alive && o.spawned) md = Math.min(md, Math.hypot(o.x - x, o.z - z)); }); if (md > bd) { bd = md; best = [x, z]; } }
  if (!best) best = [CELL * 1.5, CELL * 1.5];
  e.x = best[0]; e.z = best[1]; e.y = best[2] || 0; e.vy = 0; e.onGround = true; e.onSlide = null; e.slideV = 0; e.hp = 100; e.alive = true; e.spawned = true; e.inv = 1.6; e.path = []; e.tgt = null; e.pitch = 0; e.reloadT = 0; e.burstLeft = 0;
  var cx = st.gw * CELL / 2, cz = st.gh * CELL / 2; e.a = Math.atan2(-(cx - e.x), -(cz - e.z));
  if (e.char) { e.char.root.visible = true; e.char.root.position.set(e.x, e.y, e.z); e.char.root.rotation.y = e.a; e.char.body.position.set(0, 0, 0); }
  fillAmmo(e);
}
function bfs(sx, sz, tx, tz, sy, ty) {
  if (st.multi) return bfs3(sx, sz, sy || 0, tx, tz, ty || 0);
  var W = st.gw, H = st.gh, s = Math.floor(sz / CELL) * W + Math.floor(sx / CELL), goal = Math.floor(tz / CELL) * W + Math.floor(tx / CELL), prev = new Int32Array(W * H).fill(-2), q = [s], qi = 0; prev[s] = -1;
  while (qi < q.length) { var c = q[qi++]; if (c === goal) break; var cx = c % W, cy = (c / W) | 0; for (var d = 0; d < 4; d++) { var nx = cx + [1, -1, 0, 0][d], ny = cy + [0, 0, 1, -1][d]; if (nx < 0 || ny < 0 || nx >= W || ny >= H || st.grid[ny][nx]) continue; var n = ny * W + nx; if (prev[n] !== -2) continue; prev[n] = c; q.push(n); } }
  if (prev[goal] === -2) return []; var p = [], c2 = goal; while (c2 !== -1 && c2 !== s) { p.push([((c2 % W) + 0.5) * CELL, (((c2 / W) | 0) + 0.5) * CELL]); c2 = prev[c2]; } return p.reverse();
}
function randFloor() { if (st.multi) { var nv = st.nav; for (var t3 = 0; t3 < 200; t3++) { var i3 = Math.floor(Math.random() * nv.ok.length); if (nv.ok[i3] && !nv.slope[i3]) return [nv.cx[i3], nv.cz[i3], nv.h[i3]]; } } for (var t = 0; t < 80; t++) { var x = Math.floor(rnd(1, st.gw - 1)), z = Math.floor(rnd(1, st.gh - 1)); if (!st.grid[z][x]) return [(x + 0.5) * CELL, (z + 0.5) * CELL]; } return [1.5 * CELL, 1.5 * CELL]; }
/* ---------- maps with an upper floor (st.multi): ramps, decks, two-storey buildings, slides ----------
   Every cell holds a list of solid pieces { b: bottom, t: top, r: [x0, z0, x1, z1] }; a ramp or slide piece has a sloped top (rp).
   Railings are see-through pieces: they stop you walking but not bullets, sight or grenades. */
var WALLIV = { b: 0, t: Infinity, r: [-1e9, -1e9, 1e9, 1e9] };
function upAt(ix, iz) { var r = st.up && st.up[iz]; return (r && r[ix]) || '.'; }
function walkDeck(u) { return u === 'F' || u === 'R' || u === 'O'; }
function roofed(ix, iz) { var u = upAt(ix, iz); if (u === 'R' || u === 'm') return true; if (u !== '#') return false; for (var dz = -1; dz <= 1; dz++) for (var dx = -1; dx <= 1; dx++) { var v = upAt(ix + dx, iz + dz); if (v === 'R' || v === 'm') return true; } return false; }
function slopeInfo(ix, iz) {
  var c = st.grid[iz][ix], S = SLOPE[c], k = 0, n, x, z, D = st.deck;
  for (x = ix - S[0], z = iz - S[1]; st.grid[z] && st.grid[z][x] === c; x -= S[0], z -= S[1]) k++;
  n = k + 1; for (x = ix + S[0], z = iz + S[1]; st.grid[z] && st.grid[z][x] === c; x += S[0], z += S[1]) n++;
  return { ux: S[0], uz: S[1], slide: !!S[2], h0: D * k / n, h1: D * (k + 1) / n, x0: ix * CELL, z0: iz * CELL };
}
function ivTop(iv, x, z) { var R = iv.rp; if (!R) return iv.t; var s = R.ux > 0 ? x - R.x0 : R.ux < 0 ? R.x0 + CELL - x : R.uz > 0 ? z - R.z0 : R.z0 + CELL - z; return R.h0 + (R.h1 - R.h0) * clamp(s / CELL, 0, 1) + (iv.off || 0); }
/* the highest point of a sloped piece under a round footprint */
function footTop(iv, x, z, rad) { var R = iv.rp; if (!R) return iv.t; var r = iv.r; return ivTop(iv, clamp(x + R.ux * rad, r[0], r[2]), clamp(z + R.uz * rad, r[1], r[3])); }
function eachIv(x, z, rad, fn) {
  var x0 = Math.floor((x - rad) / CELL), x1 = Math.floor((x + rad) / CELL), z0 = Math.floor((z - rad) / CELL), z1 = Math.floor((z + rad) / CELL), r2 = rad * rad;
  for (var iz = z0; iz <= z1; iz++) for (var ix = x0; ix <= x1; ix++) {
    if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) { if (fn(WALLIV)) return true; continue; }
    var L = st.col[iz][ix]; for (var i = 0; i < L.length; i++) { var r = L[i].r, px = clamp(x, r[0], r[2]) - x, pz = clamp(z, r[1], r[3]) - z; if (px * px + pz * pz < r2 && fn(L[i])) return true; }
  }
  return false;
}
/* the surface you're standing on: the highest top within a step of your feet (st.gk = the piece, so we know if it's a slide) */
function ground3(x, z, rad, feet) { var g = 0, k = null; eachIv(x, z, rad, function (iv) { if (iv.see) return false; var t = footTop(iv, x, z, rad); if (t <= feet + STEP && t > g) { g = t; k = iv; } return false; }); st.gk = k; return g; }
function blocked3(x, z, rad, feet) { return eachIv(x, z, rad, function (iv) { return iv.b < feet + BODY && footTop(iv, x, z, rad) > feet + STEP; }); }
function ceil3(x, z, rad, feet) { var c = Infinity; eachIv(x, z, rad, function (iv) { if (iv.b > feet + 0.9 && iv.b < c) c = iv.b; return false; }); return c; }
function solid3(x, y, z) { if (y < 0) return true; var ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) return true; var L = st.col[iz][ix]; for (var i = 0; i < L.length; i++) { var iv = L[i], r = iv.r; if (iv.see || y < iv.b || x < r[0] || x > r[2] || z < r[1] || z > r[3]) continue; if (y < ivTop(iv, x, z)) return true; } return false; }
/* did something moving from P - v*dt to P hit a solid? If so, move P back to the last clear point so it explodes on the near side */
function segHit(P, v, dt) { var n = Math.max(1, Math.ceil(v.length() * dt / 0.12)); for (var i = 0; i <= n; i++) { var k = (1 - i / n) * dt; if (solid3(P.x - v.x * k, P.y - v.y * k, P.z - v.z * k)) { var kb = Math.min(dt, k + dt / n); P.set(P.x - v.x * kb, P.y - v.y * kb, P.z - v.z * kb); return true; } } return false; }
function floor3(x, z, y) { var g = 0, ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); if (ix < 0 || iz < 0 || ix >= st.gw || iz >= st.gh) return 0; var L = st.col[iz][ix]; for (var i = 0; i < L.length; i++) { var iv = L[i], r = iv.r; if (iv.see || x < r[0] || x > r[2] || z < r[1] || z > r[3]) continue; var t = ivTop(iv, x, z); if (t <= y + 0.15 && t > g) g = t; } return g; }
function los3(ax, ay, az, bx, by, bz) { var dx = bx - ax, dy = by - ay, dz = bz - az, n = Math.ceil(Math.sqrt(dx * dx + dy * dy + dz * dz) / 0.45); for (var i = 1; i < n; i++) { var t = i / n; if (solid3(ax + dx * t, ay + dy * t, az + dz * t)) return false; } return true; }
/* falling, landing, bumping your head, and sticking to ramps on the way down */
function vert3(e, dt, grav) {
  var rad = e.me ? PR : 0.42, gnd = ground3(e.x, e.z, rad, e.y), land = 0;
  if (e.vy <= 0 && e.onGround && e.y - gnd <= STEP && e.y - gnd > -0.001) { e.y = gnd; e.vy = 0; return 0; }
  if (e.y > gnd + 0.001 || e.vy > 0) {
    var c = ceil3(e.x, e.z, rad, e.y); e.vy -= GRAV * grav * dt; e.y += e.vy * dt;
    if (e.vy > 0 && e.y + BODY > c) { e.y = c - BODY; e.vy = 0; }
    if (e.y <= gnd) { land = e.vy; e.y = gnd; e.vy = 0; e.onGround = true; } else e.onGround = false;
  } else { e.y = gnd; e.vy = 0; e.onGround = true; }
  return land;
}
function buildCols() {
  var gw = st.gw, gh = st.gh, D = st.deck, cols = [], rails = [], ix, iz;
  function carRect(x0, z0) { return [x0 + 0.72, z0 + 0.12, x0 + CELL - 0.72, z0 + CELL - 0.12]; }
  for (iz = 0; iz < gh; iz++) { var row = []; for (ix = 0; ix < gw; ix++) {
    var c = st.grid[iz][ix], u = upAt(ix, iz), L = [], x0 = ix * CELL, z0 = iz * CELL, R = [x0, z0, x0 + CELL, z0 + CELL];
    if (TALL[c]) L.push({ b: 0, t: u === '#' ? D + UPH : u !== '.' ? D : Infinity, r: R });
    else if (LOWH[c]) L.push({ b: 0, t: LOWH[c], r: c === 16 ? carRect(x0, z0) : R });
    else if (SLOPE[c]) { var si = slopeInfo(ix, iz); L.push({ b: 0, rp: si, r: R, kind: si.slide ? 'slide' : 'ramp' }); }
    if (u !== '.') {
      L.push({ b: D - SLAB, t: D, r: R });
      var top = u === 'h' || u === 'm' ? 1.15 : u === 'c' ? 1.25 : u === 'K' ? 1.3 : u === '#' ? UPH : 0;
      if (top) L.push({ b: D, t: D + top, r: u === 'K' ? carRect(x0, z0) : R });
      if (roofed(ix, iz)) L.push({ b: D + UPH, t: D + UPH + SLAB, r: R });
    }
    row.push(L);
  } cols.push(row); }
  st.col = cols;
  /* railings round the open edges of every upper floor, and down both sides of every ramp and slide */
  var E = [[0, -1], [1, 0], [0, 1], [-1, 0]], TH = 0.14;
  function strip(x0, z0, d) { return d === 0 ? [x0, z0, x0 + CELL, z0 + TH] : d === 1 ? [x0 + CELL - TH, z0, x0 + CELL, z0 + CELL] : d === 2 ? [x0, z0 + CELL - TH, x0 + CELL, z0 + CELL] : [x0, z0, x0 + TH, z0 + CELL]; }
  function runOf(rr, d) { var hz = d === 0 || d === 2; return hz ? { ax: rr[0], az: (rr[1] + rr[3]) / 2, bx: rr[2], bz: (rr[1] + rr[3]) / 2 } : { ax: (rr[0] + rr[2]) / 2, az: rr[1], bx: (rr[0] + rr[2]) / 2, bz: rr[3] }; }
  for (iz = 0; iz < gh; iz++) for (ix = 0; ix < gw; ix++) {
    var c2 = st.grid[iz][ix], u2 = upAt(ix, iz), X0 = ix * CELL, Z0 = iz * CELL, d, nx, nz, rr, run;
    if (u2 === 'F' || u2 === 'R' || u2 === 'c' || u2 === 'K') for (d = 0; d < 4; d++) {
      nx = ix + E[d][0]; nz = iz + E[d][1]; if (nx < 0 || nz < 0 || nx >= gw || nz >= gh) continue;
      if (upAt(nx, nz) !== '.') continue; var nc = st.grid[nz][nx]; if (TALL[nc]) continue;
      if (SLOPE[nc] && SLOPE[nc][0] === -E[d][0] && SLOPE[nc][1] === -E[d][1]) continue; /* the top of a ramp or slide comes in here */
      rr = strip(X0, Z0, d); cols[iz][ix].push({ b: D, t: D + RAIL, r: rr, see: true, kind: 'rail' });
      run = runOf(rr, d); run.h0 = run.h1 = D; run.kind = 'deck'; rails.push(run);
    }
    if (SLOPE[c2]) { var si2 = slopeInfo(ix, iz); (SLOPE[c2][0] ? [0, 2] : [1, 3]).forEach(function (d2) {
      var mx = ix + E[d2][0], mz = iz + E[d2][1], mc = st.grid[mz] && st.grid[mz][mx]; if (mc === c2 || TALL[mc]) return;
      var r3 = strip(X0, Z0, d2); cols[iz][ix].push({ b: 0, rp: si2, off: si2.slide ? 0.75 : RAIL, r: r3, see: true, kind: 'rail' });
      var ru = runOf(r3, d2); ru.h0 = ivTop({ rp: si2 }, ru.ax, ru.az); ru.h1 = ivTop({ rp: si2 }, ru.bx, ru.bz); ru.kind = si2.slide ? 'slide' : 'ramp'; rails.push(ru);
    }); }
  }
  st.rails = rails;
}
/* bot navigation over both floors: a node per cell per floor, joined where a bot can actually walk (or drop, or slide down) */
function walkSim(ax, az, ah, bx, bz, bh) { var feet = ah; for (var i = 1; i <= 8; i++) { var t = i / 8, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (blocked3(x, z, 0.42, feet)) return false; feet = ground3(x, z, 0.42, feet); } return Math.abs(feet - bh) < 0.4; }
function buildNav() {
  var W = st.gw, H = st.gh, N = W * H, D = st.deck, T2 = N * 2, nv = { N: N, ok: new Uint8Array(T2), slope: new Uint8Array(T2), slide: new Uint8Array(T2), wet: new Uint8Array(T2), h: new Float32Array(T2), cx: new Float32Array(T2), cz: new Float32Array(T2), adj: [] }, ix, iz, a, d;
  for (iz = 0; iz < H; iz++) for (ix = 0; ix < W; ix++) {
    var i = iz * W + ix, c = st.grid[iz][ix], u = upAt(ix, iz); nv.cx[i] = nv.cx[N + i] = (ix + 0.5) * CELL; nv.cz[i] = nv.cz[N + i] = (iz + 0.5) * CELL;
    if (!c || SLOPE[c]) { nv.ok[i] = 1; if (SLOPE[c]) { var si = slopeInfo(ix, iz); nv.slope[i] = 1; nv.slide[i] = si.slide ? 1 : 0; nv.h[i] = (si.h0 + si.h1) / 2; } nv.wet[i] = st.water && st.water[iz][ix] ? 1 : 0; }
    if (walkDeck(u) && !SLOPE[c]) { nv.ok[N + i] = 1; nv.h[N + i] = D; }
  }
  var DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (a = 0; a < T2; a++) { nv.adj[a] = []; if (!nv.ok[a]) continue; var ai = a % N, ax = ai % W, az = (ai / W) | 0;
    for (d = 0; d < 4; d++) { var bx = ax + DIR[d][0], bz = az + DIR[d][1]; if (bx < 0 || bz < 0 || bx >= W || bz >= H) continue;
      for (var l = 0; l < 2; l++) { var b = l * N + bz * W + bx; if (!nv.ok[b]) continue;
        if ((nv.slide[a] || nv.slide[b]) && nv.h[b] > nv.h[a] + 0.05) continue; /* slides only go down */
        if (walkSim(nv.cx[a], nv.cz[a], nv.h[a], nv.cx[b], nv.cz[b], nv.h[b])) nv.adj[a].push(b); } } }
  st.nav = nv;
}
function navAt(x, z, y) {
  var nv = st.nav, W = st.gw, ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); if (ix < 0 || iz < 0 || ix >= W || iz >= st.gh) return -1;
  var i = iz * W + ix, up = nv.N + i; if (nv.ok[up] && y > st.deck - 1.3) return up; if (nv.ok[i] && Math.abs(nv.h[i] - y) < 1.6) return i; if (nv.ok[up] && !nv.ok[i]) return up;
  var best = -1, bd = 1e9; for (var dz = -1; dz <= 1; dz++) for (var dx = -1; dx <= 1; dx++) { var jx = ix + dx, jz = iz + dz; if (jx < 0 || jz < 0 || jx >= W || jz >= st.gh) continue; for (var l = 0; l < 2; l++) { var j = l * nv.N + jz * W + jx; if (!nv.ok[j]) continue; var dd = Math.hypot(nv.cx[j] - x, nv.cz[j] - z) + Math.abs(nv.h[j] - y) * 2; if (dd < bd) { bd = dd; best = j; } } }
  return best;
}
function bfs3(sx, sz, sy, tx, tz, ty) {
  var nv = st.nav, s = navAt(sx, sz, sy), g = navAt(tx, tz, ty); if (s < 0 || g < 0) return [];
  var prev = new Int32Array(nv.ok.length).fill(-2), q = [s], qi = 0; prev[s] = -1;
  while (qi < q.length) { var c = q[qi++]; if (c === g) break; var A = nv.adj[c]; for (var k = 0; k < A.length; k++) { var n = A[k]; if (prev[n] !== -2) continue; prev[n] = c; q.push(n); } }
  if (prev[g] === -2) return []; var p = [], c2 = g; while (c2 !== -1 && c2 !== s) { p.push([nv.cx[c2], nv.cz[c2], nv.h[c2]]); c2 = prev[c2]; } return p.reverse();
}
function spawn3(e) {
  var nv = st.nav, best = null, bd = -1;
  for (var t = 0; t < 70; t++) { var i = Math.floor(Math.random() * nv.ok.length); if (!nv.ok[i] || nv.slope[i] || nv.wet[i]) continue; var x = nv.cx[i], z = nv.cz[i], y = nv.h[i], md = 999; st.ents.forEach(function (o) { if (o !== e && o.alive && o.spawned) md = Math.min(md, Math.hypot(o.x - x, (o.y - y) * 1.5, o.z - z)); }); if (md > bd) { bd = md; best = [x, z, y]; } }
  return best;
}

/* ============================================================ world ============================================================ */
function buildWorld() {
  var M = st.M, sc = st.scene, gw = st.gw, gh = st.gh, WW = gw * CELL, HH = gh * CELL, cx = WW / 2, cz = HH / 2, hi = st.c.gfx, G2 = st.grid;
  st.hgt = G2.map(function (row, z) { return row.map(function (c, x) { var edge = x === 0 || z === 0 || x === gw - 1 || z === gh - 1; return c === 1 ? (edge ? M.outer : M.inner) : c === 3 ? M.inner : c === 4 ? 3.45 : c === 5 ? 2.4 : c === 6 ? 13 : LOWH[c] || 0; }); });
  sc.background = new THREE.Color(M.bg); sc.fog = new THREE.Fog(M.fog[0], M.fog[1], M.fog[2]);
  st.fogBase = { near: M.fog[1], far: M.fog[2], col: new THREE.Color(M.fog[0]), bg: new THREE.Color(M.bg), dark: new THREE.Color('#020703'), black: new THREE.Color('#010104') }; st.radK = 0; st.darkK = 0;
  if (M.sky) {
    var sky = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color(M.sky[0]) }, bot: { value: new THREE.Color(M.sky[1]) }, fogc: { value: new THREE.Color('#020703') }, dk: { value: 0 } }, vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: 'uniform vec3 top;uniform vec3 bot;uniform vec3 fogc;uniform float dk;varying vec3 vp;void main(){float h=clamp(vp.y*1.4+0.05,0.0,1.0);gl_FragColor=vec4(mix(mix(bot,top,pow(h,0.75)),fogc,dk),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    sky.position.set(cx, 0, cz); sky.renderOrder = -1; sc.add(sky); st.skyMat = sky.material;
    var sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: '#fff3c4', blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sun.scale.set(80, 80, 1); var sd = new THREE.Vector3().fromArray(M.sun[2]).normalize(); sun.position.set(cx + sd.x * 420, sd.y * 420, cz + sd.z * 420); sc.add(sun); st.sunMat = sun.material;
    cloudLayer();
  }
  st.hemiL = new THREE.HemisphereLight(M.hemi[0], M.hemi[1], M.hemi[2]); sc.add(st.hemiL); st.hemiBase = { i: M.hemi[2], c: new THREE.Color(M.hemi[0]) };
  var dl = new THREE.DirectionalLight(M.sun[0], M.sun[1]), dv = new THREE.Vector3().fromArray(M.sun[2]).normalize(); dl.position.set(cx + dv.x * 80, dv.y * 80, cz + dv.z * 80); dl.target.position.set(cx, 0, cz); sc.add(dl); sc.add(dl.target); st.sunL = dl; st.sunBase = M.sun[1];
  if (hi !== 'low') { dl.castShadow = true; var sh = dl.shadow; sh.mapSize.set(hi === 'high' ? 4096 : 2048, hi === 'high' ? 4096 : 2048); var ext = Math.max(WW, HH) * 0.62; sh.camera.left = -ext; sh.camera.right = ext; sh.camera.top = ext; sh.camera.bottom = -ext; sh.camera.near = 1; sh.camera.far = 240; sh.bias = -0.0004; sh.normalBias = 0.03; }
  /* floor */
  var floorMat = M.floor === 'grass' ? mat({ map: T('grass', gw * 1.5, gh * 1.5), roughness: 0.95 }) : M.floor === 'grate' ? mat({ map: T('grate', gw * 2, gh * 2), roughness: 0.55, metalness: 0.45 }) : M.floor === 'paving' ? mat({ map: T('paving', gw, gh), roughness: 0.8 }) : M.floor === 'asphalt' ? mat({ map: T('asphalt', gw / 2, gh / 2), roughness: 0.92 }) : M.floor === 'tiles' ? mat({ map: T('tiles', gw, gh), roughness: 0.35, metalness: 0.1 }) : mat({ map: T('floorc', gw, gh), roughness: 0.5, metalness: 0.05 });
  var fl = new THREE.Mesh(new THREE.PlaneGeometry(WW, HH), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0, cz); fl.receiveShadow = true; sc.add(fl); st.solids.push(fl);
  if (M.floor === 'concrete') { var lineM = new THREE.MeshBasicMaterial({ color: '#d9b310' }); [[cx, 6 * CELL, WW - 2 * CELL, 0.14], [cx, 15 * CELL, WW - 2 * CELL, 0.14]].forEach(function (L) { var m = new THREE.Mesh(new THREE.PlaneGeometry(L[2], L[3]), lineM); m.rotation.x = -Math.PI / 2; m.position.set(L[0], 0.01, L[1]); sc.add(m); }); }
  if (M.floor === 'grass' || M.out === 'grass') { var out = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), mat({ map: T('grass', 130, 130), roughness: 1 })); out.rotation.x = -Math.PI / 2; out.position.set(cx, -0.02, cz); out.receiveShadow = true; sc.add(out);
    if (M.road) { var road = new THREE.Mesh(new THREE.PlaneGeometry(WW - 2 * CELL, 4), mat({ color: '#6b6f74', roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(cx, 0.012, 18.5 * CELL - 1.5); road.receiveShadow = true; sc.add(road); } }
  /* special clusters */
  var used = {}, key = function (x, z) { return x + ',' + z; };
  function ring(x, z, code) { if (G2[z][x] === code) return false; for (var dz = -1; dz <= 1; dz++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; var yy = z + dz, xx = x + dx; if (yy < 0 || xx < 0 || yy >= gh || xx >= gw || G2[yy][xx] !== code) return false; } return true; }
  var x, z, a, b;
  for (z = 1; z < gh - 1; z++) for (x = 1; x < gw - 1; x++) {
    if (ring(x, z, 6)) { for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) { used[key(x + a, z + b)] = 1; st.hgt[z + b][x + a] = 13; } G2[z][x] = 6; tower((x + 0.5) * CELL, (z + 0.5) * CELL); }
    else if (ring(x, z, 5)) { for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) { used[key(x + a, z + b)] = 1; st.hgt[z + b][x + a] = 4.6; } G2[z][x] = 5; transformer((x + 0.5) * CELL, (z + 0.5) * CELL); }
  }
  for (z = 1; z < gh - 2; z++) for (x = 1; x < gw - 2; x++) { if (G2[z][x] === 5 && G2[z][x + 1] === 5 && G2[z + 1][x] === 5 && G2[z + 1][x + 1] === 5 && !used[key(x, z)] && !used[key(x + 1, z)] && !used[key(x, z + 1)] && !used[key(x + 1, z + 1)]) { [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (o) { used[key(x + o[0], z + o[1])] = 1; st.hgt[z + o[1]][x + o[0]] = 5; }); turbine((x + 1) * CELL, (z + 1) * CELL); } }
  /* instanced boxes per type */
  var groups = {}, rCells = [];
  function addBox(type, h, x, z) { var k = type + ':' + h; (groups[k] = groups[k] || { type: type, h: h, list: [] }).list.push([x, z]); }
  for (z = 0; z < gh; z++) for (x = 0; x < gw; x++) {
    var c = G2[z][x]; if (!c || used[key(x, z)]) continue; var edge = x === 0 || z === 0 || x === gw - 1 || z === gh - 1;
    var uw = st.multi && upAt(x, z) !== '.' ? st.deck - SLAB : 0; /* walls and pillars holding up a floor stop under it */
    if (c === 1) addBox(edge ? 'outer' : uw ? 'lowwall' : M.shelves ? 'shelf' : 'wall', uw || (edge ? M.outer : M.inner), x, z);
    else if (c === 2) addBox('hazard', LOWH[2], x, z);
    else if (c === 3) { if (uw && M.plainPillars) addBox('lowwall', uw, x, z); else { addBox('metal', uw || M.inner, x, z); pipes(x, z, uw || M.inner); } }
    else if (c === 4) rCells.push([x, z]);
    else if (c === 5) addBox('machine', 2.4, x, z);
    else if (c === 6) addBox('brick', uw || M.inner, x, z);
    else if (c === 7) crate(x, z);
    else if (c === 16) car(x, z, 0);
    else if (c === 17) addBox('brick', LOWH[17], x, z);
    else if (c === 18) planter(x, z);
  }
  var MAT = { outer: M.floor === 'grass' || M.out ? mat({ map: T('concrete', 1, 0.8), roughness: 0.9 }) : mat({ map: T('concrete', 1, 3), roughness: 0.85 }), wall: mat({ map: T('concrete', 1, M.inner / CELL), roughness: 0.85 }), hazard: mat({ map: T('hazard', 1, 0.5), roughness: 0.6 }), metal: mat({ map: T('metal', 1, M.inner / CELL), roughness: 0.45, metalness: 0.4 }), machine: mat({ map: T('machine', 1, 1), roughness: 0.6, metalness: 0.3 }), brick: mat({ map: T('brick', 1, 1.4), roughness: 0.9 }), lowwall: mat({ map: T('concrete', 1, (st.deck - SLAB) / CELL), roughness: 0.85 }), shelf: mat({ map: T('shelf', 1, M.inner / 6), roughness: 0.7 }) };
  var m4 = new THREE.Matrix4();
  Object.keys(groups).forEach(function (k) { var gp = groups[k], geo = new THREE.BoxGeometry(CELL, gp.h, CELL), im = new THREE.InstancedMesh(geo, MAT[gp.type], gp.list.length); gp.list.forEach(function (p, i) { m4.makeTranslation((p[0] + 0.5) * CELL, gp.h / 2, (p[1] + 0.5) * CELL); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; sc.add(im); st.solids.push(im); });
  /* wall caps and kick plates for a finished look */
  [['wall:' + M.inner, M.inner], ['outer:' + M.outer, M.outer]].forEach(function (pair) { var gp = groups[pair[0]]; if (!gp) return; var capM = mat({ color: M.floor === 'grass' ? '#8b929b' : '#59616c', roughness: 0.55, metalness: 0.35 }), cg = new THREE.BoxGeometry(CELL + 0.1, 0.18, CELL + 0.1), ci = new THREE.InstancedMesh(cg, capM, gp.list.length), kg = new THREE.BoxGeometry(CELL + 0.06, 0.32, CELL + 0.06), ki = new THREE.InstancedMesh(kg, mat({ color: M.floor === 'grate' ? '#0e7490' : '#3a4250', roughness: 0.6, metalness: 0.3 }), gp.list.length); gp.list.forEach(function (p, i) { m4.makeTranslation((p[0] + 0.5) * CELL, pair[1] + 0.09, (p[1] + 0.5) * CELL); ci.setMatrixAt(i, m4); m4.makeTranslation((p[0] + 0.5) * CELL, 0.16, (p[1] + 0.5) * CELL); ki.setMatrixAt(i, m4); }); ci.castShadow = true; ki.receiveShadow = true; sc.add(ci); sc.add(ki); });
  /* reactor: glowing glass columns, a light per cluster */
  if (rCells.length) {
    var gm = mat({ map: T('glow', 1, 1), emissive: '#ffffff', emissiveMap: T('glow', 1, 1), emissiveIntensity: 1.5, roughness: 0.15, metalness: 0.2 }), rg = new THREE.BoxGeometry(CELL * 0.9, 3.2, CELL * 0.9), ri = new THREE.InstancedMesh(rg, gm, rCells.length);
    rCells.forEach(function (p, i) { m4.makeTranslation((p[0] + 0.5) * CELL, 1.75, (p[1] + 0.5) * CELL); ri.setMatrixAt(i, m4); }); ri.instanceMatrix.needsUpdate = true; sc.add(ri); st.solids.push(ri);
    var frame = mat({ color: '#1f2933', roughness: 0.45, metalness: 0.7 }), fgm = new THREE.BoxGeometry(CELL, 0.32, CELL), fi = new THREE.InstancedMesh(fgm, frame, rCells.length * 2); rCells.forEach(function (p, i) { m4.makeTranslation((p[0] + 0.5) * CELL, 0.16, (p[1] + 0.5) * CELL); fi.setMatrixAt(i * 2, m4); m4.makeTranslation((p[0] + 0.5) * CELL, 3.42, (p[1] + 0.5) * CELL); fi.setMatrixAt(i * 2 + 1, m4); }); fi.castShadow = true; sc.add(fi); st.solids.push(fi);
    var seen = {}, clusters = []; rCells.forEach(function (p) { var k0 = key(p[0], p[1]); if (seen[k0]) return; var cl = [], stack = [p]; seen[k0] = 1; while (stack.length) { var q = stack.pop(); cl.push(q); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = q[0] + d[0], nz = q[1] + d[1], kk = key(nx, nz); if (!seen[kk] && G2[nz] && G2[nz][nx] === 4) { seen[kk] = 1; stack.push([nx, nz]); } }); } clusters.push(cl); });
    st.glows = [];
    clusters.slice(0, 4).forEach(function (cl) { var ax = 0, az = 0; cl.forEach(function (q) { ax += (q[0] + 0.5) * CELL; az += (q[1] + 0.5) * CELL; }); ax /= cl.length; az /= cl.length; var pl = new THREE.PointLight('#38e1ff', 80, 24, 2); pl.position.set(ax, 4.2, az); sc.add(pl); var gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: '#22d3ee', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.45 })); gs.scale.set(10, 7, 1); gs.position.set(ax, 2.2, az); sc.add(gs); st.glows.push({ s: gs, l: pl }); });
  }
  /* roof for indoor maps */
  if (M.roof) {
    var roof = new THREE.Mesh(new THREE.PlaneGeometry(WW, HH), mat({ map: T('metal', gw / 2, gh / 2), color: M.floor === 'grate' ? '#2a3b47' : '#7b8594', emissive: M.floor === 'grate' ? '#06121a' : '#1c222b', roughness: 0.85, metalness: 0.2, side: THREE.DoubleSide })); roof.rotation.x = Math.PI / 2; roof.position.set(cx, M.roof, cz); sc.add(roof);
    var beamM = mat({ color: M.floor === 'grate' ? '#1f2d36' : '#4a5260', roughness: 0.5, metalness: 0.5 }), lampM = new THREE.MeshBasicMaterial({ color: M.floor === 'grate' ? '#7ee7ff' : '#fff3d6' });
    for (var bx = CELL * 2; bx < WW; bx += CELL * 3) box(0.3, 0.6, HH, beamM, bx, M.roof - 0.32, cz, sc);
    for (var lx = CELL * 3.5; lx < WW; lx += CELL * 6) for (var lz = CELL * 3.5; lz < HH; lz += CELL * 6) { box(2.2, 0.1, 0.6, lampM, lx, M.roof - 0.66, lz, sc); var gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: M.floor === 'grate' ? '#38bdf8' : '#ffe9b8', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 })); gl.scale.set(4.5, 2.2, 1); gl.position.set(lx, M.roof - 0.8, lz); sc.add(gl); }
    if (M.floor === 'concrete') { var crane = mat({ color: '#f59e0b', roughness: 0.45, metalness: 0.4 }); box(0.6, 0.8, HH - 2, crane, CELL * 1.2, M.roof - 1.2, cz, sc); box(0.6, 0.8, HH - 2, crane, WW - CELL * 1.2, M.roof - 1.2, cz, sc); var bridge = box(WW - CELL * 2.4, 0.9, 1.2, crane, cx, M.roof - 1.5, cz - 8, sc); bridge.castShadow = true; box(1.6, 1.2, 1.6, mat({ color: '#374151', roughness: 0.5, metalness: 0.5 }), cx + 6, M.roof - 2.4, cz - 8, sc); cyl(0.04, 0.04, 3.2, mat({ color: '#111827' }), cx + 6, M.roof - 4.4, cz - 8, sc); box(0.7, 0.35, 0.7, mat({ color: '#f5c518', roughness: 0.5 }), cx + 6, M.roof - 6.1, cz - 8, sc); }
  }
  /* scenery around the outdoor map */
  if (M.floor === 'grass' || M.out === 'grass') {
    var tmat = mat({ map: T('tower', 3, 1), roughness: 0.95, side: THREE.DoubleSide });
    [[-70, -40, 1.7], [WW + 80, 20, 2.1], [cx + 30, HH + 100, 1.9], [-55, HH + 35, 1.5], [WW + 60, HH + 70, 1.6]].forEach(function (p) { var t = lathe(p[2] * 5.5, tmat); t.position.set(p[0], 0, p[1]); sc.add(t); steam(p[0], p[2] * 5.5 * 4.2, p[1], p[2] * 2.2); });
    var hillM = mat({ color: '#5d7d43', roughness: 1, flatShading: true }); for (var hI = 0; hI < 16; hI++) { var ang = hI / 16 * Math.PI * 2, rr = 250 + Math.random() * 90, hl = new THREE.Mesh(new THREE.ConeGeometry(40 + Math.random() * 45, 22 + Math.random() * 32, 7), hillM); hl.position.set(cx + Math.cos(ang) * rr, 6, cz + Math.sin(ang) * rr); sc.add(hl); }
    var poleM = mat({ color: '#9ca3af', metalness: 0.6, roughness: 0.4 }); for (var pI = 0; pI < 5; pI++) { var py = new THREE.Group(); box(0.5, 26, 0.5, poleM, 0, 13, 0, py); box(10, 0.4, 0.4, poleM, 0, 22, 0, py); box(7, 0.4, 0.4, poleM, 0, 18, 0, py); box(0.3, 26, 0.3, poleM, -1.5, 13, 0, py, 0, 0, 0.06); box(0.3, 26, 0.3, poleM, 1.5, 13, 0, py, 0, 0, -0.06); py.position.set(WW + 40, 0, -40 + pI * 45); py.traverse(function (n) { if (n.isMesh) n.castShadow = true; }); sc.add(py); }
    var treeT = mat({ color: '#6b4423', roughness: 0.9 }), treeL = mat({ color: '#3f7d34', roughness: 0.9, flatShading: true }); for (var tI = 0; tI < 40; tI++) { var tx, tz, tr2 = 20 + Math.random() * 60, ta = Math.random() * Math.PI * 2; tx = cx + Math.cos(ta) * (Math.max(WW, HH) / 2 + tr2); tz = cz + Math.sin(ta) * (Math.max(WW, HH) / 2 + tr2); var tg = new THREE.Group(), s2 = 0.8 + Math.random() * 0.8; cyl(0.25, 0.35, 2.2, treeT, 0, 1.1, 0, tg); var leaf = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4.2, 7), treeL); leaf.position.y = 4; tg.add(leaf); var leaf2 = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3, 7), treeL); leaf2.position.y = 5.6; tg.add(leaf2); tg.scale.setScalar(s2); tg.position.set(tx, 0, tz); tg.traverse(function (n) { if (n.isMesh) n.castShadow = true; }); sc.add(tg); }
  }
  /* water: a glowing fuel-rack bed, a see-through surface you wade through, hazard strips round the edge */
  if (st.water) {
    var wx0 = 99, wz0 = 99, wx1 = -1, wz1 = -1; for (z = 0; z < gh; z++) for (x = 0; x < gw; x++) if (st.water[z][x]) { wx0 = Math.min(wx0, x); wx1 = Math.max(wx1, x); wz0 = Math.min(wz0, z); wz1 = Math.max(wz1, z); }
    var bw = (wx1 - wx0 + 1) * CELL, bh = (wz1 - wz0 + 1) * CELL, wcx = (wx0 + wx1 + 1) / 2 * CELL, wcz = (wz0 + wz1 + 1) / 2 * CELL, rk = T('racks', bw / CELL, bh / CELL);
    var bed = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat({ map: rk, emissive: '#ffffff', emissiveMap: rk, emissiveIntensity: 0.85, roughness: 0.6 })); bed.rotation.x = -Math.PI / 2; bed.position.set(wcx, 0.012, wcz); bed.receiveShadow = true; sc.add(bed);
    var wmat = new THREE.MeshStandardMaterial({ color: '#3aa6e8', map: T('ripple', bw / 7, bh / 7), transparent: true, opacity: 0.55, roughness: 0.06, metalness: 0.25, emissive: '#0c5a8c', emissiveIntensity: 0.55, depthWrite: false });
    var surf = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), wmat); surf.rotation.x = -Math.PI / 2; surf.position.set(wcx, 0.62, wcz); surf.renderOrder = 2; sc.add(surf); st.waterTex = wmat.map;
    var hzm = mat({ map: T('hazard', 6, 0.25), roughness: 0.6 }); [[wcx, wz0 * CELL - 0.2, bw + 0.8, 0.4], [wcx, (wz1 + 1) * CELL + 0.2, bw + 0.8, 0.4], [wx0 * CELL - 0.2, wcz, 0.4, bh], [(wx1 + 1) * CELL + 0.2, wcz, 0.4, bh]].forEach(function (q2) { var m = new THREE.Mesh(new THREE.PlaneGeometry(q2[2], q2[3]), hzm); m.rotation.x = -Math.PI / 2; m.position.set(q2[0], 0.015, q2[1]); m.receiveShadow = true; sc.add(m); });
    [[wcx - bw * 0.25, wcz], [wcx + bw * 0.25, wcz]].forEach(function (q2) { var pl = new THREE.PointLight('#38bdf8', 60, 24, 2); pl.position.set(q2[0], 2.6, q2[1]); sc.add(pl); var gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: '#38bdf8', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.3 })); gs.scale.set(14, 4, 1); gs.position.set(q2[0], 0.9, q2[1]); sc.add(gs); });
  }
  if (st.multi) buildLevels();
  mergeStatic(sc);
  sc.environment = st.env; sc.traverse(function (n) { if (n.material && n.material.isMeshStandardMaterial) n.material.envMapIntensity = M.env; });
  function lathe(scale, mat) { var pts = []; for (var i = 0; i <= 14; i++) { var t = i / 14, r = 1 + 0.55 * Math.pow((t - 0.62) / 0.62, 2); pts.push(new THREE.Vector2(r * scale * 0.55, t * scale * 4.2)); } var m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat); m.castShadow = true; m.receiveShadow = true; return m; }
  function tower(x, z) { var tmat = mat({ map: T('tower', 3, 1), roughness: 0.95, side: THREE.DoubleSide }), t = lathe(CELL * 1.4, tmat); t.scale.y = 0.75; t.position.set(x, 0, z); sc.add(t); st.solids.push(t); steam(x, CELL * 1.4 * 4.2 * 0.75, z, 1.6); var base = box(CELL * 3, 1.0, CELL * 3, mat({ color: '#7d7a73', roughness: 0.9 }), x, 0.5, z, sc); base.receiveShadow = true; base.castShadow = true; st.solids.push(base); }
  function transformer(x, z) { var gp = new THREE.Group(), mm = mat({ map: T('machine', 2, 1), roughness: 0.6, metalness: 0.3 }); var bb = box(CELL * 3 - 0.2, 3.4, CELL * 3 - 0.2, mm, 0, 1.7, 0, gp); st.solids.push(bb); var fins = mat({ color: '#2f4a3d', roughness: 0.6, metalness: 0.3 }); for (var i = -3; i <= 3; i++) { box(0.12, 2.6, 0.5, fins, i * 1.15, 1.6, CELL * 1.5 - 0.05, gp); box(0.12, 2.6, 0.5, fins, i * 1.15, 1.6, -CELL * 1.5 + 0.05, gp); } var ins = mat({ color: '#e5e7eb', roughness: 0.3 }); for (var j = -1; j <= 1; j++) { cyl(0.22, 0.32, 1.2, ins, j * 2.2, 4.0, 0, gp); for (var k = 0; k < 3; k++) cyl(0.38, 0.38, 0.08, ins, j * 2.2, 3.55 + k * 0.32, 0, gp); } var wire = mat({ color: '#1f2937', roughness: 0.6 }); box(5.2, 0.06, 0.06, wire, 0, 4.62, 0, gp); cyl(1.1, 1.1, 0.3, mat({ color: '#111827', roughness: 0.5 }), -CELL * 0.8, 3.55, CELL * 0.8, gp); var warn = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ map: T('hazard', 1, 1) })); warn.position.set(0, 2.2, CELL * 1.5 - 0.09 + 0.2); gp.add(warn); gp.position.set(x, 0, z); gp.traverse(function (n) { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); sc.add(gp); }
  function turbine(x, z) { var gp = new THREE.Group(), paint = mat({ color: '#2f8a63', roughness: 0.4, metalness: 0.25 }), steel = mat({ color: '#b8c0cb', roughness: 0.3, metalness: 0.6 }), dark = mat({ color: '#26303a', roughness: 0.6, metalness: 0.4 }), red = mat({ color: '#c0392b', roughness: 0.5 });
    var base = box(CELL * 2 - 0.2, 1.0, CELL * 2 - 0.2, dark, 0, 0.5, 0, gp); st.solids.push(base);
    var casing = cyl(2.05, 2.05, CELL * 2 - 0.8, paint, 0, 2.7, 0, gp, 0, 0, Math.PI / 2, 32); st.solids.push(casing);
    cyl(2.2, 2.2, 0.26, steel, -CELL + 0.55, 2.7, 0, gp, 0, 0, Math.PI / 2, 32); cyl(2.2, 2.2, 0.26, steel, CELL - 0.55, 2.7, 0, gp, 0, 0, Math.PI / 2, 32); cyl(2.1, 2.1, 0.2, red, 0, 2.7, 0, gp, 0, 0, Math.PI / 2, 32);
    cyl(0.5, 0.5, 0.6, steel, CELL - 0.2, 2.7, 0, gp, 0, 0, Math.PI / 2, 20);
    cyl(0.32, 0.32, 2.1, steel, -1.5, 5.4, 0, gp); cyl(0.32, 0.32, 2.1, steel, 1.5, 5.4, 0, gp); cyl(0.32, 0.32, 3.3, steel, 0, 6.45, 0, gp, 0, 0, Math.PI / 2);
    for (var i = -2; i <= 2; i++) box(0.08, 0.5, 4.2, mat({ color: '#f5c518', roughness: 0.5 }), i * 1.1, 1.25, 0, gp);
    gp.position.set(x, 0, z); gp.traverse(function (n) { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); sc.add(gp); }
  function pipes(px, pz, ph) { ph = ph || M.inner; var pm = mat({ color: '#9aa4b2', roughness: 0.3, metalness: 0.6 }), x0 = (px + 0.5) * CELL, z0 = (pz + 0.5) * CELL; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (o) { var p = cyl(0.12, 0.12, ph, pm, x0 + o[0] * (CELL / 2 + 0.08), ph / 2, z0 + o[1] * (CELL / 2 + 0.08), sc, 0, 0, 0, 10); p.castShadow = true; }); cyl(0.3, 0.3, 0.12, mat({ color: '#dc2626', roughness: 0.5 }), x0, 1.4, z0 - CELL / 2 - 0.08, sc, Math.PI / 2); }
  function crate(px, pz, y0) { y0 = y0 || 0; var x0 = (px + 0.5) * CELL, z0 = (pz + 0.5) * CELL; if ((px * 7 + pz * 13) % 3) { var cm = mat({ map: T('crate', 1, 1), roughness: 0.8 }), m = box(CELL * 0.86, LOWH[7], CELL * 0.86, cm, x0, y0 + LOWH[7] / 2, z0, sc, 0, (Math.random() - 0.5) * 0.25); m.castShadow = true; m.receiveShadow = true; st.solids.push(m); if (Math.random() < 0.45) { var m2 = box(CELL * 0.5, 0.75, CELL * 0.5, cm, x0 + rnd(-0.3, 0.3), y0 + LOWH[7] + 0.375, z0 + rnd(-0.3, 0.3), sc, 0, Math.random()); m2.castShadow = true; st.solids.push(m2); } } else { var dm = mat({ map: T('drum', 1, 1), roughness: 0.5, metalness: 0.3 }), top = mat({ color: '#c9a20f', roughness: 0.5, metalness: 0.3 }); [[-0.55, -0.4], [0.5, -0.45], [0, 0.55], [0.6, 0.5]].forEach(function (o, i) { if (i === 3 && Math.random() < 0.5) return; var d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, LOWH[7], 18, 1, true), dm); d.position.set(x0 + o[0], y0 + LOWH[7] / 2, z0 + o[1]); d.castShadow = true; d.receiveShadow = true; sc.add(d); st.solids.push(d); var lid = cyl(0.56, 0.56, 0.04, top, x0 + o[0], y0 + LOWH[7] - 0.02, z0 + o[1], sc, 0, 0, 0, 18); lid.receiveShadow = true; st.solids.push(lid); }); } }
  function car(px, pz, y0) {
    var x0 = (px + 0.5) * CELL, z0 = (pz + 0.5) * CELL, gp = new THREE.Group(), cols = ['#dc2626', '#2563eb', '#f1f5f9', '#111827', '#16a34a', '#eab308', '#64748b', '#9333ea'], paint = mat({ color: cols[(px * 5 + pz * 3) % cols.length], roughness: 0.35, metalness: 0.55 }), glass = mat({ color: '#1e293b', roughness: 0.08, metalness: 0.85 }), tyre = mat({ color: '#111111', roughness: 0.9 }), lamp = mat({ color: '#fef9c3', emissive: '#fde68a', emissiveIntensity: 0.7 }), tail = mat({ color: '#b91c1c', emissive: '#ef4444', emissiveIntensity: 0.4 });
    var body = box(1.5, 0.62, 2.7, paint, 0, 0.6, 0, gp), cab = box(1.3, 0.48, 1.45, glass, 0, 1.15, -0.12, gp), top = box(1.32, 0.06, 1.3, paint, 0, 1.4, -0.12, gp);
    [[-0.74, -0.86], [0.74, -0.86], [-0.74, 0.86], [0.74, 0.86]].forEach(function (o) { cyl(0.33, 0.33, 0.24, tyre, o[0], 0.33, o[1], gp, 0, 0, Math.PI / 2, 14); });
    [-0.48, 0.48].forEach(function (ox) { box(0.32, 0.12, 0.04, lamp, ox, 0.68, 1.36, gp); box(0.3, 0.1, 0.04, tail, ox, 0.7, -1.36, gp); });
    gp.position.set(x0, y0, z0); gp.rotation.y = (px + pz) % 2 ? Math.PI : 0; gp.traverse(function (n) { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); sc.add(gp); st.solids.push(body, cab, top);
    var lm = mat({ color: '#e5e7eb', roughness: 0.8 }); [-1.42, 1.42].forEach(function (ox) { var ln = new THREE.Mesh(new THREE.PlaneGeometry(0.1, CELL * 0.92), lm); ln.rotation.x = -Math.PI / 2; ln.position.set(x0 + ox, y0 + 0.014, z0); sc.add(ln); });
  }
  function planter(px, pz) {
    var x0 = (px + 0.5) * CELL, z0 = (pz + 0.5) * CELL, pot = box(CELL * 0.84, 0.8, CELL * 0.84, mat({ map: T('concrete', 1, 0.3), roughness: 0.9 }), x0, 0.4, z0, sc), hedge = box(CELL * 0.74, 0.24, CELL * 0.74, mat({ color: '#3f7d34', roughness: 0.95, flatShading: true }), x0, 0.9, z0, sc);
    pot.castShadow = pot.receiveShadow = hedge.castShadow = true; st.solids.push(pot, hedge);
    var fl = mat({ color: (px + pz) % 2 ? '#f472b6' : '#facc15', roughness: 0.7 }); for (var i = 0; i < 5; i++) box(0.16, 0.12, 0.16, fl, x0 + rnd(-1, 1), 1.05, z0 + rnd(-1, 1), sc);
  }
  /* decks, upper walls, roofs, railings, ramps and slides */
  function buildLevels() {
    var D = st.deck, m4 = new THREE.Matrix4(), slabs = [], uwall = [], lowup = [], roofs = [], lamps = [], under = [], x, z, i;
    for (z = 0; z < gh; z++) for (x = 0; x < gw; x++) { var u = upAt(x, z); if (u === '.') continue; slabs.push([x, z]); if (u === '#') uwall.push([x, z]); else if (u === 'h' || u === 'm') lowup.push([x, z]); else if (u === 'c') crate(x, z, D); else if (u === 'K') car(x, z, D); if (roofed(x, z)) { roofs.push([x, z]); if (u === 'R' && (x + z) % 2 === 0) lamps.push([x, z]); } if (!G2[z][x] && (x + z) % 3 === 0) under.push([x, z]); }
    function inst(list, w, h, d, y, m, solid) { if (!list.length) return; var im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), m, list.length); list.forEach(function (p, k) { m4.makeTranslation((p[0] + 0.5) * CELL, y, (p[1] + 0.5) * CELL); im.setMatrixAt(k, m4); }); im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; sc.add(im); if (solid) st.solids.push(im); }
    var wallM = M.upWall === 'brick' ? mat({ map: T('brick', 1, UPH / CELL * 1.4), roughness: 0.9 }) : mat({ map: T('concrete', 1, UPH / CELL), roughness: 0.85 }), lowM = M.upWall === 'brick' ? mat({ map: T('brick', 1, 0.55), roughness: 0.9 }) : mat({ map: T('concrete', 1, 0.4), roughness: 0.85 });
    inst(slabs, CELL, SLAB, CELL, D - SLAB / 2, mat({ map: T('deck', 1, 1), roughness: 0.7, metalness: 0.12 }), true);
    inst(uwall, CELL, UPH, CELL, D + UPH / 2, wallM, true);
    inst(lowup, CELL, 1.15, CELL, D + 0.575, lowM, true);
    inst(roofs, CELL + 0.02, SLAB, CELL + 0.02, D + UPH + SLAB / 2, mat({ map: T('deck', 1, 1), color: '#d5d9df', emissive: '#4a505a', roughness: 0.85, metalness: 0.05 }), true);
    var lampM = new THREE.MeshBasicMaterial({ color: '#fff3d6' }); lamps.forEach(function (p) { box(1.3, 0.05, 0.4, lampM, (p[0] + 0.5) * CELL, D + UPH - 0.04, (p[1] + 0.5) * CELL, sc); }); under.forEach(function (p) { box(1.3, 0.05, 0.4, lampM, (p[0] + 0.5) * CELL, D - SLAB - 0.03, (p[1] + 0.5) * CELL, sc); }); /* lights under the upper floors */
    /* ramps and slides: a sloped block per cell */
    var rampTop = mat({ map: T('tread', 1, 1), roughness: 0.5, metalness: 0.45 }), rampSide = mat({ map: T('concrete', 1, 1), roughness: 0.85 }), slideTop = mat({ color: M.slide || '#f97316', roughness: 0.2, metalness: 0.05 }), slideSide = mat({ color: '#334155', roughness: 0.6, metalness: 0.4 });
    var rampMats = [rampSide, rampSide, rampTop, rampSide, rampSide, rampSide], slideMats = [slideSide, slideSide, slideTop, slideSide, slideSide, slideSide];
    for (z = 0; z < gh; z++) for (x = 0; x < gw; x++) { var c = G2[z][x]; if (!SLOPE[c]) continue; var si = slopeInfo(x, z), gq = new THREE.BoxGeometry(CELL, 1, CELL), p = gq.attributes.position;
      for (i = 0; i < p.count; i++) { var vx = p.getX(i), vz = p.getZ(i), s = si.ux > 0 ? vx + CELL / 2 : si.ux < 0 ? CELL / 2 - vx : si.uz > 0 ? vz + CELL / 2 : CELL / 2 - vz; p.setY(i, p.getY(i) > 0 ? si.h0 + (si.h1 - si.h0) * s / CELL : 0); }
      gq.computeVertexNormals(); gq.computeBoundingSphere(); gq.computeBoundingBox();
      var wm = new THREE.Mesh(gq, si.slide ? slideMats : rampMats); wm.position.set((x + 0.5) * CELL, 0, (z + 0.5) * CELL); wm.castShadow = true; wm.receiveShadow = true; sc.add(wm); st.solids.push(wm);
      if (si.slide && si.h0 === 0) { var pad = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 0.8, CELL * 0.8), mat({ color: '#2563eb', roughness: 0.9 })); pad.rotation.x = -Math.PI / 2; pad.position.set((x + 0.5 - si.ux) * CELL, 0.013, (z + 0.5 - si.uz) * CELL); pad.receiveShadow = true; sc.add(pad); }
    }
    /* railings */
    var railM = mat({ color: '#f5c518', roughness: 0.4, metalness: 0.6 }), panelM = mat({ color: '#fde047', roughness: 0.3, metalness: 0.05 }), stripM = mat({ map: T('hazard', 3, 0.25), roughness: 0.6 });
    st.rails.forEach(function (r) {
      var dx = r.bx - r.ax, dz = r.bz - r.az, len = Math.hypot(dx, dz), dh = r.h1 - r.h0, L3 = Math.hypot(len, dh), yaw = Math.atan2(dx, dz), pitch = -Math.atan2(dh, len), mx = (r.ax + r.bx) / 2, mz = (r.az + r.bz) / 2, my = (r.h0 + r.h1) / 2;
      function bar(w, h, y, m) { var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, L3), m); b.rotation.order = 'YXZ'; b.rotation.set(pitch, yaw, 0); b.position.set(mx, my + y, mz); b.castShadow = true; sc.add(b); return b; }
      if (r.kind === 'slide') { bar(0.1, 0.75, 0.375, panelM); return; }
      bar(0.08, 0.08, RAIL, railM); bar(0.05, 0.05, RAIL * 0.5, railM);
      var n = Math.max(2, Math.round(len / 1.1) + 1); for (var k = 0; k < n; k++) { var t = k / (n - 1); box(0.07, RAIL, 0.07, railM, r.ax + dx * t, r.h0 + dh * t + RAIL / 2, r.az + dz * t, sc).castShadow = true; }
      if (r.kind === 'deck') { var sp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, len), stripM); sp.rotation.y = yaw; sp.position.set(mx, r.h0 + 0.011, mz); sc.add(sp); }
    });
  }
  function steam(x, y, z, s) { st.steam = st.steam || []; var sm = new THREE.SpriteMaterial({ map: T('smoke'), color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }); for (var i = 0; i < 10; i++) { var sp = new THREE.Sprite(sm.clone()); sp.userData = { x: x, y: y, z: z, s: s, t: Math.random() * 6 }; sc.add(sp); st.steam.push(sp); } }
  function cloudLayer() { var cm = new THREE.SpriteMaterial({ map: T('smoke'), color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, fog: false }); st.cloudMat = cm; for (var i = 0; i < 26; i++) { var a = Math.random() * Math.PI * 2, r = 160 + Math.random() * 260, s = new THREE.Sprite(cm); s.position.set(cx + Math.cos(a) * r, 70 + Math.random() * 70, cz + Math.sin(a) * r); var w = 90 + Math.random() * 120; s.scale.set(w, w * 0.35, 1); sc.add(s); } }
}

/* ============================================================ effects ============================================================ */
function buildFX() {
  var sc = st.scene, F = st.fx = { tracers: [], decals: [], di: 0, booms: [], smoke: [], debris: [], flashes: [], fi: 0, sparks: null };
  var trG = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); trG.rotateX(Math.PI / 2);
  for (var i = 0; i < 24; i++) { var tm = new THREE.Mesh(trG, new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); tm.visible = false; tm.frustumCulled = false; sc.add(tm); F.tracers.push({ m: tm, t: 0, life: 0.06 }); }
  var dg = new THREE.PlaneGeometry(0.16, 0.16), dm = new THREE.MeshBasicMaterial({ map: T('hole'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  for (i = 0; i < (st.c.gfx === 'low' ? 0 : 60); i++) { var d = new THREE.Mesh(dg, dm); d.visible = false; sc.add(d); F.decals.push(d); }
  var bg = new THREE.SphereGeometry(1, 20, 14);
  for (i = 0; i < 4; i++) { var b = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); b.visible = false; sc.add(b); F.booms.push({ m: b, t: 9, r: 1 }); }
  for (i = 0; i < 44; i++) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('smoke'), color: '#9ca3af', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; sc.add(s); F.smoke.push({ s: s, t: 9, life: 1, s0: 1, vy: 1 }); }
  for (i = 0; i < 8; i++) { var fs = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('flash'), color: '#ffe3a1', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); fs.visible = false; fs.scale.set(0.7, 0.7, 1); sc.add(fs); F.flashes.push({ s: fs, t: 0 }); }
  var N = 500, pg = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, map: T('glowdot'), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pts.frustumCulled = false; sc.add(pts);
  F.sparks = { pts: pts, pos: pos, col: col, vel: new Float32Array(N * 3), life: new Float32Array(N), n: N, i: 0 };
  for (i = 0; i < N; i++) pos[i * 3 + 1] = -999;
  /* lights we switch on and off (never added mid-game, which would recompile every shader) */
  F.muzzleL = new THREE.PointLight('#ffcf6b', 0, 9, 2); sc.add(F.muzzleL);
  F.boomL = [new THREE.PointLight('#ff8a3d', 0, 22, 2), new THREE.PointLight('#ff8a3d', 0, 22, 2)]; F.boomL.forEach(function (l) { l.userData.t = 9; sc.add(l); }); F.bi = 0;
  F.beam = new THREE.Mesh(trG, new THREE.MeshBasicMaterial({ color: '#f0abfc', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); F.beam.visible = false; F.beam.frustumCulled = false; sc.add(F.beam);
  F.fb = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: '#e0f7ff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); F.fb.visible = false; sc.add(F.fb); F.fbT = 9;
  /* spent shell casings that fly out of your gun and bounce on the floor */
  var shG = new THREE.CylinderGeometry(0.014, 0.014, 0.055, 6); shG.rotateZ(Math.PI / 2);
  var brass = std({ color: '#d4a63a', metalness: 0.85, roughness: 0.3 }), red = std({ color: '#b91c1c', roughness: 0.5 }); F.shells = []; F.si = 0;
  for (i = 0; i < (st.c.gfx === 'low' ? 10 : 28); i++) { var shm = new THREE.Mesh(shG, brass); shm.visible = false; sc.add(shm); F.shells.push({ m: shm, v: new THREE.Vector3(), w: new THREE.Vector3(), t: 9, fy: 0, b: 0, brass: brass, red: red }); }
}
function ejectShell(kind) {
  var F = st.fx; if (!F.shells || !F.shells.length) return; var s = F.shells[F.si]; F.si = (F.si + 1) % F.shells.length;
  var cam = st.camera, fw = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), rt = new THREE.Vector3(); cam.getWorldDirection(fw); rt.crossVectors(fw, up).normalize();
  s.m.material = kind === 'shotgun' ? s.red : s.brass; s.m.scale.setScalar(kind === 'shotgun' ? 1.7 : kind === 'sniper' || kind === 'revolver' ? 1.3 : 1);
  s.m.position.copy(cam.position).addScaledVector(fw, 0.42).addScaledVector(rt, 0.17).add(new THREE.Vector3(0, -0.13, 0));
  s.v.copy(rt).multiplyScalar(rnd(2.2, 3.4)).addScaledVector(fw, rnd(-0.6, 0.3)); s.v.y = rnd(1.8, 3); s.w.set(rnd(-25, 25), rnd(-25, 25), rnd(-25, 25));
  s.t = 0; s.b = 0; s.fy = st.me.y + 0.015; s.m.visible = true;
}
function tracer(a, b, color, width, life) { var F = st.fx, t = F.tracers.shift(); F.tracers.push(t); var len = a.distanceTo(b); if (len < 0.05) return; t.m.position.copy(a).add(b).multiplyScalar(0.5); t.m.lookAt(b); t.m.scale.set(width || 0.012, width || 0.012, len); t.m.material.color.set(color || '#ffe08a'); t.m.material.opacity = 0.9; t.m.visible = true; t.t = 0; t.life = life || 0.06; }
function sparks(p, n, color, speed, up) { var S = st.fx.sparks, c = new THREE.Color(color || '#ffd27a'); for (var k = 0; k < n; k++) { var i = S.i; S.i = (S.i + 1) % S.n; S.pos[i * 3] = p.x; S.pos[i * 3 + 1] = p.y; S.pos[i * 3 + 2] = p.z; var sp = speed || 5; S.vel[i * 3] = rnd(-1, 1) * sp; S.vel[i * 3 + 1] = rnd(0, 1) * sp * (up || 1); S.vel[i * 3 + 2] = rnd(-1, 1) * sp; S.life[i] = rnd(0.25, 0.5); S.col[i * 3] = c.r; S.col[i * 3 + 1] = c.g; S.col[i * 3 + 2] = c.b; } }
function decal(p, n) { var F = st.fx; if (!F.decals.length) return; var d = F.decals[F.di]; F.di = (F.di + 1) % F.decals.length; d.position.copy(p).addScaledVector(n, 0.012); d.lookAt(p.clone().add(n)); d.visible = true; }
function smoke(p, s, life, col) { var F = st.fx, o = F.smoke.shift(); F.smoke.push(o); o.s.position.copy(p); o.s.material.color.set(col || '#9ca3af'); o.s.material.opacity = 0.6; o.s.visible = true; o.t = 0; o.life = life || 1.2; o.s0 = s || 1; o.s.scale.set(o.s0, o.s0, 1); o.vy = rnd(0.6, 1.4); }
function flashAt(p, s) { var F = st.fx, f = F.flashes[F.fi]; F.fi = (F.fi + 1) % F.flashes.length; f.s.position.copy(p); f.s.material.rotation = Math.random() * 6; f.s.scale.set(s || 0.7, s || 0.7, 1); f.s.visible = true; f.t = 0.05; }
function boom(p, r) { var F = st.fx, b = F.booms.shift(); F.booms.push(b); b.m.position.copy(p); b.m.visible = true; b.t = 0; b.r = r; var L = F.boomL[F.bi]; L.color.set('#ff8a3d'); F.bi = (F.bi + 1) % 2; L.position.copy(p); L.position.y += 0.6; L.intensity = 400; L.userData.t = 0; sparks(p, 60, '#ffb347', 11, 1.4); for (var i = 0; i < 8; i++) smoke(new THREE.Vector3(p.x + rnd(-1, 1), p.y + rnd(0, 1.5), p.z + rnd(-1, 1)), rnd(2, 3.5), rnd(1.2, 2.2), '#6b7280'); var d = Math.hypot(p.x - st.me.x, p.z - st.me.z); st.shake = Math.max(st.shake, clamp(1.4 - d / 14, 0, 1)); }
function breakApart(e, from) {
  var ch = e.char, F = st.fx; if (!ch) return; ch.mats.forEach(function (m) { m.emissive.setRGB(0, 0, 0); }); ch.root.updateMatrixWorld(true);
  var dx = e.x - (from ? from.x : e.x + 1), dz = e.z - (from ? from.z : e.z), dl = Math.hypot(dx, dz) || 1;
  ch.parts.forEach(function (p) { var wp = new THREE.Vector3(), wq = new THREE.Quaternion(); p.getWorldPosition(wp); p.getWorldQuaternion(wq); var clone = p.clone(true); clone.position.copy(wp); clone.quaternion.copy(wq); clone.scale.setScalar(1); st.scene.add(clone); F.debris.push({ o: clone, v: new THREE.Vector3(dx / dl * rnd(2, 5) + rnd(-2, 2), rnd(3, 6), dz / dl * rnd(2, 5) + rnd(-2, 2)), w: new THREE.Vector3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)), t: 0 }); });
  var cp = new THREE.Vector3(e.x, e.y + 1.2, e.z); sparks(cp, 44, e.col, 7, 1.4); sparks(cp, 18, '#ffffff', 4, 1.6); flashAt(cp, 1.8); smoke(cp, 1.6, 0.8, e.col);
  ch.root.visible = false;
}
function updateFX(dt) {
  var F = st.fx, i;
  F.tracers.forEach(function (t) { if (!t.m.visible) return; t.t += dt; t.m.material.opacity = Math.max(0, 0.9 * (1 - t.t / t.life)); if (t.t >= t.life) t.m.visible = false; });
  F.flashes.forEach(function (f) { if (!f.s.visible) return; f.t -= dt; if (f.t <= 0) f.s.visible = false; });
  F.booms.forEach(function (b) { if (!b.m.visible) return; b.t += dt; var k = b.t / 0.45; b.m.scale.setScalar(b.r * (0.25 + k * 0.9)); b.m.material.opacity = Math.max(0, 1 - k); b.m.material.color.setHSL(0.08 - k * 0.05, 1, 0.6 - k * 0.2); if (k >= 1) b.m.visible = false; });
  F.boomL.forEach(function (L) { if (L.intensity > 0) { L.userData.t += dt; L.intensity = Math.max(0, 400 * (1 - L.userData.t / 0.35)); } });
  F.muzzleL.intensity = Math.max(0, F.muzzleL.intensity - dt * 900);
  F.smoke.forEach(function (o) { if (!o.s.visible) return; o.t += dt; var k = o.t / o.life; o.s.position.y += o.vy * dt; var s = o.s0 * (1 + k * 1.6); o.s.scale.set(s, s, 1); o.s.material.opacity = 0.55 * (1 - k); if (k >= 1) o.s.visible = false; });
  var S = F.sparks; for (i = 0; i < S.n; i++) { if (S.life[i] <= 0) continue; S.life[i] -= dt; S.vel[i * 3 + 1] -= 18 * dt; S.pos[i * 3] += S.vel[i * 3] * dt; S.pos[i * 3 + 1] += S.vel[i * 3 + 1] * dt; S.pos[i * 3 + 2] += S.vel[i * 3 + 2] * dt; if (S.pos[i * 3 + 1] < 0.02) { S.pos[i * 3 + 1] = 0.02; S.vel[i * 3 + 1] *= -0.4; } if (S.life[i] <= 0) S.pos[i * 3 + 1] = -999; }
  S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.color.needsUpdate = true;
  for (i = F.debris.length - 1; i >= 0; i--) { var d = F.debris[i]; d.t += dt; d.v.y -= GRAV * 0.7 * dt; d.o.position.addScaledVector(d.v, dt); d.o.rotation.x += d.w.x * dt; d.o.rotation.y += d.w.y * dt; d.o.rotation.z += d.w.z * dt; if (d.o.position.y < 0.2) { d.o.position.y = 0.2; d.v.y *= -0.35; d.v.x *= 0.7; d.v.z *= 0.7; d.w.multiplyScalar(0.7); } if (d.t > 2.6) d.o.scale.setScalar(Math.max(0.001, 1 - (d.t - 2.6) / 0.6)); if (d.t > 3.2) { st.scene.remove(d.o); F.debris.splice(i, 1); } }
  if (F.shells) F.shells.forEach(function (s) { if (!s.m.visible) return; s.t += dt; s.v.y -= GRAV * 0.8 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += s.w.x * dt; s.m.rotation.y += s.w.y * dt; s.m.rotation.z += s.w.z * dt;
    if (s.m.position.y < s.fy && s.v.y < 0) { s.m.position.y = s.fy; s.v.y *= -0.38; s.v.x *= 0.55; s.v.z *= 0.55; s.w.multiplyScalar(0.5); if (s.b++ === 0 && Math.random() < 0.45) snd('tink', 0.35); }
    if (s.t > 1.8) s.m.visible = false; });
  if (st.steam) st.steam.forEach(function (sp) { var u = sp.userData; u.t += dt; var k = (u.t % 6) / 6; sp.position.set(u.x + Math.sin(u.t * 0.7) * u.s * k * 2, u.y + k * u.s * 14, u.z + Math.cos(u.t * 0.5) * u.s * k); var s = u.s * (3 + k * 9); sp.scale.set(s, s, 1); sp.material.opacity = 0.45 * Math.sin(k * Math.PI); });
  if (F.fb.visible) { F.fbT += dt; var fk = F.fbT / 0.5; F.fb.scale.setScalar(4 + fk * 16); F.fb.material.opacity = Math.max(0, 1 - fk); if (fk >= 1) F.fb.visible = false; }
  if (st.waterTex) { st.waterTex.offset.x += dt * 0.012; st.waterTex.offset.y += dt * 0.008; }
  if (st.glows) st.glows.forEach(function (g, j) { var p = Math.sin(st.t * 2 + j * 1.7); g.s.material.opacity = 0.42 + p * 0.08; g.l.intensity = 80 + p * 12; });
}

/* ============================================================ first-person view model ============================================================ */
function buildVM() {
  var V = st.vm = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(58, 1, 0.01, 10), flashT: 0, S: 0.52 };
  V.scene.environment = st.env;
  V.scene.add(new THREE.HemisphereLight(st.M.hemi[0], st.M.hemi[1], 1.0)); var dl = new THREE.DirectionalLight('#ffffff', 1.8); dl.position.set(1, 2, 1.5); V.scene.add(dl); var rim = new THREE.DirectionalLight(st.M.floor === 'grate' ? '#38e1ff' : '#9fb7ff', 1.2); rim.position.set(-2, 1, -1); V.scene.add(rim);
  V.root = new THREE.Group(); V.scene.add(V.root); V.holder = new THREE.Group(); V.root.add(V.holder);
  var shirt = std({ color: '#1d4ed8', roughness: 0.85 }), skin = std({ color: '#f5cd30', roughness: 0.6 }), cuff = std({ color: '#1e3a8a', roughness: 0.8 });
  V.armR = new THREE.Group(); box(0.13, 0.13, 0.55, shirt, 0, -0.04, 0.33, V.armR, 0.12); box(0.14, 0.14, 0.05, cuff, 0, -0.01, 0.07, V.armR, 0.12); box(0.12, 0.12, 0.12, skin, 0, -0.02, 0.0, V.armR); V.armR.scale.setScalar(V.S); V.root.add(V.armR);
  V.armL = new THREE.Group(); box(0.11, 0.11, 0.6, shirt, -0.1, -0.06, 0.3, V.armL, 0.25, 0.55); box(0.12, 0.12, 0.05, cuff, -0.02, -0.01, 0.06, V.armL, 0.25, 0.55); box(0.11, 0.1, 0.12, skin, 0, 0, 0, V.armL); V.armL.scale.setScalar(V.S); V.root.add(V.armL);
  V.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('flash'), color: '#ffe3a1', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); V.flash.visible = false; V.flash.scale.set(0.3, 0.3, 1); V.scene.add(V.flash);
  V.scene.traverse(function (n) { if (n.material && n.material.isMeshStandardMaterial) n.material.envMapIntensity = 0.9; });
}
function setVMGun(instant) {
  var V = st.vm, key = wkey(st.me); if (V.key === key) return; V.key = key;
  if (V.gun) { V.holder.remove(V.gun.g); disposeTree(V.gun.g); }
  V.gun = buildGun(key, st.c.skin); V.gun.g.scale.setScalar(V.S); V.holder.add(V.gun.g); st.swapT = instant ? 0 : 0.45; st.spin = 0;
  if (key === 'rod') { V.gun.g.rotation.set(-0.55, 0.15, -0.3); V.gun.g.position.set(0.02, -0.08, 0.03); } else { V.gun.g.rotation.set(0, 0, 0); V.gun.g.position.set(0, 0, 0); }
}
function updateVM(dt) {
  var V = st.vm, me = st.me, w = W_(me), gun = V.gun; if (!gun) return;
  var S = V.S, ads = st.adsT, pos = new THREE.Vector3(0.155, -0.15, -0.35).lerp(new THREE.Vector3(0, -gun.sight * S, -0.26), ads);
  if (w.melee) pos.set(0.2, -0.24, -0.34);
  var mv = me.moving && me.onGround ? 1 : 0, bobA = (1 - ads * 0.85);
  pos.x += Math.sin(st.bob) * 0.008 * mv * bobA; pos.y += Math.abs(Math.cos(st.bob)) * 0.009 * mv * bobA - (me.onGround ? 0 : 0.014);
  st.swayX = (st.swayX || 0) * Math.pow(0.0001, dt); st.swayY = (st.swayY || 0) * Math.pow(0.0001, dt); pos.x -= clamp(st.swayX, -0.035, 0.035) * (1 - ads * 0.8); pos.y += clamp(st.swayY, -0.035, 0.035) * (1 - ads * 0.8);
  var ss = st.strafeS || 0, ld = st.land || 0; pos.x -= ss * 0.014 * bobA; pos.y -= ld * ld * 0.07 + (st.jumpK || 0) * 0.03;
  pos.z += st.recoil * 0.045; var rx = st.recoil * 0.22 - ld * 0.12 * (w.kind === 'sniper' || w.kind === 'rocket' || w.kind === 'rail' ? 1.6 : 1);
  if (me.reloadT > 0 && w.rel) { var dip = Math.sin(clamp(1 - me.reloadT / w.rel, 0, 1) * Math.PI); pos.y -= dip * 0.08; rx -= dip * 0.5; V.holder.rotation.z = dip * 0.6; } else V.holder.rotation.z = 0;
  if (st.swapT > 0) pos.y -= Math.sin(st.swapT / 0.45 * Math.PI / 2) * 0.24;
  if (st.throwT > 0) { var tk2 = Math.sin(st.throwT / 0.35 * Math.PI); pos.y -= tk2 * 0.16; rx += tk2 * 0.5; }
  var spr = st.sprintT || 0; if (spr > 0) { pos.y -= 0.05 * spr; pos.x -= 0.02 * spr; rx -= 0.45 * spr; }
  if (w.melee && st.swing > 0) { var sk = Math.sin((1 - st.swing / 0.32) * Math.PI); rx -= sk * 1.3; pos.x -= sk * 0.16; pos.z -= sk * 0.1; }
  V.holder.position.copy(pos); V.holder.rotation.x = rx; V.holder.rotation.y = w.melee ? 0 : 0.06 * (1 - ads) + 0.5 * spr; if (spr > 0 && !(me.reloadT > 0)) V.holder.rotation.z = 0.35 * spr;
  if (!w.melee) V.holder.rotation.z -= ss * 0.07 * (1 - ads);
  if (gun.spin) gun.spin.rotation.z += st.spin * dt * 40; plasmaTick(gun.plasma, st.t);
  V.armR.position.set(pos.x + 0.012, pos.y - 0.05, pos.z + 0.07); V.armR.rotation.x = rx * 0.6;
  V.armL.visible = gun.fg < -0.05 && !w.melee; if (V.armL.visible) { V.armL.position.set(pos.x - 0.012, pos.y - 0.02, pos.z + gun.fg * S); V.armL.rotation.set(rx * 0.6, 0, V.holder.rotation.z); }
  V.root.visible = !(w.scope && ads > 0.85) && me.alive;
  if (V.flash.visible) { V.flashT -= dt; if (V.flashT <= 0) V.flash.visible = false; }
}
function muzzleWorld() { var V = st.vm, p = new THREE.Vector3(); if (!V.gun || !V.root.visible) { st.camera.getWorldPosition(p); var d = new THREE.Vector3(); st.camera.getWorldDirection(d); return p.addScaledVector(d, 0.5).add(new THREE.Vector3(0, -0.15, 0)); } V.gun.tip.getWorldPosition(p); var scale = Math.tan(st.camera.fov * Math.PI / 360) / Math.tan(V.cam.fov * Math.PI / 360); p.x *= scale; p.y *= scale; return st.camera.localToWorld(p); }
function flashVM() { var V = st.vm, p = new THREE.Vector3(); V.gun.tip.getWorldPosition(p); V.flash.position.copy(p); V.flash.material.rotation = Math.random() * 6; var k = W_(st.me).kind, s = (k === 'shotgun' || k === 'rocket' ? 0.34 : k === 'rail' ? 0.3 : k === 'pistol' || k === 'revolver' ? 0.17 : 0.22) * V.S; V.flash.scale.set(s, s, 1); V.flash.material.color.set(k === 'rail' ? '#a5f3fc' : '#ffe3a1'); V.flash.visible = true; V.flashT = 0.04; st.fx.muzzleL.position.copy(st.camera.position); st.fx.muzzleL.intensity = 30; }

/* ============================================================ update ============================================================ */
var _fw = null;
/* touch helpers: is a bot under the crosshair (auto-shoot), and how close is the nearest one (aim slows down near bots) */
function nearestAim() {
  var me = st.me, best = { ang: 9, dist: 0, o: null }, cp = Math.cos(me.pitch), fx = -Math.sin(me.a) * cp, fy = Math.sin(me.pitch), fz = -Math.cos(me.a) * cp, ey = me.y + EYE; _fw = _fw || { x: 0, y: 0, z: 0 }; _fw.x = fx; _fw.y = fy; _fw.z = fz;
  st.ents.forEach(function (o) { if (o.me || !o.alive) return; var dx = o.x - me.x, dy = (o.y + 1.15) - ey, dz = o.z - me.z, dist = Math.hypot(dx, dy, dz); if (dist < 0.5) return; var ang = Math.acos(clamp((dx * _fw.x + dy * _fw.y + dz * _fw.z) / dist, -1, 1)); if (ang < best.ang && los(me.x, me.z, o.x, o.z, me.y + EYE, o.y + 1.2)) best = { ang: ang, dist: dist, o: o }; });
  return best;
}
function assistPull(dt) { /* mobile aim assist: pull the crosshair towards the nearest visible bot near it */
  var me = st.me, lv = st.c.assistT, w = W_(me); st.lookT = Math.max(0, (st.lookT || 0) - dt); if (!me.alive || w.melee) return;
  if (!(lv === 2 || st.touchMove || st.lookT > 0 || mouseDown || st.touchAim)) return;
  var cone = lv === 2 ? 0.34 : 0.2, n = nearestAim(); if (!n.o || n.o.inv > 0 || n.ang > cone || n.dist > w.rng) return;
  var o = n.o, dx = o.x - me.x, dz = o.z - me.z, dy = o.y + 1.2 - (me.y + EYE), ty = Math.atan2(-dx, -dz), tp = Math.atan2(dy, Math.hypot(dx, dz));
  var rate = (lv === 2 ? 3.2 : 1.5) * (0.35 + 0.65 * (1 - n.ang / cone)) * (st.camera.fov / st.c.fov) * dt;
  me.a += clamp(angDiff(me.a, ty), -rate, rate); me.pitch = clamp(me.pitch + clamp(tp - me.pitch, -rate * 0.7, rate * 0.7), -1.45, 1.45);
}
function onTarget(o) { /* does the crosshair ray actually pass through this bot's body or head? */
  var me = st.me, cp = Math.cos(me.pitch), fx = -Math.sin(me.a) * cp, fy = Math.sin(me.pitch), fz = -Math.cos(me.a) * cp, hh = fx * fx + fz * fz; if (hh < 1e-6) return false;
  var t = ((o.x - me.x) * fx + (o.z - me.z) * fz) / hh; if (t <= 0) return false; var py = me.y + EYE + fy * t - o.y;
  return Math.hypot(me.x + fx * t - o.x, me.z + fz * t - o.z) < 0.4 && py > 0.15 && py < 2.15;
}
function autoTarget() {
  var me = st.me, w = W_(me); if (!me.alive || st.swapT > 0 || me.reloadT > 0) return false;
  return st.ents.some(function (o) { if (o.me || !o.alive || o.inv > 0) return false; var d = Math.hypot(o.x - me.x, o.z - me.z); if (d < 0.5 || d > w.rng || (w.proj && d < 5)) return false; return onTarget(o) && los(me.x, me.z, o.x, o.z, me.y + EYE, o.y + 1.2); });
}
function update(dt, rdt) {
  st.t += dt; var me = st.me; evTick(dt);
  if (st.dmEnd) { st.dmEnd -= dt; if (st.dmEnd <= 0) { var lead = st.ents.slice().sort(function (a, b) { return score(b) - score(a); })[0]; finish(lead, true); return; } }
  st.ents.forEach(function (e) {
    var edt = !e.me && ev('slowmo') ? dt * 0.45 : dt; if (e.inv > 0) e.inv -= dt; if (e.boostT > 0) e.boostT -= dt; e.cd -= edt; e.shootAnim = Math.max(0, e.shootAnim - dt); e.hurtAnim = Math.max(0, e.hurtAnim - dt);
    if (e.alive && st.t - e.lastHurt > 4 && e.hp < 100) e.hp = Math.min(100, e.hp + 20 * dt);
    if (e.reloadT > 0) { e.reloadT -= edt; if (e.reloadT <= 0) { e.ammo[wkey(e)] = W_(e).mag; if (e.me) snd('reloaded', 0.7); } }
    if (!e.alive) { e.respawn -= dt; if (e.respawn <= 0) { spawn(e); if (e.me) { st.vm.key = null; setVMGun(true); } } }
  });
  st.dTick = (st.dTick || 0) - dt; if (st.dTick <= 0) { st.dTick = 0.5; st.ents.forEach(function (e) { if (e.D && e.D.auto) e.D = diffFor('auto', e.wsk != null ? e.wsk : st.skill); }); }
  /* player */
  if (st.vm.key !== wkey(me) && me.alive) setVMGun(false);
  st.swapT = Math.max(0, st.swapT - dt); st.swing = Math.max(0, st.swing - dt);
  var w = W_(me), wantAds = (rmb || st.touchAim) && me.alive && !w.melee && me.reloadT <= 0; st.adsT = clamp(st.adsT + (wantAds ? 1 : -1) * dt * 7, 0, 1);
  if (me.alive) {
    var fw = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), sw = (keys.d ? 1 : 0) - (keys.a ? 1 : 0), turn = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0);
    if (st.touchMove) { fw = -st.touchMove[1]; sw = st.touchMove[0]; }
    me.a -= turn * 2.4 * dt; if (st.touch && st.c.assistT) assistPull(dt);
    var lk = Math.min(1, dt * 8); st.strafeS = lerp(st.strafeS || 0, clamp(sw, -1, 1), lk); st.roll = lerp(st.roll || 0, -clamp(sw, -1, 1) * 0.02 * (1 - st.adsT), Math.min(1, dt * 7));
    var wantSprint = (keys.shift || st.touchSprint) && fw > 0.3 && !(mouseDown || st.autoFire) && st.adsT < 0.2; if (st.stam == null) st.stam = 1;
    if (wantSprint && st.stam > 0 && !st.stamLock) { st.stam = Math.max(0, st.stam - dt / 4); if (st.stam === 0) st.stamLock = true; me.sprinting = true; } else { me.sprinting = false; st.stamWait = wantSprint ? 0.6 : Math.max(0, (st.stamWait || 0) - dt); if (st.stamWait <= 0) st.stam = Math.min(1, st.stam + dt / 3); if (st.stam > 0.3 && !wantSprint) st.stamLock = false; }
    st.sprintT = clamp((st.sprintT || 0) + (me.sprinting ? 1 : -1) * dt * 6, 0, 1);
    var sp = SPEED * w.move * (1 - st.adsT * 0.35) * (me.radT > 0 ? 0.58 : 1) * (me.sprinting ? 1.45 : 1) * (ev('turbo') ? 1.7 : 1) * (st.adm.spd || 1) * gspd() * (inWater(me) ? 0.6 : 1), sa = Math.sin(me.a), ca = Math.cos(me.a), l = Math.max(1, Math.hypot(fw, sw));
    var vx = (-sa * fw + ca * sw) / l * sp, vz = (-ca * fw - sa * sw) / l * sp;
    if (st.multi && me.onSlide && me.onGround) { var S3 = me.onSlide, sdx = -S3.ux, sdz = -S3.uz, al = vx * sdx + vz * sdz; if (!me.slideV) snd('slide', 0.8); me.slideV = Math.min(16, Math.max(me.slideV || 0, 5) + 20 * dt); me.slideD = [sdx, sdz]; vx = sdx * me.slideV + (vx - al * sdx) * 0.3; vz = sdz * me.slideV + (vz - al * sdz) * 0.3; }
    if (st.kb) { vx += st.kb.x; vz += st.kb.z; st.kb.x *= Math.pow(0.02, dt); st.kb.z *= Math.pow(0.02, dt); if (Math.abs(st.kb.x) + Math.abs(st.kb.z) < 0.1) st.kb = null; }
    me.moving = Math.abs(fw) + Math.abs(sw) > 0.05 || !!me.slideV; if (me.moving || st.kb) moveEnt(me, vx * dt, vz * dt, false);
    if (st.multi) { var ld = vert3(me, dt, gravMul()); if (ld < -6) snd('land', 0.7); landHit(ld); me.onSlide = me.onGround && st.gk && st.gk.kind === 'slide' ? st.gk.rp : null; if (!me.onSlide && me.slideV) { st.kb = { x: me.slideD[0] * me.slideV * 0.7, z: me.slideD[1] * me.slideV * 0.7 }; me.slideV = 0; } } else {
    var gnd = groundAt(me.x, me.z, PR);
    if (me.y > gnd + 0.001 || me.vy > 0) { me.vy -= GRAV * gravMul() * dt; me.y += me.vy * dt; if (me.y <= gnd) { if (me.vy < -6) snd('land', 0.7); landHit(me.vy); me.y = gnd; me.vy = 0; me.onGround = true; } else me.onGround = false; } else { me.y = gnd; me.onGround = true; } }
    /* coyote time (you can still jump just after running off a ledge) and jump buffering (a jump pressed just before landing still happens) */
    if (me.onGround) { st.airT = 0; st.jumped = false; } else st.airT = (st.airT || 0) + dt;
    if (st.jumpBuf > 0) { st.jumpBuf -= dt; if (me.onGround) { st.jumpBuf = 0; doJump(); } }
    if (me.moving && me.onGround && !me.slideV) { st.bob += dt * 10 * w.move * (me.sprinting ? 1.35 : 1) * Math.sqrt(gspd()); st.stepT -= dt; if (st.stepT <= 0) { st.stepT = 0.36 / w.move / (me.sprinting ? 1.4 : 1) / Math.sqrt(gspd()); if (inWater(me)) { snd('splash', 0.5); sparks(new THREE.Vector3(me.x, 0.62, me.z), 5, '#bae6fd', 2.2, 1.2); } else snd('step', me.sprinting ? 0.75 : 0.6); } }
    st.autoFire = (st.touch ? st.c.autoShoot : st.c.autoShootPC) && !st.q ? autoTarget() : false; var firing = mouseDown || st.autoFire;
    if (w.spin) { st.spin = clamp(st.spin + (firing ? 1 : -1) * dt / w.spin, 0, 1); if (firing && st.spin < 1 && !st.spinS) { st.spinS = 1; snd('spin', 0.7); } if (!firing) st.spinS = 0; } else st.spin = 0;
    if (firing && (w.auto || w.beam)) tryFire(); else if (st.autoFire) tryFire();
    if (me.radT > 0) { me.radT -= dt; st.geigerT = (st.geigerT || 0) - dt; if (st.geigerT <= 0) { st.geigerT = rnd(0.03, 0.22); snd('geiger', 0.55); } if (me.radT <= 0) feed('☢ Radiation cleared', '#84cc16'); }
    if (st.burstLeft > 0) { st.burstT -= dt; if (st.burstT <= 0) { if (ammo(me) > 0) { st.burstLeft--; st.burstT = 0.065; if (!st.adm.inf) me.ammo[wkey(me)]--; fireShot(me, w); } else st.burstLeft = 0; } }
    if (me.autoRel > 0) { me.autoRel -= dt; if (me.autoRel <= 0) startReload(me); }
  }
  st.land = Math.max(0, (st.land || 0) - rdt * 3.2); st.jumpK = Math.max(0, (st.jumpK || 0) - rdt * 4); st.fovK = Math.max(0, (st.fovK || 0) - rdt * 3); st.killT = Math.max(0, (st.killT || 0) - rdt);
  if (!me.alive) { st.strafeS = 0; st.roll = 0; }
  st.recoil = Math.max(0, st.recoil - dt * 5); st.hitT = Math.max(0, st.hitT - dt); st.headT = Math.max(0, st.headT - dt); st.dmgT = Math.max(0, st.dmgT - dt); st.shake = Math.max(0, st.shake - dt * 2.2);
  st.ents.forEach(function (e) { if (!e.me && e.alive) { bot(e, ev('slowmo') ? dt * 0.45 : dt); botHop(e, dt); } });
  /* keep bodies apart so nobody stands inside anyone else */
  for (var ai = 0; ai < st.ents.length; ai++) for (var bi = ai + 1; bi < st.ents.length; bi++) { var A = st.ents[ai], Bq = st.ents[bi]; if (!A.alive || !Bq.alive || Math.abs(A.y - Bq.y) > 1.6) continue; var ox = A.x - Bq.x, oz = A.z - Bq.z, od = Math.hypot(ox, oz); if (od < 0.95) { if (od < 0.001) { ox = 1; oz = 0; od = 1; } var push = (0.95 - Math.max(od, 0.001)) * 0.5; moveEnt(A, ox / od * push, oz / od * push, !A.me); moveEnt(Bq, -ox / od * push, -oz / od * push, !Bq.me); } }
  st.ents.forEach(function (e) { if (!e.me) animChar(e, dt); });
  if (st.throwT > 0) st.throwT -= dt; st.nadeCD = Math.max(0, st.nadeCD - dt); if (st.radarT > 0) st.radarT -= dt; if (st.flashT > 0) st.flashT -= dt; if (st.shieldHit > 0) st.shieldHit -= dt;
  if (st.shieldT > 0) { st.shieldT -= dt; if (st.shieldT <= 0 && st.shieldHP > 0) { st.shieldHP = 0; feed('🛡 Your shield faded', '#7dd3fc'); } }
  if (st.strikeQ) { st.strikeQ = false; startStrike(); }
  nadeTick(dt); strikeTick(dt); modeTick(dt);
  /* rockets */
  for (var i = st.proj.length - 1; i >= 0; i--) {
    var p = st.proj[i]; p.life -= dt; p.m.position.addScaledVector(p.v, dt); var P = p.m.position, hit = P.y < 0.05 || p.life <= 0 || (st.M.roof && P.y > st.M.roof - 0.2) || P.y > 40;
    if (st.multi) hit = segHit(P, p.v, dt) || p.life <= 0 || (st.M.roof && P.y > st.M.roof - 0.2) || P.y > 40; else if (!hit && P.y < cellH(P.x, P.z)) hit = true;
    if (!hit) st.ents.forEach(function (o) { if (o !== p.own && o.alive && Math.hypot(o.x - P.x, o.z - P.z) < 0.7 && P.y > o.y && P.y < o.y + 2.3) hit = true; });
    p.trailT -= dt; if (p.trailT <= 0) { p.trailT = 0.03; smoke(P.clone(), 0.6, 0.7, '#cbd5e1'); sparks(P, 2, '#ffb347', 1.5); }
    if (hit) { explode(p); st.scene.remove(p.m); disposeTree(p.m); st.proj.splice(i, 1); }
  }
  st.feed = st.feed.filter(function (f) { return st.t - f.t < 6; });
  st.popups = st.popups.filter(function (f) { return st.t - f.t < 1.6; }); st.dnums = st.dnums.filter(function (f) { return st.t - f.t < 0.9; });
  if (st.banner && st.t - st.banner.t > 3) st.banner = null;
  updateFX(rdt); updateVM(dt);
}
function jump() { var me = st.me; if (!me.alive) return; if (!me.onGround && !(st.airT < 0.12 && me.vy <= 0 && !st.jumped)) { st.jumpBuf = 0.15; return; } doJump(); }
function doJump() { var me = st.me; me.vy = JUMPV * (st.adm.jump || 1); me.onGround = false; st.jumped = true; st.jumpBuf = 0; st.jumpK = 1; snd('jump', 0.6); }
/* a hard landing dips the camera and the gun, kicks up dust, and thuds harder the further you fell */
function landHit(vy) { if (!(vy < -5)) return; var k = clamp((-vy - 5) / 13, 0.15, 1); st.land = Math.max(st.land || 0, k); if (k > 0.45) { snd('land2', 0.4 + k * 0.5); sparks(new THREE.Vector3(st.me.x, st.me.y + 0.05, st.me.z), Math.round(6 + k * 12), '#cbd5e1', 2.5 + k * 2, 0.6); st.shake = Math.max(st.shake, k * 0.35); } }
function swapGun(to) { var me = st.me; if (st.mode !== 'dm' || me.slots.length < 2 || !me.alive) return; var n = to == null ? (me.slot + 1) % me.slots.length : to; if (n === me.slot || n >= me.slots.length) return; me.slot = n; me.reloadT = 0; st.burstLeft = 0; setVMGun(false); snd('swap', 0.7); }
function startReload(e) { var w = W_(e); if (!w.mag || e.reloadT > 0 || ammo(e) >= w.mag || !e.alive) return; e.reloadT = w.rel * (e.D ? e.D.fire : 1) * (ev('trigger') ? 0.3 : 1); e.autoRel = 0; if (e.me) { snd('reload', 0.7); st.burstLeft = 0; } }
function tryFire() {
  var me = st.me, w = W_(me); if (!me.alive || st.swapT > 0) return;
  if (w.melee) { if (me.cd > 0) return; me.cd = w.rate * rateMul(); st.swing = 0.32; st.shots++; snd('rod', 0.8); setTimeout(function () { if (st && st.me === me && me.alive && !st.q) melee(me, w); }, 110); return; }
  if (me.reloadT > 0 || me.cd > 0 || st.burstLeft > 0) return;
  if (w.spin && st.spin < 1) return;
  if (ammo(me) <= 0) { snd('empty', 0.8); me.cd = 0.25; startReload(me); return; }
  me.cd = w.rate * rateMul(); if (!st.adm.inf) me.ammo[wkey(me)]--; if (w.burst) { st.burstLeft = w.burst - 1; st.burstT = 0.065; }
  fireShot(me, w);
  if (ammo(me) <= 0) me.autoRel = 0.3;
}
function fireShot(me, w) {
  st.shots++; st.recoil = Math.min(1.2, st.recoil + (w.kind === 'sniper' || w.kind === 'rail' || w.kind === 'rocket' ? 1 : w.kind === 'shotgun' || w.kind === 'revolver' ? 0.8 : w.beam ? 0.04 : 0.32));
  var hv = { shotgun: 0.32, revolver: 0.26, sniper: 0.4, rail: 0.42, rocket: 0.36 }[w.kind]; if (hv) st.shake = Math.max(st.shake, hv * (1 - st.adsT * 0.5));
  if (!w.beam && !w.proj && w.kind !== 'rail' && (!w.auto || Math.random() < 0.6)) ejectShell(w.kind);
  if (!w.beam) { flashVM(); snd(w.kind, 0.9); } else if (!st.laserS || st.t - st.laserS > 0.09) { st.laserS = st.t; snd('laser', 0.9); }
  me.pitch = clamp(me.pitch + (w.beam ? 0.0005 : w.kind === 'sniper' || w.kind === 'rail' ? 0.035 : w.kind === 'shotgun' || w.kind === 'revolver' || w.kind === 'rocket' ? 0.03 : 0.008) * (1 - st.adsT * 0.4), -1.45, 1.45);
  syncCam(false); var cam = st.camera, mz = muzzleWorld();
  if (w.proj) { var dir = new THREE.Vector3(); cam.getWorldDirection(dir); var rm = rocketMesh(); rm.position.copy(mz).addScaledVector(dir, 0.3); rm.lookAt(rm.position.clone().add(dir)); st.scene.add(rm); st.proj.push({ m: rm, v: dir.multiplyScalar(w.proj), own: me, life: 4, w: w, trailT: 0 }); return; }
  var pel = w.pel || 1, spr = (w.aspr != null ? lerp(w.spr, w.aspr, st.adsT) : w.spr * (1 - st.adsT * 0.55)) * (me.moving ? 1.35 : 1) * (me.onGround ? 1 : 1.6), hitAny = false, headAny = false;
  var tan = Math.tan(cam.fov * Math.PI / 360), rc = st.ray || (st.ray = new THREE.Raycaster());
  /* the sniper gets a more forgiving hitbox: bot hit boxes grow for your sniper shots only, then go back to normal */
  var bigHB = w.kind === 'sniper';
  var targets = st.solids.slice(); st.ents.forEach(function (o) { if (!o.me && o.alive) { o.char.root.position.set(o.x, o.y, o.z); o.char.root.rotation.y = o.a; if (bigHB) { o.char.hit[0].scale.set(1.4, 1.08, 1.4); o.char.hit[1].scale.setScalar(1.3); } o.char.root.updateMatrixWorld(true); targets.push(o.char.hit[0], o.char.hit[1]); } });
  for (var i = 0; i < pel; i++) {
    var ang = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * Math.tan(spr), ndc = new THREE.Vector2(Math.cos(ang) * r / (tan * cam.aspect), Math.sin(ang) * r / tan);
    rc.setFromCamera(ndc, cam); rc.far = w.rng;
    var hits = rc.intersectObjects(targets, false), end = null, hitBots = {};
    for (var h = 0; h < hits.length; h++) {
      var H = hits[h], bot = null; st.ents.forEach(function (o) { if (o.char && (o.char.hit[0] === H.object || o.char.hit[1] === H.object)) bot = o; });
      if (bot) { if (hitBots[bot.name]) continue; hitBots[bot.name] = 1; var head = H.object.userData.part === 'head', fall = w.pel ? clamp(1.25 - H.distance / w.rng, 0.25, 1) : 1, dmg = w.dmg * fall * (head ? w.head : 1); hitAny = true; if (head) headAny = true; sparks(H.point, 6, head ? '#fde047' : '#fca5a5', 3); st.dnums.push({ p: H.point.clone(), v: Math.round(dmg * (me.boostT > 0 ? 1.3 : 1)), t: st.t, head: head }); damage(bot, dmg, me, head); end = H.point; if (!w.pierce) break; }
      else { end = H.point; if (H.face) { var n = H.face.normal.clone(); if (!H.object.isInstancedMesh) n.transformDirection(H.object.matrixWorld); decal(H.point, n); sparks(H.point.clone().addScaledVector(n, 0.05), 5, '#ffd27a', 3); } break; }
    }
    if (!end) end = rc.ray.origin.clone().addScaledVector(rc.ray.direction, w.rng);
    if (ev('boom') && i === 0) miniBoom(end, me);
    if (w.beam) { var F = st.fx; F.beam.position.copy(mz).add(end).multiplyScalar(0.5); F.beam.lookAt(end); F.beam.scale.set(0.035, 0.035, mz.distanceTo(end)); F.beam.material.opacity = 0.9; F.beam.visible = true; st.beamT = 0.08; sparks(end, 2, '#f0abfc', 2); }
    else if (w.kind === 'rail') { tracer(mz, end, '#67e8f9', 0.05, 0.35); for (var s = 0; s < 6; s++) sparks(mz.clone().lerp(end, s / 6), 3, '#a5f3fc', 1); }
    else if (i < 3 || Math.random() < 0.4) tracer(mz, end, '#ffe08a', 0.012, 0.06);
  }
  if (bigHB) st.ents.forEach(function (o) { if (o.char) { o.char.hit[0].scale.setScalar(1); o.char.hit[1].scale.setScalar(1); o.char.root.updateMatrixWorld(true); } });
  if (hitAny) { st.hits++; st.hitT = 0.16; if (headAny) { st.headT = 0.25; snd('head', 0.8); } else snd('hit', 0.6); }
}
function rocketMesh() { var rm = new THREE.Group(); cyl(0.07, 0.07, 0.5, std({ color: '#5d6b3d', roughness: 0.6 }), 0, 0, 0, rm, Math.PI / 2); cyl(0, 0.07, 0.18, std({ color: '#b91c1c', roughness: 0.5 }), 0, 0, 0.34, rm, Math.PI / 2); var gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: T('glowdot'), color: '#ffb347', blending: THREE.AdditiveBlending, depthWrite: false })); gl.scale.set(0.9, 0.9, 1); gl.position.z = -0.32; rm.add(gl); return rm; }
function melee(me, w) { var best = null, bd = 99; st.ents.forEach(function (o) { if (o.me || !o.alive) return; var d = Math.hypot(o.x - me.x, o.z - me.z), ang = Math.abs(angDiff(me.a, Math.atan2(-(o.x - me.x), -(o.z - me.z)))); if (d < w.melee && ang < 0.7 && d < bd) { bd = d; best = o; } }); if (best) { st.hits++; st.hitT = 0.16; sparks(new THREE.Vector3(best.x, 1.3, best.z), 20, '#fde047', 5); damage(best, w.dmg, me, false); snd('head', 0.8); } }
function explode(p) {
  var P = p.m.position, w = p.w, vol = clamp(1.5 - Math.hypot(P.x - st.me.x, P.z - st.me.z) / 30, 0.1, 1); snd('boom', vol); boom(P.clone(), w.splash * 0.75);
  st.ents.forEach(function (o) { if (!o.alive) return; var d = Math.hypot(o.x - P.x, (o.y + 1) - P.y, o.z - P.z); if (d < w.splash && los(P.x, P.z, o.x, o.z, P.y, o.y + 1.1)) { var dm = w.dmg * (1 - d / w.splash * 0.65) * (o === p.own ? 0.35 : 1); if (o.me) { var kx = (o.x - P.x) / (d || 1), kz = (o.z - P.z) / (d || 1), k = 1 - d / w.splash; o.vy = Math.max(o.vy, 10 * k + (o === p.own ? 3 : 0)); o.onGround = false; st.kb = { x: kx * 9 * k, z: kz * 9 * k }; } if (p.own.me && o !== p.own) { st.hitT = 0.16; st.dnums.push({ p: new THREE.Vector3(o.x, o.y + 2, o.z), v: Math.round(dm), t: st.t }); } damage(o, dm, p.own, false); } });
}
/* ---------- bots ---------- */
function bot(e, dt) {
  var D = e.D, w = W_(e), best = null, bd = 1e9, wet = wetAt(e.x, e.z) ? 0.6 : 1; if (e.blind > 0) e.blind -= dt;
  if (!(e.blind > 0)) st.ents.forEach(function (o) { if (o === e || !o.alive || (st.play === 'melt' && !o.me)) return; var d = Math.hypot(o.x - e.x, o.z - e.z); if (d > D.vis * CELL) return; var ang = Math.abs(angDiff(e.a, Math.atan2(-(o.x - e.x), -(o.z - e.z)))); var aware = ang < 1.15 || (e.lastAtk === o && st.t - e.lastHurt < 2.5) || d < 6; if (!aware || !los(e.x, e.z, o.x, o.z, e.y + 1.5, o.y + 1.3)) return; var sc = d - (o.me ? 3 : 0); if (sc < bd) { bd = sc; best = o; } });
  if (e.reloadT <= 0 && w.mag && ammo(e) <= 0) startReload(e);
  if (best) {
    if (e.tgt !== best) { e.tgt = best; e.seenT = st.t; }
    var ta = Math.atan2(-(best.x - e.x), -(best.z - e.z)), da = angDiff(e.a, ta); e.a += clamp(da, -D.turn * dt, D.turn * dt);
    var d = Math.hypot(best.x - e.x, best.z - e.z), want = (w.melee ? 0.3 : w.kind === 'shotgun' ? 3 : w.kind === 'sniper' || w.kind === 'rail' ? 10 : w.kind === 'rocket' ? 7 : 5.5) * CELL * 0.5;
    e.strafeT -= dt; if (e.strafeT <= 0) { e.strafe = Math.random() < 0.5 ? -1 : 1; e.strafeT = rnd(0.5, 1.4); }
    var fwd = d > want + 3 ? 1 : d < want - 4 ? -0.7 : 0, side = w.melee ? 0.25 * e.strafe : e.strafe, sa = Math.sin(e.a), ca = Math.cos(e.a), sp = D.spd * CELL * 0.92 * botSpd() * (w.melee ? 1.25 : 1) * w.move * wet;
    var ox = e.x, oz = e.z; moveEnt(e, (-sa * fwd + ca * side) * sp * dt * 0.8, (-ca * fwd - sa * side) * sp * dt * 0.8, true); e.moving = Math.hypot(e.x - ox, e.z - oz) > 0.002; if (!e.moving) e.strafe = -e.strafe;
    if (st.t - e.seenT > D.react && Math.abs(da) < 0.3 && e.cd <= 0 && e.reloadT <= 0) botFire(e, best, d);
    if (e.burstLeft > 0) { e.burstT -= dt; if (e.burstT <= 0 && ammo(e) > 0) { e.burstLeft--; e.burstT = 0.08; e.ammo[wkey(e)]--; botShot(e, best, d); } }
    e.lastSeen = [best.x, best.z, best.y];
  } else {
    e.tgt = null;
    if (st.play === 'melt') { e.rp = (e.rp || 0) - dt; if (e.rp <= 0) { e.rp = 2.5; e.path = []; } }
    if (!e.path.length) { var t = e.blind > 0 ? randFloor() : st.play === 'melt' && st.me.alive ? [st.me.x, st.me.z, st.me.y] : st.play === 'koth' && st.hill && Math.random() < 0.8 ? hillPoint() : e.lastSeen && Math.random() < 0.6 ? e.lastSeen : randFloor(); e.lastSeen = null; e.path = bfs(e.x, e.z, t[0], t[1], e.y, t[2]); if (!e.path.length) { var r2 = randFloor(); e.path = bfs(e.x, e.z, r2[0], r2[1], e.y, r2[2]); } }
    var n = e.path[0]; if (n) { var ang2 = Math.atan2(-(n[0] - e.x), -(n[1] - e.z)); e.a += clamp(angDiff(e.a, ang2), -D.turn * dt, D.turn * dt); var ox2 = e.x, oz2 = e.z, sp2 = D.spd * CELL * 0.92 * botSpd() * w.move * wet * (e.blind > 0 ? 0.45 : 1) * (e.onSlide ? 2 : 1); moveEnt(e, -Math.sin(ang2) * sp2 * dt, -Math.cos(ang2) * sp2 * dt, true); e.moving = true; if (Math.hypot(n[0] - e.x, n[1] - e.z) < 0.6 && (n[2] == null || Math.abs(n[2] - e.y) < 1.6)) e.path.shift(); if (Math.hypot(e.x - ox2, e.z - oz2) < 0.001) { e.stuckT += dt; if (e.stuckT > 0.6) { e.path = []; e.stuckT = 0; } } else e.stuckT = 0; }
    if (w.mag && ammo(e) < w.mag * 0.5 && e.reloadT <= 0) startReload(e);
  }
}
function botMuzzle(e) { var p = new THREE.Vector3(); if (e.char.tipObj) e.char.tipObj.getWorldPosition(p); else p.set(e.x, 1.4, e.z); return p; }
function botFire(e, t, d) {
  var w = W_(e); e.cd = w.rate * e.D.fire * rateMul(); e.shootAnim = 0.14;
  var vol = clamp(1.4 - Math.hypot(e.x - st.me.x, e.z - st.me.z) / 40, 0.05, 0.75);
  if (w.melee) { if (d <= w.melee) { snd('rod', vol); damage(t, w.dmg, e, false); } return; }
  if (ammo(e) <= 0) { startReload(e); return; } e.ammo[wkey(e)]--;
  snd(w.kind, vol);
  var mz = botMuzzle(e);
  if (!w.beam) flashAt(mz, w.kind === 'shotgun' || w.kind === 'rocket' ? 1 : 0.7);
  if (w.proj) { var tp = new THREE.Vector3(t.x + rnd(-1, 1) * (1 - e.D.acc) * 2, t.y + 0.3, t.z + rnd(-1, 1) * (1 - e.D.acc) * 2), dir = tp.sub(mz).normalize(), rm = rocketMesh(); rm.position.copy(mz); rm.lookAt(mz.clone().add(dir)); st.scene.add(rm); st.proj.push({ m: rm, v: dir.multiplyScalar(w.proj * 0.8), own: e, life: 4, w: w, trailT: 0 }); return; }
  if (w.burst) { e.burstLeft = w.burst - 1; e.burstT = 0.08; }
  botShot(e, t, d, mz);
}
function botShot(e, t, d, mz) {
  var w = W_(e); if (!t.alive) return; mz = mz || botMuzzle(e);
  var pel = w.pel || 1, mv = t.moving ? 0.82 : 1, dc = d / CELL, df = clamp(1.15 - d / w.rng, 0.12, 1), p = clamp((e.D.acc * (1 - w.spr * 2) * df * mv * (t.me ? 1 : 1.1) + (dc < 3 ? 0.12 : 0)) * missMul(), 0.02, 0.92), dmg = 0, head = false;
  for (var i = 0; i < pel; i++) if (Math.random() < p) { var hd = Math.random() < 0.24 * e.D.acc; dmg += w.dmg * (hd ? w.head : 1); if (hd) head = true; }
  var tgt = new THREE.Vector3(t.x, t.y + (t.me ? EYE - 0.3 : 1.25), t.z); if (!dmg) { tgt.x += rnd(-1.2, 1.2); tgt.y += rnd(-0.6, 0.9); tgt.z += rnd(-1.2, 1.2); }
  if (w.beam) tracer(mz, tgt, '#f0abfc', 0.03, 0.06); else if (w.kind === 'rail') tracer(mz, tgt, '#67e8f9', 0.05, 0.35); else tracer(mz, tgt, '#ffe08a', 0.012, 0.06);
  if (ev('boom')) miniBoom(tgt, e, true);
  if (dmg) damage(t, dmg, e, head);
}
function animChar(e, dt) {
  var ch = e.char; if (!ch || !e.alive) return; ch.root.position.set(e.x, e.y, e.z); ch.root.rotation.y = e.a;
  e.ph += dt * (e.moving ? 11 * Math.sqrt(gspd()) : 0); var sw = e.moving ? Math.sin(e.ph) * 0.75 : ch.legs[0].rotation.x * 0.8;
  ch.legs[0].rotation.x = sw; ch.legs[1].rotation.x = -sw;
  ch.aim = lerp(ch.aim, e.tgt ? 1 : 0, Math.min(1, dt * 8));
  var melee = W_(e).melee, A = ch.arms[1], B = ch.arms[0];
  A.rotation.x = lerp(0.75 + sw * 0.12, Math.PI / 2 - 0.06, ch.aim) + (e.shootAnim > 0 ? 0.15 : 0); A.rotation.y = 0.08 * ch.aim;
  if (melee) { A.rotation.x = e.shootAnim > 0 ? 2.6 - (0.14 - e.shootAnim) * 12 : lerp(0.5 + sw * 0.2, 1.2, ch.aim); B.rotation.x = -sw * 0.8; B.rotation.y = 0; }
  else { B.rotation.x = lerp(-sw * 0.8, Math.PI / 2 - 0.25, ch.aim); B.rotation.y = -0.5 * ch.aim; }
  ch.body.position.y = e.moving ? Math.abs(Math.sin(e.ph)) * 0.05 : 0;
  ch.shield.visible = e.inv > 0; if (ch.shield.visible) ch.shield.material.opacity = 0.12 + Math.sin(st.t * 12) * 0.06;
  var hurt = e.hurtAnim > 0 ? 0.9 : 0, gk = (st.darkK || 0) * 0.6; if (!e.colC) e.colC = new THREE.Color(e.col); ch.mats.forEach(function (m) { m.emissive.setRGB(hurt + e.colC.r * gk, hurt * 0.55 + e.colC.g * gk, hurt * 0.45 + e.colC.b * gk); });
  e.flinch = Math.max(0, (e.flinch || 0) - dt * 5); var fk = e.flinch * e.flinch; ch.body.rotation.x = -fk * (e.flinchHead ? 0.55 : 0.3); ch.body.rotation.z = fk * 0.12 * Math.sin(e.ph * 3 + e.x);
  if (ev('disco') && !e.tgt) { var bt = Math.sin(st.t * 13.6); ch.body.rotation.y = st.t * 6; ch.body.position.y = Math.abs(bt) * 0.25; ch.arms[0].rotation.x = 2.7 + bt * 0.4; ch.arms[1].rotation.x = 2.7 - bt * 0.4; } else ch.body.rotation.y = 0;
  setCharGun(e);
}

/* ---------- damage, kills, skill ---------- */
function damage(v, amt, by, head) {
  if (!v.alive || v.inv > 0 || !st || st.result || st.slow > 0) return; if (v.me && st.adm.god) return; if (ev('glass')) amt *= 3; if (by && by.boostT > 0) amt *= 1.3; if (v.me && st.shieldHP > 0) { var ab = Math.min(st.shieldHP, amt); st.shieldHP -= ab; amt -= ab; st.shieldHit = 0.25; snd('shieldhit', 0.6); if (st.shieldHP <= 0) { st.shieldHP = 0; feed('🛡 Shield broken!', '#7dd3fc'); } if (amt <= 0) { v.lastHurt = st.t; return; } } v.hp -= amt; v.lastHurt = st.t; v.lastAtk = by; v.hurtAnim = 0.12;
  if (v.me) { st.dmgT = 0.45; st.dmgFrom = Math.atan2(-(by.x - v.x), -(by.z - v.z)); st.shake = Math.max(st.shake, 0.25); }
  else if (by && by !== v) { /* bots flinch and get shoved back a touch when hit */ var fx = v.x - by.x, fz = v.z - by.z, fl = Math.hypot(fx, fz) || 1, fk = clamp(amt / 60, 0.25, 1); v.flinch = Math.max(v.flinch || 0, fk); v.flinchHead = head; if (v.hp > 0) moveEnt(v, fx / fl * fk * 0.22, fz / fl * fk * 0.22, true); }
  if (v.hp <= 0) kill(v, by, head);
}
function kill(v, by, head) {
  v.alive = false; v.hp = 0; v.deaths++; v.respawn = 3; v.reloadT = 0; v.burstLeft = 0; v.boostT = 0;
  if (st.play === 'melt') { if (v.me) st.lives--; else v.respawn = 1e9; }
  if (v.me) { st.deaths++; st.killer = by; st.lifeK = 0; st.mkN = 0; snd('death', 0.8); if (by && !by.me) st.skill = clamp(st.skill - 0.022, 0.03, 0.98); mouseDown = false; st.burstLeft = 0; }
  else { breakApart(v, by); snd('death', clamp(1.2 - Math.hypot(v.x - st.me.x, v.z - st.me.z) / 40, 0.1, 0.7)); }
  if (by === v) { feed(v.name + ' blew themselves up', '#9aa6bb'); if (st.play === 'melt') { if (v.me && st.lives <= 0) finish(null, false, 'lives'); else if (!v.me && !st.ents.some(function (e) { return !e.me && e.alive; })) waveCleared(); } return; }
  if (st.play === 'melt' && v.me && st.lives <= 0) { by.kills++; feed(by.name + '  [' + W_(by).n + ']  ' + v.name, '#f87171'); finish(null, false, 'lives'); return; }
  by.kills++; var w = W_(by), fin = isFinal(by), wn = st.killWith ? KW[st.killWith] : w.n;
  feed(by.name + '  [' + wn + ']' + (head ? ' 🎯' : '') + '  ' + v.name, by.me ? '#fde047' : v.me ? '#f87171' : '#cbd5e1');
  if (by.me) { st.kills++; if (head) st.heads++; var gkk = st.killWith || wkey(by); st.gunKills[gkk] = (st.gunKills[gkk] || 0) + 1; if (st.killWith === 'frag') { st.grenKills++; chal('nade', 1); } chal('kills', 1); if (head) chal('heads', 1); if (st.c.map === 'pond') chal('pond', 1); coin('g', (10 + (head ? 5 : 0)) * (ev('gold') ? 3 : 1)); st.cxp += 20 + (head ? 5 : 0); st.skill = clamp(st.skill + 0.016 + (head ? 0.006 : 0), 0.03, 0.98); st.popups.push({ t: st.t, s: (head ? 'HEADSHOT · ' : 'ELIMINATED · ') + v.name, sub: '+' + (10 + (head ? 5 : 0)) + ' coins' }); snd('kill', 0.9); killJuice(head); }
  if (fin) { finish(by); return; }
  if (st.play === 'dm' && by.kills >= st.c.dmKills) { finish(by, true); return; }
  if (st.play === 'melt' && !v.me) { st.core = Math.max(0, st.core - 2); if (!st.ents.some(function (e) { return !e.me && e.alive; })) waveCleared(); }
  if (by.me && !st.noQ) setTimeout(function () { if (st && !st.result && st.slow <= 0) askQ(); }, 420);
  else if (st.mode === 'gun') { if (Math.random() < by.D.ans) { by.tier++; feed(by.name + ' answered right: ' + W_(by).n, '#93a3bd'); if (isFinal(by)) st.banner = { t: st.t, s: '⚠ ' + by.name + ' has the golden control rod!', c: '#f5c542' }; } else feed(by.name + ' got their question wrong', '#64748b'); }
}
/* your kills: a tiny freeze, a zoom punch, a red kill marker, and a callout for multi-kills (kills close together) and streaks (kills without dying) */
var MKN = ['', '', 'DOUBLE KILL', 'TRIPLE KILL', 'QUAD KILL', 'RAMPAGE'], STRK = { 3: ['KILLING SPREE', '#fb923c'], 5: ['ON FIRE', '#f97316'], 8: ['UNSTOPPABLE', '#ef4444'], 12: ['NUCLEAR', '#a3e635'], 16: ['CRITICAL MASS', '#e879f9'] };
function killJuice(head) {
  st.hitStop = head ? 0.09 : 0.06; st.fovK = 1; st.killT = 0.45; st.shake = Math.max(st.shake, 0.18);
  st.lifeK = (st.lifeK || 0) + 1; st.mkN = st.t - (st.mkT == null ? -99 : st.mkT) < 4 ? (st.mkN || 0) + 1 : 1; st.mkT = st.t;
  var mk = st.mkN >= 2 ? MKN[Math.min(st.mkN, 5)] : '', sk = STRK[st.lifeK];
  if (mk || sk) { st.ann = { t: st.t, s: mk || sk[0], c: mk ? (st.mkN >= 4 ? '#f472b6' : st.mkN === 3 ? '#fb923c' : '#fde047') : sk[1], sub: mk && sk ? sk[0] + ' · ' + st.lifeK + ' in a row' : st.lifeK >= 3 ? st.lifeK + ' kills without dying' : '' }; sndMK(Math.max(st.mkN, sk ? 2 + Math.floor(st.lifeK / 4) : 0), 0.9); }
}
function coin(kind, n) { if (kind === 'q') st.qc += n; else st.gc += n; st.coins = st.gc + st.qc; }
function qMult() { return st.asked ? 0.5 + st.right / st.asked : 1; }
function feed(t, col) { st.feed.unshift({ t: st.t, s: t, c: col }); if (st.feed.length > 6) st.feed.length = 6; }

/* ============================================================ events: short bursts of chaos ============================================================ */
var EVENTS = {
  zoomies: { n: 'ZOOMIES', ic: '⚡', d: 'The bots have had far too much coffee', col: '#facc15' },
  trigger: { n: 'TRIGGER HAPPY', ic: '🔫', d: 'Everyone shoots twice as fast and reloads in a flash', col: '#f97316' },
  moon: { n: 'MOON GRAVITY', ic: '🌙', d: 'Jump! Everything floats, bots included', col: '#c4b5fd' },
  bighead: { n: 'BIG HEAD MODE', ic: '🎈', d: 'Massive heads. Easy headshots', col: '#f472b6' },
  tiny: { n: 'HONEY, I SHRUNK THE BOTS', ic: '🐜', d: 'The bots are tiny and hard to hit', col: '#86efac' },
  rockets: { n: 'ROCKET PARTY', ic: '🚀', d: 'Everyone gets a rocket launcher', col: '#ef4444' },
  roulette: { n: 'GUN ROULETTE', ic: '🎰', d: 'Everyone\'s gun changes every 6 seconds', col: '#a78bfa' },
  turbo: { n: 'TURBO', ic: '🏎️', d: 'Everyone is super fast', col: '#38bdf8' },
  boom: { n: 'EXPLOSIVE AMMO', ic: '💥', d: 'Every shot goes boom', col: '#fb923c' },
  dark: { n: 'LIGHTS OUT', ic: '🔦', d: 'The power has failed. The bots glow', col: '#93c5fd' },
  glass: { n: 'GLASS CANNONS', ic: '🥚', d: 'Everything does triple damage', col: '#fde68a' },
  slowmo: { n: 'SLOW-MO BOTS', ic: '🐌', d: 'The bots are moving through treacle', col: '#5eead4' },
  disco: { n: 'DISCO FEVER', ic: '🪩', d: 'The bots can\'t stop dancing', col: '#e879f9' },
  gold: { n: 'GOLD RUSH', ic: '💰', d: 'Triple coins for every kill', col: '#fde047' }
};
function ev(k) { return !!(st && st.event && st.event.key === k); }
function rateMul() { return ev('trigger') ? 0.5 : 1; }
function botSpd() { return (ev('zoomies') ? 2.2 : 1) * (ev('turbo') ? 1.7 : 1) * gspd(); }
/* the speed slider, and how much worse the bots aim at high speed (about half as accurate at 2x, a quarter at 3x) */
function gspd() { return (st && st.c && st.c.gspd) || 1; }
function missMul() { var g = gspd(); return g > 1 ? 1 / Math.pow(g, 1.3) : 1; }
function gravMul() { return (ev('moon') ? 0.3 : 1) * (st.adm.grav || 1); }
function evGap() { var m = st.c.events; return m === 'nonstop' ? rnd(1, 2) : m === 'chaos' ? rnd(28, 40) : rnd(65, 100); }
function startEvent(key) {
  if (st.event) endEvent(true);
  var keys = Object.keys(EVENTS); if (!key || !EVENTS[key]) { var pool = keys.filter(function (k) { return k !== st.lastEv; }); key = pick(pool); }
  var E = EVENTS[key]; st.event = { key: key, t: st.c.events === 'nonstop' ? 15 : 25, E: E }; st.lastEv = key;
  st.banner = { t: st.t, s: E.ic + ' EVENT: ' + E.n, c: E.col, sub: E.d }; feed(E.ic + ' Event: ' + E.n + '! ' + E.d, E.col); snd('win', 0.6);
  st.ents.forEach(function (e) { if (!e.char) return; if (key === 'bighead') { e.char.head.scale.setScalar(2.5); e.char.hit[1].scale.setScalar(2.5); e.char.hit[1].position.y = 2.0; } if (key === 'tiny') e.char.root.scale.setScalar(0.5); });
  if (key === 'rockets') { st.evGun = function () { return 'rocket'; }; }
  if (key === 'roulette') { st.roul = {}; st.roulT = 0; st.evGun = function (e) { return st.roul[e.name]; }; }
  if (key === 'trigger') st.ents.forEach(function (e) { e.reloadT = Math.min(e.reloadT, 0.3); });
}
function endEvent(quiet) {
  var e0 = st.event; if (!e0) return; st.event = null; st.evGun = null;
  st.ents.forEach(function (e) { if (!e.char) return; e.char.head.scale.setScalar(1); e.char.hit[1].scale.setScalar(1); e.char.hit[1].position.y = 1.97; e.char.root.scale.setScalar(1); e.char.body.rotation.y = 0; if (e.y > 0 && !e.me) { e.vy = Math.min(e.vy, 0); } });
  if (st.hemiL) { st.hemiL.color.copy(st.hemiBase.c); st.hemiL.intensity = st.hemiBase.i; }
  if (!quiet) feed(e0.E.ic + ' ' + e0.E.n + ' is over', '#9aa6bb');
}
function evTick(dt) {
  if (st.event) {
    st.event.t -= dt; var k = st.event.key;
    if (k === 'roulette') { st.roulT -= dt; if (st.roulT <= 0) { st.roulT = 6; st.ents.forEach(function (e) { st.roul[e.name] = pick(SHOP); }); snd('swap', 0.8); feed('🎰 Guns shuffled!', '#a78bfa'); } }
    if (k === 'disco' && st.hemiL) { st.hemiL.color.setHSL((st.t * 0.4) % 1, 0.9, 0.62); st.hemiL.intensity = st.hemiBase.i * 1.5; st.beatT = (st.beatT || 0) - dt; if (st.beatT <= 0) { st.beatT = 0.46; snd('beat', 0.5); } }
    if (st.event.t <= 0) { endEvent(); st.evNext = evGap(); }
  } else if (st.c.events !== 'off' && st.evNext > 0) { st.evNext -= dt; if (st.evNext <= 0) startEvent(); }
}
function botHop(e, dt) {
  if (st.multi) { if (ev('moon') && e.onGround && Math.random() < dt * 0.8) { e.vy = 6 + Math.random() * 3; e.onGround = false; } vert3(e, dt, ev('moon') ? 0.3 : 1); e.onSlide = e.onGround && st.gk && st.gk.kind === 'slide'; return; }
  if (ev('moon') && e.y <= 0 && Math.random() < dt * 0.8) e.vy = 6 + Math.random() * 3;
  if (e.y > 0 || e.vy > 0) { e.vy -= GRAV * (ev('moon') ? 0.3 : 1) * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; } }
}
function miniBoom(p, by, visualOnly) {
  if (st.t - (st.lastMini || -9) < 0.07) return; st.lastMini = st.t;
  boom(p.clone(), 1.6); snd('boom', clamp(1.2 - Math.hypot(p.x - st.me.x, p.z - st.me.z) / 30, 0.05, 0.45));
  if (visualOnly) return;
  st.ents.forEach(function (o) { if (o === by || !o.alive) return; var d = Math.hypot(o.x - p.x, (o.y + 1) - p.y, o.z - p.z); if (d < 2.6) damage(o, 30 * (1 - d / 2.6 * 0.5), by, false); });
}

/* ============================================================ modes, grenades, streak rewards, water, dailies, skins, stats ============================================================ */
var KW = { frag: 'Frag grenade', strike: 'Air strike' };
function score(e) { return st.play === 'koth' ? e.pts : e.kills; }
function wetAt(x, z) { if (!st || !st.water) return false; var ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); return !!(st.water[iz] && st.water[iz][ix]); }
function inWater(e) { return e.y < 0.4 && wetAt(e.x, e.z); }

/* ---------- daily challenges: 3 a day, the same on every device ---------- */
function dayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function chalDef(id) { for (var i = 0; i < CHAL.length; i++) if (CHAL[i].id === id) return CHAL[i]; return null; }
function pickDaily(day) { var h = conHash('daily:' + day), out = [], guard = 0; while (out.length < 3 && guard++ < 300) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; var id = CHAL[(h >>> 8) % CHAL.length].id; if (out.indexOf(id) < 0) out.push(id); } return out; }
function dailyFix(c) { var day = dayKey(); if (!c.daily || c.daily.day !== day || !Array.isArray(c.daily.list) || c.daily.list.some(function (d) { return !chalDef(d.id); })) c.daily = { day: day, list: pickDaily(day).map(function (id) { return { id: id, p: 0, done: false }; }) }; }
function dailyHTML(c) { return c.daily.list.map(function (d) { var C = chalDef(d.id); return '<div class="' + (d.done ? 'dn' : '') + '"><b><span class="t">' + (d.done ? '✅ ' : '') + esc(C.t) + '</span><span>🪙 ' + C.r + '</span></b><i><em style="width:' + Math.round(clamp(d.p / C.n, 0, 1) * 100) + '%"></em></i><small>' + (d.done ? 'Done! Coins added.' : Math.floor(Math.min(d.p, C.n)) + ' / ' + C.n) + '</small></div>'; }).join(''); }
function chal(id, n) {
  if (!st || !st.daily) return;
  st.daily.list.forEach(function (d) { if (d.id !== id || d.done) return; var C = chalDef(id); d.p = C.max ? Math.max(d.p, n) : d.p + n; if (d.p >= C.n) { d.done = true; d.p = C.n; st.dailyCoins += C.r; feed('✅ Daily challenge done: ' + C.t + '  +' + C.r + ' coins', '#4ade80'); snd('up', 0.7); } });
}

/* ---------- weak-topic practice: questions you got wrong come back more often ---------- */
function weakCount(c) { return Object.keys(c.weak || {}).filter(function (k) { return c.weak[k] && c.weak[k].n > 0; }).length; }
function weakPool(c) { var out = [], seen = {}; API.tracks().forEach(function (t) { t.levels.forEach(function (l) { if (!l.q) return; API.questions(t.id, l.lv).forEach(function (q) { if (c.weak[q.k] && c.weak[q.k].n > 0 && !seen[q.k]) { seen[q.k] = 1; q._tr = t.id; out.push(q); } }); }); }); return out; }
function weakNote(q, ok) { var w = st.weak[q.k]; if (ok) { if (w) { w.n -= 1; if (w.n <= 0) { delete st.weak[q.k]; return 'fixed'; } return 'better'; } return ''; } st.weak[q.k] = { n: Math.min(6, (w ? w.n : 0) + 2), s: q.src || '' }; return ''; }

/* ---------- answer-streak rewards: 3 = radar, 5 = shield, 7 = air strike (then again at 10, 12, 14…) ---------- */
function streakReward(s) {
  var r = s % 7;
  if (s >= 3 && r === 3) { st.radarT = 12; st.rewardBanner = { s: '📡 RADAR PING: every bot shown for 12 s', c: '#22d3ee' }; st.rewardSnd = 'radar'; return '📡 ' + s + ' in a row: <b style="display:inline">radar ping</b>. Every bot shows on your map and through walls for 12 seconds.'; }
  if (s >= 5 && r === 5) { st.shieldHP = 60; st.shieldT = 40; st.rewardBanner = { s: '🛡 SHIELD: blocks the next 60 damage', c: '#7dd3fc' }; st.rewardSnd = 'shield'; return '🛡 ' + s + ' in a row: <b style="display:inline">shield</b>. It soaks up the next 60 damage.'; }
  if (s >= 7 && r === 0) { st.strikeQ = true; st.strikes++; chal('strike', 1); st.rewardBanner = null; return '✈ ' + s + ' in a row: <b style="display:inline">AIR STRIKE</b>! Bombs drop on every bot as soon as you\'re back in.'; }
  return '';
}
function nextStreakTxt(s) { var r = s % 7, need = r < 3 ? 3 - r : r < 5 ? 5 - r : 7 - r, what = r < 3 ? 'a radar ping' : r < 5 ? 'a shield' : 'an air strike'; return need + ' more right in a row for ' + what; }

/* ---------- grenades ---------- */
var NADE = { frag: { n: 'Frag grenade', fuse: 1.8 }, flash: { n: 'Neutron flash', fuse: 1.25 } };
function nadeUI() { if (!st || !st.tui) return; var a = st.tui.querySelector('.nade b'), b = st.tui.querySelector('.flsh b'); if (a) a.textContent = st.gren.frag; if (b) b.textContent = st.gren.flash; }
function throwNade(kind) {
  var me = st.me; if (!me.alive || st.q || st.paused || st.result || st.console || st.slow > 0 || st.nadeCD > 0) return;
  if (!st.gren[kind]) { feed(kind === 'frag' ? 'No grenades left. Right answers give you more.' : 'No neutron flashes left.', '#9aa6bb'); snd('empty', 0.6); st.nadeCD = 0.4; return; }
  st.gren[kind]--; nadeUI(); st.nadeCD = 0.7; st.throwT = 0.35; snd('throw', 0.8);
  syncCam(false); var dir = new THREE.Vector3(); st.camera.getWorldDirection(dir);
  var p = st.camera.position.clone().addScaledVector(dir, 0.45); p.y -= 0.15;
  var v = dir.clone().multiplyScalar(17); v.y += 3.5;
  var m = nadeMesh(kind); m.position.copy(p); st.scene.add(m);
  st.nades.push({ m: m, v: v, t: NADE[kind].fuse, kind: kind, own: me, spin: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), wet: false });
}
function nadeMesh(kind) {
  var g = new THREE.Group();
  if (kind === 'frag') { g.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 9), std({ color: '#4d5d2a', roughness: 0.6, metalness: 0.2 }))); cyl(0.035, 0.035, 0.06, std({ color: '#9ca3af', metalness: 0.8, roughness: 0.3 }), 0, 0.12, 0, g); }
  else { cyl(0.06, 0.06, 0.2, std({ color: '#d1d5db', metalness: 0.5, roughness: 0.35 }), 0, 0, 0, g); cyl(0.065, 0.065, 0.045, std({ color: '#22d3ee', emissive: '#22d3ee', emissiveIntensity: 1.6 }), 0, 0, 0, g); }
  g.traverse(function (n) { if (n.isMesh) n.castShadow = true; }); return g;
}
function nadeTick(dt) {
  for (var i = st.nades.length - 1; i >= 0; i--) {
    var n = st.nades[i], P = n.m.position; n.t -= dt; n.v.y -= 22 * dt;
    var nx = P.x + n.v.x * dt, nz = P.z + n.v.z * dt, ny = P.y + n.v.y * dt;
    if (st.multi ? solid3(nx, P.y, P.z) : cellH(nx, P.z) > P.y - 0.05) { n.v.x *= -0.45; nx = P.x; if (Math.abs(n.v.x) > 2) snd('tink', 0.4); }
    if (st.multi ? solid3(nx, P.y, nz) : cellH(nx, nz) > P.y - 0.05) { n.v.z *= -0.45; nz = P.z; if (Math.abs(n.v.z) > 2) snd('tink', 0.4); }
    if (st.multi && n.v.y > 0 && solid3(nx, ny + 0.12, nz)) { ny = P.y; n.v.y = -Math.abs(n.v.y) * 0.3; }
    var fl = st.multi ? floor3(nx, nz, P.y) + 0.1 : cellH(nx, nz); if (!st.multi) fl = (fl > P.y ? 0 : fl) + 0.1;
    if (ny < fl) { ny = fl; if (n.v.y < -2) snd('tink', 0.35); n.v.y = Math.abs(n.v.y) * 0.32; if (n.v.y < 0.7) n.v.y = 0; n.v.x *= 0.62; n.v.z *= 0.62; }
    if (st.M.roof && ny > st.M.roof - 0.3) { ny = st.M.roof - 0.3; n.v.y = -Math.abs(n.v.y) * 0.3; }
    P.set(nx, ny, nz); n.m.rotation.x += n.spin.x * dt; n.m.rotation.y += n.spin.y * dt; n.m.rotation.z += n.spin.z * dt;
    if (ny <= fl + 0.001) { var f = Math.pow(0.15, dt); n.v.x *= f; n.v.z *= f; n.spin.multiplyScalar(Math.pow(0.05, dt)); }
    if (wetAt(nx, nz) && ny < 0.62) { if (!n.wet) { n.wet = true; snd('splash', 0.6); sparks(new THREE.Vector3(nx, 0.62, nz), 10, '#bae6fd', 3, 1.4); } var wf = Math.pow(0.03, dt); n.v.x *= wf; n.v.z *= wf; }
    if (n.t <= 0) { detonate(n); st.scene.remove(n.m); disposeTree(n.m); st.nades.splice(i, 1); }
  }
}
function detonate(n) {
  var P = n.m.position.clone();
  if (n.kind === 'frag') { st.killWith = 'frag'; explode({ m: { position: P }, w: { dmg: 115, splash: 6 }, own: n.own }); st.killWith = null; return; }
  flashFX(P); snd('flash', clamp(1.4 - Math.hypot(P.x - st.me.x, P.z - st.me.z) / 30, 0.15, 1));
  st.ents.forEach(function (o) { if (!o.alive || o.me) return; var d = Math.hypot(o.x - P.x, o.z - P.z); if (d < 13 && los(P.x, P.z, o.x, o.z, P.y, o.y + 1.1)) { o.blind = 4.5 * (1 - d / 13 * 0.5); o.tgt = null; o.path = []; if (n.own && n.own.me) { st.flashed++; chal('flash', 1); } } });
  var me = st.me, dm = Math.hypot(me.x - P.x, me.z - P.z);
  if (me.alive && dm < 13 && los(P.x, P.z, me.x, me.z, P.y, me.y + EYE)) { var ang = Math.abs(angDiff(me.a, Math.atan2(-(P.x - me.x), -(P.z - me.z)))); if (ang < 1.3 || dm < 2.5) st.flashT = Math.max(st.flashT || 0, 2.2 * (1 - dm / 13 * 0.6) * (dm < 2.5 ? 1 : 1 - ang / 1.3 * 0.6)); }
}
function flashFX(p) { var F = st.fx; F.fb.position.copy(p); F.fb.visible = true; F.fbT = 0; var L = F.boomL[F.bi]; F.bi = (F.bi + 1) % 2; L.color.set('#dff6ff'); L.position.copy(p); L.position.y += 0.6; L.intensity = 400; L.userData.t = 0; sparks(p, 50, '#e0f2fe', 9, 1.2); }

/* ---------- air strike: a bomb on every bot ---------- */
function startStrike() {
  var list = st.ents.filter(function (e) { return !e.me && e.alive; }); if (!list.length) { feed('✈ Air strike: no bots to hit!', '#fca5a5'); return; }
  st.banner = { t: st.t, s: '✈ AIR STRIKE INCOMING', c: '#f87171', sub: 'Get clear of the red circles!' }; snd('whistle', 0.8); st.bombs = st.bombs || [];
  list.forEach(function (e, i) {
    var mk = new THREE.Mesh(new THREE.RingGeometry(1.7, 2.3, 32), new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); mk.rotation.x = -Math.PI / 2; mk.position.set(e.x, e.y + 0.06, e.z); st.scene.add(mk);
    var bm = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.2, 10), std({ color: '#374151', metalness: 0.6, roughness: 0.4 })); bm.rotation.x = Math.PI; bm.visible = false; st.scene.add(bm);
    st.bombs.push({ tgt: e, x: e.x, z: e.z, y: e.y, t: 1.7 + i * 0.35, mk: mk, bm: bm });
  });
}
function strikeTick(dt) {
  if (!st.bombs || !st.bombs.length) return;
  for (var i = st.bombs.length - 1; i >= 0; i--) {
    var b = st.bombs[i]; b.t -= dt; if (b.t > 0.55 && b.tgt.alive) { b.x = b.tgt.x; b.z = b.tgt.z; b.y = b.tgt.y; }
    b.mk.position.set(b.x, b.y + 0.06, b.z); b.mk.material.opacity = 0.5 + Math.sin(st.t * 18) * 0.3; b.bm.visible = b.t < 1; b.bm.position.set(b.x, b.y + 0.6 + clamp(b.t, 0, 1) * 40, b.z);
    if (b.t <= 0) { st.killWith = 'strike'; explode({ m: { position: new THREE.Vector3(b.x, b.y + 0.6, b.z) }, w: { dmg: 140, splash: 5.5 }, own: st.me }); st.killWith = null; [b.mk, b.bm].forEach(function (m) { st.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); st.bombs.splice(i, 1); }
  }
}

/* ---------- Meltdown: 5 waves, every bot hunts you, keep the core under 100% ---------- */
function startWave(n) {
  st.wave = n; st.waveT = 0; var base = st.c.botLvl > 0 ? clamp((st.c.botLvl - 3) / 6, 0, 1.1) : st.skill, cnt = Math.min(7, 2 + n), sk = clamp(base - 0.12 + n * 0.07, 0.03, 1), i = 0;
  st.ents.forEach(function (e) { if (e.me) return; if (i < cnt) { e.out = false; e.everOn = true; e.wsk = sk; e.D = diffFor('auto', sk); e.slots = [botGun(e)]; e.slot = 0; e.ammo = {}; e.blind = 0; spawn(e); } else { e.out = true; e.alive = false; e.respawn = 1e9; if (e.char) e.char.root.visible = false; } i++; });
  st.banner = { t: st.t, s: '☢ WAVE ' + n + ' OF 5', c: '#a3e635', sub: cnt + ' bots are coming for you' }; feed('☢ Wave ' + n + ': ' + cnt + ' bots', '#a3e635'); snd('alarm', 0.7); chal('melt', n);
}
function waveCleared() {
  if (st.wave >= 5) { finish(st.me, false, 'survived'); return; }
  st.waveT = 6; coin('g', 15 * st.wave); st.cxp += 25; st.core = Math.max(0, st.core - 8);
  st.banner = { t: st.t, s: '✓ WAVE ' + st.wave + ' CLEARED', c: '#4ade80', sub: 'Next wave in 6 seconds. The core cooled a little.' }; snd('up', 0.8);
}

/* ---------- King of the Hill: a glowing zone that moves every 45 seconds ---------- */
function buildHill() {
  var H = st.hill = { x: 0, z: 0, r: 6.3, t: 45, owner: null, cont: false, g: new THREE.Group() };
  function M2(op, map) { return new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, map: map || null, fog: false }); }
  H.ring = new THREE.Mesh(new THREE.RingGeometry(H.r - 0.35, H.r, 56), M2(0.8)); H.ring.rotation.x = -Math.PI / 2; H.ring.position.y = 0.05; H.g.add(H.ring);
  H.disc = new THREE.Mesh(new THREE.CircleGeometry(H.r - 0.35, 56), M2(0.07)); H.disc.rotation.x = -Math.PI / 2; H.disc.position.y = 0.04; H.g.add(H.disc);
  H.wall = new THREE.Mesh(new THREE.CylinderGeometry(H.r, H.r, 3.4, 56, 1, true), M2(0.2, T('beam'))); H.wall.position.y = 1.7; H.g.add(H.wall);
  [H.ring, H.disc, H.wall].forEach(function (m) { m.userData.keep = true; m.renderOrder = 3; });
  st.scene.add(H.g); moveHill(true);
}
function hillPick(avoid) {
  var best = null, bs = -1;
  for (var t = 0; t < 160; t++) {
    var ix = 2 + Math.floor(Math.random() * (st.gw - 4)), iz = 2 + Math.floor(Math.random() * (st.gh - 4)); if (st.grid[iz][ix] || (st.multi && upAt(ix, iz) !== '.')) continue;
    var free = 0, tot = 0; for (var dz = -2; dz <= 2; dz++) for (var dx = -2; dx <= 2; dx++) { if (dx * dx + dz * dz > 5) continue; tot++; var yy = iz + dz, xx = ix + dx; if (yy >= 0 && xx >= 0 && yy < st.gh && xx < st.gw && !TALL[st.grid[yy][xx]]) free++; }
    if (free / tot < 0.75) continue; var x = (ix + 0.5) * CELL, z = (iz + 0.5) * CELL, far = avoid ? Math.hypot(x - avoid.x, z - avoid.z) : 30;
    if (avoid && far < 18) continue; var sc = free / tot * 10 + Math.min(far, 36) / 4 + Math.random() * 4; if (sc > bs) { bs = sc; best = [x, z]; }
  }
  return best || randFloor();
}
function moveHill(first) {
  var H = st.hill, p = hillPick(first ? null : H); H.x = p[0]; H.z = p[1]; H.g.position.set(H.x, 0, H.z); H.t = 45;
  if (!first) { st.banner = { t: st.t, s: '👑 THE HILL HAS MOVED', c: '#22d3ee', sub: 'Follow the marker to find it' }; snd('radar', 0.7); st.ents.forEach(function (e) { if (!e.me) e.path = []; }); }
}
function hillPoint() { var H = st.hill; for (var i = 0; i < 14; i++) { var a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (H.r - 1.3), x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r; if (!cellAt(x, z)) return [x, z]; } return [H.x, H.z]; }
function modeTick(dt) {
  if (st.play === 'melt') {
    if (st.waveT > 0) { st.waveT -= dt; if (st.waveT <= 0) startWave(st.wave + 1); }
    else { var alive = 0; st.ents.forEach(function (e) { if (!e.me && e.alive) alive++; }); st.core = Math.min(100, st.core + dt * (0.6 + alive * 0.06)); }
    if (st.core >= 100 && st.slow <= 0) { st.core = 100; finish(null, false, 'melt'); return; }
    if (st.core > 80) { st.alarmT = (st.alarmT || 0) - dt; if (st.alarmT <= 0) { st.alarmT = 1.1; snd('alarm', 0.45); } }
  } else if (st.play === 'koth' && st.hill) {
    var H = st.hill; H.t -= dt; if (H.t <= 0) moveHill(false);
    var inside = st.ents.filter(function (e) { return e.alive && Math.hypot(e.x - H.x, e.z - H.z) < H.r && (!st.multi || e.y < 1.5); });
    H.cont = inside.length > 1; H.owner = inside.length === 1 ? inside[0] : null;
    if (H.owner) { H.owner.pts += dt; if (H.owner.me) { st.hillT += dt; chal('koth', dt); st.hillTick = (st.hillTick || 0) - dt; if (st.hillTick <= 0) { st.hillTick = 1; snd('tick', 0.5); } } if (H.owner.pts >= st.kothTarget && st.slow <= 0) { H.owner.pts = st.kothTarget; finish(H.owner, false); return; } }
    var col = H.owner ? (H.owner.me ? '#fde047' : H.owner.col) : H.cont ? '#ffffff' : '#22d3ee'; [H.ring, H.wall, H.disc].forEach(function (m) { m.material.color.set(col); });
    var pulse = 0.5 + Math.sin(st.t * (H.cont ? 14 : 4)) * 0.5; H.wall.material.opacity = 0.14 + pulse * 0.12; H.ring.material.opacity = 0.55 + pulse * 0.4;
  }
}

/* ---------- gun skins (your view model and the shop preview) ---------- */
function skinMats(k) {
  switch (k) {
    case 'camo': return { mid: std({ map: T('camo', 1, 1), roughness: 0.75 }), dark: std({ map: T('camo', 1.7, 1.7), color: '#a3a88e', roughness: 0.8 }) };
    case 'carbon': return { mid: std({ map: T('carbon', 2, 2), roughness: 0.32, metalness: 0.35 }), dark: std({ color: '#111317', roughness: 0.28, metalness: 0.65 }) };
    case 'arctic': return { mid: std({ map: T('arctic', 1, 1), roughness: 0.5 }), dark: std({ color: '#cfe3f2', roughness: 0.4, metalness: 0.2 }) };
    case 'uranium': return { mid: std({ color: '#3f7f1f', emissive: '#4ade80', emissiveIntensity: 0.9, roughness: 0.3 }), dark: std({ color: '#14250e', emissive: '#22c55e', emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.5 }) };
    case 'gold': return { mid: std({ color: '#f5c542', roughness: 0.18, metalness: 1, emissive: '#7a5a05', emissiveIntensity: 0.25 }), dark: std({ color: '#c9971c', roughness: 0.25, metalness: 1 }) };
    case 'plasma': var a = std({ color: '#7c3aed', emissive: '#a855f7', emissiveIntensity: 1, roughness: 0.25, metalness: 0.3 }), b = std({ color: '#1e1b4b', emissive: '#6d28d9', emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.6 }); return { mid: a, dark: b, plasma: [a, b] };
  }
  return null;
}
function plasmaTick(p, t) { if (!p) return; var h = (t * 0.15) % 1; p[0].emissive.setHSL(h, 1, 0.5); p[0].color.setHSL(h, 0.8, 0.35); p[1].emissive.setHSL((h + 0.15) % 1, 1, 0.3); }
var SKSW = { none: 'linear-gradient(135deg,#5b6474,#2a2f38)', camo: 'radial-gradient(circle at 25% 30%,#3d4a26 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#7a6a45 0 20%,transparent 21%),radial-gradient(circle at 45% 80%,#2a2f1d 0 14%,transparent 15%),#5b6b3a', carbon: 'repeating-linear-gradient(45deg,#0c0d10 0 6px,#2a2e35 6px 12px)', arctic: 'linear-gradient(120deg,#eef4f8 0 40%,#94b4ce 40% 48%,#eef4f8 48% 70%,#3878aa 70% 74%,#eef4f8 74%)', uranium: 'radial-gradient(circle,#86efac,#22c55e 55%,#14532d)', gold: 'linear-gradient(135deg,#fde68a,#f5c542 40%,#b8860b 70%,#fde68a)', plasma: 'linear-gradient(90deg,#a855f7,#ec4899,#22d3ee,#a855f7)' };

/* ---------- stats page ---------- */
var statSort = 'weak', statAll = false;
function fmtTime(s, long) { s = Math.round(s || 0); if (long) { var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + 'h ' + m + 'm' : m ? m + 'm' : s + 's'; } return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function statsUI(body, c) {
  var box = el('div'); box.style.cssText = 'display:flex;flex-direction:column;gap:14px'; body.appendChild(box);
  function paint() {
    var S = c.stats || {}, R = c.rec || {}, played = R.played || 0, wins = R.wins || 0;
    var tiles = [['🎮', played, 'matches played'], ['🏆', wins, 'wins' + (played ? ' (' + Math.round(wins / played * 100) + '%)' : '')], ['💀', fmt(R.kills || 0), 'kills'], ['⚖️', S.deaths ? (S.kills / S.deaths).toFixed(2) : S.kills ? S.kills : '–', 'kills per death'], ['🎯', S.shots ? Math.round(S.hits / S.shots * 100) + '%' : '–', 'shots on target'], ['🤯', S.kills ? Math.round((S.heads || 0) / S.kills * 100) + '%' : '–', 'of kills were headshots'], ['🧠', S.asked ? Math.round(S.right / S.asked * 100) + '%' : '–', 'questions right (' + (S.right || 0) + ' of ' + (S.asked || 0) + ')'], ['🔥', S.best || 0, 'best answer streak'], ['💣', S.nadeK || 0, 'grenade kills'], ['✈️', S.strikes || 0, 'air strikes called'], ['☢️', S.meltBest || '–', 'best Meltdown wave' + (S.meltWins ? ' (survived ' + S.meltWins + '×)' : '')], ['👑', fmtTime(S.hill || 0), 'holding the hill' + (S.kothWins ? ' (' + S.kothWins + ' wins)' : '')], ['⏱️', fmtTime(S.time || 0, true), 'played']];
    var gk = Object.keys(S.gun || {}).sort(function (a, b) { return S.gun[b] - S.gun[a]; }), gmax = gk.length ? S.gun[gk[0]] : 1;
    var tp = Object.keys(S.topics || {}).map(function (k) { var v = S.topics[k]; return { k: k, r: v[0], a: v[1], p: v[1] ? v[0] / v[1] : 0 }; }).filter(function (x) { return x.a > 0; });
    if (statSort === 'weak') tp.sort(function (a, b) { return (b.a >= 2) - (a.a >= 2) || a.p - b.p || b.a - a.a; }); else if (statSort === 'strong') tp.sort(function (a, b) { return (b.a >= 2) - (a.a >= 2) || b.p - a.p || b.a - a.a; }); else tp.sort(function (a, b) { return b.a - a.a; });
    var wk = Object.keys(c.weak || {}).filter(function (k) { return c.weak[k].n > 0; }), wt = {}; wk.forEach(function (k) { var s = c.weak[k].s || 'Other'; wt[s] = (wt[s] || 0) + 1; }); var wl = Object.keys(wt).sort(function (a, b) { return wt[b] - wt[a]; });
    var guns = '<section class="arcard"><h2>Kills by gun</h2>' + (gk.length ? '<div class="arbars">' + gk.map(function (k) { return '<div><span>' + esc(G[k] ? G[k].n : KW[k] || k) + '</span><b>' + S.gun[k] + '</b><i><em style="width:' + Math.max(3, Math.round(S.gun[k] / gmax * 100)) + '%;background:' + (G[k] ? G[k].col : k === 'frag' ? '#84cc16' : '#f87171') + '"></em></i></div>'; }).join('') + '</div>' : '<p class="arsmall" style="margin:0">Play a match to see which guns you get your kills with.</p>') + '</section>';
    var topics = '<section class="arcard"><h2>Topics</h2><div class="archips" style="margin-bottom:10px">' + [['weak', 'Weakest first'], ['strong', 'Strongest first'], ['most', 'Most practised']].map(function (x) { return '<button type="button" class="archip" data-ss="' + x[0] + '" aria-pressed="' + (statSort === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + (tp.length ? '<div class="arbars">' + tp.slice(0, statAll ? 999 : 8).map(function (x) { var pc = Math.round(x.p * 100), col = pc < 50 ? '#ef4444' : pc < 75 ? '#eab308' : '#22c55e'; return '<div title="' + esc(x.k) + '"><span>' + esc(x.k) + '</span><b>' + x.r + '/' + x.a + ' · ' + pc + '%</b><i><em style="width:' + Math.max(3, pc) + '%;background:' + col + '"></em></i></div>'; }).join('') + '</div>' + (tp.length > 8 ? '<button type="button" class="arbtn" data-sa="1" style="margin-top:10px">' + (statAll ? 'Show fewer' : 'Show all ' + tp.length) + '</button>' : '') : '<p class="arsmall" style="margin:0">Answer some questions in Critical Clash to see how you do on each topic.</p>') + '</section>';
    var fix = '<section class="arcard"><h2>🎯 Questions to fix</h2><p style="margin:0 0 8px;font-weight:800">' + (wk.length ? wk.length + ' question' + (wk.length === 1 ? '' : 's') + ' you\'ve got wrong recently' : 'Nothing to fix right now. Nice!') + '</p>' + (wl.length ? '<div class="arbars">' + wl.slice(0, 6).map(function (s) { return '<div><span title="' + esc(s) + '">' + esc(s) + '</span><b>' + wt[s] + '</b></div>'; }).join('') + '</div>' : '') + '<p class="arsmall" style="margin:8px 0 0">With weak-topic practice on, these come up more often in matches. Get one right twice and it\'s fixed.</p>' + (wk.length ? '<div class="arrow" style="margin-top:10px"><button type="button" class="arbtn go" data-a="weakgo">▶ Practice match with only these</button></div>' : '') + '</section>';
    box.innerHTML = '<section class="arcard"><h2>Your record</h2><div class="arstats">' + tiles.map(function (t) { return '<div><b>' + t[0] + ' ' + t[1] + '</b><span>' + esc(t[2]) + '</span></div>'; }).join('') + '</div><p class="arsmall" style="margin:10px 0 0">Matches, wins and kills count from your very first match. Everything else counts from 9 November 2026.</p></section><div class="argrid"><div style="display:flex;flex-direction:column;gap:14px;min-width:0">' + topics + '</div><div style="display:flex;flex-direction:column;gap:14px;min-width:0">' + fix + guns + '</div></div>';
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.ss) { statSort = b.dataset.ss; statAll = false; paint(); } else if (b.dataset.sa) { statAll = !statAll; paint(); } else if (b.dataset.a === 'weakgo') start(store(), { weakOnly: true }); });
  paint();
}

/* ============================================================ admin console ============================================================ */
var CON = { open: false, el: null, hist: [], hi: 0, ok: false, lock: false };
function conHash(t) { var x = 5381; t = 'crit:' + t; for (var i = 0; i < t.length; i++) x = ((x * 33) ^ t.charCodeAt(i)) >>> 0; return x; }
var CON_H = 1807569272; /* the admin password, hashed */
var CMDS = {
  help: 'list every command',
  coins: 'coins 1000 adds coins · coins set 5000 sets them',
  unlock: 'unlock all · unlock sniper',
  level: 'level 21 sets your Clash level',
  gun: 'gun rocket switches your gun now (in a match)',
  god: 'toggle invincible',
  inf: 'toggle infinite ammo',
  heal: 'full health and ammo',
  speed: 'speed 2 makes you twice as fast (1 = normal)',
  jump: 'jump 3 for super jumps',
  gravity: 'gravity 0.3 for floaty jumps',
  killall: 'eliminate every bot (no questions)',
  skill: 'skill 80 sets Match me bots to 80%',
  event: 'event · event bighead · event stop · event list',
  time: 'time 60 sets the match clock in seconds',
  win: 'win the match now',
  rad: 'irradiate yourself',
  boost: 'give yourself the damage boost',
  fov: 'fov 95 sets field of view',
  nades: 'refill your grenades and neutron flashes',
  streak: 'streak 6 sets your answer streak',
  strike: 'call in an air strike',
  radar: 'radar ping for 12 s',
  shield: 'give yourself a 60-point shield',
  wave: 'wave 5 jumps to that wave (Meltdown)',
  core: 'core 90 sets the core temperature (Meltdown)',
  hill: 'hill 50 sets your hill points (King of the Hill)',
  skins: 'unlock every gun skin',
  reset: 'reset confirm wipes Clash coins, guns and level'
};
function conLog(t, col) { if (!CON.el) return; var d = el('div', null, esc(t)); if (col) d.style.color = col; var L = CON.el.querySelector('.cnlog'); L.appendChild(d); while (L.children.length > 60) L.removeChild(L.firstChild); L.scrollTop = L.scrollHeight; }
function openCon() {
  if (!root) return; if (CON.el) { CON.el.remove(); CON.el = null; }
  CON.open = true; if (st) { st.console = true; mouseDown = false; keys = {}; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  if (!CON.ok) {
    CON.lock = true;
    var lk = el('div', 'arcon', '<div class="cnhd"><b>🔒 ADMIN CONSOLE</b><span>Enter the admin password to unlock it.</span><button type="button" data-cx="1" aria-label="Close console">✕</button></div><div class="cnin"><span>🔑</span><input type="password" inputmode="numeric" autocomplete="off" aria-label="Admin password" placeholder="Password"><button type="button" class="cnok">Unlock</button></div><div class="cnlog" style="min-height:0;max-height:60px"></div>');
    root.appendChild(lk); CON.el = lk; var pin = lk.querySelector('input');
    lk.addEventListener('click', function (e) { if (e.target.closest('[data-cx]')) closeCon(); if (e.target.closest('.cnok')) tryPass(); });
    pin.addEventListener('keydown', function (e) { e.stopPropagation(); conKey(e); });
    setTimeout(function () { try { pin.focus(); } catch (e) {} }, 30); return;
  }
  CON.lock = false;
  var q = [['coins 1000', '+1,000 coins'], ['coins 10000', '+10,000 coins'], ['unlock all', 'Unlock all guns'], ['level 21', 'Max level'], ['god', 'God mode'], ['inf', 'Infinite ammo'], ['killall', 'Kill all bots'], ['event', 'Random event'], ['speed 2', 'Speed ×2'], ['nades', 'Grenades'], ['strike', 'Air strike'], ['win', 'Win match']];
  var c = el('div', 'arcon', '<div class="cnhd"><b>⌨ ADMIN CONSOLE</b><span>Type <code>help</code> for every command. Enter runs, ↑ ↓ history, Tab completes, Esc closes.</span><button type="button" data-cx="1" aria-label="Close console">✕</button></div><div class="cnlog" aria-live="polite"></div><div class="cnq">' + q.map(function (x) { return '<button type="button" data-cmd="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="cnin"><span>&gt;</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Command" placeholder="coins 1000"></div>');
  root.appendChild(c); CON.el = c; var inp = c.querySelector('input');
  conLog('Admin console ready. Coins and guns you add here are real.', '#93a3bd'); if (!st) conLog('In-match commands (god, gun, killall, event…) work once a match has started.', '#64748b');
  c.addEventListener('click', function (e) { var b = e.target.closest('[data-cmd]'); if (b) { runCmd(b.dataset.cmd); inp.focus(); } if (e.target.closest('[data-cx]')) closeCon(); });
  inp.addEventListener('keydown', function (e) { e.stopPropagation(); conKey(e); });
  setTimeout(function () { try { inp.focus(); } catch (e) {} }, 30);
}
function closeCon() { CON.open = false; if (CON.el) { CON.el.remove(); CON.el = null; } if (st) { st.console = false; if (!st.paused && !st.q && !st.result) lock(); } else if (root && root.querySelector('.arsetup')) setup(); }
function tryPass() { var inp = CON.el && CON.el.querySelector('input'); if (!inp) return; if (conHash(inp.value.trim()) === CON_H) { CON.ok = true; snd('coin'); openCon(); } else { inp.value = ''; snd('empty'); conLog('Wrong password.', '#f87171'); } }
function conKey(e) {
  var inp = CON.el && CON.el.querySelector('input'); if (!inp) return; var k = e.key;
  if (CON.lock) { if (k === 'Enter') { e.preventDefault(); tryPass(); } else if (k === 'Escape') { e.preventDefault(); closeCon(); } return; }
  if (k === 'Enter') { e.preventDefault(); var v = inp.value.trim(); if (v) { CON.hist.push(v); CON.hi = CON.hist.length; runCmd(v); } inp.value = ''; }
  else if (k === 'Escape' || k === '`') { e.preventDefault(); closeCon(); }
  else if (k === 'ArrowUp') { e.preventDefault(); if (CON.hi > 0) { CON.hi--; inp.value = CON.hist[CON.hi] || ''; } }
  else if (k === 'ArrowDown') { e.preventDefault(); if (CON.hi < CON.hist.length) { CON.hi++; inp.value = CON.hist[CON.hi] || ''; } }
  else if (k === 'Tab') { e.preventDefault(); var w = inp.value.toLowerCase(), m = Object.keys(CMDS).filter(function (c) { return c.indexOf(w) === 0; }); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length) conLog(m.join('   '), '#93a3bd'); }
}
function findGun(w) { w = (w || '').toLowerCase(); if (G[w]) return w; var hit = Object.keys(G).filter(function (k) { return G[k].n.toLowerCase().indexOf(w) >= 0; }); return hit[0] || null; }
function runCmd(line) {
  conLog('> ' + line, '#e8edf7');
  var a = line.trim().split(/\s+/), cmd = (a[0] || '').toLowerCase(), arg = (a[1] || '').toLowerCase(), num = parseFloat(a[1]), c = store(), ok = '#4ade80', bad = '#f87171';
  function needMatch() { if (!st) { conLog('Start a match first.', bad); return true; } return false; }
  switch (cmd) {
    case 'help': case '?': Object.keys(CMDS).forEach(function (k) { conLog(k + ' — ' + CMDS[k], '#93a3bd'); }); break;
    case 'coins': case 'money':
      if (arg === 'set' && isFinite(parseFloat(a[2]))) c.coins = Math.max(0, Math.round(parseFloat(a[2]))); else c.coins = Math.max(0, c.coins + Math.round(isFinite(num) ? num : 1000));
      wr(c); snd('coin'); conLog('🪙 You now have ' + fmt(c.coins) + ' coins.', ok); break;
    case 'unlock': case 'give':
      if (!arg || arg === 'all') { c.owned = SHOP.slice(); wr(c); conLog('Unlocked all ' + SHOP.length + ' guns.', ok); }
      else { var gk = findGun(arg); if (!gk || gk === 'rod') { conLog('No gun called "' + arg + '". Try: ' + SHOP.join(', '), bad); break; } if (c.owned.indexOf(gk) < 0) c.owned.push(gk); c.primary = gk; wr(c); conLog('Unlocked the ' + G[gk].n + ' and made it your gun.', ok); }
      break;
    case 'level': case 'lvl': case 'xp':
      if (cmd === 'xp') { c.cxp = Math.max(0, (c.cxp || 0) + (isFinite(num) ? num : 500)); wr(c); conLog('Clash XP now ' + fmt(c.cxp) + ' (level ' + lvlInfo(c.cxp).lv + ').', ok); break; }
      var L = clamp(Math.round(isFinite(num) ? num : 21), 1, 50), x = 0; for (var i = 1; i < L; i++) x += 200 + 60 * (i - 1); c.cxp = x; wr(c); conLog('Clash level set to ' + L + '.', ok); break;
    case 'gun': if (needMatch()) break; var g2 = findGun(arg); if (!g2) { conLog('No gun called "' + arg + '".', bad); break; } st.me.slots = [g2]; st.me.slot = 0; st.me.ammo[g2] = G[g2].mag; setVMGun(false); conLog('You now have the ' + G[g2].n + '.', ok); break;
    case 'god': if (needMatch()) break; st.adm.god = !st.adm.god; conLog('God mode ' + (st.adm.god ? 'ON: nothing can hurt you.' : 'OFF.'), st.adm.god ? ok : '#93a3bd'); break;
    case 'inf': case 'ammo': if (needMatch()) break; st.adm.inf = !st.adm.inf; fillAmmo(st.me); conLog('Infinite ammo ' + (st.adm.inf ? 'ON.' : 'OFF.'), st.adm.inf ? ok : '#93a3bd'); break;
    case 'heal': if (needMatch()) break; st.me.hp = 100; fillAmmo(st.me); st.me.radT = 0; conLog('Healed and reloaded.', ok); break;
    case 'speed': if (needMatch()) break; st.adm.spd = clamp(isFinite(num) ? num : 1, 0.2, 5); conLog('Speed ×' + st.adm.spd + '.', ok); break;
    case 'jump': if (needMatch()) break; st.adm.jump = clamp(isFinite(num) ? num : 1, 0.3, 5); conLog('Jump ×' + st.adm.jump + '.', ok); break;
    case 'gravity': case 'grav': if (needMatch()) break; st.adm.grav = clamp(isFinite(num) ? num : 1, 0.05, 3); conLog('Gravity ×' + st.adm.grav + '.', ok); break;
    case 'killall': case 'nuke': if (needMatch()) break; var n = 0; st.ents.forEach(function (e) { if (!e.me && e.alive) { e.inv = 0; st.noQ = true; kill(e, st.me, false); st.noQ = false; n++; } }); conLog('Eliminated ' + n + ' bots.', ok); break;
    case 'skill': var sk = clamp((isFinite(num) ? num : 35) / 100, 0.03, 0.98); c.skill = sk; wr(c); if (st) st.skill = sk; conLog('Match me skill set to ' + Math.round(sk * 100) + '%.', ok); break;
    case 'event': case 'events':
      if (arg === 'list') { conLog(Object.keys(EVENTS).map(function (k) { return k + ' (' + EVENTS[k].n.toLowerCase() + ')'; }).join(', '), '#93a3bd'); break; }
      if (needMatch()) break; if (arg === 'stop' || arg === 'off') { endEvent(); st.evNext = evGap(); conLog('Event stopped.', ok); break; }
      if (arg && !EVENTS[arg]) { conLog('No event called "' + arg + '". Type: event list', bad); break; } startEvent(arg || null); conLog('Started ' + st.event.E.n + '.', ok); break;
    case 'time': if (needMatch()) break; st.dmEnd = clamp(isFinite(num) ? num : 360, 5, 3600); conLog('Match clock set to ' + Math.round(st.dmEnd) + ' s.', ok); break;
    case 'win': if (needMatch()) break; st.noQ = true; finish(st.me); st.noQ = false; conLog('You win!', ok); break;
    case 'rad': if (needMatch()) break; st.me.radT = 15; conLog('☢ Irradiated for 15 s.', '#a3e635'); break;
    case 'boost': if (needMatch()) break; st.me.boostT = 15; conLog('⚡ Damage boost for 15 s.', '#facc15'); break;
    case 'fov': c.fov = clamp(isFinite(num) ? num : 80, 50, 120); wr(c); if (st) st.c.fov = c.fov; conLog('Field of view ' + c.fov + '°.', ok); break;
    case 'nades': case 'grenades': if (needMatch()) break; st.gren = { frag: 9, flash: 9 }; nadeUI(); conLog('💣 9 grenades and 9 neutron flashes.', ok); break;
    case 'streak': if (needMatch()) break; st.streak = clamp(Math.round(isFinite(num) ? num : 6), 0, 99); conLog('🔥 Answer streak is now ' + st.streak + '. ' + nextStreakTxt(st.streak) + '.', ok); break;
    case 'strike': if (needMatch()) break; st.strikeQ = true; st.strikes++; conLog('✈ Air strike called. Close the console to watch.', ok); break;
    case 'radar': if (needMatch()) break; st.radarT = 12; conLog('📡 Radar on for 12 s.', ok); break;
    case 'shield': if (needMatch()) break; st.shieldHP = 60; st.shieldT = 40; conLog('🛡 Shield on.', ok); break;
    case 'wave': if (needMatch()) break; if (st.play !== 'melt') { conLog('That only works in Meltdown.', bad); break; } startWave(clamp(Math.round(isFinite(num) ? num : st.wave + 1), 1, 5)); conLog('Jumped to wave ' + st.wave + '.', ok); break;
    case 'core': if (needMatch()) break; if (st.play !== 'melt') { conLog('That only works in Meltdown.', bad); break; } st.core = clamp(isFinite(num) ? num : 50, 0, 99); conLog('☢ Core at ' + Math.round(st.core) + '%.', ok); break;
    case 'hill': if (needMatch()) break; if (st.play !== 'koth') { conLog('That only works in King of the Hill.', bad); break; } st.me.pts = clamp(isFinite(num) ? num : 50, 0, st.kothTarget - 1); conLog('👑 You have ' + Math.round(st.me.pts) + ' points.', ok); break;
    case 'skins': c.skins = GSKIN_ORDER.slice(); wr(c); conLog('Unlocked every gun skin.', ok); break;
    case 'reset': if (arg !== 'confirm') { conLog('This wipes your Clash coins, guns and level. Type: reset confirm', bad); break; } c.coins = 0; c.cxp = 0; c.owned = ['pistol']; c.primary = 'pistol'; c.skill = 0.35; c.rec = {}; wr(c); conLog('Clash progress reset.', ok); break;
    case 'clear': CON.el.querySelector('.cnlog').innerHTML = ''; break;
    default: conLog('Unknown command "' + cmd + '". Type help.', bad);
  }
}

/* ============================================================ symbol reminders ============================================================ */
/* After a symbol, unit or abbreviation in a question, show what it stands for in brackets. Only the question text gets them (never the answer buttons),
   never on questions that ask what something means, and never when the reminder would give the answer away. */
var GL_SUB = [['β<sub>eff</sub>', 'effective delayed neutron fraction'], ['Σ<sub>f</sub>', 'fission cross-section'], ['Σ<sub>a</sub>', 'absorption cross-section'], ['σ<sub>a</sub>', 'absorption cross-section of one nucleus'], ['h<sub>fg</sub>', 'latent heat of boiling'], ['h<sub>f</sub>', 'enthalpy of the water'], ['F<sub>Q</sub>', 'peak power factor'], ['F<sub>ΔH</sub>', 'hottest rod power factor'], ['T<sub>sat</sub>', 'boiling temperature'], ['c<sub>p</sub>', 'specific heat capacity'], ['ρ<sub>g</sub>', 'steam density'], ['ρ<sub>l</sub>', 'water density'], ['ρ<sub>ext</sub>', 'reactivity added from outside'], ['α<sub>F</sub>', 'fuel temperature coefficient'], ['L<sub>f</sub>', 'fast non-leakage factor'], ['L<sub>t</sub>', 'thermal non-leakage factor'], ['P<sub>0</sub>', 'power before'], ['P<sub>1</sub>', 'power just after'], ['λ<sub>P</sub>', 'parent decay constant'], ['λ<sub>D</sub>', 'daughter decay constant'], ['N<sub>P</sub>', 'parent nuclei'], ['N<sub>D</sub>', 'daughter nuclei'], ['M<sub>r</sub>', 'relative formula mass'], ['w<sub>R</sub>', 'radiation weighting factor'], ['T<sub>op</sub>', 'operating temperature']];
var NUC = { theory: 1, maths: 1 };
var GL_TOK = [
  ['βeff', 'effective delayed neutron fraction'], ['Σf', 'fission cross-section'], ['Σa', 'absorption cross-section'], ['σa', 'absorption cross-section of one nucleus'], ['ρext', 'reactivity added from outside'], ['ρg', 'steam density'], ['ρl', 'water density'], ['αF', 'fuel temperature coefficient'],
  ['Lf', function (c) { return NUC[c.tr] ? 'fast non-leakage factor' : null; }], ['Lt', function (c) { return NUC[c.tr] ? 'thermal non-leakage factor' : null; }], ['k∞', 'infinite multiplication factor'], ['%Δk/k', 'reactivity as a percentage'], ['Δk/k', 'reactivity: change in k ÷ k'], ['Δv', 'change in velocity'], ['Δt', 'time step'],
  ['ρ', function (c) { return /kg\/m|density|m ÷ V|Pa·s/.test(c.text) || c.tr === 'gp' || c.tr === 'gc' ? 'density' : NUC[c.tr] ? 'reactivity' : null; }],
  ['β', function (c) { return /common cause|\btrains?\b|βQ/i.test(c.text) ? 'common-cause failure fraction' : (NUC[c.tr] && !/β[ -]?(?:particle|decay|radiation|emitter)|beta/i.test(c.text)) ? 'delayed neutron fraction' : null; }],
  ['λ', function (c) { return /wave|frequency/i.test(c.text) ? 'wavelength' : (NUC[c.tr] || c.tr === 'calc' || /decay|half-life|activity/i.test(c.text)) ? 'decay constant' : null; }],
  ['Λ', 'prompt neutron generation time'], ['τ', function (c) { return NUC[c.tr] || c.tr === 'calc' ? 'reactor period' : null; }],
  ['Σ', function (c) { return NUC[c.tr] ? 'macroscopic cross-section' : (c.tr === 'gm' ? 'sum of' : null); }], ['σ', function (c) { return NUC[c.tr] ? 'cross-section of one nucleus' : c.tr === 'gm' ? 'standard deviation' : null; }],
  ['φ', function (c) { return NUC[c.tr] ? 'neutron flux' : null; }], ['η', function (c) { return NUC[c.tr] ? 'neutrons made per neutron absorbed' : null; }], ['ε', function (c) { return /E × ε|strain/.test(c.text) ? 'strain' : NUC[c.tr] ? 'fast fission factor' : null; }],
  ['ν', function (c) { return NUC[c.tr] ? 'neutrons per fission' : null; }], ['ξ', 'average log energy loss per collision'], ['α', function (c) { return /void|\bx = /.test(c.text) ? 'void fraction' : /pcm|°C/.test(c.text) ? 'temperature coefficient' : null; }],
  ['μ', function (c) { return /Pa·s/.test(c.text) ? 'viscosity' : null; }], ['k', function (c) { return NUC[c.tr] && !/W\/m|W\/\(m/.test(c.text) ? 'multiplication factor' : null; }, /^k\s*(?:[=<>≈≥≤]|is\b|falls|rises|goes)/],
  ['pcm', 'per cent mille'], ['PWRs', 'pressurised water reactors'], ['PWR', 'pressurised water reactor'], ['EPR', 'European Pressurised Reactor'], ['RBMK', 'graphite-moderated, water-cooled reactor'], ['CANDU', 'Canadian heavy-water reactor'], ['MTC', 'moderator temperature coefficient'], ['DNBR', 'departure from nucleate boiling ratio'], ['CHF', 'critical heat flux'], ['ECP', 'estimated critical position'], ['CDF', 'core damage frequency'], ['ALARP', 'as low as reasonably practicable'], ['LOCA', 'loss of coolant accident'], ['SGTR', 'steam generator tube rupture'], ['PSA', 'probabilistic safety assessment'], ['SAMGs', 'severe accident management guidelines'], ['LCO', 'limiting condition for operation'], ['HVLs', 'half-value layers'], ['HVL', 'half-value layer'], ['SUR', 'start-up rate'], ['TMI', 'Three Mile Island'], ['DPM', 'decades per minute'], ['CSF', 'critical safety function'],
  ['IQR', 'interquartile range'], ['ASCII', 'a code for text characters'], ['CPU', 'central processing unit'], ['RAM', 'random access memory'], ['ROM', 'read-only memory'], ['SSD', 'solid state drive'], ['ALU', 'arithmetic logic unit'], ['FTP', 'file transfer protocol'], ['HTTP', 'hypertext transfer protocol'], ['USB', 'universal serial bus'], ['CAPTCHA', 'a test that tells people from bots'], ['UV', 'ultraviolet'], ['MOD', 'remainder after dividing'], ['DIV', 'whole-number division'],
  ['MWh', 'megawatt-hours'], ['MW', 'megawatts'], ['GW', 'gigawatts'], ['kW', 'kilowatts'], ['MJ', 'megajoules'], ['kJ', 'kilojoules'], ['TJ', 'terajoules'], ['MeV', 'million electronvolts'], ['eV', 'electronvolts'], ['Bq', 'becquerels: decays per second'], ['mSv', 'millisieverts'], ['μSv', 'microsieverts'], ['µSv', 'microsieverts'], ['Sv', 'sieverts'], ['mGy', 'milligrays'], ['Gy', 'grays'], ['MPa', 'megapascals']
];
GL_TOK.forEach(function (r) {
  var single = r[0].length === 1 && /[α-ωΑ-Ω]/.test(r[0]);
  r.re = new RegExp('(^|[^A-Za-z0-9_α-ωΑ-Ωµμ%])(' + r[0].replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + ')' + (single ? '' : '(?![A-Za-z0-9_])'));
});
function gloss(html, tr, q, check) {
  if (!html || !st || st.c.gloss === false) return html;
  var src = String(html), plain = src.replace(/<[^>]+>/g, ''), c = { tr: tr, text: (plain + ' ' + (q && q.o ? q.o.join(' ') : '') + ' ' + (q && q.u ? q.u : '')).replace(/<[^>]+>/g, '') };
  if (check && /stands? for|short for|what (?:does|did)[^?]{0,60}mean|meaning of|acronym|abbreviation|is called|the name (?:for|of)|what is meant|describes/i.test(plain)) return src;
  var ans = check && q ? String(ansText(q)).replace(/<[^>]+>/g, '').toLowerCase().trim() : '', count = 0, used = {};
  var STOPW = { with: 1, from: 1, that: 1, this: 1, than: 1, into: 1, when: 1, what: 1, which: 1, after: 1, before: 1, about: 1, their: 1, there: 1 }, aw = {}; (ans.match(/[a-z]{4,}/g) || []).forEach(function (x) { aw[x] = 1; });
  function meaning(r) { var m = typeof r[1] === 'function' ? r[1](c) : r[1]; if (!m) return null; var ml = m.toLowerCase(); if (ans && (ans.indexOf(ml) >= 0 || (ans.length > 3 && ml.indexOf(ans) >= 0) || (ml.match(/[a-z]{4,}/g) || []).some(function (x) { return aw[x] && !STOPW[x]; }))) return null; return m; }
  function note(m) { return '<span class="argl"> (' + esc(m) + ')</span>'; }
  GL_SUB.forEach(function (pr) { if (count >= 4) return; var i = src.indexOf(pr[0]); if (i < 0) return; var m = meaning(pr); if (!m) return; used[pr[0].replace(/<\/?sub>/g, '')] = 1; src = src.slice(0, i) + '<span data-gl>' + pr[0] + '</span>' + note(m) + src.slice(i + pr[0].length); count++; });
  var box = document.createElement('div'); box.innerHTML = src;
  GL_TOK.forEach(function (r) {
    if (count >= 4 || used[r[0]]) return; var m = null, w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null), tn;
    while ((tn = w.nextNode())) {
      if (tn.parentNode.closest('[data-gl],.argl,sub,sup')) continue;
      var mm = r.re.exec(tn.nodeValue); if (!mm) continue;
      var at = mm.index + mm[1].length, rest = tn.nodeValue.slice(at); if (r[2] && !r[2].test(rest)) continue;
      if (m === null) { m = meaning(r); if (!m) return; }
      var run = /^\S*/.exec(rest)[0].replace(/[.,;:?!)…]+$/, ''); if (run.length < r[0].length || /[=<>]/.test(run)) run = r[0];
      var frag = document.createDocumentFragment(), before = tn.nodeValue.slice(0, at), after = tn.nodeValue.slice(at + run.length), span = document.createElement('span'), nt = document.createElement('span');
      span.setAttribute('data-gl', ''); span.textContent = run; nt.innerHTML = note(run === r[0] ? m : r[0] + ' = ' + m);
      if (before) frag.appendChild(document.createTextNode(before)); frag.appendChild(span); frag.appendChild(nt.firstChild); if (after) frag.appendChild(document.createTextNode(after));
      tn.parentNode.replaceChild(frag, tn); used[r[0]] = 1; count++; return;
    }
  });
  return box.innerHTML;
}

/* ============================================================ questions ============================================================ */
function nextQ() {
  if (!st.qs.length) return null; var rec = st.recentQ, pick = null;
  if (st.c.weakOn !== false && !st.weakOnly && Math.random() < 0.45) {
    var cand = st.qs.filter(function (q) { var w = st.weak[q.k]; return w && w.n > 0 && rec.indexOf(q.k) < 0; });
    if (cand.length) { var tot = 0; cand.forEach(function (q) { tot += st.weak[q.k].n; }); var r = Math.random() * tot; for (var i = 0; i < cand.length; i++) { r -= st.weak[cand[i].k].n; if (r <= 0) { pick = cand[i]; break; } } pick = pick || cand[0]; }
  }
  if (!pick) for (var tries = 0; tries <= st.qs.length; tries++) { if (st.qi >= st.qs.length) { st.qs = shuffle(st.qs); st.qi = 0; } var q2 = st.qs[st.qi++]; if (rec.indexOf(q2.k) < 0) { pick = q2; break; } }
  pick = pick || st.qs[0]; rec.push(pick.k); while (rec.length > Math.min(4, st.qs.length - 1)) rec.shift(); return pick;
}
function askQ() {
  if (st.q) { st.qQueue = (st.qQueue || 0) + 1; return; }
  var q = nextQ(); if (!q) { if (st.mode === 'gun') { st.me.tier = Math.min(st.lad.length - 1, st.me.tier + 1); setVMGun(false); } return; }
  mouseDown = false; rmb = false; keys = {}; st.burstLeft = 0; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  var num = q.t === 'N', order = num ? [] : shuffle(q.o.map(function (_, i) { return i; }));
  var hasCalc = num && window.CALC && typeof window.CALC.open === 'function';
  st.q = { q: q, order: order, t0: performance.now(), done: false, lim: num ? 45000 : 30000 };
  var reward = st.mode === 'gun' ? (st.me.tier + 1 < st.lad.length ? 'Right answer = ' + G[st.lad[st.me.tier + 1]].n : '') : st.streak > 0 ? '🔥 ' + st.streak + ' in a row · ' + nextStreakTxt(st.streak) : st.play === 'melt' ? 'Right = core −15%, health and a boost · Wrong = core +12% and ☢' : 'Right = coins, health and a damage boost · Wrong = ☢ slowed and half-blind';
  var box2 = el('div', 'arq'); box2.innerHTML = '<div class="arqbox" role="dialog" aria-label="Question"><div class="arqtop"><span>' + esc(reward) + '</span><span data-k="sec">' + (num ? 45 : 30) + '</span></div><div class="artime"><i data-k="bar"></i></div><div class="arqs">' + esc(q.src) + (st.weak[q.k] ? ' · <b style="color:#fca5a5">🎯 You got this one wrong before</b>' : '') + '</div><div class="arqp">' + gloss(q.p, q._tr || st.c.track, q, true) + '</div>' + (num ? '<form class="arnum" data-k="nf"><input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer" placeholder="Type your answer">' + (q.u ? '<span>' + q.u + '</span>' : '') + '<button type="submit" class="arbtn" style="background:#fb923c;color:#111;border:0">Check</button>' + (hasCalc ? '<button type="button" class="arbtn arcalc" data-a="calc">🧮 Calculator <kbd>T</kbd></button>' : '') + '</form>' + (hasCalc ? '<p class="arsmall" style="margin:-4px 0 0">Work it out on the calculator, then press <b>Use answer</b> (or = twice) to put it in the box. You get 45 seconds for these.</p>' : '') : '<div class="aropts">' + order.map(function (oi, i) { return '<button type="button" class="aropt" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span>' + q.o[oi] + '</span></button>'; }).join('') + '</div>') + '<div data-k="fb"></div></div>';
  root.appendChild(box2); st.q.el = box2;
  if (num) { var nf = box2.querySelector('[data-k=nf]'), inp = nf.querySelector('input'); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60); nf.addEventListener('submit', function (e) { e.preventDefault(); if (st && st.q && !st.q.done && inp.value.trim()) answer(inp.value); }); }
  box2.addEventListener('click', function (e) { if (e.button !== 0 || !st.q || performance.now() - st.q.t0 < 400) return; /* ignore a click that was already happening when the question appeared */ var b = e.target.closest('.aropt'); if (b && st.q && !st.q.done) answer(+b.dataset.i); var c = e.target.closest('[data-a=cont]'); if (c) endQ(); if (e.target.closest('[data-a=calc]') && st.q && !st.q.done) openCalc(); });
  var Q = st.q, tick = function () { if (!st || st.q !== Q || Q.done) return; var left = Q.lim - (performance.now() - Q.t0); var s = box2.querySelector('[data-k=sec]'), b = box2.querySelector('[data-k=bar]'); if (s) s.textContent = Math.max(0, Math.ceil(left / 1000)); if (b) b.style.transform = 'scaleX(' + clamp(left / Q.lim, 0, 1) + ')'; if (left <= 0) { answer(-1); return; } if (left < 5000 && Math.ceil(left / 1000) !== Q.lastS) { Q.lastS = Math.ceil(left / 1000); snd('tick', 0.8); } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function ansText(q) { return q.t === 'N' ? String(q.a) + (q.u ? ' ' + q.u : '') : q.o[q.a]; }
function parseNum(t) { t = String(t).trim().replace(/,/g, '').replace(/[−–]/g, '-').replace(/×\s*10\^?/g, 'e').replace(/\s+/g, ''); var m = /^(-?[\d.]+)\/(-?[\d.]+)$/.exec(t); if (m) return parseFloat(m[1]) / parseFloat(m[2]); var u = t.replace(/[^0-9eE.+\-]/g, ''); return u ? parseFloat(u) : NaN; }
function answer(i) {
  var Q = st.q; if (!Q || Q.done) return; Q.done = true; closeCalc(); var q = Q.q, ok;
  if (q.t === 'N') { var v = typeof i === 'string' ? parseNum(i) : NaN, tol = q.tol == null ? 0.02 : q.tol; ok = isFinite(v) && (q.a === 0 ? Math.abs(v) <= (tol || 1e-9) : Math.abs(v - q.a) <= Math.abs(q.a) * tol + 1e-12); i = typeof i === 'string' ? 0 : -1; var ip = Q.el.querySelector('[data-k=nf] input'); if (ip) { ip.disabled = true; ip.style.borderColor = ok ? '#22c55e' : '#ef4444'; } }
  else { ok = i >= 0 && Q.order[i] === q.a; [].forEach.call(Q.el.querySelectorAll('.aropt'), function (b, j) { b.disabled = true; if (Q.order[j] === q.a) b.classList.add('ok'); else if (j === i) b.classList.add('no'); }); }
  st.asked++; API.result(q.k, ok); var tk = q.src || 'Other'; (st.topic[tk] = st.topic[tk] || [0, 0])[1]++; if (ok) st.topic[tk][0]++; var wkn = weakNote(q, ok);
  var fb = Q.el.querySelector('[data-k=fb]'), me = st.me;
  if (ok) {
    st.right++; st.xp += 4; st.cxp += 25; API.sfx('right'); snd('coin', 0.7); st.streak++; st.best = Math.max(st.best, st.streak); var qr = 15 + 5 * Math.min(st.streak - 1, 5) + (q.t === 'N' ? 10 : 0); coin('q', qr); var qrTxt = '+' + qr + ' coins' + (st.streak > 1 ? ' (🔥 ' + st.streak + ' in a row)' : '') + (q.t === 'N' ? ' incl. +10 for a typed answer' : ''); chal('right', 1); chal('streak', st.streak); if (q.t === 'N') chal('typed', 1); var rwd = streakReward(st.streak), extra = ''; if (st.gren.frag < 4) { st.gren.frag++; nadeUI(); extra += ' 💣 +1 grenade.'; } if (st.play === 'melt') { st.core = Math.max(0, st.core - 15); extra += ' ☢ Core cooled by 15%.'; } if (wkn === 'fixed') extra += ' 🎯 Fixed: that one\'s off your list.'; else if (wkn === 'better') extra += ' 🎯 Get it right once more and it\'s fixed.';
    var msg, cleared = me.radT > 0; me.radT = 0;
    if (st.mode === 'gun') { me.tier = Math.min(st.lad.length - 1, me.tier + 1); me.ammo[wkey(me)] = W_(me).mag; me.reloadT = 0; setVMGun(false); snd('up', 0.8); msg = 'Now on the <b style="display:inline;color:' + W_(me).col + '">' + W_(me).n + '</b> (' + (me.tier + 1) + '/' + st.lad.length + ')' + (isFinal(me) ? '. One kill with it wins the match!' : '') + ' · ' + qrTxt; st.banner = { t: st.t, s: isFinal(me) ? '🏆 GOLDEN CONTROL ROD: one kill to win!' : 'NEW WEAPON: ' + W_(me).n, c: W_(me).col }; }
    else { me.hp = 100; fillAmmo(me); me.boostT = 15; msg = qrTxt + ', full health, fresh ammo and ⚡ +30% damage for 15 seconds.' + extra + (rwd ? '<div style="margin-top:6px;color:#67e8f9;font-weight:800">' + rwd + '</div>' : ''); st.banner = { t: st.t, s: '⚡ CRITICAL BOOST: +30% damage', c: '#facc15' }; snd('up', 0.8); }
    fb.innerHTML = '<div class="arfb ok"><b>✓ Correct!</b>' + msg + (cleared ? '<div style="margin-top:4px;color:#bef264;font-weight:800">☢ Radiation cleared.</div>' : '') + '</div>';
    setTimeout(function () { if (st && st.q === Q) endQ(); }, 1100);
  } else {
    API.sfx('wrong'); st.missed.push(q); st.streak = 0; me.radT = 15; if (st.play === 'melt') st.core = Math.min(100, st.core + 12); snd('rad', 0.8); st.banner = { t: st.t, s: '☢ IRRADIATED: slow and half-blind for 15 s', c: '#a3e635' };
    fb.innerHTML = '<div class="arfb no"><b>' + (i < 0 ? '⏱ Out of time' : '✗ Not quite') + '</b>The answer is: ' + ansText(q) + (q.e ? '<div style="margin-top:6px;font-weight:500;color:#cbd5e1">' + gloss(q.e, q._tr || st.c.track, q, false) + '</div>' : '') + '<div style="margin-top:8px;font-weight:800;color:#bef264">☢ Penalty: you\'re irradiated for 15 seconds. You move slower and can\'t see far. Get your next question right to clear it.</div>' + (st.play === 'melt' ? '<div style="margin-top:4px;font-weight:800;color:#fca5a5">☢ The core heated up by 12% (now ' + Math.round(st.core) + '%).</div>' : '') + '<div style="margin-top:4px;font-weight:600;color:#fca5a5">🎯 Added to your questions to fix. It\'ll come back soon.</div></div><div class="arrow" style="justify-content:flex-end"><button type="button" class="arbtn" data-a="cont" style="background:#fb923c;color:#111;border:0">Back to the fight ▶</button></div>';
    try { Q.el.querySelector('[data-a=cont]').focus(); } catch (e) {}
  }
}
function endQ() { if (!st || !st.q) return; closeCalc(); st.q.el.remove(); st.q = null; if (st.rewardBanner) { st.banner = Object.assign({ t: st.t }, st.rewardBanner); st.rewardBanner = null; } if (st.rewardSnd) { snd(st.rewardSnd, 0.8); st.rewardSnd = null; } if (st.qQueue > 0) { st.qQueue--; setTimeout(function () { if (st && !st.result) askQ(); }, 250); return; } lock(); }

/* ============================================================ menus + results ============================================================ */
function pauseMenu() {
  if (!st || st.paused || st.result) return; st.paused = true; mouseDown = false; rmb = false; keys = {};
  var m = el('div', 'armenu'); m.innerHTML = '<div class="arqbox"><h2>Paused</h2><p class="arsmall">' + (st.play === 'melt' ? 'Wave ' + st.wave + ' of 5 · core ' + Math.round(st.core) + '% · ' + st.lives + ' lives' : st.play === 'koth' ? 'Hill points: ' + Math.floor(st.me.pts) + ' / ' + st.kothTarget : 'Kills: ' + st.me.kills + ' / ' + st.c.dmKills) + ' · ' + st.right + '/' + st.asked + ' questions right · 🪙 ' + st.coins + ' this match</p><div class="arrow" style="justify-content:center"><button type="button" class="arbtn go" data-a="r">▶ Resume</button><button type="button" class="arbtn" data-a="s">Change setup</button><button type="button" class="arbtn" data-a="q">Quit</button><button type="button" class="arbtn" data-a="adm">⌨ Admin</button></div><p class="arsmall">Quitting keeps the coins and XP you\'ve earned so far.</p></div>';
  root.appendChild(m); st.menu = m;
  m.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'r') resume(); else if (b.dataset.a === 's') { results(null, true); setup(); } else if (b.dataset.a === 'q') { results(null, true); close(); } else if (b.dataset.a === 'adm') { st.paused = false; if (st.menu) st.menu.remove(); st.menu = null; openCon(); } });
  try { m.querySelector('[data-a=r]').focus(); } catch (e) {}
}
function resume() { if (!st || !st.paused) return; st.paused = false; if (st.menu) st.menu.remove(); st.menu = null; lock(); }
function finish(winner, timeUp, why) {
  if (st.result || st.slow > 0) return; var me = st.me, won = !!winner && winner === me; st.endWhy = why || null;
  if (won) { st.xp += 30; coin('g', 100); st.cxp += 150; chal('win', 1); } else if (st.play === 'melt') { coin('g', 20 * Math.max(0, st.wave - 1)); st.cxp += 30 * Math.max(0, st.wave - 1); } else { var place = 1 + st.ents.filter(function (e) { return e !== me && score(e) > score(me); }).length; if (place <= 3) { coin('g', 30); st.cxp += 50; } }
  coin('g', 20); st.cxp += 30;
  st.slow = 1.4; st.pendingFinish = winner || { name: '', none: true }; st.banner = { t: st.t, s: won ? 'VICTORY!' : why === 'melt' ? '☢ MELTDOWN!' : why === 'lives' ? 'OUT OF LIVES' : winner ? winner.name + ' WINS' : 'DEFEAT', c: won ? '#fde047' : '#f87171' }; snd(won ? 'win' : 'lose', 0.9);
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
}
function results(winner, quiet) {
  if (!st || st.saved) return; if (winner && winner.none) winner = null; var me = st.me, won = !!winner && winner === me; st.result = true; st.saved = true; mouseDown = false;
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  if (st.q) { closeCalc(); st.q.el.remove(); st.q = null; }
  pendingXP += st.xp;
  var mult = qMult(), earned = Math.round(st.gc * mult) + st.qc, c = store(), before = lvlInfo(c.cxp); c.coins += earned; c.cxp += st.cxp; if (st.ents.some(function (e) { return e.diffKey === 'auto'; })) c.skill = Math.round(st.skill * 1000) / 1000;
  c.rec.played = (c.rec.played || 0) + (quiet ? 0 : 1); c.rec.kills = (c.rec.kills || 0) + st.kills; if (won) c.rec.wins = (c.rec.wins || 0) + 1;
  c.coins += st.dailyCoins; c.weak = st.weak; if (st.daily && c.daily && st.daily.day === c.daily.day) c.daily = st.daily;
  var S2 = c.stats || (c.stats = {}), ad = function (k, n) { S2[k] = (S2[k] || 0) + (n || 0); }; ad('matches', quiet ? 0 : 1); ad('kills', st.kills); ad('deaths', st.deaths); ad('shots', st.shots); ad('hits', st.hits); ad('heads', st.heads); ad('asked', st.asked); ad('right', st.right); ad('nadeK', st.grenKills); ad('strikes', st.strikes); ad('flashed', st.flashed); ad('hill', st.hillT); ad('time', (performance.now() - st.startT) / 1000); S2.best = Math.max(S2.best || 0, st.best);
  S2.gun = S2.gun || {}; Object.keys(st.gunKills).forEach(function (k) { S2.gun[k] = (S2.gun[k] || 0) + st.gunKills[k]; }); S2.topics = S2.topics || {}; Object.keys(st.topic).forEach(function (k) { var a = S2.topics[k] || [0, 0]; a[0] += st.topic[k][0]; a[1] += st.topic[k][1]; S2.topics[k] = a; });
  if (st.play === 'melt' && st.wave) { S2.meltBest = Math.max(S2.meltBest || 0, st.wave); if (won) ad('meltWins', 1); } if (st.play === 'koth' && won) ad('kothWins', 1);
  wr(c);
  var after = lvlInfo(c.cxp), unlocked = SHOP.filter(function (k) { return G[k].lvl > before.lv && G[k].lvl <= after.lv; });
  var crate = null; if (won && !quiet) { var hard = st.ents.filter(function (e) { return e.D && e.D.acc >= 0.44; }).length; crate = hard >= Math.max(3, st.ents.length - 1) ? 'E' : 'R'; try { API.crate(crate); } catch (e) {} }
  if (quiet) return;
  var order = st.ents.filter(function (e) { return e.me || st.play !== 'melt' || e.everOn; }).sort(function (a, b) { return (b === winner) - (a === winner) || score(b) - score(a) || b.kills - a.kills; });
  var r = el('div', 'arres'); r.innerHTML = '<div class="arwrap"><p class="arbig' + (won ? ' win' : '') + '">' + (won ? 'VICTORY!' : st.endWhy === 'melt' ? '☢ Meltdown!' : st.endWhy === 'lives' ? 'Out of lives' : winner ? esc(winner.name) + ' wins' : 'Match over') + '</p><p style="color:#9aa6bb;margin:0">' + (st.play === 'melt' ? (won ? 'You survived all 5 waves and kept the core cool. Brilliant.' : st.endWhy === 'melt' ? 'The core hit 100% on wave ' + st.wave + '. Right answers cool it down.' : 'You reached wave ' + st.wave + ' of 5.') : st.play === 'koth' ? (won ? 'You held the hill for ' + st.kothTarget + ' points.' : 'You scored ' + Math.floor(me.pts) + ' hill points and got ' + me.kills + ' kills.') : won ? 'First to the kill target. Nice.' : 'You got ' + me.kills + ' kills.') + '</p>' +
    '<div class="arcard" style="padding:10px 14px"><b>🪙 Coins:</b> ' + st.gc + ' from playing × ' + mult.toFixed(2) + ' for getting ' + st.right + '/' + st.asked + ' questions right, + ' + st.qc + ' from right answers' + (st.best > 1 ? ' (best streak 🔥 ' + st.best + ')' : '') + ' = <b>' + earned + ' coins</b>' + (st.dailyCoins ? '<br><b>📅 Daily challenges:</b> +' + st.dailyCoins + ' coins' : '') + '</div><div class="arstats"><div><b>🪙 +' + (earned + st.dailyCoins) + '</b><span>coins (you have ' + fmt(c.coins) + ')</span></div><div><b>' + st.right + '/' + st.asked + '</b><span>questions right</span></div><div><b>' + st.kills + '</b><span>kills (' + st.heads + ' headshots)</span></div><div><b>' + st.deaths + '</b><span>deaths</span></div><div><b>' + (st.shots ? Math.round(st.hits / st.shots * 100) : 0) + '%</b><span>shots on target</span></div><div><b>+' + st.cxp + '</b><span>Clash XP (level ' + after.lv + ')</span></div><div><b>+' + st.xp + '</b><span>Critical XP (added when you leave)</span></div><div><b>' + Math.round(st.skill * 100) + '%</b><span>Match me skill next time</span></div></div>' +
    (after.lv > before.lv ? '<p style="margin:0;font-weight:800;color:#67e8f9">⬆ Clash level ' + after.lv + '!' + (unlocked.length ? ' Now in the gun shop: ' + unlocked.map(function (k) { return G[k].n; }).join(', ') + '.' : '') + '</p>' : '') +
    (crate ? '<p style="margin:0;font-weight:800;color:#fde047">🎁 You earned a ' + (crate === 'E' ? 'Epic' : 'Rare') + ' crate. Open it in Rewards.</p>' : '') +
    '<section class="arcard"><h2>Scoreboard</h2><div class="artw"><table class="artable"><thead><tr><th>#</th><th>Player</th><th>Weapon</th>' + (st.play === 'koth' ? '<th>Points</th>' : '') + '<th>Kills</th><th>Deaths</th></tr></thead><tbody>' + order.map(function (e, i) { return '<tr class="' + (e.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + e.col + ';margin-right:6px"></span>' + esc(e.name) + (e.D ? ' <small style="color:' + e.D.col + '">' + e.D.n + (e.D.auto ? ' ' + Math.round(st.skill * 100) + '%' : '') + '</small>' : '') + '</td><td>' + esc(W_(e).n) + (st.mode === 'gun' ? ' (' + (e.tier + 1) + ')' : '') + '</td>' + (st.play === 'koth' ? '<td>' + Math.floor(e.pts) + '</td>' : '') + '<td>' + e.kills + '</td><td>' + e.deaths + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
    (st.missed.length ? '<section class="arcard"><h2>Questions to look at again</h2><div class="armiss">' + st.missed.slice(0, 12).map(function (q) { return '<div>' + q.p + '<em>✓ ' + ansText(q) + '</em></div>'; }).join('') + '</div><p class="arsmall" style="margin:8px 0 0">These have gone into Fix my mistakes, and Memory refresh will bring them back.</p></section>' : '<section class="arcard"><h2>Questions</h2><p style="margin:0">' + (st.asked ? 'Every question right. Brilliant!' : 'No questions this time. Get some kills!') + '</p></section>') +
    '<div class="arrow"><button type="button" class="arbtn go" data-a="again">▶ Play again</button><button type="button" class="arbtn" data-a="shop">🛒 Gun shop</button><button type="button" class="arbtn" data-a="setup">Change setup</button><button type="button" class="arbtn" data-a="exit">Exit</button></div></div>';
  root.appendChild(r);
  r.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'again') start(store()); else if (b.dataset.a === 'shop') { setupTab = 'shop'; setup(); } else if (b.dataset.a === 'setup') { setupTab = 'play'; setup(); } else close(); });
  try { r.querySelector('[data-a=again]').focus(); } catch (e) {}
}

/* ============================================================ touch ============================================================ */
function touchUI() {
  st.touch = true; root.classList.add('touch');
  var I = { fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>', aim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/></svg>', jump: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>', rel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>' };
  var t = el('div', 'artouch', '<div class="tzone"></div><div class="thint">MOVE<br>push up<br>to sprint</div><div class="tstick" hidden><i></i></div>' +
    '<button type="button" class="tb fire" aria-label="Shoot">' + I.fire + '</button><button type="button" class="tb fire2" aria-label="Shoot">' + I.fire + '</button><button type="button" class="tb aim" aria-label="Aim">' + I.aim + '</button><button type="button" class="tb jump" aria-label="Jump">' + I.jump + '</button><button type="button" class="tb rel" aria-label="Reload">' + I.rel + '</button>' +
    '<button type="button" class="tb nade" aria-label="Throw a grenade">💣<b>' + st.gren.frag + '</b></button><button type="button" class="tb flsh" aria-label="Throw a neutron flash">✨<b>' + st.gren.flash + '</b></button>' +
    '<div class="ttop"><button type="button" class="tsm" data-t="board" aria-label="Scoreboard">☰</button><button type="button" class="tsm" data-t="pause" aria-label="Pause">⏸</button></div>');
  root.appendChild(t); st.tui = t;
  var zone = t.querySelector('.tzone'), stick = t.querySelector('.tstick'), knob = stick.querySelector('i'), hint = t.querySelector('.thint'), aimB = t.querySelector('.aim'), ptr = {};
  function cap(n, e) { try { n.setPointerCapture(e.pointerId); } catch (x) {} }
  function live() { return st && !st.q && !st.paused && !st.result && !st.portrait; }
  function look(dx, dy) { if (!live()) return; var z = st.camera.fov / st.c.fov, k = 0.0046 * (st.c.tsens || 5) / 5 * z; st.lookT = 0.3; var lv = st.c.assistT; if (lv) { var n = nearestAim(); if (n.o && n.ang < (lv === 2 ? 0.16 : 0.12)) k *= lv === 2 ? 0.4 : 0.55; } st.me.a -= dx * k; st.me.pitch = clamp(st.me.pitch - dy * k * 0.85, -1.45, 1.45); }
  function hasStick() { for (var id in ptr) if (ptr[id].kind === 'stick') return true; return false; }
  zone.addEventListener('pointerdown', function (e) { e.preventDefault(); cap(zone, e); var stickSide = e.clientX < root.clientWidth * 0.42 && !hasStick(); ptr[e.pointerId] = { kind: stickSide ? 'stick' : 'look', x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY }; if (stickSide) { stick.hidden = false; hint.hidden = true; stick.style.left = (e.clientX - 66) + 'px'; stick.style.top = (e.clientY - 66) + 'px'; } });
  zone.addEventListener('pointermove', function (e) { var p = ptr[e.pointerId]; if (!p || !st) return; e.preventDefault(); if (p.kind === 'stick') { var dx = e.clientX - p.ox, dy = e.clientY - p.oy, L = Math.hypot(dx, dy), m = Math.min(L, 56), nx = L ? dx / L * m : 0, ny = L ? dy / L * m : 0; knob.style.transform = 'translate(' + nx + 'px,' + ny + 'px)'; st.touchMove = L > 6 ? [nx / 56, ny / 56] : null; st.touchSprint = L > 52 && dy < 0 && Math.abs(dx) < -dy * 0.6; knob.style.background = st.touchSprint ? 'rgba(250,204,21,.85)' : ''; } else { look(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; } });
  function endP(e) { var p = ptr[e.pointerId]; if (!p) return; if (p.kind === 'stick') { stick.hidden = true; hint.hidden = false; knob.style.transform = ''; knob.style.background = ''; if (st) { st.touchMove = null; st.touchSprint = false; } } delete ptr[e.pointerId]; }
  zone.addEventListener('pointerup', endP); zone.addEventListener('pointercancel', endP);
  /* shoot buttons: hold to shoot, drag while holding to aim */
  [].forEach.call(t.querySelectorAll('.fire, .fire2'), function (fb) {
    var id = null, lx = 0, ly = 0;
    fb.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); if (!st) return; cap(fb, e); id = e.pointerId; lx = e.clientX; ly = e.clientY; st.touchFire = (st.touchFire || 0) + 1; mouseDown = true; fb.classList.add('on'); if (live()) tryFire(); });
    fb.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; e.preventDefault(); look(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
    var up = function (e) { if (e.pointerId !== id) return; id = null; fb.classList.remove('on'); if (!st) return; st.touchFire = Math.max(0, (st.touchFire || 1) - 1); if (!st.touchFire) mouseDown = false; };
    fb.addEventListener('pointerup', up); fb.addEventListener('pointercancel', up);
  });
  function tap(sel, fn) { var b = t.querySelector(sel); b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); if (st) fn(); }); var off = function () { b.classList.remove('on'); }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); }
  tap('.jump', function () { if (live()) jump(); });
  tap('.rel', function () { if (live()) startReload(st.me); });
  tap('.nade', function () { if (live()) throwNade('frag'); }); tap('.flsh', function () { if (live()) throwNade('flash'); });
  tap('.aim', function () { st.touchAim = !st.touchAim; aimB.classList.toggle('lit', st.touchAim); });
  t.querySelector('[data-t=pause]').addEventListener('click', function () { if (st && !st.q && !st.result) pauseMenu(); });
  t.querySelector('[data-t=board]').addEventListener('click', function () { if (st) st.board = !st.board; });
}

/* ============================================================ render + HUD ============================================================ */
function syncCam(shake) {
  var me = st.me, cam = st.camera, w = W_(me), tf = st.c.fov * lerp(1, w.ads || 0.85, st.adsT) + 7 * (st.sprintT || 0) - 5 * (st.fovK || 0) * (st.fovK || 0) * (1 - st.adsT * 0.7); if (Math.abs(cam.fov - tf) > 0.01) { cam.fov = tf; cam.updateProjectionMatrix(); }
  var ld = st.land || 0, eye = me.alive ? me.y + EYE - ld * ld * 0.16 : 0.5, sh = shake ? st.shake * 0.12 : 0;
  cam.position.set(me.x + rnd(-sh, sh), eye + rnd(-sh, sh) + (shake && me.alive && me.moving && me.onGround ? Math.abs(Math.sin(st.bob)) * 0.05 * (1 - st.adsT) : 0), me.z + rnd(-sh, sh));
  cam.rotation.set(me.pitch + (shake ? st.recoil * 0.015 - ld * ld * 0.03 : 0), me.a, me.alive ? (shake ? st.roll || 0 : 0) : 0.5); cam.updateMatrixWorld();
}
/* the radiation penalty: fog closes in to near-black, the sky goes dark, and only nearby things are visible */
function radLook(dt) {
  var me = st.me, F = st.fogBase; if (!F) return;
  var tr = me.radT > 0 ? Math.min(1, me.radT / 1.2) : 0, td = ev('dark') ? 1 : 0, r0 = st.radK || 0, d0 = st.darkK || 0;
  st.radK = r0 + (tr - r0) * Math.min(1, dt * 3.5); if (st.radK < 0.002 && !tr) st.radK = 0;
  st.darkK = d0 + (td - d0) * Math.min(1, dt * 2.5); if (st.darkK < 0.002 && !td) st.darkK = 0;
  var kr = st.radK, kd = st.darkK; if (!kr && !kd && !r0 && !d0) return;
  var a = Math.min(1, kr * 1.25), fog = st.scene.fog, far = F.far * Math.pow((14 + Math.sin(st.t * 3) * 0.8) / F.far, a), near = F.near * Math.pow(1.5 / F.near, a);
  if (kd) { far = Math.min(far, F.far * Math.pow(28 / F.far, kd)); near = Math.min(near, F.near * Math.pow(2 / F.near, kd)); }
  fog.far = far; fog.near = near; var k = Math.max(kr, kd), dc = kr >= kd ? F.dark : F.black; fog.color.copy(F.col).lerp(dc, k); st.scene.background.copy(F.bg).lerp(dc, k);
  if (st.skyMat) { st.skyMat.uniforms.dk.value = k; st.skyMat.uniforms.fogc.value.copy(dc); } if (st.sunMat) st.sunMat.opacity = 1 - k; if (st.cloudMat) st.cloudMat.opacity = 0.9 * (1 - k);
  if (st.hemiL && !ev('disco')) st.hemiL.intensity = st.hemiBase.i * (1 - 0.8 * kd); if (st.sunL) st.sunL.intensity = st.sunBase * (1 - 0.9 * kd);
}
function render(dt) {
  if (!st || !R3) return; var me = st.me, cam = st.camera;
  syncCam(true);
  if (st.beamT > 0) { st.beamT -= dt; if (st.beamT <= 0) st.fx.beam.visible = false; }
  radLook(dt);
  var mbk = st.c.mblur > 0 ? mbPrep(dt) : 0;
  if (mbk) { var MB = st.mb; R3.setRenderTarget(MB.rt); R3.clear(); R3.render(st.scene, cam); R3.setRenderTarget(null); R3.clear(); R3.render(MB.scene, MB.cam); }
  else { R3.clear(); R3.render(st.scene, cam); }
  R3.clearDepth(); if (me.alive) R3.render(st.vm.scene, st.vm.cam);
  hud();
}
/* ---------- motion blur ----------
   The world is drawn off-screen, then each pixel is smeared along how far the camera turned since the last frame
   (worked out from the camera's rotation, so it needs no depth), plus a little zoom blur when you sprint or slide.
   The gun in your hands and the HUD are drawn after, so they stay sharp. Frames where you're not turning skip it. */
function mbInit() {
  if (st.mb !== undefined) return st.mb;
  var ok = R3.capabilities.isWebGL2 && (R3.extensions.has('EXT_color_buffer_float') || R3.extensions.has('EXT_color_buffer_half_float'));
  if (!ok) { st.mb = null; return null; }
  var rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: st.c.gfx === 'low' ? 0 : 4, depthBuffer: true });
  var mtl = new THREE.ShaderMaterial({ uniforms: { tC: { value: rt.texture }, uInv: { value: new THREE.Matrix4() }, uPrev: { value: new THREE.Matrix4() }, uK: { value: 0 }, uZ: { value: 0 }, uMax: { value: 0.06 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader: 'uniform sampler2D tC;uniform mat4 uInv;uniform mat4 uPrev;uniform float uK;uniform float uZ;uniform float uMax;varying vec2 vUv;\n' +
      'void main(){vec2 nd=vUv*2.0-1.0;vec4 w=uInv*vec4(nd,1.0,1.0);w/=w.w;vec4 p=uPrev*vec4(w.xyz,1.0);vec2 v=vec2(0.0);if(p.w>0.0)v=(nd-p.xy/p.w)*0.5*uK;v+=nd*uZ;float l=length(v);if(l>uMax)v*=uMax/l;\n' +
      'vec4 c=vec4(0.0);for(int i=0;i<12;i++){float t=float(i)/11.0-0.5;c+=texture2D(tC,clamp(vUv+v*t,vec2(0.0005),vec2(0.9995)));}gl_FragColor=c/12.0;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mtl); quad.frustumCulled = false; var sc = new THREE.Scene(); sc.add(quad);
  st.mb = { rt: rt, mtl: mtl, scene: sc, cam: new THREE.Camera(), vp: new THREE.Matrix4(), prev: null, rot: new THREE.Matrix4(), sz: new THREE.Vector2(), fw: new THREE.Vector3(), pfw: null, pos: null };
  return st.mb;
}
function mbPrep(dt) {
  var MB = mbInit(); if (!MB) return 0; var cam = st.camera, me = st.me, U = MB.mtl.uniforms, strong = st.c.mblur === 2;
  MB.rot.extractRotation(cam.matrixWorld).transpose(); MB.vp.multiplyMatrices(cam.projectionMatrix, MB.rot);
  cam.getWorldDirection(MB.fw); var ang = MB.pfw ? MB.pfw.angleTo(MB.fw) : 0, pos = [me.x, me.y, me.z], spd = MB.pos && dt > 0.001 ? Math.hypot(pos[0] - MB.pos[0], pos[1] - MB.pos[1], pos[2] - MB.pos[2]) / dt : 0;
  var prev = MB.prev; if (!prev) prev = MB.prev = new THREE.Matrix4(); U.uPrev.value.copy(prev); prev.copy(MB.vp); MB.pfw = MB.fw.clone(); MB.pos = pos;
  if (dt < 0.001 || ang > 0.4 || spd > 45 || st.paused || st.q) return 0; /* a respawn or a teleport, not motion */
  var K = clamp((strong ? 1 / 40 : 1 / 100) / dt, 0, 3), z = me.alive ? Math.max(0, spd - 8) * (strong ? 0.0019 : 0.0012) * K : 0;
  if (ang * K / (cam.fov * Math.PI / 180) * st.canvas.height < 1.2 && z < 0.0015) return 0; /* barely moving: draw normally */
  R3.getDrawingBufferSize(MB.sz); if (MB.rt.width !== MB.sz.x || MB.rt.height !== MB.sz.y) MB.rt.setSize(MB.sz.x, MB.sz.y);
  U.uInv.value.copy(MB.vp).invert(); U.uK.value = K; U.uZ.value = Math.min(z, 0.03); U.uMax.value = strong ? 0.085 : 0.04;
  return K;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function project(v) { var p = v.clone().project(st.camera); if (p.z > 1) return null; return { x: (p.x + 1) / 2 * st.hud.width, y: (1 - p.y) / 2 * st.hud.height }; }
function hud() {
  var g = st.hg, CW = st.hud.width, CH = st.hud.height, d = (st.hdpr || 1) * (st.uiS || 1), me = st.me, w = W_(me), pad = 16 * d, cx = CW / 2, cy = CH / 2, i;
  var hx = st.touch ? cx - 252 * d : pad, ax = st.touch ? cx + 12 * d : CW - pad - 250 * d;
  g.clearRect(0, 0, CW, CH); g.save(); g.textBaseline = 'middle';
  var scoped = w.scope && st.adsT > 0.85 && me.alive;
  if (scoped) { var R = Math.min(CW, CH) * 0.42; g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, CW, CH); g.arc(cx, cy, R, 0, Math.PI * 2, true); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2 * d; g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); g.strokeStyle = w.kind === 'rail' ? '#22d3ee' : '#ef4444'; g.lineWidth = 1.5 * d; g.beginPath(); g.arc(cx, cy, 3 * d, 0, 6.3); g.stroke(); var vg = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = vg; g.beginPath(); g.arc(cx, cy, R, 0, 6.3); g.fill(); }
  /* name tags */
  st.ents.forEach(function (e) { if (e.me || !e.alive) return; var dd = Math.hypot(e.x - me.x, e.z - me.z), rdr = st.radarT > 0; if (rdr ? dd > 140 : (dd > (st.radK > 0.4 ? 13 : 50) || !los(me.x, me.z, e.x, e.z, me.y + EYE, e.y + 1.4))) return; var p = project(new THREE.Vector3(e.x, e.y + 2.7, e.z)); if (!p) return; var a = clamp(1.5 - dd / 40, 0.35, 1), ww = (rdr || e.blind > 0 ? 118 : 80) * d; g.globalAlpha = a; g.font = '800 ' + (12 * d) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.5)'; rr(g, p.x - ww / 2, p.y - 18 * d, ww, 24 * d, 6 * d); g.fill(); g.fillStyle = e.col; g.fillText((e.blind > 0 ? '💫 ' : '') + e.name + (rdr ? ' · ' + Math.round(dd) + 'm' : ''), p.x, p.y - 10 * d); g.fillStyle = '#333'; g.fillRect(p.x - ww / 2 + 5 * d, p.y + 0.5 * d, ww - 10 * d, 3.5 * d); g.fillStyle = e.hp > 50 ? '#22c55e' : e.hp > 25 ? '#eab308' : '#ef4444'; g.fillRect(p.x - ww / 2 + 5 * d, p.y + 0.5 * d, (ww - 10 * d) * clamp(e.hp / 100, 0, 1), 3.5 * d); if (isFinal(e)) { g.fillStyle = '#f5c542'; g.font = '900 ' + (16 * d) + 'px system-ui,sans-serif'; g.fillText('★', p.x, p.y - 30 * d); } g.globalAlpha = 1; });
  if (st.play === 'koth' && st.hill && me.alive && !scoped) { var HH = st.hill, hd = Math.hypot(HH.x - me.x, HH.z - me.z); if (hd > HH.r) { var ha = angDiff(me.a, Math.atan2(-(HH.x - me.x), -(HH.z - me.z))), half = Math.atan(Math.tan(st.camera.fov * Math.PI / 360) * st.camera.aspect), hcol = HH.owner ? (HH.owner.me ? '#fde047' : HH.owner.col) : HH.cont ? '#ffffff' : '#22d3ee', p3 = Math.abs(ha) < half * 0.92 ? project(new THREE.Vector3(HH.x, 2.4, HH.z)) : null; g.textAlign = 'center'; g.font = '900 ' + (14 * d) + 'px system-ui,sans-serif'; if (p3) { g.fillStyle = 'rgba(5,8,13,.62)'; rr(g, p3.x - 48 * d, p3.y - 14 * d, 96 * d, 26 * d, 9 * d); g.fill(); g.fillStyle = hcol; g.fillText('👑 ' + Math.round(hd) + ' m', p3.x, p3.y); } else { var sx = ha > 0 ? 46 * d : CW - 46 * d, dir2 = ha > 0 ? -1 : 1; g.fillStyle = hcol; g.beginPath(); g.moveTo(sx + dir2 * 16 * d, cy); g.lineTo(sx - dir2 * 4 * d, cy - 14 * d); g.lineTo(sx - dir2 * 4 * d, cy + 14 * d); g.closePath(); g.fill(); g.fillStyle = 'rgba(5,8,13,.62)'; rr(g, sx - 34 * d, cy + 20 * d, 68 * d, 22 * d, 7 * d); g.fill(); g.fillStyle = hcol; g.font = '900 ' + (12 * d) + 'px system-ui,sans-serif'; g.fillText('👑 ' + Math.round(hd) + 'm', sx, cy + 31 * d); } } }
  /* damage numbers */
  st.dnums.forEach(function (n) { var p = project(n.p); if (!p) return; var k = (st.t - n.t) / 0.9, pop = 1 + Math.max(0, 1 - k * 7) * 0.6; g.globalAlpha = 1 - k; g.font = '900 ' + ((n.head ? 22 : 17) * d * pop) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4 * d; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(n.v, p.x, p.y - k * 40 * d); g.fillStyle = n.head ? '#fde047' : '#fff'; g.fillText(n.v, p.x, p.y - k * 40 * d); g.globalAlpha = 1; });
  /* crosshair */
  if (me.alive && !scoped && st.adsT < 0.6) { var sp = (w.melee ? 0 : (w.spr * 260 + 5) * (me.moving ? 1.35 : 1) * (me.onGround ? 1 : 1.5) + st.recoil * 12) * d, ln = 8 * d; g.strokeStyle = me.boostT > 0 ? '#facc15' : '#fff'; g.lineWidth = 2 * d; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3; if (w.melee) { g.beginPath(); g.arc(cx, cy, 12 * d, 0, 6.3); g.stroke(); } else { g.beginPath(); g.moveTo(cx - sp - ln, cy); g.lineTo(cx - sp, cy); g.moveTo(cx + sp, cy); g.lineTo(cx + sp + ln, cy); g.moveTo(cx, cy - sp - ln); g.lineTo(cx, cy - sp); g.moveTo(cx, cy + sp); g.lineTo(cx, cy + sp + ln); g.stroke(); g.fillStyle = '#fff'; g.fillRect(cx - d, cy - d, 2 * d, 2 * d); } g.shadowBlur = 0; }
  else if (me.alive && st.adsT >= 0.6 && !w.scope) { g.fillStyle = '#ef4444'; g.beginPath(); g.arc(cx, cy, 2.5 * d, 0, 6.3); g.fill(); }
  if (st.killT > 0) { var kk = st.killT / 0.45, ks0 = (14 + Math.max(0, kk - 0.75) * 40) * d, ki = 5 * d; g.globalAlpha = Math.min(1, kk * 2.5); g.strokeStyle = '#ef4444'; g.lineWidth = 3.5 * d; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 4; g.beginPath(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.moveTo(cx + q[0] * ks0, cy + q[1] * ks0); g.lineTo(cx + q[0] * ki, cy + q[1] * ki); }); g.stroke(); g.shadowBlur = 0; g.globalAlpha = 1; }
  else if (st.hitT > 0) { g.strokeStyle = st.headT > 0 ? '#fde047' : '#fff'; g.lineWidth = 2.5 * d; var hh = (10 + st.hitT / 0.16 * 4) * d; g.beginPath(); g.moveTo(cx - hh, cy - hh); g.lineTo(cx - hh / 2, cy - hh / 2); g.moveTo(cx + hh, cy - hh); g.lineTo(cx + hh / 2, cy - hh / 2); g.moveTo(cx - hh, cy + hh); g.lineTo(cx - hh / 2, cy + hh / 2); g.moveTo(cx + hh, cy + hh); g.lineTo(cx + hh / 2, cy + hh / 2); g.stroke(); }
  /* speed lines at the screen edges while sprinting or sliding */
  var spk = me.alive ? Math.max((st.sprintT || 0) * 0.7, me.slideV ? 1 : 0) : 0; if (spk > 0.05 && !scoped) { g.strokeStyle = 'rgba(255,255,255,' + (0.16 * spk) + ')'; g.lineWidth = 1.5 * d; g.beginPath(); var rIn = Math.hypot(CW, CH) * 0.36; for (var li = 0; li < 22; li++) { var la = Math.random() * 6.283, r0 = rIn + Math.random() * rIn * 0.35, r1 = r0 + rIn * (0.25 + Math.random() * 0.4); g.moveTo(cx + Math.cos(la) * r0, cy + Math.sin(la) * r0); g.lineTo(cx + Math.cos(la) * r1, cy + Math.sin(la) * r1); } g.stroke(); }
  /* damage direction + low health */
  if (st.dmgT > 0) { var an = -angDiff(me.a, st.dmgFrom) - Math.PI / 2; g.strokeStyle = 'rgba(239,68,68,' + clamp(st.dmgT * 2, 0, 0.9) + ')'; g.lineWidth = 7 * d; g.beginPath(); g.arc(cx, cy, 90 * d, an - 0.35, an + 0.35); g.stroke(); }
  if (st.dmgT > 0 || (me.alive && me.hp < 40)) { var a = Math.max(st.dmgT * 1.2, me.alive && me.hp < 40 ? (40 - me.hp) / 80 : 0), gr = g.createRadialGradient(cx, cy, CH * 0.3, cx, cy, CH * 0.85); gr.addColorStop(0, 'rgba(200,0,0,0)'); gr.addColorStop(1, 'rgba(200,0,0,' + clamp(a, 0, 0.55) + ')'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); }
  if (st.radK > 0.01) { var rk = st.radK, rg2 = g.createRadialGradient(cx, cy, CH * 0.18, cx, cy, CH * 0.8); rg2.addColorStop(0, 'rgba(60,140,20,0)'); rg2.addColorStop(0.55, 'rgba(40,110,10,' + (0.3 * rk) + ')'); rg2.addColorStop(1, 'rgba(8,36,0,' + (0.85 * rk) + ')'); g.fillStyle = rg2; g.fillRect(0, 0, CW, CH); g.fillStyle = 'rgba(190,242,100,' + (0.05 * rk) + ')'; for (var gi = 0; gi < 40; gi++) g.fillRect(Math.random() * CW, Math.random() * CH, 2 * d, 2 * d); }
  /* health */
  g.fillStyle = 'rgba(5,8,13,.72)'; rr(g, hx, CH - pad - 62 * d, 240 * d, 62 * d, 14 * d); g.fill();
  g.font = '900 ' + (28 * d) + 'px ui-monospace,monospace'; g.textAlign = 'left'; g.fillStyle = me.hp > 50 ? '#e8edf7' : me.hp > 25 ? '#fde047' : '#f87171'; g.fillText('✚ ' + Math.max(0, Math.ceil(me.hp)), hx + 14 * d, CH - pad - 40 * d);
  if (me.radT > 0 && me.alive) { g.textAlign = 'center'; g.font = '900 ' + (16 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#bef264'; g.fillText('☢ IRRADIATED ' + Math.ceil(me.radT) + 's · slowed · answer right to clear', cx, CH - pad - 84 * d); g.textAlign = 'left'; }
  if (me.boostT > 0 && me.alive) { g.font = '800 ' + (12 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#facc15'; g.fillText('⚡ BOOST ' + Math.ceil(me.boostT) + 's', hx + 122 * d, CH - pad - 40 * d); }
  else if (st.shieldHP > 0 && me.alive) { g.font = '800 ' + (12 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#7dd3fc'; g.fillText('🛡 SHIELD ' + Math.ceil(st.shieldHP), hx + 122 * d, CH - pad - 40 * d); }
  else if (me.inv > 0 && me.alive) { g.font = '800 ' + (11 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#7dd3fc'; g.fillText('SPAWN SHIELD', hx + 130 * d, CH - pad - 40 * d); }
  g.fillStyle = '#1f2937'; rr(g, hx + 14 * d, CH - pad - 19 * d, 212 * d, 8 * d, 4 * d); g.fill(); g.fillStyle = me.hp > 50 ? '#22c55e' : me.hp > 25 ? '#eab308' : '#ef4444'; rr(g, hx + 14 * d, CH - pad - 19 * d, Math.max(8 * d, 212 * d * clamp(me.hp / 100, 0, 1)), 8 * d, 4 * d); g.fill();
  if (st.shieldHP > 0 && me.alive) { g.fillStyle = st.shieldHit > 0 ? '#e0f2fe' : '#38bdf8'; rr(g, hx + 14 * d, CH - pad - 28 * d, Math.max(6 * d, 212 * d * clamp(st.shieldHP / 60, 0, 1)), 5 * d, 2.5 * d); g.fill(); }
  if ((st.stam != null && st.stam < 0.999) || me.sprinting) { g.fillStyle = 'rgba(5,8,13,.72)'; rr(g, hx, CH - pad - 76 * d, 240 * d, 10 * d, 5 * d); g.fill(); g.fillStyle = st.stamLock ? '#ef4444' : me.sprinting ? '#facc15' : '#a3a3a3'; rr(g, hx + 3 * d, CH - pad - 73 * d, Math.max(4 * d, 234 * d * st.stam), 4 * d, 2 * d); g.fill(); }
  /* ammo */
  g.fillStyle = 'rgba(5,8,13,.72)'; rr(g, ax, CH - pad - 62 * d, 250 * d, 62 * d, 14 * d); g.fill(); g.textAlign = 'right';
  g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.fillStyle = w.col; g.fillText(w.n + (st.mode === 'dm' && me.slots.length > 1 ? '  (Q to swap)' : ''), ax + 236 * d, CH - pad - 46 * d); g.textAlign = 'left'; g.fillStyle = '#d9f99d'; g.fillText('💣 ' + st.gren.frag + '  ✨ ' + st.gren.flash, ax + 14 * d, CH - pad - 46 * d); g.textAlign = 'right';
  g.font = '900 ' + (26 * d) + 'px ui-monospace,monospace'; g.fillStyle = w.mag && ammo(me) <= Math.ceil(w.mag * 0.2) ? '#f87171' : '#e8edf7'; g.fillText(w.melee ? '∞' : me.reloadT > 0 ? 'RELOADING' : ammo(me) + ' / ' + w.mag, ax + 236 * d, CH - pad - 20 * d);
  if (me.reloadT > 0 && w.rel) { g.fillStyle = '#1f2937'; g.fillRect(ax + 14 * d, CH - pad - 8 * d, 222 * d, 4 * d); g.fillStyle = '#38bdf8'; g.fillRect(ax + 14 * d, CH - pad - 8 * d, 222 * d * clamp(1 - me.reloadT / (w.rel * (me.D ? me.D.fire : 1)), 0, 1), 4 * d); g.textAlign = 'center'; g.font = '800 ' + (14 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#e8edf7'; g.fillText('Reloading…', cx, cy + 48 * d); }
  else if (w.mag && ammo(me) === 0 && me.alive) { g.textAlign = 'center'; g.font = '800 ' + (14 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#f87171'; g.fillText(st.touch ? 'Tap ↻ to reload' : 'Press R to reload', cx, cy + 48 * d); }
  if (w.spin && st.spin > 0 && st.spin < 1) { g.textAlign = 'center'; g.font = '800 ' + (12 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#f472b6'; g.fillText('Spinning up ' + Math.round(st.spin * 100) + '%', cx, cy + 66 * d); }
  /* top bar: weapon ladder or deathmatch score */
  var lw = Math.min(CW * 0.5, 460 * d), lx = cx - lw / 2, ly = 14 * d;
  g.fillStyle = 'rgba(5,8,13,.72)'; rr(g, lx - 10 * d, ly - 6 * d, lw + 20 * d, 52 * d, 14 * d); g.fill();
  if (st.mode === 'gun') { var n = st.lad.length, cw = lw / n; for (i = 0; i < n; i++) { var W2 = G[st.lad[i]]; g.fillStyle = i === me.tier ? W2.col : i < me.tier ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)'; rr(g, lx + i * cw + 2 * d, ly, cw - 4 * d, 9 * d, 3 * d); g.fill(); var k = 0; st.ents.forEach(function (e) { if (!e.me && e.tier === i) { g.fillStyle = e.col; g.beginPath(); g.arc(lx + i * cw + cw / 2 + (k - 1) * 6 * d, ly + 16 * d, 3 * d, 0, 6.3); g.fill(); k++; } }); } g.textAlign = 'center'; g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.fillStyle = w.col; g.fillText(w.n + '   ' + (me.tier + 1) + '/' + n, cx, ly + 33 * d); }
  else if (st.play === 'melt') { var left = 0; st.ents.forEach(function (e) { if (!e.me && e.alive) left++; }); g.textAlign = 'center'; g.font = '900 ' + (15 * d) + 'px ui-monospace,monospace'; g.fillStyle = '#e8edf7'; g.fillText((st.waveT > 0 ? 'WAVE ' + st.wave + ' CLEARED · next in ' + Math.ceil(st.waveT) + 's' : 'WAVE ' + st.wave + '/5 · ' + left + ' bot' + (left === 1 ? '' : 's') + ' left') + ' · ' + (st.lives > 0 ? '❤'.repeat(st.lives) : '💀'), cx, ly + 10 * d); var bw2 = lw * 0.86, bx2 = cx - bw2 / 2, by3 = ly + 22 * d, ck = clamp(st.core / 100, 0, 1); g.fillStyle = '#1f2937'; rr(g, bx2, by3, bw2, 14 * d, 7 * d); g.fill(); g.fillStyle = st.core > 80 ? (Math.sin(st.t * 12) > 0 ? '#ef4444' : '#f97316') : st.core > 55 ? '#eab308' : '#22c55e'; rr(g, bx2, by3, Math.max(14 * d, bw2 * ck), 14 * d, 7 * d); g.fill(); g.font = '900 ' + (10.5 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#fff'; g.fillText('☢ CORE ' + Math.round(st.core) + '%' + (st.core > 80 ? ' · ANSWER RIGHT TO COOL IT!' : ''), cx, by3 + 7.5 * d); }
  else if (st.play === 'koth') { var kl2 = st.ents.slice().sort(function (a, b) { return b.pts - a.pts; })[0], H = st.hill, km = Math.max(0, Math.floor(st.dmEnd / 60)), ks = Math.max(0, Math.floor(st.dmEnd % 60)); g.textAlign = 'center'; g.font = '900 ' + (15 * d) + 'px ui-monospace,monospace'; g.fillStyle = '#e8edf7'; g.fillText('👑 You ' + Math.floor(me.pts) + '  ·  ' + (kl2.pts < 1 ? 'nobody yet' : kl2 === me ? 'you lead' : kl2.name + ' ' + Math.floor(kl2.pts)) + '  ·  first to ' + st.kothTarget, cx, ly + 10 * d); g.font = '800 ' + (12.5 * d) + 'px system-ui,sans-serif'; g.fillStyle = H.owner === me ? '#fde047' : H.cont ? '#ffffff' : H.owner ? H.owner.col : '#67e8f9'; g.fillText((H.owner === me ? '👑 HOLDING THE HILL' : H.cont ? '⚔ HILL CONTESTED' : H.owner ? H.owner.name + ' holds the hill' : 'Get to the hill!') + '  ·  moves in ' + Math.ceil(H.t) + 's  ·  ' + km + ':' + String(ks).padStart(2, '0'), cx, ly + 31 * d); }
  else { var lead = st.ents.slice().sort(function (a, b) { return b.kills - a.kills; })[0], mm = Math.max(0, Math.floor(st.dmEnd / 60)), ss = Math.max(0, Math.floor(st.dmEnd % 60)); g.textAlign = 'center'; g.font = '900 ' + (15 * d) + 'px ui-monospace,monospace'; g.fillStyle = '#e8edf7'; g.fillText('You ' + me.kills + '  ·  ' + (!lead.kills ? 'no kills yet' : lead === me ? 'you lead' : lead.name + ' ' + lead.kills) + '  ·  first to ' + st.c.dmKills, cx, ly + 10 * d); g.font = '800 ' + (13 * d) + 'px ui-monospace,monospace'; g.fillStyle = st.dmEnd < 30 ? '#f87171' : '#93a3bd'; g.fillText(mm + ':' + String(ss).padStart(2, '0'), cx, ly + 31 * d); }
  if (st.event) { var E2 = st.event.E, et = E2.ic + ' ' + E2.n + ' · ' + Math.max(0, Math.ceil(st.event.t)) + 's'; g.font = '900 ' + (13 * d) + 'px system-ui,sans-serif'; g.textAlign = 'center'; var ew = g.measureText(et).width + 24 * d; g.fillStyle = 'rgba(5,8,13,.8)'; rr(g, cx - ew / 2, ly + 52 * d, ew, 24 * d, 12 * d); g.fill(); g.strokeStyle = E2.col; g.lineWidth = 1.5 * d; g.stroke(); g.fillStyle = E2.col; g.fillText(et, cx, ly + 64 * d); }
  g.textAlign = 'right'; g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#fde047'; g.fillText('🪙 ' + st.coins + ' × ' + qMult().toFixed(1) + (st.streak > 1 ? '   ·   🔥 ' + st.streak : '') + '   ·   ' + st.right + '/' + st.asked + ' right', ax + 250 * d, CH - pad - 76 * d);
  /* kill feed */
  g.font = '700 ' + (13 * d) + 'px system-ui,sans-serif'; st.feed.forEach(function (f, i) { var age = st.t - f.t; g.globalAlpha = clamp(6 - age, 0, 1); var tw = g.measureText(f.s).width + 18 * d; g.fillStyle = 'rgba(5,8,13,.65)'; var fy = (st.touch ? 66 / (st.uiS || 1) : 0) * d; rr(g, CW - pad - tw, fy + 74 * d + i * 27 * d, tw, 23 * d, 7 * d); g.fill(); g.fillStyle = f.c; g.textAlign = 'right'; g.fillText(f.s, CW - pad - 9 * d, fy + 86 * d + i * 27 * d); }); g.globalAlpha = 1;
  /* kill popups */
  st.popups.slice(-2).forEach(function (p, i) { var k = (st.t - p.t) / 1.6, y = cy - 120 * d - i * 44 * d - k * 12 * d; g.globalAlpha = k < 0.8 ? 1 : (1 - k) / 0.2; g.textAlign = 'center'; g.font = '900 ' + (22 * d) + 'px system-ui,sans-serif'; g.lineWidth = 5 * d; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(p.s, cx, y); g.fillStyle = /HEADSHOT/.test(p.s) ? '#fde047' : '#fff'; g.fillText(p.s, cx, y); g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#fde047'; g.fillText(p.sub, cx, y + 20 * d); g.globalAlpha = 1; });
  /* multi-kill / streak callout: slams in big, then settles and fades */
  if (st.ann) { var ak = (st.t - st.ann.t) / 2.2; if (ak >= 1) st.ann = null; else { var asc = ak < 0.08 ? 1.8 - ak / 0.08 * 0.8 : 1, ay = cy - 175 * d; g.globalAlpha = ak < 0.8 ? 1 : (1 - ak) / 0.2; g.textAlign = 'center'; g.font = 'italic 900 ' + (34 * d * asc) + 'px system-ui,sans-serif'; g.lineWidth = 7 * d; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(st.ann.s, cx, ay); g.fillStyle = st.ann.c; g.fillText(st.ann.s, cx, ay); if (st.ann.sub) { g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.lineWidth = 4 * d; g.strokeText(st.ann.sub, cx, ay + 26 * d); g.fillStyle = '#e8edf7'; g.fillText(st.ann.sub, cx, ay + 26 * d); } g.globalAlpha = 1; } }
  /* banner */
  if (st.banner) { var bk = (st.t - st.banner.t) / 3; g.globalAlpha = bk < 0.85 ? 1 : (1 - bk) / 0.15; g.textAlign = 'center'; g.font = '900 ' + (st.slow > 0 ? 54 : 26) * d + 'px system-ui,sans-serif'; g.lineWidth = 6 * d; g.strokeStyle = 'rgba(0,0,0,.65)'; var by2 = st.slow > 0 ? cy - 20 * d : (st.event ? 124 : 96) * d; g.strokeText(st.banner.s, cx, by2); g.fillStyle = st.banner.c; g.fillText(st.banner.s, cx, by2); if (st.banner.sub) { g.font = '700 ' + (14 * d) + 'px system-ui,sans-serif'; g.lineWidth = 4 * d; g.strokeText(st.banner.sub, cx, by2 + 28 * d); g.fillStyle = '#e8edf7'; g.fillText(st.banner.sub, cx, by2 + 28 * d); } g.globalAlpha = 1; }
  /* minimap */
  var ms = Math.min(150 * d, CW * 0.17), cs2 = ms / Math.max(st.gw, st.gh), mx0 = pad, my0 = pad; g.fillStyle = 'rgba(5,8,13,.66)'; rr(g, mx0 - 5 * d, my0 - 5 * d, st.gw * cs2 + 10 * d, st.gh * cs2 + 10 * d, 8 * d); g.fill();
  for (var yy = 0; yy < st.gh; yy++) for (var xx = 0; xx < st.gw; xx++) { var c = st.grid[yy][xx]; if (st.multi) { var uu = st.up[yy][xx]; if (uu !== '.') { g.fillStyle = uu === '#' || uu === 'm' || uu === 'h' ? 'rgba(203,213,225,.7)' : 'rgba(125,211,252,.3)'; g.fillRect(mx0 + xx * cs2, my0 + yy * cs2, cs2, cs2); } if (SLOPE[c]) { g.fillStyle = SLOPE[c][2] ? 'rgba(251,146,60,.85)' : 'rgba(203,213,225,.5)'; g.fillRect(mx0 + xx * cs2, my0 + yy * cs2, cs2, cs2); continue; } } if (c) { g.fillStyle = TALL[c] ? (c === 4 ? 'rgba(56,217,245,.8)' : 'rgba(160,175,195,.55)') : 'rgba(234,179,8,.45)'; g.fillRect(mx0 + xx * cs2, my0 + yy * cs2, cs2, cs2); } else if (st.water && st.water[yy][xx]) { g.fillStyle = 'rgba(56,160,230,.45)'; g.fillRect(mx0 + xx * cs2, my0 + yy * cs2, cs2, cs2); } }
  if (st.play === 'koth' && st.hill) { g.strokeStyle = st.hill.owner && st.hill.owner.me ? '#fde047' : '#22d3ee'; g.lineWidth = 2 * d; g.beginPath(); g.arc(mx0 + st.hill.x / CELL * cs2, my0 + st.hill.z / CELL * cs2, st.hill.r / CELL * cs2, 0, 6.3); g.stroke(); }
  st.ents.forEach(function (e) { if (!e.alive) return; if (!e.me && !(st.radarT > 0) && (st.radK > 0.4 || !(los(me.x, me.z, e.x, e.z, me.y + EYE, e.y + 1.4) || e.shootAnim > 0))) return; g.fillStyle = e.me ? '#fde047' : e.col; g.beginPath(); g.arc(mx0 + e.x / CELL * cs2, my0 + e.z / CELL * cs2, (e.me ? 3.4 : 2.8) * d, 0, 6.3); g.fill(); if (st.multi && e.y > 1.8) { g.strokeStyle = '#fff'; g.lineWidth = 1.3 * d; g.stroke(); } });
  g.strokeStyle = '#fde047'; g.lineWidth = 1.6 * d; g.beginPath(); g.moveTo(mx0 + me.x / CELL * cs2, my0 + me.z / CELL * cs2); g.lineTo(mx0 + (me.x - Math.sin(me.a) * 5) / CELL * cs2, my0 + (me.z - Math.cos(me.a) * 5) / CELL * cs2); g.stroke();
  var chips = []; if (gspd() !== 1) chips.push(['🏃 SPEED ' + Math.round(gspd() * 100) + '%', gspd() > 1 ? '#fb923c' : '#38bdf8']); if (st.radarT > 0) chips.push(['📡 RADAR ' + Math.ceil(st.radarT) + 's', '#22d3ee']); if (st.shieldHP > 0) chips.push(['🛡 SHIELD ' + Math.ceil(st.shieldHP), '#7dd3fc']); if (st.mode !== 'gun' && st.streak > 0) chips.push(['🔥 ' + st.streak + ' in a row · ' + nextStreakTxt(st.streak).replace(' more right in a row for ', ' more → '), '#fdba74']);
  g.font = '800 ' + (11.5 * d) + 'px system-ui,sans-serif'; g.textAlign = 'left'; chips.forEach(function (ch, ci) { var tw = g.measureText(ch[0]).width + 16 * d, yy2 = my0 + st.gh * cs2 + 12 * d + ci * 26 * d; g.fillStyle = 'rgba(5,8,13,.72)'; rr(g, mx0 - 5 * d, yy2, tw, 22 * d, 7 * d); g.fill(); g.fillStyle = ch[1]; g.fillText(ch[0], mx0 + 3 * d, yy2 + 11 * d); });
  /* death */
  if (!me.alive && !st.result) { g.fillStyle = 'rgba(60,0,0,.4)'; g.fillRect(0, 0, CW, CH); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 ' + (34 * d) + 'px system-ui,sans-serif'; g.fillText('Eliminated' + (st.killer && st.killer !== me ? ' by ' + st.killer.name : ''), cx, CH * 0.4); g.font = '700 ' + (16 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#e5e7eb'; g.fillText((st.killer && st.killer !== me ? 'with the ' + W_(st.killer).n + ' · ' : '') + 'back in ' + Math.max(0, me.respawn).toFixed(1) + ' s' + (st.play === 'melt' ? ' · ' + st.lives + (st.lives === 1 ? ' life' : ' lives') + ' left' : ''), cx, CH * 0.4 + 34 * d); }
  /* scoreboard */
  if (st.board) { var bw = Math.min(CW * 0.86, 620 * d), bh = (64 + st.ents.length * 32) * d, bx = cx - bw / 2, by = cy - bh / 2; g.fillStyle = 'rgba(5,8,13,.9)'; rr(g, bx, by, bw, bh, 16 * d); g.fill(); g.textAlign = 'left'; g.font = '800 ' + (13 * d) + 'px system-ui,sans-serif'; g.fillStyle = '#93a3bd'; g.fillText('PLAYER', bx + 22 * d, by + 30 * d); g.fillText('WEAPON', bx + bw * 0.44, by + 30 * d); g.fillText(st.play === 'koth' ? 'POINTS · K / D' : 'K / D', bx + bw * (st.play === 'koth' ? 0.7 : 0.84), by + 30 * d);
    st.ents.filter(function (e) { return e.me || st.play !== 'melt' || e.everOn; }).sort(function (a, b) { return score(b) - score(a) || b.kills - a.kills; }).forEach(function (e, i) { var Y = by + (64 + i * 32) * d; g.font = '800 ' + (14 * d) + 'px system-ui,sans-serif'; g.fillStyle = e.me ? '#fde047' : e.col; g.fillText(e.name + (e.D ? ' (' + e.D.n + ')' : ''), bx + 22 * d, Y); g.fillStyle = '#e8edf7'; g.fillText(W_(e).n + (st.mode === 'gun' ? ' ' + (e.tier + 1) : ''), bx + bw * 0.44, Y); g.fillText((st.play === 'koth' ? Math.floor(e.pts) + ' pts   ' : '') + e.kills + ' / ' + e.deaths, bx + bw * (st.play === 'koth' ? 0.7 : 0.84), Y); }); }
  if ((st.autoFire || (!st.touch && st.c.autoShootPC)) && me.alive) { g.textAlign = 'center'; g.font = '900 ' + (11 * d) + 'px system-ui,sans-serif'; g.fillStyle = st.autoFire ? '#fca5a5' : 'rgba(255,255,255,.35)'; g.fillText('AUTO', cx, cy + 30 * d); }
  if (st.play === 'melt' && st.core > 80 && !st.result) { var pa = (Math.sin(st.t * 8) * 0.5 + 0.5) * 0.4 * (st.core - 80) / 20, rg3 = g.createRadialGradient(cx, cy, CH * 0.35, cx, cy, CH * 0.9); rg3.addColorStop(0, 'rgba(255,0,0,0)'); rg3.addColorStop(1, 'rgba(255,30,0,' + pa + ')'); g.fillStyle = rg3; g.fillRect(0, 0, CW, CH); }
  if (me.alive && inWater(me)) { var wg = g.createLinearGradient(0, CH * 0.7, 0, CH); wg.addColorStop(0, 'rgba(30,136,200,0)'); wg.addColorStop(1, 'rgba(30,136,200,.28)'); g.fillStyle = wg; g.fillRect(0, CH * 0.7, CW, CH * 0.3); }
  if (st.flashT > 0) { g.fillStyle = 'rgba(255,255,255,' + clamp(st.flashT / 1.1, 0, 1) + ')'; g.fillRect(0, 0, CW, CH); }
  if (st.portrait) { g.fillStyle = 'rgba(3,6,12,.86)'; g.fillRect(0, 0, CW, CH); g.textAlign = 'center'; g.fillStyle = '#fff'; var pf = 26 * (st.hdpr || 1); g.font = '900 ' + pf + 'px system-ui,sans-serif'; var pw = g.measureText('📱 Turn your phone sideways').width; if (pw > CW * 0.9) { pf *= CW * 0.9 / pw; g.font = '900 ' + pf + 'px system-ui,sans-serif'; } g.fillText('📱 Turn your phone sideways', cx, cy - 14 * (st.hdpr || 1)); g.font = '700 ' + (14 * (st.hdpr || 1)) + 'px system-ui,sans-serif'; g.fillStyle = '#cbd5e1'; g.fillText('The game waits until you do.', cx, cy + 20 * (st.hdpr || 1)); }
  if (document.pointerLockElement !== st.canvas && !st.touch && !st.q && !st.paused && !st.result && st.slow <= 0) { g.textAlign = 'center'; g.font = '800 ' + (15 * d) + 'px system-ui,sans-serif'; g.fillStyle = 'rgba(5,8,13,.75)'; rr(g, cx - 140 * d, CH * 0.64 - 19 * d, 280 * d, 38 * d, 10 * d); g.fill(); g.fillStyle = '#fff'; g.fillText('Click to aim with the mouse', cx, CH * 0.64); }
  g.restore();
}

/* a message from Critical (e.g. "today's plan time is up"): shown in the match, or on the setup screen */
function note(t) { if (st && !st.over) { st.banner = { t: st.t, s: t, c: '#fde047' }; feed(t, '#fde047'); snd('radar', 0.6); return; } if (root) { var d = el('div', 'arnote', esc(t)); root.appendChild(d); setTimeout(function () { d.remove(); }, 9000); } }
window.CRIT_ARENA = { open: open, close: close, note: note, _st: function () { return st; }, _G: G, _store: store, _wr: wr, _start: function (o) { start(store(), o); }, _dbg: { cmd: function (l) { runCmd(l); }, nade: function (k) { throwNade(k || 'frag'); }, hill: function () { var H = st.hill; return H && { x: H.x, z: H.z, owner: H.owner && H.owner.name, cont: H.cont, t: H.t }; }, ev: function (k) { startEvent(k); }, gloss: function (h, tr, q, ch) { return gloss(h, tr, q, ch); }, ask: function () { askQ(); }, near: function () { var n = nearestAim(); return { ang: n.ang, dist: n.dist, name: n.o && n.o.name, auto: autoTarget(), af: st.autoFire }; }, r3: function () { return R3; }, manual: function (v) { st.manual = v; }, step: function (n, d) { for (var i = 0; i < n; i++) { if (!st.paused && !st.q && !st.result) update(d, d); else updateFX(d); if (st.slow > 0) { st.slow -= d; if (st.slow <= 0 && st.pendingFinish) { var w = st.pendingFinish; st.pendingFinish = null; results(w, false); return; } } } render(d); }, hud: function () { hud(); }, upd: function (d) { update(d, d); }, fire: function () { tryFire(); }, vm: function () { setVMGun(true); }, swap: swapGun, reload: function () { startReload(st.me); }, bfs: function (a, b, c, d, e, f) { return bfs3(a, b, c, d, e, f); }, mb: function () { return st.mb ? { on: true, k: st.mb.mtl.uniforms.uK.value, z: st.mb.mtl.uniforms.uZ.value, rt: [st.mb.rt.width, st.mb.rt.height] } : st.mb; }, los3: function (a, b, c, d, e, f) { return los3(a, b, c, d, e, f); } } };
})();
