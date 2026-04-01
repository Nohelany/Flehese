document.addEventListener("DOMContentLoaded", async function () {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  const container = document.getElementById("product-detail-container");
  if (!container) return;

  if (!productId) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h2>Producto no encontrado</h2>
        <a href="shop.html" class="btn btn-success mt-3">Volver a productos</a>
      </div>
    `;
    return;
  }

  const product = await api.getProductById(productId);

  if (!product) {
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h2>Producto no disponible</h2>
        <a href="shop.html" class="btn btn-success mt-3">Volver a productos</a>
      </div>
    `;
    return;
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : [product.image];

  document.getElementById("detail-main-image").src = images[0];
  document.getElementById("detail-main-image").alt = product.name;

  document.getElementById("detail-name").textContent = product.name;
  document.getElementById("detail-price").textContent = `$${product.price}`;
  document.getElementById("detail-description").textContent = product.description;
  document.getElementById("detail-stock").textContent = `Disponibles: ${product.stock}`;
  document.getElementById("detail-category").textContent = formatCategory(product.category);
  document.getElementById("detail-subcategory").textContent = formatCategory(product.subcategory);

  renderThumbnails(images);

  let quantity = 1;
  const quantityValue = document.getElementById("quantity-value");
  const btnMinus = document.getElementById("btn-minus");
  const btnPlus = document.getElementById("btn-plus");
  const addToCartBtn = document.getElementById("add-to-cart-btn");

  function updateQuantity() {
    quantityValue.textContent = quantity;
  }

  btnMinus.addEventListener("click", function () {
    if (quantity > 1) {
      quantity--;
      updateQuantity();
    }
  });

  btnPlus.addEventListener("click", function () {
    if (quantity < product.stock) {
      quantity++;
      updateQuantity();
    }
  });

  addToCartBtn.addEventListener("click", function () {
    addToCart(
      product.id,
      product.name,
      product.price,
      product.image,
      quantity,
      product.stock
    );
  });

  updateQuantity();
});

function renderThumbnails(images) {
  const thumbnailsContainer = document.getElementById("detail-thumbnails");
  const mainImage = document.getElementById("detail-main-image");

  if (!thumbnailsContainer || !mainImage) return;

  thumbnailsContainer.innerHTML = images.map((img, index) => `
    <div class="col-4">
      <div class="thumbnail-card ${index === 0 ? "active-thumbnail" : ""}" data-image="${img}">
        <img src="${img}" alt="Vista del producto" class="img-fluid">
      </div>
    </div>
  `).join("");

  const thumbnailCards = document.querySelectorAll(".thumbnail-card");

  thumbnailCards.forEach(card => {
    card.addEventListener("click", function () {
      mainImage.src = this.dataset.image;

      thumbnailCards.forEach(c => c.classList.remove("active-thumbnail"));
      this.classList.add("active-thumbnail");
    });
  });
}

function formatCategory(text) {
  if (!text) return "";
  return text
    .replaceAll("-", " ")
    .replace(/\b\w/g, l => l.toUpperCase());
}