const mockService = {
  async getProducts() {
    return [
      // INDUSTRIAS Y OFICINAS: EMBALAJE Y LOGÍSTICA (6)
      {
        id: 1,
        name: "Fleje de acero inoxidable cal 26 1 1/4 con detalle",
        price: 733,
        image: "assets/img/shop_01.png",
        images: [
            "assets/img/shop_01.png",
            "assets/img/shop_01b.png",
            "assets/img/shop_01c.png",
            "assets/img/shop_01d.png"
        ],
        description: "Fleje de acero inoxidable de alta resistencia. Dimensiones: 30.5 m de largo x 3.2 cm de ancho x 0.5 mm de espesor. Peso de 2.9 kg.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },
      {
        id: 2,
        name: "Fleje de acero inoxidable 3/4 cal 22",
        price: 850,
        image: "assets/img/shop_02.png",
        images: [
            "assets/img/shop_02.png",
            "assets/img/shop_02b.png",
            "assets/img/shop_02c.png",
            "assets/img/shop_02d.png"
        ],
        description: "Fleje de acero inoxidable. Dimensiones: 1.91 cm de ancho x 30.05 cm de largo. Peso de 3.6 kg.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },
      {
        id: 3,
        name: "Fleje de acero inoxidable 3/4 tipo 430",
        price: 750,
        image: "assets/img/shop_03.png",
        images: [
            "assets/img/shop_03.png",
            "assets/img/shop_03b.png",
            "assets/img/shop_03c.png"
        ],
        description: "Fleje de acero inoxidable. Dimensiones 1.9 cm de ancho x 0.75 mm de espesor.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },
      {
        id: 4,
        name: "Fleje de acero inoxidable cal 26 1 1/4",
        price: 1100,
        image: "assets/img/shop_04.png",
        images: [
            "assets/img/shop_04.png",
            "assets/img/shop_04b.png",
            "assets/img/shop_04c.png",
            "assets/img/shop_04d.png"
        ],
        description: "Fleje de caero inoxidable. Dimensiones: 3.2 cm de ancho x 0.45 mm de espesor.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },
      {
        id: 5,
        name: "Hebillas de acero inoxidable para fleje 3/8",
        price: 490,
        image: "assets/img/shop_05.png",
        images: [
            "assets/img/shop_05.png",
            "assets/img/shop_05b.png"
        ],
        description: "Hebillas de acero inoxidable. Dimensiones: 1.05 cm de ancho x 0.75 mm de espesor.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },
      {
        id: 6,
        name: "Fleje de acero inoxidable 3/4 tipo 430 cal 26",
        price: 550,
        image: "assets/img/shop_06.png",
        images: [
            "assets/img/shop_06.png",
            "assets/img/shop_06b.png",
            "assets/img/shop_03c.png"
        ],
        description: "Fleje de acero inoxidable. Dimensiones: 30.5 m de largo x 1.9 cm de ancho x 0.45 mm de espesor. Soporta hasta una tensión de 4589 kg. Peso: 1.75 kg.",
        category: "industrias-oficinas",
        subcategory: "embalaje-logistica",
        stock: 12
      },


      // INDUSTRIAS Y OFICINAS : OTROS (1)
      {
        id: 7,
        name: "Fleje de acero inoxidable 1/2, 2 piezas",
        price: 1461,
        image: "assets/img/shop_08.png",
        images: [
            "assets/img/shop_08.png",
            "assets/img/shop_08b.png"
        ],
        description: "Fleje de acero inoxidable 1/2, 2 piezas",
        category: "industrias-oficinas",
        subcategory: "otros",
        stock: 12
      },
      // HERRAMIENTAS (2)
      {
        id: 8,
        name: "Hebillas de acero inoxidable tipo 316 med 3/4",
        price: 790,
        image: "assets/img/shop_07.png",
        images: [
            "assets/img/shop_07.png",
            "assets/img/shop_07b.png"
        ],
        description: "Hebillas de acero inoxidable tipo 316 med 3/4",
        category: "herramientas",
        subcategory: "herramientas",
        stock: 12
      },
      {
        id: 9,
        name: "Sellado de acero inoxidable",
        price: 1580,
        image: "assets/img/shop_09.png",
        images: [
            "assets/img/shop_09.png",
            "assets/img/shop_09b.png"
        ],
        description: "Sello Cerrado De Acero Inoxidable Tipo Alado Medida 1/2.",
        category: "herramientas",
        subcategory: "herramientas",
        stock: 12
      }
    ];
  },

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(product => product.id == id);
  },

  async getProductsByCategory(category) {
    const products = await this.getProducts();
    return products.filter(product => product.category === category);
  },

  async getProductsBySubcategory(subcategory) {
    const products = await this.getProducts();
    return products.filter(product => product.subcategory === subcategory);
  }
};