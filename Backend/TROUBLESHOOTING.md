# 🔧 Troubleshooting & Error Solutions

## Common Setup Errors & Fixes

---

## 📧 Email Configuration Issues

### Error: "SMTPAuthenticationError"

**Problem:** Email credentials are incorrect

**Solution:**

1. For Gmail: Use App Password (not regular password)
   - Go to https://myaccount.google.com/apppasswords
   - Generate new password
   - Copy exactly (includes spaces)
2. Check settings.py:

```python
EMAIL_HOST_USER = 'your-email@gmail.com'  # Must match your email
EMAIL_HOST_PASSWORD = 'xxxx xxxx xxxx xxxx'  # Must be app password
```

3. Test credentials:

```bash
python manage.py shell
from django.core.mail import send_mail
from django.conf import settings
send_mail('Test', 'Test', settings.DEFAULT_FROM_EMAIL, ['recipient@example.com'])
```

---

### Error: "SMTPException: SMTP AUTH extension not supported"

**Problem:** Wrong port or TLS setting

**Solution:**

```python
# Should be:
EMAIL_PORT = 587
EMAIL_USE_TLS = True

# NOT:
EMAIL_PORT = 465  # This uses SSL, not TLS
EMAIL_USE_TLS = False
```

---

### Error: "Connection refused" or "timeout"

**Problem:** Email server unreachable

**Solution:**

1. Check internet connection
2. Verify EMAIL_HOST is correct:

   - Gmail: `smtp.gmail.com`
   - Office 365: `smtp.office365.com`
   - SendGrid: `smtp.sendgrid.net`

3. Check firewall/proxy settings
4. Use different email provider

---

### Emails Not Sending (No Error)

**Problem:** Settings configured but emails don't arrive

**Solution:**

1. Check email in settings.py is correct
2. Verify recipient email address is valid
3. Check spam folder
4. Enable "Less secure apps" (if Gmail):

   - Go to https://myaccount.google.com/lesssecureapps
   - Or use App Password instead

5. Check Django logs:

```bash
python manage.py runserver 2>&1 | grep -i email
```

---

## 🗄️ Database Issues

### Error: "django.db.utils.OperationalError: (1045, \"Access denied for user\")"

**Problem:** MySQL credentials wrong

**Solution:**

```python
# Check in settings.py:
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'IG',           # Database name
        'USER': 'root',         # MySQL user
        'PASSWORD': 'Mms183121!',  # MySQL password
        'HOST': 'localhost',    # MySQL host
        'PORT': '3306',         # MySQL port
    }
}
```

Verify with MySQL:

```bash
mysql -u root -p
# Enter password: Mms183121!
# Then: SHOW DATABASES;
```

---

### Error: "table doesn't exist"

**Problem:** Migrations not applied

**Solution:**

```bash
python manage.py makemigrations app2
python manage.py migrate
# Verify with:
python manage.py showmigrations app2
```

---

### Error: "Duplicate entry for key"

**Problem:** User already exists in database

**Solution:**

1. Use different username/email
2. Or delete existing user:

```bash
python manage.py shell
from django.contrib.auth.models import User
User.objects.filter(username='existing_user').delete()
```

---

## 🔐 Authentication Issues

### Error: "Invalid token" or "401 Unauthorized"

**Problem:** Token not sent or expired

**Solution:**

1. Make sure you copied full token from login response
2. Include in header correctly:

```bash
# Correct:
Authorization: Token abc123def456...

# Wrong:
Authorization: abc123def456...
Authorization: Bearer abc123def456...
```

3. Verify token exists in database:

```bash
python manage.py shell
from rest_framework.authtoken.models import Token
Token.objects.all()
```

---

### Error: "Credentials not provided" or "403 Forbidden"

**Problem:** Admin endpoint accessed without admin token

**Solution:**

1. Login with admin account first:

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "your-admin-password"}'
```

2. Use returned token in header:

```bash
Authorization: Token <admin-token-here>
```

3. Verify user is admin:

```bash
python manage.py shell
from django.contrib.auth.models import User
admin = User.objects.get(username='admin')
print(admin.is_staff)  # Should be True
```

---

### Error: "User account has been rejected"

**Problem:** Trying to login with rejected account

**Solution:**

1. Request admin to re-approve
2. Or register new account
3. Check UserProfile status:

```bash
python manage.py shell
from app2.models import UserProfile
profile = UserProfile.objects.get(user__username='username')
print(profile.approval_status)  # Should be 'approved'
```

---

### Error: "Your account is pending admin approval"

**Problem:** Account not yet approved

**Solution:**

1. Wait for admin to approve
2. Admin can check pending users:

```bash
curl -X GET http://localhost:8000/api/auth/pending-users/ \
  -H "Authorization: Token <admin-token>"
```

3. Admin approves:

```bash
curl -X POST http://localhost:8000/api/auth/approve-user/2/ \
  -H "Authorization: Token <admin-token>"
```

---

## 🔄 OTP & Password Reset Issues

### Error: "OTP has expired"

**Problem:** More than 10 minutes passed since OTP was sent

**Solution:**

1. Request new OTP:

```bash
curl -X POST http://localhost:8000/api/auth/forgot-password/ \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

2. Use new OTP immediately (valid for 10 minutes)

---

### Error: "Invalid OTP"

**Problem:** Wrong OTP entered

**Solution:**

1. Check email for correct OTP code
2. Copy exact 6 digits (no spaces)
3. Example valid: `458291`
4. Request new OTP if it's been more than 10 minutes

---

### Error: "OTP has not been verified yet"

**Problem:** Trying to reset password without verifying OTP first

**Solution:**

1. Verify OTP first:

```bash
curl -X POST http://localhost:8000/api/auth/verify-otp/ \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "otp": "123456"}'
```

2. Then reset password:

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "otp": "123456",
    "new_password": "NewPass456!",
    "confirm_password": "NewPass456!"
  }'
```

---

### Error: "Passwords do not match"

**Problem:** new_password and confirm_password don't match

**Solution:**
Make sure they're exactly the same:

```bash
curl -X POST http://localhost:8000/api/auth/reset-password/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "otp": "123456",
    "new_password": "NewPassword123!",
    "confirm_password": "NewPassword123!"  # Must match exactly
  }'
```

---

### Error: "Password must be at least 8 characters"

**Problem:** Password too short

**Solution:**
Use password with minimum 8 characters:

```bash
"new_password": "AtLeast8Chars!"  # Good
"new_password": "Short1!"         # Bad (only 8 chars including special)
```

---

## 🌐 CORS Issues

### Error: "Cross-Origin Request Blocked"

**Problem:** Frontend and backend on different origins

**Solution:**
Add frontend URL to settings.py:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",     # Development
    "https://yourdomain.com",    # Production
]
```

Ensure package installed:

```bash
pip install django-cors-headers
```

And middleware added to settings.py:

```python
MIDDLEWARE = [
    ...
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    ...
]
```

---

## 📍 Migration Issues

### Error: "No such table: app2_userprofile"

**Problem:** Migrations not applied

**Solution:**

```bash
python manage.py migrate app2
```

Check status:

```bash
python manage.py showmigrations app2
```

---

### Error: "Conflicting migrations"

**Problem:** Multiple migration files created

**Solution:**

```bash
python manage.py migrate app2 zero  # Rollback
python manage.py makemigrations app2
python manage.py migrate app2
```

---

### Error: "migration already applied"

**Problem:** Trying to apply migration twice

**Solution:**

```bash
python manage.py migrate --fake app2 MIGRATION_NAME  # Mark as applied
# OR
python manage.py migrate  # Skip if already done
```

---

## 🧪 Testing Issues

### Error: "Connection refused" when testing

**Problem:** Django server not running

**Solution:**

```bash
# In another terminal:
python manage.py runserver
# Then test in another terminal
```

---

### Error: "404 Not Found" on endpoints

**Problem:** URLs not configured correctly

**Solution:**
Check app/urls.py has all endpoints:

```python
path('api/auth/register/', views.register_user, name='register'),
path('api/auth/login/', views.login_user, name='login'),
# ... etc
```

---

### Error: "TypeError: register_user() got an unexpected keyword argument"

**Problem:** View function signature wrong

**Solution:**
All views must accept `request`:

```python
@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):  # Must have 'request' parameter
    # ...
```

---

## 🔍 Debug Mode

### Enable Verbose Logging:

```python
# In settings.py
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': 'DEBUG',
        },
    },
}
```

### Check Queries:

```bash
python manage.py shell
from django.db import connection
from django.test.utils import CaptureQueriesContext

with CaptureQueriesContext(connection) as context:
    # Run your code
    pass

for query in context:
    print(query['sql'])
```

---

## 🆘 Getting More Help

### Check Django Logs:

```bash
python manage.py runserver 2>&1 | tee debug.log
```

### Check Database:

```bash
python manage.py dbshell
SHOW TABLES;
DESCRIBE app2_userprofile;
SELECT * FROM app2_userprofile;
```

### Check Models:

```bash
python manage.py shell
from app2.models import UserProfile, OTPVerification
UserProfile.objects.all()
OTPVerification.objects.all()
```

### Verify Email Setup:

```bash
python manage.py shell
from django.core.mail import send_mail
from django.conf import settings
print(f"EMAIL_HOST: {settings.EMAIL_HOST}")
print(f"EMAIL_PORT: {settings.EMAIL_PORT}")
print(f"EMAIL_USE_TLS: {settings.EMAIL_USE_TLS}")
print(f"EMAIL_HOST_USER: {settings.EMAIL_HOST_USER}")
# Try sending test email
send_mail('Test', 'Test Message', settings.DEFAULT_FROM_EMAIL, ['test@example.com'])
```

---

## 📋 Quick Reference

| Issue            | Command                                                | Expected             |
| ---------------- | ------------------------------------------------------ | -------------------- |
| Check migrations | `python manage.py showmigrations app2`                 | All have `[X]`       |
| Check models     | `python manage.py shell` → `UserProfile.objects.all()` | No error             |
| Check email      | Send test → Check inbox/spam                           | Email received       |
| Check admin      | `curl /api/auth/pending-users/` with admin token       | JSON list            |
| Check token      | Check Authorization header                             | `Token xxxxx` format |
| Check CORS       | Open browser console                                   | No CORS error        |

---

## 🎯 Most Common Issues & Fixes

### #1: Email not sending

- ✅ Update EMAIL_HOST_PASSWORD
- ✅ Use Gmail App Password (not account password)
- ✅ Check spam folder
- ✅ Enable "Less secure apps"

### #2: Users can't login

- ✅ Check UserProfile.approval_status = 'approved'
- ✅ Verify user exists in database
- ✅ Check password is correct

### #3: Admin endpoints returning 403

- ✅ Login with admin account first
- ✅ Use returned token
- ✅ Verify user.is_staff = True

### #4: OTP not working

- ✅ Copy exact 6 digits from email
- ✅ OTP only valid for 10 minutes
- ✅ Request new OTP if expired

### #5: Migrations not applied

- ✅ Run `python manage.py migrate app2`
- ✅ Check database has tables
- ✅ Verify with `python manage.py showmigrations app2`

---

## 📞 Need More Help?

1. Check **IMPLEMENTATION_GUIDE.md** for detailed docs
2. Check **API_TESTING_GUIDE.md** for examples
3. Check **SETUP_CHECKLIST.md** for step-by-step guide
4. Check **ENV_SETUP_GUIDE.md** for email config
5. Review code comments in **views.py** and **models.py**

---

**Last Updated:** December 18, 2025
**Version:** 1.0
