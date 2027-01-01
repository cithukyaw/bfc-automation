# Testing the Complete Workflow: Content & Image Generation

This guide walks you through testing the full weekly post generation workflow, including both content generation (Gemini) and image generation (Cloudflare Workers AI).

## Prerequisites

Before testing, ensure you have:

- ✅ Database running (PostgreSQL)
- ✅ Environment variables configured
- ✅ Topics seeded in database
- ✅ Dev server running

## Quick Test

### 1. Start the Development Server

```bash
npm run dev
```

Server should start on http://localhost:3001

### 2. Run the Complete Workflow Test

The easiest way to test everything:

```bash
# This tests the entire workflow
curl -X POST http://localhost:3001/api/test/generate-post \
  -H "Content-Type: application/json"
```

This will:
1. Select a topic
2. Generate Burmese content (Gemini)
3. Review content (Gemini)
4. Generate image (Cloudflare Workers AI)
5. Upload to R2
6. Save to database

**Expected response:**
```json
{
  "success": true,
  "postId": "clxxxxx...",
  "status": "pending_approval",
  "imageGenerated": true,
  "message": "Weekly post generated successfully"
}
```

### 3. Verify in Database

```bash
# Check the generated post
psql $DATABASE_URL
```

```sql
-- View the latest post
SELECT 
  id,
  title,
  LEFT(content, 50) as content_preview,
  image_url,
  status,
  created_at
FROM posts
ORDER BY created_at DESC
LIMIT 1;

-- View generation logs
SELECT 
  agent_name,
  provider,
  model,
  status,
  duration,
  created_at
FROM generation_logs
WHERE post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1)
ORDER BY created_at;
```

### 4. View the Generated Image

Copy the `image_url` from the database and open it in your browser:

```
https://pub-xxxxx.r2.dev/posts/{postId}/{timestamp}.png
```

You should see the generated illustration.

## Step-by-Step Testing

### Test 1: Content Creator Agent Only

Test just the content generation:

```bash
curl -X POST http://localhost:3001/api/test-creator \
  -H "Content-Type: application/json"
```

**What it tests:**
- ✅ Gemini API connection
- ✅ Content Creator agent
- ✅ Burmese text generation
- ✅ Structured output (title, content, hashtags, image_prompt)

**Expected response:**
```json
{
  "success": true,
  "data": {
    "topic_id": "...",
    "title": "AI Agents ဆိုတာဘာလဲ",
    "content": "Burmese content here...",
    "hashtags": ["#AI", "#Technology"],
    "image_prompt": "A modern illustration..."
  },
  "metadata": {
    "provider": "gemini",
    "model": "gemini-1.5-flash",
    "durationMs": 3500
  }
}
```

### Test 2: Content Creator + Reviewer

Test the full content generation and review cycle:

```typescript
// Create file: scripts/test-content-workflow.ts
import { generateWeeklyPost, generateWeeklyCycleKey } from "@/server/workflows/generate-weekly-post";

async function testContentWorkflow() {
  const cycleKey = generateWeeklyCycleKey() + "-test";
  
  console.log("Starting content workflow test...");
  console.log("Cycle key:", cycleKey);
  
  const result = await generateWeeklyPost(cycleKey);
  
  console.log("\n=== Results ===");
  console.log("Success:", result.success);
  console.log("Post ID:", result.postId);
  console.log("Status:", result.status);
  console.log("Revision count:", result.revisionCount);
  console.log("Image generated:", result.imageGenerated);
  
  if (result.imageError) {
    console.log("Image error:", result.imageError);
  }
}

testContentWorkflow();
```

Run it:
```bash
npx tsx scripts/test-content-workflow.ts
```

### Test 3: Image Generation Only

Test image generation for an existing post:

```bash
# First, get a post ID with content but no image
POST_ID="clxxxxx..."

# Generate image
curl -X POST http://localhost:3001/api/posts/$POST_ID/generate-image \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=your-session-token" \
  -d '{
    "prompt": "A modern, clean illustration about artificial intelligence and technology, suitable for social media"
  }'
```

**What it tests:**
- ✅ Cloudflare Workers AI connection
- ✅ FLUX.1-schnell image generation
- ✅ R2 upload
- ✅ Database update

**Expected response:**
```json
{
  "success": true,
  "imageUrl": "https://pub-xxxxx.r2.dev/posts/...",
  "imageKey": "posts/clxxxxx/1234567890-abc123.png",
  "provider": "cloudflare-workers-ai",
  "durationMs": 4200
}
```

### Test 4: Image Regeneration

Test regenerating an existing image:

```bash
POST_ID="clxxxxx..."

curl -X POST http://localhost:3001/api/posts/$POST_ID/generate-image \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=your-session-token" \
  -d '{
    "regenerate": true
  }'
```

This uses the existing image prompt from the database.

### Test 5: Complete Workflow Programmatically

Create a comprehensive test script:

```typescript
// scripts/test-full-workflow.ts
import { PrismaClient } from "@prisma/client";
import { generateWeeklyPost, generateWeeklyCycleKey } from "@/server/workflows/generate-weekly-post";

const prisma = new PrismaClient();

async function testFullWorkflow() {
  console.log("🧪 Testing Full Workflow\n");
  
  // Step 1: Check prerequisites
  console.log("1️⃣ Checking prerequisites...");
  
  const topicCount = await prisma.topic.count({
    where: { status: "available" }
  });
  
  if (topicCount === 0) {
    console.error("❌ No topics available. Run: npm run db:seed");
    return;
  }
  
  console.log(`✅ ${topicCount} topics available\n`);
  
  // Step 2: Generate weekly post
  console.log("2️⃣ Generating weekly post...");
  const cycleKey = generateWeeklyCycleKey() + "-test-" + Date.now();
  
  const startTime = Date.now();
  const result = await generateWeeklyPost(cycleKey);
  const totalTime = Date.now() - startTime;
  
  console.log(`⏱️  Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}s)\n`);
  
  if (!result.success) {
    console.error("❌ Workflow failed:", result.error);
    return;
  }
  
  console.log("✅ Workflow completed successfully");
  console.log(`   Post ID: ${result.postId}`);
  console.log(`   Status: ${result.status}`);
  console.log(`   Revisions: ${result.revisionCount}`);
  
  // Step 3: Verify content
  console.log("\n3️⃣ Verifying generated content...");
  
  const post = await prisma.post.findUnique({
    where: { id: result.postId },
    include: { topic: true }
  });
  
  if (!post) {
    console.error("❌ Post not found in database");
    return;
  }
  
  console.log("✅ Content generated:");
  console.log(`   Topic: ${post.topic.title}`);
  console.log(`   Title: ${post.title}`);
  console.log(`   Content length: ${post.content.length} characters`);
  
  // Step 4: Verify image
  console.log("\n4️⃣ Verifying generated image...");
  
  if (result.imageGenerated && post.image_url) {
    console.log("✅ Image generated:");
    console.log(`   URL: ${post.image_url}`);
    console.log(`   Key: ${post.image_key}`);
    console.log(`   Provider: ${post.image_provider}`);
    console.log(`   Generated at: ${post.image_generated_at}`);
    
    // Test image accessibility
    try {
      const imageResponse = await fetch(post.image_url, { method: "HEAD" });
      if (imageResponse.ok) {
        console.log("✅ Image is accessible");
      } else {
        console.warn(`⚠️  Image returned status: ${imageResponse.status}`);
      }
    } catch (error) {
      console.error("❌ Failed to access image:", error);
    }
  } else {
    console.warn("⚠️  Image not generated:", result.imageError);
  }
  
  // Step 5: Check generation logs
  console.log("\n5️⃣ Checking generation logs...");
  
  const logs = await prisma.generationLog.findMany({
    where: { post_id: result.postId },
    orderBy: { created_at: "asc" }
  });
  
  console.log(`✅ ${logs.length} log entries found:`);
  logs.forEach((log, i) => {
    console.log(`   ${i + 1}. ${log.agent_name} (${log.provider}): ${log.status} - ${log.duration}ms`);
  });
  
  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("✅ Full Workflow Test Complete!");
  console.log("=".repeat(60));
  console.log(`Post ID: ${result.postId}`);
  console.log(`Status: ${result.status}`);
  console.log(`Total Time: ${(totalTime / 1000).toFixed(1)}s`);
  console.log(`Image: ${result.imageGenerated ? "Generated" : "Failed"}`);
  console.log(`Cost: $0.00 (Cloudflare Workers AI + R2)`);
  console.log("=".repeat(60));
  
  await prisma.$disconnect();
}

testFullWorkflow().catch(console.error);
```

Run it:
```bash
npx tsx scripts/test-full-workflow.ts
```

## Expected Timeline

For a complete workflow run:

| Step | Time | Provider |
|------|------|----------|
| Select topic | <100ms | Database |
| Generate content | 3-8s | Gemini |
| Review content | 2-5s | Gemini |
| Generate image | 3-5s | Cloudflare Workers AI |
| Upload to R2 | <1s | Cloudflare R2 |
| Save to database | <100ms | PostgreSQL |
| **Total** | **~10-20s** | |

## Troubleshooting

### ❌ "No available topics found"

**Solution:** Seed topics
```bash
npm run db:seed
```

### ❌ "GOOGLE_AI_API_KEY environment variable is required"

**Solution:** Add Gemini API key to `.env`
```bash
GOOGLE_AI_API_KEY="your-api-key"
```

### ❌ "CLOUDFLARE_ACCOUNT_ID environment variable is required"

**Solution:** Add Cloudflare credentials to `.env`
```bash
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="your-cloudflare-token"
CLOUDFLARE_ACCOUNT_ID="your-account-id"
```

### ❌ "Post already exists for this weekly cycle"

**Solution:** This is expected behavior (prevents duplicates)
```bash
# Change the cycle key or wait for next week
# Or manually delete the test post
psql $DATABASE_URL -c "DELETE FROM posts WHERE weekly_cycle_key LIKE '%-test%';"
```

### ❌ Content generated but image failed

**This is OK** - The workflow is non-blocking:
```bash
# Check what went wrong
psql $DATABASE_URL -c "SELECT * FROM generation_logs WHERE agent_name = 'image-generator' ORDER BY created_at DESC LIMIT 1;"

# Manually regenerate image
POST_ID="clxxxxx..."
curl -X POST http://localhost:3001/api/posts/$POST_ID/generate-image \
  -d '{"regenerate": true}'
```

### ❌ Image generated but not accessible (404)

**Possible causes:**
1. R2 public access not enabled
2. Wrong public URL in configuration
3. Bucket permissions issue

**Solution:**
```bash
# 1. Check R2 public URL
echo $R2_PUBLIC_URL

# 2. Test direct access
curl -I $R2_PUBLIC_URL/test.png

# 3. Verify bucket settings in Cloudflare dashboard
# Enable public access and get correct public URL
```

## Testing with Different Providers

### Test with DALL-E 3

```bash
# Temporarily switch providers
export IMAGE_PROVIDER="dall-e"
export IMAGE_API_KEY="sk-proj-..."

# Run test
npx tsx scripts/test-full-workflow.ts

# Switch back
export IMAGE_PROVIDER="cloudflare-workers-ai"
```

### Test with Stability AI

```bash
export IMAGE_PROVIDER="stability-ai"
export IMAGE_API_KEY="sk-..."

npx tsx scripts/test-full-workflow.ts
```

## Automated Testing

### Test Suite

Run the comprehensive test suite:

```bash
npx tsx scripts/test-image-generation.ts
```

This tests:
1. Environment configuration
2. Image provider connection
3. R2 storage operations
4. Full integration
5. Image regeneration
6. Error handling

### Continuous Testing

Create a simple monitoring script:

```bash
# scripts/monitor-workflow.sh
#!/bin/bash

echo "Testing workflow every hour..."

while true; do
  echo "$(date): Testing workflow..."
  
  RESULT=$(curl -s -X POST http://localhost:3001/api/test/generate-post)
  
  if echo "$RESULT" | grep -q "success.*true"; then
    echo "✅ Workflow test passed"
  else
    echo "❌ Workflow test failed"
    echo "$RESULT"
  fi
  
  sleep 3600  # Wait 1 hour
done
```

## Database Verification Queries

### Check Recent Posts

```sql
SELECT 
  p.id,
  p.title,
  p.status,
  p.image_url IS NOT NULL as has_image,
  t.title as topic,
  p.created_at
FROM posts p
JOIN topics t ON p.topic_id = t.id
ORDER BY p.created_at DESC
LIMIT 5;
```

### Check Generation Performance

```sql
-- Average generation time by agent
SELECT 
  agent_name,
  provider,
  COUNT(*) as total,
  AVG(duration) as avg_duration_ms,
  MIN(duration) as min_duration_ms,
  MAX(duration) as max_duration_ms,
  SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as success_rate
FROM generation_logs
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY agent_name, provider
ORDER BY agent_name, provider;
```

### Check Cost Estimate

```sql
-- Estimate Cloudflare Workers AI usage (should be 0 cost)
SELECT 
  DATE(created_at) as date,
  COUNT(*) as images_generated,
  COUNT(*) * 2 as neurons_used_approx,
  '$0.00' as cost
FROM generation_logs
WHERE agent_name = 'image-generator'
  AND provider = 'cloudflare-workers-ai'
  AND created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

## Performance Benchmarks

Expected performance for a complete workflow:

**Content Generation:**
- Content Creator: 3-8 seconds (Gemini)
- Content Reviewer: 2-5 seconds (Gemini)
- Revision (if needed): +5-13 seconds

**Image Generation:**
- Cloudflare Workers AI: 3-5 seconds
- R2 Upload: <1 second

**Total:** 10-20 seconds for complete post with image

## Next Steps

After successful testing:

1. ✅ Verify all tests pass
2. ✅ Check database has generated posts
3. ✅ Verify images are accessible
4. ✅ Review generation logs for any errors
5. ✅ Test manual regeneration via API
6. ✅ Ready for Phase 7 (Review and Approval Dashboard)

## Support

If tests fail:
1. Check environment variables
2. Review generation logs in database
3. Test each component individually
4. Verify API keys are valid
5. Check free tier limits

---

**Quick Test Command:**
```bash
curl -X POST http://localhost:3001/api/test/generate-post
```

**Expected Result:** Post with Burmese content and image generated in ~10-20 seconds, stored in database, image accessible via public URL, total cost: $0.00
