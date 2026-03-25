export interface Course {
  id: number;
  title: string;
  description?: string;
  creator?: {
    id: number;
    username: string;
  };
  video?: string;
  thumbnail?: string;
  homework?: string;
  quizzes?: string;
  link?: string;
  created_at: string;
  updated_at: string;
}

export interface Homework {
  title: string;
  file: File;
  courseType: string;
  courseId: number;
}

export interface Quiz {
  title: string;
  file: File;
  courseType: string;
  courseId: number;
}

export interface LiveSession {
  id: number;
  title: string;
  description?: string;
  session_link?: string;
  scheduled_at: string;
  created_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  image?: string;
  created_at: string;
  updated_at: string;
}

export interface Submission {
  id: number;
  user: number;
  user_details?: { username?: string; email?: string };
  title: string;
  submission_file?: string;
  Grades?: number; // Existing field retained
  GradesString?: string; // New optional field added
  Scores?: number;
  submitted_at: string;
}

export interface UserProfile {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  approval_status: 'pending' | 'approved' | 'rejected';
  is_approved: boolean;
  approved_by?: number;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}
