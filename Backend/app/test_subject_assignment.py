#!/usr/bin/env python
"""
Complete guide for testing subject assignment feature
"""
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import UserProfile, BiologyCambridge
import requests
import json

# Step 1: Get admin token
print("=" * 60)
print("STEP 1: Get Admin Token")
print("=" * 60)

admin_user = User.objects.filter(is_staff=True).first()
from rest_framework.authtoken.models import Token
admin_token, _ = Token.objects.get_or_create(user=admin_user)
print(f"✓ Admin: {admin_user.username}")
print(f"✓ Token: {admin_token.key}\n")

# Step 2: Create test courses (if they don't exist)
print("=" * 60)
print("STEP 2: Create Test Courses")
print("=" * 60)

courses = []
for i in range(3):
    course, created = BiologyCambridge.objects.get_or_create(
        title=f'Biology Cambridge Course {i+1}',
        defaults={
            'creator': admin_user,
            'description': f'Test course {i+1}',
            'link': f'https://example.com/course{i+1}'
        }
    )
    courses.append(course)
    status = "✓ Created" if created else "✓ Already exists"
    print(f"{status}: {course.title} (ID: {course.id})")

print()

# Step 3: Assign courses to specific user
print("=" * 60)
print("STEP 3: Assign Courses to User")
print("=" * 60)

test_user = User.objects.get(username='newstudent')
test_profile = test_user.profile

# Assign first 2 courses
headers = {"Authorization": f"Token {admin_token.key}"}
payload = {
    'biology_cambridge': [courses[0].id, courses[1].id]  # Assign only first 2 courses
}

response = requests.post(
    f"http://localhost:8000/api/profiles/{test_profile.id}/set_subjects/",
    json=payload,
    headers=headers
)

print(f"Assigned courses to {test_user.username}:")
print(f"  - {courses[0].title} (ID: {courses[0].id})")
print(f"  - {courses[1].title} (ID: {courses[1].id})")
print(f"  Response: {response.json()}\n")

# Step 4: Test API filtering
print("=" * 60)
print("STEP 4: Test API Filtering")
print("=" * 60)

# Get user token
user_token, _ = Token.objects.get_or_create(user=test_user)
user_headers = {"Authorization": f"Token {user_token.key}"}

print(f"Testing as {test_user.username}:")
response = requests.get(
    "http://localhost:8000/api/biology-cambridge/",
    headers=user_headers
)

courses_for_user = response.json()
if isinstance(courses_for_user, list):
    print(f"  ✓ User sees {len(courses_for_user)} course(s):")
    for course in courses_for_user:
        print(f"    - {course.get('title', 'Unknown')}")
else:
    print(f"  Response: {courses_for_user}")

print()

# Step 5: Test as admin
print("=" * 60)
print("STEP 5: Test as Admin")
print("=" * 60)

response = requests.get(
    "http://localhost:8000/api/biology-cambridge/",
    headers=headers
)

courses_for_admin = response.json()
if isinstance(courses_for_admin, list):
    print(f"  ✓ Admin sees {len(courses_for_admin)} course(s):")
    for course in courses_for_admin:
        print(f"    - {course.get('title', 'Unknown')}")
else:
    print(f"  Response: {courses_for_admin}")

print()
print("=" * 60)
print("SUMMARY")
print("=" * 60)
print(f"✓ Courses created: {len(courses)}")
print(f"✓ Courses assigned to {test_user.username}: 2 out of 3")
print(f"✓ User token: {user_token.key}")
print(f"✓ Admin token: {admin_token.key}")
print()
print("Frontend should now:")
print("  1. Show only 2 Biology Cambridge courses for newstudent")
print("  2. Show all 3 courses for admin users")
