import { prisma } from "@/lib/db/prisma";
import Link from "next/link";

export default async function Dashboard() {
  // Get counts for dashboard
  const [
    totalTopics,
    totalPosts,
    pendingPosts,
    approvedPosts,
    publishedPosts,
    rejectedPosts,
    failedPosts,
    recentPosts,
  ] = await Promise.all([
    prisma.topic.count(),
    prisma.post.count(),
    prisma.post.count({ where: { status: "pending_approval" } }),
    prisma.post.count({ where: { status: "approved" } }),
    prisma.post.count({ where: { status: "published" } }),
    prisma.post.count({ where: { status: "rejected" } }),
    prisma.post.count({ where: { status: "failed" } }),
    prisma.post.findMany({
      take: 5,
      orderBy: { created_at: "desc" },
      include: { topic: true },
    }),
  ]);

  return (
    <div className="px-4 py-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Dashboard
      </h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/posts" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-blue-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Posts
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {totalPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/posts?status=pending_approval" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-yellow-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Pending Approval
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {pendingPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/posts?status=approved" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-green-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Approved
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {approvedPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/posts?status=published" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-emerald-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Published
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {publishedPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Additional status cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mt-8">
        <Link href="/posts?status=rejected" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-red-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Rejected
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {rejectedPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/posts?status=failed" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-orange-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Failed
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {failedPosts}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/topics" className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg hover:shadow-lg transition">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-purple-500 p-3">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Topics
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900 dark:text-white">
                    {totalTopics}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              href="/posts?status=pending_approval"
              className="block px-4 py-3 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 rounded-md text-yellow-700 dark:text-yellow-300 transition"
            >
              Review pending posts ({pendingPosts})
            </Link>
            <Link
              href="/posts?status=approved"
              className="block px-4 py-3 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-md text-green-700 dark:text-green-300 transition"
            >
              Publish approved posts ({approvedPosts})
            </Link>
            <Link
              href="/posts"
              className="block px-4 py-3 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-md text-blue-700 dark:text-blue-300 transition"
            >
              View all posts
            </Link>
            <Link
              href="/topics"
              className="block px-4 py-3 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-md text-purple-700 dark:text-purple-300 transition"
            >
              Manage topics
            </Link>
          </div>
        </div>

        {/* Recent Posts */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Recent Posts
          </h2>
          {recentPosts.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              No posts yet
            </p>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/posts/${post.id}`}
                  className="block p-3 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {post.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        {post.topic.title}
                      </p>
                    </div>
                    <span
                      className={`ml-2 flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        post.status === "published"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                          : post.status === "pending_approval"
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                          : post.status === "approved"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {post.status.replace("_", " ")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
