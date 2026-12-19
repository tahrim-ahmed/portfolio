"use strict";
// Portfolio interactivity: navigation, theme, and the motion layer
// (GSAP + ScrollTrigger + Lenis smooth scroll, loaded from CDN in index.html).
// If those libraries fail to load or the visitor prefers reduced motion,
// a lightweight IntersectionObserver reveal is used instead.
const HEADER_OFFSET = 76;
/* eslint-disable @typescript-eslint/no-explicit-any */
const win = window;
const gsap = win.gsap;
const ScrollTrigger = win.ScrollTrigger;
const LenisCtor = win.Lenis;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
// Phones/tablets: keep native (momentum) scrolling and lighter scroll effects.
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
const DESKTOP_MQ = '(min-width: 761px)';
const MOBILE_MQ = '(max-width: 760px)';
const motionEnabled = !prefersReducedMotion && !!gsap && !!ScrollTrigger;
let lenis = null;
/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
function scrollToTarget(id) {
    const el = id === 'top' ? null : document.getElementById(id);
    if (id !== 'top' && !el)
        return;
    if (lenis) {
        lenis.scrollTo(el !== null && el !== void 0 ? el : 0, { offset: el ? -HEADER_OFFSET : 0, duration: 1.4 });
        return;
    }
    const top = el ? el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET : 0;
    window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}
function initMobileNav() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (!toggle || !links)
        return;
    const close = () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
    };
    toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        if (isOpen && motionEnabled) {
            gsap.fromTo(links.querySelectorAll('.nav-link'), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out', clearProps: 'all' });
        }
    });
    links.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
    document.addEventListener('click', (e) => {
        const t = e.target;
        if (links.classList.contains('open') && !links.contains(t) && !toggle.contains(t))
            close();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape')
            close();
    });
}
function initSmoothScroll() {
    const anchors = document.querySelectorAll('a[href^="#"]');
    anchors.forEach((anchor) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#')
            return;
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            scrollToTarget(href.slice(1));
        });
    });
}
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn)
        return;
    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
}
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('main > section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    if (!sections.length || !navLinks.length)
        return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach((link) => {
                    link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--text)' : '';
                });
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => observer.observe(section));
}
function initYear() {
    const el = document.getElementById('year');
    if (el)
        el.textContent = String(new Date().getFullYear());
}
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
        localStorage.setItem('theme', theme);
    }
    catch (e) {
        // localStorage unavailable (private browsing, etc.) — theme just won't persist.
    }
}
function initThemeToggle() {
    const btn = document.getElementById('themeToggle');
    if (!btn)
        return;
    btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        applyTheme(current === 'light' ? 'dark' : 'light');
    });
}
/* ------------------------------------------------------------------ */
/* Fallback (no GSAP / reduced motion)                                 */
/* ------------------------------------------------------------------ */
function hidePreloader() {
    var _a;
    (_a = document.getElementById('preloader')) === null || _a === void 0 ? void 0 : _a.remove();
}
function initFallbackReveal() {
    hidePreloader();
    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                setTimeout(() => el.classList.add('is-visible'), (index % 4) * 60);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    targets.forEach((el) => observer.observe(el));
}
/* ------------------------------------------------------------------ */
/* Text splitting helpers                                              */
/* ------------------------------------------------------------------ */
/** Wraps every word of `el` in a masked span so it can slide up into view. */
function splitWords(el) {
    var _a;
    const inners = [];
    el.setAttribute('aria-label', ((_a = el.textContent) !== null && _a !== void 0 ? _a : '').replace(/\s+/g, ' ').trim());
    const build = (text, extraClass) => {
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
            if (!part)
                return;
            if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(' '));
                return;
            }
            const word = document.createElement('span');
            word.className = 'word';
            word.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span');
            inner.className = `word-inner${extraClass ? ' ' + extraClass : ''}`;
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
            inners.push(inner);
        });
        return frag;
    };
    Array.from(el.childNodes).forEach((node) => {
        var _a, _b;
        if (node.nodeType === Node.TEXT_NODE) {
            el.replaceChild(build((_a = node.textContent) !== null && _a !== void 0 ? _a : '', ''), node);
        }
        else if (node instanceof HTMLElement) {
            // Carry the element's classes (e.g. .text-gradient) onto each word, since
            // background-clip:text does not paint through transformed children.
            const cls = node.className;
            el.replaceChild(build((_b = node.textContent) !== null && _b !== void 0 ? _b : '', cls), node);
        }
    });
    return inners;
}
/** Wraps words in plain spans for scroll-scrubbed highlighting. */
function splitForHighlight(el) {
    var _a;
    const words = [];
    const text = (_a = el.textContent) !== null && _a !== void 0 ? _a : '';
    el.textContent = '';
    text
        .trim()
        .split(/\s+/)
        .forEach((w, i) => {
        if (i > 0)
            el.appendChild(document.createTextNode(' '));
        const span = document.createElement('span');
        span.className = 'hl-word';
        span.textContent = w;
        el.appendChild(span);
        words.push(span);
    });
    return words;
}
/* ------------------------------------------------------------------ */
/* Motion layer                                                        */
/* ------------------------------------------------------------------ */
function initLenis() {
    // Touch devices keep native momentum scrolling: smoother and more reliable on phones.
    if (!LenisCtor || isTouch)
        return;
    document.documentElement.style.scrollBehavior = 'auto';
    lenis = new LenisCtor({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
}
function initIntro(onDone) {
    const preloader = document.getElementById('preloader');
    const heroTitle = document.querySelector('.hero-title');
    const words = heroTitle ? splitWords(heroTitle) : [];
    document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.remove('reveal'));
    gsap.set(words, { yPercent: 110 });
    gsap.set(['.hero .eyebrow', '.hero-sub', '.hero-cta', '.hero-stats .stat', '.scroll-indicator'], { autoAlpha: 0, y: 30 });
    gsap.set('.hero-visual', { autoAlpha: 0, scale: 0.85 });
    gsap.set('.site-header .nav-inner', { yPercent: -100, autoAlpha: 0 });
    lenis === null || lenis === void 0 ? void 0 : lenis.stop();
    const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
            gsap.set(words, { clearProps: 'transform' });
            gsap.set('.site-header .nav-inner', { clearProps: 'all' });
            lenis === null || lenis === void 0 ? void 0 : lenis.start();
            onDone();
        },
    });
    if (preloader) {
        preloader.style.animation = 'none';
        tl.from('.preloader-char', { yPercent: 120, duration: 0.7, stagger: 0.08, ease: 'power4.out' })
            .to('#preloaderFill', { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, '<0.1')
            .to('.preloader-inner', { autoAlpha: 0, y: -30, duration: 0.4, ease: 'power2.in' }, '+=0.1')
            .to(preloader, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.1')
            .add(() => preloader.remove());
    }
    tl.to('.site-header .nav-inner', { yPercent: 0, autoAlpha: 1, duration: 0.8 }, preloader ? '-=0.45' : 0)
        .to('.hero .eyebrow', { autoAlpha: 1, y: 0, duration: 0.7 }, '<')
        .to(words, { yPercent: 0, duration: 1, stagger: 0.05, ease: 'power4.out' }, '<0.1')
        .to('.hero-visual', { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'expo.out' }, '<0.2')
        .to('.hero-sub', { autoAlpha: 1, y: 0, duration: 0.8 }, '<0.3')
        .to('.hero-cta', { autoAlpha: 1, y: 0, duration: 0.8 }, '<0.15')
        .to('.hero-stats .stat', { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, '<0.15')
        .add(() => countUpStats(), '<')
        .to('.scroll-indicator', { autoAlpha: 1, y: 0, duration: 0.6 }, '<0.3');
}
function countUpStats() {
    document.querySelectorAll('.stat-num').forEach((el) => {
        var _a, _b;
        const original = (_a = el.textContent) !== null && _a !== void 0 ? _a : '';
        const numbers = ((_b = original.match(/\d+/g)) !== null && _b !== void 0 ? _b : []).map(Number);
        if (!numbers.length)
            return;
        const state = { p: 0 };
        gsap.to(state, {
            p: 1,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: () => {
                let i = 0;
                el.textContent = original.replace(/\d+/g, () => String(Math.round(numbers[i++] * state.p)));
            },
            onComplete: () => {
                el.textContent = original;
            },
        });
    });
}
function initScrollProgress() {
    gsap.to('#scrollProgress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
}
function initHeaderAutoHide() {
    const header = document.querySelector('.site-header');
    const links = document.getElementById('navLinks');
    if (!header)
        return;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            const menuOpen = links === null || links === void 0 ? void 0 : links.classList.contains('open');
            const hide = self.direction === 1 && self.scroll() > 400 && !menuOpen;
            header.classList.toggle('is-hidden', hide);
        },
    });
}
function initHeroParallax() {
    // On phones the hero is ~2 screens tall: fading it out would wash out the CTAs
    // while they are still being read, and moving blurred glows is expensive.
    gsap.matchMedia().add(DESKTOP_MQ, () => initHeroParallaxDesktop());
}
function initHeroParallaxDesktop() {
    gsap.to('.hero-inner', {
        yPercent: -12,
        autoAlpha: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero-visual', {
        yPercent: 30,
        rotate: 12,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.bg-glow--one', { y: 300, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
    gsap.to('.bg-glow--two', { y: -250, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
    if (!finePointer)
        return;
    const hero = document.querySelector('.hero');
    const tags = document.querySelectorAll('.float-tag, .hero-blob');
    if (!hero)
        return;
    const movers = Array.from(tags).map((tag) => {
        var _a;
        return ({
            depth: Number((_a = tag.dataset.depth) !== null && _a !== void 0 ? _a : 0.5),
            x: gsap.quickTo(tag, 'x', { duration: 0.8, ease: 'power3.out' }),
            y: gsap.quickTo(tag, 'y', { duration: 0.8, ease: 'power3.out' }),
        });
    });
    hero.addEventListener('mousemove', (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
            m.x(nx * 40 * m.depth);
            m.y(ny * 40 * m.depth);
        });
    });
}
function initMarquee() {
    const tweens = [];
    document.querySelectorAll('.marquee').forEach((marquee) => {
        const track = marquee.querySelector('.marquee-track');
        if (!track)
            return;
        const reverse = marquee.classList.contains('marquee--reverse');
        const tween = reverse
            ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 38, ease: 'none', repeat: -1 })
            : gsap.to(track, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
        // Start far into the repeat cycle so the loop can also run backwards.
        tween.totalTime(tween.duration() * 1000);
        tweens.push(tween);
    });
    // Speed up with scroll velocity, and flip direction when scrolling up.
    const speed = { v: 1 };
    const apply = () => tweens.forEach((t) => t.timeScale(speed.v));
    let settle = null;
    ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
            const dir = self.direction;
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, isTouch ? 3 : 6);
            settle === null || settle === void 0 ? void 0 : settle.kill();
            settle = gsap
                .timeline({ onUpdate: apply })
                .to(speed, { v: boost * dir, duration: 0.2, ease: 'power1.out' })
                .to(speed, { v: dir, duration: 1.2, ease: 'power2.out' });
        },
    });
}
function initSectionTitles() {
    document.querySelectorAll('main .section-title').forEach((title) => {
        title.classList.remove('reveal');
        const words = splitWords(title);
        gsap.from(words, {
            yPercent: 115,
            rotate: 4,
            duration: 1,
            stagger: 0.06,
            ease: 'power4.out',
            scrollTrigger: { trigger: title, start: 'top 88%' },
        });
    });
    document.querySelectorAll('main .section-tag').forEach((tag) => {
        tag.classList.remove('reveal');
        gsap.from(tag, {
            autoAlpha: 0,
            x: -30,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: tag, start: 'top 90%' },
        });
    });
}
function initAbout() {
    const paragraphs = document.querySelectorAll('.about-text p');
    const aboutText = document.querySelector('.about-text');
    if (aboutText)
        aboutText.classList.remove('reveal');
    const mm = gsap.matchMedia();
    mm.add(DESKTOP_MQ, () => {
        paragraphs.forEach((p) => {
            const words = splitForHighlight(p);
            gsap.fromTo(words, { opacity: 0.15 }, {
                opacity: 1,
                stagger: 0.1,
                ease: 'none',
                scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true },
            });
        });
    });
    mm.add(MOBILE_MQ, () => {
        paragraphs.forEach((p) => {
            gsap.from(p, {
                autoAlpha: 0,
                y: 30,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: { trigger: p, start: 'top 92%' },
            });
        });
    });
    gsap.from('.about-badges .badge', {
        autoAlpha: 0,
        y: 20,
        scale: 0.8,
        duration: 0.6,
        stagger: 0.06,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '.about-badges', start: 'top 90%' },
    });
    const card = document.querySelector('.about-card');
    if (card) {
        card.classList.remove('reveal');
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%' } });
        const wide = window.matchMedia(DESKTOP_MQ).matches;
        tl.from(card, {
            autoAlpha: 0,
            x: wide ? 80 : 0,
            y: wide ? 0 : 50,
            rotateY: wide ? -12 : 0,
            transformPerspective: 1000,
            duration: 1.1,
            ease: 'power3.out',
        }).from(card.querySelectorAll('.about-card-row'), { autoAlpha: 0, x: 30, duration: 0.5, stagger: 0.08, ease: 'power2.out' }, '<0.3');
    }
}
function initSkills() {
    const cards = gsap.utils.toArray('.skill-card');
    cards.forEach((c) => c.classList.remove('reveal'));
    gsap.set(cards, { autoAlpha: 0, y: 80, rotateX: -25, transformOrigin: '50% 100%' });
    ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
            gsap.to(batch, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1, stagger: 0.12, ease: 'power3.out' });
            batch.forEach((card, i) => {
                gsap.from(card.querySelectorAll('.chip'), {
                    autoAlpha: 0,
                    scale: 0.6,
                    y: 10,
                    duration: 0.5,
                    stagger: 0.04,
                    delay: 0.35 + i * 0.12,
                    ease: 'back.out(2.5)',
                });
            });
        },
    });
}
function initTilt(selector) {
    if (!finePointer)
        return;
    document.querySelectorAll(selector).forEach((card) => {
        const rx = gsap.quickTo(card, 'rotateX', { duration: 0.5, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3.out' });
        const lift = gsap.quickTo(card, 'y', { duration: 0.5, ease: 'power3.out' });
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            rx((0.5 - py) * 10);
            ry((px - 0.5) * 12);
            lift(-6);
            card.style.setProperty('--mx', `${px * 100}%`);
            card.style.setProperty('--my', `${py * 100}%`);
        });
        card.addEventListener('mouseleave', () => {
            rx(0);
            ry(0);
            lift(0);
        });
    });
}
function initTimeline() {
    const timeline = document.querySelector('.timeline');
    if (!timeline)
        return;
    gsap.to('.timeline-progress', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: timeline, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
    });
    timeline.querySelectorAll('.timeline-item').forEach((item, i) => {
        item.classList.remove('reveal');
        const card = item.querySelector('.timeline-card');
        gsap.from(card, {
            autoAlpha: 0,
            x: window.matchMedia(DESKTOP_MQ).matches ? (i % 2 === 0 ? 80 : 60) : 40,
            rotateY: window.matchMedia(DESKTOP_MQ).matches ? -8 : 0,
            transformPerspective: 1000,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 85%' },
        });
        gsap.from(item.querySelectorAll('li'), {
            autoAlpha: 0,
            x: 20,
            duration: 0.5,
            stagger: 0.07,
            delay: 0.3,
            ease: 'power2.out',
            scrollTrigger: { trigger: item, start: 'top 85%' },
        });
        ScrollTrigger.create({
            trigger: item,
            start: 'top 60%',
            end: 'bottom 60%',
            toggleClass: { targets: item, className: 'is-active' },
        });
    });
}
function initProjects() {
    const section = document.querySelector('.projects-section');
    const grid = document.querySelector('.project-grid');
    const pin = document.querySelector('.projects-pin');
    if (!section || !grid || !pin)
        return;
    const cards = gsap.utils.toArray('.project-card');
    cards.forEach((c) => c.classList.remove('reveal'));
    const total = cards.length;
    const totalEl = document.getElementById('hudTotal');
    const currentEl = document.getElementById('hudCurrent');
    if (totalEl)
        totalEl.textContent = String(total).padStart(2, '0');
    const mm = gsap.matchMedia();
    // Desktop: pinned horizontal scroll gallery.
    mm.add('(min-width: 981px) and (min-height: 680px)', () => {
        section.classList.add('is-horizontal');
        const distance = () => grid.scrollWidth - window.innerWidth;
        const skew = gsap.quickTo(grid, 'skewX', { duration: 0.4, ease: 'power3.out' });
        const tween = gsap.to(grid, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: () => `+=${distance()}`,
                pin: pin,
                scrub: 1,
                invalidateOnRefresh: true,
                anticipatePin: 1,
                onUpdate: (self) => {
                    gsap.set('#hudFill', { scaleX: self.progress });
                    if (currentEl) {
                        currentEl.textContent = String(Math.min(total, Math.round(self.progress * (total - 1)) + 1)).padStart(2, '0');
                    }
                    skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -400));
                    clearTimeout(section._skewTimer);
                    section._skewTimer = setTimeout(() => skew(0), 120);
                },
            },
        });
        gsap.from(cards, {
            autoAlpha: 0,
            x: 160,
            rotateY: -20,
            transformPerspective: 1200,
            duration: 1.1,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: section, start: 'top 65%' },
        });
        return () => {
            section.classList.remove('is-horizontal');
            tween.kill();
            gsap.set(grid, { clearProps: 'all' });
        };
    });
    // Tablet / mobile / short screens: native swipe carousel with scroll-snap.
    mm.add(CAROUSEL_MQ, () => {
        const teardown = setupCarousel();
        const anim = gsap.from(cards.slice(0, 4), {
            autoAlpha: 0,
            x: 90,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: grid, start: 'top 88%' },
        });
        return () => {
            var _a;
            (_a = anim.scrollTrigger) === null || _a === void 0 ? void 0 : _a.kill();
            anim.kill();
            gsap.set(cards, { clearProps: 'all' });
            teardown();
        };
    });
}
const CAROUSEL_MQ = '(max-width: 980px), (max-height: 679px)';
/** Turns the project grid into a swipeable, snapping carousel with a progress HUD. */
function setupCarousel() {
    const section = document.querySelector('.projects-section');
    const grid = document.querySelector('.project-grid');
    const cards = Array.from(document.querySelectorAll('.project-card'));
    const prev = document.getElementById('projPrev');
    const next = document.getElementById('projNext');
    const fill = document.getElementById('hudFill');
    const current = document.getElementById('hudCurrent');
    const totalEl = document.getElementById('hudTotal');
    if (!section || !grid || !cards.length)
        return () => undefined;
    const total = cards.length;
    if (totalEl)
        totalEl.textContent = String(total).padStart(2, '0');
    section.classList.add('is-carousel');
    const step = () => {
        const a = cards[0].getBoundingClientRect();
        const b = cards[1] ? cards[1].getBoundingClientRect() : a;
        return Math.max(1, b.left - a.left || a.width);
    };
    const update = () => {
        const max = grid.scrollWidth - grid.clientWidth;
        const x = grid.scrollLeft;
        const p = max > 0 ? Math.min(1, x / max) : 0;
        if (fill)
            fill.style.transform = `scaleX(${Math.max(p, 1 / total)})`;
        const idx = p > 0.98 ? total : Math.min(total, Math.round(x / step()) + 1);
        if (current)
            current.textContent = String(idx).padStart(2, '0');
        if (prev)
            prev.disabled = x <= 2;
        if (next)
            next.disabled = x >= max - 2;
    };
    const smooth = prefersReducedMotion ? 'auto' : 'smooth';
    const goPrev = () => grid.scrollBy({ left: -step(), behavior: smooth });
    const goNext = () => grid.scrollBy({ left: step(), behavior: smooth });
    grid.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    prev === null || prev === void 0 ? void 0 : prev.addEventListener('click', goPrev);
    next === null || next === void 0 ? void 0 : next.addEventListener('click', goNext);
    update();
    return () => {
        section.classList.remove('is-carousel');
        grid.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        prev === null || prev === void 0 ? void 0 : prev.removeEventListener('click', goPrev);
        next === null || next === void 0 ? void 0 : next.removeEventListener('click', goNext);
        if (fill)
            fill.style.transform = '';
        grid.scrollLeft = 0;
    };
}
/** Carousel without GSAP (reduced motion / CDN failure). */
function initFallbackCarousel() {
    var _a;
    const mq = window.matchMedia(CAROUSEL_MQ);
    let teardown = null;
    const apply = () => {
        if (mq.matches && !teardown)
            teardown = setupCarousel();
        else if (!mq.matches && teardown) {
            teardown();
            teardown = null;
        }
    };
    apply();
    (_a = mq.addEventListener) === null || _a === void 0 ? void 0 : _a.call(mq, 'change', apply);
}
function initEducation() {
    document.querySelectorAll('.edu-card').forEach((card, i) => {
        card.classList.remove('reveal');
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 88%' } });
        const wide = window.matchMedia(DESKTOP_MQ).matches;
        tl.from(card, {
            autoAlpha: 0,
            x: wide ? (i % 2 === 0 ? -100 : 100) : 0,
            y: wide ? 0 : 50,
            duration: 1.1,
            ease: 'power3.out',
        }).from(card.querySelector('.edu-logo'), { scale: 0, rotate: -180, duration: 0.9, ease: 'back.out(1.8)' }, '<0.3');
    });
}
function initScrollText() {
    gsap.fromTo('.scroll-text-line', { xPercent: 5 }, {
        xPercent: -45,
        ease: 'none',
        scrollTrigger: { trigger: '.scroll-text', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
}
function initContact() {
    const panel = document.querySelector('.contact-panel');
    if (!panel)
        return;
    panel.classList.remove('reveal');
    const tl = gsap.timeline({ scrollTrigger: { trigger: panel, start: 'top 85%' } });
    tl.from(panel, { autoAlpha: 0, scale: 0.88, y: 60, duration: 1.1, ease: 'expo.out' })
        .from(panel.querySelectorAll('.section-lead, .contact-actions .btn, .social-row a'), {
        autoAlpha: 0,
        y: 24,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
    }, '<0.4');
}
function initGenericReveal() {
    const rest = gsap.utils.toArray('.reveal');
    rest.forEach((el) => el.classList.remove('reveal'));
    gsap.set(rest, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(rest, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' }),
    });
}
function initMagnetic() {
    if (!finePointer)
        return;
    document
        .querySelectorAll('.hero-cta .btn, .contact-actions .btn, .theme-toggle, .back-to-top, .about-card .btn')
        .forEach((el) => {
        el.classList.add('magnetic');
        const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        const strength = el.classList.contains('btn--lg') ? 0.25 : 0.35;
        el.addEventListener('mousemove', (e) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - (r.left + r.width / 2)) * strength);
            y((e.clientY - (r.top + r.height / 2)) * strength);
        });
        el.addEventListener('mouseleave', () => {
            x(0);
            y(0);
        });
    });
}
function initSpotlight() {
    if (!finePointer)
        return;
    const spot = document.getElementById('spotlight');
    if (!spot)
        return;
    const x = gsap.quickTo(spot, 'x', { duration: 0.9, ease: 'power3.out' });
    const y = gsap.quickTo(spot, 'y', { duration: 0.9, ease: 'power3.out' });
    window.addEventListener('mousemove', (e) => {
        spot.classList.add('is-active');
        x(e.clientX);
        y(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => spot.classList.remove('is-active'));
}
function initMotion() {
    var _a;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('gsap');
    initLenis();
    initIntro(() => ScrollTrigger.refresh());
    initScrollProgress();
    initHeaderAutoHide();
    initHeroParallax();
    initMarquee();
    initSectionTitles();
    initAbout();
    initSkills();
    initTilt('.skill-card, .edu-card');
    initTimeline();
    initProjects();
    initEducation();
    initScrollText();
    initContact();
    initGenericReveal(); // anything left with .reveal (must run last)
    initMagnetic();
    initSpotlight();
    // Image loads and web fonts can shift layout: recompute trigger positions.
    window.addEventListener('load', () => ScrollTrigger.refresh());
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => ScrollTrigger.refresh());
}
document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initSmoothScroll();
    initBackToTop();
    initActiveNavHighlight();
    initThemeToggle();
    initYear();
    if (motionEnabled) {
        try {
            initMotion();
        }
        catch (err) {
            console.error('Motion layer failed, falling back to simple reveals.', err);
            document.documentElement.classList.remove('gsap');
            initFallbackReveal();
            initFallbackCarousel();
        }
    }
    else {
        initFallbackReveal();
        initFallbackCarousel();
    }
});
