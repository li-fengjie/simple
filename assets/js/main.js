/* ============================================
   大学答案 · 介绍首页交互
   ============================================ */
(function () {
    'use strict';

    /* ---------- 移动端菜单 ---------- */
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');

    function closeMenu() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function () {
            var open = navLinks.classList.toggle('open');
            navToggle.classList.toggle('active', open);
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        // 点击链接后关闭菜单
        navLinks.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', closeMenu);
        });
        // 点击外部关闭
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

    /* ---------- 生成伪二维码图案（所有 .qr-grid 兜底用，真实小程序码图片会覆盖） ---------- */
    var qrGrids = document.querySelectorAll('.qr-grid');
    if (qrGrids.length) {
        var N = 21; // 21x21 经典二维码尺寸
        function rand(x, y) {
            var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
            return s - Math.floor(s);
        }
        // 三个角的定位图案（7x7）：外框实心、中圈空白、中心 3x3 实心
        function inFinder(x, y) {
            var blocks = [[0, 0], [N - 7, 0], [0, N - 7]];
            for (var b = 0; b < blocks.length; b++) {
                var dx = x - blocks[b][0], dy = y - blocks[b][1];
                if (dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6) {
                    if (dx === 0 || dx === 6 || dy === 0 || dy === 6) return true;   // 外框
                    if (dx === 1 || dx === 5 || dy === 1 || dy === 5) return false; // 空白环
                    return true;                                                    // 中心 3x3
                }
            }
            return null; // 不在任何定位图案内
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
                        on = false; // 中心 logo 区域留空
                    } else {
                        on = rand(x, y) > 0.55; // 伪随机数据点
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
    if ('IntersectionObserver' in window && sections.length) {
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
