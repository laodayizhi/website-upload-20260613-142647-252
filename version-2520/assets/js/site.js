(function () {
  var body = document.body;
  var toggle = document.querySelector('.nav-toggle');
  var mobileNav = document.querySelector('.mobile-nav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
      body.classList.toggle('nav-open', mobileNav.classList.contains('is-open'));
    });
  }

  function setupCarousel(root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.hero-dot'));
    if (slides.length < 2) {
      return;
    }
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }

    function start() {
      clearInterval(timer);
      timer = setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        show(i);
        start();
      });
    });

    root.addEventListener('mouseenter', function () {
      clearInterval(timer);
    });

    root.addEventListener('mouseleave', start);
    start();
  }

  document.querySelectorAll('.js-hero-carousel').forEach(setupCarousel);

  function normalize(value) {
    return (value || '').toString().trim().toLowerCase();
  }

  function setupFilters(scope) {
    var search = scope.querySelector('.js-search');
    if (!search) {
      return;
    }
    var typeFilter = scope.querySelector('.js-type-filter');
    var yearFilter = scope.querySelector('.js-year-filter');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.movie-card'));

    function apply() {
      var query = normalize(search.value);
      var typeValue = normalize(typeFilter ? typeFilter.value : '');
      var yearValue = normalize(yearFilter ? yearFilter.value : '');

      cards.forEach(function (card) {
        var filterText = normalize(card.getAttribute('data-filter'));
        var matched = true;
        if (query && filterText.indexOf(query) === -1) {
          matched = false;
        }
        if (typeValue && filterText.indexOf(typeValue) === -1) {
          matched = false;
        }
        if (yearValue && filterText.indexOf(yearValue) === -1) {
          matched = false;
        }
        card.classList.toggle('is-filtered-out', !matched);
      });
    }

    search.addEventListener('input', apply);
    if (typeFilter) {
      typeFilter.addEventListener('change', apply);
    }
    if (yearFilter) {
      yearFilter.addEventListener('change', apply);
    }
  }

  document.querySelectorAll('.filter-panel').forEach(function (panel) {
    setupFilters(panel);
  });

  function setupPlayer(player) {
    var video = player.querySelector('video');
    var cover = player.querySelector('.player-cover');
    var button = player.querySelector('.player-start');
    if (!video || !cover || !button) {
      return;
    }
    var stream = video.getAttribute('data-stream');
    var ready = false;
    var hls = null;

    function loadVideo() {
      if (ready || !stream) {
        return;
      }
      ready = true;
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = stream;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        hls.loadSource(stream);
        hls.attachMedia(video);
      } else {
        video.src = stream;
      }
    }

    function playVideo(event) {
      if (event) {
        event.preventDefault();
      }
      loadVideo();
      video.controls = true;
      cover.classList.add('is-hidden');
      var action = video.play();
      if (action && typeof action.catch === 'function') {
        action.catch(function () {
          cover.classList.remove('is-hidden');
        });
      }
    }

    cover.addEventListener('click', playVideo);
    button.addEventListener('click', playVideo);
    video.addEventListener('play', function () {
      cover.classList.add('is-hidden');
    });
    video.addEventListener('ended', function () {
      cover.classList.remove('is-hidden');
    });

    window.addEventListener('beforeunload', function () {
      if (hls && typeof hls.destroy === 'function') {
        hls.destroy();
      }
    });
  }

  document.querySelectorAll('.js-player').forEach(setupPlayer);
})();
