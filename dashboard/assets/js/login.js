document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#login-form");
  if (!form) return;

  function showToast(message, type = "success") {
    Toastify({
      text: message,
      duration: 3200,
      gravity: "top",
      position: "right",
      close: true,
      stopOnFocus: true,
      style: {
        background: type === "success"
          ? "linear-gradient(to right, #198754, #157347)"
          : "linear-gradient(to right, #dc3545, #b02a37)",
        borderRadius: "12px"
      }
    }).showToast();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const email = form.querySelector("[name='email']")?.value?.trim() || "";
      const password = form.querySelector("[name='password']")?.value?.trim() || "";

      const result = await window.api.adminLogin({ email, password });

      showToast(result.message || "Inicio de sesión correcto", "success");

      setTimeout(() => {
        window.location.href = "admin.html";
      }, 900);
    } catch (error) {
      showToast(error.message || "No se pudo iniciar sesión", "error");
    }
  });
});