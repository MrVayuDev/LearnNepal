/**
 * LearnNepal — Class 10 Economics Chapter Experience JS
 * Focused reading tools (font scale persistence) and unified desktop/mobile chapter drawer
 */

document.addEventListener('DOMContentLoaded', function () {
  // Reading Progress Bar
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) {
    window.addEventListener('scroll', function () {
      const el = document.documentElement;
      const scrollTotal = el.scrollHeight - el.clientHeight;
      const scrollProgress = scrollTotal > 0 ? (el.scrollTop / scrollTotal) * 100 : 0;
      progressBar.style.width = Math.min(scrollProgress, 100) + '%';
    }, { passive: true });
  }

  // Back to Top Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    window.addEventListener('scroll', function () {
      backToTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Sidebar Unit Accordion
  const unitHeaders = document.querySelectorAll('.sidebar-unit-header');
  unitHeaders.forEach(function (header) {
    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    const unit = header.closest('.sidebar-unit-item');
    header.setAttribute('aria-expanded', unit && unit.classList.contains('open') ? 'true' : 'false');

    function toggleUnitItem() {
      if (!unit) return;
      const open = unit.classList.toggle('open');
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    header.addEventListener('click', toggleUnitItem);
    header.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleUnitItem();
      }
    });
  });

  // Unified Chapter Panel Toggle (Desktop collapse + Mobile drawer)
  const docsLayout = document.querySelector('.docs-layout');
  const sidebar = document.getElementById('chapterSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const contentMain = document.getElementById('main-content');
  const legacyMobileBtn = document.getElementById('mobileSidebarToggle');
  if (legacyMobileBtn) legacyMobileBtn.remove();

  if (docsLayout && sidebar && contentMain) {
    const mqMobile = window.matchMedia('(max-width: 1024px)');
    const COLLAPSE_KEY = 'learnnepal_econ_sidebar_collapsed';

    // Add drawer close button inside sidebar header on mobile
    const topCard = sidebar.querySelector('.sidebar-top-card');
    if (topCard && !sidebar.querySelector('.sidebar-drawer-close')) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'sidebar-drawer-close';
      closeBtn.setAttribute('aria-label', 'Close chapters list');
      closeBtn.innerHTML = '<span class="material-symbols-outlined">close</span>';
      topCard.appendChild(closeBtn);
      closeBtn.addEventListener('click', function () {
        setSidebarOpen(false);
      });
    }

    // Create unified toggle button right next to breadcrumb bar
    let toggleBar = contentMain.querySelector('.chapter-top-bar');
    const breadcrumb = contentMain.querySelector('.breadcrumb-trail');
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'chapter-sidebar-toggle';
    toggleBtn.setAttribute('aria-controls', 'chapterSidebar');
    toggleBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">menu_open</span><span>Chapters</span>';

    if (breadcrumb && breadcrumb.parentNode === contentMain) {
      toggleBar = document.createElement('div');
      toggleBar.className = 'chapter-top-bar';
      contentMain.insertBefore(toggleBar, breadcrumb);
      toggleBar.appendChild(toggleBtn);
      toggleBar.appendChild(breadcrumb);
    } else {
      contentMain.insertBefore(toggleBtn, contentMain.firstChild);
    }

    function updateToggleUi(isOpen) {
      const isMobile = mqMobile.matches;
      const icon = toggleBtn.querySelector('.material-symbols-outlined');
      const label = toggleBtn.querySelector('span:not(.material-symbols-outlined)');
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggleBtn.classList.toggle('is-collapsed', !isOpen);
      if (isOpen) {
        if (icon) icon.textContent = isMobile ? 'close' : 'menu_open';
        if (label) label.textContent = isMobile ? 'Close Chapters' : 'Hide Chapters';
        toggleBtn.setAttribute('aria-label', isMobile ? 'Close chapters menu' : 'Hide chapters sidebar');
      } else {
        if (icon) icon.textContent = 'menu_book';
        if (label) label.textContent = isMobile ? 'Browse Chapters' : 'Show Chapters';
        toggleBtn.setAttribute('aria-label', isMobile ? 'Browse chapters' : 'Show chapters sidebar');
      }
    }

    function setSidebarOpen(isOpen) {
      const isMobile = mqMobile.matches;
      if (isMobile) {
        sidebar.classList.toggle('active', isOpen);
        if (overlay) overlay.classList.toggle('active', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
        if (isOpen) {
          const activeLink = sidebar.querySelector('.sidebar-lesson-link.active');
          if (activeLink) activeLink.scrollIntoView({ block: 'nearest' });
        }
      } else {
        docsLayout.classList.toggle('sidebar-collapsed', !isOpen);
        try { localStorage.setItem(COLLAPSE_KEY, !isOpen ? 'true' : 'false'); } catch (e) { /* ignore */ }
      }
      updateToggleUi(isOpen);
    }

    function syncSidebarMode() {
      if (mqMobile.matches) {
        docsLayout.classList.remove('sidebar-collapsed');
        sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
        updateToggleUi(false);
      } else {
        sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
        document.body.style.overflow = '';
        let collapsed = false;
        try { collapsed = localStorage.getItem(COLLAPSE_KEY) === 'true'; } catch (e) { /* ignore */ }
        docsLayout.classList.toggle('sidebar-collapsed', collapsed);
        updateToggleUi(!collapsed);
      }
    }

    syncSidebarMode();
    mqMobile.addEventListener('change', syncSidebarMode);

    toggleBtn.addEventListener('click', function () {
      const isOpen = mqMobile.matches
        ? sidebar.classList.contains('active')
        : !docsLayout.classList.contains('sidebar-collapsed');
      setSidebarOpen(!isOpen);
    });

    // Inject unified desktop collapse/expand rail buttons (matches Math & Opt. Math rails)
    let railCollapseBtn = sidebar.querySelector('.ln-rail-collapse-btn');
    if (!railCollapseBtn) {
      railCollapseBtn = document.createElement('button');
      railCollapseBtn.type = 'button';
      railCollapseBtn.className = 'ln-rail-collapse-btn';
      railCollapseBtn.setAttribute('aria-label', 'Hide chapters panel');
      railCollapseBtn.setAttribute('title', 'Hide chapters panel');
      railCollapseBtn.innerHTML = '<span>Chapters</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="15 10 12 12 15 14"/></svg>';
      sidebar.insertBefore(railCollapseBtn, sidebar.firstChild);
    }

    let railExpandBtn = docsLayout.querySelector('.ln-rail-expand-btn');
    if (!railExpandBtn) {
      railExpandBtn = document.createElement('button');
      railExpandBtn.type = 'button';
      railExpandBtn.className = 'ln-rail-expand-btn';
      railExpandBtn.setAttribute('aria-label', 'Show chapters panel');
      railExpandBtn.setAttribute('title', 'Show chapters panel');
      railExpandBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="13 10 16 12 13 14"/></svg>';
      docsLayout.insertBefore(railExpandBtn, sidebar);
    }

    railCollapseBtn.addEventListener('click', function () {
      setSidebarOpen(false);
    });
    railExpandBtn.addEventListener('click', function () {
      setSidebarOpen(true);
    });

    if (overlay) {
      overlay.addEventListener('click', function () {
        setSidebarOpen(false);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mqMobile.matches && sidebar.classList.contains('active')) {
        setSidebarOpen(false);
        toggleBtn.focus();
      }
    });
  }

  // Toast Notification helper
  window.showToast = function (message) {
    let toast = document.getElementById('chapterToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'chapterToast';
      toast.className = 'toast-msg';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  };

  // Text-Size Adjuster (scales every readable paragraph, list, table, heading & Q&A reliably)
  const btnFontDec = document.getElementById('btnFontDec');
  const btnFontInc = document.getElementById('btnFontInc');
  const fontGroup = document.querySelector('.font-size-group');

  const FONT_SCALES = [0.85, 0.92, 1.0, 1.08, 1.16, 1.25];
  const DEFAULT_STEP = 2;
  const STORAGE_KEY = 'learnnepal-font-step';

  const READING_SELECTORS = [
    '.chapter-subtitle',
    '.learning-objectives-list li',
    '.content-body h2',
    '.content-body h3',
    '.content-body h4',
    '.content-body p',
    '.content-body li',
    '.content-body td',
    '.content-body th',
    '.concept-box',
    '.concept-box p',
    '.concept-box li',
    '.formula-card .formula-expression',
    '.formula-card .formula-legend',
    '.activity-section h2',
    '.activity-section p',
    '.activity-section li',
    '.activity-section td',
    '.activity-section th',
    '.activity-section div',
    '.qa-question',
    '.qa-answer',
    '.qa-answer p',
    '.qa-answer li',
    '.comparison-table td',
    '.comparison-table th'
  ].join(',');

  // Insert live % readout badge between A- and A+ for transparent feedback
  let fontReadout = null;
  if (fontGroup && btnFontInc) {
    fontReadout = document.createElement('button');
    fontReadout.type = 'button';
    fontReadout.className = 'font-size-btn font-size-reset';
    fontReadout.title = 'Reset text size';
    fontReadout.setAttribute('aria-label', 'Reset text size to default');
    fontReadout.textContent = '100%';
    fontGroup.insertBefore(fontReadout, btnFontInc);
  }

  let fontStep = DEFAULT_STEP;
  try {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    if (!isNaN(saved) && saved >= 0 && saved < FONT_SCALES.length) fontStep = saved;
  } catch (e) { /* ignore */ }

  function applyFontScale(step) {
    fontStep = step;
    const scale = FONT_SCALES[step];
    if (!contentMain) return;

    const els = contentMain.querySelectorAll(READING_SELECTORS);
    els.forEach(function (el) {
      if (el.closest('.chapter-top-bar, .chapter-toolbar, .chapter-nav-grid, .qa-badge, .tool-chip')) return;
      if (el.classList.contains('material-symbols-outlined')) return;
      if (!el.dataset.origFs) {
        el.dataset.origFs = parseFloat(window.getComputedStyle(el).fontSize) || 16;
      }
      if (step === DEFAULT_STEP) {
        el.style.removeProperty('font-size');
      } else {
        const origPx = parseFloat(el.dataset.origFs);
        el.style.setProperty('font-size', (origPx * scale).toFixed(2) + 'px', 'important');
      }
    });

    if (fontReadout) {
      fontReadout.textContent = Math.round(scale * 100) + '%';
    }
    if (btnFontDec) btnFontDec.disabled = (step === 0);
    if (btnFontInc) btnFontInc.disabled = (step === FONT_SCALES.length - 1);

    try { localStorage.setItem(STORAGE_KEY, step); } catch (e) { /* ignore */ }
  }

  applyFontScale(fontStep);

  if (btnFontDec && contentMain) {
    btnFontDec.addEventListener('click', function (e) {
      e.preventDefault();
      if (fontStep > 0) applyFontScale(fontStep - 1);
    });
  }

  if (btnFontInc && contentMain) {
    btnFontInc.addEventListener('click', function (e) {
      e.preventDefault();
      if (fontStep < FONT_SCALES.length - 1) applyFontScale(fontStep + 1);
    });
  }

  if (fontReadout && contentMain) {
    fontReadout.addEventListener('click', function (e) {
      e.preventDefault();
      applyFontScale(DEFAULT_STEP);
    });
  }

  // Toggle All Q&A Answers
  const toggleAllQABtn = document.getElementById('toggleAllQABtn');
  let allQAExpanded = true;
  if (toggleAllQABtn) {
    toggleAllQABtn.setAttribute('aria-expanded', 'true');
    toggleAllQABtn.addEventListener('click', function () {
      allQAExpanded = !allQAExpanded;
      const answers = document.querySelectorAll('.qa-answer');
      answers.forEach(function (ans) {
        ans.style.display = allQAExpanded ? 'block' : 'none';
      });
      toggleAllQABtn.setAttribute('aria-expanded', allQAExpanded ? 'true' : 'false');
      toggleAllQABtn.innerHTML = allQAExpanded
        ? '<span class="material-symbols-outlined" style="font-size:16px;">unfold_less</span> सबै लुकाउनुहोस्'
        : '<span class="material-symbols-outlined" style="font-size:16px;">unfold_more</span> सबै देखाउनुहोस्';
    });
  }
});
