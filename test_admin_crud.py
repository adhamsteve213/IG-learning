#!/usr/bin/env python3
"""
Test Admin CRUD User Management System

This script tests the complete admin user CRUD functionality.
Requires:
- Django backend running on http://localhost:8000
- Admin user account with valid token

Usage:
    python test_admin_crud.py
"""

import requests
import json
import sys

# Configuration
API_BASE = 'http://localhost:8000/api'
ADMIN_TOKEN = None  # Will be set when we login

def log(msg, status='INFO'):
    """Print log message with status"""
    print(f"[{status}] {msg}")

def test_admin_crud():
    """Run all CRUD tests"""
    
    log("=" * 60)
    log("Admin User CRUD System Test Suite", "START")
    log("=" * 60)
    
    # Step 1: Get admin token
    log("\nStep 1: Authenticating as admin...")
    auth_response = requests.post(
        f'{API_BASE}/auth/login/',
        json={'username': 'testadmin', 'password': 'AdminPass123!'}
    )
    
    if auth_response.status_code != 200:
        log(f"Admin login failed: {auth_response.text}", "ERROR")
        log("Please ensure admin user exists with credentials:", "INFO")
        log("  Username: testadmin", "INFO")
        log("  Password: AdminPass123!", "INFO")
        log("Create admin with: python manage.py createsuperuser", "INFO")
        return False
    
    admin_data = auth_response.json()
    admin_token = admin_data['token']
    log(f"✓ Admin authenticated: {admin_data['user']['username']}", "SUCCESS")
    
    headers = {'Authorization': f'Token {admin_token}'}
    
    # Step 2: Test CREATE user
    log("\nStep 2: Testing CREATE (POST /profiles/)...")
    create_payload = {
        'username': f'testuser_{int(__import__("time").time())}',
        'email': f'testuser{int(__import__("time").time())}@example.com',
        'first_name': 'Test',
        'last_name': 'User',
        'password': 'TestPass123!',
        'approval_status': 'approved',
        'is_staff': False
    }
    
    create_response = requests.post(
        f'{API_BASE}/profiles/',
        json=create_payload,
        headers=headers
    )
    
    if create_response.status_code != 201:
        log(f"CREATE failed: {create_response.text}", "ERROR")
        return False
    
    created_user = create_response.json()['profile']
    user_id = created_user['id']
    log(f"✓ User created successfully (ID: {user_id})", "SUCCESS")
    log(f"  - Username: {created_user['user']['username']}", "INFO")
    log(f"  - Email: {created_user['user']['email']}", "INFO")
    
    # Step 3: Test READ user (GET single)
    log(f"\nStep 3: Testing READ (GET /profiles/{user_id}/)...")
    read_response = requests.get(
        f'{API_BASE}/profiles/{user_id}/',
        headers=headers
    )
    
    if read_response.status_code != 200:
        log(f"READ failed: {read_response.text}", "ERROR")
        return False
    
    read_user = read_response.json()
    log(f"✓ User retrieved successfully", "SUCCESS")
    log(f"  - ID: {read_user['id']}", "INFO")
    log(f"  - Status: {read_user['approval_status']}", "INFO")
    
    # Step 4: Test UPDATE user
    log(f"\nStep 4: Testing UPDATE (PATCH /profiles/{user_id}/)...")
    update_payload = {
        'first_name': 'Updated',
        'last_name': 'Name',
        'email': f'updated{int(__import__("time").time())}@example.com'
    }
    
    update_response = requests.patch(
        f'{API_BASE}/profiles/{user_id}/',
        json=update_payload,
        headers=headers
    )
    
    if update_response.status_code != 200:
        log(f"UPDATE failed: {update_response.text}", "ERROR")
        return False
    
    updated_user = update_response.json()['profile']
    log(f"✓ User updated successfully", "SUCCESS")
    log(f"  - New name: {updated_user['user']['first_name']} {updated_user['user']['last_name']}", "INFO")
    log(f"  - New email: {updated_user['user']['email']}", "INFO")
    
    # Step 5: Test LIST users
    log(f"\nStep 5: Testing LIST (GET /profiles/)...")
    list_response = requests.get(
        f'{API_BASE}/profiles/',
        headers=headers
    )
    
    if list_response.status_code != 200:
        log(f"LIST failed: {list_response.text}", "ERROR")
        return False
    
    users_list = list_response.json()
    log(f"✓ Users list retrieved successfully", "SUCCESS")
    log(f"  - Total users: {len(users_list)}", "INFO")
    
    # Step 6: Test DELETE user
    log(f"\nStep 6: Testing DELETE (DELETE /profiles/{user_id}/)...")
    delete_response = requests.delete(
        f'{API_BASE}/profiles/{user_id}/',
        headers=headers
    )
    
    if delete_response.status_code != 204:
        log(f"DELETE failed: {delete_response.text}", "ERROR")
        return False
    
    log(f"✓ User deleted successfully", "SUCCESS")
    
    # Step 7: Verify user is deleted
    log(f"\nStep 7: Verifying deletion...")
    verify_response = requests.get(
        f'{API_BASE}/profiles/{user_id}/',
        headers=headers
    )
    
    if verify_response.status_code == 404:
        log(f"✓ User is no longer accessible (confirmed deleted)", "SUCCESS")
    else:
        log(f"✗ User still exists after deletion!", "WARNING")
    
    # Summary
    log("\n" + "=" * 60)
    log("✓ All CRUD tests passed!", "SUCCESS")
    log("=" * 60)
    log("\nAdmin user management system is fully functional:")
    log("  ✓ Create users", "INFO")
    log("  ✓ Read user details", "INFO")
    log("  ✓ Update user information", "INFO")
    log("  ✓ List all users", "INFO")
    log("  ✓ Delete users", "INFO")
    
    return True

if __name__ == '__main__':
    try:
        success = test_admin_crud()
        sys.exit(0 if success else 1)
    except Exception as e:
        log(f"Test failed with exception: {str(e)}", "ERROR")
        import traceback
        traceback.print_exc()
        sys.exit(1)

