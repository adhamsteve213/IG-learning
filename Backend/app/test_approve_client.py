from django.test import Client
from django.contrib.auth.models import User
from app2.models import UserProfile

c=Client()
admin=User.objects.filter(username='site_admin').first() or User.objects.filter(is_superuser=True).first()
if not admin:
    print('no admin found')
else:
    c.force_login(admin)
    qs=UserProfile.objects.filter(approval_status='pending')
    print('PENDING:', qs.count())
    if qs:
        p=qs[0]
        r=c.post(f'/api/profiles/{p.id}/approve/')
        print('status', r.status_code)
        print(r.content.decode()[:2000])
