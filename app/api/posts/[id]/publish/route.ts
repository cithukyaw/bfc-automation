import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import { canPublish, isValidStatusTransition } from "@/lib/validation/post-schemas";

/**
 * POST /api/posts/[id]/publish
 * Publish an approved post to Facebook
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

    // Enforce approval gate - only approved posts can be published
    if (!canPublish(currentPost.status as any)) {
      return NextResponse.json(
        {
          error: `Cannot publish post with status ${currentPost.status}. Only approved posts can be published.`,
        },
        { status: 400 }
      );
    }

    // Check if post has required content
    if (!currentPost.title || !currentPost.content) {
      return NextResponse.json(
        { error: "Post must have title and content before publishing" },
        { status: 400 }
      );
    }

    // Check if post has image
    if (!currentPost.image_url) {
      return NextResponse.json(
        { error: "Post must have an image before publishing" },
        { status: 400 }
      );
    }

    // Validate status transition
    if (!isValidStatusTransition(currentPost.status as any, "publishing")) {
      return NextResponse.json(
        { error: "Invalid status transition" },
        { status: 400 }
      );
    }

    // Update status to publishing
    await prisma.post.update({
      where: { id },
      data: { status: "publishing" },
    });

    try {
      // TODO: Implement Facebook publishing service in Phase 8
      // For now, simulate publishing
      const facebookPostId = `fb_${Date.now()}_${id.slice(0, 8)}`;

      // Create publishing log
      await prisma.publishingLog.create({
        data: {
          post_id: id,
          status: "success",
          facebook_response: JSON.stringify({
            id: facebookPostId,
            message: "Post published successfully (simulated)",
          }),
        },
      });

      // Update post to published
      const updatedPost = await prisma.post.update({
        where: { id },
        data: {
          status: "published",
          published_at: new Date(),
          facebook_post_id: facebookPostId,
        },
        include: {
          topic: true,
        },
      });

      return NextResponse.json({
        ...updatedPost,
        message: "Post published successfully (Phase 8 Facebook integration pending)",
      });
    } catch (publishError) {
      console.error("Publishing error:", publishError);

      // Log the failure
      await prisma.publishingLog.create({
        data: {
          post_id: id,
          status: "failure",
          error_message:
            publishError instanceof Error
              ? publishError.message
              : "Unknown publishing error",
        },
      });

      // Update post status to failed
      await prisma.post.update({
        where: { id },
        data: { status: "failed" },
      });

      return NextResponse.json(
        {
          error: "Failed to publish post to Facebook",
          details:
            publishError instanceof Error
              ? publishError.message
              : "Unknown error",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error in publish endpoint:", error);
    return NextResponse.json(
      { error: "Failed to publish post" },
      { status: 500 }
    );
  }
}
