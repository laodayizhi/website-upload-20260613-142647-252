(function () {
  var video = document.getElementById('moviePlayer');
  var button = document.getElementById('playButton');
  var shell = document.querySelector('.video-shell');
  var src = typeof activeVideoSrc === 'string' ? activeVideoSrc : '';
  var attached = false;
  var hlsInstance = null;

  if (!video || !button || !shell || !src) {
    return;
  }

  function attachWithHls() {
    if (attached) {
      return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      attached = true;
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hlsInstance.loadSource(src);
      hlsInstance.attachMedia(video);
      attached = true;
      return;
    }

    video.src = src;
    attached = true;
  }

  function ensureHlsThenPlay() {
    if (video.canPlayType('application/vnd.apple.mpegurl') || window.Hls) {
      startPlayback();
      return;
    }

    var loader = document.createElement('script');
    loader.src = 'https://cdn.jsdelivr.net/npm/hls.js@latest';
    loader.onload = startPlayback;
    loader.onerror = startPlayback;
    document.head.appendChild(loader);
  }

  function startPlayback() {
    attachWithHls();
    shell.classList.add('is-playing');
    button.setAttribute('hidden', 'hidden');
    var promise = video.play();

    if (promise && typeof promise.catch === 'function') {
      promise.catch(function () {
        button.removeAttribute('hidden');
        shell.classList.remove('is-playing');
      });
    }
  }

  button.addEventListener('click', ensureHlsThenPlay);

  video.addEventListener('click', function () {
    if (video.paused) {
      ensureHlsThenPlay();
    }
  });

  video.addEventListener('play', function () {
    shell.classList.add('is-playing');
    button.setAttribute('hidden', 'hidden');
  });

  video.addEventListener('pause', function () {
    if (!video.ended) {
      button.removeAttribute('hidden');
      shell.classList.remove('is-playing');
    }
  });

  window.addEventListener('pagehide', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
  });
})();
