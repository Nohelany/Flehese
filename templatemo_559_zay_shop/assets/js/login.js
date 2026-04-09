document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("admin-login-form");
  const message = document.getElementById("login-message");

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const user = document.getElementById("admin-user").value.trim();
    const password = document.getElementById("admin-password").value.trim();

    if (!user || !password) {
      message.textContent = "Completa usuario y contraseña.";
      message.className = "mt-3 text-center small text-danger";
      return;
    }

    // Temporal
    if (user === "admin" && password === "1234") {
      message.textContent = "Acceso correcto. Redirigiendo...";
      message.className = "mt-3 text-center small text-success";

      setTimeout(() => {
        window.location.href = "admin.html";
      }, 700);
    } else {
      message.textContent = "Credenciales incorrectas.";
      message.className = "mt-3 text-center small text-danger";
    }
  });
});