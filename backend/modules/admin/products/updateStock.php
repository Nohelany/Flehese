<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$productId = isset($input['product_id']) ? (int)$input['product_id'] : 0;
$stock = isset($input['stock']) ? (int)$input['stock'] : null;

if ($productId <= 0 || $stock === null || $stock < 0) {
    jsonError('Datos inválidos para actualizar stock', 422);
}

try {
    $sql = "UPDATE products
            SET stock = :stock, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'stock' => $stock,
        'id' => $productId
    ]);

    jsonSuccess(null, 'Stock actualizado correctamente');

} catch (Throwable $e) {
    jsonError('Error al actualizar stock', 500, $e->getMessage());
}