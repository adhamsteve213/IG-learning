# 🔗 Backend-Frontend Integration Guide

## Overview

This guide ensures seamless integration between your Django backend and Next.js frontend.

---

## ✅ Pre-Integration Checklist

### Backend Setup

- [ ] Django server running on `http://localhost:8000`
- [ ] Database migrations completed (`python manage.py migrate`)
- [ ] CORS enabled in `settings.py`
- [ ] Email configuration working
- [ ] Cloudinary credentials configured
- [ ] Admin account created (`python manage.py createsuperuser`)

### Frontend Setup

- [ ] Node packages installed (`npm install`)
- [ ] `.env.local` configured with API URL
- [ ] Development server can start (`npm run dev`)

---

## 🔄 Integration Steps

### Step 1: Verify CORS Configuration

In `Backend/app/app/settings.py`, ensure CORS is configured:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://yourdomain.com",  # For production
]

CORS_ALLOW_CREDENTIALS = True
```

### Step 2: Test API Connection

Frontend already has API client configured in `lib/api.ts`. It will:

1. Automatically inject auth token in headers
2. Handle errors with user-friendly messages
3. Base URL: `http://localhost:8000/api`

### Step 3: Verify All Endpoints

Check that these endpoints exist in your Django backend:

#### Authentication

```
POST /api/auth/register/
POST /api/auth/login/
POST /api/auth/logout/
POST /api/auth/change_password/
POST /api/password-reset/forgot_password/
POST /api/password-reset/verify_otp/
POST /api/password-reset/reset_password/
```

#### User Management

```
GET /api/user-profiles/
GET /api/user-profiles/pending/
POST /api/user-profiles/{id}/approve/
POST /api/user-profiles/{id}/reject/
PATCH /api/user-profiles/{id}/
```

#### Courses (All six)

```
GET /api/biology-cambridge/
POST /api/biology-cambridge/
PATCH /api/biology-cambridge/{id}/
DELETE /api/biology-cambridge/{id}/
POST /api/biology-cambridge/{id}/assign_to_user/
POST /api/biology-cambridge/{id}/remove_from_user/

# Repeat for:
# - /api/biology-edexcel/
# - /api/chemistry-cambridge/
# - /api/chemistry-edexcel/
# - /api/combined-sciences/
# - /api/biology-as-cambridge/
```

#### Submissions

```
GET /api/homework-submissions/
POST /api/homework-submissions/
GET /api/quiz-submissions/
POST /api/quiz-submissions/
```

#### Content

```
GET /api/announcements/
POST /api/announcements/
PATCH /api/announcements/{id}/
DELETE /api/announcements/{id}/

GET /api/live-sessions/
POST /api/live-sessions/
PATCH /api/live-sessions/{id}/
DELETE /api/live-sessions/{id}/
```

---

## 🚀 Running Both Servers

### Terminal 1: Start Django Backend

```bash
cd Backend/app
python manage.py runserver
# Output: Starting development server at http://127.0.0.1:8000/
```

### Terminal 2: Start Next.js Frontend

```bash
cd frontend
npm run dev
# Output: ▲ Next.js 16.0.10
# Ready in 1.2s, listened on 0.0.0.0:3000
```

### Access Application

Open browser: `http://localhost:3000`

---

## 📝 Test Workflows

### Workflow 1: Registration & Login

1. **Register**

   - Go to `http://localhost:3000/register`
   - Fill form with test data
   - Click "Create Account"
   - Should see: "Registration successful! Pending admin approval"

2. **Check Admin Dashboard**

   - Go to `http://localhost:8000/admin`
   - Navigate to "User profiles"
   - Find new user with "pending" status

3. **Approve User**

   - Click on user profile
   - Change approval_status to "approved"
   - Save
   - User receives approval email

4. **Login**
   - Go to `http://localhost:3000/login`
   - Enter credentials
   - Should redirect to `/dashboard`

### Workflow 2: Admin Features

1. **Create Announcement**

   - Login as admin
   - Go to `http://localhost:3000/announcements`
   - Click "Create Announcement"
   - Fill form and submit
   - Should appear in announcements list

2. **View Submissions**

   - Go to `http://localhost:3000/admin`
   - Click "Submissions" tab
   - Should show submissions if any exist

3. **Upload Content**
   - Go to `http://localhost:3000/admin/content`
   - Select Homeworks tab
   - Fill form and upload file
   - File should be stored in Cloudinary

---

## 🔐 Authentication Flow

### Frontend Side

1. **Register**

   ```javascript
   const response = await authAPI.register({
     username: "john",
     email: "john@example.com",
     first_name: "John",
     last_name: "Doe",
     password: "SecurePass123",
   });
   ```

2. **Login**

   ```javascript
   const response = await authAPI.login("john@example.com", "SecurePass123");
   const { token, user } = response.data;

   localStorage.setItem("auth_token", token);
   localStorage.setItem("user", JSON.stringify(user));
   ```

3. **API Calls**

   - Token automatically added to headers
   - No manual token management needed

4. **Logout**
   ```javascript
   await authAPI.logout();
   localStorage.removeItem("auth_token");
   localStorage.removeItem("user");
   ```

### Backend Side

All protected endpoints require:

```python
permission_classes = [permissions.IsAuthenticated]
```

Token validation happens automatically in middleware.

---

## 📊 Data Flow Examples

### Example 1: Create Announcement

**Frontend:**

```javascript
const response = await announcementAPI.createAnnouncement({
  title: "Important Update",
  content: "Here is the announcement text",
  image: "https://cloudinary-url.com/image.jpg",
});
```

**Backend:**

```python
class AnnouncementViewSet(viewsets.ModelViewSet):
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.IsAdminUser]

    def perform_create(self, serializer):
        serializer.save()
```

**Response:**

```json
{
  "id": 1,
  "title": "Important Update",
  "content": "Here is the announcement text",
  "image": "https://cloudinary-url.com/image.jpg",
  "created_at": "2024-12-19T10:30:00Z",
  "updated_at": "2024-12-19T10:30:00Z"
}
```

### Example 2: Submit Homework

**Frontend:**

```javascript
const formData = new FormData();
formData.append("title", "Homework Assignment 1");
formData.append("submission_file", file);
formData.append("BiologyCambridge", 1);

const response = await submissionAPI.submitHomework(formData);
```

**Backend:**

```python
class HomeworkSubmissionsViewSet(viewsets.ModelViewSet):
    serializer_class = HomeworkSubmissionsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
```

---

## 🛠️ Troubleshooting Integration

### Issue 1: CORS Error

**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**

```python
# In Django settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]
```

### Issue 2: 404 on API Endpoint

**Error:** `404 Not Found` on API call

**Solution:**

1. Check endpoint exists in Django
2. Verify URL in `lib/api.ts` matches backend
3. Check API version (v1, v2, etc.)

### Issue 3: Authentication Fails

**Error:** `401 Unauthorized`

**Solution:**

1. Verify user is approved in admin
2. Check token is being stored: `localStorage.getItem('auth_token')`
3. Check token format in headers

### Issue 4: File Upload Issues

**Error:** `413 Request Entity Too Large`

**Solution:**

```python
# In Django settings.py
DATA_UPLOAD_MAX_MEMORY_SIZE = 5242880  # 5MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 5242880  # 5MB
```

---

## 📧 Email Configuration

### For OTP (Password Reset)

**Backend sends via:**

```python
EMAIL_HOST = 'smtp.office365.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@outlook.com'
EMAIL_HOST_PASSWORD = 'your-password'
DEFAULT_FROM_EMAIL = 'your-email@outlook.com'
```

**Frontend shows:**

```
Go to `/forgot-password`
→ Enter email
→ Click "Send OTP"
→ Check email for 6-digit code
→ Enter code to verify
→ Create new password
```

### For User Approvals

**When admin approves, user receives:**

```
Subject: Your Account Has Been Approved!

Hello [Name],

Your account has been approved! You can now login to EduConnect.
```

---

## 🔄 State Synchronization

### After Approval

1. **Admin approves user** → Email sent
2. **User receives email** → Knows account is activated
3. **User logs in** → Token generated
4. **Frontend stores token** → localStorage
5. **All subsequent requests** → Token auto-included

### After Submission

1. **Student submits homework** → Sent to backend
2. **Admin reviews** → Assigns grade
3. **Frontend polls** → Checks for updates
4. **Student sees grade** → On dashboard

---

## 🧪 Test Cases

### Test 1: Complete User Journey

1. Register new user
2. Admin approves user
3. User logs in
4. User views courses
5. User sees announcement
6. User submits homework
7. Admin reviews and grades
8. User sees grade

### Test 2: Admin Features

1. Login as admin
2. View pending users
3. Approve a user
4. Create announcement
5. Upload homework file
6. Schedule live session
7. View submissions

### Test 3: Error Handling

1. Try login with wrong password → Error message
2. Submit empty form → Validation error
3. Upload file too large → File error
4. Network down → Timeout message

---

## 📱 Mobile Testing

### Test on Mobile Browser

1. **Register Flow**

   - Form should stack vertically
   - Buttons should be easy to tap
   - No overflow or scrolling issues

2. **Navigation**

   - Mobile menu should open
   - Dropdowns should work on touch
   - Tabs should be swipeable (optional)

3. **Forms**
   - Keyboard shouldn't overlap fields
   - Inputs should auto-focus correctly

---

## 🔒 Security Checklist

- [ ] CORS configured correctly
- [ ] Passwords validated (min 8 chars)
- [ ] Tokens stored securely (localStorage for now)
- [ ] Admin-only endpoints protected
- [ ] OTP expires after 10 minutes
- [ ] HTTPS for production (SSL certificate)
- [ ] Environment variables not exposed
- [ ] Sensitive data not logged

---

## 📊 Performance Optimization

### Frontend Optimizations

- Lazy loading of components
- Image optimization
- Code splitting with Next.js
- CSS minification with Tailwind

### Backend Optimizations

- Database indexing
- Query optimization
- Caching with Redis (optional)
- Pagination for large datasets

---

## 🚀 Production Deployment

### Frontend (Vercel)

```bash
vercel deploy
# Set environment variables in Vercel dashboard
# NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Backend (AWS/Heroku)

```bash
# Configure settings for production
# Update ALLOWED_HOSTS
# Set DEBUG=False
# Use production database
```

### Domain Setup

- Frontend: `https://app.yourdomain.com`
- Backend: `https://api.yourdomain.com`
- Update CORS and API URL accordingly

---

## 📞 Support

For integration issues:

1. Check browser console for errors
2. Check Django server logs
3. Verify CORS configuration
4. Check API endpoint URLs
5. Verify authentication token

---

**Integration Complete!** ✨

Your frontend is now fully integrated with the Django backend. All features are operational and ready for use.
