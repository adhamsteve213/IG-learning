# Visual Guide - 403 Error Fix

## Problem: Wrong Data Structure

### ❌ What Was Wrong

```
User Profile Object (from /api/profiles/)
{
  id: 1,
  username: "john_doe",
  email: "john@example.com",
  approval_status: "approved",
  assigned_to_users: undefined  ← ❌ NOT HERE!
}

Expected:
{
  assigned_to_users: {
    biology_cambridge: [1, 2, 3],
    biology_edexcel: [4, 5],
    ...
  }
}

But the code tried to access:
profileData.assigned_to_users?.biology_cambridge
                              ❌ Doesn't exist on User!
```

### ✅ Where Data Actually Is

```
Biology Cambridge Course Object (from /api/biology-cambridge/)
{
  id: 1,
  title: "Biology Cambridge Course 1",
  creator: 2,
  creator_details: {...},
  assigned_to_users: [          ← ✅ HERE!
    { id: 1, username: "john_doe", ... },
    { id: 3, username: "jane_smith", ... },
    { id: 5, username: "bob_jones", ... }
  ],
  video: "url",
  thumbnail: "url",
  ...
}

So we need to:
1. Fetch the Course objects
2. Check if user.id is in assigned_to_users
3. Return the course IDs
```

---

## Solution Flow

### ❌ OLD Flow (With 403 Error)

```
Navbar mounts
  ↓
fetchAssignedCourses()
  ↓
await userAPI.getProfile()   ← GET /api/profiles/
  ↓
Try to parse: profileData.assigned_to_users
  ↓
❌ Doesn't exist on user object!
  ↓
❌ 403 FORBIDDEN error thrown
  ↓
❌ Navbar fails to load
```

### ✅ NEW Flow (Fixed)

```
Navbar mounts
  ↓
fetchAssignedCourses()
  ↓
await courseAPI.getAssignedCourses(user.id)
  ↓
Fetch all course types in parallel:
  GET /api/biology-cambridge/
  GET /api/biology-edexcel/
  GET /api/chemistry-cambridge/
  GET /api/chemistry-edexcel/
  GET /api/combined-sciences/
  GET /api/biology-as-cambridge/
  ↓
For each course, check:
  if (course.assigned_to_users.some(u => u.id === user.id))
    → Add course.id to result
  ↓
Return:
  {
    biology_cambridge: [1, 3, 5],
    biology_edexcel: [2, 4],
    chemistry_cambridge: [],
    chemistry_edexcel: [6],
    combined_sciences: [7, 8],
    biology_as_cambridge: []
  }
  ↓
✅ setAssignedCourses(result)
  ↓
✅ Navbar filters and renders correctly
```

---

## Data Structure Comparison

### Course Object Has assigned_to_users

```
GET /api/biology-cambridge/

Response:
[
  {
    id: 1,
    title: "Biology Cambridge Course 1",
    assigned_to_users: [          ← ✅ User list is HERE
      { id: 1, username: "john" },
      { id: 3, username: "jane" }
    ]
  },
  {
    id: 2,
    title: "Biology Cambridge Course 2",
    assigned_to_users: [
      { id: 3, username: "jane" },
      { id: 5, username: "bob" }
    ]
  }
]
```

### User Profile Object Does NOT

```
GET /api/profiles/

Response:
[
  {
    id: 1,
    user: {
      id: 1,
      username: "john",
      email: "john@example.com",
      first_name: "John",
      last_name: "Doe"
    },
    approval_status: "approved",
    created_at: "2024-01-15T...",
    updated_at: "2024-01-15T..."

    ❌ NO assigned_to_users field!
  }
]
```

---

## Request/Response Comparison

### ❌ OLD CODE (Failed)

```typescript
// Navbar.tsx line 26
const response = await userAPI.getProfile();
//                  ↑ GET /profiles/
//                  ↓ Returns: User Profile object

const profileData = response.data;

// Try to access:
profileData.assigned_to_users?.biology_cambridge
           ↑
           ❌ undefined - this field doesn't exist on User!

// Error:
// Cannot read property 'biology_cambridge' of undefined
// OR 403 Forbidden if permission issue
```

### ✅ NEW CODE (Works)

```typescript
// Navbar.tsx line 26
const assigned = await courseAPI.getAssignedCourses(user.id);
//                 ↑ Fetches: /biology-cambridge/, /biology-edexcel/, etc.
//                 ↓ Returns: Course objects with assigned_to_users

// courseAPI.getAssignedCourses does:
const courses = await getCourses();
// courses[0] = {
//   id: 1,
//   title: "...",
//   assigned_to_users: [        ← ✅ Found it!
//     { id: 1, username: "john" },
//     { id: 3, username: "jane" }
//   ]
// }

// Filter:
const filtered = courses
  .filter((c) => c.assigned_to_users.some((u) => u.id === user.id))
  .map((c) => c.id);

// Result:
// [1, 3]  ← IDs of courses user is assigned to
```

---

## Execution Timeline

### ❌ Before (403 Error)

```
0ms   │ Navbar loads
2ms   │ useEffect triggered
3ms   │ fetchAssignedCourses() called
5ms   │ userAPI.getProfile() sent
100ms │ Server responds
101ms │ Tries: profileData.assigned_to_users?.biology_cambridge
102ms │ ❌ 403 Error or undefined error
103ms │ Error caught
104ms │ Navbar fails to render
```

### ✅ After (Fixed)

```
0ms   │ Navbar loads
2ms   │ useEffect triggered
3ms   │ fetchAssignedCourses() called
5ms   │ 6 parallel API calls sent:
      │   - GET /biology-cambridge/
      │   - GET /biology-edexcel/
      │   - GET /chemistry-cambridge/
      │   - GET /chemistry-edexcel/
      │   - GET /combined-sciences/
      │   - GET /biology-as-cambridge/
100ms │ All responses received
101ms │ Client-side filtering (instant)
102ms │ assignedCourses = { biology_cambridge: [1,3], ... }
103ms │ ✅ setAssignedCourses called
104ms │ ✅ Navbar re-renders with filtered subjects
105ms │ ✅ User sees Navbar
```

---

## Database Level View

### Courses to Users Relationship

```
BiologyCambridge Table
┌─────┬─────────────────────────┬──────────┐
│ id  │ title                   │ creator  │
├─────┼─────────────────────────┼──────────┤
│ 1   │ Biology Cambridge 1     │ 2        │
│ 2   │ Biology Cambridge 2     │ 2        │
│ 3   │ Biology Cambridge 3     │ 2        │
└─────┴─────────────────────────┴──────────┘

assigned_to_users (M2M Table)
┌────────────────────────┬─────────┐
│ biologycambridge_id    │ user_id │
├────────────────────────┼─────────┤
│ 1                      │ 1       │  ← john_doe has course 1
│ 1                      │ 3       │  ← jane_smith has course 1
│ 2                      │ 3       │  ← jane_smith has course 2
│ 3                      │ 5       │  ← bob_jones has course 3
└────────────────────────┴─────────┘

User john_doe (id: 1):
  Can access: Course 1 only

User jane_smith (id: 3):
  Can access: Course 1, Course 2

User bob_jones (id: 5):
  Can access: Course 3 only
```

### API Response Serialization

```
When course is serialized:
{
  "id": 1,
  "title": "Biology Cambridge 1",
  "creator": 2,
  "assigned_to_users": [
    { "id": 1, "username": "john_doe", ... },
    { "id": 3, "username": "jane_smith", ... }
  ]
}

Each user in assigned_to_users is a User object!
So we filter by checking: user.id === logged_in_user.id
```

---

## Summary Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ USER ACCESSES NAVBAR                                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
                ┌───────────────────────┐
                │ fetchAssignedCourses()│
                └───────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │ courseAPI.getAssignedCourses(userId)  │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │ Fetch 6 course types in parallel      │
        │ /biology-cambridge/                   │
        │ /biology-edexcel/                     │
        │ /chemistry-cambridge/                 │
        │ /chemistry-edexcel/                   │
        │ /combined-sciences/                   │
        │ /biology-as-cambridge/                │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │ For each course, check:               │
        │ assigned_to_users.includes(userId)?   │
        │ YES → Add course.id to result         │
        │ NO → Skip                             │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │ Return AssignedCourses object:        │
        │ {                                     │
        │   biology_cambridge: [1, 3, 5],      │
        │   biology_edexcel: [2],              │
        │   ...                                 │
        │ }                                     │
        └───────────────────────────────────────┘
                            ↓
                ┌───────────────────────┐
                │ setAssignedCourses()  │
                │ Update store          │
                └───────────────────────┘
                            ↓
                ┌───────────────────────┐
                │ Navbar Re-renders     │
                │ Only shows subjects   │
                │ with assigned courses │
                └───────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │ ✅ USER SEES NAVBAR WITH SUBJECTS    │
        │ ✅ NO 403 ERROR                      │
        │ ✅ ONLY ASSIGNED COURSES VISIBLE    │
        └───────────────────────────────────────┘
```

---

**Visual Guide Complete** ✅

This explains the 403 error, why it happened, and how the fix works!
