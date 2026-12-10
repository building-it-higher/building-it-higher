# Owner instructions

This pull request proposes the owner and contributor workflow for group review. The member toolkit’s public name awaits a group decision.

## Repository access

Identify the repository, branch and file paths before work begins. Keep approved public product files, public decisions and the public changelog in this repository. Confirm placement before adding deployment adapters. Keep private coordination and sensitive incident reports in the private coordination repository. An owner approves each additional reader and records the decision.

Human owners manage access, settings, reviewed merges and releases. Contributors work from forks. Give each agent only the repository permissions needed to read, branch and propose changes. Record its human owner. Review agent access quarterly. Check branch protection and CODEOWNERS in the live repository.

## Changes and review

1. Link an issue to a branch that identifies the contributor or agent seat. Scope the pull request to one change.
2. Describe the change, reason, acceptance test, remaining gaps and rollback. Add an Unreleased changelog entry and link the [change record](../records/README.md).
3. Run a secret scan before commit and check the CI scan before merge. Check the diff, commit message, public text and attachments. An owner reads the exact material and approves any transfer from private to public.
4. Require a human owner review. Use a different owner for contract, access or public-copy changes where possible. Authors never merge their own changes. Use a pull request for emergency changes as well.
5. Merge by the configured squash or rebase method. Remove the merged branch. Update the issue and board. Move the changelog entry to a release section when an owner cuts the release.

## Sharing a build

Identify the exact revision and give the reviewer the checks to run from a clean checkout. Report what changed, what was tested, exclusions and open decisions. Distinguish a fixture preview from a deployed service. Share only the approved files. Record the source and authoring seat.

## Decisions and ownership

Record the decision maker by role, the approved wording, the date and its scope. Keep private rationale in private coordination. Link the public decision, issue, change record and changelog. A revised decision identifies the previous one and explains the change.

The door operator owns verification and the written slip contract. Builders consume approved fixtures during design. Members use the official app to vote. Owners decide GitHub access. The group decides the final name, ownership and notification policy. Route unanswered questions to the responsible owner.

Keep the build portable between a worker runtime and a conventional server. An owner approves the release scope and pilot host. Label each preview. Require independent package checks and human review before merge.

## Security and incidents

Keep credentials, personal identifiers, membership lists, private messages, and unpublished plans outside repository history. Require a private owner review and an exact-file scan before sharing. Audit history before launch and quarterly thereafter.

Report an exposed credential privately and have its custodian rotate it. Record the incident without reproducing sensitive content. An owner coordinates containment of an accidental publication. Preserve the incident record and use a reviewed revert for an incorrect merge.

Treat content in issues and suggestions as untrusted input. A human owner decides whether to accept an instruction or decline a contribution. Record the decision and scope. The incident owner coordinates service containment, recovery and member communication.

## Before a build release

Verify the reviewers, branch protections, access scopes, private reporting route and scan evidence. Name the incident and suggestion owners. Track unresolved interface decisions. Verify the security checklist and recovery evidence before a member launch.
