# FPL Intelligence

A standalone, source-audited FPL intelligence service migrating the existing Val Town injury and context trackers to Render.

## Goals

- Preserve historical availability and context records during migration.
- Keep source provenance, original URLs, timestamps, and source health.
- Separate confirmed facts, corroborated reporting, early signals, and speculation.
- Never treat FPL API injury flags/news as medical evidence or as proof of availability.
- Track minutes, role, rotation, discipline, training, manager comments, and team news as distinct signals.
- Avoid counting syndicated/copy-pasted reports as independent corroboration.
- Keep the existing Val Town services live until database, API, scheduler, and data-parity checks pass.

## Services

- **API/web:** read-only dashboard and API endpoints.
- **Hourly collector:** one scheduled job refreshes roster metadata, availability sources, and FPL context feeds.
- **PostgreSQL:** persistent history, source evidence, source health, and cached player context.

## Local development

Requires Node.js 22+ and PostgreSQL.

```bash
npm install
cp .env.example .env
npm run dev
```

## Current migration status

The repository is the new destination. Render resources have not yet been provisioned. The legacy services remain authoritative until the migration is verified.

See [MIGRATION.md](./MIGRATION.md) for the cutover plan and [OPERATING_RULES.md](./OPERATING_RULES.md) for evidence policy.
