// main.js
// Smooth scrolling with easing, mobile nav toggle and scroll reveal with stagger

// ---- footer year ----
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---- Smooth scroll function (easeInOutQuad) ----
function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function smoothScrollTo(targetY, duration = 650) {
  const startY = window.scrollY || window.pageYOffset;
  const diff = targetY - startY;
  let start;

  function step(timestamp) {
    if (!start) start = timestamp;
    const time = timestamp - start;
    const t = Math.min(1, time / duration);
    const eased = easeInOutQuad(t);
    window.scrollTo(0, Math.round(startY + diff * eased));
    if (time < duration) {
      window.requestAnimationFrame(step);
    }
  }
  window.requestAnimationFrame(step);
}

// intercept internal links for custom smooth scroll
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (href === '#' || href === '#!') return;
  const targetId = href.slice(1);
  const target = document.getElementById(targetId);
  if (target) {
    e.preventDefault();
    // compute offset to respect sticky header height
    const header = document.querySelector('.site-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const rect = target.getBoundingClientRect();
    const targetY = window.scrollY + rect.top - Math.min(headerHeight, 80) - 12; // subtle offset
    smoothScrollTo(targetY, 680);
    // if mobile menu open, close it
    closeMobileMenuIfOpen();
  }
});

// ---- Mobile nav toggle (hamburger -> X) ----
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

function openMobileMenu() {
  navToggle.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  mobileMenu.classList.add('open');
  mobileMenu.setAttribute('aria-hidden', 'false');
  // disable body scroll optionally
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function toggleMobileMenu() {
  if (navToggle.classList.contains('open')) closeMobileMenu();
  else openMobileMenu();
}

function closeMobileMenuIfOpen(){
  if (navToggle && navToggle.classList.contains('open')) closeMobileMenu();
}

if (navToggle) {
  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMobileMenu();
  });
  // close on outside click
  document.addEventListener('click', (e) => {
    const within = e.target.closest('.mobile-menu') || e.target.closest('.hamburger');
    if (!within) closeMobileMenuIfOpen();
  });
}

// Also close when a mobile link is clicked (they will also smooth scroll via link handler)
// links inside the mobile menu - use the actual container id/class in the markup
Array.from(document.querySelectorAll('#mobileMenu a')).forEach(a => {
  a.addEventListener('click', () => setTimeout(closeMobileMenu, 350));
});

// close mobile menu with Escape key for accessibility
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenuIfOpen();
  }
});

// ---- Scroll reveal with IntersectionObserver + stagger ----
const reveals = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // compute an index for staggering by counting previous siblings with .reveal
        const all = Array.from(document.querySelectorAll('.reveal'));
        const index = all.indexOf(entry.target);
        // assign CSS var to control transition-delay
        entry.target.style.setProperty('--stagger-index', index);
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -10px 0px'
  });

  reveals.forEach(el => io.observe(el));
} else {
  // Fallback: show all
  reveals.forEach((el, i) => {
    el.style.setProperty('--stagger-index', i);
    el.classList.add('active');
  });
}

// ---- Apply random pastel backgrounds and small hover rotation to FAQ items ----
function hexToRgb(hex) {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, function(m, r, g, b) {
    return r + r + g + g + b + b;
  });
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function applyPastelColorsToFaq() {
  const palette = [
    '#fff3b0', // pastel yellow
    '#e6f7d8', // pastel green
    '#dff3ff', // pastel blue
    '#ffe6f0', // pastel pink
    '#fff0d9', // pastel peach
    '#e9f5ee', // mint
    '#f3e8ff', // lavender
    '#f7f1e6'  // warm cream
  ];

  const items = document.querySelectorAll('.faq-item');
  items.forEach((el, idx) => {
    const color = palette[idx % palette.length];
    el.style.background = `linear-gradient(180deg, ${color} 0%, rgba(255,255,255,0.92) 100%)`;
    const rgb = hexToRgb(color) || {r:255,g:255,b:255};
    const lum = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    el.style.color = lum > 0.7 ? '#111827' : '#0f172a';
    const rot = (Math.random() * 6 - 3).toFixed(2) + 'deg';
    el.style.setProperty('--faq-rot', rot);
    el.style.border = `1px solid rgba(16,24,40,0.04)`;
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyPastelColorsToFaq);
} else {
  applyPastelColorsToFaq();
}

// ---- Improve perceived scroll (reduce abrupt flicker on load) ----
window.addEventListener('load', () => {
  // ensure header height accounted if the page loaded with a hash
  if (location.hash) {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      const header = document.querySelector('.site-header');
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const rect = target.getBoundingClientRect();
      const targetY = window.scrollY + rect.top - Math.min(headerHeight, 80) - 12;
      // small instant scroll without animation to align then animate into view
      window.scrollTo(0, targetY);
    }
  }
});
