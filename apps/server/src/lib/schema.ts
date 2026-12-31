import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';

import type {
  Lib_Schema_ApplyMigrations_AppliedRows,
  Lib_Schema_ApplyMigrations_AppliedVersions,
  Lib_Schema_ApplyMigrations_Clock,
  Lib_Schema_ApplyMigrations_Database,
  Lib_Schema_ApplyMigrations_FkViolations,
  Lib_Schema_ApplyMigrations_MaxVersion,
  Lib_Schema_ApplyMigrations_Migrations,
  Lib_Schema_ApplyMigrations_Returns,
  Lib_Schema_EvidenceMigrations,
  Lib_Schema_MigrateEvidenceDatabase_Clock,
  Lib_Schema_MigrateEvidenceDatabase_Database,
  Lib_Schema_MigrateEvidenceDatabase_Returns,
  Lib_Schema_MigrateRecordsDatabase_Clock,
  Lib_Schema_MigrateRecordsDatabase_Database,
  Lib_Schema_MigrateRecordsDatabase_MaxVersion,
  Lib_Schema_MigrateRecordsDatabase_Returns,
  Lib_Schema_RecordsMigrations,
  Lib_Schema_RecordsMigrations_BaseName,
  Lib_Schema_RecordsMigrations_Candidate,
  Lib_Schema_RecordsMigrations_MappedUuid,
  Lib_Schema_RecordsMigrations_NoticeRows,
  Lib_Schema_RecordsMigrations_PeopleRows,
  Lib_Schema_RecordsMigrations_PersonId,
  Lib_Schema_RecordsMigrations_Status,
  Lib_Schema_RecordsMigrations_Suffix,
  Lib_Schema_RecordsMigrations_UsedNames,
  Lib_Schema_RecordsMigrations_Uuid,
  Lib_Schema_RecordsMigrations_VersionMap,
} from '../types/lib/schema.d.ts';

/**
 * Lib - Schema - Records Migrations.
 *
 * Forward-only schema versions for records.sqlite, holding long-term people,
 * hours, punches, approvals, notices, legal holds, and append-only history.
 *
 * @since 1.0.0
 */
const recordsMigrations: Lib_Schema_RecordsMigrations = [
  {
    sql: [
      'CREATE TABLE people (',
      '  id INTEGER PRIMARY KEY,',
      '  first_name TEXT NOT NULL,',
      '  last_name TEXT NOT NULL,',
      '  display_name TEXT NOT NULL,',
      '  payroll_id TEXT UNIQUE,',
      '  role TEXT NOT NULL CHECK (role IN (\'employee\', \'manager\', \'admin\')),',
      '  overtime_eligible INTEGER NOT NULL DEFAULT 1 CHECK (overtime_eligible IN (0, 1)),',
      '  uses_time_clock INTEGER NOT NULL DEFAULT 1 CHECK (uses_time_clock IN (0, 1)),',
      '  photo_exempt INTEGER NOT NULL DEFAULT 0 CHECK (photo_exempt IN (0, 1)),',
      '  location_exempt INTEGER NOT NULL DEFAULT 0 CHECK (location_exempt IN (0, 1)),',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'archived\')),',
      '  sign_in_name TEXT,',
      '  password_hash TEXT,',
      '  device_pin_hash TEXT',
      ');',
      'CREATE UNIQUE INDEX idx_people_sign_in_name ON people (sign_in_name COLLATE NOCASE) WHERE sign_in_name IS NOT NULL;',
      'CREATE TABLE offices (',
      '  id INTEGER PRIMARY KEY,',
      '  name TEXT NOT NULL UNIQUE,',
      '  latitude REAL,',
      '  longitude REAL,',
      '  radius_m INTEGER NOT NULL DEFAULT 150 CHECK (radius_m BETWEEN 25 AND 2000),',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'archived\'))',
      ');',
      'CREATE TABLE office_networks (',
      '  id INTEGER PRIMARY KEY,',
      '  office_id INTEGER NOT NULL REFERENCES offices (id),',
      '  name TEXT NOT NULL,',
      '  cidr TEXT NOT NULL,',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'archived\')),',
      '  UNIQUE (office_id, cidr)',
      ');',
      'CREATE TABLE devices (',
      '  id INTEGER PRIMARY KEY,',
      '  kind TEXT NOT NULL CHECK (kind IN (\'personal\', \'shared_office\')),',
      '  person_id INTEGER REFERENCES people (id),',
      '  office_id INTEGER REFERENCES offices (id),',
      '  label TEXT NOT NULL,',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  signed_in_at TEXT NOT NULL,',
      '  last_seen_at TEXT NOT NULL,',
      '  expires_at TEXT NOT NULL,',
      '  revoked_at TEXT,',
      '  CHECK ((kind = \'personal\' AND person_id IS NOT NULL AND office_id IS NULL) OR (kind = \'shared_office\' AND person_id IS NULL AND office_id IS NOT NULL))',
      ');',
      'CREATE TABLE access_links (',
      '  id INTEGER PRIMARY KEY,',
      '  purpose TEXT NOT NULL CHECK (purpose IN (\'device_sign_in\', \'shared_device_setup\', \'set_password\', \'first_admin\')),',
      '  person_id INTEGER REFERENCES people (id),',
      '  issued_by INTEGER REFERENCES people (id),',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  expires_at TEXT NOT NULL,',
      '  used_at TEXT',
      ');',
      'CREATE TABLE staff_sessions (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  signed_in_at TEXT NOT NULL,',
      '  last_seen_at TEXT NOT NULL,',
      '  idle_expires_at TEXT NOT NULL,',
      '  absolute_expires_at TEXT NOT NULL,',
      '  revoked_at TEXT',
      ');',
      'CREATE TABLE away_days (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  work_date TEXT NOT NULL,',
      '  type TEXT NOT NULL CHECK (type IN (\'client_site\', \'remote\')),',
      '  site_name TEXT,',
      '  approved_by INTEGER NOT NULL REFERENCES people (id),',
      '  note TEXT,',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'cancelled\')),',
      '  CHECK (type != \'client_site\' OR (site_name IS NOT NULL AND length(trim(site_name)) > 0))',
      ');',
      'CREATE UNIQUE INDEX idx_away_days_active ON away_days (person_id, work_date) WHERE status = \'active\';',
      'CREATE TABLE pay_periods (',
      '  id INTEGER PRIMARY KEY,',
      '  start_date TEXT NOT NULL UNIQUE,',
      '  end_date TEXT NOT NULL,',
      '  state TEXT NOT NULL DEFAULT \'open\' CHECK (state IN (\'open\', \'locked\')),',
      '  revision INTEGER NOT NULL DEFAULT 0,',
      '  locked_at TEXT,',
      '  locked_by INTEGER REFERENCES people (id)',
      ');',
      'CREATE TABLE period_people (',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  confirmed_at TEXT,',
      '  approved_at TEXT,',
      '  approved_by INTEGER REFERENCES people (id),',
      '  PRIMARY KEY (pay_period_id, person_id)',
      ');',
      'CREATE TABLE punches (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  device_id INTEGER NOT NULL REFERENCES devices (id),',
      '  kind TEXT NOT NULL CHECK (kind IN (\'in\', \'out\')),',
      '  recorded_at TEXT NOT NULL,',
      '  office_id INTEGER REFERENCES offices (id),',
      '  network_id INTEGER REFERENCES office_networks (id),',
      '  away_day_id INTEGER REFERENCES away_days (id),',
      '  location_result TEXT NOT NULL CHECK (location_result IN (\'inside\', \'outside\', \'unclear\', \'unavailable\', \'exempt\', \'shared_device\', \'notice_pending\', \'away\')),',
      '  photo_result TEXT NOT NULL CHECK (photo_result IN (\'captured\', \'failed\', \'exempt\', \'notice_pending\')),',
      '  CHECK ((away_day_id IS NOT NULL AND office_id IS NULL AND network_id IS NULL) OR (away_day_id IS NULL AND office_id IS NOT NULL AND network_id IS NOT NULL))',
      ');',
      'CREATE TRIGGER punches_no_update BEFORE UPDATE ON punches BEGIN SELECT RAISE(ABORT, \'Punches cannot be changed.\'); END;',
      'CREATE TRIGGER punches_no_delete BEFORE DELETE ON punches BEGIN SELECT RAISE(ABORT, \'Punches cannot be deleted.\'); END;',
      'CREATE TABLE time_entries (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  type TEXT NOT NULL CHECK (type IN (\'worked\', \'client_site\', \'remote\', \'pto\', \'sick\', \'holiday\')),',
      '  work_date TEXT NOT NULL,',
      '  start_at TEXT,',
      '  end_at TEXT,',
      '  minutes INTEGER,',
      '  start_punch_id INTEGER REFERENCES punches (id),',
      '  end_punch_id INTEGER REFERENCES punches (id),',
      '  missed_meal_break INTEGER NOT NULL DEFAULT 0 CHECK (missed_meal_break IN (0, 1)),',
      '  site_name TEXT,',
      '  note TEXT,',
      '  origin TEXT NOT NULL CHECK (origin IN (\'punch\', \'manager_entry\', \'employee_request\', \'system\')),',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'voided\')),',
      '  CHECK ((type IN (\'worked\', \'client_site\', \'remote\') AND start_at IS NOT NULL AND minutes IS NULL AND (end_at IS NULL OR end_at > start_at)) OR (type IN (\'pto\', \'sick\', \'holiday\') AND minutes IS NOT NULL AND minutes >= 0 AND start_at IS NULL AND end_at IS NULL)),',
      '  CHECK (type != \'client_site\' OR (site_name IS NOT NULL AND length(trim(site_name)) > 0))',
      ');',
      'CREATE TRIGGER time_entries_no_insert_locked BEFORE INSERT ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = NEW.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot add time entries to a locked pay period.\'); END;',
      'CREATE TRIGGER time_entries_no_update_locked BEFORE UPDATE ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = OLD.pay_period_id) = \'locked\' OR (SELECT state FROM pay_periods WHERE id = NEW.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot change time entries in a locked pay period.\'); END;',
      'CREATE TRIGGER time_entries_no_delete_locked BEFORE DELETE ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = OLD.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot delete time entries in a locked pay period.\'); END;',
      'CREATE TABLE rule_versions (',
      '  id INTEGER PRIMARY KEY,',
      '  effective_from TEXT NOT NULL UNIQUE,',
      '  rules_json TEXT NOT NULL,',
      '  reason TEXT,',
      '  published_by INTEGER NOT NULL REFERENCES people (id)',
      ');',
      'CREATE TRIGGER rule_versions_no_update BEFORE UPDATE ON rule_versions BEGIN SELECT RAISE(ABORT, \'Rule versions cannot be changed.\'); END;',
      'CREATE TRIGGER rule_versions_no_delete BEFORE DELETE ON rule_versions BEGIN SELECT RAISE(ABORT, \'Rule versions cannot be deleted.\'); END;',
      'CREATE TABLE review_items (',
      '  id INTEGER PRIMARY KEY,',
      '  kind TEXT NOT NULL CHECK (kind IN (\'missing_clock_out\', \'outside_area\', \'location_unclear\', \'no_location\', \'no_photo\', \'short_shift\', \'long_shift\', \'short_meal_break\', \'notice_not_acknowledged\', \'fix_request\')),',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  time_entry_id INTEGER REFERENCES time_entries (id),',
      '  punch_id INTEGER REFERENCES punches (id),',
      '  raised_at TEXT NOT NULL,',
      '  state TEXT NOT NULL DEFAULT \'open\' CHECK (state IN (\'open\', \'accepted\', \'declined\', \'resolved\')),',
      '  break_decision TEXT CHECK (break_decision IS NULL OR break_decision IN (\'pay\', \'keep_unpaid\')),',
      '  request_type TEXT CHECK (request_type IS NULL OR request_type IN (\'worked\', \'client_site\', \'remote\')),',
      '  request_date TEXT,',
      '  request_start_at TEXT,',
      '  request_end_at TEXT,',
      '  request_note TEXT,',
      '  decision_note TEXT',
      ');',
      'CREATE TABLE refused_punches (',
      '  id INTEGER PRIMARY KEY,',
      '  attempted_at TEXT NOT NULL,',
      '  person_id INTEGER REFERENCES people (id),',
      '  device_id INTEGER REFERENCES devices (id),',
      '  reason TEXT NOT NULL CHECK (reason IN (\'off_network\', \'signed_out\', \'device_revoked\', \'camera_blocked\', \'location_blocked\', \'pin_locked\', \'rate_limited\'))',
      ');',
      'CREATE TABLE history (',
      '  id INTEGER PRIMARY KEY,',
      '  occurred_at TEXT NOT NULL,',
      '  entity_type TEXT NOT NULL,',
      '  entity_id TEXT,',
      '  action TEXT NOT NULL,',
      '  field_name TEXT,',
      '  old_value TEXT,',
      '  new_value TEXT,',
      '  actor_type TEXT NOT NULL CHECK (actor_type IN (\'person\', \'system\')),',
      '  actor_id INTEGER,',
      '  actor_label TEXT NOT NULL,',
      '  origin TEXT,',
      '  reason_code TEXT,',
      '  reason_note TEXT,',
      '  correlation_id TEXT,',
      '  summary TEXT NOT NULL,',
      '  metadata_json TEXT,',
      '  prev_hash TEXT NOT NULL,',
      '  row_hash TEXT NOT NULL',
      ');',
      'CREATE TRIGGER history_no_update BEFORE UPDATE ON history BEGIN SELECT RAISE(ABORT, \'History cannot be changed.\'); END;',
      'CREATE TRIGGER history_no_delete BEFORE DELETE ON history BEGIN SELECT RAISE(ABORT, \'History cannot be deleted.\'); END;',
      'CREATE TABLE settings (',
      '  key TEXT PRIMARY KEY,',
      '  value_json TEXT NOT NULL',
      ');',
      'CREATE TABLE notice_versions (',
      '  version INTEGER PRIMARY KEY,',
      '  body_markdown TEXT NOT NULL,',
      '  published_at TEXT NOT NULL,',
      '  published_by INTEGER NOT NULL REFERENCES people (id)',
      ');',
      'CREATE TRIGGER notice_versions_no_update BEFORE UPDATE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be changed.\'); END;',
      'CREATE TRIGGER notice_versions_no_delete BEFORE DELETE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be deleted.\'); END;',
      'CREATE TABLE notice_acknowledgments (',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  version INTEGER NOT NULL REFERENCES notice_versions (version),',
      '  acknowledged_at TEXT NOT NULL,',
      '  device_id INTEGER REFERENCES devices (id),',
      '  PRIMARY KEY (person_id, version)',
      ');',
      'CREATE TRIGGER notice_acknowledgments_no_update BEFORE UPDATE ON notice_acknowledgments BEGIN SELECT RAISE(ABORT, \'Staff notice acknowledgments cannot be changed.\'); END;',
      'CREATE TRIGGER notice_acknowledgments_no_delete BEFORE DELETE ON notice_acknowledgments BEGIN SELECT RAISE(ABORT, \'Staff notice acknowledgments cannot be deleted.\'); END;',
      'CREATE TABLE legal_holds (',
      '  id INTEGER PRIMARY KEY,',
      '  scope TEXT NOT NULL CHECK (scope IN (\'everyone\', \'person\')),',
      '  person_id INTEGER REFERENCES people (id),',
      '  reason TEXT NOT NULL,',
      '  placed_at TEXT NOT NULL,',
      '  placed_by INTEGER NOT NULL REFERENCES people (id),',
      '  lifted_at TEXT,',
      '  lifted_by INTEGER REFERENCES people (id),',
      '  lift_reason TEXT,',
      '  CHECK ((scope = \'everyone\' AND person_id IS NULL) OR (scope = \'person\' AND person_id IS NOT NULL))',
      ');',
      'CREATE TABLE exports (',
      '  id INTEGER PRIMARY KEY,',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  person_id INTEGER REFERENCES people (id),',
      '  format TEXT NOT NULL CHECK (format IN (\'csv_period\', \'csv_workweek\', \'csv_daily\', \'xlsx\', \'pdf\', \'preset\')),',
      '  preset TEXT CHECK (preset IS NULL OR preset IN (\'quickbooks_payroll\', \'adp_run\', \'paychex_flex\')),',
      '  revision INTEGER NOT NULL,',
      '  is_draft INTEGER NOT NULL DEFAULT 0 CHECK (is_draft IN (0, 1)),',
      '  file_name TEXT NOT NULL,',
      '  file_sha256 TEXT NOT NULL,',
      '  generated_at TEXT NOT NULL,',
      '  generated_by INTEGER NOT NULL REFERENCES people (id),',
      '  totals_json TEXT NOT NULL',
      ');',
      'CREATE TABLE evidence_views (',
      '  id INTEGER PRIMARY KEY,',
      '  viewed_at TEXT NOT NULL,',
      '  view_date TEXT NOT NULL,',
      '  viewer_id INTEGER NOT NULL REFERENCES people (id),',
      '  punch_id INTEGER NOT NULL REFERENCES punches (id),',
      '  what TEXT NOT NULL CHECK (what IN (\'photo\', \'location\')),',
      '  UNIQUE (viewer_id, punch_id, what, view_date)',
      ');',
      'CREATE TRIGGER evidence_views_no_update BEFORE UPDATE ON evidence_views BEGIN SELECT RAISE(ABORT, \'Evidence view records cannot be changed.\'); END;',
    ].join('\n'),
    version: 1,
  },
  {
    sql: [
      'ALTER TABLE review_items ADD COLUMN request_site_name TEXT;',
      'ALTER TABLE review_items ADD COLUMN request_missed_meal_break INTEGER NOT NULL DEFAULT 0 CHECK (request_missed_meal_break IN (0, 1));',
    ].join('\n'),
    version: 2,
  },
  {
    sql: [
      'CREATE TABLE period_revisions (',
      '  id INTEGER PRIMARY KEY,',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  revision INTEGER NOT NULL,',
      '  locked_at TEXT NOT NULL,',
      '  locked_by INTEGER NOT NULL REFERENCES people (id),',
      '  totals_json TEXT NOT NULL,',
      '  UNIQUE (pay_period_id, revision)',
      ');',
      'CREATE TRIGGER period_revisions_no_update BEFORE UPDATE ON period_revisions BEGIN SELECT RAISE(ABORT, \'Period revisions cannot be changed.\'); END;',
      'CREATE TRIGGER period_revisions_no_delete BEFORE DELETE ON period_revisions BEGIN SELECT RAISE(ABORT, \'Period revisions cannot be deleted.\'); END;',
      'ALTER TABLE review_items ADD COLUMN gap_start_entry_id INTEGER REFERENCES time_entries (id);',
    ].join('\n'),
    version: 3,
  },
  {
    sql: [
      'CREATE TABLE totp_enrollments (',
      '  person_id INTEGER PRIMARY KEY REFERENCES people (id),',
      '  secret TEXT NOT NULL,',
      '  expires_at TEXT NOT NULL',
      ');',
      'CREATE TABLE totp_credentials (',
      '  person_id INTEGER PRIMARY KEY REFERENCES people (id),',
      '  secret TEXT NOT NULL,',
      '  enabled_at TEXT NOT NULL,',
      '  last_used_step INTEGER',
      ');',
      'CREATE TABLE recovery_codes (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  code_hash TEXT NOT NULL,',
      '  used_at TEXT',
      ');',
      'CREATE INDEX idx_recovery_codes_person ON recovery_codes (person_id);',
      'CREATE TABLE second_factor_challenges (',
      '  id TEXT PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  expires_at TEXT NOT NULL,',
      '  failed_attempts INTEGER NOT NULL DEFAULT 0',
      ');',
      'CREATE TABLE passkeys (',
      '  id TEXT PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  name TEXT NOT NULL,',
      '  hostname TEXT NOT NULL,',
      '  public_key_b64 TEXT NOT NULL,',
      '  counter INTEGER NOT NULL DEFAULT 0,',
      '  transports_json TEXT NOT NULL DEFAULT \'[]\',',
      '  backed_up INTEGER NOT NULL DEFAULT 0 CHECK (backed_up IN (0, 1)),',
      '  device_type TEXT NOT NULL DEFAULT \'singleDevice\' CHECK (device_type IN (\'singleDevice\', \'multiDevice\')),',
      '  created_at TEXT NOT NULL,',
      '  last_used_at TEXT',
      ');',
      'CREATE INDEX idx_passkeys_person ON passkeys (person_id);',
      'CREATE TABLE webauthn_ceremonies (',
      '  id TEXT PRIMARY KEY,',
      '  kind TEXT NOT NULL CHECK (kind IN (\'registration\', \'authentication\')),',
      '  person_id INTEGER REFERENCES people (id),',
      '  name TEXT,',
      '  challenge TEXT NOT NULL,',
      '  rp_id TEXT NOT NULL,',
      '  origin TEXT NOT NULL,',
      '  expires_at TEXT NOT NULL',
      ');',
    ].join('\n'),
    version: 4,
  },
  {
    sql: [
      'CREATE TABLE system_runs (',
      '  job_key TEXT PRIMARY KEY CHECK (job_key IN (\'backup\', \'cleanup\', \'integrity_check\')),',
      '  last_run_at TEXT NOT NULL,',
      '  last_local_date TEXT NOT NULL,',
      '  status TEXT NOT NULL CHECK (status IN (\'ok\', \'failed\')),',
      '  summary TEXT NOT NULL,',
      '  details_json TEXT NOT NULL',
      ');',
    ].join('\n'),
    version: 5,
  },
  {
    sql: [
      'ALTER TABLE people ADD COLUMN pin_lookup TEXT;',
      'CREATE UNIQUE INDEX idx_people_pin_lookup ON people (pin_lookup) WHERE pin_lookup IS NOT NULL AND status = \'active\';',
      'CREATE TABLE checkin_sessions (',
      '  id TEXT PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  expires_at TEXT NOT NULL,',
      '  used_at TEXT',
      ');',
      'CREATE INDEX idx_checkin_sessions_expires ON checkin_sessions (expires_at);',
    ].join('\n'),
    version: 6,
  },
  {
    sql: 'INSERT INTO settings (key, value_json) VALUES (\'staff_notice_instance_id\', json_quote(lower(hex(randomblob(16)))));',
    version: 7,
  },
  {
    sql: [
      'DROP INDEX IF EXISTS idx_people_pin_lookup;',
      'UPDATE people SET pin_lookup = NULL;',
      'ALTER TABLE people ADD COLUMN checkin_name TEXT;',
      'UPDATE people SET checkin_name = CASE WHEN status = \'active\' AND EXISTS (SELECT 1 FROM people AS earlier WHERE earlier.status = \'active\' AND earlier.id < people.id AND lower(trim(earlier.display_name)) = lower(trim(people.display_name))) THEN trim(display_name) || \' (\' || id || \')\' ELSE trim(display_name) END WHERE checkin_name IS NULL;',
      'CREATE UNIQUE INDEX idx_people_checkin_name ON people (checkin_name COLLATE NOCASE) WHERE checkin_name IS NOT NULL AND status = \'active\';',
    ].join('\n'),
    version: 8,
  },
  {
    disableForeignKeys: true,
    sql: [
      'CREATE TABLE users (',
      '  id INTEGER PRIMARY KEY,',
      '  username TEXT NOT NULL UNIQUE COLLATE NOCASE,',
      '  display_name TEXT NOT NULL,',
      '  role TEXT NOT NULL CHECK (role IN (\'admin\', \'manager\')),',
      '  password_hash TEXT,',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'archived\')),',
      '  created_at TEXT NOT NULL,',
      '  last_sign_in_at TEXT',
      ');',
      'INSERT INTO users (id, username, display_name, role, password_hash, status, created_at, last_sign_in_at)',
      'SELECT',
      '  id,',
      '  COALESCE(NULLIF(trim(sign_in_name), \'\'), \'user-\' || id),',
      '  display_name,',
      '  CASE WHEN role IN (\'admin\', \'manager\') THEN role ELSE \'manager\' END,',
      '  password_hash,',
      '  CASE WHEN role IN (\'admin\', \'manager\') THEN status ELSE \'archived\' END,',
      '  COALESCE((SELECT min(occurred_at) FROM history WHERE entity_type = \'person\' AND entity_id = CAST(people.id AS TEXT)), datetime(\'now\')),',
      '  (SELECT max(last_seen_at) FROM staff_sessions WHERE person_id = people.id)',
      'FROM people',
      'WHERE role IN (\'admin\', \'manager\')',
      '  OR EXISTS (SELECT 1 FROM away_days WHERE approved_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM pay_periods WHERE locked_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM period_people WHERE approved_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM period_revisions WHERE locked_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM rule_versions WHERE published_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM notice_versions WHERE published_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM legal_holds WHERE placed_by = people.id OR lifted_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM exports WHERE generated_by = people.id)',
      '  OR EXISTS (SELECT 1 FROM evidence_views WHERE viewer_id = people.id);',
      'CREATE TABLE people_new (',
      '  id INTEGER PRIMARY KEY,',
      '  first_name TEXT NOT NULL,',
      '  last_name TEXT NOT NULL,',
      '  display_name TEXT NOT NULL,',
      '  checkin_name TEXT,',
      '  payroll_id TEXT UNIQUE,',
      '  overtime_eligible INTEGER NOT NULL DEFAULT 1 CHECK (overtime_eligible IN (0, 1)),',
      '  photo_exempt INTEGER NOT NULL DEFAULT 0 CHECK (photo_exempt IN (0, 1)),',
      '  location_exempt INTEGER NOT NULL DEFAULT 0 CHECK (location_exempt IN (0, 1)),',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'archived\')),',
      '  device_pin_hash TEXT',
      ');',
      'INSERT INTO people_new (id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash)',
      'SELECT id, first_name, last_name, display_name, checkin_name, payroll_id, overtime_eligible, photo_exempt, location_exempt, status, device_pin_hash',
      'FROM people',
      'WHERE role = \'employee\'',
      '   OR EXISTS (SELECT 1 FROM punches WHERE punches.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM time_entries WHERE time_entries.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM period_people WHERE period_people.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM review_items WHERE review_items.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM refused_punches WHERE refused_punches.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM checkin_sessions WHERE checkin_sessions.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM notice_acknowledgments WHERE notice_acknowledgments.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM away_days WHERE away_days.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM legal_holds WHERE legal_holds.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM exports WHERE exports.person_id = people.id)',
      '   OR EXISTS (SELECT 1 FROM devices WHERE devices.person_id = people.id);',
      'DROP TABLE people;',
      'ALTER TABLE people_new RENAME TO people;',
      'CREATE UNIQUE INDEX idx_people_checkin_name ON people (checkin_name COLLATE NOCASE) WHERE checkin_name IS NOT NULL AND status = \'active\';',
      'CREATE TABLE user_sessions (',
      '  id INTEGER PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users (id),',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  signed_in_at TEXT NOT NULL,',
      '  last_seen_at TEXT NOT NULL,',
      '  idle_expires_at TEXT NOT NULL,',
      '  absolute_expires_at TEXT NOT NULL,',
      '  revoked_at TEXT',
      ');',
      'INSERT INTO user_sessions (id, user_id, token_hash, signed_in_at, last_seen_at, idle_expires_at, absolute_expires_at, revoked_at)',
      'SELECT id, person_id, token_hash, signed_in_at, last_seen_at, idle_expires_at, absolute_expires_at, revoked_at',
      'FROM staff_sessions',
      'WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE staff_sessions;',
      'CREATE TABLE access_links_new (',
      '  id INTEGER PRIMARY KEY,',
      '  purpose TEXT NOT NULL CHECK (purpose IN (\'device_sign_in\', \'shared_device_setup\', \'set_password\', \'first_admin\')),',
      '  user_id INTEGER REFERENCES users (id),',
      '  person_id INTEGER REFERENCES people (id),',
      '  issued_by INTEGER REFERENCES users (id),',
      '  token_hash TEXT NOT NULL UNIQUE,',
      '  expires_at TEXT NOT NULL,',
      '  used_at TEXT',
      ');',
      'INSERT INTO access_links_new (id, purpose, user_id, person_id, issued_by, token_hash, expires_at, used_at)',
      'SELECT',
      '  id,',
      '  purpose,',
      '  CASE WHEN purpose = \'set_password\' AND person_id IN (SELECT id FROM users) THEN person_id ELSE NULL END,',
      '  CASE WHEN purpose != \'set_password\' AND person_id IN (SELECT id FROM people) THEN person_id ELSE NULL END,',
      '  CASE WHEN issued_by IN (SELECT id FROM users) THEN issued_by ELSE NULL END,',
      '  token_hash,',
      '  expires_at,',
      '  used_at',
      'FROM access_links;',
      'DROP TABLE access_links;',
      'ALTER TABLE access_links_new RENAME TO access_links;',
      'CREATE TABLE totp_enrollments_new (',
      '  user_id INTEGER PRIMARY KEY REFERENCES users (id),',
      '  secret TEXT NOT NULL,',
      '  expires_at TEXT NOT NULL',
      ');',
      'INSERT INTO totp_enrollments_new (user_id, secret, expires_at)',
      'SELECT person_id, secret, expires_at FROM totp_enrollments WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE totp_enrollments;',
      'ALTER TABLE totp_enrollments_new RENAME TO totp_enrollments;',
      'CREATE TABLE totp_credentials_new (',
      '  user_id INTEGER PRIMARY KEY REFERENCES users (id),',
      '  secret TEXT NOT NULL,',
      '  enabled_at TEXT NOT NULL,',
      '  last_used_step INTEGER',
      ');',
      'INSERT INTO totp_credentials_new (user_id, secret, enabled_at, last_used_step)',
      'SELECT person_id, secret, enabled_at, last_used_step FROM totp_credentials WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE totp_credentials;',
      'ALTER TABLE totp_credentials_new RENAME TO totp_credentials;',
      'CREATE TABLE recovery_codes_new (',
      '  id INTEGER PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users (id),',
      '  code_hash TEXT NOT NULL,',
      '  used_at TEXT',
      ');',
      'INSERT INTO recovery_codes_new (id, user_id, code_hash, used_at)',
      'SELECT id, person_id, code_hash, used_at FROM recovery_codes WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE recovery_codes;',
      'ALTER TABLE recovery_codes_new RENAME TO recovery_codes;',
      'CREATE INDEX idx_recovery_codes_user ON recovery_codes (user_id);',
      'CREATE TABLE second_factor_challenges_new (',
      '  id TEXT PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users (id),',
      '  expires_at TEXT NOT NULL,',
      '  failed_attempts INTEGER NOT NULL DEFAULT 0',
      ');',
      'INSERT INTO second_factor_challenges_new (id, user_id, expires_at, failed_attempts)',
      'SELECT id, person_id, expires_at, failed_attempts FROM second_factor_challenges WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE second_factor_challenges;',
      'ALTER TABLE second_factor_challenges_new RENAME TO second_factor_challenges;',
      'CREATE TABLE passkeys_new (',
      '  id TEXT PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users (id),',
      '  name TEXT NOT NULL,',
      '  hostname TEXT NOT NULL,',
      '  public_key_b64 TEXT NOT NULL,',
      '  counter INTEGER NOT NULL DEFAULT 0,',
      '  transports_json TEXT NOT NULL DEFAULT \'[]\',',
      '  backed_up INTEGER NOT NULL DEFAULT 0 CHECK (backed_up IN (0, 1)),',
      '  device_type TEXT NOT NULL DEFAULT \'singleDevice\' CHECK (device_type IN (\'singleDevice\', \'multiDevice\')),',
      '  created_at TEXT NOT NULL,',
      '  last_used_at TEXT',
      ');',
      'INSERT INTO passkeys_new (id, user_id, name, hostname, public_key_b64, counter, transports_json, backed_up, device_type, created_at, last_used_at)',
      'SELECT id, person_id, name, hostname, public_key_b64, counter, transports_json, backed_up, device_type, created_at, last_used_at FROM passkeys WHERE person_id IN (SELECT id FROM users);',
      'DROP TABLE passkeys;',
      'ALTER TABLE passkeys_new RENAME TO passkeys;',
      'CREATE INDEX idx_passkeys_user ON passkeys (user_id);',
      'CREATE TABLE webauthn_ceremonies_new (',
      '  id TEXT PRIMARY KEY,',
      '  kind TEXT NOT NULL CHECK (kind IN (\'registration\', \'authentication\')),',
      '  user_id INTEGER REFERENCES users (id),',
      '  name TEXT,',
      '  challenge TEXT NOT NULL,',
      '  rp_id TEXT NOT NULL,',
      '  origin TEXT NOT NULL,',
      '  expires_at TEXT NOT NULL',
      ');',
      'INSERT INTO webauthn_ceremonies_new (id, kind, user_id, name, challenge, rp_id, origin, expires_at)',
      'SELECT id, kind, CASE WHEN person_id IN (SELECT id FROM users) THEN person_id ELSE NULL END, name, challenge, rp_id, origin, expires_at FROM webauthn_ceremonies;',
      'DROP TABLE webauthn_ceremonies;',
      'ALTER TABLE webauthn_ceremonies_new RENAME TO webauthn_ceremonies;',
      'CREATE TABLE away_days_new (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  work_date TEXT NOT NULL,',
      '  type TEXT NOT NULL CHECK (type IN (\'client_site\', \'remote\')),',
      '  site_name TEXT,',
      '  approved_by INTEGER NOT NULL REFERENCES users (id),',
      '  note TEXT,',
      '  status TEXT NOT NULL DEFAULT \'active\' CHECK (status IN (\'active\', \'cancelled\')),',
      '  CHECK (type != \'client_site\' OR (site_name IS NOT NULL AND length(trim(site_name)) > 0))',
      ');',
      'INSERT INTO away_days_new SELECT id, person_id, work_date, type, site_name, approved_by, note, status FROM away_days;',
      'DROP TABLE away_days;',
      'ALTER TABLE away_days_new RENAME TO away_days;',
      'CREATE UNIQUE INDEX idx_away_days_active ON away_days (person_id, work_date) WHERE status = \'active\';',
      'DROP TRIGGER IF EXISTS time_entries_no_insert_locked;',
      'DROP TRIGGER IF EXISTS time_entries_no_update_locked;',
      'DROP TRIGGER IF EXISTS time_entries_no_delete_locked;',
      'CREATE TABLE pay_periods_new (',
      '  id INTEGER PRIMARY KEY,',
      '  start_date TEXT NOT NULL UNIQUE,',
      '  end_date TEXT NOT NULL,',
      '  state TEXT NOT NULL DEFAULT \'open\' CHECK (state IN (\'open\', \'locked\')),',
      '  revision INTEGER NOT NULL DEFAULT 0,',
      '  locked_at TEXT,',
      '  locked_by INTEGER REFERENCES users (id)',
      ');',
      'INSERT INTO pay_periods_new SELECT id, start_date, end_date, state, revision, locked_at, locked_by FROM pay_periods;',
      'DROP TABLE pay_periods;',
      'ALTER TABLE pay_periods_new RENAME TO pay_periods;',
      'CREATE TRIGGER time_entries_no_insert_locked BEFORE INSERT ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = NEW.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot add time entries to a locked pay period.\'); END;',
      'CREATE TRIGGER time_entries_no_update_locked BEFORE UPDATE ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = OLD.pay_period_id) = \'locked\' OR (SELECT state FROM pay_periods WHERE id = NEW.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot change time entries in a locked pay period.\'); END;',
      'CREATE TRIGGER time_entries_no_delete_locked BEFORE DELETE ON time_entries WHEN (SELECT state FROM pay_periods WHERE id = OLD.pay_period_id) = \'locked\' BEGIN SELECT RAISE(ABORT, \'Cannot delete time entries in a locked pay period.\'); END;',
      'CREATE TABLE period_people_new (',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  confirmed_at TEXT,',
      '  approved_at TEXT,',
      '  approved_by INTEGER REFERENCES users (id),',
      '  PRIMARY KEY (pay_period_id, person_id)',
      ');',
      'INSERT INTO period_people_new SELECT pay_period_id, person_id, confirmed_at, approved_at, approved_by FROM period_people;',
      'DROP TABLE period_people;',
      'ALTER TABLE period_people_new RENAME TO period_people;',
      'CREATE TABLE period_revisions_new (',
      '  id INTEGER PRIMARY KEY,',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  revision INTEGER NOT NULL,',
      '  locked_at TEXT NOT NULL,',
      '  locked_by INTEGER NOT NULL REFERENCES users (id),',
      '  totals_json TEXT NOT NULL,',
      '  UNIQUE (pay_period_id, revision)',
      ');',
      'INSERT INTO period_revisions_new SELECT id, pay_period_id, revision, locked_at, locked_by, totals_json FROM period_revisions;',
      'DROP TABLE period_revisions;',
      'ALTER TABLE period_revisions_new RENAME TO period_revisions;',
      'CREATE TRIGGER period_revisions_no_update BEFORE UPDATE ON period_revisions BEGIN SELECT RAISE(ABORT, \'Period revisions cannot be changed.\'); END;',
      'CREATE TRIGGER period_revisions_no_delete BEFORE DELETE ON period_revisions BEGIN SELECT RAISE(ABORT, \'Period revisions cannot be deleted.\'); END;',
      'CREATE TABLE rule_versions_new (',
      '  id INTEGER PRIMARY KEY,',
      '  effective_from TEXT NOT NULL UNIQUE,',
      '  rules_json TEXT NOT NULL,',
      '  reason TEXT,',
      '  published_by INTEGER NOT NULL REFERENCES users (id)',
      ');',
      'INSERT INTO rule_versions_new SELECT id, effective_from, rules_json, reason, published_by FROM rule_versions;',
      'DROP TABLE rule_versions;',
      'ALTER TABLE rule_versions_new RENAME TO rule_versions;',
      'CREATE TRIGGER rule_versions_no_update BEFORE UPDATE ON rule_versions BEGIN SELECT RAISE(ABORT, \'Rule versions cannot be changed.\'); END;',
      'CREATE TRIGGER rule_versions_no_delete BEFORE DELETE ON rule_versions BEGIN SELECT RAISE(ABORT, \'Rule versions cannot be deleted.\'); END;',
      'CREATE TABLE notice_versions_new (',
      '  version INTEGER PRIMARY KEY,',
      '  body_markdown TEXT NOT NULL,',
      '  published_at TEXT NOT NULL,',
      '  published_by INTEGER NOT NULL REFERENCES users (id)',
      ');',
      'INSERT INTO notice_versions_new SELECT version, body_markdown, published_at, published_by FROM notice_versions;',
      'DROP TABLE notice_versions;',
      'ALTER TABLE notice_versions_new RENAME TO notice_versions;',
      'CREATE TRIGGER notice_versions_no_update BEFORE UPDATE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be changed.\'); END;',
      'CREATE TRIGGER notice_versions_no_delete BEFORE DELETE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be deleted.\'); END;',
      'CREATE TABLE legal_holds_new (',
      '  id INTEGER PRIMARY KEY,',
      '  scope TEXT NOT NULL CHECK (scope IN (\'everyone\', \'person\')),',
      '  person_id INTEGER REFERENCES people (id),',
      '  reason TEXT NOT NULL,',
      '  placed_at TEXT NOT NULL,',
      '  placed_by INTEGER NOT NULL REFERENCES users (id),',
      '  lifted_at TEXT,',
      '  lifted_by INTEGER REFERENCES users (id),',
      '  lift_reason TEXT,',
      '  CHECK ((scope = \'everyone\' AND person_id IS NULL) OR (scope = \'person\' AND person_id IS NOT NULL))',
      ');',
      'INSERT INTO legal_holds_new SELECT id, scope, person_id, reason, placed_at, placed_by, lifted_at, lifted_by, lift_reason FROM legal_holds;',
      'DROP TABLE legal_holds;',
      'ALTER TABLE legal_holds_new RENAME TO legal_holds;',
      'CREATE TABLE exports_new (',
      '  id INTEGER PRIMARY KEY,',
      '  pay_period_id INTEGER NOT NULL REFERENCES pay_periods (id),',
      '  person_id INTEGER REFERENCES people (id),',
      '  format TEXT NOT NULL CHECK (format IN (\'csv_period\', \'csv_workweek\', \'csv_daily\', \'xlsx\', \'pdf\', \'preset\')),',
      '  preset TEXT CHECK (preset IS NULL OR preset IN (\'quickbooks_payroll\', \'adp_run\', \'paychex_flex\')),',
      '  revision INTEGER NOT NULL,',
      '  is_draft INTEGER NOT NULL DEFAULT 0 CHECK (is_draft IN (0, 1)),',
      '  file_name TEXT NOT NULL,',
      '  file_sha256 TEXT NOT NULL,',
      '  generated_at TEXT NOT NULL,',
      '  generated_by INTEGER NOT NULL REFERENCES users (id),',
      '  totals_json TEXT NOT NULL',
      ');',
      'INSERT INTO exports_new SELECT id, pay_period_id, person_id, format, preset, revision, is_draft, file_name, file_sha256, generated_at, generated_by, totals_json FROM exports;',
      'DROP TABLE exports;',
      'ALTER TABLE exports_new RENAME TO exports;',
      'CREATE TABLE evidence_views_new (',
      '  id INTEGER PRIMARY KEY,',
      '  viewed_at TEXT NOT NULL,',
      '  view_date TEXT NOT NULL,',
      '  viewer_id INTEGER NOT NULL REFERENCES users (id),',
      '  punch_id INTEGER NOT NULL REFERENCES punches (id),',
      '  what TEXT NOT NULL CHECK (what IN (\'photo\', \'location\')),',
      '  UNIQUE (viewer_id, punch_id, what, view_date)',
      ');',
      'INSERT INTO evidence_views_new SELECT id, viewed_at, view_date, viewer_id, punch_id, what FROM evidence_views;',
      'DROP TABLE evidence_views;',
      'ALTER TABLE evidence_views_new RENAME TO evidence_views;',
      'CREATE TRIGGER evidence_views_no_update BEFORE UPDATE ON evidence_views BEGIN SELECT RAISE(ABORT, \'Evidence view records cannot be changed.\'); END;',
      'CREATE TABLE history_new (',
      '  id INTEGER PRIMARY KEY,',
      '  occurred_at TEXT NOT NULL,',
      '  entity_type TEXT NOT NULL,',
      '  entity_id TEXT,',
      '  action TEXT NOT NULL,',
      '  field_name TEXT,',
      '  old_value TEXT,',
      '  new_value TEXT,',
      '  actor_type TEXT NOT NULL CHECK (actor_type IN (\'user\', \'person\', \'system\')),',
      '  actor_id INTEGER,',
      '  actor_label TEXT NOT NULL,',
      '  origin TEXT,',
      '  reason_code TEXT,',
      '  reason_note TEXT,',
      '  correlation_id TEXT,',
      '  summary TEXT NOT NULL,',
      '  metadata_json TEXT,',
      '  prev_hash TEXT NOT NULL,',
      '  row_hash TEXT NOT NULL',
      ');',
      'INSERT INTO history_new SELECT id, occurred_at, entity_type, entity_id, action, field_name, old_value, new_value, actor_type, actor_id, actor_label, origin, reason_code, reason_note, correlation_id, summary, metadata_json, prev_hash, row_hash FROM history;',
      'DROP TABLE history;',
      'ALTER TABLE history_new RENAME TO history;',
      'CREATE TRIGGER history_no_update BEFORE UPDATE ON history BEGIN SELECT RAISE(ABORT, \'History cannot be changed.\'); END;',
      'CREATE TRIGGER history_no_delete BEFORE DELETE ON history BEGIN SELECT RAISE(ABORT, \'History cannot be deleted.\'); END;',
    ].join('\n'),
    version: 9,
  },
  {
    run: (database) => {
      const existingVersions: Lib_Schema_RecordsMigrations_NoticeRows = database.all(
        'SELECT version, body_markdown, published_at, published_by FROM notice_versions ORDER BY version ASC;',
        [],
      );
      const existingAcks: Lib_Schema_RecordsMigrations_NoticeRows = database.all(
        'SELECT person_id, version, acknowledged_at, device_id FROM notice_acknowledgments;',
        [],
      );
      const versionMap: Lib_Schema_RecordsMigrations_VersionMap = new Map();

      database.exec([
        'CREATE TABLE notice_versions_new (',
        '  version TEXT PRIMARY KEY NOT NULL,',
        '  body_markdown TEXT NOT NULL,',
        '  published_at TEXT NOT NULL,',
        '  published_by INTEGER NOT NULL REFERENCES users (id)',
        ');',
      ].join('\n'));

      for (const row of existingVersions) {
        const nextUuid: Lib_Schema_RecordsMigrations_Uuid = randomUUID();

        versionMap.set(String(row['version']), nextUuid);

        database.run(
          'INSERT INTO notice_versions_new (version, body_markdown, published_at, published_by) VALUES (?, ?, ?, ?);',
          [
            nextUuid,
            String(row['body_markdown']),
            String(row['published_at']),
            Number(row['published_by']),
          ],
        );
      }

      database.exec([
        'DROP TABLE notice_acknowledgments;',
        'DROP TABLE notice_versions;',
        'ALTER TABLE notice_versions_new RENAME TO notice_versions;',
        'CREATE TRIGGER notice_versions_no_update BEFORE UPDATE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be changed.\'); END;',
        'CREATE TRIGGER notice_versions_no_delete BEFORE DELETE ON notice_versions BEGIN SELECT RAISE(ABORT, \'Published staff notices cannot be deleted.\'); END;',
        'CREATE TABLE notice_acknowledgments (',
        '  person_id INTEGER NOT NULL REFERENCES people (id),',
        '  version TEXT NOT NULL REFERENCES notice_versions (version),',
        '  acknowledged_at TEXT NOT NULL,',
        '  device_id INTEGER REFERENCES devices (id),',
        '  PRIMARY KEY (person_id, version)',
        ');',
      ].join('\n'));

      for (const ack of existingAcks) {
        const mappedUuid: Lib_Schema_RecordsMigrations_MappedUuid = versionMap.get(String(ack['version']));

        if (mappedUuid === undefined) {
          throw new Error(`Migration 10 could not map notice acknowledgment version ${String(ack['version'])}.`);
        }

        database.run(
          'INSERT INTO notice_acknowledgments (person_id, version, acknowledged_at, device_id) VALUES (?, ?, ?, ?);',
          [
            Number(ack['person_id']),
            mappedUuid,
            String(ack['acknowledged_at']),
            (typeof ack['device_id'] === 'number') ? ack['device_id'] : null,
          ],
        );
      }

      database.exec([
        'CREATE TRIGGER notice_acknowledgments_no_update BEFORE UPDATE ON notice_acknowledgments BEGIN SELECT RAISE(ABORT, \'Staff notice acknowledgments cannot be changed.\'); END;',
        'CREATE TRIGGER notice_acknowledgments_no_delete BEFORE DELETE ON notice_acknowledgments BEGIN SELECT RAISE(ABORT, \'Staff notice acknowledgments cannot be deleted.\'); END;',
      ].join('\n'));

      return;
    },
    version: 10,
  },
  {
    sql: [
      'ALTER TABLE offices ADD COLUMN geofence_mode TEXT NOT NULL DEFAULT \'circle\' CHECK (geofence_mode IN (\'circle\', \'polygon\'));',
      'ALTER TABLE offices ADD COLUMN geofence_polygon_json TEXT;',
    ].join('\n'),
    version: 11,
  },
  {
    disableForeignKeys: true,
    sql: [
      'CREATE TABLE punches_v12 (',
      '  id INTEGER PRIMARY KEY,',
      '  person_id INTEGER NOT NULL REFERENCES people (id),',
      '  device_id INTEGER NOT NULL REFERENCES devices (id),',
      '  kind TEXT NOT NULL CHECK (kind IN (\'in\', \'out\')),',
      '  recorded_at TEXT NOT NULL,',
      '  office_id INTEGER REFERENCES offices (id),',
      '  network_id INTEGER REFERENCES office_networks (id),',
      '  away_day_id INTEGER REFERENCES away_days (id),',
      '  location_result TEXT NOT NULL CHECK (location_result IN (\'inside\', \'outside\', \'unclear\', \'unavailable\', \'exempt\', \'shared_device\', \'notice_pending\', \'away\')),',
      '  photo_result TEXT NOT NULL CHECK (photo_result IN (\'captured\', \'failed\', \'exempt\', \'notice_pending\')),',
      '  CHECK ((away_day_id IS NOT NULL AND office_id IS NULL AND network_id IS NULL) OR (away_day_id IS NULL AND office_id IS NOT NULL))',
      ');',
      'INSERT INTO punches_v12 (id, person_id, device_id, kind, recorded_at, office_id, network_id, away_day_id, location_result, photo_result) SELECT id, person_id, device_id, kind, recorded_at, office_id, network_id, away_day_id, location_result, photo_result FROM punches;',
      'DROP TABLE punches;',
      'ALTER TABLE punches_v12 RENAME TO punches;',
      'CREATE TRIGGER punches_no_update BEFORE UPDATE ON punches BEGIN SELECT RAISE(ABORT, \'Punches cannot be changed.\'); END;',
      'CREATE TRIGGER punches_no_delete BEFORE DELETE ON punches BEGIN SELECT RAISE(ABORT, \'Punches cannot be deleted.\'); END;',
    ].join('\n'),
    version: 12,
  },
  {
    sql: [
      'ALTER TABLE people ADD COLUMN geofence_override TEXT NOT NULL DEFAULT \'office\' CHECK (geofence_override IN (\'office\', \'custom\', \'anywhere\'));',
      'ALTER TABLE people ADD COLUMN geofence_mode TEXT NOT NULL DEFAULT \'circle\' CHECK (geofence_mode IN (\'circle\', \'polygon\'));',
      'ALTER TABLE people ADD COLUMN geofence_latitude REAL;',
      'ALTER TABLE people ADD COLUMN geofence_longitude REAL;',
      'ALTER TABLE people ADD COLUMN geofence_radius_m INTEGER NOT NULL DEFAULT 150 CHECK (geofence_radius_m BETWEEN 25 AND 2000);',
      'ALTER TABLE people ADD COLUMN geofence_polygon_json TEXT;',
    ].join('\n'),
    version: 13,
  },
  {
    run: (database) => {
      const activeNamedRows: Lib_Schema_RecordsMigrations_PeopleRows = database.all(
        'SELECT checkin_name FROM people WHERE status = \'active\' AND checkin_name IS NOT NULL AND trim(checkin_name) != \'\';',
        [],
      );
      const usedActiveNames: Lib_Schema_RecordsMigrations_UsedNames = new Set(
        activeNamedRows.map((row) => String(row['checkin_name']).trim().toLowerCase()),
      );
      const blankRows: Lib_Schema_RecordsMigrations_PeopleRows = database.all(
        'SELECT id, display_name, status FROM people WHERE checkin_name IS NULL OR trim(checkin_name) = \'\' ORDER BY id ASC;',
        [],
      );

      for (const row of blankRows) {
        const personId: Lib_Schema_RecordsMigrations_PersonId = Number(row['id']);
        const rawDisplayName: Lib_Schema_RecordsMigrations_BaseName = String(row['display_name'] ?? '').trim();
        const baseName: Lib_Schema_RecordsMigrations_BaseName = (rawDisplayName === '') ? `person-${String(personId)}` : rawDisplayName;
        const status: Lib_Schema_RecordsMigrations_Status = String(row['status'] ?? 'active');
        let candidate: Lib_Schema_RecordsMigrations_Candidate = baseName;

        if (status === 'active') {
          if (usedActiveNames.has(candidate.toLowerCase()) === true) {
            candidate = `${baseName} (${String(personId)})`;
          }

          let suffix: Lib_Schema_RecordsMigrations_Suffix = 2;

          while (usedActiveNames.has(candidate.toLowerCase()) === true) {
            candidate = `${baseName} (${String(personId)}-${String(suffix)})`;
            suffix += 1;
          }

          usedActiveNames.add(candidate.toLowerCase());
        }

        database.run('UPDATE people SET checkin_name = ? WHERE id = ?;', [
          candidate,
          personId,
        ]);
      }

      return;
    },
    version: 14,
  },
];

/**
 * Lib - Schema - Evidence Migrations.
 *
 * Forward-only schema versions for evidence.sqlite, kept in /data/ephemeral
 * apart from backups so photos, coordinates, and client IPs really expire.
 *
 * @since 1.0.0
 */
const evidenceMigrations: Lib_Schema_EvidenceMigrations = [{
  sql: [
    'CREATE TABLE punch_evidence (',
    '  punch_id INTEGER PRIMARY KEY,',
    '  person_id INTEGER NOT NULL,',
    '  recorded_at TEXT NOT NULL,',
    '  photo_keep_days INTEGER NOT NULL,',
    '  location_keep_days INTEGER NOT NULL,',
    '  review_extra_days INTEGER NOT NULL,',
    '  client_ip TEXT,',
    '  latitude REAL,',
    '  longitude REAL,',
    '  accuracy_m REAL,',
    '  distance_m REAL,',
    '  photo_jpeg BLOB,',
    '  photo_sha256 TEXT,',
    '  photo_width INTEGER,',
    '  photo_height INTEGER',
    ');',
    'CREATE TABLE refused_evidence (',
    '  refused_punch_id INTEGER PRIMARY KEY,',
    '  attempted_at TEXT NOT NULL,',
    '  client_ip TEXT NOT NULL,',
    '  address_keep_days INTEGER NOT NULL',
    ');',
  ].join('\n'),
  version: 1,
}];

/**
 * Lib - Schema - Migrate Evidence Database.
 *
 * Applies any pending forward-only migrations to evidence.sqlite inside a
 * transaction so partial schema changes never survive a crash.
 *
 * @param {Lib_Schema_MigrateEvidenceDatabase_Database} database - Database.
 * @param {Lib_Schema_MigrateEvidenceDatabase_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Schema_MigrateEvidenceDatabase_Returns}
 *
 * @since 1.0.0
 */
export function migrateEvidenceDatabase(database: Lib_Schema_MigrateEvidenceDatabase_Database, clock: Lib_Schema_MigrateEvidenceDatabase_Clock = systemClock): Lib_Schema_MigrateEvidenceDatabase_Returns {
  applyMigrations(database, evidenceMigrations, clock);

  return;
}

/**
 * Lib - Schema - Migrate Records Database.
 *
 * Applies any pending forward-only migrations to records.sqlite inside a
 * transaction so upgrades stay safe and repeatable.
 *
 * @param {Lib_Schema_MigrateRecordsDatabase_Database} database - Database.
 * @param {Lib_Schema_MigrateRecordsDatabase_Clock}    [clock]  - Clock.
 *
 * @returns {Lib_Schema_MigrateRecordsDatabase_Returns}
 *
 * @since 1.0.0
 */
export function migrateRecordsDatabase(database: Lib_Schema_MigrateRecordsDatabase_Database, clock: Lib_Schema_MigrateRecordsDatabase_Clock = systemClock, maxVersion?: Lib_Schema_MigrateRecordsDatabase_MaxVersion): Lib_Schema_MigrateRecordsDatabase_Returns {
  applyMigrations(database, recordsMigrations, clock, maxVersion);

  return;
}

/**
 * Lib - Schema - Apply Migrations.
 *
 * Ensures the schema_migrations table exists and executes every unapplied
 * version in ascending order inside its own SQLite transaction.
 *
 * @param {Lib_Schema_ApplyMigrations_Database}   database     - Database.
 * @param {Lib_Schema_ApplyMigrations_Migrations} migrations   - Migrations.
 * @param {Lib_Schema_ApplyMigrations_Clock}      clock        - Clock.
 * @param {Lib_Schema_ApplyMigrations_MaxVersion} [maxVersion] - Max version.
 *
 * @returns {Lib_Schema_ApplyMigrations_Returns}
 *
 * @since 1.0.0
 */
function applyMigrations(database: Lib_Schema_ApplyMigrations_Database, migrations: Lib_Schema_ApplyMigrations_Migrations, clock: Lib_Schema_ApplyMigrations_Clock, maxVersion?: Lib_Schema_ApplyMigrations_MaxVersion): Lib_Schema_ApplyMigrations_Returns {
  database.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);');

  const appliedRows: Lib_Schema_ApplyMigrations_AppliedRows = database.all('SELECT version FROM schema_migrations ORDER BY version;', []);
  const appliedVersions: Lib_Schema_ApplyMigrations_AppliedVersions = new Set(appliedRows.map((row) => Number(row['version'])));

  for (const migration of migrations) {
    if (appliedVersions.has(migration['version']) === true) {
      continue;
    }

    if (maxVersion !== undefined && migration['version'] > maxVersion) {
      continue;
    }

    if (migration['disableForeignKeys'] === true) {
      database.exec('PRAGMA foreign_keys = OFF;');
    }

    try {
      database.transaction(() => {
        if (migration['sql'] !== undefined && migration['sql'] !== '') {
          database.exec(migration['sql']);
        }

        if (migration['run'] !== undefined) {
          migration.run(database);
        }

        if (migration['disableForeignKeys'] === true) {
          const violations: Lib_Schema_ApplyMigrations_FkViolations = database.all('PRAGMA foreign_key_check;', []);

          if (violations.length > 0) {
            throw new Error(`Migration ${String(migration['version'])} failed foreign key check.`);
          }
        }

        database.run('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);', [
          migration['version'],
          clock.now().toISOString(),
        ]);

        return;
      });
    } finally {
      if (migration['disableForeignKeys'] === true) {
        database.exec('PRAGMA foreign_keys = ON;');
      }
    }
  }

  return;
}
