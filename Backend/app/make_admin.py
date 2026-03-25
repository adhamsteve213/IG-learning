import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User

# Make ahmedfawzy a superuser with staff privileges
username = 'ahmedfawzy'

try:
    user = User.objects.get(username=username)
    user.is_staff = True
    user.is_superuser = True
    user.save()
    print(f"✓ SUCCESS: {username} is now admin/staff")
    print(f"  - is_staff: {user.is_staff}")
    print(f"  - is_superuser: {user.is_superuser}")
    print(f"  - Profile approval: {user.profile.approval_status}")
except User.DoesNotExist:
    print(f"✗ ERROR: User {username} not found")
