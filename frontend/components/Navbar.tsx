'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import { userAPI, courseAPI } from '@/lib/api';
import { Menu, X, ChevronDown, LogOut, User, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [openSubjects, setOpenSubjects] = useState<string | null>(null);
  const { user, logout, assignedCourses, setAssignedCourses } = useAuthStore();
  const router = useRouter();

  // Fetch assigned courses when component mounts
  useEffect(() => {
    if (user) {
      fetchAssignedCourses();
    }
  }, [user]);

  const fetchAssignedCourses = async () => {
    try {
      if (!user || !user.id) {
        console.log('Navbar: No user or user.id, skipping fetch');
        return;
      }
      
      console.log('=== NAVBAR FETCHING ASSIGNED COURSES ===');
      console.log('User ID:', user.id, 'Type:', typeof user.id);
      
      // Use the new getAssignedCourses method from courseAPI
      const assigned = await courseAPI.getAssignedCourses(user.id);
      
      console.log('=== NAVBAR RECEIVED ASSIGNED COURSES ===');
      console.log('Assigned courses object:', assigned);
      console.log('Biology Cambridge count:', assigned.biology_cambridge?.length || 0);
      console.log('Chemistry Cambridge count:', assigned.chemistry_cambridge?.length || 0);
      console.log('Combined Sciences count:', assigned.combined_sciences?.length || 0);
      
      setAssignedCourses(assigned);
      // Persist to localStorage
      localStorage.setItem('assigned_courses', JSON.stringify(assigned));
      
      console.log('✓ Navbar state updated with assigned courses');
    } catch (error) {
      console.error('Failed to fetch assigned courses:', error);
      // Try to load from localStorage
      const cached = localStorage.getItem('assigned_courses');
      if (cached) {
        setAssignedCourses(JSON.parse(cached));
      } else {
        // Set empty courses on error so navbar still works
        setAssignedCourses({
          biology_cambridge: [],
          biology_edexcel: [],
          chemistry_cambridge: [],
          chemistry_edexcel: [],
          combined_sciences: [],
          biology_as_cambridge: [],
        });
      }
    }
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('assigned_courses');
    router.push('/login');
  };

  const allSubjects = [
    {
      id: 'biology-cambridge',
      name: 'Biology Cambridge',
      apiKey: 'biology_cambridge' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
    {
      id: 'biology-edexcel',
      name: 'Biology Edexcel',
      apiKey: 'biology_edexcel' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
    {
      id: 'chemistry-cambridge',
      name: 'Chemistry Cambridge',
      apiKey: 'chemistry_cambridge' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
    {
      id: 'chemistry-edexcel',
      name: 'Chemistry Edexcel',
      apiKey: 'chemistry_edexcel' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
    {
      id: 'combined-sciences',
      name: 'Combined Sciences',
      apiKey: 'combined_sciences' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
    {
      id: 'biology-as-cambridge',
      name: 'Biology AS Cambridge',
      apiKey: 'biology_as_cambridge' as keyof AssignedCourses,
      sublinks: ['Homeworks', 'Quizzes', 'Recordings', 'Live Sessions'],
    },
  ];

  // For students, show only subjects where they have assigned courses; admins see all
  const subjects = user?.is_staff
    ? allSubjects
    : assignedCourses
      ? allSubjects.filter(subject => {
          const count = (assignedCourses[subject.apiKey] || []).length;
          console.log(`Navbar filter: ${subject.name} (${subject.apiKey}) has ${count} courses`);
          return count > 0;
        })
      : [];
  
  console.log('=== NAVBAR SUBJECTS TO DISPLAY ===');
  console.log('User is staff?', user?.is_staff);
  console.log('Total subjects to show:', subjects.length);
  console.log('Subject names:', subjects.map(s => s.name));

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            href={user ? '/dashboard' : '/'}
            className="flex items-center gap-2 text-white font-bold text-2xl hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-bold">EC</span>
            </div>
            EduConnect
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-8">
            {user && (
              <>
                {/* Subjects Dropdown */}
                <div className="relative group">
                  <button className="flex items-center gap-2 text-white hover:bg-white hover:bg-opacity-10 px-3 py-2 rounded-lg transition-all duration-200">
                    <span>Subjects</span>
                    <ChevronDown className="w-4 h-4 group-hover:rotate-180 transition-transform" />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    <motion.div className="absolute left-0 mt-0 w-64 bg-white rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 origin-top">
                      {subjects.map((subject) => (
                        <div key={subject.id} className="border-b last:border-b-0">
                          <details className="group/item">
                            <summary className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 text-gray-800 font-semibold">
                              <span>{subject.name}</span>
                              <ChevronDown className="w-4 h-4 group-open/item:rotate-180 transition-transform" />
                            </summary>
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 pl-4">
                              {subject.sublinks.map((link) => {
                                const linkSlug = link.toLowerCase().replace(/\s+/g, '-');
                                return (
                                  <Link
                                    key={link}
                                    href={`/subjects/${subject.id}/${linkSlug}`}
                                    className="block px-4 py-2 text-gray-700 hover:text-blue-600 hover:font-semibold transition-colors text-sm"
                                  >
                                    {link}
                                  </Link>
                                );
                              })}
                            </div>
                          </details>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>

                <Link href="/announcements" className="text-white hover:bg-white hover:bg-opacity-10 px-3 py-2 rounded-lg transition-all">
                  Announcements
                </Link>

                {user.is_staff && (
                  <Link href="/admin" className="flex items-center gap-2 text-white hover:bg-white hover:bg-opacity-10 px-3 py-2 rounded-lg transition-all">
                    <BarChart3 className="w-4 h-4" />
                    Admin
                  </Link>
                )}
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-white font-semibold text-sm">{user.username}</p>
                  <p className="text-blue-100 text-xs">
                    {user.is_staff ? 'Admin' : 'Student'}
                  </p>
                </div>
                <div className="w-10 h-10 bg-white bg-opacity-30 rounded-full flex items-center justify-center cursor-pointer hover:bg-opacity-50 transition-all">
                  <User className="w-5 h-5 text-white" />
                </div>
                <button
                  onClick={handleLogout}
                  className="text-white hover:bg-red-500 hover:bg-opacity-20 px-3 py-2 rounded-lg transition-all flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link href="/login" className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:shadow-lg transition-all hover:scale-105">
                  Login
                </Link>
                <Link href="/register" className="border-2 border-white text-white px-6 py-2 rounded-lg font-semibold hover:bg-white hover:bg-opacity-10 transition-all">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-white p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
          >
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-blue-700 border-t border-blue-500 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-4">
                {user && (
                  <>
                    <div className="pb-4 border-b border-blue-500">
                      <p className="text-white font-semibold">{user.username}</p>
                      <p className="text-blue-100 text-sm">
                        {user.is_staff ? 'Admin' : 'Student'}
                      </p>
                    </div>

                    {/* Mobile Subjects */}
                    <div>
                      <button
                        onClick={() =>
                          setOpenSubjects(
                            openSubjects === 'subjects' ? null : 'subjects'
                          )
                        }
                        className="flex items-center justify-between w-full text-white font-semibold py-2"
                      >
                        Subjects
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            openSubjects === 'subjects' ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence>
                        {openSubjects === 'subjects' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="pl-4 space-y-2 mt-2"
                          >
                            {subjects.map((subject) => (
                              <details key={subject.id} className="group">
                                <summary className="cursor-pointer text-blue-100 hover:text-white py-2">
                                  {subject.name}
                                </summary>
                                <div className="pl-4 space-y-1">
                                  {subject.sublinks.map((link) => (
                                    <Link
                                      key={link}
                                      href={`/courses/${subject.id}/${link.toLowerCase().replace(' ', '-')}`}
                                      className="block text-blue-100 hover:text-white text-sm py-1"
                                      onClick={() => setIsOpen(false)}
                                    >
                                      {link}
                                    </Link>
                                  ))}
                                </div>
                              </details>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <Link
                      href="/announcements"
                      className="block text-white hover:text-blue-200 py-2"
                      onClick={() => setIsOpen(false)}
                    >
                      Announcements
                    </Link>

                    {user.is_staff && (
                      <Link
                        href="/admin"
                        className="block text-white hover:text-blue-200 py-2 flex items-center gap-2"
                        onClick={() => setIsOpen(false)}
                      >
                        <BarChart3 className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                      className="w-full text-left text-white hover:text-red-200 py-2 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </>
                )}

                {!user && (
                  <div className="flex flex-col gap-3">
                    <Link
                      href="/login"
                      className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold text-center"
                      onClick={() => setIsOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="border-2 border-white text-white px-4 py-2 rounded-lg font-semibold text-center"
                      onClick={() => setIsOpen(false)}
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
