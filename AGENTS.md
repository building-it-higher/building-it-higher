# AGENTS.md — instructions for agents working in this repo

Read this file before you write or change anything in this repo.

## Writing rule: STE-100 style (ASD-STE100, structural rules)

Agents read this repo without a human nearby to resolve ambiguity. Write all
instructions, docs, and status text in Simplified Technical English style:

- Use the active voice. Name the actor in every instruction.
- Write one instruction per sentence.
- Keep instruction sentences at 20 words or fewer. Keep description sentences at 25 words or fewer.
- Do not use phrasal verbs. Write "remove," not "take off." Write "start," not "spin up."
- Do not use semicolons. Write two sentences instead.
- Do not stack more than three nouns in one noun phrase.
- Do not drop words to save space. Keep the subject, the verb, and the article.
- Keep the modality of the source. Do not turn "may" into a fact.
- Write one topic per paragraph. Use a list for three or more steps or conditions.
- Use one word for one meaning. Use the plainest word that is correct, and use it the same way every time.

This repo applies the structural rules of ASD-STE100. This repo does not claim
full dictionary compliance with the standard. The standard is available from
ASD at https://www.asd-ste100.org/STE_downloads.html

## Repo rules

- `main` is protected. Make changes on a branch and open a pull request.
- Do not put secrets, keys, or member personal data in this repo. Not in code. Not in docs. Not in issues.
- Do not claim a feature is live unless a test in `docs/test-matrix.md` proves it.
- A file in this repo is not an approval. A named human owner gives approvals, and the decision record lives on the team Board.

## Project facts (short form)

- Project: Building it Higher — an XAO DAO member toolkit.
- Stage one: an NFT passport check. A member signs once in Xaman. The verifier checks the signature and the live ledger. The verifier issues a short-lived slip. The slip has no wallet address and no NFT ID.
- Official voting stays in the official XAO DAO app. This project does not vote, does not submit, and does not sign for a member.
