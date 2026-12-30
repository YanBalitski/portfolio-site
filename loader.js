/*
 * Loader: shown before a page opens and between pages.
 * A new phrase appears after every star fly-by; the loader closes at the end
 * of the first fly-by after the page has finished loading.
 */
(function () {
  var PHRASES = [
    'Drawing icons', 'Writing copy', 'Getting creative', 'Animating', 'Pixel pushing', 'UX tuning',
    'Kerning debates', 'Pixel nudging', 'Rounding corners', 'Layer naming', 'Spacing fixes',
    'Button testing', 'Micro-polish', 'Fine-tuning', 'System cleanup', 'Contrast checks',
    'Coffee break', 'Adding magic'
  ];
  var CYCLE = 1429;    // one fly-by (Figma motion "Loader", node 527:7522)
  var MAX_WAIT = 8000; // never hold the page longer than this

  var loader = document.getElementById('loader');
  if (!loader) return;
  var star = loader.querySelector('.loader__star');
  var text = loader.querySelector('.loader__text');
  var percent = loader.querySelector('.loader__percent');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var index = 0;
  try { index = (+sessionStorage.getItem('loader-phrase') || 0) % PHRASES.length; } catch (e) {}
  var loaded = document.readyState === 'complete';
  var started = performance.now();
  var shown = 0;
  var done = false;
  var frame;

  // [time, x] in px for the 24px star of the Figma frame; scaled to the real star size
  var PATH = [[0, -130], [.07, -29.788], [.14, -12.066], [.204, -10], [.21, -9.769], [.28, -7.073],
    [.3498, -4.377], [.4198, -1.681], [.4898, 1.015], [.5598, 3.711], [.6298, 6.407], [.6998, 9.103],
    [.723, 10], [.7698, 10.885], [.8398, 22.414], [.9098, 84.056], [.927, 130], [1, 130]];
  var EASE = 'cubic-bezier(.5, 0, .5, 1)';
  var animations = [];

  function fade(element, appear, leave, gone) {
    return element.animate([
      { offset: 0, opacity: 0, easing: EASE }, { offset: appear, opacity: 1 },
      { offset: leave, opacity: 1, easing: EASE }, { offset: gone, opacity: 0 },
      { offset: 1, opacity: 0 }
    ], { duration: CYCLE, fill: 'forwards' });
  }

  function stop() {
    animations.forEach(function (a) { a.onfinish = null; a.cancel(); });
    animations = [];
  }

  function play() {
    stop();
    phrase();
    if (still || !star.animate) return;
    var scale = star.getBoundingClientRect().width / 24 || 1;
    var move = star.animate(PATH.map(function (k) {
      return { offset: k[0], transform: 'translateX(' + k[1] * scale + 'px)' };
    }), { duration: CYCLE, fill: 'forwards' });
    animations = [move, fade(star, .0185, .9085, .927), fade(text, .082, .8786, .9158)];
    move.onfinish = function () {
      if (loaded) close();
      else play();
    };
  }

  function phrase() {
    text.textContent = PHRASES[index];
    index = (index + 1) % PHRASES.length;
    try { sessionStorage.setItem('loader-phrase', index); } catch (e) {}
  }

  function tick(now) {
    var time = (now - started) / CYCLE;
    var target = Math.min(loaded ? 100 : 90, time * 100);
    shown = Math.max(shown, Math.floor(target));
    percent.textContent = shown + '%';
    if (!done) frame = requestAnimationFrame(tick);
  }

  function close() {
    done = true;
    cancelAnimationFrame(frame);
    percent.textContent = '100%';
    loader.classList.add('is-done');
  }

  play();
  frame = requestAnimationFrame(tick);
  window.addEventListener('load', function () {
    loaded = true;
    if (still) close();
  });
  setTimeout(function () { loaded = true; }, MAX_WAIT);

  // Reduced motion (or a hidden tab) has no fly-by to wait for.
  setTimeout(function check() {
    if (done) return;
    if (loaded && (still || document.hidden)) close();
    else setTimeout(check, 500);
  }, CYCLE);

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    if (link.getAttribute('href').charAt(0) === '#') return;
    if (link.protocol !== location.protocol || link.host !== location.host) return;

    event.preventDefault();
    // Cover the page with a blank sheet; the fly-by starts on the next page.
    stop();
    percent.textContent = '0%';
    loader.classList.add('is-leaving');
    loader.classList.remove('is-done');
    setTimeout(function () { location.href = link.href; }, 320);
  });

  // Back/forward cache restores the page with the overlay still up.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) close();
  });
})();
