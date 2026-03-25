#!/usr/bin/env python
"""
Quick Setup Script for Email OTP & Admin Approval System

This script helps with initial setup of the authentication system.
Run: python setup_auth.py
"""

import os
import sys
import django
from pathlib import Path

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
sys.path.insert(0, str(Path(__file__).resolve().parent / 'app'))

django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

def create_admin_user():
    """Create admin user if it doesn't exist"""
    if User.objects.filter(username='admin').exists():
        print("✓ Admin user already exists")
        return
    
    print("\nCreating admin user...")
    admin = User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    
    # Create UserProfile for admin
    UserProfile.objects.create(
        user=admin,
        approval_status='approved',
        is_approved=True
    )
    
    print("✓ Admin user created successfully!")
    print("  Username: admin")
    print("  Password: admin123")
    print("  Email: admin@example.com")
    print("\n⚠️  IMPORTANT: Change this password immediately in production!")

def check_email_config():
    """Check if email is properly configured"""
    from django.conf import settings
    
    print("\n" + "="*50)
    print("EMAIL CONFIGURATION CHECK")
    print("="*50)
    
    email_config = {
        'EMAIL_BACKEND': settings.EMAIL_BACKEND,
        'EMAIL_HOST': settings.EMAIL_HOST,
        'EMAIL_PORT': settings.EMAIL_PORT,
        'EMAIL_USE_TLS': settings.EMAIL_USE_TLS,
        'EMAIL_HOST_USER': settings.EMAIL_HOST_USER,
        'DEFAULT_FROM_EMAIL': settings.DEFAULT_FROM_EMAIL,
    }
    
    print("\nCurrent Email Configuration:")
    for key, value in email_config.items():
        if key == 'EMAIL_HOST_USER':
            value = '***HIDDEN***' if value != 'your-email@gmail.com' else value
        print(f"  {key}: {value}")
    
    if settings.EMAIL_HOST_USER == 'your-email@gmail.com':
        print("\n⚠️  EMAIL NOT CONFIGURED!")
        print("Please update EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in settings.py")
        return False
    
    print("\n✓ Email appears to be configured")
    return True

def run_migrations():
    """Run database migrations"""
    print("\n" + "="*50)
    print("RUNNING MIGRATIONS")
    print("="*50)
    
    from django.core.management import call_command
    try:
        call_command('makemigrations', 'app2')
        print("✓ Migrations created")
        call_command('migrate')
        print("✓ Migrations applied")
        return True
    except Exception as e:
        print(f"✗ Migration error: {str(e)}")
        return False

def test_models():
    """Test if models are working"""
    print("\n" + "="*50)
    print("TESTING MODELS")
    print("="*50)
    
    try:
        user_count = User.objects.count()
        profile_count = UserProfile.objects.count()
        
        print(f"✓ Users in database: {user_count}")
        print(f"✓ User profiles in database: {profile_count}")
        return True
    except Exception as e:
        print(f"✗ Model error: {str(e)}")
        return False

def main():
    """Run all setup tasks"""
    print("\n" + "="*50)
    print("AUTHENTICATION SYSTEM SETUP")
    print("="*50)
    
    # Check email config
    email_ok = check_email_config()
    
    # Run migrations
    if not run_migrations():
        print("\n✗ Setup failed - could not run migrations")
        return False
    
    # Test models
    if not test_models():
        print("\n✗ Setup failed - models not working")
        return False
    
    # Create admin user
    try:
        create_admin_user()
    except Exception as e:
        print(f"✗ Could not create admin user: {str(e)}")
        return False
    
    print("\n" + "="*50)
    print("SETUP COMPLETE!")
    print("="*50)
    
    print("\nNext Steps:")
    print("1. Update EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in app/settings.py")
    print("2. Run: python manage.py runserver")
    print("3. Admin panel: http://localhost:8000/admin/")
    print("4. Login with admin / admin123")
    
    if not email_ok:
        print("\n⚠️  Configure email before testing password reset features!")
    
    return True

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)
