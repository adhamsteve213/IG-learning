#!/usr/bin/env python
import requests
import json

token = "f663b5be999326c7449522ff11309879785bf069"
headers = {"Authorization": f"Token {token}"}
base_url = "http://localhost:8000/api"

# Get the current user info
print("=== Current User Info ===")
resp = requests.get(f"{base_url}/auth/user/", headers=headers)
if resp.status_code == 404:
    print("User endpoint not available")
else:
    print(json.dumps(resp.json(), indent=2))

# Get profiles to see current user
print("\n=== All Profiles ===")
resp = requests.get(f"{base_url}/profiles/", headers=headers)
print(json.dumps(resp.json(), indent=2))

# Try to approve user 4
print("\n=== Approve User 4 ===")
resp = requests.post(f"{base_url}/profiles/4/approve/", json={}, headers=headers)
print(f"Status: {resp.status_code}")
print(f"Response: {json.dumps(resp.json(), indent=2)}")
