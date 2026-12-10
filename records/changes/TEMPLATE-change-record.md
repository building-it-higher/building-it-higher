# Change record template

Copy this file to `records/changes/<YYYY-MM-DD>-<short-slug>/change-record.md` and fill in every section. A section that does not apply says `None` — it is never left blank.

```markdown
# Change record — <short title>

- **Date:** YYYY-MM-DD
- **Change ID:** <YYYY-MM-DD>-<short-slug>
- **PR:** #<number>
- **Issue:** #<number> (or `—`)
- **Decision log:** <path or entry, or `—`>
- **Changelog entry:** <CHANGELOG.md section, or `—`>
- **Author:** <seat / name>
- **Reviewer:** <human owner who merged>

## Added
- <path> — <one line: what it is>
- (or `None`)

## Removed
- <path> — <one line: what it was, and where it went: deleted / moved to <path> / replaced by <path>>
- (or `None`)

## Renamed / moved
- <old path> → <new path> — <one line: why>
- (or `None`)

## Why
One paragraph. What problem this change solves, and why this way. Cite the decision, issue, or ask that caused it (file + line, or message ID).

## What it replaces
- <previous file / behaviour / decision it supersedes, or `None`>

## Rollback
How to undo this change, step by step. If it cannot be undone cleanly, say so and say what the fallback is.

## What is NOT checked
What you could not verify about this change. Say it plainly.

## Links
- PR, issue, decision log, changelog entry, related change records.
```
