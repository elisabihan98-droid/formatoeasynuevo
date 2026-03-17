/* ============================================================
   EASY BRAND — main.js
   GSAP + ScrollTrigger driven presentation logic
   ============================================================ */

// ── Data ──────────────────────────────────────────────────
const DATA_URL = '../../data/easy.json';

// ── Init on DOM ready ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // Load data
  let data = {};
  try {
    const res = await fetch(DATA_URL);
    data = await res.json();
  } catch (e) {
    console.warn('Could not load data JSON, using inline fallback');
    data = window.__EASY_DATA__ || {};
  }

  // Render dynamic content
  renderZones(data.zones || []);

  // GSAP
  gsap.registerPlugin(ScrollTrigger);

  // Init utilities
  initProgressBar();
  initNavScroll();
  initVideoAutoplay();

  // Animations
  initHeroAnimation();
  initScrollAnimations();
  initZoneDetail(data.zones || []);
  initNavDots();
});

// ── Progress Bar ───────────────────────────────────────────
function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });
}

// ── Nav scroll ────────────────────────────────────────────
function initNavScroll() {
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ── Video autoplay ────────────────────────────────────────
function initVideoAutoplay() {
  document.querySelectorAll('video[data-autoplay]').forEach(v => {
    v.muted = true; v.playsInline = true;
    const io = new IntersectionObserver(([e]) => {
      e.isIntersecting ? v.play().catch(() => {}) : v.pause();
    }, { threshold: 0.4 });
    io.observe(v);
  });
}

// ── Nav Dots ──────────────────────────────────────────────
function initNavDots() {
  const sections = document.querySelectorAll('.section[id]');
  const dots = document.querySelectorAll('.nav__dot');
  if (!dots.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const idx = Array.from(sections).indexOf(e.target);
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => io.observe(s));
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => sections[i]?.scrollIntoView({ behavior: 'smooth' }));
  });
}

// ── Hero animation ────────────────────────────────────────
function initHeroAnimation() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.hero__eyebrow', { opacity: 0, y: 20, duration: 0.8 })
    .from('.hero__title .line', {
      yPercent: 110,
      duration: 1,
      stagger: 0.12,
    }, '-=0.4')
    .from('.hero__subtitle', { opacity: 0, y: 24, duration: 0.8 }, '-=0.5')
    .from('.hero__meta', { opacity: 0, y: 16, duration: 0.6 }, '-=0.4')
    .from('.hero__scroll-hint', { opacity: 0, duration: 0.6 }, '-=0.2');
}

// ── Scroll animations ─────────────────────────────────────
function initScrollAnimations() {
  // Generic fade-up elements
  gsap.utils.toArray('[data-fade]').forEach(el => {
    const delay = parseFloat(el.dataset.delay || 0);
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });

  // Section headers
  gsap.utils.toArray('.section-header').forEach(header => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: header,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      }
    });
    tl.from(header.querySelector('.label, .chip'), { opacity: 0, x: -20, duration: 0.6 })
      .from(header.querySelector('.display-lg, .display-md'), {
        opacity: 0, y: 30, duration: 0.8
      }, '-=0.3')
      .from(header.querySelector('.body-lg'), {
        opacity: 0, y: 20, duration: 0.6
      }, '-=0.4');
  });

  // Zone cards stagger
  ScrollTrigger.create({
    trigger: '.zones-grid',
    start: 'top 80%',
    once: true,
    onEnter: () => {
      gsap.fromTo('.zone-card',
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'all',
        }
      );
    },
  });

  // Trends stagger — fromTo garantiza que lleguen a opacity:1
  ScrollTrigger.create({
    trigger: '.trends-row',
    start: 'top 90%',
    once: true,
    onEnter: () => {
      gsap.fromTo('.trend-pill',
        { opacity: 0, x: -30 },
        {
          opacity: 1,
          x: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'all',
        }
      );
    }
  });

  // Floorplan reveal
  const fp = document.querySelector('.floorplan-wrap');
  if (fp) {
    gsap.from(fp, {
      scrollTrigger: { trigger: fp, start: 'top 75%' },
      opacity: 0,
      scale: 0.95,
      duration: 1,
      ease: 'power3.out',
    });
    // Animate floorplan zones one by one
    gsap.utils.toArray('.fp-zone').forEach((zone, i) => {
      gsap.from(zone, {
        scrollTrigger: { trigger: fp, start: 'top 70%' },
        opacity: 0,
        duration: 0.5,
        delay: i * 0.12,
        ease: 'power2.out',
      });
    });
  }

  // Outro pinned section
  const outro = document.querySelector('.outro-section');
  if (outro) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: outro,
        start: 'top 60%',
        toggleActions: 'play none none reverse',
      }
    });
    tl.from('.outro__brand', { opacity: 0, y: 60, duration: 1, ease: 'power3.out' })
      .from('.outro__tagline', { opacity: 0, duration: 0.6 }, '-=0.3')
      .from('.outro__cta', { opacity: 0, y: 20, duration: 0.6 }, '-=0.2')
      .from('.outro__logos', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3');
  }
}

// ── Render Zones ──────────────────────────────────────────
function renderZones(zones) {
  const grid = document.getElementById('zones-grid');
  if (!grid || !zones.length) return;

  grid.innerHTML = zones.map(z => `
    <div class="zone-card" style="--card-color: ${z.color}" data-zone-id="${z.id}">
      <div class="zone-card__bar"></div>
      <div class="zone-card__body">
        <div class="zone-card__header-row">
          <div class="zone-card__number">${String(z.id).padStart(2,'0')}</div>
          <span class="zone-card__trend">${z.trend}</span>
        </div>
        <div class="zone-card__name">${z.name.toUpperCase()}</div>
        <div class="zone-card__subtitle">${z.subtitle}</div>
        <div class="zone-card__divider"></div>
        <ul class="zone-card__highlights">
          ${z.highlights.map(h => `<li class="zone-card__highlight">${h}</li>`).join('')}
        </ul>
      </div>
    </div>
  `).join('');
}

// ── Zone Detail Modal ─────────────────────────────────────
function initZoneDetail(zones) {
  const modal = document.getElementById('zone-detail');
  if (!modal) return;

  document.addEventListener('click', e => {
    const card = e.target.closest('.zone-card');
    if (card) {
      const id = parseInt(card.dataset.zoneId);
      const zone = zones.find(z => z.id === id);
      if (zone) openZoneDetail(zone, modal);
    }
    if (e.target === modal || e.target.closest('.zone-detail__close')) {
      closeZoneDetail(modal);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeZoneDetail(modal);
  });
}

function openZoneDetail(zone, modal) {
  modal.querySelector('.zone-detail__inner').innerHTML = `
    <button class="zone-detail__close" aria-label="Cerrar">✕</button>
    <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1.5rem;">
      <span style="font-family:var(--font-display);font-size:3rem;color:${zone.color};">${String(zone.id).padStart(2,'0')}</span>
      <div>
        <div style="font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.15em;text-transform:uppercase;color:var(--text-tertiary);margin-bottom:0.25rem;">${zone.trend}</div>
        <div style="font-family:var(--font-display);font-size:2rem;color:var(--text-primary);">${zone.name}</div>
        <div style="font-family:var(--font-body);font-size:0.85rem;color:var(--text-secondary);">${zone.subtitle}</div>
      </div>
    </div>
    <div style="font-family:var(--font-body);font-size:0.95rem;color:var(--text-secondary);line-height:1.7;padding:1.2rem;background:var(--bg-3);border-radius:12px;border-left:3px solid ${zone.color};margin-bottom:1.5rem;">
      ${zone.objective}
    </div>
    <div style="font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.15em;text-transform:uppercase;color:var(--text-tertiary);margin-bottom:0.75rem;">Highlights</div>
    <ul style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
      ${zone.highlights.map(h => `
        <li style="display:flex;align-items:center;gap:0.5rem;font-family:var(--font-body);font-size:0.85rem;color:var(--text-secondary);">
          <span style="width:6px;height:6px;border-radius:50%;background:${zone.color};flex-shrink:0;"></span>${h}
        </li>`).join('')}
    </ul>
  `;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeZoneDetail(modal) {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

