/**
 * quote-submit.js
 *
 * Conecta el formulario del cotizador con quotes/create.php.
 * Intenta leer los campos más comunes.
 *
 * Si tus inputs tienen otros nombres/ids,
 * luego solo cambias los selectores aquí.
 */

document.addEventListener("DOMContentLoaded", () => {
  const form =
    document.querySelector("#quote-form") ||
    document.querySelector("#cotizador-form") ||
    document.querySelector("form[data-quote-form]");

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

      const phone =
        form.querySelector("[name='phone']")?.value?.trim() || "";

      const productType =
        form.querySelector("[name='product_type']")?.value?.trim() || "";

      const materialType =
        form.querySelector("[name='material_type']")?.value?.trim() || "";

      const measurement =
        form.querySelector("[name='measurement']")?.value?.trim() || "";

      const gauge =
        form.querySelector("[name='gauge']")?.value?.trim() || "";

      const saleFormat =
        form.querySelector("[name='sale_format']")?.value?.trim() || "";

      const quantityRaw =
        form.querySelector("[name='quantity']")?.value?.trim() || "";

      const estimatedTotalRaw =
        form.querySelector("[name='estimated_total']")?.value?.trim() || "";

      const notes =
        form.querySelector("[name='notes']")?.value?.trim() || "";

      const result = await window.api.createQuote({
        full_name: fullName,
        email,
        phone,
        product_type: productType,
        material_type: materialType,
        measurement,
        gauge,
        sale_format: saleFormat,
        quantity: quantityRaw ? Number(quantityRaw) : null,
        estimated_total: estimatedTotalRaw ? Number(estimatedTotalRaw) : null,
        notes
      });

      alert(result.message || "Cotización guardada correctamente");
    } catch (error) {
      alert(error.message || "No se pudo guardar la cotización");
    }
  });
});