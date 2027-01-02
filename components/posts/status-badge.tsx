import { PostStatus, POST_STATUSES } from "@/lib/validation/post-schemas";

interface StatusBadgeProps {
  status: PostStatus | string;
}

const statusConfig: Record<
  PostStatus,
  { label: string; className: string }
> = {
  queued: {
    label: "Queued",
    className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
  },
  generating_text: {
    label: "Generating Text",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  },
  reviewing: {
    label: "Reviewing",
    className: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  },
  generating_image: {
    label: "Generating Image",
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  },
  pending_approval: {
    label: "Pending Approval",
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  },
  needs_human_attention: {
    label: "Needs Human Attention",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
  },
  approved: {
    label: "Approved",
    className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  },
  publishing: {
    label: "Publishing",
    className: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300",
  },
  published: {
    label: "Published",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  },
  failed: {
    label: "Failed",
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  // Validate status is a valid PostStatus
  const validStatus = POST_STATUSES.includes(status as PostStatus)
    ? (status as PostStatus)
    : null;

  const config = validStatus
    ? statusConfig[validStatus]
    : {
        label: status || "Unknown",
        className: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
      };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
