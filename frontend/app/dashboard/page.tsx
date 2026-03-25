'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import { courseAPI, userAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  BookOpen,
  PlayCircle,
  Clock,
  ArrowRight,
  Grid,
  List,
  Search,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Course } from '@/types';

export default function DashboardPage() {
  const { user, isAuthenticated, assignedCourses, setAssignedCourses } = useAuthStore();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    loadData();
  }, [isAuthenticated, user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load all courses first
      const [bio_cam, bio_edx, chem_cam, chem_edx, combined, bio_as] =
        await Promise.all([
          courseAPI.getBiologyCambridge().catch(() => ({ data: [] })),
          courseAPI.getBiologyEdexcel().catch(() => ({ data: [] })),
          courseAPI.getChemistryCambridge().catch(() => ({ data: [] })),
          courseAPI.getChemistryEdexcel().catch(() => ({ data: [] })),
          courseAPI.getCombinedSciences().catch(() => ({ data: [] })),
          courseAPI.getBiologyASCambridge().catch(() => ({ data: [] })),
        ]);

      const allCourses = [
        ...(Array.isArray(bio_cam.data) ? bio_cam.data.map((c: any) => ({...c, subject_type: 'biology_cambridge'})) : []),
        ...(Array.isArray(bio_edx.data) ? bio_edx.data.map((c: any) => ({...c, subject_type: 'biology_edexcel'})) : []),
        ...(Array.isArray(chem_cam.data) ? chem_cam.data.map((c: any) => ({...c, subject_type: 'chemistry_cambridge'})) : []),
        ...(Array.isArray(chem_edx.data) ? chem_edx.data.map((c: any) => ({...c, subject_type: 'chemistry_edexcel'})) : []),
        ...(Array.isArray(combined.data) ? combined.data.map((c: any) => ({...c, subject_type: 'combined_sciences'})) : []),
        ...(Array.isArray(bio_as.data) ? bio_as.data.map((c: any) => ({...c, subject_type: 'biology_as_cambridge'})) : []),
      ];

      // For admins: show all courses immediately
      if (user?.is_staff) {
        setCourses(allCourses);
        setLoading(false);
        return;
      }

      // For students: fetch assigned courses and filter
      try {
        const assigned = await courseAPI.getAssignedCourses(user?.id || 0);
        setAssignedCourses(assigned);
        // Persist to localStorage
        localStorage.setItem('assigned_courses', JSON.stringify(assigned));
        
        // Filter courses by assigned IDs
        const assignedCourseIds = new Set<number>();
        Object.values(assigned).forEach((ids: number[]) => {
          ids.forEach(id => assignedCourseIds.add(id));
        });
        
        const filteredCourses = allCourses.filter(course => assignedCourseIds.has(course.id));
        setCourses(filteredCourses);
      } catch (error) {
        // Try to load from localStorage
        const cached = localStorage.getItem('assigned_courses');
        if (cached) {
          const assigned = JSON.parse(cached);
          setAssignedCourses(assigned);
          const assignedCourseIds = new Set<number>();
          Object.values(assigned).forEach((ids: number[]) => {
            ids.forEach(id => assignedCourseIds.add(id));
          });
          const filteredCourses = allCourses.filter(course => assignedCourseIds.has(course.id));
          setCourses(filteredCourses);
        } else {
          console.error('Failed to get assigned courses:', error);
          setCourses(allCourses);
        }
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-12"
          >
            <motion.div variants={itemVariants} className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
                Welcome back, {user?.first_name || user?.username}! 👋
              </h1>
              <p className="text-gray-600 text-lg">
                Continue your learning journey with our comprehensive courses
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
            >
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      Available Courses
                    </p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      {filteredCourses.length}
                    </p>
                  </div>
                  <BookOpen className="w-12 h-12 text-blue-200" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      {user?.is_staff ? 'Total Subjects' : 'My Subjects'}
                    </p>
                    <p className="text-3xl font-bold text-indigo-600 mt-2">
                      {user?.is_staff
                        ? 6
                        : assignedCourses
                        ? Object.values(assignedCourses).filter(
                            (courses) => courses.length > 0
                          ).length
                        : 0}
                    </p>
                  </div>
                  <PlayCircle className="w-12 h-12 text-indigo-200" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      My Progress
                    </p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">
                      0%
                    </p>
                  </div>
                  <Clock className="w-12 h-12 text-purple-200" />
                </div>
              </div>
            </motion.div>

            {/* Assigned Subjects for Students */}
            {!user?.is_staff && assignedCourses && (
              <motion.div variants={itemVariants} className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">My Assigned Subjects</h2>
                {(() => {
                  console.log('=== DASHBOARD ASSIGNED SUBJECTS ===');
                  console.log('assignedCourses:', assignedCourses);
                  const subjects = [
                    { id: 'biology_cambridge', name: 'Biology Cambridge', color: 'blue' },
                    { id: 'biology_edexcel', name: 'Biology Edexcel', color: 'indigo' },
                    { id: 'chemistry_cambridge', name: 'Chemistry Cambridge', color: 'purple' },
                    { id: 'chemistry_edexcel', name: 'Chemistry Edexcel', color: 'pink' },
                    { id: 'combined_sciences', name: 'Combined Sciences', color: 'green' },
                    { id: 'biology_as_cambridge', name: 'Biology AS Cambridge', color: 'teal' },
                  ];
                  
                  subjects.forEach(subject => {
                    const count = (assignedCourses as any)[subject.id]?.length || 0;
                    console.log(`${subject.name}: ${count} courses`);
                  });
                  
                  const filtered = subjects.filter(subject => 
                    (assignedCourses as any)[subject.id]?.length > 0
                  );
                  console.log('Filtered subjects to display:', filtered.map(s => s.name));
                  return null;
                })()}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { id: 'biology_cambridge', name: 'Biology Cambridge', color: 'blue' },
                    { id: 'biology_edexcel', name: 'Biology Edexcel', color: 'indigo' },
                    { id: 'chemistry_cambridge', name: 'Chemistry Cambridge', color: 'purple' },
                    { id: 'chemistry_edexcel', name: 'Chemistry Edexcel', color: 'pink' },
                    { id: 'combined_sciences', name: 'Combined Sciences', color: 'green' },
                    { id: 'biology_as_cambridge', name: 'Biology AS Cambridge', color: 'teal' },
                  ]
                    .filter(
                      (subject) =>
                        (assignedCourses as any)[subject.id]?.length > 0
                    )
                    .map((subject) => (
                      <div
                        key={subject.id}
                        className={`bg-white rounded-lg shadow-md p-6 border-l-4 border-${subject.color}-500 hover:shadow-lg transition-all`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-gray-800 text-lg mb-1">
                              {subject.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {(assignedCourses as any)[subject.id]?.length || 0}{' '}
                              course{(assignedCourses as any)[subject.id]?.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                          <BookOpen className={`w-10 h-10 text-${subject.color}-200`} />
                        </div>
                      </div>
                    ))}
                </div>
                {Object.values(assignedCourses).every((courses) => courses.length === 0) && (
                  <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg font-semibold">No subjects assigned yet</p>
                    <p className="text-gray-500">Contact your administrator to get subjects assigned</p>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>

          {/* Search and Filter */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div className="flex gap-2 bg-white rounded-lg shadow-md p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded transition-all ${
                  viewMode === 'grid'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded transition-all ${
                  viewMode === 'list'
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </motion.div>

          {/* Courses */}
          {loading ? (
            <motion.div
              variants={itemVariants}
              className="text-center py-12"
            >
              <div className="inline-block">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              </div>
              <p className="text-gray-600 mt-4">Loading courses...</p>
            </motion.div>
          ) : filteredCourses.length === 0 ? (
            <motion.div
              variants={itemVariants}
              className="text-center py-12 bg-white rounded-lg"
            >
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No courses available yet</p>
              <p className="text-gray-500">
                Check back later for new courses
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'space-y-4'
              }
            >
              {filteredCourses.map((course, index) => (
                <motion.div
                  key={course.subject_type ? `${course.subject_type}-${course.id}` : `course-${index}-${course.id}`}
                  variants={itemVariants}
                  whileHover={{ y: -5 }}
                  className="group bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  {/* Course Image */}
                  {course.thumbnail && (
                    <div className="relative h-40 bg-gradient-to-br from-blue-400 to-indigo-600 overflow-hidden">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  {/* Course Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                      {course.title}
                    </h3>

                    {course.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {course.description}
                      </p>
                    )}

                    {/* Metadata */}
                    <div className="space-y-2 mb-4 text-sm text-gray-500">
                      {course.creator && (
                        <p>
                          Instructor:{' '}
                          <span className="text-gray-700 font-semibold">
                            {course.creator.username}
                          </span>
                        </p>
                      )}
                      <p>
                        Created:{' '}
                        <span className="text-gray-700 font-semibold">
                          {new Date(course.created_at).toLocaleDateString()}
                        </span>
                      </p>
                    </div>

                    {/* Action Button */}
                    <button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group/btn">
                      View Course
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
