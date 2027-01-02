import assert from "node:assert/strict";
import {
  canPublish,
  isValidStatusTransition,
  POST_STATUSES,
  type PostStatus,
} from "../lib/validation/post-schemas";
import {
  claimApprovedPostForPublishing,
  FacebookPublishingError,
  getFacebookPublishingConfig,
  publishFacebookPhoto,
} from "../server/services/facebook-publishing";

const config = getFacebookPublishingConfig({
  META_PAGE_ID: "123456789",
  META_PAGE_ACCESS_TOKEN: "test-page-token",
});
const input = {
  caption: "A Burmese caption",
  imageUrl: "https://images.example.com/post.png",
};

async function expectDisposition(
  operation: () => Promise<unknown>,
  disposition: FacebookPublishingError["disposition"],
  messageIncludes?: string
) {
  let thrown: unknown;
  try {
    await operation();
  } catch (error) {
    thrown = error;
  }

  assert.ok(thrown instanceof FacebookPublishingError);
  assert.equal(thrown.disposition, disposition);
  if (messageIncludes) {
    assert.ok(thrown.message.includes(messageIncludes));
  }
  return thrown;
}

async function testSuccessfulPagePhotoPublish() {
  let requestUrl = "";
  let requestInit: RequestInit | undefined;
  const result = await publishFacebookPhoto(input, config, {
    fetchImpl: async (url, init) => {
      requestUrl = String(url);
      requestInit = init;
      return new Response(
        JSON.stringify({ id: "photo-456", post_id: "123456789_987654321" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
  });

  assert.equal(
    requestUrl,
    "https://graph.facebook.com/v27.0/123456789/photos"
  );
  assert.ok(!requestUrl.includes("test-page-token"));
  assert.equal(requestInit?.method, "POST");
  assert.ok(requestInit?.body instanceof URLSearchParams);
  const body = requestInit.body as URLSearchParams;
  assert.equal(body.get("url"), input.imageUrl);
  assert.equal(body.get("caption"), input.caption);
  assert.equal(body.get("published"), "true");
  assert.equal(body.get("access_token"), "test-page-token");
  assert.deepEqual(result, {
    facebookPostId: "123456789_987654321",
    facebookResponse: { id: "photo-456", post_id: "123456789_987654321" },
  });
}

async function testGraphApiRejectionAndExpiredToken() {
  const error = await expectDisposition(
    () =>
      publishFacebookPhoto(input, config, {
        fetchImpl: async () =>
          new Response(
            JSON.stringify({ error: { code: 190, message: "private detail" } }),
            { status: 400 }
          ),
      }),
    "rejected",
    "Replace META_PAGE_ACCESS_TOKEN"
  );
  assert.ok(!error.message.includes("private detail"));
  assert.ok(!error.message.includes("test-page-token"));
}

async function testMalformedAndTimedOutResponsesAreUncertain() {
  await expectDisposition(
    () =>
      publishFacebookPhoto(input, config, {
        fetchImpl: async () =>
          new Response(JSON.stringify({ id: "photo-only" }), { status: 200 }),
      }),
    "uncertain",
    "Check the Page"
  );

  await expectDisposition(
    () =>
      publishFacebookPhoto(input, config, {
        fetchImpl: (_url, init) =>
          new Promise<Response>((_resolve, reject) => {
            const rejectOnAbort = () => reject(new Error("request aborted"));
            if (init?.signal?.aborted) {
              rejectOnAbort();
              return;
            }
            init?.signal?.addEventListener("abort", rejectOnAbort, {
              once: true,
            });
          }),
        timeoutMs: 1,
      }),
    "uncertain",
    "Check the Page"
  );
}

async function testConfigurationAndApprovalGate() {
  await expectDisposition(
    async () => getFacebookPublishingConfig({ META_PAGE_ID: "123456789" }),
    "not_sent",
    "META_PAGE_ACCESS_TOKEN"
  );

  assert.equal(canPublish("approved"), true);
  assert.equal(canPublish("pending_approval"), false);
  assert.equal(canPublish("rejected"), false);
  assert.equal(isValidStatusTransition("publishing", "approved"), true);

  const needsHumanAttention = "needs_human_attention" as PostStatus;
  assert.equal(POST_STATUSES.includes(needsHumanAttention), true);
  assert.equal(canPublish(needsHumanAttention), false);
  assert.equal(isValidStatusTransition(needsHumanAttention, "approved"), true);
  assert.equal(isValidStatusTransition(needsHumanAttention, "rejected"), true);
}

async function testAtomicClaimBlocksDuplicateAttempt() {
  let status: PostStatus = "approved";
  let sentRequests = 0;
  const updateMany: Parameters<typeof claimApprovedPostForPublishing>[1] =
    async ({ where, data }) => {
      if (status !== where.status) {
        return { count: 0 };
      }
      status = data.status;
      return { count: 1 };
    };

  const claims = await Promise.all([
    claimApprovedPostForPublishing("post-1", updateMany),
    claimApprovedPostForPublishing("post-1", updateMany),
  ]);
  assert.deepEqual(claims.sort(), [false, true]);

  if (claims.includes(true)) {
    await expectDisposition(
      () =>
        publishFacebookPhoto(input, config, {
          fetchImpl: async () => {
            sentRequests += 1;
            throw new Error("simulated timeout");
          },
        }),
      "uncertain"
    );
  }

  const retryClaimed = await claimApprovedPostForPublishing(
    "post-1",
    updateMany
  );
  assert.equal(retryClaimed, false);
  assert.equal(sentRequests, 1);
  assert.equal(status, "publishing");
}

async function main() {
  await testSuccessfulPagePhotoPublish();
  await testGraphApiRejectionAndExpiredToken();
  await testMalformedAndTimedOutResponsesAreUncertain();
  await testConfigurationAndApprovalGate();
  await testAtomicClaimBlocksDuplicateAttempt();
  console.log("Facebook publishing checks passed.");
}

void main();