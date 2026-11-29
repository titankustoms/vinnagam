<?php
declare(strict_types=1);

const ROLES = [
    'Admin', 'Village Level Office Bearer', 'Event Organising Team',
    'Volunteer', 'Government Connecting Volunteer', 'Family Member',
];
const MANAGERS = ['Admin', 'Village Level Office Bearer'];
const PUBLISHERS = ['Admin', 'Village Level Office Bearer', 'Event Organising Team'];
const ROLE_LIMITS = ['Event Organising Team' => 5, 'Volunteer' => 10, 'Government Connecting Volunteer' => 5];
const TERMS_VERSION = '2026-11-29';
const VAULT_LIMIT = 20 * 1024 * 1024;
const CHUNK_SIZE = 512 * 1024;

final class ApiError extends RuntimeException {}

function fail(int $status, string $message): never
{
    throw new ApiError($message, $status);
}

function config(): array
{
    static $config;
    if ($config === null) {
        $config = require __DIR__ . '/config.php';
        $key = base64_decode($config['encryption_key'], true);
        if ($key === false || strlen($key) !== SODIUM_CRYPTO_SECRETBOX_KEYBYTES) {
            throw new RuntimeException('Invalid encryption key configuration.');
        }
        $config['key'] = $key;
    }
    return $config;
}

function db(): PDO
{
    static $db;
    if ($db === null) {
        $c = config();
        $db = new PDO($c['dsn'], $c['db_user'], $c['db_password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $db->exec("SET time_zone = '+00:00'");
    }
    return $db;
}

function sql(string $query, array $args = []): PDOStatement
{
    $stmt = db()->prepare($query);
    $stmt->execute($args);
    return $stmt;
}

function transaction(callable $work): mixed
{
    db()->beginTransaction();
    try {
        $result = $work();
        db()->commit();
        return $result;
    } catch (Throwable $e) {
        db()->rollBack();
        throw $e;
    }
}

function strField(array $input, string $key, int $max, bool $required = true): string
{
    $raw = $input[$key] ?? '';
    $value = is_string($raw) ? trim($raw) : '';
    if (($required && $value === '') || !preg_match('//u', $value) || strlen($value) > $max * 4
        || preg_match_all('/./us', $value) > $max) {
        fail(422, "Check the {$key} field.");
    }
    return $value;
}

function intField(array $input, string $key, int $min, int $max): int
{
    $value = filter_var($input[$key] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => $min, 'max_range' => $max]]);
    if ($value === false) fail(422, "Check the {$key} field.");
    return $value;
}

function choice(array $input, string $key, array $choices): string
{
    $value = $input[$key] ?? null;
    if (!in_array($value, $choices, true)) fail(422, "Choose a valid {$key}.");
    return $value;
}

function normalizePhone(string $value): ?string
{
    $value = preg_replace('/[\s()-]/', '', $value);
    return preg_match('/^(?:\+91|91|0)?([6-9][0-9]{9})$/D', $value, $match) ? $match[1] : null;
}

function emailField(array $input, bool $required = false): ?string
{
    $email = strtolower(strField($input, 'email', 150, $required));
    if ($email === '') return null;
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(422, 'Enter a valid email address.');
    return $email;
}

function passwordHash(array $input): string
{
    $password = $input['password'] ?? '';
    if (!is_string($password) || !preg_match('//u', $password) || strlen($password) > 72
        || str_contains($password, "\0") || preg_match_all('/./us', $password) < 12) {
        fail(422, 'Use a password of at least 12 characters and at most 72 UTF-8 bytes.');
    }
    return password_hash($password, PASSWORD_DEFAULT);
}

function digest(string $scope, string $value): string
{
    return hash_hmac('sha256', $scope . ':' . $value, config()['key'], true);
}

function throttle(string $scope, string $key, int $limit, int $seconds): void
{
    $start = intdiv(time(), $seconds) * $seconds;
    $bucket = digest($scope, $key);
    sql('INSERT INTO vg_rate VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1', [$bucket, $start]);
    if ((int) sql('SELECT hits FROM vg_rate WHERE bucket = ? AND window_start = ?', [$bucket, $start])->fetchColumn() > $limit) {
        fail(429, 'Too many attempts. Wait a few minutes and try again.');
    }
}

function fileUrl(int $id): string
{
    return '/api/index.php?action=file&id=' . $id;
}

function audit(array $actor, string $action, int $target, string $detail = ''): void
{
    sql('INSERT INTO vg_audit (actor_id, action, subject_id, detail) VALUES (?, ?, ?, ?)', [$actor['id'], $action, $target, $detail]);
}

function uniqueConflict(PDOException $e, string $message): never
{
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) fail(409, $message);
    throw $e;
}
