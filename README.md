# FPL Intelligence

A free-first FPL research and evidence system, designed to support ChatGPT's analysis under the project's operating rules.

## Primary purpose

The assistant-facing workflow is the working intelligence layer: it performs blind player-pool discovery, gathers current evidence, evaluates minutes and roles, audits models, and translates findings into transfer and chip decisions. A hosted dashboard is optional, not a prerequisite.

## Zero-cost rule

- No payment details, paid trials, recurring subscriptions or billable infrastructure.
- No Render or Railway provisioning.
- No paid APIs or data providers.
- Existing Val Town services and historical data remain untouched.
- ChatGPT must not claim background collection or persistent storage is active unless it has actually been deployed and tested.

## Core documents

- [Assistant Intelligence workflow](./ASSISTANT_INTELLIGENCE.md) — mandatory end-to-end research sequence and output.
- [Operating rules](./OPERATING_RULES.md) — evidence grades, source hierarchy and data-quality rules.
- [FPL analysis rules](./FPL_ANALYSIS_RULES.md) — blind pool discovery, player evaluation, transfers and chip strategy.
- [Free-first architecture](./FREE_FIRST_ARCHITECTURE.md) — what works now and what is not operational.
- [Player research dossier](./PLAYER_RESEARCH_TEMPLATE.md) — reusable evidence template.
- [Discovery and decision scorecard](./DISCOVERY_AND_DECISION_SCORECARD.md) — blind-pool ledger, candidate evidence cards, haul assessment, transfer comparison and post-match learning.
- [Migration plan](./MIGRATION.md) — retained as a future reference only; no migration is currently running.

## Working method

1. Establish the gameweek, deadline and decision frame.
2. Discover candidates across all 20 clubs and all four positions before consulting the manager's shortlist.
3. Build source-linked dossiers, distinguishing facts, inferences and unresolved claims.
4. Evaluate minutes, role, underlying performance, fixtures, positional matchups and model independence.
5. Apply findings to the manager's squad and compare transfer/chip alternatives.
6. Recheck time-sensitive claims before the deadline.

## Hosted application status

The repository also contains an optional Node/PostgreSQL application scaffold. It is not deployed, its collectors are not running, and no legacy data has been migrated. Do not treat its API or dashboard as a live source. GitHub Actions build validation does not mean data collection is operational.

## Local development

The optional application requires Node.js 22+ and PostgreSQL:

```bash
npm install
cp .env.example .env
npm run dev
```
