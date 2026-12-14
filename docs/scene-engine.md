# Scene engine + district registry (Phase 1 API reference)

Phase 1 foundation for the StackQuest expansion. Read
`docs/expansion-brief.md` first for the never-break list; this doc is
the contract Phase 2/3 surface and content agents build against.

## The district registry: `src/districts.ts`

Single source of truth for track identity. Everything else derives:

| Consumer | Derived export |
|---|---|
| `engine.ts` | `tracks` (registry order), `names` |
| `assets.ts` | `colors` (palette.neon), `icons` (icon key → lucide), `art()` fallback |
| `terminal.tsx` | `districts` ({x,y,name,light} compat shape), grid routes |
| `scene.css` | `--district-<id>-*` tokens + `[data-district]`/`[data-track]` vars |
| `main.tsx` | header transit line (all 10 stops) |

Ten districts, registry order (first six frozen — sprite rows, course
sort and district numbering derive from it; append, never reorder):

`silicon` Foundry Bay · `models` The Cortex · `compute` Logic Spire ·
`infra` Server Port · `systems` Bot Bazaar · `business` Exchange
Tower · `optics` Laser Row · `packaging` The Stackyard · `power`
Dynamo Yards · `robotics` Servo Yards.

Each `DistrictDef` carries: `id, name, district, tagline, short`,
`palette {neon, light, deep, haze, window}`, `landmark {name, concept,
glyph}`, `art` key, `icon` key, panorama `x/y`, arrow-key `neighbors`,
skyline `seed` + character, default `weather`.

Helpers: `districtOf(id)`, `isTrack(v)`, `districtVars(id, mode)`
(inline CSS vars incl. legacy `--line-color/--tint/--band/--accent`),
`mix(a,b,t)`, `seeded(n)` (mulberry32), `hashSeed(text)`.

**Adding an 11th district** = Track literal in `types.ts`, one registry
entry, lessons + notes, `src/art/<id>.webp`, one CSS token block in
`scene.css`. Nothing else should need a scavenger hunt.

## Engine changes (`src/engine.ts`)

- Course aggregation includes `src/data/{optics,packaging,power,robotics}.ts`
  (currently empty stubs with district metadata comments).
- `XP_PER_LESSON=50`, `XP_PER_RANK=600`, `XP_PER_DAILY=10`,
  `DAILY_SIZE=5` exported. Constants are frozen; content growth
  accepts rank drift. Surfaces still duplicate the literals — migrate
  them to these constants when you touch those files.
- `dailyEligible(rank)`: tracks with ≥1 lesson at that rank.
  `dailyIds` shuffles only eligible tracks, so empty districts never
  serve a question — and while the four new districts are empty the
  draw is bit-for-bit the pre-expansion draw (verified 140/140
  date×rank combos). It shifts only when a new district gains a
  lesson at the player's rank; accept that one-time change.
- `districtProgress(track, passed)` → `{total, passed, fraction,
  complete, empty}`; safe for empty tracks. `cityProgress(passed)`.
- `recover()`, save format, quiz order: untouched.

## Scene components (`src/scene.tsx`, re-exported from `shared.tsx`)

CSS is `src/scene.css`, imported **once by main.tsx** after
`terminal.css` and before `effects.css`. Do not import it from a
surface (cascade order, brief §6) and do not import scene.css in
scene.tsx. Components work anywhere inside the app shell.

### `<DistrictScene>` — the living district

```tsx
import {DistrictScene, DistrictSign, Billboard} from './shared'

<DistrictScene track="optics"
  lessons={getTrack('optics').map(l => ({id:l.id, title:l.title,
    rank:l.rank, passed:user.passed.includes(l.id)}))}
  sign={<DistrictSign track="optics" href="#home/optics"/>}>
  <Billboard track="optics" title="Next lesson" href="#lesson/...">
    <strong>…</strong><span>…</span>
  </Billboard>
</DistrictScene>
```

Props (`DistrictSceneProps`):

| Prop | Default | Meaning |
|---|---|---|
| `track` | required | District identity, palette, seed, weather |
| `progress` | user's district progress | 0..1; drives lit windows + landmark rise |
| `total` | track lesson count | 0 ⇒ under-construction site with crane |
| `variant` | `'hero'` | `'hero'` \| `'strip'` (124px banner) \| `'backdrop'` (absolute, pointer-events none, for page backgrounds — parent must be positioned) |
| `interactive` | `false` | backdrop only: scene stays click-through but lesson hotspots + sign/billboard slots take pointer events (parallax then only tracks over those controls) |
| `sky` | `'auto'` | `'night'` \| `'sunset'` \| `'auto'` (reads `sq-sky` pref) |
| `weather` | `'district'` | `'rain'` \| `'steam'` \| `'sparks'` \| `'clear'` \| `'none'` \| `'district'` |
| `lessons` | — | `SceneLesson[]` front-row hotspot buildings (hover label, click → `href` or `#lesson/<id>`; passed = fully lit, first unpassed = beacon) |
| `onLesson` | — | click handler instead of links |
| `sign` | — | signage slot, top-left |
| `children` | — | billboard slot, top-right (moves bottom-right ≤720px) |
| `parallax` | `true` | pointer parallax (transform-only, rAF-throttled) |
| `className/style/label` | — | sizing via `--sq-h` custom property |

What renders: stepped pixel sky + stars + moon/sun, haze glow in
district neon, three seeded parallax skyline layers (windows light
floor-by-floor with progress; ~8% ambient lit at 0%), the district
landmark (rises with progress, scaffolded until 100%, beacon +
full glow only at completion; empty district ⇒ crane + scaffold +
"Under construction" sign), weather layer, street foreground with
lamps and traffic light-trails, sign/billboard slots.

Motion contract: all animation is gated on `html.motion` (the
`sq-still` pref and OS reduced-motion, owned by `effects.tsx`), with a
`prefers-reduced-motion` kill-switch in scene.css as backstop.
Still scenes are fully composed, just static. Parallax checks the
class per pointer event. No canvas, no rAF loop. Micro-interactions
(Phase 4): cursor-reactive district glow (`--mx/--my`, set by the same
rAF-throttled pointer handler; sign/billboard slots counter-parallax
for depth), hover neon-flicker variants on sign name / billboard title
/ hotspot windows, and seeded occasional events — a shooting star
(~14s cycle, night only) and a hovercar crossing (~27s, not in
`strip`). Both are pure CSS with base opacity 0, so still scenes never
show them and hidden tabs throttle them; there is no JS timer/rAF for
them. Node count is
O(buildings) ≈ 60–90 per hero scene — fine for a few per page, do
not mount ten heroes at once; use `strip`/`backdrop` for multiples.

### Other components

- `<SkylineStrip {...sceneProps}/>` — strip variant shortcut for
  headers/cards/page tops.
- `<DistrictSign track progress? total? href? sub?/>` — neon sign
  plate: place name, track, tagline, progress ticks, "Opening soon"
  for empty districts. Progress auto-reads from the user.
- `<Billboard track? title? href? onClick? className?>children</Billboard>`
  — framed billboard with support posts; put real content in it (next
  lesson, headline, stat), never lorem. `href` renders a link,
  `onClick` alone renders a real `<button>`, both together render a
  link that also fires `onClick`. Or pass
  `panels={[{title,href?,onClick?,children},…]}` + optional
  `rotateMs` (default 6500) for built-in auto-rotation with dots:
  cycles only under `html.motion` (and never under reduced-motion),
  pauses on hover/focus and while the tab is hidden, and stops
  auto-rotating once a dot is picked. One panel renders plain, no dots. Memoize the
  panels array if the parent re-renders often (it resets the timer).
- `<Landmark track progress bare?/>` / `<ConstructionSite track bare?/>`
  — standalone, for cards and empty states. `bare` (or `label={false}`)
  hides the name/construction plate and drops the `role="img"` label,
  for use inside an already-labelled control (e.g. a city pin button);
  default rendering is unchanged.
- `<CityTravel direction label/>` — route-change overlay (already
  wired in main.tsx; don't mount a second one).
- `useDistrictProgress(track)` hook; `skylineBuildings(track, layer,
  count?)` + `litFraction(building, progress)` pure helpers if you
  need a custom render (both re-exported from `shared.tsx`, with
  `Building`/`BillboardPanel` types).

### Tokens

Per district, in TS (`palette`) and CSS: `--district-<id>-neon /
-light / -deep / -haze / -window` on `:root`; any element with
`data-district="<id>"` **or** legacy `data-track="<id>"` gets
`--d-neon/--d-light/--d-deep/--d-haze/--d-window`. Sunset mode
(`data-sky="sunset"` on a scene, or `districtVars(id,'sunset')`)
warms haze/window; neon never changes. Global sky tokens:
`--sky-night-*`, `--sky-sunset-*`, `--transit-h`.

In-world surface primitives (scene.css): `.sq-dock` (street-level
dock), `.sq-holo` (hologram edge), `.sq-sign`, `.sq-billboard`, plus
`Dock` component in shared.tsx. `.panel` itself was restyled in
style.css (signage slab, neon top edge, cut corner) so untouched
surfaces already look in-world; migrate panels to dock/holo/sign
when you rebuild a surface.

## Shell changes (main.tsx)

- Header gained the **transit line**: all 10 districts as stops
  (dot + short name + `passed/total`, dashed + "soon" when empty),
  linking `#home/<track>`, active stop from `#home/<track>` /
  `#learn/<track>`. It adds `--transit-h` (34px / 30px mobile) to
  the header; city.css subtracts it from `.city` height so the
  panorama doesn't scroll (the duplicate scene.css rule was removed
  in Phase 4; scene.css still owns the `--transit-h` token).
- **Travel transition**: page changes and home district changes
  streak light-trails past a skyline silhouette with a destination
  label, 520ms, pointer-events none, content renders underneath
  immediately. Motion-gated; hash routing and scroll restore are
  untouched (same effect, scroll logic unchanged).
- Profile page mounts a proof `DistrictScene` (current district,
  lesson hotspots, sign + next-lesson billboard).

## Sprite + art contracts

- `LessonSprite`: original six tracks × first ten lessons keep the
  painted `lessons.webp` cells exactly. Anything outside the sheet
  (new districts, 11th lesson) renders a procedural pixel building
  glyph seeded by lesson id in district neon (`hasSprite(lesson)`
  exported). Growth can never show a wrong/blank icon.
- `art('<track>')` falls back to the station plate until
  `src/art/<track>.webp` exists; dropping the file in takes over
  with no code change. `hasArt(name)` exported.

## Feed classifier (`scripts/feeds.mjs`)

New rules claim keywords before the old buckets: photonics/laser/
transceiver → `optics`; HBM/chiplet/interposer/hybrid bonding →
`packaging`; cooling/power grid/thermal/gigawatt → `power`;
robot/humanoid/physical AI → `robotics`. Checked-in `feed.json`
keeps old labels until refresh; all values remain valid tracks
(test-enforced).

## Tests (`tests/course.test.mjs`)

Exact counts became invariants: registry order/palette/neighbors,
unique ids/prompts, rank coverage for **non-empty** tracks (a track
with any lessons must cover ranks 1–5 — land content complete per
track or the test goes red on purpose), notes discovered by globbing
`src/data/*Notes.ts` (add `<track>Notes.ts`, no test edit), XP
constants + monotonic rank, daily distinct/eligible/never-empty,
pre-expansion save fixture recovery, feed classification + stored
feed validity.

## Do / don't

- Do theme by `data-district` + `--d-*` vars; don't hardcode district
  hexes in surface CSS.
- Do use `DistrictScene`/`SkylineStrip` for district identity;
  don't build another skyline/canvas per surface.
- Do put real content in billboards/signs (next lesson, due count,
  headline). Don't ship decorative placeholder text.
- Don't reorder the registry, rename tracks/lessons, or touch
  `recover()` caps / XP constants.
- Don't import scene.css anywhere but main.tsx; don't add dynamic
  imports/workers (portable build is one JS + one CSS).
- Empty districts must always read as under construction, never as
  "0/0 complete" or NaN%.

## Known gaps left for later phases

1. **city.tsx** (Phase 2): only a minimal compile/runtime fix was
   made there (neighbors for new districts + travel modulo) — pins,
   sign offsets (`.d-<track>`), `/10` counters, "six districts"
   copy, mission dock empty-state, and radar placement for ten
   districts still need the real rework. Import neighbors from the
   registry when you do it.
2. Surfaces still iterate all ten tracks with old layouts: learn
   rail labels (full names, 10 stops), practice tiles (station-plate
   fallback art), dashboard shelves (empty shelf = construction
   hatch), intel filter (all topics incl. empty). CSS was made
   survivable (rail/shelf grids), copy/layout is Phase 2/3.
3. New district art plates (`optics/packaging/power/robotics.webp`),
   sprite-sheet regeneration (optional now), city panorama landmarks
   for the four new pins (coordinates are placed in free sky/street
   space, not on painted landmarks).
4. Content: 10 lessons + notes per new track; until then daily,
   next-lesson and collection simply skip them.
5. Docs counts (60 lessons / six districts) in README/GUIDE/UI copy.
6. `Title` banners still use location plates; pass `track` for
   district theming or replace with `DistrictScene` per surface.
