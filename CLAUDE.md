# TEN — how to work on this

`index.html` is the engine and the old face. **The new face, live on main
since 2026-12-16, lives in `ui/`** (Gad, 2026-12-14: "split into ui/ files") — plain classic
scripts loaded by a few lines at the end of index.html (the default; the old
face is at `?ui=old`). Still no build step, no framework, no dependencies, and a
double-clicked index.html still works. `ui/` READS the engine's globals and
never writes them; the keyboard handler in index.html owns every gesture.
The mouse either dispatches the key (play, channel digits) or calls the SAME
engine function the key calls (roll, rollSlot, genSong — each takes its own
undo point). It never assigns engine state itself.
Syntax-check `ui/*.js` with `node --check` too.
Live at gadbaruch.github.io/Ten/ · dev servers below — **3033 is Gad's, 3032 is
Claude's**, both serving this same directory (launch.json `ten-gad`,
`ten-main`).

**Read `NEXT.md` first.** It carries where the instrument stands, what is next
and in what order, and the traps that have each cost an hour. This file is the
rules; that one is the state.

## Starting a thread

Before anything else, get both environments up and hand Gad his:

1. Start BOTH servers if they are not running — `ten-gad` (3033) and `ten-main`
   (3032) — and **give him the link, `http://localhost:3033/`, in the first
   reply.** He tests in his OWN Chrome, and he should not have to go looking
   for the address or wonder whether the server is up.
   CHECK WHAT IS ACTUALLY ON THE PORT BEFORE HANDING IT OVER. Another
   session's worktree may already hold one: `lsof -nP -iTCP:<port> -sTCP:LISTEN`
   then `lsof -p <pid> | grep cwd`. A server whose cwd is not this directory is
   serving somebody else's branch, and a link to it is worse than no link —
   Gad tested a whole round against another worktree that way and every report
   from it was about code that is not here. Never kill another session's
   server; take a free port and say so.
2. Open Claude's own tab in the gstack browse window and **cut its speakers
   immediately**: `engine.comp.disconnect(AC.destination)`. Never assume a tab
   left open by a previous thread is clean — reload it, and check the build
   string is the one on disk.
3. Read `NEXT.md`. This file is the rules; that one is the state.

Localhost for him, not live: he should be testing the build that was just made,
not the last one pushed. Live is for confirming a ship.

## The loop, every time

1. Edit `index.html`.
2. Syntax-check by extracting every `<script>` block and running `node --check`
   on each. A broken template literal takes the whole page down and nothing
   else catches it.
3. Verify in the browser with a MEASUREMENT, not a look. Ask the running engine
   what its state is.
4. `tools/stamp.sh && git add -A && git commit && git push` — then poll the live
   URL until the build string matches. Not "should be live". Live.

Commit messages say WHY and what the evidence was — the numbers before and
after, not a list of files touched.

## Every feature has a line in ui/features.js

Gad, 2026-12-15: "make sure everything is accounted for and findable in the UI,
and create some system". **No key or control lands without its line there.** Find
(⌘F or F1) shows that list; three checks keep it true, run them before a commit:

- `node tools/features.js` fails if a key branch in `onKeyDown` belongs to no
  feature, and writes `FEATURES.md` (what, keys, mouse).
- `node tools/says.js` fails if a `flash(…)` would reach the player with a glyph,
  a channel number or an old name in it. Its words go in `ui/says.js`.
- `tools/probe.sh features at=desk` (then `at=browse,page,set,menu`, then
  `at=edit`) holds every gesture and asks if the key is named on the drawn
  keyboard and the control is on screen.

An engine state that takes over the keys (`PICK`) MUST be drawn by the studio.

## Invariants

- **No backticks inside the worklet code strings.** They live in a template
  literal; one in a comment breaks the page.
- **TWO PORTS AND TWO BROWSERS, and this is a protocol, not a preference.**
  Gad plays on **localhost:3033** in his own Chrome. Claude tests on
  **localhost:3032**. Both serve THIS directory, so the bytes are identical and
  neither of us is ever wrong about which build the other is looking at —
  verify with `cmp` on the two fetched copies when it matters.
  The split is by ORIGIN because the session is stored by origin: the whole set
  autosaves to `localStorage['ten-v1']` on a timer whenever `dirtySave` is set,
  and a different port is a different origin. Probes set `dirtySave` constantly.
  Same port would mean Claude's scratch state and Gad's set fighting over one
  key, and the loser is the one with hours in it.

- **HIS PORT IS READ-ONLY. MINE IS DESTRUCTIVE.** Agreed 2026-08-15, and it is
  the working split:
    3033  Gad's. Read it to see a bug he is reporting. Never dial, never
          trigger, never `load()`, never clear storage. Leave his set alone.
    3032  Claude's. Be as destructive as the measurement needs — overwrite
          presets, stop the transport, wipe buffers, panic the engine.
  **His session cannot be read out of his browser.** localStorage does not
  cross browser profiles, so opening :3033 in Claude's browser gets his CODE
  and an empty set, never his state. When a bug depends on what he has set up,
  his set travels as a FILE: he exports it (`exportSet`, a `ten-set-*.json` in
  Downloads), Claude reads that path and `importSet`s it on 3032. Asking for the
  export is cheap; guessing at his state is how a session gets wasted.

- **HAND THE STATE BACK WHEN THE FIX IS IN.** His localStorage survives a plain
  reload, so once a fix is committed he reloads :3033 and keeps testing with
  everything where he left it — that is the normal path and needs nothing.
  The exception is a **save-format change**: bump SAVEV, change `serialize()`,
  or add a migration, and his stored set is now being read by code that has
  never seen it. Before shipping one of those, tell him to export first, and
  say plainly that it is a format change. `ten-v1-recover` catches a load that
  fails outright; it does not catch one that loads WRONG.

- **Say so the moment the tabs look crossed.** Trusted key events with codes
  nobody sent, S.curPreset moving between two probes, kbHeld holding a key no
  script pressed — any of those means he is typing into the tab being measured.
  Stop, tell him, and re-measure; do not reason about the numbers that came out.
  Never close the last tab in a window — the loop that closes all-but-one eats
  his when the ids have shifted.
- **TEST SILENTLY.** Cut the speakers on arrival in any test tab —
  `engine.comp.disconnect(AC.destination)` — and every measurement still works,
  because analysers are automatic pull nodes and the graph renders regardless.
  Verified: a kick measured 0.1869 audible, 0.1894 with the destination cut,
  0.1875 restored. He should not have to listen to a session's worth of test
  tones. Reconnect only if something genuinely needs to be heard, and say so.
  **BUT NOT WITH THE TRANSPORT RUNNING.** True of the graph, false of the
  SCHEDULER: it is a 25ms `setInterval` with a 150ms horizon, and a page making
  no audible sound has its timers clamped to 1/s. Measured in one tab: cut,
  tick median 96ms and max 998ms, ten of nineteen carriers posted LATE by up to
  819ms, three gaps of silence; at 5%, median 15ms, max 29ms, none late, none.
  So anything that plays for more than a few seconds goes through a gain of
  0.05 into `AC.destination` — quiet, but audible enough to keep the exemption —
  and you say so. One-shot probes are still silent.
- **Measure against the previous build, not against remembered numbers.** Open
  the live site in a second tab and run the identical script on both.
- **A preset change needs LIBV bumped and the factory half re-laid**, or the
  stored library shadows the definition in this file forever.
- **`adjust()` wants a NUMBER as its multiplier.** `audAction(1,{})` writes NaN
  into a param, which reaches the worklet, which silences that channel.
- Syntax checks pass on TDZ bugs. Exercise a keystroke before believing a page.

## PARAM FOCUS — the modifiers inside a held scope

Gad's name for it, and worth having one. While a magnetized scope is open the
arrows, `-/=` and the letters belong to THAT param, and so do the modifiers:

- `⇧`  coarse step. Both shifts, and it is ONLY a step here — it must not arm
       the scope's latch, because reaching for a bigger bite out of a decay is
       not a request to leave the scope open.
- `⌘`  fine step, everywhere, since 2026-12-15 (left ⌥ too, inside a scope).
       History, from when ⌥ held the scopes:
- `⌥`  (NOT since 2026-12-16: ⌥ is what holds the scope.) Was a fine step, but ONLY when the scope is held by its LETTER. Tap the
       letter and let go and the scope rides on ⌥ through ALTSUS, at which
       point ⌥ is STRUCTURE, not a modifier: it is down for every arrow you
       press, so reading it as "fine" pins the step at 0.1 forever and makes ⇧
       unreachable. `magMult(e,H)` asks which case it is in.
- Neither shift may close a scope ⌥ is still holding. ⇧R can hold one open by
  itself, so its release closes the ones IT holds — check ⌥ first.

The row a held scope owns is the two arrow pairs plus a TABLE of key pairs,
`MAGPAIR`, so adding one to a scope is one entry in its `mag` object:

    ↑↓  pri     ←→  sec     -/= amt     [ ] typ     , . wid     ; ' mde

Each cell may be a function of the slot. `⇧` (the global modifier) on ANY pair
grows or shrinks the family through `magGrow`, which calls the scope's own
`make`/`unmake` — never the page's `addSlotHere`, which works on the strip's
cursor and knows nothing about which rack the letter opened.

**WHO OWNS A SCOPE LETTER — one rule, and it decides the whole gesture:**

    HELD scope   (its letter is still down)   its letters are SUB-FIELDS
    RIDING scope (letter up, ⌥ still down)    its letters SWITCH scope

So `⌥`+hold `e` reaches a/d/s/r, and `⌥`+tap `e` then tap `f` walks from the
env to the filter without ever letting go of `⌥`. `ALTSUS.has(HOLD.opt.c)` is
the test for which case you are in.

The digits, the arrows, `-/=` and `[ ]` are deliberately OUTSIDE this — they
work whether the letter is down or not, because holding a letter to change
slot is the one thing Gad ruled out. Switching out of a riding scope must
`ALTSUS.delete` the old letter: its key-up has already happened, so nothing
else will ever take it out.

The cost, and it is real: while a scope rides, the ~15 OPTRACK letters no
longer play notes — they switch. Every other letter still plays.

The rule behind all three: **a key that is holding something open is not also a
modifier of it.** Any new modifier in a scope gets asked that question.

## THE FOUR MODIFIERS, and which is which

**REARRANGED 2026-12-16 (Gad: "lets hide latch and bring scope back to options,,,
control is controlling too much mac stuff"). Where the older text below says
otherwise, this wins:**

    LEFT ⌥    PARTS (scopes). `SCOPEKEY`, NumLock too. ⌥ + a letter opens the
              sound on that part and it STAYS OPEN. With a sound open and no
              letter held, ⌥ is about THE PART YOU ARE ON (`partKey`):
                [ ] type    ; ' and , . the next two choices (mode, destination)
                -/= remove, add a part           ←→ the part beside it
                ↑↓ which two choices, when there are more    return: where to
              ⌥ + tab leaves recording on, tab ends it.
    RIGHT ⌥   THE PART'S TOP MENUS. `KM.top`, `topKey`. ←→ which menu, ↑↓ turns it.
    RIGHT ⌘   with the arrows: volume and pan (`mixKey`). Else a second ⌘.
    LEFT ⌃    THE MAC'S. Not answered, not swallowed (`MACCTRL`).
    LATCH     on no key. `LATCHKEY=c=>false`; the code is all there.
    FINE STEP ⌘. ⌥ is fine only under the mouse (`e.mouse`).

**THE KEY MAP, 2026-12-17 (Gad: "i like almoast all", the live layer on left ⇧ is
NOT wanted and was never built). One order everywhere; keep it when adding keys:**

    ↑↓     how much        ←→    which one / its main dial     -/=  fewer, more
    [ ]    its kind        ; '   the next menu                 , .  the one after
    ⌫ takes away · / rolls what you are in · return in · esc out · tab keep

- **A held letter** (`magAx`, `magCell`): ↑↓ mix, amount or level; ←→ the main
  dial; , . the next dial; [ ] and ; ' the menus AS DRAWN; -/= remove and add.
- **⌥ on the main screen** opens the sound on the part you were on (`partOpen`).
- **TAP ⌥** (under 300ms, nothing pressed inside it) and the parts stay
  (`KM.altLatch`). ⌥, esc or ⌘ ends it. A probe that taps ⌥ must end it too.
- **; and '** with a sound open and nothing held: the part before, after.
- **↑↓ on the main screen** turns the dial that channel was last turned on
  (`LASTDIAL`, `atDial`). On an audio channel ↑↓ is still the octave.
- **Steps**: -/= length, [ ] hardness, ; ' move. On a drum channel Q–I and A–K are the 16 steps;
  on a kit the other letters pick the drum. **tab**: [ ] unit, ; ' slide.
- **⌘** S with the sounds open keeps the sound · G one kit · I a set or a sound,
  ⇧I a cloud · N a new set (⌘⌥N in a browser tab, which keeps ⌘N for itself).
- On the PIANO layout ; and ' are notes, so none of their jobs exist there.

**CHOICES AND DIALS.** The menus in a part's header are its choices
(`STUDIO.heads`); arrows never stand on one while the part has a dial. A play
style is all menus, so only its type counts. A new param that is a menu gets its
⌥ pair by itself; one that is a dial gets the arrows.

**THE SOUNDS**: hold ` for a look, TAP it and the list stays open. ↑↓ walks the
list as it is drawn (↓ is down), ←→ goes between kinds and sounds, `, .` engine.

Rearranged 2026-08-15 (Gad). Each one now means exactly one thing:

    LEFT ⌥ (AltLeft)               LATCH — notes, scopes, rec, mute/solo.
                                   `KM.sl` / `LATCHKEY`. SWAPPED WITH TOOLS
                                   2026-12-15 (Gad: "move tools to left
                                   command"). Inside a ⌃ scope it does not
                                   latch; there it is a fine step.
    left shift   `KM.shl`          GLOBAL — and it SILENCES the keyboard while
                                   it is down, the way ⌃ and ⌘ do, because
                                   every letter under it is a candidate for an
                                   instrument-wide setting. The
                                   instrument-wide settings:
                                   ⇧q quantize · ⇧o overdub · ⇧b tap tempo ·
                                   ⇧m click. `gblOf()`. Settings is plain esc
                                   since 2026-12-15 (⇧esc still works).
    right shift  `KM.sr`           NAVIGATION and DIALS only — loop lengths,
                                   the coarse step, walking a rack. `rs()`.
    LEFT ⌘       `KM.tl` `HOLD.t`  TOOLS — c/x/v, z (⇧z redo), s, l, e, i, k, o,
                                   b, j, and the FINE STEP with the arrows. Q, M
                                   and N are the Mac's: snap and click are on
                                   left ⇧, a new set is in the project menu.
    left ctrl    `KM.scp`          THE CHANNEL'S SCOPES (what ⌥ used to be).
                 `SCOPEKEY`        ControlLeft + NumLock. FIXED, not learnable.
       ⌥ and ctrl SWAPPED (Gad, 2026-08-15). Everything still calls altOf() —
       only what it asks changed, which is what makes a swap this wide safe.
       Every scope handler had a `!e.ctrlKey` guard meaning "a modified letter
       is not a note"; control IS the scope modifier now, so those guards were
       refusing the scope its own key and had to go. gblOf dropped ctrl for the
       same reason — ctrl+q would have been the quality scope AND quantize.
                 `TOOLKEY`         MetaLeft ALONE. FIXED, not learnable. Right
                                   alt was a second tools key and is now the
                                   LEFT ARROW — a key cannot be a modifier and
                                   a cursor. See THE KEYBOARD IS NOT A SETTING.
       **TOOLS IS ARMED, NOT HELD.** PrintScreen does not deliver a normal
       press: the OS treats it as a ONE-SHOT and sends keydown and keyup
       together, or only the keyup. It worked as the mic because mic on/off is
       a TOGGLE and a toggle needs one edge; a hold needs the key still down
       when the letter lands, and it never is. So either edge ARMS the layer,
       the next c/x/v/z/s spends it, a second tap cancels, and it lapses after
       2.5s so one edge can never leave it stuck. Edges inside 250ms are ONE
       tap — the pair belonging to a single press must not read as two, in
       either direction. A real control key still behaves as a hold.
    ⌥                              the CHANNEL's scopes, unchanged.

**A Mac sends no key-up for a letter released under ⌘.** `KDOWN` lets go of
whatever was down when ⌘ comes up. Anything new under ⌘ must survive that.

**The sound scope is ` again** (2026-12-15); `\` still opens it.

Latch was on left shift and that is what forced the compromise where ⇧ inside
a held scope could not arm a latch (it had to be the coarse step). With latch
on its own key both are true again and the exemption is gone.

**Escape is the mic AND the way out**, told apart by the clock: a TAP escapes,
a HOLD past 200ms opens the mic while you lean on it. The order matters —
the mic must not open on the key going DOWN, because getUserMedia prompts for
permission the first time and every escape you ever pressed would have gone
through a browser dialog to get there. So escape's own work runs from the
key-UP, where it can still see whether anything else was pressed.
Right ctrl is still a mic key as a fallback.

## THE KEYBOARD IS NOT A SETTING (Gad, 2026-08-17)

"I just want to have them working in one way, and that's it… less error prone."
`tools key`, `scope key`, `win key`, `menu key`, `last key` and the `arrows`
mode selector are GONE from settings, with the machinery behind them
(TOOLLEARN/SCOPELEARN/LASTKEY, SPARE, spareKey, ARROWALIAS, ARROWMODE, MK,
FNACT). A key that needs moving gets moved in the BOARD's own software, where
it is a property of the hardware and travels with it.

**The arrow cluster is one table, `RIGHTARROW`, always on:**

    right alt → ←     menu → ↑     F13 → ←  F14 → →  F15 → ↑  F16 → ↓

`ControlRight` and `MetaRight` are deliberately NOT in it — they cost the mic
fallback and right ⌘, and two arrows are not worth those. **↓ and → come from
the board**: map those two keys to the real ArrowDown/ArrowRight keycodes in
the MonsGeek web driver. `Fn` is not in it either — macOS handles Fn below the
event layer and no browser on any OS has ever seen it.

**The bug this replaced, because it is the shape to watch for:** the mapping
lived behind a three-way mode and the DEFAULT mode was the one where none of it
worked — right alt fell through to `TOOLKEY` and armed the tools layer instead.
A mapping you can be in the wrong mode of is a mapping that is wrong.

**And do NOT remap a key to an ARROW in board firmware without checking
`arrowRefire`.** It absorbs rapid-trigger wobble by disarming on every press,
and the hall sensor's `homeAt`/`pressAt` are a SECOND HID stream — `press>home`
is only true if the analog report beat the keystroke, which it usually does
not. It used to latch shut and kill that arrow for the session; a 250ms clock
re-arms it now. F13–F16 sidestep this entirely, because TEN's synthesized arrow
is untrusted and never enters the guard.

## ROOM, AND WHOSE PROBLEM IT IS (Gad, 2026-08-18)

"Do i really have to keep switching threads all the time?" No. The context
summarizes itself and the work carries on — a thread does NOT have to be ended
because it is long. Gad's own measurement is the one that matters: a fresh
thread costs about twenty minutes relearning what this one already knows, so
STAYING IN IS THE CHEAPER MOVE and announcing "I am out of room" is usually
self-inflicted. Do not wrap up early. Do not triage a list down because it
looks long; take it two or three at a time and keep going.

What actually spends the room, in order:

- **Inline probes.** A pasted measurement script is a large block and they are
  90% identical to each other. They belong in `tools/probe.js` as named probes
  — `tools/probe.sh cursor chs=9` — written once and run for nothing. Reaching
  for an inline `javascript_exec` twelve times in a session is the single
  biggest waste and it has happened in every session so far.
- **Wide reads.** `sed -n '10200,10340p'` to find one line. Grep for the line,
  read eight around it.
- **Re-dumping results.** Print the two numbers that decide the question, not
  the whole JSON.

**AND KEEP `NEXT.md` CURRENT AS YOU GO, not at the end.** It is the thing that
makes a fresh thread cheap, and it is the only part of a session that survives
one. Write the entry when a fix is committed and merged — with the numbers,
because the numbers are the method and a summary drops them first. If a thread
does have to end, everything needed to continue is in there or it was not
really finished.

## END A BATCH WITH A QA CHECKLIST (Gad, 2026-08-18)

"Everytime we do a long list of fixes like that and we split up the work into
steps, i want you to give me a QA check list in the end so i dont have to
scroll up." Any time a session works through a LIST — his numbered asks, a
batch of reports — the last message is a checklist he can play from, not a
summary he has to reconstruct. It goes in the chat, and the same list goes into
`NEXT.md` so it survives the thread.

One line per item, and each line says:

- **what changed**, in his words where he gave them
- **exactly what to do** to see it — the mode, the setting, the gesture
- **what right looks like**, and what the bug looked like, so a pass is a
  judgement he can make in one go
- **the number** if there is one, and **"not measured"** if there is not.
  A thing shipped on reasoning rather than a measurement is the first thing he
  should test, and it has to say so.

Order it by what is most likely to be wrong, not by what was hardest to build.

## Scope

**ASK BEFORE TAKING A KEY THAT ALREADY DOES SOMETHING** (Gad, 2026-12-17: "please
tell me next time before you make a change that conflicts with an existing
mapping"). Even when he named the key himself: say what it does today and what
would move, and wait. `node tools/features.js` and FEATURES.md say what is taken.

Ship exactly what was asked, and say plainly what it breaks. Do not widen a
request because the wider version seems better — raise it and let Gad choose.
He has corrected this twice; it is the failure mode to watch.
