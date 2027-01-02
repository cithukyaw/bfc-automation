import { z } from "zod";

/**
 * Valid post statuses
 */
export const POST_STATUSES = [
  "queued",
  "generating_text",
  "reviewing",
  "generating_image",
  "pending_approval",
  "needs_human_attention",
  "approved",
  "publishing",
  "published",
  "rejected",
  "failed",
] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

/**
 * Status transitions that are allowed
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<PostStatus, PostStatus[]> = {
  queued: ["generating_text", "failed"],
  generating_text: ["reviewing", "failed"],
  reviewing: [
    "generating_text",
    "generating_image",
    "pending_approval",
    "needs_human_attention",
    "failed",
  ],
  generating_image: ["pending_approval", "failed"],
  pending_approval: ["approved", "rejected"],
  needs_human_attention: ["approved", "rejected"],
  approved: ["publishing", "pending_approval"], // Can return to pending if edited
  publishing: ["approved", "published", "failed"],
  published: [], // Terminal state
  rejected: ["pending_approval"], // Can be reconsidered
  failed: ["queued"], // Can retry
};

/**
 * Check if a status transition is valid
 */
export function isValidStatusTransition(
  currentStatus: PostStatus,
  newStatus: PostStatus
): boolean {
  return ALLOWED_STATUS_TRANSITIONS[currentStatus].includes(newStatus);
}

/**
 * Statuses that allow publishing
 */
export const PUBLISHABLE_STATUSES: PostStatus[] = ["approved"];

/**
 * Check if a post can be published
 */
export function canPublish(status: PostStatus): boolean {
  return PUBLISHABLE_STATUSES.includes(status);
}

/**
 * Schema for updating post content
 */
export const updatePostContentSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  content: z.string().min(1, "Content is required").max(5000, "Content too long"),
  image_prompt: z.string().optional(),
});

export type UpdatePostContentInput = z.infer<typeof updatePostContentSchema>;

/**
 * Schema for post filters
 */
export const postFilterSchema = z.object({
  status: z.enum(POST_STATUSES).optional(),
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export type PostFilterInput = z.infer<typeof postFilterSchema>;
