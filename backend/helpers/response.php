<?php
/**
 * Funciones reutilizables para responder en JSON.
 */

function jsonSuccess($data = null, string $message = 'Operación exitosa', int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => true,
        'message' => $message,
        'data' => $data
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

function jsonError(string $message = 'Ocurrió un error', int $statusCode = 500, $error = null): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'message' => $message,
        'error' => $error
    ], JSON_UNESCAPED_UNICODE);

    exit;
}