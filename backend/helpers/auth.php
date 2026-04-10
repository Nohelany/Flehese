<?php
require_once __DIR__ . '/response.php';

function startAdminSession(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function requireAdminSession(): void
{
    startAdminSession();

    if (empty($_SESSION['admin_id'])) {
        jsonError('No autorizado. Inicia sesión primero.', 401);
    }
}

function getCurrentAdmin(): ?array
{
    startAdminSession();

    if (empty($_SESSION['admin_id'])) {
        return null;
    }

    return [
        'id' => $_SESSION['admin_id'],
        'full_name' => $_SESSION['admin_name'] ?? '',
        'email' => $_SESSION['admin_email'] ?? '',
        'role' => $_SESSION['admin_role'] ?? ''
    ];
}