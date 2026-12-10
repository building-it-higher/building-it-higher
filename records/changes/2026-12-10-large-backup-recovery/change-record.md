# Recover a large public backup from a local file

Codex prepared this change for human review. [Issue 25](https://github.com/building-it-higher/building-it-higher/issues/25) · [Changelog](../../../CHANGELOG.md)

## Added

- `command-center/recover.mjs` checks a public backup or recovers it into a new data directory and verifies the saved catalog.
- `command-center/test/file-recovery.test.mjs` exercises recovery above both browser limits, readback from another instance, existing-directory refusal and a damaged revision.
- This change record.

## Modified

- `command-center/lib/portable.mjs` shares public archive validation with the file reader. Browser imports keep their proposal limit. Revision validation uses the source hashes already checked for each proposal.
- `command-center/build.mjs` uses the same validated file reader for a supplied public archive.
- `command-center/operator/console.mjs`, `command-center/README.md` and `CHANGELOG.md` document how to recover a larger file.

## Why

A normal public export could exceed the browser’s upload or proposal limit. The local file command offers inspection before recovery. It validates hashes and public fields, requires a new destination, and reads back the saved checksum. The archive still has to fit in local memory.

## Verification

Run `npm test` in `command-center`. For the operator workflow, export the public backup, run `node recover.mjs public-briefs.json`, then supply a new directory as the second argument. Start another instance using that directory as `XAO_DATA`, open a recovered Brief, and compare the new export’s checksum with the original. A second recovery into the same directory must fail.

## Removed, renamed and rollback

No files were removed or renamed. Revert this change to return to the previous recovery tools. The saved data and public archive formats are unchanged. Hosted recovery and human review remain open.
