/**
 * LearnNepal Core Scripts v9
 * Handles Navigation, Subject Hubs, Reader Tools & Mobile UI
 */

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initDropdowns();
    initSidebarAccordion();
    initSidebarToggle();
    initSubjectHub();
    initReaderTools();
    initPageTransitions();
});

/* ── Sidebar Accordion (Docs Pages) ────────────────────────── */
function initSidebarAccordion() {
    const sidebarGroups = document.querySelectorAll('.sidebar-group');

    sidebarGroups.forEach(group => {
        const title = group.querySelector('.sidebar-group-title');
        if (!title) return;

        title.setAttribute('tabindex', '0');
        title.setAttribute('role', 'button');

        const isActive = group.classList.contains('active');
        title.setAttribute('aria-expanded', isActive ? 'true' : 'false');

        function toggleGroup() {
            const nowActive = group.classList.toggle('active');
            title.setAttribute('aria-expanded', nowActive ? 'true' : 'false');
        }

        title.addEventListener('click', toggleGroup);
        title.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
                e.preventDefault();
                toggleGroup();
            }
        });
    });
}

/* ── Mobile Navigation Drawer ──────────────────────────────── */
function initMobileMenu() {
    const toggle = document.querySelector('.mobile-toggle');
    const nav = document.querySelector('.nav-menu');
    if (!toggle || !nav) return;

    toggle.setAttribute('aria-label', 'Open navigation menu');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'site-nav-menu');
    if (!nav.id) nav.id = 'site-nav-menu';

    let backdrop = document.querySelector('.nav-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'nav-backdrop';
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.appendChild(backdrop);
    }

    function toggleMenu() {
        const isOpen = document.body.classList.toggle('nav-open');
        nav.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    }

    function closeMenu() {
        document.body.classList.remove('nav-open');
        nav.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation menu');
    }

    toggle.addEventListener('click', toggleMenu);
    backdrop.addEventListener('click', closeMenu);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
            closeMenu();
            toggle.focus();
        }
    });

    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (!link.parentElement.classList.contains('dropdown')) {
                closeMenu();
            }
        });
    });
}

/* ── Desktop & Mobile Dropdowns ────────────────────────────── */
function initDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        const trigger = dropdown.querySelector('.nav-link');
        const menu = dropdown.querySelector('.dropdown-menu');
        if (!trigger || !menu) return;

        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');

        function toggleDropdown(forceState) {
            const willOpen = typeof forceState === 'boolean' ? forceState : !dropdown.classList.contains('active');

            if (willOpen) {
                document.querySelectorAll('.dropdown.active').forEach(d => {
                    if (d !== dropdown) {
                        d.classList.remove('active');
                        const t = d.querySelector('.nav-link');
                        if (t) t.setAttribute('aria-expanded', 'false');
                    }
                });
            }

            dropdown.classList.toggle('active', willOpen);
            trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        }

        trigger.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) {
                e.preventDefault();
                toggleDropdown();
            }
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
                e.preventDefault();
                toggleDropdown();
                if (dropdown.classList.contains('active')) {
                    const firstItem = menu.querySelector('.dropdown-item');
                    if (firstItem) firstItem.focus();
                }
            } else if (e.key === 'ArrowDown' && !dropdown.classList.contains('active')) {
                e.preventDefault();
                toggleDropdown(true);
                const firstItem = menu.querySelector('.dropdown-item');
                if (firstItem) firstItem.focus();
            }
        });

        const items = Array.from(menu.querySelectorAll('.dropdown-item'));
        items.forEach((item, index) => {
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    toggleDropdown(false);
                    trigger.focus();
                } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextItem = items[index + 1] || items[0];
                    if (nextItem) nextItem.focus();
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prevItem = items[index - 1] || items[items.length - 1];
                    if (prevItem) prevItem.focus();
                }
            });
        });

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('active');
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
    });
}

/* ── Docs Sidebar Toggle (Desktop + Mobile Unified Sticky Control) ──── */
function initSidebarToggle() {
    const docsLayout = document.querySelector('.docs-layout');
    const sidebar = document.querySelector('.sidebar');
    const docsContent = document.querySelector('.docs-content');
    if (!docsLayout || !sidebar || !docsContent) return;

    // Remove ALL legacy duplicate mobile-only toggles anywhere (including inside sidebar)
    document.querySelectorAll('.mobile-sidebar-toggle').forEach(el => el.remove());

    if (!sidebar.id) sidebar.id = 'docs-chapter-sidebar';

    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        document.body.appendChild(overlay);
    }

    let closeBtn = sidebar.querySelector('.sidebar-close-btn');
    if (!closeBtn) {
        closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'sidebar-close-btn';
        closeBtn.setAttribute('aria-label', 'Close chapters panel');
        closeBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:18px;">close</span>';

        const titleRow = sidebar.querySelector('.sidebar-title');
        if (titleRow) {
            let headerRow = sidebar.querySelector('.sidebar-header-row');
            if (!headerRow) {
                headerRow = document.createElement('div');
                headerRow.className = 'sidebar-header-row';
                titleRow.parentNode.insertBefore(headerRow, titleRow);
                headerRow.appendChild(titleRow);
            }
            headerRow.appendChild(closeBtn);
        } else {
            sidebar.insertBefore(closeBtn, sidebar.firstChild);
        }
    }

    // Deduplicate any hardcoded toggle buttons and ensure single button inside sticky .chapter-control-bar
    const existingToggles = Array.from(document.querySelectorAll('.sidebar-toggle-btn'));
    const toggleBtn = existingToggles[0] || document.createElement('button');
    for (let i = 1; i < existingToggles.length; i++) existingToggles[i].remove();

    toggleBtn.type = 'button';
    toggleBtn.className = 'sidebar-toggle-btn';
    toggleBtn.id = 'sidebar-toggle-btn';
    toggleBtn.setAttribute('aria-controls', sidebar.id);
    toggleBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">menu_open</span><span>Chapters</span>';

    let controlBar = docsContent.querySelector('.chapter-control-bar');
    if (!controlBar) {
        controlBar = document.createElement('div');
        controlBar.className = 'chapter-control-bar';
        docsContent.insertBefore(controlBar, docsContent.firstChild);
    }
    controlBar.appendChild(toggleBtn);

    // Move inline breadcrumb neatly onto the right side of the sticky control bar if present
    const breadcrumb = docsContent.querySelector('.breadcrumb-trail, .breadcrumb');
    if (breadcrumb && !controlBar.contains(breadcrumb)) {
        controlBar.appendChild(breadcrumb);
    }

    const mqMobile = window.matchMedia('(max-width: 1024px)');

    function updateButtonState(isOpen) {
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

    function syncInitialState() {
        if (mqMobile.matches) {
            docsLayout.classList.remove('sidebar-collapsed');
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            document.body.classList.remove('sidebar-open');
            updateButtonState(false);
        } else {
            const collapsed = localStorage.getItem('learnnepal_sidebar_collapsed') === 'true';
            docsLayout.classList.toggle('sidebar-collapsed', collapsed);
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            document.body.classList.remove('sidebar-open');
            updateButtonState(!collapsed);
        }
    }

    function openSidebar() {
        if (mqMobile.matches) {
            sidebar.classList.add('active');
            overlay.classList.add('active');
            document.body.classList.add('sidebar-open');
            updateButtonState(true);
            const activeItem = sidebar.querySelector('.sidebar-link.active');
            if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });
        } else {
            docsLayout.classList.remove('sidebar-collapsed');
            try { localStorage.setItem('learnnepal_sidebar_collapsed', 'false'); } catch (e) { /* ignore */ }
            updateButtonState(true);
        }
    }

    function closeSidebar() {
        if (mqMobile.matches) {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            document.body.classList.remove('sidebar-open');
            updateButtonState(false);
        } else {
            docsLayout.classList.add('sidebar-collapsed');
            try { localStorage.setItem('learnnepal_sidebar_collapsed', 'true'); } catch (e) { /* ignore */ }
            updateButtonState(false);
        }
    }

    function toggleSidebar() {
        if (mqMobile.matches) {
            sidebar.classList.contains('active') ? closeSidebar() : openSidebar();
        } else {
            docsLayout.classList.contains('sidebar-collapsed') ? openSidebar() : closeSidebar();
        }
    }

    syncInitialState();
    mqMobile.addEventListener('change', syncInitialState);

    toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSidebar();
    });

    closeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeSidebar();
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

    railCollapseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeSidebar();
    });
    railExpandBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openSidebar();
    });

    overlay.addEventListener('click', closeSidebar);

    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (mqMobile.matches && link.getAttribute('href') !== '#' && !link.classList.contains('sidebar-group-title')) {
                closeSidebar();
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mqMobile.matches && sidebar.classList.contains('active')) {
            closeSidebar();
            toggleBtn.focus();
        }
    });
}

/* ── Subject Hubs: Accordions + Local Progress Tracker ─────── */
function initSubjectHub() {
    const units = document.querySelectorAll('.curriculum-unit');
    if (!units.length) return;

    // 1. Cleanly bind accordions that don't already have toggleUnit()
    units.forEach(unit => {
        const header = unit.querySelector('.curriculum-unit-header');
        const body = unit.querySelector('.curriculum-unit-body');
        if (!header || !body) return;

        const inlineOnclick = header.getAttribute('onclick') || '';
        if (inlineOnclick.includes('toggleUnit')) {
            // Keep custom toggleUnit(), just sync initial state
            if (body.classList.contains('open')) unit.classList.add('open');
            return;
        }

        header.removeAttribute('onclick');
        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');

        function syncAria() {
            header.setAttribute('aria-expanded', unit.classList.contains('open') ? 'true' : 'false');
        }
        if (body.classList.contains('open')) unit.classList.add('open');
        syncAria();

        function toggle() {
            const nextOpen = !unit.classList.contains('open');
            unit.classList.toggle('open', nextOpen);
            body.classList.toggle('open', nextOpen);
            syncAria();
        }

        header.addEventListener('click', toggle);
        header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle();
            }
        });
    });

    // 2. Smart Expand / Collapse All button
    const expandBtn = document.querySelector('.expand-all-btn:not(#toggleAllBtn)');
    if (expandBtn) {
        expandBtn.removeAttribute('onclick');
        let expanded = false;
        expandBtn.addEventListener('click', () => {
            expanded = !expanded;
            units.forEach(u => {
                u.classList.toggle('open', expanded);
                const b = u.querySelector('.curriculum-unit-body');
                if (b) b.classList.toggle('open', expanded);
            });
            expandBtn.innerHTML = expanded
                ? 'Collapse All <span class="material-symbols-outlined">expand_less</span>'
                : 'Expand All <span class="material-symbols-outlined">expand_more</span>';
        });
    }

    // 3. Interactive Study Progress Tracker (persisted per page in localStorage)
    const items = Array.from(document.querySelectorAll('.exercise-item'));
    const progressCard = document.querySelector('.progress-card') ||
        Array.from(document.querySelectorAll('.overview-card')).find(el => /Your Progress/i.test(el.textContent));

    if (!items.length || !progressCard) return;

    const storageKey = 'ln_progress_' + window.location.pathname.replace(/[^a-zA-Z0-9_-]/g, '_');
    let completedSet = new Set();
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        if (Array.isArray(saved)) completedSet = new Set(saved);
    } catch (e) { /* ignore */ }

    function saveProgress() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(Array.from(completedSet)));
        } catch (e) { /* ignore */ }
    }

    function updateProgressUI() {
        const pct = items.length ? Math.round((completedSet.size / items.length) * 100) : 0;
        // Locate percent value and fill bar inside progressCard
        const valEl = progressCard.querySelector('.value') ||
            Array.from(progressCard.querySelectorAll('span')).find(s => /%$/.test(s.textContent.trim()));
        const fillEl = progressCard.querySelector('.progress-bar-fill') ||
            progressCard.querySelector('div[style*="width:"][style*="%"]');
        const descEl = progressCard.querySelector('p');
        const startBtn = progressCard.querySelector('.btn-start, .btn-primary');

        if (valEl) valEl.textContent = pct + '%';
        if (fillEl) fillEl.style.width = pct + '%';
        if (descEl) {
            if (completedSet.size === 0) {
                descEl.textContent = 'Check off lessons as you finish them to track your syllabus mastery.';
            } else if (pct === 100) {
                descEl.textContent = 'Congratulations! You have completed all ' + items.length + ' lessons in this syllabus.';
            } else {
                descEl.textContent = completedSet.size + ' of ' + items.length + ' lessons completed. Keep going!';
            }
        }
        if (startBtn) {
            startBtn.textContent = completedSet.size > 0 && pct < 100 ? 'Continue Studying →' : (pct === 100 ? 'Review Syllabus ↺' : 'Start Learning →');
        }
    }

    items.forEach((item, idx) => {
        const id = 'item-' + idx;
        const actions = item.querySelector('.exercise-item-actions') || item.lastElementChild;
        if (!actions) return;

        // Upgrade dead "#" links to clear status indicator + mark complete button
        const deadLink = actions.querySelector('a[href="#"]');
        if (deadLink) {
            const pill = document.createElement('span');
            pill.className = 'status-pill-soon';
            pill.innerHTML = '<span class="material-symbols-outlined" style="font-size:14px;">schedule</span> Syllabus Topic';
            deadLink.replaceWith(pill);
        }

        // Add interactive completion checkmark button
        if (!actions.querySelector('.lesson-done-toggle')) {
            const checkBtn = document.createElement('button');
            checkBtn.type = 'button';
            checkBtn.className = 'lesson-done-toggle' + (completedSet.has(id) ? ' done' : '');
            checkBtn.setAttribute('aria-label', 'Mark lesson complete');
            checkBtn.setAttribute('title', 'Mark as completed');
            checkBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:18px;">' + (completedSet.has(id) ? 'check' : 'check_box_outline_blank') + '</span>';

            if (completedSet.has(id)) item.classList.add('is-completed');

            checkBtn.addEventListener('click', () => {
                const isDone = completedSet.has(id);
                if (isDone) {
                    completedSet.delete(id);
                    item.classList.remove('is-completed');
                    checkBtn.classList.remove('done');
                    checkBtn.querySelector('.material-symbols-outlined').textContent = 'check_box_outline_blank';
                } else {
                    completedSet.add(id);
                    item.classList.add('is-completed');
                    checkBtn.classList.add('done');
                    checkBtn.querySelector('.material-symbols-outlined').textContent = 'check';
                }
                saveProgress();
                updateProgressUI();
            });

            actions.appendChild(checkBtn);
        }
    });

    const startBtn = progressCard.querySelector('.btn-start, .btn-primary');
    if (startBtn) {
        startBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Find first incomplete real link or first unit
            const firstRealLink = document.querySelector('.exercise-item:not(.is-completed) a[href]:not([href="#"])') ||
                document.querySelector('.exercise-item a[href]:not([href="#"])');
            if (firstRealLink) {
                window.location.href = firstRealLink.getAttribute('href');
                return;
            }
            // Otherwise open first unit and scroll to it cleanly
            const firstUnit = units[0];
            if (firstUnit) {
                firstUnit.classList.add('open');
                const body = firstUnit.querySelector('.curriculum-unit-body');
                if (body) body.classList.add('open');
                firstUnit.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    }

    updateProgressUI();
}

/* ── Chapter Reader Tools (Universal Text-Size Controls + Reading Time) ─ */
function initReaderTools() {
    const docsContent = document.querySelector('.docs-content');
    if (!docsContent || document.querySelector('.ln-reader-toolbar') || document.querySelector('.econ-toolbar')) return;

    const readingRoot = docsContent.querySelector('.content-block') || docsContent.querySelector('.animate-fade-up') || docsContent.firstElementChild || docsContent;
    const words = (docsContent.innerText || '').trim().split(/\s+/).filter(Boolean).length;
    if (words < 40) return;
    const mins = Math.max(1, Math.round(words / 180));

    const toolbar = document.createElement('div');
    toolbar.className = 'ln-reader-toolbar';
    toolbar.innerHTML = `
        <div class="ln-reader-tools-left">
            <span class="ln-read-time">
                <span class="material-symbols-outlined" aria-hidden="true">schedule</span>
                <span>${mins} min read</span>
            </span>
        </div>
        <div class="ln-reader-tools-right" role="group" aria-label="Text size controls">
            <button type="button" class="ln-tool-btn" data-action="font-dec" aria-label="Decrease text size" title="Decrease text size">A-</button>
            <button type="button" class="ln-tool-btn ln-font-readout" data-action="font-reset" aria-label="Reset text size to 100%" title="Reset text size">100%</button>
            <button type="button" class="ln-tool-btn" data-action="font-inc" aria-label="Increase text size" title="Increase text size">A+</button>
        </div>
    `;

    const meta = docsContent.querySelector('.chapter-meta') || docsContent.querySelector('.paper-meta-card');
    if (meta && meta.parentNode) {
        meta.parentNode.insertBefore(toolbar, meta.nextSibling);
    } else {
        const controlBar = docsContent.querySelector('.chapter-control-bar');
        if (controlBar && controlBar.parentNode) {
            controlBar.parentNode.insertBefore(toolbar, controlBar.nextSibling);
        } else {
            docsContent.insertBefore(toolbar, docsContent.firstChild);
        }
    }

    const TEXT_SEL = 'h2,h3,h4,h5,h6,p,li,td,th,dt,dd,blockquote,pre,.qa-question,.qa-answer,.text-lead,.note-box,.callout-box,.activity-item,.potential-item p,.potential-item-title,.answer-key>div>div';
    const readout = toolbar.querySelector('.ln-font-readout');
    const decBtn = toolbar.querySelector('[data-action="font-dec"]');
    const incBtn = toolbar.querySelector('[data-action="font-inc"]');
    let scale = 1.0;

    function getScalableTargets() {
        const blocks = docsContent.querySelectorAll('.content-block');
        const scope = blocks.length ? Array.from(blocks) : [readingRoot, docsContent];
        const set = new Set();
        scope.forEach(root => {
            if (!root) return;
            root.querySelectorAll(TEXT_SEL).forEach(el => {
                if (el.closest('.ln-reader-toolbar, .chapter-control-bar, .breadcrumb, .breadcrumb-trail, .chapter-nav, .chapter-nav-bottom, .paper-actions, .section-jump-bar')) return;
                if (el.classList.contains('material-symbols-outlined')) return;
                set.add(el);
            });
        });
        return Array.from(set);
    }

    function applyScale(nextScale) {
        scale = Math.min(1.32, Math.max(0.84, +nextScale.toFixed(2)));
        const targets = getScalableTargets();
        targets.forEach(el => {
            if (el.dataset.lnOrigFs === undefined) {
                el.dataset.lnOrigFs = el.style.getPropertyValue('font-size') || '';
                el.dataset.lnOrigFsPrio = el.style.getPropertyPriority('font-size') || '';
            }
            if (!el.dataset.lnBaseFs) {
                el.dataset.lnBaseFs = parseFloat(window.getComputedStyle(el).fontSize) || 16;
            }
            if (Math.abs(scale - 1.0) < 0.01) {
                if (el.dataset.lnOrigFs) {
                    el.style.setProperty('font-size', el.dataset.lnOrigFs, el.dataset.lnOrigFsPrio);
                } else {
                    el.style.removeProperty('font-size');
                }
            } else {
                const base = parseFloat(el.dataset.lnBaseFs);
                el.style.setProperty('font-size', (base * scale).toFixed(2) + 'px', 'important');
            }
        });
        if (readout) readout.textContent = Math.round(scale * 100) + '%';
        if (decBtn) decBtn.disabled = (scale <= 0.85);
        if (incBtn) incBtn.disabled = (scale >= 1.31);
        try {
            localStorage.setItem('ln_reader_scale', scale);
        } catch (err) { /* ignore */ }
    }

    try {
        const saved = parseFloat(localStorage.getItem('ln_reader_scale'));
        if (saved >= 0.84 && saved <= 1.32) applyScale(saved);
    } catch (e) { /* ignore */ }

    toolbar.addEventListener('click', (e) => {
        const btn = e.target.closest('.ln-tool-btn');
        if (!btn) return;
        const action = btn.dataset.action;
        if (action === 'font-dec') {
            applyScale(scale - 0.08);
        } else if (action === 'font-inc') {
            applyScale(scale + 0.08);
        } else if (action === 'font-reset') {
            applyScale(1.0);
        }
    });
}

function initPageTransitions() {
    const old = document.querySelector('.svg-transition-overlay');
    if (old) old.remove();
}
