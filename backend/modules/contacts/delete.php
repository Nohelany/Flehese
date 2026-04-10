<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$id = isset($input['id']) ? (int)$input['id'] : 0;

if ($id <= 0) {
    jsonError('ID de mensaje inválido', 422);
}

try {
    $sql = "DELETE FROM contacts WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['id' => $id]);

    jsonSuccess(null, 'Mensaje eliminado correctamente');

} catch (Throwable $e) {
    jsonError('Error al eliminar mensaje', 500, $e->getMessage());
}