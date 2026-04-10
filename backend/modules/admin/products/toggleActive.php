<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;
$isActive = isset($input['is_active']) ? (int)$input['is_active'] : null;

if ($id <= 0 || ($isActive !== 0 && $isActive !== 1)) {
    jsonError('Datos inválidos para cambiar estado del producto', 422);
}

try {
    $sql = "UPDATE products
            SET is_active = :is_active, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'id' => $id,
        'is_active' => $isActive
    ]);

    jsonSuccess(null, $isActive === 1 ? 'Producto activado correctamente' : 'Producto desactivado correctamente');

} catch (Throwable $e) {
    jsonError('Error al cambiar estado del producto', 500, $e->getMessage());
}