import { z } from "zod";

const facebookConfigSchema = z.object({
  pageId: z.string().trim().min(1),
  accessToken: z.string().trim().min(1),
  apiVersion: z.string().regex(/^v\d+\.\d+$/),
});

const publishedPhotoSchema = z.object({
  id: z.string().min(1),
  post_id: z.string().min(1),
});

export type FacebookPublishingConfig = z.infer<typeof facebookConfigSchema>;
export type FacebookPublishDisposition = "not_sent" | "rejected" | "uncertain";

export class FacebookPublishingError extends Error {
  constructor(
    message: string,
    readonly disposition: FacebookPublishDisposition
  ) {
    super(message);
    this.name = "FacebookPublishingError";
  }
}

export function getFacebookPublishingConfig(
  source: Record<string, string | undefined> = process.env
): FacebookPublishingConfig {
  const parsed = facebookConfigSchema.safeParse({
    pageId: source.META_PAGE_ID,
    accessToken: source.META_PAGE_ACCESS_TOKEN,
    apiVersion: source.META_GRAPH_API_VERSION ?? "v27.0",
  });

  if (!parsed.success) {
    throw new FacebookPublishingError(
      "Facebook publishing is not configured. Set a valid META_PAGE_ID, META_PAGE_ACCESS_TOKEN, and META_GRAPH_API_VERSION.",
      "not_sent"
    );
  }

  return parsed.data;
}

export interface FacebookPhotoInput {
  caption: string;
  imageUrl: string;
}

export interface FacebookPhotoResult {
  facebookPostId: string;
  facebookResponse: {
    id: string;
    post_id: string;
  };
}

interface FacebookPhotoOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function publishFacebookPhoto(
  input: FacebookPhotoInput,
  config: FacebookPublishingConfig,
  options: FacebookPhotoOptions = {}
): Promise<FacebookPhotoResult> {
  let imageUrl: URL;
  try {
    imageUrl = new URL(input.imageUrl);
  } catch {
    throw new FacebookPublishingError(
      "The stored image URL is invalid; upload or regenerate the image before publishing.",
      "not_sent"
    );
  }

  if (imageUrl.protocol !== "https:") {
    throw new FacebookPublishingError(
      "Facebook photo publishing requires a publicly accessible HTTPS image URL.",
      "not_sent"
    );
  }

  const endpoint = `https://graph.facebook.com/${config.apiVersion}/${encodeURIComponent(config.pageId)}/photos`;
  const body = new URLSearchParams({
    url: imageUrl.toString(),
    caption: input.caption,
    published: "true",
    access_token: config.accessToken,
  });
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 30_000
  );

  let response: Response;
  let payload: unknown;
  try {
    response = await (options.fetchImpl ?? fetch)(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal,
    });

    try {
      payload = await response.json();
    } catch {
      if (response.status >= 400 && response.status < 500) {
        throw new FacebookPublishingError(
          `Meta rejected the Page photo request (HTTP ${response.status}). Verify the Page ID, access token, and publishing permissions.`,
          "rejected"
        );
      }

      throw new FacebookPublishingError(
        "Facebook's response could not confirm whether the post was published. Check the Page before retrying.",
        "uncertain"
      );
    }
  } catch (error) {
    if (error instanceof FacebookPublishingError) {
      throw error;
    }

    throw new FacebookPublishingError(
      "Facebook's response could not confirm whether the post was published. Check the Page before retrying.",
      "uncertain"
    );
  } finally {
    clearTimeout(timeout);
  }

  const graphError =
    typeof payload === "object" && payload !== null && "error" in payload
      ? (payload as { error?: { code?: unknown } }).error
      : undefined;

  if (graphError) {
    const code =
      typeof graphError.code === "number" || typeof graphError.code === "string"
        ? String(graphError.code).replace(/[^\d]/g, "").slice(0, 8)
        : "";
    const definiteRejection = response.status >= 400 && response.status < 500;
    const errorMessage =
      code === "190"
        ? "Meta rejected the request because the Page access token is expired or invalid. Replace META_PAGE_ACCESS_TOKEN with a valid Page token, then retry."
        : `Meta rejected the Page photo request${code ? ` (error code ${code})` : ""}. Verify the Page ID, access token, and publishing permissions.`;
    throw new FacebookPublishingError(
      definiteRejection
        ? errorMessage
        : "Facebook's response could not confirm whether the post was published. Check the Page before retrying.",
      definiteRejection ? "rejected" : "uncertain"
    );
  }

  if (!response.ok) {
    const definiteRejection = response.status >= 400 && response.status < 500;
    throw new FacebookPublishingError(
      definiteRejection
        ? `Meta rejected the Page photo request (HTTP ${response.status}). Verify the Page ID, access token, and publishing permissions.`
        : "Facebook's response could not confirm whether the post was published. Check the Page before retrying.",
      definiteRejection ? "rejected" : "uncertain"
    );
  }

  const parsedResponse = publishedPhotoSchema.safeParse(payload);
  if (!parsedResponse.success) {
    throw new FacebookPublishingError(
      "Facebook returned an incomplete publishing response. Check the Page before retrying.",
      "uncertain"
    );
  }

  return {
    facebookPostId: parsedResponse.data.post_id,
    facebookResponse: parsedResponse.data,
  };
}

type ApprovedPostClaim = (args: {
  where: { id: string; status: "approved" };
  data: { status: "publishing" };
}) => Promise<{ count: number }>;

export async function claimApprovedPostForPublishing(
  postId: string,
  updateMany: ApprovedPostClaim
): Promise<boolean> {
  const result = await updateMany({
    where: { id: postId, status: "approved" },
    data: { status: "publishing" },
  });
  return result.count === 1;
}