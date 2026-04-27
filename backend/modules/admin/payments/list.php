<?php
/**
 * [CAMBIO] Devuelve todos los pagos registrados para mostrarlos en el panel admin.
 */

require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $sql = "SELECT id, source_type, source_id, stripe_session_id, customer_email, amount, currency, payment_status, payment_intent_id, created_at
            FROM payments
            ORDER BY created_at DESC";

    $stmt = $pdo->query($sql);
    $payments = $stmt->fetchAll();

    foreach ($payments as &$payment) {
        $payment['amount'] = (float)$payment['amount'];
    }

    jsonSuccess($payments, 'Pagos obtenidos correctamente');
} catch (Throwable $e) {
    jsonError('Error al obtener pagos', 500, $e->getMessage());
}