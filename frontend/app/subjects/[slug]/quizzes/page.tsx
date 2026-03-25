'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import { quizAPI, courseAPI } from '@/lib/api';
import { resolveFileUrl } from '@/lib/fileUrl';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Upload,
  HelpCircle,
  Download,
  Plus,
  X,
  Trash2,
} from 'lucide-react';

export default function QuizzesPage() {
  const params = useParams();
  const router = useRouter();
  const subjectSlug = params.slug as string;
  const { user, assignedCourses, setAssignedCourses } = useAuthStore();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [assignedCourses_Subject, setAssignedCoursesSubject] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [hasAccess, setHasAccess] = useState(true);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    file: null as File | null,
  });

  const subjectNames: Record<string, string> = {
    'biology-cambridge': 'Biology Cambridge',
    'biology-edexcel': 'Biology Edexcel',
    'chemistry-cambridge': 'Chemistry Cambridge',
    'chemistry-edexcel': 'Chemistry Edexcel',
    'combined-sciences': 'Combined Sciences',
    'biology-as-cambridge': 'Biology AS Cambridge',
  };

  const slugToApiKey: Record<string, keyof AssignedCourses> = {
    'biology-cambridge': 'biology_cambridge',
    'biology-edexcel': 'biology_edexcel',
    'chemistry-cambridge': 'chemistry_cambridge',
    'chemistry-edexcel': 'chemistry_edexcel',
    'combined-sciences': 'combined_sciences',
    'biology-as-cambridge': 'biology_as_cambridge',
  };

  useEffect(() => {
    checkAccess();
  }, [subjectSlug, user, assignedCourses]);

  const checkAccess = async () => {
    // Admins have access to everything
    if (user?.is_staff) {
      setHasAccess(true);
      loadQuizzes();
      return;
    }

    // Students need assigned courses
    let courses = assignedCourses;
    if (!courses && user) {
      try {
        const assigned = await courseAPI.getAssignedCourses(user.id);
        courses = assigned;
        setAssignedCourses(assigned);
      } catch (error) {
        setHasAccess(false);
        toast.error('You do not have access to this subject');
        router.push('/dashboard');
        return;
      }
    }

    // Check if user has any courses in this subject
    const apiKey = slugToApiKey[subjectSlug];
    if (!apiKey) {
      setHasAccess(false);
      router.push('/dashboard');
      return;
    }

    const hasAssignedCourses = courses && (courses[apiKey] || []).length > 0;
    if (!hasAssignedCourses) {
      setHasAccess(false);
      toast.error('You do not have access to this subject');
      router.push('/dashboard');
      return;
    }

    setHasAccess(true);

    // Load assigned courses for this subject
    try {
      const subjectCourses = await courseAPI.getAssignedCoursesBySubject(user?.id || 0, subjectSlug);
      setAssignedCoursesSubject(subjectCourses);
    } catch (error) {
      console.error('Failed to load assigned courses:', error);
    }

    loadQuizzes();
  };

  const loadQuizzes = async () => {
    if (!hasAccess) return;
    
    setLoading(true);
    try {
      // Map slug to subject name for API
      const subjectMap: Record<string, string> = {
        'biology-cambridge': 'Biology Cambridge',
        'biology-edexcel': 'Biology Edexcel',
        'chemistry-cambridge': 'Chemistry Cambridge',
        'chemistry-edexcel': 'Chemistry Edexcel',
        'combined-sciences': 'Combined Sciences',
        'biology-as-cambridge': 'Biology AS Cambridge',
      };
      
      const res = await quizAPI.getQuizzesBySubject(
        subjectMap[subjectSlug] || subjectSlug
      );
      let allQuizzes = res.data.results || res.data || [];

      // For students: filter to only show quizzes from assigned courses
      if (!user?.is_staff && assignedCourses_Subject.length > 0) {
        const assignedCourseIds = new Set(assignedCourses_Subject.map((c: any) => c.id));
        allQuizzes = allQuizzes.filter((qz: any) => 
          assignedCourseIds.has(qz.course_id) || !qz.course_id
        );
      }

      setQuizzes(allQuizzes);
    } catch (error) {
      console.log('No quizzes yet or API not ready');
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || !uploadForm.file) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const subjectMap: Record<string, string> = {
        'biology-cambridge': 'Biology Cambridge',
        'biology-edexcel': 'Biology Edexcel',
        'chemistry-cambridge': 'Chemistry Cambridge',
        'chemistry-edexcel': 'Chemistry Edexcel',
        'combined-sciences': 'Combined Sciences',
        'biology-as-cambridge': 'Biology AS Cambridge',
      };

      await quizAPI.createQuiz({
        title: uploadForm.title,
        description: uploadForm.description,
        subject: subjectMap[subjectSlug] || subjectSlug,
        file: uploadForm.file,
      });

      toast.success('Quiz uploaded successfully! ✅');
      setUploadForm({ title: '', description: '', file: null });
      setShowUploadModal(false);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await quizAPI.deleteQuiz(String(id));
      toast.success('Quiz deleted successfully! ✅');
    } catch (error) {
      toast.error('Failed to delete quiz');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <main className="pt-20 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={itemVariants} className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                {subjectNames[subjectSlug] || subjectSlug}
              </h1>
              <p className="text-gray-600">Quizzes & Tests</p>
            </div>
            {user?.is_staff && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Upload Quiz
              </button>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="flex gap-2 text-sm text-gray-600">
            <a href="/dashboard" className="hover:text-blue-600">Dashboard</a>
            <span>→</span>
            <span>{subjectNames[subjectSlug]}</span>
            <span>→</span>
            <span className="text-blue-600 font-semibold">Quizzes</span>
          </motion.div>
        </motion.div>

        {/* Quizzes Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {quizzes.length === 0 && !loading ? (
            <motion.div
              variants={itemVariants}
              className="col-span-full text-center py-12"
            >
              <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {user?.is_staff
                  ? 'No quizzes uploaded yet. Click "Upload Quiz" to add one.'
                  : 'No quizzes available yet.'}
              </p>
            </motion.div>
          ) : (
            quizzes.map((quiz: any, index: number) => (
              <motion.div
                key={quiz.id || index}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <HelpCircle className="w-8 h-8 text-purple-600" />
                  {user?.is_staff && (
                    <button
                      onClick={() => handleDelete(quiz.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {quiz.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {quiz.description}
                </p>
                <div className="flex gap-2">
                  {quiz.file && (
                    <a
                      href={resolveFileUrl(quiz.file)}
                      download
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-600 rounded-lg font-semibold transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  )}
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-pink-50 hover:bg-pink-100 text-pink-600 rounded-lg font-semibold transition-all">
                    <Upload className="w-4 h-4" />
                    Submit
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Upload Quiz</h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Quiz Title
                  </label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, title: e.target.value })
                    }
                    placeholder="Quiz title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, description: e.target.value })
                    }
                    placeholder="Quiz description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload Quiz File
                  </label>
                  <input
                    type="file"
                    onChange={(e) =>
                      setUploadForm({
                        ...uploadForm,
                        file: e.target.files?.[0] || null,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </main>
  );
}
