import { create } from 'zustand';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser?: boolean;
}

export interface AssignedCourses {
  biology_cambridge: number[];
  biology_edexcel: number[];
  chemistry_cambridge: number[];
  chemistry_edexcel: number[];
  combined_sciences: number[];
  biology_as_cambridge: number[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  assignedCourses: AssignedCourses | null;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAssignedCourses: (courses: AssignedCourses | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  assignedCourses: null,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token) => set({ token }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setAssignedCourses: (assignedCourses) => set({ assignedCourses }),
  logout: () => set({ user: null, token: null, isAuthenticated: false, assignedCourses: null }),
}));
