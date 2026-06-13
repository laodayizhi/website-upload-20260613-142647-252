(function () {
    window.setupMoviePlayer = function (source, elementId) {
        var video = document.getElementById(elementId);
        if (!video) {
            return;
        }

        var shell = video.closest('.player-shell');
        var button = shell ? shell.querySelector('.player-cover-button') : null;
        var status = shell ? shell.querySelector('.player-status') : null;
        var hls = null;

        function setStatus(text) {
            if (status) {
                status.textContent = text || '';
            }
        }

        function startPlayback() {
            var playPromise = video.play();
            if (playPromise && typeof playPromise.then === 'function') {
                playPromise.catch(function () {
                    setStatus('点击画面继续播放');
                });
            }
        }

        function hideButton() {
            if (button) {
                button.classList.add('is-hidden');
            }
        }

        function showButton() {
            if (button && video.paused) {
                button.classList.remove('is-hidden');
            }
        }

        if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hls.attachMedia(video);
            hls.on(window.Hls.Events.MEDIA_ATTACHED, function () {
                hls.loadSource(source);
            });
            hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                setStatus('');
            });
            hls.on(window.Hls.Events.ERROR, function (event, data) {
                if (data && data.fatal) {
                    setStatus('播放暂时不可用');
                    if (hls) {
                        hls.destroy();
                    }
                }
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = source;
        } else {
            setStatus('播放暂时不可用');
        }

        if (button) {
            button.addEventListener('click', function () {
                hideButton();
                startPlayback();
            });
        }

        video.addEventListener('click', function () {
            if (video.paused) {
                hideButton();
                startPlayback();
            }
        });

        video.addEventListener('play', function () {
            hideButton();
            setStatus('');
        });

        video.addEventListener('pause', function () {
            showButton();
        });

        video.addEventListener('error', function () {
            setStatus('播放暂时不可用');
        });

        window.addEventListener('beforeunload', function () {
            if (hls) {
                hls.destroy();
            }
        });
    };
})();
