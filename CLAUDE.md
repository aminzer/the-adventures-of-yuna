# The Adventures of Yuna / «Приключения Юны»

A gentle browser platformer the author builds for their 5-year-old daughter — her
first computer game. Player speaks Russian; every in-game text and voice line is
Russian. Chapter 1, «Потерянная радуга» (The Lost Rainbow): a storm stole the
valley's colours; Yuna (Юна) the unicorn brings one rainbow colour back per level by
helping a sad animal friend. Theme: kindness. The game is structured as
CHAPTERS (src/levels.ts `CHAPTERS`): 0 «Обучение» (tutorial), 1 «Потерянная
радуга» (7 colour levels), 2 «Новые приключения» (gold/song/water/chase).
The game opens on an interactive CHAPTER MENU (←/→ pick a chapter card,
Space/↑ starts it; menus are NOT voiced; finished chapters get a mark); each
chapter closes with its own final scene (meadow with mama / day rainbow party
/ the night star sky, which ends the game) and returns to the menu with the
next chapter in focus. Esc during play opens a small pause menu («Продолжить» /
«В главное меню»); the world is frozen underneath, nothing is lost. More
chapters can be added by extending `CHAPTERS`.

## Intent and locked design decisions (author's calls — do not relitigate)

- **Zero pressure.** No enemies, no dying, no timers, no fail states, no score
  penalties. Falling = friendly cloud rescue back to safe ground. Idling forever
  is always safe; the world waits. When an idea implies fear or failure, invert
  it (the "wolf" became a puppy playing tag: round one the pup is "it" and
  catching Yuna is a happy swap, round two Yuna is "it" and tags the pup).
- **Keyboard only, two concepts:** ←/→ walk, Space/↑ jump. No interaction key —
  pickup/give/wake/hug happen automatically on proximity.
- **Fetch levels tell a story in order**: Yuna first MEETS the friend (placed
  between the start and the item on every map), the friend voices a plea
  (`ASK_HELP` in texts.ts, triggered at `ASK_RADIUS`); only once the plea has
  been spoken to the END (`gc.pleaDone`) does the item appear in the world
  (hidden and unpickable before), and Yuna brings it back. Same for the
  owl's fireflies. The friend's thought bubble also appears only after the plea.
  Maps are sized so that walking straight from the friend to the item takes
  LONGER than the plea clip (+ margin) — a child never arrives at an empty
  spot; keep pleas ≈ 5–9 s and check `friend→item tiles ≥ (plea+1.5)·4.4−2.7`
  (walk speed 4.4 tiles/s, plea starts 2.7 tiles before the friend).
  Nothing may talk over a plea: side remarks (rescue cloud, wings, air,
  tutorial hints) go through `showAside`, which stays silent while a friend
  is still asking.
- **Pictures carry the gameplay, text is narration on top.** Thought bubbles
  show what a friend needs. Russian subtitles + voice-over tell the story; a
  child who cannot read must still be able to play.
- **Hero is Юна** (renamed from Луна). Code identifiers are name-agnostic:
  `player`, `drawPlayer`, `PLAYER_W` — never bake the hero's name into code.
  Friend mama is a bigger unicorn (tutorial level).
- **Stars are celebratory**, never a requirement; the finale shows exactly the
  collected count in the night sky (a child once counted the baby-star as one —
  never draw a star-like thing in the sky that isn't a collected star).
- **Meditative music**, one mood per level, silent switch at the black frame
  with audible fade-out before / fade-in after.
- **Kid-legible levels.** ASCII maps; gaps ≤ 3 tiles, platform rises ≤ 3, never
  a platform overhanging a gap's jump runway (head-bonk trap), and never place
  a friend/bush the player must reach directly UNDER a platform (the bot — and
  a child — gets stuck above it). `check:levels` enforces the map rules — keep
  it green, extend it when adding rules.
- **Rainbow chapter ramps simple → intricate**: red is short and flat; then
  fetch levels grow; blue = two friends; indigo = `gather` deed (the SAD —
  not sleeping — owl at the start asks; fireflies join Yuna and follow her
  back to the owl); violet = `play` deed
  (hide-and-seek: the fox peeks from bushes, three finds, then runs in for
  the hug). No plain "stand next to the friend" (dwell) levels remain.
- **The song level is a DUET** (`song` deed): after the lark's plea it sings ONE
  note onto a bell, Yuna answers on that bell, next note — memory load is one
  note, a wrong bell just makes the lark sing again; the whole song plays
  through at the end. Never the old "memorise the whole melody" form.
- **Rainbow stripes come only from chapter 1** (`ChapterDef.earnsStripe`) —
  exactly the 7 stripes of `C.RAINBOW`; the tutorial and chapter 2 levels
  don't add stripes. The practice level starts in full colour.
- **Secret level select** for the parent: hold Shift+L, then a number-row key
  (1…9, 0, -, =). Not discoverable by the child by accident.
- **Voice:** real recording by a family member > Edge neural TTS clip
  (ru-RU-SvetlanaNeural) > browser speech. Author found Windows SAPI voices
  "awful" — never make them the primary path. A line keeps SEVERAL takes
  (with tags set at recording time + a free-text note) so the actor can
  compare and pick the one that ships («в игре»); a per-microphone variant of
  this was tried and dropped — tags replace it, don't bring device labels back.
- The author decides when to commit: **commit only when asked** ("commit").

## Tech

Vite 7 + TypeScript 5 (strict), Canvas 2D, zero runtime dependencies; all art
and SFX are procedural. `base: './'` so `dist/` runs from a file share.

- **One function per file.** `src/game/*` = update/render functions receiving
  the `GameCtx` state object (`context.ts`); `startGame.ts` assembles and
  returns `GameDebug` for headless tests. `src/art/*` = pure draw functions.
  `config.ts` = every tunable constant. `levels.ts` = `CHAPTERS` (each with
  levels, title, finale kind/music) + ASCII maps; `LEVELS` is the flat play order.
- **Text:** `src/texts.ts` (captions, RU grammar helpers), `src/textOverrides.json`
  (actor's rewordings keyed by the ORIGINAL line's key, applied in
  `showCaption` via `captionText()`). `spokenText()`/`voiceKey()` in
  `src/voiceText.ts` define a line's identity — changing a caption's wording in
  code changes its key and orphans its recording; prefer an override.
- **Voice:** `src/voice.ts` (fallback chain, music ducking), `src/voiceClips.ts`
  and `src/voiceActor.ts` are GENERATED manifests — never edit by hand.
  Clips: `public/voice/` (TTS), `public/voice-actor/` (the active take per
  line, processed), `voice-takes/<key>/<takeId>.{source,processed}.webm` + `takes.json`
  (all takes with tags/notes; dev only, not shipped).
- **Rendering:** background muted by colour mixing, world layer drawn to an
  offscreen buffer with a `saturation` veil + bloom clip, rainbow is part of
  the landscape (behind hills), night finale with star flight.
- **Dev-only Vite plugin** in `vite.config.ts` serves the recording studio
  endpoints (`/__voice/*`); shared file logic in `tools/voice-store.ts`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | play (press a key to start audio) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check:levels` | gentleness rules for every map |
| `npm run test:smoke` | headless bot plays all levels (~4 min) — must PASS |
| `npm run shots` | PNG frames of key moments → `tools/shots/` |
| `npm run build` | typecheck + Vite build to `dist/` |
| `npm run voice [-- <edge voice> --force]` | regenerate TTS clips + manifest |
| `npm run studio` | recording studio (`record.html`) for real voice |
| `npm run voice:clean [-- --force]` | re-run noise cleaning on recordings |

After any level/physics/text change run: `typecheck` → `check:levels` →
`test:smoke` → `build`. After changing caption texts also run `npm run voice`
(regenerates clips, deletes stale ones).

CI (`.github/workflows/`): `Verify` runs those four steps on push/PR to `main`
(ubuntu + windows, Node 20/22); `Deploy` runs after a successful Verify on
`main` and publishes `dist/` to the `gh-pages` branch →
https://aminzer.github.io/the-adventures-of-yuna/

## Working conventions

- Bot findings are design feedback: when the smoke-test bot gets stuck, first
  ask whether a 5-year-old would too, and fix the level/physics, not only the bot.
- Temporary probes go in `tools/probe.ts` and are deleted afterwards.
- Keep the file-per-function layout; avoid long files; comments explain *why*.
- Russian UI/caption strings must be natural spoken Russian (they are voiced).
- Don't add runtime dependencies; dev dependencies are fine (`msedge-tts`,
  `ffmpeg-static`, `canvas`, `tsx`).
