# Phase 2 - Database Design

## Overview

Phase 2 implements the complete database schema for the BFC Automation project, following snake_case naming convention for all database fields.

## Database Schema

### Tables

#### 1. `topics`
Stores curated topics for content generation.

| Column | Type | Description |
|--------|------|-------------|
| `id` | String (CUID) | Primary key |
| `title` | String | Topic title |
| `description` | String | Brief topic description |
| `category` | String | AI, software, cybersecurity, technology, etc. |
| `status` | String | Available, used, archived (default: "available") |
| `used_at` | DateTime? | When the topic was used |
| `created_at` | DateTime | Creation timestamp |

#### 2. `posts`
Stores generated posts and their metadata.

| Column | Type | Description |
|--------|------|-------------|
| `id` | String (CUID) | Primary key |
| `topic_id` | String | Foreign key to topics table |
| `title` | String | Post title |
| `content` | String | Burmese post body |
| `image_key` | String? | Object-storage key |
| `image_url` | String? | Delivery URL |
| `status` | String | Workflow status (default: "queued") |
| `weekly_cycle_key` | String | Unique identifier for weekly cycle |
| `approved_at` | DateTime? | Approval timestamp |
| `published_at` | DateTime? | Publishing timestamp |
| `facebook_post_id` | String? | Facebook's returned post ID |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

**Constraints:**
- `weekly_cycle_key` must be unique to prevent duplicate drafts

#### 3. `generation_logs`
Records AI provider calls for content generation and review.

| Column | Type | Description |
|--------|------|-------------|
| `id` | String (CUID) | Primary key |
| `post_id` | String | Foreign key to posts table |
| `provider` | String | Provider name (e.g., "gemini") |
| `model` | String | Model name |
| `agent_name` | String | Agent identifier (content-creator, content-reviewer) |
| `prompt_version` | String? | Prompt version identifier |
| `status` | String | Success or failure |
| `duration` | Int? | Request duration in milliseconds |
| `error_message` | String? | Sanitized error details |
| `created_at` | DateTime | Creation timestamp |

**Cascade delete:** Deletes when associated post is deleted.

#### 4. `publishing_logs`
Records Facebook publishing attempts and results.

| Column | Type | Description |
|--------|------|-------------|
| `id` | String (CUID) | Primary key |
| `post_id` | String | Foreign key to posts table |
| `attempt_at` | DateTime | Attempt timestamp |
| `status` | String | Success or failure |
| `facebook_response` | String? | Sanitized Facebook API response |
| `error_message` | String? | Sanitized error details |

**Cascade delete:** Deletes when associated post is deleted.

## Post Status Flow

The `posts.status` field follows this workflow:

```
queued
  ↓
generating_text
  ↓
reviewing
  ↓ (may loop back to generating_text for revision, max 2 times)
generating_image
  ↓
pending_approval
  ↓
approved
  ↓
publishing
  ↓
published
```

Alternative statuses:
- `rejected` - Human rejected the draft
- `failed` - System error occurred

## Naming Convention

All database field names follow **snake_case** convention:
- Prisma model properties: `snake_case`
- Database column names: `snake_case` (via `@map()`)
- Application code uses TypeScript properties in `snake_case`

Example:
```typescript
// Prisma model property
model Post {
  weekly_cycle_key String @unique @map("weekly_cycle_key")
}

// Application code
const post = await prisma.post.create({
  data: {
    weekly_cycle_key: `week-${date}`,
  },
});
```

## Database Commands

### Generate Prisma Client
```bash
npm run db:generate
```

### Create Migration
```bash
npm run db:migrate
```

### Open Prisma Studio
```bash
npm run db:studio
```

### Seed Database
```bash
npm run db:seed
```

## Testing

A comprehensive test suite is available in `prisma/test-db.ts` that verifies:

1. ✅ Topic creation with snake_case fields
2. ✅ Post creation with foreign key relations
3. ✅ Generation log creation
4. ✅ Publishing log creation
5. ✅ Post updates with all snake_case fields
6. ✅ Topic updates with `used_at` field
7. ✅ Queries with relations (includes)
8. ✅ `weekly_cycle_key` uniqueness constraint
9. ✅ Cascade delete operations

Run the test:
```bash
npx tsx prisma/test-db.ts
```

## Seeding

The seed script (`prisma/seed.ts`) populates the database with 5 sample Burmese AI/technology topics:

1. AI Agents များဆိုတာဘာလဲ (Artificial Intelligence)
2. Generative AI ၏ အနာဂတ် (Generative AI)
3. Web Development Trends 2024 (Web Development)
4. Cybersecurity အခြေခံများ (Cybersecurity)
5. Cloud Computing ၏ အကျိုးကျေးဇူးများ (Cloud Computing)

## Acceptance Criteria

✅ All acceptance criteria from plan.md Phase 2 met:

- [x] Migrations run successfully against Neon PostgreSQL
- [x] Topics and posts can be created and retrieved
- [x] Status transitions are validated
- [x] Repeated generation requests for the same weekly cycle cannot create duplicate drafts (enforced by unique constraint on `weekly_cycle_key`)
- [x] All fields follow snake_case naming convention
- [x] Foreign key relationships work correctly
- [x] Cascade deletes work for logs when posts are deleted
- [x] Timestamps are automatically managed

## Next Steps

Proceed to **Phase 3 - Topic Management**:
- Build topic management UI
- Implement CRUD operations for topics
- Add topic selection logic for content generation
- Prevent recently used topics from being selected again
