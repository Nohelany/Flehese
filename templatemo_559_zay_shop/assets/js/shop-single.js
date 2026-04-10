document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  const container = document.getElementById("product-detail-container");
  const mainImage = document.getElementById("detail-main-image");
  const nameEl = document.getElementById("detail-name");
  const priceEl = document.getElementById("detail-price");
  const stockEl = document.getElementById("detail-stock");
  const categoryEl = document.getElementById("detail-category");
  const subcategoryEl = document.getElementById("detail-subcategory");
  const descriptionEl = document.getElementById("detail-description");
  const thumbnailsEl = document.getElementById("detail-thumbnails");
  const addToCartBtn = document.getElementById("add-to-cart-btn");
  const quantityValueEl = document.getElementById("quantity-value");
  const btnMinus = document.getElementById("btn-minus");
  const btnPlus = document.getElementById("btn-plus");

  let quantity = 1;

  function getSafeImages(product) {
    if (Array.isArray(product.images) && product.images.length > 0) return product.images;
    if (product.image && product.image.trim() !== "") return [product.image];
    return ["assets/img/default.jpg"];
  }

  function renderNotFound(message = "Producto no encontrado") {
    if (!container) return;
    container.innerHTML = `
      <div class="col-12 text-center py-5">
        <h2>${message}</h2>
        <a href="shop.html" class="btn btn-primary mt-3">Volver a productos</a>
      </div>
    `;
  }

  if (!productId) {
    renderNotFound("No se encontró el ID del producto.");
    return;
  }

  try {
    const response = await window.api.getProductById(productId);
    const product = response.data;

    if (!product) {
      renderNotFound();
      return;
    }

    const images = getSafeImages(product);

    if (nameEl) nameEl.textContent = product.name || "Producto";
    if (priceEl) priceEl.textContent = `$${Number(product.price || 0).toFixed(2)}`;
    if (stockEl) stockEl.textContent = `Disponibles: ${product.stock ?? 0}`;
    if (categoryEl) categoryEl.textContent = product.category || "Categoría";
    if (subcategoryEl) subcategoryEl.textContent = product.subcategory || "Subcategoría";
    if (descriptionEl) descriptionEl.textContent = product.description || "Sin descripción";

    if (mainImage) {
      mainImage.src = images[0];
      mainImage.alt = product.name || "Producto";
      mainImage.onerror = function () {
        this.onerror = null;
        this.src = "assets/img/default.jpg";
      };
    }

    if (thumbnailsEl) {
      thumbnailsEl.innerHTML = images.map(img => `
        <div class="col-3">
          <img
            src="${img}"
            alt="${product.name || 'Producto'}"
            class="img-fluid border rounded thumb-image"
            style="cursor:pointer; height: 80px; object-fit: cover;"
            onerror="this.onerror=null;this.src='assets/img/default.jpg';"
          >
        </div>
      `).join("");

      thumbnailsEl.querySelectorAll(".thumb-image").forEach(img => {
        img.addEventListener("click", () => {
          if (mainImage) mainImage.src = img.src;
        });
      });
    }

    if (btnMinus) {
      btnMinus.addEventListener("click", () => {
        if (quantity > 1) quantity--;
        if (quantityValueEl) quantityValueEl.textContent = quantity;
      });
    }

    if (btnPlus) {
      btnPlus.addEventListener("click", () => {
        quantity++;
        if (quantityValueEl) quantityValueEl.textContent = quantity;
      });
    }

    if (addToCartBtn) {
      addToCartBtn.addEventListener("click", () => {
        const cart = JSON.parse(localStorage.getItem("cart")) || [];

        const existing = cart.find(item => Number(item.id) === Number(product.id));

        if (existing) {
          existing.quantity += quantity;
        } else {
          cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price || 0),
            image: product.image || images[0],
            stock: product.stock ?? 0,
            quantity
          });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        alert("Producto agregado al carrito");
      });
    }

  } catch (error) {
    console.error("Error cargando detalle:", error);
    renderNotFound("No se pudo cargar el producto.");
  }
});