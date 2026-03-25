# Quick Test Guide - Course Filtering ✅

## Setup for Testing

### Admin User for Testing

```
Username: testadmin
Password: AdminPass123!
Role: Admin (is_staff=true)
```

### Student Users for Testing

**Student 1 (With Assignments):**

```
Username: john_doe
Password: TestPass123!
Assigned Courses:
- Biology Cambridge: IDs [1, 2, 3]
- Chemistry Cambridge: IDs [5, 6]
```

**Student 2 (With Different Assignments):**

```
Username: jane_smith
Password: TestPass123!
Assigned Courses:
- Biology Edexcel: IDs [7, 8]
- Combined Sciences: IDs [10, 11]
```

**Student 3 (No Assignments):**

```
Username: new_student
Password: TestPass123!
Assigned Courses: None
```

---

## Test Execution Steps

### Test 1: Admin Dashboard View

**Steps:**

1. Login as testadmin
2. Go to http://localhost:3000/dashboard
3. Check navbar "Subjects" dropdown
4. Count courses on dashboard

**Expected Results:**

- ✅ Navbar shows all 6 subjects: Biology Cambridge, Biology Edexcel, Chemistry Cambridge, Chemistry Edexcel, Combined Sciences, Biology AS Cambridge
- ✅ All subjects are clickable
- ✅ Dashboard displays ALL courses (should be ~20+ courses)
- ✅ Each subject dropdown shows: Homeworks, Quizzes, Recordings, Live Sessions
- ✅ Total Subjects badge shows: 6

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 2: Student with Multiple Subject Assignments

**Steps:**

1. Login as john_doe
2. Go to http://localhost:3000/dashboard
3. Check navbar "Subjects" dropdown
4. Count visible subjects and courses

**Expected Results:**

- ✅ Navbar shows ONLY: Biology Cambridge, Chemistry Cambridge (2 subjects)
- ✅ Other subjects are completely hidden: Biology Edexcel, Chemistry Edexcel, Combined Sciences, Biology AS Cambridge
- ✅ Dashboard shows 5 courses (3 Biology Cambridge + 2 Chemistry Cambridge)
- ✅ Only these courses visible, others hidden
- ✅ Total Subjects shows: 2

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 3: Student Accessing Assigned Subject

**Steps:**

1. Login as john_doe
2. Hover over "Subjects" in navbar
3. Click "Biology Cambridge"
4. Click "Homeworks" from dropdown
5. Verify page loads

**Expected Results:**

- ✅ Subject dropdown shows
- ✅ "Biology Cambridge" is visible and clickable
- ✅ Clicking opens to /subjects/biology-cambridge/homeworks
- ✅ Homeworks page loads successfully
- ✅ User sees content without errors

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 4: Student Accessing Unassigned Subject (via Navbar)

**Steps:**

1. Login as john_doe
2. Look at "Subjects" dropdown
3. Try to find "Chemistry Edexcel"

**Expected Results:**

- ✅ "Chemistry Edexcel" is NOT visible in dropdown
- ✅ Dropdown only shows 2 subjects (not 6)
- ✅ User cannot click it (it doesn't exist in menu)

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 5: Student Accessing Unassigned Subject (via Direct URL)

**Steps:**

1. Login as john_doe
2. Manually navigate to: http://localhost:3000/subjects/chemistry-edexcel/homeworks
3. Observe behavior

**Expected Results:**

- ✅ Page redirects to http://localhost:3000/dashboard
- ✅ Error toast appears: "You do not have access to this subject"
- ✅ Dashboard displays
- ✅ User cannot view Chemistry Edexcel content

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 6: Student with No Assignments

**Steps:**

1. Login as new_student
2. Go to http://localhost:3000/dashboard
3. Check navbar and dashboard

**Expected Results:**

- ✅ Navbar "Subjects" dropdown is empty (no subjects shown)
- ✅ Dashboard is empty (no courses displayed)
- ✅ Total Subjects shows: 0
- ✅ No clickable course links in navbar

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 7: Student2 with Different Assignments

**Steps:**

1. Login as jane_smith
2. Go to http://localhost:3000/dashboard
3. Check visible subjects and courses

**Expected Results:**

- ✅ Navbar shows ONLY: Biology Edexcel, Combined Sciences (2 different subjects than Student 1)
- ✅ Dashboard shows 4 courses (2 + 2)
- ✅ Biology Cambridge and Chemistry Cambridge courses are NOT visible
- ✅ Total Subjects shows: 2

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 8: Course Count Accuracy

**Steps:**

1. Login as john_doe (assigned 5 courses: 3+2)
2. Go to dashboard
3. Count visible courses visually
4. Count displayed in UI

**Expected Results:**

- ✅ Visually count: 5 courses
- ✅ UI badge/count: 5 courses
- ✅ Total Subjects: 2
- ✅ No duplicates or hidden courses

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 9: Navbar Sublinks Work

**Steps:**

1. Login as john_doe
2. Expand Biology Cambridge in navbar
3. Click "Homeworks" sublink
4. Click back, try "Quizzes" sublink
5. Repeat for "Recordings" and "Live Sessions"

**Expected Results:**

- ✅ All 4 sublinks are present
- ✅ Each sublink navigates to correct page
- ✅ URLs are correct:
  - /subjects/biology-cambridge/homeworks
  - /subjects/biology-cambridge/quizzes
  - /subjects/biology-cambridge/recordings
  - /subjects/biology-cambridge/live-sessions
- ✅ No 404 errors

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

### Test 10: Admin Can Access Everything

**Steps:**

1. Login as testadmin
2. Try accessing any subject URL directly
3. Try non-existent course

**Expected Results:**

- ✅ Admin can access any subject without redirect
- ✅ No access control errors
- ✅ All 6 subjects clickable in navbar
- ✅ Non-existent courses handled gracefully

**Actual Result:**

```
[PASS/FAIL] ___________
```

---

## Browser Console Checks

### Check 1: Store State

**Steps:**

1. Open DevTools (F12)
2. Go to Console tab
3. Type: `JSON.stringify(Zustand_store_state)`

**Expected:**

```
{
  "assignedCourses": {
    "biology_cambridge": [1, 2, 3],
    "chemistry_cambridge": [5, 6],
    ...
  },
  "user": { ... }
}
```

### Check 2: API Response

**Steps:**

1. Open Network tab
2. Refresh dashboard
3. Find `/api/profiles/` request
4. Check Response tab

**Expected:**

```json
{
  "assigned_to_users": {
    "biology_cambridge": [1, 2, 3],
    "chemistry_cambridge": [5, 6],
    ...
  }
}
```

---

## Summary Checklist

| Test # | Description                 | Pass | Fail | Notes |
| ------ | --------------------------- | ---- | ---- | ----- |
| 1      | Admin sees all courses      | ☐    | ☐    |       |
| 2      | Student sees only assigned  | ☐    | ☐    |       |
| 3      | Assigned subject accessible | ☐    | ☐    |       |
| 4      | Unassigned not in navbar    | ☐    | ☐    |       |
| 5      | Unassigned URL blocked      | ☐    | ☐    |       |
| 6      | Unassigned student empty    | ☐    | ☐    |       |
| 7      | Different student counts    | ☐    | ☐    |       |
| 8      | Correct course count        | ☐    | ☐    |       |
| 9      | Sublinks functional         | ☐    | ☐    |       |
| 10     | Admin no restrictions       | ☐    | ☐    |       |

**Overall Result:** ☐ PASS / ☐ FAIL

---

## Common Issues & Solutions

### Issue: Navbar shows all 6 subjects

**Cause:** assignedCourses not being fetched
**Fix:** Check console for errors, verify userAPI.getProfile() works
**Verify:** Check Network tab for `/api/profiles/` call

### Issue: Dashboard shows all courses

**Cause:** Filtering logic not working
**Fix:** Verify assignedCourses is populated in store
**Verify:** Open DevTools, check Zustand state

### Issue: Can access unassigned course via URL

**Cause:** Access check not implemented
**Fix:** Verify checkAccess() function runs
**Verify:** Check console for "You do not have access" message

### Issue: Courses not loading after login

**Cause:** CORS or API error
**Fix:** Check backend is running
**Verify:** Check Network tab for errors

### Issue: Subjects dropdown empty even for admin

**Cause:** allSubjects array not populated
**Fix:** Verify Navbar component mounted correctly
**Verify:** Check console for React errors

---

## Performance Baseline

Expected load times:

- Dashboard initial load: < 2 seconds
- Navbar subject load: < 500ms (cached)
- Subject page load: < 1 second
- Redirect on unauthorized: Instant

---

## Rollback Instructions

If issues occur:

```bash
# Restore files to previous version
git checkout frontend/lib/store.ts
git checkout frontend/components/Navbar.tsx
git checkout frontend/app/dashboard/page.tsx
git checkout frontend/app/subjects/[slug]/homeworks/page.tsx

# Restart frontend
npm run dev
```

---

## Sign-Off

**Tester Name:** ********\_\_\_********
**Date:** ********\_\_\_********
**Overall Result:** ☐ PASS / ☐ FAIL
**Issues Found:**

```
____________________________________
____________________________________
____________________________________
```

**Approved By:** ********\_\_\_********
