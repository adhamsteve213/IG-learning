#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

# Create a new test user
test_user, created = User.objects.get_or_create(
    username='testpending',
    defaults={
        'email': 'testpending@example.com',
        'first_name': 'Test',
        'last_name': 'Pending'
    }
)

if created:
    test_user.set_password('TestPass123!')
    test_user.save()
    print(f"Created user: {test_user.username}")
else:
    print(f"User already exists: {test_user.username}")

# Create or update profile to pending
profile, created = UserProfile.objects.get_or_create(
    user=test_user,
    defaults={
        'approval_status': 'pending',
        'is_approved': False
    }
)

if not created:
    profile.approval_status = 'pending'
    profile.is_approved = False
    profile.save()

print(f"Profile: {profile}")
print(f"  ID: {profile.id}")
print(f"  Status: {profile.approval_status}")
print(f"  Approved: {profile.is_approved}")
