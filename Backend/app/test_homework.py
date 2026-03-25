#!/usr/bin/env python
import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'app.settings')
django.setup()

# Now try to import and use the ViewSet
try:
    from app2.models import Homework
    from app2.serializers import HomeworkSerializer
    from app2.views import HomeworkViewSet
    print("✓ All imports successful")
    
    # Try to fetch homeworks
    homeworks = Homework.objects.all()
    print(f"✓ Homework query successful - Found {homeworks.count()} homeworks")
    
except Exception as e:
    print(f"✗ Error: {type(e).__name__}")
    print(f"  Message: {str(e)}")
    import traceback
    traceback.print_exc()
