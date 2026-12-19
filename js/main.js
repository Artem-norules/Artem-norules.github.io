(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  /* =====================================================
     1. PRELOADER
     ===================================================== */
  const preloader = $('#preloader');
  const preloaderNum = $('#preloaderNum');
  let preloadValue = 0;

  const preloadInterval = setInterval(() => {
    preloadValue += Math.ceil((100 - preloadValue) * 0.14);
    if (preloadValue >= 100) {
      preloadValue = 100;
      clearInterval(preloadInterval);
      preloader.classList.add('done');
      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.classList.add('loaded');
      }, 350);
      setTimeout(() => preloader.remove(), 1400);
    }
    preloaderNum.textContent = String(preloadValue).padStart(3, '0');
  }, 32);

  /* =====================================================
     2. SCROLL PROGRESS + HEADER
     ===================================================== */
  const progress = $('#progress');
  const header = $('#header');
  let lastScroll = 0;

  const onScroll = () => {
    const top = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (top / max * 100) + '%';

    if (top > lastScroll && top > 200) header.classList.add('hidden');
    else header.classList.remove('hidden');
    lastScroll = top;
  };

  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      requestAnimationFrame(() => {
        onScroll();
        scrollTick = false;
      });
      scrollTick = true;
    }
  }, { passive: true });

  /* =====================================================
     3. MENU OVERLAY
     ===================================================== */
  const menuBtn = $('#menuBtn');
  const menu = $('#menu');

  const toggleMenu = (force) => {
    const isOpen = typeof force === 'boolean' ? force : !menu.classList.contains('open');
    menu.classList.toggle('open', isOpen);
    menuBtn.classList.toggle('open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  };

  menuBtn.addEventListener('click', () => toggleMenu());
  $$('.menu-link').forEach((l) => l.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) toggleMenu(false);
  });

  /* =====================================================
     4. SPLIT TEXT (HERO TITLE)
     ===================================================== */
  const heroTitle = $('#heroTitle');
  if (heroTitle) {
    const text = heroTitle.textContent.trim();
    heroTitle.textContent = '';
    [...text].forEach((ch, i) => {
      const wrap = document.createElement('span');
      wrap.className = 'char';
      wrap.style.setProperty('--i', i);
      const inner = document.createElement('span');
      inner.textContent = ch === ' ' ? '\u00A0' : ch;
      wrap.appendChild(inner);
      heroTitle.appendChild(wrap);
    });
  }

  /* =====================================================
     5. REVEAL OBSERVER
     ===================================================== */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  $$('.reveal').forEach((el) => revealObserver.observe(el));
  $$('[data-title]').forEach((el) => revealObserver.observe(el));
  const term = $('#terminal');
  if (term) revealObserver.observe(term);

  /* =====================================================
     6. CANVAS CONSTELLATION
     ===================================================== */
  const canvas = $('#constellation');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];
    const count = window.innerWidth < 768 ? 35 : 65;
    const linkDist = 140;
    const mouse = { x: -9999, y: -9999 };
    let rafId = null;
    let running = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = () => {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 1.4 + 0.4,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;

        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120;
          p.x += (dx / dist) * force * 1.8;
          p.y += (dy / dist) * force * 1.8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167, 139, 250, 0.9)';
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.35;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(124, 58, 237, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      if (running) rafId = requestAnimationFrame(draw);
    };

    const hero = $('#hero');
    const onMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    hero.addEventListener('mousemove', onMouse);
    hero.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

    resize();
    init();
    draw();

    window.addEventListener('resize', () => {
      resize();
      init();
    });

    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!running) {
            running = true;
            draw();
          }
        } else {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      });
    }, { threshold: 0 });
    heroObserver.observe(hero);
  }

  /* =====================================================
     7. MAGNETIC BUTTONS
     ===================================================== */
  if (!prefersReduced) {
    $$('.magnet').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* =====================================================
     8. TILT CARDS (PRICING)
     ===================================================== */
  if (!prefersReduced) {
    $$('.tilt').forEach((el) => {
      let raf = null;
      el.addEventListener('mousemove', (e) => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          const rotX = ((y - cy) / cy) * -4;
          const rotY = ((x - cx) / cx) * 4;
          el.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
          el.style.setProperty('--mx', x + 'px');
          el.style.setProperty('--my', y + 'px');
        });
      });
      el.addEventListener('mouseleave', () => {
        if (raf) cancelAnimationFrame(raf);
        // CSS transition handles the smooth return
        el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  /* =====================================================
     9. SVG DRAW (BENTO ICONS)
     ===================================================== */
  $$('.bento-icon svg').forEach((svg) => {
    $$('path, circle, line, polyline, polygon, rect', svg).forEach((el) => {
      if (typeof el.getTotalLength !== 'function') return;
      try {
        const len = el.getTotalLength();
        el.style.strokeDasharray = len;
        el.style.strokeDashoffset = len;
        el.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)';
      } catch (e) { /* ignore */ }
    });
  });

  const svgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        $$('path, circle, line, polyline, polygon, rect', entry.target).forEach((el, i) => {
          if (el.style.strokeDashoffset !== undefined && el.style.strokeDashoffset !== '') {
            setTimeout(() => { el.style.strokeDashoffset = '0'; }, i * 60);
          }
        });
        svgObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  $$('.bento-icon svg').forEach((svg) => svgObserver.observe(svg));

  /* =====================================================
     10. STICKY STACK (PROJECTS)
     ===================================================== */
  const stackItems = $$('.stack-item');
  if (stackItems.length && window.matchMedia('(min-width: 901px)').matches) {
    let stackTick = false;

    const updateStack = () => {
      stackItems.forEach((item, i) => {
        if (i === stackItems.length - 1) {
          const card = item.querySelector('.stack-card');
          if (card) {
            card.style.transform = '';
            card.style.opacity = '1';
          }
          return;
        }
        const next = stackItems[i + 1];
        const nextRect = next.getBoundingClientRect();
        // p: 0 when next enters viewport bottom, 1 when next is fully sticky at top
        const p = Math.max(0, Math.min(1, 1 - nextRect.top / window.innerHeight));
        const card = item.querySelector('.stack-card');
        if (card) {
          // Only a gentle scale — never fade. Coverage is pure z-index stacking.
          card.style.transform = `scale(${1 - p * 0.05})`;
          card.style.opacity = '1';
        }
      });
      stackTick = false;
    };

    window.addEventListener('scroll', () => {
      if (!stackTick) {
        requestAnimationFrame(updateStack);
        stackTick = true;
      }
    }, { passive: true });

    updateStack();
  }

  /* =====================================================
     11. SMOOTH SCROLL FOR ANCHORS
     ===================================================== */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

})();
