<?php
/**
 * [CAMBIO] Crea una sesión de Stripe Checkout para pagar una cotización.
 * Devuelve la URL de checkout y el session_id.
 */

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../config/stripe.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$title = trim($input['title'] ?? '');
$amount = isset($input['amount']) ? (float)$input['amount'] : 0;
$customerEmail = trim($input['customer_email'] ?? '');

if ($title === '' || $amount <= 0) {
    jsonError('Datos inválidos para crear la sesión de pago', 422);
}

$successUrl = 'http://localhost/FLEHESE/templatemo_559_zay_shop/about.html?payment=success&session_id={CHECKOUT_SESSION_ID}';
$cancelUrl  = 'http://localhost/FLEHESE/templatemo_559_zay_shop/about.html?payment=cancel';

$postFields = http_build_query([
    'mode' => 'payment',
    'success_url' => $successUrl,
    'cancel_url' => $cancelUrl,
    'customer_email' => $customerEmail,
    'line_items[0][price_data][currency]' => 'mxn',
    'line_items[0][price_data][product_data][name]' => $title,
    'line_items[0][price_data][unit_amount]' => (int) round($amount * 100),
    'line_items[0][quantity]' => 1
]);

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $stripeSecretKey,
    'Content-Type: application/x-www-form-urlencoded'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($response === false) {
    $curlError = curl_error($ch);
    curl_close($ch);
    jsonError('Error de conexión con Stripe', 500, $curlError);
}

curl_close($ch);

$data = json_decode($response, true);

if ($httpCode >= 400 || empty($data['url'])) {
    jsonError('No se pudo crear la sesión de Stripe', 500, $data);
}

jsonSuccess([
    'checkout_url' => $data['url'],
    'session_id' => $data['id'] ?? null
], 'Sesión de Stripe creada correctamente');