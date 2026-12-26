# CLAUDE.md

Jaeha Park's personal portfolio, published at **https://parkh37t.github.io/portfolio/**.

## What this repo is

Hand-editable HTML pages plus the assets they load. There is **no build
step**: the files in the repo root are exactly what GitHub Pages serves. Edit
them, verify, push to `main`, done.

```
index.html      메인 포트폴리오 (반응형)
ax.html         AX 레퍼런스 허브 — AI 에이전트로 만든 결과물 9건
ax-pl.html      AX 레퍼런스 01 — 본부 손익 및 프로젝트 관리 (화면·프로세스)
archive.html    프로젝트 아카이브 37건 (2000–2027)
resume.html     A4 인쇄용 이력서 (2페이지) — no longer linked from the site
assets/jaeha-park-resume-202612.pdf  the résumé PDF every "이력서 PDF ↓" link downloads
assets/site.css         shared styles + colour tokens for every page but the resume
assets/site.js          shared behaviour (back-to-top button), loaded with defer
assets/noto-sans-kr.css Noto Sans KR @font-face (one woff2 per unicode subset)
assets/pretendard.css   Pretendard @font-face, used by the resume
assets/editorial-fonts.css IBM Plex Mono / Inter / Instrument Serif / Nunito (latin subsets)
assets/favicon-64.png, apple-touch-icon-180.png  clubschool "cs" tab icon, cut from clubschool-246.webp
assets/         fonts, images, scripts
.nojekyll       tells Pages to serve the tree as-is
tools/check.mjs the verification harness (npm run check)
```

There are two generations of page:

- **index.html, ax.html, ax-pl.html, archive.html** — plain HTML +
  `assets/site.css` + `assets/site.js`, no runtime, no inline colours. Built
  from the Figma brand set B (below), each page with desktop, tablet and
  phone frames. Copy lives in the markup; layout and components live in
  `site.css`.
- **resume.html** — the older Claude Design export, unbundled. Print-only A4,
  Pretendard, inline styles, accent `:root{--accent:#1B44FE}` in its `<style>`.
  `{{ ... }}` bindings, `<image-slot>`, and `sc-camel-on-click` attributes are
  handled at runtime by scripts in `assets/`; leave them alone when editing
  markup. The runtime keeps `class`, `data-*`, `aria-*`, inline `<svg>` and
  `var()` in inline styles intact.

## Design source (Figma)

The current design is the Figma file `8YEkjKO8ZmNOWwRcGXxyUt`, section
"[NEW] 클럽스쿨 브랜드 세트 B · 열정 노트안 — 메인 + 서브 3종" (node `159:739`),
shipped 2026-12-20. It replaced the editorial set (`82:3371`): the sub pages
keep the editorial layout in the new colours, the main page is recomposed.
Frames, light / dark:

| page | 1440 | 834 tablet | 390 phone |
| --- | --- | --- | --- |
| index.html | `150:740` / `150:1368` | `159:7008` / `159:7431` | `159:4356` / `159:4732` |
| ax.html | `159:1908` / `159:3132` | `159:7854` / `159:8252` | `159:5108` / `159:5478` |
| ax-pl.html | `159:2302` / `159:3526` | `159:8650` / `159:8861` | `159:5848` / `159:6053` |
| archive.html | `159:2509` / `159:3733` | `159:9072` / `159:9615` | `159:6258` / `159:6633` |

There is also a 1180 main frame (`159:10158`, light only), laid out like the
tablet. Look: centred 952px column at 1440 (80px gutters), mono (IBM Plex
Mono) labels, Noto Sans KR Bold titles, Nunito ExtraBold for big figures and
the outlined section numerals, Instrument Serif italic motto. `site.css`
breakpoints: ≤1439, ≤1279, ≤1179 (tablet: hamburger menu toggled by
`site.js`), ≤719 (phone: centred single column), and **≥1360 for the 1440
main-page composition** (`.home`): headline beside the "열정 노트" sticky-note
board, the hero infographic (`.infog`), career strip, tilted career band
(`.marquee`), blue figures band, outlined section numerals on a 4px accent
rule, the dark AX structure card (`.axmap`), case cards (`.case`), the orange
contact band (`.reach`) and the deep footer. Below 1360 the main page follows
the 1180/834 frames (`.schema` instead of the infographic, tablet board below
the buttons); on phones the board becomes the AX/PI/UX keyword cards and the
career strip a list. Between 720 and 1179 the
headline is two centred lines; between 720 and 899 (an unfolded Galaxy Z
Fold is about 750 upright, 832 on its side) the career rows and the ax.html
results stack so no column leaves a hole beside it. The theme toggle is one switch (`[data-toggle-theme]`,
`role="switch"`).

The Figma copy shows client names unmasked (IBK기업은행, 와일리 …); the site
masks them per the content convention below. The archive holds 37 projects
and the hub 9 results.

**Figma images:** `download_assets` gives a node's original image as a
`www.figma.com` URL; that host was added to the Default environment's
allowlist on 2026-12-19 (it was blocked before). If it is ever blocked again,
`get_screenshot` with `enableBase64Response: true` still shows frames, but
only at 1× — too soft to ship as a screenshot.

Two translation rules learned matching it:

- **Figma's "normal" line height for Noto Sans KR is 1.2**; the browser's is
  ~1.45. `site.css` writes `line-height:1.2` wherever Figma says normal —
  `normal` would make every page ~10% taller than the frame.
- Korean text wraps with `word-break: keep-all` (whole words), where Figma
  breaks mid-word. A few cards run one line longer than the frame; that is
  deliberate.

**Content convention:** client and company names are masked — the brand's
first character kept, the rest `○`, generic words left as they are (기○은행,
메○○화재, D○손해보험, K○, 롯○면세점, L○ C○○); the current employer is 와○○ /
W○○○○. Former employers (대림, 아이온커뮤니케이션즈, 인디게이트·지지피) stay
unmasked, as in the main page's career list. Amounts, head counts and ratios in
screenshots are `●`. Keep new copy and screenshots the same way. (The résumé PDF in assets/ and resume.html
predate this and use full names; the PDF is what visitors download.)

## Themes (dark / light)

Every page except the resume follows a theme. The head script sets
`html[data-theme]` before first paint: the visitor's stored pick in
`localStorage.theme`, else the OS preference. Every themed page's nav has
the switch (`[data-toggle-theme]`); the pick carries to every page.

**Redesigned pages** use these tokens, defined once in `site.css` from the
Figma variables, light then dark:

| token | light | dark | role |
| --- | --- | --- | --- |
| `--ink` | `#0f2233` | `#f4f7f9` | text, rules |
| `--muted` | `#5a6875` | `#9db0bf` | secondary text |
| `--surface` | `#fff` | `#112638` | cards |
| `--accent` | `#1b80b6` | `#56b4e6` | clubschool blue |
| `--accent-2` | `#ff750b` | `#ff8a2e` | clubschool orange (AX, main button) |
| `--line` | `#dce2e7` | `#1f394e` | hairlines, borders |
| `--paper` | `#faf9f5` | `#0b1a28` | page ground |
| `--tint` | `#eaf3f9` | `#0f2638` | blue-tinted sections |
| `--deep` | `#0b1a28` | `#112638` | the AX structure card |

The page swaps as a whole. The main page has bands that keep one palette in
both themes, as in the frames: `.on-deep` (navy: case panels 01/03, AX card),
`.on-blue` (case panels 02/04, the marquee), and, at ≥1360 only, the blue
`.figures__band`, the orange `.reach` and the deep `.foot--deep`. These
redefine the tokens for their subtree in `site.css`, so markup still writes
colours only as `var(--token)`. Those bands are never `<section data-sec>`
themselves — every `<section data-sec>` needs its own paper/tint/surface
background, and the check measures it.

`npm run check` fails on a literal colour in a themed page's own styles, and
loads each themed page in both themes, failing if any section ground is the
wrong tone.

## Visuals and how to maintain them

- **Notes board** — the "열정 노트" sticky notes are images from Figma, one per
  arrangement and theme, drawn as a CSS background on `.board` (role="img",
  the notes in its aria-label) so only the one in use downloads:
  `notes-board-{light,dark}.webp` (1440 frame, 645px wide),
  `notes-board-tablet-{light,dark}.webp` (834/1180), `notes-keywords-{light,dark}.webp`
  (phone, AX/PI/UX cards). Re-export from the frames' "열정 노트 보드" /
  "키워드" nodes at 2× if the notes change. The light board is also `og:image`.
- **Suit photo** (`assets/portrait-cutout-560.webp`, 560×747) — the cut-out,
  black-and-white photo in section 04 (`.about`), WebP *with alpha* fading at
  the bottom, from the Figma node "슈트 사진" (`150:1287`). Keep the alpha.
- **Illustrations** — `case-01…04.svg` (case card panels), `ax-structure.svg`
  (AX card lines), `symbol-burst.svg` (contact band symbols): Figma vectors,
  fixed colours, used as `<img>`. The nav symbol and the hero icons are inline
  SVG on the tokens.
- **Hero schema** (`.schema`, below 1360) and infographic (`.infog`, 1360+)
  are HTML/CSS on the tokens.
- **AX screenshots** — `assets/ax-*-1568.webp` and `-800.webp`, from Figma,
  served through `srcset`, lazy-loaded. Same 2.1:1 ratio everywhere
  (1568×744). `ax-pl-cost` is used twice: hub card 01 and screen 1 of ax-pl.
- **Favicon** — `favicon-64.png` / `apple-touch-icon-180.png`, the blue "c"
  and orange "s" cut from the clubschool wordmark, linked from every page.
- **Motion** (main page only, under `html.motion`, which index.html's head
  script sets unless the visitor prefers reduced motion; the motion block is at
  the end of `site.css`). On load: headline rises, the 1440 infographic draws
  left → right into AX, down, along the agents' bus (agents light A5 → A1),
  then an orange spark (`.infog__pulse`, CSS `offset-path`) travels that path
  three times and stops, passing behind the node icons; below 1360 the schema
  steps/agents come in left to right. From 720 to 1359 the same spark runs along
  the step line to AX three times, and again whenever the line scrolls back
  into view (`.is-run`, set by `site.js`). The career band (`.marquee`, three copies
  of its text) is the one thing that keeps moving, and it waits under the
  pointer. The sticky notes are stuck on one by one, once: `site.js` lays a
  cover and a cut-out of each note over `.board` (same `--notes` image,
  positioned in %) when the board scrolls into view, then removes the layer so
  the still image is what stays. Note rectangles per arrangement (`desk`,
  `tab`, `key`) are the `NOTES` table in `site.js`, taken from the Figma board
  frames — if a board image is re-exported with notes moved, update that table.
  Sections below the hero fade up on scroll (`.reveal`, IntersectionObserver).
- **Motion in 01** (end of `site.css`): `site.js` toggles `.is-run` on `.axmap`,
  `.others`, `.duo` and `.shot--office` while they are mid-screen; each effect
  runs three times. Room frames on the office picture are % of its 1568×744
  frame, so a new `clubschool-office-*.webp` needs the same crop. That picture
  shows only the rooms: never the chat pane, session names or PC paths.
- **Back to top** — `assets/site.js` injects `button.totop` (styled in
  `site.css`) into every page that loads it: it appears after ~¾ of a screen
  of scrolling, smooth-scrolls home (instant under reduced motion), then puts
  focus on the first link at the top. A new page gets it by adding
  `<script src="assets/site.js" defer></script>`.

## Working on it

**Always run `npm run check` before pushing.** It serves the site under
`/portfolio/` the way Pages does, loads every page in Chromium (themed pages in
both themes, every page but the resume at 390px and 360px too), and fails on broken
references, orphaned assets, script errors, undecoded images, dropped webfonts,
missing head tags, dead links, theme breakage, mobile overflow, a broken
back-to-top button, and page-weight blowups. It writes screenshots to `.check/` — read those to judge how a design
change actually looks, since the harness only decides whether the page is
broken.

A SessionStart hook installs its one dependency (playwright) in web sessions.

```sh
npm run check     # verify — do this before every push
npm run serve     # http://localhost:8000 for a manual look
```

`file://` does not work for archive/resume: the runtime scripts need a real
origin.

## Rules that matter here

These are the ways this site has actually broken. `npm run check` enforces all
of them, but knowing why saves a cycle:

- **Keep every path relative.** Pages serves this as a *project* site under
  `/portfolio/`, so a root-relative `/assets/…` points outside the site and
  404s in production while working fine locally.
- **`url()` in CSS resolves against the stylesheet, not the page.** Font paths
  in `assets/noto-sans-kr.css` and `assets/pretendard.css` are bare filenames
  because the files sit in `assets/`. Moving CSS between directories silently
  drops every webfont — the page still renders, in fallback type.
- **Never inline large payloads into the HTML.** This site began as a
  self-extracting export with every font base64'd inline; `index.html` was
  11.9MB and nothing could be cached. Images and fonts belong in `assets/` as
  their own files.
- **Resize images before adding them.** Roughly twice their largest painted
  size, saved as WebP. The original hero shipped at 3600×2400 to fill a 470px
  box.
- **Every file in `assets/` must be referenced** — the check fails on orphans,
  so delete what a change stops using (it stays in git history).
- **`og:` URLs must stay absolute** (`https://parkh37t.github.io/portfolio/…`);
  everything else relative.
- **Do not delete `.nojekyll`.** Without it Pages runs the tree through Jekyll.

## Shipping

**Commit to `main`.** Pages serves it, so a commit anywhere else never reaches
the site. The cloud container checks out a per-session scratch branch
(`claude/…`) at startup; the SessionStart hook moves off it onto `main` when
the tree is clean and the branch holds nothing `main` lacks, and says so. If it
reports that it stayed put, deal with what it found — do not just commit there.
If you ever do land a commit on a scratch branch, fast-forward `main` onto it
and push `main`, rather than pushing the scratch branch.

Push to `main`; Pages redeploys in a minute or two.

Browsers keep `assets/site.css` and `site.js` for ten minutes. When a change has to show
at once, bump the `?v=` on their links in the four pages.

**`parkh37t.github.io` is blocked by this sandbox's egress proxy**, so the live
URL cannot be fetched from here — `npm run check` against the local server is
the real verification. Confirm the deploy landed through the API instead:

```sh
curl -sS -H "Authorization: Bearer $GITHUB_TOKEN" \
  "https://api.github.com/repos/parkh37t/portfolio/deployments?per_page=1"
# then .../deployments/<id>/statuses — look for state "success" on your sha
```

That same proxy blocks repository *settings* writes, so enabling Pages,
renaming branches, and similar have to be done by the user in the GitHub UI.

## History

The site started as a Claude Design export and was unbundled into static files;
`src/*.dc.html` and the conversion script were removed once Claude Design was
retired. index.html was then rebuilt from the Figma redesign. Recover earlier
states if ever needed:

```sh
git show 3994768:index.html                           # last pre-Figma index (timeline, AX SVG, plates)
git show 79bd489:'src/Park Jaeha Portfolio.dc.html'   # original design source
git show 32c04cf:tools/unbundle.mjs                   # the converter
```

`79bd489`'s bundled HTML still carries the full-resolution originals
(hero 3600×2400, portrait 1463×1955) as base64, for re-cropping.
