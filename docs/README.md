# BFC Automation Documentation

Documentation for the Weekly Burmese Facebook Content Automation project.

## Overview

This system generates one AI/technology post per week in Burmese for Facebook, with mandatory human approval before publishing.

## Implementation Phases

| Phase | Status | Documentation |
|-------|--------|---------------|
| Phase 0 | ✅ Complete | Validate external services |
| Phase 1 | ✅ Complete | Project foundation |
| Phase 2 | ✅ Complete | Database design |
| Phase 3 | ✅ Complete | Topic management |
| **Phase 4** | **✅ Complete** | **Content Creator Agent** |
| Phase 5 | 🔄 Next | Content Reviewer Agent |
| Phase 6 | 📋 Planned | Image generation |
| Phase 7 | 📋 Planned | Review dashboard |
| Phase 8 | 📋 Planned | Facebook publishing |
| Phase 9 | 📋 Planned | Weekly automation |
| Phase 10 | 📋 Planned | Notifications |
| Phase 11 | 📋 Planned | Testing and launch |

## Phase 4: Content Creator Agent

### Quick Start

1. **Get API Key**: [Google AI Studio](https://aistudio.google.com/app/apikey)
2. **Configure**: Add `GOOGLE_AI_API_KEY` to `.env.local`
3. **Test**: `curl http://localhost:3001/api/test-creator`

### Documentation

- **[Content Creator Agent](./content-creator-agent.md)** - Full technical documentation
- **[Phase 4 Setup Guide](./phase-4-setup.md)** - Step-by-step setup instructions
- **[Phase 4 Verification](./phase-4-verification.md)** - Contract compliance checklist

### Key Features

- ✅ Natural Burmese-language content generation
- ✅ Structured JSON output with validation
- ✅ Type-safe schemas (Zod + TypeScript)
- ✅ Version-controlled prompts
- ✅ Comprehensive error handling
- ✅ Generation metadata logging
- ✅ Test endpoint for validation

### Architecture

```
Content Creator Agent
├─ System Prompt (version-controlled)
├─ Gemini Provider (reusable)
├─ Schema Validation (Zod)
└─ Database Logging
```

### Files Added in Phase 4

```
├── app/api/test-creator/route.ts
├── docs/
│   ├── content-creator-agent.md
│   ├── phase-4-setup.md
│   └── phase-4-verification.md
├── lib/validation/agent-schemas.ts
└── server/
    ├── agents/
    │   ├── content-creator.ts
    │   └── prompts/content-creator.txt
    └── providers/gemini.ts
```

## Project Structure

```
bfc-automation/
├── app/                    # Next.js App Router
│   ├── (admin)/           # Protected admin pages
│   │   ├── dashboard/
│   │   ├── posts/
│   │   └── topics/
│   └── api/               # API routes
│       ├── auth/
│       ├── health/
│       ├── topics/
│       └── test-creator/  # Phase 4: Test endpoint
├── components/            # React components
├── docs/                  # Documentation (you are here)
├── lib/                   # Shared utilities
│   ├── auth/             # NextAuth configuration
│   ├── db/               # Prisma client
│   └── validation/       # Zod schemas
├── prisma/               # Database schema & migrations
├── scripts/              # Setup scripts
└── server/               # Server-side services
    ├── agents/           # AI agents
    │   ├── content-creator.ts
    │   └── prompts/      # Version-controlled prompts
    ├── providers/        # External API integrations
    │   └── gemini.ts
    └── services/         # Business logic
```

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Framework | Next.js 15 App Router + TypeScript |
| Database | Neon PostgreSQL + Prisma ORM |
| Authentication | NextAuth.js |
| Validation | Zod |
| AI Provider | Google Gemini API |
| Hosting | Vercel (planned) |
| Image Storage | Cloudflare R2 (planned) |
| Publishing | Meta Graph API (planned) |

## Environment Variables

Required for Phase 4:

```bash
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3001"
NEXTAUTH_SECRET="..."

# Admin
ADMIN_USERNAME="admin"
ADMIN_PASSWORD_HASH="..."

# AI Provider (Phase 4)
GOOGLE_AI_API_KEY="..."
```

See `.env.example` for full list.

## Database Schema

### Core Tables

- **topics** - Curated content topics
- **posts** - Generated posts and their status
- **generation_logs** - AI provider call logs
- **publishing_logs** - Facebook API call logs

See `prisma/schema.prisma` for complete schema.

## Development

### Commands

```bash
# Development
npm run dev              # Start dev server (port 3001)

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema changes
npm run db:migrate       # Create migration
npm run db:studio        # Open Prisma Studio
npm run db:seed          # Seed database

# Build & Deploy
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
```

### Testing

```bash
# Type checking
npx tsc --noEmit

# Test Content Creator (Phase 4)
curl http://localhost:3001/api/test-creator

# Test with specific topic
curl http://localhost:3001/api/test-creator?topicId=<topic-id>
```

## Workflow Overview

```
┌─────────────────────────────────────────────────┐
│          Weekly Scheduled Trigger               │
│              (Vercel Cron)                      │
└──────────────────┬──────────────────────────────┘
                   │
                   v
         ┌─────────────────────┐
         │  Select Topic       │
         │  (from database)    │
         └─────────┬───────────┘
                   │
                   v
         ┌─────────────────────┐
         │ Content Creator     │◄── Phase 4 (Complete)
         │ (Gemini API)        │
         └─────────┬───────────┘
                   │
                   v
         ┌─────────────────────┐
         │ Content Reviewer    │◄── Phase 5 (Next)
         │ (validate quality)  │
         └─────────┬───────────┘
                   │
                   v
         ┌─────────────────────┐
         │ Generate Image      │◄── Phase 6 (Planned)
         │ (image API)         │
         └─────────┬───────────┘
                   │
                   v
         ┌─────────────────────┐
         │ Human Review        │◄── Phase 7 (Planned)
         │ (dashboard)         │
         └─────────┬───────────┘
                   │
              [Approve?]
                   │
                   v
         ┌─────────────────────┐
         │ Publish to Facebook │◄── Phase 8 (Planned)
         │ (Meta Graph API)    │
         └─────────────────────┘
```

## Contributing

This is a personal project. For questions or issues:

1. Check existing documentation
2. Review error logs in database
3. Test with provided endpoints
4. Verify environment configuration

## License

ISC

## Resources

- [Project Plan](../plan.md) - Complete implementation plan
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Google AI Studio](https://aistudio.google.com/)
- [Meta Graph API](https://developers.facebook.com/docs/graph-api)
