#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

user = User.objects.filter(is_staff=True).first()
if user:
    UserProfile.objects.get_or_create(
        user=user,
        defaults={'approval_status': 'approved', 'is_approved': True}
    )
    print(f"✅ UserProfile created for {user.username}!")
else:
    print("❌ No admin user found")
