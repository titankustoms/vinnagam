<?php
declare(strict_types=1);

require __DIR__ . '/common.php';

if (PHP_SAPI !== 'cli') exit(1);

$operation = $argv[1] ?? '';
$email = strtolower($argv[2] ?? 'admin@vinnagam.org');
if (!in_array($operation, ['create', 'reset'], true) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Usage: php admin.php create|reset [admin-email]\n");
    exit(1);
}

fwrite(STDERR, "Enter the administrator password (12 characters minimum): ");
$hideInput = defined('STDIN') && function_exists('stream_isatty') && stream_isatty(STDIN);
try {
    if ($hideInput) system('stty -echo');
    $password = rtrim(fgets(STDIN) ?: '', "\r\n");
} finally {
    if ($hideInput) system('stty echo');
    fwrite(STDERR, "\n");
}

try {
    $hash = passwordHash(['password' => $password]);
    if ($operation === 'create') {
        sql("INSERT INTO vg_users (name, phone, email, password_hash, role, admin_slot)
            VALUES ('Vinnagam Administrator', '9655929498', ?, ?, 'Admin', 1)", [$email, $hash]);
    } else {
        $count = sql("UPDATE vg_users SET email = ?, password_hash = ?, password_version = password_version + 1,
            token_digest = NULL, token_until = NULL WHERE admin_slot = 1 AND role = 'Admin'", [$email, $hash])->rowCount();
        if ($count !== 1) fail(404, 'Create the administrator first.');
    }
    fwrite(STDOUT, "Administrator credentials set. Sign in with 9655929498 or the configured email.\n");
} catch (ApiError $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
} catch (Throwable $e) {
    fwrite(STDERR, "Administrator setup failed. Check database configuration and whether the account or email already exists.\n");
    exit(1);
}
