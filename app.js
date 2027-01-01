/**
 * Studio Meridian - Homepage interactions
 * Handles: sticky header, mobile nav, smooth scroll, reveal animations,
 * stat counters, contact form validation, footer year, back-to-top.
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const backToTop = document.getElementById('back-to-top');
  const yearEl = document.getElementById('footer-year');
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------- Header scroll -------------------- */
  const onScroll = () => {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    header.classList.toggle('scrolled', scrolled);
  };

  /* -------------------- Mobile nav -------------------- */
  const openNav = () => {
    if (!navToggle || !navMenu) return;
    navToggle.classList.add('is-open');
    navMenu.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  };

  const closeNav = () => {
    if (!navToggle || !navMenu) return;
    navToggle.classList.remove('is-open');
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('is-open');
      if (isOpen) closeNav();
      else openNav();
    });

    // Close when clicking a nav link
    navMenu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeNav();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Reset nav state when resizing to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 860) {
          closeNav();
        }
      }, 100);
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.classList.contains('is-open')) return;
      const withinHeader = header && header.contains(e.target);
      if (!withinHeader) {
        closeNav();
      }
    });
  }

  /* -------------------- Smooth scroll with header offset -------------------- */
  const getHeaderOffset = () => (header ? header.offsetHeight : 0);

  const smoothScrollTo = (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - getHeaderOffset() - 16;
    const y = Math.max(top, 0);
    if (prefersReducedMotion()) {
      window.scrollTo(0, y);
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
      // Update hash without jump
      history.pushState(null, '', href);
    });
  });

  /* -------------------- Active nav link on scroll -------------------- */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));

  const updateActiveLink = () => {
    const offset = getHeaderOffset() + 120;
    let currentId = '';
    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', match);
    });
  };

  /* -------------------- Reveal on scroll -------------------- */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  const showReveal = (el) => {
    el.classList.add('is-visible');
  };

  if (prefersReducedMotion()) {
    revealElements.forEach(showReveal);
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showReveal(entry.target);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach(showReveal);
  }

  /* -------------------- Stat counters -------------------- */
  const counters = Array.from(document.querySelectorAll('.stat-value[data-count]'));
  const formatNumber = (n) => Math.floor(n).toString();

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (Number.isNaN(target)) return;
    if (prefersReducedMotion()) {
      el.textContent = formatNumber(target);
      return;
    }
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target);
      }
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion()) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach((counter) => {
      counter.textContent = '0';
      counterObserver.observe(counter);
    });
  } else {
    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      counter.textContent = Number.isNaN(target) ? '0' : String(target);
    });
  }

  /* -------------------- Contact form validation -------------------- */
  const getField = (name) => form ? form.querySelector(`[name="${name}"]`) : null;
  const getError = (id) => document.getElementById(id);

  const validators = {
    name: (value) => {
      const v = value.trim();
      if (!v) return 'Please enter your name.';
      if (v.length < 2) return 'Please enter a full name.';
      return '';
    },
    email: (value) => {
      const v = value.trim();
      if (!v) return 'Please enter your email address.';
      // Simple, practical email check
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(v)) return 'Please enter a valid email address (like you@example.com).';
      return '';
    },
    message: (value) => {
      const v = value.trim();
      if (!v) return 'Please tell us a bit about your project.';
      if (v.length < 15) return 'Please add a few more details (at least 15 characters).';
      return '';
    }
  };

  const showError = (field, message) => {
    if (!field) return;
    const errorEl = getError('error-' + field.name);
    if (errorEl) errorEl.textContent = message;
    if (message) {
      field.classList.add('has-error');
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.classList.remove('has-error');
      field.removeAttribute('aria-invalid');
    }
  };

  const validateField = (name) => {
    const field = getField(name);
    if (!field) return true;
    const validator = validators[name];
    if (!validator) return true;
    const message = validator(field.value);
    showError(field, message);
    return message === '';
  };

  const clearFeedback = () => {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  };

  const showFeedback = (message, type) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = 'form-feedback is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
  };

  if (form) {
    // Real-time validation on blur, clear on input
    ['name', 'email', 'message'].forEach((name) => {
      const field = getField(name);
      if (!field) return;
      field.addEventListener('blur', () => validateField(name));
      field.addEventListener('input', () => {
        if (field.classList.contains('has-error')) {
          validateField(name);
        }
        if (feedback && feedback.classList.contains('is-visible')) {
          clearFeedback();
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearFeedback();

      const nameOk = validateField('name');
      const emailOk = validateField('email');
      const messageOk = validateField('message');
      const ok = nameOk && emailOk && messageOk;

      if (!ok) {
        showFeedback('Please fix the highlighted fields and try again.', 'error');
        const firstInvalid = form.querySelector('.has-error');
        if (firstInvalid) firstInvalid.focus({ preventScroll: false });
        return;
      }

      const submitBtn = form.querySelector('.btn-submit');
      const submitText = form.querySelector('.btn-submit-text');
      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = 'Sending...';

      // Simulate a send (no backend). Keep it honest.
      window.setTimeout(() => {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = 'Send message';

        const nameValue = (getField('name').value || '').trim().split(/\s+/)[0] || 'there';
        showFeedback(
          'Thank you, ' + nameValue + '. Your message is ready to go — because this is a demo, please email us directly at hello@studiomeridian.com and we\'ll get back to you soon.',
          'success'
        );

        form.reset();
        ['name', 'email', 'message'].forEach((name) => {
          const field = getField(name);
          if (field) {
            field.classList.remove('has-error');
            field.removeAttribute('aria-invalid');
          }
          const err = getError('error-' + name);
          if (err) err.textContent = '';
        });
      }, 700);
    });
  }

  /* -------------------- Back to top -------------------- */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      if (prefersReducedMotion()) {
        window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* -------------------- Footer year -------------------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------- Init -------------------- */
  const onScrollPassive = () => {
    onScroll();
    updateActiveLink();
  };

  window.addEventListener('scroll', onScrollPassive, { passive: true });
  window.addEventListener('load', () => {
    onScroll();
    updateActiveLink();
  });

  // Initial run
  onScroll();
  updateActiveLink();

  // Handle initial hash (e.g. page opened with #contact)
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      // Delay slightly so layout settles
      window.setTimeout(() => smoothScrollTo(target), 60);
    }
  }
})();
