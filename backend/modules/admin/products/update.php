<?php
/**
 * [CAMBIO] Actualiza la información completa de un producto desde admin.
 */

require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;
$name = trim($input['name'] ?? '');
$description = trim($input['description'] ?? '');
$category = trim($input['category'] ?? '');
$subcategory = trim($input['subcategory'] ?? '');
$stock = isset($input['stock']) ? (int)$input['stock'] : 0;
$price = isset($input['price']) ? (float)$input['price'] : 0;
$cost = isset($input['cost']) ? (float)$input['cost'] : 0;

if ($id <= 0 || $name === '' || $description === '' || $category === '' || $subcategory === '') {
    jsonError('Datos inválidos para actualizar el producto', 422);
}

try {
    $sql = "UPDATE products
            SET name = :name,
                description = :description,
                category = :category,
                subcategory = :subcategory,
                stock = :stock,
                price = :price,
                cost = :cost,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'id' => $id,
        'name' => $name,
        'description' => $description,
        'category' => $category,
        'subcategory' => $subcategory,
        'stock' => $stock,
        'price' => $price,
        'cost' => $cost
    ]);

    jsonSuccess(null, 'Producto actualizado correctamente');
} catch (Throwable $e) {
    jsonError('Error al actualizar producto', 500, $e->getMessage());
}