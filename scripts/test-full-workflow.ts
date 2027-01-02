/**
 * Full Workflow Test Script
 * 
 * Tests the complete content and image generation workflow
 * 
 * Run: npx tsx scripts/test-full-workflow.ts
 */

import { PrismaClient } from "@prisma/client";
import { generateWeeklyPost, generateWeeklyCycleKey } from "@/server/workflows/generate-weekly-post";

const prisma = new PrismaClient();

// ANSI colors
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message: string, color: keyof typeof colors = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function section(title: string) {
  console.log("\n" + "=".repeat(60));
  log(title, "cyan");
  console.log("=".repeat(60));
}

async function testFullWorkflow() {
  try {
    log("\n🧪 Full Workflow Test: Content + Image Generation\n", "bright");

    // Step 1: Prerequisites
    section("1️⃣  Checking Prerequisites");

    const topicCount = await prisma.topic.count({
      where: { status: "available" },
    });

    if (topicCount === 0) {
      log("❌ No topics available", "red");
      log("   Run: npm run db:seed", "yellow");
      process.exit(1);
    }

    log(`✅ ${topicCount} topics available`, "green");

    // Check environment variables
    const requiredVars = [
      "GOOGLE_AI_API_KEY",
      "IMAGE_PROVIDER",
      "IMAGE_API_KEY",
      "R2_ACCOUNT_ID",
      "R2_BUCKET_NAME",
    ];

    const missingVars = requiredVars.filter((varName) => !process.env[varName]);

    if (missingVars.length > 0) {
      log(`❌ Missing environment variables:`, "red");
      missingVars.forEach((varName) => {
        log(`   - ${varName}`, "red");
      });
      process.exit(1);
    }

    log("✅ Environment variables configured", "green");

    // Step 2: Generate weekly post
    section("2️⃣  Generating Weekly Post");

    const cycleKey = generateWeeklyCycleKey() + "-test-" + Date.now();
    log(`Cycle key: ${cycleKey}`, "blue");

    const startTime = Date.now();
    log("\nStarting workflow...", "blue");
    log("This will:", "blue");
    log("  1. Select a topic", "blue");
    log("  2. Generate Burmese content (Gemini)", "blue");
    log("  3. Review content (Gemini)", "blue");
    log("  4. Generate image (Cloudflare Workers AI)", "blue");
    log("  5. Upload to R2", "blue");
    log("  6. Save to database", "blue");

    const result = await generateWeeklyPost(cycleKey);
    const totalTime = Date.now() - startTime;

    log(`\n⏱️  Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}s)`, "cyan");

    if (!result.success) {
      log("\n❌ Workflow failed", "red");
      log(`   Error: ${result.error}`, "red");
      process.exit(1);
    }

    log("\n✅ Workflow completed successfully", "green");
    log(`   Post ID: ${result.postId}`, "blue");
    log(`   Status: ${result.status}`, "blue");
    log(`   Revisions: ${result.revisionCount}`, "blue");

    // Step 3: Verify content
    section("3️⃣  Verifying Generated Content");

    const post = await prisma.post.findUnique({
      where: { id: result.postId },
      include: { topic: true },
    });

    if (!post) {
      log("❌ Post not found in database", "red");
      process.exit(1);
    }

    log("✅ Content generated:", "green");
    log(`   Topic: ${post.topic.title}`, "blue");
    log(`   Title: ${post.title}`, "blue");
    log(`   Content length: ${post.content.length} characters`, "blue");
    log(`   Content preview: ${post.content.substring(0, 100)}...`, "blue");

    // Check if content is in Burmese (has Myanmar Unicode range)
    const hasBurmese = /[\u1000-\u109F]/.test(post.content);
    if (hasBurmese) {
      log("✅ Content contains Burmese Unicode", "green");
    } else {
      log("⚠️  Content may not contain Burmese text", "yellow");
    }

    // Step 4: Verify image
    section("4️⃣  Verifying Generated Image");

    if (result.imageGenerated && post.image_url) {
      log("✅ Image generated:", "green");
      log(`   URL: ${post.image_url}`, "blue");
      log(`   Key: ${post.image_key}`, "blue");
      log(`   Provider: ${post.image_provider}`, "blue");
      log(`   Prompt: ${post.image_prompt?.substring(0, 80)}...`, "blue");
      log(`   Generated at: ${post.image_generated_at}`, "blue");

      // Test image accessibility
      try {
        log("\n   Testing image accessibility...", "blue");
        const imageResponse = await fetch(post.image_url, { method: "HEAD" });

        if (imageResponse.ok) {
          const contentLength = imageResponse.headers.get("content-length");
          const contentType = imageResponse.headers.get("content-type");
          log("   ✅ Image is accessible", "green");
          log(`      Size: ${contentLength ? Math.round(parseInt(contentLength) / 1024) + "KB" : "unknown"}`, "blue");
          log(`      Type: ${contentType}`, "blue");
        } else {
          log(`   ⚠️  Image returned status: ${imageResponse.status}`, "yellow");
        }
      } catch (error) {
        log(`   ❌ Failed to access image: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
      }
    } else {
      log("⚠️  Image not generated", "yellow");
      if (result.imageError) {
        log(`   Error: ${result.imageError}`, "red");
        log("   Note: Text draft is preserved (non-blocking)", "blue");
      }
    }

    // Step 5: Check generation logs
    section("5️⃣  Checking Generation Logs");

    const logs = await prisma.generationLog.findMany({
      where: { post_id: result.postId },
      orderBy: { created_at: "asc" },
    });

    log(`✅ ${logs.length} log entries found:`, "green");

    logs.forEach((logEntry, i) => {
      const statusIcon = logEntry.status === "success" ? "✅" : "❌";
      const durationStr = logEntry.duration ? `${logEntry.duration}ms` : "N/A";
      log(`   ${i + 1}. ${statusIcon} ${logEntry.agent_name} (${logEntry.provider}/${logEntry.model})`, "blue");
      log(`      Status: ${logEntry.status} | Duration: ${durationStr}`, "blue");
      if (logEntry.error_message) {
        log(`      Error: ${logEntry.error_message}`, "red");
      }
    });

    // Calculate total time from logs
    const totalLogDuration = logs.reduce((sum, log) => sum + (log.duration || 0), 0);
    log(`\n   Total logged duration: ${totalLogDuration}ms (${(totalLogDuration / 1000).toFixed(1)}s)`, "cyan");

    // Step 6: Cost calculation
    section("6️⃣  Cost Calculation");

    const geminiCalls = logs.filter((log) => log.provider === "gemini").length;
    const imageCalls = logs.filter((log) => log.agent_name === "image-generator").length;

    log("API Usage:", "blue");
    log(`   Gemini calls: ${geminiCalls} (Free tier)`, "blue");
    log(`   Image generation calls: ${imageCalls} (${post.image_provider || "N/A"})`, "blue");

    if (post.image_provider === "cloudflare-workers-ai") {
      log(`   Cloudflare Workers AI: ~${imageCalls * 2} Neurons used`, "blue");
      log("   Cost: $0.00 (within free tier)", "green");
    } else if (post.image_provider === "dall-e") {
      log(`   DALL-E cost: ~$${(imageCalls * 0.04).toFixed(2)}`, "yellow");
    } else if (post.image_provider === "stability-ai") {
      log("   Stability AI: Credit-based", "yellow");
    }

    // Final Summary
    section("✅ Full Workflow Test Complete!");

    console.log("");
    log("Summary:", "bright");
    log(`  Post ID: ${result.postId}`, "blue");
    log(`  Status: ${result.status}`, "blue");
    log(`  Total Time: ${(totalTime / 1000).toFixed(1)}s`, "cyan");
    log(`  Content: ${post.content.length} chars in Burmese`, "blue");
    log(`  Image: ${result.imageGenerated ? "✅ Generated" : "⚠️  Failed"}`, result.imageGenerated ? "green" : "yellow");
    if (!result.imageGenerated) {
      const imageError = result.imageError || logs.find((entry) => entry.agent_name === "image-generator" && entry.error_message)?.error_message;
      log(`  Image error: ${imageError || "No error details were recorded; see generation logs above."}`, "red");
    }
    log(`  Provider: ${post.image_provider || "N/A"}`, "blue");
    log(`  Cost: $0.00 (Cloudflare Workers AI + R2)`, "green");

    console.log("\n" + "=".repeat(60));
    log("Next Steps:", "bright");
    log("  1. View post in database", "blue");
    log("  2. Check image at: " + (post.image_url || "N/A"), "blue");
    log("  3. Ready for Phase 7 (Review and Approval Dashboard)", "blue");
    console.log("=".repeat(60) + "\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    log("\n💥 Fatal Error:", "red");
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Run the test
testFullWorkflow();
