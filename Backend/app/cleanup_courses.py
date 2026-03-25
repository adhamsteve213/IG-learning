import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

from app2.models import (
    BiologyCambridge, BiologyEdexcel, ChemistryCambridge, 
    ChemistryEdexcel, CombinedSciences, BiologyasCambridge
)

print("Cleaning up courses - keeping only 1 per subject...\n")

# Keep only first course of each type, delete the rest
models = [
    ('Biology Cambridge', BiologyCambridge),
    ('Biology Edexcel', BiologyEdexcel),
    ('Chemistry Cambridge', ChemistryCambridge),
    ('Chemistry Edexcel', ChemistryEdexcel),
    ('Combined Sciences', CombinedSciences),
    ('Biology AS Cambridge', BiologyasCambridge),
]

for name, model in models:
    all_courses = list(model.objects.all())
    if len(all_courses) > 1:
        # Keep first, delete rest
        keep = all_courses[0]
        delete_count = len(all_courses) - 1
        for course in all_courses[1:]:
            course.delete()
        print(f"✓ {name}: Kept '{keep.title}', deleted {delete_count} courses")
    elif len(all_courses) == 1:
        print(f"✓ {name}: Already has 1 course: '{all_courses[0].title}'")
    else:
        print(f"⚠ {name}: No courses found")

print("\n✓ Done! Each subject now has exactly 1 course.")
