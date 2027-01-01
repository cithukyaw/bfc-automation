# BFC Automation - Documentation Index

## Project Documentation

This folder contains comprehensive documentation for the Burmese Facebook Content Automation project.

---

## Implementation Plan

**📄 [plan.md](./plan.md)** - Complete project plan with 11 phases, technology stack, architecture, and implementation roadmap.

---

## Phase Completion Reports

### ✅ Phase 0: Validation (Completed)
- External services validated
- Gemini API tested with Burmese content
- Database connection verified

### ✅ Phase 1: Project Foundation (Completed)
**📄 [phase1-completion-report.md](./phase1-completion-report.md)**
- Next.js App Router + TypeScript
- NextAuth.js authentication
- Environment variable validation
- Vercel deployment ready

### ✅ Phase 2: Database Design (Completed)
**📄 [phase2-completion-report.md](./phase2-completion-report.md)**
- PostgreSQL schema with Prisma ORM
- Tables: topics, posts, generation_logs, publishing_logs
- Workflow status tracking
- Weekly cycle uniqueness constraints

### ✅ Phase 3: Topic Management (Completed)
**📄 [phase3-completion-report.md](./phase3-completion-report.md)**
- Topic CRUD operations
- Dashboard interface
- 25+ AI/technology topics seeded
- Topic selection logic to avoid repetition

### ✅ Phase 4: Content Creator Agent (Completed)
**📄 [phase4-completion-report.md](./phase4-completion-report.md)**
- Gemini API integration
- Burmese content generation agent
- Versioned prompts and schema validation
- JSON structured output with hashtags and image prompts
- Comprehensive metadata logging

### ✅ Phase 5: Content Reviewer Agent (Completed)
**📄 [phase5-completion-report.md](./phase5-completion-report.md)** ⭐
**📄 [phase5-implementation.md](./phase5-implementation.md)**
- Content Reviewer agent with Burmese language evaluation
- Workflow with revision loop (maximum 2 attempts)
- Three decision types: pass, revise, needs_human_attention
- Review logs with issues, suggestions, and feedback
- Schema validation on all outputs
- Error handling without data loss

---

## Upcoming Phases

### 🔜 Phase 6: Image Generation and Storage
- Image generation API integration
- Cloudflare R2 object storage
- Image regeneration capability
- Image-text draft linking

### 🔜 Phase 7: Post Management, Review and Approval Dashboard
- Review dashboard with post editor
- Image preview and regeneration
- Approval workflow with state management
- Generation and publishing history

### 🟡 Phase 8: Facebook Page Publishing (implemented; live test pending)
- Server-side Meta Graph API integration
- Page access token configuration and expiry guidance
- Publishing with text and image
- Duplicate prevention and explicit reconciliation before uncertain retries

### 🔜 Phase 9: Weekly Automation
- Vercel Cron scheduled generation
- Idempotent workflow with cycle keys
- Manual trigger capability
- Status monitoring

### 🔜 Phase 10: Notifications and Operational Reliability
- Dashboard notifications
- Error logging and retry controls
- Usage monitoring
- Backup procedures

### 🔜 Phase 11: Testing and Launch
- End-to-end testing
- Failure scenario coverage
- Launch checklist completion

---

## Technical Documentation

### Architecture

```
Vercel Cron Scheduler
       ↓
Protected API Endpoint (/api/cron/generate)
       ↓
Workflow Orchestrator (generate-weekly-post.ts)
       ↓
  ┌────┴─────┐
  ↓          ↓
Content   Content
Creator  Reviewer
(Agent)   (Agent)
       ↓
  Review Loop
  (Max 2 Attempts)
       ↓
  Image Generation
       ↓
  Object Storage (R2)
       ↓
  Neon PostgreSQL
       ↓
  Review Dashboard
       ↓
  Human Approval
       ↓
Facebook Graph API
       ↓
Facebook Page
```

### Technology Stack

| Component | Technology | Status |
|---|---|---|
| Framework | Next.js 16 (App Router) | ✅ |
| Language | TypeScript | ✅ |
| Database | Neon PostgreSQL | ✅ |
| ORM | Prisma | ✅ |
| Authentication | NextAuth.js | ✅ |
| Text AI | Google Gemini (gemini-3.8-flash) | ✅ |
| Image AI | TBD (Phase 6) | 🔜 |
| Object Storage | Cloudflare R2 | 🔜 |
| Hosting | Vercel | ✅ |
| Publishing | Meta Graph API | 🟡 Implemented (live test pending) |

### Current Features

✅ **User Authentication**
- NextAuth.js with credential provider
- Protected admin routes
- Session management

✅ **Topic Management**
- CRUD operations for content topics
- Category organization
- Status tracking (available, used, archived)
- Recently-used filtering

✅ **Content Creator Agent**
- Burmese language post generation
- Technical term explanations
- Engaging opening sentences
- Hashtag generation
- Image prompt creation
- Source reference tracking

✅ **Content Reviewer Agent**
- Burmese spelling and grammar checks
- Naturalness evaluation
- Clarity and tone assessment
- Unsupported claims identification
- Structured feedback (issues, suggestions)
- Three decision types with workflow integration

✅ **Generation Workflow**
- Topic selection with deduplication
- Creator-Reviewer revision loop
- Maximum 2 revision attempts
- Automatic status transitions
- Comprehensive logging

✅ **Database Tracking**
- Topics with usage timestamps
- Posts with workflow status
- Generation logs (agent, model, tokens, duration)
- Review logs (decision, issues, suggestions, feedback)
- Weekly cycle uniqueness

---

## Development

### Environment Setup

```bash
# Install dependencies
npm install

# Setup database
npx prisma generate
npx prisma migrate deploy

# Run development server
npm run dev
```

### Testing Endpoints

```bash
# Check current week
curl http://localhost:3001/api/test/generate-post

# Generate test post
curl -X POST http://localhost:3001/api/test/generate-post \
  -H "Content-Type: application/json" \
  -d '{"weeklyCycleKey": "TEST-2026-W01"}'
```

### Database Management

```bash
# Open Prisma Studio
npx prisma studio

# Create migration
npx prisma migrate dev --name migration_name

# Check results
npx tsx scripts/check-phase5-results.ts
npx tsx scripts/view-successful-post.ts
```

---

## Project Status

**Current Phase:** Phase 5 Complete ✅
**Next Phase:** Phase 6 - Image Generation and Storage
**Overall Progress:** 5 / 11 phases (45%)

**Core Automation Status:**
- ✅ Topic management
- ✅ Content generation (Burmese)
- ✅ Content review (with revision loop)
- 🔜 Image generation
- 🔜 Human approval dashboard
- 🔜 Facebook publishing
- 🔜 Weekly scheduling

---

## Documentation Standards

Each phase completion report includes:
- Executive summary
- Implementation deliverables
- Test results with evidence
- Verification checklist
- Performance metrics
- Known limitations
- Integration status
- Files created/modified
- Developer notes

---

## Contact & Support

**Project Type:** Personal automation tool
**Primary Language:** Burmese (မြန်မာဘာသာ)
**Content Focus:** AI and technology topics
**Target Platform:** Facebook Page

---

## Quick Links

- **Implementation Plan:** [plan.md](./plan.md)
- **Latest Completion Report:** [phase5-completion-report.md](./phase5-completion-report.md)
- **Phase 5 Implementation:** [phase5-implementation.md](./phase5-implementation.md)
- **Phase 4 Report:** [phase4-completion-report.md](./phase4-completion-report.md)
- **Phase 3 Report:** [phase3-completion-report.md](./phase3-completion-report.md)
- **Phase 2 Report:** [phase2-completion-report.md](./phase2-completion-report.md)
- **Phase 1 Report:** [phase1-completion-report.md](./phase1-completion-report.md)

---

**Last Updated:** December 31, 2026
**Documentation Version:** 1.5.0
