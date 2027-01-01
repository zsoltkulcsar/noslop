(() => {
  // Sticky header border on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const syncScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }

  // AngelList-style Expandable Mega-Menu (supports click toggle, hover switch, Esc & outside click)
  const triggers = Array.from(document.querySelectorAll('.pill-trigger[data-mega]'));
  const panels = Array.from(document.querySelectorAll('.mega-panel[data-mega-panel]'));
  const backdrop = document.getElementById('megaBackdrop');
  let activeKey = null;

  function closeAllMega(returnFocus = false) {
    const prevTrigger = triggers.find((t) => t.dataset.mega === activeKey);
    activeKey = null;
    triggers.forEach((t) => t.setAttribute('aria-expanded', 'false'));
    panels.forEach((p) => {
      p.classList.remove('is-open');
      p.setAttribute('aria-hidden', 'true');
      p.hidden = true;
    });
    if (backdrop) backdrop.classList.remove('is-open');
    if (returnFocus && prevTrigger) prevTrigger.focus();
  }

  function openMega(key) {
    activeKey = key;
    triggers.forEach((t) => t.setAttribute('aria-expanded', String(t.dataset.mega === key)));
    panels.forEach((p) => {
      const match = p.dataset.megaPanel === key;
      p.hidden = !match;
      p.setAttribute('aria-hidden', String(!match));
      if (match) {
        void p.offsetWidth;
        p.classList.add('is-open');
      } else {
        p.classList.remove('is-open');
      }
    });
    if (backdrop) backdrop.classList.add('is-open');
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.mega;
      if (activeKey === key) closeAllMega(false);
      else openMega(key);
    });
    btn.addEventListener('mouseenter', () => {
      if (activeKey && activeKey !== btn.dataset.mega) openMega(btn.dataset.mega);
    });
  });

  if (backdrop) backdrop.addEventListener('click', () => closeAllMega(false));
  document.addEventListener('click', (e) => {
    if (activeKey && !e.target.closest('.site-header')) closeAllMega(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeKey) closeAllMega(true);
  });

  // Mobile expandable drawer
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (toggle && drawer) {
    const syncDrawerFocus = (open) => {
      drawer.querySelectorAll('a, button').forEach((el) => {
        if (open) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
    };
    syncDrawerFocus(false);
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      syncDrawerFocus(open);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
        syncDrawerFocus(false);
        toggle.focus();
      }
    });
  }

  // Shared Inner-Page Cinematic Scroll Header + Parallax + GPU Reveal Choreography
  if (document.body.classList.contains('inner-cinematic')) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const innerHero = document.querySelector('.inner-hero-cinematic');
    const innerHeroBg = document.querySelector('.inner-hero-bg');
    const innerHeroContent = document.querySelector('.inner-hero-content');

    document.querySelectorAll('.sheet-band > .container, .sheet-card-white, .sheet-card-dark, .guide-article').forEach((el) => {
      if (!el.hasAttribute('data-anim')) el.setAttribute('data-anim', 'rise');
    });

    let rafPending = false;
    function syncInnerHeroScroll() {
      rafPending = false;
      const y = window.scrollY;
      const heroH = innerHero ? innerHero.offsetHeight : 520;
      if (header) header.classList.toggle('is-solid', y > heroH * 0.42);
      if (prefersReduced || !innerHero) return;
      const progress = Math.max(0, Math.min(1, y / Math.max(1, heroH)));
      if (innerHeroBg) {
        const scale = 1 + progress * 0.07;
        const shiftY = progress * 38;
        innerHeroBg.style.transform = 'translate3d(0, ' + shiftY.toFixed(1) + 'px, 0) scale(' + scale.toFixed(4) + ')';
        innerHeroBg.style.opacity = String(Math.max(0.35, 1 - progress * 0.62).toFixed(3));
      }
      if (innerHeroContent) {
        const textShift = progress * -36;
        innerHeroContent.style.transform = 'translate3d(0, ' + textShift.toFixed(1) + 'px, 0)';
        innerHeroContent.style.opacity = String(Math.max(0.2, 1 - progress * 1.1).toFixed(3));
      }
    }
    window.addEventListener('scroll', () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(syncInnerHeroScroll);
      }
    }, { passive: true });
    syncInnerHeroScroll();

    if (!prefersReduced) {
      document.documentElement.classList.add('js-scroll-motion');
      const targets = Array.from(document.querySelectorAll('[data-anim]'));
      const revealVisible = () => {
        const threshold = window.innerHeight * 0.94;
        targets.forEach((el) => {
          if (el.classList.contains('is-in-view')) return;
          if (el.getBoundingClientRect().top <= threshold) el.classList.add('is-in-view');
        });
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in-view');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.05, rootMargin: '0px 0px -30px 0px' });
        targets.forEach((el) => io.observe(el));
      }
      window.addEventListener('scroll', revealVisible, { passive: true });
      revealVisible();
    }
  }
})();
