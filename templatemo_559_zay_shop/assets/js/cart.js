function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  let total = 0;

  cart.forEach(item => {
    total += item.quantity;
  });

  const countElements = document.querySelectorAll("#cart-count");
  countElements.forEach(cartCount => {
    cartCount.textContent = total;
  });
}

function addToCart(id, name, price, image, quantity = 1, stock = 0) {
  let cart = getCart();

  const existingProduct = cart.find(item => item.id === id);

  if (existingProduct) {
    existingProduct.quantity += quantity;

    if (stock > 0 && existingProduct.quantity > stock) {
      existingProduct.quantity = stock;
    }
  } else {
    cart.push({
      id,
      name,
      price,
      image,
      quantity,
      stock
    });
  }

  saveCart(cart);
  updateCartCount();
}

function increaseQuantity(id) {
  let cart = getCart();

  cart = cart.map(item => {
    if (item.id === id) {
      if (item.stock === 0 || item.quantity < item.stock) {
        item.quantity += 1;
      }
    }
    return item;
  });

  saveCart(cart);
  updateCartCount();
  renderCart();
}

function decreaseQuantity(id) {
  let cart = getCart();

  cart = cart.map(item => {
    if (item.id === id && item.quantity > 1) {
      item.quantity -= 1;
    }
    return item;
  });

  saveCart(cart);
  updateCartCount();
  renderCart();
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);

  saveCart(cart);
  updateCartCount();
  renderCart();
}

function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartItemsCount() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
}
function handlePaymentStatus() {
  const params = new URLSearchParams(window.location.search);
  const paymentStatus = params.get("payment");

  if (paymentStatus === "success") {
    localStorage.removeItem("cart");

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = `
        <div class="alert alert-success rounded-4 shadow-sm p-4">
          <h4 class="mb-2">¡Pago realizado con éxito!</h4>
          <p class="mb-0">
            Tu pago fue procesado correctamente en Stripe. Tu carrito ha sido vaciado.
          </p>
        </div>
      `;
    }

    if (cartSummaryContainer) {
      cartSummaryContainer.innerHTML = `
        <div class="cart-summary-card">
          <h4>Pago exitoso</h4>
          <div class="cart-summary-line">
            <span>Estado</span>
            <span>Pagado</span>
          </div>
          <div class="cart-summary-total">
            <span>Total</span>
            <span>$0.00</span>
          </div>
        </div>
      `;
    }

    if (checkoutBtn) {
      checkoutBtn.style.display = "none";
    }

    updateCartCount();

    // Limpia la URL para que no repita el mensaje al recargar
    window.history.replaceState({}, document.title, "cart.html");
    return true;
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
async function fetchStripeSession(sessionId) {
  const response = await fetch(`${window.location.origin}/FLEHESE/backend/modules/payments/getCheckoutSession.php?session_id=${encodeURIComponent(sessionId)}`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo recuperar la sesión de pago");
  }

  return data.data;
}

async function savePaymentRecord(payload) {
  const response = await fetch(`${window.location.origin}/FLEHESE/backend/modules/payments/savePayment.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo guardar el pago");
  }

  return data;
}

async function handlePaymentStatus() {
  const params = new URLSearchParams(window.location.search);
  const paymentStatus = params.get("payment");
  const sessionId = params.get("session_id");

  if (paymentStatus === "success" && sessionId) {
    try {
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

      localStorage.removeItem("cart");
      updateCartCount();

      if (cartItemsContainer) {
        cartItemsContainer.innerHTML = `
          <div class="alert alert-success rounded-4 shadow-sm p-4">
            <h4 class="mb-2">¡Pago realizado con éxito!</h4>
            <p class="mb-1">Tu pago fue procesado correctamente en Stripe.</p>
            <p class="mb-0">En breve recibirás el comprobante si activas los correos de Stripe.</p>
          </div>
        `;
      }

      if (cartSummaryContainer) {
        cartSummaryContainer.innerHTML = `
          <div class="cart-summary-card">
            <h4>Pago exitoso</h4>
            <div class="cart-summary-line">
              <span>Estado</span>
              <span>Pagado</span>
            </div>
            <div class="cart-summary-line">
              <span>Correo</span>
              <span>${session.customer_email || "No disponible"}</span>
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
  const cartItemsContainer = document.getElementById("cart-items");
  const cartSummaryContainer = document.getElementById("cart-summary");

  if (!cartItemsContainer || !cartSummaryContainer) return;

  const cart = getCart();

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="card cart-empty-card border-0 shadow-sm rounded-4">
        <div class="card-body text-center py-5">
          <h3 class="mb-3">Tu carrito está vacío</h3>
          <p class="text-muted mb-4">Agrega productos desde el catálogo para verlos aquí.</p>
          <a href="shop.html" class="btn btn-success">Ir a productos</a>
        </div>
      </div>
    `;

    cartSummaryContainer.innerHTML = `
      <div class="card cart-summary-card border-0 shadow-sm rounded-4">
        <div class="card-body">
          <h4 class="cart-summary-title mb-4">Resumen del pedido</h4>
          <div class="d-flex justify-content-between mb-2">
            <span>Productos</span>
            <span>0</span>
          </div>
          <div class="d-flex justify-content-between mb-2">
            <span>Piezas</span>
            <span>0</span>
          </div>
          <hr>
          <div class="d-flex justify-content-between fw-bold fs-5">
            <span>Total</span>
            <span>$0</span>
          </div>
          <button class="btn btn-success w-100 mt-4" disabled>Pagar</button>
        </div>
      </div>
    `;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="card cart-product-card border-0 shadow-sm rounded-4 mb-4">
      <div class="row g-0 align-items-center p-3">
        
        <div class="col-md-3 text-center">
          <img src="${item.image}" alt="${item.name}" class="cart-product-image img-fluid">
        </div>

        <div class="col-md-5">
          <h5 class="cart-product-title mb-2">${item.name}</h5>
          <p class="cart-product-price mb-1">$${item.price}</p>
          <p class="text-muted mb-0">Disponibles: ${item.stock}</p>
        </div>

        <div class="col-md-2 text-center mt-3 mt-md-0">
          <div class="cart-quantity-box">
            <button class="btn cart-qty-btn" onclick="decreaseQuantity(${item.id})">-</button>
            <span class="cart-qty-value">${item.quantity}</span>
            <button class="btn cart-qty-btn" onclick="increaseQuantity(${item.id})">+</button>
          </div>
        </div>

        <div class="col-md-2 text-center mt-3 mt-md-0">
          <p class="cart-subtotal mb-2">$${item.price * item.quantity}</p>
          <button class="btn btn-outline-danger btn-sm" onclick="removeFromCart(${item.id})">
            Eliminar
          </button>
        </div>

      </div>
    </div>
  `).join("");

  const total = getCartTotal();
  const totalPieces = getCartItemsCount();

  cartSummaryContainer.innerHTML = `
    <div class="card cart-summary-card border-0 shadow-sm rounded-4">
      <div class="card-body">
        <h4 class="cart-summary-title mb-4">Resumen del pedido</h4>

        <div class="d-flex justify-content-between mb-2">
          <span>Productos distintos</span>
          <span>${cart.length}</span>
        </div>

        <div class="d-flex justify-content-between mb-2">
          <span>Total de piezas</span>
          <span>${totalPieces}</span>
        </div>

        <div class="d-flex justify-content-between mb-2">
          <span>Subtotal</span>
          <span>$${total}</span>
        </div>

        <hr>

        <div class="d-flex justify-content-between fw-bold fs-5">
          <span>Total</span>
          <span>$${total}</span>
        </div>

        <button class="btn btn-success w-100 mt-4 cart-pay-btn">
          Pagar
        </button>
      </div>
    </div>
  `;
}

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

  function renderCart() {
    const cart = getCart();

    updateCartCount();

    if (!cartItemsContainer || !cartSummaryContainer) return;

    if (!cart.length) {
      cartItemsContainer.innerHTML = `
        <div class="alert alert-light border text-center">
          Tu carrito está vacío.
        </div>
      `;

      cartSummaryContainer.innerHTML = `
        <div class="card shadow-sm border-0">
          <div class="card-body">
            <h4 class="mb-3">Resumen</h4>
            <p class="mb-1"><strong>Productos:</strong> 0</p>
            <p class="mb-0"><strong>Total:</strong> $0.00</p>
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
        <div class="card mb-3 shadow-sm border-0">
          <div class="card-body">
            <div class="row align-items-center">
              <div class="col-md-2 text-center mb-3 mb-md-0">
                <img src="${item.image || 'assets/img/default.jpg'}"
                     alt="${item.name}"
                     class="img-fluid rounded"
                     style="max-height: 90px; object-fit: cover;"
                     onerror="this.onerror=null;this.src='assets/img/default.jpg';">
              </div>

              <div class="col-md-4">
                <h5 class="mb-1">${item.name}</h5>
                <p class="mb-0 text-muted">Precio unitario: $${Number(item.price).toFixed(2)}</p>
              </div>

              <div class="col-md-2">
                <label class="form-label mb-1">Cantidad</label>
                <input type="number"
                       min="1"
                       class="form-control cart-qty-input"
                       data-id="${item.id}"
                       value="${item.quantity}">
              </div>

              <div class="col-md-2 text-md-center mt-3 mt-md-0">
                <p class="mb-0"><strong>$${itemTotal.toFixed(2)}</strong></p>
              </div>

              <div class="col-md-2 text-md-end mt-3 mt-md-0">
                <button class="btn btn-outline-danger btn-sm btn-remove-item" data-id="${item.id}">
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    cartSummaryContainer.innerHTML = `
      <div class="card shadow-sm border-0">
        <div class="card-body">
          <h4 class="mb-3">Resumen del carrito</h4>
          <p class="mb-2"><strong>Productos:</strong> ${cart.length}</p>
          <p class="mb-2"><strong>Artículos totales:</strong> ${cart.reduce((sum, item) => sum + Number(item.quantity), 0)}</p>
          <hr>
          <h5 class="mb-0">Total: $${subtotal.toFixed(2)}</h5>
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
const paymentHandled = handlePaymentStatus();

handlePaymentStatus().then((paymentHandled) => {
  if (!paymentHandled) {
    renderCart();
  }
});
});