<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $sql = "SELECT id, full_name, email, phone, product_type, material_type, measurement, gauge,
                   sale_format, quantity, estimated_total, notes, status, created_at
            FROM quotes
            ORDER BY created_at DESC";

    $stmt = $pdo->query($sql);
    $quotes = $stmt->fetchAll();

    foreach ($quotes as &$quote) {
        $quote['quantity'] = $quote['quantity'] !== null ? (float)$quote['quantity'] : null;
        $quote['estimated_total'] = $quote['estimated_total'] !== null ? (float)$quote['estimated_total'] : null;
    }

    jsonSuccess($quotes, 'Cotizaciones admin obtenidas correctamente');

} catch (Throwable $e) {
    jsonError('Error al obtener cotizaciones admin', 500, $e->getMessage());
}