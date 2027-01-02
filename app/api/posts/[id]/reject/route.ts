import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import {
  isValidStatusTransition,
  type PostStatus,
} from "@/lib/validation/post-schemas";

/**
 * POST /api/posts/[id]/reject
 * Reject a post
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

    // Validate status transition
    if (
      !isValidStatusTransition(currentPost.status as PostStatus, "rejected")
    ) {
      return NextResponse.json(
        {
          error: `Cannot reject post with status ${currentPost.status}. Only pending_approval or needs_human_attention posts can be rejected.`,
        },
        { status: 400 }
      );
    }

    // Update post to rejected
    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        status: "rejected",
        // Clear approval timestamp if it was previously approved
        approved_at: null,
      },
      include: {
        topic: true,
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error("Error rejecting post:", error);
    return NextResponse.json(
      { error: "Failed to reject post" },
      { status: 500 }
    );
  }
}
