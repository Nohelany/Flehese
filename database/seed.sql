USE flehese_db;

INSERT INTO admins (full_name, email, password_hash, role)
VALUES
(
    'Administrador Flehese',
    'admin@flehese.com',
    '$2y$12$vfgynL/YLmkdZEdUj6VF6OpMaAjqizmARyb./LJUfRNayQ9/66hXq',
    'admin'
);

INSERT INTO products (name, description, category, subcategory, stock, price, cost, image, images_json, is_active)
VALUES
(
    'Fleje de acero galvanizado 1/2"',
    'Fleje estándar para embalaje industrial con buena resistencia.',
    'Flejes',
    'Galvanizado',
    25,
    120.00,
    80.00,
    'assets/img/shop_01.jpg',
    '["assets/img/shop_01.jpg","assets/img/shop_02.jpg"]',
    1
),
(
    'Hebilla metálica reforzada',
    'Hebilla diseñada para asegurar flejes de uso industrial.',
    'Hebillas',
    'Reforzada',
    40,
    35.00,
    20.00,
    'assets/img/shop_02.jpg',
    '["assets/img/shop_02.jpg","assets/img/shop_03.jpg"]',
    1
),
(
    'Sello de acero de alta resistencia',
    'Sello para asegurar empaques industriales pesados.',
    'Sellos',
    'Alta resistencia',
    60,
    18.50,
    10.00,
    'assets/img/shop_03.jpg',
    '["assets/img/shop_03.jpg","assets/img/shop_04.jpg"]',
    1
);

INSERT INTO quotes (
    full_name, email, phone, product_type, material_type,
    measurement, gauge, sale_format, quantity,
    estimated_total, notes, status
)
VALUES
(
    'Cliente Prueba 1',
    'cliente1@correo.com',
    '4441234567',
    'Fleje especial',
    'Acero galvanizado',
    '1 x 20 m',
    'Calibre 20',
    'kilos',
    10,
    2500.00,
    'Necesito entrega rápida',
    'new'
);

INSERT INTO contacts (full_name, email, subject, message, is_read)
VALUES
(
    'María López',
    'maria@correo.com',
    'Información de productos',
    'Quiero conocer disponibilidad de flejes galvanizados.',
    0
);