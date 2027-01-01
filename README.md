# BFC Automation

Weekly Burmese Facebook Content Automation - A personal application that prepares and publishes one Burmese-language AI/technology post per week to a Facebook Page.

## Project Foundation

This is the initial setup with:
- Next.js 16.5 with App Router
- TypeScript
- Tailwind CSS
- Prisma ORM with PostgreSQL
- NextAuth.js for admin authentication
- Protected admin routes

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- PostgreSQL (local or Neon for cloud)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
# Copy the example env file
cp .env.example .env

# Generate a NextAuth secret
openssl rand -base64 32
# Add it to .env as NEXTAUTH_SECRET

# Update DATABASE_URL with your PostgreSQL connection string
# Local: postgresql://postgres:password@localhost:5432/bfc_automation?schema=public
# Neon: Get from your Neon project dashboard

# Generate a password hash for the admin user
node scripts/generate-hash.js
# Add it to .env as ADMIN_PASSWORD_HASH
```

3. Create the database and run migrations:

```bash
npm run db:migrate
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

### Default Admin Credentials

Update these in your `.env` file:
- Username: `admin`
- Password: (set your own)

## Project Structure

```
app/
  (admin)/          # Protected admin pages
    dashboard/      # Admin dashboard
    posts/          # Post review, editing, and publishing UI
    topics/         # Topic management UI
  api/
    auth/           # NextAuth handler
    health/         # Health check endpoint
    posts/          # Post, image, approval, and publishing APIs
    topics/         # Topic management APIs
  auth/
    signin/         # Sign-in page
components/         # Shared UI components
  posts/            # Post editor, preview, and status components
lib/
  auth/             # Authentication helpers
  db/               # Shared Prisma client
  validation/       # Request and environment Zod schemas
prisma/
  migrations/       # PostgreSQL schema migrations
  schema.prisma     # Prisma data model
  seed.ts           # Initial topic data
scripts/            # Setup, diagnostics, and integration checks
docs/               # Setup guides, feature notes, and phase documentation
server/             # Server-only content generation and integrations
  agents/           # Content creator, reviewer, and prompts
  providers/        # Gemini and image-generation providers
  services/         # Topic, image, storage, and Facebook publishing logic
  workflows/        # Weekly post-generation orchestration
```

## Database Schema

The Prisma schema includes:

- **Topics**: Curated content topics and their availability or usage status.
- **Posts**: Generated Burmese content, image metadata, workflow status, approval and publishing timestamps, and the Facebook post ID. A unique weekly cycle key prevents duplicate posts for a cycle.
- **GenerationLog**: Text and image provider call results, including agent, model, timing, and usage details.
- **ReviewLog**: Content review decisions, revision attempts, issues, and suggestions.
- **PublishingLog**: Facebook publishing attempt status and sanitized response or error details.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run setup` - Run the environment setup script
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema to database (no migrations)
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed the configured database
- `npm run test:workflow` - Run the full workflow integration script (may call providers and write to the database)
- `npm run test:images` - Run image-generation integration checks (may call providers and upload images)
- `npm run test:facebook-publishing` - Run isolated Facebook publishing checks (no Facebook API calls)

## Environment Variables

See `.env.example` for all required and optional environment variables.

The app uses PostgreSQL for both local development and production. For production on Vercel with Neon, simply update the `DATABASE_URL` with your Neon connection string.

## Database Management

### Local Development

1. Ensure PostgreSQL is running locally
2. Create a database: `createdb bfc_automation`
3. Run migrations: `npm run db:migrate`
4. Open Prisma Studio: `npm run db:studio`

### Production (Neon)

1. Create a Neon project at https://neon.tech
2. Copy the connection string
3. Add to Vercel environment variables or `.env.production`
4. Deploy - migrations will run automatically

## Phase-by-Phase Implementation Plan

- Phase 1 — Project Foundation ✅
- Phase 2 — Database Design ✅
- Phase 3 — Topic Management ✅
- Phase 4 — Implement the Content Creator Agent ✅
- Phase 5 — Implement the Content Reviewer Agent ✅
- Phase 6 — Image Generation and Storage ✅
- Phase 7 — Post Management, Review and Approval Dashboard ✅
- Phase 8 — Facebook Page Publishing ✅
- Phase 9 — Weekly Automation
- Phase 10 — Notifications and Operational Reliability
- Phase 11 — Testing and Launch

See [plan.md](/plan.md) for more details.

## Next Steps

Phases 1–8 are implemented. Remaining planned work:

- **Phase 9**: Weekly automation with Vercel Cron
- **Phase 10**: Notifications and monitoring
- **Phase 11**: Testing and launch

## License

ISC
