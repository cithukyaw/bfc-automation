# Phase 6: Image Generation and Storage - Complete ✅

## Overview

Phase 6 implements **zero-cost** image generation using Cloudflare Workers AI with the FLUX.1-schnell model, integrated with Cloudflare R2 for storage.

### Key Features

✅ **Zero Cost** - Uses Cloudflare Workers AI free tier (10,000 Neurons/day)
✅ **Fast Generation** - 3-5 seconds per image
✅ **High Quality** - 1024x1024 PNG images perfect for social media
✅ **Multiple Providers** - Supports Cloudflare Workers AI, DALL-E 3, Stability AI
✅ **Non-Blocking** - Image failures never lose text drafts
✅ **Manual Regeneration** - React component for easy image regeneration
✅ **Comprehensive Logging** - All attempts tracked in database

## Architecture

### Workflow Diagram

```
┌─────────────────────────────────────────────────┐
│          Weekly Post Generation Workflow         │
└──────────────────┬──────────────────────────────┘
                   │
                   ├──> Select Topic
                   │
                   ├──> Generate Content (Gemini)
                   │
                   ├──> Review Content (Gemini)
                   │
                   ├──> Generate Image (Cloudflare Workers AI)
                   │    │
                   │    ├──> FLUX.1-schnell model
                   │    ├──> 3-5 second generation
                   │    └──> Returns PNG Buffer
                   │
                   ├──> Upload to R2
                   │    │
                   │    ├──> Unique key: posts/{id}/{timestamp}.png
                   │    ├──> Public URL generated
                   │    └──> Metadata stored in database
                   │
                   └──> Status: pending_approval
```

### Components

1. **Image Provider** (`server/providers/image-generator.ts`)
   - Unified interface for multiple image generation providers
   - Supports Cloudflare Workers AI (default, zero-cost), DALL-E 3, and Stability AI
   - Handles API communication and error handling

2. **Object Storage Service** (`server/services/object-storage.ts`)
   - Manages Cloudflare R2 uploads, downloads, and deletions
   - Generates unique storage keys
   - Provides public URLs for stored images

3. **Image Service** (`server/services/image-service.ts`)
   - High-level orchestration of image generation and storage
   - Integrates with database to track image metadata
   - Handles cleanup of old images during regeneration

4. **API Endpoints**
   - `POST /api/posts/[id]/generate-image` - Generate or regenerate images

5. **React Components**
   - `ImagePreview.tsx` - Display images with regeneration controls

6. **Workflow Integration**
   - Updated `generate-weekly-post.ts` to include image generation
   - Non-blocking image generation (text draft is never lost due to image failures)

### Database Schema

Added to `Post` model:
- `image_key` - Storage key in R2
- `image_url` - Public URL for delivery
- `image_prompt` - Prompt used for generation
- `image_provider` - Provider name (dall-e, stability-ai)
- `image_generated_at` - Generation timestamp

Updated `GenerationLog` model:
- Extended `agent_name` to include "image-generator"
- Extended `provider` to include image providers

## Configuration

### Quick Setup (Recommended - Zero Cost)

```bash
# Image Generation (Cloudflare Workers AI - FREE)
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="your-cloudflare-api-token"
IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
CLOUDFLARE_ACCOUNT_ID="your-account-id"

# Image Storage (Same Cloudflare Account)
R2_ACCOUNT_ID="your-account-id"  # Same as CLOUDFLARE_ACCOUNT_ID
R2_ACCESS_KEY_ID="your-r2-access-key"
R2_SECRET_ACCESS_KEY="your-r2-secret-key"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
```

### Environment Variables

Add to `.env`:

```bash
# Image Generation
IMAGE_PROVIDER="dall-e"              # Options: dall-e, stability-ai
IMAGE_API_KEY="sk-..."               # API key for selected provider
IMAGE_MODEL="dall-e-3"               # Optional model specification

# Cloudflare R2 Storage
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key"
R2_SECRET_ACCESS_KEY="your-secret"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://images.yourdomain.com"
```

### Cloudflare R2 Setup

1. **Create R2 Bucket**
   ```bash
   # In Cloudflare dashboard:
   # Storage & Databases > R2 > Create bucket
   # Name: bfc-automation-images
   ```

2. **Create API Token**
   ```bash
   # R2 > Manage R2 API Tokens > Create API Token
   # Permissions: Object Read & Write
   # Copy: Access Key ID and Secret Access Key
   ```

3. **Configure Public Access**
   ```bash
   # R2 bucket settings > Public URL
   # Connect custom domain or use R2.dev subdomain
   # Set CORS policy if needed for browser uploads
   ```

4. **Set Public URL**
   ```bash
   R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
   # or
   R2_PUBLIC_URL="https://images.yourdomain.com"
   ```

### Image Provider Setup

#### Cloudflare Workers AI (Recommended - FREE)

```bash
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="your-cloudflare-api-token"
IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
CLOUDFLARE_ACCOUNT_ID="your-account-id"
```

**Setup:**
1. Log in to https://dash.cloudflare.com/
2. Copy Account ID from right sidebar
3. Go to My Profile → API Tokens
4. Create token with "Workers AI: Read" permission (can reuse R2 token)
5. Copy the token

**Pricing:**
- **Free Tier:** 10,000 Neurons/day
- **Cost per image:** $0.00 (within free tier)
- **Weekly automation:** 52 images/year = $0.00
- **Generation time:** 3-5 seconds

**See:** [cloudflare-workers-ai-setup.md](./cloudflare-workers-ai-setup.md) for detailed setup.

#### DALL-E 3 (OpenAI) - Alternative

```bash
IMAGE_PROVIDER="dall-e"
IMAGE_API_KEY="sk-proj-..."  # Get from platform.openai.com
IMAGE_MODEL="dall-e-3"       # Optional, defaults to dall-e-3
```

**Pricing:**
- Standard quality: $0.040 per image (1024x1024)
- HD quality: $0.080 per image (1024x1024)
- Weekly automation: ~$2.08/year

#### Stability AI - Alternative

```bash
IMAGE_PROVIDER="stability-ai"
IMAGE_API_KEY="sk-..."  # Get from platform.stability.ai
IMAGE_MODEL="stable-diffusion-xl-1024-v1-0"
```

**Pricing:**
- Varies by model and credits

### Provider Comparison

| Feature | Cloudflare Workers AI | DALL-E 3 | Stability AI |
|---------|----------------------|----------|--------------|
| **Cost** | **$0.00** | $0.04-0.08 | $0.01-0.05 |
| **Speed** | **3-5s** | 10-30s | 5-15s |
| **Quality** | High | Very High | High |
| **Free Tier** | **10k Neurons/day** | None | Credits |
| **Best For** | **Weekly automation** | High-quality needs | Batch processing |

**Recommendation:** Cloudflare Workers AI for zero-cost, high-quality weekly automation.

## Usage

### Automatic Generation (Workflow)

The weekly workflow automatically generates images:

```typescript
import { generateWeeklyPost } from "@/server/workflows/generate-weekly-post";

const result = await generateWeeklyPost("2024-W01");

if (result.success) {
  console.log(`Post ${result.postId} created`);
  console.log(`Image generated: ${result.imageGenerated}`);
  if (result.imageError) {
    console.warn(`Image error: ${result.imageError}`);
  }
}
```

### Manual Regeneration (API)

```typescript
// Regenerate with existing prompt
const response = await fetch(`/api/posts/${postId}/generate-image`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ regenerate: true }),
});

// Regenerate with custom prompt
const response = await fetch(`/api/posts/${postId}/generate-image`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "A modern illustration of AI technology...",
  }),
});
```

### UI Component

```tsx
import ImagePreview from "@/components/ImagePreview";

<ImagePreview
  postId={post.id}
  imageUrl={post.image_url}
  imagePrompt={post.image_prompt}
  onImageRegenerated={(newUrl) => {
    // Handle regeneration
    console.log("New image:", newUrl);
  }}
  editable={true}
/>
```

## Error Handling

### Non-Blocking Failures

Image generation failures do **not** block text draft creation:

```typescript
// Workflow continues even if image fails
const result = await generateWeeklyPost(cycleKey);

if (result.success) {
  // Post created successfully
  if (!result.imageGenerated) {
    // Text is safe, image can be regenerated later
    console.warn("Image generation failed:", result.imageError);
  }
}
```

### Logged Errors

All failures are logged to `generation_logs`:

```sql
SELECT * FROM generation_logs
WHERE agent_name = 'image-generator'
AND status = 'failure'
ORDER BY created_at DESC;
```

## Security Considerations

### Credentials

✅ **Secure:**
- All API keys stored in server-side environment variables
- R2 credentials never exposed to client
- No secrets in Git or client bundle

❌ **Never:**
- Commit API keys to Git
- Expose credentials in client-side code
- Log full API responses (may contain sensitive data)

### Access Control

- Image generation endpoints require authentication
- Only authenticated admins can regenerate images
- R2 bucket permissions set to read-only for public URLs

### Content Policy

Image prompts are enhanced with guidelines:
- No embedded text, logos, or watermarks
- Clean, professional aesthetic
- Suitable for social media

## Testing

### Test Image Generation

```typescript
import { generateImage } from "@/server/providers/image-generator";

const result = await generateImage({
  prompt: "A modern illustration about artificial intelligence",
  size: "1024x1024",
  quality: "standard",
});

if (result.success) {
  console.log("Image generated:", result.imageData.length, "bytes");
}
```

### Test R2 Upload

```typescript
import { uploadImage, getImageUrl } from "@/server/services/object-storage";

const testImage = Buffer.from("fake-image-data");
const result = await uploadImage(testImage, "test/image.png", "image/png");

console.log("Uploaded to:", result.url);
```

### Test Complete Flow

```bash
# 1. Generate a test post
npm run db:seed  # Seeds topics

# 2. Run workflow
curl -X POST http://localhost:3001/api/cron/generate \
  -H "Content-Type: application/json" \
  -d '{"secret": "your-cron-secret"}'

# 3. Check database
SELECT id, title, image_url, image_generated_at FROM posts ORDER BY created_at DESC LIMIT 1;

# 4. Verify image accessible
curl -I https://your-r2-url/posts/.../image.png
```

## Performance

### Generation Time

| Provider | Average Time | First Request |
|----------|-------------|---------------|
| **Cloudflare Workers AI** | **3-5 seconds** | 5-8 seconds |
| DALL-E 3 | 10-30 seconds | 15-35 seconds |
| Stability AI | 5-15 seconds | 8-20 seconds |

### Storage

- Average image size: ~300KB-1MB (PNG)
- R2 Free Tier: 10GB storage, no egress fees
- ~10,000-30,000 images in free tier

### Rate Limits

**Cloudflare Workers AI:**
- Free tier: 10,000 Neurons/day
- ~5,000-10,000 images per day capacity
- Weekly automation: <0.015% of daily limit

**DALL-E 3:**
- Tier 1: 5 requests/minute
- Tier 2+: Higher limits

**Stability AI:**
- Depends on credits and plan

## Cost Analysis

### Zero-Cost Configuration (Recommended)

| Service | Free Tier | Usage (Weekly Posts) | Cost |
|---------|-----------|---------------------|------|
| Cloudflare Workers AI | 10,000 Neurons/day | ~1 Neuron/week | **$0** |
| Cloudflare R2 Storage | 10GB storage | ~50MB/year | **$0** |
| **Total** | | | **$0/year** ✅ |

### Alternative Configurations

| Provider | Cost per Image | Annual Cost (52 images) |
|----------|---------------|-------------------------|
| **Cloudflare Workers AI** | **$0.00** | **$0.00** |
| DALL-E 3 (Standard) | $0.04 | $2.08 |
| DALL-E 3 (HD) | $0.08 | $4.16 |
| Stability AI | $0.01-0.05 | $0.52-2.60 |

**Savings with Cloudflare Workers AI: 100%**

## Troubleshooting

### Image Generation Fails

1. Check API key validity
2. Verify provider quota/credits
3. Check generation logs:
   ```sql
   SELECT * FROM generation_logs
   WHERE agent_name = 'image-generator'
   ORDER BY created_at DESC LIMIT 10;
   ```

### R2 Upload Fails

1. Verify R2 credentials
2. Check bucket permissions
3. Verify bucket name matches configuration
4. Test R2 connection:
   ```typescript
   import { imageExists } from "@/server/services/object-storage";
   const exists = await imageExists("test-key");
   ```

### Images Not Displaying

1. Check R2 public URL configuration
2. Verify CORS settings if needed
3. Check image URL in database matches R2 public URL
4. Test direct URL access in browser

### Migration Issues

If database migration fails:

```bash
# Reset and reapply
npm run db:migrate -- reset
npm run db:migrate
```

## Monitoring

### Key Metrics

- Image generation success rate
- Average generation time
- R2 storage usage
- Failed generation attempts

### Query Examples

```sql
-- Success rate (last 30 days)
SELECT
  COUNT(CASE WHEN status = 'success' THEN 1 END) * 100.0 / COUNT(*) as success_rate
FROM generation_logs
WHERE agent_name = 'image-generator'
AND created_at > NOW() - INTERVAL '30 days';

-- Average generation time
SELECT AVG(duration) as avg_ms
FROM generation_logs
WHERE agent_name = 'image-generator'
AND status = 'success';

-- Storage usage estimate
SELECT COUNT(*) * 500000 / 1024 / 1024 as estimated_mb
FROM posts
WHERE image_key IS NOT NULL;
```

## Next Steps

After Phase 6, proceed to:

- **Phase 7:** Review and approval dashboard
- Add image preview to post editor
- Display image in post list view
- Add image metadata to publishing workflow

## File Structure

```
server/
  providers/
    image-generator.ts          # Image provider interface
      ├─ CloudflareWorkersAIProvider (default, zero-cost)
      ├─ DallEProvider (alternative, paid)
      └─ StabilityAIProvider (alternative, paid)

  services/
    image-service.ts            # High-level image orchestration
    object-storage.ts           # R2 upload/download operations

components/
  ImagePreview.tsx              # React component for image display/regeneration

app/api/posts/[id]/generate-image/
  route.ts                      # API endpoint for manual generation

lib/validation/
  image-schema.ts               # Zod schemas for image operations

scripts/
  test-image-generation.ts      # Comprehensive test suite
```

## Testing

### Test Suite

Run comprehensive tests:

```bash
npx tsx scripts/test-image-generation.ts
```

Expected output:
```
✓ Environment Configuration
✓ Image Provider (Cloudflare Workers AI)
✓ R2 Storage
✓ Image Service
✓ Image Regeneration
✓ Error Handling

🎉 All tests passed! (6/6)
```

## Related Documentation

- **[Cloudflare Workers AI Setup](./cloudflare-workers-ai-setup.md)** - Detailed Cloudflare setup guide
- **[Quick Start Guide](./phase-6-quick-start.md)** - Fast reference
- **[Setup Checklist](./SETUP-CHECKLIST-PHASE-6.md)** - Step-by-step instructions

## References

- [Cloudflare Workers AI Documentation](https://developers.cloudflare.com/workers-ai/)
- [FLUX.1-schnell Model](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/)
- [OpenAI DALL-E API Documentation](https://platform.openai.com/docs/guides/images)
- [Stability AI Documentation](https://platform.stability.ai/docs)
- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
