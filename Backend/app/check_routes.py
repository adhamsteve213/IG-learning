#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from rest_framework.routers import DefaultRouter
from app2.views import PasswordResetViewSet, UserProfileViewSet

# Check what routes are generated
router = DefaultRouter()
router.register(r'password-reset', PasswordResetViewSet, basename='password-reset')
router.register(r'profiles', UserProfileViewSet, basename='profile')

print("Generated URL patterns:")
for pattern in router.urls:
    print(f"  {pattern.pattern}")
