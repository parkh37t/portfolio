/* Shared behaviour for the pages on assets/site.css. Loaded with `defer`.
 * The theme itself is set by each page's inline head script, before paint. */
(function () {
  // Menu button (tablet and phone): opens the section links under the bar.
  var nav = document.querySelector('.nav');
  var burger = nav && nav.querySelector('.burger');
  if (burger) {
    var close = function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
  }

  // Back to top: a round button bottom-right that appears once the visitor has
  // scrolled most of a screen, and smooth-scrolls home (instantly if they ask
  // for reduced motion). Hidden with visibility, so it is out of the tab order
  // until it shows.
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'totop';
  btn.setAttribute('aria-label', '맨 위로 가기');
  btn.title = '맨 위로';
  btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4.5M4.5 10 10 4.5l5.5 5.5"/></svg>';
  document.body.appendChild(btn);

  var shown = false;
  function update() {
    var next = window.scrollY > Math.max(480, window.innerHeight * 0.75);
    if (next !== shown) {
      shown = next;
      btn.classList.toggle('is-visible', next);
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();

  btn.addEventListener('click', function () {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    // Keyboard users land on the first link at the top instead of on a
    // button that is about to disappear.
    var first = document.querySelector('.nav a');
    if (first) first.focus({ preventScroll: true });
  });
})();
