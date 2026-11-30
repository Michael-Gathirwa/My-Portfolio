const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Typing effect (typed.js loads before this file) ----------
if (document.getElementById('text') && typeof Typed !== 'undefined') {
    new Typed('#text', {
        strings: ['Frontend Developer', 'Web Designer', 'UI/UX Enthusiast', 'Tech Enthusiast'],
        typeSpeed: 70,
        backSpeed: 40,
        backDelay: 1400,
        loop: true
    });
}

// ---------- Footer year ----------
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------- Smooth scrolling (Lenis) ----------
let lenis = null;
if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
}

// Anchor links scroll smoothly (through Lenis when it is running)
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        const target = id.length > 1 ? document.querySelector(id) : null;
        if (id === '#home' || id === '#') {
            e.preventDefault();
            lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (target && lenis) {
            e.preventDefault();
            lenis.scrollTo(target, { offset: -70 });
        }
    });
});

// ---------- Header shadow on scroll ----------
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ---------- Mobile menu ----------
const toggle = document.getElementById('menuToggle');
const navbar = document.getElementById('navbar');
if (toggle && navbar) {
    toggle.addEventListener('click', () => {
        const open = navbar.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open);
        toggle.firstElementChild.className = open ? 'bx bx-x' : 'bx bx-menu';
    });
    navbar.querySelectorAll('a').forEach(link =>
        link.addEventListener('click', () => {
            navbar.classList.remove('open');
            toggle.setAttribute('aria-expanded', false);
            toggle.firstElementChild.className = 'bx bx-menu';
        })
    );
}

// ---------- Reveal on scroll (staggered inside grids) + animated skill bars ----------
document.querySelectorAll('.services-list, .portfolio-content').forEach(grid => {
    [...grid.children].forEach((child, i) => { child.style.transitionDelay = (i % 4) * 90 + 'ms'; });
});
const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.bar').forEach(bar => {
            const fill = bar.querySelector('.track span');
            if (fill) fill.style.width = bar.dataset.level + '%';
        });
        io.unobserve(entry.target);
    });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- Active nav link on scroll ----------
const sections = document.querySelectorAll('main section[id]');
const links = document.querySelectorAll('.navbar a[href^="#"]');
const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
    });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => spy.observe(s));

// ---------- Count-up numbers in the hero ----------
const projectStat = document.querySelector('[data-count-projects]');
if (projectStat) projectStat.textContent = document.querySelectorAll('.project').length;

const countTargets = [
    ...document.querySelectorAll('[data-count]'),
    ...document.querySelectorAll('[data-count-projects]')
];
countTargets.forEach(el => {
    const end = parseInt(el.dataset.count || el.textContent, 10);
    if (reduceMotion || isNaN(end)) { el.textContent = end; return; }
    el.textContent = '0';
    const start = performance.now() + 900; // wait for the headline reveal
    const duration = 1400;
    const tick = (now) => {
        const t = Math.min(Math.max((now - start) / duration, 0), 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
});

// ---------- Parallax on project images and the portrait ----------
if (!reduceMotion) {
    const drifters = [...document.querySelectorAll('.thumb img, .about-img img')];
    const drift = () => {
        const vh = window.innerHeight;
        drifters.forEach(img => {
            const box = (img.closest('.thumb') || img).getBoundingClientRect();
            if (box.bottom < 0 || box.top > vh) return;
            const progress = (box.top + box.height / 2 - vh / 2) / vh; // -0.5 .. 0.5
            const amount = img.closest('.thumb') ? 14 : 30;
            img.style.setProperty('--py', (progress * -amount).toFixed(1) + 'px');
        });
    };
    window.addEventListener('scroll', drift, { passive: true });
    window.addEventListener('resize', drift);
    drift();
}

// ---------- Custom cursor (fine pointers only) ----------
const cursor = document.getElementById('cursor');
const cursorLabel = document.getElementById('cursorLabel');
if (cursor && finePointer && !reduceMotion) {
    document.documentElement.classList.add('has-cursor');
    let x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y;
    window.addEventListener('mousemove', (e) => {
        x = e.clientX; y = e.clientY;
        cursor.classList.add('on');
    }, { passive: true });
    document.addEventListener('mouseleave', () => cursor.classList.remove('on'));
    const follow = () => {
        cx += (x - cx) * 0.22;
        cy += (y - cy) * 0.22;
        cursor.style.transform = `translate(${cx}px, ${cy}px)`;
        requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);

    const labelFor = (el) => {
        if (el.closest('.gallery-grid button')) return 'Zoom';
        const card = el.closest('.project');
        if (card) return card.querySelector('a.card-link') ? 'Visit' : 'In progress';
        return '';
    };
    document.addEventListener('mouseover', (e) => {
        const label = labelFor(e.target);
        const interactive = e.target.closest('a, button, .card');
        cursor.classList.toggle('label', !!label);
        cursor.classList.toggle('link', !label && !!interactive);
        cursorLabel.textContent = label;
    });
}

// ---------- Page transition wipe between pages ----------
const wipe = document.getElementById('wipe');
const root = document.documentElement;
const arrive = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('arrived')));
if (root.classList.contains('arriving')) {
    try { sessionStorage.removeItem('wipe'); } catch (e) {}
    arrive();
}
if (wipe && !reduceMotion) {
    document.querySelectorAll('a[href]').forEach(link => {
        const url = new URL(link.href, location.href);
        const samePage = url.pathname === location.pathname;
        const internal = url.origin === location.origin && !samePage && link.target !== '_blank';
        if (!internal) return;
        link.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            try { sessionStorage.setItem('wipe', '1'); } catch (err) {}
            wipe.classList.add('leaving');
            setTimeout(() => { location.href = link.href; }, 560);
        });
    });
    // Coming back with the browser's back button: clear the wipe
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) { wipe.classList.remove('leaving'); root.classList.remove('arriving', 'arrived'); }
    });
}

// ---------- Lightbox (gallery page) ----------
const lightbox = document.getElementById('lightbox');
if (lightbox) {
    const big = lightbox.querySelector('img');
    const close = () => { lightbox.classList.remove('open'); if (lenis) lenis.start(); };
    document.querySelectorAll('.gallery-grid button').forEach(btn =>
        btn.addEventListener('click', () => {
            big.src = btn.querySelector('img').src;
            lightbox.classList.add('open');
            if (lenis) lenis.stop();
        })
    );
    lightbox.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
