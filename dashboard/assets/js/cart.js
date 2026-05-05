document.addEventListener("DOMContentLoaded", () => {
  const cartItemsContainer = document.getElementById("cart-items");
  const cartSummaryContainer = document.getElementById("cart-summary");
  const cartCount = document.getElementById("cart-count");
  const checkoutBtn = document.getElementById("checkout-cart-btn");

  function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
  }

  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function updateCartCount() {
    if (!cartCount) return;
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    cartCount.textContent = totalItems;
  }

  function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => Number(item.id) !== Number(productId));
    saveCart(cart);
    renderCart();
  }

  function changeQuantity(productId, newQuantity) {
    let cart = getCart();

    cart = cart.map(item => {
      if (Number(item.id) === Number(productId)) {
        return {
          ...item,
          quantity: Math.max(1, Number(newQuantity))
        };
      }
      return item;
    });

    saveCart(cart);
    renderCart();
  }

  async function fetchStripeSession(sessionId) {
    const response = await fetch(
      `${window.location.origin}/FLEHESE/backend/modules/payments/getCheckoutSession.php?session_id=${encodeURIComponent(sessionId)}`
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
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Error al guardar el pago");
    }

    return data;
  }

  async function handlePaymentStatus() {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get("payment");
    const sessionId = params.get("session_id");

    if (paymentStatus === "success" && sessionId) {
  try {
    const originalCart = getCart();
    const session = await fetchStripeSession(sessionId);

    await savePaymentRecord({
      source_type: "cart",
      source_id: null,
      stripe_session_id: session.session_id,
      customer_email: session.customer_email,
      amount: session.amount_total,
      currency: session.currency,
      payment_status: session.payment_status,
      payment_intent_id: session.payment_intent_id
    });

    const createOrderResponse = await fetch(
      `${window.location.origin}/FLEHESE/backend/modules/orders/createFromCart.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          full_name: "Cliente FLEHESE",
          email: session.customer_email,
          phone: "",
          address: "No especificada",
          subtotal: session.amount_total,
          total: session.amount_total,
          payment_status: session.payment_status,
          order_status: "paid",
          stripe_session_id: session.session_id,
          items: originalCart
        })
      }
    );

    const createOrderData = await createOrderResponse.json();

    if (!createOrderResponse.ok || !createOrderData.success) {
      throw new Error(createOrderData.message || "No se pudo crear el pedido");
    }

    localStorage.removeItem("cart");
    updateCartCount();

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = `
        <div class="alert alert-success rounded-4 shadow-sm p-4">
          <h4 class="mb-2">¡Pago realizado con éxito!</h4>
          <p class="mb-1">Tu pedido fue registrado correctamente.</p>
          <p class="mb-1"><strong>Número de pedido:</strong> #${createOrderData.data.order_id}</p>
          <p class="mb-0">Tu carrito ha sido vaciado.</p>
        </div>
      `;
    }

    if (cartSummaryContainer) {
      cartSummaryContainer.innerHTML = `
        <div class="cart-summary-card">
          <h4>Pedido confirmado</h4>
          <div class="cart-summary-line">
            <span>Estado</span>
            <span>Pagado</span>
          </div>
          <div class="cart-summary-line">
            <span>Correo</span>
            <span>${session.customer_email || "No disponible"}</span>
          </div>
          <div class="cart-summary-line">
            <span>Pedido</span>
            <span>#${createOrderData.data.order_id}</span>
          </div>
          <div class="cart-summary-total">
            <span>Total</span>
            <span>$${Number(session.amount_total || 0).toFixed(2)}</span>
          </div>
        </div>
      `;
    }

    if (checkoutBtn) {
      checkoutBtn.style.display = "none";
    }

    window.history.replaceState({}, document.title, "cart.html");
    return true;
  } catch (error) {
    alert(error.message || "No se pudo confirmar el pago");
    return false;
  }
}

    if (paymentStatus === "cancel") {
      if (cartItemsContainer) {
        cartItemsContainer.insertAdjacentHTML("afterbegin", `
          <div class="alert alert-warning rounded-4 shadow-sm p-3 mb-3">
            El pago fue cancelado. Tu carrito sigue intacto.
          </div>
        `);
      }

      window.history.replaceState({}, document.title, "cart.html");
    }

    return false;
  }

  function renderCart() {
    const cart = getCart();

    updateCartCount();

    if (!cartItemsContainer || !cartSummaryContainer) return;

    if (!cart.length) {
      cartItemsContainer.innerHTML = `
        <div class="alert alert-light border text-center rounded-4 py-4">
          Tu carrito está vacío.
        </div>
      `;

      cartSummaryContainer.innerHTML = `
        <div class="cart-summary-card">
          <h4>Resumen del carrito</h4>
          <div class="cart-summary-line">
            <span>Productos</span>
            <span>0</span>
          </div>
          <div class="cart-summary-line">
            <span>Artículos totales</span>
            <span>0</span>
          </div>
          <div class="cart-summary-total">
            <span>Total</span>
            <span>$0.00</span>
          </div>
        </div>
      `;

      if (checkoutBtn) {
        checkoutBtn.disabled = true;
      }

      return;
    }

    let subtotal = 0;

    cartItemsContainer.innerHTML = cart.map(item => {
      const itemTotal = Number(item.price) * Number(item.quantity);
      subtotal += itemTotal;

      return `
        <div class="cart-item-card">
          <div class="row align-items-center g-3">
            <div class="col-md-2 col-4 text-center">
              <img src="${item.image || 'assets/img/default.jpg'}"
                   alt="${item.name}"
                   class="cart-item-image img-fluid"
                   onerror="this.onerror=null;this.src='assets/img/default.jpg';">
            </div>

            <div class="col-md-4 col-8">
              <h5 class="cart-item-title">${item.name}</h5>
              <p class="cart-item-meta mb-1">Precio unitario:</p>
              <p class="cart-item-price mb-0">$${Number(item.price).toFixed(2)}</p>
            </div>

            <div class="col-md-2 col-6">
              <label class="form-label mb-1">Cantidad</label>
              <input type="number"
                     min="1"
                     class="form-control cart-qty-input"
                     data-id="${item.id}"
                     value="${item.quantity}">
            </div>

            <div class="col-md-2 col-6 text-md-center text-start">
              <p class="mb-1 text-muted">Importe</p>
              <p class="cart-item-total mb-0">$${itemTotal.toFixed(2)}</p>
            </div>

            <div class="col-md-2 col-12 text-md-end text-start">
              <button class="btn btn-outline-danger btn-sm btn-remove-item" data-id="${item.id}">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    cartSummaryContainer.innerHTML = `
      <div class="cart-summary-card">
        <h4>Resumen del carrito</h4>

        <div class="cart-summary-line">
          <span>Productos</span>
          <span>${cart.length}</span>
        </div>

        <div class="cart-summary-line">
          <span>Artículos totales</span>
          <span>${cart.reduce((sum, item) => sum + Number(item.quantity), 0)}</span>
        </div>

        <div class="cart-summary-total">
          <span>Total</span>
          <span>$${subtotal.toFixed(2)}</span>
        </div>
      </div>
    `;

    if (checkoutBtn) {
      checkoutBtn.disabled = false;
    }

    document.querySelectorAll(".btn-remove-item").forEach(button => {
      button.addEventListener("click", () => {
        removeFromCart(button.dataset.id);
      });
    });

    document.querySelectorAll(".cart-qty-input").forEach(input => {
      input.addEventListener("change", () => {
        changeQuantity(input.dataset.id, input.value);
      });
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", async () => {
      try {
        const cart = getCart();

        if (!cart.length) {
          alert("Tu carrito está vacío");
          return;
        }

        const response = await fetch(`${window.location.origin}/FLEHESE/backend/modules/payments/createCartCheckoutSession.php`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ items: cart })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "No se pudo iniciar el pago del carrito");
        }

        window.location.href = data.data.checkout_url;
      } catch (error) {
        alert(error.message || "Error al redirigir a Stripe");
      }
    });
  }

  handlePaymentStatus().then((paymentHandled) => {
    if (!paymentHandled) {
      renderCart();
    }
  });
});