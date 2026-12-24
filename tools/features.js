#!/usr/bin/env node
/* TEN — every key branch in the engine belongs to a feature, or says why not.
     node tools/features.js          check, and write FEATURES.md
     tools/probe.sh features         the other half: is it really on screen
   ui/features.js is the list. This reads onKeyDown's own `if`s, names each by
   what guards it, and looks the name up in CLAIMS. A branch nobody claimed is a
   feature nobody can find: exit 1. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'ui/features.js'), 'utf8');
const FEATS = eval(src.slice(src.indexOf('/*FEATS*/') + 9, src.indexOf('/*END*/')));
const ids = new Set(FEATS.map(f => f.id));
/* signature → feature ids, or '-reason' for plumbing that is not a feature */
const CLAIMS = {
  'AltRight': 'clipwalk clipcopy', 'MetaRight': '-a second ⌘', 'ArrowRight': 'micdev', 'sh ArrowUp': 'notetweak', 'Equal': 'addslot', 'ArrowRight/ArrowUp': '-the loop says it is at its end', 'ArrowUp': 'looplen', 'Semicolon': 'micmon', 'ArrowLeft/ArrowRight': 'micdev walk', 'Escape': 'back',
  'dpick Escape': '-the old destination list', 'ArrowUp/ArrowDown': 'walk', 'Backspace': 'silence reset clearmoves rmslot', 'Enter': 'edit', 'ControlLeft': '-the Mac\'s, left alone', 'sh Slash': 'dice dicenew dicewild', '` Enter': 'browser', 'ArrowLeft': 'browser',
  'ShiftLeft': 'settings', 'ShiftRight': 'walk', 'cmd KeyS': 'save saveas', 'cmd KeyN': 'newset', 'cmd KeyL': 'open bak', 'cmd+sh KeyK': 'fold', 'sh KeyP': 'steps', 'ms Digit': 'mute solo',
  '`+cmd KeyS': 'savepre', 'cmd KeyG': 'fold', 'ctl+dpick Slash': 'diceslot', 'KeyM': 'modadd', 'sh KeyI': 'import drop cloud', 'cmd Semicolon/Quote': 'nextpart', 'Backspace/Digit': '-a kit asks for a drum first', 'Digit': 'channel', 'Equal/Minus': 'addslot rmslot', 'Comma/Period': 'octave', 'dig Letter': 'clip scene cliprow',
  'KeyE': 'export link', 'KeyI': 'import', 'sh KeyZ': 'undo redo', 'KeyC/KeyX/KeyV': 'copy cut paste patchcopy', 'KeyS': 'save saveas', 'KeyN': 'newset', 'KeyL': 'open bak',
  'Escape/F1': 'find', 'F1': 'find', 'Escape/Enter/ArrowLeft/ArrowRight': 'settings', 
  'Slash': 'dice dicenew dicewild wildness', 'Space': 'play', 'Tab': 'keep rec recdial recdial2 reclatch', 'tab Equal/Minus': 'loopspd', 'cmd Equal/Minus': 'addslot rmslot', 'ctl Equal/Minus': 'addslot rmslot',
  'Minus/Equal/Backspace': 'cueedit', 'tab+dpick Equal/Minus': 'vol', 'dpick BracketLeft/BracketRight': 'pan', 'q+ctl+dpick KeyM': 'modadd', 'ctl+dpick Backquote': 'walkmoves', 'CapsLock': '-state is read elsewhere',
  'q+tools+gbl KeyM': 'click tempo2', 'tools KeyJ': 'pastetext', 'tools+gbl KeyO': 'overdub', 'tools+gbl KeyB': 'tempo', 'KeyT': '-the old timeline layer, gone', 'q+tools KeyK': 'scale', 'q KeyS': 'snapnow', 'q+tools+gbl KeyQ': 'snap',
  'n+dig Backspace': 'clear', 'c Backspace': '-hold c no longer opens', 'tab Backspace': 'erase loopreset', 'tab+dig Backspace': '-a take\'s own field', 'tab+dig+sh Backspace': 'clear2', '` Digit': 'browser', 'q Digit': 'snapgrid', 'tab Digit': 'lastbars',
  'ArrowLeft/ArrowRight/ArrowUp/ArrowDown': 'looplen loopstep loopunit loopoff feel octnotes', 'ArrowUp/ArrowDown/ArrowLeft/ArrowRight': 'looplen walk', 'dig+ctl KeyN': 'octnotes', 'dig+ctl KeyV': 'feel'
};
const L = fs.readFileSync(path.join(root, 'index.html'), 'utf8').split('\n');
const a = L.findIndex(l => l.startsWith('const onKeyDown=')), b = L.findIndex(l => l.startsWith("document.addEventListener('keydown',onKeyDown"));
const G = [[/HOLD\.tab/, 'tab'], [/HOLD\.q\b/, 'q'], [/HOLD\.c\b/, 'c'], [/HOLD\.n\b/, 'n'], [/HOLD\.v\b/, 'v'], [/HOLD\.i\b/, '`'], [/HOLD\.r\b/, '/'], [/HOLD\.ms/, 'ms'], [/HOLD\.dig/, 'dig'], [/cmdOf|[^!]e\.metaKey/, 'cmd'], [/toolsOf/, 'tools'], [/gblOf/, 'gbl'], [/[^!](altOf|ctlOf)/, 'ctl'], [/[^!]rs\(e\)|[^!]e\.shiftKey/, 'sh'], [/DPICK/, 'dpick']];
const sigs = {};
for (let i = a; i < b; i++) { const l = L[i]; if (!/\bif\s*\(/.test(l) || /^\s*(\/?\*|\/\/)/.test(l)) continue;
  const ks = [...l.matchAll(/(?:\bc|c0|\bK|e\.code)\s*===\s*'([A-Za-z0-9]+)'/g)].map(m => m[1]); if (/\^Digit/.test(l)) ks.push('Digit'); if (/\^Key\[A-Z\]/.test(l)) ks.push('Letter'); if (!ks.length) continue;
  const g = G.filter(x => x[0].test(l)).map(x => x[1]), s = (g.length ? g.join('+') + ' ' : '') + [...new Set(ks)].join('/'); (sigs[s] = sigs[s] || []).push(i + 1); }
const un = [], gaps = [], bad = [];
for (const s in sigs) { const c = CLAIMS[s]; if (!c) un.push(s); else if (c.startsWith('GAP')) gaps.push(s + ' (' + c.slice(4) + ')'); else if (c[0] !== '-') for (const id of c.split(' ')) if (!ids.has(id)) bad.push(s + ' → ' + id); }
const stale = Object.keys(CLAIMS).filter(s => !sigs[s]);
const dup = FEATS.map(f => f.id).filter((x, i, A) => A.indexOf(x) !== i);
const cap = { MetaLeft: 'left ⌘', MetaRight: 'right ⌘', ShiftLeft: 'left ⇧', ShiftRight: 'right ⇧', ControlLeft: 'left ⌃', AltLeft: 'left ⌥', AltRight: 'right ⌥', Backspace: '⌫', Backquote: '`', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Equal: '=', Minus: '-', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'return', Escape: 'esc' };
const kt = f => f.k ? (f.hold ? 'hold ' : '') + f.k.map(c => cap[c] || c.replace(/^(Key|Digit)/, '').replace('Space', 'space').replace('Tab', 'tab')).join(' + ') + (f.t ? ' ' + f.t : '') : '';
const cell = s => String(s || '').replace(/\|/g, '\\|').replace(/`/g, '\\`');
let md = '# TEN: everything it does\n\nWritten by `node tools/features.js` from `ui/features.js`. Do not edit by hand.\nThe Find window (⌘F) also lists what the engine names itself: the parts of a sound, every setting, the pads and the note tricks.\n\n';
md += `${FEATS.length} features. ${FEATS.filter(f => f.k && (f.m || f.run)).length} by key and mouse, ${FEATS.filter(f => f.k && !f.m && !f.run).length} by key only, ${FEATS.filter(f => !f.k).length} by mouse only. All of them in Find.\n`;
let g = ''; for (const f of FEATS) { if (f.g !== g) md += `\n## ${g = f.g}\n\n| What | Keys | Mouse |\n|---|---|---|\n`; md += `| ${cell(f.n)} | ${cell(kt(f)) || '**none**'} | ${cell(f.m) || (f.run ? 'Find, Do it' : '**none**')} |\n`; }
fs.writeFileSync(path.join(root, 'FEATURES.md'), md);
console.log(`${FEATS.length} features · ${Object.keys(sigs).length} key branches · ${un.length} unclaimed · ${gaps.length} known gaps`);
const say = (n, A) => A.length && console.log(n + ':\n  ' + A.join('\n  '));
say('UNCLAIMED', un.map(s => s + '  index.html:' + sigs[s].join(','))); say('GAPS', gaps); say('NO SUCH FEATURE', bad); say('DOUBLE ID', dup); say('claims with no branch', stale);
console.log('key only: ' + FEATS.filter(f => f.k && !f.m && !f.run).map(f => f.n).join(' · '));
process.exit(un.length || bad.length || dup.length ? 1 : 0);
