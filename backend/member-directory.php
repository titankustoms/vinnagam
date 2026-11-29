<?php
declare(strict_types=1);

function memberDirectory(array $actor): array
{
    $users = array_map(static fn(array $row): array => accountView($row) + ['familyId' => $row['family_id']],
        sql(ACCOUNT_FIELDS . ' ORDER BY f.approved ASC, u.id DESC')->fetchAll());
    $cardFiles = sql("SELECT v.id, v.user_id, v.purpose FROM vg_file v JOIN vg_users u ON u.id = v.user_id
        JOIN vg_families f ON f.id = u.family_id WHERE f.approved = 0 AND v.purpose IN ('ration_front','ration_back')")->fetchAll();
    $byUser = [];
    foreach ($cardFiles as $file) {
        $byUser[$file['user_id']][$file['purpose']] = fileUrl((int) $file['id']);
    }
    $counts = $actor['role'] === 'Admin' ? sql("SELECT COALESCE(f.referred_by_user, head.id) AS user_id, COUNT(*) AS total,
        SUM(f.approved = 1) AS approved FROM vg_families f
        LEFT JOIN vg_users head ON head.family_id = f.referred_by AND head.relation = 'Head'
        WHERE f.referred_by_user IS NOT NULL OR head.id IS NOT NULL GROUP BY user_id")->fetchAll() : [];
    $counts = array_column($counts, null, 'user_id');
    foreach ($users as &$user) {
        $user['rationPhotos'] = $byUser[$user['id']] ?? [];
        if ($actor['role'] === 'Admin') {
            $user['referralCount'] = (int) ($counts[$user['id']]['total'] ?? 0);
            $user['approvedReferralCount'] = (int) ($counts[$user['id']]['approved'] ?? 0);
        }
    }
    return $users;
}

function csvCell(mixed $value): string
{
    $value = (string) $value;
    return preg_match('/^(?:[\t\r\n]|\s*[=+@-])/u', $value) ? "'" . $value : $value;
}

function exportDirectory(array $actor, string $kind): never
{
    if (!in_array($kind, ['members', 'families'], true)) fail(422, 'Choose members or families.');
    $users = memberDirectory($actor);
    $includeReferrals = $actor['role'] === 'Admin';
    $columns = $kind === 'families'
        ? ['Household ID', 'Lead name', 'Lead member ID', 'Lead phone', 'Constituency', 'Ration card (masked)', 'Address', 'Approval', 'Lead status']
        : ['Member ID', 'Household ID', 'Name', 'Constituency', 'Phone', 'Email', 'Relation', 'Role', 'Status', 'Household approval'];
    if ($includeReferrals) array_push($columns, 'Referred households', 'Approved referrals');
    audit($actor, 'directory_export', (int) $actor['id'], $kind);
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="vinnagam-' . $kind . '.csv"');
    $stream = fopen('php://output', 'wb');
    fwrite($stream, "\xEF\xBB\xBF");
    fputcsv($stream, $columns, ',', '"', '');
    foreach ($users as $user) {
        $status = $user['active'] ? 'Active' : 'Inactive';
        $approval = $user['hasFamily'] ? ($user['approved'] ? 'Approved' : 'Pending') : '';
        if ($kind === 'families' && (!$user['canAddMembers'] || !$user['hasFamily'])) continue;
        $row = $kind === 'families'
            ? [$user['familyId'], $user['name'], $user['memberId'], $user['phone'], $user['constituency'], $user['rationCard'],
                $user['address'], $approval, $status]
            : [$user['memberId'], $user['familyId'], $user['name'], $user['constituency'], $user['phone'], $user['email'],
                $user['designation'], $user['role'], $status, $approval];
        if ($includeReferrals) array_push($row, $user['referralCount'], $user['approvedReferralCount']);
        fputcsv($stream, array_map('csvCell', $row), ',', '"', '');
    }
    fclose($stream);
    exit;
}
