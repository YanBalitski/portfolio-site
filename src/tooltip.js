/* A label next to the pointer over project covers: "View Details", or "Coming Soon"
   for projects that have no case page yet. On touch screens only "Coming Soon" is
   shown, for a moment, where the cover was tapped. */
(function () {
  if (!document.querySelector('.card[data-tip]')) return;

  var tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);

  var mouse = null;
  var timer = 0;

  /* the card whose cover is under the point (the card's link lies on top of the picture) */
  function coverAt(x, y) {
    var el = document.elementFromPoint(x, y);
    var card = el && el.closest('.card[data-tip]');
    if (!card) return null;
    var r = card.querySelector('.card__cover').getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? card : null;
  }

  function show(card, x, y) {
    tip.textContent = card.getAttribute('data-tip');
    var left = x - tip.offsetWidth - 4;
    var top = y - tip.offsetHeight - 4;
    if (left < 4) left = x + 14; /* no room on the left of the pointer */
    if (top < 4) top = y + 18;
    tip.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    tip.classList.add('is-on');
  }

  function hide() { tip.classList.remove('is-on'); }

  function update() {
    var card = mouse && coverAt(mouse[0], mouse[1]);
    if (card) show(card, mouse[0], mouse[1]);
    else hide();
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    mouse = [e.clientX, e.clientY];
    update();
  });
  window.addEventListener('scroll', function () { if (mouse) update(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { mouse = null; hide(); });

  document.addEventListener('pointerup', function (e) {
    if (e.pointerType !== 'touch') return;
    var card = coverAt(e.clientX, e.clientY);
    clearTimeout(timer);
    if (!card || card.querySelector('.card__link')) return hide();
    show(card, e.clientX, e.clientY);
    timer = setTimeout(hide, 1500);
  });
})();
