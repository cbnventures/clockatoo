import { createHash } from 'node:crypto';

import type {
  Lib_History_AppendHistory_Database,
  Lib_History_AppendHistory_Entry,
  Lib_History_AppendHistory_LastRow,
  Lib_History_AppendHistory_PreviousHash,
  Lib_History_AppendHistory_Returns,
  Lib_History_AppendHistory_RowHash,
  Lib_History_ComputeRowHash_Entry,
  Lib_History_ComputeRowHash_Payload,
  Lib_History_ComputeRowHash_PreviousHash,
  Lib_History_ComputeRowHash_Returns,
  Lib_History_GenesisHash,
  Lib_History_ReadOptionalText_Returns,
  Lib_History_ReadOptionalText_Value,
  Lib_History_VerifyHistoryChain_ActorId,
  Lib_History_VerifyHistoryChain_ActorType,
  Lib_History_VerifyHistoryChain_ComputedHash,
  Lib_History_VerifyHistoryChain_Database,
  Lib_History_VerifyHistoryChain_ExpectedPreviousHash,
  Lib_History_VerifyHistoryChain_Id,
  Lib_History_VerifyHistoryChain_Returns,
  Lib_History_VerifyHistoryChain_Rows,
  Lib_History_VerifyHistoryChain_StoredPreviousHash,
  Lib_History_VerifyHistoryChain_StoredRowHash,
} from '../types/lib/history.d.ts';

/**
 * Lib - History - Genesis Hash.
 *
 * Fixed sixty-four-zero anchor linked by the very first row in the history
 * table so every chain check starts from one known root.
 *
 * @since 1.0.0
 */
const genesisHash: Lib_History_GenesisHash = '0'.repeat(64);

/**
 * Lib - History - Append History.
 *
 * Appends one tamper-evident row to the append-only history table, linking its
 * SHA-256 digest to the previous row's hash. Call inside a transaction.
 *
 * @param {Lib_History_AppendHistory_Database} database - Database.
 * @param {Lib_History_AppendHistory_Entry}    entry    - Entry.
 *
 * @returns {Lib_History_AppendHistory_Returns}
 *
 * @since 1.0.0
 */
export function appendHistory(database: Lib_History_AppendHistory_Database, entry: Lib_History_AppendHistory_Entry): Lib_History_AppendHistory_Returns {
  const lastRow: Lib_History_AppendHistory_LastRow = database.get('SELECT row_hash FROM history ORDER BY id DESC LIMIT 1;', []);
  const previousHash: Lib_History_AppendHistory_PreviousHash = (lastRow !== undefined && typeof lastRow['row_hash'] === 'string') ? lastRow['row_hash'] : genesisHash;
  const rowHash: Lib_History_AppendHistory_RowHash = computeRowHash(previousHash, entry);

  database.run(
    [
      'INSERT INTO history (',
      'occurred_at, entity_type, entity_id, action, field_name, old_value, new_value,',
      'actor_type, actor_id, actor_label, origin, reason_code, reason_note,',
      'correlation_id, summary, metadata_json, prev_hash, row_hash',
      ') VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
    ].join(' '),
    [
      entry['occurredAt'],
      entry['entityType'],
      entry['entityId'] ?? null,
      entry['action'],
      entry['fieldName'] ?? null,
      entry['oldValue'] ?? null,
      entry['newValue'] ?? null,
      entry['actorType'],
      entry['actorId'] ?? null,
      entry['actorLabel'],
      entry['origin'] ?? null,
      entry['reasonCode'] ?? null,
      entry['reasonNote'] ?? null,
      entry['correlationId'] ?? null,
      entry['summary'],
      entry['metadataJson'] ?? null,
      previousHash,
      rowHash,
    ],
  );

  return rowHash;
}

/**
 * Lib - History - Verify History Chain.
 *
 * Walks every row in history in primary-key order and confirms each prev_hash
 * and row_hash matches the canonical SHA-256 chain from the genesis anchor.
 *
 * @param {Lib_History_VerifyHistoryChain_Database} database - Database.
 *
 * @returns {Lib_History_VerifyHistoryChain_Returns}
 *
 * @since 1.0.0
 */
export function verifyHistoryChain(database: Lib_History_VerifyHistoryChain_Database): Lib_History_VerifyHistoryChain_Returns {
  const rows: Lib_History_VerifyHistoryChain_Rows = database.all(
    [
      'SELECT id, occurred_at, entity_type, entity_id, action, field_name,',
      'old_value, new_value, actor_type, actor_id, actor_label, origin,',
      'reason_code, reason_note, correlation_id, summary, metadata_json,',
      'prev_hash, row_hash',
      'FROM history ORDER BY id ASC;',
    ].join(' '),
    [],
  );
  let expectedPreviousHash: Lib_History_VerifyHistoryChain_ExpectedPreviousHash = genesisHash;

  for (const row of rows) {
    const id: Lib_History_VerifyHistoryChain_Id = Number(row['id']);
    const storedPreviousHash: Lib_History_VerifyHistoryChain_StoredPreviousHash = String(row['prev_hash']);
    const storedRowHash: Lib_History_VerifyHistoryChain_StoredRowHash = String(row['row_hash']);

    if (storedPreviousHash !== expectedPreviousHash) {
      return {
        brokenId: id,
        checkedCount: rows.length,
        reason: `Row ${String(id)} does not link to the previous history hash.`,
        valid: false,
      };
    }

    let actorType: Lib_History_VerifyHistoryChain_ActorType = 'system';

    if (row['actor_type'] === 'user') {
      actorType = 'user';
    } else if (row['actor_type'] === 'person') {
      actorType = 'person';
    }
    const actorId: Lib_History_VerifyHistoryChain_ActorId = (typeof row['actor_id'] === 'number') ? row['actor_id'] : undefined;
    const computedHash: Lib_History_VerifyHistoryChain_ComputedHash = computeRowHash(storedPreviousHash, {
      action: String(row['action']),
      actorId,
      actorLabel: String(row['actor_label']),
      actorType,
      correlationId: readOptionalText(row['correlation_id']),
      entityId: readOptionalText(row['entity_id']),
      entityType: String(row['entity_type']),
      fieldName: readOptionalText(row['field_name']),
      metadataJson: readOptionalText(row['metadata_json']),
      newValue: readOptionalText(row['new_value']),
      occurredAt: String(row['occurred_at']),
      oldValue: readOptionalText(row['old_value']),
      origin: readOptionalText(row['origin']),
      reasonCode: readOptionalText(row['reason_code']),
      reasonNote: readOptionalText(row['reason_note']),
      summary: String(row['summary']),
    });

    if (computedHash !== storedRowHash) {
      return {
        brokenId: id,
        checkedCount: rows.length,
        reason: `Row ${String(id)} hash does not match its stored contents.`,
        valid: false,
      };
    }

    expectedPreviousHash = storedRowHash;
  }

  return {
    checkedCount: rows.length,
    valid: true,
  };
}

/**
 * Lib - History - Compute Row Hash.
 *
 * Serializes every auditable column in fixed order alongside the previous
 * digest and returns its lowercase hexadecimal SHA-256 hash.
 *
 * @param {Lib_History_ComputeRowHash_PreviousHash} previousHash - Previous hash.
 * @param {Lib_History_ComputeRowHash_Entry}        entry        - Entry.
 *
 * @returns {Lib_History_ComputeRowHash_Returns}
 *
 * @since 1.0.0
 */
function computeRowHash(previousHash: Lib_History_ComputeRowHash_PreviousHash, entry: Lib_History_ComputeRowHash_Entry): Lib_History_ComputeRowHash_Returns {
  const payload: Lib_History_ComputeRowHash_Payload = JSON.stringify([
    previousHash,
    entry['occurredAt'],
    entry['entityType'],
    entry['entityId'] ?? null,
    entry['action'],
    entry['fieldName'] ?? null,
    entry['oldValue'] ?? null,
    entry['newValue'] ?? null,
    entry['actorType'],
    entry['actorId'] ?? null,
    entry['actorLabel'],
    entry['origin'] ?? null,
    entry['reasonCode'] ?? null,
    entry['reasonNote'] ?? null,
    entry['correlationId'] ?? null,
    entry['summary'],
    entry['metadataJson'] ?? null,
  ]);

  return createHash('sha256').update(payload, 'utf8').digest('hex');
}

/**
 * Lib - History - Read Optional Text.
 *
 * Converts a SQLite text or null column back into a string or undefined so
 * hash verification reconstructs the exact original entry shape.
 *
 * @param {Lib_History_ReadOptionalText_Value} value - Value.
 *
 * @returns {Lib_History_ReadOptionalText_Returns}
 *
 * @since 1.0.0
 */
function readOptionalText(value: Lib_History_ReadOptionalText_Value): Lib_History_ReadOptionalText_Returns {
  return (typeof value === 'string') ? value : undefined;
}
