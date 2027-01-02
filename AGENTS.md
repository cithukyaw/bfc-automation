# Agent Instructions

## Project Overview

This is a Next.js App Router application for automating Burmese-language Facebook content. It uses TypeScript, React, Tailwind CSS, NextAuth, Prisma with PostgreSQL, and Zod. Server integrations include AI content and image providers and S3-compatible object storage.

## Project Layout

- `app/` contains App Router pages, layouts, and API route handlers. Admin pages are under `app/(admin)/`.
- `components/` contains shared React UI; post-specific components are in `components/posts/`.
- `lib/` contains authentication, the shared Prisma client, and Zod validation schemas.
- `server/` contains content agents, external providers, services, and workflow orchestration.
- `prisma/` contains `schema.prisma`, migrations, and the seed script.
- `scripts/` contains setup and integration/test utilities; `docs/` contains setup, workflow, and feature documentation.

## Implementation Guidance

- Follow the existing strict TypeScript and App Router patterns. The `@/*` import alias maps to the repository root.
- Reuse the shared Prisma client in `lib/db/prisma.ts`, existing validation schemas in `lib/validation/`, and existing auth helpers rather than duplicating them.
- Validate request data and environment variables with the existing Zod schemas. Keep protected admin pages and mutation endpoints behind the existing session checks.
- Prisma model properties and database columns use `snake_case`. For schema changes, update `prisma/schema.prisma` and create/apply a migration with `npm run db:migrate`; use `npm run db:push` only for local development when intentionally avoiding a migration.
- Keep credentials in environment variables; never commit secrets or expose server-only credentials to client components. See `.env.example` for supported settings.
- Treat AI providers, image storage, database writes, and publishing as real external or state-changing operations. Check a script's effects and required credentials before running it.

## Development and Validation

- Install dependencies with `npm install`.
- Start the development server with `npm run dev` (port 3001).
- Run `npm run lint` for ESLint and `npx tsc --noEmit` for type-checking; `npm run build` validates the production build.
- Generate the Prisma client with `npm run db:generate`; seed configured data with `npm run db:seed`.
- `npm run test:workflow` and `npm run test:images` are integration scripts that may call external providers, upload images, and write to the configured database. Use them only when their environment and side effects are appropriate.
- There is no generic `npm test` script configured in `package.json`; choose the targeted validation command relevant to the change.

## Coding Conventions
- **Server vs. Client Components:** Default to React Server Components. Only add `"use client"` at the lowest possible leaf component when interactivity or browser APIs are needed.
- **Data Fetching & Mutations:** Fetch data directly in Server Components; follow the existing API Route Handler pattern for mutations unless the project adopts Server Actions.
- **Routing & Async APIs:** Await `params` in pages, layouts, and Route Handlers when present. Await `searchParams` in pages; read Route Handler query values from the request URL.
- **Code Style:** Keep components small and focused. Prefer simple, readable solutions over premature abstractions.
- **Confirmation Dialogs:** Use the shared `ConfirmationDialog` in `components/confirmation-dialog.tsx` instead of the browser's native `confirm()` dialog.

## Boundaries & Verification
- Never read, print, or commit `.env` files or secrets.
- Always run type-checking and linting after making code changes to verify there are no build errors.
- Do not create any md documentation file in the project root but in the `docs` folder.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
