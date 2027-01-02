/**
 * LearnNepal — Class 10 Optional Mathematics Guide Workspace Script
 * Handles text scaling (A-/A+), mobile chapters drawer toggle, reading progress, & KaTeX rendering
 */
(function () {
  'use strict';

  var SCALE_KEY = 'ln_opt_math_guide_scale';
  var LANG_KEY = 'ln_opt_math_guide_lang';
  var MIN_SCALE = 0.85;
  var MAX_SCALE = 1.32;
  var scale = 1;
  var lang = 'both';

  try {
    var saved = parseFloat(localStorage.getItem(SCALE_KEY));
    if (!isNaN(saved) && saved >= MIN_SCALE && saved <= MAX_SCALE) {
      scale = saved;
    }
    var savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === 'both' || savedLang === 'en' || savedLang === 'ne') {
      lang = savedLang;
    }
  } catch (e) {}

  function applyLang(nextLang) {
    if (!document.body || !document.body.hasAttribute('data-lang')) return;
    lang = nextLang || lang;
    document.body.setAttribute('data-lang', lang);
    document.querySelectorAll('.guide-lang-btn[data-set-lang]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === lang);
    });
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  }

  function applyScale() {
    var sheet = document.querySelector('.guide-sheet');
    if (sheet) {
      sheet.style.setProperty('--guide-scale', scale.toFixed(2));
    }
    document.querySelectorAll('.guide-font-readout').forEach(function (el) {
      el.textContent = Math.round(scale * 100) + '%';
    });
    try {
      localStorage.setItem(SCALE_KEY, String(scale));
    } catch (e) {}
  }

  function promoteInlineMathToDisplaySize(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || node.nodeValue.indexOf('$') === -1) continue;
      var p = node.parentNode;
      if (p && /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|PRE|CODE|SVG|TEXT)$/i.test(p.nodeName)) continue;
      if (p && p.closest && p.closest('svg, .katex')) continue;
      nodes.push(node);
    }
    nodes.forEach(function (n) {
      n.nodeValue = n.nodeValue.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g, function (m, disp, inl) {
        if (disp !== undefined) return m;
        if (/^\s*\\displaystyle\b/.test(inl)) return m;
        return '$\\displaystyle ' + inl + '$';
      });
    });
  }

  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    var target = document.getElementById('guide-sheet') || document.body;
    promoteInlineMathToDisplaySize(target);
    window.renderMathInElement(target, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      macros: {
        '\\frac': '\\genfrac{}{}{}{0}{#1}{#2}'
      },
      throwOnError: false
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyScale();
    applyLang();
    renderMath();

    document.querySelectorAll('.guide-lang-btn[data-set-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLang(btn.getAttribute('data-set-lang'));
      });
    });

    // Reading Progress
    var progressBar = document.getElementById('reading-progress');
    if (progressBar) {
      window.addEventListener('scroll', function () {
        var el = document.documentElement;
        var total = Math.max(1, el.scrollHeight - el.clientHeight);
        progressBar.style.width = Math.min((el.scrollTop / total) * 100, 100) + '%';
      }, { passive: true });
    }

    // Text size controls (both desktop rail + mobile bar)
    document.querySelectorAll('.guide-font-dec').forEach(function (btn) {
      btn.addEventListener('click', function () {
        scale = Math.max(MIN_SCALE, +(scale - 0.08).toFixed(2));
        applyScale();
      });
    });

    document.querySelectorAll('.guide-font-inc').forEach(function (btn) {
      btn.addEventListener('click', function () {
        scale = Math.min(MAX_SCALE, +(scale + 0.08).toFixed(2));
        applyScale();
      });
    });

    // Print button
    document.querySelectorAll('.guide-print-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.print();
      });
    });

    // Mobile drawer toggle (Show / Hide Chapters & Questions)
    var drawerBtn = document.getElementById('guide-mobile-drawer-btn');
    var drawer = document.getElementById('guide-mobile-drawer');
    if (drawerBtn && drawer) {
      drawerBtn.addEventListener('click', function () {
        var open = drawer.classList.toggle('open');
        drawerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        drawerBtn.textContent = open ? 'Hide Chapters & Questions' : 'Show Chapters & Questions';
      });
      drawer.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function () {
          drawer.classList.remove('open');
          drawerBtn.setAttribute('aria-expanded', 'false');
          drawerBtn.textContent = 'Show Chapters & Questions';
        });
      });
    }

    // Smooth anchor scroll
    document.querySelectorAll('a[href^="#q"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Collapsible desktop left rail (persists state across exercises)
    var workspace = document.querySelector('.guide-workspace');
    var rail = workspace ? workspace.querySelector('.guide-rail') : null;
    if (workspace && rail) {
      var RAIL_KEY = 'ln_opt_math_rail_collapsed';
      var isCollapsed = false;
      try { isCollapsed = localStorage.getItem(RAIL_KEY) === 'true'; } catch (e) {}

      var collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.className = 'guide-rail-collapse-btn';
      collapseBtn.setAttribute('aria-label', 'Hide panel');
      collapseBtn.setAttribute('title', 'Hide panel');
      collapseBtn.innerHTML = '<span>Chapters &amp; Tools</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="15 10 12 12 15 14"/></svg>';

      var expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'guide-rail-expand-btn';
      expandBtn.setAttribute('aria-label', 'Show panel');
      expandBtn.setAttribute('title', 'Show panel');
      expandBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="13 10 16 12 13 14"/></svg>';

      rail.insertBefore(collapseBtn, rail.firstChild);
      workspace.insertBefore(expandBtn, rail);

      if (isCollapsed) {
        workspace.classList.add('rail-collapsed');
      }

      collapseBtn.addEventListener('click', function () {
        workspace.classList.add('rail-collapsed');
        try { localStorage.setItem(RAIL_KEY, 'true'); } catch (e) {}
      });
      expandBtn.addEventListener('click', function () {
        workspace.classList.remove('rail-collapsed');
        try { localStorage.setItem(RAIL_KEY, 'false'); } catch (e) {}
      });
    }
  });

  window.LNOptMathGuide = { renderMath: renderMath };
})();
