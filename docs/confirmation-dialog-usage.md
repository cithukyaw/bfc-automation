# Confirmation Dialog - Usage Guide

## Overview

The `ConfirmationDialog` component replaces native browser `confirm()` dialogs with a customizable, styled Tailwind dialog that matches the application's design system.

## Why Use This Component?

### Problems with Native `confirm()`
- ❌ Cannot be styled to match app design
- ❌ No dark mode support
- ❌ Blocks JavaScript execution
- ❌ Not mobile-friendly
- ❌ Cannot show loading states
- ❌ Browser-dependent appearance

### Benefits of `ConfirmationDialog`
- ✅ Fully customizable with Tailwind CSS
- ✅ Built-in dark mode support
- ✅ Non-blocking (async-friendly)
- ✅ Responsive and mobile-optimized
- ✅ Loading state handling
- ✅ Consistent across all browsers
- ✅ Accessible and keyboard-friendly

## Component Structure

```
┌─────────────────────────────────────┐
│  Black semi-transparent backdrop    │
│  ┌───────────────────────────────┐  │
│  │  [!] Warning Icon (centered)  │  │
│  │                               │  │
│  │  Dialog Title (bold)          │  │
│  │  Dialog message text          │  │
│  │                               │  │
│  │  [Cancel]  [Confirm Button]   │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

## Implementation Pattern

### Step 1: Import and Setup State

```tsx
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { useState } from "react";

function YourComponent() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
```

### Step 2: Create Click Handler

```tsx
  const handleActionClick = () => {
    // Add any pre-checks here
    if (someCondition) {
      alert("Cannot perform action");
      return;
    }
    
    // Show the confirmation dialog
    setShowConfirm(true);
  };
```

### Step 3: Create Confirm Handler

```tsx
  const handleConfirm = async () => {
    setLoading(true);
    try {
      // Perform the actual action
      await performAction();
      
      // Close dialog on success
      setShowConfirm(false);
      
      // Optional: refresh data
      router.refresh();
    } catch (error) {
      // Handle error (show alert, toast, etc.)
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };
```

### Step 4: Add to JSX

```tsx
  return (
    <>
      <button onClick={handleActionClick}>
        Action Button
      </button>

      <ConfirmationDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        title="Action Title"
        message="Descriptive message about what will happen"
        confirmText="Action"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}
```

## Real-World Example: Topic Deletion

### Complete Implementation

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmationDialog } from "@/components/confirmation-dialog";

export function TopicCard({ topic }) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handler for delete button click
  const handleDeleteClick = () => {
    // Pre-check: Can't delete topics with posts
    if (topic._count.posts > 0) {
      alert("Cannot delete topic with associated posts. Archive it instead.");
      return;
    }
    
    // Show confirmation dialog
    setShowDeleteConfirm(true);
  };

  // Handler for confirmation
  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/topics/${topic.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete topic");
      }

      // Success: close dialog and refresh
      setShowDeleteConfirm(false);
      router.refresh();
    } catch (error) {
      // Error: keep dialog open, show error
      alert(error instanceof Error ? error.message : "Failed to delete topic");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div>
        <h3>{topic.title}</h3>
        <button onClick={handleDeleteClick}>Delete</button>
      </div>

      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Topic"
        message={`Are you sure you want to delete "${topic.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}
```

## Common Use Cases

### 1. Delete Actions (Danger - Red)

```tsx
<ConfirmationDialog
  title="Delete Post"
  message="Are you sure? This cannot be undone."
  confirmText="Delete"
  confirmButtonClass="bg-red-600 hover:bg-red-700"
  // ... other props
/>
```

### 2. Publish Actions (Primary - Blue)

```tsx
<ConfirmationDialog
  title="Publish to Facebook"
  message="This post will be visible to all your followers immediately."
  confirmText="Publish Now"
  confirmButtonClass="bg-blue-600 hover:bg-blue-700"
  // ... other props
/>
```

### 3. Archive Actions (Warning - Yellow)

```tsx
<ConfirmationDialog
  title="Archive Topic"
  message="This topic won't appear in automatic selection."
  confirmText="Archive"
  confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
  // ... other props
/>
```

### 4. Approve Actions (Success - Green)

```tsx
<ConfirmationDialog
  title="Approve Post"
  message="Mark this post as approved for publishing?"
  confirmText="Approve"
  confirmButtonClass="bg-green-600 hover:bg-green-700"
  // ... other props
/>
```

## Best Practices

### ✅ DO

1. **Use descriptive titles**
   ```tsx
   title="Delete Topic" // ✅ Clear
   title="Are you sure?" // ❌ Vague
   ```

2. **Explain consequences**
   ```tsx
   message="This will permanently delete the topic. This action cannot be undone."
   ```

3. **Handle loading states**
   ```tsx
   isLoading={loading} // Prevents double-clicks
   ```

4. **Close on success, stay open on error**
   ```tsx
   try {
     await action();
     setShowConfirm(false); // ✅ Close
   } catch (error) {
     // ✅ Stay open, show error
     alert(error.message);
   }
   ```

5. **Use appropriate colors**
   - Red: Destructive actions (delete, remove)
   - Blue: Primary actions (publish, save)
   - Yellow: Warnings (archive, downgrade)
   - Green: Positive actions (approve, enable)

### ❌ DON'T

1. **Don't use for every action**
   - Only use for destructive or important actions
   - Don't use for easily reversible actions

2. **Don't block unnecessarily**
   - Editing is usually fine without confirmation
   - Archiving might not need confirmation if easily reversible

3. **Don't use generic messages**
   ```tsx
   message="Are you sure?" // ❌ Too generic
   message="Are you sure you want to delete this topic?" // ✅ Specific
   ```

4. **Don't forget error handling**
   ```tsx
   // ❌ Bad - closes on error
   await action();
   setShowConfirm(false);

   // ✅ Good - only closes on success
   try {
     await action();
     setShowConfirm(false);
   } catch (error) {
     handleError(error);
   }
   ```

## Styling Customization

### Custom Button Colors

```tsx
// Danger (default)
confirmButtonClass="bg-red-600 hover:bg-red-700"

// Primary
confirmButtonClass="bg-blue-600 hover:bg-blue-700"

// Success
confirmButtonClass="bg-green-600 hover:bg-green-700"

// Warning
confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"

// Info
confirmButtonClass="bg-indigo-600 hover:bg-indigo-700"

// Neutral
confirmButtonClass="bg-gray-600 hover:bg-gray-700"
```

### Dark Mode

The component automatically handles dark mode with Tailwind's `dark:` variants. No additional configuration needed.

## Troubleshooting

### Dialog not showing?
- Check `isOpen` state is `true`
- Verify the component is rendered in JSX
- Check z-index conflicts (dialog uses z-50)

### Dialog not closing?
- Make sure `onClose` updates the state
- Check for errors preventing state updates
- Verify `setShowConfirm(false)` is called

### Loading state not working?
- Pass `isLoading` prop
- Update loading state in handlers
- Always use try/finally to reset loading state

### Buttons not responding?
- Check if `loading` is stuck as `true`
- Verify handlers are properly bound
- Check browser console for errors

## Migration Checklist

When converting from native `confirm()`:

- [ ] Import `ConfirmationDialog` and `useState`
- [ ] Add state: `showConfirm` and `loading`
- [ ] Split handler into two: `handleClick` and `handleConfirm`
- [ ] Add dialog to JSX with appropriate props
- [ ] Test loading states
- [ ] Test error handling
- [ ] Test success flow
- [ ] Verify dark mode appearance

## Accessibility Notes

- ✅ Keyboard navigable (Tab key)
- ✅ Buttons are properly labeled
- ✅ Loading state disables interactions
- ✅ Backdrop click closes dialog
- ✅ Screen reader friendly

## Related Components

- **AddTopicModal** - Form modal for creating topics
- **EditTopicModal** - Form modal for editing topics
- These are full-featured modals, while ConfirmationDialog is for quick yes/no decisions

---

**Component Location**: `components/confirmation-dialog.tsx`  
**Documentation**: `components/README.md`  
**Examples**: `components/topic-card.tsx`
