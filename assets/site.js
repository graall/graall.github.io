/*
 * site.js — shared bottom-of-body scripts for all pages:
 * theme toggle, locale toggle, sidebar (drawer / desktop) and footer year.
 * Plain ES5, no dependencies; every element lookup is null-guarded because
 * not every page carries every element.
 */
(function () {
    'use strict';

    // ------------------------------------------------------------------------
    // Theme: initial state is set by the head script; keep the icon in sync,
    // persist manual toggles, follow the system theme while no choice is stored
    // ------------------------------------------------------------------------
    (function () {
        var html = document.documentElement;
        var toggle = document.getElementById('themeToggle');
        var icon = toggle ? toggle.querySelector('i') : null;

        function storedTheme() {
            try {
                var stored = localStorage.getItem('theme');
                return (stored === 'dark' || stored === 'light') ? stored : null;
            } catch (e) {
                return null;
            }
        }

        function applyTheme(theme) {
            html.setAttribute('data-theme', theme);
            if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }

        if (toggle) {
            toggle.addEventListener('click', function () {
                var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                try {
                    localStorage.setItem('theme', next);
                } catch (e) { /* storage unavailable */ }
                applyTheme(next);
            });
        }

        // While no preference is stored, follow system theme changes;
        // a manual toggle persists a choice, after which the system is ignored
        if (window.matchMedia) {
            var mq = window.matchMedia('(prefers-color-scheme: dark)');
            var followSystem = function (e) {
                if (storedTheme()) return;
                applyTheme(e.matches ? 'dark' : 'light');
            };
            if (mq.addEventListener) mq.addEventListener('change', followSystem);
            else if (mq.addListener) mq.addListener(followSystem);
        }

        applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    })();

    // ------------------------------------------------------------------------
    // Locale toggle: page.html <-> page-ru.html, keeping ?app=1, lang= and the hash
    // ------------------------------------------------------------------------
    (function () {
        var btn = document.getElementById('localeToggle');
        if (!btn || btn.hidden) return;
        var path = window.location.pathname;
        var filename = path.substring(path.lastIndexOf('/') + 1);
        if (!filename) {
            filename = 'index.html';
        }
        var isRu = filename.slice(-8) === '-ru.html';
        var target = null;
        if (isRu) {
            target = filename.replace(/-ru\.html$/, '.html');
        } else if (filename.slice(-5) === '.html') {
            target = filename.replace(/\.html$/, '') + '-ru.html';
        }
        if (!target || target === filename) {
            btn.hidden = true;
            return;
        }
        // Docs pages keep lang= in sync so the head language redirect does not bounce back
        var search = window.location.search;
        var targetLang = isRu ? 'en' : 'ru';
        if (/[?&]lang=/.test(search)) {
            search = search.replace(/([?&]lang=)[^&]*/, '$1' + targetLang);
        } else {
            search = search ? search + '&lang=' + targetLang : '?lang=' + targetLang;
        }
        var dir = path.substring(0, path.lastIndexOf('/') + 1);
        btn.textContent = isRu ? 'EN' : 'RU';
        btn.addEventListener('click', function () {
            window.location.href = dir + target + search + window.location.hash;
        });
    })();

    // ------------------------------------------------------------------------
    // Sidebar: two modes. Drawer (window width <= the toggle button's
    // data-sidebar-breakpoint, default 768) toggles .show on the sidebar and
    // the overlay; wider windows toggle .toggled on #wrapper. The breakpoint
    // attribute keeps offer/terms on their 991.98px off-canvas breakpoint.
    // ------------------------------------------------------------------------
    var sidebarBtn = document.getElementById('sidebarToggle');
    var sidebar = document.getElementById('sidebar-wrapper');
    var overlay = document.getElementById('sidebar-overlay');
    var wrapper = document.getElementById('wrapper');

    function inDrawerMode() {
        var bp = sidebarBtn ? parseFloat(sidebarBtn.getAttribute('data-sidebar-breakpoint')) || 768 : 768;
        return window.innerWidth <= bp;
    }

    function syncAriaExpanded() {
        if (!sidebarBtn) return;
        var expanded;
        if (inDrawerMode()) {
            expanded = !!(sidebar && sidebar.classList.contains('show'));
        } else {
            expanded = wrapper ? !wrapper.classList.contains('toggled') : true;
        }
        sidebarBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }

    function closeSidebar() {
        if (sidebar) sidebar.classList.remove('show');
        if (overlay) overlay.classList.remove('show');
        if (wrapper) wrapper.classList.remove('toggled');
        syncAriaExpanded();
    }

    if (sidebarBtn) {
        sidebarBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (inDrawerMode()) {
                if (sidebar) sidebar.classList.toggle('show');
                if (overlay) overlay.classList.toggle('show');
            } else if (wrapper) {
                wrapper.classList.toggle('toggled');
            }
            syncAriaExpanded();
        });
    }

    if (overlay) {
        overlay.addEventListener('click', function () {
            closeSidebar();
        });
    }

    // Escape closes the drawer and returns focus to the toggle button
    document.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Escape' && ev.keyCode !== 27) return;
        if (!inDrawerMode()) return;
        if (!sidebar || !sidebar.classList.contains('show')) return;
        closeSidebar();
        if (sidebarBtn) sidebarBtn.focus();
    });

    // Leaving drawer mode (the window got wider than the breakpoint) drops the drawer
    // classes; the desktop state is #wrapper.toggled and is kept as it was.
    var wasDrawerMode = inDrawerMode();
    window.addEventListener('resize', function () {
        var drawerMode = inDrawerMode();
        if (wasDrawerMode && !drawerMode) {
            if (sidebar) sidebar.classList.remove('show');
            if (overlay) overlay.classList.remove('show');
        }
        wasDrawerMode = drawerMode;
        syncAriaExpanded();
    });
    syncAriaExpanded();

    // ------------------------------------------------------------------------
    // Footer year
    // ------------------------------------------------------------------------
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
