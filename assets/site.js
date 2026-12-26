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


  // Main-page motion (only when the head script set html.motion, i.e. the
  // visitor has not asked for reduced motion).
  if (document.documentElement.classList.contains('motion')) {
    // Sticky notes: cut-outs for the board arrangement this width uses (same
    // breakpoints as site.css). [x, y, w, h] in % of the board image, from
    // the Figma "열정 노트 보드" / "키워드" frames.
    var NOTES = {
      desk: [[1.5,1.28,31.93,10.6],[33.99,1.28,31.97,11.27],[66.47,1.28,31.82,10.7],[1.96,11.61,31.61,7.91],[66.78,11.94,31.55,9.9],[34.6,12.28,31.41,19.33],[2.42,19.72,31.58,12.12],[1.96,32.28,64.24,18.73],[66.32,22.28,31.71,8.15],[66.47,30.39,31.98,11.49],[66.63,41.61,31.8,8.38],[66.78,49.72,31.81,10.37],[2.27,50.72,31.7,10.8],[34.76,50.72,31.55,9.9],[66.17,60.06,31.41,9.67],[33.99,61.06,31.56,10.57],[1.81,61.72,31.7,10.8],[66.63,70.39,32,14.81],[34.45,72.06,32.19,15.04],[2.27,72.72,32.19,15.04],[67.09,85.17,31.98,14.26],[33.83,86.83,31.74,12.36],[1.65,87.5,31.57,11.46]],
      tab: [[1.28,1.37,32.01,9.16],[33.89,1.37,32.03,9.64],[66.51,1.37,32.03,11.62],[1.68,10.1,31.85,8.59],[34.3,10.57,31.92,21.32],[66.91,12.84,31.67,13.74],[2.09,18.82,31.82,13.08],[1.68,32.32,64.59,20.3],[66.38,27.3,31.93,8.88],[66.51,36.02,32.05,9.88],[66.64,45.46,32.01,9.16],[1.82,52.15,31.93,8.88],[34.43,52.15,31.86,9.06],[67.05,54.18,31.76,8.3],[1.28,60.87,31.67,10.39],[33.89,61.35,31.8,11.4],[66.51,62.9,31.92,11.69],[1.68,71.98,32.1,13.65],[34.3,73.18,32.24,13.94],[66.91,74.73,32.35,16.33],[2.09,85.48,32.11,14.01],[33.76,86.68,31.94,12.53],[66.38,90.62,31.76,8.3]],
      key: [[1.69,1.31,96.63,60.12],[1.69,64.15,47.47,33.19],[50.84,64.15,47.47,34.54]]
    };
    var board = document.querySelector('.board');
    if (board && 'IntersectionObserver' in window) {
      var kind = function () {
        return matchMedia('(min-width:1360px)').matches ? 'desk' : matchMedia('(max-width:719px)').matches ? 'key' : 'tab';
      };
      var k = kind();
      var set = document.createElement('div');
      set.className = 'board__set board__set--' + k;
      set.setAttribute('aria-hidden', 'true');
      set.innerHTML = '<span class="board__cover"></span>' + NOTES[k].map(function (r, i) {
        // each note lands with its own small tilt; the big keyword notes tilt less
        var a = (r[2] > 50 ? 0.35 : 0.6 + ((i * 37) % 7) / 10) * (i % 2 ? 1 : -1);
        return '<span class="board__note" style="--x:' + r[0] + ';--y:' + r[1] + ';--w:' + r[2] + ';--h:' + r[3] +
          ';--a:' + a.toFixed(2) + ';--in:' + (0.1 + i * 0.05).toFixed(2) + 's"></span>';
      }).join('');
      board.appendChild(set);

      var remove = function () { set.remove(); removeEventListener('resize', onResize); };
      var onResize = function () { if (kind() !== k) remove(); };
      addEventListener('resize', onResize, { passive: true });

      // Start once the board image is there and any of the board is on screen
      // (a covered board peeking in at the bottom would read as a blank box); when
      // the last note is on, fade the layer out to the still image.
      var loaded = false, seen = false;
      var start = function () {
        if (!loaded || !seen) return;
        set.classList.add('is-on');
        setTimeout(function () { set.classList.add('is-done'); }, NOTES[k].length * 50 + 850);
        setTimeout(remove, NOTES[k].length * 50 + 1250);
      };
      var url = /url\("?([^")]+)"?\)/.exec(getComputedStyle(board).backgroundImage);
      var img = new Image();
      img.onload = img.onerror = function () { loaded = true; start(); };
      if (url) img.src = url[1]; else loaded = true;
      var bio = new IntersectionObserver(function (entries) {
        if (entries[entries.length - 1].isIntersecting) { bio.disconnect(); seen = true; start(); }
      });
      bio.observe(board);
    }

    // The spark on the step line (tablet widths, see site.css): the first run
    // waits until the steps have come up, later runs start at once.
    var steps = document.querySelector('.schema .flow');
    if (steps && 'IntersectionObserver' in window) {
      var ran = false;
      new IntersectionObserver(function (entries) {
        var on = entries[entries.length - 1].isIntersecting;
        if (on) steps.style.setProperty('--wait', ran ? '.3s' : '1.8s');
        steps.classList.toggle('is-run', on);
        if (on) ran = true;
      }, { threshold: 0.6 }).observe(steps);
    }

    // Section 01: the effects run while a block is in the middle of the screen.
    if ('IntersectionObserver' in window) {
      var play = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.target.classList.toggle('is-run', e.isIntersecting); });
      }, { rootMargin: '-22% 0px -22% 0px' });
      document.querySelectorAll('#ax .axmap, #ax .others, #ax .duo, #ax .shot--office').forEach(function (el) { play.observe(el); });
    }

    // Fade sections up as they come into view.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll('.home main .sec__head, .home .stats > *, .home .axmap, #ax .others li, #ax .way__title, #ax .duo, #ax figure, #ax .feature, .home .case, .home .career, .home .about, .home .reach__in')
        .forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
    }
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
