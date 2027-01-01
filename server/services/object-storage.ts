/**
 * Object Storage Service (Cloudflare R2)
 *
 * Handles uploading, retrieving, and deleting images from Cloudflare R2
 */

import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import type { ImageUploadResult } from "@/lib/validation/image-schema";

/**
 * R2 Client Configuration
 */
function createR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2 credentials are missing. Required: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY"
    );
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

/**
 * Generate a unique storage key for an image
 */
export function generateImageKey(postId: string, format: string): string {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `posts/${postId}/${timestamp}-${randomSuffix}.${format}`;
}

/**
 * Generate public URL for an image
 */
export function getImageUrl(key: string): string {
  const publicUrl = process.env.R2_PUBLIC_URL;
  
  if (!publicUrl) {
    throw new Error("R2_PUBLIC_URL environment variable is required");
  }

  // Remove trailing slash if present
  const baseUrl = publicUrl.endsWith("/") ? publicUrl.slice(0, -1) : publicUrl;
  
  return `${baseUrl}/${key}`;
}

/**
 * Upload an image to R2
 *
 * @param imageData - Image buffer
 * @param key - Storage key (path)
 * @param contentType - MIME type
 * @returns Upload result with key and URL
 */
export async function uploadImage(
  imageData: Buffer,
  key: string,
  contentType: string
): Promise<ImageUploadResult> {
  const bucketName = process.env.R2_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("R2_BUCKET_NAME environment variable is required");
  }

  const client = createR2Client();

  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: imageData,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable", // Cache for 1 year
    });

    await client.send(command);

    const url = getImageUrl(key);

    return {
      key,
      url,
      sizeBytes: imageData.length,
    };
  } catch (error) {
    throw new Error(
      `Failed to upload image to R2: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Delete an image from R2
 *
 * @param key - Storage key to delete
 */
export async function deleteImage(key: string): Promise<void> {
  const bucketName = process.env.R2_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("R2_BUCKET_NAME environment variable is required");
  }

  const client = createR2Client();

  try {
    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    await client.send(command);
  } catch (error) {
    throw new Error(
      `Failed to delete image from R2: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Check if an image exists in R2
 *
 * @param key - Storage key to check
 * @returns True if image exists, false otherwise
 */
export async function imageExists(key: string): Promise<boolean> {
  const bucketName = process.env.R2_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("R2_BUCKET_NAME environment variable is required");
  }

  const client = createR2Client();

  try {
    const command = new HeadObjectCommand({
      Bucket: bucketName,
      Key: key,
    });

    await client.send(command);
    return true;
  } catch (error) {
    // HeadObject throws an error if object doesn't exist
    return false;
  }
}

/**
 * Get content type from image format
 */
export function getContentType(format: string): string {
  const contentTypeMap: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
  };

  return contentTypeMap[format.toLowerCase()] || "application/octet-stream";
}
