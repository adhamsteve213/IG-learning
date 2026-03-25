#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from app2.models import UserProfile
import json

# Get admin token
admin_user = User.objects.filter(is_staff=True).first()
if admin_user:
    token, created = Token.objects.get_or_create(user=admin_user)
    print(f"Admin Token: {token.key}")

# Check pending users
pending = UserProfile.objects.filter(approval_status='pending')
print(f"\nTotal pending users: {pending.count()}")

for profile in pending:
    print(f"  ID: {profile.id}, User: {profile.user.username}, Email: {profile.user.email}")

# Simulate what the serializer returns
from app2.serializers import UserProfileDetailSerializer
if pending.exists():
    serializer = UserProfileDetailSerializer(pending.first())
    print(f"\nSerialized data:\n{json.dumps(serializer.data, indent=2, default=str)}")
