import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from django.contrib.auth.models import User
from app2.models import (
    BiologyCambridge, ChemistryCambridge, CombinedSciences
)

print("=== COMPLETE ASSIGNMENT TEST ===\n")

# Get student user (NOT admin)
student = User.objects.filter(username='adhamsteve21').first()
if not student:
    print("ERROR: Student 'adhamsteve21' not found!")
    exit(1)

print(f"Student: {student.username} (ID: {student.id})")
print(f"Is staff: {student.is_staff}\n")

# Clear all existing assignments
print("Clearing old assignments...")
for model in [BiologyCambridge, ChemistryCambridge, CombinedSciences]:
    for course in model.objects.all():
        course.assigned_to_users.remove(student)
print("✓ Cleared\n")

# Assign 3 specific subjects
print("Assigning subjects...")
bio = BiologyCambridge.objects.first()
chem = ChemistryCambridge.objects.first()
combined = CombinedSciences.objects.first()

bio.assigned_to_users.add(student)
print(f"✓ Assigned Biology Cambridge: {bio.title}")

chem.assigned_to_users.add(student)
print(f"✓ Assigned Chemistry Cambridge: {chem.title}")

combined.assigned_to_users.add(student)
print(f"✓ Assigned Combined Sciences: {combined.title}")

# Verify assignments
print("\n=== VERIFICATION ===")
bio_assigned = BiologyCambridge.objects.filter(assigned_to_users=student)
chem_assigned = ChemistryCambridge.objects.filter(assigned_to_users=student)
combined_assigned = CombinedSciences.objects.filter(assigned_to_users=student)

print(f"Biology Cambridge: {bio_assigned.count()} courses")
print(f"Chemistry Cambridge: {chem_assigned.count()} courses")
print(f"Combined Sciences: {combined_assigned.count()} courses")

print("\n" + "="*60)
print("NOW TEST:")
print("1. Go to http://localhost:3000/login")
print("2. Login with: adhamsteve21 / password123")
print("3. Check navbar dropdown - should show 3 subjects")
print("4. Check dashboard - should show 3 subject cards")
print("="*60)
