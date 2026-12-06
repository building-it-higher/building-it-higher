# Building it Higher — Terramike's Answers

*From Mike (Terramike, @NFTerramike) — in response to Ace / Zee's scope questions, 2026-12-05*
*Context: Jenna's idea — XAO DAO membership NFTs as passports. Jenna = community / DAO champion, Zee = member command center, Mike = passport / access layer. Phase 1 is building the system; the DAO proposal is Phase 2.*

---

## Vision & Passport Concept

**1. What does "membership NFT as a passport" look like in practice?**
A member opens a partner space, gets a one-time challenge, signs it with their wallet, and the space verifies two things — the signature is real, and that same wallet *currently* holds a qualifying XAO DAO membership NFT, checked against live XRPL ledger state. In or out in seconds: no accounts, no passwords, no manual wallet-checking by anyone. Access levels come from *scope* — the same passport can open a read-only member area at one door, a beta tool at another, an event or community space at a third. Each door decides what membership unlocks there.

**2. Which projects / communities should be prioritized for the first collabs?**
Start with one controlled test resource *we* control — prove the door works before asking anyone else to trust it. After that, prioritize by relationship, not hype: communities Jenna and the DAO already have real ties to. Xahau and Evernode are natural XRPL-adjacent candidates, but neither should be named as a partner until they've actually said yes.

**3. Should the passport mainly unlock access, or also carry reputation / history / benefits?**
Access first, full stop. The passport proves *membership, right now* — nothing more. Reputation, activity history, and cross-ecosystem benefits are later questions, opt-in only if ever, and never voting history. A passport that scores people is a very different, much riskier product.

## Command Center Scope

**4. Beyond the official dashboard (proposals, voting, treasury, member directory), what makes a command center useful?**
The dashboard shows those things — but a member has to *go there* and already know a vote is open. What's missing is everything around that: "a vote is open, it closes in X, and *you* haven't voted yet." Firsthand example: it's currently not possible to even see proposals without connecting a wallet. Visibility and reminders are the gap.

**5. How important are task lists, SMS/text notifications, proposal write-up helpers, mobile-first flows?**
SMS/text for voting windows and deadlines — high; that's the voter no-show killer. Proposal write-ups in plain language — high. Mobile-first — high; members live on phones. Task lists — useful, but secondary to the reminder + summary core.

**6. What features have members asked for that the current app doesn't cover well?**
That's Jenna's pulse to report, not mine to invent. The one signal I have firsthand is the wallet-gated visibility problem in #4.

## Integration & Boundaries

**7. How tightly should this stay complementary to the official app?**
Read-only views + notifications + deep links *back* to the official app to actually vote. We surface and remind; the official app transacts.

**8. What stays in the official app vs. what can live in the community layer?**
Stays official: voting itself, treasury, membership issuance — anything that changes governance state. Community layer: reminders, summaries, tasks, and the passport door for partner spaces.

**9. Legal / compliance / operational constraints (Wyoming LLC structure)?**
Flagged, not answered by us — Wyoming DAO LLC / operating agreement questions go to the core team, and SMS needs proper opt-in consent from members before anyone texts them. We design as if both constraints are real until the core team says otherwise.

## Agents & Automation

**10. If members' own agents are hooked up, what level of autonomy is acceptable?**
Agents read, summarize, draft, and remind — on their own. That's the ceiling for v1.

**11. What should always stay human-approved?**
Voting (always, no exceptions), signing anything, posting publicly in a member's or the DAO's name, and any transaction.

**12. Concerns about agents in the governance process to design around from the start?**
No agent voting or vote-buying by automation. No undisclosed agent-generated persuasion in governance discussions — if an agent drafted it, say so. And no agent gets more governance access than the member themself has — the passport check is the same door for agents as for humans.

## Practical Next Steps

**13. What's the most valuable thing to ship first as a beta?**
One working test door + a small group of real members walking through it, *plus* the command center's reminder flow running alongside — even with a manually-fed proposal if there's no API yet. Small, real, reportable. That's also what makes the eventual DAO proposal evidence instead of a pitch.

**14. Who else should be in the conversation early?**
One technical contact from the XAO core team — we need two things only they can give: confirmation of the membership NFT issuer/collection details, and any read path for proposals. Plus a handful of member testers Jenna picks. Keep the circle small until the beta works.

**15. Group chat + async, or a call?**
Async in the group chat first — written answers like these — then a short call once we've seen each other's answers, to lock scope. Calls before written positions tend to produce vibes, not specs.

---

*One membership. Many doors.*
