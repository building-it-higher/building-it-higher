# Validate proposal calendar dates

Codex prepared this fix for human review. [Issue 19](https://github.com/building-it-higher/building-it-higher/issues/19) · [Changelog](../../../CHANGELOG.md)

## Added

This change record.

## Modified

- `command-center/lib/catalog.mjs` validates the calendar day used in observed and published timestamps and task due dates.
- `command-center/test/workflow.test.mjs` exercises impossible dates, leap years, unscheduled tasks and archive validation.
- `CHANGELOG.md` records the change.

## Removed or renamed

None.

## Why and what it replaces

The previous timestamp parser accepted February 30 and the task validator checked only the date's shape. A UTC calendar round trip now catches overflows. Existing valid archives keep their checksums. An older backup containing an impossible date will fail validation. Preserve the original as evidence and check the date against its source before any correction.

## Verification

Run `npm test` in `command-center`. The tests require that an invalid observation leaves state unchanged, that genuine leap dates pass, and that an impossible publication date fails backup inspection and restore even with matching hashes.

## Rollback

Revert the change. It adds no stored fields and performs no data migration. Human release review and hosted checks remain open.
