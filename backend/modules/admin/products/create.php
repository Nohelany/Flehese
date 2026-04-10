<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $name = trim($_POST['name'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $category = trim($_POST['category'] ?? '');
    $subcategory = trim($_POST['subcategory'] ?? '');
    $stock = isset($_POST['stock']) ? (int)$_POST['stock'] : 0;
    $price = isset($_POST['price']) ? (float)$_POST['price'] : 0;
    $cost = isset($_POST['cost']) ? (float)$_POST['cost'] : 0;

    if ($name === '' || $description === '' || $category === '' || $subcategory === '') {
        jsonError('Faltan campos obligatorios del producto', 422);
    }

    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        jsonError('La imagen principal es obligatoria', 422);
    }

    $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    $originalName = $_FILES['image']['name'];
    $tmpName = $_FILES['image']['tmp_name'];
    $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

    if (!in_array($extension, $allowedExtensions, true)) {
        jsonError('Formato de imagen no permitido. Usa jpg, jpeg, png o webp', 422);
    }

    $newFileName = 'product_' . time() . '_' . rand(1000, 9999) . '.' . $extension;

    $uploadDir = __DIR__ . '/../../../../templatemo_559_zay_shop/assets/img/uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $finalPath = $uploadDir . $newFileName;

    if (!move_uploaded_file($tmpName, $finalPath)) {
        jsonError('No se pudo guardar la imagen', 500);
    }

    $imagePathForDb = 'assets/img/uploads/' . $newFileName;
    $imagesJson = json_encode([$imagePathForDb], JSON_UNESCAPED_UNICODE);

    $sql = "INSERT INTO products
            (name, description, category, subcategory, stock, price, cost, image, images_json, is_active)
            VALUES
            (:name, :description, :category, :subcategory, :stock, :price, :cost, :image, :images_json, 1)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'name' => $name,
        'description' => $description,
        'category' => $category,
        'subcategory' => $subcategory,
        'stock' => $stock,
        'price' => $price,
        'cost' => $cost,
        'image' => $imagePathForDb,
        'images_json' => $imagesJson
    ]);

    jsonSuccess([
        'product_id' => (int)$pdo->lastInsertId(),
        'image' => $imagePathForDb
    ], 'Producto agregado correctamente', 201);

} catch (Throwable $e) {
    jsonError('Error al crear producto', 500, $e->getMessage());
}