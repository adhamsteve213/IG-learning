# 🚀 Quick Reference - Complete API Structure

## Models Covered (13 Total)

| Model               | Purpose            | Endpoints                  |
| ------------------- | ------------------ | -------------------------- |
| User (Django)       | User accounts      | /api/auth/                 |
| UserProfile         | Approval status    | /api/profiles/             |
| OTPVerification     | Password reset OTP | /api/password-reset/       |
| BiologyCambridge    | Course materials   | /api/biology-cambridge/    |
| BiologyEdexcel      | Course materials   | /api/biology-edexcel/      |
| ChemistryCambridge  | Course materials   | /api/chemistry-cambridge/  |
| ChemistryEdexcel    | Course materials   | /api/chemistry-edexcel/    |
| CombinedSciences    | Course materials   | /api/combined-sciences/    |
| BiologyasCambridge  | Course materials   | /api/biology-as-cambridge/ |
| HomeworkSubmissions | Student work       | /api/homework-submissions/ |
| QuizSubmissions     | Student work       | /api/quiz-submissions/     |
| livesession         | Virtual classes    | /api/live-sessions/        |
| Announcement        | Notices            | /api/announcements/        |
| recordings          | Recording requests | /api/recordings/           |

---

## Core Features

### 1. Admin Approval System

```
User Registration → Status: PENDING
     ↓
Admin Approves → Status: APPROVED → User Can Login
     OR
Admin Rejects → Status: REJECTED → Cannot Login
```

### 2. Email OTP Password Reset

```
1. User: POST /api/password-reset/forgot-password/ (email)
2. System: Sends 6-digit OTP (10 min expiry)
3. User: POST /api/password-reset/verify-otp/ (email + otp)
4. User: POST /api/password-reset/reset-password/ (email + otp + new_password)
```

### 3. Course Management

- Create, Read, Update, Delete courses
- Support for videos, images, homework, quizzes
- Cloudinary integration for media

### 4. Student Submissions

- Homework with grades
- Quiz attempts with scores
- Only see own submissions (unless admin)

### 5. Live Sessions & Announcements

- Schedule virtual classes
- Post platform announcements
- Track recording requests

---

## ViewSet Quick Guide

### What is a ViewSet?

A ViewSet combines related views into a single class:

```python
# Instead of:
GET /api/courses/        → list_courses()
POST /api/courses/       → create_course()
GET /api/courses/{id}/   → retrieve_course()
PUT /api/courses/{id}/   → update_course()
DELETE /api/courses/{id} → delete_course()

# ViewSet does all 5 automatically
class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
```

### DefaultRouter

Automatically generates URLs from ViewSets:

```python
router = DefaultRouter()
router.register(r'courses', CourseViewSet)
# Creates: /api/courses/, /api/courses/{id}/, etc.
```

---

## Project Files

```
Backend/
├── app/settings.py
│   ├── Email: Outlook SMTP
│   ├── Database: MySQL
│   ├── Cloudinary: Media uploads
│   └── REST Framework config
│
├── app/urls.py
│   └── Includes app2.urls at /api/
│
├── app2/
│   ├── models.py (13 models)
│   │   ├── UserProfile
│   │   ├── OTPVerification
│   │   ├── 6 Course models
│   │   ├── 2 Submission models
│   │   ├── livesession
│   │   ├── Announcement
│   │   └── recordings
│   │
│   ├── serializers.py (20+ serializers)
│   │   ├── Auth serializers
│   │   ├── Profile serializers
│   │   ├── OTP serializers
│   │   ├── Course serializers
│   │   ├── Submission serializers
│   │   ├── Session serializers
│   │   └── Announcement serializers
│   │
│   ├── views.py (15 ViewSets)
│   │   ├── AuthViewSet
│   │   ├── UserProfileViewSet
│   │   ├── PasswordResetViewSet
│   │   ├── 6 Course ViewSets
│   │   ├── 2 Submission ViewSets
│   │   ├── LiveSessionViewSet
│   │   ├── AnnouncementViewSet
│   │   └── RecordingsViewSet
│   │
│   ├── urls.py (DefaultRouter)
│   │   └── 14 registered routes
│   │
│   └── admin.py (Admin interface)
│       └── UserProfile & OTPVerification admin classes
│
└── manage.py

```

---

## API Call Examples

### 1. Register & Login Flow

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","email":"user@example.com","password":"Pass123!","password_confirm":"Pass123!"}'

# Admin approves (in Django admin)
# Then user logs in
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"Pass123!"}'

# Response includes: token
# Use token in Authorization header for all protected endpoints
```

### 2. Course Management

```bash
# List all Biology Cambridge courses
curl http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token YOUR_TOKEN"

# Create new course (admin)
curl -X POST http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Cell Biology",
    "User":1,
    "description":"Introduction to cells",
    "link":"https://example.com"
  }'

# Search courses
curl "http://localhost:8000/api/biology-cambridge/?search=photosynthesis" \
  -H "Authorization: Token YOUR_TOKEN"
```

### 3. Password Reset

```bash
# Step 1: Request OTP
curl -X POST http://localhost:8000/api/password-reset/forgot-password/ \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

# Check email for OTP

# Step 2: Verify OTP
curl -X POST http://localhost:8000/api/password-reset/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","otp":"123456"}'

# Step 3: Reset Password
curl -X POST http://localhost:8000/api/password-reset/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "otp":"123456",
    "new_password":"NewPass789!",
    "confirm_password":"NewPass789!"
  }'
```

### 4. Admin Approval

```bash
# Get pending users
curl http://localhost:8000/api/profiles/pending/ \
  -H "Authorization: Token ADMIN_TOKEN"

# Approve user (id=1)
curl -X POST http://localhost:8000/api/profiles/1/approve/ \
  -H "Authorization: Token ADMIN_TOKEN"

# Reject user with reason
curl -X POST http://localhost:8000/api/profiles/1/reject/ \
  -H "Authorization: Token ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rejection_reason":"Does not meet criteria"}'
```

---

## Permissions Reference

| Endpoint                     | Permission      | Who Can Access               |
| ---------------------------- | --------------- | ---------------------------- |
| POST /auth/register          | AllowAny        | Anyone                       |
| POST /auth/login             | AllowAny        | Anyone                       |
| POST /auth/logout            | IsAuthenticated | Logged-in users              |
| GET /profiles/               | IsAuthenticated | Own profile (admin: all)     |
| GET /profiles/pending/       | IsAdminUser     | Admins only                  |
| POST /profiles/{id}/approve/ | IsAdminUser     | Admins only                  |
| GET /courses/                | IsAuthenticated | All authenticated users      |
| POST /courses/               | IsAuthenticated | All authenticated users      |
| GET /homework-submissions/   | IsAuthenticated | Own submissions (admin: all) |
| POST /homework-submissions/  | IsAuthenticated | All authenticated users      |
| GET /announcements/          | AllowAny        | Everyone                     |
| POST /announcements/         | IsAdminUser     | Admins only                  |

---

## Environment Variables (settings.py)

```python
# Email Configuration
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.office365.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'adhamsteve21@outlook.com'
EMAIL_HOST_PASSWORD = 'Mms183121!'
DEFAULT_FROM_EMAIL = 'adhamsteve21@outlook.com'

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'IG',
        'USER': 'root',
        'PASSWORD': 'Mms183121!',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}

# Cloudinary
CLOUDINARY_STORAGE = {
    'CLOUD_NAME': 'your_cloud_name',
    'API_KEY': 'your_api_key',
    'API_SECRET': 'your_api_secret',
}
```

---

## Deployment Checklist

- [ ] Run migrations: `python manage.py migrate`
- [ ] Create superuser: `python manage.py createsuperuser`
- [ ] Collect static files: `python manage.py collectstatic`
- [ ] Test endpoints with provided curl commands
- [ ] Set environment variables securely
- [ ] Configure Cloudinary credentials
- [ ] Test email functionality
- [ ] Configure CORS for frontend domain
- [ ] Set DEBUG = False in production
- [ ] Use HTTPS in production

---

## Troubleshooting

**Problem**: 403 Forbidden on protected endpoint
**Solution**: Include valid token in Authorization header: `Authorization: Token YOUR_TOKEN`

**Problem**: User can't login
**Solution**: Admin must approve user first via `/api/profiles/pending/approve/`

**Problem**: OTP not received
**Solution**: Check email SMTP settings, verify email address is correct

**Problem**: Cloudinary upload fails
**Solution**: Verify Cloudinary credentials in settings.py

**Problem**: Course list empty
**Solution**: Admin must create courses first via POST endpoint or Django admin

---

## Support

- **API Documentation**: See COMPLETE_API_DOCUMENTATION.md
- **Implementation Details**: See VIEWSET_IMPLEMENTATION.md
- **Quick Start**: See QUICK_START.md
- **Full Docs**: See IMPLEMENTATION_COMPLETE.md

---

**You now have a fully functional REST API with all 13 models!** 🎉

Start development:

```bash
python manage.py runserver
```

Visit API root: `http://localhost:8000/api/`
