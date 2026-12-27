# Render cost estimate

Checked against Render's published pricing on 27 December 2026.

Proposed smallest persistent setup:

| Resource | Plan | Estimated monthly cost |
|---|---|---:|
| API web service | 0.5 CPU / 512 MB Starter | $7.00 |
| PostgreSQL compute | 256 MB basic | $6.00 |
| PostgreSQL storage | 1 GB | $0.30 |
| Hourly cron job | 0.5 CPU / 512 MB | usage-based; $1/month minimum |
| **Estimated baseline** | | **about $14.30/month** |

This excludes tax, extra bandwidth, additional storage, and any optional third-party scraping/API subscriptions. Cron compute is billed by run time, with a $1/month minimum per cron service. Render's free Postgres expires after 30 days and is not appropriate as the permanent historical store.

Sources:
- https://render.com/pricing
- https://render.com/hosting/postgresql
- https://render.com/docs/compute-plans

No paid Render resources should be provisioned until the user has reviewed and approved the expected recurring cost.
