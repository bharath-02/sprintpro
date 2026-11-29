# SprintPro

SprintPro is planned as a production-oriented, multi-tenant Agile project management SaaS. It will support multiple companies, products within companies, product owners and team members, Scrum backlogs, two-week sprints, tasks, real-time collaboration, and analytics.

## Technology and architecture

- Next.js App Router with TypeScript strict mode
- Tailwind CSS and shadcn/ui
- PostgreSQL with Sequelize and Sequelize CLI migrations
- Zod, React Hook Form, and TanStack Query
- Jest and Playwright
- Modular monolith: Next.js provides the frontend and backend APIs; domain modules own business logic
- All database access stays on the server. Company-level tenant scoping and role-based authorization are enforced server-side.
- Database schema changes use migrations; automatic schema synchronization is not used.

## Repository status

The repository includes a public marketing experience and frontend-only login, registration, and password-recovery forms. The forms do not create accounts, start sessions, or send email. PostgreSQL connectivity, the initial identity data models, and their Sequelize CLI migrations are configured. Authentication and account workflows remain unimplemented.

Database schema changes use reviewed migrations only. The initial schema includes users, companies, company memberships, sessions, and email verification tokens; authentication and application workflows remain future work.

## Local development

The starter currently exposes these npm scripts:

- `npm run dev` — start the Next.js development server
- `npm run build` — build the Next.js application
- `npm run start` — serve a production build
- `npm run lint` — run ESLint

### PostgreSQL connection setup

Use Node.js 22 or newer. Install PostgreSQL locally, or create a development branch/database with Neon. Copy `.env.example` to `.env.local` and set the connection strings locally; never commit `.env.local` or share credentials in chat.

```powershell
Copy-Item .env.example .env.local
```

Set `DATABASE_URL` to the application connection string. For Neon, use the pooled endpoint for runtime connections. Set `DATABASE_URL_DIRECT` to the direct/unpooled connection string for Sequelize CLI migrations. For a local PostgreSQL server, both can use the same `postgresql://...` connection string. Keep SSL options supplied by Neon in its connection strings.

`TEST_DATABASE_URL` is reserved for a separate disposable database used by future integration tests and Sequelize CLI commands under the test environment. Do not point it at a development or production database.

Verify connectivity without creating or changing schema:

```powershell
npm run db:check
```

The check authenticates and runs `SELECT 1`. `npm run db:migrate` and `npm run db:migrate:undo` are configured for future reviewed migrations; this milestone does not include any migrations or tables, so there is currently nothing to apply.

## Proposed source layout

```text
src/
  app/                  Next.js routes, layouts, and route handlers (HTTP/UI boundary)
  modules/
    companies/          Company lifecycle, membership, and tenant policy
    products/           Products and product ownership
    backlog/            Backlog items and prioritization
    sprints/             Sprint planning and execution
    tasks/               Task lifecycle and assignment
    collaboration/       Real-time collaboration domain contracts
    analytics/           Domain analytics and reporting
  components/
    ui/                  Shared shadcn/ui primitives
    <feature>/           Reusable cross-route interface components
  lib/
    auth/                Authentication and authorization adapters/policies
    db/                  Server-only Sequelize connection and repositories
    config/              Validated server and public configuration
    validation/          Shared validation helpers
  test/                  Shared test setup and fixtures, if needed

database/
  migrations/            Sequelize CLI migrations
  seeders/               Development/test seed data only

docs/
  requirements/          Product requirements and acceptance criteria
  architecture/          System boundaries and proposed structure
  decisions/             Architecture decision records
```

Treat this as a target structure, not an instruction to create empty application modules prematurely. Domain modules should own their model/repository, service/use-case, validation, and domain tests where appropriate; choose exact subdivisions as concrete domains are implemented. Keep Sequelize models and migrations server-side. Avoid a generic `utils` dumping ground and avoid cross-domain imports of internal files.

## Documentation

- [Architecture and open decisions](docs/architecture/README.md)
- [Requirements workspace](docs/requirements/README.md)
- [Decision records](docs/decisions/README.md)
- [AI coding instructions](AGENTS.md)
