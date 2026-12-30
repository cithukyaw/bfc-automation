import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testTopicManagement() {
  console.log("\n🧪 Testing Topic Management System\n");

  // 1. Count topics
  console.log("1. Checking topic counts...");
  const stats = {
    total: await prisma.topic.count(),
    available: await prisma.topic.count({ where: { status: "available" } }),
    used: await prisma.topic.count({ where: { status: "used" } }),
    archived: await prisma.topic.count({ where: { status: "archived" } }),
  };
  console.log("   Stats:", stats);

  // 2. Test topic selection
  console.log("\n2. Testing topic selection...");
  const neverUsedTopics = await prisma.topic.findMany({
    where: {
      status: "available",
      used_at: null,
    },
    orderBy: {
      created_at: "asc",
    },
    take: 1,
  });

  if (neverUsedTopics.length > 0) {
    const selectedTopic = neverUsedTopics[0];
    console.log("   Selected topic:", {
      id: selectedTopic.id,
      title: selectedTopic.title,
      category: selectedTopic.category,
      status: selectedTopic.status,
    });

    // 3. Test marking as used
    console.log("\n3. Testing mark as used...");
    await prisma.topic.update({
      where: { id: selectedTopic.id },
      data: {
        status: "used",
        used_at: new Date(),
      },
    });
    console.log("   ✓ Topic marked as used");

    // 4. Verify the update
    const updatedTopic = await prisma.topic.findUnique({
      where: { id: selectedTopic.id },
    });
    console.log("   Updated status:", updatedTopic?.status);
    console.log("   Used at:", updatedTopic?.used_at);

    // 5. Restore to available for testing
    console.log("\n4. Restoring topic to available...");
    await prisma.topic.update({
      where: { id: selectedTopic.id },
      data: {
        status: "available",
        used_at: null,
      },
    });
    console.log("   ✓ Topic restored to available");
  } else {
    console.log("   ⚠ No never-used topics found");
  }

  // 6. Test fetching by category
  console.log("\n5. Testing category filtering...");
  const categories = await prisma.topic.findMany({
    select: { category: true },
    distinct: ["category"],
  });
  console.log("   Available categories:");
  categories.forEach((c) => console.log(`   - ${c.category}`));

  const aiTopics = await prisma.topic.count({
    where: { category: "Artificial Intelligence" },
  });
  console.log(`   AI topics: ${aiTopics}`);

  console.log("\n✅ All tests completed successfully!\n");
}

testTopicManagement()
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
