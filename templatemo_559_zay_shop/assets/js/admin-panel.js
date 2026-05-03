document.addEventListener("DOMContentLoaded", async () => {
  try {
    const session = await window.api.adminMe();
    const admin = session.data;

    const adminName = document.querySelector("#admin-name");
    if (adminName) {
      adminName.textContent = admin.full_name || "Administrador";
    }

    await loadDashboard();
    await loadProducts();
    await loadQuotes();
    await loadContacts();
    await loadPayments();
    await loadOrders();
    setupCreateProductForm();

    const logoutBtn = document.querySelector("#logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        try {
          await window.api.adminLogout();
          showToast("Sesión cerrada correctamente", "success");
          setTimeout(() => {
            window.location.href = "login.html";
          }, 700);
        } catch (error) {
          showToast(error.message || "No se pudo cerrar sesión", "error");
        }
      });
    }
  } catch (error) {
    showToast("Tu sesión no es válida. Inicia sesión primero.", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 900);
  }
});

function showToast(message, type = "success") {
  Toastify({
    text: message,
    duration: 3200,
    gravity: "top",
    position: "right",
    close: true,
    stopOnFocus: true,
    style: {
      background:
        type === "success"
          ? "linear-gradient(to right, #198754, #157347)"
          : "linear-gradient(to right, #dc3545, #b02a37)",
      borderRadius: "12px",
    },
  }).showToast();
}

async function loadDashboard() {
  try {
    const result = await window.api.getAdminDashboard();
    const summary = result.data;

    document.querySelector("#card-products").textContent =
      summary.active_products;
    document.querySelector("#card-quotes").textContent = summary.quotes;
    document.querySelector("#card-contacts").textContent =
      summary.unread_contacts;
    document.querySelector("#card-orders").textContent = summary.orders;
    document.querySelector("#card-sales").textContent =
      `$${Number(summary.paid_sales_total || 0).toFixed(2)}`;
  } catch (error) {
    console.error(error);
  }
}
// Carga los pedidos registrados dentro del panel admin
async function loadOrders() {
  try {
    const result = await window.api.getAdminOrders();
    const orders = result.data;
    const tbody = document.querySelector("#orders-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    orders.forEach((order) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${order.id}</td>
        <td>${order.customer_name || ""}</td>
        <td>${order.customer_email || ""}</td>
        <td>$${Number(order.total || 0).toFixed(2)}</td>
        <td>${order.payment_status}</td>
        <td>${order.order_status}</td>
        <td>
          <select class="form-control order-status-select" data-id="${order.id}">
            <option value="new" ${order.order_status === "new" ? "selected" : ""}>Nuevo</option>
            <option value="paid" ${order.order_status === "paid" ? "selected" : ""}>Pagado</option>
            <option value="processing" ${order.order_status === "processing" ? "selected" : ""}>En proceso</option>
            <option value="completed" ${order.order_status === "completed" ? "selected" : ""}>Completado</option>
            <option value="cancelled" ${order.order_status === "cancelled" ? "selected" : ""}>Cancelado</option>
          </select>
        </td>
        <td>${order.created_at}</td>
      `;

      tbody.appendChild(row);
    });

    document.querySelectorAll(".order-status-select").forEach((select) => {
      select.addEventListener("change", async () => {
        try {
          const result = await window.api.updateAdminOrderStatus({
            id: Number(select.dataset.id),
            order_status: select.value,
          });

          showToast(result.message || "Estado actualizado", "success");
          await loadOrders();
        } catch (error) {
          showToast(
            error.message || "No se pudo actualizar el estado del pedido",
            "error",
          );
        }
      });
    });
  } catch (error) {
    console.error(error);
  }
}
async function loadProducts() {
  try {
    const result = await window.api.getAdminProducts();
    const products = result.data;
    const tbody = document.querySelector("#products-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    products.forEach((product) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${product.id}</td>
        <td>
          <strong>${product.name}</strong><br>
          <small class="text-muted">${product.description}</small>
        </td>
        <td>${product.category}</td>
        <td>${product.subcategory || "Sin subcategoría"}</td>
        <td>${product.stock}</td>
        <td>$${product.price.toFixed(2)}</td>
        <td>${product.is_active ? "Sí" : "No"}</td>
        <td>
          <input type="number" min="0" value="${product.stock}" id="stock-${product.id}" class="form-control" style="width:90px;">
        </td>
        <td class="d-flex flex-column gap-2">
          <button data-product-id="${product.id}" class="btn-update-stock btn btn-sm btn-success">Actualizar stock</button>
          <button data-product-id="${product.id}" data-active="${product.is_active ? 0 : 1}" class="btn-toggle-product btn btn-sm btn-outline-secondary">
            ${product.is_active ? "Desactivar" : "Activar"}
          </button>
        </td>
      `;

      tbody.appendChild(row);
    });

    document.querySelectorAll(".btn-update-stock").forEach((button) => {
      button.addEventListener("click", async () => {
        const productId = Number(button.dataset.productId);
        const stockInput = document.querySelector(`#stock-${productId}`);
        const stock = Number(stockInput.value);

        try {
          const result = await window.api.updateProductStock({
            product_id: productId,
            stock,
          });

          showToast(result.message || "Stock actualizado", "success");
          await loadProducts();
        } catch (error) {
          showToast(error.message || "No se pudo actualizar el stock", "error");
        }
      });
    });

    document.querySelectorAll(".btn-toggle-product").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          const result = await window.api.toggleAdminProduct({
            id: Number(button.dataset.productId),
            is_active: Number(button.dataset.active),
          });

          showToast(result.message, "success");
          await loadDashboard();
          await loadProducts();
        } catch (error) {
          showToast(
            error.message || "No se pudo cambiar el estado del producto",
            "error",
          );
        }
      });
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadQuotes() {
  try {
    const result = await window.api.getAdminQuotes();
    const quotes = result.data;
    const tbody = document.querySelector("#quotes-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    quotes.forEach((quote) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${quote.id}</td>
        <td>${quote.full_name}</td>
        <td>${quote.email}</td>
        <td>${quote.product_type}</td>
        <td>${quote.status}</td>
        <td>
          <select class="form-control quote-status-select" data-id="${quote.id}">
            <option value="new" ${quote.status === "new" ? "selected" : ""}>Nueva</option>
            <option value="pending" ${quote.status === "pending" ? "selected" : ""}>Pendiente</option>
            <option value="sent" ${quote.status === "sent" ? "selected" : ""}>Enviada</option>
            <option value="approved" ${quote.status === "approved" ? "selected" : ""}>Aprobada</option>
            <option value="rejected" ${quote.status === "rejected" ? "selected" : ""}>Rechazada</option>
          </select>
        </td>
        <td>${quote.created_at}</td>
      `;

      tbody.appendChild(row);
    });

    document.querySelectorAll(".quote-status-select").forEach((select) => {
      select.addEventListener("change", async () => {
        try {
          const result = await window.api.updateQuoteStatus({
            id: Number(select.dataset.id),
            status: select.value,
          });

          showToast(result.message, "success");
          await loadQuotes();
        } catch (error) {
          showToast(
            error.message || "No se pudo cambiar el estado de la cotización",
            "error",
          );
        }
      });
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadContacts() {
  try {
    const result = await window.api.getAdminContacts();
    const contacts = result.data;
    const tbody = document.querySelector("#contacts-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    contacts.forEach((contact) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${contact.id}</td>
        <td>${contact.full_name}</td>
        <td>${contact.email}</td>
        <td>
          <strong>${contact.subject}</strong><br>
          <small class="text-muted">${contact.message}</small>
        </td>
        <td>${contact.is_read ? "Sí" : "No"}</td>
        <td class="d-flex flex-column gap-2">
          <button class="btn btn-sm btn-success btn-mark-read"
                  data-id="${contact.id}"
                  data-read="${contact.is_read ? 0 : 1}">
            ${contact.is_read ? "Marcar no leído" : "Marcar leído"}
          </button>
          <button class="btn btn-sm btn-danger btn-delete-contact"
                  data-id="${contact.id}">
            Eliminar
          </button>
        </td>
        <td>${contact.created_at}</td>
      `;

      tbody.appendChild(row);
    });

    document.querySelectorAll(".btn-mark-read").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          const result = await window.api.markAdminContactRead({
            id: Number(button.dataset.id),
            is_read: Number(button.dataset.read),
          });

          showToast(result.message, "success");
          await loadDashboard();
          await loadContacts();
        } catch (error) {
          showToast(
            error.message || "No se pudo actualizar el mensaje",
            "error",
          );
        }
      });
    });

    document.querySelectorAll(".btn-delete-contact").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          const result = await window.api.deleteAdminContact({
            id: Number(button.dataset.id),
          });

          showToast(result.message, "success");
          await loadDashboard();
          await loadContacts();
        } catch (error) {
          showToast(error.message || "No se pudo eliminar el mensaje", "error");
        }
      });
    });
  } catch (error) {
    console.error(error);
  }
}

// [CAMBIO] Renderiza los pagos guardados en la tabla payments dentro del panel admin
async function loadPayments() {
  try {
    const result = await window.api.getAdminPayments();
    const payments = result.data;
    const tbody = document.querySelector("#payments-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    payments.forEach((payment) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${payment.id}</td>
        <td>${payment.source_type}</td>
        <td>${payment.customer_email || ""}</td>
        <td>$${Number(payment.amount || 0).toFixed(2)}</td>
        <td>${payment.currency}</td>
        <td>${payment.payment_status}</td>
        <td style="max-width:180px; word-break: break-all;">${payment.stripe_session_id}</td>
        <td>${payment.created_at}</td>
      `;

      tbody.appendChild(row);
    });
  } catch (error) {
    console.error(error);
  }
}

function setupCreateProductForm() {
  const form = document.querySelector("#create-product-form");
  if (!form) return;

  const categorySelect = form.querySelector('[name="category"]');
  const subcategorySelect = form.querySelector('[name="subcategory"]');

  if (categorySelect && subcategorySelect) {
    categorySelect.addEventListener("change", () => {
      if (categorySelect.value === "herramientas") {
        subcategorySelect.value = "";
        subcategorySelect.disabled = true;
      } else {
        subcategorySelect.disabled = false;
      }
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const formData = new FormData(form);
      const result = await window.backendService.createAdminProduct(formData);

      showToast(result.message || "Producto agregado correctamente", "success");
      form.reset();

      await loadDashboard();
      await loadProducts();
    } catch (error) {
      showToast(error.message || "No se pudo agregar el producto", "error");
    }
  });
}
