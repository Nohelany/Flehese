<?php
/**
 * [CAMBIO] Crea un pedido real a partir del carrito después del pago exitoso.
 * Adaptado a la estructura real de las tablas orders y order_items.
 */

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$fullName = trim($input['full_name'] ?? 'Cliente FLEHESE');
$email = trim($input['email'] ?? '');
$phone = trim($input['phone'] ?? '');
$address = trim($input['address'] ?? 'No especificada');
$subtotal = isset($input['subtotal']) ? (float)$input['subtotal'] : 0;
$total = isset($input['total']) ? (float)$input['total'] : 0;
$paymentStatus = trim($input['payment_status'] ?? 'paid');
$orderStatus = trim($input['order_status'] ?? 'new');
$stripeSessionId = trim($input['stripe_session_id'] ?? '');
$items = $input['items'] ?? [];

if ($email === '' || $total <= 0 || $stripeSessionId === '' || !is_array($items) || count($items) === 0) {
    jsonError('Datos inválidos para crear el pedido', 422);
}

try {
    $pdo->beginTransaction();

    // Evita duplicar pedido si Stripe regresa dos veces
    $existingPaymentStmt = $pdo->prepare("
        SELECT source_id
        FROM payments
        WHERE stripe_session_id = :stripe_session_id
          AND source_type = 'cart'
        LIMIT 1
    ");
    $existingPaymentStmt->execute([
        'stripe_session_id' => $stripeSessionId
    ]);
    $existingPayment = $existingPaymentStmt->fetch();

    if ($existingPayment && !empty($existingPayment['source_id'])) {
        $pdo->commit();

        jsonSuccess([
            'order_id' => (int)$existingPayment['source_id']
        ], 'El pedido ya existía previamente');
    }

    $orderSql = "INSERT INTO orders
                (full_name, email, phone, address, subtotal, total, payment_status, order_status, created_at)
                VALUES
                (:full_name, :email, :phone, :address, :subtotal, :total, :payment_status, :order_status, NOW())";

    $orderStmt = $pdo->prepare($orderSql);
    $orderStmt->execute([
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone !== '' ? $phone : null,
        'address' => $address,
        'subtotal' => $subtotal > 0 ? $subtotal : $total,
        'total' => $total,
        'payment_status' => $paymentStatus,
        'order_status' => $orderStatus
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $itemSql = "INSERT INTO order_items
               (order_id, product_id, product_name, quantity, unit_price, unit_cost, subtotal)
               VALUES
               (:order_id, :product_id, :product_name, :quantity, :unit_price, :unit_cost, :subtotal)";

    $itemStmt = $pdo->prepare($itemSql);

    foreach ($items as $item) {
        $productId = isset($item['id']) ? (int)$item['id'] : 0;
        $productName = trim($item['name'] ?? '');
        $quantity = isset($item['quantity']) ? (int)$item['quantity'] : 1;
        $unitPrice = isset($item['price']) ? (float)$item['price'] : 0;
        $unitCost = isset($item['cost']) ? (float)$item['cost'] : 0;
        $itemSubtotal = $unitPrice * $quantity;

        if ($productId <= 0 || $productName === '' || $quantity <= 0 || $unitPrice <= 0) {
            continue;
        }

        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => $productId,
            'product_name' => $productName,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'unit_cost' => $unitCost,
            'subtotal' => $itemSubtotal
        ]);
    }

    // Relaciona el pago ya guardado con el pedido real
    $updatePaymentStmt = $pdo->prepare("
        UPDATE payments
        SET source_id = :source_id
        WHERE stripe_session_id = :stripe_session_id
          AND source_type = 'cart'
    ");
    $updatePaymentStmt->execute([
        'source_id' => $orderId,
        'stripe_session_id' => $stripeSessionId
    ]);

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