import { prisma } from "@/lib/db/prisma";
import { TopicList } from "@/components/topic-list";
import { AddTopicButton } from "@/components/add-topic-button";

export default async function TopicsPage({
  searchParams,
}: {
  searchParams: { status?: string; category?: string };
}) {
  const where: any = {};

  if (searchParams.status) {
    where.status = searchParams.status;
  }

  if (searchParams.category) {
    where.category = searchParams.category;
  }

  const topics = await prisma.topic.findMany({
    where,
    orderBy: [
      { status: "asc" },
      { used_at: "desc" },
      { created_at: "desc" },
    ],
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });

  const categories = await prisma.topic.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });

  const stats = {
    total: await prisma.topic.count(),
    available: await prisma.topic.count({ where: { status: "available" } }),
    used: await prisma.topic.count({ where: { status: "used" } }),
    archived: await prisma.topic.count({ where: { status: "archived" } }),
  };

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Topics
        </h1>
        <AddTopicButton />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.total}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Available
          </div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {stats.available}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">Used</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {stats.used}
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Archived
          </div>
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
            {stats.archived}
          </div>
        </div>
      </div>

      <TopicList
        topics={topics}
        categories={categories.map((c) => c.category)}
        currentStatus={searchParams.status}
        currentCategory={searchParams.category}
      />
    </div>
  );
}
