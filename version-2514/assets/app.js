(function () {
    function qs(selector, scope) {
        return (scope || document).querySelector(selector);
    }

    function qsa(selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    var toggle = qs('[data-mobile-toggle]');
    var mobileNav = qs('[data-mobile-nav]');

    if (toggle && mobileNav) {
        toggle.addEventListener('click', function () {
            mobileNav.classList.toggle('is-open');
        });
    }

    qsa('[data-search-form]').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var input = qs('input[name="q"]', form);
            var query = input ? input.value.trim() : '';
            var target = './search.html';
            if (query) {
                target += '?q=' + encodeURIComponent(query);
            }
            window.location.href = target;
        });
    });

    var slides = qsa('[data-hero-slide]');
    var dots = qsa('[data-hero-dot]');
    var activeIndex = 0;

    function activateHero(index) {
        if (!slides.length) {
            return;
        }
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach(function (slide, current) {
            slide.classList.toggle('is-active', current === activeIndex);
        });
        dots.forEach(function (dot, current) {
            dot.classList.toggle('is-active', current === activeIndex);
        });
    }

    dots.forEach(function (dot, index) {
        dot.addEventListener('click', function () {
            activateHero(index);
        });
    });

    if (slides.length > 1) {
        window.setInterval(function () {
            activateHero(activeIndex + 1);
        }, 5600);
    }

    var filterInput = qs('[data-filter-input]');
    var filterSelects = qsa('[data-filter-select]');
    var filterButtons = qsa('[data-filter-value]');
    var cards = qsa('[data-card]');
    var empty = qs('[data-empty]');
    var resultCount = qs('[data-result-count]');

    function currentFilter() {
        var chosen = {};
        filterSelects.forEach(function (select) {
            chosen[select.getAttribute('data-filter-select')] = normalize(select.value);
        });
        filterButtons.forEach(function (button) {
            if (button.classList.contains('is-active')) {
                chosen[button.getAttribute('data-filter-name')] = normalize(button.getAttribute('data-filter-value'));
            }
        });
        return chosen;
    }

    function applyFilters() {
        if (!cards.length) {
            return;
        }
        var query = normalize(filterInput ? filterInput.value : '');
        var chosen = currentFilter();
        var shown = 0;

        cards.forEach(function (card) {
            var haystack = normalize([
                card.getAttribute('data-title'),
                card.getAttribute('data-region'),
                card.getAttribute('data-type'),
                card.getAttribute('data-year'),
                card.getAttribute('data-genre'),
                card.getAttribute('data-tags')
            ].join(' '));
            var matched = !query || haystack.indexOf(query) !== -1;

            Object.keys(chosen).forEach(function (name) {
                var value = chosen[name];
                if (value && value !== 'all') {
                    var cardValue = normalize(card.getAttribute('data-' + name));
                    if (cardValue.indexOf(value) === -1) {
                        matched = false;
                    }
                }
            });

            card.style.display = matched ? '' : 'none';
            if (matched) {
                shown += 1;
            }
        });

        if (empty) {
            empty.classList.toggle('is-visible', shown === 0);
        }
        if (resultCount) {
            resultCount.textContent = shown ? '筛选结果' : '暂无匹配';
        }
    }

    if (filterInput || filterSelects.length || filterButtons.length) {
        if (filterInput) {
            var params = new URLSearchParams(window.location.search);
            var query = params.get('q');
            if (query) {
                filterInput.value = query;
            }
            filterInput.addEventListener('input', applyFilters);
        }

        filterSelects.forEach(function (select) {
            select.addEventListener('change', applyFilters);
        });

        filterButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                var name = button.getAttribute('data-filter-name');
                filterButtons.forEach(function (item) {
                    if (item.getAttribute('data-filter-name') === name) {
                        item.classList.remove('is-active');
                    }
                });
                button.classList.add('is-active');
                applyFilters();
            });
        });

        applyFilters();
    }
})();
