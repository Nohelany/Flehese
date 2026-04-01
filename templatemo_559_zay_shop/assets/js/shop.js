document.addEventListener("DOMContentLoaded", async function () {
  const container = document.getElementById("products-container");
  const title = document.getElementById("shop-title");
  const sortSelect = document.getElementById("sort-products");

  if (!container) return;

  let allProducts = await api.getProducts();
  let filteredProducts = [...allProducts];

  // Si llega desde index con ?categoria=...
  const params = new URLSearchParams(window.location.search);
  const categoryFromUrl = params.get("categoria");

  if (categoryFromUrl) {
    filteredProducts = allProducts.filter(product => product.category === categoryFromUrl);
    updateTitleByCategory(categoryFromUrl);
  }

  renderProducts(filteredProducts);

  // Eventos de filtros
  document.querySelectorAll(".filter-link").forEach(link => {
    link.addEventListener("click", function (e) {
      e.preventDefault();

      const category = this.dataset.category;
      const subcategory = this.dataset.subcategory;
      const all = this.dataset.all;

      if (all) {
        filteredProducts = [...allProducts];
        title.textContent = "Todos los productos";
      } else if (category) {
        filteredProducts = allProducts.filter(product => product.category === category);
        updateTitleByCategory(category);
      } else if (subcategory) {
        filteredProducts = allProducts.filter(product => product.subcategory === subcategory);
        updateTitleBySubcategory(subcategory);
      }

      applySort();
      renderProducts(filteredProducts);
    });
  });

  // Evento de ordenar
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      applySort();
      renderProducts(filteredProducts);
    });
  }

  function applySort() {
    const value = sortSelect.value;

    if (value === "price-asc") {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (value === "price-desc") {
      filteredProducts.sort((a, b) => b.price - a.price);
    } else if (value === "name-asc") {
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  function renderProducts(products) {
    if (products.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <p class="text-center">No hay productos disponibles en esta categoría.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = products.map(product => `
      <div class="col-md-4 mb-4">
        <div class="card mb-4 product-wap rounded-0 h-100">
          <div class="card rounded-0">
            <img class="card-img rounded-0 img-fluid" src="${product.image}" alt="${product.name}">
            <div class="card-img-overlay rounded-0 product-overlay d-flex align-items-center justify-content-center">
              <ul class="list-unstyled">
                <li>
                  <a class="btn btn-success text-white mt-2" href="shop-single.html?id=${product.id}">
                    <i class="far fa-eye"></i>
                  </a>
                </li>
                <li>
                  <a class="btn btn-success text-white mt-2" href="#" onclick="addToCart(${product.id}, '${product.name}', ${product.price}, '${product.image}'); return false;">
                    <i class="fas fa-cart-plus"></i>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div class="card-body">
            <a href="shop-single.html?id=${product.id}" class="product-title text-decoration-none">
                ${product.name}
            </a>
            <p class="product-price">$${product.price}</p>
          </div>
        </div>
      </div>
    `).join("");
  }

  function updateTitleByCategory(category) {
    if (category === "industrias-oficinas") {
      title.textContent = "Industrias y oficinas";
    } else if (category === "herramientas") {
      title.textContent = "Herramientas";
    }
  }

  function updateTitleBySubcategory(subcategory) {
    if (subcategory === "embalaje-logistica") {
      title.textContent = "Embalaje y logística";
    } else if (subcategory === "otros") {
      title.textContent = "Otros";
    }
  }
});