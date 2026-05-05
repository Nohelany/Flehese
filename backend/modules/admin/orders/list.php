<?php
/**
 * [CAMBIO] Devuelve los pedidos registrados para mostrarlos en el panel admin.
 * Adaptado a la estructura real de la tabla orders.
 */

require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $sql = "SELECT id, full_name, email, phone, address, subtotal, total, payment_status, order_status, created_at
            FROM orders
            ORDER BY created_at DESC";

    $stmt = $pdo->query($sql);
    $orders = $stmt->fetchAll();

    foreach ($orders as &$order) {
        $order['subtotal'] = (float)$order['subtotal'];
        $order['total'] = (float)$order['total'];
    }

    jsonSuccess($orders, 'Pedidos obtenidos correctamente');
} catch (Throwable $e) {
    jsonError('Error al obtener pedidos', 500, $e->getMessage());
}