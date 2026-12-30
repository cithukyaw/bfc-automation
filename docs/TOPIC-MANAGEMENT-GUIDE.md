# Topic Management Quick Reference

## Overview

The topic management system provides a curated list of content topics for the weekly Burmese Facebook content automation. Topics can be managed through a web dashboard and are automatically selected during content generation.

## Accessing the Dashboard

1. Start the application: `npm run dev`
2. Navigate to: `http://localhost:3001`
3. Sign in with your credentials
4. Click "Topics" in the navigation menu

## Dashboard Features

### Stats Overview
At the top of the page, you'll see four metrics:
- **Total**: All topics in the system
- **Available**: Topics ready to be used
- **Used**: Topics that have been used for content
- **Archived**: Topics that have been archived

### Filtering Topics
Use the two dropdown filters:
- **Status Filter**: Show all, available, used, or archived topics
- **Category Filter**: Filter by content category

### Topic Cards
Each topic displays:
- Title (in Burmese)
- Status badge (color-coded)
- Description
- Category
- Number of associated posts
- Last used date (if applicable)

## Managing Topics

### Add a New Topic

1. Click the **"Add Topic"** button (top right)
2. Fill in the form:
   - **Title**: The topic title in Burmese
   - **Category**: Select from the dropdown
   - **Description**: Brief description of what this topic covers
3. Click **"Add Topic"**

**Tips:**
- Use Burmese Unicode for title and description
- Choose the most relevant category
- Keep descriptions concise but informative

### Edit a Topic

1. Click the **pencil icon** on the topic card
2. Update the fields you want to change
3. Click **"Save Changes"**

### Archive a Topic

1. Find an **available** topic
2. Click the **archive icon** (box with arrow)
3. The topic status changes to "archived"

**When to archive:**
- Topic is no longer relevant
- Want to temporarily remove from selection pool
- Topic needs updating before reuse

### Make a Topic Available Again

1. Find a **used** or **archived** topic
2. Click the **check mark icon**
3. The topic status changes back to "available"

**Use cases:**
- Reuse a topic after several weeks
- Restore an archived topic
- Make used topics available for another round

### Delete a Topic

1. Find a topic with **no associated posts**
2. Click the **trash icon**
3. Confirm the deletion

**Important:**
- Can only delete topics without posts
- For topics with posts, use archive instead
- Deletion is permanent

## Topic Status Workflow

```
┌──────────┐
│ available│ ◄──── Initial state for new topics
└──────────┘       Ready for content generation
     │
     ├─────────► Selected by workflow
     │
     ▼
┌──────────┐
│   used   │ ◄──── After generating content
└──────────┘       Tracks last usage date
     │
     ├─────────► Can be restored to available
     │
     ▼
┌──────────┐
│ archived │ ◄──── Manually archived by admin
└──────────┘       Not used in auto-selection
     │
     └─────────► Can be restored to available
```

## Available Categories

1. **Artificial Intelligence** - AI concepts, neural networks, ML
2. **Generative AI** - ChatGPT, image generation, LLMs
3. **Software Development** - Clean code, testing, design patterns
4. **Web Development** - Frameworks, responsive design, PWAs
5. **Cybersecurity** - Security best practices, encryption, threats
6. **Cloud Computing** - AWS, Azure, serverless, cloud concepts
7. **Productivity Tools** - Developer tools, extensions, project management
8. **Technology Explainers** - Blockchain, IoT, 5G, tech concepts
9. **Machine Learning** - ML algorithms, data science
10. **Data Science** - Data analysis, visualization, statistics

## Content Generation Integration

Topics are automatically used during content generation:

1. **Weekly Workflow Runs**
   - System selects an unused topic
   - Or selects the least recently used topic
   - Topic is passed to the Content Creator Agent

2. **After Generation**
   - Topic status changes to "used"
   - Timestamp is recorded
   - Associated post is linked to the topic

3. **Selection Priority**
   - Never-used topics first (oldest created)
   - Then least recently used topics
   - Archived topics are excluded

## Best Practices

### Adding Topics
- ✅ Write natural Burmese titles (not direct translations)
- ✅ Include specific details in descriptions
- ✅ Choose accurate categories
- ✅ Keep topics focused on a single concept
- ❌ Don't make topics too broad or too narrow
- ❌ Avoid duplicate topics

### Managing Status
- ✅ Archive outdated topics rather than deleting
- ✅ Review used topics periodically
- ✅ Restore topics after several weeks/months
- ✅ Keep at least 20 available topics
- ❌ Don't delete topics with posts
- ❌ Don't reuse topics too frequently

### Category Selection
- ✅ Choose the most specific category
- ✅ Be consistent with categorization
- ✅ Consider adding new categories if needed
- ❌ Don't use multiple categories for one topic

## Keyboard Tips

- **Tab**: Navigate between form fields
- **Enter**: Submit forms (when focused)
- **Escape**: Close modals (if implemented)

## Troubleshooting

### "Cannot delete topic with associated posts"
**Solution**: Use the archive function instead, or confirm you want to permanently remove the topic after deleting its posts.

### Topic not appearing in selection
**Check:**
- Status is "available" (not "used" or "archived")
- No database connection issues
- Topic exists in the database

### Filters not working
**Try:**
- Refresh the page
- Clear filters and reapply
- Check browser console for errors

### Topics not saving
**Check:**
- All required fields are filled
- You're logged in
- Database is running
- Check error messages in the UI

## API Reference

For programmatic access:

### Get All Topics
```typescript
GET /api/topics?status=available&category=Artificial Intelligence
```

### Create Topic
```typescript
POST /api/topics
Body: { title, description, category }
```

### Update Topic
```typescript
PATCH /api/topics/:id
Body: { title?, description?, category?, status? }
```

### Delete Topic
```typescript
DELETE /api/topics/:id
```

### Select Topic for Generation
```typescript
import { selectUnusedTopic, markTopicAsUsed } from "@/server/services/topic-selector";

const topic = await selectUnusedTopic();
// Use topic...
await markTopicAsUsed(topic.id);
```

## Support

For issues or questions:
1. Check this guide
2. Review `docs/phase-3-topics.md` for detailed documentation
3. Check the implementation plan in `plan.md`
4. Review the codebase in `app/(admin)/topics/`

---

**Last Updated**: December 2024  
**Version**: Phase 3 Complete
