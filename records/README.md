# records/

Change tracking for this repo. Every add and every remove has a record — no silent changes.

## Layout

```
records/
├── README.md                  # this file
└── changes/
    ├── TEMPLATE-change-record.md
    └── <YYYY-MM-DD>-<short-slug>/
        └── change-record.md   # one file per change
```

## Rules

1. Every PR that adds, removes, renames, or replaces a file MUST include a change record in `records/changes/`, and the PR description MUST link it.
2. Removals are never silent: a removed file is listed with where it went (deleted / moved to / replaced by) and why.
3. One writer per record. Corrections go in a new change record that supersedes it — never a silent edit.
4. The changelog entry for a PR references its change record (`see records/changes/<id>/`).
5. Never record a secret in a change record. If a change removes a leaked credential, the record says "removed a leaked credential, rotated, owner notified" — never the secret itself.
