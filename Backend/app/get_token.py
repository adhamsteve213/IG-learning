import os
import sys
import django

sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token

# Get the first superuser (admin)
admin = User.objects.filter(is_superuser=True).first()
if admin:
    token, created = Token.objects.get_or_create(user=admin)
    print(f"Token for {admin.username}: {token.key}")
    print(f"Created: {created}")
else:
    print("No superuser found")
    # List all users
    users = User.objects.all()
    print(f"Users in database: {[u.username for u in users]}")
