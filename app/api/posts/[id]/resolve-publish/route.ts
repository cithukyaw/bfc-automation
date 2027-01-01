import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";

const resolutionSchema = z.object({
  confirmedNoPost: z.literal(true),
});

const STALE_ATTEMPT_MS = 5 * 60 * 1000;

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
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const parsedBody = resolutionSchema.safeParse(body);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Choose a valid Facebook publishing resolution." },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.status !== "publishing") {
      return NextResponse.json(
        { error: "Only an unresolved publishing attempt can be reconciled." },
        { status: 409 }
      );
    }

    const latestLog = await prisma.publishingLog.findFirst({
      where: { post_id: id },
      orderBy: { attempt_at: "desc" },
      select: { status: true, attempt_at: true },
    });
    const staleInProgress =
      latestLog?.status === "in_progress" &&
      Date.now() - latestLog.attempt_at.getTime() >= STALE_ATTEMPT_MS;

    if (latestLog?.status !== "uncertain" && !staleInProgress) {
      return NextResponse.json(
        { error: "The latest publishing attempt is not ready for reconciliation." },
        { status: 409 }
      );
    }

    await prisma.$transaction(async (transaction) => {
      const updated = await transaction.post.updateMany({
        where: { id, status: "publishing" },
        data: { status: "approved" },
      });

      if (updated.count !== 1) {
        throw new Error("Post state changed during reconciliation");
      }

      await transaction.publishingLog.create({
        data: {
          post_id: id,
          status: "reconciled_retry",
          error_message:
            "An administrator confirmed that no matching post is visible on the Facebook Page; a new attempt is authorized.",
        },
      });
    });

    const updatedPost = await prisma.post.findUnique({
      where: { id },
      include: {
        topic: true,
        publishing_logs: {
          orderBy: { attempt_at: "desc" },
          take: 5,
        },
      },
    });

    return NextResponse.json({
      post: updatedPost,
      message: "The post is approved for a new publishing attempt.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to reconcile Facebook publishing" },
      { status: 500 }
    );
  }
}