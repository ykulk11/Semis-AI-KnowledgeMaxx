# StackQuest

[Start learning](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/) · [Explore the labs](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#labs) · [Industry intel](https://ykulk11.github.io/Semis-AI-KnowledgeMaxx/#intel)

The course has six tracks, five ranks and 60 lessons. Each lesson has a technical explanation, an intuition and trade-offs view, key terms, original sources and a three-question quiz. Any lesson is accessible from the start. Press Cmd+K or Ctrl+K to search.

Pass with two correct answers to earn 50 XP once. Every 600 XP earns a new rank, up to rank five. The daily challenge draws from five different tracks at your current rank and awards 10 XP per correct answer once per local calendar day. A wrong answer goes straight to review. With successive correct answers, the interval grows from one day to three, seven, fourteen, thirty and ninety days. Custom practice and review affect retention and streaks but do not earn XP.

Progress stays in local storage on the current browser and origin. Click your avatar for backup export and import. The site has no user accounts, shared leaderboard or tracking service.

## Run the project

Use Node 24 or newer and npm. Install dependencies with `npm ci`. Start the local server with `npm run dev`. Run the course and engine tests with `npm run check`. Build with `npm run build`. Serve the static output with `npm run preview`.

The build also creates a self-contained `StackQuest.html` with a copy of the latest available stories. It works when opened directly from disk. The hosted site and the local server can update the feed. A downloaded copy retains the news available when built.

## Updates and editorial boundaries

The GitHub Pages workflow runs on a push to main, on demand and at 01:17, 07:17, 13:17 and 19:17 UTC. A scheduled run retrieves feed metadata and titles, tests the course, builds and deploys the result. The browser rechecks the deployed feed hourly and on Refresh. The local dev server refreshes from publishers on request after six hours. Use `npm run refresh` to regenerate the checked-in fallback manually.

Stories link to their publishers. A source outage keeps that publisher's fallback entries. If every feed fails, the refresh exits unsuccessfully and Pages keeps serving the existing site. Keyword matches suggest a topic and a supporting lesson. They can be imprecise. Only the headlines refresh automatically. The vetted curriculum is maintained separately in `src/data`. To update it, edit the topic module with its source URLs and quiz and the corresponding Notes module. Keep existing lesson IDs and question order stable so saved progress still maps correctly. Run the tests before release.

The wafer and memory experiments are simplified models. Illustrative inputs are adjustable and each lab explains what it omits. Numerical examples in the course are either labeled assumptions or tied to the source period in the lesson.

## Built with

React, Vite, TypeScript, Lucide, Inter, Space Grotesk, IBM Plex Mono and fast-xml-parser. The pixel art was generated for StackQuest using the built-in image generator. Art generation prompts and processed WebP asset paths are in ARTWORK.md.
