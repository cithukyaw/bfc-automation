import { NextRequest, NextResponse } from "next/server";
import { generateWeeklyPost, generateWeeklyCycleKey } from "@/server/workflows/generate-weekly-post";

/**
 * Test endpoint for generating weekly posts
 * This endpoint allows manual testing of the generation workflow
 *
 * POST /api/test/generate-post
 * Body: { weeklyCycleKey?: string } (optional, generates one if not provided)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const weeklyCycleKey = body.weeklyCycleKey || generateWeeklyCycleKey();

    console.log(`Starting post generation for cycle: ${weeklyCycleKey}`);

    const result = await generateWeeklyPost(weeklyCycleKey);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Post generation completed",
        data: {
          postId: result.postId,
          status: result.status,
          revisionCount: result.revisionCount,
          weeklyCycleKey,
        },
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          data: {
            postId: result.postId,
            revisionCount: result.revisionCount,
            weeklyCycleKey,
          },
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error in generate-post endpoint:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to check the status of the current week's post
 */
export async function GET() {
  const weeklyCycleKey = generateWeeklyCycleKey();

  return NextResponse.json({
    currentWeek: weeklyCycleKey,
    message: "Use POST to generate a post for this week",
  });
}
