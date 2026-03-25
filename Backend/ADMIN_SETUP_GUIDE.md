# 🔑 Admin/Tutor Setup Guide

## Overview

Admins (Tutors) are superusers who have complete control over the website and backend. They can:

- ✅ Approve/Reject student registrations
- ✅ Manage courses (upload homeworks, quizzes)
- ✅ Schedule live sessions/meetings
- ✅ Create and manage announcements
- ✅ View student submissions and grades
- ✅ Control all website settings (from Django admin)

---

## How to Create an Admin/Tutor Account

### Method 1: Create via Django Management Command (Recommended)

```bash
cd Backend/app
python manage.py createsuperuser
```

Follow the prompts:

```
Username: tutor1
Email: tutor@example.com
Password: (enter secure password)
Password (again): (confirm)
```

Then make the user a superuser in Django:

```bash
python manage.py shell
```

```python
from django.contrib.auth.models import User
user = User.objects.get(username='tutor1')
user.is_staff = True
user.is_superuser = True
user.save()
print("✅ Admin account created!")
exit()
```

### Method 2: Create in Django Admin

1. Go to `http://localhost:8000/admin`
2. Login with existing superuser
3. Click "Users" → "Add User"
4. Fill in username and password
5. Check:
   - ✅ Active
   - ✅ Staff status
   - ✅ Superuser status
6. Save

Then create a UserProfile:

1. Go to "User profiles" → "Add"
2. Select the user you just created
3. Set `approval_status` to "approved"
4. Check `is_approved`
5. Save

---

## How to Make an Existing User an Admin

### Via Django Shell

```bash
python manage.py shell
```

```python
from django.contrib.auth.models import User
from app2.models import UserProfile

# Get the user
user = User.objects.get(username='username_here')

# Make them admin
user.is_staff = True
user.is_superuser = True
user.save()

# Ensure they have an approved profile
profile, created = UserProfile.objects.get_or_create(
    user=user,
    defaults={'approval_status': 'approved', 'is_approved': True}
)

if not created:
    profile.approval_status = 'approved'
    profile.is_approved = True
    profile.save()

print(f"✅ {user.username} is now an admin!")
exit()
```

### Via Django Admin

1. Go to `http://localhost:8000/admin`
2. Click "Users"
3. Find the user you want to promote
4. Check:
   - ✅ Staff status
   - ✅ Superuser status
5. Save
6. Go to "User profiles"
7. Find that user's profile
8. Set `approval_status` to "approved"
9. Check `is_approved`
10. Save

---

## Admin Dashboard Access

Once an admin is created:

1. Go to `http://localhost:3000/login`
2. Login with admin username and password
3. You'll be redirected to `/dashboard`
4. Click "Admin" in the navbar (top right)
5. You'll see the admin dashboard with 4 tabs:
   - **Users**: Approve/reject pending registrations
   - **Submissions**: Review student homework/quiz submissions
   - **Announcements**: Create, edit, delete announcements
   - **Sessions**: Manage live session meetings

---

## Admin Features

### 1. User Management

- View all pending student registrations
- Approve students (sends confirmation email)
- Reject students with custom reason (sends rejection email)

### 2. Submission Review

- View all homework submissions
- View all quiz submissions
- See student names, submission dates, grades
- Add/update grades and feedback

### 3. Announcements

- Create announcements with title, content, and image
- Edit existing announcements
- Delete announcements
- Announcements visible to all students

### 4. Live Sessions

- Schedule live class meetings
- Add meeting links (Zoom, Google Meet, etc.)
- Set meeting title and description
- Students can join from their dashboard

### 5. Content Management (`/admin/content`)

- Upload homeworks per subject (6 available)
- Upload quizzes per subject
- Schedule live sessions with meeting links

---

## Permissions & Access Control

### Admin User Properties

```python
User fields:
- is_staff = True          # Can access admin panel
- is_superuser = True      # Full backend permissions
- is_active = True         # Account is active

UserProfile fields:
- approval_status = "approved"
- is_approved = True
```

### What Admins Can Do (Backend)

- Access Django admin at `/admin`
- Create/update/delete all models
- Manage users and permissions
- View all database records
- Send emails via admin functions

### What Admins Can Do (Frontend)

- Access `/admin` dashboard
- Approve/reject users
- Upload content (homeworks, quizzes)
- Create announcements
- Schedule meetings
- View submissions

### What Admins Cannot Do (Security)

- Access other users' passwords
- Delete user accounts permanently (soft delete only)
- Change Django settings
- Access server files

---

## Common Admin Tasks

### Task 1: Approve a New Student

1. Click "Admin" in navbar
2. Go to "Users" tab
3. Click "Approve" button next to student name
4. Confirmation email is sent automatically

### Task 2: Upload Homework

1. Click "Admin" in navbar
2. Go to Content Management (`/admin/content`)
3. Click "Homeworks" tab
4. Select subject (Biology Cambridge, etc.)
5. Upload file and add description
6. Click "Add Homework"

### Task 3: Create Announcement

1. Click "Announcements" in navbar
2. Click "+ Create Announcement"
3. Fill in:
   - Title
   - Content
   - Image URL
4. Click "Create"

### Task 4: Schedule Live Session

1. Go to `/admin/content`
2. Click "Meetings" tab
3. Enter meeting title
4. Paste meeting link (Zoom, Google Meet)
5. Click "Schedule Meeting"

---

## Troubleshooting

### Admin can't login

**Issue**: "Your account is pending admin approval"
**Solution**: Make sure `is_staff=True` and `UserProfile.approval_status='approved'`

### Admin can't see admin dashboard

**Issue**: Dashboard shows "Not found" or regular student view
**Solution**: Check that `is_staff=True` in Django admin Users

### Can't access Django admin

**Issue**: Login fails at `/admin`
**Solution**: User must be superuser with `is_superuser=True`

### Permissions errors

**Issue**: "You don't have permission to..."
**Solution**: Make user a superuser: `user.is_superuser = True`

---

## Admin Account Checklist

- [ ] User created via `createsuperuser`
- [ ] `is_staff = True`
- [ ] `is_superuser = True`
- [ ] `is_active = True`
- [ ] UserProfile created and approved
- [ ] Can login to frontend
- [ ] Can access `/admin` dashboard
- [ ] Can see "Admin" button in navbar
- [ ] Can access Django admin at `/admin` (backend)

---

## Example: Complete Admin Setup

```bash
# 1. Create superuser
python manage.py createsuperuser
# Username: tutor1
# Email: tutor@school.com
# Password: SecurePass123!

# 2. Create UserProfile
python manage.py shell
from django.contrib.auth.models import User
from app2.models import UserProfile

user = User.objects.get(username='tutor1')
UserProfile.objects.create(
    user=user,
    approval_status='approved',
    is_approved=True
)
exit()

# 3. Login to frontend
# Go to http://localhost:3000/login
# Username: tutor1
# Password: SecurePass123!

# 4. Access admin dashboard
# Click "Admin" button in navbar
```

---

## Security Notes

⚠️ **Important:**

- Never share superuser credentials
- Use strong passwords (min 8 chars)
- Only make trusted people admins
- Admins can view all student submissions
- Admins can send emails to anyone
- Django admin has full database access

---

**Status**: ✅ Admin system fully configured  
**Last Updated**: December 2024
