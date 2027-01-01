# Dashboard User Guide - Post Review & Publishing

## Overview

This guide explains how to review, approve, and publish posts through the BFC Automation dashboard.

## Dashboard Home

Access: `/dashboard`

The dashboard shows:
- **Status Cards:** Click any card to see filtered posts
  - Total Posts
  - Pending Approval (yellow)
  - Approved (green)
  - Published (emerald)
  - Rejected (red)
  - Failed (orange)
  - Topics (purple)
- **Quick Actions:** Shortcuts to common tasks
- **Recent Posts:** 5 most recent posts with status

## Reviewing Posts

### View All Posts

1. Navigate to **Posts** from the menu or dashboard
2. Use status tabs to filter:
   - **All:** Every post
   - **Pending Approval:** Posts waiting for your review
   - **Approved:** Posts ready to publish
   - **Published:** Already published posts
   - **Rejected:** Posts you've rejected
   - **Failed:** Posts where generation failed

### Review a Single Post

1. Click **View** on any post in the list
2. The post detail page shows:
   - **Left side:** Post content and editing controls
   - **Right side:** Facebook preview and history

## Editing a Post

### To Edit Content:

1. Open the post detail page
2. Click **Edit** button (only available for unpublished posts)
3. Modify:
   - Title
   - Content (Burmese text)
   - Image Prompt
4. Click **Save Changes** or **Cancel**

### Important Notes:

- **Editing an approved post** returns it to "Pending Approval" status
  - This ensures edited posts are re-reviewed before publishing
  - You'll need to approve it again
- **Published posts** cannot be edited
- All changes are auto-saved to the database

## Approving Posts

### To Approve a Post:

1. Open a post with "Pending Approval" status
2. Review the content in the preview panel
3. Check the image
4. Review any feedback from the Content Reviewer (shown in Review History)
5. Click **Approve for Publishing**
6. Confirm the action

### What Happens:
- Status changes to "Approved"
- Approval timestamp recorded
- Post becomes eligible for publishing

## Rejecting Posts

### To Reject a Post:

1. Open a post with "Pending Approval" status
2. Click **Reject**
3. Confirm the action

### What Happens:
- Status changes to "Rejected"
- Post cannot be published
- Post can be reconsidered later by editing and re-approving

## Publishing to Facebook

### Requirements:
- Post must be **Approved**
- Post must have an **image** generated
- You must be authenticated

### To Publish:

1. Open an approved post
2. Verify content and image in preview
3. Click **Publish to Facebook**
4. Confirm the action

### What Happens:
- Status changes to "Publishing" while the server sends the post to the configured Page
- A confirmed successful response changes the status to "Published"
- Facebook post ID is recorded
- Publish timestamp recorded
- Publishing log entry created

### If Publishing Fails:
- Error message displayed at the top of the page
- Definite Meta rejections are recorded and leave the post approved for an explicit retry after fixing the issue
- An uncertain timeout keeps the post in "Publishing" and blocks ordinary retry
- Check the Facebook Page before using the reconciliation action; retry only after confirming the post is not visible
- Error details are available in publishing history; access tokens are not shown

## Image Management

### Viewing Images:
- Images display in both the editor and preview panels
- Click to view full size (if implemented)

### Regenerating Images:
1. Open the post
2. Click **Regenerate** in the Image section
3. Confirm the action

**Note:** Currently awaiting Phase 6 implementation. Published posts cannot regenerate images.

## Understanding Post Status

| Status | Meaning | Available Actions |
|--------|---------|-------------------|
| **Queued** | Waiting to start generation | None (automatic) |
| **Generating Text** | AI creating content | None (automatic) |
| **Reviewing** | Content Reviewer checking | None (automatic) |
| **Generating Image** | Creating illustration | None (automatic) |
| **Pending Approval** | Waiting for your review | Approve, Reject, Edit |
| **Approved** | Ready to publish | Publish, Edit (demotes to pending) |
| **Publishing** | Sending to Facebook or awaiting reconciliation | Check the Page; retry only after confirming no post exists |
| **Published** | Live on Facebook | View on Facebook |
| **Rejected** | You rejected this post | Edit (to reconsider) |
| **Failed** | Generation or publishing failed | Retry (manual intervention) |

## Review History

Each post shows:
- **Review Logs:** Content Reviewer feedback
  - Revision attempts
  - Decision (pass/revise/needs attention)
  - Issues found
  - Suggestions
- **Publishing Logs:** Publishing attempts
  - Success, rejection, and uncertain outcomes
  - Error messages
  - Timestamps

This helps you understand:
- Why the AI made certain choices
- What was revised during generation
- What went wrong if publishing failed

## Best Practices

### Before Approving:
1. ✓ Read the full Burmese content
2. ✓ Check for natural language (not literal translations)
3. ✓ Verify technical terms are explained
4. ✓ Ensure claims are reasonable (no fabricated stats)
5. ✓ Check that image matches content
6. ✓ Review any Content Reviewer concerns

### Before Publishing:
1. ✓ Content is approved
2. ✓ Image is appropriate
3. ✓ No pending edits needed
4. ✓ Ready for public viewing

### After Publishing:
1. Click **View on Facebook** to verify
2. Monitor engagement (outside this system)
3. Note any issues for future improvements

## Troubleshooting

### "Cannot publish post with status X"
- Only approved posts can be published
- Approve the post first

### "Post must have an image before publishing"
- Image generation may have failed
- Wait for image or regenerate (Phase 6)

### "The Page access token is expired or invalid"
- Obtain a fresh Page access token from the configured Meta app with the required Page publishing permissions
- Replace `META_PAGE_ACCESS_TOKEN` in the server environment and restart or redeploy
- Retry only after confirming the previous attempt was rejected; for an uncertain attempt, check the Page first

### "Cannot approve post with status X"
- Only "Pending Approval" posts can be approved
- Check current status in the badge

### Edited post returned to "Pending Approval"
- This is intentional for safety
- Re-review and approve again

### Published post cannot be edited
- This is intentional to prevent changing live content
- Create a new post if correction needed

## Keyboard Shortcuts

Currently none implemented. Future enhancement.

## Mobile Access

The dashboard is responsive and works on mobile devices, but desktop is recommended for content review.

## Support

For issues or questions:
1. Check the Review History for AI feedback
2. Check Publishing History for error messages
3. Refer to `docs/phase-7-implementation.md` for technical details
4. Contact system administrator
