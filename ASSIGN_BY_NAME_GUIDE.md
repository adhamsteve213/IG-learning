# Assign Subjects by Name - Complete Guide ✅

## What Was Updated

### Backend Change

- `set_subjects` endpoint now accepts **course names** in addition to course IDs
- Automatically converts course names to IDs
- Falls back to treating as ID if name not found

### Frontend Change

- Updated the prompt dialog with clear instructions and examples
- Shows users can use course names separated by commas

## How to Use in Frontend

### Open Assign Subjects Dialog

1. Go to Admin Dashboard
2. Click "Assign Subjects" on any user
3. A dialog appears with instructions

### Enter Assignments

You can use **any of these formats:**

#### Option 1: By Course Names (Recommended)

```
biology_cambridge: Biology Cambridge Course 1, Biology Cambridge Course 3
```

#### Option 2: By Course IDs

```
biology_cambridge: 1, 3
```

#### Option 3: Mixed (Names and IDs)

```
biology_cambridge: 1, Biology Cambridge Course 3
```

#### Option 4: Multiple Subjects

```
biology_cambridge: Biology Cambridge Course 1, Biology Cambridge Course 2; chemistry_cambridge: Chemistry Course 5
```

## Subject Keys

Use these keys to specify which subject type:

| Key                    | Subject              |
| ---------------------- | -------------------- |
| `biology_cambridge`    | Biology Cambridge    |
| `biology_edexcel`      | Biology Edexcel      |
| `chemistry_cambridge`  | Chemistry Cambridge  |
| `chemistry_edexcel`    | Chemistry Edexcel    |
| `combined_sciences`    | Combined Sciences    |
| `biology_as_cambridge` | Biology AS Cambridge |

## Examples

### Example 1: Simple Assignment by Name

User wants: Assign "Biology Cambridge Course 1" and "Biology Cambridge Course 2"

**Input:**

```
biology_cambridge: Biology Cambridge Course 1, Biology Cambridge Course 2
```

**Result:**

- User sees 2 courses
- Other users don't see those courses

### Example 2: Multiple Subjects

User wants: 2 Biology courses + 1 Chemistry course

**Input:**

```
biology_cambridge: Biology Cambridge Course 1, Biology Cambridge Course 2; chemistry_cambridge: Chemistry Course 5
```

**Result:**

- User sees those 3 specific courses only

### Example 3: Clear All Courses from a Subject

Leave empty or don't include the subject key

**Input:**

```
chemistry_cambridge:
```

Result: User loses all chemistry courses (key present but empty)

## Testing

### Step 1: See Available Courses

```
Admin Dashboard → Content → See all courses and their names
```

### Step 2: Get User's Profile ID

```
Admin Dashboard → Users Tab → Click user → Note their ID
```

### Step 3: Assign by Name

```
Click "Assign Subjects" button
Enter: biology_cambridge: Course Name 1, Course Name 2
```

### Step 4: User Logs In

```
User sees ONLY those assigned courses
```

## Backend Response

When you assign courses by name:

```json
{
  "message": "Subjects updated",
  "profile": {
    "id": 6,
    "username": "newstudent",
    "email": "newstudent@example.com",
    ...
  }
}
```

## Common Issues

### Issue: "Course not found"

**Problem:** Course name doesn't match exactly
**Solution:** Use exact course names from admin dashboard (case-sensitive)

### Issue: User still sees all courses

**Problem:** Courses weren't assigned to subject key
**Solution:** Make sure to use correct subject key (e.g., `biology_cambridge`, not `biology`)

### Issue: "Admin privileges required"

**Problem:** Only admin users can assign subjects
**Solution:** You must be logged in as admin/staff user

## Database

Courses are assigned via M2M relationship:

```
Course.assigned_to_users.add(user)  # Assign
Course.assigned_to_users.remove(user)  # Unassign
```

## API Format (for developers)

```json
POST /api/profiles/{profile_id}/set_subjects/

{
  "biology_cambridge": ["Biology Cambridge Course 1", "Biology Cambridge Course 2"],
  "chemistry_cambridge": [5, "Chemistry Course 10"]
}
```

The endpoint:

1. Accepts course IDs (integers) or names (strings)
2. Converts names to IDs by querying the database
3. Updates the M2M relationships
4. Returns updated profile

✅ **Everything ready to use!**
