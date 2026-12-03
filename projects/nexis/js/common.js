(() => {
    document.body.classList.remove('no-js');

    // Always start at top on full page navigation
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Header scrolled state
    const header = document.getElementById('header');
    if (header) {
        const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // Mobile menu
    const openBtn = document.getElementById('navToggle');
    const closeBtn = document.getElementById('closeMenuBtn');
    const menu = document.getElementById('mobileMenu');
    if (openBtn && menu) {
        const open = () => {
            menu.classList.add('open');
            menu.setAttribute('aria-hidden', 'false');
            openBtn.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
        };
        const close = () => {
            menu.classList.remove('open');
            menu.setAttribute('aria-hidden', 'true');
            openBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        };
        openBtn.addEventListener('click', open);
        if (closeBtn) closeBtn.addEventListener('click', close);
        menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('open')) close();
        });
    }

    // Simple reveal on scroll
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('active');
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(el => io.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('active'));
    }

    // FAQ accordion
    const faqItems = Array.from(document.querySelectorAll('.faq__item'));
    const faqQuestions = faqItems.map(item => item.querySelector('.faq__question')).filter(Boolean);
    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq__item');
            const wasOpen = item.classList.contains('is-open');
            faqItems.forEach(i => i.classList.remove('is-open'));
            if (!wasOpen) item.classList.add('is-open');
        });
    });

    // Year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Help page tabs (left sidebar)
    const helpRoot = document.querySelector('.help-layout');
    if (helpRoot) {
        const buttons = [...helpRoot.querySelectorAll('.help-toc-item[data-panel]')];
        const panels = [...helpRoot.querySelectorAll('.help-panel[data-panel]')];
        const activate = (id, pushHash) => {
            buttons.forEach(b => {
                const on = b.getAttribute('data-panel') === id;
                b.classList.toggle('active', on);
                b.setAttribute('aria-selected', on ? 'true' : 'false');
            });
            panels.forEach(p => {
                p.classList.toggle('active', p.getAttribute('data-panel') === id);
            });
            if (pushHash && history.replaceState) {
                history.replaceState(null, '', '#' + id);
            }
        };
        buttons.forEach(b => {
            b.addEventListener('click', () => activate(b.getAttribute('data-panel'), true));
        });
        const fromHash = (location.hash || '').replace(/^#/, '');
        const exists = panels.some(p => p.getAttribute('data-panel') === fromHash);
        activate(exists ? fromHash : (buttons[0] && buttons[0].getAttribute('data-panel')), false);
    }
})();
