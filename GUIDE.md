# StackQuest

[Start learning](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/) · [Explore the labs](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#labs) · [Industry intel](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#intel)

The course has ten tracks, five ranks and 130 lessons. The original six districts carry 15 lessons each, three per rank: Foundry Bay (Semiconductors), The Cortex (AI Foundations), Logic Spire (Chip Architecture), Server Port (AI Infrastructure), Bot Bazaar (Applied AI) and Exchange Tower (Industry & Markets). The four newer districts carry 10 each, two per rank: Laser Row (Optics & Photonics), The Stackyard (Packaging & Memory), Dynamo Yards (Power & Cooling) and Servo Yards (Robotics & Physical AI). Every tab is a living district of Neon City, with its own skyline that lights up as you pass lessons. Each lesson has a technical explanation, an intuition and trade-offs view, key terms, original sources and a three-question quiz. Any lesson is accessible from the start. Press Cmd+K or Ctrl+K to search.

Pass with two correct answers to earn 50 XP once. Every 600 XP earns a new rank, up to rank five. The daily challenge draws from five different tracks at your current rank and awards 10 XP per correct answer once per local calendar day. A wrong answer goes straight to review. With successive correct answers, the interval grows from one day to three, seven, fourteen, thirty and ninety days. Custom practice and review affect retention and streaks but do not earn XP.

Progress stays in local storage on the current browser and origin. Click your avatar for backup export and import. The site has no user accounts, shared leaderboard or tracking service.

## Getting around Neon City

The transit line under the header lists all ten districts with your progress in each, so you can jump straight to one from any tab. Or select a district on the [City map](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#home). Your courier flies there and the panel below the skyline offers your next lesson. Use the arrow buttons to switch districts, or use the arrow keys while a district sign has keyboard focus. Zoom in and drag to explore. On a phone, swipe the skyline or tap the small map. The sparkle button controls pixel motion and sound. Device settings for reduced motion take priority.

In [Learn](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#learn), select a stop on the district line to narrow the library to that subject. Select it again to see every subject. You can combine that filter with rank, bookmarks and search. Inside a lesson, use the numbered stops to move through its district, 15 stops in the original six districts and 10 in the newer four. Switch to **In plain English** for an analogy, a real trade-off and a misconception to watch for. Each lesson quiz you pass lights up an icon in [your collection](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#profile).

Labs has five benches. Trace a prompt through the stack, change the precision of model weights, sample defects on a wafer, close an optics link budget in decibels, or plan power and cooling for a rack hall. The dial in Intel selects a publisher, and the topic signs filter by district, optics, packaging, power and robotics included. Read a headline at its original source or follow the lesson link for context.

## City controls and sound

Hover, tap or focus a sign to see its completion, concepts and connections. Drag the radar to explore, then release to snap to the nearest district. The outlined area tracks the camera. Use the sun or moon to swap sunset and midnight. The sparkle menu controls motion, CRT scanlines and sound effects. Hover over the flame or daily timer to check your streak or the local reset. Select the moving headline to open the feed, or pause it with the button on the right.

Open **Neon Deck** (the cassette on small screens) and press Play. Collapse the player and the same track continues across the five tabs. Shuffle starts on. The playlist button shows the current queue. Music mute and SFX work independently. Switch on SFX for the pin, button, drawer and XP sounds.

Use **Add music** to select multiple audio files or ZIPs, up to 384 MB and 400 tracks per import. Supported extensions are MP3, M4A, WAV, FLAC and OGG. Playback depends on browser codecs. The browser unpacks, deduplicates and stores songs in IndexedDB on this device. No music is uploaded. The trash button removes the browser copies after confirmation. Clearing site data also removes them. Progress exports contain no audio. On another browser, add your files again.

## Extending the experience

- Change the built-in array in `src/tracks.js`. Each entry has a title, artist, URL and optional fallback URL. Use HTTPS with CORS enabled for hosted audio. The two bundled instrumentals work offline. For a personal build, drop files into `src/music/` and build locally. Git ignores that directory, but **the build will include its contents**. Keep that build private.
- `src/deck.tsx` holds one persistent audio element. Its analyser measures 12 frequency bands and uses the lowest three for the district pulse. `src/library.ts` handles imports and `src/sfx.ts` synthesizes cues.
- `src/districts.ts` is the district registry: names, taglines, palettes, landmarks, panorama coordinates, neighbors and weather for all ten districts, in a frozen order (append new districts, never reorder). `src/scene.tsx` and `src/scene.css` render the living district scenes every tab uses. `src/terminal.tsx` holds the radar, progress previews and news drawer. Edit the pixel paths and vent locations in `src/weather.tsx` if you replace a skyline. `src/effects.tsx` handles cursor physics and reward effects.
- Add lessons in `src/data` with stable identifiers, a district, rank, definitions, sources, quiz questions and matching plain-English notes in the paired Notes module. District totals are derived from the course, so counters follow automatically. The painted sprite sheet covers the original six districts' first ten lessons; anything beyond it gets a procedural pixel building in district neon, so new lessons never show a wrong icon. A district with any lessons must cover all five ranks or the tests go red on purpose.

## Run the project

Use Node 24 or newer and npm. Install dependencies with `npm ci`, then start the local server with `npm run dev` and open the address it prints (http://127.0.0.1:5173 by default). Run the type check plus course and engine tests with `npm run check`. Build with `npm run build`, which also produces the single-file offline copy. Serve the static output with `npm run preview`. Use `npm run refresh` to regenerate the checked-in intel feed in `public/feed.json`.

The build also creates a self-contained `StackQuest.html` with a copy of the latest available stories. It works when opened directly from disk. The hosted site and the local server can update the feed. A downloaded copy retains the news available when built.

## Updates and editorial boundaries

The GitHub Pages workflow runs on a push to main, on demand and at 01:17, 07:17, 13:17 and 19:17 UTC. A scheduled run retrieves feed metadata and titles, tests the course, builds and deploys the result. The browser rechecks the deployed feed hourly and on Refresh. The local dev server refreshes from publishers on request after six hours. Use `npm run refresh` to regenerate the checked-in fallback manually.

Stories link to their publishers. A source outage keeps that publisher's fallback entries. If every feed fails, the refresh exits unsuccessfully and Pages keeps serving the existing site. Keyword matches suggest a topic and a supporting lesson. They can be imprecise. Only the headlines refresh automatically. The vetted curriculum is maintained separately in `src/data`. To update it, edit the topic module with its source URLs and quiz and the corresponding Notes module. Keep existing lesson IDs and question order stable so saved progress still maps correctly. Run the tests before release.

The lab benches are simplified models, the wafer, memory, optics and power ones included. Illustrative inputs are adjustable and each lab explains what it omits. Numerical examples in the course are either labeled assumptions or tied to the source period in the lesson.

## Built with

React, Vite, TypeScript, Lucide, Inter, Space Grotesk, IBM Plex Mono, fflate and fast-xml-parser. The pixel art was generated for StackQuest using the built-in image generator. Art generation prompts and processed WebP asset paths are in ARTWORK.md.
