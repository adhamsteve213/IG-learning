# EduConnect - Complete Setup Guide

## 🎯 Quick Start (5 minutes)

### 1. Ensure Backend is Running

```bash
# Terminal 1: Navigate to Backend
cd Backend/app
python manage.py runserver
# Backend running at http://localhost:8000
```

### 2. Install Frontend Dependencies

```bash
# Terminal 2: Navigate to Frontend
cd frontend
npm install
```

### 3. Start Frontend Development Server

```bash
npm run dev
# Frontend running at http://localhost:3000
```

### 4. Access the Application

- Open browser: `http://localhost:3000`
- Landing page loads automatically

## 📋 Initial Setup Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] CORS configured in Django settings
- [ ] Database migrations completed
- [ ] Email configuration set up in Django
- [ ] Cloudinary credentials configured

## 🔑 Test Accounts

### Admin Account (For Testing)

1. Go to Django admin: `http://localhost:8000/admin`
2. Create superuser or use existing account
3. Login to frontend with admin credentials

### Student Account (For Testing)

1. Go to `http://localhost:3000/register`
2. Fill registration form
3. Login to admin dashboard
4. Approve the student
5. Login as student with credentials

## 🎨 Frontend Architecture

### Key Features Implemented:

#### Authentication System

- ✅ Registration with validation
- ✅ Login with admin approval
- ✅ Logout functionality
- ✅ Password reset with OTP
- ✅ Email verification

#### User Dashboards

- ✅ Student Dashboard - Browse courses
- ✅ Admin Dashboard - Manage approvals, submissions
- ✅ Content Management - Upload materials
- ✅ Announcements - Create/Edit/Delete

#### Navigation

- ✅ Main Navbar with dropdowns
- ✅ Subject menus with sublinks
- ✅ Mobile-responsive navigation
- ✅ User account menu

#### Course Management

- ✅ 6 science subjects
- ✅ Course listings and filtering
- ✅ Search functionality
- ✅ Grid/List view options

#### Admin Features

- ✅ Pending user approvals
- ✅ Submission reviews
- ✅ Announcement management
- ✅ Live session scheduling
- ✅ Content uploads (homework, quizzes)

## 📁 File Structure Overview

```
IGAhmedFawzy/
├── Backend/
│   ├── app/
│   │   ├── app/settings.py      ← Django settings
│   │   ├── urls.py              ← API endpoints
│   │   └── wsgi.py
│   └── app2/
│       ├── models.py            ← Database models
│       ├── views.py             ← API views
│       ├── serializers.py       ← Serializers
│       └── migrations/
│
└── frontend/
    ├── app/
    │   ├── page.tsx             ← Landing page
    │   ├── login/page.tsx       ← Login page
    │   ├── register/page.tsx    ← Registration page
    │   ├── dashboard/page.tsx   ← Student dashboard
    │   ├── admin/page.tsx       ← Admin dashboard
    │   └── announcements/page.tsx
    ├── components/
    │   └── Navbar.tsx           ← Navigation
    ├── lib/
    │   ├── api.ts               ← API client
    │   └── store.ts             ← State management
    ├── types/
    │   └── index.ts             ← TypeScript definitions
    └── package.json
```

## 🚀 API Endpoints Used

### Authentication

```
POST /api/auth/register/
POST /api/auth/login/
POST /api/auth/logout/
POST /auth/change_password/
```

### User Management

```
GET /api/user-profiles/
GET /api/user-profiles/pending/
POST /api/user-profiles/{id}/approve/
POST /api/user-profiles/{id}/reject/
```

### Courses

```
GET /api/biology-cambridge/
GET /api/biology-edexcel/
GET /api/chemistry-cambridge/
GET /api/chemistry-edexcel/
GET /api/combined-sciences/
GET /api/biology-as-cambridge/
```

### Submissions

```
GET /api/homework-submissions/
GET /api/quiz-submissions/
POST /api/homework-submissions/
POST /api/quiz-submissions/
```

### Announcements

```
GET /api/announcements/
POST /api/announcements/
PATCH /api/announcements/{id}/
DELETE /api/announcements/{id}/
```

### Live Sessions

```
GET /api/live-sessions/
POST /api/live-sessions/
PATCH /api/live-sessions/{id}/
DELETE /api/live-sessions/{id}/
```

## 🎓 User Workflows

### Student Workflow

1. **Register** → Awaiting Admin Approval
2. **Receive Approval Email** → Account Activated
3. **Login** → Access Dashboard
4. **Browse Courses** → View all available subjects
5. **View Course Materials** → Access homeworks, quizzes, recordings
6. **Submit Assignments** → Upload homework/quiz answers
7. **View Grades** → Check submission feedback
8. **Join Live Sessions** → Click meeting link

### Admin Workflow

1. **Login** → Access Admin Dashboard
2. **Approve Users** → Review pending registrations
3. **View Submissions** → Check student work and provide grades
4. **Create Announcements** → Post updates for students
5. **Upload Materials** → Add homeworks and quizzes per subject
6. **Schedule Meetings** → Create live sessions with Zoom/Meet links
7. **Manage Users** → Assign/revoke user statuses

## 🎨 Design System

### Colors

- Primary: Blue (#2563eb)
- Secondary: Indigo (#4f46e5)
- Accent: Purple (#9333ea)
- Background: Slate (light mode)

### Typography

- Headings: Bold, Large (3xl - 5xl)
- Body: Regular weight, Gray-700
- Labels: Semibold, Gray-800

### Components

- Cards: White background with shadow
- Buttons: Gradient backgrounds with hover effects
- Forms: Input fields with focus states
- Modals: Centered with backdrop

## 🔄 State Management

Using Zustand for global state:

```typescript
// Authentication State
- user: User object or null
- token: Auth token
- isAuthenticated: Boolean
- isLoading: Boolean
- error: Error message or null

// Actions
- setUser(user)
- setToken(token)
- logout()
- setLoading(loading)
- setError(error)
```

## 🛡️ Security Features

- ✅ Token-based authentication
- ✅ Password validation (min 8 characters)
- ✅ Email verification via OTP
- ✅ Admin approval before access
- ✅ CORS protection
- ✅ Secure password reset flow
- ✅ Protected API routes

## 📊 Database Schema (Backend)

### User-Related

- User (Django built-in)
- UserProfile (Custom - approval status)
- OTPVerification (For password reset)

### Courses

- BiologyCambridge
- BiologyEdexcel
- ChemistryCambridge
- ChemistryEdexcel
- CombinedSciences
- BiologyasCambridge

### Content

- HomeworkSubmissions
- QuizSubmissions
- LiveSession
- Announcement
- Recordings

## 🔧 Configuration Files

### Next.js Configuration

- `tailwind.config.ts` - Tailwind CSS
- `tsconfig.json` - TypeScript
- `next.config.ts` - Next.js settings
- `postcss.config.mjs` - PostCSS

### Environment Variables

- `.env.local` - API URL configuration

## 📱 Responsive Design

### Breakpoints

- Mobile: < 768px (Full width layouts)
- Tablet: 768px - 1024px (2-column layouts)
- Desktop: > 1024px (3+ column layouts)

All pages tested and optimized for all screen sizes.

## 🧪 Testing Credentials

### Admin User

- Username: `admin` (or create your own)
- Email: `admin@example.com`
- Password: Your chosen password

### Test Student

- Register at `/register`
- Wait for admin approval
- Login and explore

## 📈 Performance Optimizations

- ✅ Code splitting with Next.js
- ✅ Image optimization
- ✅ CSS minification with Tailwind
- ✅ Font optimization (Google Fonts)
- ✅ Dynamic imports for heavy components
- ✅ Caching strategies

## 🐛 Debugging

### Enable Debug Mode

```bash
# In terminal
DEBUG=* npm run dev
```

### Check Console Errors

- Open Browser DevTools (F12)
- Go to Console tab
- Check for any red errors

### Check Network Requests

- Open Browser DevTools (F12)
- Go to Network tab
- Make API calls and check responses

## 📞 Common Issues & Solutions

### Issue: "Cannot connect to API"

**Solution**:

- Ensure backend is running on port 8000
- Check NEXT_PUBLIC_API_URL in .env.local
- Verify CORS settings in Django

### Issue: "Login fails after registration"

**Solution**:

- Check if user is approved in admin dashboard
- Verify email is correct
- Check user status in Django admin

### Issue: "Styling looks broken"

**Solution**:

- Run `npm run build` to check for errors
- Delete `.next` folder
- Run `npm run dev` again

### Issue: "Image uploads not working"

**Solution**:

- Verify Cloudinary configuration
- Check API credentials
- Test Cloudinary storage settings

## 🎯 Next Steps

1. ✅ Install and run backend
2. ✅ Install and run frontend
3. ✅ Create admin account
4. ✅ Test registration and approval flow
5. ✅ Upload course materials
6. ✅ Create test student account
7. ✅ Explore all features
8. ✅ Customize as needed

## 📚 Additional Resources

- Next.js Docs: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com
- Framer Motion: https://www.framer.com/motion
- Zustand: https://github.com/pmndrs/zustand
- Django REST: https://www.django-rest-framework.org

## ✨ Features Summary

| Feature        | Status |  Admin   | Student |
| -------------- | ------ | :------: | :-----: |
| Authentication | ✅     |   Yes    |   Yes   |
| Registration   | ✅     |   Yes    |   Yes   |
| Email OTP      | ✅     |   Yes    |   Yes   |
| User Approval  | ✅     |   Yes    |   No    |
| Dashboard      | ✅     |   Yes    |   Yes   |
| Courses        | ✅     |  Create  |  View   |
| Homeworks      | ✅     |  Upload  | Submit  |
| Quizzes        | ✅     |  Create  |  Take   |
| Live Sessions  | ✅     | Schedule |  Join   |
| Announcements  | ✅     |  Create  |  View   |
| Submissions    | ✅     |  Review  | Submit  |
| Grading        | ✅     |  Grade   |  View   |
| Comments       | 🔄     |   Yes    |   Yes   |
| Recordings     | ✅     |  Upload  |  View   |

---

**Version**: 1.0.0  
**Last Updated**: December 2024  
**Status**: Production Ready ✨
