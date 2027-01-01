import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { StatusBadge } from "@/components/posts/status-badge";
import { PostStatus } from "@/lib/validation/post-schemas";

interface PostsPageProps {
  searchParams: Promise<{
    status?: string;
  }>;
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const { status } = await searchParams;
  const statusFilter = status as PostStatus | undefined;

  // Fetch posts with optional status filter
  const where = statusFilter ? { status: statusFilter } : {};
  const posts = await prisma.post.findMany({
    where,
    include: {
      topic: true,
    },
    orderBy: {
      created_at: "desc",
    },
    take: 50,
  });

  // Get status counts for filter buttons
  const statusCounts = await prisma.post.groupBy({
    by: ["status"],
    _count: true,
  });

  const countByStatus = statusCounts.reduce(
    (acc, item) => {
      acc[item.status] = item._count;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalCount = await prisma.post.count();

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Posts
        </h1>
      </div>

      {/* Status filter tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/posts"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            !statusFilter
              ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          All ({totalCount})
        </Link>
        <Link
          href="/posts?status=pending_approval"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            statusFilter === "pending_approval"
              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Pending Approval ({countByStatus["pending_approval"] || 0})
        </Link>
        <Link
          href="/posts?status=approved"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            statusFilter === "approved"
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Approved ({countByStatus["approved"] || 0})
        </Link>
        <Link
          href="/posts?status=published"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            statusFilter === "published"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Published ({countByStatus["published"] || 0})
        </Link>
        <Link
          href="/posts?status=rejected"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            statusFilter === "rejected"
              ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Rejected ({countByStatus["rejected"] || 0})
        </Link>
        <Link
          href="/posts?status=failed"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            statusFilter === "failed"
              ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300"
              : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          Failed ({countByStatus["failed"] || 0})
        </Link>
      </div>

      {/* Posts list */}
      {posts.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            {statusFilter
              ? `No posts with status "${statusFilter}"`
              : "No posts yet"}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Topic
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {post.title}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {post.topic.title}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    {new Date(post.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link
                      href={`/posts/${post.id}`}
                      className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
