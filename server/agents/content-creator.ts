import { promises as fs } from "fs";
import path from "path";
import {
  type ContentCreatorInput,
  type ContentCreatorOutput,
  contentCreatorOutputSchema,
  type AgentResult,
} from "@/lib/validation/agent-schemas";
import { env } from "@/lib/validation/env";
import { generateJSONWithGemini } from "@/server/providers/gemini";

/**
 * Version identifier for the content creator prompt
 */
const PROMPT_VERSION = "v1.0.0";

/**
 * Path to the content creator prompt file
 */
const PROMPT_PATH = path.join(process.cwd(), "server", "agents", "prompts", "content-creator.txt");

/**
 * Cache for the loaded prompt to avoid repeated file reads
 */
let cachedPrompt: string | null = null;

/**
 * Load the content creator system prompt from file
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
      `Failed to load content creator prompt: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Build the user prompt with topic and context
 *
 * @param input - Content creator input with topic and guidelines
 * @returns Formatted user prompt
 */
function buildUserPrompt(input: ContentCreatorInput): string {
  const { topic, guidelines, recentTopics } = input;

  let prompt = `Generate a Burmese Facebook post for the following topic:\n\n`;
  prompt += `Topic ID: ${topic.id}\n`;
  prompt += `Title: ${topic.title}\n`;
  prompt += `Description: ${topic.description}\n`;
  prompt += `Category: ${topic.category}\n\n`;

  if (guidelines) {
    prompt += `Guidelines:\n`;
    if (guidelines.tone) {
      prompt += `- Tone: ${guidelines.tone}\n`;
    }
    if (guidelines.audience) {
      prompt += `- Audience: ${guidelines.audience}\n`;
    }
    if (guidelines.writingRules && guidelines.writingRules.length > 0) {
      prompt += `- Writing Rules:\n`;
      guidelines.writingRules.forEach((rule) => {
        prompt += `  * ${rule}\n`;
      });
    }
    prompt += `\n`;
  }

  if (recentTopics && recentTopics.length > 0) {
    prompt += `Recently covered topics (avoid repetition):\n`;
    recentTopics.forEach((recentTopic) => {
      prompt += `- ${recentTopic}\n`;
    });
    prompt += `\n`;
  }

  prompt += `Please generate the content following the output format specified in your instructions.`;

  return prompt;
}

/**
 * Generate content using the Content Creator agent
 *
 * @param input - Content creator input with topic and optional guidelines
 * @returns Promise with agent result containing generated content and metadata
 */
export async function generateContent(
  input: ContentCreatorInput
): Promise<AgentResult<ContentCreatorOutput>> {
  const startTime = Date.now();

  try {
    // Validate input
    // Note: Input validation could be added here if needed

    // Load system prompt
    const systemPrompt = await loadPrompt();

    // Build user prompt
    const userPrompt = buildUserPrompt(input);

    // Call Gemini API
    const result = await generateJSONWithGemini<ContentCreatorOutput>(
      systemPrompt,
      userPrompt,
      {
        model: env.GEMINI_MODEL,
        temperature: 0.7,
        maxOutputTokens: 8192,
      }
    );

    const durationMs = Date.now() - startTime;

    if (!result.success || !result.json) {
      return {
        success: false,
        error: result.error || "Failed to generate content",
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

    // Validate the generated output against schema
    const validationResult = contentCreatorOutputSchema.safeParse(result.json);

    if (!validationResult.success) {
      return {
        success: false,
        error: `Generated content failed validation: ${validationResult.error.message}`,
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
      error: error instanceof Error ? error.message : "Unknown error during content generation",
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
