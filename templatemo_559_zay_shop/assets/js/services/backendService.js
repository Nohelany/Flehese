(function () {
  const BASE_URL = `${window.location.origin}/FLEHESE/backend/modules`;

  async function request(url, options = {}) {
    const config = {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      credentials: "include",
      ...options
    };

    const response = await fetch(url, config);

    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error("La respuesta del servidor no es JSON válido.");
    }

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Error en la petición al servidor");
    }

    return data;
  }

  window.backendService = {
    // Obtiene los pedidos registrados para mostrarlos en el panel admin
getAdminOrders() {
  return request(`${BASE_URL}/admin/orders/list.php`);
},

// Actualiza el estado de un pedido desde el panel admin
updateAdminOrderStatus(payload) {
  return request(`${BASE_URL}/admin/orders/updateStatus.php`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
},
    getAdminPayments() {
  return request(`${BASE_URL}/admin/payments/list.php`);
    },
    getProducts() {
      return request(`${BASE_URL}/products/list.php`);
    },

    getProductById(id) {
      return request(`${BASE_URL}/products/detail.php?id=${encodeURIComponent(id)}`);
    },

    createQuote(payload) {
      return request(`${BASE_URL}/quotes/create.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    getQuotes() {
      return request(`${BASE_URL}/quotes/list.php`);
    },

    createContact(payload) {
      return request(`${BASE_URL}/contacts/create.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    getContacts() {
      return request(`${BASE_URL}/contacts/list.php`);
    },

    adminLogin(payload) {
      return request(`${BASE_URL}/admin/auth/login.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    adminMe() {
      return request(`${BASE_URL}/admin/auth/me.php`);
    },

    adminLogout() {
      return request(`${BASE_URL}/admin/auth/logout.php`, {
        method: "POST",
        body: JSON.stringify({})
      });
    },

    getAdminDashboard() {
      return request(`${BASE_URL}/admin/dashboard/summary.php`);
    },

    getAdminProducts() {
      return request(`${BASE_URL}/admin/products/list.php`);
    },

    createAdminProduct(formData) {
      return fetch(`${BASE_URL}/admin/products/create.php`, {
        method: "POST",
        body: formData,
        credentials: "include"
      }).then(async (response) => {
        const data = await response.json();
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Error al crear producto");
        }
        return data;
      });
    },

    updateProductStock(payload) {
      return request(`${BASE_URL}/admin/products/updateStock.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

   // Actualiza la información completa de un producto
    updateAdminProduct(payload) {
      return request(`${BASE_URL}/admin/products/update.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    toggleAdminProduct(payload) {
      return request(`${BASE_URL}/admin/products/toggleActive.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    getAdminQuotes() {
      return request(`${BASE_URL}/admin/quotes/list.php`);
    },

    updateQuoteStatus(payload) {
      return request(`${BASE_URL}/admin/quotes/updateStatus.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    getAdminContacts() {
      return request(`${BASE_URL}/admin/contacts/list.php`);
    },

    markAdminContactRead(payload) {
      return request(`${BASE_URL}/admin/contacts/markRead.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    },

    deleteAdminContact(payload) {
      return request(`${BASE_URL}/admin/contacts/delete.php`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }
  };
})();