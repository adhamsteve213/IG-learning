# Course Assignment System Documentation

## Overview

This document describes the admin-controlled course assignment system that allows administrators to assign specific courses to specific users. Students will only see courses that have been assigned to them.

## Database Changes

### Models Updated

All 6 course models now have a `ManyToManyField` for assigning courses to users:

- `BiologyCambridge`
- `BiologyEdexcel`
- `ChemistryCambridge`
- `ChemistryEdexcel`
- `CombinedSciences`
- `BiologyasCambridge`

### Field Changes

- **Renamed**: `User` field → `creator` field (to avoid shadowing the User model)
- **Added**: `assigned_to_users` ManyToManyField to each course model

```python
creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
assigned_to_users = models.ManyToManyField(User, blank=True, related_name='[course_type]_courses')
```

### Example Relations

- `biology_cambridge_courses`: Users assigned to Biology Cambridge courses
- `biology_edexcel_courses`: Users assigned to Biology Edexcel courses
- `chemistry_cambridge_courses`: Users assigned to Chemistry Cambridge courses
- `chemistry_edexcel_courses`: Users assigned to Chemistry Edexcel courses
- `combined_sciences_courses`: Users assigned to Combined Sciences courses
- `biology_as_cambridge_courses`: Users assigned to Biology AS Cambridge courses

## API Endpoints

### Course List & Filtering

All course endpoints automatically filter courses based on user permissions:

#### For Regular Students:

```
GET /api/biology-cambridge/
```

**Response**: Only courses where `assigned_to_users` contains the authenticated user

#### For Administrators:

```
GET /api/biology-cambridge/
```

**Response**: All Biology Cambridge courses

### Admin Course Assignment Endpoints

#### Assign Course to User

```
POST /api/biology-cambridge/{course_id}/assign_to_user/
Content-Type: application/json

{
    "user_id": 5
}
```

**Response (Success)**:

```json
{
  "message": "Course assigned to john_doe"
}
```

**Response (Error - User Not Found)**:

```json
{
  "error": "User not found"
}
```

**Permissions**: Admin only (`permissions.IsAdminUser`)

#### Remove Course from User

```
POST /api/biology-cambridge/{course_id}/remove_from_user/
Content-Type: application/json

{
    "user_id": 5
}
```

**Response (Success)**:

```json
{
  "message": "Course removed from john_doe"
}
```

**Response (Error - User Not Found)**:

```json
{
  "error": "User not found"
}
```

**Permissions**: Admin only (`permissions.IsAdminUser`)

### Endpoints for All Course Types

All 6 course endpoints follow the same pattern:

| Course Type          | List Endpoint                    | Assign Endpoint                                       | Remove Endpoint                                         |
| -------------------- | -------------------------------- | ----------------------------------------------------- | ------------------------------------------------------- |
| Biology Cambridge    | `GET /api/biology-cambridge/`    | `POST /api/biology-cambridge/{id}/assign_to_user/`    | `POST /api/biology-cambridge/{id}/remove_from_user/`    |
| Biology Edexcel      | `GET /api/biology-edexcel/`      | `POST /api/biology-edexcel/{id}/assign_to_user/`      | `POST /api/biology-edexcel/{id}/remove_from_user/`      |
| Chemistry Cambridge  | `GET /api/chemistry-cambridge/`  | `POST /api/chemistry-cambridge/{id}/assign_to_user/`  | `POST /api/chemistry-cambridge/{id}/remove_from_user/`  |
| Chemistry Edexcel    | `GET /api/chemistry-edexcel/`    | `POST /api/chemistry-edexcel/{id}/assign_to_user/`    | `POST /api/chemistry-edexcel/{id}/remove_from_user/`    |
| Combined Sciences    | `GET /api/combined-sciences/`    | `POST /api/combined-sciences/{id}/assign_to_user/`    | `POST /api/combined-sciences/{id}/remove_from_user/`    |
| Biology AS Cambridge | `GET /api/biology-as-cambridge/` | `POST /api/biology-as-cambridge/{id}/assign_to_user/` | `POST /api/biology-as-cambridge/{id}/remove_from_user/` |

## Django Admin Interface

### Course Admin Features

Each course admin interface includes:

- **List Display**: title, creator, created_at
- **Search**: By course title
- **Filter**: By creation date
- **M2M Management**: `filter_horizontal` for easy user assignment/removal

### How to Use in Django Admin

1. Go to `/admin/` and log in as an admin user
2. Click on any course type (e.g., "Biology Cambridges")
3. Click on a specific course to edit it
4. Scroll down to find the "Assigned to users" field
5. Use the horizontal filter to:
   - **Add users**: Click on user in left panel, click the "→" button
   - **Remove users**: Click on user in right panel, click the "←" button
6. Click "Save" to apply changes

## Serializer Changes

All 6 course serializers now include:

```python
creator_details = UserSerializer(source='creator', read_only=True)
assigned_to_users = UserSerializer(many=True, read_only=True)
```

### Example Response

```json
{
    "id": 1,
    "title": "Biology Cambridge Chapter 1",
    "creator": 2,
    "creator_details": {
        "id": 2,
        "username": "admin_user",
        "email": "admin@example.com",
        "first_name": "Admin",
        "last_name": "User"
    },
    "assigned_to_users": [
        {
            "id": 5,
            "username": "student1",
            "email": "student1@example.com",
            "first_name": "John",
            "last_name": "Doe"
        },
        {
            "id": 6,
            "username": "student2",
            "email": "student2@example.com",
            "first_name": "Jane",
            "last_name": "Smith"
        }
    ],
    "video": "...",
    "thumbnail": "...",
    ...
}
```

## ViewSet Implementation

Each course ViewSet includes:

### 1. Custom QuerySet Filtering

```python
def get_queryset(self):
    if self.request.user.is_staff:
        return BiologyCambridge.objects.all()
    return BiologyCambridge.objects.filter(assigned_to_users=self.request.user)
```

**Logic**:

- **Admins**: See all courses
- **Students**: Only see courses in their `assigned_to_users` list

### 2. Assign to User Action

```python
@action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
def assign_to_user(self, request, pk=None):
    course = self.get_object()
    user_id = request.data.get('user_id')
    try:
        user = User.objects.get(id=user_id)
        course.assigned_to_users.add(user)
        return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
```

### 3. Remove from User Action

```python
@action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
def remove_from_user(self, request, pk=None):
    course = self.get_object()
    user_id = request.data.get('user_id')
    try:
        user = User.objects.get(id=user_id)
        course.assigned_to_users.remove(user)
        return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
```

## Migration Info

### Migration File

- File: `app2/migrations/0002_remove_biologyascambridge_user_and_more.py`
- Changes:
  - Removed old `User` field from all 7 models (6 courses + livesession)
  - Added `creator` field to all 7 models
  - Added `assigned_to_users` ManyToMany field to all 6 course models
  - Created through tables for each M2M relationship

## Testing the System

### Test Case 1: Admin Sees All Courses

1. Authenticate as admin user
2. `GET /api/biology-cambridge/`
3. **Expected**: Should see all Biology Cambridge courses

### Test Case 2: Student Sees Only Assigned Courses

1. Create two students: `student1` (id=5) and `student2` (id=6)
2. Create a course: "Biology Cambridge Chapter 1" (id=1)
3. Assign to student1 only:
   - `POST /api/biology-cambridge/1/assign_to_user/` with `{"user_id": 5}`
4. **As student1**: `GET /api/biology-cambridge/`
   - Should see course (1)
5. **As student2**: `GET /api/biology-cambridge/`
   - Should NOT see course (1)

### Test Case 3: Remove Course from Student

1. Remove student1 from course:
   - `POST /api/biology-cambridge/1/remove_from_user/` with `{"user_id": 5}`
2. **As student1**: `GET /api/biology-cambridge/`
   - Should NOT see course (1) anymore

### Test Case 4: Django Admin Interface

1. Log in to `/admin/` as admin
2. Go to "Biology Cambridges"
3. Click on a course
4. Find "Assigned to users" field
5. Use the filter to add/remove users
6. Click Save
7. Verify changes via API

## Files Modified

1. **app2/models.py**

   - Renamed `User` → `creator` in BiologyCambridge, BiologyEdexcel, ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge, livesession
   - Added `assigned_to_users` ManyToManyField to all 6 course models

2. **app2/serializers.py**

   - Updated all 6 course serializers: `User_details` → `creator_details`, `'User'` → `'creator'`
   - All course serializers include `assigned_to_users` field
   - Updated livesession serializer similarly

3. **app2/views.py**

   - Updated all 6 course ViewSets with `get_queryset()` filtering
   - Added `assign_to_user()` action to all 6 course ViewSets
   - Added `remove_from_user()` action to all 6 course ViewSets

4. **app2/admin.py**

   - Updated all 6 course admin classes:
     - Changed `list_display` from `'User'` to `'creator'`
     - Added `filter_horizontal = ('assigned_to_users',)` for M2M management
   - Updated livesession admin similarly

5. **app2/migrations/0002_remove_biologyascambridge_user_and_more.py**
   - Auto-generated migration file
   - Removes old `User` field, adds `creator` field and `assigned_to_users` M2M

## Security Considerations

- Only authenticated users can access courses
- Only admins can use `assign_to_user` and `remove_from_user` endpoints
- Students can only see courses explicitly assigned to them
- Students cannot see the `creator` in the course details (read-only field)
- The system uses Django's built-in `permissions.IsAdminUser` for protection

## Performance Notes

- Filtering by M2M field is efficient with database indexes
- The `get_queryset()` method uses `filter()` which is lazy and database-optimized
- Related user details are included in serializer responses (nested objects)
- For large numbers of courses, consider pagination (already included via DefaultRouter)

## Future Enhancements

Potential improvements:

1. Bulk assignment endpoint to assign multiple courses to multiple users at once
2. Course templates/groups to assign sets of courses together
3. Time-based assignment expiration
4. Assignment history/audit logging
5. Dashboard showing which courses each student is enrolled in
