from django.utils import timezone
from django.contrib.auth.models import User
from app2.models import UserProfile

admin = User.objects.filter(username='site_admin').first()
if not admin:
    admin = User.objects.filter(is_superuser=True).first()

qs = UserProfile.objects.filter(approval_status='pending')
approved = []
for p in qs:
    p.approval_status = 'approved'
    p.is_approved = True
    p.approved_by = admin
    p.approved_at = timezone.now()
    p.save()
    approved.append((p.user.username if p.user else None, p.user.email if p.user else None))

print('APPROVED_COUNT:', len(approved))
for u, e in approved:
    print(u, e)
