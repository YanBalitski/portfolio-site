/* Full-screen viewer for case pictures and videos (Figma 669:8496 desktop, 669:9086 mobile).
   Desktop: the pointer turns into the "Close" button, a click anywhere closes.
   Touch: the button sits under the picture, a tap on empty space closes,
   two fingers zoom in and the picture springs back when they are lifted. */
(function () {
  var shots = document.querySelectorAll('.case__content .shot');
  if (!shots.length) return;

  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var CROSS = '<svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';

  var viewer = document.createElement('div');
  viewer.className = 'viewer';
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.setAttribute('aria-label', 'Full screen view');
  viewer.innerHTML = '<div class="viewer__stage"><div class="viewer__media"></div>' +
    '<button type="button" class="viewer__close">' + CROSS + '<span>Close</span></button></div>';
  document.body.appendChild(viewer);

  var stage = viewer.firstChild;
  var box = stage.firstChild;
  var button = stage.lastChild;
  var opener = null;
  var pinched = 0;

  function place(x, y) {
    button.style.transform = 'translate(' + Math.round(x - button.offsetWidth / 2) + 'px,' + Math.round(y - button.offsetHeight / 2) + 'px)';
    button.classList.add('is-placed');
  }

  function ratio(w, h) {
    if (w && h) viewer.style.setProperty('--ratio', w / h);
  }

  function open(shot, x, y) {
    var video = shot.querySelector('video');
    var image = shot.querySelector('img');
    var media;
    if (video) {
      media = document.createElement('video');
      media.muted = media.loop = media.autoplay = true;
      media.setAttribute('playsinline', '');
      if (video.poster) media.poster = video.poster;
      var time = video.currentTime;
      media.addEventListener('loadedmetadata', function () {
        ratio(media.videoWidth, media.videoHeight);
        media.currentTime = time;
      });
      media.src = video.currentSrc || video.src;
    } else if (image) {
      media = document.createElement('img');
      media.alt = image.alt;
      media.draggable = false;
      media.addEventListener('load', function () { ratio(media.naturalWidth, media.naturalHeight); });
      media.src = image.currentSrc || image.src;
    } else {
      return;
    }
    /* the size of the original, or of the tile until the original has loaded */
    ratio(shot.offsetWidth, shot.offsetHeight);
    if (video) ratio(video.videoWidth, video.videoHeight);
    else ratio(image.naturalWidth, image.naturalHeight);

    opener = shot;
    box.classList.remove('is-back');
    box.style.transform = '';
    box.textContent = '';
    box.appendChild(media);
    button.classList.remove('is-placed');
    button.style.transform = '';
    viewer.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    if (fine.matches) {
      if (x || y) place(x, y);
      else place(window.innerWidth / 2, window.innerHeight - 40);
    }
    button.focus({ preventScroll: true });
    if (media.play) media.play().catch(function () {});
  }

  function close() {
    if (!opener) return;
    var from = opener;
    opener = null;
    viewer.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    var video = box.querySelector('video');
    if (video) video.pause();
    from.focus({ preventScroll: true });
  }

  shots.forEach(function (shot) {
    if (!shot.querySelector('img, video')) return;
    shot.classList.add('shot--open');
    shot.tabIndex = 0;
    shot.setAttribute('role', 'button');
    shot.setAttribute('aria-label', 'Open full screen');
    shot.addEventListener('click', function (e) { open(shot, e.clientX, e.clientY); });
    shot.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open(shot);
    });
  });

  viewer.addEventListener('click', function (e) {
    if (Date.now() - pinched < 500) return; /* lifting the fingers is not a tap */
    if (!fine.matches && box.contains(e.target)) return;
    close();
  });
  viewer.addEventListener('pointermove', function (e) {
    if (fine.matches && e.pointerType !== 'touch') place(e.clientX, e.clientY);
  });
  document.addEventListener('keydown', function (e) {
    if (!opener) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); button.focus(); }
  });

  /* two fingers: the picture follows them and returns to its place when they are lifted */
  var start = null;
  function middle(t) { return [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2]; }
  function spread(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }

  viewer.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 2) return;
    var rect = box.getBoundingClientRect();
    start = { distance: spread(e.touches), at: middle(e.touches) };
    box.classList.remove('is-back');
    box.style.transform = '';
    box.style.transformOrigin = (start.at[0] - rect.left) + 'px ' + (start.at[1] - rect.top) + 'px';
    viewer.classList.add('is-zooming');
  }, { passive: true });

  viewer.addEventListener('touchmove', function (e) {
    e.preventDefault(); /* neither the page behind nor the browser zoom may move */
    if (!start || e.touches.length !== 2) return;
    var scale = Math.max(1, Math.min(5, spread(e.touches) / start.distance));
    var at = middle(e.touches);
    box.style.transform = 'translate(' + (at[0] - start.at[0]) + 'px,' + (at[1] - start.at[1]) + 'px) scale(' + scale + ')';
    pinched = Date.now();
  }, { passive: false });

  function release(e) {
    if (!start || e.touches.length >= 2) return;
    start = null;
    pinched = Date.now();
    box.classList.add('is-back');
    box.style.transform = '';
    viewer.classList.remove('is-zooming');
  }
  viewer.addEventListener('touchend', release);
  viewer.addEventListener('touchcancel', release);
  /* iOS Safari zooms the page on a pinch regardless of touch-action */
  viewer.addEventListener('gesturestart', function (e) { e.preventDefault(); });
})();
