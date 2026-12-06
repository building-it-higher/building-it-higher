# Phase 1 Plan — Build the System

Phase 1 is building the system that will be proposed. The DAO proposal is Phase 2 and stays parked until there is a working system to point at.

## Build order

1. **Spec freeze for the access layer** — qualifying NFT definition (issuer/collection, confirmed with the XAO core team), scope naming, challenge lifetime, single-use enforcement, deny reasons.
2. **A test door, not a real door** — one controlled test resource behind the verifier, fully owned by the team.
3. **Test matrix** — see `test-matrix.md`. Every case logged with its result / deny reason; the log becomes evidence.
4. **Interface contract for the command center** — paper first (see `interface-contract.md`), so Zee's v1 and Mike's verifier meet at a defined shape instead of a redesign.
5. **End-to-end pilot (Phase 1 finish line)** — a small cohort (the three founders plus member testers Jenna picks) walks the full loop: nudge/task → open the test door by signing → pass/fail recorded → feedback collected.
6. **Evidence pack for Phase 2** — test results, security notes, member feedback, go/no-go recommendation. This is what un-parks the proposal.

## Who builds what

- **Mike** — passport/access layer (independent of Zee's timeline).
- **Zee** — command center v1 for Casino Society, then the XAO port. Mike's side does not block on it; the interface contract is the meeting point.
- **Jenna** — community voice, member testers, DAO pulse, Phase 2 co-submitter.

## Dependencies on the XAO core team

Two things only they can give: (1) confirmation of the membership NFT issuer/collection details, (2) any read path for proposals (the proposals app is wallet-gated with no public API). Asked for, not assumed.
