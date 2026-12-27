# Val Town → Render migration

## Scope

The initial migration covers the two live intelligence services:

- `premier-league-injury-tracker`: injuries, injury_events, players, teams, source_cache and source_state.
- `fpl-context-intelligence`: context_news, context_source_state, context_watch, player_history_cache and context_cache.

The FPL command centre, forecast archive, Understat feed, CSV feed and Dugout manager API are separate systems. They are not silently retired or replaced as part of this first migration.

## Known source database counts at migration audit

| Source table | Rows |
|---|---:|
| injuries | 774 |
| injury_events | 2,697 |
| players | 689 |
| teams | 20 |
| source_cache | 4 |
| source_state | 8 |
| context_news | 3,416 |
| context_source_state | 11 |
| context_watch | 71 |
| player_history_cache | 71 |

These are audit-time counts, not a claim that the import has completed.

## Import protocol

The Render API exposes a temporary authenticated `POST /admin/import` endpoint. It accepts a table name and batches of up to 500 records. It preserves source timestamps, URLs, raw payloads and primary IDs where present. The FPL-source rows in the legacy injuries table are retained as administrative-only history and excluded from live availability evidence.

The migration token must be set as a Render secret and supplied to the one-time exporter over a private authenticated channel. Do not commit the token or put it in a public file. Remove/disable the importer after data parity is verified.

## Cutover gates

Do not redirect, suspend or delete any Val Town service until all gates pass:

1. All table row counts match, with a documented reconciliation for rows rejected or normalized.
2. Primary IDs, source URLs, raw payloads and timestamps are preserved.
3. Injury history event counts and player/team joins reconcile.
4. FPL API flags are excluded from medical/availability conclusions.
5. API endpoints return equivalent or richer data and correct CORS behavior.
6. Hourly schedule runs successfully for at least 24 hours; failures do not deactivate records.
7. Source-health state, expiry, supersession and independent-source grouping behave correctly.
8. Dashboard and downstream API consumers are tested.
9. A backup/export exists and rollback to Val Town remains possible.

## Current status

- GitHub repository and initial application scaffold created.
- Render Blueprint committed for review.
- No Render database or service has been provisioned yet.
- No historical data has been imported.
- Val Town remains live and authoritative.
