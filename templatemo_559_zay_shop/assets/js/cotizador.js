document.addEventListener("DOMContentLoaded", function () {
  const productType = document.getElementById("product-type");
  const caliberGroup = document.getElementById("caliber-group");

  const calculateBtn = document.getElementById("calculate-btn");
  const downloadPdfBtn = document.getElementById("download-pdf-btn");
  const payBtn = document.getElementById("pay-btn");
  const summary = document.getElementById("quote-summary");

  let lastQuote = null;

  // Oculta calibre si el producto es hebilla
  if (productType) {
    productType.addEventListener("change", function () {
      if (this.value === "hebilla") {
        caliberGroup.style.display = "none";
        document.getElementById("caliber").value = "";
      } else {
        caliberGroup.style.display = "block";
      }
    });
  }

  function getBasePrice(product, steel, saleType) {
    const prices = {
      fleje: {
        "430": { pieza: 120, kg: 95 },
        "304": { pieza: 150, kg: 120 },
        "201": { pieza: 110, kg: 85 },
        "316": { pieza: 180, kg: 145 }
      },
      hebilla: {
        "430": { pieza: 18, kg: 140 },
        "304": { pieza: 22, kg: 170 },
        "201": { pieza: 16, kg: 130 },
        "316": { pieza: 28, kg: 210 }
      }
    };

    return prices[product]?.[steel]?.[saleType] || 0;
  }

  function calculateQuote() {
    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const product = document.getElementById("product-type").value;
    const steel = document.getElementById("steel-type").value;
    const caliber = document.getElementById("caliber").value.trim();
    const measure = document.getElementById("measure").value.trim();
    const saleType = document.getElementById("sale-type").value;
    const quantity = parseFloat(document.getElementById("quantity").value);
    const notes = document.getElementById("notes").value.trim();

    if (!name || !email || !product || !steel || !measure || !saleType || !quantity) {
      alert("Por favor completa todos los campos obligatorios.");
      return null;
    }

    if (product === "fleje" && !caliber) {
      alert("Para fleje debes indicar el calibre.");
      return null;
    }

    const basePrice = getBasePrice(product, steel, saleType);
    const subtotal = basePrice * quantity;
    const iva = subtotal * 0.16;
    const total = subtotal + iva;

    lastQuote = {
      name,
      email,
      product,
      steel,
      caliber: product === "fleje" ? caliber : "No aplica",
      measure,
      saleType,
      quantity,
      notes,
      basePrice,
      subtotal,
      iva,
      total,
      date: new Date().toLocaleDateString()
    };

    renderSummary(lastQuote);
    return lastQuote;
  }

  function renderSummary(quote) {
    summary.innerHTML = `
      <div class="quote-summary-box">
        <div class="mb-3">
          <h5 class="summary-title mb-3">Datos del cliente</h5>
          <p class="mb-1"><strong>Nombre:</strong> ${quote.name}</p>
          <p class="mb-1"><strong>Correo:</strong> ${quote.email}</p>
          <p class="mb-0"><strong>Fecha:</strong> ${quote.date}</p>
        </div>

        <div class="quote-divider"></div>

        <div class="mb-3">
          <h5 class="summary-title mb-3">Detalle del producto</h5>
          <p class="mb-1"><strong>Producto:</strong> ${quote.product}</p>
          <p class="mb-1"><strong>Acero:</strong> ${quote.steel}</p>
          <p class="mb-1"><strong>Calibre:</strong> ${quote.caliber}</p>
          <p class="mb-1"><strong>Medida:</strong> ${quote.measure}</p>
          <p class="mb-1"><strong>Venta:</strong> ${quote.saleType === "pieza" ? "Por piezas" : "Por kilogramos"}</p>
          <p class="mb-1"><strong>Cantidad:</strong> ${quote.quantity}</p>
          <p class="mb-0"><strong>Precio unitario:</strong> $${quote.basePrice.toFixed(2)}</p>
        </div>

        <div class="quote-divider"></div>

        <div class="mb-3">
          <h5 class="summary-title mb-3">Totales</h5>
          <p class="mb-1"><strong>Subtotal:</strong> $${quote.subtotal.toFixed(2)}</p>
          <p class="mb-1"><strong>IVA:</strong> $${quote.iva.toFixed(2)}</p>
          <p class="mb-0 quote-total"><strong>Total:</strong> $${quote.total.toFixed(2)}</p>
        </div>

        ${quote.notes ? `
          <div class="quote-divider"></div>
          <div>
            <h5 class="summary-title mb-2">Notas</h5>
            <p class="mb-0">${quote.notes}</p>
          </div>
        ` : ""}
      </div>
    `;
  }

  if (calculateBtn) {
    calculateBtn.addEventListener("click", function () {
      calculateQuote();
    });
  }

  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", function () {
      const quote = lastQuote || calculateQuote();
      if (!quote) return;

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("Cotización FLEHESE", 20, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text(`Fecha: ${quote.date}`, 20, 32);
      doc.text(`Nombre: ${quote.name}`, 20, 40);
      doc.text(`Correo: ${quote.email}`, 20, 48);

      doc.setFont("helvetica", "bold");
      doc.text("Detalle del producto", 20, 62);

      doc.setFont("helvetica", "normal");
      doc.text(`Producto: ${quote.product}`, 20, 72);
      doc.text(`Tipo de acero: ${quote.steel}`, 20, 80);
      doc.text(`Calibre: ${quote.caliber}`, 20, 88);
      doc.text(`Medida: ${quote.measure}`, 20, 96);
      doc.text(`Tipo de venta: ${quote.saleType === "pieza" ? "Por piezas" : "Por kilogramos"}`, 20, 104);
      doc.text(`Cantidad: ${quote.quantity}`, 20, 112);
      doc.text(`Precio unitario: $${quote.basePrice.toFixed(2)}`, 20, 120);

      doc.setFont("helvetica", "bold");
      doc.text("Totales", 20, 136);

      doc.setFont("helvetica", "normal");
      doc.text(`Subtotal: $${quote.subtotal.toFixed(2)}`, 20, 146);
      doc.text(`IVA: $${quote.iva.toFixed(2)}`, 20, 154);
      doc.text(`Total: $${quote.total.toFixed(2)}`, 20, 162);

      if (quote.notes) {
        doc.setFont("helvetica", "bold");
        doc.text("Notas", 20, 178);

        doc.setFont("helvetica", "normal");
        const splitNotes = doc.splitTextToSize(quote.notes, 170);
        doc.text(splitNotes, 20, 186);
      }

      doc.save("cotizacion-flehese.pdf");
    });
  }

  if (payBtn) {
    payBtn.addEventListener("click", async function () {
      const quote = lastQuote || calculateQuote();
      if (!quote) return;

      alert("Aquí después se conectará la lógica real del botón Pagar con backend/Mercado Pago.");
    });
  }
});