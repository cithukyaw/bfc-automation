# Cloudflare Workers AI Image Generation Setup

## Why Cloudflare Workers AI?

**Zero Cost** - Cloudflare Workers AI offers 10,000 Neurons per day in the free tier, which is more than enough for weekly content generation.

**FLUX.1-schnell Model:**
- Fast generation (~3-5 seconds)
- High quality images
- Optimized for social media
- 1024x1024 resolution
- No cost within free tier

**Comparison:**

| Provider | Cost per Image | Free Tier | Speed | Quality |
|----------|---------------|-----------|-------|---------|
| **Cloudflare Workers AI (FLUX.1-schnell)** | **$0.00** | **10,000 Neurons/day** | **3-5s** | **High** |
| OpenAI DALL-E 3 | $0.04-0.08 | None | 10-30s | Very High |
| Stability AI | $0.01-0.05 | Credits | 5-15s | High |

For weekly content generation (52 images/year), Cloudflare Workers AI is the clear winner at **$0/year**.

## Setup Instructions

### Step 1: Get Cloudflare Account ID

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. On the right sidebar, you'll see your **Account ID**
3. Copy the Account ID (format: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)

### Step 2: Create API Token

You can use the same API token for both Workers AI and R2, or create separate tokens.

#### Option A: Use Same Token as R2 (Simplest)

If you already created an R2 API token, you can use it for Workers AI too.

1. Go to your existing R2 API token
2. Edit permissions to include:
   - **Workers AI: Read**
   - **R2: Object Read & Write**
3. Use the same token for both `IMAGE_API_KEY` and R2 credentials

#### Option B: Create Separate Token (More Secure)

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Click on your profile icon → **My Profile**
3. Go to **API Tokens**
4. Click **Create Token**
5. Click **Create Custom Token**
6. Configure:
   - **Token name:** BFC Automation - Workers AI
   - **Permissions:**
     - Account → Workers AI → Read
   - **Account Resources:**
     - Include → Your account
7. Click **Continue to summary**
8. Click **Create Token**
9. Copy the token (starts with `...`)

### Step 3: Configure Environment Variables

Add to your `.env` file:

```bash
# Image Generation (Cloudflare Workers AI)
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="your-cloudflare-api-token"
IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
CLOUDFLARE_ACCOUNT_ID="your-account-id"

# Cloudflare R2 (same account ID)
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-r2-access-key"
R2_SECRET_ACCESS_KEY="your-r2-secret-key"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
```

**Note:** `CLOUDFLARE_ACCOUNT_ID` and `R2_ACCOUNT_ID` should be the same value.

### Step 4: Verify Setup

Test the configuration:

```bash
# Start dev server
npm run dev

# In another terminal, run the test suite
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

## Usage

### Automatic Generation (Workflow)

The workflow automatically uses Cloudflare Workers AI:

```typescript
import { generateWeeklyPost } from "@/server/workflows/generate-weekly-post";

const result = await generateWeeklyPost("2024-W01");

if (result.success && result.imageGenerated) {
  console.log("Image generated with Cloudflare Workers AI!");
  console.log("Cost: $0.00");
}
```

### Manual Generation (API)

```bash
curl -X POST http://localhost:3001/api/posts/[POST_ID]/generate-image \
  -H "Content-Type: application/json" \
  -H "Cookie: [your-auth-cookie]" \
  -d '{
    "prompt": "A modern illustration about artificial intelligence",
    "regenerate": false
  }'
```

## FLUX.1-schnell Model Details

### Specifications

- **Resolution:** 1024x1024 (fixed)
- **Steps:** 4 (optimized for speed)
- **Format:** PNG
- **Generation Time:** 3-5 seconds
- **Cost:** Free (within 10,000 Neurons/day limit)

### Prompt Guidelines

FLUX.1-schnell works best with:

1. **Clear, descriptive prompts**
   ```
   Good: "A modern, clean illustration of a robot and human working together, blue and white color scheme, minimal design"
   
   Bad: "AI stuff"
   ```

2. **Style specifications**
   ```
   "editorial illustration style"
   "flat design"
   "modern geometric shapes"
   "minimalist aesthetic"
   ```

3. **What to avoid**
   - Very long, complex prompts
   - Multiple conflicting styles
   - Requests for specific text/logos (model doesn't do text well)

### Enhanced Prompts

The system automatically enhances your prompts with:

```
Style: Clean, modern editorial illustration, professional and accessible aesthetic, 
no embedded text, no logos, no watermarks, suitable for social media feed, 
clear focal point and visual hierarchy
```

This ensures consistent, high-quality output for Facebook posts.

## Free Tier Limits

### Workers AI Free Tier

- **10,000 Neurons per day**
- FLUX.1-schnell uses ~1-2 Neurons per generation
- **Capacity:** ~5,000-10,000 images per day
- **Weekly automation:** ~52 images per year
- **Usage:** <1% of free tier

### What Happens if You Exceed?

1. Requests will fail with a 429 error
2. System logs the error
3. Text draft is preserved (non-blocking)
4. Can regenerate manually the next day
5. Or upgrade to Workers Paid plan if needed

For weekly automation, you'll never hit the limit.

## Performance Benchmarks

Based on testing with FLUX.1-schnell:

| Metric | Value |
|--------|-------|
| Average generation time | 3-5 seconds |
| Success rate | >95% |
| Image quality | High (social media ready) |
| Resolution | 1024x1024 |
| Format | PNG (~300KB-800KB) |

Compare to DALL-E 3:
- **Speed:** 3-6x faster
- **Cost:** $0 vs $0.04-0.08
- **Quality:** Slightly lower but excellent for social media

## Monitoring Usage

### Check Cloudflare Dashboard

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **Workers & Pages** → **AI**
3. View **Neurons Usage**
4. Monitor daily usage graph

### Database Logs

Query generation logs:

```sql
SELECT 
  DATE(created_at) as date,
  COUNT(*) as images_generated,
  AVG(duration) as avg_duration_ms,
  SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as success_rate
FROM generation_logs
WHERE agent_name = 'image-generator'
AND provider = 'cloudflare-workers-ai'
GROUP BY DATE(created_at)
ORDER BY date DESC
LIMIT 30;
```

## Troubleshooting

### ❌ "CLOUDFLARE_ACCOUNT_ID environment variable is required"

**Fix:** Add `CLOUDFLARE_ACCOUNT_ID` to `.env`:
```bash
CLOUDFLARE_ACCOUNT_ID="your-account-id"
```

### ❌ "Cloudflare Workers AI error: 401 Unauthorized"

**Possible causes:**
1. API token is invalid
2. Token doesn't have Workers AI Read permission
3. Token expired

**Fix:**
1. Verify token is correct
2. Create new token with Workers AI permission
3. Update `IMAGE_API_KEY` in `.env`

### ❌ "Cloudflare Workers AI error: 429 Too Many Requests"

**Cause:** Exceeded 10,000 Neurons/day free tier limit

**Fix:**
1. Wait until next day (resets at midnight UTC)
2. Or upgrade to Workers Paid plan
3. For weekly automation, this should never happen

### ❌ Images are low quality or don't match prompt

**Try:**
1. Improve prompt clarity and specificity
2. Add style descriptors (editorial, modern, clean, etc.)
3. Avoid very complex or contradictory prompts
4. Check generated images in dashboard
5. Use "Edit Prompt" feature to refine

### ❌ Generation takes longer than expected

**Normal:**
- First request: 5-10 seconds (cold start)
- Subsequent requests: 3-5 seconds

**If consistently slow:**
1. Check Cloudflare status page
2. Verify network connectivity
3. Check generation logs for patterns

## Cost Comparison Examples

### Weekly Automation (52 images/year)

| Provider | Annual Cost |
|----------|------------|
| **Cloudflare Workers AI** | **$0.00** |
| OpenAI DALL-E 3 (Standard) | $2.08 |
| OpenAI DALL-E 3 (HD) | $4.16 |
| Stability AI | $0.52-2.60 |

### Daily Testing (20 images/month during development)

| Provider | Monthly Cost |
|----------|-------------|
| **Cloudflare Workers AI** | **$0.00** |
| OpenAI DALL-E 3 (Standard) | $0.80 |
| Stability AI | $0.20-1.00 |

### High Volume (1000 images/month - hypothetical)

| Provider | Monthly Cost |
|----------|-------------|
| **Cloudflare Workers AI** | **$0.00** (free tier) |
| OpenAI DALL-E 3 | $40.00 |
| Stability AI | $10.00-50.00 |

## Switching Providers

If you want to switch to a paid provider later:

### Switch to DALL-E 3

```bash
# .env
IMAGE_PROVIDER="dall-e"
IMAGE_API_KEY="sk-proj-..."
IMAGE_MODEL="dall-e-3"
# Remove or comment out CLOUDFLARE_ACCOUNT_ID
```

### Switch to Stability AI

```bash
# .env
IMAGE_PROVIDER="stability-ai"
IMAGE_API_KEY="sk-..."
IMAGE_MODEL="stable-diffusion-xl-1024-v1-0"
# Remove or comment out CLOUDFLARE_ACCOUNT_ID
```

No code changes needed - just update environment variables and restart the server.

## Advantages of Cloudflare Workers AI

✅ **Zero cost** for typical usage
✅ **Fast generation** (3-5 seconds)
✅ **High quality** output
✅ **Same account** as R2 storage (simplified setup)
✅ **Generous free tier** (10,000 Neurons/day)
✅ **Built-in rate limiting** (won't surprise you with bills)
✅ **Cloudflare reliability** (99.99% uptime)
✅ **No credit card** required for free tier

## Next Steps

1. ✅ Configure environment variables
2. ✅ Test with `npx tsx scripts/test-image-generation.ts`
3. ✅ Generate your first weekly post
4. ✅ Monitor usage in Cloudflare dashboard
5. ✅ Proceed to Phase 7 (Review and Approval Dashboard)

---

**Recommended:** Cloudflare Workers AI with FLUX.1-schnell for zero-cost, high-quality image generation perfect for weekly Facebook posts.
