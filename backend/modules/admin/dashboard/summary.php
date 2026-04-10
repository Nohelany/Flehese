<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $productsCount = (int)$pdo->query("SELECT COUNT(*) FROM products WHERE is_active = 1")->fetchColumn();
    $quotesCount = (int)$pdo->query("SELECT COUNT(*) FROM quotes")->fetchColumn();
    $contactsCount = (int)$pdo->query("SELECT COUNT(*) FROM contacts WHERE is_read = 0")->fetchColumn();
    $ordersCount = (int)$pdo->query("SELECT COUNT(*) FROM orders")->fetchColumn();
    $salesTotal = (float)$pdo->query("SELECT COALESCE(SUM(total), 0) FROM orders WHERE payment_status = 'paid'")->fetchColumn();

    jsonSuccess([
        'active_products' => $productsCount,
        'quotes' => $quotesCount,
        'unread_contacts' => $contactsCount,
        'orders' => $ordersCount,
        'paid_sales_total' => $salesTotal
    ], 'Resumen obtenido correctamente');

} catch (Throwable $e) {
    jsonError('Error al obtener resumen', 500, $e->getMessage());
}