# Passport / Access Layer — Mike (Terramike)

Placeholder. Mike's access system is in testing; the XAO-configured version will be cloned in here only after a secret scan, per the repo house rules.

The flow: a site/app issues a one-time challenge → the member's wallet signs it → the verifier checks the signature and, against current XRPL ledger state, that the same wallet holds a qualifying membership NFT (approved issuer/collection, right scope). Single-use challenge = no replay. Transfer / burn / expiry / scope mismatch = access fails.

See `../docs/` for the Phase 1 plan, interface contract, test matrix, and security notes.
