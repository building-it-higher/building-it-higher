# Preserve a proposal’s first source observation

Codex prepared this change for human review. [Issue 21](https://github.com/building-it-higher/building-it-higher/issues/21) · [Changelog](../../../CHANGELOG.md)

## Added

This change record.

## Modified

- `command-center/operator/console.mjs` offers both evidence types on the first observation. Public source selection requires a URL. Creating and updating use distinct actions.
- `command-center/lib/editorial.mjs` rejects duplicate IDs on creation inside the normal editorial write operation.
- `command-center/test/workflow.test.mjs` covers the first source, unpublished state, duplicate rejection and explicit updates.
- `command-center/README.md` and `CHANGELOG.md` describe the corrected workflow.

## Why

An editor with a public source previously had to record a fixture first. The new-proposal form also appended observations to an existing proposal when its ID was reused. Fixture remains the default, and the editor can select an existing proposal to record a later observation.

## Verification

Run `npm test` in `command-center`. In an isolated local instance create a proposal from a public source, review and publish its first Brief, then open the member Source tab. Compare the published source URL and hash with the first observation. Try creating another proposal with the same ID and confirm the saved history remains intact. Choose the existing proposal and record a later observation.

## Removed, renamed and rollback

No files were removed or renamed. Revert the change to restore the previous form. Human review and hosted checks remain open.
