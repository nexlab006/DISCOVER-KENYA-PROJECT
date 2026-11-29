/* ==========================================================
   DISCOVER KENYA - destinations.js
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ---------- 1. MOBILE MENU ----------
  const menuButton = document.querySelector(".menu-button");
  const mainMenu = document.querySelector("#mainMenu");

  menuButton.addEventListener("click", () => {
    mainMenu.classList.toggle("open");
  });

  // ---------- 2. CARDS FADE IN WHEN YOU SCROLL TO THEM ----------
  const cards = document.querySelectorAll(".card");

  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  cards.forEach((card) => {
    cardObserver.observe(card);
  });

});