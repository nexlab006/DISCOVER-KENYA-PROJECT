document.addEventListener('DOMContentLoaded', () => {

  // ========== 1. Mobile Menu ==========
  const menuButton = document.getElementById('menuButton');
  const mainMenu = document.getElementById('mainMenu');

  if (menuButton && mainMenu) {
    menuButton.addEventListener('click', () => {
      const isOpen = mainMenu.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', isOpen);
      menuButton.textContent = isOpen ? '✕' : '☰';
    });

    // Close menu when clicking a link
    mainMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainMenu.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.textContent = '☰';
      });
    });
  }

  // ========== 2. Sticky Header (adds "scrolled" after 80px) ==========
  const header = document.querySelector('.site-header');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 80);
  }

  updateHeader(); // run once on load, in case the page opens already scrolled
  window.addEventListener('scroll', updateHeader);

  // ========== 3. Scroll Animations (fade-up) ==========
  const animatedElements = document.querySelectorAll(
    '.welcome, .destinations, .difference, .cta, .card, .point'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  animatedElements.forEach(el => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });

  // ========== 4. Subtle Parallax on Hero Image ==========
  const hero = document.querySelector('.hero');

  if (hero) {
    window.addEventListener('scroll', () => {
      // Moves the image slowly, and stops at 60px so no gap appears
      const rate = Math.min(window.scrollY * 0.3, 60);
      hero.style.backgroundPositionY = `calc(50% + ${rate}px)`;
    });
  }

  // ========== 5. Smooth Scroll for Anchor Links ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length < 2) return; // ignore a bare "#"

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ========== 6. Dynamic Year in Footer ==========
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

});