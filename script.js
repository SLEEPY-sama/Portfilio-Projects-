/* ── Mobile nav ── */
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));

/* ── Year ── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Cursor glow ── */
const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow) {
  document.addEventListener('mousemove', e => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top  = e.clientY + 'px';
  });
}

/* ── Interactive nebula background ── */
const canvas = document.getElementById('particles');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let W, H;
  const mouse = { x: -9999, y: -9999 };
  const COLORS = ['112,225,238', '167,139,250', '237,155,214', '96,165,250'];
  const COUNT = 110;
  const CONNECT_DIST = 130;
  const MOUSE_REPEL = 120;

  function rand(a, b) { return Math.random() * (b - a) + a; }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });

  const particles = Array.from({ length: COUNT }, () => ({
    x:  rand(0, window.innerWidth),
    y:  rand(0, window.innerHeight),
    r:  rand(0.5, 2),
    dx: rand(-0.22, 0.22),
    dy: rand(-0.22, 0.22),
    baseAlpha: rand(0.2, 0.6),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    twinkleOffset: rand(0, Math.PI * 2)
  }));

  let frame = 0;
  function draw() {
    frame++;
    ctx.clearRect(0, 0, W, H);

    /* draw connections */
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          const alpha = (1 - dist / CONNECT_DIST) * 0.18;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${a.color},${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    /* draw + move particles */
    particles.forEach(p => {
      /* mouse repel */
      const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < MOUSE_REPEL) {
        const force = (MOUSE_REPEL - mdist) / MOUSE_REPEL * 0.6;
        p.x += (mdx / mdist) * force;
        p.y += (mdy / mdist) * force;
      }

      /* mouse attract lines */
      if (mdist < 180) {
        const alpha = (1 - mdist / 180) * 0.35;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${p.color},${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      /* twinkle */
      const alpha = p.baseAlpha * (0.6 + 0.4 * Math.sin(frame * 0.025 + p.twinkleOffset));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${alpha})`;
      ctx.shadowBlur = p.r > 1.4 ? 8 : 0;
      ctx.shadowColor = `rgba(${p.color},0.8)`;
      ctx.fill();
      ctx.shadowBlur = 0;

      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    /* mouse glow dot */
    if (mouse.x > 0) {
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 60);
      g.addColorStop(0, 'rgba(112,225,238,0.12)');
      g.addColorStop(1, 'rgba(112,225,238,0)');
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 60, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

/* ── Scroll reveal ── */
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => revealObserver.observe(el));

/* ── Tilt on project / toolkit cards ── */
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ── Project filter ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card[data-tags]');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      const tags = card.dataset.tags || '';
      const show = filter === 'all' || tags.includes(filter);
      card.classList.toggle('hidden', !show);
    });
  });
});

/* ── Topbar scroll shadow ── */
const topbar = document.querySelector('.topbar');
window.addEventListener('scroll', () => {
  if (topbar) topbar.style.boxShadow = window.scrollY > 20
    ? '0 8px 40px rgba(0,0,0,.4)'
    : '';
}, { passive: true });

/* ── Project detail modals ── */
// Move all modals to body to escape any transform stacking context
document.querySelectorAll('.modal-overlay').forEach(el => document.body.appendChild(el));

function openModal(id) {
  // reset any active tilt transforms so fixed positioning isn't trapped
  document.querySelectorAll('.tilt-card').forEach(c => c.style.transform = '');
  const overlay = document.getElementById('modal-' + id);
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  overlay.querySelector('.modal-box').scrollTop = 0;
}

function closeModal(overlay) {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.modal-trigger').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    openModal(btn.dataset.modal);
  });
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay);
  });
  overlay.querySelector('.modal-close')?.addEventListener('click', () => closeModal(overlay));
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(closeModal);
});

/* ── Modal tabs ── */
document.querySelectorAll('.modal-tabs').forEach(tabBar => {
  tabBar.querySelectorAll('.mtab').forEach(tab => {
    tab.addEventListener('click', () => {
      const box = tabBar.closest('.modal-box');
      tabBar.querySelectorAll('.mtab').forEach(t => t.classList.remove('active'));
      box.querySelectorAll('.modal-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      box.querySelector(`.modal-tab-content[data-content="${tab.dataset.tab}"]`)?.classList.add('active');
    });
  });
});

/* ── Gallery thumbnails ── */
document.querySelectorAll('.gallery-thumbs').forEach(thumbs => {
  thumbs.querySelectorAll('.gallery-thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      const gallery = thumbs.closest('.modal-gallery');
      const mainImg = gallery.querySelector('.gallery-main-img');
      const caption = gallery.querySelector('.gallery-caption');
      thumbs.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.src = thumb.src;
        if (caption) caption.textContent = thumb.dataset.caption || '';
        mainImg.style.opacity = '1';
      }, 150);
    });
  });
});

/* ── Challenge accordion ── */
document.querySelectorAll('.challenge-header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.closest('.challenge-item');
    const isOpen = item.classList.contains('open');
    header.closest('.challenges-list')
      ?.querySelectorAll('.challenge-item')
      .forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── Unity WebGL game embed lazy load ── */
const flipfallStart = document.getElementById('flipfall-start');
if (flipfallStart) {
  flipfallStart.addEventListener('click', () => {
    const iframe = document.getElementById('flipfall-iframe');
    const overlay = document.getElementById('flipfall-overlay');
    iframe.src = iframe.dataset.src;
    overlay.classList.add('hidden');
  });
}
