# Course Filtering Implementation - Complete Guide ✅

## What Was Implemented

### 🎯 Core Feature

Only show courses that are **assigned to the specific student** across the entire UI:

- ✅ Navbar course links only show assigned subjects
- ✅ Dashboard only displays assigned courses
- ✅ Subject pages require access permission (checks if assigned)
- ✅ Admin users see all courses (no filtering)

---

## How It Works

### 1. Store Enhancement (`frontend/lib/store.ts`)

Added new interfaces and state management:

```typescript
export interface AssignedCourses {
  biology_cambridge: number[];
  biology_edexcel: number[];
  chemistry_cambridge: number[];
  chemistry_edexcel: number[];
  combined_sciences: number[];
  biology_as_cambridge: number[];
}
```

**New Store Features:**

- `assignedCourses` - Stores user's assigned course IDs
- `setAssignedCourses()` - Updates assigned courses
- Automatically cleared on logout

### 2. Navbar Filtering (`frontend/components/Navbar.tsx`)

**What Changed:**

1. Added `useEffect` to fetch user's assigned courses on mount
2. Created mapping between UI subjects and API keys
3. Filters subjects based on user role:
   - **Admins**: See all 6 subjects
   - **Students**: See only subjects with assigned courses

**Implementation:**

```typescript
// Only students without assignments see empty navbar
const subjects = user?.is_staff
  ? allSubjects
  : allSubjects.filter((subject) => {
      if (!assignedCourses) return false;
      const assignedIds = assignedCourses[subject.apiKey] || [];
      return assignedIds.length > 0; // Hide if no courses assigned
    });
```

**Result:**

- User sees only clickable subjects they're enrolled in
- Unassigned subjects completely hidden from dropdown
- All sublinks (Homeworks, Quizzes, Recordings) work for assigned subjects

### 3. Dashboard Filtering (`frontend/app/dashboard/page.tsx`)

**What Changed:**

1. Fetches assigned courses on component mount
2. Filters course list before display:
   - Admins see all courses
   - Students see only their assigned course IDs

**Implementation:**

```typescript
// Filter based on assignment
if (!user.is_staff && assignedCourses) {
  const assignedCourseIds = new Set<number>();
  Object.values(assignedCourses).forEach((ids) => {
    ids.forEach((id) => assignedCourseIds.add(id));
  });

  const filteredCourses = allCourses.filter((course) =>
    assignedCourseIds.has(course.id)
  );
  setCourses(filteredCourses);
} else {
  setCourses(allCourses); // Admins see all
}
```

**Result:**

- Dashboard shows only the student's courses
- Course count reflects only assigned courses (not total subjects)
- All UI elements (cards, buttons, links) work only for assigned courses

### 4. Subject Page Access Control (`frontend/app/subjects/[slug]/homeworks/page.tsx`)

**What Changed:**

1. Added access check before loading content
2. Verifies user is assigned to that subject
3. Redirects unauthorized users back to dashboard

**Implementation:**

```typescript
const checkAccess = async () => {
  // Admins allowed everywhere
  if (user?.is_staff) {
    setHasAccess(true);
    return;
  }

  // Students must have assigned courses in this subject
  const apiKey = slugToApiKey[subjectSlug];
  const hasAssignedCourses = (courses[apiKey] || []).length > 0;

  if (!hasAssignedCourses) {
    toast.error("You do not have access to this subject");
    router.push("/dashboard");
    return;
  }

  setHasAccess(true);
};
```

**Result:**

- Students can only access subjects they're assigned to
- Attempting to access unassigned subject redirects with error
- Admins can access any subject
- Links in navbar naturally prevent unauthorized access

---

## User Experience Flow

### Student View (Limited to Assigned Courses)

**Scenario:** Student assigned to Biology Cambridge + Chemistry Cambridge (3 courses each)

```
NAVBAR SHOWS:
┌─ Subjects
│  ├─ Biology Cambridge        ← Only this subject visible
│  │  ├─ Homeworks
│  │  ├─ Quizzes
│  │  ├─ Recordings
│  │  └─ Live Sessions
│  └─ Chemistry Cambridge      ← Only this subject visible
│     ├─ Homeworks
│     ├─ Quizzes
│     ├─ Recordings
│     └─ Live Sessions
│
│  (Other subjects hidden: Biology Edexcel, Chemistry Edexcel, etc.)

DASHBOARD SHOWS:
- Biology Cambridge Course 1
- Biology Cambridge Course 2
- Biology Cambridge Course 3
- Chemistry Cambridge Course 1
- Chemistry Cambridge Course 2
- Chemistry Cambridge Course 3
(6 courses total, not 18)

TOTAL SUBJECTS: 2 (not 6)
```

### Admin View (All Courses)

**Scenario:** Admin can see everything

```
NAVBAR SHOWS:
All 6 subjects + all sublinks
- Biology Cambridge
- Biology Edexcel
- Chemistry Cambridge
- Chemistry Edexcel
- Combined Sciences
- Biology AS Cambridge

DASHBOARD SHOWS:
All available courses in system

TOTAL SUBJECTS: 6
```

---

## Data Flow

### 1. User Logs In

```
Login
  ↓
Auth token stored
  ↓
User state set in store
  ↓
Dashboard/Navbar mounted
```

### 2. Navbar Initialization

```
Navbar mounts
  ↓
Check if assignedCourses in store
  ↓
If not, fetch from API: /api/profiles/
  ↓
Extract assigned_to_users field
  ↓
Build AssignedCourses object with course IDs
  ↓
setAssignedCourses() updates store
  ↓
Component re-renders with filtered subjects
```

### 3. Dashboard Loading

```
Dashboard mounts
  ↓
fetchAssignedCourses() from API
  ↓
Load all course types in parallel
  ↓
Filter by role:
  - Admin: show all
  - Student: filter to assigned IDs
  ↓
Display filtered courses
```

### 4. Subject Page Access

```
User clicks on course in navbar
  ↓
Navigate to /subjects/{slug}/homeworks
  ↓
checkAccess() runs
  ↓
Verify user has assigned courses in this subject
  ↓
If no: redirect to dashboard with error toast
  ↓
If yes: load and display content
```

---

## API Changes Required

**Note:** Backend already filters courses correctly!

The backend `get_queryset()` method in viewsets:

```python
def get_queryset(self):
    if self.request.user.is_staff:
        return Course.objects.all()  # Admins see all
    return Course.objects.filter(assigned_to_users=self.request.user)  # Students see assigned
```

This means:

- ✅ `/api/biology-cambridge/` returns filtered courses
- ✅ `/api/profiles/` returns user's assigned course IDs
- ✅ No backend changes needed

---

## Files Modified

### 1. `frontend/lib/store.ts`

- Added `AssignedCourses` interface
- Added `assignedCourses` state
- Added `setAssignedCourses()` action
- Updated `logout()` to clear assigned courses

### 2. `frontend/components/Navbar.tsx`

- Added `useEffect` to fetch assigned courses
- Added `fetchAssignedCourses()` function
- Added subject-to-apiKey mapping
- Added filtering logic for subjects
- Students see only assigned subjects

### 3. `frontend/app/dashboard/page.tsx`

- Updated to fetch assigned courses
- Added filtering logic in `loadData()`
- Students see only assigned course IDs
- Admins see all courses

### 4. `frontend/app/subjects/[slug]/homeworks/page.tsx`

- Added `AssignedCourses` import
- Added `checkAccess()` function
- Added access control before loading
- Redirects unauthorized students

---

## Testing the Implementation

### Test Case 1: Student with Assigned Courses

**Setup:**

1. Create student user
2. Assign 2 subjects with 3 courses each
3. Login as student

**Expected Results:**

- ✅ Navbar shows only 2 subjects
- ✅ Each subject shows 4 sublinks (Homeworks, Quizzes, Recordings, Sessions)
- ✅ Dashboard shows 6 courses (3+3)
- ✅ Total Subjects = 2
- ✅ Clicking unassigned subject link fails gracefully
- ✅ All navbar links clickable and functional

### Test Case 2: Student with No Assigned Courses

**Setup:**

1. Create new student user
2. Don't assign any courses
3. Login as student

**Expected Results:**

- ✅ Navbar "Subjects" dropdown empty (no subjects shown)
- ✅ Dashboard empty (no courses shown)
- ✅ "Total Subjects" shows 0
- ✅ Cannot access any subject pages

### Test Case 3: Admin User

**Setup:**

1. Login as admin user
2. Go to dashboard
3. Check navbar

**Expected Results:**

- ✅ Navbar shows all 6 subjects
- ✅ All subjects are clickable
- ✅ Dashboard shows ALL courses in system
- ✅ Admin can access any course regardless

### Test Case 4: Unauthorized Subject Access

**Setup:**

1. Student assigned only to Biology Cambridge
2. Try to access Chemistry Cambridge via direct URL

**Expected Results:**

- ✅ Redirect to dashboard
- ✅ Error toast: "You do not have access to this subject"
- ✅ User cannot view Chemistry courses

---

## Browser Test Steps

### 1. Login as Student

```
1. Go to http://localhost:3000/login
2. Login with student credentials
3. You're redirected to dashboard
```

### 2. Check Navbar Subjects

```
1. Look at navbar "Subjects" dropdown
2. Should only see assigned subjects (not all 6)
3. Count: should equal number of assigned subject types
```

### 3. Check Dashboard

```
1. On dashboard, count courses displayed
2. Should equal sum of all assigned course IDs
3. Should NOT show unassigned courses
```

### 4. Test Subject Access

```
1. Click on assigned subject (e.g., "Biology Cambridge")
2. Click "Homeworks" sublink
3. Page loads successfully

4. Try accessing unassigned subject:
   - Manually edit URL to /subjects/chemistry-cambridge/homeworks
   - Should redirect to dashboard with error
```

### 5. Admin Testing

```
1. Login as admin
2. Check navbar - should see all 6 subjects
3. Check dashboard - should see all courses
4. Should be able to access any subject
```

---

## Performance Considerations

### Optimizations Implemented

- ✅ Assigned courses fetched once and stored in Zustand
- ✅ No repeated API calls for same data
- ✅ Parallel course loading (Promise.all)
- ✅ Filtering done client-side (O(n) set lookup)

### API Calls Per Session

1. Login API call (auth)
2. Dashboard loads: 1 profile call + 6 course API calls = 7 calls
3. Navbar access: 0 additional calls (uses cached data)
4. Subject page: 0 additional calls (uses cached data)

**Total per session:** ~8 API calls (minimal)

---

## Security

### Backend Enforcement

The backend has built-in security:

```python
# Backend filters at the ViewSet level
def get_queryset(self):
    if self.request.user.is_staff:
        return Course.objects.all()
    return Course.objects.filter(assigned_to_users=self.request.user)
```

This means even if frontend filtering is bypassed:

- ✅ Direct API calls return only assigned courses
- ✅ Unauthorized courses cannot be accessed via API
- ✅ Admin privilege required for full access

### Frontend Protection

- ✅ Access check before rendering
- ✅ Redirect on unauthorized access
- ✅ Error toast feedback
- ✅ Navbar naturally prevents accessing unassigned

---

## Future Enhancements

### Potential Improvements

1. **Skeleton Loading** - Show placeholders while fetching
2. **Caching** - Cache assigned courses for 5 minutes
3. **Search Within Assigned** - Only search assigned courses
4. **Course Count Badge** - Show count in navbar
5. **"No Courses" Page** - Friendly message for students with no assignments

### Possible Issues & Solutions

| Issue                       | Solution                              |
| --------------------------- | ------------------------------------- |
| Slow navbar load            | Add loading state while fetching      |
| User assigned new course    | Refresh/refetch on dashboard return   |
| Admin can't see all courses | Check is_staff flag (should be false) |
| Students see all courses    | Check if store update is working      |

---

## Summary

✅ **Implementation Complete**

**What Users See:**

- **Students:** Only their assigned courses in navbar and dashboard
- **Admins:** All available courses everywhere
- **Both:** Proper error handling and access control

**Technical Implementation:**

- 4 files modified
- Store-based state management
- Client-side filtering + backend enforcement
- Access control checks on subject pages
- Smooth UX with error handling

**Result:** Courses are now properly scoped to assigned users while admins retain full access.
