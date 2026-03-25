# ViewSet Implementation Guide

## Overview

The API has been refactored from function-based views to Django REST Framework ViewSets with DefaultRouter for a more scalable and maintainable architecture.

## Updated Architecture

### ViewSets

#### 1. **AuthViewSet** - Authentication Operations

**Location:** `app2/views.py`
**Base Class:** `viewsets.ViewSet`
**Permission:** `AllowAny`

**Actions:**

| Action            | Endpoint                          | Method | Description                                    |
| ----------------- | --------------------------------- | ------ | ---------------------------------------------- |
| `register`        | `POST /api/auth/register/`        | POST   | Register new user with pending approval status |
| `login`           | `POST /api/auth/login/`           | POST   | Login (only approved users)                    |
| `logout`          | `POST /api/auth/logout/`          | POST   | Logout (requires authentication)               |
| `change_password` | `POST /api/auth/change-password/` | POST   | Change password (requires authentication)      |

**Example Requests:**

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "StrongPass123!",
    "password_confirm": "StrongPass123!",
    "first_name": "John",
    "last_name": "Doe"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "StrongPass123!"
  }'

# Logout (requires token)
curl -X POST http://localhost:8000/api/auth/logout/ \
  -H "Authorization: Token YOUR_TOKEN_HERE"

# Change Password
curl -X POST http://localhost:8000/api/auth/change-password/ \
  -H "Authorization: Token YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "old_password": "StrongPass123!",
    "new_password": "NewPass456!",
    "new_password_confirm": "NewPass456!"
  }'
```

---

#### 2. **UserProfileViewSet** - User Profile & Admin Approval

**Location:** `app2/views.py`
**Base Class:** `viewsets.ModelViewSet`
**Permission:** `IsAuthenticated`
**Filter Backends:** `SearchFilter`, `OrderingFilter`

**Standard CRUD Actions:**

- `list` - GET `/api/profiles/` - List user profiles
- `retrieve` - GET `/api/profiles/{id}/` - Get specific profile
- `update` - PUT `/api/profiles/{id}/` - Update profile
- `partial_update` - PATCH `/api/profiles/{id}/` - Partial update
- `destroy` - DELETE `/api/profiles/{id}/` - Delete profile

**Custom Actions:**

| Action    | Endpoint                           | Method | Permission | Description             |
| --------- | ---------------------------------- | ------ | ---------- | ----------------------- |
| `pending` | `GET /api/profiles/pending/`       | GET    | Admin Only | List all pending users  |
| `approve` | `POST /api/profiles/{id}/approve/` | POST   | Admin Only | Approve user            |
| `reject`  | `POST /api/profiles/{id}/reject/`  | POST   | Admin Only | Reject user with reason |

**Example Requests:**

```bash
# List all profiles (users see only their own, admins see all)
curl -X GET http://localhost:8000/api/profiles/ \
  -H "Authorization: Token YOUR_TOKEN_HERE"

# Get pending users (admin only)
curl -X GET http://localhost:8000/api/profiles/pending/ \
  -H "Authorization: Token ADMIN_TOKEN_HERE"

# Approve user (admin only)
curl -X POST http://localhost:8000/api/profiles/1/approve/ \
  -H "Authorization: Token ADMIN_TOKEN_HERE"

# Reject user (admin only)
curl -X POST http://localhost:8000/api/profiles/1/reject/ \
  -H "Authorization: Token ADMIN_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "rejection_reason": "Does not meet eligibility criteria"
  }'
```

---

#### 3. **PasswordResetViewSet** - Password Reset with OTP

**Location:** `app2/views.py`
**Base Class:** `viewsets.ViewSet`
**Permission:** `AllowAny`

**Custom Actions:**

| Action            | Endpoint                                    | Method | Description                      |
| ----------------- | ------------------------------------------- | ------ | -------------------------------- |
| `forgot_password` | `POST /api/password-reset/forgot-password/` | POST   | Request OTP for password reset   |
| `verify_otp`      | `POST /api/password-reset/verify-otp/`      | POST   | Verify OTP                       |
| `reset_password`  | `POST /api/password-reset/reset-password/`  | POST   | Reset password with verified OTP |

**Example Requests:**

```bash
# Request OTP
curl -X POST http://localhost:8000/api/password-reset/forgot-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'

# Verify OTP
curl -X POST http://localhost:8000/api/password-reset/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "123456"
  }'

# Reset Password
curl -X POST http://localhost:8000/api/password-reset/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "123456",
    "new_password": "NewPass456!",
    "confirm_password": "NewPass456!"
  }'
```

---

## URL Routing Configuration

**File:** `app2/urls.py`

```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AuthViewSet, UserProfileViewSet, PasswordResetViewSet

router = DefaultRouter()
router.register(r'auth', AuthViewSet, basename='auth')
router.register(r'profiles', UserProfileViewSet, basename='profile')
router.register(r'password-reset', PasswordResetViewSet, basename='password-reset')

urlpatterns = [
    path('', include(router.urls)),
]
```

### Generated URL Patterns

The DefaultRouter automatically generates the following patterns:

```
GET/POST    /api/auth/register/                    - auth-register
GET/POST    /api/auth/login/                       - auth-login
GET/POST    /api/auth/logout/                      - auth-logout
GET/POST    /api/auth/change-password/             - auth-change-password

GET/POST    /api/profiles/                         - profile-list
GET/POST    /api/profiles/{id}/                    - profile-detail
GET         /api/profiles/pending/                 - profile-pending
POST        /api/profiles/{id}/approve/            - profile-approve
POST        /api/profiles/{id}/reject/             - profile-reject

GET/POST    /api/password-reset/forgot-password/   - password-reset-forgot-password
GET/POST    /api/password-reset/verify-otp/        - password-reset-verify-otp
GET/POST    /api/password-reset/reset-password/    - password-reset-reset-password
```

---

## Serializers

**File:** `app2/serializers.py` (15 comprehensive serializers)

### Authentication Serializers

- `UserSerializer` - Basic user information
- `UserRegistrationSerializer` - Registration with validation
- `UserLoginSerializer` - Login credentials
- `ChangePasswordSerializer` - Password change validation

### Profile Serializers

- `UserProfileSerializer` - Basic profile info
- `UserProfileDetailSerializer` - Full profile with user data
- `UserProfileUpdateSerializer` - Update profile data

### OTP & Password Reset Serializers

- `OTPVerificationSerializer` - OTP details
- `ForgotPasswordSerializer` - Email validation
- `VerifyOTPSerializer` - OTP verification
- `ResetPasswordSerializer` - Password reset validation

### Admin Serializers

- `ApproveUserSerializer` - Approval action
- `RejectUserSerializer` - Rejection with reason
- `LoginResponseSerializer` - Login response

---

## Admin Interface

**File:** `app2/admin.py`

### UserProfileAdmin

- **List Display:** user, approval_status, is_approved, approved_by, created_at
- **Filters:** approval_status, is_approved, created_at
- **Search:** username, email, first_name, last_name
- **Features:**
  - Auto-set approved_by when status changed
  - Organized fieldsets
  - Readonly timestamps

### OTPVerificationAdmin

- **List Display:** user, email, is_verified, created_at, expires_at
- **Filters:** is_verified, created_at
- **Search:** username, email
- **Features:**
  - Prevent manual OTP creation
  - Readonly OTP values

---

## Key Features of ViewSet Architecture

### ✅ Advantages

1. **Cleaner Code** - Less boilerplate, more organized
2. **Auto-Generated URLs** - DefaultRouter creates consistent URL patterns
3. **Reusable Mixins** - Inherit from ModelViewSet for CRUD operations
4. **Consistent API** - Standard action names (list, create, retrieve, update, destroy)
5. **Better Documentation** - Action decorators make API self-documenting
6. **Filtering & Searching** - Built-in filter backends support
7. **Pagination** - Automatic pagination support
8. **Permissions** - Centralized permission management

### 🔄 Conversion from Function-Based Views

| Function-Based                       | ViewSet                    |
| ------------------------------------ | -------------------------- |
| `@api_view(['POST'])`                | `viewsets.ViewSet`         |
| Manual URL routing                   | `DefaultRouter`            |
| `@permission_classes([IsAdminUser])` | Class-level + action-level |
| Individual function definitions      | Organized action methods   |

---

## Testing the API

### Using Python Shell

```python
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token

# Test registration
curl_register = """
curl -X POST http://localhost:8000/api/auth/register/ \\
  -H "Content-Type: application/json" \\
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123!",
    "password_confirm": "TestPass123!"
  }'
"""

# Test login
curl_login = """
curl -X POST http://localhost:8000/api/auth/login/ \\
  -H "Content-Type: application/json" \\
  -d '{
    "username": "testuser",
    "password": "TestPass123!"
  }'
"""
```

### Admin Approval Flow

1. **User registers** → Status: `pending`
2. **Admin sees pending users** → `/api/profiles/pending/`
3. **Admin approves** → `/api/profiles/{id}/approve/`
4. **User can login** → Status: `approved`

### Password Reset Flow

1. **User requests reset** → `/api/password-reset/forgot-password/` (email required)
2. **OTP sent to email** → Check email inbox
3. **Verify OTP** → `/api/password-reset/verify-otp/` (email + otp)
4. **Reset password** → `/api/password-reset/reset-password/` (email + otp + new password)

---

## Next Steps

1. Run migrations:

   ```bash
   python manage.py makemigrations app2
   python manage.py migrate
   ```

2. Create superuser (admin):

   ```bash
   python manage.py createsuperuser
   ```

3. Start development server:

   ```bash
   python manage.py runserver
   ```

4. Access API:

   - API Root: `http://localhost:8000/api/`
   - Admin Panel: `http://localhost:8000/admin/`

5. Test endpoints with provided curl commands or use tools like Postman/Insomnia

---

## Troubleshooting

### Issue: ViewSet actions not showing in browsable API

**Solution:** Ensure `@action` decorator is used with `detail=True/False` parameter

### Issue: DefaultRouter not generating URLs

**Solution:** Verify `basename` is provided in `router.register()` call

### Issue: Permission denied on admin actions

**Solution:** Check `permission_classes` - use `permissions.IsAdminUser` for admin-only endpoints

---

## File Structure

```
Backend/
├── app/
│   ├── settings.py          # Django settings (email config, REST framework)
│   ├── urls.py              # Project-level URLs (includes app2.urls)
│   └── ...
├── app2/
│   ├── admin.py             # Admin interface configuration (UserProfileAdmin, OTPVerificationAdmin)
│   ├── models.py            # Data models (UserProfile, OTPVerification)
│   ├── serializers.py       # 15 comprehensive serializers
│   ├── views.py             # 3 ViewSets (AuthViewSet, UserProfileViewSet, PasswordResetViewSet)
│   ├── urls.py              # URL routing with DefaultRouter
│   └── ...
└── manage.py
```

---

**Version:** 1.0.0 (ViewSet Architecture)  
**Last Updated:** 2024
