# Phase 6 Setup Checklist

Complete these steps to activate image generation for your BFC Automation project.

## Prerequisites

- ✅ Phases 0-5 completed
- ✅ Database migrations applied
- ✅ Development environment running

## Setup Steps

### 1. Choose Image Provider

#### Option A: Cloudflare Workers AI (Recommended - FREE)

**Pros:**
- ✅ Zero cost (10,000 Neurons/day free tier)
- ✅ Fast generation (3-5 seconds)
- ✅ High quality FLUX.1-schnell model
- ✅ Same account as R2 storage
- ✅ No credit card required

**Cons:**
- Free tier limit (10,000 Neurons/day - more than enough for weekly posts)

**Setup:**
1. Log in to https://dash.cloudflare.com/
2. Copy your Account ID from sidebar
3. Go to My Profile → API Tokens
4. Create token with "Workers AI: Read" permission
5. Copy the token

#### Option B: DALL-E 3

**Pros:**
- Very high quality, natural images
- Easy to use
- Good style consistency

**Cons:**
- More expensive ($0.04-0.08 per image)
- Requires OpenAI API key and payment method

**Setup:**
1. Go to https://platform.openai.com/api-keys
2. Create new API key
3. Copy the key (starts with `sk-proj-...`)

#### Option C: Stability AI

**Pros:**
- More affordable than DALL-E
- Good for illustrations
- Flexible models

**Cons:**
- Requires credits/subscription
- More configuration needed

**Setup:**
1. Go to https://platform.stability.ai/
2. Create account and get API key
3. Purchase credits if needed

### 2. Set Up Cloudflare R2

#### Step 1: Create R2 Bucket

```
1. Log in to Cloudflare Dashboard
2. Navigate to: R2 Object Storage
3. Click "Create bucket"
4. Name: bfc-automation-images
5. Location: Automatic
6. Click "Create bucket"
```

#### Step 2: Create API Token

```
1. In R2 dashboard, click "Manage R2 API Tokens"
2. Click "Create API token"
3. Name: BFC Automation Images
4. Permissions: Object Read & Write
5. Apply to: Specific buckets > bfc-automation-images
6. Click "Create API Token"
7. Copy: Access Key ID, Secret Access Key, Account ID
   ⚠️ Save these now - you can't see secret again!
```

#### Step 3: Enable Public Access

```
1. Open bucket settings
2. Go to "Settings" tab
3. Under "Public access", click "Connect Domain" or "Enable R2.dev subdomain"
4. Copy the public URL (e.g., https://pub-xxxxx.r2.dev)
```

### 3. Configure Environment Variables

Add to your `.env` file:

#### Option A: Cloudflare Workers AI (Recommended - FREE)

```bash
# Image Generation Provider
IMAGE_PROVIDER="cloudflare-workers-ai"
IMAGE_API_KEY="your-cloudflare-api-token"
IMAGE_MODEL="@cf/black-forest-labs/flux-1-schnell"
CLOUDFLARE_ACCOUNT_ID="your-account-id"

# Cloudflare R2 Storage (same account)
R2_ACCOUNT_ID="your-account-id"  # Same as CLOUDFLARE_ACCOUNT_ID
R2_ACCESS_KEY_ID="your-access-key-id"
R2_SECRET_ACCESS_KEY="your-secret-key"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
```

#### Option B: DALL-E 3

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

#### Option C: Stability AI

```bash
# Image Generation Provider
IMAGE_PROVIDER="stability-ai"
IMAGE_API_KEY="sk-..."
IMAGE_MODEL="stable-diffusion-xl-1024-v1-0"

# Cloudflare R2 Storage
R2_ACCOUNT_ID="your-account-id"
R2_ACCESS_KEY_ID="your-access-key-id"
R2_SECRET_ACCESS_KEY="your-secret-key"
R2_BUCKET_NAME="bfc-automation-images"
R2_PUBLIC_URL="https://pub-xxxxx.r2.dev"
```

### 4. Verify Configuration

```bash
# Check environment variables are set
node -e "console.log({
  IMAGE_PROVIDER: process.env.IMAGE_PROVIDER,
  IMAGE_API_KEY: process.env.IMAGE_API_KEY?.substring(0,10) + '...',
  R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
  R2_BUCKET_NAME: process.env.R2_BUCKET_NAME,
  R2_PUBLIC_URL: process.env.R2_PUBLIC_URL
})"
```

Should output all values (not undefined).

### 5. Run Database Migration

```bash
# Generate Prisma client with new schema
npm run db:generate

# Migration should already be applied, but verify:
npm run db:migrate
```

Expected output: `Migration 20270101034536_add_image_fields already applied`

### 6. Test the Setup

Run the test suite:

```bash
npx tsx scripts/test-image-generation.ts
```

Expected results:
```
✓ Environment Configuration
✓ Image Provider
✓ R2 Storage
✓ Image Service
✓ Image Regeneration
✓ Error Handling

🎉 All tests passed! (6/6)
```

### 7. Test in Application

#### Option A: Via Workflow

```bash
# Start dev server
npm run dev

# In another terminal, trigger generation
curl -X POST http://localhost:3001/api/test/generate-post
```

#### Option B: Via API

```bash
# Get a post ID from database
# Then call the image generation endpoint

curl -X POST http://localhost:3001/api/posts/[POST_ID]/generate-image \
  -H "Content-Type: application/json" \
  -H "Cookie: [your-auth-cookie]" \
  -d '{
    "prompt": "A modern illustration about artificial intelligence",
    "regenerate": false
  }'
```

### 8. Verify Image Storage

1. Check database for image URL:
   ```sql
   SELECT id, title, image_url, image_provider, image_generated_at
   FROM posts
   WHERE image_key IS NOT NULL
   ORDER BY created_at DESC
   LIMIT 5;
   ```

2. Open image URL in browser to verify accessibility

3. Check R2 bucket in Cloudflare dashboard - should see files in `posts/` directory

## Troubleshooting

### ❌ "IMAGE_API_KEY environment variable is required"

**Fix:** Add `IMAGE_API_KEY` to `.env` file

### ❌ "R2 credentials are missing"

**Fix:** Add all R2 variables to `.env`:
- R2_ACCOUNT_ID
- R2_ACCESS_KEY_ID
- R2_SECRET_ACCESS_KEY
- R2_BUCKET_NAME
- R2_PUBLIC_URL

### ❌ "Failed to upload image to R2"

**Possible causes:**
1. Wrong account ID
2. API token doesn't have write permissions
3. Bucket name mismatch
4. Token expired/revoked

**Fix:**
1. Verify account ID matches Cloudflare dashboard
2. Regenerate API token with correct permissions
3. Double-check bucket name exactly matches
4. Create new API token if needed

### ❌ "DALL-E API error: 401 Unauthorized"

**Fix:**
1. Verify API key is correct
2. Check OpenAI account has credits
3. Ensure API key has proper permissions

### ❌ "DALL-E API error: 429 Too Many Requests"

**Fix:**
1. Wait 60 seconds
2. Consider upgrading OpenAI tier
3. Implement request queuing (Phase 10)

### ❌ Image generated but 404 when accessing

**Possible causes:**
1. R2 public access not enabled
2. Wrong public URL in configuration
3. CORS issues (if accessing from browser)

**Fix:**
1. Enable R2.dev subdomain or connect custom domain
2. Update `R2_PUBLIC_URL` in `.env`
3. Add CORS policy in R2 bucket settings if needed

### ❌ Build fails with TypeScript errors

**Fix:**
```bash
# Regenerate Prisma client
npm run db:generate

# Clear Next.js cache
rm -rf .next

# Rebuild
npm run build
```

## Verification Checklist

Before considering Phase 6 complete:

- [ ] Environment variables configured
- [ ] R2 bucket created and accessible
- [ ] API key valid and tested
- [ ] Test suite passes (6/6 tests)
- [ ] At least one image generated successfully
- [ ] Image accessible via public URL
- [ ] Database contains image metadata
- [ ] Generation logs show successful attempts
- [ ] Build completes without errors
- [ ] ImagePreview component renders (ready for Phase 7)

## Cost Monitoring

### Cloudflare Workers AI (Default - FREE)

**Free Tier:**
- 10,000 Neurons per day
- FLUX.1-schnell uses ~1-2 Neurons per generation
- **Weekly automation:** 52 images/year = **$0**
- **Testing:** 100 images/month = **$0**

**Monitor Usage:**
- Dashboard: https://dash.cloudflare.com/ → Workers & Pages → AI
- Check Neurons usage graph
- Set up alerts if approaching limits (unlikely for weekly posts)

### DALL-E 3 (Alternative - Paid)

**Initial Testing (First Month)**

**Estimated:**
- 20 test images × $0.04 = $0.80
- R2 storage: $0.00 (free tier)
- **Total: ~$1**

**Production (Weekly Posts)**

**Estimated:**
- 52 images/year × $0.04 = $2.08
- R2 storage: $0.00 (well under 10GB)
- **Total: ~$2-3/year**

**Monitor Usage**

**OpenAI:**
- Dashboard: https://platform.openai.com/usage
- Set spending limits if desired

### Cloudflare R2 (All Providers)

**Free Tier:**
- Storage: 10GB
- Egress: Unlimited (no charges)
- Operations: Generous free tier

**Monitor:**
- Dashboard: Cloudflare → R2 → [bucket] → Metrics
- Storage usage
- Request counts

## Security Checklist

- [ ] API keys in `.env`, not in code
- [ ] `.env` file in `.gitignore`
- [ ] No secrets in client-side code
- [ ] R2 API token has minimal required permissions
- [ ] Image generation endpoints require authentication
- [ ] No sensitive data in error logs

## Next Steps After Setup

1. **Phase 7:** Build review dashboard with ImagePreview
2. **Phase 8:** Integrate images into Facebook publishing
3. **Phase 9:** Enable weekly automation with images
4. **Monitor:** Track generation success rate and costs

## Support

If you encounter issues:

1. Check [docs/phase-6-image-generation.md](./phase-6-image-generation.md)
2. Review [docs/phase-6-quick-start.md](./phase-6-quick-start.md)
3. Run diagnostic: `npx tsx scripts/test-image-generation.ts`
4. Check generation logs in database
5. Verify environment variables are loaded

## Completion

✅ Once all checklist items pass, Phase 6 is ready for production use.

You can now proceed to **Phase 7: Review and Approval Dashboard** which will integrate the image generation system into the admin UI.

---

**Setup Time Estimate:** 20-30 minutes
**Skill Level:** Intermediate (requires API keys and cloud storage setup)
**Cost:** ~$1 for testing, ~$2-5/year for production
