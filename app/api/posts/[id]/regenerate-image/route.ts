import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";

/**
 * POST /api/posts/[id]/regenerate-image
 * Regenerate the image for a post
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Fetch current post
    const currentPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!currentPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Cannot regenerate image for published posts
    if (currentPost.status === "published") {
      return NextResponse.json(
        { error: "Cannot regenerate image for published posts" },
        { status: 400 }
      );
    }

    // Check if post has image prompt
    if (!currentPost.image_prompt) {
      return NextResponse.json(
        { error: "Post must have an image prompt to regenerate image" },
        { status: 400 }
      );
    }

    // TODO: Implement image regeneration in Phase 6
    // For now, return error indicating Phase 6 implementation needed
    return NextResponse.json(
      {
        error: "Image regeneration not yet implemented",
        message: "This feature will be implemented in Phase 6",
      },
      { status: 501 }
    );
  } catch (error) {
    console.error("Error regenerating image:", error);
    return NextResponse.json(
      { error: "Failed to regenerate image" },
      { status: 500 }
    );
  }
}
