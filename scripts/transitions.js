/**
 * LearnNepal — transitions.js
 * Lenis smooth scroll · Scroll reveals · Back-to-top · Header scroll state
 */

(function bootstrapLibs() {
  const libs = [
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
    'https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/bundled/lenis.min.js',
  ];

  function loadNext(i) {
    if (i >= libs.length) { init(); return; }
    const s = document.createElement('script');
    s.src = libs[i];
    s.onload = () => loadNext(i + 1);
    s.onerror = () => loadNext(i + 1);
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => loadNext(0));
  } else {
    loadNext(0);
  }
})();

function init() {
  if (window.__transitionsInited) return;
  window.__transitionsInited = true;

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initHeaderScroll();
  initBackToTop();

  if (!reducedMotion && typeof gsap !== 'undefined') {
    initSmoothScroll();
    initScrollReveal();
  }
}

function initHeaderScroll() {
  const header = document.querySelector('.header');
  if (!header) return;

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', window.scrollY > 24);
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initBackToTop() {
  let btn = document.querySelector('.back-to-top');
  if (!btn) {
    btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.innerHTML = '&#8593;';
    document.body.appendChild(btn);
  }

  function checkVisibility() {
    btn.classList.toggle('visible', window.scrollY > 320);
  }

  window.addEventListener('scroll', checkVisibility, { passive: true });
  checkVisibility();

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (window.__lenis) {
      window.__lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

function initSmoothScroll() {
  if (typeof Lenis === 'undefined') return;
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
}

function initScrollReveal() {
  if (typeof gsap === 'undefined') return;

  gsap.utils.toArray('.card:not(.stagger-grid *), .academic-item, .editorial-pillar').forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0.92, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        delay: Math.min((i % 3) * 0.04, 0.12),
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 94%',
          once: true,
        },
      }
    );
  });
}
