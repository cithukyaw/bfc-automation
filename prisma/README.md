# Database (Prisma)

This directory contains the database schema, migrations, and utilities for the BFC Automation project.

## Structure

```
prisma/
├── schema.prisma          # Database schema definition
├── migrations/            # Migration history
│   └── [timestamp]_*/     # Individual migrations
├── seed.ts               # Database seeding script
├── test-db.ts            # Comprehensive database tests
└── README.md             # This file
```

## Quick Start

### 1. Setup Database

Make sure your `.env` file has the correct `DATABASE_URL`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/bfc_automation"
```

### 2. Run Migrations

Apply all pending migrations to your database:

```bash
npm run db:migrate
```

This will:
- Apply any pending migrations
- Generate the Prisma Client
- Prompt to run the seed script

### 3. Seed Database

Populate the database with sample topics:

```bash
npm run db:seed
```

This creates 5 Burmese AI/technology topics ready for content generation.

### 4. Open Prisma Studio

Explore and manage your data with a GUI:

```bash
npm run db:studio
```

This opens Prisma Studio at `http://localhost:5555`

## Available Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma Client from schema |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:push` | Push schema changes without migrations (dev only) |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run db:seed` | Seed database with sample data |

## Schema Overview

### Models

- **Topic** - Curated topics for content generation
- **Post** - Generated posts with status tracking
- **GenerationLog** - AI provider call logs
- **PublishingLog** - Facebook publishing attempt logs

### Naming Convention

All database fields use **snake_case** convention:
- `created_at` instead of `createdAt`
- `topic_id` instead of `topicId`
- `weekly_cycle_key` instead of `weeklyCycleKey`

Prisma model properties also use snake_case to match database columns.

## Testing

Run comprehensive database tests:

```bash
npx tsx prisma/test-db.ts
```

This test suite verifies:
- CRUD operations on all models
- Foreign key relationships
- Unique constraints
- Cascade deletes
- snake_case field access

## Migrations

### Creating a New Migration

After modifying `schema.prisma`:

```bash
npm run db:migrate
```

Prisma will:
1. Detect schema changes
2. Generate a migration SQL file
3. Prompt for a migration name
4. Apply the migration to your database
5. Regenerate the Prisma Client

### Migration Files

Migrations are stored in `prisma/migrations/` with timestamps:

```
20261229155331_convert_to_snake_case/
  └── migration.sql
```

**Never edit applied migrations manually.** Always create new migrations for schema changes.

## Seeding Strategy

The seed script (`seed.ts`) is idempotent-safe. It creates topics only if they don't exist, making it safe to run multiple times.

Seed topics cover these categories:
- Artificial Intelligence
- Generative AI
- Web Development
- Cybersecurity
- Cloud Computing

Add more topics by editing `seed.ts` or through the admin dashboard (Phase 3).

## Development Workflow

1. **Modify Schema** - Edit `schema.prisma`
2. **Create Migration** - Run `npm run db:migrate`
3. **Test Changes** - Run `npx tsx prisma/test-db.ts`
4. **Generate Client** - Automatically done by migrate command
5. **Update Code** - Use new fields in your application

## Production Considerations

### Environment Variables

Production requires:
```env
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
```

### Backups

Regularly backup your database:
```bash
pg_dump $DATABASE_URL > backup.sql
```

### Connection Pooling

For serverless environments (Vercel), use connection pooling:
```env
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."  # For migrations
```

Update `schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DATABASE_URL_UNPOOLED")
}
```

## Troubleshooting

### "Migration failed" error

1. Check database connection
2. Ensure database exists
3. Verify user permissions
4. Check migration SQL for conflicts

### "Client not generated" error

```bash
npm run db:generate
```

### Reset database (WARNING: Deletes all data)

```bash
npx prisma migrate reset
```

This will:
1. Drop all tables
2. Reapply all migrations
3. Run seed script

## Related Documentation

- [Phase 2 Database Design](../docs/phase-2-database.md)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
