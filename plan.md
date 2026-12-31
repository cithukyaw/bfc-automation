# Implementation Plan: Weekly Burmese Facebook Content Automation

## 1. Project Overview

Build a personal application that prepares and publishes one Burmese-language AI/technology post per week to an existing Facebook Page.

The workflow is:

1. Select a topic from a curated topic list.
2. Generate a Burmese post and an image-generation prompt.
3. Review the draft for language quality, readability, and factual concerns.
4. Generate and store a matching image.
5. Present the draft for human approval.
6. Publish only after explicit approval.
7. Record results and prevent duplicate generation or publishing.

**Human approval is mandatory.** The weekly automation creates drafts; it must never publish an unapproved draft.

## 2. Recommended Technology Stack

| Area | Technology | Responsibility |
|---|---|---|
| Application | Next.js App Router + TypeScript | Dashboard, API routes, workflow |
| Hosting | Vercel Hobby | Host the personal application and scheduled endpoint |
| Database | Neon PostgreSQL | Topics, posts, statuses, and logs |
| ORM | Prisma or Drizzle | Database access and migrations |
| Text generation | Google Gemini API | Content Creator and Content Reviewer agents |
| Image generation | An image-generation API selected after testing | Create a relevant illustration |
| Image storage | Cloudflare R2 or another object-storage provider | Store generated image files |
| Publishing | Meta Graph API | Publish approved content |
| Source control | GitHub | Version control and Vercel deployment |

Keep all API keys, database credentials, Facebook tokens, and cron secrets in server-side environment variables. Never expose them to browser code or commit them to Git.

### Plan and provider constraints

- Vercel Hobby is intended for personal, non-commercial use. Confirm that the intended use remains within its terms.
- Free-tier quotas, model availability, and pricing can change. Verify current limits before depending on a provider.
- Check current Vercel Cron timing and function execution limits. Keep scheduled requests short.
- Do not depend on a server process staying alive between requests. Persist workflow state in PostgreSQL.
- Store generated images in object storage, not on the Vercel function's local filesystem.
- Confirm Meta permissions, Page access, token requirements, and app review requirements before implementation.

## 3. How Many AI Agents?

**Start with two actual AI agents.** This is sufficient for one post per week. Add a third agent only if topic research and content planning become substantial.

### Agent 1 — Content Creator (required)

Responsibilities:

- Select one suitable, unused topic from the curated topic database.
- Consider the Page's audience and Burmese writing guidelines.
- Generate an engaging Burmese Unicode Facebook post.
- Produce a separate image-generation prompt.
- Return structured JSON, for example:

```json
{
  "topic_id": 12,
  "title": "AI Agents ဆိုတာဘာလဲ",
  "content": "Burmese Facebook caption...",
  "hashtags": ["#AI", "#Technology"],
  "image_prompt": "A clean, modern editorial illustration about AI agents..."
}
```

The Creator should use curated topics initially rather than autonomously browsing trends. For current or factual claims, include source references or mark claims that need human verification.

### Agent 2 — Content Reviewer (required)

Responsibilities:

- Check Burmese spelling, grammar, and natural sentence construction.
- Check clarity, readability, tone, and relevance.
- Identify repetition and unsupported claims.
- Check whether technical explanations are plausible and appropriately qualified.
- Return structured feedback, for example:

```json
{
  "decision": "revise",
  "issues": [
    "A technical claim needs a source.",
    "The opening paragraph is difficult to follow."
  ],
  "suggestions": [
    "Simplify the explanation of the technical term."
  ]
}
```

The Reviewer is an editorial assistant, not an authoritative fact-checker. Human review remains required. Use a maximum of two revision attempts between the Creator and Reviewer. If the draft still has issues, save it for manual attention rather than making repeated model calls.

### Optional Agent 3 — Topic Planner (future enhancement)

Add this only when the curated topic list is no longer sufficient.

Possible responsibilities:

- Research AI and technology developments.
- Suggest new topics and content angles.
- Identify trends and avoid repetitive subjects.
- Propose a longer-term content calendar.
- Provide source links for human verification.

This agent is not required for the first release.

### Components that should be ordinary services, not agents

| Component | Implementation | Why it is not an AI agent |
|---|---|---|
| Image Generator | Provider API service | Executes a prompt and returns an image |
| Facebook Publisher | Meta Graph API service | Performs a defined publishing operation |
| Scheduler | Vercel Cron | Triggers a workflow at a scheduled time |
| Workflow Orchestrator | TypeScript service/functions | Controls order, retries, and state transitions |

Do not use an LLM to decide whether an unapproved post may be published. Enforce approval in application code and the database.

## 4. High-Level Architecture

```text
                  Vercel Cron
                      |
                      v
          Protected Next.js API endpoint
                      |
                      v
             Workflow Orchestrator
                      |
              Select curated topic
                      |
                      v
           Agent 1: Content Creator
             |                |
             |                +--> Image-generation prompt
             v
          Draft text
             |
             v
          Agent 2: Content Reviewer
             |
       +-----+------------------+
       |                        |
   Revise (max 2)          Pass / needs
       |                  human attention
       v                        |
   Creator again                |
                                v
                       Image generation API
                                |
                                v
                          Object Storage
                                |
                                v
                        Neon PostgreSQL
                                |
                                v
                         Review Dashboard
                                |
                         Human approval
                                |
                                v
                       Facebook Publisher
                                |
                                v
                       Existing Facebook Page
```

The scheduled endpoint should initiate or advance draft generation. The dashboard handles review, editing, approval, and publishing.

## 5. Phase-by-Phase Implementation

## Phase 0 — Validate External Services

**Goal:** Confirm that the providers work and that the project can stay within the intended budget.

Tasks:

1. Create a Vercel account and connect a GitHub repository.
2. Create a Neon PostgreSQL project.
3. Create a Google AI Studio API key.
4. Test Gemini with at least 10 Burmese AI/technology prompts.
5. Compare at least two image-generation options for quality, price, API access, and quotas.
6. Create a Cloudflare R2 bucket if R2 is selected.
7. Configure a Meta developer app and verify access to the existing Facebook Page.
8. Confirm the required Meta permissions and publishing eligibility.
9. Record current free-tier limits and likely costs.

**Acceptance criteria:**

- A test Next.js deployment works on Vercel.
- The application can connect to Neon.
- Gemini produces acceptable Burmese text.
- An image API generates an acceptable illustration.
- A test image can be uploaded and retrieved from object storage.
- The Meta app can access the target Page and has a viable publishing path.

Do not proceed until the text, image, and Facebook API tests succeed.

## Phase 1 — Project Foundation

**Goal:** Create the application and establish deployment.

Tasks:

1. Create a Next.js App Router project using TypeScript.
2. Configure linting, formatting, and environment-variable validation.
3. Connect the application to Neon PostgreSQL.
4. Add Prisma or Drizzle and configure migrations.
5. Deploy the initial application to Vercel.
6. Add protected admin authentication.
7. Add a health-check endpoint that does not expose secrets.
8. Configure local and production environment variables separately.

Suggested structure:

```text
src/
  app/
    (admin)/
      dashboard/
      posts/
      topics/
    api/
      cron/
        generate/
      posts/
        [id]/
          approve/
          publish/
  components/
  lib/
    auth/
    db/
    validation/
  server/
    agents/
      content-creator.ts
      content-reviewer.ts
    providers/
      gemini.ts
      image-generator.ts
    services/
      facebook-publisher.ts
      object-storage.ts
    workflows/
      generate-weekly-post.ts
prisma/
  schema.prisma
```

Adjust the structure to the selected ORM and authentication approach.

**Acceptance criteria:**

- The app deploys successfully.
- Admin-only pages require authentication.
- The production app can read and write a test database record.
- Secrets are not present in the client bundle or Git repository.

## Phase 2 — Database Design

**Goal:** Store topics, posts, image metadata, and workflow history.

### `topics`

| Column | Purpose |
|---|---|
| `id` | Primary key |
| `title` | Topic title |
| `description` | Brief topic description |
| `category` | AI, software, cybersecurity, technology, etc. |
| `status` | Available, used, archived |
| `used_at` | When the topic was used |
| `created_at` | Creation timestamp |

### `posts`

| Column | Purpose |
|---|---|
| `id` | Primary key |
| `topic_id` | Related topic |
| `title` | Post title |
| `content` | Burmese post body |
| `image_key` | Object-storage key |
| `image_url` | Delivery URL, if used |
| `status` | Workflow status |
| `weekly_cycle_key` | Unique identifier for the weekly generation cycle |
| `approved_at` | Approval timestamp |
| `published_at` | Actual publishing timestamp |
| `facebook_post_id` | Facebook's returned post ID |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

### `generation_logs`

Record provider, model, agent name, prompt version, request status, duration, and sanitized error details. Do not store API secrets.

### `publishing_logs`

Record post ID, attempt time, result, Facebook response identifiers, and sanitized error details.

### Suggested post statuses

```text
queued
generating_text
reviewing
generating_image
pending_approval
approved
publishing
published
rejected
failed
```

Use database constraints and transactions where appropriate. Enforce uniqueness for `weekly_cycle_key` so schedule retries cannot create duplicate drafts for the same weekly cycle.

**Acceptance criteria:**

- Migrations run successfully against Neon.
- Topics and posts can be created and retrieved.
- Status transitions are validated.
- Repeated generation requests for the same weekly cycle do not create duplicate drafts.

## Phase 3 — Topic Management

**Goal:** Start with curated topics rather than autonomous trend discovery.

Tasks:

1. Build a topic-management page.
2. Allow adding, editing, archiving, and categorizing topics.
3. Seed approximately 20–30 AI and technology topics.
4. Avoid selecting recently used topics unless explicitly allowed.
5. Save the selected topic against the draft before generation begins.

Example categories:

- Artificial intelligence
- Generative AI
- Software development
- Web development
- Cybersecurity
- Cloud computing
- Productivity tools
- Technology explainers

**Acceptance criteria:**

- Topics can be managed through the dashboard.
- The workflow can select an unused topic.
- A topic is not accidentally assigned to multiple drafts for the same weekly cycle.

## Phase 4 — Implement the Content Creator Agent

**Goal:** Generate useful, natural Burmese-language Facebook content.

Tasks:

1. Define a typed agent interface and input/output schemas.
2. Implement the Gemini provider behind a reusable service.
3. Create the Content Creator agent.
4. Keep prompts in version-controlled files or versioned prompt modules.
5. Supply the selected topic, audience, Page guidelines, recent topics, and writing rules.
6. Generate structured output containing title, post body, hashtags, and image prompt.
7. Require natural Burmese Unicode, not literal translations.
8. Explain technical terms in accessible Burmese.
9. Use an engaging opening and short readable paragraphs.
10. Avoid fabricated statistics, unsupported claims, and invented quotations.
11. Require source references or mark claims for human verification when the topic involves current or factual information.
12. Save content, model name, prompt version, and usage metadata.

**Acceptance criteria:**

- A test set of at least 10 prompts produces acceptable Burmese drafts.
- Drafts use Unicode consistently.
- Structured output is validated before saving.
- Provider failures and malformed responses are recorded without losing the workflow.

## Phase 5 — Implement the Content Reviewer Agent

**Goal:** Review drafts and provide actionable revision feedback.

Tasks:

1. Define a typed reviewer input/output schema.
2. Implement the Reviewer using Gemini.
3. Supply the draft, topic, writing guidelines, and source notes.
4. Check Burmese spelling, grammar, naturalness, clarity, tone, and relevance.
5. Identify repetition and unsupported claims.
6. Return a structured decision: `pass`, `revise`, or `needs_human_attention`.
7. If revision is requested, send the feedback to the Creator.
8. Limit the Creator/Reviewer revision loop to two attempts.
9. If issues remain, save the draft for manual attention.
10. Store review feedback and model/prompt metadata.

The Reviewer must not be treated as an authoritative fact-checker. Human approval remains mandatory.

**Acceptance criteria:**

- Reviewer responses validate against the expected schema.
- Revision feedback can be passed back to the Creator.
- The revision limit is enforced.
- Drafts with unresolved concerns are not silently marked as ready.

## Phase 6 — Image Generation and Storage

**Goal:** Generate a relevant illustration and store it reliably.

Tasks:

1. Define an image-provider interface.
2. Implement the selected image-generation API.
3. Use the Creator's image prompt, with optional human editing.
4. Prefer clean illustrations suitable for a Facebook feed.
5. Instruct the image model not to include embedded text, logos, or watermarks.
6. Generate the image.
7. Upload it to Cloudflare R2 or the selected object-storage provider.
8. Save the storage key and delivery URL.
9. Handle image-generation and upload failures independently so the text draft is not lost.
10. Provide an image-regeneration action in the dashboard.

Check the provider's usage rights, content rules, rate limits, and pricing.

**Acceptance criteria:**

- Each completed draft can display its associated image.
- Images remain accessible after deployments.
- Failed image generation can be retried without creating duplicate posts.
- The reviewer can request a replacement image.

## Phase 7 — Post Management, Review and Approval Dashboard

**Goal:** Make human approval the required gate before publishing.

Pages and features:

1. Dashboard showing pending, approved, published, and failed counts.
2. Post list with status and date filters.
3. Post editor for title and Burmese content.
4. Image preview and regeneration.
5. Preview approximating a Facebook post.
6. Approve and reject actions.
7. Publish-now action for approved posts.
8. Generation and publishing history.

Security and workflow rules:

- Only authenticated administrators can access the dashboard.
- Only approved posts can be published.
- Editing an approved post returns it to `pending_approval`.
- Rejected posts cannot be published.
- Publishing requires an explicit user action.
- Protect state-changing endpoints against unauthorized requests and CSRF where applicable.

**Acceptance criteria:**

- Administrator can review and edit text and images.
- Approval is recorded with a timestamp.
- Unapproved or rejected posts cannot be published through the API.
- Changes after approval require approval again.

## Phase 8 — Facebook Page Publishing

**Goal:** Publish an approved post to the existing Facebook Page.

Tasks:

1. Configure the Meta developer app.
2. Obtain the appropriate Page access token.
3. Verify Page access and required publishing permissions.
4. Implement a server-side Facebook publishing service.
5. Publish the post text and image using the supported Graph API endpoint.
6. Save the returned Facebook post ID.
7. Mark the post as `published` only after confirming success.
8. Record errors and provide a safe retry path.
9. Provide a link to the published post when the API returns enough information.

Safeguards:

- Never expose the Page access token in browser code.
- Detect token expiry and provide a replacement process.
- Prevent duplicate publishing if a request times out after Facebook may have accepted it. Check the publishing state and available identifiers before retrying.
- Confirm current Meta permissions and app requirements for the Page and account.

**Acceptance criteria:**

- An approved test post can be published to the correct Page.
- The Facebook post ID is saved.
- Failed requests are visible in the dashboard.
- Retrying an uncertain request does not blindly publish a duplicate.

## Phase 9 — Weekly Automation

**Goal:** Generate one draft per week without a continuously running server.

Tasks:

1. Configure a Vercel scheduled invocation for the weekly generation endpoint.
2. Use the `Asia/Yangon` timezone if supported by the selected scheduling configuration; otherwise calculate and document the UTC schedule.
3. Protect the endpoint with a long, randomly generated secret.
4. Validate the secret on every invocation.
5. Make the workflow idempotent using `weekly_cycle_key` and a database uniqueness constraint.
6. Have the endpoint create or resume a workflow rather than perform every slow operation in one request.
7. Keep each function invocation within current Vercel execution limits.
8. Persist each workflow stage and continue through separate requests or a suitable orchestration mechanism if needed.
9. Add a manual “Generate draft now” action.
10. Show the last successful generation and next expected run in the dashboard.

Suggested flow:

```text
Scheduled trigger
      |
      v
Check existing weekly draft
      |
      +---- Already exists? ----> Stop safely
      |
      v
Select curated topic
      |
      v
Content Creator Agent
      |
      v
Content Reviewer Agent
      |
      +---- Revise? ----> Creator (maximum 2 revisions)
      |
      v
Generate and store image
      |
      v
Set status: pending_approval
      |
      v
Wait for human approval
```

Do not automatically publish as part of scheduled generation.

**Acceptance criteria:**

- At most one draft is created per weekly cycle.
- Repeated schedule invocations are safe.
- Workflow can recover from an interrupted stage.
- A draft is never published without explicit approval.

## Phase 10 — Notifications and Operational Reliability

**Goal:** Make drafts and failures visible.

Tasks:

1. Show pending-approval indicators in the dashboard.
2. Optionally send an email or other notification when a draft is ready.
3. Record provider errors and failed workflow stages.
4. Add retry controls for recoverable failures.
5. Log text and image API usage.
6. Monitor Vercel usage, Neon storage/compute, and object-storage usage.
7. Periodically export a PostgreSQL backup.
8. Document API-key and Facebook-token rotation.

**Acceptance criteria:**

- Administrator can identify pending drafts and failed jobs.
- Errors provide useful troubleshooting information without exposing secrets.
- Database backups can be restored in a test environment.

## Phase 11 — Testing and Launch

**Goal:** Validate the complete workflow before relying on the weekly schedule.

Test cases:

- Successful content generation.
- Poor or malformed Burmese output.
- Gemini API rate limit or outage.
- Reviewer requests a revision.
- Reviewer still finds issues after the revision limit.
- Image-generation failure.
- Object-storage upload failure.
- Database connection failure.
- Repeated scheduled invocation.
- Unauthorized scheduled invocation.
- Attempt to publish an unapproved post.
- Facebook token expiry or permission failure.
- Facebook publishing timeout and retry.
- Editing an approved post.
- Regenerating an image.
- Manual draft generation.

Launch checklist:

- [ ] Production environment variables configured.
- [ ] Admin authentication enabled.
- [ ] Database migrations applied.
- [ ] Meta Page publishing tested.
- [ ] Content Creator tested with Burmese prompts.
- [ ] Content Reviewer and revision limit tested.
- [ ] Image generation and storage tested.
- [ ] Scheduled endpoint protected.
- [ ] Duplicate-generation protection tested.
- [ ] Approval gate tested.
- [ ] Database backup procedure documented.
- [ ] First weekly draft reviewed manually.

## 6. Recommended Development Order

| Order | Deliverable | Priority |
|---:|---|---|
| 1 | Verify Gemini, image API, Neon, and Facebook access | Critical |
| 2 | Next.js project and Vercel deployment | Critical |
| 3 | PostgreSQL schema and topic management | High |
| 4 | Content Creator Agent | Critical |
| 5 | Content Reviewer Agent and revision loop | Critical |
| 6 | Image generation and storage | High |
| 7 | Review and approval dashboard | Critical |
| 8 | Facebook publishing | Critical |
| 9 | Weekly scheduling and idempotency | Critical |
| 10 | Notifications, retries, and monitoring | Medium |
| 11 | Optional Topic Planner Agent | Low / future |

## 7. Features to Defer

Avoid making the first version unnecessarily complex.

Do not initially build:

- Autonomous trend/news discovery.
- A separate Topic Planner agent.
- Multiple Facebook Pages.
- Multi-user roles and subscription billing.
- Automatic publishing without approval.
- Complex analytics.
- A general-purpose content calendar.
- Custom queue infrastructure unless the workflow outgrows Vercel's execution model.

Start with two AI agents, a curated topic list, and one dependable generation pipeline.

## 8. Definition of Done

The first version is complete when:

1. A weekly scheduled trigger creates one Burmese AI/technology post draft.
2. The Content Creator generates a caption and image prompt.
3. The Content Reviewer checks the draft and can request a limited revision.
4. The draft has a relevant generated image.
5. The draft and image remain available after deployments.
6. The administrator can review and edit the content.
7. Nothing is published until the administrator explicitly approves and publishes it.
8. The Facebook Page receives the approved post.
9. The system records publishing results and avoids duplicate posts on retries.
10. Failures can be diagnosed and recovered from through the dashboard.

**Guiding principle:** Build a dependable weekly content workflow first. Two focused AI agents are enough for the first release. Add autonomous topic research only after the basic generation, review, and publishing cycle has worked reliably for several weeks.
