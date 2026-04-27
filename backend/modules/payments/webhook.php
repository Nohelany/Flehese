<?php
require_once __DIR__ . '/../../config/db.php';

$stripeSecretKey = 'sk_test_51TPr5zIToODwJuoBdy6zL8Gak6RxSrTRHgxrU5edfvpqh2dSOBaf1DsBJ7AdwAVot3pg5MXqDgIDmhdnVzBgYppX00aeO0wI1d';
$endpointSecret = 'AQUI_TU_WEBHOOK_SECRET';

$payload = @file_get_contents('php://input');
$sigHeader = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';

function respond($code, $message = '') {
    http_response_code($code);
    if ($message !== '') {
        echo $message;
    }
    exit;
}

$timestamp = null;
$signature = null;

foreach (explode(',', $sigHeader) as $part) {
    $kv = explode('=', $part, 2);
    if (count($kv) === 2) {
        if ($kv[0] === 't') $timestamp = $kv[1];
        if ($kv[0] === 'v1') $signature = $kv[1];
    }
}

if (!$timestamp || !$signature) {
    respond(400, 'Firma inválida');
}

$signedPayload = $timestamp . '.' . $payload;
$expectedSignature = hash_hmac('sha256', $signedPayload, $endpointSecret);

if (!hash_equals($expectedSignature, $signature)) {
    respond(400, 'Firma no válida');
}

$event = json_decode($payload, true);

if (!is_array($event) || empty($event['type'])) {
    respond(400, 'Evento inválido');
}

if ($event['type'] === 'checkout.session.completed') {
    $session = $event['data']['object'] ?? null;

    if ($session) {
        $stripeSessionId = $session['id'] ?? '';
        $customerEmail = $session['customer_details']['email'] ?? ($session['customer_email'] ?? '');
        $amount = isset($session['amount_total']) ? $session['amount_total'] / 100 : 0;
        $currency = $session['currency'] ?? 'mxn';
        $paymentStatus = $session['payment_status'] ?? 'paid';
        $paymentIntentId = $session['payment_intent'] ?? null;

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
            'source_type' => 'cart',
            'source_id' => null,
            'stripe_session_id' => $stripeSessionId,
            'customer_email' => $customerEmail,
            'amount' => $amount,
            'currency' => $currency,
            'payment_status' => $paymentStatus,
            'payment_intent_id' => $paymentIntentId
        ]);
    }
}

respond(200, 'ok');