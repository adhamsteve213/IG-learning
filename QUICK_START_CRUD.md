# Quick Start - Admin CRUD Controls

## What's New?

Admin users can now **Create, Read, Update, Delete** users directly from the dashboard.

## Using the System

### 1. Create a New User

1. Go to **Admin Dashboard**
2. Click the green **"+ New User"** button (top right of Users tab)
3. Enter when prompted:
   - **Username**: Unique identifier
   - **Email**: User's email address
   - **First Name**: (optional)
   - **Last Name**: (optional)
   - **Password**: (optional, defaults to: DefaultPass123!)
4. User is automatically **Approved** and appears in the list

### 2. Edit a User

1. Go to **Admin Dashboard → Users tab**
2. Find the user you want to edit
3. Click the orange **"Edit"** button
4. Update when prompted:
   - **Email**: New email address
   - **First Name**: Updated name
   - **Last Name**: Updated name
5. Changes are saved and list refreshes

### 3. Delete a User

1. Go to **Admin Dashboard → Users tab**
2. Find the user to delete
3. Click the red **"Delete"** button
4. **Confirm** in the dialog that appears
5. User is permanently deleted

### 4. View All Users

- Go to **Admin Dashboard → Users tab**
- See all pending and approved users in the table
- Click on any user row to see more details

## Available Actions Per User

| Button          | Color        | Function               |
| --------------- | ------------ | ---------------------- |
| Approve         | Green        | Accept registration    |
| Make Admin      | Blue         | Grant admin privileges |
| Assign Subjects | Indigo       | Add courses            |
| **Edit**        | **Orange**   | **Update info (NEW)**  |
| **Delete**      | **Dark Red** | **Remove user (NEW)**  |
| Reject          | Red          | Deny registration      |

## API Endpoints

### Create User

```bash
POST /api/profiles/
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

### Update User

```bash
PATCH /api/profiles/{id}/
{
  "email": "newemail@example.com",
  "first_name": "John"
}
```

### Delete User

```bash
DELETE /api/profiles/{id}/
```

### List Users

```bash
GET /api/profiles/
```

## Permissions

- ✅ Only **admins** can create/edit/delete users
- ✅ Regular users **cannot** access these functions
- ✅ Regular users can **only view their own profile**

## Toast Notifications

| Type       | Meaning                              |
| ---------- | ------------------------------------ |
| 🟢 Green   | Operation successful                 |
| 🔴 Red     | Operation failed (see error message) |
| ⏳ Loading | Operation in progress                |

## Keyboard Shortcuts

**None** - Use mouse clicks on buttons

## Confirmation Dialogs

**Delete operations** require confirmation:

- See username before deleting
- "Cancel" to abort
- "OK" to confirm deletion

**Cannot be undone!**

## Error Messages

Common errors and solutions:

| Error                             | Solution                        |
| --------------------------------- | ------------------------------- |
| "Admin privileges required"       | Login as admin user             |
| "Username and email are required" | Fill in all required fields     |
| "Failed to update user"           | Check entered data validity     |
| "Failed to delete user"           | Try refreshing and trying again |

## Tips & Tricks

1. **Default Password**: If you don't enter a password, it defaults to `DefaultPass123!`
2. **Auto-Refresh**: User list automatically refreshes after any operation
3. **Search**: Use browser Find (Ctrl+F) to search the user table
4. **Copy Email**: Click email addresses to select and copy
5. **Batch Actions**: Edit/delete one user at a time (batch coming soon)

## Testing

Run automated tests:

```bash
python test_admin_crud.py
```

Expected output:

```
[START] Admin User CRUD System Test Suite
[INFO] Step 1: Authenticating as admin...
[SUCCESS] ✓ Admin authenticated
[SUCCESS] ✓ User created successfully
[SUCCESS] ✓ User retrieved successfully
[SUCCESS] ✓ User updated successfully
[SUCCESS] ✓ User deleted successfully
[SUCCESS] ✓ All CRUD tests passed!
```

## Common Tasks

### Promote User to Admin

1. Find user in list
2. Click **"Make Admin"** button (blue)
3. User becomes administrator

### Reset User Password

_Coming soon - Currently admins set initial password at creation_

### Export Users

_Coming soon - Currently only table display available_

### Bulk Delete Users

_Coming soon - Currently delete one at a time_

## Need Help?

1. Check error message in red toast
2. Verify you're logged in as admin
3. Try refreshing the page
4. Check browser console (F12) for JavaScript errors
5. Run `test_admin_crud.py` to verify API works

## What's Behind the Scenes?

### Frontend Changes

- ✅ Added "Create User" button
- ✅ Added "Edit" button in user table
- ✅ Added "Delete" button in user table
- ✅ Added handler functions with prompts
- ✅ Added Edit2 icon import

### Backend Changes

- ✅ Added `create()` method to create users
- ✅ Added `update()` method to edit users
- ✅ Added `destroy()` method to delete users
- ✅ Added `get_permissions()` to restrict to admins
- ✅ All operations require IsAdminUser permission

### API Changes

- ✅ POST /api/profiles/ - Create user
- ✅ PATCH /api/profiles/{id}/ - Update user
- ✅ DELETE /api/profiles/{id}/ - Delete user
- ✅ All operations require auth token + admin status

---

**Status**: ✅ **READY TO USE**

All features tested and working. Start managing users now!
