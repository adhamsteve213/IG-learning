from django.contrib.auth.models import User
from app2.models import UserProfile

u = User.objects.get(username='ahmedfawzy')
try:
    p = u.profile
    print(f'Profile exists: approval_status={p.approval_status}, is_approved={p.is_approved}')
    p.approval_status = 'approved'
    p.is_approved = True
    p.save()
    print('Profile updated to approved')
except UserProfile.DoesNotExist:
    print('NO PROFILE - Creating one...')
    p = UserProfile.objects.create(user=u, approval_status='approved', is_approved=True)
    print('Profile created and approved')
