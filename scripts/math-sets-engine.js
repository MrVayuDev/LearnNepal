/* ═══════════════════════════════════════════════════════
   LearnNepal — SEE Math Exam Studio Engine v2.0
   Supports: 55 Sets Class 10 Compulsory Math + 55 Sets Opt. Math
   Split Exam Rail + Clean Exam Paper Sheet (file:// & HTTP)
   ═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var loadedBatches = Object.create(null);

  function loadBatchScript(src, callback) {
    if (loadedBatches[src]) {
      callback(null);
      return;
    }
    var script = document.createElement('script');
    script.src = src;
    script.onload = function () {
      loadedBatches[src] = true;
      callback(null);
    };
    script.onerror = function () {
      callback(new Error('Failed to load batch: ' + src));
    };
    document.head.appendChild(script);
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
        if (disp !== undefined) {
          // Promote array cells inside display math to \displaystyle so fractions & roots never shrink
          if (disp.indexOf('\\begin{array}') !== -1) {
            return '$$' + disp.replace(/(\\begin\{array\}\{[^}]*\})([\s\S]*?)(\\end\{array\})/g, function (_, start, body, end) {
              var rows = body.split(/(\\\\(?:\\\[[^\]]*\]|\[[^\]]*\])?)/);
              for (var i = 0; i < rows.length; i += 2) {
                var cells = rows[i].split('&');
                for (var j = 0; j < cells.length; j++) {
                  var c = cells[j].trim();
                  if (c && c.indexOf('\\displaystyle') === -1) {
                    cells[j] = ' \\displaystyle ' + c + ' ';
                  }
                }
                rows[i] = cells.join('&');
              }
              return start + rows.join('') + end;
            }) + '$$';
          }
          return m;
        }
        if (/^\s*\\displaystyle\b/.test(inl)) return m;
        return '$\\displaystyle ' + inl + '$';
      });
    });
  }

  function renderKatexInContainer(root) {
    if (!root || typeof window.renderMathInElement !== 'function') return;
    promoteInlineMathToDisplaySize(root);
    window.renderMathInElement(root, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      macros: {
        '\\frac': '\\genfrac{}{}{}{0}{#1}{#2}',
        '\\dfrac': '\\genfrac{}{}{}{0}{#1}{#2}'
      },
      minRuleThickness: 0.055,
      throwOnError: false
    });
  }

  window.LNRenderMathInPaper = renderKatexInContainer;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildQuestionMapFromDom(root) {
    var items = [];
    root.querySelectorAll('.math-question-card').forEach(function (card) {
      var id = card.getAttribute('id') || '';
      var numEl = card.querySelector('.math-q-num');
      var topicEl = card.querySelector('.math-q-topic');
      var marksEl = card.querySelector('.math-q-marks');
      var num = numEl ? numEl.textContent.trim() : '';
      var topic = topicEl ? topicEl.textContent.trim() : '';
      var marksRaw = marksEl ? marksEl.textContent.trim() : '';
      var mMatch = marksRaw.match(/(\d+\s*mark[s]?)/i);
      items.push({
        id: id,
        num: num,
        topic: topic,
        marks: mMatch ? mMatch[1].replace(/marks?/i, 'm').replace(/\s+/g, '') : ''
      });
    });
    return items;
  }

  window.LNMathEngine = {
    init: function (cfg) {
      var container = document.querySelector(cfg.mountSelector || '#math-app');
      if (!container) return;

      var subject = cfg.subject; // 'cm' or 'om'
      var catalog = subject === 'cm' ? (window.LN_CM_CATALOG || []) : (window.LN_OM_CATALOG || []);
      var dataStore = subject === 'cm'
        ? (window.LN_CM_SETS = window.LN_CM_SETS || {})
        : (window.LN_OM_SETS = window.LN_OM_SETS || {});
      var batchPrefix = cfg.batchPrefix || '../../../../data/math/' + subject + '-batch-';
      var storageKey = 'ln_math_done_' + subject;
      var langStorageKey = 'ln_math_lang_' + subject;
      var scaleStorageKey = 'ln_math_scale';

      var state = {
        view: 'directory',
        activeSetId: null,
        search: '',
        category: 'all',
        year: 'all',
        lang: cfg.bilingual ? (localStorage.getItem(langStorageKey) || 'both') : 'en',
        scale: parseFloat(localStorage.getItem(scaleStorageKey)) || 1.0,
        allSolutionsShown: false,
        doneMap: {}
      };

      if (isNaN(state.scale) || state.scale < 0.85 || state.scale > 1.35) state.scale = 1.0;

      try {
        var rawDone = localStorage.getItem(storageKey);
        if (rawDone) state.doneMap = JSON.parse(rawDone) || {};
      } catch (e) { state.doneMap = {}; }

      var params = new URLSearchParams(window.location.search);
      var reqSet = parseInt(params.get('set'), 10);
      if (!isNaN(reqSet) && reqSet >= 1 && reqSet <= catalog.length) {
        state.view = 'paper';
        state.activeSetId = reqSet;
      }

      function saveDone() {
        try { localStorage.setItem(storageKey, JSON.stringify(state.doneMap)); } catch (e) {}
      }

      function getDoneCount() {
        var count = 0;
        catalog.forEach(function (item) {
          if (state.doneMap[String(item.id)]) count++;
        });
        return count;
      }

      function updateUrl(setId) {
        try {
          var url = new URL(window.location.href);
          if (setId) url.searchParams.set('set', String(setId));
          else url.searchParams.delete('set');
          window.history.replaceState({}, '', url.toString());
        } catch (e) {}
      }

      function initDiagramsForSet(setId, root) {
        if (!window.JXG) return;
        var diagStore = subject === 'cm' ? window.LN_CM_DIAGRAMS : window.LN_OM_DIAGRAMS;
        if (!diagStore) return;
        var list = diagStore[setId];
        if (!list || !list.length) return;
        var scope = root || document;
        list.forEach(function (d) {
          var el = document.getElementById(d.id);
          if (!el || !scope.contains(el)) return;
          if (el.dataset.lnJxgInit === '1') return;
          // Only initialize when visible so JSXGraph gets accurate pixel dimensions
          if (el.offsetWidth === 0 || el.offsetHeight === 0) return;
          el.dataset.lnJxgInit = '1';
          try {
            d.init();
          } catch (err) {
            el.dataset.lnJxgInit = '0';
            console.error('Diagram error for ' + d.id + ':', err);
          }
        });
      }

      function openSet(setId) {
        var meta = catalog.find(function (c) { return c.id === setId; });
        if (!meta) return;

        state.view = 'paper';
        state.activeSetId = setId;
        state.allSolutionsShown = false;
        updateUrl(setId);

        if (dataStore[setId]) {
          render();
          container.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }

        container.innerHTML =
          '<div class="math-empty-state"><h3>Loading ' + escapeHtml(meta.code + ': ' + meta.title) + '...</h3><p>Preparing equations, figures, and worked solutions.</p></div>';

        var batchSrc = batchPrefix + meta.batch + '.js';
        loadBatchScript(batchSrc, function (err) {
          if (err || !dataStore[setId]) {
            container.innerHTML =
              '<div class="math-empty-state"><h3>Unable to load set</h3><p>Please check your file path or return to the 55-set index.</p><button type="button" class="math-btn math-btn-primary" id="math-back-err">Back to All 55 Sets</button></div>';
            var backBtn = document.getElementById('math-back-err');
            if (backBtn) backBtn.onclick = function () { state.view = 'directory'; updateUrl(null); render(); };
            return;
          }
          render();
          container.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      function backToDirectory() {
        state.view = 'directory';
        updateUrl(null);
        render();
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      function applyPaperScale() {
        var body = document.getElementById('math-paper-body');
        if (body) body.style.setProperty('--math-scale', state.scale.toFixed(2));
        document.querySelectorAll('.math-font-readout-sync').forEach(function (el) {
          el.textContent = Math.round(state.scale * 100) + '%';
        });
        try { localStorage.setItem(scaleStorageKey, state.scale.toFixed(2)); } catch (e) {}
      }

      function applyPaperLang() {
        var body = document.getElementById('math-paper-body');
        if (!body) return;
        body.classList.remove('lang-both', 'lang-en', 'lang-np');
        body.classList.add('lang-' + state.lang);
        document.querySelectorAll('[data-lang]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-lang') === state.lang);
        });
      }

      function recordRecentSet(meta) {
        if (!meta) return;
        try {
          var subjName = subject === 'cm' ? 'SEE Compulsory Math' : 'SEE Optional Math';
          localStorage.setItem('ln_qb_recent', JSON.stringify({
            subjectKey: subject === 'cm' ? 'compulsory-math' : 'opt-math',
            title: subjName + ' — ' + meta.code,
            url: window.location.pathname + '?set=' + meta.id,
            total: catalog.length,
            done: getDoneCount(),
            saved: 0,
            ts: Date.now()
          }));
        } catch (e) {}
      }

      var mathSpyObserver = null;
      function initMathScrollSpy() {
        if (mathSpyObserver) { mathSpyObserver.disconnect(); mathSpyObserver = null; }
        if (typeof IntersectionObserver === 'undefined') return;
        var links = Array.prototype.slice.call(container.querySelectorAll('.math-rail-qlink'));
        if (!links.length) return;
        var map = Object.create(null);
        links.forEach(function (a) {
          var href = a.getAttribute('href') || '';
          if (href.indexOf('#') === 0) map[href.slice(1)] = a;
        });
        mathSpyObserver = new IntersectionObserver(function (entries) {
          var vis = entries.filter(function (e) { return e.isIntersecting; });
          if (!vis.length) return;
          vis.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
          var active = map[vis[0].target.id];
          if (!active) return;
          links.forEach(function (a) { a.classList.toggle('active', a === active); });
        }, { rootMargin: '-90px 0px -65% 0px', threshold: 0.05 });
        container.querySelectorAll('.math-question-card').forEach(function (c) {
          if (map[c.id]) mathSpyObserver.observe(c);
        });
      }

      function showMathToast(msg) {
        var el = document.getElementById('qbe-toast');
        if (!el) {
          el = document.createElement('div');
          el.id = 'qbe-toast';
          el.className = 'qbe-toast';
          el.setAttribute('role', 'status');
          el.setAttribute('aria-live', 'polite');
          document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(showMathToast._t);
        showMathToast._t = setTimeout(function () { el.classList.remove('show'); }, 2400);
      }

      function renderDirectoryGridOnly() {
        var doneCount = getDoneCount();
        var filtered = catalog.filter(function (item) {
          if (state.category === 'completed' && !state.doneMap[String(item.id)]) return false;
          if (state.category === 'pending' && state.doneMap[String(item.id)]) return false;
          if (state.category !== 'all' && state.category !== 'completed' && state.category !== 'pending' && item.category !== state.category) return false;
          if (state.year !== 'all' && String(item.year) !== state.year) return false;
          if (state.search) {
            var q = state.search.toLowerCase();
            var hay = (item.code + ' ' + item.title + ' ' + item.subtitle + ' ' + item.year + ' ' + item.topics.join(' ')).toLowerCase();
            if (hay.indexOf(q) === -1) return false;
          }
          return true;
        });

        var metaEl = document.getElementById('math-catalog-meta');
        if (metaEl) {
          metaEl.innerHTML = '<span>Showing <strong>' + filtered.length + '</strong> of <strong>' + catalog.length + '</strong> sets</span>';
        }
        var gridWrap = document.getElementById('math-catalog-results');
        if (!gridWrap) return;

        if (!filtered.length) {
          gridWrap.innerHTML = '<div class="math-empty-state"><h3>No matching question sets found</h3><p>Try clearing your filter or searching another province or year.</p><button type="button" class="math-btn math-btn-primary" id="math-reset-filters">Reset Filters</button></div>';
          var resetBtn = document.getElementById('math-reset-filters');
          if (resetBtn) {
            resetBtn.addEventListener('click', function () {
              state.search = '';
              state.category = 'all';
              state.year = 'all';
              var se = document.getElementById('math-dir-search');
              var ye = document.getElementById('math-dir-year');
              if (se) se.value = '';
              if (ye) ye.value = 'all';
              container.querySelectorAll('[data-cat]').forEach(function (b) {
                b.classList.toggle('active', b.getAttribute('data-cat') === 'all');
              });
              renderDirectoryGridOnly();
            });
          }
          return;
        }

        var gHtml = '<div class="math-set-grid">';
        filtered.forEach(function (item) {
          var isDone = !!state.doneMap[String(item.id)];
          var cleanTitle = item.title.replace(/\s*\(Opt\. Math\)\s*/i, '');
          gHtml += '<button type="button" class="math-set-card' + (isDone ? ' is-completed' : '') + '" data-open-set="' + item.id + '">';
          gHtml += '  <div>';
          gHtml += '    <div class="math-set-card-head">';
          gHtml += '      <span class="math-set-num">' + escapeHtml(item.code) + '</span>';
          gHtml += '      <span class="math-set-year">' + escapeHtml(item.year) + ' BS</span>';
          gHtml += '    </div>';
          gHtml += '    <h3 class="math-set-card-title">' + escapeHtml(cleanTitle) + '</h3>';
          gHtml += '  </div>';
          gHtml += '  <div class="math-set-card-foot">';
          gHtml += '    <span>' + item.questionCount + ' Questions &middot; ' + item.fullMarks + ' Marks</span>';
          if (isDone) gHtml += '    <span class="math-done-tag">&#10003; Solved</span>';
          else gHtml += '    <span>Open &rarr;</span>';
          gHtml += '  </div>';
          gHtml += '</button>';
        });
        gHtml += '</div>';
        gridWrap.innerHTML = gHtml;

        gridWrap.querySelectorAll('[data-open-set]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openSet(parseInt(btn.getAttribute('data-open-set'), 10));
          });
        });
      }

      function renderDirectory() {
        var doneCount = getDoneCount();
        var pct = catalog.length ? Math.round((doneCount / catalog.length) * 100) : 0;

        var yearsMap = {};
        catalog.forEach(function (c) { yearsMap[String(c.year)] = true; });
        var years = Object.keys(yearsMap).sort().reverse();

        var html = '';
        html += '<div class="math-top-bar">';
        html += '  <div class="math-mode-switch" role="tablist" aria-label="View mode">';
        html += '    <button type="button" class="math-mode-tab active" role="tab" aria-selected="true" data-tab="directory"><span class="material-symbols-outlined" aria-hidden="true" style="font-size:17px;">list_alt</span> All ' + catalog.length + ' Sets</button>';
        html += '    <button type="button" class="math-mode-tab" role="tab" aria-selected="false" data-tab="paper"><span class="material-symbols-outlined" aria-hidden="true" style="font-size:17px;">article</span> ' + (state.activeSetId ? ('Resume Set ' + state.activeSetId) : 'Open Set 01') + '</button>';
        html += '  </div>';
        html += '  <div class="math-progress-pill">';
        html += '    <span>' + doneCount + ' / ' + catalog.length + ' Solved (' + pct + '%)</span>';
        html += '    <span class="math-progress-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Sets solved progress"><span class="math-progress-fill" style="width:' + pct + '%;"></span></span>';
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-filter-panel">';
        html += '  <div class="math-search-row">';
        html += '    <div class="math-search-box">';
        html += '      <span class="material-symbols-outlined" aria-hidden="true">search</span>';
        html += '      <input type="search" id="math-dir-search" class="math-search-input" placeholder="Search set (e.g. Set 01, Bagmati, CDC Model, 2081)…" aria-label="Search question sets" autocomplete="off" value="' + escapeHtml(state.search) + '" />';
        html += '    </div>';
        html += '    <select id="math-dir-year" class="math-year-select" aria-label="Filter by year">';
        html += '      <option value="all"' + (state.year === 'all' ? ' selected' : '') + '>All Years</option>';
        years.forEach(function (y) {
          html += '      <option value="' + escapeHtml(y) + '"' + (state.year === y ? ' selected' : '') + '>' + escapeHtml(y) + ' BS</option>';
        });
        html += '    </select>';
        html += '  </div>';

        var cats = [
          { id: 'all', label: 'All (' + catalog.length + ')' },
          { id: 'provincial', label: 'Provincial Boards' },
          { id: 'model', label: 'CDC & Model Sets' },
          { id: 'district', label: 'PABSON & District' },
          { id: 'practice', label: 'Practice Drills' },
          { id: 'completed', label: 'Solved (' + doneCount + ')' }
        ];
        html += '  <div class="math-filter-pills" role="group" aria-label="Filter by category">';
        cats.forEach(function (cat) {
          html += '<button type="button" class="math-fpill' + (state.category === cat.id ? ' active' : '') + '" aria-pressed="' + String(state.category === cat.id) + '" data-cat="' + cat.id + '">' + escapeHtml(cat.label) + '</button>';
        });
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-catalog-meta" id="math-catalog-meta" aria-live="polite"></div>';
        html += '<div id="math-catalog-results"></div>';

        container.innerHTML = html;
        renderDirectoryGridOnly();

        var searchTimer = null;
        var searchEl = document.getElementById('math-dir-search');
        if (searchEl) {
          searchEl.addEventListener('input', function () {
            clearTimeout(searchTimer);
            var val = searchEl.value.trim();
            searchTimer = setTimeout(function () {
              state.search = val;
              renderDirectoryGridOnly();
            }, 140);
          });
        }
        var yearEl = document.getElementById('math-dir-year');
        if (yearEl) {
          yearEl.addEventListener('change', function () {
            state.year = yearEl.value;
            renderDirectoryGridOnly();
          });
        }
        container.querySelectorAll('[data-cat]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.category = btn.getAttribute('data-cat');
            container.querySelectorAll('[data-cat]').forEach(function (b) {
              var on = b === btn;
              b.classList.toggle('active', on);
              b.setAttribute('aria-pressed', String(on));
            });
            renderDirectoryGridOnly();
          });
        });
        container.querySelectorAll('[data-tab="paper"]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openSet(state.activeSetId || 1);
          });
        });
      }

      function renderControlsMarkup(meta, prevId, nextId, isDone, isMobile, isBilingualSet) {
        var selectOptions = catalog.map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === meta.id ? ' selected' : '') + '>' + escapeHtml(c.code + ' — ' + c.title) + '</option>';
        }).join('');
        var showAllLabel = state.allSolutionsShown ? 'Hide all solutions' : 'Show all solutions';

        if (isMobile) {
          var m = '';
          m += '<button type="button" class="math-btn math-back-trigger">&larr; All ' + catalog.length + '</button>';
          m += '<select class="math-tb-select math-set-select-sync" aria-label="Select Question Set">' + selectOptions + '</select>';
          m += '<button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + '>&lsaquo;</button>';
          m += '<button type="button" class="math-btn math-next-trigger"' + (nextId ? '' : ' disabled') + '>&rsaquo;</button>';
          if (isBilingualSet) {
            m += '<div class="math-lang-seg" role="group" aria-label="Language">';
            m += '  <button type="button" class="math-lang-btn' + (state.lang === 'both' ? ' active' : '') + '" data-lang="both">Both</button>';
            m += '  <button type="button" class="math-lang-btn' + (state.lang === 'en' ? ' active' : '') + '" data-lang="en">English</button>';
            m += '  <button type="button" class="math-lang-btn' + (state.lang === 'np' ? ' active' : '') + '" data-lang="np">नेपाली</button>';
            m += '</div>';
          }
          m += '<button type="button" class="math-btn math-btn-primary math-toggle-all-sync">' + showAllLabel + '</button>';
          m += '<div class="math-font-ctrl"><button type="button" class="math-font-dec-sync">A-</button><span class="math-font-readout-sync">' + Math.round(state.scale * 100) + '%</span><button type="button" class="math-font-inc-sync">A+</button></div>';
          return m;
        }

        var d = '';
        d += '<div class="math-rail-block">';
        d += '  <div class="math-rail-row">';
        d += '    <button type="button" class="math-btn math-back-trigger" style="flex:1;">&larr; All ' + catalog.length + ' Sets</button>';
        d += '    <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + ' title="Previous Set">&lsaquo;</button>';
        d += '    <button type="button" class="math-btn math-next-trigger"' + (nextId ? '' : ' disabled') + ' title="Next Set">&rsaquo;</button>';
        d += '  </div>';
        d += '  <select class="math-tb-select math-set-select-sync" aria-label="Jump to Set">' + selectOptions + '</select>';
        d += '</div>';

        d += '<div class="math-rail-block">';
        d += '  <span class="math-rail-label">Paper Controls</span>';
        if (isBilingualSet) {
          d += '  <span class="math-rail-label" style="margin-top:0.1rem;font-size:0.64rem;opacity:0.85;">Language</span>';
          d += '  <div class="math-lang-seg" role="group" aria-label="Question language">';
          d += '    <button type="button" class="math-lang-btn' + (state.lang === 'both' ? ' active' : '') + '" data-lang="both">Both</button>';
          d += '    <button type="button" class="math-lang-btn' + (state.lang === 'en' ? ' active' : '') + '" data-lang="en">English</button>';
          d += '    <button type="button" class="math-lang-btn' + (state.lang === 'np' ? ' active' : '') + '" data-lang="np">नेपाली</button>';
          d += '  </div>';
        }
        d += '  <button type="button" class="math-btn math-btn-primary math-toggle-all-sync">' + showAllLabel + '</button>';
        d += '  <button type="button" class="math-btn math-mark-done-sync' + (isDone ? ' math-btn-done' : '') + '" aria-pressed="' + String(isDone) + '">' + (isDone ? '&#10003; Set Completed' : 'Mark Set Completed') + '</button>';
        d += '  <div class="math-font-ctrl" aria-label="Text size"><button type="button" class="math-font-dec-sync" aria-label="Decrease text size">A-</button><span class="math-font-readout-sync">' + Math.round(state.scale * 100) + '%</span><button type="button" class="math-font-inc-sync" aria-label="Increase text size">A+</button></div>';
        d += '  <div class="math-rail-row">';
        d += '    <button type="button" class="math-btn math-print-sync" style="flex:1;">Print</button>';
        d += '    <button type="button" class="math-btn math-copy-sync" style="flex:1;">Copy Link</button>';
        d += '  </div>';
        d += '</div>';

        return d;
      }

      function renderPaper() {
        var meta = catalog.find(function (c) { return c.id === state.activeSetId; });
        var setHtml = dataStore[state.activeSetId];
        if (!meta || !setHtml) {
          openSet(state.activeSetId || 1);
          return;
        }

        var isDone = !!state.doneMap[String(meta.id)];
        var prevId = meta.id > 1 ? meta.id - 1 : null;
        var nextId = meta.id < catalog.length ? meta.id + 1 : null;

        // Normalize paper masthead cleanly to match Class 12 2083 Paper clarity
        var temp = document.createElement('div');
        temp.innerHTML = setHtml;
        var isBilingualSet = !!(cfg.bilingual || temp.querySelector('.math-np-text, .sol-ne'));
        // Normalize every question card so question text starts on the SAME line as question no.
        temp.querySelectorAll('.math-question-card').forEach(function (card) {
          var hdr = card.querySelector('.math-q-header');
          if (!hdr) return;
          var numEl = hdr.querySelector('.math-q-num');
          var topicEl = hdr.querySelector('.math-q-topic');
          var marksEl = hdr.querySelector('.math-q-marks');

          var inlineRow = document.createElement('div');
          inlineRow.className = 'math-q-inline-row';
          if (numEl) inlineRow.appendChild(numEl);

          var stemWrap = document.createElement('div');
          stemWrap.className = 'math-q-stem-wrap';
          var cursor = hdr.nextElementSibling;
          while (cursor && (cursor.classList.contains('math-np-text') || cursor.classList.contains('math-en-text'))) {
            var nextEl = cursor.nextElementSibling;
            stemWrap.appendChild(cursor);
            cursor = nextEl;
          }
          inlineRow.appendChild(stemWrap);

          if (topicEl || marksEl) {
            var metaPills = document.createElement('div');
            metaPills.className = 'math-q-meta-pills';
            if (topicEl) metaPills.appendChild(topicEl);
            if (marksEl) metaPills.appendChild(marksEl);
            inlineRow.appendChild(metaPills);
          }

          card.replaceChild(inlineRow, hdr);
        });

        // Normalize sub-questions so (a), (b), ... sit on the same line as sub-question text
        temp.querySelectorAll('.math-sub-questions > li').forEach(function (li) {
          var subHdr = li.querySelector('.math-sub-header');
          if (!subHdr) return;
          var lbl = subHdr.querySelector('.math-sub-label');
          var mk = subHdr.querySelector('.math-sub-mark');

          var stemWrap = document.createElement('div');
          stemWrap.className = 'math-sub-stem-wrap';
          var cursor = subHdr.nextElementSibling;
          while (cursor && (cursor.classList.contains('math-np-text') || cursor.classList.contains('math-en-text'))) {
            var nextEl = cursor.nextElementSibling;
            stemWrap.appendChild(cursor);
            cursor = nextEl;
          }

          li.insertBefore(stemWrap, subHdr.nextSibling);
          if (lbl) li.insertBefore(lbl, stemWrap);
          if (mk) li.insertBefore(mk, stemWrap.nextSibling);
          li.removeChild(subHdr);
        });
        var introCard = temp.querySelector('.math-intro-card');
        if (introCard) {
          var qNavEl = introCard.querySelector('.math-q-nav');
          var qNavOuter = qNavEl ? qNavEl.outerHTML : '';
          var subjTitle = subject === 'cm' ? 'Compulsory Mathematics' : 'Optional Mathematics';
          var cleanPaperTitle = meta.title.replace(/\s*\(Opt\. Math\)\s*/i, '');
          var subNote = meta.authorNote ? '<p class="math-intro-summary" style="margin:0.2rem 0 0.75rem;">' + escapeHtml(meta.authorNote) + '</p>' : '';
          introCard.innerHTML =
            '<div class="math-mh-badges">' +
              '<span class="math-mh-badge primary">SEE Grade 10 &middot; ' + subjTitle + '</span>' +
              '<span class="math-mh-badge secondary">' + escapeHtml(meta.code) + ' of ' + catalog.length + '</span>' +
            '</div>' +
            '<h2 class="math-mh-title">' + escapeHtml(cleanPaperTitle) + '</h2>' +
            subNote +
            '<div class="math-mh-grid">' +
              '<div class="math-mh-item"><span class="math-mh-label">Paper Year</span><span class="math-mh-val">' + escapeHtml(meta.year) + ' BS</span></div>' +
              '<div class="math-mh-item"><span class="math-mh-label">Full Marks</span><span class="math-mh-val">' + meta.fullMarks + ' Marks</span></div>' +
              '<div class="math-mh-item"><span class="math-mh-label">Pass Marks</span><span class="math-mh-val">27 Marks</span></div>' +
              '<div class="math-mh-item"><span class="math-mh-label">Time Allotted</span><span class="math-mh-val">3:00 Hours</span></div>' +
            '</div>' +
            qNavOuter;
        }
        var cleanPaperHtml = temp.innerHTML;
        var qItems = buildQuestionMapFromDom(temp);

        var qMapHtml = '<div class="math-rail-block">';
        qMapHtml += '  <span class="math-rail-label">Questions (' + qItems.length + ')</span>';
        qMapHtml += '  <nav class="math-rail-qmap" aria-label="Jump to question">';
        qItems.forEach(function (qi) {
          qMapHtml += '<a href="#' + escapeHtml(qi.id) + '" class="math-rail-qlink">';
          qMapHtml += '<span class="math-rail-qnum">Q' + escapeHtml(qi.num) + '</span>';
          qMapHtml += '<span class="math-rail-qtopic">' + escapeHtml(qi.topic) + '</span>';
          if (qi.marks) qMapHtml += '<span class="math-rail-qmarks">' + escapeHtml(qi.marks) + '</span>';
          qMapHtml += '</a>';
        });
        qMapHtml += '  </nav>';
        qMapHtml += '</div>';

        var railCollapsed = false;
        try { railCollapsed = localStorage.getItem('ln_math_rail_collapsed') === 'true'; } catch (e) {}
        var panelCloseIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="15 10 12 12 15 14"/></svg>';
        var panelOpenIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="13 10 16 12 13 14"/></svg>';

        var html = '';
        html += '<div class="math-mobile-bar">' + renderControlsMarkup(meta, prevId, nextId, isDone, true, isBilingualSet) + '</div>';
        html += '<div class="math-paper-shell' + (railCollapsed ? ' rail-collapsed' : '') + '">';
        html += '  <button type="button" class="math-rail-expand-btn" aria-label="Show panel" title="Show panel">' + panelOpenIcon + '</button>';
        html += '  <aside class="math-exam-rail" aria-label="Set navigation and controls">';
        html += '    <button type="button" class="math-rail-collapse-btn" aria-label="Hide panel" title="Hide panel"><span>Controls &amp; Questions</span>' + panelCloseIcon + '</button>';
        html += renderControlsMarkup(meta, prevId, nextId, isDone, false, isBilingualSet);
        html += qMapHtml;
        html += '  </aside>';
        html += '  <div class="math-sheet-frame">';
        html += '    <div id="math-paper-body" class="math-paper-body lang-' + state.lang + '" style="--math-scale:' + state.scale.toFixed(2) + '">';
        html += cleanPaperHtml;
        html += '    </div>';
        html += '    <div class="math-bottom-nav">';
        html += '      <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + '>&larr; Previous Set</button>';
        html += '      <button type="button" class="math-btn math-back-trigger">All ' + catalog.length + ' Sets</button>';
        html += '      <button type="button" class="math-btn math-btn-primary math-next-trigger"' + (nextId ? '' : ' disabled') + '>Next Set &rarr;</button>';
        html += '    </div>';
        html += '  </div>';
        html += '</div>';

        container.innerHTML = html;

        if (state.allSolutionsShown) {
          container.querySelectorAll('.math-solution-box').forEach(function (box) {
            box.classList.add('open');
          });
          container.querySelectorAll('.math-sol-toggle').forEach(function (btn) {
            btn.textContent = 'Hide solution \u25BE';
          });
        }

        var paperBodyEl = document.getElementById('math-paper-body');
        if (paperBodyEl) {
          renderKatexInContainer(paperBodyEl);
          initDiagramsForSet(meta.id, paperBodyEl);
        }

        recordRecentSet(meta);
        initMathScrollSpy();

        // Bind shared handlers across desktop rail + mobile bar + bottom nav
        var paperShell = container.querySelector('.math-paper-shell');
        var collapseBtn = container.querySelector('.math-rail-collapse-btn');
        var expandBtn = container.querySelector('.math-rail-expand-btn');
        if (paperShell && collapseBtn && expandBtn) {
          collapseBtn.onclick = function () {
            paperShell.classList.add('rail-collapsed');
            try { localStorage.setItem('ln_math_rail_collapsed', 'true'); } catch (e) {}
          };
          expandBtn.onclick = function () {
            paperShell.classList.remove('rail-collapsed');
            try { localStorage.setItem('ln_math_rail_collapsed', 'false'); } catch (e) {}
          };
        }

        container.querySelectorAll('.math-back-trigger').forEach(function (b) {
          b.onclick = backToDirectory;
        });
        container.querySelectorAll('.math-set-select-sync').forEach(function (sel) {
          sel.onchange = function () { openSet(parseInt(sel.value, 10)); };
        });
        if (prevId) {
          container.querySelectorAll('.math-prev-trigger').forEach(function (b) {
            b.onclick = function () { openSet(prevId); };
          });
        }
        if (nextId) {
          container.querySelectorAll('.math-next-trigger').forEach(function (b) {
            b.onclick = function () { openSet(nextId); };
          });
        }

        container.querySelectorAll('.math-sol-toggle').forEach(function (btn) {
          btn.onclick = function () {
            var box = btn.nextElementSibling;
            if (!box) return;
            var open = box.classList.toggle('open');
            btn.textContent = open ? 'Hide solution \u25BE' : 'Show solution \u25BE';
            if (open) initDiagramsForSet(meta.id, box);
          };
        });

        container.querySelectorAll('.math-toggle-all-sync').forEach(function (toggleBtn) {
          toggleBtn.onclick = function () {
            state.allSolutionsShown = !state.allSolutionsShown;
            container.querySelectorAll('.math-solution-box').forEach(function (box) {
              box.classList.toggle('open', state.allSolutionsShown);
            });
            container.querySelectorAll('.math-sol-toggle').forEach(function (btn) {
              btn.textContent = state.allSolutionsShown ? 'Hide solution \u25BE' : 'Show solution \u25BE';
            });
            container.querySelectorAll('.math-toggle-all-sync').forEach(function (b) {
              b.textContent = state.allSolutionsShown ? 'Hide all solutions' : 'Show all solutions';
            });
            if (state.allSolutionsShown) initDiagramsForSet(meta.id, paperBodyEl || container);
          };
        });

        container.querySelectorAll('.math-mark-done-sync').forEach(function (markBtn) {
          markBtn.onclick = function () {
            var k = String(meta.id);
            if (state.doneMap[k]) delete state.doneMap[k];
            else state.doneMap[k] = true;
            saveDone();
            var nowDone = !!state.doneMap[k];
            container.querySelectorAll('.math-mark-done-sync').forEach(function (b) {
              b.classList.toggle('math-btn-done', nowDone);
              b.setAttribute('aria-pressed', String(nowDone));
              b.innerHTML = nowDone ? '&#10003; Set Completed' : 'Mark Set Completed';
            });
            recordRecentSet(meta);
            showMathToast(nowDone ? 'Set marked completed' : 'Set unmarked');
          };
        });

        container.querySelectorAll('.math-print-sync').forEach(function (b) {
          b.onclick = function () { window.print(); };
        });
        container.querySelectorAll('.math-copy-sync').forEach(function (b) {
          b.onclick = function () {
            var shareUrl = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(shareUrl).then(function () {
                showMathToast('Set link copied');
              }).catch(function () {
                showMathToast('Copy from address bar');
              });
            } else {
              showMathToast('Copy from address bar');
            }
          };
        });

        container.querySelectorAll('[data-lang]').forEach(function (btn) {
          btn.onclick = function () {
            state.lang = btn.getAttribute('data-lang');
            try { localStorage.setItem(langStorageKey, state.lang); } catch (e) {}
            applyPaperLang();
          };
        });

        container.querySelectorAll('.math-font-dec-sync').forEach(function (b) {
          b.onclick = function () {
            state.scale = Math.max(0.85, +(state.scale - 0.08).toFixed(2));
            applyPaperScale();
          };
        });
        container.querySelectorAll('.math-font-inc-sync').forEach(function (b) {
          b.onclick = function () {
            state.scale = Math.min(1.32, +(state.scale + 0.08).toFixed(2));
            applyPaperScale();
          };
        });

        container.querySelectorAll('.math-rail-qlink, .math-q-nav a[href^="#"]').forEach(function (link) {
          link.onclick = function (e) {
            e.preventDefault();
            var id = link.getAttribute('href').slice(1);
            var target = document.getElementById(id);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        });
      }

      function renderStandaloneSet(meta) {
        var isDone = !!state.doneMap[String(meta.id)];
        var prevId = meta.id > 1 ? meta.id - 1 : null;
        var nextId = meta.id < catalog.length ? meta.id + 1 : null;
        var selectOptions = catalog.map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === meta.id ? ' selected' : '') + '>' + escapeHtml(c.code + ' — ' + c.title) + '</option>';
        }).join('');

        var html = '';
        html += '<div class="math-standalone-shell" style="display:flex;flex-direction:column;gap:0.75rem;">';
        html += '  <div class="math-standalone-bar" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.7rem 0.9rem;background:var(--surface,#fff);border:1px solid var(--border,#dbe3ee);border-radius:12px;box-shadow:0 1px 3px rgba(15,23,42,.05);">';
        html += '    <button type="button" class="math-btn math-back-trigger">&larr; All ' + catalog.length + ' Sets</button>';
        html += '    <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + ' title="Previous Set">&lsaquo; Prev</button>';
        html += '    <button type="button" class="math-btn math-next-trigger"' + (nextId ? '' : ' disabled') + ' title="Next Set">Next &rsaquo;</button>';
        html += '    <select class="math-tb-select math-set-select-sync" aria-label="Jump to Set" style="flex:1;min-width:180px;max-width:360px;">' + selectOptions + '</select>';
        html += '    <button type="button" class="math-btn math-mark-done-sync' + (isDone ? ' math-btn-done' : '') + '" aria-pressed="' + String(isDone) + '">' + (isDone ? '&#10003; Completed' : 'Mark Completed') + '</button>';
        html += '    <button type="button" class="math-btn math-print-standalone-sync">Print</button>';
        html += '    <a href="' + escapeHtml(meta.htmlFile) + '" target="_blank" rel="noopener" class="math-btn math-btn-primary" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;">Open Standalone &#8599;</a>';
        html += '  </div>';
        html += '  <div class="math-standalone-frame-wrap" style="background:#fff;border:1px solid var(--border,#dbe3ee);border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(15,23,42,.06);">';
        html += '    <iframe id="math-standalone-iframe" src="' + escapeHtml(meta.htmlFile) + '" title="' + escapeHtml(meta.title) + '" style="width:100%;height:82vh;min-height:720px;border:0;display:block;background:#fff;"></iframe>';
        html += '  </div>';
        html += '  <div class="math-bottom-nav">';
        html += '    <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + '>&larr; Previous Set</button>';
        html += '    <button type="button" class="math-btn math-back-trigger">All ' + catalog.length + ' Sets</button>';
        html += '    <button type="button" class="math-btn math-btn-primary math-next-trigger"' + (nextId ? '' : ' disabled') + '>Next Set &rarr;</button>';
        html += '  </div>';
        html += '</div>';

        container.innerHTML = html;
        recordRecentSet(meta);

        container.querySelectorAll('.math-back-trigger').forEach(function (b) {
          b.onclick = backToDirectory;
        });
        container.querySelectorAll('.math-set-select-sync').forEach(function (sel) {
          sel.onchange = function () { openSet(parseInt(sel.value, 10)); };
        });
        if (prevId) {
          container.querySelectorAll('.math-prev-trigger').forEach(function (b) {
            b.onclick = function () { openSet(prevId); };
          });
        }
        if (nextId) {
          container.querySelectorAll('.math-next-trigger').forEach(function (b) {
            b.onclick = function () { openSet(nextId); };
          });
        }
        container.querySelectorAll('.math-mark-done-sync').forEach(function (markBtn) {
          markBtn.onclick = function () {
            var k = String(meta.id);
            if (state.doneMap[k]) delete state.doneMap[k];
            else state.doneMap[k] = true;
            saveDone();
            var nowDone = !!state.doneMap[k];
            container.querySelectorAll('.math-mark-done-sync').forEach(function (b) {
              b.classList.toggle('math-btn-done', nowDone);
              b.setAttribute('aria-pressed', String(nowDone));
              b.innerHTML = nowDone ? '&#10003; Completed' : 'Mark Completed';
            });
            recordRecentSet(meta);
            showMathToast(nowDone ? 'Set marked completed' : 'Set unmarked');
          };
        });
        var printBtn = container.querySelector('.math-print-standalone-sync');
        if (printBtn) {
          printBtn.onclick = function () {
            var ifr = document.getElementById('math-standalone-iframe');
            try {
              if (ifr && ifr.contentWindow) {
                ifr.contentWindow.focus();
                ifr.contentWindow.print();
                return;
              }
            } catch (e) {}
            window.open(meta.htmlFile, '_blank', 'noopener');
          };
        }
      }

      function render() {
        if (state.view === 'paper' && state.activeSetId) {
          var activeMeta = catalog.find(function (c) { return c.id === state.activeSetId; });
          if (activeMeta && activeMeta.htmlFile) renderStandaloneSet(activeMeta);
          else if (!dataStore[state.activeSetId]) openSet(state.activeSetId);
          else renderPaper();
        } else {
          renderDirectory();
        }
      }

      render();
    }
  };
})();
