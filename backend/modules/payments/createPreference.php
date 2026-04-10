<?php
require_once __DIR__ . '/../../helpers/response.php';

header('Content-Type: application/json; charset=utf-8');

$input = json_decode(file_get_contents('php://input'), true);

$title = trim($input['title'] ?? '');
$quantity = (int)($input['quantity'] ?? 1);
$unitPrice = (float)($input['unit_price'] ?? 0);
$customerName = trim($input['customer_name'] ?? '');
$customerEmail = trim($input['customer_email'] ?? '');

// Pon aquí tu Access Token de prueba o de producción
$accessToken = 'TU_ACCESS_TOKEN_DE_MERCADO_PAGO';

if ($title === '' || $quantity <= 0 || $unitPrice <= 0) {
    jsonError('Datos inválidos para crear la preferencia', 422);
}

$payload = [
    "items" => [
        [
            "title" => $title,
            "quantity" => $quantity,
            "unit_price" => $unitPrice,
            "currency_id" => "MXN"
        ]
    ],
    "payer" => [
        "name" => $customerName,
        "email" => $customerEmail
    ],
    "back_urls" => [
        "success" => "http://localhost/FLEHESE/templatemo_559_zay_shop/about.html?payment=success",
        "failure" => "http://localhost/FLEHESE/templatemo_559_zay_shop/about.html?payment=failure",
        "pending" => "http://localhost/FLEHESE/templatemo_559_zay_shop/about.html?payment=pending"
    ],
    "auto_return" => "approved"
];

$ch = curl_init("https://api.mercadopago.com/checkout/preferences");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer {$accessToken}",
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($response, true);

if ($httpCode >= 400 || empty($data['init_point'])) {
    jsonError('No se pudo crear la preferencia de pago', 500, $data);
}

jsonSuccess([
    "init_point" => $data["init_point"],
    "id" => $data["id"] ?? null
], 'Preferencia creada correctamente');