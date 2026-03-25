'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore, AssignedCourses } from '@/lib/store';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { sessionAPI, courseAPI } from '@/lib/api';
import {
  Video,
  Plus,
  X,
  ExternalLink,
  Clock,
  User,
  Trash2,
} from 'lucide-react';

export default function LiveSessionsPage() {
  const params = useParams();
  const router = useRouter();
  const subjectSlug = params.slug as string;
  const { user, assignedCourses, setAssignedCourses } = useAuthStore();
  const [sessions, setSessions] = useState<any[]>([]);
  const [assignedCourses_Subject, setAssignedCoursesSubject] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [hasAccess, setHasAccess] = useState(true);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    meeting_link: '',
    scheduled_time: '',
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
      loadSessions();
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

    loadSessions();
  };

  const loadSessions = async () => {
    if (!hasAccess) return;
    
    try {
      setLoading(true);
      const res = await sessionAPI.getSessions();
      let allSessions = Array.isArray(res.data) ? res.data : res.data?.results || [];
      
      const filtered = allSessions.filter(
        (s: any) => s.subject === subjectNames[subjectSlug]
      );

      // For students: filter to only show sessions from assigned courses
      if (!user?.is_staff && assignedCourses_Subject.length > 0) {
        const assignedCourseIds = new Set(assignedCourses_Subject.map((c: any) => c.id));
        const studentFiltered = filtered.filter((sess: any) => 
          assignedCourseIds.has(sess.course_id) || !sess.course_id
        );
        setSessions(studentFiltered);
      } else {
        setSessions(filtered);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title || !createForm.meeting_link) {
      toast.error('Please fill in title and meeting link');
      return;
    }

    try {
      await sessionAPI.createSession({
        ...createForm,
        subject: subjectNames[subjectSlug],
      });
      toast.success('Live session scheduled! ✅');
      setCreateForm({
        title: '',
        description: '',
        meeting_link: '',
        scheduled_time: '',
      });
      setShowCreateModal(false);
      loadSessions();
    } catch (error) {
      toast.error('Failed to create session');
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this session?')) return;
    try {
      await sessionAPI.deleteSession(String(id));
      toast.success('Session deleted');
      loadSessions();
    } catch (error) {
      toast.error('Failed to delete session');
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
              <p className="text-gray-600">Live Classes & Sessions</p>
            </div>
            {user?.is_staff && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-orange-600 text-white font-bold rounded-lg hover:shadow-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Schedule Session
              </button>
            )}
          </motion.div>

          <motion.div variants={itemVariants} className="flex gap-2 text-sm text-gray-600">
            <a href="/dashboard" className="hover:text-blue-600">Dashboard</a>
            <span>→</span>
            <span>{subjectNames[subjectSlug]}</span>
            <span>→</span>
            <span className="text-blue-600 font-semibold">Live Sessions</span>
          </motion.div>
        </motion.div>

        {/* Sessions List */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {sessions.length === 0 && !loading ? (
            <motion.div
              variants={itemVariants}
              className="text-center py-12 bg-white rounded-lg"
            >
              <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                {user?.is_staff
                  ? 'No live sessions scheduled yet. Click "Schedule Session" to create one.'
                  : 'No live sessions scheduled yet.'}
              </p>
            </motion.div>
          ) : (
            sessions.map((session: any, index: number) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -2 }}
                className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {session.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {session.description}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-orange-500" />
                        <span>{session.scheduledTime || 'TBD'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-orange-500" />
                        <span>Tutor: {session.tutor || 'Admin'}</span>
                      </div>
                    </div>
                  </div>

              <a
                    href={session.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-orange-600 text-white font-bold rounded-lg hover:shadow-lg transition-all whitespace-nowrap"
                  >
                    <Video className="w-5 h-5" />
                    Join Class
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  {user?.is_staff && (
                    <button
                      onClick={() => handleDelete(session.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </motion.div>

        {/* Create Session Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Schedule Live Session</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreateSession} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Session Title
                  </label>
                  <input
                    type="text"
                    value={createForm.title}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, title: e.target.value })
                    }
                    placeholder="e.g., Chapter 5 Discussion"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={createForm.description}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, description: e.target.value })
                    }
                    placeholder="Session description and agenda"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Meeting Link *
                  </label>
                  <input
                    type="url"
                    value={createForm.meeting_link}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, meeting_link: e.target.value })
                    }
                    placeholder="https://zoom.us/... or Google Meet link"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Scheduled Time
                  </label>
                  <input
                    type="datetime-local"
                    value={createForm.scheduled_time}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, scheduled_time: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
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
