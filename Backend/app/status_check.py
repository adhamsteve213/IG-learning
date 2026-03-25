#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile

print("=== Database Status ===\n")

# Check pending users
pending = UserProfile.objects.filter(approval_status='pending')
print(f"Pending Users ({pending.count()}):")
for p in pending:
    user = p.user
    print(f"  ID: {p.id}, Username: {user.username}, Email: {user.email}, Is Staff: {user.is_staff}")

# Check approved users
approved = UserProfile.objects.filter(approval_status='approved')
print(f"\nApproved Users ({approved.count()}):")
for p in approved:
    user = p.user
    print(f"  ID: {p.id}, Username: {user.username}, Email: {user.email}, Is Staff: {user.is_staff}")

print("\n=== Admin Token ===")
admin_user = User.objects.filter(is_staff=True).first()
if admin_user:
    from rest_framework.authtoken.models import Token
    token, _ = Token.objects.get_or_create(user=admin_user)
    print(f"Admin: {admin_user.username}")
    print(f"Token: {token.key}")
