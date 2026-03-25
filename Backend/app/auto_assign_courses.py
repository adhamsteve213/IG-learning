#!/usr/bin/env python
"""
Auto-assign all courses to all non-staff students
This ensures students can see their assigned courses
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app2.models import BiologyCambridge, BiologyEdexcel, ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge
from django.contrib.auth.models import User

# Get all course models
courses = [
    BiologyCambridge.objects.all(),
    BiologyEdexcel.objects.all(),
    ChemistryCambridge.objects.all(),
    ChemistryEdexcel.objects.all(),
    CombinedSciences.objects.all(),
    BiologyasCambridge.objects.all(),
]

# Get all non-staff users
non_staff_users = User.objects.filter(is_staff=False)

print("=" * 60)
print("AUTO-ASSIGNING COURSES TO ALL STUDENTS")
print("=" * 60)

total_assignments = 0

for user in non_staff_users:
    print(f"\n{user.username} (ID: {user.id}):")
    user_assignments = 0
    
    for course_queryset in courses:
        for course in course_queryset:
            if not course.assigned_to_users.filter(id=user.id).exists():
                course.assigned_to_users.add(user)
                user_assignments += 1
                total_assignments += 1
    
    print(f"  ✓ Assigned {user_assignments} courses")

print("\n" + "=" * 60)
print(f"TOTAL ASSIGNMENTS: {total_assignments}")
print("=" * 60)
print("\n✓ All students now have all available courses assigned!")
print("  They should see them in the frontend now.")
