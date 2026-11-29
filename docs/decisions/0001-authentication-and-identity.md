# 0001: Authentication and identity

**Status:** Accepted

## Context

SprintPro needs custom authentication for a multi-tenant application. The existing schema contains users, companies, company memberships, database sessions, and email-verification tokens.

## Decision

- Use custom database-backed sessions with Sequelize v6 and PostgreSQL. Do not use Auth.js or JWT role claims.
- Hash passwords using Argon2id v19 (64 MiB memory, 3 passes, 1 lane, 32-byte output, 16-byte salt); reject passwords above 512 UTF-8 bytes without truncating.
- Use 24-hour normal sessions and 30-day Remember me sessions with absolute expiry.
- Store SHA-256 hashes of random session and verification tokens only.
- Registration atomically creates user, company, `OWNER` membership, and verification token, with no session.
- Explicit email confirmation atomically consumes the token, marks the user verified, and creates the session. Set the browser cookie only after commit. Verification GET requests never consume tokens.
- Verification tokens expire in 30 minutes. Resend email only after database commit, with a generic rate-limited recovery flow.
- Use an email-provider interface with local-preview, fake-test, and configured Resend providers. Real Resend delivery is disabled unless explicitly configured.
- Use a PostgreSQL atomic-upsert rate limiter with configurable expiring windows, HMACed keys, committed counters on rejection, bounded expiry cleanup, and no permanent account lockouts.
- Load roles and memberships from PostgreSQL and authorize at server-side data-access boundaries.
- Apply schema changes through explicit migrations only.

## Consequences

Verification and session creation share a transaction, so concurrent use of a token must be guarded with a conditional consume operation. Rate limiting requires its own migrated table. Local email preview and test providers must never be available in production. See [Authentication Architecture](../architecture/authentication.md) for parameters, measured local Argon2 latency, cookie policy, IP handling, and environment setup.
