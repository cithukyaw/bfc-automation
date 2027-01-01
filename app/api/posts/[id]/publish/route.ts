import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import {
  canPublish,
  type PostStatus,
} from "@/lib/validation/post-schemas";
import {
  claimApprovedPostForPublishing,
  FacebookPublishingError,
  getFacebookPublishingConfig,
  publishFacebookPhoto,
  type FacebookPublishingConfig,
} from "@/server/services/facebook-publishing";

async function findPostWithPublishingLogs(id: string) {
  return prisma.post.findUnique({
    where: { id },
    include: {
      topic: true,
      publishing_logs: {
        orderBy: { attempt_at: "desc" },
        take: 5,
      },
    },
  });
}

/**
 * POST /api/posts/[id]/publish
 * Publish an approved post to Facebook
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let publishMayHaveBeenSent = false;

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

    if (!canPublish(currentPost.status as PostStatus)) {
      const postWithLogs = await findPostWithPublishingLogs(id);
      return NextResponse.json(
        {
          error: `Cannot publish post with status ${currentPost.status}. Only approved posts can be published.`,
          post: postWithLogs,
        },
        { status: 409 }
      );
    }

    if (!currentPost.title || !currentPost.content) {
      return NextResponse.json(
        { error: "Post must have title and content before publishing" },
        { status: 400 }
      );
    }

    if (!currentPost.image_url) {
      return NextResponse.json(
        { error: "Post must have an image before publishing" },
        { status: 400 }
      );
    }

    let config: FacebookPublishingConfig;
    try {
      config = getFacebookPublishingConfig();
    } catch (error) {
      const message =
        error instanceof FacebookPublishingError
          ? error.message
          : "Facebook publishing is not configured.";
      await prisma.publishingLog.create({
        data: {
          post_id: id,
          status: "failure",
          error_message: message,
        },
      });
      const postWithLogs = await findPostWithPublishingLogs(id);
      return NextResponse.json(
        { error: message, post: postWithLogs },
        { status: 503 }
      );
    }

    const claim = await prisma.$transaction(async (transaction) => {
      const claimed = await claimApprovedPostForPublishing(id, (args) =>
        transaction.post.updateMany(args)
      );

      if (!claimed) {
        return null;
      }

      const log = await transaction.publishingLog.create({
        data: {
          post_id: id,
          status: "in_progress",
        },
      });

      return log;
    });

    if (!claim) {
      const postWithLogs = await findPostWithPublishingLogs(id);
      return NextResponse.json(
        {
          error: "The post is no longer approved or is already being published.",
          post: postWithLogs,
        },
        { status: 409 }
      );
    }

    publishMayHaveBeenSent = true;
    let publishResult;
    try {
      publishResult = await publishFacebookPhoto(
        {
          caption: `${currentPost.title}\n\n${currentPost.content}`,
          imageUrl: currentPost.image_url,
        },
        config
      );
    } catch (error) {
      const publishError =
        error instanceof FacebookPublishingError
          ? error
          : new FacebookPublishingError(
              "Facebook's response could not confirm whether the post was published. Check the Page before retrying.",
              "uncertain"
            );
      const isUncertain = publishError.disposition === "uncertain";

      await prisma.$transaction(async (transaction) => {
        await transaction.publishingLog.update({
          where: { id: claim.id },
          data: {
            status: isUncertain ? "uncertain" : "failure",
            error_message: publishError.message,
          },
        });

        if (!isUncertain) {
          await transaction.post.updateMany({
            where: { id, status: "publishing" },
            data: { status: "approved" },
          });
        }
      });

      const postWithLogs = await findPostWithPublishingLogs(id);
      return NextResponse.json(
        {
          error: publishError.message,
          retryBlocked: isUncertain,
          post: postWithLogs,
        },
        { status: isUncertain ? 503 : 502 }
      );
    }

    await prisma.$transaction(async (transaction) => {
      await transaction.publishingLog.update({
        where: { id: claim.id },
        data: {
          status: "success",
          facebook_response: JSON.stringify(publishResult.facebookResponse),
        },
      });

      const published = await transaction.post.updateMany({
        where: { id, status: "publishing" },
        data: {
          status: "published",
          published_at: new Date(),
          facebook_post_id: publishResult.facebookPostId,
        },
      });

      if (published.count !== 1) {
        throw new Error("Post state changed during Facebook publishing");
      }
    });

    const updatedPost = await findPostWithPublishingLogs(id);

    return NextResponse.json({
      ...updatedPost,
      message: "Post published successfully.",
    });
  } catch {
    if (publishMayHaveBeenSent) {
      return NextResponse.json(
        {
          error:
            "Facebook may have received this post, but its result was not saved. Check the Page before retrying.",
          retryBlocked: true,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Failed to publish post" },
      { status: 500 }
    );
  }
}
