<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# SprintPro coding instructions

## Project direction

- Build SprintPro as a production-oriented, multi-tenant Agile project management SaaS using the stack and architecture documented in `README.md` and `docs/architecture/README.md`.
- Keep the application a modular monolith. Organize business logic by domain; keep Next.js route handlers and pages as transport/presentation boundaries.
- Do not install dependencies or change framework, build, or TypeScript configuration without an explicit task asking for it. Explain the reason before changing existing configuration.
- Do not implement features merely because they appear in the roadmap or docs. Follow the current user request.

## TypeScript and Next.js

- Use TypeScript strict mode. Avoid `any`; model untrusted input as `unknown` and validate it at boundaries.
- Before writing or changing Next.js code, read the relevant installed guide under `node_modules/next/dist/docs/`. Follow the installed version's APIs and deprecation notices rather than relying on remembered conventions.
- Keep server components and server-only modules as the default. Add client components only when browser-side interactivity requires them.
- Keep database access and secrets on the server. Never import database modules into client components or expose credentials to the browser.
- Keep route handlers thin: authenticate, validate, authorize, call domain logic, and map the result to an HTTP response.

## Domains, data, and security

- Put domain behavior in cohesive modules under `src/modules/<domain>/`; avoid coupling one domain to another domain's internal implementation.
- Centralize shared infrastructure under `src/lib/` and reusable UI under `src/components/`. Keep route-specific UI and handlers close to their `src/app` route.
- Scope every company-owned read and write to the authenticated company context. Never trust a company, product, sprint, or task identifier supplied by a caller without checking that it belongs to the authorized tenant and parent resource.
- Enforce role-based authorization on the server for every protected operation. Hiding a UI control is not authorization.
- Validate request data with Zod at boundaries. Use React Hook Form for client forms where appropriate; share schemas carefully without importing server-only code into the client.
- Use Sequelize with explicit Sequelize CLI migrations for schema changes. Do not use automatic schema synchronization (`sync`) in application startup or production code.
- Use transactions for multi-step mutations that must succeed or fail together. Define database constraints and indexes for important integrity and tenant-scoping rules.
- Keep secrets in environment variables, document required variable names without values, and never commit credentials or real customer data.

## UI and data fetching

- Use Tailwind CSS and the project's shadcn/ui conventions for interface work. Prefer accessible semantics, keyboard support, and consistent shared components.
- Use TanStack Query for client-side server-state workflows when needed; do not move database access into the browser.
- Keep real-time transport and analytics behind domain-facing interfaces so their providers can change without leaking into unrelated modules.

## Documentation and quality

- Update the relevant requirements, architecture, or decision records when an implementation changes a documented product or system decision.
- Add or update Jest tests for domain logic and Playwright coverage for important user journeys when implementing features. Do not claim unrun checks passed.
- Keep this file's generated Next.js instruction block intact. Do not edit or remove it; `next dev` may regenerate it.
