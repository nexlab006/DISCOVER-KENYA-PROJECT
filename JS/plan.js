document.addEventListener("DOMContentLoaded", () => {

  // ---------- 1. MOBILE MENU ----------
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // ---------- 2. TRIP FORM ----------
  const form = document.getElementById("tripForm");
  const statusMessage = document.getElementById("successMessage");

  // Shows (or clears) the error under one field
  function setError(id, message) {
    document.getElementById(id + "Error").textContent = message;
    document.getElementById(id).classList.toggle("invalid", message !== "");
  }

  // Shows a message to the visitor. type is "success" or "error"
  function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.hidden = false;
    statusMessage.classList.toggle("error-message", type === "error");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // stops the page from reloading

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();

    // Check the three required fields
    setError("firstName", firstName ? "" : "First name is required.");
    setError("lastName", lastName ? "" : "Last name is required.");
    setError("email", email.includes("@") && email.includes(".") ? "" : "Please enter a valid email address.");

    // If a field is wrong, stop here
    if (form.querySelector(".invalid")) {
      showStatus("Please correct the highlighted fields before submitting.", "error");
      return;
    }

    // Collect the form data
    const data = {
      firstName: firstName,
      lastName: lastName,
      email: email,
      travelDate: document.getElementById("travelDate").value,
      travellers: document.getElementById("travellers").value,
      message: document.getElementById("message").value.trim(),
    };

    // Send it to the server
    try {
      const response = await fetch("http://localhost:3000/api/plan-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.ok) {
        form.reset();
        showStatus(result.message, "success");
      } else {
        showStatus(result.message, "error");
      }
    } catch (error) {
      showStatus("Unable to reach the server. Make sure it is running, or email us at discoverkenya@gmail.com.", "error");
    }
  });

});