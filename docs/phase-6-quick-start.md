# Phase 6: Quick Start Guide

## Setup Checklist

### 1. Install Dependencies

```bash
npm install @aws-sdk/client-s3
```

✅ Already installed

### 2. Configure Environment Variables

Add to `.env`:

```bash
# Image Generation Provider
IMAGE_PROVIDER="dall-e"
IMAGE_API_KEY="sk-proj-..."
IMAGE_MODEL="dall-e-3"

# Cloudflare R2 Storage
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key-id"
R2_SECRET_ACCESS_KEY="your-secret-key"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
```

### 3. Set Up Cloudflare R2

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) > R2
2. Create a new bucket named `bfc-automation-images`
3. Create API token with "Object Read & Write" permissions
4. Enable public access and copy the public URL
5. Copy credentials to `.env`

### 4. Get Image Generation API Key

#### Option A: Cloudflare Workers AI (Recommended - FREE)

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Copy your **Account ID** from the right sidebar
3. Go to **My Profile** → **API Tokens**
4. Create or use existing token with **Workers AI: Read** permission
5. Set environment variables:
   ```bash
   IMAGE_PROVIDER="cloudflare-workers-ai"
   IMAGE_API_KEY="your-cloudflare-api-token"
   IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
   CLOUDFLARE_ACCOUNT_ID="your-account-id"
   ```

**Benefits:**
- ✅ **Zero cost** (10,000 Neurons/day free tier)
- ✅ Fast generation (3-5 seconds)
- ✅ High quality (1024x1024 PNG)
- ✅ Same account as R2 storage

See [cloudflare-workers-ai-setup.md](./cloudflare-workers-ai-setup.md) for detailed instructions.

#### Option B: OpenAI DALL-E 3 (Paid - $0.04-0.08/image)

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Set `IMAGE_PROVIDER="dall-e"` and `IMAGE_API_KEY="sk-..."`

#### Option C: Stability AI (Paid - Credit-based)

1. Go to [Stability AI](https://platform.stability.ai/)
2. Create API key
3. Set `IMAGE_PROVIDER="stability-ai"` and `IMAGE_API_KEY="..."`

### 5. Run Database Migration

```bash
npm run db:migrate
```

✅ Already applied: `20270101034536_add_image_fields`

### 6. Test Image Generation

```bash
# Start dev server
npm run dev

# In another terminal, test the API
curl -X POST http://localhost:3001/api/posts/[post-id]/generate-image \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{"prompt": "A modern illustration about artificial intelligence", "regenerate": true}'
```

## Files Created

### Core Services
- ✅ `server/providers/image-generator.ts` - Image generation provider interface
- ✅ `server/services/object-storage.ts` - R2 storage operations
- ✅ `server/services/image-service.ts` - High-level image orchestration

### API & Components
- ✅ `app/api/posts/[id]/generate-image/route.ts` - Image generation endpoint
- ✅ `components/ImagePreview.tsx` - React component for image display/regeneration

### Schemas & Types
- ✅ `lib/validation/image-schema.ts` - Zod schemas for image operations

### Database
- ✅ Updated `prisma/schema.prisma` with image fields
- ✅ Migration `20270101034536_add_image_fields` applied

### Workflow
- ✅ Updated `server/workflows/generate-weekly-post.ts` with image generation

### Documentation
- ✅ `docs/phase-6-image-generation.md` - Full implementation guide
- ✅ `docs/phase-6-quick-start.md` - This file

## Testing the Implementation

### 1. Test Workflow with Image Generation

```typescript
import { generateWeeklyPost, generateWeeklyCycleKey } from "@/server/workflows/generate-weekly-post";

const cycleKey = generateWeeklyCycleKey();
const result = await generateWeeklyPost(cycleKey);

console.log("Post created:", result.postId);
console.log("Image generated:", result.imageGenerated);
console.log("Image error:", result.imageError);
```

### 2. Test Manual Regeneration

From the dashboard (Phase 7 - upcoming):
1. Navigate to a post with generated content
2. View the ImagePreview component
3. Click "Regenerate Image"
4. Or click "Edit Prompt" to customize and regenerate

### 3. Verify Database

```sql
-- Check post with image
SELECT
  id,
  title,
  image_url,
  image_provider,
  image_generated_at,
  status
FROM posts
WHERE image_key IS NOT NULL
ORDER BY created_at DESC
LIMIT 5;

-- Check image generation logs
SELECT
  post_id,
  provider,
  model,
  status,
  duration,
  error_message,
  created_at
FROM generation_logs
WHERE agent_name = 'image-generator'
ORDER BY created_at DESC
LIMIT 10;
```

### 4. Test R2 Access

```bash
# Verify image is accessible
curl -I [R2_PUBLIC_URL]/posts/[post-id]/[timestamp]-[random].png
```

Should return `200 OK` with `Content-Type: image/png`

## Common Issues

### Issue: "R2 credentials are missing"

**Solution:** Verify all R2 environment variables are set:
```bash
echo $R2_ACCOUNT_ID
echo $R2_ACCESS_KEY_ID
echo $R2_SECRET_ACCESS_KEY
echo $R2_BUCKET_NAME
echo $R2_PUBLIC_URL
```

### Issue: "IMAGE_API_KEY environment variable is required"

**Solution:** Set the image provider API key:
```bash
IMAGE_PROVIDER="dall-e"
IMAGE_API_KEY="sk-proj-..."
```

### Issue: "Failed to upload image to R2"

**Solutions:**
1. Verify R2 API token has "Object Read & Write" permissions
2. Check bucket name matches exactly
3. Verify account ID is correct
4. Test R2 credentials with a simple upload script

### Issue: Image generation succeeds but image not accessible

**Solutions:**
1. Check R2 bucket public access settings
2. Verify `R2_PUBLIC_URL` matches actual public URL
3. Check CORS settings if accessing from browser
4. Verify image key format: `posts/[postId]/[timestamp]-[random].[ext]`

### Issue: "DALL-E API error: 429"

**Solution:** Rate limit exceeded. Wait and retry, or upgrade OpenAI tier.

### Issue: Images display broken in browser

**Solutions:**
1. Check browser console for CORS errors
2. Verify image URL is correct (includes public URL)
3. Check R2 bucket allows public reads
4. Clear browser cache

## Cost Estimates

### Cloudflare Workers AI (Default - FREE)
- **Generation:** $0.00 (within 10,000 Neurons/day free tier)
- **Weekly automation:** $0/year
- **Monthly testing:** $0/month
- **R2 Storage:** $0.00 (within 10GB free tier)

**Total: $0/year** ✅

### DALL-E 3 (Alternative - Paid)
- **Standard Quality:** $0.040 per image
- **HD Quality:** $0.080 per image
- **Weekly automation:** ~$2.08/year (52 images × $0.04)

### Stability AI (Alternative - Paid)
- Varies by model and credit plan
- Typically cheaper than DALL-E
- Check current pricing at platform.stability.ai

**Recommended:** Use Cloudflare Workers AI for zero-cost, high-quality images.

## Next Phase

After completing Phase 6, proceed to:

**Phase 7: Review and Approval Dashboard**
- Display generated images in post preview
- Allow manual image regeneration
- Show image generation status and errors
- Preview how post will look on Facebook

## Support

For issues or questions:
1. Check `docs/phase-6-image-generation.md` for detailed documentation
2. Review generation logs in database
3. Test each component individually (provider → storage → service)
4. Verify environment variables are set correctly
