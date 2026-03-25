from django.test import Client
from django.contrib.auth.models import User

c = Client()
# ensure a test user exists
email = 'testuser@example.com'
user, created = User.objects.get_or_create(username='testuser', defaults={'email': email})
if created:
    user.set_password('Testpass123!')
    user.save()

resp = c.post('/api/password-reset/forgot_password/', {'email': email})
print('status', resp.status_code)
print(resp.content.decode())
