/* Case videos play (muted, looped) only while they are on screen. */
(function () {
  var videos = document.querySelectorAll('video');
  if (!videos.length) return;
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.play().catch(function () {});
      else e.target.pause();
    });
  }, { rootMargin: '200px 0px' });
  videos.forEach(function (v) { v.muted = true; seen.observe(v); });
})();
