#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

print("=== User Staff Status ===")
for user in User.objects.all():
    print(f"  {user.username}: is_staff={user.is_staff}, has_profile={hasattr(user, 'profile')}")

print("\n=== Profile Info ===")
for profile in UserProfile.objects.all():
    print(f"  {profile.user.username}: approval={profile.approval_status}, profile.is_approved={profile.is_approved}")
