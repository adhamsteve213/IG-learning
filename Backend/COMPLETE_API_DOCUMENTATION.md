# Complete API Documentation - All Models with ViewSets

## Overview

This is the complete REST API for the education platform with ViewSets and DefaultRouter. The API includes authentication, user management, course management, submissions, live sessions, announcements, and more.

## Base URL

```
http://localhost:8000/api/
```

## Authentication

All endpoints (except auth and password reset) require token authentication:

```
Authorization: Token YOUR_TOKEN_HERE
```

---

## 1. Authentication Endpoints

### Register User

```
POST /api/auth/register/
```

**Request:**

```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "password_confirm": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response:** 201 Created

```json
{
  "message": "Registration successful! Pending admin approval.",
  "user_id": 1,
  "username": "john_doe",
  "email": "john@example.com"
}
```

### Login User

```
POST /api/auth/login/
```

**Request:**

```json
{
  "username": "john_doe",
  "password": "SecurePass123!"
}
```

**Response:** 200 OK (if approved)

```json
{
  "message": "Login successful!",
  "token": "abc123xyz789...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

### Logout User

```
POST /api/auth/logout/
Authorization: Token YOUR_TOKEN_HERE
```

### Change Password

```
POST /api/auth/change-password/
Authorization: Token YOUR_TOKEN_HERE
```

**Request:**

```json
{
  "old_password": "SecurePass123!",
  "new_password": "NewPass456!",
  "new_password_confirm": "NewPass456!"
}
```

---

## 2. User Profile Management

### List User Profiles

```
GET /api/profiles/
Authorization: Token YOUR_TOKEN_HERE
```

- Regular users: See only their own profile
- Admin users: See all profiles

### Get Pending Users (Admin Only)

```
GET /api/profiles/pending/
Authorization: Token ADMIN_TOKEN_HERE
```

### Approve User (Admin Only)

```
POST /api/profiles/{id}/approve/
Authorization: Token ADMIN_TOKEN_HERE
```

### Reject User (Admin Only)

```
POST /api/profiles/{id}/reject/
Authorization: Token ADMIN_TOKEN_HERE
```

**Request:**

```json
{
  "rejection_reason": "Does not meet criteria"
}
```

---

## 3. Password Reset with OTP

### Request Password Reset OTP

```
POST /api/password-reset/forgot-password/
```

**Request:**

```json
{
  "email": "john@example.com"
}
```

### Verify OTP

```
POST /api/password-reset/verify-otp/
```

**Request:**

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

### Reset Password

```
POST /api/password-reset/reset-password/
```

**Request:**

```json
{
  "email": "john@example.com",
  "otp": "123456",
  "new_password": "NewPass789!",
  "confirm_password": "NewPass789!"
}
```

---

## 4. Course Endpoints

### Biology Cambridge

```
GET    /api/biology-cambridge/           # List all
POST   /api/biology-cambridge/           # Create new
GET    /api/biology-cambridge/{id}/      # Get specific
PUT    /api/biology-cambridge/{id}/      # Update
DELETE /api/biology-cambridge/{id}/      # Delete
```

### Biology Edexcel

```
GET/POST  /api/biology-edexcel/
GET/PUT/DELETE /api/biology-edexcel/{id}/
```

### Chemistry Cambridge

```
GET/POST  /api/chemistry-cambridge/
GET/PUT/DELETE /api/chemistry-cambridge/{id}/
```

### Chemistry Edexcel

```
GET/POST  /api/chemistry-edexcel/
GET/PUT/DELETE /api/chemistry-edexcel/{id}/
```

### Combined Sciences

```
GET/POST  /api/combined-sciences/
GET/PUT/DELETE /api/combined-sciences/{id}/
```

### Biology AS Cambridge

```
GET/POST  /api/biology-as-cambridge/
GET/PUT/DELETE /api/biology-as-cambridge/{id}/
```

**Example Request - Create Course:**

```json
POST /api/biology-cambridge/

{
  "title": "Biology A Level Chapter 1",
  "User": 1,
  "description": "Introduction to cell biology",
  "link": "https://example.com/lesson",
  "video": "cloudinary_video_url",
  "thumbnail": "cloudinary_image_url",
  "homework": "cloudinary_file_url",
  "quizzes": "cloudinary_file_url"
}
```

---

## 5. Submission Endpoints

### Homework Submissions

```
GET    /api/homework-submissions/       # List (users see own, admins see all)
POST   /api/homework-submissions/       # Submit homework
GET    /api/homework-submissions/{id}/  # View submission
PUT    /api/homework-submissions/{id}/  # Update
DELETE /api/homework-submissions/{id}/  # Delete
```

**Example Request:**

```json
POST /api/homework-submissions/

{
  "user": 1,
  "title": "Chapter 1 Assignment",
  "BiologyCambridge": 1,
  "Grades": 85.5,
  "submission_file": "cloudinary_file_url"
}
```

### Quiz Submissions

```
GET    /api/quiz-submissions/
POST   /api/quiz-submissions/
GET    /api/quiz-submissions/{id}/
PUT    /api/quiz-submissions/{id}/
DELETE /api/quiz-submissions/{id}/
```

---

## 6. Live Sessions

### List Live Sessions

```
GET /api/live-sessions/
Authorization: Token YOUR_TOKEN_HERE
```

### Create Live Session

```
POST /api/live-sessions/
Authorization: Token ADMIN_TOKEN_HERE
```

### Update Live Session

```
PUT /api/live-sessions/{id}/
Authorization: Token ADMIN_TOKEN_HERE
```

**Example Request:**

```json
{
  "title": "Biology Live Class",
  "User": 1,
  "BiologyCambridge": 1,
  "session_link": "https://zoom.us/j/...",
  "description": "Live discussion on photosynthesis",
  "scheduled_at": "2024-12-20T14:00:00Z"
}
```

---

## 7. Announcements

### List Announcements (Public)

```
GET /api/announcements/
```

### Get Specific Announcement (Public)

```
GET /api/announcements/{id}/
```

### Create Announcement (Admin Only)

```
POST /api/announcements/
Authorization: Token ADMIN_TOKEN_HERE
```

### Update Announcement (Admin Only)

```
PUT /api/announcements/{id}/
Authorization: Token ADMIN_TOKEN_HERE
```

### Delete Announcement (Admin Only)

```
DELETE /api/announcements/{id}/
Authorization: Token ADMIN_TOKEN_HERE
```

**Example Request:**

```json
{
  "title": "Holiday Schedule",
  "content": "The school will be closed for winter break...",
  "image": "cloudinary_image_url"
}
```

---

## 8. Recording Requests

### List Recording Requests

```
GET /api/recordings/
Authorization: Token YOUR_TOKEN_HERE
```

- Users see only their requests
- Admins see all requests

### Request Recording

```
POST /api/recordings/
Authorization: Token YOUR_TOKEN_HERE
```

**Example Request:**

```json
{
  "user": 1,
  "BiologyCambridge": 1,
  "requested_at": "2024-12-18T10:00:00Z"
}
```

---

## Query Parameters & Filtering

### Search

All endpoints support search:

```
GET /api/biology-cambridge/?search=photosynthesis
```

### Ordering

```
GET /api/courses/?ordering=-created_at  # Newest first
GET /api/courses/?ordering=title        # A-Z by title
```

### Pagination

```
GET /api/courses/?limit=10&offset=0
```

---

## HTTP Status Codes

| Code | Meaning                              |
| ---- | ------------------------------------ |
| 200  | OK - Request successful              |
| 201  | Created - Resource created           |
| 400  | Bad Request - Invalid data           |
| 401  | Unauthorized - Invalid credentials   |
| 403  | Forbidden - Insufficient permissions |
| 404  | Not Found - Resource doesn't exist   |
| 500  | Server Error                         |

---

## Error Response Format

```json
{
  "error": "Error message here",
  "details": {
    "field_name": ["Error detail"]
  }
}
```

---

## Complete URL Reference

| Method   | Endpoint                             | Auth | Admin | Purpose             |
| -------- | ------------------------------------ | ---- | ----- | ------------------- |
| POST     | /api/auth/register/                  | No   | No    | Register user       |
| POST     | /api/auth/login/                     | No   | No    | Login user          |
| POST     | /api/auth/logout/                    | Yes  | No    | Logout user         |
| POST     | /api/auth/change-password/           | Yes  | No    | Change password     |
| GET      | /api/profiles/                       | Yes  | No    | List profiles       |
| GET      | /api/profiles/pending/               | Yes  | Yes   | Get pending users   |
| POST     | /api/profiles/{id}/approve/          | Yes  | Yes   | Approve user        |
| POST     | /api/profiles/{id}/reject/           | Yes  | Yes   | Reject user         |
| POST     | /api/password-reset/forgot-password/ | No   | No    | Request OTP         |
| POST     | /api/password-reset/verify-otp/      | No   | No    | Verify OTP          |
| POST     | /api/password-reset/reset-password/  | No   | No    | Reset password      |
| GET/POST | /api/biology-cambridge/              | Yes  | No    | Biology Cambridge   |
| GET/POST | /api/biology-edexcel/                | Yes  | No    | Biology Edexcel     |
| GET/POST | /api/chemistry-cambridge/            | Yes  | No    | Chemistry Cambridge |
| GET/POST | /api/chemistry-edexcel/              | Yes  | No    | Chemistry Edexcel   |
| GET/POST | /api/combined-sciences/              | Yes  | No    | Combined Sciences   |
| GET/POST | /api/biology-as-cambridge/           | Yes  | No    | Biology AS          |
| GET/POST | /api/homework-submissions/           | Yes  | No    | Homework            |
| GET/POST | /api/quiz-submissions/               | Yes  | No    | Quizzes             |
| GET/POST | /api/live-sessions/                  | Yes  | No    | Live Sessions       |
| GET/POST | /api/announcements/                  | No   | No    | Announcements       |
| GET/POST | /api/recordings/                     | Yes  | No    | Recording Requests  |

---

## Testing with cURL

### Register

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "email": "student@example.com",
    "password": "Pass123!",
    "password_confirm": "Pass123!",
    "first_name": "Jane",
    "last_name": "Smith"
  }'
```

### List Courses

```bash
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token YOUR_TOKEN_HERE"
```

### Create Course (Admin)

```bash
curl -X POST http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cell Biology",
    "User": 1,
    "description": "Introduction to cell structures"
  }'
```

---

## Database Schema Summary

- **UserProfile**: User approval status (pending/approved/rejected)
- **OTPVerification**: 6-digit OTP for password reset (10-minute expiry)
- **BiologyCambridge, BiologyEdexcel, ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge**: Course materials
- **HomeworkSubmissions**: Student homework with grades
- **QuizSubmissions**: Student quiz attempts with scores
- **livesession**: Scheduled live classes
- **Announcement**: Platform announcements
- **recordings**: Recording request tracking

---

## File Locations

- **Views**: `app2/views.py` (15 ViewSets)
- **Serializers**: `app2/serializers.py` (20+ serializers)
- **URLs**: `app2/urls.py` (DefaultRouter with all endpoints)
- **Models**: `app2/models.py` (13 models)
- **Admin**: `app2/admin.py` (Admin interface)

---

**API Version**: 1.0.0  
**Last Updated**: December 2024  
**Framework**: Django 5.2.6 + Django REST Framework
