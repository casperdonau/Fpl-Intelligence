# Free-first architecture and operating boundary

## Non-negotiable constraint
The project must remain usable without adding payment information, paid trials, recurring subscriptions or paid infrastructure. Do not provision Render, Railway, paid databases, paid APIs or any other billable service.

## What works immediately
- GitHub repository stores versioned operating rules, analysis workflow, source policy and reusable templates.
- ChatGPT executes the research workflow during each FPL conversation using current public sources and citations.
- Official/public data can be queried when needed: FPL bootstrap/fixtures/events, Premier League match and player information, club statements, press conferences, trusted reporters, FFS, RotoWire, BBC, Sky, Guardian and relevant community leads.
- Public X/Bluesky posts may be researched where accessible; never imply authenticated API coverage when no credentials are configured.
- The manager's private squad and account data must only be used when supplied or explicitly connected by the manager.

## What is not yet operational
- No deployed API, database, cron collector, background monitoring, or persistent cross-session evidence store is active.
- No Val Town data has been migrated.
- No X API bearer token or paid data provider is configured.
- GitHub Actions currently validates builds; it is not a live FPL data warehouse.

## Safe development path
1. Keep the current application source in GitHub as a future optional implementation.
2. Prioritize a chat-native research workflow and structured evidence output first.
3. If persistence is later required, evaluate genuinely free services without card requirements and verify retention, quotas, sleep behaviour, exportability and terms before use.
4. Keep raw source URLs and timestamps so evidence can be rechecked even if a free provider changes.
5. Never move or delete the legacy Val Town data as part of experimentation.
6. Only describe a feature as live after a real end-to-end test.

## Data-quality requirements for any future store
Every evidence item should include player ID, player identity, club, claim type, exact claim, source label, original publisher/group, URL, publication timestamp, fetch timestamp, grade A-D, expiry, contradiction/supersession links, and analyst inference stored separately from source facts.

## Definition of done
The assistant-first system is ready for use when the workflow can be applied consistently in chat, full-pool discovery is documented, claims have traceable sources and timestamps, uncertainty is explicit, and no paid infrastructure is required. A hosted dashboard is optional, not a prerequisite.
