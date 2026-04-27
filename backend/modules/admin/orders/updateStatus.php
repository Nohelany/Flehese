<?php
/**
 * [CAMBIO] Actualiza el estado de un pedido desde el panel admin.
 */

require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;
$orderStatus = trim($input['order_status'] ?? '');

$allowedStatuses = ['new', 'paid', 'processing', 'completed', 'cancelled'];

if ($id <= 0 || !in_array($orderStatus, $allowedStatuses, true)) {
    jsonError('Estado de pedido inválido', 422);
}

try {
    $sql = "UPDATE orders
            SET order_status = :order_status
            WHERE id = :id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'id' => $id,
        'order_status' => $orderStatus
    ]);

    jsonSuccess(null, 'Estado del pedido actualizado correctamente');
} catch (Throwable $e) {
    jsonError('Error al actualizar pedido', 500, $e->getMessage());
}