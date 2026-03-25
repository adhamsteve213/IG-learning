#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User

# Get the admin user
admin_user = User.objects.filter(username='ahmedfawzy').first()

if admin_user:
    # Make them superuser with all permissions
    admin_user.is_staff = True
    admin_user.is_superuser = True
    admin_user.save()
    print(f"✅ {admin_user.username} is now a SUPERUSER!")
    print(f"   - is_staff: {admin_user.is_staff}")
    print(f"   - is_superuser: {admin_user.is_superuser}")
else:
    print("❌ Admin user 'ahmedfawzy' not found")
