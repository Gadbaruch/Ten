/* SONGS, ROUND 1. Six pieces of about a minute, every note written, played by the real engine with kept sounds.
   w.d(ch, bars, sixteen steps) drums · w.n(ch, bar, [[beat, length, notes, velocity]]) · w.a(ch, 'rack|slot|key', [[bar, value]]) a dial moving.
   ch: {p: sound, r: its place in the mix in dB under the kick, hp: what is cut below, duck: how much the kick pushes it down, pan} */
(function(){
const R = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), every = (a, b, n, o = 0) => R(a, b).filter(x => (x - a) % n === o);
const S = LAB.songs = [];

S.push({ id: 'deephouse', bpm: 122, bars: 32, sw: .56, ch: {
  1: { p: 'BALLROOM', r: 0 }, 2: { p: 'LOFTPARTY', r: -5 }, 3: { p: 'RAGTOP', r: -15, pan: .22 }, 4: { p: 'CHAMPAGNE', r: -15, pan: -.25 }, 5: { p: 'DEEP', r: -5, oct: 1, hp: 32, duck: .55 },
  6: { p: 'FILTERHOUSE', r: -6, hp: 190, duck: .5, solo1: 1 }, 7: { p: 'VIBES', r: -8, hp: 260 }, 8: { p: 'FINGERNAIL', r: -14, pan: -.35 }, 9: { p: 'CUMULUS', r: -14, hp: 280, duck: .6 } },
  write(w) {
    const C = ['Ab3 C4 Eb4 G4', 'Ab3 C4 Eb4 G4', 'Ab3 C4 Eb4 F4', 'Ab3 Bb3 Db4 F4'], root = ['F1', 'F1', 'Db1', 'Eb1'].map(x => x.replace('1', '2'));
    w.d(1, R(0, 19), 'X...X...X...X...'); w.d(1, [19], 'X...X...X.......'); w.d(1, R(24, 31), 'X...X...X...X...'); w.d(1, [31], 'X...X...X..x..x.');
    w.d(2, [...R(4, 20), ...R(24, 32)], '....X.......X...'); w.d(2, every(4, 32, 4, 3).filter(b => b < 20 || b > 23), '...........-...o');
    w.d(3, R(2, 20), 'o-x-o-x-o-x-o-xo'); w.d(3, R(24, 32), 'o-x-o-x-o-x-o-xo'); w.d(4, [...R(8, 20), ...R(24, 32)], '..x...x...x...x.');
    w.d(8, [...R(12, 20), ...R(20, 32)], '...x..o..x....o.'); w.d(8, every(12, 32, 2, 1), '.......-.....x..');
    for (const b of R(4, 32)) { const k = b % 4, brk = b >= 20 && b < 24, r = root[k];
      if (!brk) w.n(5, b, k === 3 ? [[0, .4, 'Eb2', .9], [.75, .2, 'Eb3', .55], [1.5, .4, 'Eb2', .8], [2.5, .3, 'Db2', .8], [3, .3, 'C2', .85], [3.5, .4, 'E2', .75]]
        : [[0, .45, r, .95], [.75, .2, r, .55], [1.75, .2, 'C3', .6], [2.5, .55, r, .85], [3.5, .3, k === 1 ? 'C2' : 'Ab2', .7]]);
      const st = b % 2 ? [[.5, .22, .7], [1.5, .3, .85], [3.25, .2, .55]] : [[.75, .22, .8], [1.5, .3, .9], [2.75, .18, .5]];
      if (b < 20 || b >= 24) w.n(6, b, st.map(([t, l, v]) => [t, l, C[k], v])); else w.n(6, b, [[0, 3.6, C[k], .7]]); }
    /* the vibes ask in one bar and answer two bars later; the second time round the answer climbs */
    const q = [[.5, .4, 'C5', .8], [1, .3, 'Eb5', .7], [1.75, .9, 'G5', .85]], a1 = [[1.5, .4, 'F5', .75], [2.25, .3, 'Eb5', .65], [2.75, 1, 'C5', .8]], a2 = [[.5, .3, 'F5', .7], [1.25, .3, 'Ab5', .8], [2, .3, 'Bb5', .75], [2.75, 1.1, 'G5', .85]];
    for (const b of [8, 12, 16, 20, 24, 28]) { w.n(7, b, q); w.n(7, b + 2, b % 8 ? a2 : a1); if (b >= 24) w.n(7, b + 1, [[2.5, .25, 'Eb5', .45], [3.25, .5, 'D5', .5]]); }
    for (const b of [0, 4, 8, 12, 16, 20, 24, 28]) for (const k of [0, 2, 3]) w.n(9, b + k, [[0, k ? 3.7 : 7.7, C[k], .6]]);
    w.a(6, 'cut', [[0, .5], [4, .55], [12, 1], [19, 1.5], [20, .4], [23.9, 2.4], [24, 1.15], [32, 1.5]]); w.a(9, 'cut', [[0, .5], [4, 1], [20, 1], [23.9, 2.2], [24, 1]]);
  } });

S.push({ id: 'garage', bpm: 132, bars: 32, sw: .62, ch: {
  1: { p: 'SNEAKERBOX', r: 0 }, 2: { p: 'CORNERSHOP', r: -3 }, 3: { p: 'TICKERTAPE', r: -15, pan: .22 }, 4: { p: 'SHUTTER', r: -15, pan: -.25 }, 5: { p: 'GARAGE', r: -5, oct: 1, hp: 32, duck: .35 },
  6: { p: 'TWOSTEP', r: -6, hp: 200, duck: .3, solo1: 1 }, 7: { p: 'VOICES', r: -8, hp: 260, pan: -.1 }, 8: { p: 'KNOCKONWOOD', r: -12, pan: .3 }, 9: { p: 'SEPIA', r: -14, hp: 300, duck: .4 } },
  write(w) {
    const C = ['F3 Bb3 D4 A4', 'G3 Bb3 D4 F4', 'Eb3 G3 Bb3 D4', 'F#3 C4 Eb4 F4'];
    const on = b => b >= 4 && (b < 20 || b >= 24);
    for (const b of R(0, 32)) { if (!on(b) && b >= 4) continue;
      if (b >= 2) { w.d(1, [b], b % 4 === 3 ? 'X.........X..o..' : 'X.........X.....'); w.d(2, [b], b % 2 ? '....X..-....X..o' : '....X..-.-..X...'); }
      w.d(3, [b], b % 2 ? 'x.xox.oxx.xo.xox' : 'x.xo.xoxx.oxx.xo'); if (b >= 4) { w.d(4, [b], '......x.......x.'); w.d(8, [b], b % 2 ? '...x..x....o....' : '.......o..x..x..'); } }
    w.d(2, [19, 31], '....X..-..x.X.xX'); w.d(3, R(20, 24), '..o...o...o...o.');
    /* the bass answers itself: a low note, a gap, a jump */
    const B = [[[0, .3, 'G2', .95], [.75, .2, 'G2', .6], [1.75, .3, 'G3', .75], [2.75, .55, 'F2', .9], [3.5, .25, 'D2', .7]], [[.25, .4, 'G2', .9], [1.5, .2, 'Bb2', .7], [1.75, .4, 'G2', .8], [3, .2, 'D3', .65], [3.25, .5, 'F3', .8]],
      [[0, .55, 'Eb2', .95], [1.25, .2, 'Eb3', .6], [1.75, .35, 'Bb2', .8], [2.75, .7, 'Eb2', .9]], [[0, .3, 'D2', .95], [.75, .3, 'D3', .7], [1.75, .3, 'C3', .7], [2.5, .3, 'A2', .8], [3.25, .5, 'F#2', .85]]];
    for (const b of R(4, 32)) if (on(b)) w.n(5, b, B[b % 4]);
    for (const b of R(0, 32)) { const k = b % 4; if (b >= 20 && b < 24) w.n(6, b, [[0, 3.4, C[k], .65]]); else w.n(6, b, [[.5, .2, C[k], .8], [1.75, .35, C[k], .9], ...(b % 2 ? [[3, .15, C[k], .55], [3.25, .25, C[k], .7]] : [[2.75, .2, C[k], .6]])]); }
    const v1 = [[0, .3, 'D5', .8], [.5, .2, 'D5', .6], [.75, .5, 'F5', .85], [1.75, .25, 'D5', .6], [2, .8, 'C5', .8]], v2 = [[.75, .2, 'Bb4', .7], [1, .2, 'C5', .7], [1.25, .6, 'D5', .85], [2.75, .2, 'A4', .6], [3, .8, 'Bb4', .75]];
    for (const b of [8, 12, 16, 20, 24, 28]) { w.n(7, b, v1); w.n(7, b + 1, v2); if (b >= 16) w.n(7, b + 3, [[1.5, .2, 'F5', .6], [1.75, .2, 'F5', .7], [2.25, .2, 'Eb5', .7], [2.75, .9, 'D5', .85]]); }
    for (const b of every(16, 32, 1)) w.n(9, b, [[0, 3.8, C[b % 4], .55]]);
    w.a(6, 'cut', [[0, .4], [3.9, 1], [4, 1], [20, .5], [23.9, 2], [24, 1.1]]);
  } });

S.push({ id: 'dubtechno', bpm: 126, bars: 32, sw: .52, ch: {
  1: { p: 'WAREHOUSE', r: 0 }, 2: { p: 'PENTHOUSE', r: -9 }, 3: { p: 'SALTCELLAR', r: -15, pan: .22 }, 4: { p: 'OPENROAD', r: -15, pan: -.25 }, 5: { p: 'ROLLER', r: -6, oct: 1, hp: 32, duck: .75 },
  6: { p: 'BASEMENT', r: -5, hp: 170, duck: .55, solo1: 1 }, 7: { p: 'TYPEWRITER', r: -14, pan: .45 }, 8: { p: 'LEAKYTAP', r: -13, pan: -.45 }, 9: { p: 'DUBPLATE', r: -13, hp: 220, duck: .7 } },
  write(w) {
    /* one chord all the way: what moves is the filter, and three against four */
    const m9 = 'C3 Eb3 G3 Bb3 D4', up = 'Db3 F3 Ab3 C4 Eb4';
    w.d(1, R(0, 20), 'X...X...X...X...'); w.d(1, R(22, 32), 'X...X...X...X...'); w.d(2, [...R(8, 20), ...R(22, 32)], '....x.......x...');
    w.d(3, R(4, 32), '..x...x...x...xo'); w.d(3, R(12, 32), 'o..-o..-o..-o..-'); w.d(4, every(8, 32, 2, 1), '..........x.....');
    let t = 0; for (let s = 6 * 16; s < 32 * 16; s += 3) w.n(7, 0, [[s / 4, .1, 'C3', .45 + .4 * ((t++ % 5) / 4)]]); for (let s = 12 * 16 + 5; s < 32 * 16; s += 7) w.n(8, 0, [[s / 4, .1, 'C3', .4 + .3 * ((s % 4) / 3)]]);
    for (const b of R(4, 32)) if (b < 20 || b >= 22) w.n(5, b, [[.5, .22, 'C2', .85], [.75, .2, 'C2', .6], [1.5, .22, 'C2', .85], [2.5, .22, b % 4 === 3 ? 'Bb1' : 'C2', .85], [2.75, .2, b % 4 === 3 ? 'Bb1' : 'C2', .6], [3.5, .22, b % 8 === 7 ? 'Eb2' : 'C2', .85]]);
    for (const b of R(0, 32)) { const c = b % 16 === 14 || b % 16 === 15 ? up : m9; w.n(6, b, b % 2 ? [[1.5, .25, c, .8], [3.75, .2, c, .5]] : [[.75, .3, c, .95], [2.25, .2, c, .6]]); }
    for (const b of every(0, 32, 4)) w.n(9, b, [[0, 15.5, 'C3 G3 D4', .6]]);
    w.a(6, 'cut', [[0, .35], [8, .6], [15, 1.9], [16, .8], [20, .6], [22, 3.2], [26, 1.4], [32, .7]]); w.a(9, 'cut', [[0, .6], [16, 1.2], [21.9, 2.5], [22, 1], [32, .7]]);
  } });

S.push({ id: 'liquid', bpm: 174, bars: 44, sw: .53, ch: {
  1: { p: 'PAVEMENT', r: 0 }, 2: { p: 'RINSEOUT', r: -1 }, 3: { p: 'SIZZLER', r: -15, pan: .22 }, 4: { p: 'BREATHMARK', r: -15, pan: -.15 }, 5: { p: 'REESE', r: -5, oct: 1, hp: 32, duck: .45 },
  6: { p: 'UPRIGHT', r: -7, hp: 200, duck: .2 }, 7: { p: 'HARP', r: -11, hp: 350, pan: .2 }, 8: { p: 'SILKBOW', r: -7, hp: 280 }, 9: { p: 'AURORA', r: -13, hp: 260, duck: .4 } },
  write(w) {
    const C = ['G3 B3 D4 F#4', 'E3 G3 B3 D4', 'G3 B3 C4 E4', 'F#3 A3 B3 D4'], bs = ['E2', 'C2', 'A1', 'B1'];
    const on = b => (b >= 8 && b < 24) || b >= 28;
    for (const b of R(0, 44)) { const k = (b >> 1) % 4, first = b % 2 === 0;
      if (on(b)) { w.d(1, [b], b % 4 === 3 ? 'X.....x...X.....' : 'X.........X.....'); w.d(2, [b], b % 8 === 7 ? '....X..o.o..X.xx' : b % 2 ? '....X..-.o..X..-' : '....X..o.-..X...'); w.d(4, b % 8 === 0 ? [b] : [], 'X...............');
        w.n(5, b, first ? [[0, 1.4, bs[k], .9], [2.5, 1.2, bs[k], .75]] : [[0, .8, bs[k], .85], [1.5, .4, bs[k], .7], [2.5, .4, k === 3 ? 'D2' : 'G2', .75], [3.25, .6, k === 3 ? 'D#2' : 'F#2', .7]]); }
      if (b >= 4 && (b < 24 || b >= 26)) w.d(3, [b], on(b) ? 'x-o-x-ox-xo-x-o-' : '..o...o...o...o.');
      if (first) w.n(6, b, [[0, 2.6, C[k], .7], [3, 1, C[k].split(' ').slice(1).join(' '), .5], [5.5, 1.8, C[k].split(' ').slice(0, 3).join(' '), .55]]);
      if (first) w.n(9, b, [[0, 7.8, C[k], .55]]);
      if (b >= 16 && on(b) || b >= 24) { const a = C[k].split(' '), u = i => w.up(a[i % a.length], 1 + (i >= a.length)); w.n(7, b, [0, 3, 6, 8, 11, 14].map((s, i) => [s / 4, .2, u(b % 2 ? 5 - i : i), i % 3 ? .45 : .7])); } }
    /* a long line over four chords, breathing in the same place each time */
    const L1 = [[0, 1.8, 'B4', .75], [2, .9, 'D5', .7], [3, 2.6, 'F#5', .85], [6, .9, 'E5', .7], [7, .9, 'D5', .65], [8, 3.5, 'E5', .8], [12, .9, 'D5', .65], [13, .9, 'B4', .65], [14, 1.7, 'G4', .7]],
      L2 = [[16, 1.8, 'A4', .75], [18, .9, 'B4', .7], [19, 2.6, 'C5', .8], [22, 1.8, 'E5', .75], [24, 4.5, 'D5', .85], [29, .9, 'C#5', .55], [30, 1.7, 'D5', .6]];
    for (const b of [16, 24, 32, 40]) w.n(8, b, L1); for (const b of [8, 16, 24, 32]) w.n(8, b, L2);   // the line belongs to the first chord of the eight bars
    w.a(6, 'cut', [[0, .5], [7.9, 1.2], [8, 1], [24, .6], [27.9, 1.5], [28, 1.1]]); w.a(5, 'cut', [[8, .8], [16, 1.1], [23, 1.6], [28, 1], [40, 1.7]]);
  } });

S.push({ id: 'boombap', bpm: 88, bars: 22, sw: .6, ch: {
  1: { p: 'OLDCOUCH', r: 0 }, 2: { p: 'BLACKCAB', r: -1 }, 3: { p: 'FOILWRAP', r: -15, pan: .22 }, 4: { p: 'BIGTOP', r: -15, pan: -.15 }, 5: { p: 'WALKER', r: -5, oct: 1, hp: 32, duck: .25 },
  6: { p: 'FELT', r: -5, hp: 170, duck: .25 }, 7: { p: 'OLDTAPE', r: -9, hp: 300, pan: -.2 }, 8: { p: 'SHUFFLE', r: -12, hp: 400, pan: .3 }, 9: { p: 'MEMORY', r: -14, hp: 260, duck: .3 } },
  write(w) {
    const C = ['Eb3 G3 Bb3 D4', 'Eb3 G3 C4 G4', 'Eb3 Ab3 C4 G4', 'F3 B3 Eb4 Ab4'];
    const drop = b => b === 1 || b === 13;
    for (const b of R(2, 22)) { if (b >= 12 && b < 14) continue; w.d(1, [b], b % 2 ? 'X..o...X..x.....' : 'X......x..X..-..'); w.d(2, [b], b % 4 === 1 ? '....X..-.-..X..o' : '....X.......X.-.'); w.d(3, [b], b % 2 ? 'x.o.x.oox.o.x.o.' : 'x.o.x.o.x.oox.o.'); if (b % 4 === 1) w.d(4, [b], '..............x.'); }
    /* the piano leans: chords rolled by hand, late, and never the same twice in four bars */
    const P = [[[0, 1.6, 0, .75], [1.75, .4, 0, .45], [2.75, 1, 0, .6]], [[.25, 1.2, 1, .7], [2.5, .3, 1, .5], [3, .9, 1, .65]], [[0, 1.8, 2, .75], [2.25, .3, 2, .45], [2.75, 1, 2, .6]], [[0, 1.2, 3, .75], [1.5, 1, 3, .55], [3, .8, 3, .7]]];
    for (const b of R(0, 22)) w.n(6, b, P[b % 4].map(([t, l, c, v]) => [t, l, C[c], v, .018]));
    const B = [[[0, .8, 'C2', .9], [1.75, .3, 'C2', .6], [2.5, .4, 'G2', .75], [3.25, .5, 'Bb1', .7]], [[0, .9, 'Ab1', .9], [1.75, .3, 'Ab2', .6], [2.5, .5, 'Eb2', .75], [3.5, .4, 'E2', .6]], [[0, .8, 'F2', .9], [1.75, .3, 'F2', .6], [2.5, .4, 'C2', .75], [3.25, .5, 'F#2', .65]], [[0, .8, 'G2', .9], [1.5, .4, 'F2', .7], [2.5, .4, 'D2', .75], [3.25, .5, 'B1', .75]]];
    for (const b of R(4, 22)) if (b < 12 || b >= 14) w.n(5, b, B[b % 4]);
    const m = [[.5, .3, 'G4', .7], [.75, .3, 'Bb4', .7], [1.25, .5, 'C5', .8], [2.25, .3, 'Bb4', .55], [2.5, .8, 'G4', .7]], m2 = [[1, .3, 'Eb5', .75], [1.5, .3, 'D5', .65], [1.75, .4, 'C5', .7], [2.75, .9, 'B4', .75]], m3 = [[.5, .3, 'F4', .6], [1.25, .3, 'Ab4', .65], [1.75, 1, 'G4', .7]];
    for (const b of [6, 10, 14, 18]) { w.n(7, b, m); w.n(7, b + 1, b % 8 === 6 ? m3 : [[3.25, .25, 'C5', .4], [3.5, .3, 'D5', .5]]); w.n(7, b + (b === 18 ? 3 : 1) - 0, b === 18 ? m2 : []); }
    for (const b of [8, 9, 16, 17, 20, 21]) w.n(8, b, [[1.5, .3, C[b % 4].split(' ')[3], .5], [3.5, .3, C[b % 4].split(' ')[2], .45]]);
    for (const b of R(12, 22)) w.n(9, b, [[0, 3.8, C[b % 4], .5]]);
    w.a(6, 'cut', [[0, .28], [1.8, .28], [2, 1], [12, .35], [13.9, .5], [14, 1]]);
  } });

S.push({ id: 'melodictechno', bpm: 124, bars: 32, sw: .5, ch: {
  1: { p: 'BOILERROOM', r: 0 }, 2: { p: 'SUNRISESET', r: -7 }, 3: { p: 'NEEDLEWORK', r: -15, pan: .22 }, 4: { p: 'LASTTRAIN', r: -15, pan: -.25 }, 5: { p: 'ROLLING', r: -5, oct: 1, hp: 32, duck: .7 },
  6: { p: 'NEONFISH', r: -7, hp: 220, duck: .4 }, 7: { p: 'BOULDER', r: -8 }, 8: { p: 'DUSK', r: -5, hp: 200, duck: .3 }, 9: { p: 'VANGELIS', r: -11, hp: 230, duck: .65 } },
  write(w) {
    const C = ['A3 C4 E4 G4', 'A3 C4 E4 G4', 'F3 A3 C4 G4', 'G3 B3 D4 A4'], rt = ['A1', 'A1', 'F1', 'G1'].map(x => w.up(x, 1)), at = b => (b >> 1) % 4;
    w.d(1, R(0, 16), 'X...X...X...X...'); w.d(1, [15], '..............x.'); w.d(1, R(20, 32), 'X...X...X...X...'); w.d(2, [...R(8, 16), ...R(20, 32)], '....x.......x...');
    w.d(3, [...R(4, 16), ...R(20, 32)], 'o-x-o-x-o-x-o-xo'); w.d(4, [...R(8, 16), ...R(20, 32)], '..x...x...x...x.'); w.n(7, 7, [[3, .4, 'C3', .7], [3.5, .4, 'A2', .8]]); w.n(7, 15, [[2, .4, 'E3', .7], [2.75, .4, 'C3', .8], [3.5, .4, 'A2', .9]]); w.n(7, 27, [[3, .4, 'C3', .7], [3.5, .4, 'A2', .8]]);
    for (const b of R(4, 32)) if (b < 16 || b >= 20) { const r = rt[at(b)]; w.n(5, b, [2, 3, 6, 7, 10, 11, 14, 15].map((s, i) => [s / 4, .2, b % 4 === 3 && i === 7 ? w.up(r, 1) : r, i % 2 ? .6 : .85])); }
    /* the arp is five notes long over sixteen steps, so it never lands the same way twice */
    let s = 0; for (const b of R(0, 32)) { const a = C[at(b)].split(' '), P = [0, 2, 1, 3, 2]; for (let i = 0; i < 16; i++, s++) if (b >= 8 || i % 2 === 0) w.n(6, b, [[i / 4, .16, w.up(a[P[s % 5]], (s % 10) > 6 ? 1 : 0), .45 + .4 * (s % 5 === 0) + .1 * (i % 4 === 0)]]); }
    for (const b of every(0, 32, 2)) if (b >= 6) w.n(9, b, [[0, 7.7, C[at(b)], .6]]);
    const T = [[0, 3, 'E4', .75], [3, .9, 'D4', .6], [4, 3.4, 'C4', .75], [8, 2.8, 'E4', .75], [11, .9, 'G4', .7], [12, 3.5, 'A4', .85]], U = [[16, 2.8, 'C5', .85], [19, .9, 'A4', .7], [20, 3.4, 'G4', .75], [24, 1.8, 'B4', .8], [26, 1.8, 'D5', .85], [28, 3.5, 'B4', .8]];
    w.n(8, 12, T); w.n(8, 16, T); for (const b of [24]) { w.n(8, b, T); w.n(8, b, U); } w.n(8, 20, [[0, 1.8, 'C5', .85], [2, 1.8, 'A4', .7], [4, 3.4, 'G4', .75], [8, 1.8, 'B4', .8], [10, 1.8, 'D5', .85], [12, 3.5, 'E5', .9]]);
    w.a(6, 'cut', [[0, .3], [8, .7], [15.9, 1.6], [16, .5], [19.9, 3], [20, 1.1], [32, 1.7]]); w.a(9, 'cut', [[6, .5], [15.9, 1], [16, .7], [19.9, 2.6], [20, 1]]);
  } });

/* ---- writing it down ---- */
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
LAB.score = song => {
  const ev = [], au = []; let seed = 7; const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
  const swing = t => { const q = Math.round(t * 4); return Math.abs(t * 4 - q) < .01 && q % 2 ? t + (song.sw - .5) / 2 : t; };
  const put = (ch, t, l, m, v) => ev.push({ ch, t: swing(t) + rn() * .006 * song.bpm / 60, l, m: m + 12 * (song.ch[ch].oct || 0), v: Math.max(.08, Math.min(1, v * (1 + rn() * .1))) });
  const V = { X: .95, x: .75, o: .5, '-': .3 };
  const w = { up: (n, o) => typeof n === 'number' ? n + 12 * o : midi(n) + 12 * o,
    d: (ch, bars, pat) => { for (const b of bars) [...pat].forEach((c, i) => V[c] && put(ch, b * 4 + i / 4, .2, 48, V[c])); },
    n: (ch, bar, L) => { for (const [t, l, n, v, roll] of L) (typeof n === 'number' ? [n] : n.split(' ').map(midi)).forEach((m, i) => put(ch, bar * 4 + t + (roll || 0) * i * song.bpm / 60, l, m, v)); },
    a: (ch, what, pts) => au.push({ ch, what, pts }) };
  song.write(w); return { ev: ev.filter(e => e.t < song.bars * 4 && e.t >= -.1).sort((a, b) => a.t - b.t), au };
};
})();
