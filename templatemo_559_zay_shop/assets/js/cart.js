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

document.addEventListener("DOMContentLoaded", function () {
  updateCartCount();
  renderCart();
});