<?php
/**
 * contacts/create.php
 *
 * Este archivo recibe una petición POST con datos en formato JSON
 * y guarda un mensaje de contacto en la base de datos.
 *
 * Campos esperados:
 * - full_name
 * - email
 * - subject
 * - message
 */

require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../helpers/response.php';

// Leemos el contenido JSON enviado desde Thunder Client o frontend
$input = json_decode(file_get_contents('php://input'), true);

// Tomamos los datos y quitamos espacios innecesarios
$fullName = trim($input['full_name'] ?? '');
$email    = trim($input['email'] ?? '');
$subject  = trim($input['subject'] ?? '');
$message  = trim($input['message'] ?? '');

// Validamos que no vengan vacíos
if ($fullName === '' || $email === '' || $subject === '' || $message === '') {
    jsonError('Todos los campos del contacto son obligatorios', 422);
}

// Validamos que el correo tenga formato correcto
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonError('Correo inválido', 422);
}

try {
    // Insertamos el mensaje en la tabla contacts
    $sql = "INSERT INTO contacts (full_name, email, subject, message)
            VALUES (:full_name, :email, :subject, :message)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        'full_name' => $fullName,
        'email'     => $email,
        'subject'   => $subject,
        'message'   => $message
    ]);

    // Respondemos éxito y devolvemos el id insertado
    jsonSuccess([
        'contact_id' => (int)$pdo->lastInsertId()
    ], 'Mensaje enviado correctamente', 201);

} catch (Throwable $e) {
    jsonError('Error al guardar el mensaje', 500, $e->getMessage());
}