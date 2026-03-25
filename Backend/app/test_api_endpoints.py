#!/usr/bin/env python
import requests
import json

token = "f663b5be999326c7449522ff11309879785bf069"
headers = {"Authorization": f"Token {token}"}
base_url = "http://localhost:8000/api"

# Test each endpoint that might have issues
endpoints = [
    ("GET", "/profiles/pending/", "Get pending users"),
    ("GET", "/profiles/", "Get all profiles"),
    ("POST", "/password-reset/forgot_password/", {"email": "mrg26068@gmail.com"}, "Forgot password"),
]

for method, endpoint, *args in endpoints:
    url = base_url + endpoint
    description = args[-1] if args else "Test"
    data = args[0] if len(args) > 1 else None
    
    try:
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, json=data, headers=headers)
        
        print(f"\n✓ {description}")
        print(f"  URL: {url}")
        print(f"  Status: {response.status_code}")
        if response.status_code < 400:
            print(f"  Response: {json.dumps(response.json(), indent=4)[:200]}...")
        else:
            print(f"  Error: {response.json()}")
    except Exception as e:
        print(f"\n✗ {description}")
        print(f"  Error: {str(e)}")
