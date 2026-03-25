import json
import traceback
from django.test import Client
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.authtoken.models import Token

try:
    # Ensure staff user exists
    username = 'admin_test'
    email = 'admin_test@example.com'
    pw = 'AdminTestPass123'

    u, created = User.objects.get_or_create(username=username, defaults={'email': email})
    if created:
        u.set_password(pw)
        u.is_staff = True
        u.is_superuser = False
        u.save()
        print('Created staff user:', username)
    else:
        if not u.is_staff:
            u.is_staff = True
            u.save()
            print('Updated user to staff:', username)

    token, _ = Token.objects.get_or_create(user=u)
    print('Token:', token.key)

    c = Client()
    auth_header = f'Token {token.key}'

    payload = {
        'title': 'Sample Homework from Test',
        'description': 'This is a test homework created by automated test.',
        'subject': 'Biology'
    }

    # Attach a small dummy file to trigger Cloudinary upload path
    file_content = b'Test file content for homework upload'
    uploaded = SimpleUploadedFile('test.txt', file_content, content_type='text/plain')
    payload_with_file = payload.copy()
    payload_with_file['file'] = uploaded

    # Instead of performing an HTTP POST (which goes to the running server and hides traceback),
    # instantiate the serializer and save directly so we capture exceptions here.
    from app2.serializers import HomeworkSerializer

    serializer = HomeworkSerializer(data=payload_with_file)
    try:
        serializer.is_valid(raise_exception=True)
        hw = serializer.save(uploaded_by=u)
        print('CREATED:', hw.id)
    except Exception:
        traceback.print_exc()

except Exception:
    traceback.print_exc()
