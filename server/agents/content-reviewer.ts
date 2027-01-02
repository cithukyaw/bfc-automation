import { promises as fs } from "fs";
import path from "path";
import {
  type ContentReviewerInput,
  type ContentReviewerOutput,
  contentReviewerOutputSchema,
  type AgentResult,
} from "@/lib/validation/agent-schemas";
import { env } from "@/lib/validation/env";
import { generateJSONWithGemini } from "@/server/providers/gemini";

/**
 * Version identifier for the content reviewer prompt
 */
const PROMPT_VERSION = "v1.0.0";

/**
 * Path to the content reviewer prompt file
 */
const PROMPT_PATH = path.join(process.cwd(), "server", "agents", "prompts", "content-reviewer.txt");

/**
 * Cache for the loaded prompt to avoid repeated file reads
 */
let cachedPrompt: string | null = null;

/**
 * Load the content reviewer system prompt from file
 *
 * @returns Promise with the prompt text
 */
async function loadPrompt(): Promise<string> {
  if (cachedPrompt) {
    return cachedPrompt;
  }

  try {
    cachedPrompt = await fs.readFile(PROMPT_PATH, "utf-8");
    return cachedPrompt;
  } catch (error) {
    throw new Error(
      `Failed to load content reviewer prompt: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Build the user prompt with draft content and context
 *
 * @param input - Content reviewer input with draft and context
 * @returns Formatted user prompt
 */
function buildUserPrompt(input: ContentReviewerInput): string {
  const { draft, topic, guidelines } = input;

  let prompt = `Please review the following Burmese Facebook post draft:\n\n`;

  prompt += `## Topic Context\n`;
  prompt += `Title: ${topic.title}\n`;
  prompt += `Description: ${topic.description}\n`;
  prompt += `Category: ${topic.category}\n\n`;

  if (guidelines) {
    prompt += `## Guidelines\n`;
    if (guidelines.tone) {
      prompt += `Tone: ${guidelines.tone}\n`;
    }
    if (guidelines.audience) {
      prompt += `Audience: ${guidelines.audience}\n`;
    }
    if (guidelines.writingRules && guidelines.writingRules.length > 0) {
      prompt += `Writing Rules:\n`;
      guidelines.writingRules.forEach((rule) => {
        prompt += `- ${rule}\n`;
      });
    }
    prompt += `\n`;
  }

  prompt += `## Draft Content\n`;
  prompt += `Title: ${draft.title}\n\n`;
  prompt += `Content:\n${draft.content}\n\n`;
  prompt += `Hashtags: ${draft.hashtags.join(", ")}\n\n`;
  prompt += `Image Prompt: ${draft.image_prompt}\n\n`;

  if (draft.source_references && draft.source_references.length > 0) {
    prompt += `Source References:\n`;
    draft.source_references.forEach((ref) => {
      prompt += `- ${ref}\n`;
    });
    prompt += `\n`;
  }

  if (draft.needs_verification && draft.needs_verification.length > 0) {
    prompt += `Claims Marked for Verification:\n`;
    draft.needs_verification.forEach((claim) => {
      prompt += `- ${claim}\n`;
    });
    prompt += `\n`;
  }

  prompt += `Please evaluate this draft and return your review in the specified JSON format.`;

  return prompt;
}

/**
 * Review content using the Content Reviewer agent
 *
 * @param input - Content reviewer input with draft and context
 * @returns Promise with agent result containing review decision and feedback
 */
export async function reviewContent(
  input: ContentReviewerInput
): Promise<AgentResult<ContentReviewerOutput>> {
  const startTime = Date.now();

  try {
    // Load system prompt
    const systemPrompt = await loadPrompt();

    // Build user prompt
    const userPrompt = buildUserPrompt(input);

    // Call Gemini API
    const result = await generateJSONWithGemini<ContentReviewerOutput>(
      systemPrompt,
      userPrompt,
      {
        model: env.GEMINI_MODEL,
        temperature: 0.3, // Lower temperature for more consistent reviews
        maxOutputTokens: 2048,
      }
    );

    const durationMs = Date.now() - startTime;

    if (!result.success || !result.json) {
      return {
        success: false,
        error: result.error || "Failed to review content",
        metadata: {
          provider: "gemini",
          model: env.GEMINI_MODEL,
          promptVersion: PROMPT_VERSION,
          tokensUsed: result.tokensUsed,
          durationMs,
          timestamp: new Date(),
        },
      };
    }

    // Validate the review output against schema
    const validationResult = contentReviewerOutputSchema.safeParse(result.json);

    if (!validationResult.success) {
      return {
        success: false,
        error: `Review output failed validation: ${validationResult.error.message}`,
        metadata: {
          provider: "gemini",
          model: env.GEMINI_MODEL,
          promptVersion: PROMPT_VERSION,
          tokensUsed: result.tokensUsed,
          durationMs,
          timestamp: new Date(),
        },
      };
    }

    return {
      success: true,
      data: validationResult.data,
      metadata: {
        provider: "gemini",
        model: env.GEMINI_MODEL,
        promptVersion: PROMPT_VERSION,
        tokensUsed: result.tokensUsed,
        durationMs,
        timestamp: new Date(),
      },
    };
  } catch (error) {
    const durationMs = Date.now() - startTime;
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during content review",
      metadata: {
        provider: "gemini",
        model: env.GEMINI_MODEL,
        promptVersion: PROMPT_VERSION,
        durationMs,
        timestamp: new Date(),
      },
    };
  }
}

/**
 * Clear the cached prompt (useful for testing or hot-reloading)
 */
export function clearPromptCache(): void {
  cachedPrompt = null;
}
