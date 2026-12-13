#!/usr/bin/env node
// Checks the site the way GitHub Pages serves it, before you push.
//
// Pages publishes this repo as a PROJECT site, so every page loads from
// /portfolio/ rather than the domain root. That subpath is where path mistakes
// show up — an absolute /assets/... reference works locally and 404s in
// production — so the server below mounts the tree under /portfolio/ to match.
//
// Two passes:
//   static   every local reference resolves to a file that exists, and every
//            file in assets/ is reachable from somewhere. CSS url() resolves
//            against the stylesheet's own directory, not the document's, which
//            is the trap that breaks fonts when CSS moves between them.
//   runtime  each page loaded in Chromium (themed pages in both themes): no
//            script errors, no failed requests, images decoded, webfonts
//            actually applied, head tags present, every section ground in the
//            theme's tone, and no horizontal overflow on a phone viewport.
//
// Screenshots land in .check/ (untracked) — look at them to judge the design;
// this script only judges whether the page is broken.
//
// Usage: npm run check

import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'ax.html', 'ax-pl.html', 'archive.html', 'resume.html'];
// Pages that follow the dark/light theme. Each is loaded in both themes.
const THEMED = ['index.html', 'ax.html', 'ax-pl.html', 'archive.html'];
// The webfont each page must actually render in. Pages on assets/site.css use
// Noto Sans KR; the resume (an older export) still uses Pretendard.
const FONT = { 'resume.html': 'Pretendard' };
const fontFor = (page) => FONT[page] || 'Noto Sans KR';
// The resume is an A4 print document, not a phone layout.
const PHONE = PAGES.filter((p) => p !== 'resume.html');
const THEMES = ['dark', 'light'];
const MOUNT = '/portfolio/';
const PORT = 8123;
const SHOTS = path.join(ROOT, '.check');

// image-slot.js probes for this sidecar to restore images dropped in the
// Claude Design editor. Outside that editor it is absent by design, and the
// component falls back to the src in the markup.
const EXPECTED_MISSING = ['.image-slots.state.json'];

// A page far above this has almost certainly had something large inlined into
// it again — the state this site was rescued from was 12MB on first load.
const MAX_PAGE_BYTES = 1_500_000;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.gif': 'image/gif', '.json': 'application/json',
  '.md': 'text/markdown', '.txt': 'text/plain',
};

const failures = [];
const notes = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

// ── static pass ───────────────────────────────────────────────────────────

// Pull every local reference out of a file. `base` is the directory the file
// lives in, because that — not the document — is what a relative URL in it
// resolves against.
function localRefs(text, base) {
  const out = [];
  const add = (raw) => {
    const url = raw.trim().replace(/^['"]|['"]$/g, '').split(/[?#]/)[0];
    if (!url || /^(https?:|data:|mailto:|tel:|blob:|about:|#|\/\/)/.test(url)) return;
    out.push({ url, abs: path.join(base, url), rooted: url.startsWith('/') });
  };
  for (const m of text.matchAll(/(?:src|href)\s*=\s*"([^"]*)"/g)) add(m[1]);
  // srcset lists candidates as "url width, url width"; only the URLs count.
  for (const m of text.matchAll(/srcset\s*=\s*"([^"]*)"/g)) {
    for (const cand of m[1].split(',')) add(cand.trim().split(/\s+/)[0]);
  }
  for (const m of text.matchAll(/url\(\s*(['"]?[^)'"]+['"]?)\s*\)/g)) add(m[1]);
  // The runtime resolves its CDN imports (React, ReactDOM) through this map
  // instead of the network, so these assets are referenced by value only —
  // no tag points at them.
  for (const m of text.matchAll(/window\.__resources\s*=\s*(\{.*?\});/g)) {
    try { for (const v of Object.values(JSON.parse(m[1]))) add(v); } catch { /* not ours */ }
  }
  return out;
}

const reachable = new Set();

function staticPass() {
  const queue = PAGES.map((p) => ({ file: path.join(ROOT, p), label: p }));
  const seen = new Set(queue.map((q) => q.file));

  while (queue.length) {
    const { file, label } = queue.shift();
    const text = fs.readFileSync(file, 'utf8');

    for (const ref of localRefs(text, path.dirname(file))) {
      if (ref.rooted) {
        // Served from /portfolio/, a root-relative URL points outside the site.
        fail(label, `root-relative reference "${ref.url}" — must be relative, the site is served from ${MOUNT}`);
        continue;
      }
      if (!fs.existsSync(ref.abs)) {
        fail(label, `broken reference "${ref.url}" (resolves to ${path.relative(ROOT, ref.abs)}, which does not exist)`);
        continue;
      }
      reachable.add(path.relative(ROOT, ref.abs));
      // Follow stylesheets: their own url()s resolve against assets/, and that
      // difference is exactly what silently drops every webfont.
      if (ref.abs.endsWith('.css') && !seen.has(ref.abs)) {
        seen.add(ref.abs);
        queue.push({ file: ref.abs, label: path.relative(ROOT, ref.abs) });
      }
    }
  }

  const present = fs.readdirSync(path.join(ROOT, 'assets')).map((f) => `assets/${f}`);
  const orphans = present.filter((f) => !reachable.has(f));
  if (orphans.length) {
    fail('assets', `${orphans.length} file(s) nothing references: ${orphans.slice(0, 5).join(', ')}${orphans.length > 5 ? ' …' : ''}`);
  }
  notes.push(`static: ${reachable.size} references resolved, ${present.length} assets all reachable`);

  if (!fs.existsSync(path.join(ROOT, '.nojekyll'))) {
    fail('.nojekyll', 'missing — Pages would run the tree through Jekyll and drop files');
  }

  // Themed pages draw every colour through tokens, so a theme can swap them.
  // A literal colour cannot be swapped: it renders right in one theme and as
  // dark-on-dark or light-on-light in the other. (The resume is print-only and
  // keeps literals on purpose.)
  for (const page of THEMED) {
    const text = fs.readFileSync(path.join(ROOT, page), 'utf8');
    if (!text.includes('assets/site.css')) {
      fail(page, 'themed page does not load assets/site.css, where the theme tokens live');
      continue;
    }
    // The seven tokens in assets/site.css are the only colours. Any hex or
    // rgb() in the page's own styles bypasses them.
    const styles = [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"/g)].map((m) => m[1] || m[2]).join('\n');
    const literals = styles.match(/#[0-9a-f]{3,8}\b|rgba?\(\s*\d/gi) || [];
    if (literals.length) {
      fail(page, `${literals.length} literal colour(s) in page styles (${[...new Set(literals)].join(', ')}) — use var(--ink), var(--muted), var(--surface), var(--accent), var(--line), var(--paper), var(--tint) from assets/site.css`);
    }
  }
}

// ── runtime pass ──────────────────────────────────────────────────────────

function serve() {
  return http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]);
    if (!rel.startsWith(MOUNT)) { res.writeHead(404).end('outside site root'); return; }
    let file = path.join(ROOT, rel.slice(MOUNT.length));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
}

async function runtimePass(browser, server) {
  const runs = PAGES.flatMap((page) => (THEMED.includes(page) ? THEMES : [null]).map((theme) => ({ page, theme })));
  for (const { page, theme } of runs) {
    const label = theme ? `${page} [${theme}]` : page;
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // The page's head script reads the stored choice before first paint.
    if (theme) await ctx.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch {} }, theme);
    const tab = await ctx.newPage();
    const errors = [], missing = [];
    let bytes = 0;

    tab.on('pageerror', (e) => errors.push(String(e)));
    // Failed loads arrive here too, but without a URL to match against the
    // allowlist. The response/requestfailed handlers below already cover them
    // with the URL in hand, so drop the duplicate rather than misreport it.
    tab.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push(m.text());
    });
    tab.on('requestfailed', (r) => missing.push(r.url()));
    tab.on('response', async (r) => {
      if (r.status() >= 400) missing.push(r.url());
      try { bytes += (await r.body()).length; } catch { /* redirect or aborted */ }
    });

    await tab.goto(`http://localhost:${PORT}${MOUNT}${page === 'index.html' ? '' : page}`,
      { waitUntil: 'networkidle', timeout: 60_000 });
    await tab.waitForTimeout(2500);
    // The budget is for what a visitor pays before scrolling.
    const firstLoad = bytes;
    // Lazy images only load near the viewport. Walk the page so every one is
    // requested, then judge them all — an image that never arrives should fail.
    await tab.evaluate(async () => {
      document.documentElement.style.scrollBehavior = 'auto';
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
        scrollTo(0, y); await new Promise((r) => setTimeout(r, 120));
      }
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
      scrollTo(0, 0);
    });
    await tab.waitForLoadState('networkidle');

    const seen = await tab.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || '',
      ogUrl: document.querySelector('meta[property="og:url"]')?.content || '',
      images: [...document.images].map((i) => ({ src: i.currentSrc || i.src, ok: i.naturalWidth > 0 })),
      fontsLoaded: [...document.fonts].filter((f) => f.status === 'loaded').length,
      bodyFont: getComputedStyle(document.body).fontFamily,
      bundlerLeftovers: document.querySelectorAll('script[type^="__bundler"]').length,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      theme: document.documentElement.getAttribute('data-theme'),
      // Relative luminance of every section ground (or the page, if it has none).
      grounds: [...document.querySelectorAll('section[data-sec]')].concat(document.querySelector('section[data-sec]') ? [] : [document.body])
        .map((el) => {
          const [r, g, b] = getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number);
          const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
          return { id: el.id || el.tagName.toLowerCase(), L: 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) };
        }),
    }));

    fs.mkdirSync(SHOTS, { recursive: true });
    await tab.screenshot({ path: path.join(SHOTS, page.replace('.html', theme ? `-${theme}.png` : '.png')) });

    const unexpected = missing.filter((u) => !EXPECTED_MISSING.some((e) => u.endsWith(e)));
    if (unexpected.length) fail(label, `${unexpected.length} request(s) failed: ${unexpected.map((u) => u.replace(`http://localhost:${PORT}`, '')).join(', ')}`);
    if (errors.length) fail(label, `script error: ${errors[0]}`);
    if (!seen.title) fail(label, 'no <title>');
    if (!seen.description) fail(label, 'no meta description');
    if (!seen.ogUrl.startsWith('https://')) fail(label, `og:url must be absolute, got "${seen.ogUrl}"`);
    if (seen.bundlerLeftovers) fail(label, `${seen.bundlerLeftovers} leftover __bundler script tag(s)`);

    // A theme means every section sits on that theme's ground. A section that
    // stays put was missed by the tokens — no data-tone, or a literal colour.
    if (theme) {
      if (seen.theme !== theme) fail(label, `data-theme is "${seen.theme}", expected "${theme}"`);
      const wrong = seen.grounds.filter((g) => (theme === 'dark' ? g.L > 0.1 : g.L < 0.6));
      if (wrong.length) fail(label, `section ground not ${theme}: ${wrong.map((g) => `#${g.id} (L=${g.L.toFixed(2)})`).join(', ')}`);
    }

    const broken = seen.images.filter((i) => !i.ok);
    if (broken.length) fail(label, `${broken.length} image(s) failed to decode: ${broken.map((i) => i.src).join(', ')}`);

    // Zero loaded faces means the webfonts silently dropped — usually a url()
    // resolved against the wrong directory — and the page falls back to system
    // type while still looking superficially fine.
    if (seen.fontsLoaded === 0) fail(label, 'no webfonts loaded — check url() paths in assets/*.css');
    if (!seen.bodyFont.includes(fontFor(page))) fail(label, `body is not using ${fontFor(page)} (got ${seen.bodyFont})`);

    for (const href of new Set(seen.links)) {
      if (/^(https?:|mailto:|tel:|#)/.test(href) || !href) continue;
      if (!fs.existsSync(path.join(ROOT, href.split(/[?#]/)[0]))) fail(label, `link to missing page "${href}"`);
    }

    if (firstLoad > MAX_PAGE_BYTES) {
      fail(label, `${(firstLoad / 1024 / 1024).toFixed(1)}MB on first load, over the ${(MAX_PAGE_BYTES / 1024 / 1024).toFixed(1)}MB budget`);
    }

    notes.push(`${label}: ${(firstLoad / 1024).toFixed(0)}KB first load, ${seen.fontsLoaded} fonts, ${seen.images.length} images${theme ? `, ${seen.grounds.length} grounds ${theme}` : ''}`);
    await ctx.close();
  }

  // Phone width, where a fixed-width element would push the whole page sideways.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const page of PHONE) {
    const tab = await ctx.newPage();
    await tab.goto(`http://localhost:${PORT}${MOUNT}${page === 'index.html' ? '' : page}`, { waitUntil: 'networkidle', timeout: 60_000 });
    await tab.waitForTimeout(1500);
    const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await tab.screenshot({ path: path.join(SHOTS, page.replace('.html', '-mobile.png')), fullPage: true });
    if (overflow > 0) fail(`${page} @390px`, `${overflow}px of horizontal overflow`);
    // 360px (small Android) too: a fixed-width child that fits at 390 can still spill here.
    await tab.setViewportSize({ width: 360, height: 780 });
    await tab.waitForTimeout(300);
    const narrow = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (narrow > 0) fail(`${page} @360px`, `${narrow}px of horizontal overflow`);
    await tab.setViewportSize({ width: 390, height: 844 });
    await tab.waitForTimeout(300);

    // Back to top (assets/site.js): hidden at the top, shown once scrolled,
    // and a tap brings the page home.
    const top = await tab.evaluate(async () => {
      const b = document.querySelector('.totop');
      if (!b) return { missing: true };
      const shown = () => getComputedStyle(b).visibility === 'visible';
      document.documentElement.style.scrollBehavior = 'auto';
      const atTop = shown();
      scrollTo(0, 1600); await new Promise((r) => setTimeout(r, 400));
      const scrolled = shown();
      document.documentElement.style.scrollBehavior = '';
      b.click(); await new Promise((r) => setTimeout(r, 1500));
      return { atTop, scrolled, after: Math.round(scrollY) };
    });
    if (top.missing) fail(`${page} @390px`, 'no back-to-top button — is assets/site.js loaded?');
    else if (top.atTop || !top.scrolled || top.after > 4) fail(`${page} @390px`, `back-to-top broken: visible at top ${top.atTop}, visible after scrolling ${top.scrolled}, scrollY after tap ${top.after}`);
    await tab.close();
  }
  notes.push(`@390px and 360px: ${PHONE.join(', ')} — no horizontal overflow, back-to-top works`);
  await ctx.close();
}

// ── run ───────────────────────────────────────────────────────────────────

staticPass();

const server = serve();
await new Promise((r) => server.listen(PORT, r));
// Claude Code's web sandbox ships a Chromium that the npm playwright build may
// not match, and it cannot download its own. Point at the preinstalled binary
// when it is there; elsewhere let playwright resolve its own.
const preinstalled = '/opt/pw-browsers/chromium';
const executablePath = process.env.CHROMIUM_PATH
  || (fs.existsSync(preinstalled) ? preinstalled : undefined);

let browser;
try {
  browser = await chromium.launch({ executablePath });
  await runtimePass(browser, server);
} finally {
  await browser?.close();
  server.close();
}

for (const n of notes) console.log(`  ${n}`);
if (failures.length) {
  console.error(`\n✗ ${failures.length} problem(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`\n✓ site OK — screenshots in .check/`);
