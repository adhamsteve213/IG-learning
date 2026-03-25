import traceback
from django.contrib.auth.models import User
from app2.models import Homework, Quiz, recordings, livesession, UserProfile

try:
    # Create or update admin user
    admin_username = 'site_admin'
    admin_email = 'site_admin@example.com'
    admin_pw = 'AdminPass123!'
    admin, created = User.objects.get_or_create(username=admin_username, defaults={'email': admin_email})
    if created:
        admin.set_password(admin_pw)
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()
        print('Created superuser:', admin_username)
    else:
        changed = False
        if not admin.is_staff:
            admin.is_staff = True
            changed = True
        if not admin.is_superuser:
            admin.is_superuser = True
            changed = True
        if changed:
            admin.set_password(admin_pw)
            admin.save()
            print('Updated user to superuser:', admin_username)
        else:
            print('Admin user exists:', admin_username)

    # Ensure UserProfile exists
    up, _ = UserProfile.objects.get_or_create(user=admin)

    # Create sample Homeworks
    hw_titles = [
        'Intro to Cells',
        'Photosynthesis Worksheet',
        'Genetics Homework 1'
    ]
    for t in hw_titles:
        hw, created = Homework.objects.get_or_create(title=t, subject='Biology', defaults={'description': t + ' description', 'uploaded_by': admin})
        print(('Created' if created else 'Exists'), 'homework:', hw.title)

    # Create sample Quizzes
    quiz_titles = ['Cells Quiz', 'Photosynthesis Quiz']
    for t in quiz_titles:
        q, created = Quiz.objects.get_or_create(title=t, subject='Biology', defaults={'description': t + ' description', 'uploaded_by': admin})
        print(('Created' if created else 'Exists'), 'quiz:', q.title)

    # Create sample Recordings (no file)
    rec_titles = ['Lecture 1', 'Lecture 2']
    for t in rec_titles:
        r, created = recordings.objects.get_or_create(title=t, subject='Biology', defaults={'description': t + ' desc', 'user': admin})
        print(('Created' if created else 'Exists'), 'recording:', r.title)

    # Create sample Live Sessions
    ls_titles = ['Live Q&A', 'Exam Prep']
    for t in ls_titles:
        s, created = livesession.objects.get_or_create(title=t, defaults={'creator': admin, 'subject': 'Biology'})
        print(('Created' if created else 'Exists'), 'livesession:', s.title)

    print('Seeding complete.')
except Exception:
    traceback.print_exc()
