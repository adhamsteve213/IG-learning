# Environment Variables Setup Guide

## Overview

This guide shows how to securely configure your Email OTP system using environment variables.

---

## 📄 Create `.env` File

Create a file named `.env` in your `Backend/app` directory:

```
# Email Configuration
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=your-email@gmail.com

# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=False

# Database (if using environment variables)
DB_NAME=IG
DB_USER=root
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=3306

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

---

## 🔧 Update `settings.py`

Install python-dotenv:

```bash
pip install python-dotenv
```

Add this to the top of `Backend/app/app/settings.py`:

```python
from pathlib import Path
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

# ... rest of settings ...

# Email Configuration (from .env)
EMAIL_BACKEND = os.getenv(
    'EMAIL_BACKEND',
    'django.core.mail.backends.console.EmailBackend'
)
EMAIL_HOST = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = int(os.getenv('EMAIL_PORT', 587))
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'True') == 'True'
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD')
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL')

# Django Security
SECRET_KEY = os.getenv('SECRET_KEY', 'django-insecure-...')
DEBUG = os.getenv('DEBUG', 'False') == 'True'

# Database Configuration
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': os.getenv('DB_NAME', 'IG'),
        'USER': os.getenv('DB_USER', 'root'),
        'PASSWORD': os.getenv('DB_PASSWORD', ''),
        'HOST': os.getenv('DB_HOST', 'localhost'),
        'PORT': os.getenv('DB_PORT', '3306'),
    }
}

# CORS Configuration
CORS_ALLOWED_ORIGINS = os.getenv(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:3000'
).split(',')

# ... rest of settings ...
```

---

## 🔑 Email Provider Credentials

### Gmail

1. Go to https://myaccount.google.com/apppasswords
2. Select Mail and Windows (or your device)
3. Generate App Password
4. Copy the 16-character password

**.env:**

```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=xxxx xxxx xxxx xxxx
```

### SendGrid

1. Get API key from https://app.sendgrid.com/settings/api_keys
2. Install: `pip install django-sendgrid-v5`

**.env:**

```
EMAIL_BACKEND=sendgrid_backend.SendgridBackend
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Update settings.py:**

```python
EMAIL_BACKEND = 'sendgrid_backend.SendgridBackend'
SENDGRID_API_KEY = os.getenv('SENDGRID_API_KEY')
```

### AWS SES

1. Get AWS Access Key ID and Secret Access Key
2. Install: `pip install django-ses`

**.env:**

```
EMAIL_BACKEND=django_ses.SESBackend
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_SES_REGION_NAME=us-east-1
```

**Update settings.py:**

```python
EMAIL_BACKEND = 'django_ses.SESBackend'
AWS_ACCESS_KEY_ID = os.getenv('AWS_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = os.getenv('AWS_SECRET_ACCESS_KEY')
AWS_SES_REGION_NAME = os.getenv('AWS_SES_REGION_NAME', 'us-east-1')
```

### Office 365 / Outlook

**.env:**

```
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@company.com
EMAIL_HOST_PASSWORD=your-password
```

### Mailgun

1. Get API Key from Mailgun dashboard
2. Install: `pip install django-anymail`

**.env:**

```
ANYMAIL_MAILGUN_API_KEY=key-xxxxxxxxxxxxxxxxxxxxxxxx
ANYMAIL_MAILGUN_SENDER_DOMAIN=mg.yourdomain.com
```

---

## 🚀 Production Environment Variables

Create `.env.production`:

```
# Security (Generate with: python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())")
SECRET_KEY=your-very-long-random-secret-key-here

DEBUG=False

# Email (use production email service)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=noreply@yourdomain.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@yourdomain.com

# Database (use production database)
DB_NAME=production_db
DB_USER=prod_user
DB_PASSWORD=strong-password-here
DB_HOST=production-db-server.com
DB_PORT=3306

# CORS (only your frontend)
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Allowed Hosts
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
```

**Usage:**

```bash
# Development
python manage.py runserver

# Production
set DJANGO_ENV=production
python manage.py runserver
```

---

## 🔐 `.gitignore` Configuration

Add to `.gitignore` to prevent committing secrets:

```
# Environment variables
.env
.env.local
.env.*.local
.env.production

# IDE
.vscode/
.idea/
*.swp
*.swo

# Python
__pycache__/
*.py[cod]
*$py.class
*.egg-info/
dist/
build/

# Django
db.sqlite3
*.log
/media/
/staticfiles/

# OS
.DS_Store
Thumbs.db
```

---

## 📱 Example Complete Setup

### 1. Create Files:

**Backend/app/.env**

```
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=yourname@gmail.com
EMAIL_HOST_PASSWORD=xxxx xxxx xxxx xxxx
DEFAULT_FROM_EMAIL=yourname@gmail.com
SECRET_KEY=django-insecure-your-secret-key
DEBUG=True
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

### 2. Update settings.py:

```python
from dotenv import load_dotenv
load_dotenv()

EMAIL_BACKEND = os.getenv('EMAIL_BACKEND')
EMAIL_HOST = os.getenv('EMAIL_HOST')
EMAIL_PORT = int(os.getenv('EMAIL_PORT'))
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS') == 'True'
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD')
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL')
SECRET_KEY = os.getenv('SECRET_KEY')
DEBUG = os.getenv('DEBUG') == 'True'
CORS_ALLOWED_ORIGINS = os.getenv('CORS_ALLOWED_ORIGINS').split(',')
```

### 3. Test:

```bash
python manage.py shell
import os
from dotenv import load_dotenv
load_dotenv()
print(os.getenv('EMAIL_HOST_USER'))  # Should print your email
```

---

## 🐳 Docker Environment Variables

If using Docker, create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  web:
    build: .
    command: python manage.py runserver 0.0.0.0:8000
    ports:
      - "8000:8000"
    environment:
      - DEBUG=False
      - EMAIL_HOST=${EMAIL_HOST}
      - EMAIL_HOST_USER=${EMAIL_HOST_USER}
      - EMAIL_HOST_PASSWORD=${EMAIL_HOST_PASSWORD}
      - DB_NAME=${DB_NAME}
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_HOST=db
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=${DB_PASSWORD}
      - MYSQL_DATABASE=${DB_NAME}
```

Run with:

```bash
docker-compose up
```

---

## ⚠️ Security Best Practices

### DO:

✅ Store `.env` in `.gitignore`
✅ Use strong, unique passwords
✅ Rotate API keys regularly
✅ Use app-specific passwords (not account password)
✅ Limit email service permissions
✅ Use HTTPS in production
✅ Keep environment variables secret

### DON'T:

❌ Commit `.env` to git
❌ Share credentials in messages
❌ Use same password for multiple services
❌ Log sensitive information
❌ Store credentials in code
❌ Leave DEBUG=True in production
❌ Use generic/weak passwords

---

## 🧪 Test Environment Variables

Create test script:

```python
# test_env.py
import os
from dotenv import load_dotenv

load_dotenv()

print("Email Configuration:")
print(f"  EMAIL_HOST: {os.getenv('EMAIL_HOST')}")
print(f"  EMAIL_PORT: {os.getenv('EMAIL_PORT')}")
print(f"  EMAIL_HOST_USER: {os.getenv('EMAIL_HOST_USER')}")
print(f"  DEFAULT_FROM_EMAIL: {os.getenv('DEFAULT_FROM_EMAIL')}")

print("\nDatabase Configuration:")
print(f"  DB_NAME: {os.getenv('DB_NAME')}")
print(f"  DB_HOST: {os.getenv('DB_HOST')}")

print("\nDjango Configuration:")
print(f"  SECRET_KEY: {os.getenv('SECRET_KEY')[:20]}...")
print(f"  DEBUG: {os.getenv('DEBUG')}")

print("\nCORS Configuration:")
print(f"  CORS_ALLOWED_ORIGINS: {os.getenv('CORS_ALLOWED_ORIGINS')}")
```

Run:

```bash
python test_env.py
```

---

## 📚 References

- [Django environment variables documentation](https://docs.djangoproject.com/en/5.2/howto/deployment/)
- [python-dotenv documentation](https://github.com/thestonemason/python-dotenv)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [SendGrid Setup](https://docs.sendgrid.com/for-developers/sending-email/quickstart-python)
- [AWS SES Setup](https://docs.aws.amazon.com/ses/latest/dg/setting-up.html)

---

**Last Updated:** December 18, 2025
**Version:** 1.0
