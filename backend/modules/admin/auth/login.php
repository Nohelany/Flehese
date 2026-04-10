<?php
require_once __DIR__ . '/../../../config/db.php';
require_once __DIR__ . '/../../../helpers/response.php';
require_once __DIR__ . '/../../../helpers/auth.php';

startAdminSession();

$input = json_decode(file_get_contents('php://input'), true);

$email = trim($input['email'] ?? '');
$password = trim($input['password'] ?? '');

if ($email === '' || $password === '') {
    jsonError('Correo y contraseña son obligatorios', 422);
}

try {
    $sql = "SELECT id, full_name, email, password_hash, role, is_active
            FROM admins
            WHERE email = :email
            LIMIT 1";

    $stmt = $pdo->prepare($sql);
    $stmt->execute(['email' => $email]);

    $admin = $stmt->fetch();

    if (!$admin) {
        jsonError('Credenciales inválidas', 401);
    }

    if ((int)$admin['is_active'] !== 1) {
        jsonError('Usuario inactivo', 403);
    }

    if (!password_verify($password, $admin['password_hash'])) {
        jsonError('Credenciales inválidas', 401);
    }

    $_SESSION['admin_id'] = (int)$admin['id'];
    $_SESSION['admin_name'] = $admin['full_name'];
    $_SESSION['admin_email'] = $admin['email'];
    $_SESSION['admin_role'] = $admin['role'];

    jsonSuccess([
        'id' => (int)$admin['id'],
        'full_name' => $admin['full_name'],
        'email' => $admin['email'],
        'role' => $admin['role']
    ], 'Inicio de sesión exitoso');

} catch (Throwable $e) {
    jsonError('Error al iniciar sesión', 500, $e->getMessage());
}