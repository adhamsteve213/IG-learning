import traceback
from django.test import Client
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token

try:
    u = User.objects.first()
    if not u:
        u = User.objects.create_user('diaguser', 'diag@example.com', 'password123')
    token, _ = Token.objects.get_or_create(user=u)
    c = Client()
    auth_header = f'Token {token.key}'
    # List
    r = c.get('/api/homeworks/', HTTP_HOST='127.0.0.1', HTTP_AUTHORIZATION=auth_header)
    print('LIST STATUS:', r.status_code)
    print(r.content.decode('utf-8'))

    # Detail (id=1)
    r2 = c.get('/api/homeworks/1/', HTTP_HOST='127.0.0.1', HTTP_AUTHORIZATION=auth_header)
    print('DETAIL STATUS:', r2.status_code)
    print(r2.content.decode('utf-8'))
except Exception:
    traceback.print_exc()
