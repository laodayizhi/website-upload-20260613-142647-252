(function () {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
    });
  }

  var hero = document.querySelector('[data-hero]');

  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }

      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    start();
  }

  function applyVisibility(target) {
    var cards = Array.prototype.slice.call(target.querySelectorAll('.movie-card'));
    var visible = cards.filter(function (card) {
      return !card.classList.contains('is-hidden');
    }).length;
    var empty = document.querySelector('[data-empty-state]');

    if (empty) {
      empty.classList.toggle('is-visible', visible === 0);
    }
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  document.querySelectorAll('[data-search-input]').forEach(function (input) {
    var selector = input.getAttribute('data-search-target');
    var target = selector ? document.querySelector(selector) : document;

    if (!target) {
      return;
    }

    input.addEventListener('input', function () {
      var keyword = normalize(input.value);
      target.querySelectorAll('.movie-card').forEach(function (card) {
        var text = normalize(card.getAttribute('data-search-text'));
        card.classList.toggle('is-hidden', keyword !== '' && text.indexOf(keyword) === -1);
      });
      applyVisibility(target);
    });
  });

  document.querySelectorAll('[data-filter-target]').forEach(function (filterGroup) {
    var selector = filterGroup.getAttribute('data-filter-target');
    var target = selector ? document.querySelector(selector) : document;
    var buttons = Array.prototype.slice.call(filterGroup.querySelectorAll('[data-filter-field]'));

    if (!target) {
      return;
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var field = button.getAttribute('data-filter-field');
        var value = button.getAttribute('data-filter-value');

        buttons.forEach(function (item) {
          item.classList.toggle('is-active', item === button);
        });

        target.querySelectorAll('.movie-card').forEach(function (card) {
          if (field === 'all') {
            card.classList.remove('is-hidden');
            return;
          }

          card.classList.toggle('is-hidden', card.getAttribute('data-' + field) !== value);
        });
        applyVisibility(target);
      });
    });
  });
})();
