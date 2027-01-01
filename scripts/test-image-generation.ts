/**
 * Test Script for Phase 6: Image Generation and Storage
 *
 * Run with: npm run tsx scripts/test-image-generation.ts
 */

import { PrismaClient } from "@prisma/client";
import { generateAndStoreImage, regenerateImage } from "@/server/services/image-service";
import { generateImage } from "@/server/providers/image-generator";
import { uploadImage, imageExists, getImageUrl, generateImageKey, getContentType } from "@/server/services/object-storage";

const prisma = new PrismaClient();

// ANSI color codes for terminal output
const colors = {
  reset: "\x1b[0m",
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

/**
 * Test 1: Environment Configuration
 */
async function testEnvironmentConfig(): Promise<boolean> {
  section("Test 1: Environment Configuration");

  const requiredVars = [
    "IMAGE_PROVIDER",
    "IMAGE_API_KEY",
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_BUCKET_NAME",
    "R2_PUBLIC_URL",
  ];

  let allPresent = true;

  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (value) {
      log(`✓ ${varName}: ${value.substring(0, 10)}...`, "green");
    } else {
      log(`✗ ${varName}: NOT SET`, "red");
      allPresent = false;
    }
  }

  return allPresent;
}

/**
 * Test 2: Image Provider
 */
async function testImageProvider(): Promise<boolean> {
  section("Test 2: Image Generation Provider");

  try {
    log("Generating test image...", "blue");

    const result = await generateImage({
      prompt: "A simple geometric shape, blue circle on white background, minimal design",
      size: "1024x1024",
      quality: "standard",
    });

    if (!result.success) {
      log(`✗ Generation failed: ${result.error}`, "red");
      return false;
    }

    log(`✓ Image generated successfully`, "green");
    log(`  Provider: ${result.metadata?.provider}`, "blue");
    log(`  Model: ${result.metadata?.model}`, "blue");
    log(`  Duration: ${result.metadata?.durationMs}ms`, "blue");
    log(`  Size: ${result.imageData?.length} bytes`, "blue");
    log(`  Format: ${result.format}`, "blue");

    return true;
  } catch (error) {
    log(`✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
    return false;
  }
}

/**
 * Test 3: R2 Storage Operations
 */
async function testR2Storage(): Promise<boolean> {
  section("Test 3: R2 Storage Operations");

  try {
    // Generate test image data
    const testImageData = Buffer.from("fake-test-image-data");
    const testKey = `test/${Date.now()}-test.png`;
    const contentType = getContentType("png");

    log("Uploading test image to R2...", "blue");

    // Upload
    const uploadResult = await uploadImage(testImageData, testKey, contentType);

    log(`✓ Upload successful`, "green");
    log(`  Key: ${uploadResult.key}`, "blue");
    log(`  URL: ${uploadResult.url}`, "blue");
    log(`  Size: ${uploadResult.sizeBytes} bytes`, "blue");

    // Check existence
    log("Checking if image exists...", "blue");
    const exists = await imageExists(testKey);

    if (exists) {
      log(`✓ Image exists in R2`, "green");
    } else {
      log(`✗ Image not found in R2`, "red");
      return false;
    }

    // Get URL
    const url = getImageUrl(testKey);
    log(`✓ Generated URL: ${url}`, "green");

    return true;
  } catch (error) {
    log(`✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
    return false;
  }
}

/**
 * Test 4: Image Service (Full Integration)
 */
async function testImageService(): Promise<boolean> {
  section("Test 4: Image Service Integration");

  try {
    // Find or create a test post
    log("Finding test post...", "blue");

    let testPost = await prisma.post.findFirst({
      where: { status: "pending_approval" },
      orderBy: { created_at: "desc" },
    });

    if (!testPost) {
      log("No pending post found, creating test post...", "yellow");

      // Create test topic
      const testTopic = await prisma.topic.create({
        data: {
          title: "Test Topic for Image Generation",
          description: "A test topic for Phase 6 image generation testing",
          category: "Technology",
          status: "available",
        },
      });

      // Create test post
      testPost = await prisma.post.create({
        data: {
          topic_id: testTopic.id,
          title: "Test Post",
          content: "This is a test post for image generation.",
          status: "pending_approval",
          weekly_cycle_key: `test-${Date.now()}`,
        },
      });

      log(`✓ Created test post: ${testPost.id}`, "green");
    } else {
      log(`✓ Using existing post: ${testPost.id}`, "green");
    }

    // Generate and store image
    log("Generating and storing image...", "blue");

    const result = await generateAndStoreImage(
      testPost.id,
      "A modern, clean illustration about technology and artificial intelligence, professional design, no text"
    );

    if (!result.success) {
      log(`✗ Image service failed: ${result.error}`, "red");
      return false;
    }

    log(`✓ Image generated and stored`, "green");
    log(`  URL: ${result.imageUrl}`, "blue");
    log(`  Key: ${result.imageKey}`, "blue");
    log(`  Provider: ${result.provider}`, "blue");
    log(`  Duration: ${result.durationMs}ms`, "blue");

    // Verify database update
    const updatedPost = await prisma.post.findUnique({
      where: { id: testPost.id },
      select: {
        image_key: true,
        image_url: true,
        image_prompt: true,
        image_provider: true,
        image_generated_at: true,
        status: true,
      },
    });

    if (updatedPost && updatedPost.image_key && updatedPost.image_url) {
      log(`✓ Database updated correctly`, "green");
    } else {
      log(`✗ Database not updated`, "red");
      return false;
    }

    // Check generation logs
    const logs = await prisma.generationLog.findMany({
      where: {
        post_id: testPost.id,
        agent_name: "image-generator",
      },
      orderBy: { created_at: "desc" },
      take: 1,
    });

    if (logs.length > 0) {
      log(`✓ Generation log created`, "green");
      log(`  Status: ${logs[0].status}`, "blue");
      log(`  Duration: ${logs[0].duration}ms`, "blue");
    }

    return true;
  } catch (error) {
    log(`✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
    return false;
  }
}

/**
 * Test 5: Image Regeneration
 */
async function testImageRegeneration(): Promise<boolean> {
  section("Test 5: Image Regeneration");

  try {
    // Find a post with an image
    const postWithImage = await prisma.post.findFirst({
      where: {
        image_key: { not: null },
      },
      orderBy: { created_at: "desc" },
    });

    if (!postWithImage) {
      log("⚠ No post with image found, skipping regeneration test", "yellow");
      return true;
    }

    log(`Using post: ${postWithImage.id}`, "blue");

    const oldImageKey = postWithImage.image_key;
    const oldImageUrl = postWithImage.image_url;

    log("Regenerating image...", "blue");

    const result = await regenerateImage(postWithImage.id);

    if (!result.success) {
      log(`✗ Regeneration failed: ${result.error}`, "red");
      return false;
    }

    log(`✓ Image regenerated`, "green");
    log(`  Old URL: ${oldImageUrl}`, "blue");
    log(`  New URL: ${result.imageUrl}`, "blue");
    log(`  Duration: ${result.durationMs}ms`, "blue");

    // Verify new image is different
    if (result.imageKey !== oldImageKey) {
      log(`✓ New image has different key`, "green");
    } else {
      log(`⚠ Image key unchanged (unexpected)`, "yellow");
    }

    return true;
  } catch (error) {
    log(`✗ Error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
    return false;
  }
}

/**
 * Test 6: Error Handling
 */
async function testErrorHandling(): Promise<boolean> {
  section("Test 6: Error Handling");

  try {
    log("Testing with invalid post ID...", "blue");

    const result = await generateAndStoreImage(
      "invalid-post-id",
      "Test prompt"
    );

    if (!result.success && result.error === "Post not found") {
      log(`✓ Correctly handled invalid post ID`, "green");
    } else {
      log(`✗ Error handling failed`, "red");
      return false;
    }

    return true;
  } catch (error) {
    log(`✗ Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  log("\n🧪 Phase 6: Image Generation and Storage - Test Suite\n", "cyan");

  const tests = [
    { name: "Environment Configuration", fn: testEnvironmentConfig },
    { name: "Image Provider", fn: testImageProvider },
    { name: "R2 Storage", fn: testR2Storage },
    { name: "Image Service", fn: testImageService },
    { name: "Image Regeneration", fn: testImageRegeneration },
    { name: "Error Handling", fn: testErrorHandling },
  ];

  const results: { name: string; passed: boolean }[] = [];

  for (const test of tests) {
    try {
      const passed = await test.fn();
      results.push({ name: test.name, passed });
    } catch (error) {
      log(`\n✗ Test crashed: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
      results.push({ name: test.name, passed: false });
    }
  }

  // Summary
  section("Test Summary");

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;

  for (const result of results) {
    const icon = result.passed ? "✓" : "✗";
    const color = result.passed ? "green" : "red";
    log(`${icon} ${result.name}`, color);
  }

  console.log("");
  if (passed === total) {
    log(`🎉 All tests passed! (${passed}/${total})`, "green");
  } else {
    log(`⚠ ${passed}/${total} tests passed`, "yellow");
  }

  await prisma.$disconnect();
  process.exit(passed === total ? 0 : 1);
}

// Run tests
runAllTests().catch((error) => {
  log(`\n💥 Fatal error: ${error instanceof Error ? error.message : "Unknown error"}`, "red");
  console.error(error);
  process.exit(1);
});
