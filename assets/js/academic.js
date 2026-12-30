(() => {
  'use strict';

  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('icon-sun');
  const iconMoon = document.getElementById('icon-moon');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
  }

  // ---------- Theme Toggle ----------
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (iconSun && iconMoon) {
      iconSun.hidden = theme !== 'dark';
      iconMoon.hidden = theme === 'dark';
    }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  const savedTheme = localStorage.getItem('cbyan_academic_theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('cbyan_academic_theme', next);
      applyTheme(next);
    });
  }

  // ---------- Copy Helpers ----------
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg);
    } catch {
      showToast('Copy failed — please copy manually');
    }
  }

  // ---------- BibTeX Toggle & Copy ----------
  document.querySelectorAll('.bibtex-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const box = targetId ? document.getElementById(targetId) : null;
      if (!box) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      box.hidden = expanded;
    });
  });

  document.querySelectorAll('.copy-bib-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pre = btn.closest('.bibtex-box')?.querySelector('pre');
      if (pre) copyText(pre.textContent.trim(), 'BibTeX copied');
    });
  });

  // ---------- Subtle Liquid Glass Cursor Glint on Main Sheet ----------
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheet = document.querySelector('.glass-sheet');
  if (!prefersReduced && sheet) {
    sheet.addEventListener('pointermove', (e) => {
      const rect = sheet.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      sheet.style.setProperty('--mx', `${x.toFixed(1)}%`);
      sheet.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  }

  // ---------- Active Nav Spy ----------
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
  }
})();
