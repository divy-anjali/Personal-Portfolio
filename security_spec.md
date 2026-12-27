# Security Specification — Anonymous Wall of Notes

## 1. Data Invariants
1. **Strict public anonymous schema**: Documents in `/notes/{noteId}` contain ONLY `text`, `color`, `tilt`, and `createdAt`. No names, emails, IP addresses, user IDs, or extra shadow fields are ever stored.
2. **Bounded text**: `text` must be a `string` with length between `2` and `200` characters inclusive.
3. **Color allowlist**: `color` must be a `string` strictly inside `['blue', 'yellow', 'pink', 'lavender', 'green']`.
4. **Tilt bounds**: `tilt` must be a numeric value (`int` or `float`) strictly within `[-4, 4]`.
5. **Server-enforced timestamp**: `createdAt` must be a `timestamp` strictly equal to `request.time`. Client-supplied timestamps are rejected.
6. **Immutable append-only wall**: Nobody can `update` or `delete` documents in `/notes/{noteId}` from the client SDK.
7. **ID poisoning guard**: Single-document `get` and `create` operations require `noteId` to match `^[a-zA-Z0-9_\-]+$` and be at most `128` characters.
8. **Bounded list queries**: Public reads on `/notes` are capped via `request.query.limit <= 40` to prevent unbounded collection dumps.
9. **Default deny**: Any path outside `/notes/{noteId}` is unconditionally denied for all reads and writes.

## 2. The "Dirty Dozen" Rejected Payloads
1. **Shadow / ghost field**: `{ text: "Nice work!", color: "blue", tilt: 1, createdAt: serverTimestamp(), isAdmin: true }` → rejected by `hasOnly(...)`.
2. **Hidden PII field (email)**: `{ text: "Hi!", color: "green", tilt: 0, createdAt: serverTimestamp(), email: "a@b.com" }` → rejected by `hasOnly(...)`.
3. **Hidden user ID**: `{ text: "Hi!", color: "pink", tilt: -1, createdAt: serverTimestamp(), userId: "abc" }` → rejected by `hasOnly(...)`.
4. **Text too short (< 2 chars)**: `{ text: "a", color: "yellow", tilt: 0, createdAt: serverTimestamp() }` → rejected by `text.size() >= 2`.
5. **Text too long (> 200 chars)**: `{ text: "x".repeat(201), color: "blue", tilt: 0, createdAt: serverTimestamp() }` → rejected by `text.size() <= 200`.
6. **Invalid text type**: `{ text: 12345, color: "blue", tilt: 0, createdAt: serverTimestamp() }` → rejected by `text is string`.
7. **Disallowed color**: `{ text: "Hello", color: "red", tilt: 0, createdAt: serverTimestamp() }` → rejected by `color in [...]`.
8. **Tilt below lower bound**: `{ text: "Hello", color: "lavender", tilt: -4.1, createdAt: serverTimestamp() }` → rejected by `tilt >= -4`.
9. **Tilt above upper bound**: `{ text: "Hello", color: "lavender", tilt: 5, createdAt: serverTimestamp() }` → rejected by `tilt <= 4`.
10. **Invalid tilt type**: `{ text: "Hello", color: "green", tilt: "2", createdAt: serverTimestamp() }` → rejected by `tilt is int || tilt is float`.
11. **Forged client timestamp**: `{ text: "Hello", color: "blue", tilt: 0, createdAt: new Date("2020-01-01") }` → rejected by `createdAt == request.time`.
12. **Missing required field (`color`)**: `{ text: "Hello", tilt: 0, createdAt: serverTimestamp() }` → rejected by `hasAll(...)`.

## 3. Additional Forbidden Operations
- `updateDoc` on any `/notes/{noteId}` → `PERMISSION_DENIED`.
- `deleteDoc` on any `/notes/{noteId}` → `PERMISSION_DENIED`.
- `create` with oversized or malformed `noteId` (`"bad/id"`, `"a".repeat(200)`) → `PERMISSION_DENIED`.
- `list` without `limit <= 40` → `PERMISSION_DENIED`.
- Read/write on any unknown collection (e.g., `/users/1`, `/admin/config`) → `PERMISSION_DENIED`.
