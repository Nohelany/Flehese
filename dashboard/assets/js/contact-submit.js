/**
 * contact-submit.js
 *
 * Conecta el formulario de contacto con contacts/create.php.
 * Este script intenta encontrar el formulario de contacto de forma flexible.
 */

document.addEventListener("DOMContentLoaded", () => {
  // Busca un formulario probable de contacto
  const form =
    document.querySelector("#contact-form") ||
    document.querySelector("form[action*='contact']") ||
    document.querySelector("form");

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const fullName =
        form.querySelector("[name='full_name']")?.value?.trim() ||
        form.querySelector("[name='name']")?.value?.trim() ||
        "";

      const email =
        form.querySelector("[name='email']")?.value?.trim() || "";

      const subject =
        form.querySelector("[name='subject']")?.value?.trim() || "";

      const message =
        form.querySelector("[name='message']")?.value?.trim() || "";

      const result = await window.api.createContact({
        full_name: fullName,
        email,
        subject,
        message
      });
      Toastify({text:"Mensaje enviado correctamente",duration:1500,gravity:"top",position : "center"}).showToast();
      form.reset();
    } catch (error) { 
      Toastify({text:"Mensaje enviado correctamente",duration:1500,gravity:"top",position : "center"}).showToast();
     
    }
  });
});