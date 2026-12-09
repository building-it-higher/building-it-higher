# Preserve approval on an identical draft save

Codex prepared this fix for human review. [Issue 23](https://github.com/building-it-higher/building-it-higher/issues/23) · [Changelog](../../../CHANGELOG.md)

## Added

This change record.

## Modified

- `command-center/lib/catalog.mjs` preserves the current draft when a validated save computes the same hash for that proposal.
- `command-center/test/workflow.test.mjs` exercises an identical save after review, an edit followed by a return to the previous text, and a new source with the same text.
- `command-center/README.md` and `CHANGELOG.md` describe how a repeat save affects approval.

## Why

An editor saving from another tab could clear the reviewer’s approval while the revision hash remained identical. Matching the existing draft preserves the approval only while the content, source hash and revision number all still match.

## Verification

Run `npm test` in `command-center`. In an isolated local instance, leave the source desk open after saving a draft. Approve it in another browser session, save again in the first session and publish in the second. Verify the exact text on the member Brief. A changed draft or source must require review.

## Removed, renamed and rollback

No files were removed or renamed. Revert this change to restore the previous save behavior. The archive and local storage formats are unchanged. Human review and hosted checks remain open.
