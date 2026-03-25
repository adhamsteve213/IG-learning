import axios from 'axios';
import { AssignedCourses } from './store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  // Get the full URL (baseURL + url)
  const fullUrl = config.url?.startsWith('http') 
    ? config.url 
    : `${config.baseURL || ''}${config.url || ''}`;
  
  // Don't add token to login/register/password-reset endpoints
  const authPaths = ['/auth/login', '/auth/register', '/password-reset'];
  const isAuthEndpoint = authPaths.some(path => fullUrl.includes(path));
  
  console.log('=== REQUEST INTERCEPTOR ===');
  console.log('URL:', config.url);
  console.log('Full URL:', fullUrl);
  console.log('Is auth endpoint?', isAuthEndpoint);
  
  if (isAuthEndpoint) {
    // Explicitly remove Authorization header for auth endpoints
    delete config.headers.Authorization;
    console.log('✓ Removed Authorization header for auth endpoint');
  } else {
    const token = localStorage.getItem('auth_token');
    console.log('Token from storage:', token ? `${token.substring(0, 10)}...` : 'NONE');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
      console.log('✓ Added Authorization header');
    }
  }
  
  console.log('Final headers:', config.headers);
  return config;
});

// Add response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => {
    console.log('Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    password: string;
    password_confirm: string;
  }) => apiClient.post('/auth/register/', data),

  login: (username: string, password: string) =>
    apiClient.post('/auth/login/', { username, password }),

  logout: () => apiClient.post('/auth/logout/'),

  forgotPassword: (email: string) =>
    apiClient.post('/password-reset/forgot_password/', { email }),

  verifyOTP: (email: string, otp: string) =>
    apiClient.post('/password-reset/verify_otp/', { email, otp }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    apiClient.post('/password-reset/reset_password/', {
      email,
      otp,
      new_password: newPassword,
    }),

  changePassword: (oldPassword: string, newPassword: string) =>
    apiClient.post('/auth/change_password/', {
      old_password: oldPassword,
      new_password: newPassword,
    }),
};

// User Profile APIs
export const userAPI = {
  getProfile: () => apiClient.get('/profiles/'),
  getMyProfile: () => apiClient.get('/profiles/'),
  getCurrentUserProfile: () => apiClient.get('/profiles/'),  // Gets current authenticated user's profile
  getAllUsers: () => apiClient.get('/profiles/'),
  getUserById: (id: string) => apiClient.get(`/profiles/${id}/`),
  createUser: (data: any) =>
    apiClient.post('/profiles/', data),
  updateProfile: (id: string, data: any) =>
    apiClient.patch(`/profiles/${id}/`, data),
  updateUser: (id: string, data: any) =>
    apiClient.patch(`/profiles/${id}/`, data),
  deleteUser: (id: string) =>
    apiClient.delete(`/profiles/${id}/`),
  getPendingUsers: () => apiClient.get('/profiles/pending/'),
  approveUser: (id: string) =>
    apiClient.post(`/profiles/${id}/approve/`, {}),
  rejectUser: (id: string, reason: string) =>
    apiClient.post(`/profiles/${id}/reject/`, {
      rejection_reason: reason,
    }),
  setRole: (id: string, isStaff: boolean) =>
    apiClient.post(`/profiles/${id}/set_role/`, { is_staff: isStaff }),
  setSubjects: (id: string, payload: any) =>
    apiClient.post(`/profiles/${id}/set_subjects/`, payload),
};

// Course APIs
export const courseAPI = {
  // Method to get assigned courses for current user
  getAssignedCourses: async (userId: number) => {
    console.log('=== GET ASSIGNED COURSES DEBUG ===');
    console.log('Fetching for user ID:', userId, 'Type:', typeof userId);
    
    try {
      const courses: AssignedCourses = {
        biology_cambridge: [],
        biology_edexcel: [],
        chemistry_cambridge: [],
        chemistry_edexcel: [],
        combined_sciences: [],
        biology_as_cambridge: [],
      };

      // Fetch all course types and filter by current user
      const [bio_cam, bio_edx, chem_cam, chem_edx, combined, bio_as] = await Promise.all([
        apiClient.get('/biology-cambridge/'),
        apiClient.get('/biology-edexcel/'),
        apiClient.get('/chemistry-cambridge/'),
        apiClient.get('/chemistry-edexcel/'),
        apiClient.get('/combined-sciences/'),
        apiClient.get('/biology-as-cambridge/'),
      ]);

      // Filter courses by user assignment
      if (Array.isArray(bio_cam.data)) {
        console.log('Biology Cambridge total courses:', bio_cam.data.length);
        bio_cam.data.forEach((course: any) => {
          console.log(`Course "${course.title}" (ID: ${course.id}):`);
          console.log('  - assigned_to_users:', course.assigned_to_users);
          const isAssigned = course.assigned_to_users?.some((u: any) => {
            console.log(`    - Checking user ${u.id} (${typeof u.id}) === ${userId} (${typeof userId}): ${u.id === userId}`);
            return u.id === userId;
          });
          console.log('  - Is assigned to current user:', isAssigned);
        });
        
        courses.biology_cambridge = bio_cam.data
          .filter((course: any) => course.assigned_to_users?.some((u: any) => u.id === userId))
          .map((course: any) => course.id);
        
        console.log('Filtered biology_cambridge IDs:', courses.biology_cambridge);
      }
      if (Array.isArray(bio_edx.data)) {
        console.log('\nBiology Edexcel total courses:', bio_edx.data.length);
        const filtered = bio_edx.data.filter((course: any) => 
          course.assigned_to_users?.some((u: any) => u.id === userId)
        );
        console.log('  Filtered count:', filtered.length);
        courses.biology_edexcel = filtered.map((course: any) => course.id);
      }
      if (Array.isArray(chem_cam.data)) {
        console.log('\nChemistry Cambridge total courses:', chem_cam.data.length);
        const filtered = chem_cam.data.filter((course: any) => 
          course.assigned_to_users?.some((u: any) => u.id === userId)
        );
        console.log('  Filtered count:', filtered.length);
        courses.chemistry_cambridge = filtered.map((course: any) => course.id);
      }
      if (Array.isArray(chem_edx.data)) {
        console.log('\nChemistry Edexcel total courses:', chem_edx.data.length);
        const filtered = chem_edx.data.filter((course: any) => 
          course.assigned_to_users?.some((u: any) => u.id === userId)
        );
        console.log('  Filtered count:', filtered.length);
        courses.chemistry_edexcel = filtered.map((course: any) => course.id);
      }
      if (Array.isArray(combined.data)) {
        console.log('\nCombined Sciences total courses:', combined.data.length);
        const filtered = combined.data.filter((course: any) => 
          course.assigned_to_users?.some((u: any) => u.id === userId)
        );
        console.log('  Filtered count:', filtered.length);
        courses.combined_sciences = filtered.map((course: any) => course.id);
      }
      if (Array.isArray(bio_as.data)) {
        console.log('\nBiology AS Cambridge total courses:', bio_as.data.length);
        const filtered = bio_as.data.filter((course: any) => 
          course.assigned_to_users?.some((u: any) => u.id === userId)
        );
        console.log('  Filtered count:', filtered.length);
        courses.biology_as_cambridge = filtered.map((course: any) => course.id);
      }

      console.log('=== FINAL ASSIGNED COURSES ===');
      console.log(courses);
      return courses;
    } catch (error) {
      console.error('Failed to get assigned courses:', error);
      throw error;
    }
  },

  // Biology Cambridge
  getBiologyCambridge: () => apiClient.get('/biology-cambridge/'),
  getBiologyCambridgeDetail: (id: string) =>
    apiClient.get(`/biology-cambridge/${id}/`),
  createBiologyCambridge: (data: any) =>
    apiClient.post('/biology-cambridge/', data),
  updateBiologyCambridge: (id: string, data: any) =>
    apiClient.patch(`/biology-cambridge/${id}/`, data),
  deleteBiologyCambridge: (id: string) =>
    apiClient.delete(`/biology-cambridge/${id}/`),
  assignBiologyCambridge: (id: string, userId: string) =>
    apiClient.post(`/biology-cambridge/${id}/assign_to_user/`, {
      user_id: userId,
    }),

  // Biology Edexcel
  getBiologyEdexcel: () => apiClient.get('/biology-edexcel/'),
  getBiologyEdexcelDetail: (id: string) =>
    apiClient.get(`/biology-edexcel/${id}/`),
  createBiologyEdexcel: (data: any) =>
    apiClient.post('/biology-edexcel/', data),

  // Chemistry Cambridge
  getChemistryCambridge: () => apiClient.get('/chemistry-cambridge/'),
  getChemistryCambridgeDetail: (id: string) =>
    apiClient.get(`/chemistry-cambridge/${id}/`),

  // Chemistry Edexcel
  getChemistryEdexcel: () => apiClient.get('/chemistry-edexcel/'),
  getChemistryEdexcelDetail: (id: string) =>
    apiClient.get(`/chemistry-edexcel/${id}/`),

  // Combined Sciences
  getCombinedSciences: () => apiClient.get('/combined-sciences/'),
  getCombinedSciencesDetail: (id: string) =>
    apiClient.get(`/combined-sciences/${id}/`),

  // Biology AS Cambridge
  getBiologyASCambridge: () => apiClient.get('/biology-as-cambridge/'),
  getBiologyASCambridgeDetail: (id: string) =>
    apiClient.get(`/biology-as-cambridge/${id}/`),

  // Get courses by subject slug (returns both courses and maps to API endpoint)
  getCoursesBySubjectSlug: (slug: string) => {
    const slugToEndpoint: Record<string, string> = {
      'biology-cambridge': '/biology-cambridge/',
      'biology-edexcel': '/biology-edexcel/',
      'chemistry-cambridge': '/chemistry-cambridge/',
      'chemistry-edexcel': '/chemistry-edexcel/',
      'combined-sciences': '/combined-sciences/',
      'biology-as-cambridge': '/biology-as-cambridge/',
    };
    const endpoint = slugToEndpoint[slug];
    if (!endpoint) throw new Error(`Unknown subject: ${slug}`);
    return apiClient.get(endpoint);
  },

  // Get user's assigned courses for a specific subject
  getAssignedCoursesBySubject: async (userId: number, slug: string) => {
    try {
      const response = await courseAPI.getCoursesBySubjectSlug(slug);
      const courses = Array.isArray(response.data) ? response.data : response.data.results || [];
      
      // Filter to only courses assigned to this user
      return courses.filter((course: any) => 
        course.assigned_to_users?.some((u: any) => u.id === userId)
      );
    } catch (error) {
      console.error(`Failed to get courses for subject ${slug}:`, error);
      return [];
    }
  },
};

// Submissions APIs
export const submissionAPI = {
  getHomeworkSubmissions: () => apiClient.get('/homework-submissions/'),
  getHomeworkSubmissionDetail: (id: string) =>
    apiClient.get(`/homework-submissions/${id}/`),
  submitHomework: (data: any) =>
    apiClient.post('/homework-submissions/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  setHomeworkGrade: (id: string, grade: string) =>
    apiClient.patch(`/homework-submissions/${id}/set_grade/`, { Grades: grade }),

  getQuizSubmissions: () => apiClient.get('/quiz-submissions/'),
  getQuizSubmissionDetail: (id: string) =>
    apiClient.get(`/quiz-submissions/${id}/`),
  submitQuiz: (data: any) => apiClient.post('/quiz-submissions/', data),
};

// Announcement APIs
export const announcementAPI = {
  getAnnouncements: () => apiClient.get('/announcements/'),
  getAnnouncementDetail: (id: string) =>
    apiClient.get(`/announcements/${id}/`),
  createAnnouncement: (data: any) =>
    apiClient.post('/announcements/', data),
  updateAnnouncement: (id: string, data: any) =>
    apiClient.patch(`/announcements/${id}/`, data),
  deleteAnnouncement: (id: string) =>
    apiClient.delete(`/announcements/${id}/`),
};

// Live Session APIs
export const sessionAPI = {
  getSessions: () => apiClient.get('/live-sessions/'),
  getLiveSessions: () => apiClient.get('/live-sessions/'),
  getLiveSessionDetail: (id: string) =>
    apiClient.get(`/live-sessions/${id}/`),
  createSession: (data: any) =>
    apiClient.post('/live-sessions/', data),
  createLiveSession: (data: any) =>
    apiClient.post('/live-sessions/', data),
  updateLiveSession: (id: string, data: any) =>
    apiClient.patch(`/live-sessions/${id}/`, data),
  deleteSession: (id: string) =>
    apiClient.delete(`/live-sessions/${id}/`),
  deleteLiveSession: (id: string) =>
    apiClient.delete(`/live-sessions/${id}/`),
};

// Recording APIs
export const recordingAPI = {
  getRecordings: () => apiClient.get('/recordings/'),
  getRecordingDetail: (id: string) =>
    apiClient.get(`/recordings/${id}/`),
  createRecording: (data: any) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('subject', data.subject);
    if (data.video_file) formData.append('video_file', data.video_file);
    if (data.video_link) formData.append('video_link', data.video_link);
    return apiClient.post('/recordings/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteRecording: (id: string) =>
    apiClient.delete(`/recordings/${id}/`),
};

// Homework APIs
export const homeworkAPI = {
  getHomeworks: () => apiClient.get('/homeworks/'),
  getHomeworksBySubject: (subject: string) =>
    apiClient.get(`/homeworks/?subject=${subject}`),
  createHomework: (data: any) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('subject', data.subject);
    if (data.file) formData.append('file', data.file);
    return apiClient.post('/homeworks/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteHomework: (id: string) =>
    apiClient.delete(`/homeworks/${id}/`),
};

// Quiz APIs
export const quizAPI = {
  getQuizzes: () => apiClient.get('/quizzes/'),
  getQuizzesBySubject: (subject: string) =>
    apiClient.get(`/quizzes/?subject=${subject}`),
  createQuiz: (data: any) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('subject', data.subject);
    if (data.file) formData.append('file', data.file);
    return apiClient.post('/quizzes/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteQuiz: (id: string) =>
    apiClient.delete(`/quizzes/${id}/`),
};

export default apiClient;
