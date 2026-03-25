# Admin CRUD User Interface - Visual Guide

## Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  ADMIN DASHBOARD                                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Users] [Submissions] [Announcements] [Sessions] [+ New User]  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ User List                                                │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ Name      │ Email           │ Status    │ Actions       │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ John D.   │ john@ex...     │ Approved  │ [✓] [👤] [📚] │  │
│  │           │                │           │ [✏️] [🗑️] [❌]  │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ Jane S.   │ jane@ex...     │ Pending   │ [✓] [👤] [📚] │  │
│  │           │                │           │ [✏️] [🗑️] [❌]  │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ Bob M.    │ bob@example.com│ Rejected  │ [✓] [👤] [📚] │  │
│  │           │                │           │ [✏️] [🗑️] [❌]  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Button Locations

### "Create User" Button (GREEN)

```
Location: Top right of Users tab
Visibility: Only shows when "Users" tab is selected
Style: Green with "+ New User" text
Click: Opens prompt dialogs to create new user
```

### Action Buttons (Per User Row)

```
┌─ Approve (Green) ────────────────────┐
│ ✓ Approve user registration         │
├─ Make Admin (Blue) ──────────────────┤
│ 👤 Toggle admin/staff privileges     │
├─ Assign Subjects (Indigo) ───────────┤
│ 📚 Assign courses to user           │
├─ Edit (Orange) ──────────────────────┤
│ ✏️  Edit user email and name (NEW)   │
├─ Delete (Dark Red) ──────────────────┤
│ 🗑️  Delete user permanently (NEW)    │
├─ Reject (Light Red) ─────────────────┤
│ ❌ Reject registration               │
└──────────────────────────────────────┘
```

## User Flow Diagrams

### 1. Creating a New User

```
User clicks "+ New User"
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter username:         │
│ [________________]              │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter email:            │
│ [________________]              │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter first name:       │
│ [________________]              │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter last name:        │
│ [________________]              │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter password:         │
│ [________________]              │
│ (blank = DefaultPass123!)       │
└─────────────────────────────────┘
        ↓
      API Call
        ↓
┌──────────────────────────────────┐
│ ✓ User created successfully!    │  (green toast)
└──────────────────────────────────┘
        ↓
   User list refreshes
        ↓
   New user appears with "Approved" status
```

### 2. Editing a User

```
User clicks "Edit" button
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter new email:        │
│ [john@ex.com_____]              │
│ (current value shown)           │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter first name:       │
│ [John______________]            │
│ (current value shown)           │
└─────────────────────────────────┘
        ↓
┌─────────────────────────────────┐
│ Prompt: Enter last name:        │
│ [Doe______________]             │
│ (current value shown)           │
└─────────────────────────────────┘
        ↓
      API Call
        ↓
┌──────────────────────────────────┐
│ ✓ User updated successfully!    │  (green toast)
└──────────────────────────────────┘
        ↓
   User list refreshes
        ↓
   Updated values show in table
```

### 3. Deleting a User

```
User clicks "Delete" button
        ↓
┌────────────────────────────────────────┐
│                                        │
│  Are you sure you want to delete       │
│  john_doe?                             │
│  This cannot be undone!                │
│                                        │
│  [Cancel]  [OK]                        │
│                                        │
└────────────────────────────────────────┘
        ↓
    User clicks OK
        ↓
      API Call
        ↓
┌──────────────────────────────────┐
│ ✓ User deleted successfully!    │  (green toast)
└──────────────────────────────────┘
        ↓
   User list refreshes
        ↓
   Deleted user no longer appears
```

## Toast Notifications

### Success (Green)

```
┌────────────────────────────────────────┐
│ ✓ User created successfully!           │ (green background)
└────────────────────────────────────────┘
  (auto-dismisses after 3 seconds)
```

### Error (Red)

```
┌────────────────────────────────────────┐
│ ✗ Failed to create user                │ (red background)
│   Username already exists              │
└────────────────────────────────────────┘
  (user must dismiss or wait)
```

## Button Styling

### Green Button (Create)

```
Normal:  ┌────────────────┐
         │ + New User     │  (green background)
         └────────────────┘

Hover:   ┌────────────────┐
         │ + New User     │  (darker green)
         └────────────────┘
```

### Orange Button (Edit)

```
Normal:  ┌───────────┐
         │ ✏️ Edit    │  (orange background)
         └───────────┘

Hover:   ┌───────────┐
         │ ✏️ Edit    │  (darker orange)
         └───────────┘
```

### Dark Red Button (Delete)

```
Normal:  ┌───────────┐
         │ 🗑️ Delete │  (dark red background)
         └───────────┘

Hover:   ┌───────────┐
         │ 🗑️ Delete │  (darker red)
         └───────────┘
```

## Responsive Design

### Desktop (1024px+)

```
┌───────────────────────────────────────────────────────────┐
│ [Tabs] ────────────────────────────────────── [+ New User]│
│                                                           │
│ ┌─────────────────────────────────────────────────────┐  │
│ │ Name  │ Email │ Status │ Actions (all 7 buttons)   │  │
│ └─────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────┘
```

### Tablet (768px-1023px)

```
┌─────────────────────────────────────┐
│ [Tabs] ─────────── [+ New User]     │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ Name  │ Email │ Actions (wrap) │ │
│ │               │ [✓][👤][📚]    │ │
│ │               │ [✏️][🗑️][❌]   │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### Mobile (< 768px)

```
┌──────────────────────┐
│ [Tabs] [+ New User]  │
│                      │
│ ┌──────────────────┐ │
│ │ Name:John        │ │
│ │ Email:john@...   │ │
│ │ Actions:         │ │
│ │ [✓] [👤] [📚]    │ │
│ │ [✏️] [🗑️] [❌]   │ │
│ └──────────────────┘ │
└──────────────────────┘
```

## Keyboard Navigation

| Key       | Action                  |
| --------- | ----------------------- |
| Tab       | Focus next button       |
| Shift+Tab | Focus previous button   |
| Enter     | Activate focused button |
| Escape    | Cancel prompt/dialog    |

## Accessibility Features

- ✅ Color contrast meets WCAG AA
- ✅ Buttons have clear text labels
- ✅ Icons are not sole indicator
- ✅ Keyboard navigable
- ✅ Focus indicators visible
- ✅ Toast notifications work with screen readers
- ✅ Confirmation dialogs block all input

## Common Gestures

### Mouse

- Single click: Activate button
- Hover: Show button highlight

### Touch (Mobile)

- Tap: Activate button
- Long press: (not used)

### Trackpad

- Click: Activate button
- Hover: Show highlight

## Performance Indicators

### Loading State

```
┌────────────────────┐
│ ⏳ Saving changes... │
└────────────────────┘
```

(shown during API request, blocks input)

### Idle State

```
┌────────────────────┐
│ Ready              │
└────────────────────┘
```

(normal state, buttons active)

## Error States

### Missing Required Field

```
Prompt: Enter username:
[___________]
(user clicks OK without entering)
  ↓
(prompt closes silently, operation cancelled)
(no error message shown - user must try again)
```

### Validation Error

```
Created user with invalid data
  ↓
Backend returns validation error
  ↓
┌────────────────────────────────┐
│ ✗ Failed to create user        │
│   Invalid email format         │
└────────────────────────────────┘
```

## Menu Structure

```
Admin Dashboard
├── Users Tab (ACTIVE - shows CRUD buttons)
│   ├── + New User (GREEN)
│   └── User Table
│       └── Each Row
│           ├── Approve (GREEN)
│           ├── Make Admin (BLUE)
│           ├── Assign Subjects (INDIGO)
│           ├── Edit (ORANGE) ← NEW
│           ├── Delete (DARK RED) ← NEW
│           └── Reject (RED)
├── Submissions Tab
├── Announcements Tab
└── Sessions Tab
```

## Data Validation Feedback

```
User enters data in prompts:

username = "john@example"  ← Invalid format (not caught by prompt)
email = "not-an-email"     ← Invalid format (sent to backend)
  ↓
Backend validates
  ↓
Returns error message
  ↓
┌────────────────────────────────┐
│ ✗ Failed to create user        │
│   Enter a valid email address  │
└────────────────────────────────┘
```

## Summary of Visual Changes

### What Changed

1. **+ New User button** added (top right, green)
2. **Edit button** added to actions (orange with ✏️)
3. **Delete button** added to actions (dark red with 🗑️)

### What Stayed the Same

1. All existing buttons work as before
2. Table layout unchanged
3. Color scheme consistent
4. Navigation tabs unchanged
5. Dashboard structure unchanged

### What's New to Click

- "+ New User" button creates users
- "Edit" button updates user details
- "Delete" button removes users

All operations provide clear feedback via toast notifications.
