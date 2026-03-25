#!/usr/bin/env python
"""Test homework upload API"""

import os
import sys
import django
from django.conf import settings

# Add the app directory to the Python path
sys.path.insert(0, r'c:\Users\user\Desktop\IGAhmedFawzy\Backend\app')

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import Homework
from rest_framework.test import APIClient
from rest_framework.authtoken.models import Token
from io import BytesIO

# Create a test user
try:
    user = User.objects.get(username='admin')
except User.DoesNotExist:
    user = User.objects.create_user(username='admin', password='admin123', is_staff=True)
    print(f"Created test user: {user.username}")

# Get or create token
token, created = Token.objects.get_or_create(user=user)
print(f"Token: {token.key}")

# Create a test file
test_file = BytesIO(b"This is a test homework file")
test_file.name = "test_homework.pdf"

# Initialize API client
client = APIClient()
client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)

# Prepare form data
data = {
    'title': 'Test Homework',
    'description': 'This is a test homework submission',
    'subject': 'Biology Cambridge',
    'file': test_file
}

# Make the POST request
print("\nAttempting to upload homework...")
response = client.post('/api/homeworks/', data, format='multipart')
print(f"Status Code: {response.status_code}")
print(f"Response: {response.data}")

if response.status_code != 201:
    print("\n❌ Upload failed!")
else:
    print("\n✅ Upload successful!")
