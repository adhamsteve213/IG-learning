# Email OTP Verification & Admin Approval System - Implementation Guide

## Overview

This guide explains how to set up and use the email OTP verification system for password reset and admin approval system for user sign-ups.

## Features Implemented

### 1. **User Registration with Admin Approval**

- Users can register but accounts remain pending until admin approval
- Admin receives notifications when new users register
- Admins can approve or reject users
- Users receive email notifications about their approval status

### 2. **Email OTP Verification for Password Reset**

- Users can request password reset via "Forgot Password"
- OTP (6-digit random code) is sent to registered email
- OTP expires after 10 minutes
- Users must verify OTP before resetting password
- Password reset only works with verified OTP

### 3. **Admin Dashboard**

- View all pending user approvals
- Approve or reject users with optional reasons
- Automated email notifications

---

## Setup Instructions

### Step 1: Configure Email Settings

Edit [app/settings.py](app/settings.py) and update email configuration:

```python
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'  # or your email provider
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'  # Your email
EMAIL_HOST_PASSWORD = 'your-app-password'  # Use app-specific password
DEFAULT_FROM_EMAIL = 'your-email@gmail.com'
```

#### For Gmail:

1. Enable 2-factor authentication on your Gmail account
2. Go to https://myaccount.google.com/apppasswords
3. Generate an "App Password" for Mail
4. Use this app password in `EMAIL_HOST_PASSWORD` (not your regular password)

#### For Other Providers:

- **SendGrid**: Use your SendGrid API key
- **AWS SES**: Configure AWS credentials
- **Outlook/Office365**: Use your email and app password

### Step 2: Create Migrations

Run these commands in your backend directory:

```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 3: Create Super User (Admin)

```bash
python manage.py createsuperuser
```

This creates an admin account to approve/reject users.

### Step 4: Install Required Packages

```bash
pip install django-cors-headers
```

### Step 5: Update Django Admin

Add this to [app2/admin.py](app2/admin.py):

```python
from django.contrib import admin
from .models import UserProfile, OTPVerification

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'approval_status', 'is_approved', 'created_at')
    list_filter = ('approval_status', 'is_approved')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('created_at', 'updated_at', 'approved_at')

@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'email', 'is_verified', 'expires_at')
    list_filter = ('is_verified',)
    search_fields = ('user__username', 'email')
    readonly_fields = ('created_at', 'expires_at')
```

---

## API Endpoints

### Authentication Endpoints

#### 1. **User Registration**

```
POST /api/auth/register/

Request Body:
{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "StrongPassword123!",
    "password_confirm": "StrongPassword123!",
    "first_name": "John",
    "last_name": "Doe"
}

Response (201):
{
    "message": "Registration successful! Your account is pending admin approval.",
    "user_id": 1,
    "username": "john_doe",
    "email": "john@example.com"
}
```

#### 2. **User Login**

```
POST /api/auth/login/

Request Body:
{
    "username": "john_doe",
    "password": "StrongPassword123!"
}

Response (200 - if approved):
{
    "message": "Login successful!",
    "token": "abc123def456...",
    "user_id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
}

Response (403 - if pending):
{
    "error": "Your account is pending admin approval. Please wait."
}

Response (403 - if rejected):
{
    "error": "Your account has been rejected.",
    "reason": "Account does not meet requirements"
}
```

#### 3. **User Logout**

```
POST /api/auth/logout/
Header: Authorization: Token YOUR_TOKEN_HERE

Response (200):
{
    "message": "Logout successful!"
}
```

### Admin Approval Endpoints

#### 1. **Get Pending Users** (Admin Only)

```
GET /api/auth/pending-users/
Header: Authorization: Token ADMIN_TOKEN

Response (200):
{
    "count": 2,
    "users": [
        {
            "user_id": 1,
            "username": "john_doe",
            "email": "john@example.com",
            "first_name": "John",
            "last_name": "Doe",
            "created_at": "2025-12-18T10:30:00Z",
            "approval_status": "pending"
        }
    ]
}
```

#### 2. **Approve User** (Admin Only)

```
POST /api/auth/approve-user/<user_id>/
Header: Authorization: Token ADMIN_TOKEN

Request Body:
{
    "approved": true
}

Response (200):
{
    "message": "User approved successfully!",
    "user_id": 1,
    "username": "john_doe"
}
```

#### 3. **Reject User** (Admin Only)

```
POST /api/auth/reject-user/<user_id>/
Header: Authorization: Token ADMIN_TOKEN

Request Body:
{
    "rejection_reason": "Account does not meet requirements"
}

Response (200):
{
    "message": "User rejected successfully!",
    "user_id": 1,
    "username": "john_doe"
}
```

### Password Reset with OTP Endpoints

#### 1. **Request OTP** (Forgot Password)

```
POST /api/auth/forgot-password/

Request Body:
{
    "email": "john@example.com"
}

Response (200):
{
    "message": "OTP sent to your email. Valid for 10 minutes.",
    "email": "john@example.com"
}
```

#### 2. **Verify OTP**

```
POST /api/auth/verify-otp/

Request Body:
{
    "email": "john@example.com",
    "otp": "123456"
}

Response (200):
{
    "message": "OTP verified successfully. You can now reset your password.",
    "verification_token": "1_2",
    "email": "john@example.com"
}

Response (400):
{
    "error": "OTP has expired. Please request a new one."
}

Response (401):
{
    "error": "Invalid OTP."
}
```

#### 3. **Reset Password**

```
POST /api/auth/reset-password/

Request Body:
{
    "email": "john@example.com",
    "otp": "123456",
    "new_password": "NewPassword456!",
    "confirm_password": "NewPassword456!"
}

Response (200):
{
    "message": "Password reset successfully! You can now login with your new password.",
    "email": "john@example.com"
}
```

---

## Database Models

### UserProfile Model

Extended Django User model with approval status:

```python
- user: OneToOne relation to Django User
- approval_status: 'pending', 'approved', 'rejected'
- is_approved: Boolean for easy queries
- approved_by: Admin who approved/rejected
- approved_at: Timestamp of approval/rejection
- rejection_reason: Reason for rejection (if rejected)
- created_at: Account creation timestamp
- updated_at: Last update timestamp
```

### OTPVerification Model

Stores OTP for password reset:

```python
- user: OneToOne relation to Django User
- otp: 6-digit OTP code
- email: Email address OTP was sent to
- is_verified: Whether OTP was verified
- created_at: When OTP was created
- expires_at: When OTP expires (10 minutes)
```

---

## Frontend Integration Examples

### React/Next.js Example

#### Register Component:

```javascript
async function handleRegister(formData) {
  const response = await fetch("http://localhost:8000/api/auth/register/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      password_confirm: formData.password,
      first_name: formData.firstName,
      last_name: formData.lastName,
    }),
  });

  const data = await response.json();
  if (response.ok) {
    alert("Registration successful! Awaiting admin approval.");
  } else {
    alert("Error: " + JSON.stringify(data.errors));
  }
}
```

#### Login Component:

```javascript
async function handleLogin(username, password) {
  const response = await fetch("http://localhost:8000/api/auth/login/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();
  if (response.ok) {
    localStorage.setItem("token", data.token);
    // Redirect to dashboard
  } else if (response.status === 403) {
    alert("Error: " + data.error);
  }
}
```

#### Forgot Password Component:

```javascript
// Step 1: Request OTP
async function requestOTP(email) {
  const response = await fetch(
    "http://localhost:8000/api/auth/forgot-password/",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }
  );

  if (response.ok) {
    alert("OTP sent to your email");
    // Show OTP verification form
  }
}

// Step 2: Verify OTP
async function verifyOTP(email, otp) {
  const response = await fetch("http://localhost:8000/api/auth/verify-otp/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp }),
  });

  if (response.ok) {
    alert("OTP verified! Now enter your new password");
    // Show password reset form
  }
}

// Step 3: Reset Password
async function resetPassword(email, otp, newPassword) {
  const response = await fetch(
    "http://localhost:8000/api/auth/reset-password/",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        otp,
        new_password: newPassword,
        confirm_password: newPassword,
      }),
    }
  );

  if (response.ok) {
    alert("Password reset successful! Please login again.");
    // Redirect to login page
  }
}
```

---

## Admin Panel Integration

### View Pending Approvals:

```javascript
async function getPendingUsers(adminToken) {
  const response = await fetch(
    "http://localhost:8000/api/auth/pending-users/",
    {
      headers: {
        Authorization: `Token ${adminToken}`,
      },
    }
  );

  const data = await response.json();
  console.log(data.users); // Display in admin panel
}
```

### Approve User:

```javascript
async function approveUser(userId, adminToken) {
  const response = await fetch(
    `http://localhost:8000/api/auth/approve-user/${userId}/`,
    {
      method: "POST",
      headers: {
        Authorization: `Token ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ approved: true }),
    }
  );

  if (response.ok) {
    alert("User approved! Email notification sent.");
  }
}
```

---

## Security Considerations

1. **OTP Expiration**: OTP expires after 10 minutes for security
2. **Password Requirements**: Minimum 8 characters required
3. **Email Verification**: Only registered emails can reset passwords
4. **Admin Only**: Approval/rejection only available to admin users
5. **Token Authentication**: All protected endpoints require valid token
6. **Email Privacy**: System doesn't reveal if email exists (prevents user enumeration)

---

## Troubleshooting

### Emails Not Sending?

1. Check EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in settings.py
2. For Gmail, ensure you're using App Password (not regular password)
3. Check Django logs for error messages
4. Ensure 'Allow less secure apps' is enabled (if applicable)

### OTP Issues?

1. Ensure time sync between server and email service
2. Check OTP hasn't expired (10 minutes)
3. Verify exact OTP matches (including spaces)

### Admin Approval Not Working?

1. Ensure you're logged in as admin user (is_staff=True)
2. Check user has valid UserProfile record
3. Verify correct token is provided in Authorization header

---

## Files Created/Modified

- **New**: `app2/serializers.py` - Request/response serializers
- **Modified**: `app2/models.py` - Added UserProfile and OTPVerification models
- **Modified**: `app2/views.py` - All authentication logic
- **Modified**: `app/settings.py` - Email and CORS configuration
- **Modified**: `app/urls.py` - Authentication endpoints
