import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import {
  isValidStatusTransition,
  type PostStatus,
} from "@/lib/validation/post-schemas";

/**
 * POST /api/posts/[id]/approve
 * Approve a post for publishing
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
      !isValidStatusTransition(currentPost.status as PostStatus, "approved")
    ) {
      return NextResponse.json(
        {
          error: `Cannot approve post with status ${currentPost.status}. Only pending_approval or needs_human_attention posts can be approved.`,
        },
        { status: 400 }
      );
    }

    // Check if post has required content
    if (!currentPost.title || !currentPost.content) {
      return NextResponse.json(
        { error: "Post must have title and content before approval" },
        { status: 400 }
      );
    }

    // Update post to approved
    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        status: "approved",
        approved_at: new Date(),
      },
      include: {
        topic: true,
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error("Error approving post:", error);
    return NextResponse.json(
      { error: "Failed to approve post" },
      { status: 500 }
    );
  }
}
