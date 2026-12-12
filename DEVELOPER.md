# Vinnagam developer guide

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/VinnagamApp.jsx` | Portal layout, bilingual navigation, family and vault screens, content views |
| `src/HouseholdMap.jsx` | Leaflet map and household pin selection |
| `src/PortalForms.jsx` | Privacy notice, password input, news and media editor |
| `src/portal.js` | Same-origin API client and shared form settings |
| `public/api/index.php` | Web entry point into the private PHP backend |
| `backend/api.php` | HTTP routes, session cookies and CSRF verification |
| `backend/accounts.php` | Registration, approval, referral, role assignment and member invitation |
| `backend/media.php` | Upload validation, encryption, quota enforcement and file delivery |
| `backend/content.php` | Published content and team messages |
| `backend/sql/vinnagam_schema.sql` | MySQL and MariaDB schema |
| `backend/admin.php` | Create or reset the single administrator from the server |

## Local setup

Use Node.js 22 or later, npm, PHP 8.2 or later with PDO MySQL, Fileinfo and Sodium, and MySQL 8 or MariaDB 10.6 or later. Use a dedicated database and runtime account. For development, choose a database name and user and create them with your database administrator account.

1. Run `npm ci` and import the schema into the empty application database.

   ```sh
   mysql -u YOUR_DB_USER -p YOUR_DB_NAME < backend/sql/vinnagam_schema.sql
   cp backend/config.example.php backend/config.php
   chmod 600 backend/config.php
   php -r 'echo base64_encode(random_bytes(32)), PHP_EOL;'
   ```

2. Set the DSN, database credentials, generated encryption key, and sender address in `backend/config.php`. Set `site_url` to `http://localhost:5173` for local development. Use a local mail capture tool or the hosting mail service to test invitations.
3. Create the administrator before sharing the portal. The command prompts for a password and hides your input in an interactive terminal.

   ```sh
   php backend/admin.php create
   ```

   Sign in with the administrator login configured at installation. To specify the email, append it to the create command. To restore access, run `php backend/admin.php reset ADMIN_EMAIL` from the private backend directory or its parent as appropriate. A reset replaces the password and invalidates existing sessions. There is one administrator slot.
4. Run the API and frontend from the repository root in separate terminals.

   ```sh
   php -d upload_max_filesize=100M -d post_max_size=105M -S 127.0.0.1:8090 -t public
   ```

   ```sh
   npm run dev
   ```

   Open `http://localhost:5173`. Vite forwards API paths to PHP. With both servers running, run `node --test tests/public-session.test.mjs` to check that public startup requests cannot overwrite the sign-in session. Use `VITE_SHOW_SAMPLE_CONTENT=true npm run dev` only when previewing the supplied example cards. A production build displays published database records. The original repository references an emblem image that it does not contain. Place the trust's supplied emblem at `public/assets/logo.jpeg` if available.

## Hostinger deployment

1. Create a MySQL/MariaDB database and runtime credentials in hPanel. Import the schema using phpMyAdmin or the MySQL CLI. The schema creates independent `vg_` tables. If the old SQL prototype was imported earlier, it has no automatic migration. Its demo administrator and placeholder household are excluded. Back up the database and review any real legacy records before migrating them.
2. Copy the repository's `backend/` directory adjacent to the effective website document root as `backend/`. For `/home/ACCOUNT/domains/vinnagam.org/public_html`, use `/home/ACCOUNT/domains/vinnagam.org/backend`. The document root must never contain `config.php`, the SQL schema, or the CLI administrator script. If the provisioned layout differs, set `VINNAGAM_BACKEND` for PHP to the absolute private path.
3. Create the private configuration from `config.example.php`. Set `site_url` to the exact public HTTPS origin with no trailing path. Set a sender domain authorised by the host. Set the encryption key once and keep a recoverable copy offline, separate from the database backups. Replacing this key makes existing private file bytes unreadable and changes future ration-card fingerprints.
4. Run `npm ci && npm run build`. Copy the contents of `dist/` into the website document root, including `.htaccess`, `.user.ini`, and `api/index.php`. Confirm Apache executes PHP, preserves the API paths, and rewrites `/register` to the React entry point. Force HTTPS at the site level. The API requires PHP to see a secure request in production.
5. Run `php /ABSOLUTE/PRIVATE/backend/admin.php create` over SSH. A prompt will set the password and create the phone login. Test sign-in, register and approve a test family, and verify that a real invitation reaches an external mailbox. PHP `mail()` returning true indicates local submission. For production use, confirm mail delivery and sender authentication with your chosen email host.
6. Verify the effective PHP and reverse proxy upload limits. The application permits 100 MiB per gallery video. PHP requires a larger request cap for multipart overhead and the database requires at least a 1 MiB packet limit. Deployments with smaller upstream limits will return an upload error at that limit.

## Workflows and permissions

| Role | Seats | Portal access |
| --- | --- | --- |
| Admin | 1 | Household approval, member role assignment, publishing, team inbox, personal vault |
| Village Level Office Bearer | Trust-assigned | Same in-app governance and publishing permissions as Admin |
| Event Organising Team | Up to 5 | Publish, edit or remove news, obituaries and gallery items, team inbox, personal vault |
| Volunteer | Up to 10 | Volunteer inbox and normal member access |
| Government Connecting Volunteer | 3–5 operational target, 5 maximum | Government coordination inbox and normal member access. Admin or an office bearer records the appointment by assigning the role. |
| Family Member | 500-household onboarding target | Family profile, referral link, team messages and personal vault after approval. The household lead maintains the household roster. |

- A registration creates one household and its lead. The lead may sign in to see whether it is pending. Vault, referrals, invitations and team messages open after approval. The home counter counts approved households only.
- The server normalises ration-card numbers by removing spaces, slashes and hyphens and converting to uppercase. It stores a keyed fingerprint for uniqueness and the last four characters for display. Added family members inherit the household ID. New shared referral URLs contain the referring member ID or phone. Earlier random-code links remain valid.
- A separate family login requires an email address. The recipient sets a password and accepts the notice using a single-use, 24-hour link. The lead can resend the invitation. A resend replaces the earlier link. Members can verify their email for self-service recovery, or ask a manager for a private link.
- The protected administrator seat and the acting manager's own role cannot be changed through the role selector. A manager can assign another approved, active user within the permitted roles. Only the Admin can assign or remove an Office Bearer role. Role caps are checked in a transaction. Approval and role changes are recorded in the audit table.
- All accounts, including staff accounts, have their own vault. Managers may review registration profiles and photos during onboarding. Vault downloads and deletions are available only to the file owner. Team messages appear in the portal inbox of the sender, selected role and trust managers.
- The PHP API validates upload size and file signatures. Gallery photos support JPEG, PNG, WebP, GIF and AVIF. Videos support MP4 and WebM. Use H.264/AAC MP4 if an original recording uses an unsupported device codec or container. The site preserves aspect ratio with letterboxing, supports byte-range seeking and does not transcode uploads.
- Vault uploads support PDF and the allowed media formats, up to 20 MiB total per login. Private file bytes are authenticated and encrypted in 512 KiB chunks with Sodium. Metadata such as file names, profile details and address pins is present in the database. Use encrypted database backups and restrict database access.

## API reference

Call `/api/index.php?action=ACTION`. For resource-specific operations add `&id=ID`. Get `session` first and send its `csrf` as `X-CSRF-Token` on each POST. Fetch a fresh session after sign-in or sign-out. The API returns JSON except for file downloads. Error responses include `error`.

| Method | Actions | Payload or result |
| --- | --- | --- |
| GET | `content`, `team` | Public gallery, news, obituaries, approved-household count, public team roles |
| GET | `session` | Current user, CSRF token and terms version |
| GET | `directory` | Manager-only registration and role directory |
| GET | `vault`, `queries` | Current account's vault metadata or permitted messages |
| GET / HEAD | `file` | Authorised photo, public media or owner-only vault download |
| POST | `login`, `logout`, `setup` | JSON password sign-in, logout or invitation setup |
| POST | `register` | Name, phone, password, terms acceptance and version. Multipart accepts optional household details and photos. |
| POST | `household-profile` | Optional multipart details and photos for a signed-in household lead, including while approval is pending. |
| POST | `member`, `resend` | JSON family member details or resend using the selected member ID |
| POST | `approve`, `role` | Manager changes using the selected user ID. Role payload is `{ "role": "Volunteer" }`. |
| POST | `vault-upload`, `vault-delete` | Multipart `file`, or owner-only deletion by file ID |
| POST | `publish`, `post-delete` | Editor actions. Publish accepts multipart `kind`, metadata and an optional replacement `file`. Omit the ID to create. |
| POST | `query` | JSON `recipientTeam`, `subject` and `message` |

## Operations and rollout

- Budget roughly 9.8 GiB of vault payload for 500 fully used accounts, with room for additional family logins, the public gallery, database overhead and backups. Size hosting disk and database limits for individual logins, not only households. An object store is a future option if gallery volume outgrows database storage.
- Back up InnoDB consistently, include the public and private media tables, and test a full restore with the separately retained key. Protect export files and verify that a restored test account can decrypt and download a test certificate.
- Monitor disk growth and PHP errors. Periodically prune the `vg_rate` table with `DELETE FROM vg_rate WHERE window_start < UNIX_TIMESTAMP() - 172800;`. Select a shorter schedule only if it preserves every rate-limit window.
- Review the bilingual privacy notice and establish a trust contact, approval procedure, retention policy and account recovery procedure before collecting real family data. The notice version is persisted at registration and invitation acceptance. Update `TERMS_VERSION` when the trust adopts a revised notice.
- Follow the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) while using the community tile service. Manual coordinates remain available if tiles fail. Choose an alternate tile service if usage requires it.
- Pilot with a few families on Android and iPhone before inviting all 500 households. Check portrait, square and wide images, video seeking, a password setup email on mobile, duplicate card handling, owner-only vault access, and a private file download after sign-out and sign-in. Existing demo content is optional and intended for local previews.

## Upgrading an existing installation

Back up the database before deploying these changes. On GitHub Actions, the deploy job copies the private migration script and boundary file, then checks the schema. For an existing site, the first run may stop there. From the Hostinger website directory, run `php backend/migrate.php` and retry the run. Use the Hostinger PHP CLI that has Sodium and PDO MySQL if its default CLI differs. The migration can be run again and preserves existing users, passwords, links, and files. It fills missing constituency numbers for existing pins that match one boundary. Fresh installs can import the current SQL schema directly. A manual upload should place the updated private backend and its `data/` directory alongside `public_html`, then run the migration before replacing the public files.

If you prefer phpMyAdmin, select the existing Vinnagam database and import
[`backend/sql/migrations/2026-11-29-household-onboarding.sql`](backend/sql/migrations/2026-11-29-household-onboarding.sql).
This applies the schema only. For existing households, run `php backend/migrate.php` after the private boundary file is copied to backfill constituency numbers from saved pins. Review unmatched addresses individually. Do not re-import the original schema as a substitute for the upgrade.

Run `composer install --working-dir=backend --no-dev --prefer-dist` locally when deploying manually. Keep `backend/vendor/` and `backend/config.php` private. CI installs and deploys the locked PHPMailer dependency. Copy the `smtp` block from `backend/config.example.php` into the existing private config and use your real SMTP settings, with a matching authorised `mail_from` sender. Retain your current database settings and encryption key. Set SMTP to use STARTTLS or implicit TLS as required by your mail provider.

- Household registration requires a name, mobile number, password and acceptance of the current terms. Leads can provide the other details during registration or fill them after signing in, including while pending approval. Previously saved details are kept. Ration-card photos are optional (up to 5 MiB per side), available to managers for pending review, and appear in the lead’s private vault after approval.
- CI prepares the optional registration columns before switching the application files. Manual deployments can run `php backend/migrate.php --prepare-registration` against the current schema before uploading the new application. This keeps existing values and the unique ration card and phone constraints.
- Mobile IDs use the original ten digits after the Assembly prefix, for example `103-9840001234`. A phone-less secondary login can still sign in by email. New links prefill the referring member's ID or mobile, and existing referral links continue working. The member chooses to share the link and its embedded number. The Admin sees submitted and approved referral totals by person.
- The device-location button and manual pin both use the same coordinate lookup against [Tamil Nadu constituency boundary data](backend/data/README.md). A Google Maps link lets the member cross-check the pin. Confirm the prefix or choose it manually near uncertain boundaries. No Google API key is needed.
- Admin and Village Level Office Bearers can view/export members and households and activate or deactivate eligible accounts. Deactivation invalidates sessions and outstanding recovery links without deleting files. Only Admin can appoint, demote, deactivate or generate a reset link for an Office Bearer. The administrator's account remains protected for administrative operations. News, obituaries and gallery items retain their existing Edit → Remove from site controls.
- A member with a registered email can use **Verify email for password recovery** in their profile. Self-service recovery emails go to verified addresses. An authorised manager can generate a separate link for an eligible user without email. Confirm the recipient's identity and share through a private channel. These account links expire after 30 minutes and are single-use. Password changes invalidate any existing sign-in sessions.
