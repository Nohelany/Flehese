<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $sql = "SELECT id, name, description, category, subcategory, stock, price, cost, image, is_active, created_at, updated_at
            FROM products
            ORDER BY id DESC";

    $stmt = $pdo->query($sql);
    $products = $stmt->fetchAll();

    foreach ($products as &$product) {
        $product['stock'] = (int)$product['stock'];
        $product['price'] = (float)$product['price'];
        $product['cost'] = (float)$product['cost'];
        $product['is_active'] = (bool)$product['is_active'];
    }

    jsonSuccess($products, 'Productos admin obtenidos correctamente');

} catch (Throwable $e) {
    jsonError('Error al obtener productos admin', 500, $e->getMessage());
}