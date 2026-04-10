<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

try {
    $sql = "SELECT id, full_name, email, subject, message, is_read, created_at
            FROM contacts
            ORDER BY created_at DESC";

    $stmt = $pdo->query($sql);
    $contacts = $stmt->fetchAll();

    foreach ($contacts as &$contact) {
        $contact['is_read'] = (bool)$contact['is_read'];
    }

    jsonSuccess($contacts, 'Mensajes admin obtenidos correctamente');

} catch (Throwable $e) {
    jsonError('Error al obtener mensajes admin', 500, $e->getMessage());
}