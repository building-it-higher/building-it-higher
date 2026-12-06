# Building it Higher

**One membership. Many doors.**

A community collaboration building a member toolkit for XAO DAO:

- **Jenna** (@JennaXCrypto) — originator of the idea: XAO DAO membership NFTs used like passports to explore other ecosystems. Community / DAO champion.
- **Zee** (@zbits33, founder of @CasinoSociety_) — building the member **command center**: tasks, text-to-phone voting nudges, proposal write-ups. Building for Casino Society first, porting to XAO once v1 is solid.
- **Mike / Terramike** (@NFTerramike) — building the **passport / access layer**: a site or app issues a one-time challenge, the member's wallet signs it, and the verifier checks the signature *and* — against current XRPL ledger state — that the same wallet holds a qualifying membership NFT. No custody, no seed phrases, no member lists shared.

First early collab candidate: **Shadow DAOs** — the NFT can already be used to create shielded private DAOs/communities there (Jenna, 2026-12-05).

## Phases

- **Phase 1 (current): build the system that will be proposed.** Build/test language only — nothing here is launched, and readiness is never overclaimed: the access layer is in testing, the command center is v1-in-progress.
- **Phase 2 (later): a DAO proposal**, co-submitted by Jenna and Mike, with the working system as the evidence. No proposal exists yet.

## Layout

- `docs/` — Phase 1 plan, interface contract, test matrix, security notes
- `passport-access/` — Mike's access layer (placeholder until the tested system is cloned in, after a secret scan)
- `command-center/` — Zee's command center port (placeholder until v1)
- `community/` — Jenna's community / pilot space

## House rules

- **Public repo = public code.** Nothing goes in without a secret scan first. No keys, seeds, or credentials — ever.
- **Non-custodial throughout.** No custody of member assets, no seed phrases, no change to voting power, no sharing of a private member list.
- **The official XAO app remains the source of truth** for proposals and votes. This toolkit complements it — read, remind, and open doors — it does not duplicate or replace it.
- **Agents read, summarize, draft, and remind. Humans sign and vote.** Voting, signing, and posting in anyone's name always stay human-approved.
- Contributions land by pull request; `main` is protected and changes are reviewed.

## Ownership

This project is meant to be shared, not single-owned. It lives in the `building-it-higher` GitHub Organization — created 2026-12-05, with Mike as founding owner and Jenna and Zee being added as owners with equal control the moment their GitHub usernames land. Volunteers are folded in as contributors as they help.

*XAO DAO is a Wyoming DAO LLC doing on-chain governance for XRPL. Membership is via NFT. This is a community project by members, not an official XAO DAO product.*
