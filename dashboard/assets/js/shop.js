document.addEventListener("DOMContentLoaded", async () => {
  const productsContainer = document.getElementById("products-container");
  const sortSelect = document.getElementById("sort-products");
  const shopTitle = document.getElementById("shop-title");
  const filterLinks = document.querySelectorAll(".filter-link");
  const cartCount = document.getElementById("cart-count");

  if (!productsContainer) return;

  let allProducts = [];
  let filteredProducts = [];

  /**
   * Devuelve una imagen segura del producto.
   * Si no existe image, usa la primera de images.
   * Si tampoco existe, usa una imagen por defecto.
   */
  function getSafeImage(product) {
    if (product.image && product.image.trim() !== "") return product.image;
    if (Array.isArray(product.images) && product.images.length > 0) return product.images[0];
    return "assets/img/default.jpg";
  }

  /**
   * Obtiene el carrito desde localStorage.
   */
  function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || [];
  }

  /**
   * Guarda el carrito en localStorage.
   */
  function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  /**
   * Actualiza el contador visual del carrito.
   */
  function updateCartCount() {
    if (!cartCount) return;

    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    cartCount.textContent = totalItems;
  }

  /**
   * Agrega un producto al carrito.
   * Si ya existe, suma 1 a la cantidad.
   */
  function addToCart(product) {
    const cart = getCart();
    Toastify({text:"Producto agregado al carrito",duration:2000,gravity:"top",position : "center"}).showToast();
    const existing = cart.find(item => Number(item.id) === Number(product.id));

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: Number(product.id),
        name: product.name,
        price: Number(product.price || 0),
        image: product.image,
        stock: Number(product.stock || 0),
        quantity: 1
      });
    }

    saveCart(cart);
    updateCartCount();
      }

  /**
   * Renderiza los productos en el catálogo.
   */
  function renderProducts(products) {
    if (!products.length) {
      productsContainer.innerHTML = `
        <div class="col-12 text-center py-5">
          <h4>No hay productos disponibles</h4>
        </div>
      `;
      return;
    }

    productsContainer.innerHTML = products.map(product => {
      const imageSrc = getSafeImage(product);

      return `
        <div class="col-md-4 col-lg-4 mb-4">
          <div class="card h-100 product-wap rounded-0 shadow-sm">
            <div class="card rounded-0">
              <img
                class="card-img rounded-0 img-fluid"
                src="${imageSrc}"
                alt="${product.name || "Producto"}"
                onerror="this.onerror=null;this.src='assets/img/default.jpg';"
                style="height: 280px; object-fit: cover;"
              >
              <div class="card-img-overlay rounded-0 product-overlay d-flex align-items-center justify-content-center">
                <ul class="list-unstyled">
                  <li>
                    <a class="btn btn-success text-white mb-2" href="shop-single.html?id=${product.id}">
                      <i class="far fa-eye"></i>
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="btn btn-success text-white btn-add-cart-overlay"
                      data-id="${product.id}"
                      data-name="${product.name}"
                      data-price="${Number(product.price || 0)}"
                      data-image="${imageSrc}"
                      data-stock="${product.stock ?? 0}">
                      <i class="fas fa-cart-plus"></i>
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div class="card-body">
              <a href="shop-single.html?id=${product.id}" class="h4 text-decoration-none d-block mb-2">
                ${product.name || "Sin nombre"}
              </a>

              <p class="text-muted mb-1">${product.category || ""}</p>
              <p class="text-muted mb-2">${product.subcategory || ""}</p>

              <p class="mb-3">
                ${(product.description || "").length > 90
                  ? product.description.substring(0, 90) + "..."
                  : (product.description || "Sin descripción")}
              </p>

              <p class="text-center fw-bold text-success fs-5 mb-1">$${Number(product.price || 0).toFixed(2)}</p>
              <p class="text-center text-muted">Disponibles: ${product.stock ?? 0}</p>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Aquí se agregan los eventos a los botones del carrito
    document.querySelectorAll(".btn-add-cart-overlay").forEach(button => {
      button.addEventListener("click", () => {
        const product = {
          id: button.dataset.id,
          name: button.dataset.name,
          price: button.dataset.price,
          image: button.dataset.image,
          stock: button.dataset.stock
        };

        addToCart(product);
      });
    });
  }

  /**
   * Ordena productos según la opción seleccionada.
   */
  function sortProducts(products, sortValue) {
    const sorted = [...products];

    switch (sortValue) {
      case "price-asc":
        sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        break;
      case "price-desc":
        sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;
      case "name-asc":
        sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        break;
      default:
        break;
    }

    return sorted;
  }

  /**
   * Aplica filtros por categoría o subcategoría.
   */
  function applyFilters({ category = null, subcategory = null, all = false } = {}) {
    if (all) {
      filteredProducts = [...allProducts];
      if (shopTitle) shopTitle.textContent = "Todos los productos";
    } else if (subcategory) {
      filteredProducts = allProducts.filter(
        p => (p.subcategory || "").toLowerCase() === subcategory.toLowerCase()
      );
      if (shopTitle) shopTitle.textContent = subcategory.replaceAll("-", " ");
    } else if (category) {
      filteredProducts = allProducts.filter(
        p => (p.category || "").toLowerCase() === category.toLowerCase()
      );
      if (shopTitle) shopTitle.textContent = category.replaceAll("-", " ");
    } else {
      filteredProducts = [...allProducts];
      if (shopTitle) shopTitle.textContent = "Todos los productos";
    }

    const sortValue = sortSelect ? sortSelect.value : "default";
    renderProducts(sortProducts(filteredProducts, sortValue));
  }

  // Carga inicial de productos
  try {
    const response = await window.api.getProducts();
    allProducts = response.data || [];
    filteredProducts = [...allProducts];
    renderProducts(filteredProducts);
  } catch (error) {
    console.error("Error cargando productos:", error);
    productsContainer.innerHTML = `
      <div class="col-12 text-center py-5">
        <h4>No se pudieron cargar los productos</h4>
        <p>${error.message || "Error desconocido"}</p>
      </div>
    `;
  }

  // Ordenar
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      renderProducts(sortProducts(filteredProducts, sortSelect.value));
    });
  }

  // Filtros
  filterLinks.forEach(link => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const all = link.dataset.all === "true";
      const category = link.dataset.category || null;
      const subcategory = link.dataset.subcategory || null;

      applyFilters({ all, category, subcategory });
    });
  });

  // Inicializar contador del carrito al cargar
  updateCartCount();
});