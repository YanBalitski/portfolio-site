/* "To the top" shows up at the bottom of the screen once the menu is out of view. */
(function () {
  var header = document.querySelector('.header');
  var button = document.querySelector('.to-top');
  if (!header || !button) return;
  new IntersectionObserver(function (entries) {
    button.classList.toggle('is-visible', !entries[0].isIntersecting);
  }).observe(header);
})();
