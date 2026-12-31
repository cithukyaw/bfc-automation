import { NextResponse } from "next/server";
import { generateContent } from "@/server/agents/content-creator";
import { prisma } from "@/lib/db/prisma";
import type { ContentCreatorInput } from "@/lib/validation/agent-schemas";

/**
 * Test endpoint for Content Creator agent
 *
 * GET /api/test-creator
 *   Generate test content and create a temporary post
 *   Query parameters:
 *   - topicId: Optional topic ID to test with. If not provided, uses the first available topic.
 *
 * DELETE /api/test-creator
 *   Clean up all test posts (weekly_cycle_key starts with "test-")
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const topicId = searchParams.get("topicId");

    // Get topic from database
    let topic;
    if (topicId) {
      topic = await prisma.topic.findUnique({
        where: { id: topicId },
      });

      if (!topic) {
        return NextResponse.json(
          { error: `Topic with ID ${topicId} not found` },
          { status: 404 }
        );
      }
    } else {
      // Get the first available topic
      topic = await prisma.topic.findFirst({
        where: { status: "available" },
        orderBy: { created_at: "asc" },
      });

      if (!topic) {
        return NextResponse.json(
          { error: "No available topics found. Please add topics first." },
          { status: 404 }
        );
      }
    }

    // Build input for content creator
    const input: ContentCreatorInput = {
      topic: {
        id: topic.id,
        title: topic.title,
        description: topic.description,
        category: topic.category,
      },
      guidelines: {
        tone: "Educational and conversational",
        audience: "General Myanmar tech-interested audience",
        writingRules: [
          "Use natural Burmese, not literal translations",
          "Keep paragraphs short for mobile readability",
          "Explain technical terms clearly",
          "Avoid fabricated statistics",
        ],
      },
      recentTopics: [], // Could fetch recent posts here
    };

    // Generate content
    const result = await generateContent(input);

    // Create a temporary test post to log generation attempts
    const testPost = await prisma.post.create({
      data: {
        topic_id: topic.id,
        title: result.data?.title || "Test Generation",
        content: result.data?.content || "Test content",
        status: "queued",
        weekly_cycle_key: `test-${Date.now()}`, // Unique key for test
      },
    });

    // Log generation attempt
    await prisma.generationLog.create({
      data: {
        post_id: testPost.id,
        provider: result.metadata?.provider || "gemini",
        model: result.metadata?.model || "unknown",
        agent_name: "content-creator",
        prompt_version: result.metadata?.promptVersion || "unknown",
        status: result.success ? "success" : "failure",
        duration: result.metadata?.durationMs,
        error_message: result.error,
      },
    }).catch((dbError) => {
      // Don't fail the request if logging fails
      console.error("Failed to log generation:", dbError);
    });

    if (!result.success) {
      // Mark test post as failed
      await prisma.post.update({
        where: { id: testPost.id },
        data: { status: "failed" },
      }).catch(() => {});

      return NextResponse.json(
        {
          error: result.error,
          metadata: result.metadata,
          testPostId: testPost.id,
        },
        { status: 500 }
      );
    }

    // Update test post with generated content
    await prisma.post.update({
      where: { id: testPost.id },
      data: {
        title: result.data!.title,
        content: result.data!.content,
        status: "pending_approval",
      },
    }).catch(() => {});

    // Return successful result
    return NextResponse.json({
      success: true,
      testPostId: testPost.id,
      topic: {
        id: topic.id,
        title: topic.title,
        category: topic.category,
      },
      generated: result.data,
      metadata: result.metadata,
    });
  } catch (error) {
    console.error("Test creator error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE endpoint to clean up test posts
 */
export async function DELETE() {
  try {
    // Delete all test posts (weekly_cycle_key starts with "test-")
    const result = await prisma.post.deleteMany({
      where: {
        weekly_cycle_key: {
          startsWith: "test-",
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Deleted ${result.count} test post(s)`,
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("Test cleanup error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
