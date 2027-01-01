import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import {
  updatePostContentSchema,
  isValidStatusTransition,
  type PostStatus,
} from "@/lib/validation/post-schemas";

/**
 * GET /api/posts/[id]
 * Fetch a single post by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        topic: true,
        generation_logs: {
          orderBy: { created_at: "desc" },
          take: 5,
        },
        review_logs: {
          orderBy: { created_at: "desc" },
        },
        publishing_logs: {
          orderBy: { attempt_at: "desc" },
          take: 5,
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/posts/[id]
 * Update post content
 * If post is approved, return it to pending_approval
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validation = updatePostContentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { title, content, image_prompt } = validation.data;

    // Fetch current post
    const currentPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!currentPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // If post is approved, editing returns it to pending_approval
    const newStatus =
      currentPost.status === "approved" ? "pending_approval" : currentPost.status;

    // Validate status transition if status changes
    if (newStatus !== currentPost.status) {
      if (
        !isValidStatusTransition(
          currentPost.status as PostStatus,
          newStatus as PostStatus
        )
      ) {
        return NextResponse.json(
          {
            error: `Invalid status transition from ${currentPost.status} to ${newStatus}`,
          },
          { status: 400 }
        );
      }
    }

    // Update only if the status has not changed since it was fetched.
    const updated = await prisma.post.updateMany({
      where: { id, status: currentPost.status },
      data: {
        title,
        content,
        image_prompt: image_prompt ?? currentPost.image_prompt,
        status: newStatus,
        // Clear approval timestamp if returning to pending
        approved_at: newStatus === "pending_approval" ? null : currentPost.approved_at,
      },
    });

    if (updated.count !== 1) {
      return NextResponse.json(
        { error: "Post status changed while editing. Reload before saving." },
        { status: 409 }
      );
    }

    const updatedPost = await prisma.post.findUnique({
      where: { id },
      include: { topic: true },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}
