/* ============================================================
   RISHABH MISHRA — Portfolio interactions
   ============================================================ */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* -----------------------------------------------------------
     0. Current year
  ----------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* -----------------------------------------------------------
     1. Boot overlay
  ----------------------------------------------------------- */
  const boot = $('#boot');
  const bootBar = $('#bootBar');
  const bootPct = $('#bootPct');

  function finishBoot() {
    if (!boot) return;
    boot.classList.add('is-done');
    document.body.style.overflow = '';
    window.setTimeout(() => boot && boot.remove(), 600);
  }

  if (boot && !prefersReduced) {
    document.body.style.overflow = 'hidden';
    let p = 0;
    const tick = () => {
      p += Math.max(3, (100 - p) * 0.18);
      if (p >= 100) p = 100;
      if (bootBar) bootBar.style.width = p + '%';
      if (bootPct) bootPct.textContent = String(Math.round(p)).padStart(2, '0') + '%';
      if (p < 100) {
        window.setTimeout(tick, 70);
      } else {
        window.setTimeout(finishBoot, 260);
      }
    };
    window.setTimeout(tick, 120);
  } else {
    finishBoot();
  }

  /* -----------------------------------------------------------
     2. Nav: sticky style + mobile menu + active link
  ----------------------------------------------------------- */
  const nav = $('#nav');
  const onScrollNav = () => {
    if (!nav) return;
    nav.classList.toggle('is-stuck', window.scrollY > 24);
    const toTop = $('#toTop');
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  // Mobile menu
  const toggle = $('#navToggle');
  const menu = $('#mobileMenu');
  const setMenu = (open) => {
    if (!menu || !toggle) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (toggle) toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  if (menu) $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Back to top
  const toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' }));

  // Active link via scroll spy
  const navLinks = $$('.nav__links a');
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) =>
              a.classList.toggle('is-active', a.getAttribute('href') === '#' + id)
            );
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* -----------------------------------------------------------
     3. Reveal on scroll
  ----------------------------------------------------------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const ro = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transitionDelay = Math.min(i * 60, 180) + 'ms';
            el.classList.add('is-in');
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    reveals.forEach((el) => ro.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* -----------------------------------------------------------
     4. Animated count-up for readout stats
  ----------------------------------------------------------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    if (prefersReduced) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const dur = 1400;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = (target * eased).toFixed(decimals) + (t === 1 ? suffix : '');
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const counters = $$('.readout__num');
  if ('IntersectionObserver' in window && counters.length) {
    const co = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => co.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* -----------------------------------------------------------
     5. Copy-to-clipboard buttons
  ----------------------------------------------------------- */
  $$('.copy').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const text = btn.dataset.copy || '';
      const done = () => {
        const original = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        window.setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
      function fallbackCopy() {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (_) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* -----------------------------------------------------------
     6. Contact form -> mailto
  ----------------------------------------------------------- */
  const form = $('#contactForm');
  const hint = $('#formHint');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const name = encodeURIComponent($('#cf-name').value.trim());
      const email = encodeURIComponent($('#cf-email').value.trim());
      const message = encodeURIComponent($('#cf-msg').value.trim());
      const subject = `Portfolio enquiry from ${decodeURIComponent(name)}`;
      const body = `${decodeURIComponent(message)}%0D%0A%0D%0A— ${decodeURIComponent(name)} (${decodeURIComponent(email)})`;
      window.location.href = `mailto:rishabhmi309@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
      if (hint) {
        hint.textContent = 'Opening your email client…';
        hint.classList.add('is-ok');
      }
    });
  }

  /* -----------------------------------------------------------
     7. Hero oscilloscope canvas
     A live composite waveform — "Signals & Systems" signature.
  ----------------------------------------------------------- */
  const canvas = $('#scope');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointer = { x: 0.35, active: false };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const hero = $('#hero');
    if (hero) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        pointer.x = (e.clientX - rect.left) / rect.width;
        pointer.active = true;
      });
      hero.addEventListener('pointerleave', () => { pointer.active = false; });
    }

    // Colours pulled from the design tokens
    const COPPER = 'rgba(217, 138, 75, ';
    const SIGNAL = 'rgba(55, 224, 201, ';

    function drawWave(t, amp, freq, phase, colorBase, lineW, glow) {
      ctx.beginPath();
      const baseY = H * 0.62;
      const steps = Math.max(60, Math.floor(W / 6));
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * W;
        const nx = i / steps;
        // Composite of two sines + a pointer-driven bump = oscilloscope feel
        const bump = pointer.active
          ? Math.exp(-Math.pow((nx - pointer.x) * 6, 2)) * 26
          : 0;
        const y =
          baseY +
          Math.sin(nx * freq + t + phase) * amp +
          Math.sin(nx * freq * 2.3 + t * 1.4 + phase) * (amp * 0.35) -
          bump;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = colorBase + '0.9)';
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (glow) {
        ctx.shadowColor = colorBase + '0.6)';
        ctx.shadowBlur = 14;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    let raf = null;
    let startT = null;

    function frame(ts) {
      if (!startT) startT = ts;
      const t = (ts - startT) / 1000;
      ctx.clearRect(0, 0, W, H);

      // Faint baseline (the "zero" line of the scope)
      ctx.beginPath();
      ctx.moveTo(0, H * 0.62);
      ctx.lineTo(W, H * 0.62);
      ctx.strokeStyle = 'rgba(30, 40, 51, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Copper background wave (slower, larger)
      drawWave(t * 0.5, 22, 5.5, 0, COPPER, 1.4, false);
      // Signal foreground wave (the bright trace)
      drawWave(t * 0.9, 30, 7.5, 1.2, SIGNAL, 2, true);

      raf = requestAnimationFrame(frame);
    }

    function drawStatic() {
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      ctx.moveTo(0, H * 0.62); ctx.lineTo(W, H * 0.62);
      ctx.strokeStyle = 'rgba(30,40,51,0.6)'; ctx.lineWidth = 1; ctx.stroke();
      drawWave(0.6, 22, 5.5, 0, COPPER, 1.4, false);
      drawWave(1.2, 30, 7.5, 1.2, SIGNAL, 2, true);
    }

    if (prefersReduced) {
      drawStatic();
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!raf) raf = requestAnimationFrame(frame);
          } else if (raf) {
            cancelAnimationFrame(raf); raf = null;
          }
        });
      }, { threshold: 0.01 });
      io.observe(canvas);
    }
  }
})();
