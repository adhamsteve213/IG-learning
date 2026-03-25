# Email OTP & Admin Approval System - Setup Checklist

## ✅ Pre-Setup Requirements

- [ ] Django 5.2+ installed
- [ ] MySQL database connected
- [ ] Python 3.8+ installed
- [ ] pip packages available

---

## 🔧 Setup Steps (In Order)

### Step 1: Email Configuration

- [ ] Read email provider documentation (Gmail/SendGrid/AWS SES)
- [ ] Generate API key or app password
- [ ] Open `Backend/app/app/settings.py`
- [ ] Update `EMAIL_HOST_USER` (your email)
- [ ] Update `EMAIL_HOST_PASSWORD` (app password)
- [ ] Update `DEFAULT_FROM_EMAIL`
- [ ] (Optional) Update `EMAIL_HOST` if using different provider

### Step 2: Install Dependencies

```bash
cd Backend/app
pip install -r requirements.txt  # If exists
# Or manually:
pip install django-cors-headers
```

- [ ] Installed all required packages

### Step 3: Database Migrations

```bash
cd Backend/app
python manage.py makemigrations app2
python manage.py migrate
```

- [ ] Migrations created successfully
- [ ] Migrations applied to database
- [ ] No errors in console

### Step 4: Create Admin User

```bash
python manage.py createsuperuser
```

- [ ] Admin user created
- [ ] Confirmed username and password
- [ ] Email address set for admin

### Step 5: Test Database Connection

```bash
python manage.py shell
```

```python
from django.contrib.auth.models import User
User.objects.all()  # Should work
```

- [ ] No database connection errors
- [ ] Can query User objects

### Step 6: Run Setup Script (Optional)

```bash
python app/setup_auth.py
```

- [ ] Script runs without errors
- [ ] Admin user verified
- [ ] Models working correctly

### Step 7: Start Django Server

```bash
python manage.py runserver
```

- [ ] Server starts on port 8000
- [ ] No errors in console
- [ ] Ready for requests

---

## 📋 Feature Testing Checklist

### User Registration

- [ ] POST /api/auth/register/ works
- [ ] User created in database
- [ ] UserProfile created with pending status
- [ ] Admin receives notification email
- [ ] Response includes user_id and username

### Admin Approval

- [ ] GET /api/auth/pending-users/ shows new users
- [ ] POST /api/auth/approve-user/<id>/ works
- [ ] User receives approval email
- [ ] approval_status changed to 'approved'
- [ ] User now can login

### User Login

- [ ] POST /api/auth/login/ works for approved user
- [ ] Returns token in response
- [ ] Rejected users get error message
- [ ] Pending users get "waiting for approval" message
- [ ] Invalid credentials return 401

### User Rejection

- [ ] POST /api/auth/reject-user/<id>/ works
- [ ] approval_status changed to 'rejected'
- [ ] User receives rejection email with reason
- [ ] User cannot login (sees rejection message)

### Forgot Password

- [ ] POST /api/auth/forgot-password/ sends OTP
- [ ] Email received with 6-digit code
- [ ] OTP created in database
- [ ] OTP expires after 10 minutes

### OTP Verification

- [ ] POST /api/auth/verify-otp/ verifies code
- [ ] Invalid OTP returns 401
- [ ] Expired OTP returns 400
- [ ] Valid OTP marks is_verified=True

### Password Reset

- [ ] POST /api/auth/reset-password/ updates password
- [ ] New password works for login
- [ ] Old password no longer works
- [ ] OTP deleted after successful reset

### Logout

- [ ] POST /api/auth/logout/ works
- [ ] Token becomes invalid
- [ ] User needs to login again

---

## 🌐 Admin Panel Setup

- [ ] Access http://localhost:8000/admin/
- [ ] Login with admin credentials
- [ ] Navigate to "User Profiles" section
- [ ] See registered users and their approval status
- [ ] Click user to change approval_status
- [ ] See OTP Verification records
- [ ] Understand the admin interface

---

## 📱 Frontend Integration

### For Next.js/React:

- [ ] Create Register page with form
- [ ] Create Login page with form
- [ ] Create Forgot Password page
- [ ] Create OTP verification page
- [ ] Create Password Reset page
- [ ] Implement error handling for 403 responses
- [ ] Store token in localStorage
- [ ] Include token in API requests
- [ ] Add logout functionality
- [ ] Redirect based on user status

### Example Integration:

- [ ] Use fetch() or axios for API calls
- [ ] Handle loading states
- [ ] Display error messages
- [ ] Show success confirmations
- [ ] Manage user session with token

---

## 🔐 Security Verification

- [ ] Email credentials not hardcoded (use environment variables)
- [ ] Password requirements working (minimum 8 chars)
- [ ] OTP expires correctly (10 minutes)
- [ ] Only admin can approve/reject (IsAdminUser permission)
- [ ] Token auth working for protected routes
- [ ] CORS configured for frontend origin
- [ ] No debug mode in production
- [ ] Secret key not exposed

---

## 📊 API Endpoints Verification

### Registration

- [ ] `POST /api/auth/register/` returns 201
- [ ] `POST /api/auth/register/` validates email uniqueness
- [ ] `POST /api/auth/register/` validates password match

### Authentication

- [ ] `POST /api/auth/login/` returns token
- [ ] `POST /api/auth/login/` checks approval status
- [ ] `POST /api/auth/logout/` invalidates token

### Admin

- [ ] `GET /api/auth/pending-users/` requires admin token
- [ ] `POST /api/auth/approve-user/<id>/` requires admin
- [ ] `POST /api/auth/reject-user/<id>/` requires admin

### Password Reset

- [ ] `POST /api/auth/forgot-password/` sends email
- [ ] `POST /api/auth/verify-otp/` checks expiration
- [ ] `POST /api/auth/reset-password/` validates OTP

---

## 📧 Email Testing

### Send Test Email

```bash
python manage.py shell
```

```python
from django.core.mail import send_mail
from django.conf import settings

send_mail(
    'Test Subject',
    'Test Message',
    settings.DEFAULT_FROM_EMAIL,
    ['test@example.com'],
)
```

- [ ] Email received successfully
- [ ] Email comes from correct address
- [ ] No errors in console

### Test with Registration

- [ ] Register new user
- [ ] Receive admin notification email
- [ ] Approve user
- [ ] Receive approval email
- [ ] Request password reset
- [ ] Receive OTP email

---

## 🔍 Database Verification

### Check Models

```bash
python manage.py dbshell
```

```sql
SHOW TABLES;  -- Should include app2_userprofile, app2_otpverification
DESCRIBE app2_userprofile;
DESCRIBE app2_otpverification;
```

- [ ] UserProfile table exists
- [ ] OTPVerification table exists
- [ ] All columns present

### Check Data

```python
from app2.models import UserProfile, OTPVerification
UserProfile.objects.all()  # See all users
OTPVerification.objects.all()  # See all OTPs
```

- [ ] Can query UserProfile
- [ ] Can query OTPVerification
- [ ] Data correctly stored

---

## 📝 Documentation Check

- [ ] Read QUICK_START.md
- [ ] Read IMPLEMENTATION_GUIDE.md
- [ ] Read API_TESTING_GUIDE.md
- [ ] Understand all endpoints
- [ ] Understand error responses
- [ ] Know how to test each feature

---

## 🚀 Production Checklist

- [ ] EMAIL_HOST_PASSWORD stored in environment variable
- [ ] DEBUG = False
- [ ] ALLOWED_HOSTS configured
- [ ] SECRET_KEY changed and secured
- [ ] CORS_ALLOWED_ORIGINS updated for frontend URL
- [ ] Email service properly configured
- [ ] Database backed up
- [ ] Error logging enabled
- [ ] Rate limiting configured (already in settings)
- [ ] HTTPS enabled (if applicable)

---

## 🎉 Completion Checklist

- [ ] All setup steps completed
- [ ] All features tested
- [ ] Admin can approve/reject users
- [ ] Users can reset password with OTP
- [ ] Emails sending correctly
- [ ] Frontend ready for integration
- [ ] Documentation reviewed
- [ ] No errors in logs
- [ ] All endpoints working
- [ ] Ready for deployment!

---

## 📞 Troubleshooting Quick Links

### Emails not working?

→ Check IMPLEMENTATION_GUIDE.md "Email Configuration" section

### Admin endpoints not working?

→ Check API_TESTING_GUIDE.md "Admin Approval Endpoints" section

### OTP issues?

→ Check IMPLEMENTATION_GUIDE.md "Troubleshooting" section

### Database errors?

→ Check QUICK_START.md "Troubleshooting" section

### Need examples?

→ Check API_TESTING_GUIDE.md for complete curl examples

---

**Status:** Ready to Begin Setup
**Last Updated:** December 18, 2025
**Estimated Setup Time:** 15-30 minutes (including email configuration)
