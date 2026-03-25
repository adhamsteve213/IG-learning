#!/usr/bin/env python
import requests
import json

token = "f663b5be999326c7449522ff11309879785bf069"
headers = {"Authorization": f"Token {token}"}

# Test the pending endpoint
response = requests.get("http://localhost:8000/api/profiles/pending/", headers=headers)
print("Status Code:", response.status_code)
print("\nResponse:")
print(json.dumps(response.json(), indent=2))
