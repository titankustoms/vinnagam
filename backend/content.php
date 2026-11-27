<?php
declare(strict_types=1);

function publicContent(): array
{
    $content = ['news' => [], 'obituaries' => [], 'gallery' => []];
    $posts = sql("SELECT p.id, p.kind, p.body, f.id AS file_id, f.mime, f.width, f.height FROM vg_post p
        LEFT JOIN vg_file f ON f.post_id = p.id ORDER BY p.id DESC")->fetchAll();
    foreach ($posts as $post) {
        $body = json_decode($post['body'], true, flags: JSON_THROW_ON_ERROR);
        $url = $post['file_id'] ? fileUrl((int) $post['file_id']) : null;
        $body['id'] = (int) $post['id'];
        switch ($post['kind']) {
            case 'gallery':
                $body += ['url' => $url, 'type' => str_starts_with($post['mime'], 'video/') ? 'video' : 'image',
                    'width' => $post['width'], 'height' => $post['height']];
                $content['gallery'][] = $body;
                break;
            case 'news':
                $content['news'][] = $body + ['image' => $url];
                break;
            case 'obituary':
                $content['obituaries'][] = $body + ['photo' => $url];
                break;
        }
    }
    $content['count'] = (int) sql('SELECT COUNT(*) FROM vg_families WHERE approved = 1')->fetchColumn();
    return $content;
}

function savePost(array $actor, string $kind, int $id, array $input): void
{
    $titleFields = match ($kind) {
        'obituary' => ['nameEn', 'nameTa', 'tributeEn', 'tributeTa'],
        'news' => ['titleEn', 'titleTa', 'descEn', 'descTa'],
        'gallery' => ['titleEn', 'titleTa'],
    };
    $body = [];
    foreach ($titleFields as $index => $field) {
        $required = $index % 2 === 0;
        $body[$field] = strField($input, $field, $index < 2 ? 150 : 3000, $required);
        if (!$required && $body[$field] === '') $body[$field] = $body[$titleFields[$index - 1]];
    }
    if ($kind === 'news') {
        $body += ['tagEn' => 'Community Update', 'tagTa' => 'சமூகச் செய்தி',
            'date' => date('Y-m-d')];
    }
    if ($kind === 'obituary') {
        $date = strField($input, 'passedDate', 10);
        $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (!$parsed || $parsed->format('Y-m-d') !== $date || $date > date('Y-m-d')) fail(422, 'Enter a valid date of passing.');
        $body += ['passedDate' => $date, 'age' => intField($input, 'age', 0, 125), 'street' => strField($input, 'street', 150, false)];
    }
    $file = $kind === 'gallery'
        ? upload('file', array_merge(IMAGE_TYPES, VIDEO_TYPES), 100 * 1024 * 1024, $id > 0)
        : upload('file', IMAGE_TYPES, 10 * 1024 * 1024, true);
    if ($file && in_array($file['mime'], IMAGE_TYPES, true) && $file['size'] > 10 * 1024 * 1024) {
        fail(413, 'Photos must be 10 MB or smaller.');
    }
    transaction(function () use ($actor, $kind, $id, $body, $file): void {
        $json = json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        if ($id) {
            $existing = sql('SELECT body FROM vg_post WHERE id = ? AND kind = ? FOR UPDATE', [$id, $kind])->fetchColumn();
            if ($existing === false) fail(404, 'Post not found.');
            if ($kind === 'news') {
                $body['date'] = json_decode($existing, true, flags: JSON_THROW_ON_ERROR)['date'];
                $json = json_encode($body, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
            }
            sql('UPDATE vg_post SET body = ? WHERE id = ?', [$json, $id]);
        } else {
            sql('INSERT INTO vg_post (user_id, kind, body) VALUES (?, ?, ?)', [$actor['id'], $kind, $json]);
            $id = (int) db()->lastInsertId();
        }
        if ($file) {
            sql('DELETE FROM vg_file WHERE post_id = ?', [$id]);
            storeFile($file, 'public', null, $id);
        }
        audit($actor, 'publish_' . $kind, $id);
    });
}

function queryList(array $actor): array
{
    return sql("SELECT q.id, q.team, q.subject, q.message, u.name AS `from`, DATE(q.created_at) AS date FROM vg_query q
        LEFT JOIN vg_users u ON u.id = q.user_id
        WHERE q.user_id = ? OR q.team = ? OR ? = 1 ORDER BY q.id DESC LIMIT 100",
        [$actor['id'], $actor['role'], (int) in_array($actor['role'], MANAGERS, true)])->fetchAll();
}

function submitQuery(array $actor, array $input): void
{
    throttle('query', (string) $actor['id'], 20, 3600);
    $team = choice($input, 'recipientTeam', array_slice(ROLES, 0, -1));
    sql('INSERT INTO vg_query (user_id, team, subject, message) VALUES (?, ?, ?, ?)',
        [$actor['id'], $team, strField($input, 'subject', 200), strField($input, 'message', 3000)]);
}
