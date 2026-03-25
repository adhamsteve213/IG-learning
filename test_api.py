#!/usr/bin/env python
"""Quick test of homework upload API"""
import sys
import os
sys.path.insert(0, r'c:\Users\user\Desktop\IGAhmedFawzy\Backend\app')

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')

import django
django.setup()

from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework.authtoken.models import Token
from io import BytesIO
import traceback

try:
    # Create test user
    user, created = User.objects.get_or_create(
        username='testadmin',
        defaults={'is_staff': True, 'password': 'test123'}
    )
    if created:
        user.set_password('test123')
        user.save()
    
    # Get token
    token, _ = Token.objects.get_or_create(user=user)
    print(f"✓ User: {user.username}, Token: {token.key[:20]}...")
    
    # Create test file
    test_file = BytesIO(b"PDF content here")
    test_file.name = "test.pdf"
    
    # Create API client
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
    
    # Make request
    print("\nPOST /api/homeworks/")
    print("Data: title, description, subject, file")
    
    response = client.post('/api/homeworks/', {
        'title': 'Test Homework',
        'description': 'Test description',
        'subject': 'Biology Cambridge',
        'file': test_file
    }, format='multipart')
    
    print(f"Status: {response.status_code}")
    print(f"Response: {response.data}")
    
    if response.status_code >= 400:
        print("\n❌ ERROR!")
    else:
        print("\n✅ SUCCESS!")
        
except Exception as e:
    print(f"\n❌ Exception: {e}")
    traceback.print_exc()
