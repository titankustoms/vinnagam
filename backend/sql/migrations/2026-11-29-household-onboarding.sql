-- Select and back up the existing Vinnagam database before importing.
-- MySQL 8 / MariaDB 10.6+. Safe to re-import after a partial upgrade.

SET @vinnagam_ddl = IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_families' AND COLUMN_NAME = 'constituency'
), 'SELECT 1', 'ALTER TABLE vg_families ADD COLUMN constituency SMALLINT UNSIGNED NULL');
PREPARE vinnagam_migration FROM @vinnagam_ddl;
EXECUTE vinnagam_migration;
DEALLOCATE PREPARE vinnagam_migration;

SET @vinnagam_ddl = IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_families' AND COLUMN_NAME = 'referred_by_user'
), 'SELECT 1', 'ALTER TABLE vg_families ADD COLUMN referred_by_user INT UNSIGNED NULL');
PREPARE vinnagam_migration FROM @vinnagam_ddl;
EXECUTE vinnagam_migration;
DEALLOCATE PREPARE vinnagam_migration;

SET @vinnagam_ddl = IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_users' AND COLUMN_NAME = 'is_active'
), 'SELECT 1', 'ALTER TABLE vg_users ADD COLUMN is_active TINYINT NOT NULL DEFAULT 1');
PREPARE vinnagam_migration FROM @vinnagam_ddl;
EXECUTE vinnagam_migration;
DEALLOCATE PREPARE vinnagam_migration;

SET @vinnagam_ddl = IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_users' AND COLUMN_NAME = 'email_verified_at'
), 'SELECT 1', 'ALTER TABLE vg_users ADD COLUMN email_verified_at DATETIME NULL');
PREPARE vinnagam_migration FROM @vinnagam_ddl;
EXECUTE vinnagam_migration;
DEALLOCATE PREPARE vinnagam_migration;

SET @vinnagam_ddl = IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vg_file' AND COLUMN_NAME = 'purpose'
    AND COLUMN_TYPE = 'enum(''vault'',''photo'',''public'',''ration_front'',''ration_back'')'
), 'SELECT 1', 'ALTER TABLE vg_file MODIFY purpose ENUM(''vault'',''photo'',''public'',''ration_front'',''ration_back'') NOT NULL');
PREPARE vinnagam_migration FROM @vinnagam_ddl;
EXECUTE vinnagam_migration;
DEALLOCATE PREPARE vinnagam_migration;
SET @vinnagam_ddl = NULL;

CREATE TABLE IF NOT EXISTS vg_account_link (user_id INT UNSIGNED NOT NULL,
  purpose ENUM('reset','verify') NOT NULL,
  digest BINARY(32) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (user_id, purpose),
  FOREIGN KEY (user_id) REFERENCES vg_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
