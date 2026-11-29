# Architecture

## Current state

The repository is a Next.js 16 App Router application using React 19, TypeScript strict mode, Tailwind CSS 4, and ESLint. PostgreSQL connectivity, Sequelize identity and product models, authentication services, and explicit migrations are configured. The initial workspace supports one company membership per user and company-scoped product management. Product-specific teams and roles remain future work. See [Authentication Architecture](authentication.md) for approved auth decisions and environment setup.

## Proposed boundaries

- `src/app` owns URL routing, layouts, server-rendered pages, and HTTP route handlers. It coordinates requests but does not become the home for business rules.
- `src/modules/<domain>` owns cohesive business behavior and domain-facing interfaces. Initial candidates include companies, products, backlog, sprints, tasks, collaboration, and analytics.
- `src/lib` contains shared infrastructure such as server-only database access, authentication adapters, configuration, and cross-cutting helpers.
- `src/components` contains shared interface components; domain-specific UI can remain close to its route/domain until reuse warrants extraction.
- `database/migrations` and `database/seeders` hold Sequelize CLI artifacts. Production schema changes are applied through reviewed migrations, never automatic synchronization.

The target layout is a proposal. Keep the implementation small until boundaries are justified by real features. Do not create a separate service deployment for each module; this is a modular monolith.

## Request and data flow

Sequelize models live with their owning domains under `src/modules/<domain>/models`. The server-only `src/lib/db/models.ts` registry initializes models and associations once per Sequelize instance. Migrations are authoritative; do not use `sequelize.sync()`, `alter`, or automatic schema synchronization. The initial identity schema stores Argon2id password hashes and SHA-256 token hashes only. Membership roles are text constrained to `OWNER`, `ADMIN`, and `MEMBER`; deleting a user is restricted while memberships exist, while sessions and verification tokens cascade with that user.

1. A Next.js page or route handler obtains the authenticated principal and active company context.
2. The boundary validates untrusted input with Zod and checks the relevant role and resource permissions.
3. Domain logic receives explicit actor and tenant context and applies business rules.
4. Server-side repositories use Sequelize/PostgreSQL and constrain company-owned reads and writes by tenant and parent-resource ownership.
5. The boundary returns a response or renders data. Database models, credentials, and queries never cross into client bundles.

The current company workspace resolves the authenticated user's database membership and requires exactly one company. Product create actions independently enforce OWNER or ADMIN on the server. Product list and detail queries always include the resolved company ID; a product from another company is treated as not found. Product-specific assignments and roles will be modeled separately from company memberships when that later scope is approved.

Every company-owned operation must verify tenant ownership even when the caller supplies a resource ID. Tenant isolation must be enforced in domain/repository behavior, and supported by database constraints/indexes where applicable. The exact defense-in-depth strategy remains an open decision.

## Proposed structure

See the root README's proposed source layout. Domain names and module internals will be refined as requirements are approved. Keep route handlers thin and avoid cross-domain imports of implementation details.

## Decisions to resolve

Record final choices and their consequences in `docs/decisions/` before they become hard to change.

1. **Account lifecycle:** password reset, account deletion, and any future identity-provider changes. Authentication, session, and email-verification decisions are accepted in [ADR 0001](../decisions/0001-authentication-and-identity.md).
2. **Tenant isolation:** application-enforced tenant scoping alone vs. PostgreSQL row-level security in addition; whether users can belong to multiple companies and how active company context is selected.
3. **Authorization model:** fixed company roles vs. configurable roles; company-level and product-level permissions; treatment of product owners, admins, and guests.
4. **Core data model:** membership cardinality, product/team ownership, backlog hierarchy, task states, estimates, sprint rollover/carryover, and audit history.
5. **Realtime collaboration:** required live features and consistency guarantees; WebSockets, managed pub/sub, or another transport; event persistence and reconnect behavior.
6. **Analytics:** source of truth, synchronous queries vs. derived/read models, freshness targets, and tenant-safe aggregation.
7. **Deployment and operations:** hosting/runtime, PostgreSQL provider, migrations in deployment, backups/recovery, observability, and availability targets.
8. **Testing strategy:** Jest environment and unit/integration split, test database strategy, and Playwright browser/CI setup.

Until resolved, avoid encoding assumptions into shared APIs or irreversible schema choices. Security boundaries should be explicit and default to deny.
