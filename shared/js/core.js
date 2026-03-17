/* ============================================================
   SHARED CORE JS — easy-pitch platform
   Utilities: progress bar, counters, video autoplay, nav scroll
   ============================================================ */

/* ── Progress Bar ─────────────────────────────────────────── */
export function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* ── Nav scroll class ─────────────────────────────────────── */
export function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── Animated counter (GSAP) ─────────────────────────────── */
export function animateCounter(el, target, duration = 2, suffix = '') {
  if (!window.gsap) return;
  const obj = { val: 0 };
  gsap.to(obj, {
    val: target,
    duration,
    ease: 'power2.out',
    snap: { val: Number.isInteger(target) ? 1 : 0.1 },
    onUpdate: () => {
      const v = Number.isInteger(target) ? Math.round(obj.val) : obj.val.toFixed(1);
      el.textContent = v;
    }
  });
}

/* ── Video IntersectionObserver ───────────────────────────── */
export function initVideoAutoplay() {
  const videos = document.querySelectorAll('.phone__screen video, .video-autoplay');
  if (!videos.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.play().catch(() => {}); }
      else { e.target.pause(); }
    });
  }, { threshold: 0.4 });
  videos.forEach(v => { v.muted = true; v.playsInline = true; io.observe(v); });
}

/* ── Video hover in cards ─────────────────────────────────── */
export function initVideoCardHover() {
  document.querySelectorAll('.card-video').forEach(card => {
    const video = card.querySelector('video');
    if (!video) return;
    card.addEventListener('mouseenter', () => video.play().catch(() => {}));
    card.addEventListener('mouseleave', () => { video.pause(); video.currentTime = 0; });
  });
}

/* ── Nav dot active tracking ──────────────────────────────── */
export function initNavDots(sections) {
  const dots = document.querySelectorAll('.nav__dot');
  if (!dots.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const idx = Array.from(sections).indexOf(e.target);
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      }
    });
  }, { threshold: 0.5 });
  sections.forEach(s => io.observe(s));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      sections[i]?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ── Stagger reveal (fallback no-GSAP) ───────────────────── */
export function initRevealFallback() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => io.observe(el));
}
