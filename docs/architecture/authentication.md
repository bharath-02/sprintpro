# Authentication architecture

## Accepted decisions

- Use custom database-backed sessions with Sequelize v6 and PostgreSQL; do not use Auth.js or JWT role claims.
- Hash passwords with Argon2id. Hash opaque session and email-verification tokens with SHA-256 before database storage.
- Use 24-hour sessions by default and 30-day sessions when Remember me is selected. Expiry is absolute; validation never extends it.
- Registration atomically creates a user, company, `OWNER` membership, and verification token, and does not create a session.
- Explicit email confirmation atomically consumes the token, verifies the user, and creates a session. Set the cookie only after transaction commit.
- Verification tokens expire after 30 minutes. GET requests never consume them.
- Send verification email only after the registration transaction commits. Resend is generic and rate-limited. Delivery failure leaves the unverified account recoverable.
- Resend is behind an email-provider interface. Local development uses a local preview provider; automated tests use a fake provider; Resend is enabled only in a configured environment.
- Load current memberships and roles from PostgreSQL. Authorize at the server-side data-access boundary.
- Apply explicit Sequelize CLI migrations only. Never call `sequelize.sync()` or use automatic schema synchronization.

## Password hashing parameters

`src/modules/auth/security/password.ts` explicitly configures Argon2id version 19 with:

- Memory cost: 65,536 KiB (64 MiB)
- Time cost: 3 passes
- Parallelism: 1 lane
- Output hash: 32 bytes
- Random salt: 16 bytes

Passwords are never truncated. The server rejects passwords over 512 UTF-8 bytes before hashing or verification. The minimum remains eight characters to match the existing login/signup contract; the UI is not redesigned by this milestone.

### Node 22 benchmark

Measured on Node v22.17.1, Windows x64, using five sequential hashes with the parameters above. Individual times were 175, 157, 163, 160, and 168 ms; median 163 ms. This confirms the local Node 22 native module works and gives a baseline. Re-measure on the deployed Node/Linux architecture before production rollout because native binaries and CPU/memory limits differ.

## Session cookie and transaction boundaries

The browser receives only a random opaque token. The database stores its SHA-256 hash. Cookie attributes are `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production, and an expiry equal to the database session expiry. Production uses a `__Host-` cookie name.

Registration commits all identity records before email delivery. Verification uses a conditional token-consumption update inside a transaction and creates exactly one session in that same transaction. Concurrent confirmations of one token cannot both succeed. Cookie creation happens after commit; a failed transaction cannot set a usable cookie.

## Rate limiting

The PostgreSQL limiter uses atomic upserts for each bucket. All buckets for an operation are updated in one transaction and committed even when one or more counters exceed their threshold. Rejected requests return a retry interval until the shortest exceeded bucket resets. Windows expire; there are no permanent account lockouts.

The limiter stores HMAC-SHA-256 bucket keys, not raw email addresses or IP values. `AUTH_RATE_LIMIT_SECRET` is required, validated as 32 random bytes encoded in hex, and read only in server-only code. Expired buckets are pruned in bounded batches during limiter calls, with an expiry index; cleanup work has a fixed per-call maximum.

Local development binds to loopback and uses a fixed loopback rate bucket rather than trusting forwarding headers. Direct Vercel deployments use only a valid platform-supplied client IP header when the Vercel runtime is detected. Arbitrary `X-Forwarded-For` values are never trusted. If a separate proxy is introduced in front of Vercel, use Vercel's trusted-proxy support or conservatively bucket requests by the proxy address plus account/IP-independent limits.

## Email development providers

- The local provider stores messages in process memory, without logging verification tokens or URLs. A development-only inbox route exposes previews only while `NODE_ENV=development`; the dev server is loopback-bound. The route is unavailable in production.
- Automated tests inject a fake provider.
- Resend is enabled only when explicitly selected and `RESEND_API_KEY`, `EMAIL_FROM`, and `APP_BASE_URL` validate. Real delivery is not configured by default.
- Verification links carry the token in a URL fragment. The browser does not send fragments in the initial GET. Client confirmation submits the raw token to a server action; only that explicit POST consumes it.

## Environment and test isolation

Auth rate-limit values and their window durations are server-side environment settings documented in `.env.example`. Secrets must not use `NEXT_PUBLIC_` names.

Integration and E2E tests use only `TEST_DATABASE_URL`. The test application process receives that URL as its runtime `DATABASE_URL`; test startup fails if the disposable test URL is absent. Never run tests against development or production databases. The forgot-password screen remains inactive until password-reset behavior is separately designed and approved.
