/**
 * Debug workflow execution
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function debug() {
  console.log("\n=== Debugging Workflow ===\n");

  const latestPost = await prisma.post.findFirst({
    where: {
      weekly_cycle_key: {
        startsWith: "TEST-PHASE5",
      },
    },
    include: {
      topic: true,
      generation_logs: true,
      review_logs: true,
    },
    orderBy: {
      created_at: "desc",
    },
  });

  if (!latestPost) {
    console.log("No posts found");
    return;
  }

  console.log(`Post ID: ${latestPost.id}`);
  console.log(`Status: ${latestPost.status}`);
  console.log(`Topic: ${latestPost.topic.title}`);
  console.log(`\nGeneration Logs: ${latestPost.generation_logs.length}`);
  
  latestPost.generation_logs.forEach((log) => {
    console.log(`\n- Agent: ${log.agent_name}`);
    console.log(`  Status: ${log.status}`);
    console.log(`  Error: ${log.error_message || 'None'}`);
  });

  console.log(`\nReview Logs: ${latestPost.review_logs.length}`);

  // Try to run the workflow again manually
  console.log("\n\nTrying to manually execute workflow...");
  
  const { generateWeeklyPost } = await import("../server/workflows/generate-weekly-post");
  
  const cycleKey = `DEBUG-${Date.now()}`;
  console.log(`Using cycle key: ${cycleKey}`);
  
  const result = await generateWeeklyPost(cycleKey);
  
  console.log("\nWorkflow Result:");
  console.log(JSON.stringify(result, null, 2));
}

debug()
  .catch((error) => {
    console.error("Error:", error);
    console.error("\nStack trace:");
    console.error(error.stack);
  })
  .finally(() => {
    prisma.$disconnect();
  });
