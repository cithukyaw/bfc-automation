/**
 * Image Generation Provider
 *
 * This module provides a unified interface for image generation across
 * multiple providers (Cloudflare Workers AI, DALL-E, Stability AI, etc.)
 */

import type {
  ImageGenerationRequest,
  ImageGenerationResult,
} from "@/lib/validation/image-schema";

/**
 * Image provider interface
 */
export interface ImageProvider {
  name: string;
  generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}

/**
 * DALL-E 3 Image Provider (OpenAI)
 */
export class DallEProvider implements ImageProvider {
  name = "dall-e";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "dall-e-3") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const startTime = Date.now();

    try {
      // Enhanced prompt for better quality
      const enhancedPrompt = `${request.prompt}

Style guidelines:
- Clean, modern editorial illustration
- Professional and accessible aesthetic
- No embedded text, logos, or watermarks
- Suitable for social media feed
- Clear focal point and visual hierarchy`;

      const response = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          prompt: enhancedPrompt,
          n: 1,
          size: request.size || "1024x1024",
          quality: request.quality || "standard",
          response_format: "b64_json", // Get base64 encoded image
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `DALL-E API error: ${response.status} - ${
            errorData.error?.message || response.statusText
          }`
        );
      }

      const data = await response.json();
      const durationMs = Date.now() - startTime;

      if (!data.data || data.data.length === 0) {
        throw new Error("No image data returned from DALL-E");
      }

      const imageBase64 = data.data[0].b64_json;
      const revisedPrompt = data.data[0].revised_prompt;

      if (!imageBase64) {
        throw new Error("Invalid response: missing b64_json");
      }

      // Convert base64 to Buffer
      const imageData = Buffer.from(imageBase64, "base64");

      return {
        success: true,
        imageData,
        format: "png", // DALL-E returns PNG
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
          revisedPrompt,
        },
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;

      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error during image generation",
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
        },
      };
    }
  }
}

/**
 * Cloudflare Workers AI Provider (FLUX.1-schnell)
 *
 * Free tier: 10,000 Neurons per day
 * FLUX.1-schnell is optimized for speed and quality
 * Perfect for social media images with zero cost
 */
export class CloudflareWorkersAIProvider implements ImageProvider {
  name = "cloudflare-workers-ai";
  private accountId: string;
  private apiKey: string;
  private model: string;

  constructor(accountId: string, apiKey: string, model: string = "@cf/black-forest-labs/flux-1-schnell") {
    this.accountId = accountId;
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const startTime = Date.now();

    try {
      // Enhanced prompt for better quality
      const enhancedPrompt = `${request.prompt}

Style: Clean, modern editorial illustration, professional and accessible aesthetic, no embedded text, no logos, no watermarks, suitable for social media feed, clear focal point and visual hierarchy`;

      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/run/${this.model}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            prompt: enhancedPrompt,
            // FLUX.1-schnell doesn't support size parameter, uses 1024x1024 by default
            num_steps: 4, // Fast generation (schnell = fast in German)
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        throw new Error(
          `Cloudflare Workers AI error: ${response.status} - ${errorText || response.statusText}`
        );
      }

      // Workers AI returns binary image data directly
      const imageArrayBuffer = await response.arrayBuffer();
      const durationMs = Date.now() - startTime;

      if (!imageArrayBuffer || imageArrayBuffer.byteLength === 0) {
        throw new Error("No image data returned from Cloudflare Workers AI");
      }

      // Convert ArrayBuffer to Buffer
      const imageData = Buffer.from(imageArrayBuffer);

      return {
        success: true,
        imageData,
        format: "png", // Workers AI returns PNG
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
        },
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;

      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error during image generation",
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
        },
      };
    }
  }
}

/**
 * Stability AI Provider (Stable Diffusion)
 */
export class StabilityAIProvider implements ImageProvider {
  name = "stability-ai";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "stable-diffusion-xl-1024-v1-0") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const startTime = Date.now();

    try {
      // Parse size
      const [width, height] = (request.size || "1024x1024").split("x").map(Number);

      // Enhanced prompt for better quality
      const enhancedPrompt = `${request.prompt}

High quality editorial illustration, professional, clean aesthetic, modern design, no text, no logos, no watermarks, suitable for social media`;

      const response = await fetch(
        `https://api.stability.ai/v1/generation/${this.model}/text-to-image`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.apiKey}`,
            Accept: "application/json",
          },
          body: JSON.stringify({
            text_prompts: [
              {
                text: enhancedPrompt,
                weight: 1,
              },
            ],
            cfg_scale: 7,
            height,
            width,
            samples: 1,
            steps: 30,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `Stability AI API error: ${response.status} - ${
            errorData.message || response.statusText
          }`
        );
      }

      const data = await response.json();
      const durationMs = Date.now() - startTime;

      if (!data.artifacts || data.artifacts.length === 0) {
        throw new Error("No image data returned from Stability AI");
      }

      const imageBase64 = data.artifacts[0].base64;

      if (!imageBase64) {
        throw new Error("Invalid response: missing base64 data");
      }

      // Convert base64 to Buffer
      const imageData = Buffer.from(imageBase64, "base64");

      return {
        success: true,
        imageData,
        format: "png",
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
        },
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;

      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error during image generation",
        metadata: {
          provider: this.name,
          model: this.model,
          durationMs,
        },
      };
    }
  }
}

/**
 * Factory function to create an image provider based on environment configuration
 */
export function createImageProvider(): ImageProvider {
  const provider = process.env.IMAGE_PROVIDER || "cloudflare-workers-ai";
  const apiKey = process.env.IMAGE_API_KEY;

  if (!apiKey) {
    throw new Error("IMAGE_API_KEY environment variable is required");
  }

  switch (provider) {
    case "cloudflare-workers-ai":
      const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
      if (!accountId) {
        throw new Error("CLOUDFLARE_ACCOUNT_ID environment variable is required for Cloudflare Workers AI");
      }
      return new CloudflareWorkersAIProvider(
        accountId,
        apiKey,
        process.env.IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell"
      );

    case "dall-e":
      return new DallEProvider(apiKey, process.env.IMAGE_MODEL || "dall-e-3");

    case "stability-ai":
      return new StabilityAIProvider(
        apiKey,
        process.env.IMAGE_MODEL || "stable-diffusion-xl-1024-v1-0"
      );

    default:
      throw new Error(`Unsupported image provider: ${provider}`);
  }
}

/**
 * Generate an image using the configured provider
 */
export async function generateImage(
  request: ImageGenerationRequest
): Promise<ImageGenerationResult> {
  const provider = createImageProvider();
  return provider.generateImage(request);
}
