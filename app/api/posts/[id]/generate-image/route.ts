/**
 * API Route: Generate Image for Post
 *
 * POST /api/posts/[id]/generate-image
 *
 * Generates (or regenerates) an image for a specific post
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { generateAndStoreImage, regenerateImage } from "@/server/services/image-service";
import { z } from "zod";

/**
 * Request body schema
 */
const requestSchema = z.object({
  prompt: z.string().min(20).max(1000).optional(),
  regenerate: z.boolean().optional(),
});

/**
 * POST handler - Generate or regenerate image
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: postId } = await params;

    // Parse request body
    const body = await request.json();
    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { prompt, regenerate } = validation.data;

    // Generate or regenerate image
    let result;
    if (regenerate) {
      result = await regenerateImage(postId, prompt);
    } else if (prompt) {
      result = await generateAndStoreImage(postId, prompt);
    } else {
      return NextResponse.json(
        { error: "Either 'prompt' or 'regenerate: true' is required" },
        { status: 400 }
      );
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.imageUrl,
      imageKey: result.imageKey,
      provider: result.provider,
      durationMs: result.durationMs,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
