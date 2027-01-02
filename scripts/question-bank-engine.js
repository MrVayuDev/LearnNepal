/**
 * LearnNepal — Universal Question Bank Studio Engine v2.0
 * Data-driven, accessible exam-paper workspace for BLE, SEE & NEB question banks.
 *
 * Key capabilities:
 *   - Supports exams->sets->groups, section-based, group-based, and flat group JSON
 *   - Smart paper switcher (clean single-paper view when multiple sets/provinces exist)
 *   - Persistent study tools: bookmarks, practiced tracker, text size, print paper, copy link
 *   - Real language & solution detection (never shows dead toggles or empty solution buttons)
 *   - Accessible keyboard navigation, ARIA live updates, focus-safe filtering & mobile drawer
 *   - Interactive MCQ practice with icon + color feedback and live accuracy scorebar
 *   - Scroll-spy question map & automatic reading-passage formatting
 */
(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════
     §1  UTILITIES & ICONS
     ═══════════════════════════════════════════════════════════ */

  var ICONS = {
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    filter: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>',
    chevronRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    chevronDown: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    checkCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    xCircle: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    bookmark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    bookmarkFilled: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    print: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    railClose: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="15 10 12 12 15 14"/></svg>',
    railOpen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="13 10 16 12 13 14"/></svg>',
    list: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    reset: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    fileText: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
  };

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

  function escHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function unique(arr) {
    var seen = Object.create(null);
    return arr.filter(function (v) {
      if (seen[v]) return false;
      seen[v] = true;
      return true;
    });
  }

  function safeStorageGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  function readJsonSet(key) {
    try {
      var raw = safeStorageGet(key, '{}');
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function cleanLangString(str) {
    if (!str) return '';
    var s = String(str).trim();
    return /^not available$/i.test(s) ? '' : s;
  }

  function dedupeGroupName(name) {
    if (!name) return '';
    var s = String(name).trim();
    // Fixes duplicate trailing parenthetical e.g. "Set A (००२१ 'A') (००२१ 'A')"
    return s.replace(/(\([^()]+\))\s*\1$/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }

  function formatQuestionType(type) {
    var map = {
      'mcq': 'MCQ',
      'short': 'Short Answer',
      'long': 'Long Answer',
      'very-short': 'Very Short',
      'numerical': 'Numerical',
      'programming': 'Programming',
      'theory': 'Theory',
      'comprehension': 'Reading',
      'writing': 'Writing',
      'grammar': 'Grammar'
    };
    return map[type] || String(type || '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function formatChapterId(id) {
    return String(id || '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function stripLeadingQuestionNumber(text, qNum) {
    if (!text || !qNum) return text;
    var esc = String(qNum).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('^\\s*' + esc + '[.)]\\s+');
    return text.replace(re, '');
  }

  function isValidYear(yr) {
    if (!yr) return false;
    var s = String(yr).trim().toLowerCase();
    return s !== '' && s !== 'unknown' && s !== 'null' && s !== 'undefined';
  }

  function getLocalizedPair(obj) {
    if (!obj) return { en: '', np: '', val: '' };
    if (typeof obj === 'string') return { en: '', np: '', val: cleanLangString(obj) };
    if (obj.value !== undefined) return { en: '', np: '', val: cleanLangString(obj.value) };
    var en = cleanLangString(obj.english);
    var np = cleanLangString(obj.nepali);
    return { en: en, np: np, val: en || np || '' };
  }

  function hasBlockContent(block) {
    if (!block) return false;
    if (typeof block === 'string') return !!cleanLangString(block);
    if (block.type === 'image' || block.type === 'svg') return !!block.src;
    if (block.type === 'formula') return !!(block.latex || block.value);
    if (block.type === 'code') return !!(block.code || block.value);
    if (block.type === 'table') return (block.rows && block.rows.length > 0) || (block.headers && block.headers.length > 0);
    if (block.type === 'list') return block.items && block.items.length > 0;
    var p = getLocalizedPair(block);
    return !!(p.en || p.np || p.val);
  }

  function hasRenderableAnswer(q) {
    if (!q) return false;
    if (Array.isArray(q.correctAnswer) && q.correctAnswer.length > 0) return true;
    if (q.answer && Array.isArray(q.answer.content) && q.answer.content.some(hasBlockContent)) return true;
    return false;
  }

  /* ═══════════════════════════════════════════════════════════
     §2  TOAST NOTIFICATIONS (aria-live="polite")
     ═══════════════════════════════════════════════════════════ */

  var toastTimer = null;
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
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  /* ═══════════════════════════════════════════════════════════
     §3  DATA NORMALIZER
     ═══════════════════════════════════════════════════════════ */

  function normalizeDataset(raw) {
    if (!raw) return null;
    if (raw._normalized) return raw;

    var ds = {
      _normalized: true,
      classId: raw.classId || raw.class || '',
      className: raw.className || '',
      subjectId: raw.subjectId || raw.subject || '',
      subjectName: raw.subjectName || raw.subject || '',
      declaredLanguageMode: raw.languageMode || raw.language || '',
      languageMode: 'english',
      lastUpdated: raw.lastUpdated || '',
      chapters: normalizeChapters(raw),
      exams: [],
      papers: [],
      _allQuestions: [],
      _availableLangs: [],
      _hasSolutions: false,
      _hasYears: false,
      _hasChapters: false,
      _mcqCount: 0
    };

    if (raw.exams && Array.isArray(raw.exams)) {
      ds.exams = raw.exams.map(normalizeExam);
    } else if (raw.structureType === 'section' && raw.sections) {
      var sectionExams = normalizeSectionBasedToExam(raw);
      ds.exams = Array.isArray(sectionExams) ? sectionExams : [sectionExams];
    } else if (raw.structureType === 'group' && raw.groups) {
      var groupExams = normalizeGroupBasedToExam(raw);
      ds.exams = Array.isArray(groupExams) ? groupExams : [groupExams];
    } else if (raw.groups && !raw.structureType) {
      ds.exams = [normalizeFlatGroupToExam(raw)];
    }

    // Build flat paper index + attach paperKey & context to every question
    var paperCounter = 0;
    ds.exams.forEach(function (exam) {
      (exam.sets || []).forEach(function (set) {
        var yr = isValidYear(exam.year) ? String(exam.year) : '';
        var etId = exam.examType ? exam.examType.id : 'regular';
        var etName = exam.examType ? exam.examType.name : 'Regular Examination';
        var setId = set.id || 'single';
        var setName = set.name || 'Question Paper';
        var paperKey = [yr || 'all', etId, setId].join('__');

        // Concise human-friendly paper label
        var shortSetName = setName.replace(/\s*\([^)]*\)\s*/g, ' ').trim() || setName;
        var labelParts = [];
        if (yr) labelParts.push(yr);
        if (ds.exams.length > 1 && etName && !/unknown/i.test(etName)) {
          var shortEt = etName.replace(/\s*\([^)]*\)/g, '').replace(/\s*Examination$/i, '').trim();
          if (shortEt && (shortEt.toLowerCase() !== 'regular' || ds.exams.some(function (e) { return e.examType && e.examType.id !== 'regular'; }))) {
            labelParts.push(shortEt);
          }
        }
        if (setId !== 'single') labelParts.push(shortSetName);
        var paperLabel = labelParts.join(' · ') || setName;

        var paperObj = {
          index: paperCounter++,
          key: paperKey,
          label: paperLabel,
          fullLabel: (yr ? yr + ' — ' : '') + (etName ? etName + ' — ' : '') + setName,
          year: yr,
          examTypeId: etId,
          examTypeName: etName,
          setId: setId,
          setName: setName,
          fullMarks: exam.fullMarks || null,
          duration: exam.duration || '',
          instructions: exam.instructions || [],
          questionCount: 0,
          solutionCount: 0,
          mcqCount: 0
        };

        (set.groups || []).forEach(function (group) {
          (group.questions || []).forEach(function (q) {
            q._year = isValidYear(q._year) ? q._year : yr;
            q._examTypeId = q._examTypeId || etId;
            q._examTypeName = q._examTypeName || etName;
            if ((!q._setId || q._setId === 'single') && setId) {
              q._setId = setId;
              q._setName = setName;
            }
            q._paperKey = paperKey;
            q._paperLabel = paperLabel;
            q._groupId = q._groupId || group.id;
            q._groupName = q._groupName || group.name;
            q._questionType = q._questionType || group.questionType;

            paperObj.questionCount++;
            if (hasRenderableAnswer(q) || (q.subQuestions && q.subQuestions.some(hasRenderableAnswer))) {
              paperObj.solutionCount++;
              ds._hasSolutions = true;
            }
            if (q.options && q.options.length && q.correctAnswer && q.correctAnswer.length) {
              paperObj.mcqCount++;
              ds._mcqCount++;
            }
            if (isValidYear(q._year)) ds._hasYears = true;
            ds._allQuestions.push(q);
          });
        });

        if (paperObj.questionCount > 0) {
          ds.papers.push(paperObj);
        }
      });
    });

    // Detect real available languages across ALL questions (ignore "Not available")
    var hasRealEn = false;
    var hasRealNp = false;
    function scanBlocks(blocks) {
      if (!Array.isArray(blocks)) return;
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        if (!b || typeof b !== 'object') continue;
        var en = cleanLangString(b.english);
        var np = cleanLangString(b.nepali);
        if (en && np && en === np) {
          // Mirrored duplicate field (e.g. Nepali copied into english key) — detect by script
          if (/[\u0900-\u097F]/.test(np)) hasRealNp = true;
          else hasRealEn = true;
        } else {
          if (en) hasRealEn = true;
          if (np) hasRealNp = true;
        }
        if (b.value && cleanLangString(b.value)) {
          // Heuristic: Devanagari unicode block check
          if (/[\u0900-\u097F]/.test(b.value)) hasRealNp = true;
          else hasRealEn = true;
        }
      }
    }
    ds._allQuestions.forEach(function (q) {
      if (q.question) scanBlocks(q.question.content);
      if (q.answer) scanBlocks(q.answer.content);
      (q.options || []).forEach(function (o) { scanBlocks(o.content); });
      (q.subQuestions || []).forEach(function (sq) {
        if (sq.question) scanBlocks(sq.question.content);
      });
    });

    if (hasRealEn && hasRealNp) {
      ds._availableLangs = ['both', 'english', 'nepali'];
      ds.languageMode = 'bilingual';
    } else if (hasRealNp) {
      ds._availableLangs = ['nepali'];
      ds.languageMode = 'nepali';
    } else {
      ds._availableLangs = ['english'];
      ds.languageMode = 'english';
    }

    var chapSet = getAvailableFilters(ds._allQuestions).chapters;
    ds._hasChapters = chapSet.length > 1;

    return ds;
  }

  function normalizeChapters(raw) {
    if (raw.chapters && Array.isArray(raw.chapters)) {
      return raw.chapters.map(function (c) {
        return { id: c.id || c.chapterId || '', name: c.name || c.chapterName || '' };
      });
    }
    return [];
  }

  function normalizeExam(exam) {
    return {
      year: isValidYear(exam.year) ? String(exam.year) : '',
      examType: normalizeExamType(exam.examType),
      fullMarks: exam.fullMarks || null,
      duration: exam.duration || '',
      instructions: normalizeContentArray(exam.instructions),
      sets: (exam.sets || []).map(normalizeSet)
    };
  }

  function normalizeExamType(et) {
    if (!et) return { id: 'regular', name: 'Regular Examination' };
    if (typeof et === 'string') {
      var id = et.toLowerCase();
      var name = et.charAt(0).toUpperCase() + et.slice(1) + (id === 'regular' || id === 'supplementary' ? ' Examination' : '');
      return { id: id, name: name };
    }
    return { id: et.id || 'regular', name: et.name || et.id || 'Regular' };
  }

  function normalizeSet(set) {
    return {
      id: set.id || 'single',
      name: set.name || 'Question Paper',
      groups: (set.groups || []).map(normalizeGroup)
    };
  }

  function normalizeGroup(group) {
    return {
      id: group.id || '',
      name: dedupeGroupName(group.name || ''),
      questionType: group.questionType || group.type || '',
      totalMarks: group.totalMarks || group.marks || null,
      instruction: normalizeInstruction(group.instruction),
      questions: (group.questions || []).map(function (q) { return normalizeQuestion(q, group); })
    };
  }

  function normalizeInstruction(inst) {
    if (!inst) return null;
    if (typeof inst === 'string') return { value: inst };
    if (inst.english || inst.nepali) return { english: inst.english, nepali: inst.nepali };
    return inst;
  }

  function normalizeQuestion(q, group) {
    var nq = {
      id: q.id || '',
      questionNumber: String(q.questionNumber || q.questionNo || ''),
      marks: q.marks || null,
      chapterId: q.chapterId || '',
      topicId: q.topicId || '',
      tags: Array.isArray(q.tags) ? q.tags : [],
      difficulty: q.difficulty || null,
      _groupId: group ? (group.id || '') : '',
      _groupName: group ? dedupeGroupName(group.name || '') : '',
      _questionType: q.questionType || (group ? (group.questionType || group.type || '') : ''),
      _year: isValidYear(q.year) ? String(q.year) : '',
      _examTypeId: q.examType ? (typeof q.examType === 'string' ? q.examType.toLowerCase() : (q.examType.id || 'regular')) : '',
      _examTypeName: q.examType ? (typeof q.examType === 'string' ? q.examType : (q.examType.name || 'Regular')) : '',
      _setId: q.set ? q.set.toLowerCase().replace(/\s+/g, '-') : 'single',
      _setName: q.set ? q.set : 'Question Paper',
      _paperKey: '',
      _paperLabel: '',
      _section: q.section || '',
      _subCategory: q.subCategory || '',
      _literatureWork: q.literatureWork || '',
      _topicId: '',
      _topicName: ''
    };

    if (nq.chapterId) {
      nq._topicId = nq.chapterId;
      nq._topicName = formatChapterId(nq.chapterId);
    } else if (nq._subCategory) {
      nq._topicId = 'topic-' + nq._subCategory.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, '-').replace(/(^-|-$)/g, '');
      nq._topicName = nq._subCategory;
    } else if (nq._literatureWork) {
      nq._topicId = 'lit-' + nq._literatureWork.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, '-').replace(/(^-|-$)/g, '');
      nq._topicName = nq._literatureWork;
    }

    nq.question = normalizeQuestionContent(q.question || q.questionText || q);
    nq.options = normalizeOptions(q.options);
    nq.correctAnswer = normalizeCorrectAnswer(q.correctAnswer);
    nq.answer = normalizeAnswerContent(q.answer, q.solution);
    nq.subQuestions = Array.isArray(q.subQuestions)
      ? q.subQuestions.map(function (sq) { return normalizeQuestion(sq, null); })
      : [];
    nq.choice = q.choice || null;
    nq._hasAnswer = hasRenderableAnswer(nq);

    return nq;
  }

  function normalizeQuestionContent(q) {
    if (!q) return { content: [] };
    if (q.content && Array.isArray(q.content)) {
      return { content: q.content.map(normalizeContentBlock) };
    }
    if (typeof q === 'object' && (q.english !== undefined || q.nepali !== undefined)) {
      return {
        content: [{
          type: 'text',
          english: q.english || '',
          nepali: q.nepali || ''
        }]
      };
    }
    if (typeof q === 'string') {
      return { content: [{ type: 'text', value: q }] };
    }
    return { content: [] };
  }

  function normalizeAnswerContent(answer, solution) {
    if (!answer && !solution) return null;
    if (answer && answer.content && Array.isArray(answer.content)) {
      return { content: answer.content.map(normalizeContentBlock) };
    }
    if (answer && typeof answer === 'object' && (answer.english !== undefined || answer.nepali !== undefined)) {
      return {
        content: [{
          type: 'text',
          english: answer.english || '',
          nepali: answer.nepali || ''
        }]
      };
    }
    if (typeof answer === 'string') {
      return { content: [{ type: 'text', value: answer, _html: true }] };
    }
    if (typeof solution === 'string') {
      return { content: [{ type: 'text', value: solution }] };
    }
    return null;
  }

  function normalizeContentBlock(block) {
    if (!block) return { type: 'text', value: '' };
    if (typeof block === 'string') return { type: 'text', value: block };
    var nb = Object.assign({}, block);
    if (!nb.type) nb.type = 'text';
    return nb;
  }

  function normalizeContentArray(arr) {
    if (!arr) return [];
    if (typeof arr === 'string') return [{ type: 'text', value: arr }];
    if (Array.isArray(arr)) return arr.map(normalizeContentBlock);
    if (typeof arr === 'object' && (arr.english || arr.nepali)) {
      return [{ type: 'text', english: arr.english, nepali: arr.nepali }];
    }
    return [];
  }

  function normalizeOptions(opts) {
    if (!opts || !Array.isArray(opts)) return [];
    return opts.map(function (opt) {
      if (typeof opt === 'string') return { id: '', content: [{ type: 'text', value: opt }] };
      var o = { id: opt.id || '' };
      if (opt.content && Array.isArray(opt.content)) {
        o.content = opt.content.map(normalizeContentBlock);
      } else if (opt.text !== undefined) {
        o.content = [{ type: 'text', value: opt.text }];
      } else if (opt.english !== undefined || opt.nepali !== undefined) {
        o.content = [{ type: 'text', english: opt.english || '', nepali: opt.nepali || '' }];
      } else {
        o.content = [{ type: 'text', value: String(opt.value || '') }];
      }
      return o;
    });
  }

  function normalizeCorrectAnswer(ca) {
    if (!ca) return [];
    if (Array.isArray(ca)) return ca.filter(function (v) { return v && String(v).toLowerCase() !== 'not-stated'; });
    if (typeof ca === 'string') {
      if (ca.toLowerCase() === 'not-stated' || ca.trim() === '') return [];
      return [ca];
    }
    return [];
  }

  function normalizeSectionBasedToExam(raw) {
    var examMap = {};
    (raw.sections || []).forEach(function (sec) {
      (sec.questions || []).forEach(function (q) {
        var yr = isValidYear(q.year || q.yearBS) ? String(q.year || q.yearBS) : '';
        var et = q.examType || 'regular';
        var key = (yr || 'none') + '|' + et;
        if (!examMap[key]) examMap[key] = { year: yr, examType: et, groups: {} };
        var sid = sec.sectionId || 'default';
        if (!examMap[key].groups[sid]) {
          examMap[key].groups[sid] = {
            id: 'section-' + sid,
            name: sec.sectionName ? ('Section ' + sid + ': ' + sec.sectionName) : ('Section ' + sid),
            questionType: '',
            totalMarks: sec.marks || null,
            questions: []
          };
        }
        examMap[key].groups[sid].questions.push(q);
      });
    });

    var exams = Object.keys(examMap).map(function (key) {
      var e = examMap[key];
      var groups = Object.keys(e.groups).map(function (gid) {
        return normalizeGroup(e.groups[gid]);
      });
      return {
        year: e.year,
        examType: normalizeExamType(e.examType),
        fullMarks: raw.fullMarks || null,
        duration: raw.duration || '',
        instructions: [],
        sets: [{ id: 'single', name: 'Question Paper', groups: groups }]
      };
    });

    if (!exams.length) {
      return {
        year: '',
        examType: normalizeExamType('regular'),
        fullMarks: raw.fullMarks || null,
        duration: raw.duration || '',
        instructions: [],
        sets: [{
          id: 'single',
          name: 'Question Paper',
          groups: (raw.sections || []).map(function (sec) {
            return normalizeGroup({
              id: 'section-' + (sec.sectionId || ''),
              name: sec.sectionName || '',
              totalMarks: sec.marks || null,
              questions: sec.questions || []
            });
          })
        }]
      };
    }
    return exams;
  }

  function normalizeGroupBasedToExam(raw) {
    var examMap = {};
    var origOrder = (raw.groups || []).map(function (g) { return g.id; });
    (raw.groups || []).forEach(function (grp) {
      (grp.questions || []).forEach(function (q) {
        var yr = isValidYear(q.year) ? String(q.year) : '';
        var et = q.examType || 'regular';
        var key = (yr || 'none') + '|' + et;
        if (!examMap[key]) examMap[key] = { year: yr, examType: et, groups: {} };
        var gid = grp.id || 'default';
        if (!examMap[key].groups[gid]) {
          examMap[key].groups[gid] = {
            id: gid,
            name: grp.name || '',
            questionType: grp.questionType || '',
            totalMarks: grp.totalMarks || grp.marks || null,
            instruction: grp.instruction || null,
            questions: []
          };
        }
        examMap[key].groups[gid].questions.push(q);
      });
    });

    return Object.keys(examMap).map(function (key) {
      var e = examMap[key];
      var groups = Object.keys(e.groups).map(function (gid) {
        return normalizeGroup(e.groups[gid]);
      });
      groups.sort(function (a, b) { return origOrder.indexOf(a.id) - origOrder.indexOf(b.id); });
      return {
        year: e.year,
        examType: normalizeExamType(e.examType),
        fullMarks: raw.fullMarks || null,
        duration: raw.duration || '',
        instructions: normalizeContentArray(raw.instructions),
        sets: [{ id: 'single', name: 'Question Paper', groups: groups }]
      };
    });
  }

  function normalizeFlatGroupToExam(raw) {
    return {
      year: isValidYear(raw.year) ? String(raw.year) : '',
      examType: normalizeExamType(raw.examType),
      fullMarks: raw.fullMarks || null,
      duration: raw.duration || '',
      instructions: normalizeContentArray(raw.instructions),
      sets: [{
        id: 'single',
        name: 'Question Paper',
        groups: (raw.groups || []).map(normalizeGroup)
      }]
    };
  }

  /* ═══════════════════════════════════════════════════════════
     §4  FILTER ENGINE
     ═══════════════════════════════════════════════════════════ */

  function getAvailableFilters(questions) {
    var years = unique(questions.map(function (q) { return q._year; }).filter(isValidYear))
      .sort(function (a, b) { return b.localeCompare(a); });

    var examTypes = unique(questions.map(function (q) { return q._examTypeId + '|' + q._examTypeName; }))
      .map(function (s) { var p = s.split('|'); return { id: p[0], name: p[1] }; });

    var groups = unique(questions.map(function (q) { return q._groupId + '|' + q._groupName; }))
      .filter(function (s) { return s !== '|'; })
      .map(function (s) { var p = s.split('|'); return { id: p[0], name: p[1] }; });

    var chapMap = Object.create(null);
    var chapOrder = [];
    questions.forEach(function (q) {
      var cid = q._topicId || q.chapterId || '';
      var cname = q._topicName || (q.chapterId ? formatChapterId(q.chapterId) : '');
      if (!cid) return;
      if (!chapMap[cid]) {
        chapMap[cid] = { id: cid, name: cname || cid, count: 0 };
        chapOrder.push(cid);
      }
      chapMap[cid].count++;
    });

    var questionTypes = unique(questions.map(function (q) { return q._questionType; }).filter(Boolean));

    return {
      years: years,
      examTypes: examTypes,
      groups: groups,
      chapters: chapOrder.map(function (id) { return chapMap[id]; }),
      questionTypes: questionTypes
    };
  }

  function getSearchableText(q) {
    var parts = [];
    function pushBlocks(blocks) {
      (blocks || []).forEach(function (b) {
        if (b.value) parts.push(b.value);
        if (b.english) parts.push(b.english);
        if (b.nepali) parts.push(b.nepali);
      });
    }
    if (q.question) pushBlocks(q.question.content);
    if (q.answer) pushBlocks(q.answer.content);
    (q.options || []).forEach(function (o) { pushBlocks(o.content); });
    (q.subQuestions || []).forEach(function (sq) {
      if (sq.question) pushBlocks(sq.question.content);
      if (sq.answer) pushBlocks(sq.answer.content);
    });
    parts.push(q.chapterId || '', q._topicName || '', (q.tags || []).join(' '), q._year || '', q._groupName || '', q._paperLabel || '', q.questionNumber || '');
    return parts.join(' ');
  }

  function filterQuestions(questions, filters, bookmarksMap) {
    var qLower = (filters.search || '').trim().toLowerCase();
    return questions.filter(function (q) {
      if (filters.mode === 'saved') {
        if (!bookmarksMap || !bookmarksMap[q.id]) return false;
      } else if (filters.mode === 'exam' && !qLower) {
        // When NOT actively searching, honor selected paper
        if (filters.paper && filters.paper !== 'all' && q._paperKey !== filters.paper) return false;
      }

      if (filters.mode !== 'saved') {
        if (filters.year && filters.year !== 'all' && q._year !== filters.year) return false;
        if (filters.group && filters.group !== 'all' && q._groupId !== filters.group) return false;
        if (filters.chapter && filters.chapter !== 'all') {
          if ((q._topicId || q.chapterId || '') !== filters.chapter) return false;
        }
        if (filters.questionType && filters.questionType !== 'all' && q._questionType !== filters.questionType) return false;
      }

      if (qLower) {
        if (getSearchableText(q).toLowerCase().indexOf(qLower) === -1) return false;
      }
      return true;
    });
  }

  /* ═══════════════════════════════════════════════════════════
     §5  URL STATE
     ═══════════════════════════════════════════════════════════ */

  var URLState = {
    read: function () {
      var params = new URLSearchParams(window.location.search);
      var m = params.get('mode');
      return {
        mode: (m === 'chapter' || m === 'saved') ? m : 'exam',
        paper: params.get('paper') || '',
        year: params.get('year') || 'all',
        group: params.get('group') || 'all',
        chapter: params.get('chapter') || 'all',
        questionType: params.get('type') || 'all',
        search: params.get('q') || ''
      };
    },
    write: function (filters, defaultPaperKey) {
      var params = new URLSearchParams();
      if (filters.mode && filters.mode !== 'exam') params.set('mode', filters.mode);
      if (filters.paper && filters.paper !== defaultPaperKey && filters.paper !== '') {
        params.set('paper', filters.paper);
      }
      if (filters.year && filters.year !== 'all') params.set('year', filters.year);
      if (filters.group && filters.group !== 'all') params.set('group', filters.group);
      if (filters.chapter && filters.chapter !== 'all') params.set('chapter', filters.chapter);
      if (filters.questionType && filters.questionType !== 'all') params.set('type', filters.questionType);
      if (filters.search) params.set('q', filters.search);
      var qs = params.toString();
      var newUrl = window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || '');
      if (window.location.pathname + window.location.search + window.location.hash !== newUrl) {
        try { window.history.replaceState(null, '', newUrl); } catch (e) {}
      }
    }
  };

  /* ═══════════════════════════════════════════════════════════
     §6  CONTENT BLOCK RENDERER
     ═══════════════════════════════════════════════════════════ */

  function getLocalizedText(block, lang) {
    var p = getLocalizedPair(block);
    if (block && block.value !== undefined) return p.val;
    if (lang === 'both') {
      if (p.np && p.en && p.np !== p.en) return p.np + '\n' + p.en;
      return p.np || p.en || p.val || '';
    }
    if (lang === 'nepali') return p.np || p.en || p.val || '';
    return p.en || p.np || p.val || '';
  }

  function getLocalizedField(field, lang) {
    if (!field) return '';
    if (typeof field === 'string') return cleanLangString(field);
    var p = getLocalizedPair(field);
    if (lang === 'both') {
      if (p.np && p.en && p.np !== p.en) return p.np + ' / ' + p.en;
      return p.np || p.en || p.val || '';
    }
    if (lang === 'nepali') return p.np || p.en || p.val || '';
    return p.en || p.np || p.val || '';
  }

  function formatRichText(rawText) {
    // Detects Reading Passage / Poem questions cleanly without altering source data
    var trimmed = String(rawText || '').trim();
    var parts = trimmed.split(/\n{2,}/);
    if (parts.length >= 2 && parts[0].length < 200 && /read\s+the\s+(?:following\s+|given\s+)?(poem|text|passage|article|story|extract|notice|advertisement)/i.test(parts[0])) {
      var instruction = parts[0].trim();
      var body = parts.slice(1).join('\n\n').trim();
      var isPoem = /\bpoem\b/i.test(instruction);
      return (
        '<div class="qbe-prompt-lead">' + escHtml(instruction) + '</div>' +
        '<div class="qbe-passage-card' + (isPoem ? ' is-poem' : '') + '">' +
        escHtml(body).replace(/\n/g, '<br>') +
        '</div>'
      );
    }
    return escHtml(trimmed).replace(/\n/g, '<br>');
  }

  function renderContentBlocks(blocks, lang, opts) {
    if (!blocks || !blocks.length) return '';
    return blocks.map(function (b, idx) {
      return renderContentBlock(b, lang, idx === 0 && opts ? opts : null);
    }).join('');
  }

  function renderContentBlock(block, lang, firstOpts) {
    if (!block) return '';
    switch (block.type) {
      case 'text': return renderTextBlock(block, lang, firstOpts);
      case 'image': return renderImageBlock(block, lang);
      case 'svg': return renderSvgBlock(block);
      case 'table': return renderTableBlock(block, lang);
      case 'formula': return renderFormulaBlock(block);
      case 'code': return renderCodeBlock(block);
      case 'list': return renderListBlock(block, lang);
      case 'divider': return '<hr class="qbe-divider">';
      case 'quote': return '<blockquote class="qbe-quote">' + escHtml(getLocalizedText(block, lang)) + '</blockquote>';
      default:
        return '<div class="qbe-unknown-block">[Unsupported block: ' + escHtml(block.type) + ']</div>';
    }
  }

  function renderTextBlock(block, lang, firstOpts) {
    var p = getLocalizedPair(block);
    if (lang === 'both' && p.np && p.en && p.np !== p.en && !(block && block._html)) {
      return (
        '<div class="qbe-text-block qbe-bilingual-block">' +
          '<div class="qbe-lang-np" lang="ne">' + escHtml(p.np).replace(/\n/g, '<br>') + '</div>' +
          '<div class="qbe-lang-en" lang="en">' + escHtml(p.en).replace(/\n/g, '<br>') + '</div>' +
        '</div>'
      );
    }
    var text = getLocalizedText(block, lang);
    if (!text) return '';
    if (firstOpts && firstOpts.stripNumber) {
      text = stripLeadingQuestionNumber(text, firstOpts.stripNumber);
    }
    if (block && block._html) {
      return '<div class="qbe-text-block qbe-html-content">' + text + '</div>';
    }
    if (firstOpts && firstOpts.allowPassageCard) {
      return '<div class="qbe-text-block">' + formatRichText(text) + '</div>';
    }
    return '<div class="qbe-text-block">' + escHtml(text).replace(/\n/g, '<br>') + '</div>';
  }

  function renderImageBlock(block, lang) {
    var src = block.src || '';
    if (!src) return '';
    var alt = getLocalizedField(block.alt, lang) || 'Question diagram';
    var caption = getLocalizedField(block.caption, lang);
    var width = block.width ? ' width="' + escHtml(block.width) + '"' : '';
    var height = block.height ? ' height="' + escHtml(block.height) + '"' : '';
    return (
      '<figure class="qbe-image-block">' +
        '<button type="button" class="qbe-img-btn" onclick="QBEngine._openLightbox(this)" data-src="' + escHtml(src) + '" data-alt="' + escHtml(alt) + '" aria-label="Zoom image: ' + escHtml(alt) + '">' +
          '<img src="' + escHtml(src) + '" alt="' + escHtml(alt) + '"' + width + height + ' loading="lazy" class="qbe-img">' +
        '</button>' +
        (caption ? '<figcaption class="qbe-img-caption">' + escHtml(caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }

  function renderSvgBlock(block) {
    if (!block.src) return '';
    return '<figure class="qbe-svg-block"><img src="' + escHtml(block.src) + '" alt="' + escHtml(block.alt || 'Diagram') + '" class="qbe-svg" loading="lazy"></figure>';
  }

  function renderTableBlock(block, lang) {
    var headers = block.headers || [];
    var rows = block.rows || [];
    var caption = getLocalizedField(block.caption, lang);
    var html = '<div class="qbe-table-scroll"><table class="qbe-table">';
    if (caption) html += '<caption>' + escHtml(caption) + '</caption>';
    if (headers.length) {
      html += '<thead><tr>' + headers.map(function (h) { return '<th>' + escHtml(getLocalizedField(h, lang)) + '</th>'; }).join('') + '</tr></thead>';
    }
    html += '<tbody>';
    rows.forEach(function (row) {
      html += '<tr>' + (Array.isArray(row) ? row : [row]).map(function (cell) {
        return '<td>' + escHtml(getLocalizedField(cell, lang)) + '</td>';
      }).join('') + '</tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

  function renderFormulaBlock(block) {
    var latex = block.latex || block.value || '';
    if (!latex) return '';
    if (typeof katex !== 'undefined') {
      try {
        return '<div class="qbe-formula-block">' + katex.renderToString(latex, { throwOnError: false, displayMode: true }) + '</div>';
      } catch (e) {}
    }
    return '<div class="qbe-formula-block qbe-formula-raw"><code>' + escHtml(latex) + '</code></div>';
  }

  function renderCodeBlock(block) {
    var code = block.code || block.value || '';
    var language = block.language || '';
    return (
      '<div class="qbe-code-block">' +
        (language ? '<div class="qbe-code-header"><span class="qbe-code-lang">' + escHtml(language.toUpperCase()) + '</span></div>' : '') +
        '<pre><code class="language-' + escHtml(language) + '">' + escHtml(code) + '</code></pre>' +
      '</div>'
    );
  }

  function renderListBlock(block, lang) {
    var tag = block.style === 'ordered' ? 'ol' : 'ul';
    return '<' + tag + ' class="qbe-list-block">' +
      (block.items || []).map(function (item) {
        return '<li>' + escHtml(getLocalizedField(item, lang)) + '</li>';
      }).join('') +
      '</' + tag + '>';
  }

  /* ═══════════════════════════════════════════════════════════
     §7  MAIN ENGINE
     ═══════════════════════════════════════════════════════════ */

  var Engine = {
    config: null,
    dataset: null,
    subjectKey: 'default',
    defaultPaperKey: 'all',
    filters: { mode: 'exam', paper: '', year: 'all', group: 'all', chapter: 'all', questionType: 'all', search: '' },
    lang: 'english',
    scale: 1.0,
    allSolutionsOpen: false,
    quizState: {},
    bookmarks: {},
    doneMap: {},
    lastFiltered: [],
    containerEl: null,
    filterEl: null,
    railEl: null,
    observer: null,
    mobileDrawerOpen: false,
    lastFocusedBeforeModal: null,

    init: function (config) {
      Engine.config = config;
      Engine.containerEl = $(config.contentSelector || '#qbe-content');
      Engine.filterEl = $(config.filterSelector || '#qbe-filters');
      if (!Engine.containerEl) return;

      // Derive stable storage key per subject page
      var fileKey = String(config.dataUrl || '').split('/').pop().split('?')[0].replace(/\.json$/i, '');
      Engine.subjectKey = fileKey || 'qb';
      Engine.bookmarks = readJsonSet('ln_qbe_bm_' + Engine.subjectKey);
      Engine.doneMap = readJsonSet('ln_qbe_done_' + Engine.subjectKey);

      var savedScale = parseFloat(safeStorageGet('ln_qbe_scale', '1'));
      if (!isNaN(savedScale) && savedScale >= 0.85 && savedScale <= 1.32) {
        Engine.scale = savedScale;
      }

      Engine.injectProgressBar();
      Engine.setupWorkspaceShell();
      Engine.bindGlobalShortcuts();
      Engine.loadData(config.dataUrl);
    },

    injectProgressBar: function () {
      var bar = document.getElementById('reading-progress');
      if (!bar) return;
      window.addEventListener('scroll', function () {
        var el = document.documentElement;
        bar.style.width = Math.min(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight) * 100, 100) + '%';
      }, { passive: true });
    },

    setupWorkspaceShell: function () {
      var layout = $('.qbe-workspace-layout');
      var rail = layout ? layout.querySelector('.qbe-sidebar-rail') : null;
      var mainStream = layout ? layout.querySelector('.qbe-main-stream') : null;
      if (!layout || !rail || !mainStream) return;

      // Move #qbe-filters into top of main stream so filters get wide 900px+ space!
      if (Engine.filterEl && mainStream.firstChild !== Engine.filterEl) {
        var resultInfo = mainStream.querySelector('.qbe-result-info');
        if (resultInfo) {
          mainStream.insertBefore(Engine.filterEl, resultInfo);
        } else {
          mainStream.insertBefore(Engine.filterEl, mainStream.firstChild);
        }
      }

      // Create dedicated Study Rail container inside sidebar
      var railMount = rail.querySelector('#qbe-study-rail');
      if (!railMount) {
        railMount = document.createElement('div');
        railMount.id = 'qbe-study-rail';
        rail.appendChild(railMount);
      }
      Engine.railEl = railMount;

      // Collapsible rail button
      if (!rail.querySelector('.ln-rail-collapse-btn')) {
        var RAIL_KEY = 'ln_qbe_rail_collapsed';
        var isCollapsed = safeStorageGet(RAIL_KEY, 'false') === 'true';

        var collapseBtn = document.createElement('button');
        collapseBtn.type = 'button';
        collapseBtn.className = 'ln-rail-collapse-btn';
        collapseBtn.setAttribute('aria-label', 'Hide study panel');
        collapseBtn.setAttribute('title', 'Hide study panel');
        collapseBtn.innerHTML = '<span>Paper &amp; Tools</span>' + ICONS.railClose;

        var expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.className = 'ln-rail-expand-btn';
        expandBtn.setAttribute('aria-label', 'Show study panel');
        expandBtn.setAttribute('title', 'Show study panel');
        expandBtn.innerHTML = ICONS.railOpen;

        rail.insertBefore(collapseBtn, rail.firstChild);
        layout.insertBefore(expandBtn, rail);

        if (isCollapsed) layout.classList.add('rail-collapsed');

        collapseBtn.addEventListener('click', function () {
          layout.classList.add('rail-collapsed');
          safeStorageSet(RAIL_KEY, 'true');
        });
        expandBtn.addEventListener('click', function () {
          layout.classList.remove('rail-collapsed');
          safeStorageSet(RAIL_KEY, 'false');
        });
      }

      Engine.applyScale();
    },

    bindGlobalShortcuts: function () {
      document.addEventListener('keydown', function (e) {
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var tag = (document.activeElement && document.activeElement.tagName) || '';
          if (!/INPUT|TEXTAREA|SELECT/.test(tag) && !(document.activeElement && document.activeElement.isContentEditable)) {
            var si = document.getElementById('qbe-search');
            if (si) {
              e.preventDefault();
              si.focus();
            }
          }
        }
        if (e.key === 'Escape' && Engine.mobileDrawerOpen) {
          Engine.closeMobileDrawer();
        }
      });
    },

    applyScale: function () {
      if (Engine.containerEl) {
        Engine.containerEl.style.setProperty('--qbe-scale', Engine.scale.toFixed(2));
      }
      $$('.qbe-scale-readout').forEach(function (el) {
        el.textContent = Math.round(Engine.scale * 100) + '%';
      });
      safeStorageSet('ln_qbe_scale', Engine.scale.toFixed(2));
    },

    recordRecentVisit: function () {
      var ds = Engine.dataset;
      if (!ds) return;
      try {
        var titleEl = $('.qb-band-title');
        var recent = {
          subjectKey: Engine.subjectKey,
          title: titleEl ? titleEl.textContent.trim() : (ds.subjectName || 'Question Bank'),
          url: window.location.pathname + window.location.search,
          total: ds._allQuestions.length,
          done: Object.keys(Engine.doneMap).filter(function (k) { return Engine.doneMap[k]; }).length,
          saved: Object.keys(Engine.bookmarks).filter(function (k) { return Engine.bookmarks[k]; }).length,
          ts: Date.now()
        };
        safeStorageSet('ln_qb_recent', JSON.stringify(recent));
      } catch (e) {}
    },

    loadData: function (url) {
      Engine.containerEl.innerHTML =
        '<div class="qbe-loading" role="status" aria-live="polite">' +
          '<div class="qbe-skeleton-card"></div>' +
          '<div class="qbe-skeleton-card"></div>' +
          '<div class="qbe-skeleton-card short"></div>' +
          '<p>Loading questions…</p>' +
        '</div>';

      var fileKey = String(url || '').split('/').pop().split('?')[0];
      if (window.LN_QB_DATA && window.LN_QB_DATA[fileKey]) {
        Engine.onDataReady(window.LN_QB_DATA[fileKey]);
        return;
      }

      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (raw) { Engine.onDataReady(raw); })
        .catch(function (err) {
          console.error('[QBEngine] Load error:', err);
          Engine.containerEl.innerHTML =
            '<div class="qbe-error" role="alert">' +
              '<div class="qbe-error-icon">' + ICONS.xCircle + '</div>' +
              '<h3>Unable to load questions</h3>' +
              '<p>Check your connection or reload this page to try again.</p>' +
              '<button type="button" class="qbe-retry-btn" onclick="window.location.reload()">Retry</button>' +
            '</div>';
        });
    },

    onDataReady: function (raw) {
      var ds = normalizeDataset(raw);
      Engine.dataset = ds;

      // Determine honest initial language
      var savedLang = safeStorageGet('qbe-lang-' + Engine.subjectKey, '');
      if (ds._availableLangs.length === 1) {
        Engine.lang = ds._availableLangs[0];
      } else if (savedLang && ds._availableLangs.indexOf(savedLang) !== -1) {
        Engine.lang = savedLang;
      } else if (ds._availableLangs.indexOf(Engine.config.defaultLang) !== -1) {
        Engine.lang = Engine.config.defaultLang;
      } else {
        Engine.lang = ds._availableLangs[0] || 'english';
      }

      // Smart default paper: if >1 real paper (e.g. 7 provinces or 10 Nepali sets),
      // default to the first/latest paper for a calm, focused exam-sheet reading experience!
      Engine.defaultPaperKey = ds.papers.length > 1 ? ds.papers[0].key : 'all';

      // Read URL state
      var urlF = URLState.read();
      Engine.filters = {
        mode: urlF.mode || 'exam',
        paper: urlF.paper || Engine.defaultPaperKey,
        year: urlF.year || 'all',
        group: urlF.group || 'all',
        chapter: urlF.chapter || 'all',
        questionType: urlF.questionType || 'all',
        search: urlF.search || ''
      };
      if (Engine.filters.paper !== 'all' && !ds.papers.some(function (p) { return p.key === Engine.filters.paper; })) {
        Engine.filters.paper = Engine.defaultPaperKey;
      }
      if (Engine.filters.mode === 'chapter' && !ds._hasChapters) {
        Engine.filters.mode = 'exam';
      }

      Engine.updateHeaderMeta();
      Engine.buildPersistentControls();
      Engine.renderAll();
      Engine.recordRecentVisit();

      // Scroll to deep-linked question hash if present
      if (window.location.hash && window.location.hash.indexOf('#q-') === 0) {
        setTimeout(function () {
          var target = document.getElementById(window.location.hash.slice(1));
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }

      window.addEventListener('popstate', function () {
        var next = URLState.read();
        Engine.filters.mode = next.mode || 'exam';
        Engine.filters.paper = next.paper || Engine.defaultPaperKey;
        Engine.filters.year = next.year || 'all';
        Engine.filters.group = next.group || 'all';
        Engine.filters.chapter = next.chapter || 'all';
        Engine.filters.questionType = next.questionType || 'all';
        Engine.filters.search = next.search || '';
        Engine.syncControlsUI();
        Engine.renderAll();
      });
    },

    updateHeaderMeta: function () {
      var ds = Engine.dataset;
      if (!ds) return;
      var totalEl = document.getElementById('qbe-stat-total');
      var yearsEl = document.getElementById('qbe-stat-years');
      if (totalEl) totalEl.textContent = String(ds._allQuestions.length);
      if (yearsEl) {
        var years = unique(ds._allQuestions.map(function (q) { return q._year; }).filter(isValidYear));
        yearsEl.textContent = String(years.length);
      }
      // Update misleading "Bilingual" header metadata if dataset only has one language
      var metaEl = $('.qb-band-meta');
      if (metaEl && ds.languageMode === 'nepali' && /Bilingual/i.test(metaEl.textContent)) {
        metaEl.innerHTML = metaEl.innerHTML.replace(/Bilingual/gi, 'नेपाली माध्यम');
      }
      // Make result info accessible live region
      var rc = document.getElementById('qbe-result-count');
      if (rc) rc.setAttribute('aria-live', 'polite');

      // Hide legacy standalone #qbe-lang-toggle since it now lives neatly inside the study rail
      var legacyLang = document.getElementById('qbe-lang-toggle');
      if (legacyLang) legacyLang.style.display = 'none';
    },

    /* ── Persistent Top Toolbar (Search NEVER loses focus!) ── */

    buildPersistentControls: function () {
      var filterEl = Engine.filterEl;
      if (!filterEl) return;
      var ds = Engine.dataset;

      var html = '';
      // Mobile compact bar (visible <= 960px)
      html += '<div class="qbe-mobile-bar" id="qbe-mobile-bar">';
      html +=   '<button type="button" class="qbe-mbtn" id="qbe-open-drawer">' + ICONS.filter + '<span>Filters &amp; Tools</span><span class="qbe-badge-dot" id="qbe-mobile-fcount" hidden></span></button>';
      if (ds.papers.length > 1) {
        html += '<select class="qbe-select qbe-mobile-paper-sel" id="qbe-mobile-paper" aria-label="Select question paper"></select>';
      }
      if (ds._hasSolutions) {
        html += '<button type="button" class="qbe-mbtn qbe-mbtn-icon qbe-toggle-all-btn" aria-label="Show or hide all solutions" title="Toggle all solutions">' + ICONS.eye + '</button>';
      }
      html +=   '<button type="button" class="qbe-mbtn qbe-mbtn-icon" id="qbe-mobile-print" aria-label="Print question paper" title="Print">' + ICONS.print + '</button>';
      html += '</div>';

      // Persistent Desktop/Shared Workspace Bar
      html += '<div class="qbe-top-toolbar">';
      html +=   '<div class="qbe-mode-tabs" role="tablist" aria-label="Browse mode">';
      html +=     '<button type="button" class="qbe-mode-btn" data-mode="exam" role="tab" aria-selected="true">Exam Paper</button>';
      if (ds._hasChapters) {
        html +=   '<button type="button" class="qbe-mode-btn" data-mode="chapter" role="tab" aria-selected="false">By Chapter</button>';
      }
      html +=     '<button type="button" class="qbe-mode-btn" data-mode="saved" role="tab" aria-selected="false">Saved <span class="qbe-tab-count" id="qbe-saved-tab-count">0</span></button>';
      html +=   '</div>';

      html +=   '<div class="qbe-search-wrap">';
      html +=     ICONS.search;
      html +=     '<input type="search" id="qbe-search" class="qbe-search-input" placeholder="Search questions, keywords… (/)" aria-label="Search questions" autocomplete="off" spellcheck="false">';
      html +=     '<button type="button" class="qbe-search-clear" id="qbe-search-clear" aria-label="Clear search" hidden>' + ICONS.close + '</button>';
      html +=   '</div>';
      html += '</div>';

      // Dynamic contextual filter row (safe to update independently without touching search!)
      html += '<div class="qbe-ctx-filters" id="qbe-ctx-filters"></div>';

      // Active removable chips
      html += '<div class="qbe-active-chips" id="qbe-active-chips"></div>';

      filterEl.innerHTML = html;

      // Bind persistent listeners ONCE
      $$('.qbe-mode-btn', filterEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nextMode = btn.dataset.mode;
          if (Engine.filters.mode === nextMode) return;
          Engine.filters.mode = nextMode;
          if (nextMode === 'chapter') {
            Engine.filters.group = 'all';
          } else if (nextMode === 'exam') {
            Engine.filters.chapter = 'all';
          }
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.syncControlsUI();
          Engine.renderAll();
        });
      });

      var searchInput = document.getElementById('qbe-search');
      var searchClear = document.getElementById('qbe-search-clear');
      if (searchInput) {
        searchInput.value = Engine.filters.search || '';
        if (searchClear) searchClear.hidden = !searchInput.value;

        var onSearch = debounce(function (val) {
          Engine.filters.search = val.trim();
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.renderContentOnly();
          Engine.updateChips();
          Engine.updateFilterBadges();
        }, 200);

        searchInput.addEventListener('input', function () {
          if (searchClear) searchClear.hidden = !this.value;
          onSearch(this.value);
        });
      }
      if (searchClear && searchInput) {
        searchClear.addEventListener('click', function () {
          searchInput.value = '';
          searchClear.hidden = true;
          Engine.filters.search = '';
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.renderContentOnly();
          Engine.updateChips();
          Engine.updateFilterBadges();
          searchInput.focus();
        });
      }

      // Mobile drawer trigger
      var openDrawer = document.getElementById('qbe-open-drawer');
      if (openDrawer) {
        openDrawer.addEventListener('click', function () { Engine.openMobileDrawer(); });
      }
      var mobilePrint = document.getElementById('qbe-mobile-print');
      if (mobilePrint) {
        mobilePrint.addEventListener('click', function () { window.print(); });
      }
      var mobilePaper = document.getElementById('qbe-mobile-paper');
      if (mobilePaper) {
        mobilePaper.innerHTML = Engine.buildPaperOptionsHtml();
        mobilePaper.addEventListener('change', function () {
          Engine.filters.mode = 'exam';
          Engine.filters.paper = this.value;
          Engine.filters.group = 'all';
          Engine.filters.questionType = 'all';
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.syncControlsUI();
          Engine.renderAll();
        });
      }

      $$('.qbe-toggle-all-btn', filterEl).forEach(function (btn) {
        btn.addEventListener('click', function () { Engine.toggleAllSolutions(); });
      });

      Engine.syncControlsUI();
    },

    buildPaperOptionsHtml: function () {
      var ds = Engine.dataset;
      var html = '';
      ds.papers.forEach(function (p) {
        html += '<option value="' + escHtml(p.key) + '"' + (Engine.filters.paper === p.key ? ' selected' : '') + '>' +
          escHtml(p.label) + ' (' + p.questionCount + ')</option>';
      });
      html += '<option value="all"' + (Engine.filters.paper === 'all' ? ' selected' : '') + '>All Papers (' + ds._allQuestions.length + ')</option>';
      return html;
    },

    syncControlsUI: function () {
      var ds = Engine.dataset;
      var f = Engine.filters;

      // Update mode tabs
      $$('.qbe-mode-btn').forEach(function (btn) {
        var active = btn.dataset.mode === f.mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      // Keep mobile paper select synced
      var mobilePaper = document.getElementById('qbe-mobile-paper');
      if (mobilePaper) mobilePaper.value = f.paper;

      // Update saved count badge
      var savedCount = Engine.getSavedCount();
      var savedBadge = document.getElementById('qbe-saved-tab-count');
      if (savedBadge) {
        savedBadge.textContent = String(savedCount);
        savedBadge.classList.toggle('has-items', savedCount > 0);
      }

      // Build contextual filter strip based on active mode
      var ctxEl = document.getElementById('qbe-ctx-filters');
      if (ctxEl) {
        var pool = f.mode === 'exam' && f.paper !== 'all'
          ? ds._allQuestions.filter(function (q) { return q._paperKey === f.paper; })
          : ds._allQuestions;
        var avail = getAvailableFilters(pool);
        var rootAvail = getAvailableFilters(ds._allQuestions);
        var html = '';

        if (f.mode === 'chapter') {
          html += '<div class="qbe-ctx-row">';
          if (rootAvail.chapters.length > 1) {
            html += '<label class="qbe-field"><span class="qbe-field-lbl">Chapter / Topic</span><select class="qbe-select" data-ctx-filter="chapter">';
            html += '<option value="all"' + (f.chapter === 'all' ? ' selected' : '') + '>All Topics (' + ds._allQuestions.length + ')</option>';
            rootAvail.chapters.forEach(function (c) {
              html += '<option value="' + escHtml(c.id) + '"' + (f.chapter === c.id ? ' selected' : '') + '>' + escHtml(c.name) + ' (' + c.count + ')</option>';
            });
            html += '</select></label>';
          }
          if (rootAvail.years.length > 1) {
            html += '<label class="qbe-field"><span class="qbe-field-lbl">Year</span><select class="qbe-select" data-ctx-filter="year">';
            html += '<option value="all"' + (f.year === 'all' ? ' selected' : '') + '>All Years</option>';
            rootAvail.years.forEach(function (y) {
              html += '<option value="' + escHtml(y) + '"' + (f.year === y ? ' selected' : '') + '>' + escHtml(y) + '</option>';
            });
            html += '</select></label>';
          }
          html += '</div>';
        } else if (f.mode === 'exam') {
          var showGroup = avail.groups.length > 1 && f.paper !== 'all' || (ds.papers.length <= 1 && avail.groups.length > 1);
          var showType = avail.questionTypes.length > 1;
          var showYear = ds.papers.length <= 1 && rootAvail.years.length > 1;

          if (showGroup || showType || showYear) {
            html += '<div class="qbe-ctx-row">';
            if (showGroup) {
              html += '<div class="qbe-pill-strip" role="group" aria-label="Filter by group or section">';
              html += '<button type="button" class="qbe-pill' + (f.group === 'all' ? ' active' : '') + '" data-ctx-pill="group" data-value="all">All Sections</button>';
              avail.groups.forEach(function (g) {
                var shortLabel = g.name.replace(/\s*\([^)]*Q\d[^)]*\)/g, '').trim();
                html += '<button type="button" class="qbe-pill' + (f.group === g.id ? ' active' : '') + '" data-ctx-pill="group" data-value="' + escHtml(g.id) + '">' + escHtml(shortLabel) + '</button>';
              });
              html += '</div>';
            }
            if (showYear) {
              html += '<label class="qbe-field"><span class="qbe-field-lbl">Year</span><select class="qbe-select" data-ctx-filter="year">';
              html += '<option value="all"' + (f.year === 'all' ? ' selected' : '') + '>All Years</option>';
              rootAvail.years.forEach(function (y) {
                html += '<option value="' + escHtml(y) + '"' + (f.year === y ? ' selected' : '') + '>' + escHtml(y) + '</option>';
              });
              html += '</select></label>';
            }
            if (showType) {
              html += '<label class="qbe-field"><span class="qbe-field-lbl">Type</span><select class="qbe-select" data-ctx-filter="questionType">';
              html += '<option value="all"' + (f.questionType === 'all' ? ' selected' : '') + '>All Types</option>';
              avail.questionTypes.forEach(function (t) {
                html += '<option value="' + escHtml(t) + '"' + (f.questionType === t ? ' selected' : '') + '>' + escHtml(formatQuestionType(t)) + '</option>';
              });
              html += '</select></label>';
            }
            html += '</div>';
          }
        }

        ctxEl.innerHTML = html;
        ctxEl.style.display = html ? '' : 'none';

        $$('[data-ctx-filter]', ctxEl).forEach(function (sel) {
          sel.addEventListener('change', function () {
            var k = this.dataset.ctxFilter;
            Engine.filters[k] = this.value;
            URLState.write(Engine.filters, Engine.defaultPaperKey);
            Engine.renderContentOnly();
            Engine.updateChips();
            Engine.updateFilterBadges();
          });
        });

        $$('[data-ctx-pill]', ctxEl).forEach(function (pill) {
          pill.addEventListener('click', function () {
            var k = this.dataset.ctxPill;
            var v = this.dataset.value;
            Engine.filters[k] = v;
            $$('[data-ctx-pill="' + k + '"]', ctxEl).forEach(function (p) {
              p.classList.toggle('active', p === pill);
            });
            URLState.write(Engine.filters, Engine.defaultPaperKey);
            Engine.renderContentOnly();
            Engine.updateChips();
            Engine.updateFilterBadges();
          });
        });
      }

      Engine.updateChips();
      Engine.updateFilterBadges();
    },

    updateChips: function () {
      var container = document.getElementById('qbe-active-chips');
      if (!container) return;
      var ds = Engine.dataset;
      var f = Engine.filters;
      var chips = [];

      if (f.mode === 'exam' && f.paper && f.paper !== 'all' && f.paper !== Engine.defaultPaperKey) {
        var foundPaper = ds.papers.find(function (p) { return p.key === f.paper; });
        chips.push({ key: 'paper', label: 'Paper: ' + (foundPaper ? foundPaper.label : f.paper) });
      }
      if (f.year && f.year !== 'all') chips.push({ key: 'year', label: 'Year: ' + f.year });
      if (f.group && f.group !== 'all') {
        var foundGrp = getAvailableFilters(ds._allQuestions).groups.find(function (g) { return g.id === f.group; });
        chips.push({ key: 'group', label: foundGrp ? foundGrp.name : f.group });
      }
      if (f.chapter && f.chapter !== 'all') {
        var foundCh = getAvailableFilters(ds._allQuestions).chapters.find(function (c) { return c.id === f.chapter; });
        chips.push({ key: 'chapter', label: 'Topic: ' + (foundCh ? foundCh.name : formatChapterId(f.chapter)) });
      }
      if (f.questionType && f.questionType !== 'all') {
        chips.push({ key: 'questionType', label: 'Type: ' + formatQuestionType(f.questionType) });
      }
      if (f.search) chips.push({ key: 'search', label: '“' + f.search + '”' });

      if (!chips.length) {
        container.innerHTML = '';
        container.style.display = 'none';
        return;
      }

      container.style.display = '';
      container.innerHTML = chips.map(function (c) {
        return '<span class="qbe-chip">' + escHtml(c.label) +
          ' <button type="button" class="qbe-chip-x" onclick="QBEngine._clearFilter(\'' + c.key + '\')" aria-label="Remove filter ' + escHtml(c.label) + '">&times;</button></span>';
      }).join('') + '<button type="button" class="qbe-chip-clear" onclick="QBEngine._clearAllFilters()">Clear all</button>';
    },

    updateFilterBadges: function () {
      var f = Engine.filters;
      var count = 0;
      if (f.year !== 'all') count++;
      if (f.group !== 'all') count++;
      if (f.chapter !== 'all') count++;
      if (f.questionType !== 'all') count++;
      if (f.search) count++;
      var dot = document.getElementById('qbe-mobile-fcount');
      if (dot) {
        dot.textContent = String(count);
        dot.hidden = count === 0;
      }
    },

    /* ── Study Rail (Left Sticky Sidebar on Desktop / Slide-Up Sheet on Mobile) ── */

    buildRail: function (filtered) {
      var railEl = Engine.railEl;
      if (!railEl) return;
      var ds = Engine.dataset;
      var doneCount = Engine.getDoneCount();
      var savedCount = Engine.getSavedCount();
      var totalCount = ds._allQuestions.length;
      var pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

      var html = '';

      // Mobile drawer header (only visible inside drawer mode)
      html += '<div class="qbe-drawer-head">';
      html +=   '<strong>Paper &amp; Study Tools</strong>';
      html +=   '<button type="button" class="qbe-drawer-close" id="qbe-close-drawer" aria-label="Close panel">' + ICONS.close + '</button>';
      html += '</div>';

      // Paper / Set Quick Switcher (multi-paper datasets!)
      if (ds.papers.length > 1) {
        html += '<div class="qbe-rail-block">';
        html +=   '<div class="qbe-rail-label">Select Paper (' + ds.papers.length + ')</div>';
        html +=   '<select class="qbe-select qbe-rail-select" id="qbe-rail-paper" aria-label="Select question paper">';
        html +=     Engine.buildPaperOptionsHtml();
        html +=   '</select>';
        // Prev / Next set buttons when viewing a single paper
        var curIdx = ds.papers.findIndex(function (p) { return p.key === Engine.filters.paper; });
        if (curIdx !== -1 && Engine.filters.mode === 'exam') {
          html += '<div class="qbe-rail-row">';
          html +=   '<button type="button" class="qbe-rail-btn" id="qbe-prev-paper"' + (curIdx <= 0 ? ' disabled' : '') + '>&lsaquo; Prev</button>';
          html +=   '<span class="qbe-rail-counter">' + (curIdx + 1) + ' / ' + ds.papers.length + '</span>';
          html +=   '<button type="button" class="qbe-rail-btn" id="qbe-next-paper"' + (curIdx >= ds.papers.length - 1 ? ' disabled' : '') + '>Next &rsaquo;</button>';
          html += '</div>';
        }
        html += '</div>';
      }

      // Honest Language Switcher (ONLY when 2+ languages actually exist)
      if (ds._availableLangs.length > 1) {
        html += '<div class="qbe-rail-block">';
        html +=   '<div class="qbe-rail-label">Language</div>';
        html +=   '<div class="qbe-lang-seg" role="group" aria-label="Question language">';
        var langLabels = { both: 'Both', english: 'English', nepali: 'नेपाली' };
        ds._availableLangs.forEach(function (lid) {
          html += '<button type="button" class="qbe-lang-btn' + (Engine.lang === lid ? ' active' : '') + '" data-qbe-lang="' + lid + '">' + langLabels[lid] + '</button>';
        });
        html +=   '</div>';
        html += '</div>';
      }

      // Study Progress Block
      html += '<div class="qbe-rail-block">';
      html +=   '<div class="qbe-rail-label-row"><span class="qbe-rail-label">Your Progress</span><span class="qbe-rail-pct">' + pct + '%</span></div>';
      html +=   '<div class="qbe-progress-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Practiced questions progress"><span class="qbe-progress-fill" style="width:' + pct + '%"></span></div>';
      html +=   '<div class="qbe-progress-meta"><span>' + doneCount + ' / ' + totalCount + ' practiced</span><button type="button" class="qbe-inline-link" id="qbe-jump-saved">' + savedCount + ' saved</button></div>';
      html += '</div>';

      // Tools Block
      html += '<div class="qbe-rail-block">';
      html +=   '<div class="qbe-rail-label">Study Tools</div>';
      if (ds._hasSolutions) {
        html += '<button type="button" class="qbe-rail-btn qbe-rail-btn-primary qbe-toggle-all-btn">' +
          (Engine.allSolutionsOpen ? ICONS.eyeOff + ' Hide all solutions' : ICONS.eye + ' Show all solutions') +
        '</button>';
      }
      html +=   '<div class="qbe-font-ctrl" role="group" aria-label="Text size">';
      html +=     '<button type="button" id="qbe-font-dec" aria-label="Decrease text size">A-</button>';
      html +=     '<span class="qbe-scale-readout">' + Math.round(Engine.scale * 100) + '%</span>';
      html +=     '<button type="button" id="qbe-font-inc" aria-label="Increase text size">A+</button>';
      html +=   '</div>';
      html +=   '<button type="button" class="qbe-rail-btn" id="qbe-print-btn">' + ICONS.print + ' Print paper</button>';
      html += '</div>';

      // Question Map (for visible questions — cap neatly at 40 items so rail stays brisk)
      var mapList = (filtered || []).slice(0, 40);
      if (mapList.length > 1) {
        html += '<div class="qbe-rail-block qbe-rail-qmap-block">';
        html +=   '<div class="qbe-rail-label">Jump to Question (' + filtered.length + ')</div>';
        html +=   '<nav class="qbe-rail-qmap" aria-label="Jump to question">';
        mapList.forEach(function (q, idx) {
          var isDone = !!Engine.doneMap[q.id];
          var isSaved = !!Engine.bookmarks[q.id];
          var labelNum = q.questionNumber ? ('Q' + q.questionNumber) : ('Q' + (idx + 1));
          var hint = q._topicName || formatQuestionType(q._questionType) || q._groupName || '';
          html += '<a href="#q-' + escHtml(q.id) + '" class="qbe-qmap-link' + (isDone ? ' is-done' : '') + '" data-qtarget="q-' + escHtml(q.id) + '">';
          html +=   '<span class="qbe-qmap-num">' + escHtml(labelNum) + '</span>';
          html +=   '<span class="qbe-qmap-hint">' + escHtml(hint) + '</span>';
          if (isSaved) html += '<span class="qbe-qmap-star" aria-label="Bookmarked">&#9733;</span>';
          if (isDone) html += '<span class="qbe-qmap-dot" aria-label="Practiced"></span>';
          html += '</a>';
        });
        if (filtered.length > 40) {
          html += '<div class="qbe-qmap-more">Showing first 40 of ' + filtered.length + ' — filter by paper or group to narrow.</div>';
        }
        html +=   '</nav>';
        html += '</div>';
      }

      railEl.innerHTML = html;

      // Bind rail events
      var closeDrawer = document.getElementById('qbe-close-drawer');
      if (closeDrawer) closeDrawer.addEventListener('click', function () { Engine.closeMobileDrawer(); });

      var railPaper = document.getElementById('qbe-rail-paper');
      if (railPaper) {
        railPaper.addEventListener('change', function () {
          Engine.filters.mode = 'exam';
          Engine.filters.paper = this.value;
          Engine.filters.group = 'all';
          Engine.filters.questionType = 'all';
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.syncControlsUI();
          Engine.renderAll();
          Engine.closeMobileDrawer();
        });
      }

      var prevBtn = document.getElementById('qbe-prev-paper');
      var nextBtn = document.getElementById('qbe-next-paper');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          var i = ds.papers.findIndex(function (p) { return p.key === Engine.filters.paper; });
          if (i > 0) {
            Engine.filters.paper = ds.papers[i - 1].key;
            Engine.filters.group = 'all';
            URLState.write(Engine.filters, Engine.defaultPaperKey);
            Engine.syncControlsUI();
            Engine.renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          var i = ds.papers.findIndex(function (p) { return p.key === Engine.filters.paper; });
          if (i !== -1 && i < ds.papers.length - 1) {
            Engine.filters.paper = ds.papers[i + 1].key;
            Engine.filters.group = 'all';
            URLState.write(Engine.filters, Engine.defaultPaperKey);
            Engine.syncControlsUI();
            Engine.renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }

      $$('.qbe-lang-btn', railEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          Engine.lang = btn.getAttribute('data-qbe-lang');
          safeStorageSet('qbe-lang-' + Engine.subjectKey, Engine.lang);
          Engine.renderAll();
        });
      });

      var jumpSaved = document.getElementById('qbe-jump-saved');
      if (jumpSaved) {
        jumpSaved.addEventListener('click', function () {
          Engine.filters.mode = 'saved';
          URLState.write(Engine.filters, Engine.defaultPaperKey);
          Engine.syncControlsUI();
          Engine.renderAll();
          Engine.closeMobileDrawer();
        });
      }

      $$('.qbe-toggle-all-btn', railEl).forEach(function (btn) {
        btn.addEventListener('click', function () { Engine.toggleAllSolutions(); });
      });

      var decBtn = document.getElementById('qbe-font-dec');
      var incBtn = document.getElementById('qbe-font-inc');
      if (decBtn) decBtn.addEventListener('click', function () { Engine.scale = Math.max(0.85, +(Engine.scale - 0.07).toFixed(2)); Engine.applyScale(); });
      if (incBtn) incBtn.addEventListener('click', function () { Engine.scale = Math.min(1.30, +(Engine.scale + 0.07).toFixed(2)); Engine.applyScale(); });

      var printBtn = document.getElementById('qbe-print-btn');
      if (printBtn) printBtn.addEventListener('click', function () { Engine.closeMobileDrawer(); window.print(); });

      $$('.qbe-qmap-link', railEl).forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          var targetId = link.dataset.qtarget;
          var target = document.getElementById(targetId);
          Engine.closeMobileDrawer();
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            $$('.qbe-qmap-link', railEl).forEach(function (a) { a.classList.remove('active'); });
            link.classList.add('active');
          }
        });
      });
    },

    openMobileDrawer: function () {
      var rail = $('.qbe-sidebar-rail');
      if (!rail) return;
      Engine.lastFocusedBeforeModal = document.activeElement;
      Engine.mobileDrawerOpen = true;
      var bd = document.getElementById('qbe-drawer-backdrop');
      if (!bd) {
        bd = document.createElement('div');
        bd.id = 'qbe-drawer-backdrop';
        bd.className = 'qbe-drawer-backdrop';
        bd.addEventListener('click', function () { Engine.closeMobileDrawer(); });
        document.body.appendChild(bd);
      }
      rail.classList.add('is-drawer-open');
      bd.classList.add('show');
      document.body.classList.add('qbe-drawer-locked');
      var closeBtn = document.getElementById('qbe-close-drawer');
      if (closeBtn) closeBtn.focus();
    },

    closeMobileDrawer: function () {
      if (!Engine.mobileDrawerOpen) return;
      Engine.mobileDrawerOpen = false;
      var rail = $('.qbe-sidebar-rail');
      var bd = document.getElementById('qbe-drawer-backdrop');
      if (rail) rail.classList.remove('is-drawer-open');
      if (bd) bd.classList.remove('show');
      document.body.classList.remove('qbe-drawer-locked');
      if (Engine.lastFocusedBeforeModal && typeof Engine.lastFocusedBeforeModal.focus === 'function') {
        Engine.lastFocusedBeforeModal.focus();
      }
    },

    /* ── Rendering ──────────────────────────────────────── */

    getDoneCount: function () {
      return Engine.dataset._allQuestions.filter(function (q) { return !!Engine.doneMap[q.id]; }).length;
    },

    getSavedCount: function () {
      return Engine.dataset._allQuestions.filter(function (q) { return !!Engine.bookmarks[q.id]; }).length;
    },

    renderAll: function () {
      var filtered = Engine.renderContentOnly();
      Engine.buildRail(filtered);
      Engine.updateChips();
      Engine.updateFilterBadges();
    },

    renderContentOnly: function () {
      var ds = Engine.dataset;
      if (!ds || !Engine.containerEl) return [];
      var filtered = filterQuestions(ds._allQuestions, Engine.filters, Engine.bookmarks);
      Engine.lastFiltered = filtered;

      var countEl = document.getElementById('qbe-result-count');
      if (countEl) {
        if (Engine.filters.mode === 'saved') {
          countEl.innerHTML = 'Saved for revision: <strong>' + filtered.length + '</strong> question' + (filtered.length === 1 ? '' : 's');
        } else if (Engine.filters.search) {
          countEl.innerHTML = 'Found <strong>' + filtered.length + '</strong> of ' + ds._allQuestions.length + ' questions matching “' + escHtml(Engine.filters.search) + '”';
        } else if (Engine.filters.mode === 'exam' && Engine.filters.paper !== 'all' && ds.papers.length > 1) {
          var pObj = ds.papers.find(function (p) { return p.key === Engine.filters.paper; });
          countEl.innerHTML = '<strong>' + filtered.length + '</strong> question' + (filtered.length === 1 ? '' : 's') + (pObj ? ' in ' + escHtml(pObj.label) : '');
        } else {
          countEl.innerHTML = 'Showing <strong>' + filtered.length + '</strong> of ' + ds._allQuestions.length + ' questions';
        }
      }

      if (!filtered.length) {
        Engine.renderEmptyState();
        Engine.updateQuizScoreBar([]);
        Engine.buildRail([]);
        return [];
      }

      var html = '';
      var isSearching = !!(Engine.filters.search || '').trim();

      if (Engine.filters.mode === 'saved') {
        html = Engine.renderSavedView(filtered);
      } else if (Engine.filters.mode === 'chapter') {
        html = Engine.renderByChapter(filtered);
      } else if (isSearching) {
        html = Engine.renderSearchResults(filtered);
      } else {
        html = Engine.renderExamView(filtered);
      }

      Engine.containerEl.innerHTML = '<div class="qbe-paper-sheet">' + html + '</div>';
      Engine.updateQuizScoreBar(filtered);
      Engine.initScrollSpy();
      return filtered;
    },

    renderEmptyState: function () {
      var msg = Engine.filters.mode === 'saved'
        ? {
            title: 'No saved questions yet',
            body: 'Click the bookmark icon on any question to keep it here for quick revision before exams.',
            cta: '<button type="button" class="qbe-retry-btn" onclick="QBEngine.setFilter(\'mode\', \'exam\')">Browse questions</button>'
          }
        : {
            title: 'No matching questions found',
            body: 'Try broadening your search keywords or resetting the active filters.',
            cta: '<button type="button" class="qbe-retry-btn" onclick="QBEngine._clearAllFilters()">Reset filters</button>'
          };

      Engine.containerEl.innerHTML =
        '<div class="qbe-empty">' +
          '<div class="qbe-empty-icon">' + (Engine.filters.mode === 'saved' ? ICONS.bookmark : ICONS.search) + '</div>' +
          '<h3>' + msg.title + '</h3>' +
          '<p>' + msg.body + '</p>' +
          msg.cta +
        '</div>';
    },

    renderExamView: function (filtered) {
      var ds = Engine.dataset;
      var html = '';
      var filteredIds = Object.create(null);
      filtered.forEach(function (q) { filteredIds[q.id] = true; });

      var papersToShow = ds.papers.filter(function (p) {
        return Engine.filters.paper === 'all' || p.key === Engine.filters.paper;
      });

      papersToShow.forEach(function (paper) {
        var paperQs = filtered.filter(function (q) { return q._paperKey === paper.key; });
        if (!paperQs.length) return;

        // Clean Formal Paper Masthead
        html += '<header class="qbe-paper-masthead">';
        html +=   '<div class="qbe-mh-top">';
        html +=     '<h2 class="qbe-mh-title">' + escHtml(paper.year ? (paper.year + ' ' + paper.setName) : (ds.subjectName || 'Question Paper')) + '</h2>';
        html +=     '<div class="qbe-mh-pills">';
        if (paper.examTypeName && paper.examTypeId !== 'regular') {
          html += '<span class="qbe-mh-pill accent">' + escHtml(paper.examTypeName) + '</span>';
        }
        if (paper.fullMarks) html += '<span class="qbe-mh-pill">' + paper.fullMarks + ' Marks</span>';
        if (paper.duration) html += '<span class="qbe-mh-pill">' + escHtml(paper.duration) + '</span>';
        if (ds._hasSolutions && paper.solutionCount > 0) {
          html += '<span class="qbe-mh-pill success">' + paper.solutionCount + ' Solved</span>';
        } else if (!ds._hasSolutions) {
          html += '<span class="qbe-mh-pill muted">' + ICONS.fileText + ' Question Paper</span>';
        }
        if (ds.languageMode === 'nepali' && ds.declaredLanguageMode === 'both') {
          html += '<span class="qbe-mh-pill muted">नेपाली माध्यम (English coming soon)</span>';
        }
        html +=     '</div>';
        html +=   '</div>';
        if (paper.instructions && paper.instructions.length) {
          html += '<div class="qbe-mh-instructions">' + renderContentBlocks(paper.instructions, Engine.lang) + '</div>';
        }
        html += '</header>';

        // Group questions inside paper preserving source order
        var byGroup = Object.create(null);
        var groupOrder = [];
        paperQs.forEach(function (q) {
          var gid = q._groupId || 'default';
          if (!byGroup[gid]) {
            byGroup[gid] = { id: gid, name: q._groupName || '', type: q._questionType || '', questions: [] };
            groupOrder.push(gid);
          }
          byGroup[gid].questions.push(q);
        });

        // Look up group metadata from ds.exams
        var metaMap = Object.create(null);
        ds.exams.forEach(function (e) {
          (e.sets || []).forEach(function (s) {
            (s.groups || []).forEach(function (g) { metaMap[g.id] = g; });
          });
        });

        groupOrder.forEach(function (gid) {
          var bucket = byGroup[gid];
          var gMeta = metaMap[gid] || {};
          html += '<section class="qbe-group">';
          if (bucket.name && !(ds.papers.length > 1 && bucket.name.indexOf(paper.year) !== -1 && groupOrder.length === 1)) {
            var badgeText = gid.replace(/^group-|^section-/i, '').slice(0, 3).toUpperCase();
            if (!badgeText || badgeText === 'DEF') badgeText = '';
            html += '<div class="qbe-group-header">';
            if (badgeText && badgeText.length <= 2) {
              html += '<span class="qbe-group-badge">' + escHtml(badgeText) + '</span>';
            }
            html += '<h3 class="qbe-group-name">' + escHtml(bucket.name) + '</h3>';
            if (gMeta.totalMarks) html += '<span class="qbe-group-marks">' + gMeta.totalMarks + ' Marks</span>';
            else if (bucket.type && bucket.type !== 'comprehension' && bucket.type !== 'very-short') {
              html += '<span class="qbe-group-type">' + escHtml(formatQuestionType(bucket.type)) + '</span>';
            }
            html += '</div>';
            if (gMeta.instruction) {
              var instText = getLocalizedField(gMeta.instruction, Engine.lang);
              if (instText) html += '<div class="qbe-group-instruction">' + escHtml(instText) + '</div>';
            }
          }
          bucket.questions.forEach(function (q, idx) {
            html += Engine.renderQuestionCard(q, idx + 1, false);
          });
          html += '</section>';
        });
      });

      // Bottom Prev / Next paper navigation on multi-paper datasets
      if (ds.papers.length > 1 && Engine.filters.paper !== 'all') {
        var curIdx = ds.papers.findIndex(function (p) { return p.key === Engine.filters.paper; });
        var prev = curIdx > 0 ? ds.papers[curIdx - 1] : null;
        var next = curIdx !== -1 && curIdx < ds.papers.length - 1 ? ds.papers[curIdx + 1] : null;
        if (prev || next) {
          html += '<nav class="qbe-paper-footer-nav" aria-label="Paper navigation">';
          html += prev
            ? '<button type="button" class="qbe-pnav-btn" onclick="QBEngine.setFilter(\'paper\', \'' + escHtml(prev.key) + '\')">&larr; ' + escHtml(prev.label) + '</button>'
            : '<span></span>';
          html += next
            ? '<button type="button" class="qbe-pnav-btn primary" onclick="QBEngine.setFilter(\'paper\', \'' + escHtml(next.key) + '\')">' + escHtml(next.label) + ' &rarr;</button>'
            : '<span></span>';
          html += '</nav>';
        }
      }

      return html;
    },

    renderByChapter: function (filtered) {
      var html = '';
      var byChap = Object.create(null);
      var order = [];
      filtered.forEach(function (q) {
        var cid = q._topicId || q.chapterId || 'general';
        var cname = q._topicName || q._groupName || 'General Topics';
        if (!byChap[cid]) { byChap[cid] = { name: cname, questions: [] }; order.push(cid); }
        byChap[cid].questions.push(q);
      });
      order.forEach(function (cid) {
        var b = byChap[cid];
        html += '<section class="qbe-chapter-section">';
        html += '<header class="qbe-chapter-header"><h3>' + escHtml(b.name) + '</h3><span class="qbe-chapter-count">' + b.questions.length + ' question' + (b.questions.length === 1 ? '' : 's') + '</span></header>';
        b.questions.forEach(function (q, idx) {
          html += Engine.renderQuestionCard(q, idx + 1, Engine.dataset.papers.length > 1);
        });
        html += '</section>';
      });
      return html;
    },

    renderSavedView: function (filtered) {
      return '<section class="qbe-chapter-section">' +
        '<header class="qbe-chapter-header"><h3>Saved for Revision</h3><span class="qbe-chapter-count">' + filtered.length + ' question' + (filtered.length === 1 ? '' : 's') + '</span></header>' +
        filtered.map(function (q, idx) {
          return Engine.renderQuestionCard(q, idx + 1, Engine.dataset.papers.length > 1);
        }).join('') +
      '</section>';
    },

    renderSearchResults: function (filtered) {
      return filtered.map(function (q, idx) {
        return Engine.renderQuestionCard(q, idx + 1, Engine.dataset.papers.length > 1);
      }).join('');
    },

    renderQuestionCard: function (q, fallbackNum, showPaperBadge) {
      var isSaved = !!Engine.bookmarks[q.id];
      var isDone = !!Engine.doneMap[q.id];
      var numText = q.questionNumber || String(fallbackNum);
      var lang = Engine.lang;

      var html = '<article class="qbe-question' + (isDone ? ' is-done' : '') + (isSaved ? ' is-saved' : '') + '" id="q-' + escHtml(q.id) + '" data-qid="' + escHtml(q.id) + '">';

      // Header row
      html += '<div class="qbe-q-header">';
      html +=   '<span class="qbe-q-num">Q' + escHtml(numText) + '.</span>';
      html +=   '<div class="qbe-q-badges">';
      if (showPaperBadge && q._paperLabel) {
        html += '<span class="qbe-badge qbe-badge-year">' + escHtml(q._paperLabel) + '</span>';
      } else if (isValidYear(q._year) && Engine.dataset.papers.length <= 1) {
        html += '<span class="qbe-badge qbe-badge-year">' + escHtml(q._year) + '</span>';
      }
      if (q.marks) html += '<span class="qbe-badge qbe-badge-marks">' + q.marks + ' Mark' + (q.marks > 1 ? 's' : '') + '</span>';
      if (q._topicName) html += '<span class="qbe-badge qbe-badge-chapter">' + escHtml(q._topicName) + '</span>';
      html +=   '</div>';

      // Quiet student actions
      html +=   '<div class="qbe-q-actions">';
      html +=     '<button type="button" class="qbe-icon-btn' + (isDone ? ' is-active-done' : '') + '" onclick="QBEngine._toggleDone(\'' + escHtml(q.id) + '\')" aria-pressed="' + String(isDone) + '" aria-label="' + (isDone ? 'Mark as not practiced' : 'Mark as practiced') + '" title="' + (isDone ? 'Practiced' : 'Mark practiced') + '">' + ICONS.check + '</button>';
      html +=     '<button type="button" class="qbe-icon-btn' + (isSaved ? ' is-active-bm' : '') + '" onclick="QBEngine._toggleBookmark(\'' + escHtml(q.id) + '\')" aria-pressed="' + String(isSaved) + '" aria-label="' + (isSaved ? 'Remove bookmark' : 'Bookmark question') + '" title="' + (isSaved ? 'Saved' : 'Save for revision') + '">' + (isSaved ? ICONS.bookmarkFilled : ICONS.bookmark) + '</button>';
      html +=     '<button type="button" class="qbe-icon-btn" onclick="QBEngine._copyLink(\'' + escHtml(q.id) + '\')" aria-label="Copy link to question" title="Copy link">' + ICONS.link + '</button>';
      html +=   '</div>';
      html += '</div>';

      // Question content (detect reading passages & strip duplicate leading question numbers)
      html += '<div class="qbe-q-content">';
      if (q.question && q.question.content) {
        html += renderContentBlocks(q.question.content, lang, { stripNumber: q.questionNumber, allowPassageCard: true });
      }
      html += '</div>';

      // MCQ Options
      if (q.options && q.options.length) {
        html += Engine.renderMcqOptions(q, lang);
      }

      // Subquestions
      if (q.subQuestions && q.subQuestions.length) {
        html += '<div class="qbe-subquestions">';
        q.subQuestions.forEach(function (sq, idx) {
          html += '<div class="qbe-subquestion">';
          html +=   '<span class="qbe-sq-num">' + escHtml(sq.questionNumber || String.fromCharCode(97 + idx)) + ')</span>';
          html +=   '<div class="qbe-sq-content">';
          if (sq.question && sq.question.content) {
            html += renderContentBlocks(sq.question.content, lang);
          }
          if (sq.options && sq.options.length) html += Engine.renderMcqOptions(sq, lang);
          if (hasRenderableAnswer(sq)) html += Engine.renderAnswerBlock(sq, lang);
          html +=   '</div>';
          if (sq.marks) html += '<span class="qbe-badge qbe-badge-marks qbe-sq-marks">' + sq.marks + 'm</span>';
          html += '</div>';
        });
        html += '</div>';
      }

      // Choice
      if (q.choice && q.choice.questions) {
        html += '<div class="qbe-choice">';
        if (q.choice.instruction) html += '<div class="qbe-choice-instruction">' + escHtml(getLocalizedField(q.choice.instruction, lang)) + '</div>';
        q.choice.questions.forEach(function (cq, idx) {
          if (idx > 0) html += '<div class="qbe-choice-or"><span>OR</span></div>';
          html += '<div class="qbe-choice-option">' + (cq.question && cq.question.content ? renderContentBlocks(cq.question.content, lang) : '') + '</div>';
        });
        html += '</div>';
      }

      // Solution (ONLY when real non-empty answer exists!)
      if (hasRenderableAnswer(q)) {
        html += Engine.renderAnswerBlock(q, lang);
      }

      html += '</article>';
      return html;
    },

    renderMcqOptions: function (q, lang) {
      var correctNorm = (q.correctAnswer || []).map(function (c) { return String(c).toLowerCase().trim(); });
      var hasKey = correctNorm.length > 0;
      var st = Engine.quizState[q.id];
      var html = '<div class="qbe-options' + (st ? ' is-answered' : '') + '" data-qid="' + escHtml(q.id) + '" data-correct="' + escHtml(correctNorm.join(',')) + '">';

      q.options.forEach(function (opt) {
        var letter = String(opt.id || '');
        var norm = letter.toLowerCase().trim();
        var cls = 'qbe-option';
        var icon = '';
        if (hasKey) cls += ' qbe-option-interactive';
        if (st) {
          if (correctNorm.indexOf(norm) !== -1) { cls += ' is-correct'; icon = '<span class="qbe-opt-state" aria-hidden="true">' + ICONS.checkCircle + '</span>'; }
          else if (st.selected === norm) { cls += ' is-wrong'; icon = '<span class="qbe-opt-state" aria-hidden="true">' + ICONS.xCircle + '</span>'; }
        }
        var tag = hasKey ? 'button' : 'div';
        var attrs = hasKey ? ' type="button" onclick="QBEngine._selectMcq(this)"' + (st ? ' disabled' : '') : '';
        html += '<' + tag + ' class="' + cls + '" data-option="' + escHtml(norm) + '"' + attrs + '>';
        html +=   '<span class="qbe-option-letter">' + escHtml(letter.toUpperCase()) + '</span>';
        html +=   '<span class="qbe-option-text">' + renderContentBlocks(opt.content || [], lang) + '</span>';
        html +=   icon;
        html += '</' + tag + '>';
      });

      if (st) {
        html += '<div class="qbe-mcq-feedback ' + (st.isCorrect ? 'is-right' : 'is-wrong') + '" role="status">' +
          (st.isCorrect
            ? ICONS.checkCircle + ' <span>Correct answer</span>'
            : ICONS.xCircle + ' <span>Correct answer: <strong>' + escHtml(correctNorm.join(', ').toUpperCase()) + '</strong></span>') +
        '</div>';
      }
      html += '</div>';
      return html;
    },

    renderAnswerBlock: function (q, lang) {
      var ansId = 'ans-' + q.id;
      var open = Engine.allSolutionsOpen;
      var html = '<div class="qbe-answer-section">';
      html += '<button type="button" class="qbe-ans-toggle' + (open ? ' active' : '') + '" aria-expanded="' + String(open) + '" aria-controls="' + escHtml(ansId) + '" onclick="QBEngine._toggleAnswer(\'' + escHtml(q.id) + '\')">';
      html +=   '<span class="qbe-ans-icon">' + ICONS.chevronRight + '</span>';
      html +=   '<span class="qbe-ans-label">' + (open ? 'Hide Solution' : 'View Solution') + '</span>';
      html += '</button>';

      // Smooth CSS grid-row collapse (zero clipping, any height, respects reduced motion)
      html += '<div class="qbe-ans-grid' + (open ? ' is-open' : '') + '" id="' + escHtml(ansId) + '">';
      html +=   '<div class="qbe-ans-overflow">';
      html +=     '<div class="qbe-ans-inner">';
      if (q.correctAnswer && q.correctAnswer.length) {
        html += '<div class="qbe-correct-answer">' + ICONS.checkCircle + ' <span>Answer: <strong>' + escHtml(q.correctAnswer.map(function (a) { return String(a).toUpperCase(); }).join(', ')) + '</strong></span></div>';
      }
      if (q.answer && q.answer.content && q.answer.content.some(hasBlockContent)) {
        html += '<div class="qbe-ans-content">' + renderContentBlocks(q.answer.content, lang) + '</div>';
      }
      html +=     '</div>';
      html +=   '</div>';
      html += '</div>';
      html += '</div>';
      return html;
    },

    updateQuizScoreBar: function (filtered) {
      var list = filtered || Engine.lastFiltered || [];
      var mcqs = list.filter(function (q) {
        return q.options && q.options.length && Array.isArray(q.correctAnswer) && q.correctAnswer.length;
      });
      var existing = document.getElementById('qbe-quiz-scorebar');
      if (!mcqs.length) {
        if (existing) existing.remove();
        return;
      }
      var attempted = 0, score = 0;
      mcqs.forEach(function (q) {
        var st = Engine.quizState[q.id];
        if (st) { attempted++; if (st.isCorrect) score++; }
      });
      var acc = attempted ? Math.round((score / attempted) * 100) : 0;
      var prog = mcqs.length ? Math.round((attempted / mcqs.length) * 100) : 0;

      if (!existing && Engine.containerEl && Engine.containerEl.parentNode) {
        existing = document.createElement('div');
        existing.id = 'qbe-quiz-scorebar';
        existing.className = 'qbe-quiz-scorebar';
        existing.setAttribute('aria-live', 'polite');
        Engine.containerEl.parentNode.insertBefore(existing, Engine.containerEl);
      }
      if (existing) {
        existing.innerHTML =
          '<div class="qbe-quiz-score-left">' +
            '<span class="qbe-quiz-pill">MCQ Practice</span>' +
            '<span class="qbe-quiz-stats">Answered <strong>' + attempted + '/' + mcqs.length + '</strong> &middot; Score <strong class="score-val">' + score + '</strong>' + (attempted ? ' (' + acc + '%)' : '') + '</span>' +
          '</div>' +
          '<div class="qbe-quiz-score-right">' +
            '<span class="qbe-quiz-mini-track" aria-hidden="true"><span class="qbe-quiz-mini-fill" style="width:' + prog + '%"></span></span>' +
            (attempted > 0
              ? '<button type="button" class="qbe-quiz-reset" onclick="QBEngine._resetQuiz()">' + ICONS.reset + ' Reset</button>'
              : '<span class="qbe-quiz-hint">Select an option to check</span>') +
          '</div>';
      }
    },

    toggleAllSolutions: function () {
      Engine.allSolutionsOpen = !Engine.allSolutionsOpen;
      $$('.qbe-ans-grid', Engine.containerEl).forEach(function (grid) {
        grid.classList.toggle('is-open', Engine.allSolutionsOpen);
        var btn = grid.previousElementSibling;
        if (btn && btn.classList.contains('qbe-ans-toggle')) {
          btn.classList.toggle('active', Engine.allSolutionsOpen);
          btn.setAttribute('aria-expanded', String(Engine.allSolutionsOpen));
          var lbl = btn.querySelector('.qbe-ans-label');
          if (lbl) lbl.textContent = Engine.allSolutionsOpen ? 'Hide Solution' : 'View Solution';
        }
      });
      $$('.qbe-toggle-all-btn').forEach(function (btn) {
        if (btn.classList.contains('qbe-mbtn-icon')) {
          btn.innerHTML = Engine.allSolutionsOpen ? ICONS.eyeOff : ICONS.eye;
        } else {
          btn.innerHTML = Engine.allSolutionsOpen ? (ICONS.eyeOff + ' Hide all solutions') : (ICONS.eye + ' Show all solutions');
        }
      });
    },

    initScrollSpy: function () {
      if (Engine.observer) { Engine.observer.disconnect(); Engine.observer = null; }
      if (typeof IntersectionObserver === 'undefined' || !Engine.railEl) return;
      var links = $$('.qbe-qmap-link', Engine.railEl);
      if (!links.length) return;

      var linkById = Object.create(null);
      links.forEach(function (l) { linkById[l.dataset.qtarget] = l; });

      Engine.observer = new IntersectionObserver(function (entries) {
        var visible = entries.filter(function (e) { return e.isIntersecting; });
        if (!visible.length) return;
        visible.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        var topId = visible[0].target.id;
        links.forEach(function (l) { l.classList.toggle('active', l === linkById[topId]); });
      }, { rootMargin: '-90px 0px -65% 0px', threshold: 0.05 });

      $$('.qbe-question', Engine.containerEl).forEach(function (qEl) {
        if (linkById[qEl.id]) Engine.observer.observe(qEl);
      });
    }
  };

  /* ═══════════════════════════════════════════════════════════
     §8  ACCESSIBLE LIGHTBOX
     ═══════════════════════════════════════════════════════════ */

  function openLightbox(triggerEl) {
    var src = triggerEl.dataset ? triggerEl.dataset.src : triggerEl.src;
    var alt = triggerEl.dataset ? (triggerEl.dataset.alt || 'Image preview') : (triggerEl.alt || 'Image preview');
    if (!src) return;

    var prevFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.className = 'qbe-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', alt);
    overlay.innerHTML =
      '<div class="qbe-lightbox-inner">' +
        '<img src="' + escHtml(src) + '" alt="' + escHtml(alt) + '">' +
        '<button type="button" class="qbe-lightbox-close" aria-label="Close image preview">' + ICONS.close + '</button>' +
      '</div>';

    function close() {
      overlay.classList.remove('open');
      overlay.classList.add('closing');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () {
        overlay.remove();
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      }, 180);
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
    }

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.closest('.qbe-lightbox-close')) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
      overlay.classList.add('open');
      var closeBtn = overlay.querySelector('.qbe-lightbox-close');
      if (closeBtn) closeBtn.focus();
    });
  }

  /* ═══════════════════════════════════════════════════════════
     §9  PUBLIC API
     ═══════════════════════════════════════════════════════════ */

  window.QBEngine = {
    init: function (config) { Engine.init(config); },

    _toggleAnswer: function (qId) {
      var grid = document.getElementById('ans-' + qId);
      if (!grid) return;
      var btn = grid.previousElementSibling;
      var isOpen = grid.classList.toggle('is-open');
      if (btn) {
        btn.classList.toggle('active', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
        var lbl = btn.querySelector('.qbe-ans-label');
        if (lbl) lbl.textContent = isOpen ? 'Hide Solution' : 'View Solution';
      }
    },

    _selectMcq: function (btn) {
      var wrap = btn ? btn.closest('.qbe-options') : null;
      if (!wrap || wrap.classList.contains('is-answered')) return;
      var qId = wrap.dataset.qid || '';
      var picked = (btn.dataset.option || '').toLowerCase().trim();
      var correctList = (wrap.dataset.correct || '').split(',').filter(Boolean);
      if (!picked || !correctList.length) return;

      var isCorrect = correctList.indexOf(picked) !== -1;
      if (qId) {
        Engine.quizState[qId] = { selected: picked, isCorrect: isCorrect };
        // Also auto-mark question as practiced!
        Engine.doneMap[qId] = true;
        safeStorageSet('ln_qbe_done_' + Engine.subjectKey, JSON.stringify(Engine.doneMap));
        var card = document.getElementById('q-' + qId);
        if (card) {
          card.classList.add('is-done');
          var doneBtn = card.querySelector('.qbe-q-actions button:first-child');
          if (doneBtn) { doneBtn.classList.add('is-active-done'); doneBtn.setAttribute('aria-pressed', 'true'); }
        }
      }

      wrap.classList.add('is-answered');
      $$('.qbe-option', wrap).forEach(function (optBtn) {
        var optVal = (optBtn.dataset.option || '').toLowerCase().trim();
        optBtn.disabled = true;
        if (correctList.indexOf(optVal) !== -1) {
          optBtn.classList.add('is-correct');
          optBtn.insertAdjacentHTML('beforeend', '<span class="qbe-opt-state" aria-hidden="true">' + ICONS.checkCircle + '</span>');
        } else if (optVal === picked && !isCorrect) {
          optBtn.classList.add('is-wrong');
          optBtn.insertAdjacentHTML('beforeend', '<span class="qbe-opt-state" aria-hidden="true">' + ICONS.xCircle + '</span>');
        }
      });

      var fb = document.createElement('div');
      fb.className = 'qbe-mcq-feedback ' + (isCorrect ? 'is-right' : 'is-wrong');
      fb.setAttribute('role', 'status');
      fb.innerHTML = isCorrect
        ? ICONS.checkCircle + ' <span>Correct answer</span>'
        : ICONS.xCircle + ' <span>Correct answer: <strong>' + escHtml(correctList.join(', ').toUpperCase()) + '</strong></span>';
      wrap.appendChild(fb);

      // Expand explanation if present
      if (qId) {
        var grid = document.getElementById('ans-' + qId);
        if (grid && !grid.classList.contains('is-open')) {
          window.QBEngine._toggleAnswer(qId);
        }
      }

      Engine.updateQuizScoreBar();
      Engine.buildRail(Engine.lastFiltered);
      Engine.recordRecentVisit();
    },

    _toggleBookmark: function (qId) {
      if (!qId) return;
      var next = !Engine.bookmarks[qId];
      if (next) Engine.bookmarks[qId] = true;
      else delete Engine.bookmarks[qId];
      safeStorageSet('ln_qbe_bm_' + Engine.subjectKey, JSON.stringify(Engine.bookmarks));

      var card = document.getElementById('q-' + qId);
      if (card) {
        card.classList.toggle('is-saved', next);
        var btn = card.querySelectorAll('.qbe-q-actions .qbe-icon-btn')[1];
        if (btn) {
          btn.classList.toggle('is-active-bm', next);
          btn.setAttribute('aria-pressed', String(next));
          btn.setAttribute('aria-label', next ? 'Remove bookmark' : 'Bookmark question');
          btn.innerHTML = next ? ICONS.bookmarkFilled : ICONS.bookmark;
        }
      }
      var savedBadge = document.getElementById('qbe-saved-tab-count');
      var sc = Engine.getSavedCount();
      if (savedBadge) {
        savedBadge.textContent = String(sc);
        savedBadge.classList.toggle('has-items', sc > 0);
      }
      if (Engine.filters.mode === 'saved' && !next) {
        Engine.renderAll();
      } else {
        Engine.buildRail(Engine.lastFiltered);
      }
      Engine.recordRecentVisit();
      showToast(next ? 'Saved for revision' : 'Removed from saved');
    },

    _toggleDone: function (qId) {
      if (!qId) return;
      var next = !Engine.doneMap[qId];
      if (next) Engine.doneMap[qId] = true;
      else delete Engine.doneMap[qId];
      safeStorageSet('ln_qbe_done_' + Engine.subjectKey, JSON.stringify(Engine.doneMap));

      var card = document.getElementById('q-' + qId);
      if (card) {
        card.classList.toggle('is-done', next);
        var btn = card.querySelectorAll('.qbe-q-actions .qbe-icon-btn')[0];
        if (btn) {
          btn.classList.toggle('is-active-done', next);
          btn.setAttribute('aria-pressed', String(next));
          btn.setAttribute('aria-label', next ? 'Mark as not practiced' : 'Mark as practiced');
        }
      }
      Engine.buildRail(Engine.lastFiltered);
      Engine.recordRecentVisit();
      showToast(next ? 'Marked as practiced' : 'Unmarked');
    },

    _copyLink: function (qId) {
      var url = window.location.href.split('#')[0] + '#q-' + qId;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast('Link copied');
        }).catch(function () {
          showToast('Ready to share from address bar');
        });
      } else {
        try {
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          showToast('Link copied');
        } catch (e) {
          showToast('Link updated');
        }
      }
    },

    _resetQuiz: function () {
      Engine.quizState = {};
      Engine.renderContentOnly();
      showToast('Quiz reset');
    },

    _openLightbox: openLightbox,

    _clearFilter: function (key) {
      if (key === 'search') {
        Engine.filters.search = '';
        var si = document.getElementById('qbe-search');
        var sc = document.getElementById('qbe-search-clear');
        if (si) si.value = '';
        if (sc) sc.hidden = true;
      } else if (key === 'paper') {
        Engine.filters.paper = Engine.defaultPaperKey;
      } else {
        Engine.filters[key] = 'all';
      }
      URLState.write(Engine.filters, Engine.defaultPaperKey);
      Engine.syncControlsUI();
      Engine.renderAll();
    },

    _clearAllFilters: function () {
      Engine.filters.year = 'all';
      Engine.filters.group = 'all';
      Engine.filters.chapter = 'all';
      Engine.filters.questionType = 'all';
      Engine.filters.search = '';
      var si = document.getElementById('qbe-search');
      var sc = document.getElementById('qbe-search-clear');
      if (si) si.value = '';
      if (sc) sc.hidden = true;
      URLState.write(Engine.filters, Engine.defaultPaperKey);
      Engine.syncControlsUI();
      Engine.renderAll();
    },

    getDataset: function () { return Engine.dataset; },
    getFilters: function () { return Engine.filters; },
    setFilter: function (key, val) {
      Engine.filters[key] = val;
      if (key === 'paper') {
        Engine.filters.mode = 'exam';
        Engine.filters.group = 'all';
      }
      URLState.write(Engine.filters, Engine.defaultPaperKey);
      Engine.syncControlsUI();
      Engine.renderAll();
      if (key === 'paper') window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
})();
