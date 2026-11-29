<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

function issueAccountLink(int $id, string $purpose): array
{
    $token = bin2hex(random_bytes(32));
    $hashed = digest($purpose, $token);
    sql('INSERT INTO vg_account_link (user_id, purpose, digest, expires_at)
        VALUES (?, ?, ?, UTC_TIMESTAMP() + INTERVAL 30 MINUTE)
        ON DUPLICATE KEY UPDATE digest = ?, expires_at = UTC_TIMESTAMP() + INTERVAL 30 MINUTE',
        [$id, $purpose, $hashed, $hashed]);
    return ['url' => rtrim(config()['site_url'], '/') . '/#' . $purpose . '=' . $token, 'digest' => $hashed];
}

function sendAccountLink(array $user, string $purpose): bool
{
    $smtp = config()['smtp'] ?? [];
    if (empty($smtp['host']) || empty($smtp['username']) || empty($smtp['password']) || !is_file(__DIR__ . '/vendor/autoload.php')) return false;
    $id = (int) $user['id'];
    $link = issueAccountLink($id, $purpose);
    try {
        require_once __DIR__ . '/vendor/autoload.php';
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Timeout = 8;
        $mail->Host = $smtp['host'];
        $mail->Port = (int) $smtp['port'];
        $mail->SMTPAuth = true;
        $mail->Username = $smtp['username'];
        $mail->Password = $smtp['password'];
        $mail->SMTPSecure = ($smtp['encryption'] ?? '') === 'smtps' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->setFrom(config()['mail_from'], 'Vinnagam');
        $mail->addAddress($user['email']);
        $mail->Subject = $purpose === 'verify' ? 'Verify your Vinnagam email' : 'Reset your Vinnagam password';
        $mail->Body = "Open this Vinnagam link within 30 minutes:\n\n" . $link['url'] . "\n\nIf you did not request it, you can ignore this message.";
        return $mail->send();
    } catch (Throwable $error) {
        sql('DELETE FROM vg_account_link WHERE digest = ?', [$link['digest']]);
        error_log('Vinnagam account email failed: ' . get_class($error));
        return false;
    }
}

function requestPasswordReset(array $input): void
{
    throttle('reset-ip', $_SERVER['REMOTE_ADDR'], 15, 900);
    $email = emailField($input, true);
    throttle('reset-email', $email, 3, 900);
    $user = sql(ACCOUNT_FIELDS . ' WHERE u.email = ?', [$email])->fetch();
    if ($user && approved($user) && $user['is_active'] && $user['email_verified_at'] && $user['password_hash']) {
        sendAccountLink($user, 'reset');
    }
}

function officerResetLink(array $actor, int $id): string
{
    throttle('officer-reset', (string) $actor['id'], 30, 3600);
    return transaction(function () use ($actor, $id): string {
        sql("SELECT name FROM vg_lock WHERE name = 'roles' FOR UPDATE")->fetchColumn();
        $target = managedAccount($actor, $id);
        if (!approved($target) || !$target['is_active'] || !$target['password_hash']) {
            fail(409, 'Only an active, approved login can be reset.');
        }
        $link = issueAccountLink($id, 'reset');
        audit($actor, 'issue_password_reset', $id);
        return $link['url'];
    });
}

function completeAccountLink(array $input, string $purpose): void
{
    throttle('complete-' . $purpose, $_SERVER['REMOTE_ADDR'], 30, 900);
    $token = strField($input, 'token', 64);
    if (!preg_match('/^[a-f0-9]{64}$/D', $token)) fail(422, 'This link is invalid or has expired.');
    $hash = $purpose === 'reset' ? passwordHash($input) : null;
    $digest = digest($purpose, $token);
    transaction(function () use ($purpose, $hash, $digest): void {
        $id = sql('SELECT user_id FROM vg_account_link WHERE digest = ? AND purpose = ? AND expires_at > UTC_TIMESTAMP()',
            [$digest, $purpose])->fetchColumn();
        if (!$id) fail(422, 'This link is invalid or has expired.');
        $user = sql(ACCOUNT_FIELDS . ' WHERE u.id = ? FOR UPDATE', [$id])->fetch();
        if (!$user || !$user['is_active'] || !approved($user) || !$user['password_hash']
            || !sql('DELETE FROM vg_account_link WHERE digest = ? AND purpose = ? AND expires_at > UTC_TIMESTAMP()', [$digest, $purpose])->rowCount()) {
            fail(422, 'This link is invalid or has expired.');
        }
        if ($purpose === 'verify') {
            sql('UPDATE vg_users SET email_verified_at = UTC_TIMESTAMP() WHERE id = ?', [$id]);
        } else {
            sql('UPDATE vg_users SET password_hash = ?, password_version = password_version + 1 WHERE id = ?', [$hash, $id]);
        }
    });
}
