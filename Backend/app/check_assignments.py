#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app2.models import BiologyCambridge, BiologyEdexcel, ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge
from django.contrib.auth.models import User

# Get all course models
courses = {
    'BiologyCambridge': BiologyCambridge,
    'BiologyEdexcel': BiologyEdexcel,
    'ChemistryCambridge': ChemistryCambridge,
    'ChemistryEdexcel': ChemistryEdexcel,
    'CombinedSciences': CombinedSciences,
    'BiologyasCambridge': BiologyasCambridge,
}

print("=" * 60)
print("COURSE ASSIGNMENT CHECK")
print("=" * 60)

# Check each course type
for name, model in courses.items():
    print(f"\n{name}:")
    print(f"  Total courses: {model.objects.count()}")
    
    # Get all courses and their assigned users
    for course in model.objects.all():
        assigned_users = course.assigned_to_users.all()
        print(f"    - {course.title}: {assigned_users.count()} users assigned")
        if assigned_users.count() > 0:
            for user in assigned_users:
                print(f"      └─ {user.username} (ID: {user.id})")

# Also check all non-staff users
print("\n" + "=" * 60)
print("ALL NON-STAFF USERS")
print("=" * 60)
non_staff = User.objects.filter(is_staff=False)
for user in non_staff:
    print(f"\n{user.username} (ID: {user.id}):")
    total_assigned = 0
    for name, model in courses.items():
        count = model.objects.filter(assigned_to_users=user).count()
        if count > 0:
            print(f"  - {name}: {count} courses")
            total_assigned += count
    if total_assigned == 0:
        print("  ⚠️  NO COURSES ASSIGNED!")

print("\n" + "=" * 60)
