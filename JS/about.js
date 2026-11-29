      
document.addEventListener("DOMContentLoaded", () => {

  // ---------- 1. MOBILE MENU ----------
  const menuButton = document.querySelector(".menu-button");
  const mainMenu = document.querySelector("#mainMenu");

  menuButton.addEventListener("click", () => {
    mainMenu.classList.toggle("open");
  });

  // ---------- 2. CONTACT FORM CHECK ----------
  const form = document.querySelector("form");

  form.addEventListener("submit", (e) => {
    const fields = form.querySelectorAll(".field input, .field textarea");
    let isValid = true;

    fields.forEach((field) => {
      const errorText = field.parentElement.querySelector(".error");
      const value = field.value.trim();

      // Clear the old error first
      field.classList.remove("invalid");
      errorText.textContent = "";

      // Check 1: required field is empty
      if (field.required && value === "") {
        isValid = false;
        field.classList.add("invalid");
        errorText.textContent = "This field is required.";
      }
      // Check 2: the email has no @ or no dot
      else if (field.type === "email" && value !== "" && (!value.includes("@") || !value.includes("."))) {
        isValid = false;
        field.classList.add("invalid");
        errorText.textContent = "Please enter a valid email.";
      }
    });

    // If something is wrong, stop the form from being sent.
    // If everything is correct, the form is sent to Formspree.
    if (!isValid) {
      e.preventDefault();
    }
  });

});
