import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.NEXTAUTH_URL = "http://localhost:3001";
process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-thirty-two-characters";
process.env.ADMIN_USERNAME = "test-admin";
process.env.ADMIN_PASSWORD_HASH = "test-hash";
process.env.GOOGLE_AI_API_KEY = "test-api-key";
process.env.GEMINI_MODEL = "test-model";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("requests JSON output and parses a fenced JSON response", async () => {
  const { generateJSONWithGemini } = await import("./gemini");
  let requestBody: { generationConfig: { responseMimeType?: string } } | undefined;
  globalThis.fetch = async (_input, init) => {
    requestBody = JSON.parse(String(init?.body));
    return Response.json({
      candidates: [{
        content: { parts: [{ text: '```json\n{"title":"A post"}\n```' }] },
        finishReason: "STOP",
      }],
    });
  };

  const result = await generateJSONWithGemini("system", "user");

  assert.equal(requestBody?.generationConfig.responseMimeType, "application/json");
  assert.deepEqual(result.json, { title: "A post" });
  assert.equal(result.success, true);
});

test("reports MAX_TOKENS responses as truncated instead of attempting JSON parsing", async () => {
  const { generateJSONWithGemini } = await import("./gemini");
  globalThis.fetch = async () => Response.json({
    candidates: [{
      content: { parts: [{ text: '{"title":"partial' }] },
      finishReason: "MAX_TOKENS",
    }],
  });

  const result = await generateJSONWithGemini("system", "user", { maxOutputTokens: 32 });

  assert.equal(result.success, false);
  assert.match(result.error ?? "", /truncated/i);
  assert.match(result.error ?? "", /32/);
  assert.equal(result.text, '{"title":"partial');
  assert.equal(result.finishReason, "MAX_TOKENS");
});