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
        if (disp !== undefined) return m;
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
        '\\frac': '\\genfrac{}{}{}{0}{#1}{#2}'
      },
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

      function renderDirectory() {
        var doneCount = getDoneCount();
        var pct = catalog.length ? Math.round((doneCount / catalog.length) * 100) : 0;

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

        var yearsMap = {};
        catalog.forEach(function (c) { yearsMap[String(c.year)] = true; });
        var years = Object.keys(yearsMap).sort().reverse();
        var firstMeta = catalog[0];

        var html = '';
        html += '<div class="math-top-bar">';
        html += '  <div class="math-mode-switch" role="tablist">';
        html += '    <button type="button" class="math-mode-tab active" data-tab="directory"><span class="material-symbols-outlined" style="font-size:17px;">list_alt</span> All ' + catalog.length + ' Sets</button>';
        html += '    <button type="button" class="math-mode-tab" data-tab="paper"><span class="material-symbols-outlined" style="font-size:17px;">article</span> ' + (state.activeSetId ? ('Resume Set ' + state.activeSetId) : 'Open Set 01') + '</button>';
        html += '  </div>';
        html += '  <div class="math-progress-pill">';
        html += '    <span>' + doneCount + ' / ' + catalog.length + ' Solved (' + pct + '%)</span>';
        html += '    <span class="math-progress-track"><span class="math-progress-fill" style="width:' + pct + '%;"></span></span>';
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-filter-panel">';
        html += '  <div class="math-search-row">';
        html += '    <div class="math-search-box">';
        html += '      <span class="material-symbols-outlined">search</span>';
        html += '      <input type="text" id="math-dir-search" class="math-search-input" placeholder="Search set (e.g. Set 01, Bagmati, Gandaki, CDC Model, 2081)..." value="' + escapeHtml(state.search) + '" />';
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
        html += '  <div class="math-filter-pills">';
        cats.forEach(function (cat) {
          html += '<button type="button" class="math-fpill' + (state.category === cat.id ? ' active' : '') + '" data-cat="' + cat.id + '">' + escapeHtml(cat.label) + '</button>';
        });
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-catalog-meta"><span>Showing <strong>' + filtered.length + '</strong> of <strong>' + catalog.length + '</strong> sets</span></div>';

        if (!filtered.length) {
          html += '<div class="math-empty-state"><h3>No matching question sets found</h3><p>Try clearing your filter or searching another province or year.</p><button type="button" class="math-btn math-btn-primary" id="math-reset-filters">Reset Filters</button></div>';
        } else {
          html += '<div class="math-set-grid">';
          filtered.forEach(function (item) {
            var isDone = !!state.doneMap[String(item.id)];
            var cleanTitle = item.title.replace(/\s*\(Opt\. Math\)\s*/i, '');
            html += '<button type="button" class="math-set-card' + (isDone ? ' is-completed' : '') + '" data-open-set="' + item.id + '">';
            html += '  <div>';
            html += '    <div class="math-set-card-head">';
            html += '      <span class="math-set-num">' + escapeHtml(item.code) + '</span>';
            html += '      <span class="math-set-year">' + escapeHtml(item.year) + ' BS</span>';
            html += '    </div>';
            html += '    <h3 class="math-set-card-title">' + escapeHtml(cleanTitle) + '</h3>';
            html += '  </div>';
            html += '  <div class="math-set-card-foot">';
            html += '    <span>' + item.questionCount + ' Questions &middot; ' + item.fullMarks + ' Marks</span>';
            if (isDone) html += '    <span class="math-done-tag">&#10003; Solved</span>';
            else html += '    <span>Open &rarr;</span>';
            html += '  </div>';
            html += '</button>';
          });
          html += '</div>';
        }

        container.innerHTML = html;

        var searchEl = document.getElementById('math-dir-search');
        if (searchEl) {
          searchEl.addEventListener('input', function () {
            state.search = searchEl.value.trim();
            renderDirectory();
            var refocused = document.getElementById('math-dir-search');
            if (refocused) {
              refocused.focus();
              refocused.setSelectionRange(refocused.value.length, refocused.value.length);
            }
          });
        }
        var yearEl = document.getElementById('math-dir-year');
        if (yearEl) {
          yearEl.addEventListener('change', function () {
            state.year = yearEl.value;
            renderDirectory();
          });
        }
        container.querySelectorAll('[data-cat]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.category = btn.getAttribute('data-cat');
            renderDirectory();
          });
        });
        container.querySelectorAll('[data-open-set]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openSet(parseInt(btn.getAttribute('data-open-set'), 10));
          });
        });
        container.querySelectorAll('[data-tab="paper"]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            openSet(state.activeSetId || 1);
          });
        });
        var resetBtn = document.getElementById('math-reset-filters');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            state.search = '';
            state.category = 'all';
            state.year = 'all';
            renderDirectory();
          });
        }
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
        d += '  <button type="button" class="math-btn math-mark-done-sync' + (isDone ? ' math-btn-done' : '') + '">' + (isDone ? '&#10003; Set Completed' : 'Mark Set Completed') + '</button>';
        d += '  <div class="math-font-ctrl" aria-label="Text size"><button type="button" class="math-font-dec-sync">A-</button><span class="math-font-readout-sync">' + Math.round(state.scale * 100) + '%</span><button type="button" class="math-font-inc-sync">A+</button></div>';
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

        var html = '';
        html += '<div class="math-mobile-bar">' + renderControlsMarkup(meta, prevId, nextId, isDone, true, isBilingualSet) + '</div>';
        html += '<div class="math-paper-shell">';
        html += '  <aside class="math-exam-rail" aria-label="Set navigation and controls">';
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
        }

        // Bind shared handlers across desktop rail + mobile bar + bottom nav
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
              b.innerHTML = nowDone ? '&#10003; Set Completed' : 'Mark Set Completed';
            });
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

      function render() {
        if (state.view === 'paper' && state.activeSetId) {
          if (!dataStore[state.activeSetId]) openSet(state.activeSetId);
          else renderPaper();
        } else {
          renderDirectory();
        }
      }

      render();
    }
  };
})();
