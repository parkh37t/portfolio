# CLAUDE.md

Jaeha Park's personal portfolio, published at **https://parkh37t.github.io/portfolio/**.

## What this repo is

Hand-editable HTML pages plus the assets they load. There is **no build
step**: the files in the repo root are exactly what GitHub Pages serves. Edit
them, verify, push to `main`, done.

```
index.html      메인 포트폴리오 (반응형)
ax.html         AX 레퍼런스 허브 — AI 에이전트로 만든 결과물 10건
ax-pl.html      AX 레퍼런스 01 — 본부 손익 및 프로젝트 관리 (화면·프로세스)
archive.html    프로젝트 아카이브 40건 (2000–2027)
resume.html     A4 인쇄용 이력서 (2페이지)
assets/site.css         shared styles + colour tokens for every page but the resume
assets/site.js          shared behaviour (back-to-top button), loaded with defer
assets/noto-sans-kr.css Noto Sans KR @font-face (one woff2 per unicode subset)
assets/pretendard.css   Pretendard @font-face, used by the resume
assets/         fonts, images, scripts
.nojekyll       tells Pages to serve the tree as-is
tools/check.mjs the verification harness (npm run check)
```

There are two generations of page:

- **index.html, ax.html, ax-pl.html, archive.html** — plain HTML +
  `assets/site.css` + `assets/site.js`, no runtime, no inline colours. Built
  from the Figma redesign (below); the archive has no frame of its own and
  reuses the AX pages' parts (bar, tint intro, `.area` headers) plus a
  `table.ledger`. Copy lives in the markup; layout and components live in
  `site.css`.
- **resume.html** — the older Claude Design export, unbundled. Print-only A4,
  Pretendard, inline styles, accent `:root{--accent:#1B44FE}` in its `<style>`.
  `{{ ... }}` bindings, `<image-slot>`, and `sc-camel-on-click` attributes are
  handled at runtime by scripts in `assets/`; leave them alone when editing
  markup. The runtime keeps `class`, `data-*`, `aria-*`, inline `<svg>` and
  `var()` in inline styles intact.

## Design source (Figma)

The current design is the Figma file `8YEkjKO8ZmNOWwRcGXxyUt`, page
"[NEW] 리디자인 — 현 사이트 개선안" (node `7:160`):

| Figma frame | node | page |
| --- | --- | --- |
| 리디자인 — 라이트 모드 1440 | `7:186` | index.html (light) |
| 리디자인 — 다크 모드 1440 | `25:465` | index.html (dark) |
| AX 레퍼런스 허브 (라이트) | `23:262` | ax.html |
| AX 레퍼런스 — 손익 및 프로젝트 관리 (라이트) | `21:262` | ax-pl.html |
| 아카이브 — 프로젝트 아카이브 (라이트) | `51:364` | archive.html |
| 리디자인 — 라이트 모드 390 (휴대폰) | `53:653` | index.html at 390px |
| 컴포넌트 — 리디자인 | `7:161` | case card, AI·AX card, 맨 위로 버튼 (`50:366`), 아카이브 행 (`50:367`), 대표 사례 카드 — 모바일 (`55:656`) |

The file was synced to the site at commit `9bfe492` (Figma version "사이트
현행화 — 연락 영역·아카이브·맨 위로·휴대폰 390"): the contact section with the
suit photo, masked career line, back-to-top, archive and phone frames. When
the site changes in a way a designer would need, update the matching frame
too — the dark frame follows the light one through the `포트폴리오 색상`
collection's 다크 mode, so build in the light frame and clone across.

Only the main page has a phone frame; other tablet and phone layouts are ours
(breakpoints 1180 / 1023 / 719 / 559 in `site.css`). Figma asset downloads come
from `www.figma.com` and `upload_assets` posts to `mcp.figma.com`; both are in
this environment's allowed hosts.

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
screenshots are `●`. Keep new copy and screenshots the same way. (resume.html
predates this and still uses full names; it is the document sent on request.)

## Themes (dark / light)

Every page except the resume follows a theme. The head script sets
`html[data-theme]` before first paint: the visitor's stored pick in
`localStorage.theme`, else the OS preference. index.html (nav) and
archive.html (bar) have the segmented toggle (`[data-set-theme="light|dark"]`);
the pick carries to every page.

**Redesigned pages** use seven tokens, defined once in `site.css` from the
Figma variables, light then dark:

| token | light | dark | role |
| --- | --- | --- | --- |
| `--ink` | `#0a0a0a` | `#eceae5` | text, rules |
| `--muted` | `#5e5d58` | `#9d9b95` | secondary text |
| `--surface` | `#fff` | `#171a20` | cards; text on accent |
| `--accent` | `#1b44fe` | `#7b93ff` | blue |
| `--line` | `#d9d6ce` | `#2b2f37` | hairlines, borders |
| `--paper` | `#f4f2ed` | `#0f1115` | page ground |
| `--tint` | `#eef1ff` | `#131a30` | blue-tinted sections |

The whole page swaps; there are no per-section tones. Write colours only as
`var(--token)`. Every `<section data-sec>` needs its own background (paper,
tint or surface) — the check measures it.

`npm run check` fails on a literal colour in a themed page's own styles, and
loads each themed page in both themes, failing if any section ground is the
wrong tone.

## Visuals and how to maintain them

- **Portrait** (`assets/portrait-800.webp`) — 800×533 WebP *with alpha*: the
  dissolve fades to transparent, so the same file works on both grounds. Keep
  the alpha if it is ever replaced.
- **Suit photo** (`assets/portrait-suit-720.webp`, 720×962) — the full-length
  photo in the contact section (`.about`), shown black-and-white by a CSS
  `grayscale` filter, so the file itself stays in colour. Made from the
  1463×1955 original kept in `79bd489`'s bundle. The contact section follows
  the pre-Figma footer's composition: cover 04 → photo + motto/bio/quote →
  call to action with email / LinkedIn / résumé buttons → foot with the
  clubschool badge.
- **Hero pipeline card** (`.pipe`) and **P&L mock** (`.mock`, a stand-in
  dashboard with no real numbers) are pure HTML/CSS on the tokens.
- **AX screenshots** — `assets/ax-*-1568.webp` and `-800.webp`, from Figma,
  served through `srcset`, lazy-loaded. Same 2.1:1 ratio everywhere
  (1568×744). `ax-pl-cost` is used twice: hub card 01 and screen 1 of ax-pl.
- **Theme icons** are inline SVG with `currentColor`, so the active state
  colours them.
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
