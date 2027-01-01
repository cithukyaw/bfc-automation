# Phase 8 — Facebook Page Publishing

## Configuration

Set these variables in the server deployment environment (not in client-side configuration):

- `META_PAGE_ID`: the ID of the Page that will receive posts.
- `META_PAGE_ACCESS_TOKEN`: a Page access token for that Page.
- `META_GRAPH_API_VERSION`: the Graph API version to use; the implementation defaults to `v27.0`.

The token must have the current Meta permissions and Page access required to publish Page posts, including `pages_manage_posts`. Confirm the app mode, Page assignment, token scopes, and any review requirements in Meta for the account and Page being used. Keep the token secret; never add a real token to `.env.example`, browser code, logs, or committed files.

The service sends a `POST` to the versioned Page Photos edge (`/{page-id}/photos`) with the post title and Burmese content as the caption and the stored public HTTPS image URL. It saves the returned `post_id` as the Facebook post ID and marks the post published only after a successful, complete Graph API response.

## Token expiry and replacement

Meta access-token error code `190` is shown as an expired or invalid Page token. To recover:

1. Use the configured Meta developer app to obtain a fresh Page access token for the same Page and verify its publishing permissions.
2. Replace `META_PAGE_ACCESS_TOKEN` in the server environment with the fresh token; do not paste it into a support log or source file.
3. Restart or redeploy the app so the server receives the replacement value.
4. Open the post’s publishing history and retry. A definite Graph API rejection returns the post to `approved`, so this retry is explicit and does not repeat a successful publish.

## Failure and retry behavior

- Authentication, missing content, a missing image, and non-approved states are rejected before publishing.
- An atomic `approved` → `publishing` claim prevents concurrent requests from publishing the same post twice. The publishing log is created before the external call.
- A definite Meta rejection is recorded and returns the post to `approved` for a deliberate retry after fixing the reported issue.
- A timeout, server error, malformed success response, or failure to persist a confirmed Meta response leaves the post in `publishing`. The UI blocks ordinary retry and exposes a reconciliation action only after the outcome is marked uncertain or an in-progress attempt is older than five minutes.
- Before using **Retry after confirming no post exists**, an administrator must check the Page and confirm that the post is not visible. If it is visible or the result cannot be established, do not retry; leave the post locked and investigate the Page state first.
- Only a confirmed Graph API success stores a Facebook post ID and changes status to `published`. Successful posts have a **View on Facebook** link.

The publishing history records safe response identifiers and sanitized errors only; it does not store the access token or raw Graph API response bodies.

## Verification

Run the isolated, mocked provider checks with:

```text
npm run test:facebook-publishing
```

This test does not call Facebook or write to the configured database. A real verification requires an administrator to select an approved test post, use the configured Page, and confirm the resulting Page post and saved ID; this creates a public post and must be performed deliberately outside automated validation.

Meta reference: [Page Photos edge](https://developers.facebook.com/docs/graph-api/reference/page/photos).