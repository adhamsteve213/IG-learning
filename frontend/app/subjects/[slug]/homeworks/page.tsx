"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import { homeworkAPI, courseAPI, submissionAPI } from '@/lib/api';
import { resolveFileUrl } from '@/lib/fileUrl';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Upload,
  FileText,
  Download,
  Plus,
  X,
  Trash2,
} from 'lucide-react';

export default function HomeworksPage() {
  const params = useParams();
  const router = useRouter();
  const subjectSlug = params.slug as string;
  const { user, assignedCourses, setAssignedCourses } = useAuthStore();
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [assignedCourses_Subject, setAssignedCoursesSubject] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedHomework, setSelectedHomework] = useState<any | null>(null);
  const [hasAccess, setHasAccess] = useState(true);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    file: null as File | null,
  });
  const [submitForm, setSubmitForm] = useState({
    title: '',
    file: null as File | null,
  });

  // Subject names mapping
  const subjectNames: Record<string, string> = {
    'biology-cambridge': 'Biology Cambridge',
    'biology-edexcel': 'Biology Edexcel',
    'chemistry-cambridge': 'Chemistry Cambridge',
    'chemistry-edexcel': 'Chemistry Edexcel',
    'combined-sciences': 'Combined Sciences',
    'biology-as-cambridge': 'Biology AS Cambridge',
  };

  // Mapping slug to API key
  const slugToApiKey: Record<string, keyof AssignedCourses> = {
    'biology-cambridge': 'biology_cambridge',
    'biology-edexcel': 'biology_edexcel',
    'chemistry-cambridge': 'chemistry_cambridge',
    'chemistry-edexcel': 'chemistry_edexcel',
    'combined-sciences': 'combined_sciences',
    'biology-as-cambridge': 'biology_as_cambridge',
  };

  // Map slug to backend submission FK field name
  const slugToSubmissionField: Record<string, string> = {
    'biology-cambridge': 'BiologyCambridge',
    'biology-edexcel': 'BiologyEdexcel',
    'chemistry-cambridge': 'ChemistryCambridge',
    'chemistry-edexcel': 'ChemistryEdexcel',
    'combined-sciences': 'CombinedSciences',
    'biology-as-cambridge': 'BiologyasCambridge',
  };

  useEffect(() => {
    checkAccess();
  }, [subjectSlug, user, assignedCourses]);

  const checkAccess = async () => {
    // Admins have access to everything
    if (user?.is_staff) {
      setHasAccess(true);
      loadHomeworks();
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

    if (!courses) {
      setHasAccess(false);
      toast.error('You do not have access to this subject');
      router.push('/dashboard');
      return;
    }

    const hasAssignedCourses = (courses[apiKey] || []).length > 0;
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
    
    loadHomeworks();
  };

  const loadHomeworks = async () => {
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
      
      const res = await homeworkAPI.getHomeworksBySubject(
        subjectMap[subjectSlug] || subjectSlug
      );
      let allHomeworks = res.data.results || res.data || [];

      // For students: filter to only show homeworks from assigned courses
      if (!user?.is_staff && assignedCourses_Subject.length > 0) {
        const assignedCourseIds = new Set(assignedCourses_Subject.map((c: any) => c.id));
        allHomeworks = allHomeworks.filter((hw: any) => 
          assignedCourseIds.has(hw.course_id) || !hw.course_id
        );
      }

      setHomeworks(allHomeworks);
    } catch (error) {
      console.log('No homeworks yet or API not ready');
      setHomeworks([]);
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

      await homeworkAPI.createHomework({
        title: uploadForm.title,
        description: uploadForm.description,
        subject: subjectMap[subjectSlug] || subjectSlug,
        file: uploadForm.file,
      });

      toast.success('Homework uploaded successfully! ✅');
      setUploadForm({ title: '', description: '', file: null });
      setShowUploadModal(false);
      loadHomeworks();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this homework?')) return;
    try {
      await homeworkAPI.deleteHomework(String(id));
      toast.success('Homework deleted successfully! ✅');
      loadHomeworks();
    } catch (error) {
      toast.error('Failed to delete homework');
    }
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHomework) {
      toast.error('No homework selected');
      return;
    }

    if (!submitForm.file) {
      toast.error('Please choose a file');
      return;
    }

    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(submitForm.file.type)) {
      toast.error('Only PDF, DOC, DOCX files are allowed');
      return;
    }

    const field = slugToSubmissionField[subjectSlug];
    if (!field) {
      toast.error('Unknown subject for submission');
      return;
    }

    const formData = new FormData();
    formData.append('user', String(user?.id || ''));
    formData.append('title', submitForm.title || selectedHomework.title || 'Homework Submission');
    formData.append('submission_file', submitForm.file);
    formData.append('Grades', '0');
    formData.append(field, String(selectedHomework.id));

    // Ensure backend gets the user set server-side; if required, pass nothing.

    setSubmitting(true);
    try {
      await submissionAPI.submitHomework(formData);
      toast.success('Homework submitted successfully! ✅');
      setShowSubmitModal(false);
      setSubmitForm({ title: '', file: null });
      setSelectedHomework(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Submission failed');
    } finally {
      setSubmitting(false);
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
              <p className="text-gray-600">Homeworks & Assignments</p>
            </div>
            {user?.is_staff && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Upload Homework
              </button>
            )}
          </motion.div>

          {/* Breadcrumb */}
          <motion.div variants={itemVariants} className="flex gap-2 text-sm text-gray-600">
            <a href="/dashboard" className="hover:text-blue-600">Dashboard</a>
            <span>→</span>
            <span>{subjectNames[subjectSlug]}</span>
            <span>→</span>
            <span className="text-blue-600 font-semibold">Homeworks</span>
          </motion.div>
        </motion.div>

        {/* Homeworks Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {homeworks.length === 0 && !loading ? (
            <motion.div
              variants={itemVariants}
              className="col-span-full text-center py-12"
            >
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {user?.is_staff
                  ? 'No homeworks uploaded yet. Click "Upload Homework" to add one.'
                  : 'No homeworks available yet.'}
              </p>
            </motion.div>
          ) : (
            homeworks.map((homework: any, index: number) => (
              <motion.div
                key={homework.id || index}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                  {user?.is_staff && (
                    <button
                      onClick={() => handleDelete(homework.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {homework.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {homework.description}
                </p>
                <div className="flex gap-2">
                  {homework.file && (
                    <a
                      href={resolveFileUrl(homework.file)}
                      download
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg font-semibold transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                  )}
                  <button
                    onClick={() => {
                      setSelectedHomework(homework);
                      setSubmitForm({ title: homework.title || '', file: null });
                      setShowSubmitModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg font-semibold transition-all"
                  >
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
                <h2 className="text-2xl font-bold text-gray-800">Upload Homework</h2>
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
                    Title
                  </label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, title: e.target.value })
                    }
                    placeholder="Homework title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    placeholder="Homework description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload File
                  </label>
                  <input
                    type="file"
                    onChange={(e) =>
                      setUploadForm({
                        ...uploadForm,
                        file: e.target.files?.[0] || null,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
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

        {/* Submit Modal */}
        {showSubmitModal && selectedHomework && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Submit Homework</h2>
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitHomework} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={submitForm.title}
                    onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
                    placeholder="Submission title"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload File (PDF/DOC/DOCX)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(e) =>
                      setSubmitForm({ ...submitForm, file: e.target.files?.[0] || null })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    <Upload className="w-4 h-4" />
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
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
