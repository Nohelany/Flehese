<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$sourceType = trim($input['source_type'] ?? '');
$sourceId = isset($input['source_id']) ? (int)$input['source_id'] : null;
$stripeSessionId = trim($input['stripe_session_id'] ?? '');
$customerEmail = trim($input['customer_email'] ?? '');
$amount = isset($input['amount']) ? (float)$input['amount'] : 0;
$currency = trim($input['currency'] ?? 'mxn');
$paymentStatus = trim($input['payment_status'] ?? 'pending');
$paymentIntentId = trim($input['payment_intent_id'] ?? '');

if ($sourceType === '' || $stripeSessionId === '' || $amount <= 0) {
    jsonError('Datos inválidos para guardar el pago', 422);
}

try {
    $sql = "INSERT INTO payments
            (source_type, source_id, stripe_session_id, customer_email, amount, currency, payment_status, payment_intent_id)
            VALUES
            (:source_type, :source_id, :stripe_session_id, :customer_email, :amount, :currency, :payment_status, :payment_intent_id)
            ON DUPLICATE KEY UPDATE
              customer_email = VALUES(customer_email),
              amount = VALUES(amount),
              currency = VALUES(currency),
              payment_status = VALUES(payment_status),
              payment_intent_id = VALUES(payment_intent_id)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'source_type' => $sourceType,
        'source_id' => $sourceId,
        'stripe_session_id' => $stripeSessionId,
        'customer_email' => $customerEmail,
        'amount' => $amount,
        'currency' => $currency,
        'payment_status' => $paymentStatus,
        'payment_intent_id' => $paymentIntentId
    ]);

    jsonSuccess(null, 'Pago guardado correctamente');
} catch (Throwable $e) {
    jsonError('Error al guardar el pago', 500, $e->getMessage());
}