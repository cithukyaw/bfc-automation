# BFC Automation

Weekly Burmese Facebook Content Automation - A personal application that prepares and publishes one Burmese-language AI/technology post per week to a Facebook Page.

## Phase 1 - Project Foundation ✅

This is the initial setup with:
- Next.js 16.5 with App Router
- TypeScript
- Tailwind CSS
- Prisma ORM with SQLite (local) / PostgreSQL (production)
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
  (admin)/          # Protected admin routes
    dashboard/      # Main dashboard
    posts/          # Post management (Phase 7)
    topics/         # Topic management (Phase 3)
  api/
    auth/           # NextAuth endpoints
    health/         # Health check endpoint
  auth/
    signin/         # Sign-in page
components/         # Reusable React components
lib/
  auth/             # Authentication utilities
  db/               # Database client
  validation/       # Zod schemas and env validation
prisma/
  schema.prisma     # Database schema
server/             # Server-side services (future phases)
  agents/           # AI agents (Phase 4-5)
  providers/        # External API providers (Phase 4+)
  services/         # Business logic services (Phase 6+)
  workflows/        # Workflow orchestration (Phase 9)
```

## Database Schema

The Prisma schema includes:

- **Topics**: Curated content topics
- **Posts**: Generated posts with status tracking
- **GenerationLog**: AI provider call logs
- **PublishingLog**: Facebook API call logs

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema to database (no migrations)
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio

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

## Phase 1 Acceptance Criteria

- ✅ Next.js app deploys successfully
- ✅ Admin-only pages require authentication
- ✅ App can read and write database records
- ✅ Environment variables validated
- ✅ Secrets not in Git or client bundle
- ✅ Health check endpoint available
- ✅ Project structure follows plan

## Next Steps

- **Phase 2**: Implement full database design and migrations
- **Phase 3**: Build topic management UI
- **Phase 4**: Implement Content Creator agent (Gemini)
- **Phase 5**: Implement Content Reviewer agent
- **Phase 6**: Image generation and storage
- **Phase 7**: Review and approval dashboard
- **Phase 8**: Facebook Page publishing
- **Phase 9**: Weekly automation with Vercel Cron
- **Phase 10**: Notifications and monitoring
- **Phase 11**: Testing and launch

## License

ISC
