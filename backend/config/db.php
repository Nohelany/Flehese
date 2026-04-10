<?php
/**
 * Este archivo crea la conexión con MySQL usando PDO.
 * Todos los módulos del backend lo usarán.
 */

$host = '127.0.0.1';
$db   = 'flehese_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'message' => 'No se pudo conectar a la base de datos',
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);

    exit;
}