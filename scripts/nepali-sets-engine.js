/* ═══════════════════════════════════════════════════════
   LearnNepal — NEB Class 12 Nepali Exam Sets Studio v1.0
   Matches the Class 10 Opt. Math / Compulsory Math 55-Set Studio
   Directory Grid + Collapsible Split Rail + Clean Exam Paper Sheet
   Works offline (file:// via bundles/nepali.js) and over HTTP
   ═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var STORAGE_DONE = 'ln_nepali_done';
  var STORAGE_SCALE = 'ln_nepali_scale';
  var STORAGE_RAIL = 'ln_nepali_rail_collapsed';
  var STORAGE_RECENT = 'ln_qb_recent';

  var DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  function toNpDigits(n) {
    return String(n).replace(/\d/g, function (d) { return DEVANAGARI_DIGITS[Number(d)]; });
  }

  function escHtml(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(html) {
    return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function safeGet(k, fallback) {
    try {
      var v = localStorage.getItem(k);
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }

  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }

  function buildCatalogFromData(raw) {
    var sets = [];
    var idx = 0;
    (raw && raw.exams || []).forEach(function (exam) {
      var year = String(exam.year || '');
      var etObj = typeof exam.examType === 'object' && exam.examType
        ? exam.examType
        : { id: String(exam.examType || 'regular').toLowerCase(), name: String(exam.examType || 'Regular') };
      var isSupp = etObj.id !== 'regular';
      var etLabelNp = isSupp ? 'मौका / पूरक परीक्षा' : 'नियमित परीक्षा';
      var etLabelEn = isSupp ? 'Supplementary' : 'Regular';
      var fullMarks = exam.fullMarks || 75;
      var duration = exam.duration || '3 Hours';
      var instructions = Array.isArray(exam.instructions) ? exam.instructions : [];

      (exam.sets || []).forEach(function (set) {
        idx++;
        var setName = String(set.name || ('Set ' + idx)).trim();
        var setCodeMatch = setName.match(/\(([^)]+)\)/);
        var setCode = setCodeMatch ? setCodeMatch[1] : '';
        var shortSetName = setName.replace(/\s*\([^)]*\)\s*/g, ' ').trim() || setName;

        var questions = [];
        (set.groups || []).forEach(function (grp) {
          (grp.questions || []).forEach(function (q) {
            questions.push(q);
          });
        });

        var searchBlob = [
          'SET ' + (idx < 10 ? '0' + idx : idx),
          idx,
          year,
          toNpDigits(year),
          etLabelNp,
          etLabelEn,
          etObj.name,
          setName,
          shortSetName,
          setCode
        ].concat(questions.map(function (q) {
          var blocks = (q.question && q.question.content) || [];
          return blocks.map(function (b) {
            return stripHtml(b.nepali || b.value || b.english || '');
          }).join(' ');
        })).join(' ').toLowerCase();

        sets.push({
          id: idx,
          code: 'SET ' + (idx < 10 ? '0' + idx : idx),
          year: year,
          yearNp: toNpDigits(year),
          category: isSupp ? 'supplementary' : 'regular',
          examTypeName: etObj.name || etLabelNp,
          examTypeNp: etLabelNp,
          examTypeEn: etLabelEn,
          setName: setName,
          shortSetName: shortSetName,
          setCode: setCode,
          title: year + ' ' + etLabelNp + ' — ' + shortSetName,
          subtitle: setCode ? ('प्रश्नपत्र कोड: ' + setCode + ' · ' + etLabelEn) : etLabelEn,
          fullMarks: fullMarks,
          duration: duration,
          instructions: instructions,
          questions: questions,
          questionCount: questions.length,
          searchBlob: searchBlob
        });
      });
    });
    return sets;
  }

  function showToast(msg) {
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
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function getQuestionHtml(q) {
    var blocks = (q.question && Array.isArray(q.question.content)) ? q.question.content : [];
    return blocks.map(function (b) {
      if (!b) return '';
      if (typeof b === 'string') return escHtml(b).replace(/\n/g, '<br>');
      var content = b.nepali || b.value || b.english || '';
      if (!content) return '';
      // Existing Nepali dataset stores trusted semantic HTML (<div class="qbe-ne-qtitle">...)
      if (/<[a-z][\s\S]*>/i.test(content)) {
        return '<div class="qbe-html-content">' + content + '</div>';
      }
      return '<div class="qbe-text-block">' + escHtml(content).replace(/\n/g, '<br>') + '</div>';
    }).join('');
  }

  function getQuestionSnippet(q) {
    var blocks = (q.question && Array.isArray(q.question.content)) ? q.question.content : [];
    var raw = blocks.map(function (b) { return stripHtml(b.nepali || b.value || b.english || ''); }).join(' ').trim();
    // Friendly short label for the question map rail
    if (/अक्षरीकरण|अक्षर संरचना/.test(raw)) return 'अक्षर संरचना';
    if (/वर्णविन्यास/.test(raw)) return 'वर्णविन्यास';
    if (/पदवर्ग/.test(raw)) return 'पदवर्ग';
    if (/शब्द निर्माण|उपसर्ग|प्रत्यय|समास|द्वित्व/.test(raw)) return 'शब्द निर्माण';
    if (/कारक|विभक्ति/.test(raw)) return 'कारक / विभक्ति';
    if (/काल|पक्ष|भाव/.test(raw)) return 'काल / पक्ष / भाव';
    if (/वाच्य/.test(raw)) return 'वाच्य';
    if (/वाक्य रूपान्तरण|संश्लेषण|वाक्य/.test(raw)) return 'वाक्य रूपान्तरण';
    if (/बोधात्मक|अनुच्छेद/.test(raw)) return 'गद्यांश बोध';
    if (/ब्यावहारिक|निमन्त्रणा|निवेदन|सूचना|विज्ञापन|चिठी|पत्र|संवाद|सम्पादकीय/.test(raw)) return 'व्यावहारिक लेखन';
    if (/सारांश|बुँदा/.test(raw)) return 'बुँदा / सारांश';
    if (/प्रतिक्रिया|समीक्षा|विवेचना/.test(raw)) return 'साहित्य समीक्षा';
    if (/व्याख्या/.test(raw)) return 'सप्रसङ्ग व्याख्या';
    if (/निबन्ध/.test(raw)) return 'निबन्ध लेखन';
    if (/जीवनी/.test(raw)) return 'जीवनी लेखन';
    if (/प्रतिवेदन/.test(raw)) return 'प्रतिवेदन लेखन';
    return raw.length > 22 ? raw.slice(0, 22) + '…' : raw;
  }

  window.LNNepaliSetsEngine = {
    init: function (cfg) {
      var container = document.querySelector(cfg.mountSelector || '#nepali-app');
      if (!container) return;

      var dataUrl = cfg.dataUrl || '../../../../data/question-bank/nepali.json';
      var fileKey = String(dataUrl).split('/').pop().split('?')[0];

      var state = {
        catalog: [],
        view: 'directory',
        activeSetId: null,
        search: '',
        category: 'all',
        year: 'all',
        scale: parseFloat(safeGet(STORAGE_SCALE, '1')) || 1.0,
        doneMap: {}
      };

      if (isNaN(state.scale) || state.scale < 0.85 || state.scale > 1.32) state.scale = 1.0;
      try { state.doneMap = JSON.parse(safeGet(STORAGE_DONE, '{}')) || {}; } catch (e) { state.doneMap = {}; }

      var spyObserver = null;

      function saveDone() {
        safeSet(STORAGE_DONE, JSON.stringify(state.doneMap));
      }

      function getDoneCount() {
        var c = 0;
        state.catalog.forEach(function (item) {
          if (state.doneMap[String(item.id)]) c++;
        });
        return c;
      }

      function updateUrl(setId) {
        try {
          var url = new URL(window.location.href);
          if (setId) url.searchParams.set('set', String(setId));
          else url.searchParams.delete('set');
          window.history.replaceState({}, '', url.toString());
        } catch (e) {}
      }

      function recordRecent(meta) {
        if (!meta) return;
        try {
          safeSet(STORAGE_RECENT, JSON.stringify({
            subjectKey: 'nepali',
            title: 'Class 12 नेपाली — ' + meta.code + ' (' + meta.year + ')',
            url: window.location.pathname + '?set=' + meta.id,
            total: state.catalog.length,
            done: getDoneCount(),
            saved: 0,
            ts: Date.now()
          }));
        } catch (e) {}
      }

      function applyScale() {
        var body = document.getElementById('math-paper-body');
        if (body) body.style.setProperty('--math-scale', state.scale.toFixed(2));
        container.querySelectorAll('.math-font-readout-sync').forEach(function (el) {
          el.textContent = Math.round(state.scale * 100) + '%';
        });
        safeSet(STORAGE_SCALE, state.scale.toFixed(2));
      }

      function initScrollSpy() {
        if (spyObserver) { spyObserver.disconnect(); spyObserver = null; }
        if (typeof IntersectionObserver === 'undefined') return;
        var links = Array.prototype.slice.call(container.querySelectorAll('.math-rail-qlink'));
        if (!links.length) return;
        var map = Object.create(null);
        links.forEach(function (a) {
          var href = a.getAttribute('href') || '';
          if (href.indexOf('#') === 0) map[href.slice(1)] = a;
        });
        spyObserver = new IntersectionObserver(function (entries) {
          var vis = entries.filter(function (e) { return e.isIntersecting; });
          if (!vis.length) return;
          vis.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
          var active = map[vis[0].target.id];
          if (!active) return;
          links.forEach(function (a) { a.classList.toggle('active', a === active); });
        }, { rootMargin: '-90px 0px -65% 0px', threshold: 0.05 });

        container.querySelectorAll('.math-question-card').forEach(function (card) {
          if (map[card.id]) spyObserver.observe(card);
        });
      }

      function openSet(setId) {
        var meta = state.catalog.find(function (c) { return c.id === setId; });
        if (!meta) return;
        state.view = 'paper';
        state.activeSetId = setId;
        updateUrl(setId);
        renderPaper();
        recordRecent(meta);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function backToDirectory() {
        state.view = 'directory';
        updateUrl(null);
        renderDirectory();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function renderDirectoryGridOnly() {
        var qLower = (state.search || '').trim().toLowerCase();
        var filtered = state.catalog.filter(function (item) {
          if (state.category === 'completed' && !state.doneMap[String(item.id)]) return false;
          if (state.category === 'regular' && item.category !== 'regular') return false;
          if (state.category === 'supplementary' && item.category !== 'supplementary') return false;
          if (state.year !== 'all' && String(item.year) !== state.year) return false;
          if (qLower && item.searchBlob.indexOf(qLower) === -1) return false;
          return true;
        });

        var metaEl = document.getElementById('nepali-catalog-meta');
        if (metaEl) {
          metaEl.innerHTML = '<span><strong>' + filtered.length + '</strong> / ' + state.catalog.length + ' प्रश्नपत्र सेटहरू देखाइएको छ</span>';
        }

        var resultsEl = document.getElementById('nepali-catalog-results');
        if (!resultsEl) return;

        if (!filtered.length) {
          resultsEl.innerHTML =
            '<div class="math-empty-state">' +
              '<h3>मिल्दो प्रश्नपत्र सेट फेला परेन</h3>' +
              '<p>खोज शब्द परिवर्तन गर्नुहोस् वा फिल्टर रिसेट गरेर सबै १० सेट हेर्नुहोस् ।</p>' +
              '<button type="button" class="math-btn math-btn-primary" id="nepali-reset-filters">फिल्टर रिसेट</button>' +
            '</div>';
          var rBtn = document.getElementById('nepali-reset-filters');
          if (rBtn) {
            rBtn.onclick = function () {
              state.search = '';
              state.category = 'all';
              state.year = 'all';
              var se = document.getElementById('nepali-dir-search');
              var ye = document.getElementById('nepali-dir-year');
              if (se) se.value = '';
              if (ye) ye.value = 'all';
              container.querySelectorAll('[data-cat]').forEach(function (b) {
                var on = b.getAttribute('data-cat') === 'all';
                b.classList.toggle('active', on);
                b.setAttribute('aria-pressed', String(on));
              });
              renderDirectoryGridOnly();
            };
          }
          return;
        }

        var gHtml = '<div class="math-set-grid">';
        filtered.forEach(function (item) {
          var isDone = !!state.doneMap[String(item.id)];
          gHtml += '<button type="button" class="math-set-card' + (isDone ? ' is-completed' : '') + '" data-open-set="' + item.id + '">';
          gHtml += '  <div>';
          gHtml += '    <div class="math-set-card-head">';
          gHtml += '      <span class="math-set-num">' + escHtml(item.code) + '</span>';
          gHtml += '      <span class="math-set-year">' + escHtml(item.yearNp) + ' BS</span>';
          gHtml += '    </div>';
          gHtml += '    <h3 class="math-set-card-title">' + escHtml(item.examTypeNp + ' — ' + item.shortSetName) + '</h3>';
          if (item.setCode) {
            gHtml += '  <p class="math-set-card-sub">' + escHtml(item.subtitle) + '</p>';
          }
          gHtml += '  </div>';
          gHtml += '  <div class="math-set-card-foot">';
          gHtml += '    <span>' + toNpDigits(item.questionCount) + ' प्रश्न &middot; ' + toNpDigits(item.fullMarks) + ' अङ्क</span>';
          if (isDone) gHtml += '    <span class="math-done-tag">&#10003; अभ्यास गरिएको</span>';
          else gHtml += '    <span>खोल्नुहोस् &rarr;</span>';
          gHtml += '  </div>';
          gHtml += '</button>';
        });
        gHtml += '</div>';
        resultsEl.innerHTML = gHtml;

        resultsEl.querySelectorAll('[data-open-set]').forEach(function (btn) {
          btn.onclick = function () {
            openSet(parseInt(btn.getAttribute('data-open-set'), 10));
          };
        });
      }

      function renderDirectory() {
        var doneCount = getDoneCount();
        var total = state.catalog.length;
        var pct = total ? Math.round((doneCount / total) * 100) : 0;

        var yearsMap = {};
        state.catalog.forEach(function (c) { yearsMap[String(c.year)] = true; });
        var years = Object.keys(yearsMap).sort().reverse();
        var regCount = state.catalog.filter(function (c) { return c.category === 'regular'; }).length;
        var suppCount = state.catalog.filter(function (c) { return c.category === 'supplementary'; }).length;

        var html = '';
        html += '<div class="math-top-bar">';
        html += '  <div class="math-mode-switch" role="tablist" aria-label="View mode">';
        html += '    <button type="button" class="math-mode-tab active" role="tab" aria-selected="true" data-tab="directory"><span class="material-symbols-outlined" aria-hidden="true" style="font-size:17px;">list_alt</span> सबै ' + total + ' सेटहरू</button>';
        html += '    <button type="button" class="math-mode-tab" role="tab" aria-selected="false" data-tab="paper"><span class="material-symbols-outlined" aria-hidden="true" style="font-size:17px;">article</span> ' + (state.activeSetId ? ('सेट ' + state.activeSetId + ' जारी राख्नुहोस्') : 'सेट 01 खोल्नुहोस्') + '</button>';
        html += '  </div>';
        html += '  <div class="math-progress-pill">';
        html += '    <span>' + doneCount + ' / ' + total + ' अभ्यास सम्पन्न (' + pct + '%)</span>';
        html += '    <span class="math-progress-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Nepali sets completed"><span class="math-progress-fill" style="width:' + pct + '%;"></span></span>';
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-filter-panel">';
        html += '  <div class="math-search-row">';
        html += '    <div class="math-search-box">';
        html += '      <span class="material-symbols-outlined" aria-hidden="true">search</span>';
        html += '      <input type="search" id="nepali-dir-search" class="math-search-input" placeholder="सेट वा प्रश्न खोज्नुहोस् (जस्तै: 2083, Set B, निबन्ध, अक्षरीकरण)…" aria-label="Search Nepali exam sets" autocomplete="off" value="' + escHtml(state.search) + '" />';
        html += '    </div>';
        html += '    <select id="nepali-dir-year" class="math-year-select" aria-label="Filter by year">';
        html += '      <option value="all"' + (state.year === 'all' ? ' selected' : '') + '>सबै वर्ष (All Years)</option>';
        years.forEach(function (y) {
          html += '      <option value="' + escHtml(y) + '"' + (state.year === y ? ' selected' : '') + '>' + escHtml(y) + ' BS (' + toNpDigits(y) + ')</option>';
        });
        html += '    </select>';
        html += '  </div>';

        var cats = [
          { id: 'all', label: 'सबै (' + total + ')' },
          { id: 'regular', label: 'नियमित परीक्षा (' + regCount + ')' },
          { id: 'supplementary', label: 'मौका / पूरक (' + suppCount + ')' },
          { id: 'completed', label: 'अभ्यास गरिएको (' + doneCount + ')' }
        ];
        html += '  <div class="math-filter-pills" role="group" aria-label="Filter by exam type">';
        cats.forEach(function (cat) {
          html += '<button type="button" class="math-fpill' + (state.category === cat.id ? ' active' : '') + '" aria-pressed="' + String(state.category === cat.id) + '" data-cat="' + cat.id + '">' + escHtml(cat.label) + '</button>';
        });
        html += '  </div>';
        html += '</div>';

        html += '<div class="math-catalog-meta" id="nepali-catalog-meta" aria-live="polite"></div>';
        html += '<div id="nepali-catalog-results"></div>';

        container.innerHTML = html;
        renderDirectoryGridOnly();

        var searchTimer = null;
        var se = document.getElementById('nepali-dir-search');
        if (se) {
          se.addEventListener('input', function () {
            clearTimeout(searchTimer);
            var val = se.value.trim();
            searchTimer = setTimeout(function () {
              state.search = val;
              renderDirectoryGridOnly();
            }, 140);
          });
        }
        var ye = document.getElementById('nepali-dir-year');
        if (ye) {
          ye.addEventListener('change', function () {
            state.year = ye.value;
            renderDirectoryGridOnly();
          });
        }
        container.querySelectorAll('[data-cat]').forEach(function (btn) {
          btn.onclick = function () {
            state.category = btn.getAttribute('data-cat');
            container.querySelectorAll('[data-cat]').forEach(function (b) {
              var on = b === btn;
              b.classList.toggle('active', on);
              b.setAttribute('aria-pressed', String(on));
            });
            renderDirectoryGridOnly();
          };
        });
        container.querySelectorAll('[data-tab="paper"]').forEach(function (btn) {
          btn.onclick = function () {
            openSet(state.activeSetId || 1);
          };
        });
      }

      function renderControlsMarkup(meta, prevId, nextId, isDone, isMobile) {
        var total = state.catalog.length;
        var selectOpts = state.catalog.map(function (c) {
          return '<option value="' + c.id + '"' + (c.id === meta.id ? ' selected' : '') + '>' +
            escHtml(c.code + ' — ' + c.year + ' ' + c.examTypeEn + ' ' + c.shortSetName) + '</option>';
        }).join('');

        if (isMobile) {
          var m = '';
          m += '<button type="button" class="math-btn math-back-trigger">&larr; सबै ' + total + '</button>';
          m += '<select class="math-tb-select math-set-select-sync" aria-label="Select Nepali Set">' + selectOpts + '</select>';
          m += '<button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + ' aria-label="Previous Set">&lsaquo;</button>';
          m += '<button type="button" class="math-btn math-next-trigger"' + (nextId ? '' : ' disabled') + ' aria-label="Next Set">&rsaquo;</button>';
          m += '<button type="button" class="math-btn math-mark-done-sync' + (isDone ? ' math-btn-done' : '') + '" aria-pressed="' + String(isDone) + '">' + (isDone ? '&#10003; सम्पन्न' : 'अभ्यास चिन्ह') + '</button>';
          m += '<div class="math-font-ctrl"><button type="button" class="math-font-dec-sync" aria-label="Decrease text size">A-</button><span class="math-font-readout-sync">' + Math.round(state.scale * 100) + '%</span><button type="button" class="math-font-inc-sync" aria-label="Increase text size">A+</button></div>';
          return m;
        }

        var d = '';
        d += '<div class="math-rail-block">';
        d += '  <div class="math-rail-row">';
        d += '    <button type="button" class="math-btn math-back-trigger" style="flex:1;">&larr; सबै ' + total + ' सेट</button>';
        d += '    <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + ' title="अघिल्लो सेट" aria-label="Previous Set">&lsaquo;</button>';
        d += '    <button type="button" class="math-btn math-next-trigger"' + (nextId ? '' : ' disabled') + ' title="अर्को सेट" aria-label="Next Set">&rsaquo;</button>';
        d += '  </div>';
        d += '  <select class="math-tb-select math-set-select-sync" aria-label="Jump to Set">' + selectOpts + '</select>';
        d += '</div>';

        d += '<div class="math-rail-block">';
        d += '  <span class="math-rail-label">प्रश्नपत्र नियन्त्रण</span>';
        d += '  <button type="button" class="math-btn math-mark-done-sync' + (isDone ? ' math-btn-done' : '') + '" aria-pressed="' + String(isDone) + '">' + (isDone ? '&#10003; अभ्यास सम्पन्न' : 'अभ्यास सम्पन्न चिन्ह') + '</button>';
        d += '  <div class="math-font-ctrl" aria-label="Text size"><button type="button" class="math-font-dec-sync" aria-label="Decrease text size">A-</button><span class="math-font-readout-sync">' + Math.round(state.scale * 100) + '%</span><button type="button" class="math-font-inc-sync" aria-label="Increase text size">A+</button></div>';
        d += '  <div class="math-rail-row">';
        d += '    <button type="button" class="math-btn math-print-sync" style="flex:1;">Print</button>';
        d += '    <button type="button" class="math-btn math-copy-sync" style="flex:1;">Copy Link</button>';
        d += '  </div>';
        d += '</div>';
        return d;
      }

      function renderPaper() {
        var meta = state.catalog.find(function (c) { return c.id === state.activeSetId; });
        if (!meta) { renderDirectory(); return; }

        var isDone = !!state.doneMap[String(meta.id)];
        var prevId = meta.id > 1 ? meta.id - 1 : null;
        var nextId = meta.id < state.catalog.length ? meta.id + 1 : null;
        var railCollapsed = safeGet(STORAGE_RAIL, 'false') === 'true';

        var panelCloseIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="15 10 12 12 15 14"/></svg>';
        var panelOpenIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="13 10 16 12 13 14"/></svg>';

        // Question Map Rail
        var qMapHtml = '<div class="math-rail-block">';
        qMapHtml += '  <span class="math-rail-label">प्रश्नहरू (' + meta.questionCount + ')</span>';
        qMapHtml += '  <nav class="math-rail-qmap" aria-label="Jump to question">';
        meta.questions.forEach(function (q, i) {
          var qId = 'np-q-' + (q.id || (meta.id + '-' + (i + 1)));
          var qNum = q.questionNumber || toNpDigits(i + 1);
          var snippet = getQuestionSnippet(q);
          qMapHtml += '<a href="#' + escHtml(qId) + '" class="math-rail-qlink">';
          qMapHtml += '  <span class="math-rail-qnum">प्र.' + escHtml(qNum) + '</span>';
          qMapHtml += '  <span class="math-rail-qtopic">' + escHtml(snippet) + '</span>';
          if (q.marks) qMapHtml += '  <span class="math-rail-qmarks">' + escHtml(q.marks) + 'm</span>';
          qMapHtml += '</a>';
        });
        qMapHtml += '  </nav>';
        qMapHtml += '</div>';

        // Mobile quick-jump pills
        var qNavMobile = '<div class="math-q-nav" aria-label="Quick question jump">';
        meta.questions.forEach(function (q, i) {
          var qId = 'np-q-' + (q.id || (meta.id + '-' + (i + 1)));
          qNavMobile += '<a href="#' + escHtml(qId) + '">' + escHtml(q.questionNumber || toNpDigits(i + 1)) + '</a>';
        });
        qNavMobile += '</div>';

        // Questions HTML
        var qsHtml = meta.questions.map(function (q, i) {
          var qId = 'np-q-' + (q.id || (meta.id + '-' + (i + 1)));
          var qNum = q.questionNumber || toNpDigits(i + 1);
          return '<article class="math-question-card np-question-card" id="' + escHtml(qId) + '">' +
            '<div class="math-q-inline-row">' +
              '<span class="math-q-num np-q-num">' + escHtml(qNum) + '</span>' +
              '<div class="np-q-stem">' + getQuestionHtml(q) + '</div>' +
              (q.marks ? '<div class="math-q-meta-pills"><span class="math-q-marks">' + toNpDigits(q.marks) + ' अङ्क</span></div>' : '') +
            '</div>' +
          '</article>';
        }).join('');

        var html = '';
        html += '<div class="math-mobile-bar">' + renderControlsMarkup(meta, prevId, nextId, isDone, true) + '</div>';
        html += '<div class="math-paper-shell' + (railCollapsed ? ' rail-collapsed' : '') + '">';
        html += '  <button type="button" class="math-rail-expand-btn" aria-label="Show panel" title="Show panel">' + panelOpenIcon + '</button>';
        html += '  <aside class="math-exam-rail" aria-label="Set navigation and controls">';
        html += '    <button type="button" class="math-rail-collapse-btn" aria-label="Hide panel" title="Hide panel"><span>नियन्त्रण र प्रश्नहरू</span>' + panelCloseIcon + '</button>';
        html +=      renderControlsMarkup(meta, prevId, nextId, isDone, false);
        html +=      qMapHtml;
        html += '  </aside>';
        html += '  <div class="math-sheet-frame">';
        html += '    <div id="math-paper-body" class="math-paper-body np-paper-body" lang="ne" style="--math-scale:' + state.scale.toFixed(2) + '">';
        html += '      <div class="math-intro-card">';
        html += '        <div class="math-mh-badges">';
        html += '          <span class="math-mh-badge primary">NEB कक्षा १२ &middot; अनिवार्य नेपाली</span>';
        html += '          <span class="math-mh-badge secondary">' + escHtml(meta.code) + ' of ' + state.catalog.length + '</span>';
        html += '          <span class="math-mh-badge secondary">' + escHtml(meta.examTypeNp) + '</span>';
        html += '        </div>';
        html += '        <h2 class="math-mh-title">' + escHtml(meta.year + ' ' + meta.examTypeNp + ' — ' + meta.setName) + '</h2>';
        html += '        <div class="math-mh-grid">';
        html += '          <div class="math-mh-item"><span class="math-mh-label">परीक्षा वर्ष</span><span class="math-mh-val">' + escHtml(meta.yearNp) + ' BS (' + escHtml(meta.year) + ')</span></div>';
        html += '          <div class="math-mh-item"><span class="math-mh-label">पूर्णाङ्क</span><span class="math-mh-val">' + toNpDigits(meta.fullMarks) + ' अङ्क</span></div>';
        html += '          <div class="math-mh-item"><span class="math-mh-label">उत्तीर्णाङ्क</span><span class="math-mh-val">२७ अङ्क</span></div>';
        html += '          <div class="math-mh-item"><span class="math-mh-label">समय</span><span class="math-mh-val">३:०० घण्टा</span></div>';
        html += '        </div>';
        html +=          qNavMobile;
        html += '      </div>';
        html += '      <div class="np-paper-notice">सबै प्रश्नहरू अनिवार्य छन् । प्रश्नको अङ्कभार दायाँतिर देखाइएको छ । (प्रश्नपत्र मात्र — उत्तर बिना अभ्यासका लागि)</div>';
        html +=        qsHtml;
        html += '    </div>';
        html += '    <div class="math-bottom-nav">';
        html += '      <button type="button" class="math-btn math-prev-trigger"' + (prevId ? '' : ' disabled') + '>&larr; अघिल्लो सेट</button>';
        html += '      <button type="button" class="math-btn math-back-trigger">सबै ' + state.catalog.length + ' सेटहरू</button>';
        html += '      <button type="button" class="math-btn math-btn-primary math-next-trigger"' + (nextId ? '' : ' disabled') + '>अर्को सेट &rarr;</button>';
        html += '    </div>';
        html += '  </div>';
        html += '</div>';

        container.innerHTML = html;

        // Bind handlers
        var shell = container.querySelector('.math-paper-shell');
        var colBtn = container.querySelector('.math-rail-collapse-btn');
        var expBtn = container.querySelector('.math-rail-expand-btn');
        if (shell && colBtn && expBtn) {
          colBtn.onclick = function () { shell.classList.add('rail-collapsed'); safeSet(STORAGE_RAIL, 'true'); };
          expBtn.onclick = function () { shell.classList.remove('rail-collapsed'); safeSet(STORAGE_RAIL, 'false'); };
        }
        container.querySelectorAll('.math-back-trigger').forEach(function (b) { b.onclick = backToDirectory; });
        container.querySelectorAll('.math-set-select-sync').forEach(function (sel) {
          sel.onchange = function () { openSet(parseInt(sel.value, 10)); };
        });
        if (prevId) container.querySelectorAll('.math-prev-trigger').forEach(function (b) { b.onclick = function () { openSet(prevId); }; });
        if (nextId) container.querySelectorAll('.math-next-trigger').forEach(function (b) { b.onclick = function () { openSet(nextId); }; });

        container.querySelectorAll('.math-mark-done-sync').forEach(function (btn) {
          btn.onclick = function () {
            var k = String(meta.id);
            if (state.doneMap[k]) delete state.doneMap[k];
            else state.doneMap[k] = true;
            saveDone();
            var nowDone = !!state.doneMap[k];
            container.querySelectorAll('.math-mark-done-sync').forEach(function (b) {
              b.classList.toggle('math-btn-done', nowDone);
              b.setAttribute('aria-pressed', String(nowDone));
              b.innerHTML = nowDone
                ? (b.closest('.math-mobile-bar') ? '&#10003; सम्पन्न' : '&#10003; अभ्यास सम्पन्न')
                : (b.closest('.math-mobile-bar') ? 'अभ्यास चिन्ह' : 'अभ्यास सम्पन्न चिन्ह');
            });
            recordRecent(meta);
            showToast(nowDone ? 'सेट अभ्यास सम्पन्न चिन्ह लगाइयो' : 'चिन्ह हटाइयो');
          };
        });

        container.querySelectorAll('.math-font-dec-sync').forEach(function (b) {
          b.onclick = function () { state.scale = Math.max(0.85, +(state.scale - 0.07).toFixed(2)); applyScale(); };
        });
        container.querySelectorAll('.math-font-inc-sync').forEach(function (b) {
          b.onclick = function () { state.scale = Math.min(1.32, +(state.scale + 0.07).toFixed(2)); applyScale(); };
        });
        container.querySelectorAll('.math-print-sync').forEach(function (b) {
          b.onclick = function () { window.print(); };
        });
        container.querySelectorAll('.math-copy-sync').forEach(function (b) {
          b.onclick = function () {
            var shareUrl = window.location.href;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(shareUrl).then(function () { showToast('लिङ्क कपी गरियो'); })
                .catch(function () { showToast('ठेगाना पट्टीबाट कपी गर्नुहोस्'); });
            } else {
              showToast('ठेगाना पट्टीबाट कपी गर्नुहोस्');
            }
          };
        });
        container.querySelectorAll('.math-rail-qlink, .math-q-nav a[href^="#"]').forEach(function (a) {
          a.onclick = function (e) {
            e.preventDefault();
            var t = document.getElementById(a.getAttribute('href').slice(1));
            if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        });

        initScrollSpy();
      }

      function onDataReady(raw) {
        state.catalog = buildCatalogFromData(raw);
        var params = new URLSearchParams(window.location.search);
        var reqSet = parseInt(params.get('set'), 10);
        if (!isNaN(reqSet) && reqSet >= 1 && reqSet <= state.catalog.length) {
          state.view = 'paper';
          state.activeSetId = reqSet;
          renderPaper();
        } else {
          state.view = 'directory';
          renderDirectory();
        }
      }

      container.innerHTML = '<div class="math-empty-state"><h3>नेपाली प्रश्नपत्र सेटहरू लोड हुँदैछ…</h3><p>कृपया एकछिन प्रतीक्षा गर्नुहोस् ।</p></div>';

      if (window.LN_QB_DATA && window.LN_QB_DATA[fileKey]) {
        onDataReady(window.LN_QB_DATA[fileKey]);
        return;
      }

      fetch(dataUrl)
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(onDataReady)
        .catch(function (err) {
          console.error('[LNNepaliSetsEngine]', err);
          container.innerHTML = '<div class="math-empty-state"><h3>प्रश्नपत्र लोड हुन सकेन</h3><p>कृपया पेज रिफ्रेस गरेर पुन: प्रयास गर्नुहोस् ।</p><button type="button" class="math-btn math-btn-primary" onclick="window.location.reload()">पुन: प्रयास गर्नुहोस्</button></div>';
        });
    }
  };
})();
