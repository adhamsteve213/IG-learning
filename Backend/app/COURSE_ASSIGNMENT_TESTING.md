# Course Assignment System - API Testing Guide

## Quick Start

### 1. Get Authentication Token

```bash
# Create admin account (if not already done)
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin_user",
    "email": "admin@example.com",
    "password": "securepass123",
    "password_confirm": "securepass123",
    "first_name": "Admin",
    "last_name": "User"
  }'

# Login to get token
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin_user",
    "password": "securepass123"
  }'

# Response will include auth token - save it
# Example response:
# {
#     "token": "abcdef123456",
#     "user": {...},
#     "message": "Login successful. Waiting for admin approval."
# }
```

### 2. Get Approved as Admin (in Django Admin)

1. Go to http://localhost:8000/admin/
2. Log in with superuser account
3. Navigate to "User Profiles"
4. Find your admin_user entry
5. Change approval_status to "approved"
6. Check "is_approved"
7. Click Save

### 3. Create Test Users

```bash
# Create student1
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "email": "student1@example.com",
    "password": "studentpass123",
    "password_confirm": "studentpass123",
    "first_name": "John",
    "last_name": "Doe"
  }'

# Create student2
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student2",
    "email": "student2@example.com",
    "password": "studentpass123",
    "password_confirm": "studentpass123",
    "first_name": "Jane",
    "last_name": "Smith"
  }'
```

## API Testing Scenarios

### Scenario 1: Create a Course

```bash
curl -X POST http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Biology Cambridge Chapter 1",
    "description": "Introduction to cell biology",
    "link": "https://example.com/video1",
    "video": "cloudinary://video_id",
    "thumbnail": "cloudinary://thumb_id",
    "homework": "cloudinary://homework_id",
    "quizzes": "cloudinary://quiz_id"
  }'

# Response: Full course object with id (e.g., id: 1)
```

### Scenario 2: Admin Views All Courses

```bash
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN"

# Response: List of all Biology Cambridge courses
# [
#     {
#         "id": 1,
#         "title": "Biology Cambridge Chapter 1",
#         "creator": 2,
#         "creator_details": { ... },
#         "assigned_to_users": [],
#         ...
#     }
# ]
```

### Scenario 3: Student Views No Courses (Not Assigned)

```bash
# Using student1 token
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token STUDENT1_TOKEN"

# Response: Empty list [] (no courses assigned yet)
```

### Scenario 4: Assign Course to Student

```bash
# Admin assigns course (id=1) to student1 (id=5)
curl -X POST http://localhost:8000/api/biology-cambridge/1/assign_to_user/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 5
  }'

# Response:
# {
#     "message": "Course assigned to student1"
# }
```

### Scenario 5: Student Now Sees Assigned Course

```bash
# Using student1 token
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token STUDENT1_TOKEN"

# Response: Now includes the course
# [
#     {
#         "id": 1,
#         "title": "Biology Cambridge Chapter 1",
#         "creator": 2,
#         "creator_details": { ... },
#         "assigned_to_users": [
#             {
#                 "id": 5,
#                 "username": "student1",
#                 "email": "student1@example.com",
#                 ...
#             }
#         ],
#         ...
#     }
# ]
```

### Scenario 6: Student2 Still Doesn't See Course

```bash
# Using student2 token
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token STUDENT2_TOKEN"

# Response: Empty list [] (not assigned)
```

### Scenario 7: Assign to Student2 as Well

```bash
# Admin assigns course to student2 (id=6)
curl -X POST http://localhost:8000/api/biology-cambridge/1/assign_to_user/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 6
  }'

# Response:
# {
#     "message": "Course assigned to student2"
# }

# Now both students see the course when they GET /api/biology-cambridge/
```

### Scenario 8: Remove Course from Student

```bash
# Admin removes course from student1
curl -X POST http://localhost:8000/api/biology-cambridge/1/remove_from_user/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 5
  }'

# Response:
# {
#     "message": "Course removed from student1"
# }

# Now student1 no longer sees the course, but student2 still does
```

### Scenario 9: Non-Admin Cannot Use Assignment Endpoints

```bash
# Try to assign as student1 (will fail)
curl -X POST http://localhost:8000/api/biology-cambridge/1/assign_to_user/ \
  -H "Authorization: Token STUDENT1_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 6
  }'

# Response: 403 Forbidden
# {
#     "detail": "You do not have permission to perform this action."
# }
```

### Scenario 10: Invalid User ID

```bash
# Try to assign non-existent user
curl -X POST http://localhost:8000/api/biology-cambridge/1/assign_to_user/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 999
  }'

# Response: 404 Not Found
# {
#     "error": "User not found"
# }
```

## Testing with Other Course Types

Replace `/api/biology-cambridge/` with any of these:

- `/api/biology-edexcel/`
- `/api/chemistry-cambridge/`
- `/api/chemistry-edexcel/`
- `/api/combined-sciences/`
- `/api/biology-as-cambridge/`

All endpoints follow the same pattern!

## Postman Collection Example

### Get User Details (Find User IDs)

```bash
# Get all users and their IDs
curl -X GET http://localhost:8000/api/auth/users/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN"
```

### Create Bulk Assignments

```bash
# Assign course to multiple users
for user_id in 5 6 7 8; do
  curl -X POST http://localhost:8000/api/biology-cambridge/1/assign_to_user/ \
    -H "Authorization: Token YOUR_ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"user_id\": $user_id}"
done
```

## Debugging Tips

### Check Course Details

```bash
# View specific course with all assignment info
curl -X GET http://localhost:8000/api/biology-cambridge/1/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN"
```

### View User Courses

```bash
# Search courses by various criteria
curl -X GET "http://localhost:8000/api/biology-cambridge/?search=chapter" \
  -H "Authorization: Token YOUR_TOKEN"
```

### Check Permissions

- If you get "401 Unauthorized": Token is missing or invalid
- If you get "403 Forbidden": User is authenticated but not an admin
- If you get "404 Not Found": Course/User doesn't exist

## Django Admin Testing

1. Go to http://localhost:8000/admin/
2. Navigate to "Biology Cambridges"
3. Click on a course
4. Scroll to "Assigned to users" field
5. Use left/right arrows to assign/remove users
6. Click Save
7. Verify API shows the changes

### Expected Django Admin Experience:

- See a two-column filter selector
- Left side: Available users
- Right side: Assigned users
- Arrows in middle to move users between columns
- Changes persist when you GET via API

## Performance Testing

### Test with Many Courses

```bash
# Create 10 courses
for i in {1..10}; do
  curl -X POST http://localhost:8000/api/biology-cambridge/ \
    -H "Authorization: Token YOUR_ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Course $i\", ...}"
done

# List should still be fast
curl -X GET http://localhost:8000/api/biology-cambridge/ \
  -H "Authorization: Token YOUR_ADMIN_TOKEN"
```

### Test Pagination

```bash
# Get page 2 with 10 items per page
curl -X GET "http://localhost:8000/api/biology-cambridge/?page=2&page_size=10" \
  -H "Authorization: Token YOUR_TOKEN"
```

## Troubleshooting

### Issue: "User not found" on valid user_id

- Make sure user_id is correct
- User might have different ID in database
- Check with `/api/auth/users/` endpoint

### Issue: Student still sees all courses

- Check if user is admin (is_staff=True)
- Admins always see all courses by design
- Create a non-staff user for testing

### Issue: Assignment not persisting

- Check if migration was applied: `python manage.py migrate`
- Verify M2M field exists in database
- Check for errors in server logs

## Summary

**Course Assignment Workflow**:

1. Admin creates course
2. Admin uses `assign_to_user` to add students
3. Students login and see only assigned courses
4. Admin can remove with `remove_from_user`
5. All changes visible via API and Django Admin
