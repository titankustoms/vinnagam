<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') exit(1);

require __DIR__ . '/common.php';

$mode = $argv[1] ?? '';
$optionalFamilyColumns = [
    'ration_digest' => 'BINARY(32)',
    'ration_suffix' => 'VARCHAR(4)',
    'address' => 'VARCHAR(400)',
    'latitude' => 'DECIMAL(9,6)',
    'longitude' => 'DECIMAL(9,6)',
];

function prepareOptionalRegistration(array $columns, bool $apply): void
{
    $nullable = sql("SELECT COLUMN_NAME, IS_NULLABLE FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_families'")->fetchAll(PDO::FETCH_KEY_PAIR);
    $changes = [];
    foreach ($columns as $name => $type) {
        if (!isset($nullable[$name])) throw new RuntimeException("Missing household column: $name");
        if ($nullable[$name] !== 'YES') $changes[] = "MODIFY COLUMN $name $type NULL";
    }
    $sexLength = (int) sql("SELECT CHARACTER_MAXIMUM_LENGTH FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_users' AND COLUMN_NAME = 'sex'")->fetchColumn();
    if (!$sexLength) throw new RuntimeException('Missing member sex column.');
    if (!$apply && ($changes || $sexLength < 17)) throw new RuntimeException('Optional registration schema missing.');
    if ($changes) db()->exec('ALTER TABLE vg_families ' . implode(', ', $changes));
    if ($sexLength < 17) db()->exec('ALTER TABLE vg_users MODIFY COLUMN sex VARCHAR(17) NULL');
}

if ($mode === '--prepare-registration') {
    try {
        prepareOptionalRegistration($optionalFamilyColumns, true);
        fwrite(STDOUT, "Optional registration schema ready.\n");
        exit(0);
    } catch (Throwable $error) {
        fwrite(STDERR, "Could not prepare optional registration schema. Check ALTER privileges ("
            . get_class($error) . ").\n");
        exit(1);
    }
}

if ($mode === '--check') {
    try {
        sql('SELECT f.constituency, f.referred_by_user, u.is_active, u.email_verified_at FROM vg_families f
            LEFT JOIN vg_users u ON u.family_id = f.id LIMIT 0');
        sql('SELECT digest FROM vg_account_link LIMIT 0');
        if (!str_contains((string) sql("SELECT COLUMN_TYPE FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_file' AND COLUMN_NAME = 'purpose'")->fetchColumn(), "'ration_back'")) {
            throw new RuntimeException('Ration photo storage not migrated.');
        }
        prepareOptionalRegistration($optionalFamilyColumns, false);
        exit(0);
    } catch (Throwable) {
        fwrite(STDERR, "Household onboarding schema missing. Back up the database, then run php backend/migrate.php on the host.
");
        exit(1);
    }
}

function addColumn(string $table, string $column, string $definition): void
{
    $exists = sql('SELECT 1 FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?', [$table, $column])->fetchColumn();
    if (!$exists) db()->exec("ALTER TABLE $table ADD COLUMN $column $definition");
}

try {
    addColumn('vg_families', 'constituency', 'SMALLINT UNSIGNED NULL');
    addColumn('vg_families', 'referred_by_user', 'INT UNSIGNED NULL');
    addColumn('vg_users', 'is_active', 'TINYINT NOT NULL DEFAULT 1');
    addColumn('vg_users', 'email_verified_at', 'DATETIME NULL');
    $purpose = sql("SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'vg_file' AND COLUMN_NAME = 'purpose'")->fetchColumn();
    if (!str_contains((string) $purpose, "'ration_back'")) db()->exec("ALTER TABLE vg_file MODIFY purpose ENUM('vault','photo','public','ration_front','ration_back') NOT NULL");
    db()->exec("CREATE TABLE IF NOT EXISTS vg_account_link (
        user_id INT UNSIGNED NOT NULL,
        purpose ENUM('reset','verify') NOT NULL,
        digest BINARY(32) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        PRIMARY KEY (user_id, purpose),
        FOREIGN KEY (user_id) REFERENCES vg_users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB");
    if (is_file(__DIR__ . '/data/tamil-nadu-assembly.json.gz')) {
        require __DIR__ . '/constituencies.php';
        $pending = sql('SELECT id, latitude, longitude FROM vg_families WHERE constituency IS NULL AND latitude IS NOT NULL AND longitude IS NOT NULL')->fetchAll();
        foreach ($pending as $family) {
            $number = constituencyAt((float) $family['latitude'], (float) $family['longitude']);
            if ($number !== null) {
                sql('UPDATE vg_families SET constituency = ? WHERE id = ? AND constituency IS NULL', [$number, $family['id']]);
            }
        }
    }
    prepareOptionalRegistration($optionalFamilyColumns, true);
    fwrite(STDOUT, "Household onboarding schema ready.\n");
} catch (Throwable $error) {
    fwrite(STDERR, "Migration failed (" . get_class($error) . "). Confirm the original schema and ALTER/CREATE privileges.\n");
    exit(1);
}
