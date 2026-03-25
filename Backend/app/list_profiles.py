#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

print("=" * 60)
print("User List with Profile IDs")
print("=" * 60)
for profile in UserProfile.objects.all():
    user = profile.user
    print(f"Profile ID: {profile.id}, User ID: {user.id}, Username: {user.username}")
