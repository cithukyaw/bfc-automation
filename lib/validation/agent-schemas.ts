import { z } from "zod";

/**
 * Schema for Content Creator agent input
 */
export const contentCreatorInputSchema = z.object({
  topic: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    category: z.string(),
  }),
  guidelines: z.object({
    tone: z.string().optional(),
    audience: z.string().optional(),
    writingRules: z.array(z.string()).optional(),
  }).optional(),
  recentTopics: z.array(z.string()).optional(), // Titles of recently used topics to avoid repetition
});

export type ContentCreatorInput = z.infer<typeof contentCreatorInputSchema>;

/**
 * Schema for Content Creator agent output
 */
export const contentCreatorOutputSchema = z.object({
  topic_id: z.string(),
  title: z.string().min(1).max(200),
  content: z.string().min(50).max(5000), // Facebook post body in Burmese
  hashtags: z.array(z.string()).min(1).max(10),
  image_prompt: z.string().min(20).max(1000),
  source_references: z.array(z.string()).optional(), // URLs or citations for factual claims
  needs_verification: z.array(z.string()).optional(), // Claims that need human verification
});

export type ContentCreatorOutput = z.infer<typeof contentCreatorOutputSchema>;

/**
 * Schema for Content Reviewer agent input
 */
export const contentReviewerInputSchema = z.object({
  draft: contentCreatorOutputSchema,
  topic: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    category: z.string(),
  }),
  guidelines: z.object({
    tone: z.string().optional(),
    audience: z.string().optional(),
    writingRules: z.array(z.string()).optional(),
  }).optional(),
});

export type ContentReviewerInput = z.infer<typeof contentReviewerInputSchema>;

/**
 * Schema for Content Reviewer agent output
 */
export const contentReviewerOutputSchema = z.object({
  decision: z.enum(["pass", "revise", "needs_human_attention"]),
  issues: z.array(z.string()).optional(),
  suggestions: z.array(z.string()).optional(),
  feedback: z.string().optional(), // Additional context for the decision
});

export type ContentReviewerOutput = z.infer<typeof contentReviewerOutputSchema>;

/**
 * Schema for Gemini API generation metadata
 */
export const generationMetadataSchema = z.object({
  provider: z.literal("gemini"),
  model: z.string(),
  promptVersion: z.string(),
  tokensUsed: z.number().optional(),
  durationMs: z.number(),
  timestamp: z.date(),
});

export type GenerationMetadata = z.infer<typeof generationMetadataSchema>;

/**
 * Schema for agent execution result with metadata
 */
export function agentResultSchema<T extends z.ZodTypeAny>(outputSchema: T) {
  return z.object({
    success: z.boolean(),
    data: outputSchema.optional(),
    error: z.string().optional(),
    metadata: generationMetadataSchema.optional(),
  });
}

export type AgentResult<T> = {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: GenerationMetadata;
};
