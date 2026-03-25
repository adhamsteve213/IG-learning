import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app2.models import (
    ChemistryCambridge, ChemistryEdexcel, 
    CombinedSciences, BiologyEdexcel, BiologyasCambridge
)
from django.contrib.auth.models import User

# Get admin user to set as creator
admin = User.objects.filter(is_staff=True).first()

print("Creating sample courses...\n")

# Create Chemistry Cambridge courses
if ChemistryCambridge.objects.count() == 0:
    for i in range(1, 4):
        ChemistryCambridge.objects.create(
            title=f"Chemistry Cambridge Course {i}",
            creator=admin
        )
    print(f"✓ Created 3 Chemistry Cambridge courses")
else:
    print(f"Chemistry Cambridge already has {ChemistryCambridge.objects.count()} courses")

# Create Chemistry Edexcel courses  
if ChemistryEdexcel.objects.count() == 0:
    for i in range(1, 4):
        ChemistryEdexcel.objects.create(
            title=f"Chemistry Edexcel Course {i}",
            creator=admin
        )
    print(f"✓ Created 3 Chemistry Edexcel courses")
else:
    print(f"Chemistry Edexcel already has {ChemistryEdexcel.objects.count()} courses")

# Create Combined Sciences courses
if CombinedSciences.objects.count() == 0:
    for i in range(1, 4):
        CombinedSciences.objects.create(
            title=f"Combined Sciences Course {i}",
            creator=admin
        )
    print(f"✓ Created 3 Combined Sciences courses")
else:
    print(f"Combined Sciences already has {CombinedSciences.objects.count()} courses")

# Create Biology Edexcel courses
if BiologyEdexcel.objects.count() == 0:
    for i in range(1, 4):
        BiologyEdexcel.objects.create(
            title=f"Biology Edexcel Course {i}",
            creator=admin
        )
    print(f"✓ Created 3 Biology Edexcel courses")
else:
    print(f"Biology Edexcel already has {BiologyEdexcel.objects.count()} courses")

# Create Biology AS Cambridge courses
if BiologyasCambridge.objects.count() == 0:
    for i in range(1, 4):
        BiologyasCambridge.objects.create(
            title=f"Biology AS Cambridge Course {i}",
            creator=admin
        )
    print(f"✓ Created 3 Biology AS Cambridge courses")
else:
    print(f"Biology AS Cambridge already has {BiologyasCambridge.objects.count()} courses")

print("\n✓ Done! Now you can assign these subjects to students.")
