/* ===================================================
   SỮAHẠT DANA - Main JavaScript
   Handles: Particles, Cursor, Navbar and page interactions
   hnguyenworks.id.vn
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // =================== CUSTOM CURSOR ===================
  const cursor = document.getElementById('cursor');
  const cursorTrail = document.getElementById('cursor-trail');
  if (cursor && cursorTrail && window.innerWidth > 768) {
    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
    });

    function renderCursor() {
      // Cursor chính đi theo tức thì
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
      
      // Cursor đuôi dùng thuật toán Lerp để theo sau mượt mà
      trailX += (mouseX - trailX) * 0.15;
      trailY += (mouseY - trailY) * 0.15;
      cursorTrail.style.left = trailX + 'px';
      cursorTrail.style.top  = trailY + 'px';
      
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    document.querySelectorAll('a, button, .btn, .product-card, .blog-card, .add-btn, [data-cursor-hover]').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  }

  // =================== NAVBAR ===================
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  // =================== MOBILE MENU ===================
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-menu-overlay');
  if (hamburger && mobileMenu) {
    function setMenuOpen(open) {
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      mobileMenu.classList.toggle('open', open);
      mobileOverlay?.classList.toggle('show', open);
    }
    hamburger.addEventListener('click', () => {
      setMenuOpen(!mobileMenu.classList.contains('open'));
    });
    mobileOverlay?.addEventListener('click', () => setMenuOpen(false));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });
  }

  // =================== SCROLL REVEAL (IntersectionObserver) ===================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('[data-reveal], [data-stagger]').forEach(el => {
    revealObserver.observe(el);
  });

  // =================== ANIMATED COUNTERS ===================
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = performance.now();
    const startVal = 0;

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const val = Math.floor(startVal + (target - startVal) * ease);
      el.textContent = val.toLocaleString('vi-VN') + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.closest('.stat-item')?.style.setProperty('animation', 'countPop 0.4s ease');
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  // =================== 3D TILT EFFECT ===================
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
      const y = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
      card.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0) scale(1)';
    });
  });

  // =================== MAGNETIC BUTTON EFFECT ===================
  document.querySelectorAll('.btn-magnetic').forEach(wrap => {
    const btn = wrap.querySelector('.btn') || wrap;
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width  / 2) * 0.35;
      const y = (e.clientY - r.top  - r.height / 2) * 0.35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    wrap.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // =================== RIPPLE EFFECT ===================
  document.querySelectorAll('.btn, .add-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple-effect');
      const r = this.getBoundingClientRect();
      ripple.style.left = (e.clientX - r.left) + 'px';
      ripple.style.top  = (e.clientY - r.top)  + 'px';
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // =================== HERO PARTICLE CANVAS ===================
  const canvas = document.getElementById('hero-canvas');
  if (canvas && matchMedia('(min-width: 1025px) and (prefers-reduced-motion: no-preference)').matches) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;

    function resizeCanvas() {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x  = Math.random() * canvas.width;
        this.y  = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.3 - 0.2;
        this.r  = Math.random() * 5 + 2;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.life = 0;
        this.maxLife = Math.random() * 200 + 100;
        // Color: alternates between sage and brown tones
        const pallete = ['107,143,113', '139,94,60', '168,197,175', '196,154,108'];
        this.color = pallete[Math.floor(Math.random() * pallete.length)];
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        if (this.life > this.maxLife || this.y < -20 || this.x < -20 || this.x > canvas.width + 20)
          this.reset();
      }
      draw() {
        const progress = this.life / this.maxLife;
        const alpha = this.opacity * (1 - Math.pow(progress, 2));
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color},${alpha})`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = Array.from({ length: 55 }, () => new Particle());
    }
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      animFrame = requestAnimationFrame(loop);
    }

    resizeCanvas();
    initParticles();
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(animFrame);
      if (entry.isIntersecting) animFrame = requestAnimationFrame(loop);
    }).observe(canvas);
    const ro = new ResizeObserver(() => { resizeCanvas(); initParticles(); });
    ro.observe(canvas.parentElement || document.body);
  }

  // =================== ACCORDION ===================
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const body = item.querySelector('.accordion-body');
      const inner = body?.querySelector('.accordion-body-inner');
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.accordion-item.open').forEach(o => {
        o.classList.remove('open');
        const b = o.querySelector('.accordion-body');
        if (b) b.style.maxHeight = '0';
      });

      if (!isOpen && body && inner) {
        item.classList.add('open');
        body.style.maxHeight = inner.scrollHeight + 'px';
      }
    });
  });

  // =================== FILTER TABS ===================
  document.querySelectorAll('.filter-tab:not([data-filter-managed])').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter');
      document.querySelectorAll('[data-category]').forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = '';
          card.style.animation = 'scaleIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // =================== TABS (Account page) ===================
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  // =================== TOAST UTILITY ===================
  window.showToast = function(msg, icon = '✅', duration = 3000) {
    const container = document.querySelector('.toast-container') || (() => {
      const d = document.createElement('div');
      d.className = 'toast-container';
      document.body.appendChild(d);
      return d;
    })();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-text">${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  };

  // =================== IMAGE LAZY LOAD ===================
  const lazyObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
        lazyObs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });
  document.querySelectorAll('img[data-src]').forEach(img => lazyObs.observe(img));

  // =================== ACTIVE NAV LINK ===================
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === currentPath) a.classList.add('active');
  });

});
