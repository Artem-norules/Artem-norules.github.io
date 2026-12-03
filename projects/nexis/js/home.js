(() => {
    // Screenshots: mark has-media
    document.querySelectorAll('[data-shot-img]').forEach(img => {
        const mark = () => {
            const box = img.closest('.shot-box');
            if (box) box.classList.add('has-media');
        };
        if (img.complete && img.naturalWidth > 0) mark();
        else {
            img.addEventListener('load', mark);
            img.addEventListener('error', () => { img.style.display = 'none'; });
        }
    });

    // Lazy video
    const vid = document.querySelector('[data-lazy-video]');
    if (vid) {
        const frame = document.getElementById('heroFrame');
        const activate = () => {
            vid.setAttribute('autoplay', '');
            vid.preload = 'metadata';
            const p = vid.play();
            if (p && p.catch) p.catch(() => {});
        };
        vid.addEventListener('loadeddata', () => frame && frame.classList.add('has-media'));
        vid.addEventListener('error', () => { vid.style.display = 'none'; });

        if ('IntersectionObserver' in window) {
            const vio = new IntersectionObserver((entries) => {
                entries.forEach(en => {
                    if (en.isIntersecting) {
                        activate();
                        vio.disconnect();
                    }
                });
            }, { threshold: 0.25 });
            vio.observe(vid);
        } else {
            activate();
        }
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && vid.readyState >= 2) {
                const p = vid.play();
                if (p && p.catch) p.catch(() => {});
            }
        });
    }

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    let lastFocused = null;
    const openLightbox = (src, alt) => {
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        lastFocused = document.activeElement;
        lightboxClose && lightboxClose.focus();
        document.body.style.overflow = 'hidden';
    };
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        document.body.style.overflow = '';
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    };
    document.querySelectorAll('.shot-box').forEach(box => {
        box.addEventListener('click', () => {
            if (!box.classList.contains('has-media')) return;
            const img = box.querySelector('img');
            if (img && img.complete && img.naturalWidth > 0) {
                openLightbox(box.dataset.shot, img.alt);
            }
        });
    });
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target === lightboxImg) closeLightbox();
        });
        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
        });
    }

    // Marquee
    const MARQUEE_ITEMS = [
        "Whisper & STT",
        "Barge-in",
        "Gemini · OpenAI · Ollama",
        "Сценарии",
        "Плагины",
        "Windows 10 / 11"
    ];
    const marqueeEl = document.getElementById('brandMarquee');
    const marqueeTrack = document.getElementById('brandMarqueeTrack');

    if (marqueeEl && marqueeTrack) {
        const groupHTML = `<div class="brand-marquee__group">${
            MARQUEE_ITEMS.map(item =>
                `<span class="brand-marquee__item"><span class="brand-marquee__sep"></span>${item}</span>`
            ).join('')
        }</div>`;
        marqueeTrack.innerHTML = groupHTML + groupHTML + groupHTML;

        let pos = 0, velocity = 0, isDown = false, startX = 0, startPos = 0, lastX = 0, lastT = 0;
        let autoSpeed = 0.6, hovering = false, halfWidth = 0;

        const measure = () => {
            const group = marqueeTrack.querySelector('.brand-marquee__group');
            halfWidth = group ? group.getBoundingClientRect().width : marqueeTrack.scrollWidth / 3;
        };
        const normalize = () => {
            if (!halfWidth) return;
            while (pos <= -halfWidth * 2) pos += halfWidth;
            while (pos > 0) pos -= halfWidth;
        };
        const render = () => {
            normalize();
            marqueeTrack.style.transform = `translate3d(${pos}px, 0, 0)`;
        };
        const tick = () => {
            if (!isDown) {
                if (Math.abs(velocity) > 0.02) {
                    pos += velocity;
                    velocity *= 0.94;
                } else {
                    velocity = 0;
                }
                if (!hovering && Math.abs(velocity) < 0.02) {
                    pos -= autoSpeed;
                }
            }
            render();
            requestAnimationFrame(tick);
        };

        const onDown = (clientX) => {
            isDown = true;
            marqueeEl.classList.add('dragging');
            startX = clientX;
            startPos = pos;
            lastX = clientX;
            lastT = performance.now();
            velocity = 0;
            measure();
        };
        const onMove = (clientX) => {
            if (!isDown) return;
            const now = performance.now();
            const dx = clientX - startX;
            pos = startPos + dx;
            const dt = Math.max(now - lastT, 1);
            velocity = (clientX - lastX) / dt * 16;
            lastX = clientX;
            lastT = now;
            render();
        };
        const onUp = () => {
            if (!isDown) return;
            isDown = false;
            marqueeEl.classList.remove('dragging');
            const maxV = 40;
            if (velocity > maxV) velocity = maxV;
            if (velocity < -maxV) velocity = -maxV;
        };

        marqueeEl.addEventListener('mousedown', (e) => { e.preventDefault(); onDown(e.clientX); });
        window.addEventListener('mousemove', (e) => { if (isDown) onMove(e.clientX); });
        window.addEventListener('mouseup', onUp);
        marqueeEl.addEventListener('mouseenter', () => { hovering = true; });
        marqueeEl.addEventListener('mouseleave', () => { hovering = false; if (!isDown) onUp(); });

        marqueeEl.addEventListener('touchstart', (e) => { onDown(e.touches[0].clientX); }, { passive: true });
        marqueeEl.addEventListener('touchmove', (e) => { onMove(e.touches[0].clientX); }, { passive: true });
        marqueeEl.addEventListener('touchend', onUp);

        window.addEventListener('resize', measure);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => { measure(); render(); });
        }
        setTimeout(() => { measure(); render(); }, 100);
        requestAnimationFrame(tick);
    }

    // GSAP animations
    const hasGsap = window.gsap && window.ScrollTrigger;
    if (!hasGsap) {
        document.body.classList.add('no-gsap');
        return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        document.body.classList.add('no-gsap');
        return;
    }

    // Reveal text
    const revealParagraph = document.getElementById('revealText');
    if (revealParagraph) {
        const KEYWORDS = new Set(["голосовой", "сценарии", "плагины", "windows."]);
        const wordsList = revealParagraph.textContent.trim().split(/\s+/);
        revealParagraph.innerHTML = wordsList.map(w => {
            const clean = w.toLowerCase().replace(/[.,;:!?]$/, '');
            const isKey = KEYWORDS.has(clean) || clean === 'nexis';
            return `<span class="reveal-word${isKey ? ' is-keyword' : ''}">${w}</span>`;
        }).join(' ');

        const wordEls = gsap.utils.toArray('#revealText .reveal-word');
        gsap.to(wordEls, {
            opacity: 1,
            y: 0,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
                trigger: '.reveal-section',
                start: 'top 80%',
                end: 'bottom 40%',
                scrub: true
            }
        });
    }

    // RAIL
    const RAIL_PHRASES = [
        "ГОЛОС В ПОТОКЕ",
        "СЦЕНАРИИ БЕЗ КОДА",
        "ПЛАГИНЫ И SDK",
        "КОНТРОЛЬ С ПК И ТЕЛЕФОНА"
    ];
    const railTrack = document.getElementById('railTrack');
    const railSection = document.getElementById('railSection');
    const railProgressBar = document.getElementById('railProgressBar');
    if (railTrack) {
        railTrack.innerHTML = RAIL_PHRASES.map(phrase => {
            const chars = Array.from(phrase).map(ch =>
                ch === ' ' ? `<span class="rail-char"> </span>` : `<span class="rail-char">${ch}</span>`
            ).join('');
            return `<div class="rail-phrase">${chars}</div>`;
        }).join('');

        gsap.matchMedia().add('(min-width: 921px)', () => {
            const pinDistance = () => Math.min(600, Math.max(railTrack.scrollWidth - window.innerWidth, 400));

            const railTween = gsap.to(railTrack, {
                x: () => -Math.max(railTrack.scrollWidth - window.innerWidth * 0.85, 0),
                ease: 'none',
                scrollTrigger: {
                    trigger: railSection,
                    start: 'top top',
                    end: () => `+=${pinDistance()}`,
                    scrub: true,
                    pin: true,
                    pinSpacing: true,
                    invalidateOnRefresh: true
                }
            });

            if (railProgressBar) {
                gsap.fromTo(railProgressBar,
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: railSection,
                            start: 'top top',
                            end: () => `+=${pinDistance()}`,
                            scrub: true
                        }
                    }
                );
            }

            const charTween = gsap.to('.rail-char', {
                opacity: 1,
                y: 0,
                stagger: 0.012,
                ease: 'none',
                scrollTrigger: {
                    trigger: railSection,
                    start: 'top top',
                    end: () => `+=${pinDistance()}`,
                    scrub: true
                }
            });

            return () => {
                railTween.scrollTrigger && railTween.scrollTrigger.kill();
                railTween.kill();
                charTween.scrollTrigger && charTween.scrollTrigger.kill();
                charTween.kill();
            };
        });

        gsap.matchMedia().add('(max-width: 920px)', () => {
            gsap.set('.rail-char', { opacity: 1, y: 0 });
            return () => {};
        });
    }

    // Sticky aside for screenshots
    gsap.matchMedia().add('(min-width: 921px)', () => {
        const st = ScrollTrigger.create({
            trigger: '#screenshots',
            start: 'top top-=20',
            end: 'bottom bottom-=160',
            pin: '.sticky-showcase-aside',
            pinSpacing: false
        });
        return () => st.kill();
    });
})();
