#!/usr/bin/env python
import requests
import json

# Test user token (regular student)
student_token = "YOUR_STUDENT_TOKEN_HERE"

# Admin token
admin_token = "f663b5be999326c7449522ff11309879785bf069"

headers_admin = {"Authorization": f"Token {admin_token}"}

base_url = "http://localhost:8000/api"

print("=== Admin User - Should see ALL courses ===")
resp = requests.get(f"{base_url}/biology-cambridge/", headers=headers_admin)
print(f"Status: {resp.status_code}")
print(f"Count: {len(resp.json() if isinstance(resp.json(), list) else resp.json().get('results', []))}")
print(json.dumps(resp.json()[:1], indent=2) if resp.json() else "No courses")

print("\n=== Checking Student Assignments ===")
resp = requests.get(f"{base_url}/profiles/", headers=headers_admin)
profiles = resp.json()
for p in profiles:
    print(f"User: {p['username']}, Staff: {p.get('is_staff', False)}")
