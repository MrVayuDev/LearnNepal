/**
 * LearnNepal — Class 10 Optional Mathematics Guide Workspace Script
 * Handles text scaling (A-/A+), mobile chapters drawer toggle, reading progress, & KaTeX rendering
 */
(function () {
  'use strict';

  var SCALE_KEY = 'ln_opt_math_guide_scale';
  var MIN_SCALE = 0.85;
  var MAX_SCALE = 1.32;
  var scale = 1;

  try {
    var saved = parseFloat(localStorage.getItem(SCALE_KEY));
    if (!isNaN(saved) && saved >= MIN_SCALE && saved <= MAX_SCALE) {
      scale = saved;
    }
  } catch (e) {}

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
    renderMath();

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
  });

  window.LNOptMathGuide = { renderMath: renderMath };
})();
