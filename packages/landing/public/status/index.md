# Service status

The OpenSystem service status page monitors public statuspage signals for
developer, serverless, crypto and version-control platforms. It supports
searching by service or category, manual refresh, automatic refresh every two
minutes, per-service state summaries and direct links to each canonical status
page.

## Monitored categories

- Atlassian services, including Jira, Confluence, Trello, Opsgenie and support
  tools
- Serverless and infrastructure platforms, including Supabase, Render, Fly.io,
  Cloudflare, Netlify and Vercel
- Crypto networks, including Hedera, Solana and Polygon
- Version-control services, including Bitbucket, GitHub and npm

## Network and privacy model

Unlike the local-only browser telemetry page, this monitor intentionally makes
network requests. Those direct browser-to-provider requests go from the browser
to each public status API. OpenSystem does not operate a proxy, receive the
readings, store them or attach analytics.
