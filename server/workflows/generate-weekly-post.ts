import { PrismaClient } from "@prisma/client";
import { generateContent } from "@/server/agents/content-creator";
import { reviewContent } from "@/server/agents/content-reviewer";
import { generateAndStoreImage } from "@/server/services/image-service";
import type {
  ContentCreatorInput,
  ContentCreatorOutput,
  ContentReviewerInput,
} from "@/lib/validation/agent-schemas";

const prisma = new PrismaClient();

/**
 * Maximum number of revision attempts between Creator and Reviewer
 */
const MAX_REVISION_ATTEMPTS = 2;

/**
 * Workflow result type
 */
export interface WorkflowResult {
  success: boolean;
  postId?: string;
  status?: string;
  error?: string;
  revisionCount?: number;
  imageGenerated?: boolean;
  imageError?: string;
}

/**
 * Select an unused topic from the database
 *
 * @returns Promise with selected topic or null if none available
 */
async function selectUnusedTopic() {
  // Get recently used topics to avoid repetition
  const recentPosts = await prisma.post.findMany({
    where: {
      status: "published",
      published_at: {
        gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
      },
    },
    include: {
      topic: true,
    },
    orderBy: {
      published_at: "desc",
    },
    take: 10,
  });

  const recentTopicIds = recentPosts.map((post) => post.topic_id);

  // Find an available topic that hasn't been used recently
  const topic = await prisma.topic.findFirst({
    where: {
      status: "available",
      id: {
        notIn: recentTopicIds,
      },
    },
    orderBy: {
      created_at: "asc",
    },
  });

  return topic;
}

/**
 * Save generation log to database
 *
 * @param postId - Post ID
 * @param agentName - Name of the agent
 * @param status - Success or failure
 * @param metadata - Generation metadata
 * @param errorMessage - Optional error message
 */
async function saveGenerationLog(
  postId: string,
  agentName: string,
  status: "success" | "failure",
  metadata: {
    provider: string;
    model: string;
    promptVersion: string;
    tokensUsed?: number;
    durationMs: number;
  },
  errorMessage?: string
) {
  await prisma.generationLog.create({
    data: {
      post_id: postId,
      provider: metadata.provider,
      model: metadata.model,
      agent_name: agentName,
      prompt_version: metadata.promptVersion,
      status,
      duration: metadata.durationMs,
      tokens_used: metadata.tokensUsed,
      error_message: errorMessage,
    },
  });
}

/**
 * Save review log to database
 *
 * @param postId - Post ID
 * @param revisionAttempt - Current revision attempt number
 * @param decision - Review decision
 * @param reviewOutput - Review output data
 * @param metadata - Review metadata
 */
async function saveReviewLog(
  postId: string,
  revisionAttempt: number,
  decision: string,
  reviewOutput: {
    issues?: string[];
    suggestions?: string[];
    feedback?: string;
  },
  metadata: {
    provider: string;
    model: string;
    promptVersion: string;
    tokensUsed?: number;
    durationMs: number;
  }
) {
  await prisma.reviewLog.create({
    data: {
      post_id: postId,
      revision_attempt: revisionAttempt,
      decision,
      issues: reviewOutput.issues || [],
      suggestions: reviewOutput.suggestions || [],
      feedback: reviewOutput.feedback,
      provider: metadata.provider,
      model: metadata.model,
      prompt_version: metadata.promptVersion,
      tokens_used: metadata.tokensUsed,
      duration: metadata.durationMs,
    },
  });
}

/**
 * Update post content after revision
 *
 * @param postId - Post ID
 * @param content - New content from Creator
 */
async function updatePostContent(postId: string, content: ContentCreatorOutput) {
  await prisma.post.update({
    where: { id: postId },
    data: {
      title: content.title,
      content: content.content,
      image_prompt: content.image_prompt,
      updated_at: new Date(),
    },
  });
}

/**
 * Generate weekly post workflow
 *
 * This workflow:
 * 1. Selects an unused topic
 * 2. Generates content using Content Creator
 * 3. Reviews content using Content Reviewer
 * 4. If revision needed, sends feedback to Creator (max 2 attempts)
 * 5. Marks post as pending_approval or needs_human_attention
 *
 * @param weeklyCycleKey - Unique identifier for this weekly cycle
 * @returns Promise with workflow result
 */
export async function generateWeeklyPost(weeklyCycleKey: string): Promise<WorkflowResult> {
  try {
    // Check if a draft already exists for this cycle
    const existingPost = await prisma.post.findUnique({
      where: { weekly_cycle_key: weeklyCycleKey },
    });

    if (existingPost) {
      return {
        success: true,
        postId: existingPost.id,
        status: existingPost.status,
        error: "Draft already exists for this weekly cycle",
      };
    }

    // Select topic
    const topic = await selectUnusedTopic();

    if (!topic) {
      return {
        success: false,
        error: "No available topics found",
      };
    }

    // Get recent topic titles to avoid repetition
    const recentPosts = await prisma.post.findMany({
      where: {
        status: "published",
        published_at: {
          gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        },
      },
      include: { topic: true },
      orderBy: { published_at: "desc" },
      take: 5,
    });

    const recentTopicTitles = recentPosts.map((post) => post.topic.title);

    // Create initial post record
    const post = await prisma.post.create({
      data: {
        topic_id: topic.id,
        title: "Draft",
        content: "Generating...",
        status: "generating_text",
        weekly_cycle_key: weeklyCycleKey,
      },
    });

    // Prepare Content Creator input
    const creatorInput: ContentCreatorInput = {
      topic: {
        id: topic.id,
        title: topic.title,
        description: topic.description,
        category: topic.category,
      },
      guidelines: {
        tone: "informative and engaging",
        audience: "Burmese-speaking technology enthusiasts",
        writingRules: [
          "Use natural Burmese, not literal translations",
          "Explain technical terms in accessible language",
          "Keep paragraphs short for readability",
          "Use engaging opening sentences",
          "Avoid fabricated statistics or unsupported claims",
        ],
      },
      recentTopics: recentTopicTitles,
    };

    let currentDraft: ContentCreatorOutput | null = null;
    let revisionAttempt = 0;
    let finalStatus = "pending_approval";

    // Content generation and review loop
    while (revisionAttempt <= MAX_REVISION_ATTEMPTS) {
      // Generate or regenerate content
      const creatorResult = await generateContent(creatorInput);

      // Log generation attempt
      await saveGenerationLog(
        post.id,
        "content-creator",
        creatorResult.success ? "success" : "failure",
        creatorResult.metadata!,
        creatorResult.error
      );

      if (!creatorResult.success || !creatorResult.data) {
        // Update post status to failed
        await prisma.post.update({
          where: { id: post.id },
          data: { status: "failed" },
        });

        return {
          success: false,
          postId: post.id,
          error: `Content generation failed: ${creatorResult.error}`,
          revisionCount: revisionAttempt,
        };
      }

      currentDraft = creatorResult.data;

      // Update post with generated content
      await updatePostContent(post.id, currentDraft);

      // Update status to reviewing
      await prisma.post.update({
        where: { id: post.id },
        data: { status: "reviewing" },
      });

      // Prepare Content Reviewer input
      const reviewerInput: ContentReviewerInput = {
        draft: currentDraft,
        topic: {
          id: topic.id,
          title: topic.title,
          description: topic.description,
          category: topic.category,
        },
        guidelines: creatorInput.guidelines,
      };

      // Review content
      const reviewResult = await reviewContent(reviewerInput);

      // Log review attempt
      if (reviewResult.success && reviewResult.data) {
        await saveReviewLog(
          post.id,
          revisionAttempt + 1,
          reviewResult.data.decision,
          {
            issues: reviewResult.data.issues,
            suggestions: reviewResult.data.suggestions,
            feedback: reviewResult.data.feedback,
          },
          reviewResult.metadata!
        );
      }

      if (!reviewResult.success || !reviewResult.data) {
        // Review failed - mark for human attention
        finalStatus = "needs_human_attention";
        await prisma.post.update({
          where: { id: post.id },
          data: { status: finalStatus },
        });

        return {
          success: true,
          postId: post.id,
          status: finalStatus,
          error: `Review failed: ${reviewResult.error}`,
          revisionCount: revisionAttempt,
        };
      }

      const reviewDecision = reviewResult.data.decision;

      // Handle review decision
      if (reviewDecision === "pass") {
        // Content passed review
        finalStatus = "pending_approval";
        break;
      } else if (reviewDecision === "needs_human_attention") {
        // Reviewer flagged for human attention
        finalStatus = "needs_human_attention";
        break;
      } else if (reviewDecision === "revise") {
        // Check if we've hit the revision limit
        if (revisionAttempt >= MAX_REVISION_ATTEMPTS) {
          // Max revisions reached - mark for human attention
          finalStatus = "needs_human_attention";
          break;
        }

        // Prepare for next revision
        revisionAttempt++;

        // Note: In a production system, you would pass the review feedback
        // back to the Creator. For now, the Creator will regenerate with
        // the same input. Future enhancement: modify creatorInput to include
        // the reviewer's feedback.
      }
    }

    // Mark topic as used
    await prisma.topic.update({
      where: { id: topic.id },
      data: {
        status: "used",
        used_at: new Date(),
      },
    });

    // Generate image (non-blocking - failure won't lose text draft)
    let imageGenerated = false;
    let imageError: string | undefined;

    if (currentDraft && currentDraft.image_prompt) {
      try {
        const imageResult = await generateAndStoreImage(
          post.id,
          currentDraft.image_prompt
        );

        if (imageResult.success) {
          imageGenerated = true;
        } else {
          imageError = imageResult.error;
          // Keep the post in pending_approval even if image fails
          // Administrator can regenerate image manually
          console.warn(`Image generation failed for post ${post.id}:`, imageError);
        }
      } catch (error) {
        imageError = error instanceof Error ? error.message : "Unknown image generation error";
        console.error(`Image generation error for post ${post.id}:`, error);
        // Continue workflow - don't fail entire generation due to image issue
      }
    }

    // Update final post status (only if not already set by image service)
    const currentPost = await prisma.post.findUnique({
      where: { id: post.id },
      select: { status: true },
    });

    // Only update status if it's not already set to pending_approval by image service
    if (currentPost && currentPost.status !== "pending_approval") {
      await prisma.post.update({
        where: { id: post.id },
        data: { status: finalStatus },
      });
    }

    return {
      success: true,
      postId: post.id,
      status: finalStatus,
      revisionCount: revisionAttempt,
      imageGenerated,
      imageError,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown workflow error",
    };
  }
}

/**
 * Generate a weekly cycle key based on current date
 *
 * @returns Weekly cycle key in format YYYY-WXX
 */
export function generateWeeklyCycleKey(): string {
  const now = new Date();
  const year = now.getFullYear();

  // Calculate week number (ISO 8601)
  const startOfYear = new Date(year, 0, 1);
  const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);

  return `${year}-W${weekNumber.toString().padStart(2, "0")}`;
}
