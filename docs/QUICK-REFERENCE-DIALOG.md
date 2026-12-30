# Confirmation Dialog - Quick Reference Card

## 🚀 Copy & Paste Template

```tsx
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { useState } from "react";

function MyComponent() {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = () => setShow(true);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      // Your action here
      await performAction();
      setShow(false);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={handleClick}>Action</button>
      
      <ConfirmationDialog
        isOpen={show}
        onClose={() => setShow(false)}
        onConfirm={handleConfirm}
        title="Action Title"
        message="Are you sure?"
        confirmText="Confirm"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        isLoading={loading}
      />
    </>
  );
}
```

---

## 🎨 Color Reference

```tsx
// 🔴 Delete, Remove, Reject
confirmButtonClass="bg-red-600 hover:bg-red-700"

// 🔵 Publish, Save, Primary
confirmButtonClass="bg-blue-600 hover:bg-blue-700"

// 🟢 Approve, Enable, Success
confirmButtonClass="bg-green-600 hover:bg-green-700"

// 🟡 Archive, Warn, Caution
confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"

// 🟣 Info, Regenerate
confirmButtonClass="bg-indigo-600 hover:bg-indigo-700"

// ⚫ Generic, Neutral
confirmButtonClass="bg-gray-600 hover:bg-gray-700"
```

---

## 📋 Props Checklist

| Prop | Type | Required | Example |
|------|------|----------|---------|
| `isOpen` | boolean | ✅ | `{showDialog}` |
| `onClose` | function | ✅ | `() => setShowDialog(false)` |
| `onConfirm` | function | ✅ | `handleConfirm` |
| `title` | string | ✅ | `"Delete Topic"` |
| `message` | string | ✅ | `"Are you sure?"` |
| `confirmText` | string | ❌ | `"Delete"` |
| `cancelText` | string | ❌ | `"Cancel"` |
| `confirmButtonClass` | string | ❌ | `"bg-red-600..."` |
| `isLoading` | boolean | ❌ | `{loading}` |

---

## ⚡ Common Patterns

### Delete Pattern
```tsx
<ConfirmationDialog
  title="Delete Item"
  message="This cannot be undone."
  confirmText="Delete"
  confirmButtonClass="bg-red-600 hover:bg-red-700"
/>
```

### Publish Pattern
```tsx
<ConfirmationDialog
  title="Publish Now"
  message="This will be public immediately."
  confirmText="Publish"
  confirmButtonClass="bg-blue-600 hover:bg-blue-700"
/>
```

### Archive Pattern
```tsx
<ConfirmationDialog
  title="Archive Item"
  message="You can restore this later."
  confirmText="Archive"
  confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
/>
```

---

## 🔄 Migration Guide

### Before (native confirm)
```tsx
const handleDelete = async () => {
  if (!confirm("Are you sure?")) return;
  await deleteItem();
};
```

### After (custom dialog)
```tsx
const [show, setShow] = useState(false);
const [loading, setLoading] = useState(false);

const handleDeleteClick = () => setShow(true);

const handleDeleteConfirm = async () => {
  setLoading(true);
  try {
    await deleteItem();
    setShow(false);
  } finally {
    setLoading(false);
  }
};

// In JSX:
<button onClick={handleDeleteClick}>Delete</button>
<ConfirmationDialog
  isOpen={show}
  onClose={() => setShow(false)}
  onConfirm={handleDeleteConfirm}
  title="Delete Item"
  message="Are you sure?"
  isLoading={loading}
/>
```

---

## ✅ Best Practices

### DO ✅
```tsx
// Clear titles
title="Delete Post"

// Specific messages
message="This will permanently delete 'AI Agents'. Cannot be undone."

// Handle loading
isLoading={loading}

// Close on success
await action();
setShowDialog(false);
```

### DON'T ❌
```tsx
// Vague titles
title="Confirm"

// Generic messages
message="Are you sure?"

// No loading state
isLoading={false}  // Always use state

// Close before success
setShowDialog(false);
await action();  // Wrong order
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Dialog not showing | Check `isOpen={true}` |
| Won't close | Verify `onClose` updates state |
| Loading stuck | Use try/finally for state reset |
| Double submits | Use `isLoading` prop |

---

## 📚 Documentation Links

- **API Reference**: `components/README.md`
- **Usage Guide**: `docs/confirmation-dialog-usage.md`
- **Code Examples**: `docs/confirmation-dialog-examples.tsx`
- **Implementation**: `components/confirmation-dialog.tsx`

---

## 💡 Tips

1. **Always use loading state** to prevent double-clicks
2. **Close on success, stay open on error**
3. **Use appropriate colors** for action type
4. **Write descriptive messages** that explain consequences
5. **Test dark mode** appearance

---

**Keep this card handy for quick reference when adding confirmations!**
