<?php
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

$input = json_decode(file_get_contents('php://input'), true);

$fullName       = trim($input['full_name'] ?? '');
$email          = trim($input['email'] ?? '');
$phone          = trim($input['phone'] ?? '');
$productType    = trim($input['product_type'] ?? '');
$materialType   = trim($input['material_type'] ?? '');
$measurement    = trim($input['measurement'] ?? '');
$gauge          = trim($input['gauge'] ?? '');
$saleFormat     = trim($input['sale_format'] ?? '');
$quantity       = isset($input['quantity']) ? (float)$input['quantity'] : null;
$estimatedTotal = isset($input['estimated_total']) ? (float)$input['estimated_total'] : null;
$notes          = trim($input['notes'] ?? '');

if (
    $fullName === '' ||
    $email === '' ||
    $productType === '' ||
    $materialType === '' ||
    $measurement === '' ||
    $gauge === '' ||
    $saleFormat === ''
) {
    jsonError('Faltan campos obligatorios en la cotización', 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonError('Correo inválido', 422);
}

try {
    $sql = "INSERT INTO quotes
            (full_name, email, phone, product_type, material_type, measurement, gauge, sale_format, quantity, estimated_total, notes, status)
            VALUES
            (:full_name, :email, :phone, :product_type, :material_type, :measurement, :gauge, :sale_format, :quantity, :estimated_total, :notes, 'new')";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone,
        'product_type' => $productType,
        'material_type' => $materialType,
        'measurement' => $measurement,
        'gauge' => $gauge,
        'sale_format' => $saleFormat,
        'quantity' => $quantity,
        'estimated_total' => $estimatedTotal,
        'notes' => $notes
    ]);

    jsonSuccess([
        'quote_id' => (int)$pdo->lastInsertId()
    ], 'Cotización guardada correctamente', 201);
} catch (Throwable $e) {
    jsonError('Error al guardar la cotización', 500, $e->getMessage());
}