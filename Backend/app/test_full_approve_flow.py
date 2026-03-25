#!/usr/bin/env python
import requests
import json

token = "f663b5be999326c7449522ff11309879785bf069"
headers = {"Authorization": f"Token {token}"}
base_url = "http://localhost:8000/api"

# Check pending users
print("=== Pending Users ===")
resp = requests.get(f"{base_url}/profiles/pending/", headers=headers)
print(json.dumps(resp.json(), indent=2))

# Try to approve user 5
print("\n=== Approve User 5 ===")
resp = requests.post(f"{base_url}/profiles/5/approve/", json={}, headers=headers)
print(f"Status: {resp.status_code}")
print(json.dumps(resp.json(), indent=2))

# Make user 5 an admin (set_role)
print("\n=== Make User 5 Admin ===")
resp = requests.post(f"{base_url}/profiles/5/set_role/", json={"is_staff": True}, headers=headers)
print(f"Status: {resp.status_code}")
print(json.dumps(resp.json(), indent=2))

# Check the user's updated status
print("\n=== Check User 5 After Updates ===")
resp = requests.get(f"{base_url}/profiles/5/", headers=headers)
print(json.dumps(resp.json(), indent=2))
