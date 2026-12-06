# Security Notes

- **No custody.** The system never holds member assets, keys, or seed phrases. It verifies a signature and a ledger holding — nothing more.
- **Single-use challenges.** A challenge can be used once; replay fails.
- **Current-state checks.** NFT holding is verified against current XRPL ledger state at access time, so transfer, burn, or expiry ends access.
- **Scoped access.** Each door defines its scope; a qualifying NFT for one scope does not open another.
- **No member lists shared.** Verification is per-wallet, at the moment of access. No private member list is collected or shared.
- **Voting power is untouched.** This layer proves membership for access. It does not vote, delegate, or change governance weight in any way.
- **Agents get the same door as humans.** No agent receives more access than the member it acts for, and agent actions that sign, vote, post, or transact always require human approval.
- **Public repo hygiene.** Secret scan before anything is cloned in. Keys, seeds, and credentials never enter this repository.
