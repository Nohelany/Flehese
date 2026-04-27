<?php
/**
 * [CAMBIO] Crea un pedido real a partir del carrito después del pago exitoso.
 * Guarda el encabezado del pedido en orders y sus productos en order_items.
 */

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$customerName = trim($input['customer_name'] ?? '');
$customerEmail = trim($input['customer_email'] ?? '');
$total = isset($input['total']) ? (float)$input['total'] : 0;
$paymentStatus = trim($input['payment_status'] ?? 'paid');
$orderStatus = trim($input['order_status'] ?? 'paid');
$stripeSessionId = trim($input['stripe_session_id'] ?? '');
$items = $input['items'] ?? [];

if ($total <= 0 || $stripeSessionId === '' || !is_array($items) || count($items) === 0) {
    jsonError('Datos inválidos para crear el pedido', 422);
}

try {
    $pdo->beginTransaction();

    // Evitar duplicados si Stripe regresa dos veces
    $checkStmt = $pdo->prepare("SELECT id FROM orders WHERE stripe_session_id = :stripe_session_id LIMIT 1");
    $checkStmt->execute(['stripe_session_id' => $stripeSessionId]);
    $existingOrder = $checkStmt->fetch();

    if ($existingOrder) {
        $pdo->commit();
        jsonSuccess([
            'order_id' => (int)$existingOrder['id']
        ], 'El pedido ya existía previamente');
    }

    $orderSql = "INSERT INTO orders
                (customer_name, customer_email, total, payment_status, order_status, stripe_session_id)
                VALUES
                (:customer_name, :customer_email, :total, :payment_status, :order_status, :stripe_session_id)";

    $orderStmt = $pdo->prepare($orderSql);
    $orderStmt->execute([
        'customer_name' => $customerName !== '' ? $customerName : null,
        'customer_email' => $customerEmail !== '' ? $customerEmail : null,
        'total' => $total,
        'payment_status' => $paymentStatus,
        'order_status' => $orderStatus,
        'stripe_session_id' => $stripeSessionId
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $itemSql = "INSERT INTO order_items
               (order_id, product_id, product_name, unit_price, quantity, subtotal)
               VALUES
               (:order_id, :product_id, :product_name, :unit_price, :quantity, :subtotal)";

    $itemStmt = $pdo->prepare($itemSql);

    foreach ($items as $item) {
        $productId = isset($item['id']) ? (int)$item['id'] : null;
        $productName = trim($item['name'] ?? '');
        $unitPrice = isset($item['price']) ? (float)$item['price'] : 0;
        $quantity = isset($item['quantity']) ? (int)$item['quantity'] : 1;
        $subtotal = $unitPrice * $quantity;

        if ($productName === '' || $unitPrice <= 0 || $quantity <= 0) {
            continue;
        }

        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => $productId > 0 ? $productId : null,
            'product_name' => $productName,
            'unit_price' => $unitPrice,
            'quantity' => $quantity,
            'subtotal' => $subtotal
        ]);
    }

    $pdo->commit();

    jsonSuccess([
        'order_id' => $orderId
    ], 'Pedido creado correctamente');

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    jsonError('Error al crear el pedido', 500, $e->getMessage());
}