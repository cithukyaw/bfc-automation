# Phase 3: Topic Management

## Overview

Phase 3 implements a complete topic management system that allows curating, organizing, and tracking content topics for the weekly Burmese Facebook content automation.

## What Was Implemented

### 1. Database Schema
The topic schema (already defined in Phase 2) includes:
- **id**: Unique identifier
- **title**: Topic title (supports Burmese Unicode)
- **description**: Brief topic description
- **category**: Topic category (AI, software, cybersecurity, etc.)
- **status**: `available`, `used`, or `archived`
- **used_at**: Timestamp when topic was last used
- **created_at**: Creation timestamp

### 2. API Routes

#### GET /api/topics
Fetches all topics with optional filtering:
- Query params: `status`, `category`
- Returns topics with post counts
- Requires authentication

#### POST /api/topics
Creates a new topic:
- Body: `{ title, description, category }`
- Validates input with Zod
- Sets initial status as `available`
- Requires authentication

#### GET /api/topics/[id]
Fetches a single topic with associated posts:
- Returns topic details and related posts
- Requires authentication

#### PATCH /api/topics/[id]
Updates a topic:
- Body: `{ title?, description?, category?, status? }`
- Validates input with Zod
- Requires authentication

#### DELETE /api/topics/[id]
Deletes a topic:
- Only allows deletion if topic has no associated posts
- Suggests archiving if posts exist
- Requires authentication

### 3. User Interface

#### Topics Page (`/topics`)
- **Stats Dashboard**: Shows total, available, used, and archived topic counts
- **Filters**: Filter by status and category
- **Topic List**: Displays all topics with their details
- **Add Topic Button**: Opens modal to create new topics

#### Topic Card Component
Each topic card shows:
- Title and status badge
- Description (truncated to 2 lines)
- Category and post count
- Last used date (if applicable)
- Action buttons:
  - **Edit**: Modify topic details
  - **Archive**: Mark as archived (for available topics)
  - **Make Available**: Restore to available status (for used/archived topics)
  - **Delete**: Remove topic (only if no posts associated)

#### Add Topic Modal
- Form with title, category dropdown, and description textarea
- Predefined categories:
  - Artificial Intelligence
  - Generative AI
  - Software Development
  - Web Development
  - Cybersecurity
  - Cloud Computing
  - Productivity Tools
  - Technology Explainers
  - Machine Learning
  - Data Science
- Client-side validation
- Loading states and error handling

#### Edit Topic Modal
- Similar to Add Topic Modal but pre-populated with existing data
- Updates topic on submission

### 4. Topic Selection Service

Created `server/services/topic-selector.ts` with the following functions:

#### `selectUnusedTopic()`
Selects an available topic for content generation:
- Priority 1: Topics that have never been used (oldest first)
- Priority 2: Topics used longest ago
- Returns `null` if no available topics exist

#### `markTopicAsUsed(topicId)`
Marks a topic as used with the current timestamp:
- Updates status to `used`
- Sets `used_at` to current date/time

#### `hasAvailableTopics()`
Checks if any topics are available for selection

#### `getTopicStats()`
Returns topic statistics for dashboard display

### 5. Seed Data

Created a comprehensive seed script (`prisma/seed.ts`) with 31 Burmese-language topics across 8 categories:

**Artificial Intelligence** (4 topics)
- AI Agents များဆိုသည်မှာ ဘာလဲ
- Neural Networks များ အလုပ်လုပ်ပုံ
- AI Ethics နှင့် လူ့အဖွဲ့အစည်းအပေါ် သက်ရောက်မှု
- Machine Learning vs Deep Learning ခြားနားချက်

**Generative AI** (5 topics)
- ChatGPT နှင့် Large Language Models
- AI Image Generation Tools များ
- Prompt Engineering အခြေခံများ
- AI ဖြင့် Content Creation
- AI Code Assistants - GitHub Copilot နှင့် အခြားတို့

**Software Development** (5 topics)
- Clean Code ရေးသားခြင်း အခြေခံမူများ
- Version Control နှင့် Git အသုံးပြုပုံ
- API Design Best Practices
- Testing နည်းလမ်းများ - Unit, Integration, E2E
- Design Patterns များကို နားလည်ခြင်း

**Web Development** (4 topics)
- Modern Web Frameworks - React, Vue, Angular
- Responsive Web Design အခြေခံများ
- Web Performance Optimization
- Progressive Web Apps (PWAs)

**Cybersecurity** (4 topics)
- Web Security အခြေခံများ - OWASP Top 10
- Password Security နှင့် Authentication
- Phishing Attacks များကို သတိထားခြင်း
- Data Encryption အခြေခံများ

**Cloud Computing** (3 topics)
- Cloud Computing ဆိုတာ ဘာလဲ
- AWS, Azure, Google Cloud နှိုင်းယှဉ်ချက်
- Serverless Architecture များ

**Productivity Tools** (3 topics)
- Developer Productivity Tools များ
- VS Code Extensions များ
- Project Management Tools - Notion, Trello, Jira

**Technology Explainers** (3 topics)
- Blockchain Technology အခြေခံများ
- 5G Technology နှင့် Future of Connectivity
- Internet of Things (IoT) များ

## Usage

### Managing Topics

1. **View All Topics**
   - Navigate to `/topics`
   - See stats dashboard and topic list
   - Filter by status or category

2. **Add New Topic**
   - Click "Add Topic" button
   - Fill in title, category, and description
   - Use Burmese Unicode for title and description
   - Click "Add Topic" to save

3. **Edit Topic**
   - Click the edit icon on any topic card
   - Modify fields as needed
   - Click "Save Changes"

4. **Archive Topic**
   - Click the archive icon on available topics
   - Topic status changes to `archived`
   - Can be restored later

5. **Make Topic Available**
   - Click the check icon on used or archived topics
   - Topic becomes available for selection again

6. **Delete Topic**
   - Only available for topics with no associated posts
   - Click the delete icon
   - Confirm deletion

### Programmatic Usage

In the content generation workflow (Phase 4+), use the topic selector service:

```typescript
import { selectUnusedTopic, markTopicAsUsed } from "@/server/services/topic-selector";

// Select a topic for the weekly post
const topic = await selectUnusedTopic();

if (!topic) {
  throw new Error("No available topics found");
}

// Use the topic for content generation
// ...

// After successfully creating a draft, mark the topic as used
await markTopicAsUsed(topic.id);
```

## Security

- All API routes require authentication via NextAuth
- Only authenticated administrators can:
  - View topics
  - Create new topics
  - Edit topics
  - Change topic status
  - Delete topics
- Input validation with Zod schemas
- Protection against deletion of topics with associated posts

## Status Workflow

```
┌──────────┐
│ available│────┐
└──────────┘    │
     ▲          │ Selected and used
     │          │ for content
     │          ▼
     │     ┌────────┐
     │     │  used  │
     │     └────────┘
     │          │
     │          │
     │          ▼
┌────┴───────────────┐
│  Can be restored   │
│  to available via  │
│  UI action         │
└────────────────────┘

┌──────────┐
│ archived │◄─── Manually archived
└──────────┘     (can be restored)
```

## Acceptance Criteria ✓

All Phase 3 acceptance criteria have been met:

- ✓ Topics can be managed through the dashboard
- ✓ Topics can be added, edited, archived, and categorized
- ✓ 31 AI and technology topics seeded in Burmese
- ✓ Topic selection avoids recently used topics
- ✓ Selected topic is saved against draft before generation begins
- ✓ Topics are not accidentally assigned to multiple drafts (enforced via unique `weekly_cycle_key` in Phase 2)

## Next Steps

Phase 4 will implement the Content Creator Agent, which will:
- Use `selectUnusedTopic()` to pick a topic
- Generate Burmese content based on the selected topic
- Use `markTopicAsUsed()` after successful draft creation
- Include topic context in the generation prompt

## Technical Notes

- Built with Next.js 16 App Router
- Uses Prisma ORM for database operations
- Client components for interactivity (modals, filters)
- Server components for data fetching
- Tailwind CSS for styling (matches existing dashboard design)
- TypeScript for type safety
- Zod for runtime validation
