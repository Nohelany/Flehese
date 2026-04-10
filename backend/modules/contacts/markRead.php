<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;
$isRead = isset($input['is_read']) ? (int)$input['is_read'] : 1;

if ($id <= 0 || ($isRead !== 0 && $isRead !== 1)) {
    jsonError('Datos inválidos para marcar mensaje', 422);
}

try {
    $sql = "UPDATE contacts SET is_read = :is_read WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'id' => $id,
        'is_read' => $isRead
    ]);

    jsonSuccess(null, 'Estado del mensaje actualizado correctamente');

} catch (Throwable $e) {
    jsonError('Error al actualizar mensaje', 500, $e->getMessage());
}