/**
 * Image Service
 *
 * High-level service for generating and storing images for posts
 */

import { PrismaClient } from "@prisma/client";
import { generateImage } from "@/server/providers/image-generator";
import {
  uploadImage,
  deleteImage,
  generateImageKey,
  getContentType,
} from "@/server/services/object-storage";
import type { ImageGenerationRequest } from "@/lib/validation/image-schema";

const prisma = new PrismaClient();

/**
 * Result of image generation and upload
 */
export interface ImageServiceResult {
  success: boolean;
  imageKey?: string;
  imageUrl?: string;
  error?: string;
  provider?: string;
  durationMs?: number;
}

/**
 * Generate and store an image for a post
 *
 * This function:
 * 1. Generates an image using the configured provider
 * 2. Uploads it to R2
 * 3. Updates the post record with image metadata
 * 4. Logs the generation attempt
 *
 * @param postId - Post ID
 * @param prompt - Image generation prompt
 * @param options - Optional generation options
 * @returns Result with image URL and metadata
 */
export async function generateAndStoreImage(
  postId: string,
  prompt: string,
  options: Partial<ImageGenerationRequest> = {}
): Promise<ImageServiceResult> {
  const startTime = Date.now();

  try {
    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, image_key: true },
    });

    if (!post) {
      return {
        success: false,
        error: "Post not found",
      };
    }

    // Update post status to generating_image
    await prisma.post.update({
      where: { id: postId },
      data: { status: "generating_image" },
    });

    // Generate image
    const generationRequest: ImageGenerationRequest = {
      prompt,
      size: options.size || "1024x1024",
      quality: options.quality || "standard",
    };

    const generationResult = await generateImage(generationRequest);

    // Log generation attempt
    await prisma.generationLog.create({
      data: {
        post_id: postId,
        provider: generationResult.metadata?.provider || "unknown",
        model: generationResult.metadata?.model || "unknown",
        agent_name: "image-generator",
        prompt_version: "1.0",
        status: generationResult.success ? "success" : "failure",
        duration: generationResult.metadata?.durationMs,
        error_message: generationResult.error,
      },
    });

    if (!generationResult.success || !generationResult.imageData) {
      // Keep post in its current state but mark image generation as failed
      return {
        success: false,
        error: generationResult.error || "Image generation failed",
        provider: generationResult.metadata?.provider,
        durationMs: generationResult.metadata?.durationMs,
      };
    }

    // Delete old image if exists
    if (post.image_key) {
      try {
        await deleteImage(post.image_key);
      } catch (error) {
        // Log but don't fail - old image cleanup is not critical
        console.error("Failed to delete old image:", error);
      }
    }

    // Upload to R2
    const imageKey = generateImageKey(postId, generationResult.format || "png");
    const contentType = getContentType(generationResult.format || "png");

    const uploadResult = await uploadImage(generationResult.imageData, imageKey, contentType);

    // Update post with image metadata
    await prisma.post.update({
      where: { id: postId },
      data: {
        image_key: uploadResult.key,
        image_url: uploadResult.url,
        image_prompt: prompt,
        image_provider: generationResult.metadata?.provider,
        image_generated_at: new Date(),
        status: "pending_approval", // Ready for review
      },
    });

    const totalDuration = Date.now() - startTime;

    return {
      success: true,
      imageKey: uploadResult.key,
      imageUrl: uploadResult.url,
      provider: generationResult.metadata?.provider,
      durationMs: totalDuration,
    };
  } catch (error) {
    const totalDuration = Date.now() - startTime;

    // Log unexpected errors
    await prisma.generationLog.create({
      data: {
        post_id: postId,
        provider: "unknown",
        model: "unknown",
        agent_name: "image-generator",
        prompt_version: "1.0",
        status: "failure",
        duration: totalDuration,
        error_message: error instanceof Error ? error.message : "Unknown error",
      },
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during image processing",
      durationMs: totalDuration,
    };
  }
}

/**
 * Regenerate image for a post
 *
 * @param postId - Post ID
 * @param newPrompt - Optional new prompt (uses existing if not provided)
 * @returns Result with new image URL and metadata
 */
export async function regenerateImage(
  postId: string,
  newPrompt?: string
): Promise<ImageServiceResult> {
  try {
    // Get current post data
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, image_prompt: true },
    });

    if (!post) {
      return {
        success: false,
        error: "Post not found",
      };
    }

    const prompt = newPrompt || post.image_prompt;

    if (!prompt) {
      return {
        success: false,
        error: "No image prompt available for regeneration",
      };
    }

    // Generate and store new image
    return await generateAndStoreImage(postId, prompt);
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during image regeneration",
    };
  }
}

/**
 * Delete image for a post
 *
 * @param postId - Post ID
 * @returns Success status
 */
export async function deletePostImage(postId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { image_key: true },
    });

    if (!post || !post.image_key) {
      return {
        success: false,
        error: "No image found for post",
      };
    }

    // Delete from R2
    await deleteImage(post.image_key);

    // Update post record
    await prisma.post.update({
      where: { id: postId },
      data: {
        image_key: null,
        image_url: null,
        image_generated_at: null,
      },
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during image deletion",
    };
  }
}
