<?php
/**
 * [CAMBIO] Recupera desde Stripe el detalle de una sesión de checkout.
 * Se usa cuando Stripe redirige de regreso con session_id.
 */

require_once __DIR__ . '/../../helpers/response.php';
require_once __DIR__ . '/../../config/stripe.php';

header('Content-Type: application/json; charset=utf-8');

$sessionId = trim($_GET['session_id'] ?? '');

if ($sessionId === '') {
    jsonError('Falta session_id', 422);
}

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions/' . urlencode($sessionId) . '?expand[]=payment_intent');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Authorization: Bearer ' . $stripeSecretKey
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($response === false) {
    $curlError = curl_error($ch);
    curl_close($ch);
    jsonError('Error de conexión con Stripe', 500, $curlError);
}

curl_close($ch);

$data = json_decode($response, true);

if ($httpCode >= 400 || empty($data['id'])) {
    jsonError('No se pudo recuperar la sesión de Stripe', 500, $data);
}

jsonSuccess([
    'session_id' => $data['id'],
    'payment_status' => $data['payment_status'] ?? null,
    'status' => $data['status'] ?? null,
    'customer_email' => $data['customer_details']['email'] ?? ($data['customer_email'] ?? null),
    'amount_total' => isset($data['amount_total']) ? $data['amount_total'] / 100 : 0,
    'currency' => $data['currency'] ?? 'mxn',
    'payment_intent_id' => is_array($data['payment_intent'] ?? null)
        ? ($data['payment_intent']['id'] ?? null)
        : ($data['payment_intent'] ?? null)
], 'Sesión recuperada correctamente');