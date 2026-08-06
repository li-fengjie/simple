/* ============================================
   我要大学答案 · 介绍首页交互
   ============================================ */
(function () {
    'use strict';

    /* ---------- 移动端菜单 ---------- */
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');

    function closeMenu() {
        navToggle && navToggle.classList.remove('active');
        navLinks && navLinks.classList.remove('open');
        navToggle && navToggle.setAttribute('aria-expanded', 'false');
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function () {
            var open = navLinks.classList.toggle('open');
            navToggle.classList.toggle('active', open);
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        navLinks.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', closeMenu);
        });
        document.addEventListener('click', function (e) {
            if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
                closeMenu();
            }
        });
    }

    /* ---------- 导航滚动效果 ---------- */
    var nav = document.getElementById('nav');
    function onScrollNav() {
        if (window.scrollY > 20) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    }
    onScrollNav();
    window.addEventListener('scroll', onScrollNav, { passive: true });

    /* ---------- 滚动揭示动画 ---------- */
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- 数字滚动计数 ---------- */
    function animateCount(el) {
        var target = parseFloat(el.getAttribute('data-count')) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var decimal = parseInt(el.getAttribute('data-decimal') || '0', 10);
        var duration = 1600;
        var start = null;

        function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

        function step(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var val = target * easeOut(p);
            var text = decimal > 0 ? val.toFixed(decimal) : Math.floor(val).toString();
            el.textContent = text + suffix;
            if (p < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = (decimal > 0 ? target.toFixed(decimal) : target) + suffix;
            }
        }
        requestAnimationFrame(step);
    }

    var statNums = document.querySelectorAll('.stat-num');
    if ('IntersectionObserver' in window) {
        var statIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    statIO.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        statNums.forEach(function (el) { statIO.observe(el); });
    } else {
        statNums.forEach(function (el) {
            el.textContent = (el.getAttribute('data-count')) + (el.getAttribute('data-suffix') || '');
        });
    }

    /* ---------- 生成伪二维码图案（兜底用，真实小程序码图片会覆盖） ---------- */
    var qrGrids = document.querySelectorAll('.qr-grid');
    if (qrGrids.length) {
        var N = 21;
        function rand(x, y) {
            var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
            return s - Math.floor(s);
        }
        function inFinder(x, y) {
            var blocks = [[0, 0], [N - 7, 0], [0, N - 7]];
            for (var b = 0; b < blocks.length; b++) {
                var dx = x - blocks[b][0], dy = y - blocks[b][1];
                if (dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6) {
                    if (dx === 0 || dx === 6 || dy === 0 || dy === 6) return true;
                    if (dx === 1 || dx === 5 || dy === 1 || dy === 5) return false;
                    return true;
                }
            }
            return null;
        }
        function buildPattern() {
            var frag = document.createDocumentFragment();
            var c = (N - 1) / 2;
            for (var y = 0; y < N; y++) {
                for (var x = 0; x < N; x++) {
                    var finder = inFinder(x, y);
                    var on;
                    if (finder !== null) {
                        on = finder;
                    } else if (Math.abs(x - c) <= 2 && Math.abs(y - c) <= 2) {
                        on = false;
                    } else {
                        on = rand(x, y) > 0.55;
                    }
                    var cell = document.createElement('i');
                    if (!on) cell.style.background = 'transparent';
                    frag.appendChild(cell);
                }
            }
            return frag;
        }
        qrGrids.forEach(function (grid) { grid.appendChild(buildPattern()); });
    }

    /* ---------- 教材分类 Tab 切换 ---------- */
    var bookTabs = document.querySelectorAll('.book-tabs .bt');
    var bookCards = document.querySelectorAll('.books-grid .book-card');
    if (bookTabs.length && bookCards.length) {
        bookTabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var cat = tab.getAttribute('data-tab');
                bookTabs.forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
                bookCards.forEach(function (card) {
                    if (card.classList.contains('book-more')) return;
                    var cats = (card.getAttribute('data-cat') || '').split(' ');
                    if (cat === 'hot' || cats.indexOf(cat) !== -1) {
                        card.style.display = 'flex';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    /* ---------- 高校地区 Tab 切换 ---------- */
    var uniTabs = document.querySelectorAll('.uni-tabs .ut');
    if (uniTabs.length) {
        uniTabs.forEach(function (tab) {
            if (tab.classList.contains('more')) return;
            tab.addEventListener('click', function () {
                uniTabs.forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
            });
        });
    }

    /* ---------- 返回顶部 ---------- */
    var toTop = document.getElementById('toTop');
    function onScrollTop() {
        if (window.scrollY > 600) {
            toTop.classList.add('show');
        } else {
            toTop.classList.remove('show');
        }
    }
    onScrollTop();
    window.addEventListener('scroll', onScrollTop, { passive: true });
    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- 当前年份 ---------- */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- 导航高亮当前 section ---------- */
    var sections = document.querySelectorAll('section[id]');
    var linkMap = {};
    navLinks && navLinks.querySelectorAll('.nav-link').forEach(function (l) {
        var id = l.getAttribute('href');
        if (id && id.charAt(0) === '#') linkMap[id.slice(1)] = l;
    });
    if ('IntersectionObserver' in window && sections.length && Object.keys(linkMap).length) {
        var navIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.id;
                    Object.keys(linkMap).forEach(function (k) {
                        linkMap[k].classList.toggle('active', k === id);
                    });
                }
            });
        }, { threshold: 0.4, rootMargin: '-80px 0px -50% 0px' });
        sections.forEach(function (s) { navIO.observe(s); });
    }
})();
