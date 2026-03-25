#!/usr/bin/env python
import requests
import json

admin_token = "f663b5be999326c7449522ff11309879785bf069"
headers = {"Authorization": f"Token {admin_token}"}
base_url = "http://localhost:8000/api"

# Test 1: Assign by course names
print("=" * 60)
print("TEST 1: Assign Courses by Name")
print("=" * 60)

payload = {
    "biology_cambridge": ["Biology Cambridge Course 1", "Biology Cambridge Course 2"]
}

response = requests.post(
    f"{base_url}/profiles/8/set_subjects/",
    json=payload,
    headers=headers
)

print(f"Status: {response.status_code}")
print(f"Response: {json.dumps(response.json(), indent=2)[:500]}")

# Test 2: Verify courses are assigned
print("\n" + "=" * 60)
print("TEST 2: Verify Courses Assigned to newstudent")
print("=" * 60)

newstudent_token = "01015ca14001d98d6b6c76899660757501760720"
user_headers = {"Authorization": f"Token {newstudent_token}"}

response = requests.get(
    f"{base_url}/biology-cambridge/",
    headers=user_headers
)

courses = response.json()
print(f"newstudent sees {len(courses)} course(s):")
for course in courses:
    print(f"  - {course.get('title')}")

# Test 3: Try mixed assignment (ID and name)
print("\n" + "=" * 60)
print("TEST 3: Mixed Assignment (ID + Name)")
print("=" * 60)

payload_mixed = {
    "biology_cambridge": [1, "Biology Cambridge Course 3"]
}

response = requests.post(
    f"{base_url}/profiles/8/set_subjects/",
    json=payload_mixed,
    headers=headers
)

print(f"Status: {response.status_code}")
print("After mixed assignment, newstudent sees:")

response = requests.get(
    f"{base_url}/biology-cambridge/",
    headers=user_headers
)

courses = response.json()
for course in courses:
    print(f"  - {course.get('title')}")
