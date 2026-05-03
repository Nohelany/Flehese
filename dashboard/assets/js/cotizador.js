document.addEventListener("DOMContentLoaded", function () {
  const productType = document.getElementById("product-type");
  const caliberGroup = document.getElementById("caliber-group");

  const calculateBtn = document.getElementById("calculate-btn");
  const downloadPdfBtn = document.getElementById("download-pdf-btn");
  const payBtn = document.getElementById("pay-btn");
  const summary = document.getElementById("quote-summary");
  const pdfPreview = document.getElementById("quote-pdf-preview");
  const estimatedTotalInput = document.getElementById("estimated-total");

  let lastQuote = null;

  async function fetchStripeSession(sessionId) {
    const response = await fetch(
      `${window.location.origin}/FLEHESE/backend/modules/payments/getCheckoutSession.php?session_id=${encodeURIComponent(sessionId)}`,
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo recuperar la sesión de pago");
    }

    return data.data;
  }

  async function savePaymentRecord(payload) {
    const response = await fetch(
      `${window.location.origin}/FLEHESE/backend/modules/payments/savePayment.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudo guardar el pago");
    }

    return data;
  }

  async function handleQuotePaymentStatus() {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get("payment");
    const sessionId = params.get("session_id");

    if (paymentStatus === "success" && sessionId) {
      try {
        const session = await fetchStripeSession(sessionId);

        await savePaymentRecord({
          source_type: "quote",
          source_id: null,
          stripe_session_id: session.session_id,
          customer_email: session.customer_email,
          amount: session.amount_total,
          currency: session.currency,
          payment_status: session.payment_status,
          payment_intent_id: session.payment_intent_id,
        });

        if (summary) {
          summary.innerHTML = `
            <div class="alert alert-success rounded-4 shadow-sm p-4">
              <h4 class="mb-2">¡Pago realizado con éxito!</h4>
              <p class="mb-1">Tu cotización fue procesada correctamente.</p>
              <p class="mb-0"><strong>Total pagado:</strong> $${Number(session.amount_total || 0).toFixed(2)}</p>
            </div>
          `;
        }

        window.history.replaceState({}, document.title, "cotizador.html");
      } catch (error) {
        alert(error.message || "No se pudo confirmar el pago");
      }
    }

    if (paymentStatus === "cancel") {
      if (summary) {
        summary.innerHTML = `
          <div class="alert alert-warning rounded-4 shadow-sm p-4">
            <h4 class="mb-2">Pago cancelado</h4>
            <p class="mb-0">Tu cotización sigue disponible y puedes volver a intentarlo.</p>
          </div>
        `;
      }

      window.history.replaceState({}, document.title, "cotizador.html");
    }
  }

  handleQuotePaymentStatus();

  if (productType) {
    productType.addEventListener("change", function () {
      if (this.value === "hebilla") {
        if (caliberGroup) {
          caliberGroup.style.display = "none";
        }
        const caliberInput = document.getElementById("caliber");
        if (caliberInput) {
          caliberInput.value = "";
        }
      } else {
        if (caliberGroup) {
          caliberGroup.style.display = "block";
        }
      }
    });
  }

  function getBasePrice(product, steel, saleType) {
    const prices = {
      fleje: {
        430: { pieza: 120, kg: 95 },
        304: { pieza: 150, kg: 120 },
        201: { pieza: 110, kg: 85 },
        316: { pieza: 180, kg: 145 },
      },
      hebilla: {
        430: { pieza: 18, kg: 140 },
        304: { pieza: 22, kg: 170 },
        201: { pieza: 16, kg: 130 },
        316: { pieza: 28, kg: 210 },
      },
    };

    return prices[product]?.[steel]?.[saleType] || 0;
  }

  function calculateQuote() {
    const name = document.getElementById("customer-name")?.value?.trim() || "";
    const email =
      document.getElementById("customer-email")?.value?.trim() || "";
    const phone =
      document.getElementById("customer-phone")?.value?.trim() || "";
    const product = document.getElementById("product-type")?.value || "";
    const steel = document.getElementById("steel-type")?.value || "";
    const caliber = document.getElementById("caliber")?.value?.trim() || "";
    const measure = document.getElementById("measure")?.value?.trim() || "";
    const saleType = document.getElementById("sale-type")?.value || "";
    const quantity = parseFloat(
      document.getElementById("quantity")?.value || 0,
    );
    const notes = document.getElementById("notes")?.value?.trim() || "";

    if (
      !name ||
      !email ||
      !product ||
      !steel ||
      !measure ||
      !saleType ||
      !quantity
    ) {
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
      phone,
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
      date: new Date().toLocaleDateString(),
    };

    if (estimatedTotalInput) {
      estimatedTotalInput.value = total.toFixed(2);
    }

    renderSummary(lastQuote);
    renderPdfPreview(lastQuote);

    return lastQuote;
  }

  function renderSummary(quote) {
    if (!summary) return;

    summary.innerHTML = `
      <div class="quote-summary-box">
        <div class="mb-3">
          <h5 class="summary-title mb-3">Datos del cliente</h5>
          <p class="mb-1"><strong>Nombre:</strong> ${quote.name}</p>
          <p class="mb-1"><strong>Correo:</strong> ${quote.email}</p>
          <p class="mb-1"><strong>Teléfono:</strong> ${quote.phone || "No capturado"}</p>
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

        ${
          quote.notes
            ? `
          <div class="quote-divider"></div>
          <div>
            <h5 class="summary-title mb-2">Notas</h5>
            <p class="mb-0">${quote.notes}</p>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  function renderPdfPreview(quote) {
    if (!pdfPreview) return;

    pdfPreview.innerHTML = `
      <div style="font-family: Arial, sans-serif; color: #222;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #198754; padding-bottom:12px; margin-bottom:20px;">
          <div>
            <h2 style="margin:0; color:#198754;">FLEHESE</h2>
            <p style="margin:4px 0 0;">Cotización estimada</p>
          </div>
          <div style="text-align:right;">
            <p style="margin:0;"><strong>Fecha:</strong> ${quote.date}</p>
            <p style="margin:0;"><strong>Cliente:</strong> ${quote.name}</p>
          </div>
        </div>

        <h4 style="margin-bottom:10px;">Datos del cliente</h4>
        <p><strong>Nombre:</strong> ${quote.name}</p>
        <p><strong>Correo:</strong> ${quote.email}</p>
        <p><strong>Teléfono:</strong> ${quote.phone || "No capturado"}</p>

        <h4 style="margin:20px 0 10px;">Detalle del producto</h4>
        <p><strong>Producto:</strong> ${quote.product}</p>
        <p><strong>Tipo de acero:</strong> ${quote.steel}</p>
        <p><strong>Calibre:</strong> ${quote.caliber}</p>
        <p><strong>Medida:</strong> ${quote.measure}</p>
        <p><strong>Tipo de venta:</strong> ${quote.saleType === "pieza" ? "Por piezas" : "Por kilogramos"}</p>
        <p><strong>Cantidad:</strong> ${quote.quantity}</p>
        <p><strong>Precio unitario:</strong> $${quote.basePrice.toFixed(2)}</p>

        <h4 style="margin:20px 0 10px;">Totales</h4>
        <p><strong>Subtotal:</strong> $${quote.subtotal.toFixed(2)}</p>
        <p><strong>IVA:</strong> $${quote.iva.toFixed(2)}</p>
        <p style="font-size: 20px; color:#198754;"><strong>Total:</strong> $${quote.total.toFixed(2)}</p>

        ${
          quote.notes
            ? `
          <h4 style="margin:20px 0 10px;">Notas</h4>
          <p>${quote.notes}</p>
        `
            : ""
        }
      </div>
    `;
  }

  function downloadPdf(quote) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF("p", "mm", "a4");

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const blue = [38, 91, 148];
    const darkBlue = [24, 52, 89];
    const dark = [35, 35, 35];
    const gray = [100, 100, 100];
    const lightBlue = [239, 245, 252];
    const lightGray = [248, 249, 250];
    const borderGray = [220, 224, 230];

    const money = (value) => `$${Number(value || 0).toFixed(2)}`;
    const saleTypeLabel =
      quote.saleType === "pieza" ? "Por piezas" : "Por kilogramos";

    function sectionTitle(title, x, y) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...darkBlue);
      doc.text(title, x, y);

      doc.setDrawColor(...blue);
      doc.setLineWidth(0.6);
      doc.line(x, y + 3, x + 45, y + 3);
    }

    function clientField(label, value, x, y) {
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text(label, x, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      doc.text(String(value || "No capturado"), x + 25, y);
    }

    function productRow(label, value, x, y, width, isAlt = false) {
      if (isAlt) {
        doc.setFillColor(...lightGray);
        doc.rect(x, y - 6, width, 10, "F");
      }

      doc.setFontSize(9.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text(label, x + 4, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...gray);
      doc.text(String(value || "No aplica"), x + 62, y);
    }

    // Fondo
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    // Franja superior
    doc.setFillColor(...lightBlue);
    doc.rect(0, 0, pageWidth, 42, "F");

    doc.setDrawColor(...blue);
    doc.setLineWidth(1.2);
    doc.line(0, 42, pageWidth, 42);

    // Logo / marca
    try {
      doc.addImage(
        "assets/img/flehese-logo-completo.png",
        "PNG",
        16,
        8,
        86,
        28,
      );
    } catch (error) {
      // Si falla la imagen, no truena el PDF
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(...darkBlue);
    doc.text("Cotización", pageWidth - 16, 17, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...gray);
    doc.text(`Fecha: ${quote.date}`, pageWidth - 16, 25, { align: "right" });

    // Datos del cliente
    sectionTitle("Datos del cliente", 16, 58);

    doc.setDrawColor(...borderGray);
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(16, 66, pageWidth - 32, 32, 3, 3, "S");

    clientField("Nombre:", quote.name, 22, 77);
    clientField("Correo:", quote.email, 22, 86);
    clientField("Teléfono:", quote.phone || "No capturado", 22, 95);

    // Detalle del producto
    sectionTitle("Detalle del producto", 16, 116);

    const tableX = 16;
    const tableY = 130;
    const tableW = pageWidth - 32;

    doc.setDrawColor(...borderGray);
    doc.roundedRect(tableX, tableY - 6, tableW, 76, 3, 3, "S");

    productRow("Producto", quote.product, tableX, tableY + 2, tableW, true);
    productRow("Tipo de acero", quote.steel, tableX, tableY + 12, tableW);
    productRow("Calibre", quote.caliber, tableX, tableY + 22, tableW, true);
    productRow("Medida", quote.measure, tableX, tableY + 32, tableW);
    productRow(
      "Tipo de venta",
      saleTypeLabel,
      tableX,
      tableY + 42,
      tableW,
      true,
    );
    productRow("Cantidad", quote.quantity, tableX, tableY + 52, tableW);
    productRow(
      "Precio unitario",
      money(quote.basePrice),
      tableX,
      tableY + 62,
      tableW,
      true,
    );

    // Totales bien separados
    const totalsX = pageWidth - 82;
    const totalsY = 220;
    const totalsW = 66;
    const totalsH = 42;

    doc.setFillColor(...lightBlue);
    doc.setDrawColor(...borderGray);
    doc.roundedRect(totalsX, totalsY, totalsW, totalsH, 3, 3, "FD");

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...gray);

    doc.text("Subtotal", totalsX + 6, totalsY + 12);
    doc.text(money(quote.subtotal), totalsX + totalsW - 6, totalsY + 12, {
      align: "right",
    });

    doc.text("IVA 16%", totalsX + 6, totalsY + 23);
    doc.text(money(quote.iva), totalsX + totalsW - 6, totalsY + 23, {
      align: "right",
    });

    doc.setDrawColor(...borderGray);
    doc.line(totalsX + 6, totalsY + 28, totalsX + totalsW - 6, totalsY + 28);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...darkBlue);
    doc.text("Total", totalsX + 6, totalsY + 37);
    doc.text(money(quote.total), totalsX + totalsW - 6, totalsY + 37, {
      align: "right",
    });

    // Notas, separadas del total
    sectionTitle("Notas", 16, 215);

    doc.setDrawColor(...borderGray);
    doc.roundedRect(16, 223, 110, 39, 3, 3, "S");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...gray);

    const notesText = quote.notes ? quote.notes : "Sin notas adicionales.";
    const splitNotes = doc.splitTextToSize(notesText, 98);
    doc.text(splitNotes, 22, 234);

    // Aviso inferior
    doc.setFillColor(...lightGray);
    doc.roundedRect(16, 264, pageWidth - 32, 14, 2, 2, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(...gray);
    doc.text(
      "Esta cotización es estimada, no incluye envío del producto y puede estar sujeta a cambios según disponibilidad, medidas y condiciones finales de venta.",
      20,
      272,
      { maxWidth: pageWidth - 48 },
    );

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...darkBlue);
    doc.text("FLEHESE", pageWidth - 16, 288, { align: "right" });

    doc.save("cotizacion-flehese.pdf");
  }
  if (calculateBtn) {
    calculateBtn.addEventListener("click", function () {
      const quote = calculateQuote();
      if (!quote) return;

      const modalEl = document.getElementById("quotePreviewModal");
      if (modalEl) {
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
      }
    });
  }

  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", function () {
      const quote = lastQuote || calculateQuote();
      if (!quote) return;
      downloadPdf(quote);
    });
  }

  if (payBtn) {
    payBtn.addEventListener("click", async function () {
      const quote = lastQuote || calculateQuote();
      if (!quote) return;

      try {
        const response = await fetch(
          `${window.location.origin}/FLEHESE/backend/modules/payments/createCheckoutSession.php`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              title: `Cotización FLEHESE - ${quote.product}`,
              amount: Number(quote.total.toFixed(2)),
              customer_email: quote.email,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "No se pudo iniciar el pago con Stripe",
          );
        }

        window.location.href = data.data.checkout_url;
      } catch (error) {
        alert(error.message || "Error al redirigir a Stripe");
      }
    });
  }
});
