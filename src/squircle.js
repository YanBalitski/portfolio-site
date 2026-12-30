/*
 * Figma-style corner smoothing (100%, "iOS") for every rounded element.
 * The radius is taken from CSS border-radius, so CSS stays the single source of truth.
 * Curve math follows figma-squircle (MIT, © Tien Pham).
 * Circles (border-radius in %) and elements with their own shadow or filter are left alone.
 */
(function () {
  var SMOOTHING = 1;

  function path(w, h, radius) {
    var budget = Math.min(w, h) / 2;
    var R = Math.min(radius, budget);
    var s = Math.min(SMOOTHING, budget / R - 1);
    var p = Math.min((1 + SMOOTHING) * R, budget);
    var rad = Math.PI / 180;
    var arc = 90 * (1 - s);
    var l = Math.sin((arc / 2) * rad) * R * Math.SQRT2;
    var c = R * Math.tan(((90 - arc) / 4) * rad) * Math.cos(45 * s * rad);
    var d = c * Math.tan(45 * s * rad);
    var b = (p - l - c - d) / 3;
    var a = 2 * b;
    var f = function (strings) {
      var out = strings[0];
      for (var i = 1; i < arguments.length; i++) out += +arguments[i].toFixed(3) + strings[i];
      return out;
    };
    return [
      f`M ${w - p} 0`,
      f`c ${a} 0 ${a + b} 0 ${a + b + c} ${d}`,
      f`a ${R} ${R} 0 0 1 ${l} ${l}`,
      f`c ${d} ${c} ${d} ${b + c} ${d} ${a + b + c}`,
      f`L ${w} ${h - p}`,
      f`c 0 ${a} 0 ${a + b} ${-d} ${a + b + c}`,
      f`a ${R} ${R} 0 0 1 ${-l} ${l}`,
      f`c ${-c} ${d} ${-(b + c)} ${d} ${-(a + b + c)} ${d}`,
      f`L ${p} ${h}`,
      f`c ${-a} 0 ${-(a + b)} 0 ${-(a + b + c)} ${-d}`,
      f`a ${R} ${R} 0 0 1 ${-l} ${-l}`,
      f`c ${-d} ${-c} ${-d} ${-(b + c)} ${-d} ${-(a + b + c)}`,
      f`L 0 ${p}`,
      f`c 0 ${-a} 0 ${-(a + b)} ${d} ${-(a + b + c)}`,
      f`a ${R} ${R} 0 0 1 ${l} ${-l}`,
      f`c ${c} ${-d} ${b + c} ${-d} ${a + b + c} ${-d}`,
      'Z'
    ].join(' ');
  }

  function smooth(el) {
    var css = getComputedStyle(el);
    var value = css.borderTopLeftRadius;
    var radius = parseFloat(value);
    var w = el.offsetWidth;
    var h = el.offsetHeight;
    if (!radius || value.indexOf('%') > -1 || !w || !h) return;
    if (css.boxShadow !== 'none' || css.filter !== 'none') return;
    el.style.clipPath = "path('" + path(w, h, radius) + "')";
    el.setAttribute('data-squircle', '');
  }

  function start() {
    var seen = new WeakSet();
    var sizes = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { smooth(entry.target); });
    });
    function scan() {
      document.body.querySelectorAll('*').forEach(function (el) {
        if (seen.has(el) || !(el instanceof HTMLElement)) return;
        var css = getComputedStyle(el);
        if (!parseFloat(css.borderTopLeftRadius)) return;
        seen.add(el);
        sizes.observe(el, { box: 'border-box' });
      });
    }
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    // Breakpoints can add or change radii without touching the DOM.
    window.addEventListener('resize', function () {
      scan();
      document.querySelectorAll('[data-squircle]').forEach(smooth);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
