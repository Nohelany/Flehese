<?php
/**
 * [CAMBIO] Crea una sesión de Stripe Checkout para pagar el carrito.
 * Recibe los productos del carrito y genera line_items dinámicos.
 */

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../config/stripe.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);
$items = $input['items'] ?? [];

if (!is_array($items) || count($items) === 0) {
    jsonError('No hay productos en el carrito', 422);
}

$successUrl = 'http://localhost/FLEHESE/templatemo_559_zay_shop/cart.html?payment=success&session_id={CHECKOUT_SESSION_ID}';
$cancelUrl  = 'http://localhost/FLEHESE/templatemo_559_zay_shop/cart.html?payment=cancel';

$params = [
    'mode' => 'payment',
    'success_url' => $successUrl,
    'cancel_url' => $cancelUrl
];

$validItems = 0;

foreach ($items as $item) {
    $name = trim($item['name'] ?? '');
    $price = isset($item['price']) ? (float)$item['price'] : 0;
    $quantity = isset($item['quantity']) ? (int)$item['quantity'] : 1;

    if ($name === '' || $price <= 0 || $quantity <= 0) {
        continue;
    }

    $params["line_items[$validItems][price_data][currency]"] = 'mxn';
    $params["line_items[$validItems][price_data][product_data][name]"] = $name;
    $params["line_items[$validItems][price_data][unit_amount]"] = (int) round($price * 100);
    $params["line_items[$validItems][quantity]"] = $quantity;

    $validItems++;
}

if ($validItems === 0) {
    jsonError('Los productos del carrito no son válidos', 422);
}

$postFields = http_build_query($params);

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
    jsonError('No se pudo crear la sesión de Stripe para el carrito', 500, $data);
}

jsonSuccess([
    'checkout_url' => $data['url'],
    'session_id' => $data['id'] ?? null
], 'Sesión de Stripe del carrito creada correctamente');