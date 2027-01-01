# Testing Quick Reference

Quick commands to test the BFC Automation workflow.

## Prerequisites

```bash
# 1. Start development server
npm run dev

# 2. Seed topics (if needed)
npm run db:seed
```

## Quick Tests

### Test Complete Workflow (Content + Image)

```bash
# Run comprehensive test script
npm run test:workflow
```

**Tests:**
- ✅ Content generation (Gemini)
- ✅ Content review (Gemini)
- ✅ Image generation (Cloudflare Workers AI)
- ✅ R2 upload
- ✅ Database persistence
- ✅ Cost calculation

**Expected time:** ~10-20 seconds  
**Expected cost:** $0.00

### Test Image Generation Only

```bash
npm run test:images
```

**Tests:**
- ✅ Environment configuration
- ✅ Image provider connection
- ✅ R2 storage
- ✅ Full integration
- ✅ Regeneration
- ✅ Error handling

### Test via API (Quick)

```bash
# Generate a complete post
curl -X POST http://localhost:3001/api/test/generate-post
```

### Test Content Creator Only

```bash
curl -X POST http://localhost:3001/api/test-creator
```

## Verify Results

### Check Database

```bash
# Connect to database
psql $DATABASE_URL
```

```sql
-- View latest post
SELECT id, title, status, image_url 
FROM posts 
ORDER BY created_at DESC 
LIMIT 1;

-- View generation logs
SELECT agent_name, provider, status, duration 
FROM generation_logs 
WHERE post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1)
ORDER BY created_at;
```

### Check Generated Image

```bash
# Get image URL from database, then:
curl -I [IMAGE_URL]
# Should return 200 OK
```

## Test Different Providers

### Cloudflare Workers AI (Default - Free)

```bash
export IMAGE_PROVIDER="cloudflare-workers-ai"
npm run test:workflow
```

### DALL-E 3

```bash
export IMAGE_PROVIDER="dall-e"
export IMAGE_API_KEY="sk-proj-..."
npm run test:workflow
```

### Stability AI

```bash
export IMAGE_PROVIDER="stability-ai"
export IMAGE_API_KEY="sk-..."
npm run test:workflow
```

## Common Issues

### ❌ No topics found

```bash
npm run db:seed
```

### ❌ Missing environment variables

```bash
# Check .env file has:
GOOGLE_AI_API_KEY="..."
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="..."
CLOUDFLARE_ACCOUNT_ID="..."
R2_ACCOUNT_ID="..."
R2_ACCESS_KEY_ID="..."
R2_SECRET_ACCESS_KEY="..."
R2_BUCKET_NAME="..."
R2_PUBLIC_URL="..."
```

### ❌ Image generated but not accessible

```bash
# Check R2 public URL
echo $R2_PUBLIC_URL

# Verify in Cloudflare dashboard:
# R2 > [bucket] > Settings > Public access = Enabled
```

### ❌ "Post already exists"

```bash
# Clean up test posts
psql $DATABASE_URL -c "DELETE FROM posts WHERE weekly_cycle_key LIKE '%-test%';"
```

## Expected Performance

| Step | Time |
|------|------|
| Content generation | 3-8s |
| Content review | 2-5s |
| Image generation | 3-5s |
| R2 upload | <1s |
| **Total** | **10-20s** |

## Expected Costs

| Provider | Weekly | Annual |
|----------|--------|--------|
| **Cloudflare Workers AI** | **$0.00** | **$0.00** |
| DALL-E 3 | $0.04 | $2.08 |
| Stability AI | $0.01-0.05 | $0.52-2.60 |

## Success Indicators

✅ Post created in database  
✅ Content is in Burmese Unicode  
✅ Image URL accessible (returns 200 OK)  
✅ Generation logs show all steps succeeded  
✅ Total time < 30 seconds  
✅ Total cost = $0.00 (with Cloudflare)

## Next Steps

1. ✅ Run `npm run test:workflow`
2. ✅ Verify all tests pass
3. ✅ Check database has post with image
4. ✅ Open image URL in browser
5. ✅ Ready for Phase 7 (Review Dashboard)

---

**For detailed testing guide, see:** [docs/testing-workflow.md](./testing-workflow.md)
