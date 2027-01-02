"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { StatusBadge } from "./status-badge";
import { PostPreview } from "./post-preview";

interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  image_prompt: string | null;
  status: string;
  approved_at: Date | null;
  published_at: Date | null;
  facebook_post_id: string | null;
  created_at: Date;
  updated_at: Date;
  topic: {
    id: string;
    title: string;
    category: string;
  };
  generation_logs?: Array<{
    id: string;
    agent_name: string;
    provider: string;
    model: string;
    status: string;
    duration: number | null;
    error_message: string | null;
    created_at: Date;
  }>;
  review_logs?: Array<{
    id: string;
    revision_attempt: number;
    decision: string;
    issues: string[];
    suggestions: string[];
    feedback: string | null;
    created_at: Date;
  }>;
  publishing_logs?: Array<{
    id: string;
    status: string;
    facebook_response: string | null;
    error_message: string | null;
    attempt_at: Date;
  }>;
}

interface PostEditorProps {
  post: Post;
}

type ConfirmationAction =
  | "approve"
  | "reject"
  | "publish"
  | "regenerateImage"
  | "reconcileRetry";

const confirmationDialogDetails: Record<
  ConfirmationAction,
  { title: string; message: string; confirmText: string; confirmButtonClass: string }
> = {
  approve: {
    title: "Approve Post",
    message: "Are you sure you want to approve this post for publishing?",
    confirmText: "Approve",
    confirmButtonClass: "bg-green-600 hover:bg-green-700",
  },
  reject: {
    title: "Reject Post",
    message: "Are you sure you want to reject this post?",
    confirmText: "Reject",
    confirmButtonClass: "bg-red-600 hover:bg-red-700",
  },
  publish: {
    title: "Publish Post",
    message:
      "Are you sure you want to publish this post to Facebook? This action will make the post public.",
    confirmText: "Publish",
    confirmButtonClass: "bg-blue-600 hover:bg-blue-700",
  },
  regenerateImage: {
    title: "Regenerate Image",
    message: "Are you sure you want to regenerate the image?",
    confirmText: "Regenerate",
    confirmButtonClass: "bg-purple-600 hover:bg-purple-700",
  },
  reconcileRetry: {
    title: "Retry Facebook Publishing",
    message:
      "Check the Facebook Page first. Continue only if this post is not visible there; if it is visible or you cannot confirm the result, cancel and leave the attempt unresolved.",
    confirmText: "Confirm No Post Exists",
    confirmButtonClass: "bg-amber-600 hover:bg-amber-700",
  },
};

export function PostEditor({ post: initialPost }: PostEditorProps) {
  const router = useRouter();
  const [post, setPost] = useState(initialPost);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [publishOutcomeUncertain, setPublishOutcomeUncertain] = useState(false);
  const [stalePublishingLogId, setStalePublishingLogId] = useState<string | null>(
    null
  );
  const [confirmationAction, setConfirmationAction] =
    useState<ConfirmationAction | null>(null);

  const [formData, setFormData] = useState({
    title: post.title,
    content: post.content,
    image_prompt: post.image_prompt || "",
  });

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save changes");
      }

      const updatedPost = await response.json();
      setPost(updatedPost);
      setIsEditing(false);
      setSuccessMessage("Changes saved successfully");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async () => {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}/approve`, {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to approve post");
      }

      const updatedPost = await response.json();
      setPost(updatedPost);
      setSuccessMessage("Post approved successfully");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve post");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}/reject`, {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to reject post");
      }

      const updatedPost = await response.json();
      setPost(updatedPost);
      setSuccessMessage("Post rejected");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reject post");
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePublish = async () => {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}/publish`, {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        if (data.post) {
          setPost(data.post);
        }
        if (data.retryBlocked) {
          if (!data.post) {
            setPost((currentPost) => ({ ...currentPost, status: "publishing" }));
          }
          setPublishOutcomeUncertain(true);
          router.refresh();
        }
        throw new Error(data.error || "Failed to publish post");
      }

      const result = await response.json();
      setPost(result);
      setPublishOutcomeUncertain(false);
      setSuccessMessage(result.message || "Post published successfully");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish post");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResolvePublish = async () => {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}/resolve-publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmedNoPost: true }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to reconcile Facebook publishing");
      }

      setPost(data.post);
      setPublishOutcomeUncertain(false);
      setSuccessMessage(data.message);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to reconcile Facebook publishing"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRegenerateImage = async () => {
    setIsProcessing(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/posts/${post.id}/regenerate-image`, {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to regenerate image");
      }

      const updatedPost = await response.json();
      setPost(updatedPost);
      setSuccessMessage("Image regenerated successfully");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate image");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmationAction) return;

    try {
      switch (confirmationAction) {
        case "approve":
          await handleApprove();
          break;
        case "reject":
          await handleReject();
          break;
        case "publish":
          await handlePublish();
          break;
        case "reconcileRetry":
          await handleResolvePublish();
          break;
        case "regenerateImage":
          await handleRegenerateImage();
          break;
      }
    } finally {
      setConfirmationAction(null);
    }
  };

  const canEdit = !["published", "publishing"].includes(post.status);
  const canApprove = ["pending_approval", "needs_human_attention"].includes(
    post.status
  );
  const canReject = canApprove;
  const canPublish = post.status === "approved";
  const canRegenerateImage = !["published", "publishing"].includes(post.status);
  const latestPublishingLog = post.publishing_logs?.[0];

  useEffect(() => {
    if (latestPublishingLog?.status !== "in_progress") {
      return;
    }

    const staleAt =
      new Date(latestPublishingLog.attempt_at).getTime() + 5 * 60 * 1000;
    const timeout = setTimeout(
      () => setStalePublishingLogId(latestPublishingLog.id),
      Math.max(0, staleAt - Date.now())
    );
    return () => clearTimeout(timeout);
  }, [
    latestPublishingLog?.attempt_at,
    latestPublishingLog?.id,
    latestPublishingLog?.status,
  ]);

  const stalePublishingLog =
    latestPublishingLog?.status === "in_progress" &&
    stalePublishingLogId === latestPublishingLog.id;
  const canResolvePublishing =
    post.status === "publishing" &&
    (publishOutcomeUncertain ||
      latestPublishingLog?.status === "uncertain" ||
      stalePublishingLog);
  const confirmationDetails = confirmationAction
    ? confirmationDialogDetails[confirmationAction]
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/posts"
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            ← Back to Posts
          </Link>
          <StatusBadge status={post.status} />
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Edit Post
              </h2>
              {canEdit && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Edit
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* Topic (read-only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Topic
                </label>
                <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                  {post.topic.title} ({post.topic.category})
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Title
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    disabled={isSaving}
                  />
                ) : (
                  <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-900 dark:text-white">
                    {post.title}
                  </div>
                )}
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Content
                </label>
                {isEditing ? (
                  <textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    rows={12}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                    disabled={isSaving}
                  />
                ) : (
                  <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-900 dark:text-white whitespace-pre-wrap">
                    {post.content}
                  </div>
                )}
              </div>

              {/* Image Prompt */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Image Prompt
                </label>
                {isEditing ? (
                  <textarea
                    value={formData.image_prompt}
                    onChange={(e) =>
                      setFormData({ ...formData, image_prompt: e.target.value })
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    disabled={isSaving}
                  />
                ) : (
                  <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400 text-sm">
                    {post.image_prompt || "No image prompt"}
                  </div>
                )}
              </div>

              {/* Edit Actions */}
              {isEditing && (
                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        title: post.title,
                        content: post.content,
                        image_prompt: post.image_prompt || "",
                      });
                    }}
                    disabled={isSaving}
                    className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-400 dark:hover:bg-gray-500 transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Image Section */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Image
              </h3>
              {canRegenerateImage && (
                <button
                  onClick={() => setConfirmationAction("regenerateImage")}
                  disabled={isProcessing}
                  className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition disabled:opacity-50"
                >
                  Regenerate
                </button>
              )}
            </div>
            {post.image_url ? (
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full rounded"
              />
            ) : (
              <div className="w-full h-48 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-gray-500 dark:text-gray-400">
                No image generated yet
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Actions
            </h3>
            <div className="space-y-3">
              {canApprove && (
                <button
                  onClick={() => setConfirmationAction("approve")}
                  disabled={isProcessing}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
                >
                  Approve for Publishing
                </button>
              )}

              {canReject && (
                <button
                  onClick={() => setConfirmationAction("reject")}
                  disabled={isProcessing}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition disabled:opacity-50"
                >
                  Reject
                </button>
              )}

              {canPublish && (
                <button
                  onClick={() => setConfirmationAction("publish")}
                  disabled={isProcessing || !post.image_url}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {isProcessing ? "Publishing..." : "Publish to Facebook"}
                </button>
              )}

              {post.status === "approved" && !post.image_url && (
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  Image must be generated before publishing
                </p>
              )}

              {post.status === "publishing" && (
                <div className="space-y-3 rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200">
                  <p>
                    The result may be uncertain. Check the Facebook Page before
                    resolving this attempt; do not retry if the post is visible.
                  </p>
                  {canResolvePublishing ? (
                    <button
                      onClick={() => setConfirmationAction("reconcileRetry")}
                      disabled={isProcessing}
                      className="w-full rounded bg-amber-600 px-4 py-2 text-white transition hover:bg-amber-700 disabled:opacity-50"
                    >
                      Retry after confirming no post exists
                    </button>
                  ) : (
                    <p>
                      This request is still in progress. Reconciliation is
                      available after five minutes if the server did not record
                      a result.
                    </p>
                  )}
                </div>
              )}

              {post.facebook_post_id && (
                <a
                  href={`https://facebook.com/${post.facebook_post_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 rounded hover:bg-blue-200 dark:hover:bg-blue-800 transition text-center"
                >
                  View on Facebook
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Preview and History Panel */}
        <div className="space-y-6">
          {/* Preview */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Preview
            </h3>
            <PostPreview
              title={isEditing ? formData.title : post.title}
              content={isEditing ? formData.content : post.content}
              imageUrl={post.image_url}
            />
          </div>

          {/* Metadata */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Metadata
            </h3>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-gray-600 dark:text-gray-400">Created</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(post.created_at).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-gray-600 dark:text-gray-400">Updated</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(post.updated_at).toLocaleString()}
                </dd>
              </div>
              {post.approved_at && (
                <div>
                  <dt className="text-gray-600 dark:text-gray-400">Approved</dt>
                  <dd className="text-gray-900 dark:text-white">
                    {new Date(post.approved_at).toLocaleString()}
                  </dd>
                </div>
              )}
              {post.published_at && (
                <div>
                  <dt className="text-gray-600 dark:text-gray-400">Published</dt>
                  <dd className="text-gray-900 dark:text-white">
                    {new Date(post.published_at).toLocaleString()}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Review History */}
          {post.review_logs && post.review_logs.length > 0 && (
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Review History
              </h3>
              <div className="space-y-4">
                {post.review_logs.map((review) => (
                  <div
                    key={review.id}
                    className="border-l-4 border-blue-500 pl-4"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        Attempt {review.revision_attempt}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(review.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm">
                      <div className="mb-2">
                        <span className="font-medium">Decision:</span>{" "}
                        <span
                          className={
                            review.decision === "pass"
                              ? "text-green-600 dark:text-green-400"
                              : review.decision === "revise"
                              ? "text-yellow-600 dark:text-yellow-400"
                              : "text-orange-600 dark:text-orange-400"
                          }
                        >
                          {review.decision}
                        </span>
                      </div>
                      {review.issues.length > 0 && (
                        <div className="mb-2">
                          <div className="font-medium text-gray-700 dark:text-gray-300">
                            Issues:
                          </div>
                          <ul className="list-disc list-inside text-gray-600 dark:text-gray-400">
                            {review.issues.map((issue, i) => (
                              <li key={i}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {review.suggestions.length > 0 && (
                        <div>
                          <div className="font-medium text-gray-700 dark:text-gray-300">
                            Suggestions:
                          </div>
                          <ul className="list-disc list-inside text-gray-600 dark:text-gray-400">
                            {review.suggestions.map((suggestion, i) => (
                              <li key={i}>{suggestion}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Publishing History */}
          {post.publishing_logs && post.publishing_logs.length > 0 && (
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Publishing History
              </h3>
              <div className="space-y-4">
                {post.publishing_logs.map((log) => (
                  <div
                    key={log.id}
                    className={`border-l-4 pl-4 ${
                      log.status === "success"
                        ? "border-green-500"
                        : ["uncertain", "in_progress"].includes(log.status)
                        ? "border-amber-500"
                        : log.status === "reconciled_retry"
                        ? "border-blue-500"
                        : "border-red-500"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`text-sm font-medium ${
                          log.status === "success"
                            ? "text-green-600 dark:text-green-400"
                            : ["uncertain", "in_progress"].includes(log.status)
                            ? "text-amber-600 dark:text-amber-400"
                            : log.status === "reconciled_retry"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {log.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(log.attempt_at).toLocaleString()}
                      </span>
                    </div>
                    {log.error_message && (
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        {log.error_message}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {confirmationDetails && (
        <ConfirmationDialog
          isOpen={confirmationAction !== null}
          onClose={() => setConfirmationAction(null)}
          onConfirm={() => void handleConfirmAction()}
          title={confirmationDetails.title}
          message={confirmationDetails.message}
          confirmText={confirmationDetails.confirmText}
          confirmButtonClass={confirmationDetails.confirmButtonClass}
          isLoading={isProcessing}
        />
      )}
    </div>
  );
}
