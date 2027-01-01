"use client";

import Image from "next/image";

interface PostPreviewProps {
  title: string;
  content: string;
  imageUrl?: string | null;
  pageName?: string;
}

export function PostPreview({
  title,
  content,
  imageUrl,
  pageName = "Your Page",
}: PostPreviewProps) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm overflow-hidden">
      <div className="p-4">
        {/* Facebook page header simulation */}
        <div className="flex items-center mb-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {pageName[0].toUpperCase()}
          </div>
          <div className="ml-3">
            <div className="font-semibold text-gray-900 dark:text-white">
              {pageName}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Just now · 🌐
            </div>
          </div>
        </div>

        {/* Post title (if present) */}
        {title && (
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">
            {title}
          </h3>
        )}

        {/* Post content */}
        <div className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap mb-3">
          {content}
        </div>
      </div>

      {/* Post image */}
      {imageUrl && (
        <div className="relative w-full aspect-[1.91/1] bg-gray-100 dark:bg-gray-700">
          <Image
            src={imageUrl}
            alt={title || "Post image"}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}

      {/* Engagement buttons simulation */}
      <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
        <div className="flex justify-around text-sm text-gray-600 dark:text-gray-400">
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded">
            <span>👍</span>
            <span>Like</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded">
            <span>💬</span>
            <span>Comment</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded">
            <span>↗️</span>
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}
