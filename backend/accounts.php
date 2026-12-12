<?php
declare(strict_types=1);

const ACCOUNT_FIELDS = "SELECT u.*, f.approved, f.ration_suffix, f.address, f.latitude, f.longitude, f.referral_code, f.constituency, f.referred_by, f.referred_by_user,
    (SELECT id FROM vg_file WHERE user_id = u.id AND purpose = 'photo' LIMIT 1) AS photo_id
    FROM vg_users u LEFT JOIN vg_families f ON f.id = u.family_id";

function currentAccount(): ?array
{
    if (!isset($_SESSION['uid'], $_SESSION['version'], $_SESSION['active'])) return null;
    if (time() - $_SESSION['active'] > 3600 || time() - $_SESSION['signed_in'] > 86400) {
        unset($_SESSION['uid'], $_SESSION['version'], $_SESSION['active'], $_SESSION['signed_in']);
        return null;
    }
    $user = sql(ACCOUNT_FIELDS . ' WHERE u.id = ?', [$_SESSION['uid']])->fetch();
    if (!$user || (int) $user['password_version'] !== $_SESSION['version'] || !$user['password_hash'] || !(bool) $user['is_active']) return null;
    $_SESSION['active'] = time();
    return $user;
}

function approved(array $user): bool
{
    return $user['role'] === 'Admin' || (bool) $user['approved'];
}

function requireAccount(?array $user, ?array $roles = null): array
{
    if (!$user) fail(401, 'Sign in to continue.');
    if (!(bool) $user['is_active'] || !approved($user) || ($roles && !in_array($user['role'], $roles, true))) fail(403, 'You do not have access to this action.');
    return $user;
}

function accountView(array $user, bool $self = false): array
{
    $view = [
        'id' => (int) $user['id'], 'name' => $user['name'], 'role' => $user['role'],
        'approved' => approved($user), 'accountReady' => (bool) $user['password_hash'],
        'active' => (bool) $user['is_active'], 'emailVerified' => $user['email_verified_at'] !== null,
        'constituency' => $user['constituency'] ? (int) $user['constituency'] : null,
        'memberId' => $user['constituency'] && $user['phone'] ? $user['constituency'] . '-' . $user['phone'] : null,
        'hasFamily' => $user['family_id'] !== null, 'canAddMembers' => $user['relation'] === 'Head',
        'designation' => $user['relation'],
        'phone' => $user['phone'], 'email' => $user['email'], 'address' => $user['address'],
        'rationCard' => $user['ration_suffix'] ? '•••• ' . $user['ration_suffix'] : null,
        'lat' => $user['latitude'], 'lng' => $user['longitude'],
        'photo' => $user['photo_id'] ? fileUrl((int) $user['photo_id']) : null,
    ];
    if ($self && $user['family_id'] && $user['relation'] === 'Head') {
        $view['profileDetails'] = [
            'age' => $user['age'], 'sex' => $user['sex'],
            'hasReferrer' => $user['referred_by'] !== null || $user['referred_by_user'] !== null,
            'rationPhotos' => sql("SELECT purpose FROM vg_file WHERE user_id = ? AND purpose IN ('ration_front','ration_back')",
                [$user['id']])->fetchAll(PDO::FETCH_COLUMN),
        ];
    }
    if ($self && approved($user)) {
        $view['referralCode'] = $view['memberId'] ?? $user['phone'] ?? ($user['relation'] === 'Head' ? $user['referral_code'] : null);
    }
    if ($self && approved($user) && $user['family_id']) {
        $view['familyMembers'] = sql("SELECT id, name, relation, age, sex,
            CASE WHEN password_hash IS NOT NULL THEN 'active'
                WHEN email IS NOT NULL THEN 'invited' ELSE 'profile' END AS status
            FROM vg_users WHERE family_id = ? AND relation <> 'Head' ORDER BY id", [$user['family_id']])->fetchAll();
    }
    return $view;
}

function householdDetails(array $input): array
{
    $age = ($input['age'] ?? '') !== '' ? intField($input, 'age', 18, 125) : null;
    $sex = strField($input, 'sex', 17, false) !== ''
        ? choice($input, 'sex', ['Male', 'Female', 'Other', 'Prefer not to say']) : null;
    $rationInput = strField($input, 'rationCard', 48, false);
    $ration = $rationInput !== '' ? strtoupper(preg_replace('~[\s/-]+~', '', $rationInput)) : null;
    if ($ration !== null && !preg_match('/^[A-Z0-9]{6,32}$/D', $ration)) {
        fail(422, 'Enter a valid family ration-card number.');
    }
    $lat = $input['lat'] ?? '';
    $lng = $input['lng'] ?? '';
    $latitude = $longitude = null;
    if ($lat !== '' || $lng !== '') {
        $latitude = filter_var($lat, FILTER_VALIDATE_FLOAT);
        $longitude = filter_var($lng, FILTER_VALIDATE_FLOAT);
        if ($latitude === false || $longitude === false || abs($latitude) > 90 || abs($longitude) > 180) {
            fail(422, 'Mark your home on the map or enter valid coordinates.');
        }
    }
    $address = strField($input, 'address', 400, false);
    return [
        'age' => $age, 'sex' => $sex, 'email' => emailField($input),
        'ration_digest' => $ration === null ? null : digest('ration', $ration),
        'ration_suffix' => $ration === null ? null : substr($ration, -4),
        'address' => $address === '' ? null : $address,
        'latitude' => $latitude, 'longitude' => $longitude,
        'constituency' => ($input['constituency'] ?? '') !== ''
            ? intField($input, 'constituency', 1, 234) : null,
        'referral' => strField($input, 'referredBy', 32, false),
    ];
}

function householdUploads(): array
{
    $files = [];
    foreach (['photo' => 'photo', 'rationFront' => 'ration_front', 'rationBack' => 'ration_back'] as $field => $purpose) {
        $file = upload($field, IMAGE_TYPES, 5 * 1024 * 1024, optional: true);
        if ($file !== null) $files[$purpose] = $file;
    }
    return $files;
}

function storeHouseholdUploads(int $userId, array $files): void
{
    if (!$files) return;
    $existing = sql("SELECT purpose FROM vg_file WHERE user_id = ? AND purpose IN ('photo','ration_front','ration_back')", [$userId])
        ->fetchAll(PDO::FETCH_COLUMN);
    $files = array_diff_key($files, array_flip($existing));
    $used = (int) sql("SELECT COALESCE(SUM(size), 0) FROM vg_file WHERE user_id = ? AND purpose IN ('vault','ration_front','ration_back')",
        [$userId])->fetchColumn();
    $used += ($files['ration_front']['size'] ?? 0) + ($files['ration_back']['size'] ?? 0);
    if ($used > VAULT_LIMIT) fail(409, 'Your 20 MB vault is full. Delete a file to make room.');
    $names = ['ration_front' => 'Ration card - front', 'ration_back' => 'Ration card - back'];
    foreach ($files as $purpose => $file) storeFile($file, $purpose, $userId, name: $names[$purpose] ?? null);
}

function registerFamily(array $input): void
{
    throttle('register', $_SERVER['REMOTE_ADDR'], 25, 3600);
    if (!in_array($input['acceptedTerms'] ?? null, ['true', true], true) || ($input['termsVersion'] ?? '') !== TERMS_VERSION) {
        fail(422, 'Accept the current terms and privacy notice to continue.');
    }
    $name = strField($input, 'name', 150);
    $phone = normalizePhone(strField($input, 'phone', 30));
    if ($phone === null) fail(422, 'Enter a valid Indian mobile number.');
    if ($phone === '9655929498') fail(409, 'This phone is reserved for the trust administrator.');
    $password = passwordHash($input);
    $details = householdDetails($input);
    $files = householdUploads();
    try {
        transaction(function () use ($details, $name, $phone, $password, $files): void {
            $referrer = resolveReferral($details['referral']);
            sql('INSERT INTO vg_families (ration_digest, ration_suffix, address, latitude, longitude, referral_code, referred_by, referred_by_user, constituency)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$details['ration_digest'], $details['ration_suffix'], $details['address'], $details['latitude'], $details['longitude'],
                    bin2hex(random_bytes(16)), $referrer['family_id'] ?? null, $referrer['id'] ?? null, $details['constituency']]);
            $family = (int) db()->lastInsertId();
            sql('INSERT INTO vg_users (family_id, name, age, sex, phone, email, password_hash, terms_version, terms_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())',
                [$family, $name, $details['age'], $details['sex'], $phone, $details['email'], $password, TERMS_VERSION]);
            storeHouseholdUploads((int) db()->lastInsertId(), $files);
        });
    } catch (PDOException $e) {
        uniqueConflict($e, 'This ration card, phone, or email is already registered. Sign in to add people to an existing household.');
    }
}

function completeHouseholdProfile(?array $actor, array $input): void
{
    if (!$actor) fail(401, 'Sign in to continue.');
    if (!$actor['family_id'] || $actor['relation'] !== 'Head') fail(403, 'Only the household lead can complete this profile.');
    $userId = (int) $actor['id'];
    throttle('household-profile', (string) $userId, 25, 3600);
    $details = householdDetails($input);
    $files = householdUploads();

    try {
        transaction(function () use ($userId, $actor, $details, $files): void {
            $lead = sql("SELECT family_id FROM vg_users WHERE id = ? AND is_active = 1 AND relation = 'Head' AND password_version = ? FOR UPDATE",
                [$userId, $actor['password_version']])->fetch();
            if (!$lead || !$lead['family_id']) fail(403, 'This profile cannot be updated.');
            $familyId = (int) $lead['family_id'];
            $family = sql('SELECT referred_by, referred_by_user FROM vg_families WHERE id = ? FOR UPDATE', [$familyId])->fetch();
            $referrer = null;
            if ($family['referred_by'] === null && $family['referred_by_user'] === null) {
                $referrer = resolveReferral($details['referral']);
                if ((int) ($referrer['id'] ?? 0) === $userId || (int) ($referrer['family_id'] ?? 0) === $familyId) {
                    fail(422, 'Enter a referrer from another household.');
                }
            }
            sql('UPDATE vg_users SET age = COALESCE(age, ?), sex = COALESCE(sex, ?), email = COALESCE(email, ?) WHERE id = ?',
                [$details['age'], $details['sex'], $details['email'], $userId]);
            sql('UPDATE vg_families SET ration_digest = COALESCE(ration_digest, ?), ration_suffix = COALESCE(ration_suffix, ?),
                address = COALESCE(address, ?), latitude = COALESCE(latitude, ?), longitude = COALESCE(longitude, ?),
                constituency = COALESCE(constituency, ?), referred_by = COALESCE(referred_by, ?),
                referred_by_user = COALESCE(referred_by_user, ?) WHERE id = ?',
                [$details['ration_digest'], $details['ration_suffix'], $details['address'], $details['latitude'], $details['longitude'],
                    $details['constituency'], $referrer['family_id'] ?? null, $referrer['id'] ?? null, $familyId]);
            storeHouseholdUploads($userId, $files);
        });
    } catch (PDOException $e) {
        uniqueConflict($e, 'That email or ration card is already registered.');
    }
}

function login(array $input): void
{
    $raw = strtolower(strField($input, 'identifier', 150));
    $isEmail = str_contains($raw, '@');
    $memberId = preg_match('/^(\d{1,3})-([6-9]\d{9})$/D', $raw, $parts);
    $identity = $isEmail ? $raw : ($memberId ? $parts[2] : (normalizePhone($raw) ?? ''));
    throttle('login-ip', $_SERVER['REMOTE_ADDR'], 40, 900);
    throttle('login-id', $identity, 10, 900);
    $field = $isEmail ? 'email' : 'phone';
    $row = sql("SELECT u.id, u.password_hash, u.password_version, u.is_active, f.constituency FROM vg_users u LEFT JOIN vg_families f ON f.id = u.family_id WHERE u.$field = ?", [$identity])->fetch();
    $hash = $row['password_hash'] ?? '$2y$12$kN6z2haLVNAcxfnL3neZgu0rVLMr93HsvOUw6NwdktJE1y.TlW/K.';
    $password = $input['password'] ?? '';
    if (!is_string($password) || strlen($password) > 72 || str_contains($password, "\0")
        || !password_verify($password, $hash) || empty($row['password_hash'])
        || ($memberId && (!$row['constituency'] || (int) $row['constituency'] !== (int) $parts[1]))) {
        fail(401, 'The phone, email or password is incorrect.');
    }

    if (!(bool) $row['is_active']) fail(403, 'This account is inactive. Contact the trust.');

    session_regenerate_id(true);
    $_SESSION = [
        'uid' => (int) $row['id'], 'version' => (int) $row['password_version'],
        'csrf' => bin2hex(random_bytes(32)), 'active' => time(), 'signed_in' => time(),
    ];
}

function inviteMember(array $actor, int $id): bool
{
    throttle('invite', (string) $actor['id'], 20, 3600);
    $token = bin2hex(random_bytes(32));
    $email = transaction(function () use ($actor, $id, $token): string {
        $member = sql("SELECT email FROM vg_users WHERE id = ? AND family_id = ? AND relation <> 'Head'
            AND password_hash IS NULL AND email IS NOT NULL FOR UPDATE", [$id, $actor['family_id']])->fetch();
        if (!$member) fail(404, 'Pending invitation not found.');
        sql('UPDATE vg_users SET token_digest = ?, token_until = UTC_TIMESTAMP() + INTERVAL 24 HOUR WHERE id = ?',
            [digest('invite', $token), $id]);
        return $member['email'];
    });
    $link = rtrim(config()['site_url'], '/') . '/#setup=' . $token;
    $sent = @mail($email, 'Set up your Vinnagam account',
        "A family member invited you to Vinnagam. Open this link within 24 hours to choose your password:\n\n$link\n\nIf you did not expect this email, you can ignore it.",
        ['From' => config()['mail_from'], 'Content-Type' => 'text/plain; charset=UTF-8']);
    if (!$sent) {
        sql('UPDATE vg_users SET token_digest = NULL, token_until = NULL WHERE id = ? AND token_digest = ?', [$id, digest('invite', $token)]);
    }
    return $sent;
}

function addMember(array $actor, array $input): array
{
    if (!$actor['family_id'] || $actor['relation'] !== 'Head') fail(403, 'Only the household lead can add family members.');
    $name = strField($input, 'name', 150);
    $age = intField($input, 'age', 0, 125);
    $sex = choice($input, 'sex', ['Male', 'Female', 'Other', 'Prefer not to say']);
    $relation = choice($input, 'relation', ['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Sibling', 'Other']);
    if (($input['permission'] ?? false) !== true) fail(422, 'Confirm you have permission to add this person.');
    $email = ($input['separateAccount'] ?? false) === true ? emailField($input, true) : null;
    $phoneInput = $email ? strField($input, 'phone', 30, false) : '';
    $phone = $phoneInput !== '' ? normalizePhone($phoneInput) : null;
    if ($phoneInput !== '' && (!$phone || $phone === '9655929498')) fail(422, 'Enter a valid member mobile number.');
    try {
        sql('INSERT INTO vg_users (family_id, name, age, sex, relation, email, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [$actor['family_id'], $name, $age, $sex, $relation, $email, $phone]);
        $id = (int) db()->lastInsertId();
    } catch (PDOException $e) {
        uniqueConflict($e, 'This email or mobile number is already registered.');
    }
    return ['invited' => $email !== null, 'mailAccepted' => $email !== null && inviteMember($actor, $id)];
}

function setUpPassword(array $input): void
{
    throttle('setup', $_SERVER['REMOTE_ADDR'], 30, 900);
    $token = strField($input, 'token', 64);
    if (!preg_match('/^[a-f0-9]{64}$/D', $token)) fail(422, 'This invitation is invalid or has expired.');
    if (($input['acceptedTerms'] ?? false) !== true || ($input['termsVersion'] ?? '') !== TERMS_VERSION) {
        fail(422, 'Accept the current terms and privacy notice to continue.');
    }
    $hash = passwordHash($input);
    $count = sql('UPDATE vg_users u JOIN vg_families f ON f.id = u.family_id
        SET u.password_hash = ?, u.password_version = u.password_version + 1, u.token_digest = NULL,
            u.token_until = NULL, u.terms_version = ?, u.terms_at = UTC_TIMESTAMP(), u.email_verified_at = UTC_TIMESTAMP()
        WHERE u.token_digest = ? AND u.token_until > UTC_TIMESTAMP() AND u.password_hash IS NULL AND u.is_active = 1 AND f.approved = 1',
        [$hash, TERMS_VERSION, digest('invite', $token)])->rowCount();
    if ($count !== 1) fail(422, 'This invitation is invalid or has expired. Ask your household lead to resend it.');
}

function approveFamily(array $actor, int $id): void
{
    transaction(function () use ($actor, $id): void {
        $family = sql("SELECT family_id FROM vg_users WHERE id = ? AND relation = 'Head'", [$id])->fetchColumn();
        if (!$family) fail(404, 'Household not found.');
        $count = sql('UPDATE vg_families SET approved = 1, approved_at = UTC_TIMESTAMP() WHERE id = ? AND approved = 0', [$family])->rowCount();
        if ($count) audit($actor, 'approve_family', $id);
    });
}

function changeRole(array $actor, int $id, array $input): void
{
    $role = choice($input, 'role', array_slice(ROLES, 1));
    transaction(function () use ($actor, $id, $role): void {
        sql("SELECT name FROM vg_lock WHERE name = 'roles' FOR UPDATE")->fetchColumn();
        $liveRole = sql('SELECT role FROM vg_users WHERE id = ? AND is_active = 1', [$actor['id']])->fetchColumn();
        if (!in_array($liveRole, MANAGERS, true)) fail(403, 'Your role no longer allows this action.');
        $user = sql(ACCOUNT_FIELDS . ' WHERE u.id = ?', [$id])->fetch();
        if (!$user) fail(404, 'Member not found.');
        if ($user['role'] === 'Admin' || $id === (int) $actor['id']) fail(403, 'The administrator role and your own role are protected.');
        if ($liveRole !== 'Admin' && ($user['role'] === 'Village Level Office Bearer' || $role === 'Village Level Office Bearer')) {
            fail(403, 'Only the administrator can appoint or remove office bearers.');
        }
        if (!approved($user) || !$user['password_hash'] || !(bool) $user['is_active']) fail(409, 'Approve the household and activate the login before assigning a role.');
        if ($user['role'] === $role) return;
        if (isset(ROLE_LIMITS[$role]) && (int) sql('SELECT COUNT(*) FROM vg_users WHERE role = ?', [$role])->fetchColumn() >= ROLE_LIMITS[$role]) {
            fail(409, 'This team has reached its member limit.');
        }
        sql('UPDATE vg_users SET role = ? WHERE id = ?', [$role, $id]);
        sql('DELETE FROM vg_account_link WHERE user_id = ? AND purpose = ?', [$id, 'reset']);
        audit($actor, 'change_role', $id, $role);
    });
}

function resolveReferral(string $code): ?array
{
    if ($code === '') return null;
    if (preg_match('/^(\d{1,3})-([6-9]\d{9})$/D', $code, $parts)) {
        $person = sql("SELECT u.id, u.family_id FROM vg_users u JOIN vg_families f ON f.id = u.family_id
            WHERE u.phone = ? AND u.password_hash IS NOT NULL AND f.constituency = ? AND f.approved = 1 AND u.is_active = 1", [$parts[2], $parts[1]])->fetch();
    } elseif ($phone = normalizePhone($code)) {
        $person = sql("SELECT u.id, u.family_id FROM vg_users u LEFT JOIN vg_families f ON f.id = u.family_id
            WHERE u.phone = ? AND u.password_hash IS NOT NULL AND u.is_active = 1 AND (f.approved = 1 OR u.role = 'Admin')", [$phone])->fetch();
    } else {
        $person = sql("SELECT u.id, u.family_id FROM vg_families f JOIN vg_users u ON u.family_id = f.id AND u.relation = 'Head'
            WHERE f.referral_code = ? AND f.approved = 1 AND u.is_active = 1", [$code])->fetch();
    }
    if (!$person) fail(422, 'Referral code not found. Enter the referrer’s member ID or mobile number, or leave it blank.');
    return $person;
}

function managedAccount(array $actor, int $id): array
{
    $liveRole = sql('SELECT role FROM vg_users WHERE id = ? AND is_active = 1', [$actor['id']])->fetchColumn();
    $target = sql(ACCOUNT_FIELDS . ' WHERE u.id = ? FOR UPDATE', [$id])->fetch();
    if (!$target) fail(404, 'Member not found.');
    if (!in_array($liveRole, MANAGERS, true) || $target['role'] === 'Admin' || (int) $actor['id'] === $id
        || ($target['role'] === 'Village Level Office Bearer' && $liveRole !== 'Admin')) {
        fail(403, 'This account is protected. Contact the administrator.');
    }
    return $target;
}

function setMemberActive(array $actor, int $id, array $input): void
{
    $active = $input['active'] ?? null;
    if (!is_bool($active)) fail(422, 'Choose an account status.');
    transaction(function () use ($actor, $id, $active): void {
        sql("SELECT name FROM vg_lock WHERE name = 'roles' FOR UPDATE")->fetchColumn();
        $target = managedAccount($actor, $id);
        if ((bool) $target['is_active'] === $active) return;
        sql('UPDATE vg_users SET is_active = ?, password_version = password_version + 1 WHERE id = ?', [(int) $active, $id]);
        sql('DELETE FROM vg_account_link WHERE user_id = ?', [$id]);
        audit($actor, 'member_status', $id, $active ? 'active' : 'inactive');
    });
}
