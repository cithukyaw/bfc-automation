# Reusable Components

## ConfirmationDialog

A reusable confirmation dialog component with Tailwind CSS styling that supports dark mode and loading states.

### Features

- ✅ Customizable title, message, and button text
- ✅ Dark mode support
- ✅ Loading state handling
- ✅ Customizable confirm button color
- ✅ Keyboard accessible
- ✅ Warning icon by default
- ✅ Backdrop overlay

### Usage

```tsx
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { useState } from "react";

function MyComponent() {
  const [showDialog, setShowDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      // Perform delete operation
      await deleteItem();
      setShowDialog(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button onClick={() => setShowDialog(true)}>
        Delete Item
      </button>

      <ConfirmationDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        onConfirm={handleDelete}
        title="Delete Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={isDeleting}
      />
    </>
  );
}
```

### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isOpen` | `boolean` | ✅ | - | Controls dialog visibility |
| `onClose` | `() => void` | ✅ | - | Called when cancel or backdrop is clicked |
| `onConfirm` | `() => void` | ✅ | - | Called when confirm button is clicked |
| `title` | `string` | ✅ | - | Dialog title |
| `message` | `string` | ✅ | - | Dialog message/description |
| `confirmText` | `string` | ❌ | `"Confirm"` | Text for confirm button |
| `cancelText` | `string` | ❌ | `"Cancel"` | Text for cancel button |
| `confirmButtonClass` | `string` | ❌ | `"bg-red-600 hover:bg-red-700"` | Tailwind classes for confirm button |
| `isLoading` | `boolean` | ❌ | `false` | Shows loading state and disables buttons |

### Button Color Examples

#### Danger (Delete) - Red
```tsx
confirmButtonClass="bg-red-600 hover:bg-red-700"
```

#### Primary - Blue
```tsx
confirmButtonClass="bg-blue-600 hover:bg-blue-700"
```

#### Success - Green
```tsx
confirmButtonClass="bg-green-600 hover:bg-green-700"
```

#### Warning - Yellow
```tsx
confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
```

### Examples

#### Delete Confirmation (Danger)
```tsx
<ConfirmationDialog
  isOpen={showDelete}
  onClose={() => setShowDelete(false)}
  onConfirm={handleDelete}
  title="Delete Post"
  message="Are you sure you want to delete this post? This action cannot be undone."
  confirmText="Delete"
  cancelText="Cancel"
  confirmButtonClass="bg-red-600 hover:bg-red-700"
  isLoading={deleting}
/>
```

#### Publish Confirmation (Primary)
```tsx
<ConfirmationDialog
  isOpen={showPublish}
  onClose={() => setShowPublish(false)}
  onConfirm={handlePublish}
  title="Publish Post"
  message="Are you sure you want to publish this post to Facebook? It will be visible to all followers."
  confirmText="Publish"
  cancelText="Cancel"
  confirmButtonClass="bg-blue-600 hover:bg-blue-700"
  isLoading={publishing}
/>
```

#### Archive Confirmation (Warning)
```tsx
<ConfirmationDialog
  isOpen={showArchive}
  onClose={() => setShowArchive(false)}
  onConfirm={handleArchive}
  title="Archive Topic"
  message="This topic will be moved to archived status and won't be used in automatic content generation."
  confirmText="Archive"
  cancelText="Cancel"
  confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
  isLoading={archiving}
/>
```

### Accessibility

- Buttons are keyboard navigable
- Loading state disables buttons to prevent double-submission
- Overlay click closes the dialog
- Dark mode compatible

### Styling Notes

The component uses:
- Tailwind CSS utility classes
- Dark mode variants with `dark:` prefix
- Responsive design (adjusts to screen size)
- Fixed positioning with z-50 for proper layering
- Semi-transparent backdrop (bg-black bg-opacity-50)

### Best Practices

1. **Always handle loading state** to prevent double-clicks
2. **Use appropriate button colors** for the action type (red for delete, blue for primary actions)
3. **Write clear, concise messages** that explain what will happen
4. **Close the dialog** after successful action completion
5. **Handle errors** gracefully and keep the dialog open on failure
6. **Use descriptive titles** that match the action

### Migration from Native Confirm

**Before:**
```tsx
const handleDelete = async () => {
  if (!confirm("Are you sure?")) return;
  await deleteItem();
};
```

**After:**
```tsx
const [showConfirm, setShowConfirm] = useState(false);
const [loading, setLoading] = useState(false);

const handleDeleteClick = () => {
  setShowConfirm(true);
};

const handleDeleteConfirm = async () => {
  setLoading(true);
  try {
    await deleteItem();
    setShowConfirm(false);
  } catch (error) {
    // Handle error
  } finally {
    setLoading(false);
  }
};

// In JSX:
<button onClick={handleDeleteClick}>Delete</button>
<ConfirmationDialog
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  onConfirm={handleDeleteConfirm}
  title="Delete Item"
  message="Are you sure you want to delete this item?"
  isLoading={loading}
/>
```

## Other Components

### AddTopicButton
Opens a modal to add a new topic.

### AddTopicModal
Form modal for creating new topics.

### EditTopicModal
Form modal for editing existing topics.

### TopicCard
Displays a topic with inline actions (edit, archive, delete).

### TopicList
Container for displaying and filtering topics.

### SignOutButton
Button to sign out of the application.
