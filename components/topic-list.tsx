"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TopicCard } from "./topic-card";

interface Topic {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  used_at: Date | null;
  created_at: Date;
  _count: {
    posts: number;
  };
}

interface TopicListProps {
  topics: Topic[];
  categories: string[];
  currentStatus?: string;
  currentCategory?: string;
}

export function TopicList({
  topics,
  categories,
  currentStatus,
  currentCategory,
}: TopicListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(currentStatus || "all");
  const [categoryFilter, setCategoryFilter] = useState(
    currentCategory || "all"
  );

  const handleFilterChange = (
    type: "status" | "category",
    value: string
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    if (type === "status") {
      setStatusFilter(value);
      if (value === "all") {
        params.delete("status");
      } else {
        params.set("status", value);
      }
    } else {
      setCategoryFilter(value);
      if (value === "all") {
        params.delete("category");
      } else {
        params.set("category", value);
      }
    }

    router.push(`/topics?${params.toString()}`);
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label
              htmlFor="status-filter"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="used">Used</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex-1">
            <label
              htmlFor="category-filter"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => handleFilterChange("category", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {topics.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            No topics found. Add your first topic to get started.
          </div>
        ) : (
          topics.map((topic) => <TopicCard key={topic.id} topic={topic} />)
        )}
      </div>
    </div>
  );
}
