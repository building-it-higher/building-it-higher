# XAOcommons · MVP 0.1 pilot

Use Node.js 22.16 or later. The member application, local editorial console and tests have no npm dependencies. From this directory run:

```sh
npm test
npm run build
npm start
```

Open [the member desk](http://127.0.0.1:4173) or [the local editorial console](http://127.0.0.1:4174). Stop both listeners with Ctrl+C. The console accepts same-origin JSON requests on loopback. Its role selector simulates the editor, reviewer and publisher. It is intended for one operator on a trusted computer. A shared editorial deployment requires independently authenticated staff, a recovery policy and a separate authorization review.

## Read a proposal

Today features a historical, source-based Brief from the DAO’s public decision card. The card and announcement establish a reported outcome. The initial editorial roles and publication times are fixtures. The full motion, tally and transfer were not independently verified. Four clearly labelled examples exercise the other stages and routes.

Proposals filters by source type or review status. Open a Brief and switch between Summary, Detail and Source. The source view shows its observation time, source hash and publication trail. A new source observation marks the older Brief stale. Each follow-through item has an owner and a due date or an explicit unscheduled status.

Today can filter by stage. Trending prioritizes source changes and open decisions, Latest sorts by observation date, and Top ranks the share of completed follow-through tasks. The operator tracker shows local catalog reads in bands of ten and the results of the built-in Passport examples. The read counter resets on restart and records no reader identifiers. Static and Worker builds have no usage counter.

The handoff has three states. A verified exact route can open the official proposal. The list fallback supplies a title and reference. An unavailable or closed decision has no voting action. Example destinations simulate a click locally. Navigating away removes the receipt. No per-member analytics are collected.

## Rehearse publication

1. In the local console, select Editor and open the source desk. Choose **New proposal** and a unique ID to record a first observation, or choose an existing proposal to append to its history. Select **Public source** and supply its URL when the observation comes from a verified public source. **Fixture** is the default for examples.
2. Save the summary, trade-offs, unknowns and follow-through tasks as a draft.
3. Switch to Reviewer in the fixture selector. Approve the specific revision in the review queue. Saving that same draft again preserves its approval. A change to its content or source requires another review, including when an editor changes the text and later changes it back.
4. Switch to Publisher. Publish that same revision. Refresh the member desk to see the result.
5. Add the revision to the outbox. Repeated enqueue requests use the same job. Release changes its local status. A stale or superseded revision stays held. The console sends no messages.

Public source observations are explicitly public. Keep private notes outside the source fields. The public projection omits unpublished proposals, drafts, operator queues and audit entries. The seed source uses a DAO announcement permalink. Exact official destinations require a separate route check.

## Passport and display

Choose More → Explore Passport fixtures. The eight scenarios exercise precedence only. They grant no access. Public reading does not request a wallet. Display preferences persist on the current browser origin. The public and local operator settings are independent.

## Export, restore and distribute

Download the public archive from the console's portability tab. On a second local instance use a **new** data directory and two free ports. A PowerShell example follows.

```powershell
$env:XAO_DATA = Join-Path $env:TEMP ('xaocommons-restore-' + [guid]::NewGuid())
$env:XAO_PUBLIC_PORT = '4183'
$env:XAO_OPERATOR_PORT = '4184'
node start.mjs --empty
```

Choose the file in the console’s Portability tab to inspect it. A read-only check validates the schema, references, public fields, revision hashes and envelope checksum. The preview shows counts of proposals, observations, published revisions and rules, plus the catalog SHA-256. On an empty instance, choose **Restore this backup** to apply it. The server revalidates the archive and the destination under its write lock. The archive has no signature. Keep a trusted backup copy separately. Device settings, drafts and queues remain local.

### Local file recovery

Browser uploads support up to 4 MiB and 2,000 proposals. For a larger export, use the local file command in this directory. It reads the backup into memory and checks the same public schema, revision hashes and source references. With only the filename it prints the verified catalog checksum. Adding a new directory path writes the recovered data and reads its checksum back from disk. Use a trusted copy of the exported file and an existing parent directory.

```powershell
node recover.mjs public-briefs.json
$recovered = Join-Path $env:TEMP ('xaocommons-recovered-' + [guid]::NewGuid())
node recover.mjs public-briefs.json $recovered
if ($LASTEXITCODE -eq 0) {
  $env:XAO_DATA = $recovered
  $env:XAO_PUBLIC_PORT = '4183'
  $env:XAO_OPERATOR_PORT = '4184'
  node start.mjs
}
```

The normal build writes public assets to `dist/`. Set `XAO_EXPORT_FILE` to an exported archive to build your reviewed catalog, including archives above the browser upload limits. A static server must serve module files as JavaScript. Apply the security headers in `lib/http.mjs` at the static host. The optional `worker.mjs` adapter serves the same output through an assets binding named ASSETS. A host owner controls deployment and TLS.

Local working data lives under `.local/` unless XAO_DATA is set. File replacement is atomic and an exclusive writer lock serializes updates. If a process dies during a write, stop every writer and preserve the directory before inspecting a remaining state.json.lock. Restore a verified export to a fresh directory if the state is uncertain. File locks and JSON storage suit the single-machine pilot.

## Scope and release

Public and operator interfaces run on separate origins. Production Passport issuance and verification, wallet integration, member accounts, notifications and messenger delivery require separate contracts and approvals. A human owner reviews each package before merge. The security checklist, accessibility review with assistive technology and named operational custodians remain release requirements. See [the design notes](design/source.md) and [the changelog](../CHANGELOG.md).
