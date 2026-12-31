# Phase 4 Setup Guide - Content Creator Agent

This guide walks through setting up and testing the Content Creator Agent.

## Prerequisites

Before starting Phase 4, ensure you have completed:
- ✅ Phase 1: Project foundation and deployment
- ✅ Phase 2: Database design and migrations
- ✅ Phase 3: Topic management with seeded topics

## Step 1: Get a Google AI API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the generated API key

## Step 2: Configure Environment

Add the API key to your `.env.local` file:

```bash
# API Keys
GOOGLE_AI_API_KEY="your-api-key-here"
```

**Important**: Never commit this file to Git!

## Step 3: Verify Setup

Check that all required environment variables are present:

```bash
# Should include:
# - DATABASE_URL
# - NEXTAUTH_URL
# - NEXTAUTH_SECRET
# - ADMIN_USERNAME
# - ADMIN_PASSWORD_HASH
# - GOOGLE_AI_API_KEY (new!)
```

Restart your development server:

```bash
npm run dev
```

If the API key is missing, you'll see an error on startup.

## Step 4: Test the Content Creator

### Via API Endpoint

**Test with first available topic:**

```bash
curl http://localhost:3001/api/test-creator
```

**Test with specific topic:**

```bash
# Replace clxxx with an actual topic ID from your database
curl http://localhost:3001/api/test-creator?topicId=clxxx
```

**Clean up test posts:**

```bash
curl -X DELETE http://localhost:3001/api/test-creator
```

**Note**: The test endpoint creates temporary posts with `weekly_cycle_key` starting with "test-" to properly log to `generation_logs`. Use DELETE to clean up.

### Expected Response

Success:
```json
{
  "success": true,
  "testPostId": "clxxx_test",
  "topic": {
    "id": "clxxx",
    "title": "AI Agents",
    "category": "Artificial Intelligence"
  },
  "generated": {
    "topic_id": "clxxx",
    "title": "AI Agent တွေက ဘာတွေလုပ်ပေးနိုင်သလဲ",
    "content": "AI Agent တြေဆိုတာ...",
    "hashtags": ["#AI", "#Technology", "#Myanmar"],
    "image_prompt": "A clean, modern illustration...",
    "source_references": [],
    "needs_verification": []
  },
  "metadata": {
    "provider": "gemini",
    "model": "gemini-3.8-flash",
    "promptVersion": "v1.0.0",
    "tokensUsed": 1234,
    "durationMs": 2500,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

## Step 5: Verify Content Quality

Review the generated content for:

✅ **Language Quality**
- Natural Burmese Unicode (not literal translations)
- Conversational, accessible tone
- Clear paragraph structure

✅ **Accuracy**
- No fabricated statistics
- Appropriate qualifications for claims
- Relevant hashtags

✅ **Structure**
- Engaging opening
- Clear explanation
- Appropriate length (150-400 words)
- 3-5 hashtags

✅ **Image Prompt**
- Clear, descriptive
- Relevant to content
- No text/logos requested

## Step 6: Check Database Logs

Generation attempts are automatically logged:

```sql
-- View recent generation logs
SELECT * FROM generation_logs
ORDER BY created_at DESC
LIMIT 10;
```

You should see entries with:
- `agent_name`: "content-creator"
- `provider`: "gemini"
- `model`: "gemini-3.8-flash"
- `prompt_version`: "v1.0.0"
- `status`: "success" or "failure"

## Troubleshooting

### Error: "GOOGLE_AI_API_KEY is not configured"

**Cause**: API key not in environment
**Fix**:
1. Add to `.env.local`
2. Restart dev server
3. Verify with `echo $env:GOOGLE_AI_API_KEY` (PowerShell)

### Error: "No available topics found"

**Cause**: No topics in database
**Fix**:
```bash
npm run db:seed
```

### Error: "Failed to parse JSON from Gemini response"

**Cause**: API returned invalid JSON
**Fix**:
1. Check the raw response text in error
2. Verify prompt instructions
3. Try different topic
4. Check Gemini API status

### Error: "Generated content failed validation"

**Cause**: Output doesn't match schema requirements
**Fix**:
1. Review validation error message
2. Check schema in `lib/validation/agent-schemas.ts`
3. Adjust prompt if needed

### Slow Response (>10 seconds)

**Possible causes**:
- Network latency
- API rate limiting
- Large topic description

**Fixes**:
- Check internet connection
- Verify API quota
- Simplify topic descriptions

## Next Steps

Once Phase 4 is working:

1. ✅ Test with 5-10 different topics
2. ✅ Verify Burmese quality with native speaker
3. ✅ Check generation logs for errors
4. ✅ Monitor API usage and costs

Then proceed to:
- **Phase 5**: Implement Content Reviewer Agent
- **Phase 6**: Image generation and storage

## File Structure

Phase 4 added these files:

```
├── app/api/test-creator/
│   └── route.ts                 # Test endpoint
├── docs/
│   ├── content-creator-agent.md # Full documentation
│   └── phase-4-setup.md         # This file
├── lib/validation/
│   └── agent-schemas.ts         # Type-safe schemas
├── server/
│   ├── agents/
│   │   ├── content-creator.ts   # Agent implementation
│   │   └── prompts/
│   │       └── content-creator.txt  # System prompt
│   └── providers/
│       └── gemini.ts            # Gemini API service
```

## Resources

- [Content Creator Documentation](./content-creator-agent.md)
- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Plan Phase 4](../plan.md#phase-4--implement-the-content-creator-agent)
