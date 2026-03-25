# EduConnect Frontend - Advanced Learning Platform

A fully-featured, production-ready Next.js frontend with Tailwind CSS, animations, and complete integration with Django backend.

## 🎯 Features

### Authentication & User Management

- ✅ User Registration with validation
- ✅ Email-based Login with admin approval system
- ✅ Forgot Password with OTP verification
- ✅ Email OTP (10-minute validity)
- ✅ Change Password functionality
- ✅ Token-based authentication (JWT)

### Student Dashboard

- ✅ View all available courses
- ✅ Browse 6 different science subjects
- ✅ Course filtering and search
- ✅ Grid/List view toggle
- ✅ Course progress tracking
- ✅ View announcements

### Course Navigation

- ✅ Dropdown menus for all subjects
- ✅ Nested navigation for course materials
- ✅ Sublinks:
  - Homeworks
  - Quizzes
  - Recordings
  - Live Sessions

### Subjects Available

1. Biology Cambridge
2. Biology Edexcel
3. Chemistry Cambridge
4. Chemistry Edexcel
5. Combined Sciences
6. Biology AS Cambridge

### Admin Dashboard (Staff Only)

- ✅ Pending user approvals
- ✅ View student submissions (homework & quizzes)
- ✅ Manage announcements (create, edit, delete)
- ✅ View live sessions
- ✅ Student rejection with custom reasons
- ✅ Real-time statistics

### Admin Content Management

- ✅ Upload homeworks for courses
- ✅ Upload quizzes for courses
- ✅ Create live session meetings with links
- ✅ File management with CloudinaryStorage
- ✅ Per-subject content organization

### Advanced Features

- ✅ Fully animated UI with Framer Motion
- ✅ Responsive design (Mobile, Tablet, Desktop)
- ✅ Dark mode ready
- ✅ Toast notifications (react-hot-toast)
- ✅ State management (Zustand)
- ✅ TypeScript support
- ✅ Error handling with user feedback
- ✅ Loading states and spinners
- ✅ Beautiful gradients and hover effects

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+ and npm
- Backend running on `http://localhost:8000`
- Python 3.9+ with Django backend configured

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Configure Environment

Create/update `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### Step 3: Start Development Server

```bash
npm run dev
```

The frontend will be available at: `http://localhost:3000`

### Step 4: Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
frontend/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── register/
│   │   └── page.tsx            # Registration page
│   ├── forgot-password/
│   │   └── page.tsx            # Password reset page
│   ├── dashboard/
│   │   └── page.tsx            # Student dashboard
│   ├── announcements/
│   │   └── page.tsx            # Announcements page
│   ├── admin/
│   │   ├── page.tsx            # Admin dashboard
│   │   └── content/
│   │       └── page.tsx        # Content management
│   ├── courses/
│   │   └── [subject]/          # Dynamic course routes
│   └── layout.tsx
│
├── components/
│   └── Navbar.tsx              # Main navigation component
│
├── lib/
│   ├── api.ts                  # API client and endpoints
│   └── store.ts                # Zustand store
│
├── types/
│   └── index.ts                # TypeScript types
│
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json
```

## 🔐 Authentication Flow

### Registration

1. User fills registration form
2. Account created with status: `pending`
3. Admin receives email notification
4. User cannot login until approved

### Login

1. User enters credentials
2. System checks approval status
3. If approved: generates token
4. If pending/rejected: shows appropriate message

### Password Reset

1. User enters email → OTP sent to email
2. User verifies OTP (valid for 10 minutes)
3. User creates new password
4. Password updated successfully

## 👨‍💼 Admin Features

### User Management

- View all pending users
- Approve users (email notification sent)
- Reject users with custom reason (email notification sent)
- See user approval timeline

### Submission Review

- View homework submissions with grades
- View quiz submissions with scores
- See submission timestamps
- Filter by user, subject, or date

### Content Management

- Create announcements with images
- Upload homeworks per subject
- Upload quizzes per subject
- Schedule live sessions with meeting links
- View all created content

### Dashboard Analytics

- Total pending users count
- Total submissions count
- Total announcements count
- Live sessions count

## 🎨 Design Features

### UI/UX

- **Gradients**: Blue, Indigo, Purple color scheme
- **Animations**: Smooth transitions with Framer Motion
- **Responsive**: Mobile-first design approach
- **Dark Mode Ready**: Easy to implement
- **Icons**: Lucide React icons throughout
- **Components**: Reusable, well-structured

### Accessibility

- Proper semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- High contrast colors
- Clear focus states

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

All pages fully responsive and tested.

## 🔗 API Integration

### Authentication Endpoints

- `POST /auth/register/` - User registration
- `POST /auth/login/` - User login
- `POST /auth/logout/` - User logout
- `POST /auth/change_password/` - Change password

### User Management

- `GET /user-profiles/` - Get user profiles
- `GET /user-profiles/pending/` - Get pending approvals
- `POST /user-profiles/{id}/approve/` - Approve user
- `POST /user-profiles/{id}/reject/` - Reject user

### Password Reset

- `POST /password-reset/forgot_password/` - Request OTP
- `POST /password-reset/verify_otp/` - Verify OTP
- `POST /password-reset/reset_password/` - Reset password

### Course Management

- `GET /biology-cambridge/`
- `GET /biology-edexcel/`
- `GET /chemistry-cambridge/`
- `GET /chemistry-edexcel/`
- `GET /combined-sciences/`
- `GET /biology-as-cambridge/`

### Submissions

- `GET /homework-submissions/`
- `GET /quiz-submissions/`
- `POST /homework-submissions/` - Submit homework
- `POST /quiz-submissions/` - Submit quiz

### Announcements

- `GET /announcements/`
- `POST /announcements/` - Create announcement (admin)
- `PATCH /announcements/{id}/` - Update announcement (admin)
- `DELETE /announcements/{id}/` - Delete announcement (admin)

### Live Sessions

- `GET /live-sessions/`
- `POST /live-sessions/` - Create session (admin)
- `PATCH /live-sessions/{id}/` - Update session (admin)
- `DELETE /live-sessions/{id}/` - Delete session (admin)

## 🎓 Course Structure

Each subject contains:

- **Homeworks**: Assignments for practice
- **Quizzes**: Assessments with automatic grading
- **Recordings**: Video content from live sessions
- **Live Sessions**: Real-time interactive classes

## 🔧 Development Tips

### Adding New Pages

1. Create file in `app/[route]/page.tsx`
2. Import Navbar and necessary components
3. Use containerVariants and itemVariants for animations
4. Integrate with API using lib/api.ts

### Adding New Features

1. Update types in `types/index.ts`
2. Add API endpoints in `lib/api.ts`
3. Create/update component
4. Test with backend

### Styling

- Use Tailwind classes
- Follow existing gradient patterns
- Use `transition-all` for smooth changes
- Apply `hover:` and `focus:` states

## 📦 Dependencies

- **next**: ^16.0.10 - React framework
- **react**: ^19.2.1 - UI library
- **axios**: ^1.6.0 - HTTP client
- **zustand**: ^4.4.0 - State management
- **framer-motion**: ^10.16.4 - Animations
- **react-hot-toast**: ^2.4.1 - Notifications
- **lucide-react**: ^0.263.1 - Icons
- **tailwindcss**: ^4 - Styling
- **typescript**: ^5 - Type safety

## 🐛 Troubleshooting

### API Connection Issues

- Ensure backend is running on port 8000
- Check NEXT_PUBLIC_API_URL in .env.local
- Verify CORS settings in Django

### Authentication Errors

- Clear localStorage: `localStorage.clear()`
- Check browser console for detailed errors
- Verify token is being stored correctly

### Styling Issues

- Run `npm run build` to check for CSS errors
- Clear `.next` folder and rebuild
- Ensure Tailwind config is correct

## 📝 Common Routes

| Route              | Purpose            | Auth Required |
| ------------------ | ------------------ | :-----------: |
| `/`                | Landing page       |      No       |
| `/login`           | Login              |      No       |
| `/register`        | Registration       |      No       |
| `/forgot-password` | Password reset     |      No       |
| `/dashboard`       | Student dashboard  |      Yes      |
| `/announcements`   | View announcements |      Yes      |
| `/admin`           | Admin dashboard    |  Yes (Admin)  |
| `/admin/content`   | Content management |  Yes (Admin)  |

## 🚢 Deployment

### Vercel (Recommended)

```bash
vercel deploy
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 📄 Environment Variables

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Optional: For production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

## 🤝 Contributing

To contribute:

1. Create feature branch: `git checkout -b feature/AmazingFeature`
2. Commit changes: `git commit -m 'Add AmazingFeature'`
3. Push to branch: `git push origin feature/AmazingFeature`
4. Open Pull Request

## 📞 Support

For issues or questions:

1. Check existing issues
2. Create new issue with details
3. Include error messages and screenshots
4. Test on latest versions

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

**Built with ❤️ using Next.js, Tailwind CSS, and React**
