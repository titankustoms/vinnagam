<?php
declare(strict_types=1);

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm'];

function upload(string $field, array $types, int $limit, bool $optional = false): ?array
{
    $file = $_FILES[$field] ?? [];
    $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
    if ($error === UPLOAD_ERR_NO_FILE && $optional) return null;
    if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) fail(413, 'File exceeds the upload limit.');
    if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) fail(422, 'Choose a file from your device.');
    $size = filesize($file['tmp_name']);
    if (!$size || $size > $limit) fail(413, 'File is empty or exceeds the upload limit.');

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if (!in_array($mime, $types, true)) fail(422, 'This file format is unsupported.');
    $dimensions = in_array($mime, IMAGE_TYPES, true) ? @getimagesize($file['tmp_name']) : null;
    if ($dimensions === false || ($dimensions && ($dimensions['mime'] !== $mime
        || $dimensions[0] < 1 || $dimensions[1] < 1 || $dimensions[0] * $dimensions[1] > 80000000))) {
        fail(422, 'The image is invalid or its dimensions are too large.');
    }

    $name = preg_replace('/[\x00-\x1F\x7F]/u', '', basename($file['name']));
    if (!$name || strlen($name) > 200) $name = 'upload';
    return [
        'path' => $file['tmp_name'], 'name' => $name, 'size' => $size, 'mime' => $mime,
        'width' => $dimensions[0] ?? null, 'height' => $dimensions[1] ?? null,
    ];
}

function storeFile(array $file, string $purpose, ?int $userId, ?int $postId = null, ?string $name = null): int
{
    $stream = fopen($file['path'], 'rb');
    if (!$stream) throw new RuntimeException('Unable to open upload.');
    try {
        sql('INSERT INTO vg_file (user_id, post_id, purpose, name, mime, size, width, height)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$userId, $postId, $purpose, $name ? $name . '.' . ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', 'image/avif' => 'avif'][$file['mime']] : $file['name'], $file['mime'], $file['size'], $file['width'], $file['height']]);
        $id = (int) db()->lastInsertId();
        $insert = db()->prepare('INSERT INTO vg_file_chunk VALUES (?, ?, ?)');
        $length = 0;
        for ($part = 0; $length < $file['size']; $part++) {
            $chunk = fread($stream, CHUNK_SIZE);
            if ($chunk === false || $chunk === '') throw new RuntimeException('Upload was incomplete.');
            $length += strlen($chunk);
            if ($purpose !== 'public') {
                $nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);
                $chunk = $nonce . sodium_crypto_secretbox($chunk, $nonce, digest('file-chunk', "$id:$part"));
            }
            $insert->execute([$id, $part, $chunk]);
        }
        if ($length !== $file['size']) throw new RuntimeException('Upload size mismatch.');
        return $id;
    } finally {
        fclose($stream);
    }
}

function byteRange(int $size): array
{
    $header = $_SERVER['HTTP_RANGE'] ?? '';
    if ($header === '') return [0, $size - 1, false];
    if (preg_match('/^bytes=(\d*)-(\d*)$/D', $header, $match)) {
        if ($match[1] !== '') {
            $start = (int) $match[1];
            $end = $match[2] === '' ? $size - 1 : min($size - 1, (int) $match[2]);
            if ($start <= $end) return [$start, $end, true];
        } elseif ((int) $match[2] > 0) {
            return [max(0, $size - (int) $match[2]), $size - 1, true];
        }
    }
    header("Content-Range: bytes */$size");
    fail(416, 'The requested range is unavailable.');
}

function sendFile(int $id, ?array $actor): never
{
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
    db()->beginTransaction();
    try {
        $file = sql('SELECT * FROM vg_file WHERE id = ?', [$id])->fetch();
        if (!$file) fail(404, 'File not found.');
        $owner = $actor && (int) $file['user_id'] === (int) $actor['id'];
        $manager = $actor && in_array($actor['role'], MANAGERS, true);
        $rationPhoto = str_starts_with($file['purpose'], 'ration_');
        $pendingReview = $rationPhoto && $manager && sql('SELECT 1 FROM vg_users u JOIN vg_families f ON f.id = u.family_id
            WHERE u.id = ? AND f.approved = 0', [$file['user_id']])->fetchColumn();
        if ($file['purpose'] !== 'public' && !($owner && (!$rationPhoto || approved($actor)))
            && !($file['purpose'] === 'photo' && $manager) && !$pendingReview) {
            fail(404, 'File not found.');
        }

        $size = (int) $file['size'];
        [$start, $end, $partial] = $file['purpose'] === 'public'
            ? byteRange($size) : [0, $size - 1, false];
        $length = $end - $start + 1;
        if ($partial) {
            http_response_code(206);
            header("Content-Range: bytes $start-$end/$size");
        }
        header('Content-Type: ' . $file['mime']);
        header('Content-Length: ' . $length);
        if ($file['purpose'] === 'public') {
            header('Accept-Ranges: bytes');
        } elseif ($file['purpose'] === 'vault' || $rationPhoto) {
            header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($file['name']));
        }

        if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
            $read = db()->prepare('SELECT bytes FROM vg_file_chunk WHERE file_id = ? AND part = ?');
            for ($part = intdiv($start, CHUNK_SIZE); $part <= intdiv($end, CHUNK_SIZE); $part++) {
                $read->execute([$id, $part]);
                $bytes = $read->fetchColumn();
                $read->closeCursor();
                if ($bytes === false) throw new RuntimeException('Stored file is incomplete.');
                if ($file['purpose'] !== 'public') {
                    $offset = SODIUM_CRYPTO_SECRETBOX_NONCEBYTES;
                    $bytes = sodium_crypto_secretbox_open(substr($bytes, $offset), substr($bytes, 0, $offset), digest('file-chunk', "$id:$part"));
                    if ($bytes === false) throw new RuntimeException('Stored file failed integrity verification.');
                }
                $chunkStart = $part * CHUNK_SIZE;
                echo substr($bytes, max(0, $start - $chunkStart), min($end + 1, $chunkStart + CHUNK_SIZE) - max($start, $chunkStart));
            }
        }
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        if (headers_sent()) {
            error_log('Vinnagam file streaming failed: ' . get_class($e));
            exit;
        }
        header_remove('Content-Length');
        header_remove('Content-Disposition');
        throw $e;
    }
    exit;
}

function vaultList(int $user): array
{
    $files = sql("SELECT id, name, size, DATE(created_at) AS date FROM vg_file
        WHERE user_id = ? AND purpose IN ('vault','ration_front','ration_back') ORDER BY id DESC", [$user])->fetchAll();
    return array_map(static fn(array $file): array => $file + ['url' => fileUrl((int) $file['id'])], $files);
}

function addToVault(int $user): void
{
    $file = upload('file', array_merge(IMAGE_TYPES, VIDEO_TYPES, ['application/pdf']), VAULT_LIMIT);
    transaction(function () use ($user, $file): void {
        sql('SELECT id FROM vg_users WHERE id = ? FOR UPDATE', [$user])->fetchColumn();
        $used = (int) sql("SELECT COALESCE(SUM(size), 0) FROM vg_file WHERE user_id = ? AND purpose IN ('vault','ration_front','ration_back')", [$user])->fetchColumn();
        if ($used + $file['size'] > VAULT_LIMIT) fail(409, 'Your 20 MB vault is full. Delete a file to make room.');
        storeFile($file, 'vault', $user);
    });
}
