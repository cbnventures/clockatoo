import { randomUUID } from 'node:crypto';

import { systemClock } from './clock.js';
import { appendHistory } from './history.js';

import type {
  Lib_Users_Clock,
  Lib_Users_Context,
  Lib_Users_CreateInput,
  Lib_Users_Database,
  Lib_Users_DisplayName,
  Lib_Users_InsertResult,
  Lib_Users_IsoString,
  Lib_Users_MaybeSummary,
  Lib_Users_Role,
  Lib_Users_Row,
  Lib_Users_Rows,
  Lib_Users_Status,
  Lib_Users_String,
  Lib_Users_Summary,
  Lib_Users_SummaryList,
  Lib_Users_UpdatePatch,
  Lib_Users_UserId,
  Lib_Users_Username,
} from '../types/lib/users.d.ts';

/**
 * Lib - Users - Map User Row.
 *
 * Converts a SQLite users row into a safe console user summary without ever
 * exposing password hashes.
 *
 * @param {Record<string, unknown>} row - Row.
 *
 * @returns {Lib_Users_Summary}
 *
 * @since 1.0.0
 */
function mapUserRow(row: Lib_Users_Row): Lib_Users_Summary {
  if (row === undefined) {
    throw new Error('User row is undefined.');
  }
  const role: Lib_Users_Role = (row['role'] === 'admin') ? 'admin' : 'manager';
  const status: Lib_Users_Status = (row['status'] === 'archived') ? 'archived' : 'active';

  const username: Lib_Users_Username = String(row['username']);

  return {
    createdAt: String(row['created_at']),
    displayName: String(row['display_name']),
    hasPassword: typeof row['password_hash'] === 'string' && row['password_hash'].length > 0,
    id: Number(row['id']),
    lastSignInAt: (typeof row['last_sign_in_at'] === 'string') ? row['last_sign_in_at'] : null,
    role,
    signInName: username,
    status,
    username,
  };
}

/**
 * Lib - Users - Get User By ID.
 *
 * Loads a single console operator from the users table by integer primary key
 * without returning password hashes.
 *
 * @param {Lib_Users_Database} database - Database.
 * @param {Lib_Users_UserId}   userId   - User id.
 *
 * @returns {Lib_Users_MaybeSummary}
 *
 * @since 1.0.0
 */
export function getUserById(database: Lib_Users_Database, userId: Lib_Users_UserId): Lib_Users_MaybeSummary {
  const row: Lib_Users_Row = database.get(
    'SELECT id, username, display_name, role, password_hash, status, created_at, last_sign_in_at FROM users WHERE id = ?;',
    [userId],
  );

  return (row === undefined) ? undefined : mapUserRow(row);
}

/**
 * Lib - Users - List Users.
 *
 * Returns all active and archived console operators ordered with active users
 * first and alphabetically by display name.
 *
 * @param {Lib_Users_Database} database - Database.
 *
 * @returns {Lib_Users_SummaryList}
 *
 * @since 1.0.0
 */
export function listUsers(database: Lib_Users_Database): Lib_Users_SummaryList {
  const rows: Lib_Users_Rows = database.all(
    'SELECT id, username, display_name, role, password_hash, status, created_at, last_sign_in_at FROM users ORDER BY CASE status WHEN \'active\' THEN 0 ELSE 1 END, display_name COLLATE NOCASE ASC;',
    [],
  );

  return rows.map((row) => mapUserRow(row));
}

/**
 * Lib - Users - Create User.
 *
 * Creates a new console admin or manager account in the users table, enforces
 * unique case-insensitive usernames, and records append-only history.
 *
 * @param {Lib_Users_Database}    database - Database.
 * @param {Lib_Users_CreateInput} input    - Input.
 * @param {Lib_Users_Context}     context  - Context.
 *
 * @returns {Lib_Users_Summary}
 *
 * @since 1.0.0
 */
export function createUser(database: Lib_Users_Database, input: Lib_Users_CreateInput, context: Lib_Users_Context): Lib_Users_Summary {
  const clock: Lib_Users_Clock = context['clock'] ?? systemClock;
  const username: Lib_Users_Username = input['username'].trim();
  const displayName: Lib_Users_DisplayName = input['displayName'].trim();

  if (username === '' || displayName === '') {
    throw new Error('Username and display name are required.');
  }

  return database.transaction(() => {
    const conflict: Lib_Users_Row = database.get(
      'SELECT id FROM users WHERE username COLLATE NOCASE = ?;',
      [username],
    );

    if (conflict !== undefined) {
      throw new Error('That username is already taken.');
    }

    const occurredAt: Lib_Users_IsoString = clock.now().toISOString();
    const result: Lib_Users_InsertResult = database.run(
      'INSERT INTO users (username, display_name, role, status, created_at) VALUES (?, ?, ?, \'active\', ?);',
      [
        username,
        displayName,
        input['role'],
        occurredAt,
      ],
    );
    const userId: Lib_Users_UserId = Number(result['lastInsertRowid']);
    const correlationId: Lib_Users_String = randomUUID();

    appendHistory(database, {
      action: 'create',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      correlationId,
      entityId: String(userId),
      entityType: 'user',
      newValue: JSON.stringify({
        displayName,
        role: input['role'],
        username,
      }),
      occurredAt,
      summary: `Added console user ${displayName} (${input['role']}).`,
    });

    const created: Lib_Users_MaybeSummary = getUserById(database, userId);

    if (created === undefined) {
      throw new Error('Could not read created console user.');
    }

    return created;
  });
}

/**
 * Lib - Users - Update User.
 *
 * Updates a console operator's username, display name, role, or archive status,
 * preventing self-archiving or removing the last active admin and revoking
 * archived sessions.
 *
 * @param {Lib_Users_Database}    database - Database.
 * @param {Lib_Users_UserId}      userId   - User id.
 * @param {Lib_Users_UpdatePatch} patch    - Patch.
 * @param {Lib_Users_Context}     context  - Context.
 *
 * @returns {Lib_Users_Summary}
 *
 * @since 1.0.0
 */
export function updateUser(database: Lib_Users_Database, userId: Lib_Users_UserId, patch: Lib_Users_UpdatePatch, context: Lib_Users_Context): Lib_Users_Summary {
  const clock: Lib_Users_Clock = context['clock'] ?? systemClock;

  return database.transaction(() => {
    const current: Lib_Users_MaybeSummary = getUserById(database, userId);

    if (current === undefined) {
      throw new Error('User not found.');
    }

    const nextUsername: Lib_Users_Username = (patch['username'] === undefined) ? current['username'] : patch['username'].trim();
    const nextDisplayName: Lib_Users_DisplayName = (patch['displayName'] === undefined) ? current['displayName'] : patch['displayName'].trim();
    const nextRole: Lib_Users_Role = patch['role'] ?? current['role'];
    const nextStatus: Lib_Users_Status = patch['status'] ?? current['status'];

    if (nextUsername === '' || nextDisplayName === '') {
      throw new Error('Username and display name cannot be blank.');
    }

    if (userId === context['actorId'] && nextStatus === 'archived') {
      throw new Error('You cannot archive your own account.');
    }

    const conflict: Lib_Users_Row = database.get(
      'SELECT id FROM users WHERE username COLLATE NOCASE = ? AND id != ?;',
      [
        nextUsername,
        userId,
      ],
    );

    if (conflict !== undefined) {
      throw new Error('That username is already taken.');
    }

    if (
      current['role'] === 'admin'
      && current['status'] === 'active'
      && (
        nextRole !== 'admin'
        || nextStatus !== 'active'
      )
    ) {
      const activeAdmins: Lib_Users_Row = database.get(
        'SELECT COUNT(*) AS count FROM users WHERE role = \'admin\' AND status = \'active\' AND id != ?;',
        [userId],
      );

      if (activeAdmins === undefined || Number(activeAdmins['count']) === 0) {
        throw new Error('At least one active administrator must remain.');
      }
    }

    database.run(
      'UPDATE users SET username = ?, display_name = ?, role = ?, status = ? WHERE id = ?;',
      [
        nextUsername,
        nextDisplayName,
        nextRole,
        nextStatus,
        userId,
      ],
    );

    const occurredAt: Lib_Users_IsoString = clock.now().toISOString();

    if (nextStatus === 'archived') {
      database.run('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL;', [
        occurredAt,
        userId,
      ]);
    }

    appendHistory(database, {
      action: 'update',
      actorId: context['actorId'],
      actorLabel: context['actorLabel'],
      actorType: 'user',
      correlationId: randomUUID(),
      entityId: String(userId),
      entityType: 'user',
      newValue: JSON.stringify({
        displayName: nextDisplayName,
        role: nextRole,
        status: nextStatus,
        username: nextUsername,
      }),
      occurredAt,
      summary: `Updated console user ${nextDisplayName}.`,
    });

    const updated: Lib_Users_MaybeSummary = getUserById(database, userId);

    if (updated === undefined) {
      throw new Error('Could not read updated console user.');
    }

    return updated;
  });
}
