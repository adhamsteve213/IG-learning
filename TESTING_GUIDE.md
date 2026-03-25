# Quick Test Guide - Data Persistence

## Prerequisites

- Backend running: `cd Backend/app && python manage.py runserver`
- Frontend running: `cd frontend && npm run dev`
- Admin account created and approved
- Browser open to http://localhost:3000

---

## Test 1: Upload Homework (Admin)

### Steps:

1. **Navigate** to Dashboard → Biology Cambridge
2. **Click** "Upload Homework" button (red button in header)
3. **Fill form**:
   - Title: "Chapter 5 Practice Problems"
   - Description: "Complete all exercises"
   - File: Choose any PDF file
4. **Click** "Upload" button
5. **Expected**: Toast message "✅ Homework uploaded successfully!"

### Verify Success:

- Page refreshes automatically
- Homework appears in the list with:
  - Your title
  - Your description
  - Download button (links to your file)
  - Delete button (visible only to you as admin)

---

## Test 2: Download Homework (Student)

### Setup:

- Have one homework uploaded from Test 1

### Steps:

1. **Logout** as admin
2. **Login** as student account
3. **Navigate** to same subject: Dashboard → Biology Cambridge
4. **Scroll** to uploaded homework
5. **Click** "Download" button
6. **Expected**: File downloads from browser

### Verify Success:

- File downloads successfully
- Browser shows download notification
- Downloaded file is readable (if PDF)

---

## Test 3: Delete Homework (Admin)

### Setup:

- Be logged in as admin
- Have uploaded homework from Test 1

### Steps:

1. **Navigate** to Biology Cambridge subject
2. **Find** the homework you uploaded
3. **Click** trash icon (delete button on right)
4. **Click** "OK" in confirmation dialog
5. **Expected**: Toast message "Homework deleted"

### Verify Success:

- Page refreshes
- Homework disappears from list
- If student views same page, homework is gone for them too

---

## Test 4: Quiz Upload Flow

### Steps:

1. **Navigate** to Biology Cambridge → Quizzes
2. **Click** "Upload Quiz" button
3. **Fill form**:
   - Title: "Biology Quiz 1"
   - Description: "Test your knowledge"
   - File: Any PDF
4. **Click** "Upload"
5. **Expected**: Toast "✅ Quiz uploaded successfully!"

### Verify Success:

- Quiz appears in list with your details
- Download link works
- Delete button visible (admin only)

---

## Test 5: Live Session Creation

### Steps:

1. **Navigate** to Biology Cambridge → Live Sessions
2. **Click** "Schedule Session" button
3. **Fill form**:
   - Title: "Biology Class - Chapter 5"
   - Description: "Live discussion on photosynthesis"
   - Meeting Link: `https://meet.google.com/abcdefg` (paste any valid URL)
   - Scheduled Time: Pick tomorrow's date and time
4. **Click** "Schedule" button
5. **Expected**: Toast "✅ Live session scheduled!"

### Verify Success:

- Session appears in list
- Title and description show
- "Join Class" button visible
- Clicking "Join Class" opens your meeting link in new tab

---

## Test 6: Recording Upload

### Steps:

1. **Navigate** to Biology Cambridge → Recordings
2. **Click** "Upload Recording" button
3. **Fill form**:
   - Title: "Photosynthesis Explanation"
   - Description: "Complete walkthrough of the process"
   - Video Link: `https://www.youtube.com/watch?v=dQw4w9WgXcQ` (or any YouTube link)
4. **Click** "Upload" button
5. **Expected**: Toast "✅ Recording uploaded successfully!"

### Verify Success:

- Recording appears in list
- Title and description display
- "Watch Video" button appears
- Clicking "Watch Video" opens the link in new tab

---

## Test 7: Subject Filtering

### Steps for Chemistry:

1. **Navigate** to Chemistry Cambridge (different subject)
2. **Go to** Homeworks
3. **Expected**: Only homeworks uploaded for Chemistry Cambridge appear
4. **Not visible**: Biology homeworks from Test 1

### Verify Success:

- Each subject has separate content
- Admin uploads are isolated by subject
- Students see correct subject content

---

## Test 8: Multi-Admin Upload

### Setup:

- Create second admin account
- Approve it in Django admin panel

### Steps:

1. **Admin 1 uploads** homework in Biology Cambridge
2. **Logout** and **Admin 2 login**
3. **Navigate** to Biology Cambridge → Homeworks
4. **Expected**: See Admin 1's homework in the list
5. **Admin 2 uploads** their own homework
6. **Both homeworks** appear in list

### Verify Success:

- Multiple admins can upload to same subject
- All content visible to everyone
- Each upload shows correct creator (in future phases)

---

## Test 9: Data Persistence (Page Refresh)

### Steps:

1. **Upload** homework with title "Test Persistence"
2. **Note** the content appears in list
3. **Press** F5 to refresh page
4. **Expected**: Homework still visible after refresh

### Verify Success:

- Data persists in database
- Not just frontend state
- True persistent storage working

---

## Test 10: Admin-Only Features

### Steps:

1. **Login as student**
2. **Go to** any subject → Homeworks
3. **Look for** upload button
4. **Expected**: Upload button NOT visible
5. **Look for** delete buttons
6. **Expected**: Delete buttons NOT visible
7. **Login as admin**
8. **Go to** same subject
9. **Expected**: Upload and delete buttons visible

### Verify Success:

- Student features are hidden
- Admin features are visible
- Permissions properly enforced

---

## API Testing (Optional - Advanced)

### Get all homeworks:

```bash
curl http://localhost:8000/api/homeworks/ \
  -H "Authorization: Token YOUR_TOKEN"
```

### Get homeworks for specific subject:

```bash
curl "http://localhost:8000/api/homeworks/?subject=Biology%20Cambridge" \
  -H "Authorization: Token YOUR_TOKEN"
```

### Create homework (if using curl):

```bash
curl -X POST http://localhost:8000/api/homeworks/ \
  -H "Authorization: Token YOUR_TOKEN" \
  -F "title=Test Homework" \
  -F "description=Test Description" \
  -F "subject=Biology Cambridge" \
  -F "file=@/path/to/file.pdf"
```

---

## Troubleshooting

### Issue: Upload fails silently

**Solution**:

- Check browser console for errors (F12 → Console)
- Verify you're logged in as admin (check is_staff in localStorage)
- Ensure Cloudinary credentials are set in Django settings

### Issue: Download link doesn't work

**Solution**:

- Check if file URL is valid (should start with cloudinary URL)
- Verify file was uploaded successfully to Cloudinary
- Check network tab to see what URL is being used

### Issue: Session/Recording not showing after upload

**Solution**:

- Check browser console for API errors
- Verify subject name matches (use exact name from dropdown)
- Try page refresh (F5)
- Check backend logs for errors

### Issue: Delete button doesn't appear

**Solution**:

- Verify you're logged in as admin
- Check that user.is_staff = True in browser console
- Logout and login again

### Issue: Backend server won't start

**Solution**:

```bash
cd Backend/app
python manage.py makemigrations app2  # Create any missing migrations
python manage.py migrate app2         # Apply migrations
python manage.py runserver
```

---

## Expected Results Summary

✅ **Test 1 (Upload)**: Homework appears in list with download button
✅ **Test 2 (Download)**: File downloads successfully  
✅ **Test 3 (Delete)**: Homework removed from all views
✅ **Test 4 (Quiz)**: Quiz upload/delete works
✅ **Test 5 (Session)**: Can schedule and join sessions
✅ **Test 6 (Recording)**: Can upload and watch videos
✅ **Test 7 (Filter)**: Each subject has separate content
✅ **Test 8 (Multi-Admin)**: Multiple admins can upload together
✅ **Test 9 (Persist)**: Data survives page refresh
✅ **Test 10 (Permissions)**: Student can't upload, admin can

---

## Success Criteria

When all tests pass, you have:
✅ Full-stack working platform
✅ Admin content upload system
✅ Student download/view system
✅ Multi-subject content management
✅ Persistent database storage
✅ Real-time synchronization

🎉 **Platform is production-ready!**
