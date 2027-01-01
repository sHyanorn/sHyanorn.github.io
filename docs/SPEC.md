# sHyanorn.github.io Specification

## 1. Summary

Aaron's personal website: a restrained design, a first screen on which the owner's own vector search runs live, and a dedicated page for each project explaining what was built, why it was built that way, and how well it works.

## 2. Pages

### Home
- A headline naming the direction of the work (algorithm engineering and server-side systems), a short introduction, and three areas (recommendation and search, evaluation checks, systems in Go and C++), each with one number, a sentence and a link (D027)
- Live search: a field of 20,000 points that the vecindex library searches in the visitor's tab, with the pointer or a finger as the query, and a line that says how many points it looked at and how long it took, beside the same for all of them (D025). A plain GLSL background stands in where WebAssembly is missing (D015)
- Featured project cards that link to detail pages, and under them the earlier projects as text entries
- Contact details: email and GitHub

### Project detail page (one per project)
Fixed structure:

1. Summary and tags
2. Demo: live link, GIF or video; a GIF or screenshots when the project has no public demo; on matching-engine's page its own matching core, running in the browser, with the video where it cannot run (D028)
3. Key metrics (e.g. matching throughput, test coverage)
4. Problem and goals
5. Architecture diagram
6. Three to five key technical decisions (from each repository's DECISIONS.md); for a pre-registered study, rules from its registration and amendments
7. Challenges and how they were solved; for a study, its limits
8. GitHub link, a link to each of the project's articles, and its technical report when it has one

### Articles
- List page `/articles`: newest first; each entry shows the title, a summary, its kind (a note or a paper), the project, the date and the reading time, and below them the technical report it goes with, when there is one
- Article page `/articles/<slug>`: each on one finding that runs against expectation, and a project can have several. It opens with the conclusion, then covers how it was found, the evidence and numbers, the limits, and when the conclusion does not hold
- Every number can be traced to a file in the project's repository
- Names its kind and its project at the top, the project linked to its page; the technical report it goes with, when there is one, and the repository link sit below the body
- English only. In the Chinese version the interface is translated, the body stays in English with `lang="en"`, and the list marks articles as English
- Published on this site only, with a full-text RSS feed at `/rss.xml`

### About page
- Location (Melbourne)
- The combination of economics, finance and technology

## 3. Technical approach

- Astro + TypeScript with static output (D003); no UI framework: the live search and the GLSL background are TypeScript modules and the language toggle is a plain link
- Articles in MDX, rendered at build time (D005): Shiki highlighting with light and dark themes through CSS variables; math through remark-math and rehype-katex, only in articles marked `math: true`, which alone load the KaTeX stylesheet; reading time counted at 230 words per minute. Articles add no client JS
- Raw WebGL2, with shaders in `src/gl/shaders/*.glsl` and `src/search/shaders/*.glsl`
- Go programs for the browser: one module each under `wasm/`, with a pinned, published version of the library it shows, built by `npm run wasm` into `public/wasm/` and run in a worker after the first paint (D025, D028)
- Diagrams are SVG, rendered at build time or drawn by hand; Mermaid never runs in the browser, since its runtime alone exceeds the JS budget
- English and Chinese: English at the site root and Chinese under `/zh/`. The toggle links to the same page in the other language, and every page declares both versions with `hreflang`. Article bodies stay in English (see Articles). Project content files hold both languages for every field a page shows
- Deploy to GitHub Pages or Vercel, with a custom domain (optional)

### Screenshots, base path and the live check

From the README as of commit 953119e.

`npm run screenshots` saves a full-page screenshot of every page to `artifacts/screens/`, and the home page's first screen as `home-{390,1440}-{light,dark}-{live0,rest0,…,picture,t0,t10,t20,still,fallback}.png`: the live search at three places of the pointer, with its trail and at rest, its still picture, three points of the plain background's animation, its still frame and the CSS fallback. `BACKGROUND_TIMES=0,30,90` picks other points, in seconds. `PERF=1 npx playwright test tests/e2e/background-perf.spec.ts` prints what the live search costs a laptop's and a phone's screen with the CPU slowed 4 and 6 times.

`SITE_URL` and `BASE_PATH` set the origin and base path ([D007](DECISIONS.md)). Deploys take both from the GitHub Pages settings, and local builds serve from the root. To check a build under a base path, set `BASE_PATH` for both the build and the checks:

```bash
export BASE_PATH=/ci-base
npm run build && npm run e2e
```

The Deploy workflow runs by hand ([D009](DECISIONS.md)). Afterwards, `node scripts/check-live.mjs <site URL>` checks the live site: pages, links and assets under the base, share images, the sitemap, the 404 page, trailing-slash redirects and the feed's links. New pages go in its `routes` list.

Layout, from the README as of commit 953119e:

Every page but the 404 page also exists in Chinese under `/zh/` ([D011](DECISIONS.md)). The pages sit in a 1280 px container: from 768 px the home page sets its cards two a row and About puts its headings beside the text, from 1024 px the home page sets its areas and earlier projects three a row and project and article pages add side columns, and below about 736 px every page is one column, apart from the metrics ([D020](DECISIONS.md)).

## 4. Design guidelines

- Fonts: system font stack (SF Pro and PingFang SC first)
- Color: mostly neutral grays with one accent color; dark mode supported
- Spacing: multiples of 8
- Motion: subtle fade-in and upward shift on entering the viewport, 300 to 500 ms
- Images: AVIF or WebP, lazy-loaded

## 5. Deliverables

- The live website
- Screenshots and the live site's Lighthouse scores in the README (D019)
