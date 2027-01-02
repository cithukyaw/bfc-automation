# Content Creator Agent Documentation

## Overview

The Content Creator Agent is an AI-powered service that generates natural, engaging Burmese-language Facebook posts about AI and technology topics. It uses Google's Gemini API to create culturally appropriate content that educates and informs the Myanmar audience.

## Purpose

The agent fulfills several key responsibilities:

1. **Generate Natural Burmese Content**: Creates posts that feel authentic to native speakers, avoiding literal translations
2. **Explain Technical Concepts**: Makes AI and technology accessible to a general audience
3. **Ensure Accuracy**: Avoids fabricated statistics and marks claims that need verification
4. **Create Supporting Assets**: Generates image prompts and appropriate hashtags
5. **Maintain Quality**: Outputs structured, validated content ready for review

## Architecture

### Components

```
┌─────────────────────────────────────────────┐
│         Content Creator Agent               │
│  (server/agents/content-creator.ts)         │
└─────────────────┬───────────────────────────┘
                  │
                  ├─► Load System Prompt
                  │   (prompts/content-creator.txt)
                  │
                  ├─► Build User Prompt
                  │   (topic + guidelines + context)
                  │
                  ├─► Call Gemini Provider
                  │   (server/providers/gemini.ts)
                  │
                  └─► Validate Output
                      (lib/validation/agent-schemas.ts)
```

### Key Files

| File | Purpose |
|------|---------|
| `server/agents/content-creator.ts` | Main agent implementation |
| `server/agents/prompts/content-creator.txt` | Version-controlled system prompt |
| `server/providers/gemini.ts` | Gemini API integration service |
| `lib/validation/agent-schemas.ts` | Type-safe schemas for input/output |
| `app/api/test-creator/route.ts` | Test endpoint for validation |

## Input Schema

The agent accepts a `ContentCreatorInput` object:

```typescript
{
  topic: {
    id: string;           // Database topic ID
    title: string;        // Topic title
    description: string;  // Brief description
    category: string;     // AI, software, cybersecurity, etc.
  },
  guidelines?: {
    tone?: string;              // e.g., "Educational and conversational"
    audience?: string;          // e.g., "General Myanmar tech audience"
    writingRules?: string[];    // Additional instructions
  },
  recentTopics?: string[];     // Recently used topics to avoid repetition
}
```

## Output Schema

The agent returns an `AgentResult<ContentCreatorOutput>`:

```typescript
{
  success: boolean;
  data?: {
    topic_id: string;              // Topic ID (1-200 chars)
    title: string;                 // Post title in Burmese
    content: string;               // Post body (50-5000 chars)
    hashtags: string[];            // 1-10 hashtags
    image_prompt: string;          // Image generation prompt (20-1000 chars)
    source_references?: string[];  // Optional URLs/citations
    needs_verification?: string[]; // Claims needing human review
  },
  error?: string;
  metadata?: {
    provider: "gemini";
    model: string;
    promptVersion: string;
    tokensUsed?: number;
    durationMs: number;
    timestamp: Date;
  }
}
```

## Usage Examples

### Basic Usage

```typescript
import { generateContent } from "@/server/agents/content-creator";

const result = await generateContent({
  topic: {
    id: "topic_123",
    title: "AI Agents",
    description: "Introduction to AI agents and their capabilities",
    category: "Artificial Intelligence",
  },
  guidelines: {
    tone: "Educational and conversational",
    audience: "General Myanmar tech-interested audience",
  },
});

if (result.success) {
  console.log("Generated content:", result.data);
  console.log("Token usage:", result.metadata?.tokensUsed);
} else {
  console.error("Generation failed:", result.error);
}
```

### With Context and Guidelines

```typescript
const result = await generateContent({
  topic: {
    id: "topic_456",
    title: "Cybersecurity Best Practices",
    description: "Essential security tips for Myanmar internet users",
    category: "Cybersecurity",
  },
  guidelines: {
    tone: "Informative but not alarming",
    audience: "Myanmar internet users",
    writingRules: [
      "Use local examples (KBZPay, Wave Money)",
      "Focus on actionable tips",
      "Avoid technical jargon",
    ],
  },
  recentTopics: [
    "Password Security",
    "Phishing Attacks",
  ],
});
```

## Content Quality Guidelines

### Language Requirements

✅ **Good Examples:**
- Natural Burmese that flows conversationally
- Technical terms explained in context
- Myanmar-relevant analogies and examples
- Short paragraphs for mobile reading

❌ **Avoid:**
- Literal word-for-word translations
- Overly formal or academic tone
- Unexplained technical jargon
- Long, dense paragraphs

### Accuracy and Credibility

✅ **Good Practices:**
- General explanations of concepts
- Qualified statements ("research suggests...")
- Source references for specific claims
- Marking uncertain facts for verification

❌ **Never Do:**
- Fabricate statistics or data
- Invent quotes or citations
- Make unqualified factual claims
- Promise unrealistic outcomes

### Content Structure

A typical post should include:

1. **Hook** (1-2 sentences): Engaging question or statement
2. **Explanation** (2-3 paragraphs): Core content with examples
3. **Takeaway** (1-2 sentences): Key point or call-to-action
4. **Hashtags** (3-5): Mix of Burmese and English

Target length: 150-400 words

## Testing

### Manual Testing via API

```bash
# Test with first available topic (creates a test post)
curl http://localhost:3001/api/test-creator

# Test with specific topic
curl http://localhost:3001/api/test-creator?topicId=clxxx

# Clean up test posts
curl -X DELETE http://localhost:3001/api/test-creator
```

**Note**: The test endpoint creates temporary posts in the database with `weekly_cycle_key` starting with "test-". This allows proper logging to `generation_logs`. Use the DELETE endpoint to clean up test data.

### Expected Response

Success response:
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
    "content": "...",
    "hashtags": ["#AI", "#Technology", "#Myanmar"],
    "image_prompt": "..."
  },
  "metadata": {
    "provider": "gemini",
    "model": "gemini-3.8-flash",
    "tokensUsed": 1234,
    "durationMs": 2500
  }
}
```

Cleanup response:
```json
{
  "success": true,
  "message": "Deleted 5 test post(s)",
  "deletedCount": 5
}
```

Error response:
```json
{
  "error": "GOOGLE_AI_API_KEY is not configured",
  "metadata": { ... }
}
```

## Error Handling

The agent gracefully handles various failure scenarios:

| Error Type | Behavior | Logged |
|------------|----------|--------|
| Missing API key | Returns error, no API call | ✅ |
| Invalid input | Returns validation error | ✅ |
| API failure | Returns error with details | ✅ |
| Invalid JSON output | Returns parse error | ✅ |
| Schema validation failure | Returns validation error | ✅ |
| File read error (prompt) | Returns error | ✅ |

All errors include metadata for debugging and are structured for database logging.

## Integration with Workflow

The Content Creator Agent is used in the weekly content generation workflow:

```
1. Select available topic from database
   ↓
2. Build ContentCreatorInput with topic + guidelines
   ↓
3. Call generateContent()
   ↓
4. If success: Save to database with status "reviewing"
   If failure: Log error, retry with different topic
   ↓
5. Pass to Content Reviewer Agent (Phase 5)
```

## Configuration

### Environment Variables

```bash
# Required
GOOGLE_AI_API_KEY="your-gemini-api-key"

# Optional: shared model for content generation and review (defaults to gemini-3.8-flash)
GEMINI_MODEL="gemini-3.8-flash"
```

### Prompt Versioning

The system prompt is versioned (`v1.0.0`) and stored separately from code. To update the prompt:

1. Edit `server/agents/prompts/content-creator.txt`
2. Update `PROMPT_VERSION` in `content-creator.ts`
3. Test thoroughly before deploying
4. Version changes are logged with generation metadata

### Gemini Configuration

Default settings in `generateContent()`:

```typescript
{
  model: env.GEMINI_MODEL, // Shared GEMINI_MODEL environment setting
  temperature: 0.7,      // Balance creativity and consistency
  maxOutputTokens: 8192, // Leaves room for the post, image prompt, and model reasoning
  topP: 0.95,
  topK: 40,
}
```

Adjust these for different content characteristics:
- **More creative**: Increase temperature (0.8-0.9)
- **More consistent**: Decrease temperature (0.5-0.6)
- **Longer posts**: Increase maxOutputTokens
- **Shorter posts**: Add length constraints to prompt

## Database Logging

Generation attempts are logged to `generation_logs` table:

```sql
INSERT INTO generation_logs (
  post_id,
  provider,
  model,
  agent_name,
  prompt_version,
  status,
  duration,
  error_message,
  created_at
) VALUES (
  'post_xxx',
  'gemini',
  'gemini-3.8-flash',
  'content-creator',
  'v1.0.0',
  'success',
  2500,
  NULL,
  NOW()
);
```

This enables:
- Monitoring generation success rates
- Tracking API usage and costs
- Debugging failed generations
- Analyzing performance trends
- Prompt version comparison

## Performance Considerations

### Expected Performance

- **API Latency**: 2-5 seconds typical
- **Token Usage**: ~1000-1500 tokens per generation
- **Success Rate**: >95% with proper topics

### Optimization Tips

1. **Cache the system prompt** (already implemented)
2. **Batch requests** if generating multiple posts
3. **Monitor token usage** via metadata
4. **Set appropriate timeouts** in production

### Cost Estimation

Gemini Flash pricing (approximate):
- Input: ~$0.10 per 1M tokens
- Output: ~$0.30 per 1M tokens

Estimated cost per post: ~$0.001-0.002

For 52 posts/year: ~$0.05-0.10 total

## Troubleshooting

### Common Issues

**Issue**: "GOOGLE_AI_API_KEY is not configured"
- **Fix**: Add API key to `.env.local`
- **Check**: Restart dev server after adding

**Issue**: "No text generated by Gemini"
- **Cause**: API returned empty response
- **Fix**: Check topic quality, adjust prompt

**Issue**: "Failed to parse JSON from Gemini response"
- **Cause**: Model returned invalid JSON
- **Fix**: Check prompt instructions, review raw response

**Issue**: "Generated content failed validation"
- **Cause**: Output doesn't match schema
- **Fix**: Review schema requirements, adjust prompt

### Debug Mode

Enable detailed logging:

```typescript
const result = await generateContent(input);
if (!result.success) {
  console.error("Generation failed:", {
    error: result.error,
    metadata: result.metadata,
  });
}
```

## Future Enhancements

Potential improvements for later phases:

1. **Multi-language Support**: Add English post generation
2. **Style Variations**: Different tones (formal, casual, technical)
3. **Dynamic Prompts**: Adjust based on category or audience
4. **Content Templates**: Structured formats (how-to, explainer, news)
5. **A/B Testing**: Compare different prompt versions
6. **Feedback Loop**: Incorporate human edits to improve prompts

## Related Documentation

- [Plan Phase 4](../plan.md#phase-4--implement-the-content-creator-agent)
- [Agent Schemas](../lib/validation/agent-schemas.ts)
- [Gemini Provider](../server/providers/gemini.ts)
- Phase 5: Content Reviewer Agent (coming next)

## Support

For issues or questions:
1. Check this documentation
2. Review error logs in database
3. Test with `/api/test-creator` endpoint
4. Verify API key and environment setup
