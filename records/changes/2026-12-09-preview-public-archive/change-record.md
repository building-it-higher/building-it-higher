# Preview a public archive

Codex prepared this implementation for human review. [Issue 17](https://github.com/building-it-higher/building-it-higher/issues/17) · [Decision](../../../docs/decisions.md) · [Changelog](../../../CHANGELOG.md)

## Added

This change record.

## Modified

- `command-center/lib/portable.mjs` shares catalog validation between preview and restore.
- `command-center/lib/server.mjs` exposes a read-only inspection operation on the local editorial origin.
- `command-center/operator/console.mjs` displays validated counts and the checksum, then offers restoration on an empty instance.
- `command-center/test/workflow.test.mjs` exercises counts, read-only behavior, isolation and invalid backups.
- `command-center/README.md`, `docs/decisions.md` and `CHANGELOG.md` document the workflow.

## Removed or renamed

None.

## Why and what it replaces

Previously an operator could inspect a backup only by reading its JSON or restoring it into another instance. The preview checks the file in either destination and gives the operator a separate restore action. Existing restore clients keep their original endpoint and payload.

## Verification

Run `npm test` from `command-center`. In Portability select an exported file, select a damaged file, then reselect the valid one. Compare the public export before and after inspection. Apply the valid backup on an empty instance and compare the recovered export. Hosted recovery, human assistive-technology acceptance and production staff identity remain open.

## Rollback

Revert this change. The saved catalog format and exported archive format are unchanged.
