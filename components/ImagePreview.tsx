"use client";

/**
 * Image Preview Component
 *
 * Displays post image with regeneration controls
 */

import { useState } from "react";
import Image from "next/image";

interface ImagePreviewProps {
  postId: string;
  imageUrl: string | null;
  imagePrompt?: string | null;
  onImageRegenerated?: (newUrl: string) => void;
  editable?: boolean;
}

export default function ImagePreview({
  postId,
  imageUrl,
  imagePrompt,
  onImageRegenerated,
  editable = true,
}: ImagePreviewProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);
  const [error, setError] = useState<string | null>(null);
  const [showPromptEditor, setShowPromptEditor] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(imagePrompt || "");

  const handleRegenerate = async (customPrompt?: string) => {
    setIsRegenerating(true);
    setError(null);

    try {
      const response = await fetch(`/api/posts/${postId}/generate-image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          regenerate: true,
          prompt: customPrompt || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to regenerate image");
      }

      // Add cache-busting timestamp to force reload
      const newImageUrl = `${data.imageUrl}?t=${Date.now()}`;
      setCurrentImageUrl(newImageUrl);
      setShowPromptEditor(false);

      if (onImageRegenerated) {
        onImageRegenerated(newImageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate image");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleRegenerateWithPrompt = () => {
    if (editedPrompt.trim().length < 20) {
      setError("Prompt must be at least 20 characters");
      return;
    }
    handleRegenerate(editedPrompt);
  };

  return (
    <div className="space-y-4">
      {/* Image Display */}
      <div className="relative w-full aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
        {currentImageUrl ? (
          <>
            <Image
              src={currentImageUrl}
              alt="Post image"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 600px"
              priority
            />
            {isRegenerating && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white rounded-lg p-4 flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <span className="text-sm font-medium text-gray-900">Generating...</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center space-y-2">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p className="text-sm text-gray-500">No image generated</p>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      {editable && (
        <div className="space-y-3">
          {!showPromptEditor ? (
            <div className="flex space-x-3">
              <button
                onClick={() => handleRegenerate()}
                disabled={isRegenerating}
                className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRegenerating ? "Regenerating..." : "Regenerate Image"}
              </button>
              {imagePrompt && (
                <button
                  onClick={() => setShowPromptEditor(true)}
                  disabled={isRegenerating}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Edit Prompt
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image Prompt
                </label>
                <textarea
                  value={editedPrompt}
                  onChange={(e) => setEditedPrompt(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the image you want to generate..."
                />
                <p className="mt-1 text-xs text-gray-500">
                  Minimum 20 characters
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleRegenerateWithPrompt}
                  disabled={isRegenerating || editedPrompt.trim().length < 20}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Generate with New Prompt
                </button>
                <button
                  onClick={() => {
                    setShowPromptEditor(false);
                    setEditedPrompt(imagePrompt || "");
                    setError(null);
                  }}
                  disabled={isRegenerating}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Current Prompt Display */}
          {imagePrompt && !showPromptEditor && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-medium text-gray-500 mb-1">Current Prompt:</p>
              <p className="text-sm text-gray-700">{imagePrompt}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
