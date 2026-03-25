# Quick Test - 403 Error Fix Verification

## Before You Start

Make sure both servers are running:

```bash
# Terminal 1 - Backend
cd Backend/app
python manage.py runserver

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## Test Cases

### Test 1: Navbar Loads Without 403 Error ✅

**Steps**:

1. Open http://localhost:3000
2. Login as a student user
3. Open browser DevTools (F12)
4. Check Console tab

**Expected**:

- ✅ No red 403 errors
- ✅ No "Failed to fetch assigned courses" message
- ✅ Navbar displays subjects dropdown
- ✅ Only shows assigned subjects

**If Error**:

- Check backend is running on http://localhost:8000
- Check auth token is stored in localStorage
- Check user.id is set in auth store

---

### Test 2: Dashboard Loads Courses ✅

**Steps**:

1. After login, go to Dashboard (/dashboard)
2. Wait for courses to load
3. Check browser console

**Expected**:

- ✅ Dashboard loads without 403 errors
- ✅ Courses display
- ✅ Only assigned courses shown (for students)
- ✅ All courses shown (for admins)

**If Error**:

- Check if courses are assigned in admin panel
- Refresh page (Ctrl+R)
- Check backend logs for errors

---

### Test 3: Navbar Subjects Dropdown ✅

**Steps**:

1. In Dashboard, hover over "Subjects" in navbar
2. Check dropdown menu appears

**Expected**:

- ✅ Dropdown shows only assigned subjects
- ✅ Each subject has submenu (Homeworks, Quizzes, etc.)
- ✅ Clicking a subject link works
- ✅ No console errors

**If Error**:

- Check Navbar component loaded
- Check CSS for dropdown styling
- Verify assignedCourses is populated in store

---

### Test 4: Student vs Admin View ✅

**Steps**:

**As Student**:

1. Login as regular student
2. Go to Dashboard
3. Check Navbar subjects
4. Count courses shown

**As Admin**:

1. Login as admin
2. Go to Admin Dashboard
3. Check Navbar subjects
4. Count courses shown

**Expected**:

- ✅ Student sees fewer subjects (only assigned)
- ✅ Admin sees all available subjects
- ✅ No 403 errors for either role

---

### Test 5: API Calls in Network Tab ✅

**Steps**:

1. Open DevTools → Network tab
2. Login and navigate to Dashboard
3. Look for API calls

**Expected Calls**:

- ✅ `/api/profiles/` - 200 OK (current user profile)
- ✅ `/api/biology-cambridge/` - 200 OK
- ✅ `/api/biology-edexcel/` - 200 OK
- ✅ `/api/chemistry-cambridge/` - 200 OK
- ✅ `/api/chemistry-edexcel/` - 200 OK
- ✅ `/api/combined-sciences/` - 200 OK
- ✅ `/api/biology-as-cambridge/` - 200 OK

**Should NOT See**:

- ❌ Any 403 Forbidden responses
- ❌ Any 404 Not Found responses

---

## Browser Console Commands

### Check Store State

```javascript
// Open browser console (F12)
// Check assigned courses:
console.log(useAuthStore.getState().assignedCourses);

// Check user:
console.log(useAuthStore.getState().user);

// Check token:
console.log(localStorage.getItem("auth_token"));
```

### Manual API Test

```javascript
// Test the API directly in console:
const token = localStorage.getItem("auth_token");
fetch("http://localhost:8000/api/biology-cambridge/", {
  headers: { Authorization: `Token ${token}` },
})
  .then((r) => r.json())
  .then((data) => console.log(data))
  .catch((e) => console.error(e));
```

---

## Common Issues & Solutions

### Issue 1: 403 Error Still Appears

**Check**:

- [ ] Backend is running (`python manage.py runserver`)
- [ ] Frontend is running (`npm run dev`)
- [ ] Auth token exists: `localStorage.getItem('auth_token')`
- [ ] User is logged in: Check Dashboard redirects to login if not
- [ ] API base URL correct: Should be `http://localhost:8000/api`

**Fix**:

```bash
# Clear and restart
rm -rf frontend/.next
npm run dev
```

---

### Issue 2: Courses Not Showing

**Check**:

- [ ] User has courses assigned in admin panel
- [ ] Run: `console.log(useAuthStore.getState().assignedCourses)`
- [ ] Should show IDs: `{ biology_cambridge: [1, 2], ... }`

**Fix**:

1. Login as admin
2. Go to Admin Dashboard → Users
3. Find your test user
4. Click "Assign Subjects"
5. Assign some courses
6. Logout and login as student
7. Refresh Dashboard

---

### Issue 3: Navbar Dropdown Not Showing

**Check**:

- [ ] No TypeScript errors in console
- [ ] Check CSS is loaded properly
- [ ] Try refreshing page (Ctrl+R)
- [ ] Check browser zoom is 100%

**Debug**:

```javascript
// Check navbar state
const navbar = document.querySelector("nav");
console.log(navbar); // Should show nav element

// Check subjects dropdown
const subjects = document.querySelector('[data-test="subjects-dropdown"]');
console.log(subjects);
```

---

### Issue 4: Wrong Courses Displayed

**Check**:

1. Admin panel shows correct assignments
2. Courses have correct `assigned_to_users` field
3. Console shows correct course IDs
4. Backend filtering is working

**Debug**:

```javascript
// Check what's in store
const courses = useAuthStore.getState().assignedCourses;
console.log("Assigned Courses:", courses);

// Check total courses fetched
fetch("http://localhost:8000/api/biology-cambridge/", {
  headers: { Authorization: `Token ${localStorage.getItem("auth_token")}` },
})
  .then((r) => r.json())
  .then((data) => {
    console.log("All Biology Cambridge courses:", data);
    console.log("Count:", data.length);
    // Check if assigned_to_users is populated
    data.forEach((course) => {
      console.log(
        `${course.title}: ${course.assigned_to_users.length} users assigned`
      );
    });
  });
```

---

## Success Checklist

- [ ] No 403 errors in console
- [ ] Dashboard loads courses
- [ ] Navbar shows subjects
- [ ] Student sees ≤ admin's courses
- [ ] Admin sees all courses
- [ ] Subjects dropdown works
- [ ] Can click subject links
- [ ] Pages load within 2 seconds

---

## Getting Help

If you still see the 403 error:

1. **Check Browser Console** (F12 → Console):

   - Copy the full error message
   - Note the exact URL that failed

2. **Check Backend Logs**:

   - Look for any error messages
   - Note the timestamp

3. **Check Network Tab** (F12 → Network):

   - Find the failed request
   - Check Response headers
   - Check Request headers (Authorization present?)

4. **Verify Setup**:

   ```bash
   # Backend check
   cd Backend/app
   python manage.py shell
   >>> from django.contrib.auth.models import User
   >>> User.objects.count()  # Should show users
   >>> exit()

   # Frontend check
   cd frontend
   cat .env.local  # Check API_BASE_URL
   npm list axios  # Should be installed
   ```

---

## Success Message

Once working, you should see:

**In Console**:

```
✓ Assigned courses fetched
✓ Navbar loaded
✓ Dashboard loaded
✓ Courses filtered
```

**In Browser**:

- Clean, working UI
- No red error messages
- Dashboard displays courses
- Navbar shows subjects

---

**Test Date**: 2024-12-19  
**Status**: Ready for Testing ✅
