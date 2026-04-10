<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

try {
    $sql = "SELECT id, name, price, image, images_json, description, category, subcategory, stock
            FROM products
            WHERE is_active = 1
            ORDER BY id DESC";

    $stmt = $pdo->query($sql);
    $products = $stmt->fetchAll();

    foreach ($products as &$product) {
        $product['price'] = (float)$product['price'];
        $product['stock'] = (int)$product['stock'];
        $product['images'] = $product['images_json']
            ? json_decode($product['images_json'], true)
            : [$product['image']];

        unset($product['images_json']);
    }

    jsonSuccess($products, 'Productos obtenidos correctamente');
} catch (Throwable $e) {
    jsonError('Error al obtener productos', 500, $e->getMessage());
}