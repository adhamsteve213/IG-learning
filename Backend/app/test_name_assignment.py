#!/usr/bin/env python
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

import requests
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token

admin_token = 'f663b5be999326c7449522ff11309879785bf069'
headers = {'Authorization': f'Token {admin_token}'}
base_url = 'http://localhost:8000/api'

print('=' * 60)
print('TEST: Assign Courses by NAME')
print('=' * 60)

# Assign to newstudent (Profile ID: 6)
payload = {
    'biology_cambridge': ['Biology Cambridge Course 1', 'Biology Cambridge Course 3']
}

response = requests.post(
    f'{base_url}/profiles/6/set_subjects/',
    json=payload,
    headers=headers
)

print(f'Status: {response.status_code}')
print(f'Message: {response.json().get("message")}')

# Verify
user = User.objects.get(username='newstudent')
token, _ = Token.objects.get_or_create(user=user)
user_headers = {'Authorization': f'Token {token.key}'}

print('\nAfter assignment, newstudent now sees:')
response = requests.get(f'{base_url}/biology-cambridge/', headers=user_headers)
courses = response.json()
for course in courses:
    print(f'  ✓ {course.get("title")}')

print(f'\nTotal: {len(courses)} course(s)')
