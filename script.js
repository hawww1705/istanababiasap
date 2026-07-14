/* ============================================================
   Istana Babi Asap — Premium Smokehouse Restaurant
   Complete Vanilla JavaScript — Zero Dependencies
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ----------------------------------------------------------
     UTILITY HELPERS
  ---------------------------------------------------------- */

  /**
   * Throttle — fires at most once per `limit` ms.
   */
  function throttle(fn, limit) {
    let lastCall = 0;
    let raf = null;
    return function (...args) {
      const now = performance.now();
      if (now - lastCall >= limit) {
        lastCall = now;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => fn.apply(this, args));
      }
    };
  }

  /**
   * Debounce — fires after `delay` ms of inactivity.
   */
  function debounce(fn, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /**
   * Format a number with comma separators.
   */
  function formatNumber(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /**
   * Ease-out cubic.
   */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /**
   * Clamp value between min and max.
   */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Safe querySelector shorthand.
   */
  function $(selector, ctx) {
    return (ctx || document).querySelector(selector);
  }
  function $$(selector, ctx) {
    return Array.from((ctx || document).querySelectorAll(selector));
  }

  /* ----------------------------------------------------------
     1. LOADING SCREEN
  ---------------------------------------------------------- */
  (function initLoadingScreen() {
    const loader = $('#loading-screen') || $('.loading-screen');
    if (!loader) return;

    // Prevent scroll while loading
    document.body.style.overflow = 'hidden';

    // Generate smoke wisps inside .loading-smoke
    const smokeContainer = $('.loading-smoke', loader);
    if (smokeContainer) {
      smokeContainer.innerHTML = '';
      for (let i = 0; i < 8; i++) {
        const wisp = document.createElement('div');
        wisp.className = 'loading-smoke-wisp';
        wisp.style.left = Math.random() * 100 + '%';
        wisp.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
        wisp.style.animationDuration = (2 + Math.random() * 3).toFixed(2) + 's';
        wisp.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);
        smokeContainer.appendChild(wisp);
      }
    }

    const MIN_SHOW = 2500;
    const start = Date.now();

    function dismissLoader() {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, MIN_SHOW - elapsed);

      setTimeout(() => {
        loader.classList.add('fade-out');
        document.body.style.overflow = '';

        const onEnd = () => {
          loader.removeEventListener('transitionend', onEnd);
          if (loader.parentNode) loader.parentNode.removeChild(loader);
        };
        loader.addEventListener('transitionend', onEnd);

        // Fallback removal if transitionend never fires
        setTimeout(() => {
          if (loader.parentNode) loader.parentNode.removeChild(loader);
        }, 1500);
      }, remaining);
    }

    // If page already loaded
    if (document.readyState === 'complete') {
      dismissLoader();
    } else {
      window.addEventListener('load', dismissLoader);
    }
  })();

  /* ----------------------------------------------------------
     2. SCROLL PROGRESS BAR
  ---------------------------------------------------------- */
  (function initScrollProgress() {
    const bar = $('#scroll-progress');
    if (!bar) return;

    function updateProgress() {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    }

    window.addEventListener('scroll', throttle(updateProgress, 16), { passive: true });
    updateProgress();
  })();

  /* ----------------------------------------------------------
     3. STICKY NAVIGATION
  ---------------------------------------------------------- */
  const navbar = $('#navbar');

  (function initStickyNav() {
    if (!navbar) return;

    function handleSticky() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      if (scrollY > 100) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', throttle(handleSticky, 16), { passive: true });
    handleSticky();
  })();

  /* ----------------------------------------------------------
     4. MOBILE MENU
  ---------------------------------------------------------- */
  (function initMobileMenu() {
    const hamburger = $('.hamburger');
    const mobileNav = $('.mobile-nav');
    if (!hamburger || !mobileNav) return;

    function openMenu() {
      hamburger.classList.add('active');
      mobileNav.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    // Prevent scrolling when mobile menu is open
    function closeMenu() {
      hamburger.classList.remove('active');
      mobileNav.classList.remove('active');
      document.body.style.overflow = '';
    }

    function toggleMenu() {
      if (mobileNav.classList.contains('active')) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Close on link click
    $$('a', mobileNav).forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (
        mobileNav.classList.contains('active') &&
        !mobileNav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMenu();
      }
    });
  })();

  /* ----------------------------------------------------------
     5. ACTIVE NAVIGATION LINK
  ---------------------------------------------------------- */
  (function initActiveNavLink() {
    const sections = $$('section[id]');
    const navItems = $$('.nav-links a[href^="#"]');
    if (!sections.length || !navItems.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navItems.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      {
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  })();

  /* ----------------------------------------------------------
     6. HERO PARALLAX
  ---------------------------------------------------------- */
  (function initHeroParallax() {
    const hero = $('#hero') || $('.hero');
    if (!hero) return;

    let ticking = false;

    function applyParallax() {
      if (window.innerWidth <= 1024) {
        hero.style.backgroundPositionY = '';
        return;
      }
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const heroBottom = hero.offsetTop + hero.offsetHeight;

      // Only calculate when hero is potentially visible
      if (scrollY < heroBottom) {
        hero.style.backgroundPositionY = (scrollY * 0.4) + 'px';
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            applyParallax();
            ticking = false;
          });
        }
      },
      { passive: true }
    );
  })();

  /* ----------------------------------------------------------
     7. SCROLL FADE-IN ANIMATIONS
  ---------------------------------------------------------- */
  (function initFadeInAnimations() {
    const animElements = $$('.fade-in-up, .fade-in-left, .fade-in-right, .fade-in');
    if (!animElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.getAttribute('data-delay'), 10) || 0;

            if (delay > 0) {
              setTimeout(() => el.classList.add('visible'), delay);
            } else {
              el.classList.add('visible');
            }

            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    animElements.forEach((el) => observer.observe(el));
  })();

  /* ----------------------------------------------------------
     8. MENU CARD HOVER EFFECTS
  ---------------------------------------------------------- */
  (function initMenuCardHover() {
    const cards = $$('.menu-card');
    if (!cards.length) return;

    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.classList.add('hovered');
      });

      card.addEventListener('mouseleave', () => {
        card.classList.remove('hovered');
      });
    });
  })();

  /* ----------------------------------------------------------
     9. BEST SELLER SLIDER
  ---------------------------------------------------------- */
  (function initBestSellerSlider() {
    const container = $('.bestseller-slider-wrapper');
    if (!container) return;

    const track = $('.bestseller-slider', container);
    const slides = $$('.bestseller-slide', container);
    const prevBtn = $('.bestseller-arrow.prev', container);
    const nextBtn = $('.bestseller-arrow.next', container);
    const dotsContainer = $('.bestseller-dots', container);
    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    let autoTimer = null;
    const AUTO_INTERVAL = 4000;
    let touchStartX = 0;
    let touchEndX = 0;
    let isPaused = false;

    const dots = dotsContainer ? $$('.bestseller-dot', dotsContainer) : [];

    function updateDots() {
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }

    function updateSlides() {
      const slide = slides[0];
      const slideWidth = slide ? slide.offsetWidth : 360;
      const gap = 24;
      track.style.transform = 'translateX(-' + currentIndex * (slideWidth + gap) + 'px)';

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentIndex);
      });

      updateDots();
    }

    function goToSlide(index) {
      currentIndex = ((index % slides.length) + slides.length) % slides.length;
      updateSlides();
    }

    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    function prevSlide() {
      goToSlide(currentIndex - 1);
    }

    function startAuto() {
      stopAuto();
      if (!isPaused) {
        autoTimer = setInterval(nextSlide, AUTO_INTERVAL);
      }
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAuto(); });

    if (dots.length) {
      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { goToSlide(i); startAuto(); });
      });
    }

    container.addEventListener('mouseenter', () => { isPaused = true; stopAuto(); });
    container.addEventListener('mouseleave', () => { isPaused = false; startAuto(); });

    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
      stopAuto();
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) nextSlide(); else prevSlide();
      }
      isPaused = false;
      startAuto();
    }, { passive: true });

    window.addEventListener('resize', debounce(updateSlides, 150));

    updateSlides();
    startAuto();
  })();

  /* ----------------------------------------------------------
     10. TIMELINE ANIMATION
  ---------------------------------------------------------- */
  (function initTimelineAnimation() {
    const steps = $$('.process-step');
    const line = $('.timeline-line');
    if (!steps.length) return;

    let activatedCount = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const step = entry.target;
            const index = steps.indexOf(step);

            // Stagger the activation
            setTimeout(() => {
              step.classList.add('active');
              activatedCount++;

              // Fill the connecting line
              if (line) {
                const pct = (activatedCount / steps.length) * 100;
                line.style.setProperty('--fill', pct + '%');
                line.style.height = pct + '%';
              }
            }, index * 200);

            observer.unobserve(step);
          }
        });
      },
      { threshold: 0.3 }
    );

    steps.forEach((step) => observer.observe(step));
  })();

  /* ----------------------------------------------------------
     11. ANIMATED COUNTERS
  ---------------------------------------------------------- */
  (function initAnimatedCounters() {
    const statNumbers = $$('.stat-number[data-target]');
    if (!statNumbers.length) return;

    const DURATION = 2000;

    function animateCounter(el) {
      const target = parseInt(el.getAttribute('data-target'), 10);
      if (isNaN(target)) return;

      const addPlus = el.hasAttribute('data-plus') || el.getAttribute('data-suffix') === '+';
      const suffix = el.getAttribute('data-suffix') || (addPlus ? '+' : '');
      let startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / DURATION, 1);
        const easedProgress = easeOutCubic(progress);
        const current = Math.floor(easedProgress * target);

        el.textContent = formatNumber(current) + (progress >= 1 ? suffix : '');

        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach((el) => observer.observe(el));
  })();

  /* ----------------------------------------------------------
     12. GALLERY FILTER & MASONRY
  ---------------------------------------------------------- */
  (function initGalleryFilter() {
    const filterBtns = $$('.gallery-filter-btn');
    const items = $$('.gallery-item[data-category]');
    if (!filterBtns.length || !items.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Update active tab
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Filter items
        items.forEach((item) => {
          const category = item.getAttribute('data-category');
          const show = filter === 'all' || category === filter;

          if (show) {
            item.style.display = '';
            // Trigger reflow then animate
            void item.offsetWidth;
            item.classList.remove('hidden');
            item.classList.add('show');
          } else {
            item.classList.remove('show');
            item.classList.add('hidden');
            // Hide after transition
            setTimeout(() => {
              if (item.classList.contains('hidden')) {
                item.style.display = 'none';
              }
            }, 400);
          }
        });
      });
    });

    // Lazy load gallery images
    const galleryImages = $$('.gallery-item img[data-src]');
    if (galleryImages.length) {
      const imgObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = entry.target;
              img.src = img.getAttribute('data-src');
              img.removeAttribute('data-src');
              img.addEventListener('load', () => img.classList.add('loaded'));
              imgObserver.unobserve(img);
            }
          });
        },
        { rootMargin: '200px' }
      );

      galleryImages.forEach((img) => imgObserver.observe(img));
    }
  })();

  /* ----------------------------------------------------------
     13. LIGHTBOX
  ---------------------------------------------------------- */
  (function initLightbox() {
    const galleryItems = $$('.gallery-item');
    if (!galleryItems.length) return;

    // Create lightbox markup if not already in DOM
    let lightbox = $('#lightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'lightbox';
      lightbox.className = 'lightbox';
      lightbox.innerHTML =
        '<div class="lightbox-overlay"></div>' +
        '<div class="lightbox-content">' +
        '  <button class="lightbox-close" aria-label="Close">&times;</button>' +
        '  <button class="lightbox-prev" aria-label="Previous">&#10094;</button>' +
        '  <img class="lightbox-image" src="" alt="Gallery image">' +
        '  <button class="lightbox-next" aria-label="Next">&#10095;</button>' +
        '</div>';
      document.body.appendChild(lightbox);
    }

    const overlay = $('.lightbox-overlay', lightbox);
    const closeBtn = $('.lightbox-close', lightbox);
    const prevBtn = $('.lightbox-prev', lightbox);
    const nextBtn = $('.lightbox-next', lightbox);
    const lbImage = $('.lightbox-image', lightbox);
    let currentLBIndex = 0;

    // Build list of image sources
    function getImageSrc(item) {
      const img = $('img', item);
      if (img) return img.getAttribute('data-full') || img.getAttribute('data-src') || img.src;
      return item.getAttribute('data-image') || '';
    }

    function openLightbox(index) {
      currentLBIndex = index;
      const src = getImageSrc(galleryItems[currentLBIndex]);
      lbImage.src = src;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    function showPrev() {
      currentLBIndex = (currentLBIndex - 1 + galleryItems.length) % galleryItems.length;
      lbImage.src = getImageSrc(galleryItems[currentLBIndex]);
    }

    function showNext() {
      currentLBIndex = (currentLBIndex + 1) % galleryItems.length;
      lbImage.src = getImageSrc(galleryItems[currentLBIndex]);
    }

    galleryItems.forEach((item, i) => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', (e) => {
        // Avoid triggering on filter buttons that might be children
        if (e.target.closest('.gallery-filter')) return;
        openLightbox(i);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (overlay) overlay.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', showPrev);
    if (nextBtn) nextBtn.addEventListener('click', showNext);

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      switch (e.key) {
        case 'Escape':
          closeLightbox();
          break;
        case 'ArrowLeft':
          showPrev();
          break;
        case 'ArrowRight':
          showNext();
          break;
      }
    });
  })();

  /* ----------------------------------------------------------
     14. INSTAGRAM GRID HOVER
  ---------------------------------------------------------- */
  (function initInstaHover() {
    const items = $$('.instagram-card');
    if (!items.length) return;

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => item.classList.add('hovered'));
      item.addEventListener('mouseleave', () => item.classList.remove('hovered'));
    });
  })();

  /* ----------------------------------------------------------
     15. TESTIMONIAL CAROUSEL
  ---------------------------------------------------------- */
  (function initTestimonialCarousel() {
    const container = $('.testimonial-carousel-wrapper');
    if (!container) return;

    const track = $('.testimonial-carousel', container);
    const cards = $$('.testimonial-card', container);
    const dotsContainer = $('.testimonial-dots', container) || $('.testimonial-dots');
    if (!cards.length) return;

    let currentIndex = 0;
    let autoTimer = null;
    const AUTO_INTERVAL = 5000;
    let isPaused = false;
    let touchStartX = 0;

    const dots = dotsContainer ? $$('.testimonial-dot', dotsContainer) : [];

    function goTo(index) {
      currentIndex = ((index % cards.length) + cards.length) % cards.length;

      if (track && cards[0]) {
        const cardWidth = cards[0].offsetWidth;
        track.style.transform = 'translateX(-' + currentIndex * cardWidth + 'px)';
      }

      dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
    }

    function next() {
      goTo(currentIndex + 1);
    }

    function startAuto() {
      stopAuto();
      if (!isPaused) autoTimer = setInterval(next, AUTO_INTERVAL);
    }

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    }

    function resetAuto() {
      stopAuto();
      startAuto();
    }

    if (dots.length) {
      dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      });
    }

    container.addEventListener('mouseenter', () => { isPaused = true; stopAuto(); });
    container.addEventListener('mouseleave', () => { isPaused = false; startAuto(); });

    container.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
      stopAuto();
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goTo(currentIndex + 1); else goTo(currentIndex - 1);
      }
      isPaused = false;
      startAuto();
    }, { passive: true });

    window.addEventListener('resize', debounce(() => {
      goTo(currentIndex);
    }, 150));

    goTo(0);
    startAuto();
  })();

  /* ----------------------------------------------------------
     16. CONTACT FORM
  ---------------------------------------------------------- */
  (function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Simple validation
      const fields = $$('input[required], textarea[required], select[required]', form);
      let valid = true;

      fields.forEach((field) => {
        field.classList.remove('error');
        const val = field.value.trim();

        if (!val) {
          valid = false;
          field.classList.add('error');
        }

        // Email check
        if (field.type === 'email' && val) {
          const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRe.test(val)) {
            valid = false;
            field.classList.add('error');
          }
        }

        // Phone check — at least 8 digits
        if ((field.type === 'tel' || field.name === 'phone') && val) {
          const digits = val.replace(/\D/g, '');
          if (digits.length < 8) {
            valid = false;
            field.classList.add('error');
          }
        }
      });

      if (!valid) return;

      // Build WhatsApp message from form data
      const formData = new FormData(form);
      let message = 'Halo Istana Babi Asap! Saya ingin menghubungi Anda.%0A';
      for (const [key, value] of formData.entries()) {
        message += key + ': ' + encodeURIComponent(value) + '%0A';
      }

      // Show success overlay
      const overlay = document.createElement('div');
      overlay.className = 'form-success-overlay';
      overlay.innerHTML =
        '<div class="form-success-card">' +
        '  <div class="success-icon">✓</div>' +
        '  <h3>Terima Kasih!</h3>' +
        '  <p>Thank you! We\'ll contact you via WhatsApp soon.</p>' +
        '  <a href="https://wa.me/6281217091401?text=' + message + '" target="_blank" rel="noopener" class="wa-link-btn">' +
        '    Chat via WhatsApp' +
        '  </a>' +
        '  <button class="close-success">Close</button>' +
        '</div>';
      document.body.appendChild(overlay);

      // Force reflow then show
      void overlay.offsetWidth;
      overlay.classList.add('active');

      // Close handlers
      const closeSuccess = () => {
        overlay.classList.remove('active');
        setTimeout(() => {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 400);
      };

      $('.close-success', overlay).addEventListener('click', closeSuccess);
      overlay.addEventListener('click', (ev) => {
        if (ev.target === overlay) closeSuccess();
      });

      form.reset();
      fields.forEach((f) => f.classList.remove('error'));
    });
  })();

  /* ----------------------------------------------------------
     17. FLOATING WHATSAPP WIDGET
  ---------------------------------------------------------- */
  (function initWhatsAppWidget() {
    const toggle = $('.whatsapp-toggle');
    const chatCard = $('.whatsapp-chat');
    if (!toggle) return;

    let firstAppear = true;

    // Auto-appear after 5 seconds
    setTimeout(() => {
      toggle.classList.add('visible');
      if (firstAppear) {
        toggle.classList.add('bounce');
        firstAppear = false;
        // Remove bounce class after animation
        setTimeout(() => toggle.classList.remove('bounce'), 1500);
      }
    }, 5000);

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (chatCard) {
        chatCard.classList.toggle('active');
        toggle.classList.toggle('active');
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (
        chatCard &&
        chatCard.classList.contains('active') &&
        !chatCard.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        chatCard.classList.remove('active');
        toggle.classList.remove('active');
      }
    });
  })();

  /* ----------------------------------------------------------
     18. SCROLL TO TOP
  ---------------------------------------------------------- */
  (function initScrollToTop() {
    const btn = $('.scroll-top');
    if (!btn) return;

    function checkVisibility() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      btn.classList.toggle('visible', scrollY > 500);
    }

    window.addEventListener('scroll', throttle(checkVisibility, 16), { passive: true });
    checkVisibility();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ----------------------------------------------------------
     19. EMBER / PARTICLE EFFECTS (Canvas)
  ---------------------------------------------------------- */
  (function initEmberCanvas() {
    const canvas = $('#ember-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let particles = [];
    const COLORS = ['#D46A1F', '#D83A2E', '#FFD700', '#FF8C00', '#FF6347'];

    function isMobile() {
      return window.innerWidth <= 768;
    }

    function getParticleCount() {
      return isMobile() ? 15 + Math.floor(Math.random() * 11) : 30 + Math.floor(Math.random() * 21);
    }

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    }

    function createParticle() {
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + Math.random() * 40,
        size: 1 + Math.random() * 3,
        speedY: 0.3 + Math.random() * 1.2,
        speedX: (Math.random() - 0.5) * 0.6,
        opacity: 0,
        maxOpacity: 0.3 + Math.random() * 0.6,
        fadeIn: true,
        life: 0,
        maxLife: 150 + Math.random() * 200,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    }

    function initParticles() {
      const count = getParticleCount();
      particles = [];
      for (let i = 0; i < count; i++) {
        const p = createParticle();
        p.y = Math.random() * canvas.height; // Spread initially
        p.life = Math.random() * p.maxLife;
        p.opacity = p.maxOpacity * 0.5;
        p.fadeIn = false;
        particles.push(p);
      }
    }

    function updateAndDraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;

        // Movement
        p.y -= p.speedY;
        p.x += p.speedX + Math.sin(p.life * 0.02) * 0.2;

        // Fade in/out
        const lifePct = p.life / p.maxLife;
        if (lifePct < 0.1) {
          p.opacity = (lifePct / 0.1) * p.maxOpacity;
        } else if (lifePct > 0.7) {
          p.opacity = ((1 - lifePct) / 0.3) * p.maxOpacity;
        } else {
          p.opacity = p.maxOpacity;
        }

        // Draw
        ctx.save();
        ctx.globalAlpha = clamp(p.opacity, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Glow
        ctx.shadowBlur = p.size * 3;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Reset if dead or offscreen
        if (p.life >= p.maxLife || p.y < -10) {
          particles[i] = createParticle();
        }
      }
    }

    function animate() {
      if (document.hidden) {
        animId = requestAnimationFrame(animate);
        return;
      }
      updateAndDraw();
      animId = requestAnimationFrame(animate);
    }

    // Visibility change
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !animId) {
        animate();
      }
    });

    resizeCanvas();
    initParticles();
    animate();

    window.addEventListener(
      'resize',
      debounce(() => {
        resizeCanvas();
        initParticles();
      }, 250)
    );
  })();

  /* ----------------------------------------------------------
     20. FOOTER CONSTELLATION EFFECT (Canvas)
  ---------------------------------------------------------- */
  (function initConstellationCanvas() {
    const canvas = $('#constellation-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let stars = [];
    const CONNECTION_DIST = 120;
    const STAR_COLORS = [
      'rgba(255,255,255,',
      'rgba(255,215,0,',
      'rgba(255,165,0,',
    ];

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth || canvas.parentElement.offsetWidth;
      canvas.height = canvas.offsetHeight || canvas.parentElement.offsetHeight;
    }

    function getStarCount() {
      return window.innerWidth <= 768 ? 25 : 40 + Math.floor(Math.random() * 21);
    }

    function createStar() {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 0.5 + Math.random() * 2,
        baseOpacity: 0.03 + Math.random() * 0.05,
        opacity: 0.03 + Math.random() * 0.05,
        twinkleSpeed: 0.005 + Math.random() * 0.015,
        twinklePhase: Math.random() * Math.PI * 2,
        colorIdx: Math.floor(Math.random() * STAR_COLORS.length),
      };
    }

    function initStars() {
      const count = getStarCount();
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push(createStar());
      }
    }

    function drawConstellation() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Overall subtle opacity
      ctx.globalAlpha = 1;

      const time = performance.now() * 0.001;

      // Update & draw stars
      stars.forEach((s) => {
        s.opacity =
          s.baseOpacity +
          Math.sin(time * s.twinkleSpeed * 10 + s.twinklePhase) * s.baseOpacity * 0.5;
        s.opacity = clamp(s.opacity, 0.02, 0.08);

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = STAR_COLORS[s.colorIdx] + s.opacity + ')';
        ctx.fill();
      });

      // Draw connections between nearby stars
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const lineOpacity = (1 - dist / CONNECTION_DIST) * 0.04;
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.strokeStyle = 'rgba(255,255,255,' + lineOpacity + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animate() {
      if (document.hidden) {
        animId = requestAnimationFrame(animate);
        return;
      }
      drawConstellation();
      animId = requestAnimationFrame(animate);
    }

    resizeCanvas();
    initStars();
    animate();

    window.addEventListener(
      'resize',
      debounce(() => {
        resizeCanvas();
        initStars();
      }, 250)
    );

    // Easter egg — hover footer for 3+ seconds
    const footer = canvas.closest('footer') || canvas.parentElement;
    if (footer) {
      let hoverTimer = null;
      const easterEgg = $('.easter-egg', footer) || (() => {
        const el = document.createElement('div');
        el.className = 'easter-egg';
        el.textContent = 'Designed & Engineered by BenchCode Dev';
        el.style.cssText =
          'position:absolute;bottom:12px;left:50%;transform:translateX(-50%);' +
          'color:rgba(255,255,255,0.6);font-size:11px;letter-spacing:1px;' +
          'opacity:0;transition:opacity 0.6s ease;pointer-events:none;z-index:10;white-space:nowrap;';
        footer.style.position = footer.style.position || 'relative';
        footer.appendChild(el);
        return el;
      })();

      let fadeOutTimer = null;

      footer.addEventListener('mouseenter', () => {
        clearTimeout(fadeOutTimer);
        hoverTimer = setTimeout(() => {
          easterEgg.style.opacity = '1';

          // Auto-fade after 3 seconds
          fadeOutTimer = setTimeout(() => {
            easterEgg.style.opacity = '0';
          }, 3000);
        }, 3000);
      });

      footer.addEventListener('mouseleave', () => {
        clearTimeout(hoverTimer);
        easterEgg.style.opacity = '0';
      });
    }
  })();

  /* ----------------------------------------------------------
     21. SMOOTH SCROLL (all # links)
  ---------------------------------------------------------- */
  (function initSmoothScroll() {
    const navHeight = navbar ? navbar.offsetHeight : 0;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const offset = navHeight + 10;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  })();

  /* ----------------------------------------------------------
     22. LAZY LOAD IMAGES (generic)
  ---------------------------------------------------------- */
  (function initLazyLoad() {
    const lazyImages = $$('img[data-src]:not(.gallery-item img)');
    if (!lazyImages.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.getAttribute('data-src');
            img.removeAttribute('data-src');
            img.addEventListener('load', () => img.classList.add('loaded'));
            observer.unobserve(img);
          }
        });
      },
      { rootMargin: '300px' }
    );

    lazyImages.forEach((img) => observer.observe(img));
  })();

  /* ----------------------------------------------------------
     PASSIVE EVENT LISTENER DETECTION
     (For environments that support it)
  ---------------------------------------------------------- */
  let supportsPassive = false;
  try {
    const opts = Object.defineProperty({}, 'passive', {
      get: function () {
        supportsPassive = true;
        return true;
      },
    });
    window.addEventListener('testPassive', null, opts);
    window.removeEventListener('testPassive', null, opts);
  } catch (e) {
    /* passive not supported */
  }

}); // END DOMContentLoaded
