// Basic DOM helpers
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// 1) Theme toggle persisted in localStorage
const themeToggle = $('#themeToggle');

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(t === 'dark'));
    themeToggle.textContent = t === 'dark' ? '☀️' : '🌑';
  }
  localStorage.setItem('theme', t);
}

// Scroll-based image zoom: images are slightly zoomed when near center,
// and smoothly scale down as they move away. This mimics Apple-like
// hero behavior on scroll.
function initScrollImageZoom() {
  let ticking = false;

  function updateImageScales() {
    document.querySelectorAll('.slides img').forEach(img => {
      // Prefer visible image (only visible images are displayed)
      if (img.style.display === 'none') return;
      const rect = img.getBoundingClientRect();
      if (rect.height === 0 && rect.width === 0) return;
      const imgCenter = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      const dist = imgCenter - viewportCenter; // signed distance
      const maxDist = window.innerHeight / 2 + rect.height / 2;
      const t = Math.min(Math.abs(dist) / maxDist, 1);
      const maxScale = 1.12; // stronger zoom when centered
      const minScale = 1.00;
      const scale = maxScale - (maxScale - minScale) * t;
      // Add a subtle translateY parallax opposite to scroll direction
      const translateY = Math.max(Math.min(dist * 0.06, 30), -30);
      img.style.transform = `translateY(${translateY}px) scale(${scale})`;
    });
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateImageScales);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(updateImageScales));

  // initial call
  requestAnimationFrame(updateImageScales);
}

// Add a small helper so theme changes animate smoothly on toggle
// We add `theme-transition` class briefly (CSS does the actual animation)
function animateThemeChange(doChange) {
  // If user prefers reduced motion, skip animation
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    doChange();
    return;
  }

  document.documentElement.classList.add('theme-transition');
  // trigger theme change right away so the CSS transition applies
  try { doChange(); } catch (e) { console.error(e); }
  // remove helper class after the transition duration
  window.setTimeout(() => document.documentElement.classList.remove('theme-transition'), 350);
}

const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
setTheme(savedTheme);
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    animateThemeChange(() => setTheme(current === 'dark' ? 'light' : 'dark'));
  });
}

// 2) Year
document.getElementById('year').textContent = new Date().getFullYear();

// 3) Menu toggle for small screens
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle?.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  nav.style.display = expanded ? '' : 'block';
});

// 4) Scroll-spy: highlight active nav link as sections come into view
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');

  function updateActiveLink() {
    let currentSection = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;

      // Check if section is near the top of viewport (within 200px from top)
      if (window.scrollY >= sectionTop - 200) {
        currentSection = section.getAttribute('id');
      }
    });

    // Remove active class from all links and add to current
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === '#' + currentSection) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Update on scroll with throttling
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateActiveLink();
        ticking = false;
      });
    }
  });

  // Initial call
  updateActiveLink();
}

// Initialize scroll spy when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollSpy);
} else {
  initScrollSpy();
}

// PROJECT DATA -- add/replace with your real project images / links
const projects = [
  {
    id: '1',
    title: 'ART App Prototype',
    images: [
      'images/project1-1.jpg',

    ],
    description: 'A collaborative project centered on creating a high-fidelity Figma prototype for an ART (Autonomous Rapid Transit) application. The design integrates booking features, live schedules and route displays.',
    live: 'https://www.figma.com/proto/LJw0dnPFcEWcl1oG9bpkTl/Project-UI-UX?node-id=285-680&p=f&t=vEbR6Kibh8gu9r7P-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=285%3A680',
    // Project 1: no download file (download button will be hidden)
    download: null
  },
  {
    id: '2',
    title: 'Car Rental Web App Project',
    images: [
      'images/project2-1.jpg',
      'images/project2-2.jpg',
      'images/project2-3.jpg',
      'images/project2-4.jpg'
    ],
    description: 'A single page web application that demonstrates dynamic UI, responsive layout and a small data visualization component.',
    live: '#',
    download: 'download/project2.zip'
  },
  {
    id: '3',
    title: 'Food Catalog Mobile App',
    images: [
      'images/project3-1.jpg',
      'images/project3-2.jpg'
    ],
    description: 'Mobile-first interface design with accessible navigation and polished micro-interactions — exported from Figma and prototyped in Flutter.',
    live: '#',
    download: 'download/food-catalog.apk'
  }
  ,
  {
    id: '4',
    title: 'Catch The Pembalak Game using OpengGL',
    images: [
      'images/project4-1.png',
      'images/project4-2.png'
    ],
    description: [
      'Catch the Pembalak is a group project created for the Computer Gaming course, designed with the goal of blending classic gameplay with a meaningful environmental message. Inspired by the iconic mechanics of Donkey Kong, the game challenges players to climb upward while avoiding moving logs that act as dynamic obstacles. Any collision with these logs sends the player back to the starting point at the bottom, adding tension and requiring careful timing and strategy.',
      '',
      'The core mission of the game is to catch the Pembalak—an illegal logger—who is responsible for ongoing deforestation in the area. By reaching the top and stopping the logger, players symbolically take action against harmful logging activities. The theme of the project emphasizes environmental awareness, encouraging players to understand the consequences of illegal logging and the importance of protecting forests. Through its retro-inspired gameplay and purposeful storytelling, Catch the Pembalak aims to offer an engaging experience while promoting sustainability and environmental responsibility.'
    ],
    live: '#',
    download: 'download/ProjectGame.zip'
  },
  {
    id: '5',
    title: 'Placeholder Project 5',
    images: ['images/placeholder-2.jpg'],
    description: 'try testing placeholder project description.',
    live: '#',
    download: null
  }
];

// 4) Project Grid Rendering - render each project in its own card
const projectsGrid = $('#projectsGrid');
const modal = $('#projectModal');
const modalTitle = $('#modalTitle');
const modalDescription = $('#modalDescription');
const modalLiveLink = $('#modalLiveLink');
const modalDownloadLink = $('#modalDownloadLink');
const modalCloseBtn = $('#modalClose');
if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => modal?.close && modal.close());

function renderProjectsGrid() {
  if (!projectsGrid) return;

  // If there are already project cards in the HTML (static content),
  // don't re-render from the `projects` array. This allows editing
  // project content directly in `index.html` while keeping JS for
  // behaviors (sliders, buttons).
  if (projectsGrid.querySelector('.project-card')) {
    // initialize slider behavior for static cards
    setupSliders();
    return;
  }
  // Helper: basic HTML-escape to avoid accidental injection
  const escapeHtml = s => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatDescription = (d) => {
    if (Array.isArray(d)) {
      return d.map(p => `<p class="project-description">${escapeHtml(p)}</p>`).join('');
    }
    const s = String(d || '');
    // split by double newlines or single newlines
    const parts = s.split(/\n\n|\n/).map(part => part.trim()).filter(Boolean);
    if (parts.length <= 1) return `<p class="project-description">${escapeHtml(s)}</p>`;
    return parts.map(p => `<p class="project-description">${escapeHtml(p)}</p>`).join('');
  };

  projectsGrid.innerHTML = projects.map(p => {
    const descHtml = formatDescription(p.description);

    return `
    <article class="project-card" data-id="${p.id}">
      <h3>${escapeHtml(p.title)}</h3>
      
      <!-- Image slider -->
      <div class="slider" data-project-id="${p.id}">
        <div class="slides">
          ${p.images.map((src, idx) => `<img class="slide ${idx === 0 ? 'visible' : ''}" src="${escapeHtml(src)}" alt="${escapeHtml(p.title)} - ${idx + 1}">`).join('')}
        </div>
        ${p.images.length > 1 ? '<button class="prev">&#10094;</button><button class="next">&#10095;</button>' : ''}
      </div>

      ${descHtml}

      <div class="card-actions">
        ${p.live && p.live !== '#' ? `<a class="btn small" href="${escapeHtml(p.live)}" target="_blank" rel="noopener">Live</a>` : ''}
        ${p.download ? `<a class="btn outline small" href="${escapeHtml(p.download)}" download>Download</a>` : ''}
      </div>
    </article>
  `}).join('');

  // Initialize sliders and scroll-based image zoom
  // Move card actions into slider for overlay behavior, then init sliders and zoom
  moveActionsIntoSlider();
  setupSliders();
  initScrollImageZoom();
}

// Move `.card-actions` into the corresponding `.slider` so actions can overlay the image.
function moveActionsIntoSlider() {
  document.querySelectorAll('.project-card').forEach(card => {
    const slider = card.querySelector('.slider');
    const actions = card.querySelector('.card-actions');
    if (slider && actions && !slider.contains(actions)) {
      // move actions into slider as last child
      slider.appendChild(actions);
    }
  });
}

// Extract slider setup so it can be used for both dynamically-rendered
// and statically-declared project cards.
function setupSliders() {
  document.querySelectorAll('.slider').forEach(slider => {
    const projectId = slider.getAttribute('data-project-id');
    const p = projects.find(x => String(x.id) === projectId) || {};
    if (!p || !slider.querySelector('.slides')) return;

    const slides = slider.querySelector('.slides');
    const prevBtn = slider.querySelector('.prev');
    const nextBtn = slider.querySelector('.next');
    const imgs = Array.from(slides.querySelectorAll('.slide'));
    let currentIndex = 0;

    // Let images control height via CSS; JS only toggles visibility
    function showIndex(i) {
      if (!imgs || !imgs.length) return;
      const to = (i + imgs.length) % imgs.length;
      imgs.forEach((im, idx) => im.classList.toggle('visible', idx === to));
      currentIndex = to;
    }

    // Remove any previous handlers
    if (slider._mouseenterHandler) slider.removeEventListener('mouseenter', slider._mouseenterHandler);
    if (slider._mouseleaveHandler) slider.removeEventListener('mouseleave', slider._mouseleaveHandler);
    if (slider._autoTimer) clearInterval(slider._autoTimer);

    if (imgs.length <= 1) return;

    // Start auto-cycle (8 seconds interval)
    const AUTO_INTERVAL = 8000;
    slider._autoTimer = setInterval(() => showIndex(currentIndex + 1), AUTO_INTERVAL);

    // Pause auto-cycle while hovering, resume on leave
    slider._mouseenterHandler = () => {
      if (slider._autoTimer) { clearInterval(slider._autoTimer); slider._autoTimer = null; }
    };

    slider._mouseleaveHandler = () => {
      if (!slider._autoTimer) slider._autoTimer = setInterval(() => showIndex(currentIndex + 1), AUTO_INTERVAL);
    };

    slider.addEventListener('mouseenter', slider._mouseenterHandler);
    slider.addEventListener('mouseleave', slider._mouseleaveHandler);

    if (prevBtn) {
      prevBtn.onclick = () => {
        showIndex(currentIndex - 1);
        if (slider._autoTimer) { clearInterval(slider._autoTimer); slider._autoTimer = null; }
        slider._autoTimer = setInterval(() => showIndex(currentIndex + 1), AUTO_INTERVAL);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = () => {
        showIndex(currentIndex + 1);
        if (slider._autoTimer) { clearInterval(slider._autoTimer); slider._autoTimer = null; }
        slider._autoTimer = setInterval(() => showIndex(currentIndex + 1), AUTO_INTERVAL);
      };
    }
  });
}

// Render projects on load
renderProjectsGrid();

// 5) Contact form validation + store last message (JS feature #3)
const contactForm = $('#contactForm');
const status = $('#contactStatus');
if (contactForm) {
  // populate from localStorage
  const saved = JSON.parse(localStorage.getItem('lastMessage') || 'null');
  if (saved) {
    $('#name').value = saved.name || '';
    $('#email').value = saved.email || '';
    $('#message').value = saved.message || '';
  }

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();

    if (name.length < 2) { status.textContent = 'Please enter your name (min 2 characters).'; $('#name').focus(); return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { status.textContent = 'Please enter a valid email.'; $('#email').focus(); return; }

    status.textContent = "Sending...";

    emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
      from_name: name,
      reply_to: email,
      message: message
    })
      .then(function () {
        status.textContent = "Message sent! Check your email.";
        contactForm.reset();
      }, function (error) {
        status.textContent = "Failed to send. Try again.";
        console.error("EmailJS error:", error);
      });
  });
}

// 6) Keyboard accessibility: allow Esc to close modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal && modal.open) modal.close();
});
