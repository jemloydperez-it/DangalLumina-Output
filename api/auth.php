<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth.php';

switch ($_SERVER['REQUEST_METHOD']) {
    case 'POST': // Log in
        $in = read_json_body();
        $identifier = trim((string)($in['identifier'] ?? $in['email'] ?? $in['username'] ?? ''));
        $emailIdentifier = strtolower($identifier);
        $password = (string)($in['password'] ?? '');
        $requestedRole = strtolower(trim((string)($in['role'] ?? '')));
        if ($requestedRole === 'registrar') {
            $requestedRole = 'admin';
        }
        if (!in_array($requestedRole, ['', 'student', 'admin'], true)) {
            json_response(422, ['error' => 'Invalid account type.']);
        }
        if ($identifier === '' || $password === '') {
            json_response(422, ['error' => 'Email or student number and password are required.']);
        }

        $cfg = config();
        $registrarEmail = REGISTRAR_EMAIL;
        $registrarPasswordHash = (string)($cfg['registrar_password_hash'] ?? '');
        if ($registrarPasswordHash === '') {
            $environmentHash = getenv('DANGALLUMINA_REGISTRAR_PASSWORD_HASH');
            $registrarPasswordHash = $environmentHash === false ? '' : $environmentHash;
        }

        $isAdmin = $requestedRole === 'admin'
            || ($requestedRole === '' && $emailIdentifier === strtolower($registrarEmail));

        if ($isAdmin) {
            if ($emailIdentifier !== strtolower($registrarEmail)) {
                json_response(401, ['error' => 'Email or password is incorrect.']);
            }
            if ($registrarPasswordHash === '' || !password_verify($password, $registrarPasswordHash)) {
                json_response(401, ['error' => 'Email or password is incorrect.']);
            }
            $row = [
                'student_id' => 0,
                'student_number' => null,
                'first_name' => 'Registrar',
                'last_name' => '',
                'email' => $registrarEmail,
                'role' => 'registrar',
            ];
        } else {
            $stmt = db()->prepare(
                'SELECT student_id, student_number, first_name, last_name, email, password, role, is_active
                 FROM students
                 WHERE (LOWER(email) = ? OR student_number = ?) AND role = ?'
            );
            $stmt->execute([$emailIdentifier, $identifier, 'student']);
            $row = $stmt->fetch();

            if (
                !$row
                || !(int)$row['is_active']
                || !is_string($row['password'])
                || !password_verify($password, $row['password'])
            ) {
                json_response(401, ['error' => 'Email or password is incorrect.']);
            }
            unset($row['password'], $row['is_active']);
            $row['student_id'] = (int)$row['student_id'];
        }

        set_authenticated_user($row);
        json_response(200, ['user' => $row]);

    case 'GET': // Who is logged in?
        json_response(200, ['user' => require_login()]);

    case 'DELETE': // Log out
        start_session();
        $cookie = session_get_cookie_params();
        $_SESSION = [];
        session_destroy();
        setcookie(session_name(), '', [
            'expires' => time() - 42000,
            'path' => $cookie['path'],
            'domain' => $cookie['domain'],
            'secure' => $cookie['secure'],
            'httponly' => $cookie['httponly'],
            'samesite' => $cookie['samesite'] ?? 'Lax',
        ]);
        json_response(200, ['message' => 'Logged out.']);

    default:
        json_response(405, ['error' => 'Method not allowed.']);
}