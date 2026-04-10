<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    jsonError('ID de producto inválido', 400);
}

try {
    $sql = "SELECT id, name, price, image, images_json, description, category, subcategory, stock
            FROM products
            WHERE id = :id AND is_active = 1
            LIMIT 1";

    $stmt = $pdo->prepare($sql);
    $stmt->execute(['id' => $id]);

    $product = $stmt->fetch();

    if (!$product) {
        jsonError('Producto no encontrado', 404);
    }

    $product['price'] = (float)$product['price'];
    $product['stock'] = (int)$product['stock'];
    $product['images'] = $product['images_json']
        ? json_decode($product['images_json'], true)
        : [$product['image']];

    unset($product['images_json']);

    jsonSuccess($product, 'Producto obtenido correctamente');
} catch (Throwable $e) {
    jsonError('Error al obtener el producto', 500, $e->getMessage());
}