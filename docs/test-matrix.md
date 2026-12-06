# Test Matrix — Access Layer

| # | Case | Expected |
|---|------|----------|
| 1 | Wallet holding a qualifying membership NFT signs a fresh challenge | Pass |
| 2 | Wallet holding no qualifying NFT | Fail |
| 3 | Replayed (already-used) challenge | Fail — single-use, no replay |
| 4 | NFT transferred away or burned before verification | Fail — holding is checked against current ledger state |
| 5 | NFT from the wrong issuer / collection | Fail |
| 6 | Scope mismatch (NFT qualifies, but not for this door's scope) | Fail |
| 7 | Expired challenge | Fail |
| 8 | Invalid signature | Fail |

Every run is logged with its deny reason. The completed matrix is part of the Phase 2 evidence pack.
