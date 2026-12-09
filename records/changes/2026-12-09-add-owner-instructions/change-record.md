# Add owner instructions and change tracking

- Date: 2026-12-09
- Change ID: 2026-12-09-add-owner-instructions
- Author: Codex
- Review: Human owner review pending.
- Issue: #1. See the linked pull request for review and CI evidence.

## Added

- docs/owner-instructions.md and docs/decisions.md describe the owner workflow and the adoption decision.
- records/README.md and records/changes/TEMPLATE-change-record.md define the record layout.
- .github/pull_request_template.md asks the author to link the record, changelog and checks.
- CHANGELOG.md records this documentation change. This file records the first use of the template.

## Modified

CONTRIBUTING.md retains the existing house rules and adds the adopted public contributor workflow.

## Removed

None.

## Renamed or moved

None.

## Why

The owner adopted repository instructions on December 8. The first documentation change makes those rules available to contributors and gives reviewers one record per change.

## What it replaces

The public files give contributors a common reference for repository work.

## Rollback

Revert this documentation change through an owner-reviewed pull request. The previous contributor instructions remain in the parent revision.

## What is still open

The owner must review the public wording and verify repository settings and CI.

## Links

[Decision](../../../docs/decisions.md) · [Changelog](../../../CHANGELOG.md)
The same package adds tools/scan.mjs, .githooks/pre-commit and .github/workflows/review.yml for local and CI checks.
