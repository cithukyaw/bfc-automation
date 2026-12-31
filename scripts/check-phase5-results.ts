/**
 * Check Phase 5 test results from database
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkResults() {
  console.log("\n=== Phase 5 Test Results ===\n");

  // Find test posts
  const testPosts = await prisma.post.findMany({
    where: {
      weekly_cycle_key: {
        startsWith: "TEST-PHASE5",
      },
    },
    include: {
      topic: true,
      generation_logs: {
        orderBy: { created_at: "asc" },
      },
      review_logs: {
        orderBy: { revision_attempt: "asc" },
      },
    },
    orderBy: {
      created_at: "desc",
    },
    take: 5,
  });

  if (testPosts.length === 0) {
    console.log("No test posts found.");
    return;
  }

  for (const post of testPosts) {
    console.log("\n" + "=".repeat(70));
    console.log(`Post ID: ${post.id}`);
    console.log(`Cycle Key: ${post.weekly_cycle_key}`);
    console.log(`Topic: ${post.topic.title}`);
    console.log(`Status: ${post.status}`);
    console.log(`Created: ${post.created_at.toISOString()}`);
    console.log("\n--- Content ---");
    console.log(`Title: ${post.title}`);
    console.log(`Content (${post.content.length} chars):`);
    console.log(post.content.substring(0, 200) + "...");

    console.log("\n--- Generation Logs (${post.generation_logs.length}) ---");
    post.generation_logs.forEach((log, idx) => {
      console.log(`\n${idx + 1}. Agent: ${log.agent_name}`);
      console.log(`   Status: ${log.status}`);
      console.log(`   Model: ${log.model}`);
      console.log(`   Version: ${log.prompt_version || 'N/A'}`);
      console.log(`   Duration: ${log.duration}ms`);
      console.log(`   Tokens: ${log.tokens_used || 'N/A'}`);
      if (log.error_message) {
        console.log(`   Error: ${log.error_message}`);
      }
    });

    console.log(`\n--- Review Logs (${post.review_logs.length}) ---`);
    post.review_logs.forEach((log) => {
      console.log(`\nRevision Attempt ${log.revision_attempt}:`);
      console.log(`   Decision: ${log.decision}`);
      console.log(`   Model: ${log.model}`);
      console.log(`   Version: ${log.prompt_version}`);
      console.log(`   Duration: ${log.duration}ms`);
      console.log(`   Tokens: ${log.tokens_used || 'N/A'}`);
      
      if (log.issues.length > 0) {
        console.log(`   Issues (${log.issues.length}):`);
        log.issues.forEach((issue) => {
          console.log(`      - ${issue}`);
        });
      }
      
      if (log.suggestions.length > 0) {
        console.log(`   Suggestions (${log.suggestions.length}):`);
        log.suggestions.forEach((suggestion) => {
          console.log(`      - ${suggestion}`);
        });
      }
      
      if (log.feedback) {
        console.log(`   Feedback: ${log.feedback}`);
      }
    });
  }

  console.log("\n" + "=".repeat(70));
  console.log("\n=== Summary ===\n");
  
  const statusCounts = await prisma.post.groupBy({
    by: ['status'],
    where: {
      weekly_cycle_key: {
        startsWith: "TEST-PHASE5",
      },
    },
    _count: true,
  });

  console.log("Posts by status:");
  statusCounts.forEach((item) => {
    console.log(`  ${item.status}: ${item._count}`);
  });

  const reviewDecisions = await prisma.reviewLog.groupBy({
    by: ['decision'],
    where: {
      post: {
        weekly_cycle_key: {
          startsWith: "TEST-PHASE5",
        },
      },
    },
    _count: true,
  });

  console.log("\nReview decisions:");
  reviewDecisions.forEach((item) => {
    console.log(`  ${item.decision}: ${item._count}`);
  });

  const avgTokens = await prisma.reviewLog.aggregate({
    where: {
      post: {
        weekly_cycle_key: {
          startsWith: "TEST-PHASE5",
        },
      },
    },
    _avg: {
      tokens_used: true,
      duration: true,
    },
  });

  console.log("\nAverage review metrics:");
  console.log(`  Tokens: ${avgTokens._avg.tokens_used?.toFixed(0) || 'N/A'}`);
  console.log(`  Duration: ${avgTokens._avg.duration?.toFixed(0) || 'N/A'}ms`);

  console.log("\n✅ Results check complete\n");
}

checkResults()
  .catch((error) => {
    console.error("Error:", error);
  })
  .finally(() => {
    prisma.$disconnect();
  });
