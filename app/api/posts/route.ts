import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/get-session";
import { prisma } from "@/lib/db/prisma";
import { postFilterSchema } from "@/lib/validation/post-schemas";

/**
 * GET /api/posts
 * List posts with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const validation = postFilterSchema.safeParse({
      status: searchParams.get("status") || undefined,
      limit: searchParams.get("limit") || undefined,
      offset: searchParams.get("offset") || undefined,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid filters", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { status, limit, offset } = validation.data;

    // Build where clause
    const where = status ? { status } : {};

    // Fetch posts with pagination
    const [posts, totalCount] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          topic: true,
        },
        orderBy: {
          created_at: "desc",
        },
        take: limit,
        skip: offset,
      }),
      prisma.post.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}
