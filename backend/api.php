<?php
declare(strict_types=1);

require __DIR__ . '/common.php';
require __DIR__ . '/accounts.php';
require __DIR__ . '/media.php';
require __DIR__ . '/content.php';
require __DIR__ . '/constituencies.php';
require __DIR__ . '/member-directory.php';
require __DIR__ . '/password-recovery.php';

date_default_timezone_set('Asia/Kolkata');
ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');

function reply(array $body, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'];
    $id = max(0, (int) ($_GET['id'] ?? 0));
    $production = str_starts_with(config()['site_url'], 'https://');
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    if ($production && !$https) fail(403, 'This service requires HTTPS.');

    if ($action === 'content' && $method === 'GET') reply(publicContent());
    if ($action === 'team' && $method === 'GET') {
        reply(['users' => sql("SELECT id, name, role FROM vg_users WHERE role <> 'Family Member' AND is_active = 1 ORDER BY admin_slot DESC, role, name")->fetchAll()]);
    }

    if ($action === 'constituencies' && $method === 'GET') {
        reply(['constituencies' => array_map(static fn(array $row): array => [
            'number' => $row['number'], 'name' => $row['name'],
        ], constituencyBoundaries())]);
    }

    if ($action !== 'file' || isset($_COOKIE['VINNAGAM'])) {
        session_name('VINNAGAM');
        session_start(['use_strict_mode' => 1, 'use_only_cookies' => 1, 'cookie_httponly' => 1,
            'cookie_secure' => $production, 'cookie_samesite' => 'Lax', 'cookie_path' => '/']);
        $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    }
    $actor = currentAccount();

    if ($method === 'GET' || $method === 'HEAD') {
        switch ($action) {
            case 'file':
                sendFile($id, $actor);
            case 'session':
                reply(['user' => $actor ? accountView($actor, true) : null, 'csrf' => $_SESSION['csrf'], 'termsVersion' => TERMS_VERSION]);
            case 'directory':
                reply(['users' => memberDirectory(requireAccount($actor, MANAGERS))]);
            case 'directory-export':
                exportDirectory(requireAccount($actor, MANAGERS), is_string($_GET['kind'] ?? null) ? $_GET['kind'] : '');
            case 'vault':
                reply(['files' => vaultList((int) requireAccount($actor)['id'])]);
            case 'queries':
                reply(['queries' => queryList(requireAccount($actor))]);
        }
    } elseif ($method === 'POST') {
        if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) fail(403, 'Refresh the page and try again.');
        $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
        if (str_starts_with($contentType, 'application/json')) {
            if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 65536) fail(413, 'Request is too large.');
            $input = json_decode(file_get_contents('php://input', false, null, 0, 65537), true);
            if (!is_array($input)) fail(400, 'Invalid request body.');
        } else {
            if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0 && !$_POST && !$_FILES) fail(413, 'Upload exceeds the server request limit.');
            $input = $_POST;
        }

        switch ($action) {
            case 'login':
                login($input);
                reply(['ok' => true]);
            case 'logout':
                $_SESSION = [];
                session_destroy();
                setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => '/', 'secure' => $production, 'httponly' => true, 'samesite' => 'Lax']);
                reply(['ok' => true]);
            case 'locate-constituency':
                $latitude = filter_var($input['lat'] ?? '', FILTER_VALIDATE_FLOAT);
                $longitude = filter_var($input['lng'] ?? '', FILTER_VALIDATE_FLOAT);
                if ($latitude === false || $longitude === false || abs($latitude) > 90 || abs($longitude) > 180) fail(422, 'Invalid map pin.');
                reply(['constituency' => constituencyAt($latitude, $longitude)]);
            case 'verify-email-send':
                $user = requireAccount($actor);
                if (!$user['email']) fail(422, 'This account does not have an email address.');
                if ($user['email_verified_at']) reply(['ok' => true]);
                throttle('verify-email', (string) $user['id'], 3, 900);
                if (!sendAccountLink($user, 'verify')) fail(503, 'Email delivery is unavailable. Contact the trust.');
                reply(['ok' => true]);
            case 'verify-email':
                completeAccountLink($input, 'verify');
                reply(['ok' => true]);
            case 'password-reset-request':
                requestPasswordReset($input);
                reply(['ok' => true]);
            case 'password-reset-complete':
                completeAccountLink($input, 'reset');
                reply(['ok' => true]);
            case 'password-reset-link':
                reply(['url' => officerResetLink(requireAccount($actor, MANAGERS), $id)]);
            case 'member-status':
                setMemberActive(requireAccount($actor, MANAGERS), $id, $input);
                reply(['ok' => true]);
            case 'register':
                registerFamily($input);
                reply(['ok' => true], 201);
            case 'household-profile':
                completeHouseholdProfile($actor, $input);
                reply(['ok' => true]);
            case 'setup':
                setUpPassword($input);
                reply(['ok' => true]);
            case 'member':
                reply(addMember(requireAccount($actor), $input), 201);
            case 'resend':
                $lead = requireAccount($actor);
                if (!$lead['family_id'] || $lead['relation'] !== 'Head') fail(403, 'Only the household lead can resend invitations.');
                reply(['mailAccepted' => inviteMember($lead, $id)]);
            case 'vault-upload':
                $member = requireAccount($actor);
                session_write_close();
                addToVault((int) $member['id']);
                reply(['files' => vaultList((int) $member['id'])], 201);
            case 'vault-delete':
                $member = requireAccount($actor);
                transaction(function () use ($member, $id): void {
                    sql('SELECT id FROM vg_users WHERE id = ? FOR UPDATE', [$member['id']])->fetchColumn();
                    if (!sql("DELETE FROM vg_file WHERE id = ? AND user_id = ? AND purpose IN ('vault','ration_front','ration_back')", [$id, $member['id']])->rowCount()) {
                        fail(404, 'File not found.');
                    }
                });
                reply(['files' => vaultList((int) $member['id'])]);
            case 'approve':
                approveFamily(requireAccount($actor, MANAGERS), $id);
                reply(['ok' => true]);
            case 'role':
                changeRole(requireAccount($actor, MANAGERS), $id, $input);
                reply(['ok' => true]);
            case 'publish':
                $editor = requireAccount($actor, PUBLISHERS);
                $kind = choice($input, 'kind', ['gallery', 'news', 'obituary']);
                session_write_close();
                savePost($editor, $kind, $id, $input);
                reply(['ok' => true]);
            case 'post-delete':
                $editor = requireAccount($actor, PUBLISHERS);
                transaction(function () use ($editor, $id): void {
                    if (!sql('DELETE FROM vg_post WHERE id = ?', [$id])->rowCount()) fail(404, 'Post not found.');
                    audit($editor, 'delete_post', $id);
                });
                reply(['ok' => true]);
            case 'query':
                $sender = requireAccount($actor);
                submitQuery($sender, $input);
                reply(['queries' => queryList($sender)], 201);
        }
    }

    fail(404, 'This endpoint does not exist.');
} catch (ApiError $e) {
    reply(['error' => $e->getMessage()], $e->getCode());
} catch (Throwable $e) {
    error_log('Vinnagam API failure: ' . get_class($e) . ' at ' . basename($e->getFile()) . ':' . $e->getLine());
    reply(['error' => 'The portal could not complete the request. Please try again.'], 500);
}
