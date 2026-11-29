<?php
declare(strict_types=1);

return [
    'dsn' => 'mysql:host=localhost;dbname=vinnagam;charset=utf8mb4',
    'db_user' => 'vinnagam',
    'db_password' => '',
    'site_url' => 'https://vinnagam.org',
    'mail_from' => 'admin@vinnagam.org',
    'smtp' => [
        'host' => '',
        'port' => 587,
        'encryption' => 'tls', // tls for STARTTLS or smtps for implicit TLS
        'username' => '',
        'password' => '',
    ],
    'encryption_key' => '', // 32 random bytes, base64-encoded
];
