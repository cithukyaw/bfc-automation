import { z } from "zod";

/**
 * Schema for image generation request
 */
export const imageGenerationRequestSchema = z.object({
  prompt: z.string().min(20).max(1000),
  size: z.enum(["1024x1024", "1792x1024", "1024x1792"]).optional().default("1024x1024"),
  quality: z.enum(["standard", "hd"]).optional().default("standard"),
});

export type ImageGenerationRequest = z.infer<typeof imageGenerationRequestSchema>;

/**
 * Schema for image generation response
 */
export const imageGenerationResponseSchema = z.object({
  imageData: z.instanceof(Buffer),
  format: z.enum(["png", "jpg", "jpeg", "webp"]),
  size: z.number(), // bytes
  width: z.number().optional(),
  height: z.number().optional(),
  revisedPrompt: z.string().optional(), // Some providers return a revised/enhanced prompt
});

export type ImageGenerationResponse = z.infer<typeof imageGenerationResponseSchema>;

/**
 * Schema for image metadata stored in database
 */
export const imageMetadataSchema = z.object({
  key: z.string(), // Storage key (path in R2)
  url: z.string().url(), // Public delivery URL
  prompt: z.string(),
  provider: z.string(),
  format: z.string(),
  sizeBytes: z.number(),
  generatedAt: z.date(),
});

export type ImageMetadata = z.infer<typeof imageMetadataSchema>;

/**
 * Schema for image upload result
 */
export const imageUploadResultSchema = z.object({
  key: z.string(),
  url: z.string().url(),
  sizeBytes: z.number(),
});

export type ImageUploadResult = z.infer<typeof imageUploadResultSchema>;

/**
 * Schema for image provider configuration
 */
export const imageProviderConfigSchema = z.object({
  provider: z.enum(["dall-e", "stability-ai", "replicate"]),
  apiKey: z.string().min(1),
  model: z.string().optional(),
  endpoint: z.string().url().optional(),
});

export type ImageProviderConfig = z.infer<typeof imageProviderConfigSchema>;

/**
 * Schema for image generation result with metadata
 */
export const imageGenerationResultSchema = z.object({
  success: z.boolean(),
  imageData: z.instanceof(Buffer).optional(),
  format: z.enum(["png", "jpg", "jpeg", "webp"]).optional(),
  error: z.string().optional(),
  metadata: z.object({
    provider: z.string(),
    model: z.string(),
    durationMs: z.number(),
    revisedPrompt: z.string().optional(),
  }).optional(),
});

export type ImageGenerationResult = z.infer<typeof imageGenerationResultSchema>;
