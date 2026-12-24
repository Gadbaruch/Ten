"use strict";
/* =====================================================================
   TEN · Studio — plain words for the engine's short ones.
   The engine's names (`nse`, `sprd`, `dly`) were cut to fit three columns of
   a text screen. This face has the room, so it says the word. DISPLAY ONLY:
   nothing is looked up, saved or compared by these, and a name that is not in
   the list is shown as the engine has it.
   ===================================================================== */
(function(){
const ST = window.STUDIO;
/* what a slot IS, by rack */
const KIND = {
  osc: { sin: 'Sine', tri: 'Triangle', saw: 'Saw', sqr: 'Square', nse: 'Noise', org: 'Organ', bel: 'Bell', vox: 'Voice', mtl: 'Metal', smp: 'Sample', pink: 'Pink', brwn: 'Brown', blue: 'Blue', dust: 'Dust', wt: 'Wavetable', none: 'None', 's&h': 'Random', drft: 'Drift' },
  flt: { off: 'Off', lp: 'Low-pass', hp: 'High-pass', bp: 'Band-pass', ntc: 'Notch', peq: 'Peak', lsh: 'Low shelf', hsh: 'High shelf', fmnt: 'Formant', vowl: 'Vowel', vowel: 'Vowel', twin: 'Twin', trip: 'Triple', comb: 'Comb', rake: 'Rake', tilt: 'Tilt' },
  mod: { off: 'Off', env: 'Envelope', lfo: 'LFO', vel: 'Velocity', key: 'Key', rnd: 'Random', press: 'Pressure', flw: 'Follow', macro: 'Macro' },
  fx: { off: 'Off', dly: 'Delay', phase: 'Phase', fla: 'Flanger', pha: 'Phaser', trm: 'Tremolo', drv: 'Drive', crush: 'Crush', verb: 'Reverb', comp: 'Comp', gate: 'Gate', roll: 'Roll', tape: 'Tape', grs8: 'Gate', send: 'Send', limit: 'Limiter', duck: 'Duck', hp: 'High-pass', lp: 'Low-pass', sat: 'Saturate', amix: 'Smart mix', grain: 'Grain', filt: 'Filter', clip: 'Clip', plate: 'Plate', dub: 'Dub', res: 'Resonator', wob: 'Wobble', qual: 'Quality', buf: 'Buffer', bld: 'Build-up' },
  vox: { voice: 'Voice' },
  ply: { off: 'Off', chord: 'Chord', arp: 'Arp', grv: 'Groove', prep: 'Prep', rev: 'Reverse', rndp: 'Random pitch', vel: 'Velocity', chc: 'Chance', euc: 'Euclid', nudge: 'Nudge', hmnz: 'Humanize', flam: 'Flam', rpit: 'Detune', len: 'Length', rtc: 'Ratchet', cyc: 'Cycle', spry: 'Spray' }
};
/* …and what each one DOES, in two or three words: a new slot shows them all */
const DOES = {
  osc: { sin: 'pure and round', tri: 'soft', saw: 'bright, buzzy', sqr: 'hollow', nse: 'plain hiss', org: 'like an organ', bel: 'bell tone', vox: 'like a voice', mtl: 'clangy', smp: 'a recording', pink: 'softer hiss', brwn: 'deep rumble', blue: 'thin hiss', dust: 'crackle', wt: 'a wave that morphs' },
  flt: { lp: 'darker', hp: 'thinner', bp: 'only the middle', ntc: 'cuts a hole', peq: 'lifts one spot', lsh: 'more or less bass', hsh: 'more or less top', fmnt: 'like a throat', vowl: 'a e i o u', twin: 'two peaks', trip: 'a chord of peaks', comb: 'rings like a pipe', rake: 'peaks fanning up' },
  mod: { env: 'one move per note', lfo: 'round and round', vel: 'how hard you play', key: 'low to high notes', rnd: 'jumps about', press: 'how deep you press', flw: 'follows a channel', macro: 'one dial, many moves' },
  fx: { dly: 'echoes', phase: 'swirl', verb: 'a room', comp: 'evens it out', send: 'to the master room', amix: 'mixes for you', sat: 'warmth, then grit', grain: 'a cloud of pieces', filt: 'darker or thinner', qual: 'lo-fi', buf: 'catches and repeats', duck: 'dips with a channel', limit: 'stops overloads', gate: 'chops it', tape: 'wears it', bld: 'rises', hp: 'thinner', lp: 'darker', roll: 'loops a moment' },
  ply: { chord: 'one key, a chord', arp: 'a chord, note by note', grv: 'swings the timing', prep: 'each key its own', rev: 'plays backwards', rndp: 'surprise notes', vel: 'uneven loudness', chc: 'skips some notes', euc: 'even rhythms', hmnz: 'loose timing', flam: 'a double hit', rpit: 'a little off pitch', len: 'shorter or longer', rtc: 'one note, a burst', cyc: 'loops your timing', spry: 'a cloud of notes', nudge: 'early or late' }
};
const DIAL = { fx: 'which effect it is', type: 'which kind it is', source: 'what does the moving', moves: 'the dial it moves', route: 'one part can move several dials: which of them you are on', mode: 'how it works', into: 'the oscillator it works on', trigger: 'whether the wave starts over with every note', slope: 'how steeply it cuts', follow: 'the channel it listens to', gain: 'up or down, how much',
  'osc wave': 'its raw tone', 'osc ratio': 'its pitch against the note: ×2 is an octave up, ×0.5 an octave down', 'osc fine': 'a little out of tune, for a thicker sound', 'osc width': 'the wave leans to one side: the tone changes', phase: 'where in the wave it starts', 'flt route': 'one after the other, or side by side',
  'fx ratio': 'how hard it holds back what is too loud', 'fx route': 'on the sound itself, or on what channels send to it', 'fx time': 'how far apart the repeats are', 'fx width': 'how far left and right it spreads', 'pre-delay': 'a gap before the room answers', 'fx freq': 'where it cuts: low is dark, high is bright', ceiling: 'it never gets louder than this', react: 'how quickly it reacts',
  'mod amount': 'how far it moves the dial. Below zero it goes the other way', 'mod time': 'stretches the whole shape, longer or shorter', curve: 'how the movement bends', skew: 'the shape leans to one side', glide: 'how long it takes to slide to the next note', voices: 'one note at a time, or many', unison: 'copies of the sound on every note', spread: 'how far the copies are out of tune', wide: 'how far left and right the copies sit', slop: 'small mistakes, like an old synth',
  start: 'where in the take it begins', length: 'how much of it plays', pitch: 'up or down in semitones', speed: 'how fast it runs through the take', spray: 'how far the pieces scatter', detune: 'every piece a little out of tune', shape: 'soft or sharp pieces', reverse: 'how many pieces play backwards', loosen: 'how freely it drifts', smear: 'blurs it', fades: 'softens the edges', 'ply amount': 'how much of it', chance: 'how often it happens', sync: 'follows the tempo, or its own clock' };
const OPDO = { add: 'heard as it is', fm: 'bends another one: bells, growls', ring: 'multiplies another one: metal', sync: 'restarts with another one: a hard edge', pm: 'bends another one, gently', scan: 'reads through a wave' };
/* where a modulator points: 'flt1·freq', and the old short ones */
const PLACE = { osc: 'osc', flt: 'filter', fx: 'effect', mod: 'mod', ply: 'play' }, OLDP = { filt: 'cutoff', amp: 'volume', off: 'nothing yet' };
const place = (s, short) => { s = String(s || '').replace(/^\?/, ''); const m = /^([a-z]+)(\d*)·(.+)$/.exec(s); if (!m) return OLDP[s] || s;
  const p = m[1] === 'voice' ? (m[3] === 'amp' ? 'volume' : m[3]) : m[3] === 'freq' && m[1] !== 'flt' ? 'freq' : PARAM[m[3]] || m[3];
  return short || m[1] === 'voice' ? p : (PLACE[m[1]] || m[1]) + ' ' + m[2] + ' ' + p; };
const SRC = { env: 'Env', lfo: 'LFO', vel: 'Vel', key: 'Key', rnd: 'Rnd', press: 'Press', flw: 'Follow', macro: 'Macro' };
/* what a param is called */
const PARAM = { dsync: 'in time', jit: 'detune', dif: 'smear', fb: 'feedback', fade: 'fades', rev: 'reverse', flow: 'loosen', chan: 'channels', auto: 'loops by itself', slices: 'key grid', 'keys mode': 'keys play', amt: 'amount', atk: 'attack', dec: 'decay', sus: 'sustain', rel: 'release', sprd: 'spread', uni: 'unison', fdbk: 'feedback', thresh: 'threshold', div: 'division',
  inv: 'inversion', ext: 'extension', prst: 'preset', pre: 'pre-delay', pat: 'pattern', ceil: 'ceiling', bnce: 'bounce', 'fm eng': 'fm engine', rand: 'random', trig: 'trigger',
  bus: 'goes to', src: 'source', dest: 'moves', reso: 'resonance', freq: 'cutoff', strum: 'strum', rico: 'ricochet', dens: 'density', snap: 'snap' };
/* an option in a menu or on its button, by the param that owns it */
const OPT = { sync: { sync: 'to the loop', free: 'own speed' }, dsync: { sync: 'on', free: 'off' }, trig: { rtrg: 'retrig' }, route: { ser: 'in line', par: 'parallel' } };
const optKind = (rid, lbl) => lbl === 'wave' ? 'osc' : lbl === 'src' && rid === 'mod' ? 'mod' : (lbl === 'type' || lbl === 'fx') && KIND[rid] && rid !== 'osc' && rid !== 'mod' ? rid : null;
/* ---- WHAT A KEY IS FOR. [the few words that fit on the key, the sentence the
   mouse reads above the keyboard], by the word the key shows. The first must
   fit one line of a one-unit key at 1280 wide (tools/probe.sh keys measures
   it); a word that is not here shows on its own. ---- */
const TIP = {
  /* the racks, under ⌥ */
  filter: ['colour', 'the filter: makes the sound darker, brighter or thinner'], env: ['over time', 'an envelope: how the sound starts, holds and dies away'],
  lfo: ['wobble', 'an LFO: moves something up and down by itself'], delay: ['echoes', 'a delay: repeats what you play'], reverb: ['space', 'a reverb: puts the sound in a room'],
  sat: ['grit', 'saturation: warmth first, then distortion'], quality: ['lo-fi', 'quality: wears the sound down'], arp: ['note runs', 'an arpeggio: hold a chord, it plays the notes one by one'],
  euclid: ['rhythm', 'a Euclidean rhythm: spreads hits evenly while you hold a note'], euc: ['rhythm', 'a Euclidean rhythm: spreads hits evenly while you hold a note'], phase: ['swirl', 'phaser, flanger and tremolo: slow movement in the tone'], grain: ['clouds', 'grains: breaks the sound into a cloud of small pieces'],
  comp: ['punch', 'a compressor: evens out the loud and the quiet'], buffer: ['repeats', 'a buffer: catches what just played and repeats it'], fx: ['any effect', 'the next effect in the rack, of any kind'],
  mod: ['move this', 'makes something move the dial you are on'], random: ['surprise', 'a random source: jumps to a new value over and over'], track: ['by note', 'key tracking: high notes and low notes get different amounts'],
  osc: ['raw tone', 'the oscillators: the raw sound everything else works on'], feel: ['how hard', 'how hard the notes play'], notes: ['pitch', 'the pitch of the notes'],
  /* left ⇧ */
  steps: ['edit notes', 'edit the notes one step at a time'], mute: ['silence', 'silence the channel you are on'], solo: ['only this', 'hear only the channel you are on'],
  softer: ['all keys', 'your keys play softer'], harder: ['all keys', 'your keys play harder'],
  /* left ⌘ */
  copy: ['channel', 'copy this channel: its sound and its notes'], cut: ['channel', 'cut this channel: its sound and its notes'], paste: ['here', 'paste what you copied onto this channel'],
  undo: ['last step', 'take back the last change. With ⇧ it is redo'], save: ['this set', 'save the set where it lives. With ⇧ it asks where'], 'new set': ['asks first', 'start an empty set. It asks before it does'],
  load: ['a set', 'open a saved set'], export: ['to a file', 'write the set to a file'], import: ['a file', 'open a set from a file'],
  'as text': ['copy it', 'copy this channel’s sound as text'],
  /* both */
  overdub: ['', 'whether recording adds to what is there or replaces it'],
  tap: ['in time', 'tap it in time and the tempo follows'],
  /* bare */
  dice: ['vary it', 'the dice: plays variations on the notes you have'], rec: ['tap: keep it', 'tap it to keep what you just played, or hold it and play. Held, the digits and arrows work the loop'], 'play · stop': ['start and stop the loop', 'start and stop the loop'],
  'oct −': ['lower', 'your keys play an octave lower'], 'oct +': ['higher', 'your keys play an octave higher'], presets: ['try them out', 'walk the presets and hear each one. Return keeps it, esc goes back'], 'keep it': ['this preset', 'keep the preset you are hearing'], close: ['to the notes', 'close the sound and go back to the notes'], 'add one': ['a new slot', 'add a slot here'], 'pick a dial': ['to move', 'choose the dial this modulator moves'], edit: ['the sound', 'open this channel’s sound: what it is made of, dial by dial'],
  'vol −': ['quieter', 'this channel quieter'], 'vol +': ['louder', 'this channel louder'], 'pan L': ['left', 'move this channel to the left'], 'pan R': ['right', 'move this channel to the right'],
  sound: ['hold: presets', 'hold it and the digits are presets'], options: ['hold: snap, click, mute', 'hold it for the whole instrument: snap, click, tempo, mute'], 'big steps': ['hold with the arrows', 'hold it and the arrows take bigger steps'],
  parts: ['hold + key', 'hold it, then a letter: filter, delay, envelope…'], tools: ['hold + key', 'hold it, then a letter: copy, undo, save…'], latch: ['hold + play', 'hold it and play: the notes stay on'],
  remove: ['this slot', 'take this slot out. Undo brings it back'], 'clear notes': ['undo: ⌘ z', 'wipes the notes. Undo brings them back'], 'turn off': ['this slot', 'turn this slot off'],
  turn: ['the value', 'turn the dial you are on'], back: ['one dial', 'go to the dial before'], next: ['one dial', 'go to the next dial'], 'ch −': ['', 'go to the channel before'], 'ch +': ['', 'go to the next channel'],
  preset: ['', 'another preset from the same family'], type: ['', 'another kind of sound'], engine: ['', 'another sound engine: synth, kit, audio…'],
  octaves: ['reach', 'how many octaves it runs over'], order: ['up, down…', 'the order it plays the notes in'],
  semi: ['', 'moves the channel by one semitone'],
  octave: ['up, down', 'moves the channel by an octave'],
  /* the params a held scope puts on the keys */
  cutoff: ['bright', 'where the filter cuts: low is dark, high is bright'], resonance: ['the edge', 'a peak at the cutoff: more is sharper, then it whistles'], attack: ['fade in', 'how long it takes to come in'],
  decay: ['falls', 'how long it falls after the start'], sustain: ['holds at', 'the level it holds while the key is down'], release: ['fades out', 'how long it rings after you let go'],
  amount: ['how much', 'how much of it'], amt: ['how much', 'how much of it'], time: ['how long', 'how long it takes'], rate: ['how fast', 'how fast it goes'], mix: ['how much', 'how much of the effect you hear'],
  feedback: ['repeats', 'how much comes back round: more means more repeats'], size: ['how big', 'how big it is'], damp: ['darker tail', 'how quickly the highs die in the tail'], drive: ['how hot', 'how hard it is pushed'],
  tone: ['colour', 'darker or brighter'], ratio: ['strength', 'the ratio'], fine: ['detune', 'a small detune'], level: ['how loud', 'how loud it is'], width: ['how wide', 'the width'], wave: ['its shape', 'the shape of the wave'],
  threshold: ['starts at', 'the level where it starts working'], depth: ['how deep', 'how far it moves'], density: ['how many', 'how many pieces'], division: ['of the bar', 'how the bar is divided'], hits: ['per bar', 'how many hits'],
  /* the master's pads */
  'High-pass': ['thins out', 'sweeps the low end away while you hold it'], 'Hi‑pass': ['thins out', 'sweeps the low end away while you hold it'], 'Low-pass': ['muffles', 'sweeps the high end away while you hold it'], 'Lo‑pass': ['muffles', 'sweeps the high end away while you hold it'], 'Build-up': ['rises', 'a build-up: thins, echoes and swells while you hold it'],
  'clear moves': ['keep holding', 'takes every recorded move off this channel. ⌘ Z brings them back'],
  find: ['anything', 'search everything TEN can do'],
  keep: ['what you played', 'keep the notes you just played: they become the loop'],
  Build: ['rises', 'a rise: thins the mix and lets it wash out'],  Delay: ['echoes', 'throws the mix into an echo'], Reverb: ['wash', 'washes the mix in reverb'], Roll: ['loops it', 'loops the last moment while you hold it'], Saturate: ['distorts', 'distorts the whole mix'], Tape: ['wears it', 'runs the mix through tape'], Gate: ['chops it', 'chops the mix in rhythm'],
  scatter: ['jumps', 'notes jump to other places in the grid'], 'r-pitch': ['new notes', 'random pitch, in the scale when one is on'], chop: ['shorter', 'every note cut to a third of itself'], 'oct dice': ['leaps', 'notes leap an octave at random'],
  ratchet: ['bursts', 'every note becomes a burst of three'], dropout: ['gaps', 'a third of the notes go missing'], ghost: ['soft', 'everything soft except the downbeats']
};
/* ---- the settings: [name, what it does], by the engine's own row name, and the
   few values that are short for something ---- */
const SETW = {
  look: ['This look', 'click a picture, or press ↑↓'], steps1: ['First steps', 'one key at a time. Press ↑'],
  keys: ['Keyboard layout', 'all letters, or like a piano'], build: ['Version', 'click to look for a newer one'], 'copy patch': ['Copy this sound', 'the channel’s sound as text'],
  dial: ['Arrow keys', 'even steps, or the deeper you press the bigger'], latch: ['Latch', 'hold left ⌥ and play: the notes stay on'], stuck: ['Notes sounding', 'click for a report if one hangs'],
  swing: ['Swing', 'how late the off-beats land'], groove: ['Groove', 'the pattern swing follows'], rec: ['Recording', 'what new notes do to the ones already there'],
  listen: ['Find the loop', 'the first thing you play sets the length'], defLen: ['New loop length', 'when it is not finding the loop for you'], smix: ['Smart mix', 'turns down what gets loud or harsh'],
  scale: ['Stay in key', 'your keys play only notes of the scale'], key: ['Key', 'the home note'], mode: ['Scale', 'major, minor and the rest'],
  'mic dev': ['Microphone', 'the input you record from'], 'mic gain': ['Mic level', 'how loud it comes in'], monitor: ['Hear the mic', 'use headphones, or it howls'],
  'mic sync': ['Mic timing', 'measures the delay of this computer'], 'mic trim': ['Timing by hand', 'move takes earlier or later'], vel: ['Key strength', 'how hard the computer keyboard plays'],
  'midi in': ['MIDI keyboard', 'on its own, or next to this one'], hid: ['Pressure keyboard', 'connect a hall-effect board'],
  grid: ['Grid', ''], theme: ['Colours', ''], font: ['Font', ''], cell: ['Cell light', ''], lift: ['Lift', ''], dim: ['Dim', ''], text: ['Text light', ''], rows: ['Rows', ''], rowpx: ['Row height', '']
};
const SETV = { look: { plum: 'Plum', night: 'Night', bone: 'Bone', tape: 'Tape', gum: 'Bubblegum', arcade: 'Arcade' }, keys: { full: 'every letter' }, 'copy patch': { '⌃c': 'copy' }, dial: { steps: 'even', pressure: 'by pressure' }, latch: { '⌥ holds': 'on' }, rec: { ovwrt: 'replace', ovdub: 'add', smart: 'smart' }, 'mic sync': { '▶ measure': 'measure' }, 'midi in': { '+kbd': 'both', solo: 'alone' },
  mode: { maj: 'major', min: 'minor', dor: 'dorian', mix: 'mixolydian', pmaj: 'major pent', pmin: 'minor pent', hmin: 'harmonic minor', chr: 'chromatic' } };
/* ---- the engine's own messages, in words: [pattern, (match) → sentence]. Only
   the ones a hand meets in its first minutes; anything else is shown as it is */
/* A FACTORY SOUND BY NAME. The library calls them BA01, KCK, S909; picking one
   put that on the channel, the key and the desk, where 'Bass' had been. Shown
   only: the stored name is the engine's and does not change. */
const PRE2 = { KI: 'Kick', SN: 'Snare', HH: 'Hat', PE: 'Perc', BA: 'Bass', KE: 'Keys', CH: 'Chords', LE: 'Lead', PA: 'Pad', PL: 'Pluck', CY: 'Cymbal', TO: 'Tom', WO: 'Wood', ZA: 'Zap', FX: 'Effect', PR: 'Model', MI: 'Other', KT: 'Kit' };
const NAMED = { KCK: 'Kick', SNR: 'Snare', HAT: 'Hats', CLP: 'Clap', RIM: 'Rim', BAS: 'Bass', KEY: 'Keys', CHD: 'Chords', LED: 'Lead', PAD: 'Pad', PLK: 'Pluck', K808: '808 Kick', K909: '909 Kick', K606: '606 Kick', S909: '909 Snare', S808: '808 Snare', S606: '606 Snare', H909: '909 Hat', H808: '808 Hat', RD909: '909 Ride', KKGB: 'GB Kick', SNGB: 'GB Snare', HHGB: 'GB Hat', LDGB: 'GB Lead',
  KT808: '808 Kit', KTTR8: 'TR-8 Kit', KTLIN: 'Linn Kit', KTC78: 'CR-78 Kit', KT505: '505 Kit', KTRX5: 'RX5 Kit', KTDR5: 'DR-5 Kit', KTMX1: 'Mix Kit 1', KTMX2: 'Mix Kit 2', KTJAZ: 'Jazz Kit', KTROK: 'Rock Kit', KTFNK: 'Funk Kit', KTVIN: 'Old Kit', KTLAT: 'Latin Kit', KTORC: 'Orch Kit', KTBRS: 'Brush Kit', KTDRY: 'Dry Kit', KTBIG: 'Big Kit' };
const named = s => { if (!s) return s || ''; if (NAMED[s]) return NAMED[s]; const m = /^([A-Z]{2})(\d\d)$/.exec(s); return m && PRE2[m[1]] ? PRE2[m[1]] + ' ' + +m[2] : s; };
const TRICK = { scatter: 'Scatter', 'r-pitch': 'Any pitch', chop: 'Chop', 'oct dice': 'Octaves', ratchet: 'Ratchet', dropout: 'Dropout', ghost: 'Ghost' };
const nameCh = i => named(S.presets[i] && S.presets[i].name) || 'ch ' + i;
const BACK = '      ⌘ Z takes it back', bars = n => n + (String(n) === '1' ? ' bar' : ' bars'), len = s => s.replace(/(\d+) 16ths?\b/, (m, n) => n % 16 ? n + (n === '1' ? ' step' : ' steps') : bars(n / 16)).replace(/(\d+) ?bars?\b/, (m, n) => bars(n));
const PLAYIT = () => T.playing ? '' : '      space plays it';
const WHAT = { 'note added': 'the note', 'note removed': 'removing the note', 'note moved': 'moving the note', step: 'the step', 'cell clear': 'clearing the step', retro: 'the recording', take: 'the recording', notes: 'the new notes', sound: 'the new sound', stretch: 'the speed', loop: 'the loop length', volume: 'the volume', mix: 'the volume', paste: 'the paste', snapshot: 'the clip', 'snapshot copy': 'copying the clip', 'lane gen': 'the dice', mute: 'the mute', solo: 'the solo' };
const what = l => WHAT[l.replace(/^(vel )?roll ?/, '')] || (/roll/.test(l) ? 'the dice' : l);
const SAID = [
  [/^ch (\d) .* (MUTE|SOLO)( off)?$/, m => nameCh(+m[1]) + (m[2] === 'MUTE' ? (m[3] ? ' is back' : ' muted      left ⇧ ' + m[1] + ' brings it back') : m[3] ? ': everyone plays again' : ' alone      the same keys bring the rest back')],
  [/^(.+) (mute|solo) (ON|off)$/, m => { const n = /^ch \d$/.test(m[1]) ? m[1] : named(m[1]); return n + (m[2] === 'mute' ? (m[3] === 'ON' ? ' muted      the same keys bring it back' : ' is back') : m[3] === 'ON' ? ' alone      the same keys bring the rest back' : ': everyone plays again'); }],
  [/^(filter|env|lfo|delay|reverb|grain|saturation|phase|comp|quality|buffer|sound|fx|random|keytrack|mod)( \d+)? · (\w+) (.+)$/, m => (m[1] === 'sound' ? 'osc' : m[1]) + (m[2] || '') + ' · ' + (m[3] === 'freq' && m[1] !== 'filter' ? 'freq' : PARAM[m[3]] || m[3]) + ' ' + m[4]],
  [/^ch (\d) (mute|solo) on the next/, m => nameCh(+m[1]) + ': ' + m[2] + ' lands on the next beat line'],
  [/^ch (\d) · snapshot (\w)( — new)?$/, m => nameCh(+m[1]) + ', clip ' + m[2].toUpperCase() + (m[3] ? '      new and empty: play, then tap tab' : '')],
  [/^ch (\d) · snapshot (\w) from (\w)$/, m => nameCh(+m[1]) + ', clip ' + m[2].toUpperCase() + ' starts as clip ' + m[3].toUpperCase() + '      change it, ' + m[3].toUpperCase() + ' stays as it was' + BACK],
  [/^scene (\w)( — new)?/, m => 'scene ' + m[1].toUpperCase() + (m[2] ? '      new: it remembers the whole desk' : '')],
  [/^holding .* silent/, () => nameCh(S.curPreset) + ' is silent while you hold ⌫      right ⇧ ⌫ clears its notes'],
  [/^⇧⌫ clears the lane/, () => 'right ⇧ ⌫ clears the notes of ' + nameCh(S.curPreset)],
  [/^\S+ \d+\/\d+ → (\S+)$/, m => named(m[1]) + BACK],
  [/^retro: play something first/, () => 'nothing to keep yet      play something, then tap tab'],
  [/^◉ retro: last (.+?)(?: \(heard\))? · (\d+) notes?/, m => 'kept the last ' + len(m[1]) + ', ' + m[2] + (m[2] === '1' ? ' note' : ' notes') + PLAYIT() + BACK],
  [/^◉ retro: (.+?)(?: \(heard\))? · (\d+) notes?/, m => 'kept ' + m[2] + (m[2] === '1' ? ' note' : ' notes') + ', looping ' + len(m[1]) + '      hold tab and a digit for more bars' + BACK],
  [/^nothing played in the last (.+?) —/, m => 'nothing played in the last ' + len(m[1]) + '      hold tab and a digit to reach further back'],
  [/^listening/, () => 'listening: play your phrase, then stop. The loop finds its own length'],
  [/^loop set: (\d+) bars? from/, m => 'your loop is ' + bars(m[1]) + BACK],
  [/^✎ note (added|removed) · ch (\d)/, m => 'note ' + m[1] + (m[1] === 'added' ? ' on ' : ' from ') + nameCh(+m[2]) + BACK],
  [/^▦ pattern edit/, () => 'placing notes one step at a time: a letter puts its note on the white line'], [/^▶ live play/, () => 'your keys play again'],
  [/^undo: (.*)/, m => 'took back ' + what(m[1]) + '      ⌘ ⇧ Z puts it back'], [/^redo: (.*)/, m => 'put back ' + what(m[1])],
  [/^([~☆⚡]) (?:wild |new |varied )?(notes|sound|velocities) · ch (\d)/, m => (m[1] === '~' ? 'varied the ' : m[1] === '☆' ? 'new ' : 'wild ') + (m[2] === 'notes' ? 'notes on ' : m[2] === 'sound' ? 'sound on ' : 'feel on ') + nameCh(+m[3]) + BACK],
  [/^● REC latched/, () => 'recording stays on      tab ends it'], [/^rec unlatched/, () => 'recording ended' + BACK],
  [/^play a drum first/, () => 'play a drum first: this belongs to one drum']
];
const RACK = { TAKE: 'Take', MODEL: 'Model', PADS: 'Drums', 'MASTER FX': 'Master chain', SENDS: 'Sends', SOUND: 'Sound', OSC: 'Oscillators', FILT: 'Filters', MOD: 'Modulators', FX: 'Effects', VOICE: 'Voice', PLAY: 'Play style', MASTER: 'Master' };
const CATW = { kik: 'Kick', snr: 'Snare', hh: 'Hi-hat', cymb: 'Cymbal', perc: 'Perc', tom: 'Tom', wood: 'Wood', zap: 'Zap', bass: 'Bass', keys: 'Keys', chord: 'Chords', lead: 'Lead', pad: 'Pad', plk: 'Pluck', fx: 'Effect', misc: 'Other', all: 'All', kit: 'Kit', audio: 'Audio', proc: 'Procedural', 'e-piano': 'E-piano' };
ST.word = {
  name: named, trick: s => TRICK[s] || s,
  cat: c => CATW[c] || String(c).charAt(0).toUpperCase() + String(c).slice(1),
  engine: k => ({ synth: 'built from oscillators and filters', kit: 'a drum on every key', proc: 'a real instrument, modelled', audio: 'a recording or a sample that loops' })[k] || '',
  what, flash: m => { for (const [re, f] of SAID) { const x = re.exec(m); if (x) return f(x); } return m; },
  rack: n => RACK[n] || n,
  set: n => (SETW[n] || [n])[0], setSay: n => (SETW[n] || ['', ''])[1] || '', setVal: (n, v) => n === 'defLen' ? String(v).replace(/(\d+) ?bar/, (m, k) => k + (k === '1' ? ' bar' : ' bars')) : (SETV[n] && SETV[n][v]) || v,
  tip: w => (TIP[w] || [''])[0], say: w => (TIP[w] || ['', ''])[1],
  /* a dial, for the line above the keys: what it means on THIS kind of part first */
  dial: (rid, w) => DIAL[rid + ' ' + w] || DIAL[w] || (TIP[w] || ['', ''])[1] || '',
  /* …and the few params too long for one */
  key: w => ({ resonance: 'reso', feedback: 'repeat', threshold: 'thresh', saturation: 'sat' })[w] || w,
  does: (rid, lbl, s) => { if (rid === 'osc' && lbl === 'mode') return OPDO[s] || ''; const k = optKind(rid, lbl); return (k && DOES[k] && DOES[k][s]) || ''; }, place,
  /* a pad's name on a key: one word, one line */
  pad: s => KIND.fx[s] || s,
  kind: (rid, s) => (KIND[rid] && KIND[rid][s]) || s,
  /* 'env→amp': short source on a tile, the whole word where there is room */
  title: (rid, s, full) => { s = String(s || ''); const i = s.indexOf('→'); if (rid === 'mod' && i > 0) { const a = s.slice(0, i); return ((full ? KIND.mod : SRC)[a] || a) + ' → ' + s.slice(i + 1); } return (KIND[rid] && KIND[rid][s]) || s; },
  /* a shelf or a peak turns its own `freq`, which is not a cutoff */
  param: (s, rid) => s === 'freq' && rid !== 'flt' ? 'freq' : s === 'dest' && rid === 'osc' ? 'into' : PARAM[s] || s,
  opt: (rid, lbl, s) => { if (rid === 'osc' && lbl === 'dest') return s === 'prev' ? 'previous' : s.replace(/^op/, 'osc '); const k = optKind(rid, lbl); return (k && KIND[k][s]) || (OPT[lbl] && OPT[lbl][s]) || s; }
};
})();
