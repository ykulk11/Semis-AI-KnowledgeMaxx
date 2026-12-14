# StackQuest expansion brief (Phase 0 audit)

Audit date: 2026-12-13. Baseline: `npm run check` passes (tsc + 6 node tests, Node v24.22.1).
Scope of this audit: read-only except this file. Nothing was committed or pushed.
Pre-existing dirty file at audit start: `package-lock.json` (modified, not by this audit).

StackQuest today is a single-page React 19 + TypeScript + Vite app, no router library,
no backend, no accounts. All progress is local. It ships two ways from one build:
a hosted GitHub Pages site (`dist/`) and a single-file offline `StackQuest.html`.
The whole product is one metaphor: Neon City, six learning "districts" (tracks),
five ranks, 60 lessons, a daily challenge, spaced review, three labs, an RSS intel
feed, a music deck, and a layer of pixel/CRT/sound effects.

The expansion will collide with a small number of load-bearing assumptions that are
baked in as literals all over the code: **6 tracks, 10 lessons per track, 2 lessons
per track per rank, 5 ranks, 12 lessons per rank, 600 XP per rank, 50 XP per lesson,
5 daily questions, 3 quiz questions with the correct answer always in slot 1.**
Section 9 is the never-break list; section 11 is what adding tracks actually costs.

---

## 1. Architecture map

```
index.html                  entry shell, <div id=root>, /src/main.tsx (dev path)
src/main.tsx                App: hash routing, header/nav, Profile page, feed loading,
                            progress load/save, quiz start/daily orchestration, search
                            dialog + replace-quiz dialog mounting
src/nav.ts                  go(path) = location.hash = path            (1 line)
src/state.ts                React context (State/useGame), storage key 'stackquest.v1'
src/engine.ts               THE core: course aggregation, tracks/names/ranks, XP/rank,
                            daily draw, quiz session machine, answer(), recover()
                            validation, streak/dates, lab math (yield/memory)
src/types.ts                Track union, Lesson, Question, Pair, Article
src/data/*.ts               lesson content (3 files x 20) + plain-English notes (3 x 20)
src/assets.ts               art() glob over src/art/*.webp, track icons, track colors
src/city.tsx                home: panorama, district pins, mission dock, HUDs, zoom/pan
src/terminal.tsx            district coords/names/lights, Radar, Grid, Telemetry, Ticker
src/weather.tsx             canvas living-city layer (rain, traffic, steam, parallax)
src/dashboard.tsx           Ranks, Daily, Stats, Collection, ProfileActivity, ProfileLink
                            (re-exports City as Dashboard)
src/learn.tsx               SearchBox (Cmd-K), Library (district line), Reader (lesson)
src/practice.tsx            Practice builder, Quiz runner, Result
src/labs.tsx                3 benches: trace-a-prompt, model memory, wafer yield
src/intel.tsx               RSS reader: publisher dial, topic/search filters, lesson links
src/deck.tsx                NeonDeck music player (persistent <audio>, analyser, import)
src/library.ts              IndexedDB song store + ZIP/audio import (fflate)
src/tracks.js (+ .d.ts)     built-in soundtrack / private-edition / src/music glob
src/effects.tsx             EffectsMenu (motion/CRT/sound prefs), pixel cursor canvas,
                            QuestFeedback reward bursts, (dead) Landscape
src/sfx.ts                  WebAudio synth cues + sq-sound pref + global hover/press cues
src/shared.tsx              Dialog, Back, Bar (dead), Save, LessonRow, LessonSprite,
                            Source, Title (scene banner), Empty
src/journey.ts              useWorkspace (tab-session scratch state), useLessonReturn
                            (scroll restore via history.state.returnY)
src/*.css                   11 global stylesheets, cascade by import order (section 6)
scripts/feeds.mjs           RSS sources, keyword->track classifier, parseFeed, refresh
scripts/refresh.mjs         CLI: rewrite public/feed.json atomically
scripts/portable.mjs        second in-memory Vite build -> single-file StackQuest.html
vite.config.mjs             base './', dev/preview /api/intel live-feed middleware
tests/course.test.mjs       only test file: 6 tests, course+engine+feed parser
.github/workflows/pages.yml Pages deploy on push/dispatch/cron (section 8)
public/feed.json            checked-in feed fallback (101 articles at audit)
public/mark.svg             favicon (inlined as data URI in portable build)
```

Data flow, in one pass:

1. `src/engine.ts:2-4` imports the three lesson arrays; `engine.ts:13` builds
   `course` sorted by rank, then track order; `engine.ts:14` builds `lookup` by id.
   Every surface imports `course`/`lookup`/`getTrack` from engine. **Engine is the
   only aggregation point for lessons.** Notes are aggregated separately, twice:
   `src/learn.tsx:12-15` and `tests/course.test.mjs:4-8`.
2. `src/main.tsx:68-115` (`App`) owns the single `User` object, the feed, the route,
   and provides `{user,set,today,start,daily,feed,feedState,reload}` via context
   (`src/state.ts:7-18`). `set()` is the only write path: it swaps state and writes
   `localStorage['stackquest.v1']` (`main.tsx:96`). Cross-tab sync via `storage`
   event (`main.tsx:90`).
3. Quiz sessions live inside `User.session`; `engine.begin/answer` are pure
   functions returning a new `User`; surfaces call `set(answer(user, choice, today))`
   (`practice.tsx:99`). Rewards are detected by diffing session state in
   `effects.tsx:189-209` (`QuestFeedback`), which fires `sq-reward` window events
   consumed by the pixel canvas (`effects.tsx:162-171,177`) and plays sfx cues.
4. Feed: `main.tsx:75-86` fetches `./api/intel` in dev, `./feed.json` hosted,
   nothing on `file:`; validates every article URL is https; caches to
   `localStorage['sq-feed']`; hourly refetch. Initial feed comes from the embedded
   `#fallback` JSON (portable) or `sq-feed` (`main.tsx:64-67`).

There is no code splitting, no lazy loading, no service worker. Everything,
including all 60 lessons and all artwork URLs, is in the initial bundle graph.
That is a hard constraint of the portable build (section 8), not an accident.

## 2. Routing

Hash routing only; `location.hash.slice(1)` split on `/` into `[page, ...args]`
(`main.tsx:69,73`); `hashchange` listener re-routes, closes search/replace dialog,
refreshes the date (`main.tsx:88`). Navigation is plain `<a href="#...">` plus
`go()` (`nav.ts:1`). No route guards, no 404 page: **any unknown page falls through
to the city** (`main.tsx:110`), including an unknown lesson id.

| Hash | Surface | Args / fallback behavior |
|---|---|---|
| `` (empty), `#home`, `#home/<track>` | `City` (`city.tsx:68`) | arg validated against `tracks`; invalid/absent -> next-lesson's track, else `silicon` (`city.tsx:95`). Any other unknown page also lands here, with `args[0]` as the would-be track. |
| `#learn`, `#learn/<track>`, `#learn/<track>/<rank>`, `#learn/<track>/<rank>/<kind>` | `Library` (`learn.tsx:60`) | track `all`/invalid -> all; rank `all`/1-5 (validated via `tiers`, `learn.tsx:65`); kind `all`/`saved`/`terms`, else `all` (`learn.tsx:66`). Filter changes rewrite the hash (`learn.tsx:68`). |
| `#lesson/<id>` | `Reader` (`learn.tsx:123`) | id must exist in `lookup` (`Object.hasOwn`, `main.tsx:110`), else city. Keyed by id so reader state resets per lesson. |
| `#practice` | `Practice` (`practice.tsx:13`) | builder state is component-local, resets on remount. |
| `#quiz` | `Quiz` (`practice.tsx:80`) | no session -> renders `Practice`; finished session -> `Result`. Session itself is in saved progress, so `#quiz` is resumable across reloads. |
| `#labs`, `#labs/<tab>` | `Labs` (`labs.tsx:140`) | tab `stack`/`memory`/`wafer`; anything else -> `stack` (`labs.tsx:142`). |
| `#intel` | `Intel` (`intel.tsx:93`) | filters are tab-session workspace state, not in URL. |
| `#profile` | `Profile` (`main.tsx:35`) | stats, collection, activity, export/import. |
| `#ranks` | `Ranks` (`dashboard.tsx:10`) | rank rows link to `#learn/all/<rank>`. |

Header nav (`main.tsx:23,28`): home/learn/practice/labs/intel. Active-tab mapping
folds `lesson`->learn and `quiz`->practice (`main.tsx:106`); profile/ranks show no
active tab. Document title set per route (`main.tsx:95`). Scroll: reset to top on
page change except learn->learn and home->home (`main.tsx:95`); district/library
scroll position is restored via `history.state.returnY` when returning from a
lesson/lab link (`journey.ts:14-26`, used by learn/intel/labs). `main` is keyed by
page (`main.tsx:107`), so same-page arg changes (district, library filter, lab tab)
do **not** remount the surface; different pages do. Cmd/Ctrl-K toggles search
anywhere (`main.tsx:89`).

Deep links that exist outside the app and must keep working: README/GUIDE links to
`#learn`, `#labs`, `#home`; `intel.tsx:12` hardcodes the live Pages URL
`https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#intel` for the offline copy.

## 3. State, progress format, engine rules

### 3.1 The User object (the save file)

`src/engine.ts:26-34`, persisted as JSON under `stackquest.v1` (`state.ts:5`),
exported/imported verbatim as a `.json` file (`main.tsx:39-50`, 4 MB import cap).
XP and rank are **derived, never stored** (`engine.ts:50-51`), so changing the XP
formula retroactively re-ranks every existing player.

```ts
interface User {
  passed: string[]                                  // lesson ids, first-pass set
  saved: string[]                                   // bookmarked lesson ids
  reading: string                                   // lesson id in progress, or ''
  review: Record<string, {due: string, level: number}>  // key: '<lessonId>~<qIndex>'
  activity: Record<string, number>                  // 'YYYY-MM-DD' (local) -> answers
  dailies: Record<string, number>                   // 'YYYY-MM-DD' -> correct count 0..5
  session?: Session
}
interface Session {           // engine.ts:17-25
  mode: 'lesson'|'drill'|'review'|'daily'
  ids: string[]               // question ids '<lessonId>~<qIndex>'
  order: number[][]           // per-question permutation of [1,2,3] (display order)
  answers: number[]           // chosen slot indices, 1 = correct
  index: number               // current question; answers.length is index or index+1
  day: string                 // local date the session started
  reward?: number             // XP granted on completion; presence = finished
}
```

Load path (`main.tsx:53-57`): parse + `recover()` validate; on any failure the raw
string is stashed under `sq-unreadable-<timestamp>`, a rescue banner offers the
original download, and the app starts blank. **Validation is all-or-nothing**:
one unknown lesson/question id anywhere makes the entire save "unreadable"
(`engine.ts:102-123`). That single fact drives most of the never-break list.

`recover()` exact rules (`engine.ts:102-123`): `passed`/`saved` arrays of unique,
currently-existing lesson ids; `reading` empty or existing; every `review` key an
existing question id, `level` integer 0..6, `due` a real `YYYY-MM-DD` date; every
`dailies` value integer **0..5**; `activity` values 0..1,000,000; session mode in
the four modes, ids non-empty existing questions, `index` within ids,
`answers.length` is `index` or `index+1`, answers in {1,2,3}, each `order` a
permutation of `123`, `reward` absent or integer **0..50**. Extra unknown fields
are tolerated (returned as-is); missing fields throw (e.g. `Object.entries` of
undefined). There is no schema version field; the `v1` is only in the key name.

### 3.2 Scoring and scheduling rules (all in engine.ts)

- Question identity: `'<lessonId>~<quizIndex>'` (`engine.ts:56-61`). Quiz order in
  the data file is therefore part of the save format.
- Correct answer is always tuple slot 1 in data; `begin()` shuffles display order
  as a permutation of `[1,2,3]` (`engine.ts:77-80`); `score` counts answers `===1`
  (`engine.ts:81`). Answering is idempotent: `answer()` no-ops unless
  `index === answers.length`, session unfinished, choice in {1,2,3}
  (`engine.ts:82-85`). The UI advances `index` separately (`practice.tsx:88-92`).
- Lesson pass: mode `lesson`, score >= 2 of 3, on the final answer; adds id to
  `passed` once, clears `reading` if it pointed there (`engine.ts:93-97`).
  **50 XP per passed lesson, first pass only** — XP is `passed.length * 50`
  (`engine.ts:50`), so retakes can never double-pay.
- Daily: 5 questions, one from each of 5 distinct tracks drawn from the 6,
  restricted to lessons at the player's current rank, seeded deterministically by
  date (LCG, `engine.ts:69-76`) — same date+rank, same draw, every device.
  10 XP per correct, recorded once per local day on first completion
  (`engine.ts:92`); replays pay 0. `main.tsx:101-104` resumes today's daily
  session or refuses to start a second scored one.
- Drill/review pay 0 XP. Every answer (any mode, including retakes) increments
  `activity[today]` (streak) and reschedules that question (`engine.ts:87-90`):
  correct -> level+1 capped at 6, due in `[0,1,3,7,14,30,90][level]` days;
  wrong -> level 0, due today. `dueIds` sorts by due date then level
  (`engine.ts:62-63`); review rounds take the first 15 (`practice.tsx:64`).
- Rank: `min(5, 1 + floor(xp/600))` (`engine.ts:51`). 600 XP = exactly the 12
  lessons of one rank tier x 50, so in the current shape passing every lesson of
  your rank tier (in course order) promotes you exactly at the tier boundary.
  Daily XP can promote you early; lessons are never rank-locked.
- `nextLesson` = first unpassed lesson in course order, preferring `reading`
  (`engine.ts:52-55`). Course order is rank-major, then track order
  (`engine.ts:13`), so the "recommended path" interleaves districts.
- Starting a quiz while another unfinished session has answers prompts
  replace/resume (`main.tsx:97-100`); answered questions stay in review history.
- Dates are local-calendar `YYYY-MM-DD` (`engine.ts:36-43`); streak counts back
  from today or yesterday (`engine.ts:44-49`).

### 3.3 Every other persisted key

| Key | Where | Format / semantics |
|---|---|---|
| `stackquest.v1` | `state.ts:5`, `main.tsx:55,83,96` | User JSON, section 3.1. |
| `sq-feed` | `main.tsx:66,83` | cached Feed JSON `{updated, articles[]}`. |
| `sq-unreadable-<ts>` | `main.tsx:56` | raw backup of a save that failed `recover()`. |
| `sq-sky` | `city.tsx:71,88` | `'sunset'` or `'midnight'`; anything else/absent = midnight. |
| `sq-sound` | `sfx.ts:12,16` | `'1'`/`'0'`, default off. |
| `sq-still` | `effects.tsx:13-16,21,47` | `'1'` = pixel motion off (inverted); default on, but OS reduced-motion wins (`effects.tsx:20,35`). |
| `sq-clean-display` | `effects.tsx:23,49` | `'1'` = CRT scanlines off (inverted); default on. |
| `sq-deck-volume` / `sq-deck-mute` / `sq-deck-shuffle` | `deck.tsx:11-20,101,108,171,295` | numeric strings, read clamped to 0..1; defaults .52 / 0 / 1. |
| IndexedDB `sq-deck` v1, store `songs` keyPath `id` | `library.ts:9-16` | `{id: sha256 hex, title, artist, blob}`; import cap 384 MB / 400 songs (`library.ts:5,42,51`). Not in progress export. |
| `history.state.returnY` | `journey.ts:16-21` | scroll restore, per history entry. |
| `#fallback` script JSON | `scripts/portable.mjs:22`, read `main.tsx:66` | embedded feed in offline build. |
| `#local-soundtrack` script JSON | `tracks.js:20-22` | private-edition embedded playlist; absent in public builds. |

Tab-session-only state (`journey.ts:6-10`, in-memory Map, dies on reload):
`library.query`, `reader.<lessonId>` (plain-English toggle), `intel.topic`,
`intel.station`, `intel.query`, `intel.visible`, `lab.step`, `lab.params`,
`lab.bits`, `lab.capacity`, `lab.area`, `lab.density` (incl. the wafer sample, so
returning to the lab shows the same wafer). Renaming these is safe; they are not
a compatibility surface. Everything else (zoom, sky preview, deck queue, practice
builder choices) is component state.

## 4. Lesson schema, counts, ID/rank conventions

Schema (`src/types.ts:1-15`): `Track` is a closed union of six string literals.
`Lesson = {id, track, rank, title, summary, sections: Pair[], terms: Pair[],
sources: Pair[], quiz: Question[]}` where `Pair = [string,string]` and
`Question = [prompt, correct, wrongB, wrongC, explanation]` (labeled tuple,
`types.ts:3`). `Article = {title,url,date,source,track}` reuses the same `Track`
union for news classification (`types.ts:15`).

Content files are paired by theme, **not** one file per track:

| File | Export | Tracks inside | Lessons |
|---|---|---|---|
| `src/data/silicon.ts` (472 lines) | `silicon` | silicon x10, business x10 | 20 |
| `src/data/ai.ts` (540) | `ai` | models x10, systems x10 | 20 |
| `src/data/hardware.ts` (499) | `hardware` | compute x10, infra x10 | 20 |
| `src/data/siliconNotes.ts` (122) | `siliconNotes` | notes for the silicon.ts 20 | 20 |
| `src/data/aiNotes.ts` (122) | `aiNotes` | notes for the ai.ts 20 | 20 |
| `src/data/hardwareNotes.ts` (122) | `hardwareNotes` | notes for the hardware.ts 20 | 20 |

Current counts, verified by importing the engine: **60 lessons, exactly 10 per
track, exactly 2 per track per rank, ranks 1..5, 12 lessons per rank tier.**
Every lesson: 3 sections, 3 quiz questions, 3-4 terms, 1-3 sources (all https).
180 quiz prompts, all unique. Notes: one 4-tuple per lesson id —
`[intuition, whyItMatters, misconception, relatedLessonId]` — first three each
>80 chars, related lesson always in a *different* track (test-enforced,
`tests/course.test.mjs:30-32`; rendered as "Across the stack", `learn.tsx:129,168-169`,
and the first three replace the sections in "In plain English" mode,
`learn.tsx:130,154-160`). Notes are also full-text searchable (`learn.tsx:17`).

IDs: kebab-case slugs, unique, stable forever (they are save-file keys and URLs).
Within a track, file order = rank order = route order: `getTrack` preserves course
order, which for one track is rank then file order (sort is stable). Reader
prev/next, route stops, collection order, sprite index, and "Lesson NN" numbering
all derive from that position (`learn.tsx:131-146`, `shared.tsx:37-40`). Inserting
a lesson mid-track renumbers everything after it and shifts sprite cells (below).

Track order is defined once in `engine.ts:6` —
`['silicon','models','compute','infra','systems','business']` — and is load-bearing
far beyond display: course sort tiebreak (`engine.ts:13`), district numbering
(`city.tsx:197`, `terminal.tsx:138`), sprite-sheet row (`shared.tsx:39`), library
rail order and its gradient (`learn.tsx:83`, `night.css:77-78`), collection shelves
(`dashboard.tsx:54`), practice tiles (`practice.tsx:40`), intel filter
(`intel.tsx:108`), daily draw pool order pre-shuffle (`engine.ts:72`).
Note `types.ts:1` lists the union in a different order; only `engine.tracks` matters.

Rank conventions: `rankNames` (`engine.ts:11`) Silicon Rookie / Circuit Scout /
Chip Architect / Stack Master / Compute Legend; `tiers` (`engine.ts:12`)
Foundations / Mechanisms / Engineering / Optimization / Expert analysis. Rank is
both a lesson difficulty label and the player level; daily draws and practice
defaults key off player rank. Badge art is `rank1..rank5.webp`, addressed by
string concatenation in five places (`city.tsx:47`, `dashboard.tsx:16`,
`learn.tsx:98,165`, `practice.tsx:49`, `shared.tsx:31`).

## 5. Surfaces, component by component

**City / home** (`city.tsx`, `city.css`, `terminal.tsx`, `weather.tsx`,
`weather.css`). Full-bleed panorama: `Weather` canvas plate (sunset `city.webp` or
midnight `moon.webp`, both 1672x941) with parallax layers, rain at night, traffic
light packets on five hardcoded road polylines in native plate pixels
(`weather.tsx:8-25`), steam vents, twinkling lights, hovercars. Six district pins
(`Site`, `city.tsx:55-67`) at `districts` coordinates with sign, icon, 10 progress
ticks, `n/10` count; hover/focus/tap shows `Telemetry` card (`terminal.tsx:111-145`);
`Grid` draws power lines from the active district along 9 hardcoded routes
(`terminal.tsx:98-110`); `Radar` minimap with camera box, drag-to-travel,
snap-to-nearest-district (`terminal.tsx:55-97`, outline path hardcoded at :93).
Pan by drag, zoom 1..1.9 in .45 steps, arrow-key district travel via a hardcoded
neighbor table (`city.tsx:14-17,141-150`), cycle prev/next modulo 6
(`city.tsx:141`), sky toggle persisted (`city.tsx:87-90`), rank + daily HUDs with
live countdowns (`city.tsx:41-54`), resume/review pill (`city.tsx:189`), mission
dock below the panorama naming the district and next unpassed lesson in it
(`city.tsx:191-206`), intel `Ticker` with drawer (`terminal.tsx:17-51`).
Selecting a district is a route change (`#home/<track>`); mission panel lags 145 ms
behind a fly-to camera animation when motion is on (`city.tsx:98-113`).

**Dashboard pieces** (`dashboard.tsx`). There is no separate dashboard page;
`Dashboard` is an alias for `City` (`dashboard.tsx:8`). The file holds `Ranks`
(ladder, `/12 passed` per tier hardcoded at :17, 600 XP steps at :16), `Daily`
card (also used in Practice), `Stats` (4 stat panels), `Collection` (per-track
shelves of lesson sprites, `repeat(10,1fr)` grid in `night.css:206`),
`ProfileActivity` (28-day heatmap), `ProfileLink` (avatar). Profile page assembly
and export/import live in `main.tsx:35-52`.

**Learn** (`learn.tsx`). `SearchBox`: Cmd-K dialog, AND-of-words full-text over
title/summary/track/terms/sections/notes, title matches first, arrow-key nav
(`learn.tsx:16-43`). `Library`: "district line" rail of 6 track passes
(`repeat(6,1fr)`, `night.css:77`), sticky rank-route sidebar with per-rank
progress ticks, tabs Lessons/Saved/Glossary, search, lesson tickets with sprite,
stub (Passed/Resume/50 XP) and bookmark (`learn.tsx:45-122`). Copy hardcodes
"all 60 lessons" (`learn.tsx:77`). `Reader`: hero with track art, route stops for
the track's 10 lessons, prev/next, Lesson / In-plain-English toggle, quiz CTA
(pass 2 of 3, 50 XP), sources, terms sidebar, cross-track link + lab link chosen
by a hardcoded track->lab map (silicon->wafer, compute/models->memory, else stack,
`learn.tsx:134`). Opening an unpassed lesson sets `user.reading` (`learn.tsx:128`).

**Practice** (`practice.tsx`, `arena.css`). Builder: track tiles (art + name,
3-col grid `arena.css:63`), rank selector (All + 5 tiers), count 3/5/10/20 with
pool-size clamping, start drill (`practice.tsx:13-68`); aside with `Daily` and
spaced-review card (review up to 15); weak-lesson list from due questions.
`Quiz`: flight-path progress, A/B/C answers in session order, immediate
correct/wrong + explanation, next button (`practice.tsx:80-103`). `Result`:
pass/promotion states, next-lesson-in-track routing, missed-question review
(`practice.tsx:104-123`). Promotion math duplicates the 600 literal
(`practice.tsx:109`, also `effects.tsx:203`, `city.tsx:48-49`, `dashboard.tsx:16`).

**Labs** (`labs.tsx`, `labs.css`). Three benches behind `#labs/<tab>`:
trace-a-prompt (6 hardcoded stages, each linked to a lesson id,
`labs.tsx:8-15,41-66`), model memory (`estimateMemory`, `engine.ts:124-127`;
presets/sliders/rack viz), wafer yield (`estimateYield`, `engine.ts:128-139`;
Poisson model, resample button). Bench state is workspace state; benches carry
hardcoded `data-track` for accent color (`labs.tsx:57,87,115`). Related-lesson
rows hardcode ids `kv-cache`, `hbm-bandwidth`, `defect-density`,
`chiplet-break-even`, `sand-to-silicon` (`labs.tsx:64,105,138`) — renaming any of
those lessons breaks labs silently (lookup of undefined).

**Intel** (`intel.tsx`, `radio.css`). Publisher "receiver" dial (channels derived
from feed sources, drag/keyboard tuning), topic filter from `tracks`, headline
search, paged list (15 at a time), per-article track icon/color, and a
keyword->lesson "Explore" link from 21 hardcoded regex rules (`intel.tsx:14-36`).
Offline copy links out to the live site (`intel.tsx:11-12,80,104`). Feed data and
refresh are owned by `main.tsx` + `scripts/feeds.mjs` (8 publishers, keyword
classifier into the six tracks, 15 per source max, https-only, entity-declaration
rejection: `feeds.mjs:2-35`).

**Deck** (`deck.tsx`, `deck.css`, `library.ts`, `tracks.js`, `sfx.ts`). Header
music player, mounted once in the header so playback survives routing
(`main.tsx:30`). Built-in two original MP3s with mutual fallback, or imported
library from IndexedDB, or private-edition embedded list, or `src/music/` glob in
local builds (`tracks.js:6-22`; `src/music/` is gitignored and **would be bundled
if present** — keep such builds private). Shuffle default on, queue, seek, volume,
mute, SFX toggle, playlist, import/clear with confirm. WebAudio analyser measures
12 bands; bass drives `--bass` on the selected district pin — the one existing
music->city coupling (`deck.tsx:39-93`, comment at :39). SFX are synthesized cues
(hover/press/open/good/retry/xp/rank, `sfx.ts:22-25`), global press/hover wiring
with `.district` hover special-cased (`sfx.ts:54-66`).

**Effects** (`effects.tsx`, `effects.css`). `EffectsMenu`: motion / arcade sounds /
CRT toggles; sets `html.motion`/`html.still`/`html.crt` classes that gate nearly
all animation CSS and both canvas systems; OS reduced-motion overrides the toggle
(`effects.tsx:11,20,35-41`). Pixel cursor canvas: trail, hover tilt via
`--mx/--my/--rx/--ry/--light` custom properties on a hardcoded selector list of
"cards" (`effects.tsx:111`), click bursts colored by `data-track`
(`effects.tsx:150-161`), reward bursts on `sq-reward` (`effects.tsx:162-171`).
`QuestFeedback` diffs session state to fire answer/pass/promotion feedback
(`effects.tsx:189-209`). `Landscape` (:210-216) and `shared.Bar` are dead exports;
`style.css` still carries a dead hero/track-card/dashboard layer (`.hero`,
`.track-grid`, `.track-card`, `.preview-news`, `.rank-info`, `.dashboard`,
`.stage-image`, `.filters` — no JSX uses them).

**Shared** (`shared.tsx`). Native `<dialog>` wrapper with backdrop-click close and
search autofocus; `LessonRow`; `LessonSprite` (sprite-sheet cell math, section 7);
`Title` scene banner — title string maps to one of four location plates
(station/arcade/robotics/rooftop) via a hardcoded table (`shared.tsx:44-64`), so a
new page title silently gets the station plate; `Save` bookmark; `Source`;
`Empty`; `Back`.

## 6. Design tokens and CSS conventions

Eleven global stylesheets, no modules, no preprocessor, no utility framework.
Class names are global; specificity wars are settled by import order and by
scoping prefixes (`.city …`, `.arena …`, `.lab-bay …`, `.radio …`, `.reader …`).

**Cascade order is the import graph order, and it is not the obvious one.**
`main.tsx` imports deck, dashboard(->city->weather), learn(->journey), practice,
labs, intel, then `style.css`, `night.css`, `terminal.css`, then effects
(`main.tsx:4-20`). So component CSS loads *before* the base sheet, and
`night.css`/`terminal.css`/`effects.css` override `style.css`. Practical
consequences: `city.css:1` redefines `--bg/--panel/--line/--mint` but `style.css:4`
comes later at equal specificity and wins globally; the city gets its darker
palette from `body:has(.city)` and explicit colors instead (`city.css:3-5`).
Anyone adding a stylesheet must place its import deliberately; appending a new
import at the end of `main.tsx` makes it win over everything.

| File | Lines | Owns |
|---|---|---|
| `style.css` | 377 | fonts, base tokens, header/nav, buttons, panels, rows, reader prose, quiz answers, dialog, stats, dead hero layer, lab base styles, breakpoints 1199/999/889/759/599/390 |
| `night.css` | 221 | sunset gradient + scene banners, library rail/tickets/sprites/shelves, profile; `--sunset`, `--faint` override |
| `city.css` | 321 | panorama, pins/signs, HUDs, mission dock, zoom/radar placement, `--nav-h`; aspect-ratio + height breakpoints |
| `terminal.css` | 200 | city instruments: ticker/wire, telemetry, radar, power grid, sky toggle, `--glass/--edge` |
| `weather.css` | 32 | plate layers, hovercars, sun haze |
| `journey.css` | 37 | reader quiz-notes, search index, ticket/legend tweaks |
| `arena.css` | 332 | practice builder tiles/ranks/count, quiz flight path, result |
| `labs.css` | 157 | bench instrument grid, sliders, rack, wafer, `--glass/--phosphor/--pulse/--lilac/--grid` scoped to `.lab-bay` |
| `radio.css` | 103 | intel receiver/dial/stories |
| `deck.css` | 221 | Neon Deck panel, `--dial*` scoped to `.neon-deck` |
| `effects.css` | 76 | `#sparks` canvas, fx menu, pointed/tilt states, reward keyframes |

Tokens: base palette on `:root` (`style.css:4`): `--bg #090d13`, `--panel #10161f`,
`--line #242c37`, `--faint #8793a7`, `--muted #a5b0c1`, `--white #f3f6fb`,
`--mint #c6a2ff` (actually lilac; the name is historical), `--amber #ffbc59`;
`--sunset` gradient (`night.css:2`); track colors live in TS, not CSS
(`assets.ts:6`), and are injected as inline custom properties (`--line-color`,
`--tint`, `--band`, `--light`, `--accent`). District light colors in
`terminal.tsx:9-16` are *near*-duplicates of track colors with different values
(e.g. models `#be94ff` vs `#d8a6ff`) — two sources of truth to keep in sync.
Fonts: Inter variable (body), Space Grotesk variable (headings/logo, family name
`Space`), IBM Plex Mono 500 (labels/numbers, family name `Plex`), self-hosted via
Fontsource files referenced directly (`style.css:1-3`). Type scale is mostly
literal px; `h1 clamp(32px,3vw,43px)`, prose 17px/1.78 (`style.css:15-19,157`).

Conventions: dense one-rule-per-line CSS in the older sheets (style/night/city/
terminal/weather/journey/effects), expanded formatting in deck/arena/labs/radio.
Motion is opt-in via `html.motion` (`.motion .thing {animation…}`) with
`prefers-reduced-motion` kill-switches (`style.css:337`, per-file media queries);
`html.crt` adds scanlines. `data-track` attributes double as theming hooks
(`arena.css:90`, `night.css:117`, effects color lookup). Breakpoints in use:
1240/1199/1179/1050/1049/999/960/956/900/899/890/850/849/759/649/600/599/580/490/
480/420/390/385/375/369/359/353, plus height and aspect-ratio queries for the
city. There is no shared breakpoint scale; each surface tuned its own.

## 7. Asset inventory

`src/assets.ts:3-4`: eager `import.meta.glob('./art/*.webp', minus horizon)` ->
`art(name)` returns the URL for `src/art/<name>.webp`, `undefined` if missing
(no type safety; a typo is a broken image at runtime, not a build error).
Because the glob is eager, **every webp except `horizon.webp` is in the bundle**,
including unused `chest.webp`. In the portable build all of them are base64-inlined.

| Asset | Size / dims | Used as |
|---|---|---|
| `city.webp` | 785 KB, 1672x941 | sunset panorama plate; `--city-art` (`main.tsx:22`) for arena/city CSS |
| `moon.webp` | 513 KB, 1672x941 | midnight plate, same geometry (weather paths assume both) |
| `lessons.webp` | 302 KB, 1360x816 | lesson sprite sheet: 10 cols x 6 rows of 136px cells; `--lesson-art` (`main.tsx:21`) |
| `horizon.webp` | 360 KB, 2172x724 | **excluded from glob, unused** (retained original, ARTWORK.md) |
| `silicon/models/compute/infra/systems/business.webp` | 57-99 KB, 623x414 each | track art, addressed as `art(track)` (`learn.tsx:139`, `practice.tsx:42`) — filename must equal track id |
| `station/arcade/robotics/rooftop.webp` | 68-106 KB, 1774x211 | page scene banners via `Title` table (`shared.tsx:45-53`) |
| `rank1..rank5.webp` | 29-49 KB, ~300x232-303 RGBA | rank badges, `art('rank'+n)` |
| `runner.webp` | 71 KB, 370x372 RGBA | player avatar + mission dock |
| `scout.webp` | 27 KB, 215x226 RGBA | guide drone, empty states, quiz pilot |
| `crate.webp` | 28 KB, 245x203 RGBA | daily challenge reward |
| `cruiser.webp` | 15 KB, 245x95 RGBA | hovercars in weather layer |
| `chest.webp` | 38 KB, 300x275 RGBA | **bundled but unused** (only a `@keyframes chest` name remains) |
| `afterhours.mp3`, `switchyard.mp3` | 708 KB, 586 KB | built-in soundtrack (`tracks.js:4-9`), inlined in portable |
| `public/mark.svg` | 250 B | favicon; data-URI in portable |
| `public/feed.json` | 28 KB | 101 articles, 8 sources, tracks: models 32, silicon 20, systems 19, compute 17, business 8, infra 5 |

Sprite contract: `LessonSprite` computes
`backgroundPosition: (indexInTrack * 100/9)% (trackIndex * 20)%` with
`background-size: 1000% 600%` (`shared.tsx:39`, `night.css:115`). That is exactly
10 columns (lessons per track) by 6 rows (tracks, in `engine.tracks` order).
An 11th lesson in a track, a 7th track, reordering tracks, or inserting a lesson
mid-track all silently show wrong/blank icons until the sheet is regenerated and
both formulas updated. `ARTWORK.md` documents generation prompts per asset group
and is the place to extend when new art is made.

Track identity is defined in four places that must agree: name
(`engine.ts:7-10`), color (`assets.ts:6`), icon (`assets.ts:5`, lucide component),
district (`terminal.tsx:9-16`: x/y %, district name, light color), plus art file
named `<track>.webp`. Current six:

| Track id | Name | District | Color / light | Icon |
|---|---|---|---|---|
| silicon | Semiconductors | Foundry Bay (21.4, 60) | `#ff998c` / `#ff998c` | Cpu |
| models | AI Foundations | The Cortex (43, 30) | `#be94ff` / `#d8a6ff` | BrainCircuit |
| compute | Chip Architecture | Logic Spire (18.8, 21.4) | `#73b4ff` / `#6ecaff` | CircuitBoard |
| infra | AI Infrastructure | Server Port (56.6, 59.2) | `#ffab65` / `#ffb95e` | Server |
| systems | Applied AI | Bot Bazaar (86.2, 56.2) | `#ff80da` / `#ff80da` | Bot |
| business | Industry & Markets | Exchange Tower (81, 21.3) | `#f3d466` / `#ffe078` | ChartNoAxesCombined |

Coordinates are percentages of the panorama plate and were placed on painted
landmarks in both city plates; a new district needs a landmark that exists in
*both* `city.webp` and `moon.webp`, or new plates.

## 8. Build, deploy, tests

`package.json`: React 19.3, Vite 8.4, TypeScript 7, lucide-react, fflate,
fast-xml-parser, Fontsource. Scripts: `dev`/`preview` on 127.0.0.1,
`check` = `tsc --noEmit && node --experimental-strip-types --test tests/*.test.mjs`,
`build` = `tsc --noEmit && vite build && node scripts/portable.mjs`,
`refresh` = feed rewrite. `tsconfig.json`: strict, `noUnusedLocals`,
`erasableSyntaxOnly`, `allowImportingTsExtensions` (engine imports data with
`.ts` extensions so node --test can strip types and import it directly —
`engine.ts:2-4`; keep that style for anything tests import).

Vite (`vite.config.mjs`): `base: './'` (works under the Pages project subpath and
from `file:`), `assetsInlineLimit: 0` + `modulePreload: false` for the hosted
build (hashed cacheable asset files), plus a dev/preview middleware serving
`/api/intel` with 6-hour refresh throttling against `public/feed.json`.

Portable build (`scripts/portable.mjs`): runs a **second** Vite build in memory
with `assetsInlineLimit: () => true` (inline everything), then asserts the output
is exactly 3 files (index.html + 1 JS + 1 CSS) or throws
(`portable.mjs:17`); regex-extracts the entry script/style tags (:12-13), inlines
them, swaps favicon to a data URI, embeds `public/feed.json` as `#fallback`
(:18-22), writes `StackQuest.html` at repo root and copies to `dist/`.
Consequences: **no code splitting, no dynamic import chunks, no workers, no
external assets, no new entry points** without rewriting this script; every added
asset/font/lesson inflates the single file by ~4/3 its size (base64). Current
inlined payload is roughly 3.1 MB of webp + 1.3 MB of MP3 + fonts + JS before
base64. `StackQuest.html` and `dist/` are gitignored.

Pages (`.github/workflows/pages.yml`): on push to `main`, manual dispatch, and
cron `17 1,7,13,19 * * *` UTC. Build job: checkout (no persisted credentials),
Node 24, `npm ci`, `npm run check`, `npm run refresh` (live RSS; mutates
`public/feed.json` in CI only), `npm run build`, upload `dist`. Deploy job:
`deploy-pages`. Concurrency group `stackquest-pages`, never cancels in progress.
If every feed source fails, refresh exits nonzero, the job fails, and Pages keeps
serving the previous deploy (`feeds.mjs:50`). Note the ordering: **check runs
before refresh**, so a feed-only breakage cannot fail the course tests, and a
course breakage blocks feed updates too.

Tests (`tests/course.test.mjs`, the only test file; 6 tests, all passing).
Exact assertions an expansion must satisfy or deliberately update:

1. `lookup` has exactly **60** lessons; notes count equals course length (:21-22).
2. Every track has exactly **2 lessons at each rank 1..5** (:23).
3. Every lesson: quiz length **3**, sections length **3**, terms >= 2, sources
   >= 1, each question a 5-tuple with 3 distinct non-empty options, every source
   URL https (:25-29).
4. Every lesson has notes: first three entries > 80 chars, related id exists and
   is in a **different track** (:30-32).
5. Exactly **180 unique quiz prompts** (:34).
6. Passing all lessons in course order: `nextLesson` walks the course in order,
   **`rankOf` equals the lesson's rank at every step** (:39-40 — this is the
   12-per-tier x 50 = 600 identity), XP is `50*(i+1)` even after a retake
   (:41-44), ends rank 5 with no next lesson and 60 due reviews (:46-47).
7. SRS intervals: wrong = due today, then 1 day, then 3 more days; streak
   behavior (:49-60). Also `run()` asserts answer idempotence and that
   `recover(JSON round-trip)` accepts every intermediate state (:14,16).
8. Daily: deterministic per date+rank, differs next day, **5 distinct tracks** at
   every rank 1..5, scores once (second perfect run still 40 XP total for a
   4-correct first run), `recover` rejects unknown saved id (:61-71).
9. Lab math bounds for `estimateYield`/`estimateMemory` (:72-80).
10. Feed parser: keyword reclassification (memory/power -> infra), entity
    decoding, non-https dropped, `<!ENTITY` throws (:81-88).

There are no UI/component/browser tests, no lint, no formatter config. `tsc`
strict + `noUnusedLocals` is the only static gate besides the course tests.

## 9. Never-break list

Breaking any of these silently corrupts or orphans existing players' progress,
the offline file, or the deploy. Treat as frozen unless a migration is designed
and tested against a real exported save.

**Save format**
1. Key `stackquest.v1`; User/Session field names and types (section 3.1).
   Additions must be optional fields that old saves lack and `recover()` accepts;
   never rename/repurpose a field. There is no version field to hide behind.
2. Lesson ids: never rename, remove, or reuse. `passed`/`saved`/`reading`/
   `review`/`session` all reference them; one dangling id fails `recover()` and
   the whole save is set aside as unreadable (`engine.ts:110-112`, `main.tsx:56`).
3. Quiz question order within a lesson and the correct-answer slot convention
   (slot 1): question identity is `<id>~<index>`; reordering re-points every
   player's review schedule at different questions. Editing prompt/option text
   in place is safe; moving questions is not.
4. `recover()` caps: daily score <= 5, session reward <= 50, review level <= 6,
   answers/order over exactly {1,2,3}. If gameplay ever exceeds a cap, raise the
   cap in the same change or new saves will fail validation on next load.
5. Derived XP/rank: `passed*50 + daily*10`, rank every 600, cap 5
   (`engine.ts:50-51`). Changing any constant re-ranks everyone retroactively
   and changes which rank the daily draws from. Also duplicated as literals in
   `city.tsx:48-49,52`, `dashboard.tsx:14,16-17,37-38`, `learn.tsx:55,161,166`,
   `practice.tsx:109`, `effects.tsx:203` — update all or none.
6. Session invariants: `answers.length` is `index` or `index+1`; `reward`
   present means finished; daily scored once per local date; lesson pass at
   >=2/3. In-flight sessions in existing saves must remain resumable.
7. Preference keys and their inverted semantics (`sq-still`, `sq-clean-display`
   mean "off when 1"), `sq-sky` values, `sq-deck-*` numeric strings, IndexedDB
   `sq-deck` v1 `songs` store shape. Renaming any of these resets user prefs or
   orphans imported music.
8. Export/import: exported file is the raw User JSON; import runs `recover()`.
   Old exports must keep importing.

**Routing / URLs**
9. Hash routes in section 2, including fallthrough-to-city for unknown pages and
   `#lesson/<id>` deep links. README/GUIDE/intel hardcode some of them.

**Quiz/daily semantics**
10. Daily draw determinism (same date+rank -> same 5 questions) and 5-distinct-
    tracks shape; players compare dailies. Changing the seed, pool, or track set
    changes today's draw for everyone mid-day. (Adding a track changes the
    shuffle pool — see section 11; ship it at a date boundary and accept the
    one-time draw change, or version the seed by date.)
11. Every track must have at least one lesson at every rank 1..5, or
    `dailyIds` picks from an empty pool and produces an `undefined` question id
    (`engine.ts:72-75`).

**Portable build**
12. Single JS chunk + single CSS + index.html (`portable.mjs:17` assertion);
    `base: './'`; `file:` protocol path must not fetch (`main.tsx:76`);
    `#fallback` embedded feed; entry-tag regexes (`portable.mjs:12-13`) assume
    Vite's current output shape. No dynamic imports/workers/external URLs for
    app assets. `src/music/` contents get bundled if present — never ship a
    build made on a machine with private music in it.
13. `art(name)` filenames: track art must be `<track>.webp`; rank art
    `rank<n>.webp`; sprite sheet geometry 10x6 (section 7) until regenerated.

**Pages / feed**
14. Workflow contract: `npm ci` -> `check` -> `refresh` -> `build` -> upload
    `dist`. `public/feed.json` must remain a valid fallback with https URLs and
    track values the UI understands — an article whose `track` is not in
    `colors`/`icons`/`names` renders broken in Intel (`intel.tsx:82-85`).
    Feed refresh failure must keep failing the job rather than deploying empty.
15. Node 24+ (`--experimental-strip-types` in check; engine/data import style
    with `.ts` extensions).

## 10. File ownership for later phases

Hot files (every phase wants them; assign one owner at a time and merge often):
`src/engine.ts`, `src/types.ts`, `src/main.tsx`, `src/assets.ts`, `src/style.css`,
`tests/course.test.mjs`. Suggested split:

| Phase | Owns | Notes |
|---|---|---|
| A. Core model | `types.ts`, `engine.ts`, `state.ts`, `nav.ts`, `tests/course.test.mjs` | Track/rank/XP/daily decisions land here first; everyone else consumes. |
| B. Content | `src/data/*`, `ARTWORK.md` | New lessons/tracks/notes; must pair every lesson with notes + sprite cell. |
| C. Living city | `city.tsx`, `terminal.tsx`, `weather.tsx`, `city.css`, `terminal.css`, `weather.css` | District registry, panorama, ambient engine (section 12). |
| D. Learn/practice surfaces | `learn.tsx`, `practice.tsx`, `dashboard.tsx`, `shared.tsx`, `night.css`, `arena.css`, `journey.ts/css` | Library/reader/quiz/profile/ranks. |
| E. Labs/intel/deck/effects | `labs.tsx`, `intel.tsx`, `deck.tsx`, `library.ts`, `tracks.js`, `effects.tsx`, `sfx.ts`, `labs.css`, `radio.css`, `deck.css`, `effects.css`, `scripts/feeds.mjs` | Feed classifier changes must match Phase A track set. |
| F. Shell/design system | `main.tsx`, `assets.ts`, `style.css`, `index.html` | Routing, header, tokens, boxed-primitive removal (section 13). |
| G. Build/docs | `package.json`, `vite.config.mjs`, `scripts/portable.mjs`, `scripts/refresh.mjs`, `.github/workflows/pages.yml`, `README.md`, `GUIDE.md`, `public/*` | Portable + Pages contract; docs counts (60 lessons, six districts, ten stops). |

Cross-phase contracts to freeze before parallel work: the `Track` set and order,
lessons-per-track/per-rank shape, XP/rank constants, daily shape, sprite-sheet
geometry, district registry location (recommend moving `districts` + neighbors +
routes out of `terminal.tsx`/`city.tsx` into one registry module owned by Phase A
or C — today track identity is split across engine/assets/terminal/city).

## 11. Adding new tracks: concrete cost and recommendations

Type-level changes are small; the literals are the work. Checklist for one new
track (assuming it also gets 10 lessons, 2 per rank):

**Compiler-enforced** (tsc fails until done): `Track` union (`types.ts:1`);
`names` Record (`engine.ts:7`); `colors` Record (`assets.ts:6`); `districts`
Record (`terminal.tsx:9`); `neighbors` Record (`city.tsx:14`); `icons` indexing
(`assets.ts:5` — inferred object type, indexing with the widened union errors).

**Not compiler-enforced** (silent breakage): `engine.tracks` order entry
(`engine.ts:6` — forget it and the track is invisible everywhere but its lessons
still sort into `course` with `indexOf = -1`, i.e. first); `<track>.webp` art;
sprite sheet row + `shared.tsx:39`/`night.css:115` formulas; city `travel`
modulo 6 (`city.tsx:141`), "six learning districts" sr-only heading
(`city.tsx:158`), per-district sign offsets `.d-<track>` (`city.css:154-156,255,285`);
radar outline path (`terminal.tsx:93`), grid routes (`terminal.tsx:98-100`);
library rail `repeat(6,1fr)` + 6-stop gradient (`night.css:77-78`); collection
shelf is data-driven but grid is `repeat(10,1fr)` (`night.css:206`); arena tiles
3-col grid (`arena.css:63`, wraps fine); reader lab mapping default
(`learn.tsx:134`); intel topic filter is data-driven (`intel.tsx:108`) but feed
classification is not — `scripts/feeds.mjs:2-19` sources/defaults/rules never
emit the new track until edited, and existing `public/feed.json` has none;
`effects.tsx:111` card selector list if new surface elements appear; docs counts
in README/GUIDE; "all 60 lessons" copy (`learn.tsx:77`), `/10` and `/12` counters
(`city.tsx:62,65`, `dashboard.tsx:17`).

**Economy decision (the real fork).** Today 12 lessons/rank x 50 XP = 600 = one
rank step, and test 6 asserts rank == lesson rank throughout a perfect run.
Adding a 7th track at 2/rank makes 14/rank (700 XP per tier): with constants
unchanged, players rank up before finishing a tier, the daily starts drawing
from the next rank early, and test 6's assertion must be rewritten. Options:

1. **Keep constants, accept drift** (recommended): rank becomes "roughly a tier",
   existing players keep their rank, daily shape unchanged (still 5 of now-7
   tracks). Update tests 1/2/5/6 counts and the rank-alignment assertion to a
   monotonicity assertion. Cheapest, no retroactive change.
2. Rescale XP/rank (e.g. 700/step): retroactively demotes existing players and
   changes daily pools; violates never-break #5 unless paired with a deliberate
   migration/announcement. Avoid.
3. New tracks as parallel/post-game districts excluded from `nextLesson` course
   order and/or daily pool: preserves the 60-lesson spine exactly, but adds a
   second class of track through engine, city, library, and collection — more
   code, and "district complete" semantics get murky.

Also decide lessons-per-track growth separately: an 11th lesson in an existing
track breaks the sprite sheet (10 cols), `/10` counters, collection grid, and
tests 1/2/5/6, but not the economy as sharply (one tier becomes 13 lessons).
Either growth axis requires regenerating `lessons.webp` (or replacing
`LessonSprite` with per-lesson art) — budget art time, and note the sheet is
also the collection's visual identity.

Daily-draw side effect: `dailyIds` shuffles `tracks` and slices 5
(`engine.ts:72`), so adding a track changes every future (and today's) draw and
some days will omit long-standing tracks more often. Determinism per date is
preserved; continuity with pre-expansion draws is not. Ship at a local-midnight
boundary is impossible globally — just accept and note it in release copy.

## 12. Living-city engine: integration points

What already lives, and where a real ambient engine should attach:

- **Render layers**: `Weather` canvas is the only full-panorama animated layer
  (`weather.tsx:42-247`): plate parallax (`--dx/--dy` on `.world`, layer
  transforms at :83-89), rain, traffic packets on plate-pixel polylines, steam,
  lights, hovercars. It self-gates on `html.motion` + visibility via
  MutationObserver (`weather.tsx:191-212`) and caps canvas resolution
  (`weather.tsx:60-71`). A living-city engine should extend/replace this module,
  not add a second panorama canvas; keep the 1672x941 plate coordinate space and
  the sunset/midnight plate pair in sync (any new landmark/agent path must exist
  in both plates).
- **Camera**: scroll-based viewport + zoom state in `city.tsx:91-156`; district
  focus/fly-to via WAAPI (`city.tsx:98-105`); radar reflects scroll
  (`terminal.tsx:58-68`). Agents that react to camera should read the same
  viewport/world refs; do not introduce a transform-based camera without
  redoing radar, telemetry anchoring (`terminal.tsx:116-136`), and pin
  IntersectionObserver edge fade (`city.tsx:128-136`).
- **State inputs already available**: per-district completion (`getTrack` +
  `user.passed`), `reading` lesson, due-review count, active session, daily
  score/state, rank/XP, streak/activity, feed headlines (ticker), sky mode,
  local time/countdown (`city.tsx:19-24`). District "aliveness" can be driven
  purely from `useGame()` + `districts` registry — no new persistence needed;
  if ambient state must persist, use a new `sq-*` key, never extend `User`
  casually (never-break #1).
- **Existing couplings to preserve/generalize**: deck analyser -> `--bass` on
  selected pin (`deck.tsx:50-93`); sfx hover on `.district` (`sfx.ts:59-62`);
  effects tilt/burst on pins via `--mx/--my/--light` (`effects.tsx:108-161`);
  `Grid` power lines highlight on preview (`terminal.tsx:101-110`); telemetry
  card on hover/focus/tap (`city.tsx:55-67,183`).
- **Animation budget**: four independent rAF loops exist today (weather,
  effects pixels, deck meter, meter-number count-up) plus CSS keyframes, each
  gated on `html.motion`. A living engine must join that gating (motion toggle
  + OS reduced-motion + `document.hidden`) and should consolidate loops rather
  than add a fifth; keep the pixelated aesthetic (`image-rendering: pixelated`,
  stepped sprites) and the canvas resolution caps.
- **A11y**: pins are real buttons with pressed state and counts; panorama is
  `aria-hidden` decoration; sr-only h1 names the districts (`city.tsx:158` —
  update count). Ambient agents must stay decorative/non-focusable and must not
  intercept pin pointer events (`.city-weather` is `pointer-events:none`,
  `weather.css:1`).

## 13. Boxed-layout primitives to kill (or demote)

The "boxed" feel comes from a small set of primitives reused everywhere. Counts
are JSX usages at audit. Kill = replace with in-world surfaces (signage, tickets,
terminals, shelves) while keeping semantics, focus visibility, and touch targets.

| Primitive | Defined | Uses | Where it boxes things in |
|---|---|---|---|
| `.panel` | `style.css:86` (border+bg+radius 15+padding 24) | 25 | ranks, daily, stats, collection, activity, transfer, labs stage/context/results, reader hero/ready/terms, practice builder/review/exam/result/miss, fx settings. The single biggest offender; most surfaces are stacks of panels. |
| `.container` / `.wide` / `.narrow` / `.reader` | `style.css:21-22,109-111` (1200/950/730/1060 caps) | 2/5/3/1 | every non-city page is a centered column with dead margins; city already escapes it (`city.css:5` header 1620, panorama full-bleed). |
| `Title` scene banner | `shared.tsx:44-64`, `night.css:18-39` | 6 pages | identical 178px plate + copy block atop learn/practice/labs/intel/profile/ranks; location identity is a lookup table, not a place you are in. |
| `.btn` (+primary/secondary/tint) | `style.css:58-69` | 24 | uniform pill buttons for every action incl. in-world ones (mission dock, HUDs already custom). |
| `.tabs` | `style.css:127-130` | 5 | library kind tabs, reader mode toggle, lab benches, memory precision — same segmented box everywhere. |
| `.search` / `select` | `style.css:132-137` | 5 + selects | form-control boxes in library/intel/search dialog. |
| `.lesson-row` / `.results` list | `style.css:114,138-144` | rows in search/labs/practice | bordered list rows; library already upgraded to tickets (`night.css:107-115`) — the model to follow. |
| `.answer` | `style.css:206-211`, `arena.css` | quiz | three stacked answer boxes; arena flight path already de-boxes the frame. |
| `dialog` / `.dialog-body` | `style.css:192-202` | search, import, replace-quiz, intel drawer (own styles) | modal box; search especially wants to be a terminal. |
| `.stats` grid of panels | `style.css:184-185`, `night.css:41-42` | profile | four identical stat boxes. |
| `.shelf` | `night.css:203-210` | collection | label column + 10-col sprite grid; charming but rigid (hardcoded 10). |
| `.rail` + `.rank-route` | `night.css:77-105` | library | district line is in-world; the sticky sidebar column is the box. |
| `.arena-tile` grid | `arena.css:57-63` | practice builder | 3x2 art tiles inside a panel inside a column — triple-boxed. |
| `.receiver` | `radio.css:2-8` | intel | dial is in-world; its bordered slab + filter row + story list boxes are not. |
| `.deck-panel` | `deck.css` | header player | floating panel; cassette metaphor could carry it. |
| `.hud` / `.telemetry` / `.mission` / `.wire` | `city.css`, `terminal.css` | city | already the least boxed surfaces; keep as the reference language. |
| `.notice`, `.chip`, `.empty`, `.bar` | `style.css:54-56,107-108,124-126,145` | misc | small fry; restyle with their parents. |

Dead weight to delete while in there: `.hero/.track-card/.track-grid/
.preview-news/.rank-info/.rank-progress/.dashboard/.stage-image/.filters` CSS,
`Landscape`, `Bar`, `chest.webp` (bundled, unused), `horizon.webp` (excluded,
360 KB in repo). Deleting `chest.webp` also shrinks the portable file.

## 14. Risks and recommendations, ranked

1. **Save-file fragility is the top risk.** All-or-nothing `recover()` means any
   content removal/rename or cap violation wipes progress to a rescue banner.
   Recommendation: before content changes, add a test fixture save (exported
   JSON with passed/saved/review/session/dailies) and assert `recover()` accepts
   it after every phase; consider a tolerant-migration path (drop unknown ids
   instead of failing) as a deliberate, separately-reviewed change — it changes
   never-break behavior and should not ride along silently.
2. **Economy identity (12x50=600) breaks with any growth.** Decide option 1/2/3
   in section 11 before content work; it determines test rewrites and copy.
3. **Sprite sheet is a hard 10x6 contract** with art-generation lead time.
   Decide early: regenerate sheet, or replace `LessonSprite` with per-lesson
   art/icons (also removes the `--lesson-art` global). Same for district
   landmarks in both city plates if districts are added/moved.
4. **Track identity is scattered** (engine names/order, assets color/icon,
   terminal district, city neighbors, feeds classifier, art filename, CSS
   offsets). Consolidate into one registry module in Phase A; until then every
   new track is a 10-file scavenger hunt with silent-failure modes.
5. **CSS cascade order** (component sheets before base, night/terminal/effects
   last) will bite anyone adding files or "fixing" tokens. Document import
   placement in `main.tsx` when Phase F touches it; consider explicit layering
   only if the portable single-CSS assertion still holds (it will — still one
   CSS file — but verify).
6. **Portable file size** grows ~4/3 of every asset added; already multi-MB.
   Track `StackQuest.html` size in build output; deleting unused art and
   compressing plates are the easy wins. Any code-splitting idea must rewrite
   `portable.mjs` first.
7. **No UI tests.** Surfaces are intricate (city camera, deck, dialogs) and only
   engine/course/feed are tested. Expansion phases should at minimum keep
   `npm run check` green per merge and manually smoke the five tabs + quiz +
   portable file open; consider a tiny DOM smoke test if a phase rewrites
   routing or state.
8. **Feed classifier drift**: new tracks get no intel articles until
   `feeds.mjs` rules/sources are extended, and the checked-in `feed.json`
   fallback lags one refresh. Coordinate Phase E with Phase A/B.
9. **Docs counts** (60 lessons, six districts, ten stops, five ranks) are in
   README, GUIDE, and UI copy (`learn.tsx:77`, `city.tsx:158,62,65`,
   `dashboard.tsx:17`). Grep for `60|six|ten|/10|/12` before release.
10. **Pre-existing dirty `package-lock.json`** was present before this audit;
    orchestrator should decide whether it belongs in the Phase 0 commit.

Baseline verification: `npm run check` — tsc clean, 6/6 tests pass. No build was
run during the audit (it writes `dist/` and `StackQuest.html`).
