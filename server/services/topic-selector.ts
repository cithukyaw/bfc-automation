import { prisma } from "@/lib/db/prisma";

/**
 * Selects an available, unused topic for content generation
 * Prioritizes topics that have never been used or were used longest ago
 */
export async function selectUnusedTopic(): Promise<{
  id: string;
  title: string;
  description: string;
  category: string;
} | null> {
  // Find available topics that have never been used
  const neverUsedTopics = await prisma.topic.findMany({
    where: {
      status: "available",
      used_at: null,
    },
    orderBy: {
      created_at: "asc", // Oldest first
    },
    take: 1,
  });

  if (neverUsedTopics.length > 0) {
    return neverUsedTopics[0];
  }

  // If all available topics have been used, find the one used longest ago
  const leastRecentlyUsedTopic = await prisma.topic.findFirst({
    where: {
      status: "available",
    },
    orderBy: {
      used_at: "asc", // Oldest usage first
    },
  });

  return leastRecentlyUsedTopic;
}

/**
 * Marks a topic as used with the current timestamp
 */
export async function markTopicAsUsed(topicId: string): Promise<void> {
  await prisma.topic.update({
    where: { id: topicId },
    data: {
      status: "used",
      used_at: new Date(),
    },
  });
}

/**
 * Gets topic statistics for dashboard display
 */
export async function getTopicStats() {
  const [total, available, used, archived] = await Promise.all([
    prisma.topic.count(),
    prisma.topic.count({ where: { status: "available" } }),
    prisma.topic.count({ where: { status: "used" } }),
    prisma.topic.count({ where: { status: "archived" } }),
  ]);

  return {
    total,
    available,
    used,
    archived,
  };
}

/**
 * Checks if there are any available topics
 */
export async function hasAvailableTopics(): Promise<boolean> {
  const count = await prisma.topic.count({
    where: { status: "available" },
  });

  return count > 0;
}
