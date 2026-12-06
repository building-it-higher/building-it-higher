# Interface Contract — Access Layer ↔ Command Center (draft, paper only)

Open question (sent to Zee/Ace 2026-12-05): how does the Mermaid architecture expect to call an identity check, and what does the command center need back?

## What the access layer offers

- A one-time challenge issued to a member's wallet.
- The member signs with their own wallet (e.g. Xaman). No custody, no seed phrases, ever.
- The verifier checks: (1) the signature, (2) against current XRPL ledger state, that the same wallet holds a qualifying membership NFT (approved issuer/collection, right scope).
- Result: pass, or fail with a stable deny reason (see `test-matrix.md`).

## Candidate shapes (to be settled with Zee)

- **Link / redirect flow** — command center links out to the verifier, verifier returns the member with a result.
- **API call** — command center calls the verifier directly and receives the result.

## Candidate result payload

- `pass / fail`
- `scope` checked
- `expiry` of the challenge/result
- deny `reason` on failure

Nothing here is final until Zee confirms the shape Mermaid expects.
