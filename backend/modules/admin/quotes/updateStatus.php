<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;
$status = trim($input['status'] ?? '');

$allowedStatuses = ['new', 'pending', 'sent', 'approved', 'rejected'];

if ($id <= 0 || !in_array($status, $allowedStatuses, true)) {
    jsonError('Estado de cotización inválido', 422);
}

try {
    $sql = "UPDATE quotes SET status = :status WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'id' => $id,
        'status' => $status
    ]);

    jsonSuccess(null, 'Estado de cotización actualizado correctamente');

} catch (Throwable $e) {
    jsonError('Error al actualizar estado de cotización', 500, $e->getMessage());
}