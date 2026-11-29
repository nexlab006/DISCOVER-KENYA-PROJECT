/* ==========================================================
   DISCOVER KENYA - experiences.js
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ---------- 1. MENU MOBILE ----------
  const menuButton = document.querySelector(".menu-button");
  const mainMenu = document.querySelector("#mainMenu");

  if (menuButton && mainMenu) {
    menuButton.addEventListener("click", () => {
      mainMenu.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", mainMenu.classList.contains("open"));
    });
  }

  // ---------- 2. ANIMATION DES CARTES AU SCROLL ----------
  const cards = document.querySelectorAll(".card");

  if (cards.length > 0) {
    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add("visible");
          }, index * 100);
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    cards.forEach((card) => {
      card.style.opacity = "0";
      card.style.transform = "translateY(40px)";
      card.style.transition = "opacity 0.55s ease, transform 0.55s ease";
      cardObserver.observe(card);
    });
  }

  // ---------- 3. ANIMATION DE LA TIMELINE ----------
  const events = document.querySelectorAll(".event");

  if (events.length > 0) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    events.forEach((event, index) => {
      event.style.opacity = "0";
      event.style.transform = "translateX(-30px)";
      event.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
      timelineObserver.observe(event);
    });
  }

  // ---------- 4. TITRE HERO ----------
  const heroTitle = document.querySelector(".hero-text h1");
  if (heroTitle) {
    heroTitle.style.opacity = "0";
    heroTitle.style.transform = "translateY(25px)";
    heroTitle.style.transition = "all 0.7s ease";

    setTimeout(() => {
      heroTitle.style.opacity = "1";
      heroTitle.style.transform = "translateY(0)";
    }, 150);
  }

  // ---------- 5. SECTION "A DAY IN THE WILD" ----------
  const daySection = document.querySelector(".day");
  if (daySection) {
    const dayObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          dayObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    daySection.style.opacity = "0";
    daySection.style.transform = "translateY(30px)";
    daySection.style.transition = "all 0.7s ease";
    dayObserver.observe(daySection);
  }

  // ---------- 6. BOUTON CTA ----------
  const ctaButton = document.querySelector(".cta-button");
  if (ctaButton) {
    ctaButton.style.transition = "transform 0.3s ease";
    setInterval(() => {
      ctaButton.style.transform = "scale(1.06)";
      setTimeout(() => {
        ctaButton.style.transform = "scale(1)";
      }, 280);
    }, 3500);
  }

  // ---------- 7. CLASSES CSS POUR LES ANIMATIONS ----------
  const style = document.createElement("style");
  style.textContent = `
    .card.visible,
    .event.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    .event.visible {
      transform: translateX(0) !important;
    }
  `;
  document.head.appendChild(style);

});