# API Testing Guide - Email OTP & Admin Approval System

## Quick Start - Testing the Endpoints

### Prerequisites

- Django server running: `python manage.py runserver`
- Postman or similar API testing tool (or curl)
- Email configured in settings.py

---

## Complete User Flow Example

### 1️⃣ User Registration (Public)

**Endpoint:** `POST /api/auth/register/`

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "password_confirm": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

**Expected Response (201):**

```json
{
  "message": "Registration successful! Your account is pending admin approval.",
  "user_id": 1,
  "username": "john_doe",
  "email": "john@example.com"
}
```

✓ User created with status `pending`
✓ Admin receives email notification
✓ User cannot login yet

---

### 2️⃣ User Tries to Login (Before Approval)

**Endpoint:** `POST /api/auth/login/`

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "SecurePass123!"
  }'
```

**Expected Response (403):**

```json
{
  "error": "Your account is pending admin approval. Please wait."
}
```

---

### 3️⃣ Admin Logs In

**Endpoint:** `POST /api/auth/login/`

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

**Expected Response (200):**

```json
{
  "message": "Login successful!",
  "token": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  "user_id": 1,
  "username": "admin",
  "email": "admin@example.com"
}
```

💾 Save the token: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

---

### 4️⃣ Admin Views Pending Users

**Endpoint:** `GET /api/auth/pending-users/`

```bash
curl -X GET http://localhost:8000/api/auth/pending-users/ \
  -H "Authorization: Token a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
```

**Expected Response (200):**

```json
{
  "count": 1,
  "users": [
    {
      "user_id": 2,
      "username": "john_doe",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "created_at": "2025-12-18T14:30:00Z",
      "approval_status": "pending"
    }
  ]
}
```

---

### 5️⃣ Admin Approves User

**Endpoint:** `POST /api/auth/approve-user/2/`

```bash
curl -X POST http://localhost:8000/api/auth/approve-user/2/ \
  -H "Authorization: Token a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{"approved": true}'
```

**Expected Response (200):**

```json
{
  "message": "User approved successfully!",
  "user_id": 2,
  "username": "john_doe"
}
```

✓ User receives approval email
✓ User's approval_status changed to `approved`

---

### 6️⃣ User Now Can Login

**Endpoint:** `POST /api/auth/login/`

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "SecurePass123!"
  }'
```

**Expected Response (200):**

```json
{
  "message": "Login successful!",
  "token": "b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7",
  "user_id": 2,
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe"
}
```

---

## Forgot Password Flow

### 1️⃣ User Requests Password Reset

**Endpoint:** `POST /api/auth/forgot-password/`

```bash
curl -X POST http://localhost:8000/api/auth/forgot-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

**Expected Response (200):**

```json
{
  "message": "OTP sent to your email. Valid for 10 minutes.",
  "email": "john@example.com"
}
```

✓ OTP email is sent to john@example.com
⏱️ OTP valid for 10 minutes only

**Email Content:**

```
Subject: Password Reset OTP

Hello John,

You requested a password reset. Your OTP is:

458291

This OTP will expire in 10 minutes.

If you did not request this, please ignore this email.
```

---

### 2️⃣ User Verifies OTP

**Endpoint:** `POST /api/auth/verify-otp/`

```bash
curl -X POST http://localhost:8000/api/auth/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "458291"
  }'
```

**Expected Response (200):**

```json
{
  "message": "OTP verified successfully. You can now reset your password.",
  "verification_token": "2_1",
  "email": "john@example.com"
}
```

---

### 3️⃣ User Resets Password

**Endpoint:** `POST /api/auth/reset-password/`

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "458291",
    "new_password": "NewSecurePass456!",
    "confirm_password": "NewSecurePass456!"
  }'
```

**Expected Response (200):**

```json
{
  "message": "Password reset successfully! You can now login with your new password.",
  "email": "john@example.com"
}
```

✓ Password changed
✓ User can now login with new password

---

### 4️⃣ User Logs In With New Password

**Endpoint:** `POST /api/auth/login/`

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "NewSecurePass456!"
  }'
```

**Expected Response (200):**

```json
{
  "message": "Login successful!",
  "token": "c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8",
  "user_id": 2,
  "username": "john_doe",
  "email": "john@example.com"
}
```

---

## Admin Rejection Flow

### Admin Rejects User

**Endpoint:** `POST /api/auth/reject-user/2/`

```bash
curl -X POST http://localhost:8000/api/auth/reject-user/2/ \
  -H "Authorization: Token a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{
    "rejection_reason": "Invalid information provided"
  }'
```

**Expected Response (200):**

```json
{
  "message": "User rejected successfully!",
  "user_id": 2,
  "username": "john_doe"
}
```

✓ User receives rejection email with reason
✓ User cannot login

### Rejected User Tries to Login

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "SecurePass123!"
  }'
```

**Expected Response (403):**

```json
{
  "error": "Your account has been rejected.",
  "reason": "Invalid information provided"
}
```

---

## User Logout

**Endpoint:** `POST /api/auth/logout/`

```bash
curl -X POST http://localhost:8000/api/auth/logout/ \
  -H "Authorization: Token b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7"
```

**Expected Response (200):**

```json
{
  "message": "Logout successful!"
}
```

✓ Token is invalidated
✓ User must login again to use API

---

## Error Cases

### Invalid Password During Login

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "WrongPassword123!"
  }'
```

**Response (401):**

```json
{
  "username": ["Unable to log in with provided credentials."]
}
```

---

### Expired OTP

After 10 minutes:

```bash
curl -X POST http://localhost:8000/api/auth/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "458291"
  }'
```

**Response (400):**

```json
{
  "error": "OTP has expired. Please request a new one."
}
```

---

### Invalid OTP

```bash
curl -X POST http://localhost:8000/api/auth/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "000000"
  }'
```

**Response (401):**

```json
{
  "error": "Invalid OTP."
}
```

---

### Passwords Don't Match

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "458291",
    "new_password": "NewSecurePass456!",
    "confirm_password": "DifferentPass789!"
  }'
```

**Response (400):**

```json
{
  "error": "Passwords do not match."
}
```

---

## Postman Collection Template

### Create Environment Variables:

```
BASE_URL: http://localhost:8000
ADMIN_TOKEN: (save from admin login)
USER_TOKEN: (save from user login)
```

### Folder Structure:

```
Authentication
├── Register User
├── Login (Admin)
├── Login (User - Pending)
├── Login (User - Approved)
├── Logout
├── Get Pending Users (Admin)
├── Approve User (Admin)
├── Reject User (Admin)
├── Forgot Password
├── Verify OTP
└── Reset Password
```

### Example Postman Request:

```json
{
  "info": {
    "name": "Auth API",
    "description": "Email OTP & Admin Approval API"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": {
          "raw": "{{BASE_URL}}/api/auth/login/",
          "host": ["{{BASE_URL}}"]
        },
        "body": {
          "mode": "raw",
          "raw": "{\"username\": \"admin\", \"password\": \"admin123\"}"
        }
      }
    }
  ]
}
```

---

## Testing Tips

1. **Always configure email first** - Test password reset features require working email
2. **Use different browsers/incognito** - Test multiple concurrent users
3. **Monitor logs** - Check Django console for OTP codes if emails fail
4. **Check database** - Use Django admin to verify user status changes
5. **Test edge cases** - Expired tokens, invalid data, permission errors

---

## Common Issues

| Issue                      | Solution                                                     |
| -------------------------- | ------------------------------------------------------------ |
| Email not sending          | Check EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in settings.py |
| OTP always invalid         | Verify exact OTP from email/database                         |
| Admin endpoints return 403 | Ensure user has is_staff=True                                |
| Token invalid              | Ensure spaces around "Token" in Authorization header         |
| CORS errors                | Check CORS_ALLOWED_ORIGINS in settings.py                    |
