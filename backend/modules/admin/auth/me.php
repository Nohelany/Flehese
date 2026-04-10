<?php
require_once __DIR__ . '/../../../helpers/auth.php';

requireAdminSession();

$admin = getCurrentAdmin();

jsonSuccess($admin, 'Sesión activa');