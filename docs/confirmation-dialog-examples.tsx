/**
 * Confirmation Dialog - Ready-to-Use Examples
 * 
 * Copy and paste these examples into your components
 * Adjust titles, messages, and colors as needed
 */

import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { useState } from "react";
import { useRouter } from "next/navigation";

// ============================================
// EXAMPLE 1: Delete Topic (Destructive)
// ============================================
export function DeleteTopicExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDeleteClick = () => {
    // Add any pre-checks here
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/topics/123`, {
        method: "DELETE",
      });
      
      if (!response.ok) throw new Error("Failed to delete");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleDeleteClick}>Delete Topic</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Delete Topic"
        message="Are you sure you want to delete this topic? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 2: Publish Post (Primary Action)
// ============================================
export function PublishPostExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePublishClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/123/publish`, {
        method: "POST",
      });
      
      if (!response.ok) throw new Error("Failed to publish");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handlePublishClick}>Publish to Facebook</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Publish to Facebook"
        message="This post will be published immediately to your Facebook page and visible to all followers."
        confirmText="Publish Now"
        cancelText="Cancel"
        confirmButtonClass="bg-blue-600 hover:bg-blue-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 3: Archive Topic (Warning)
// ============================================
export function ArchiveTopicExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleArchiveClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/topics/123`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "archived" }),
      });
      
      if (!response.ok) throw new Error("Failed to archive");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleArchiveClick}>Archive</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Archive Topic"
        message="This topic will be archived and won't appear in automatic selection. You can restore it later."
        confirmText="Archive"
        cancelText="Cancel"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 4: Approve Post (Success)
// ============================================
export function ApprovePostExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleApproveClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/123/approve`, {
        method: "POST",
      });
      
      if (!response.ok) throw new Error("Failed to approve");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleApproveClick}>Approve</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Approve Post"
        message="Mark this post as approved? It will be ready for publishing."
        confirmText="Approve"
        cancelText="Cancel"
        confirmButtonClass="bg-green-600 hover:bg-green-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 5: Reject Post (Danger)
// ============================================
export function RejectPostExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRejectClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/123/reject`, {
        method: "POST",
      });
      
      if (!response.ok) throw new Error("Failed to reject");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleRejectClick}>Reject</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Reject Post"
        message="Reject this post? It will not be published and will be marked as rejected."
        confirmText="Reject"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 6: Regenerate Image (Info)
// ============================================
export function RegenerateImageExample() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegenerateClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/123/regenerate-image`, {
        method: "POST",
      });
      
      if (!response.ok) throw new Error("Failed to regenerate image");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleRegenerateClick}>Regenerate Image</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Regenerate Image"
        message="Generate a new image? The current image will be replaced."
        confirmText="Regenerate"
        cancelText="Cancel"
        confirmButtonClass="bg-indigo-600 hover:bg-indigo-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 7: Bulk Delete (Danger)
// ============================================
export function BulkDeleteExample({ selectedCount }: { selectedCount: number }) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBulkDeleteClick = () => {
    if (selectedCount === 0) {
      alert("No items selected");
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/bulk-delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ /* selected IDs */ }),
      });
      
      if (!response.ok) throw new Error("Failed to delete items");
      
      setShowConfirm(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleBulkDeleteClick}>
        Delete Selected ({selectedCount})
      </button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Bulk Delete"
        message={`Are you sure you want to delete ${selectedCount} items? This action cannot be undone.`}
        confirmText={`Delete ${selectedCount} Items`}
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}

// ============================================
// EXAMPLE 8: Discard Changes (Warning)
// ============================================
export function DiscardChangesExample({ hasChanges }: { hasChanges: boolean }) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleBackClick = () => {
    if (!hasChanges) {
      router.back();
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    router.back();
  };

  return (
    <>
      <button onClick={handleBackClick}>Back</button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Discard Changes"
        message="You have unsaved changes. Are you sure you want to leave? All changes will be lost."
        confirmText="Discard Changes"
        cancelText="Keep Editing"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
        isLoading={false}
      />
    </>
  );
}

// ============================================
// QUICK REFERENCE: Button Colors
// ============================================

/*
  Danger (Delete, Remove):
  confirmButtonClass="bg-red-600 hover:bg-red-700"

  Primary (Publish, Save):
  confirmButtonClass="bg-blue-600 hover:bg-blue-700"

  Success (Approve, Enable):
  confirmButtonClass="bg-green-600 hover:bg-green-700"

  Warning (Archive, Discard):
  confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"

  Info (Regenerate, Refresh):
  confirmButtonClass="bg-indigo-600 hover:bg-indigo-700"

  Neutral (Generic):
  confirmButtonClass="bg-gray-600 hover:bg-gray-700"
*/
