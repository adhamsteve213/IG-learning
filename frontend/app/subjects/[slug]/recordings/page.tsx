'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { recordingAPI, courseAPI } from '@/lib/api';
import {
  Play,
  Plus,
  X,
  DownloadCloud,
  Clock,
  Film,
  Trash2,
} from 'lucide-react';

export default function RecordingsPage() {
  const params = useParams();
  const router = useRouter();
  const subjectSlug = params.slug as string;
  const { user, assignedCourses, setAssignedCourses } = useAuthStore();
  const [recordings, setRecordings] = useState<any[]>([]);
  const [assignedCourses_Subject, setAssignedCoursesSubject] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [hasAccess, setHasAccess] = useState(true);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    video_file: null as File | null,
    video_link: '',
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
      loadRecordings();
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

    loadRecordings();
  };

  const loadRecordings = async () => {
    if (!hasAccess) return;
    
    try {
      setLoading(true);
      const res = await recordingAPI.getRecordings();
      let allRecordings = Array.isArray(res.data)
        ? res.data
        : res.data?.results || [];
      
      const filtered = allRecordings.filter(
        (r: any) => r.subject === subjectNames[subjectSlug]
      );

      // For students: filter to only show recordings from assigned courses
      if (!user?.is_staff && assignedCourses_Subject.length > 0) {
        const assignedCourseIds = new Set(assignedCourses_Subject.map((c: any) => c.id));
        const studentFiltered = filtered.filter((rec: any) => 
          assignedCourseIds.has(rec.course_id) || !rec.course_id
        );
        setRecordings(studentFiltered);
      } else {
        setRecordings(filtered);
      }
    } catch (error) {
      console.error('Error loading recordings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || (!uploadForm.video_file && !uploadForm.video_link)) {
      toast.error('Please fill in title and either upload a video file or paste a video link');
      return;
    }

    try {
      await recordingAPI.createRecording({
        title: uploadForm.title,
        description: uploadForm.description,
        video_file: uploadForm.video_file,
        video_link: uploadForm.video_link,
        subject: subjectNames[subjectSlug],
      });
      toast.success('Recording uploaded successfully! ✅');
      setUploadForm({ title: '', description: '', video_file: null, video_link: '' });
      setShowUploadModal(false);
      loadRecordings();
    } catch (error) {
      toast.error('Upload failed');
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this recording?')) return;
    try {
      await recordingAPI.deleteRecording(String(id));
      toast.success('Recording deleted');
      loadRecordings();
    } catch (error) {
      toast.error('Failed to delete recording');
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
              <p className="text-gray-600">Recorded Lectures & Videos</p>
            </div>
            {user?.is_staff && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Upload Recording
              </button>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="flex gap-2 text-sm text-gray-600">
            <a href="/dashboard" className="hover:text-blue-600">Dashboard</a>
            <span>→</span>
            <span>{subjectNames[subjectSlug]}</span>
            <span>→</span>
            <span className="text-blue-600 font-semibold">Recordings</span>
          </motion.div>
        </motion.div>

        {/* Recordings Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {recordings.length === 0 && !loading ? (
            <motion.div
              variants={itemVariants}
              className="col-span-full text-center py-12"
            >
              <Film className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {user?.is_staff
                  ? 'No recordings uploaded yet. Click "Upload Recording" to add one.'
                  : 'No recordings available yet.'}
              </p>
            </motion.div>
          ) : (
            recordings.map((recording: any, index: number) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-all"
              >
                <div className="bg-gradient-to-br from-green-400 to-emerald-600 h-32 flex items-center justify-center relative">
                  <Play className="w-12 h-12 text-white opacity-80" />
                  <span className="absolute top-2 right-2 text-xs bg-green-700 text-white px-3 py-1 rounded-full">
                    Recording
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    {recording.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    {recording.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-700 mb-4">
                    <Clock className="w-4 h-4" />
                    <span>{recording.created_at ? new Date(recording.created_at).toLocaleDateString() : 'Recently uploaded'}</span>
                  </div>
                  {(recording.video_file || recording.video_link) && (
                    <a
                      href={recording.video_file || recording.video_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg font-semibold transition-all"
                    >
                      <Play className="w-4 h-4" />
                      Watch Video
                    </a>
                  )}
                  {user?.is_staff && (
                    <button
                      onClick={() => handleDelete(recording.id)}
                      className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-semibold transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  )}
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
                <h2 className="text-2xl font-bold text-gray-800">Upload Recording</h2>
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
                    Recording Title
                  </label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, title: e.target.value })
                    }
                    placeholder="e.g., Lecture 5 - Cell Division"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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
                    placeholder="Video description and topics covered"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload Video File
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setUploadForm({ ...uploadForm, video_file: file || null });
                    }}
                    placeholder="Select a video file (MP4, WebM, etc.)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {uploadForm.video_file && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ File selected: {uploadForm.video_file.name}
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-700">
                    💡 Or paste a video link below if you prefer to link to external video instead of uploading
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Video Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={uploadForm.video_link}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, video_link: e.target.value })
                    }
                    placeholder="YouTube, Vimeo, or Drive link"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-700">
                    💡 Tip: Upload your video to YouTube or Google Drive first, then paste the link here.
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                  >
                    <DownloadCloud className="w-4 h-4" />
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
