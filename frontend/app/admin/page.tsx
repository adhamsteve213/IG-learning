'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { userAPI, submissionAPI, announcementAPI, sessionAPI, courseAPI } from '@/lib/api';
import { resolveFileUrl } from '@/lib/fileUrl';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  Users,
  FileText,
  Bell,
  Video,
  CheckCircle,
  Clock,
  Trash2,
  Edit2,
  UserCog,
  X,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { UserProfile, Submission } from '@/types';

type Tab = 'users' | 'directory' | 'submissions' | 'announcements' | 'sessions';

export default function AdminDashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [pendingUsers, setPendingUsers] = useState<UserProfile[]>([]);
  const [activeUsers, setActiveUsers] = useState<UserProfile[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [announcements, setAnnouncements] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradeModal, setGradeModal] = useState<{ open: boolean; submission: Submission | null; grade: string }>({
    open: false,
    submission: null,
    grade: '',
  });
  const [assignModal, setAssignModal] = useState<{
    open: boolean;
    profileId: string | null;
    selectedSubjects: string[];
  }>({
    open: false,
    profileId: null,
    selectedSubjects: [],
  });

  useEffect(() => {
    if (!isAuthenticated || !user?.is_staff) {
      router.push('/dashboard');
      return;
    }

    loadData();
  }, [isAuthenticated, user, router, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'users':
          const usersRes = await userAPI.getPendingUsers();
          const pendingData = usersRes.data.results || usersRes.data;
          console.log('Pending users data:', pendingData);
          setPendingUsers(pendingData);
          break;
        case 'directory':
          const allUsersRes = await userAPI.getAllUsers();
          const allUsers = Array.isArray(allUsersRes.data)
            ? allUsersRes.data
            : allUsersRes.data.results || [];
          console.log('All users data:', allUsers);
          // Keep only approved/logged-in users for the directory view
          const approvedUsers = allUsers.filter((profile: any) =>
            (profile.approval_status ?? (profile.is_approved ? 'approved' : 'pending')) === 'approved'
          );
          console.log('Approved users:', approvedUsers);
          setActiveUsers(approvedUsers);
          break;
        case 'submissions':
          const hwRes = await submissionAPI.getHomeworkSubmissions();
          const quizRes = await submissionAPI.getQuizSubmissions();
          setSubmissions([
            ...(Array.isArray(hwRes.data) ? hwRes.data : hwRes.data.results || []),
            ...(Array.isArray(quizRes.data) ? quizRes.data : quizRes.data.results || []),
          ]);
          break;
        case 'announcements':
          const annRes = await announcementAPI.getAnnouncements();
          setAnnouncements(Array.isArray(annRes.data) ? annRes.data : annRes.data.results || []);
          break;
        case 'sessions':
          const sessRes = await sessionAPI.getLiveSessions();
          setSessions(Array.isArray(sessRes.data) ? sessRes.data : sessRes.data.results || []);
          break;
      }
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to load data';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (profileId: string) => {
    try {
      const res = await userAPI.approveUser(profileId);
      const prof = res.data?.profile;
      const uname = prof?.username || prof?.user?.username || 'user';
      const email = prof?.email || prof?.user?.email || 'No email provided';
      toast.success(`${uname} (${email}) approved successfully!`);
      loadData();
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to approve user';
      toast.error(errorMsg);
    }
  };

  const handleRejectUser = async (profileId: string) => {
    const reason = prompt('Enter rejection reason:');
    if (reason) {
      try {
        const res = await userAPI.rejectUser(profileId, reason);
        const prof = res.data?.profile;
        const uname = prof?.username || prof?.user?.username || 'user';
        const email = prof?.email || prof?.user?.email || 'No email provided';
        toast.success(`${uname} (${email}) rejected`);
        loadData();
      } catch (error: any) {
        const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to reject user';
        toast.error(errorMsg);
      }
    }
  };

  const handleToggleAdmin = async (profileId: string, makeAdmin: boolean) => {
    try {
      const res = await userAPI.setRole(profileId, makeAdmin);
      const prof = res.data?.profile;
      const uname = prof?.username || prof?.user?.username || 'user';
      toast.success(`${uname} is now ${makeAdmin ? 'admin' : 'student'}`);
      loadData();
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to update role';
      toast.error(errorMsg);
    }
  };

  const handleOpenGrade = (submission: Submission) => {
    if (submission.Grades === undefined && submission.GradesString === undefined) {
      toast.error('Only homework submissions can be graded');
      return;
    }
    setGradeModal({
      open: true,
      submission,
      grade: submission.Grades?.toString() || submission.GradesString || '',
    });
  };

  const handleSaveGrade = async () => {
    if (!gradeModal.submission) return;
    try {
      await submissionAPI.setHomeworkGrade(String(gradeModal.submission.id), gradeModal.grade || '0');
      toast.success('Grade updated');
      setGradeModal({ open: false, submission: null, grade: '' });
      loadData();
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to update grade';
      toast.error(errorMsg);
    }
  };

  const handleAssignSubjects = async (profileId: string) => {
    try {
      // Fetch user's current assignments to pre-check subjects
      const profile = [...pendingUsers, ...activeUsers].find(p => String(p.id) === String(profileId));
      const userId = (profile as any)?.user_id || profile?.user?.id;
      
      console.log('=== ASSIGNMENT MODAL DEBUG ===');
      console.log('Profile ID:', profileId);
      console.log('Profile data:', profile);
      console.log('User ID:', userId);
      
      let currentAssignments: string[] = [];
      if (userId) {
        try {
          const assigned = await courseAPI.getAssignedCourses(userId);
          // Convert to array of subject keys that have courses
          currentAssignments = Object.entries(assigned)
            .filter(([_, courses]) => (courses as number[]).length > 0)
            .map(([subject, _]) => subject);
        } catch (err) {
          console.error('Failed to fetch current assignments:', err);
        }
      }

      setAssignModal({
        open: true,
        profileId,
        selectedSubjects: currentAssignments,
      });
    } catch (error: any) {
      toast.error('Failed to open assignment modal');
    }
  };

  const handleSaveAssignments = async () => {
    if (!assignModal.profileId) return;
    try {
      // Convert selected subjects to backend format
      // For now, assign all available courses for each selected subject
      const payload: any = {};
      
      // Initialize all subjects as empty arrays
      const allSubjects = [
        'biology_cambridge',
        'biology_edexcel',
        'chemistry_cambridge',
        'chemistry_edexcel',
        'combined_sciences',
        'biology_as_cambridge',
      ];
      
      allSubjects.forEach(subject => {
        payload[subject] = assignModal.selectedSubjects.includes(subject) ? 'all' : [];
      });

      console.log('=== SAVING ASSIGNMENTS ===');
      console.log('Profile ID:', assignModal.profileId);
      console.log('Selected subjects:', assignModal.selectedSubjects);
      console.log('Payload being sent:', payload);
      
      const response = await userAPI.setSubjects(assignModal.profileId, payload);
      console.log('Backend response:', response.data);
      console.log('Assignments saved successfully');
      toast.success('Subjects assigned successfully');
      setAssignModal({ open: false, profileId: null, selectedSubjects: [] });
      loadData();
    } catch (error: any) {
      console.error('Failed to assign subjects:', error);
      const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to assign subjects';
      toast.error(errorMsg);
    }
  };

  const toggleSubject = (subject: string) => {
    setAssignModal(prev => ({
      ...prev,
      selectedSubjects: prev.selectedSubjects.includes(subject)
        ? prev.selectedSubjects.filter(s => s !== subject)
        : [...prev.selectedSubjects, subject],
    }));
  };

  const handleCreateUser = async () => {
    const username = prompt('Enter username:');
    if (!username) return;
    const email = prompt('Enter email:');
    if (!email) return;
    const first_name = prompt('Enter first name:');
    const last_name = prompt('Enter last name:');
    const password = prompt('Enter password (or leave blank for default):', '');

    try {
      await userAPI.createUser({
        username,
        email,
        first_name: first_name || '',
        last_name: last_name || '',
        password: password || 'DefaultPass123!',
        approval_status: 'approved',
        is_staff: false,
      });
      toast.success(`User ${username} created successfully!`);
      setActiveTab('directory');
    } catch (error: any) {
      const errorMsg = error?.response?.data?.error || error?.response?.data?.message || 'Failed to create user';
      toast.error(errorMsg);
    }
  };

  const handleEditUser = async (profile: UserProfile) => {
    // Show current username (cannot be changed)
    alert(`Editing user: ${(profile as any).username || profile.user?.username}\n(Username cannot be changed)`);
    
    const newFirstName = prompt('Enter new first name:', (profile as any).first_name || profile.user?.first_name || '');
    if (newFirstName === null) return; // User cancelled
    
    const newLastName = prompt('Enter new last name:', (profile as any).last_name || profile.user?.last_name || '');
    if (newLastName === null) return; // User cancelled
    
    const newEmail = prompt('Enter new email:', (profile as any).email || profile.user?.email || '');
    if (newEmail === null) return; // User cancelled

    try {
      await userAPI.updateUser(String(profile.id), {
        first_name: newFirstName,
        last_name: newLastName,
        email: newEmail,
      });
      toast.success('User updated successfully!');
      loadData();
    } catch (error) {
      const errorMsg = (error as any)?.response?.data?.error || (error as any)?.response?.data?.message || 'Failed to update user';
      toast.error(errorMsg);
    }
  };

  const handleDeleteUser = async (profile: UserProfile) => {
    if (!confirm(`Are you sure you want to delete ${profile.user?.username}? This cannot be undone!`)) return;

    try {
      await userAPI.deleteUser(String(profile.id));
      toast.success('User deleted successfully!');
      loadData();
    } catch (error) {
      const errorMsg = (error as any)?.response?.data?.error || (error as any)?.response?.data?.message || 'Failed to delete user';
      toast.error(errorMsg);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (confirm('Are you sure you want to delete this announcement?')) {
      try {
        await announcementAPI.deleteAnnouncement(id);
        toast.success('Announcement deleted');
        loadData();
      } catch (error: any) {
        const errorMsg = error?.response?.data?.message || error?.response?.data?.error || 'Failed to delete announcement';
        toast.error(errorMsg);
      }
    }
  };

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

  const tabs = [
    { id: 'users', label: 'Pending Users', icon: Users },
    { id: 'directory', label: 'All Users', icon: UserCog },
    { id: 'submissions', label: 'Submissions', icon: FileText },
    { id: 'announcements', label: 'Announcements', icon: Bell },
    { id: 'sessions', label: 'Live Sessions', icon: Video },
  ];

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
            className="mb-8"
          >
            <motion.div variants={itemVariants} className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 text-lg">
                Manage users, submissions, and content
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Pending Users</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">
                      {pendingUsers.length}
                    </p>
                  </div>
                  <Users className="w-12 h-12 text-blue-200" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Submissions</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-2">
                      {submissions.length}
                    </p>
                  </div>
                  <FileText className="w-12 h-12 text-indigo-200" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Announcements</p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">
                      {announcements.length}
                    </p>
                  </div>
                  <Bell className="w-12 h-12 text-purple-200" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-pink-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Live Sessions</p>
                    <p className="text-3xl font-bold text-pink-600 mt-2">
                      {sessions.length}
                    </p>
                  </div>
                  <Video className="w-12 h-12 text-pink-200" />
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Tabs */}
          <motion.div
            variants={itemVariants}
            className="flex gap-2 mb-8 bg-white rounded-lg shadow-md p-2 items-center justify-between flex-wrap"
          >
            <div className="flex gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
            {(activeTab === 'users' || activeTab === 'directory') && (
              <button
                onClick={handleCreateUser}
                className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
              >
                + New User
              </button>
            )}
          </motion.div>

          {/* Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="bg-white rounded-lg shadow-md overflow-hidden"
          >
            {loading ? (
              <div className="p-12 text-center">
                <div className="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-gray-600 mt-4">Loading...</p>
              </div>
            ) : activeTab === 'users' ? (
              <PendingUsersTab
                users={pendingUsers}
                onApprove={handleApproveUser}
                onReject={handleRejectUser}
                onToggleAdmin={handleToggleAdmin}
                onAssignSubjects={handleAssignSubjects}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
                itemVariants={itemVariants}
              />
            ) : activeTab === 'directory' ? (
              <AllUsersTab
                users={activeUsers}
                onToggleAdmin={handleToggleAdmin}
                onAssignSubjects={handleAssignSubjects}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
                itemVariants={itemVariants}
              />
            ) : activeTab === 'submissions' ? (
              <SubmissionsTab submissions={submissions} itemVariants={itemVariants} onGrade={handleOpenGrade} />
            ) : activeTab === 'announcements' ? (
              <AnnouncementsTab
                announcements={announcements}
                onDelete={handleDeleteAnnouncement}
                itemVariants={itemVariants}
              />
            ) : (
              <SessionsTab sessions={sessions} itemVariants={itemVariants} />
            )}
          </motion.div>
        </div>
      </div>

      {gradeModal.open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Set Grade</h3>
                <p className="text-sm text-gray-600">
                  {gradeModal.submission?.title}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Student: {gradeModal.submission?.user_details?.username || `Student ${gradeModal.submission?.user}`}
                </p>
              </div>
              <button
                onClick={() => setGradeModal({ open: false, submission: null, grade: '' })}
                className="text-gray-400 hover:text-gray-600"
              >
                X
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Grade</label>
              <input
                type="text"
                value={gradeModal.grade}
                onChange={(e) => setGradeModal({ ...gradeModal, grade: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter grade (e.g., 85)"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setGradeModal({ open: false, submission: null, grade: '' })}
                className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveGrade}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subject Assignment Modal */}
      {assignModal.open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Assign Subjects</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Select subjects to assign to this student
                </p>
              </div>
              <button
                onClick={() => setAssignModal({ open: false, profileId: null, selectedSubjects: [] })}
                className="text-gray-400 hover:text-gray-600 p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {[
                { id: 'biology_cambridge', name: 'Biology Cambridge' },
                { id: 'biology_edexcel', name: 'Biology Edexcel' },
                { id: 'chemistry_cambridge', name: 'Chemistry Cambridge' },
                { id: 'chemistry_edexcel', name: 'Chemistry Edexcel' },
                { id: 'combined_sciences', name: 'Combined Sciences' },
                { id: 'biology_as_cambridge', name: 'Biology AS Cambridge' },
              ].map((subject) => (
                <label
                  key={subject.id}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    assignModal.selectedSubjects.includes(subject.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={assignModal.selectedSubjects.includes(subject.id)}
                    onChange={() => toggleSubject(subject.id)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="font-semibold text-gray-800">{subject.name}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => setAssignModal({ open: false, profileId: null, selectedSubjects: [] })}
                className="px-6 py-2 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAssignments}
                className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold transition-colors"
              >
                Assign Subjects
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}

function PendingUsersTab({ users, onApprove, onReject, onToggleAdmin, onAssignSubjects, onEditUser, onDeleteUser, itemVariants }: any) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Name
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Email
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                No pending users
              </td>
            </tr>
          ) : (
            users.map((profile: UserProfile) => (
              <motion.tr
                key={profile.id}
                variants={itemVariants}
                className="hover:bg-gray-50 transition-colors"
              >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-800">
                    {(profile as any).username || profile.user?.username}
                  </p>
                  <p className="text-sm text-gray-500">@{(profile as any).username || profile.user?.username}</p>
                </td>
                <td className="px-6 py-4 text-gray-700">{(profile as any).email || profile.user?.email}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm font-semibold">
                    <Clock className="w-3 h-3" />
                    Pending
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => onApprove(profile.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => onToggleAdmin(profile.id, true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
                    >
                      Make Admin
                    </button>
                    <button
                      onClick={() => onAssignSubjects(profile.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm font-semibold"
                    >
                      Assign Subjects
                    </button>
                    <button
                      onClick={() => onEditUser(profile)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => onDeleteUser(profile)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                    <button
                      onClick={() => onReject(profile.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold"
                    >
                      <Trash2 className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function AllUsersTab({ users, onToggleAdmin, onAssignSubjects, onEditUser, onDeleteUser, itemVariants }: any) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">Name</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">Email</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">Role</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">Status</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                No users found
              </td>
            </tr>
          ) : (
            users.map((profile: UserProfile) => {
              const isAdmin = (profile as any).is_staff || profile.user?.is_staff;
              const status = profile.approval_status || ((profile as any).is_approved ? 'approved' : 'pending');

              return (
                <motion.tr
                  key={profile.id}
                  variants={itemVariants}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-gray-800">
                      {(((profile as any).first_name || profile.user?.first_name || '') + ' ' + 
                        ((profile as any).last_name || profile.user?.last_name || '')).trim() || 'No Name'}
                    </p>
                    <p className="text-sm text-gray-500">@{(profile as any).username || profile.user?.username}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{(profile as any).email || profile.user?.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                      isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {isAdmin ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                      status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => onToggleAdmin(profile.id, !isAdmin)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors text-sm font-semibold"
                      >
                        {isAdmin ? 'Make User' : 'Make Admin'}
                      </button>
                      <button
                        onClick={() => onAssignSubjects(profile.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                      >
                        Assign Subjects
                      </button>
                      <button
                        onClick={() => onEditUser(profile)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => onDeleteUser(profile)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function SubmissionsTab({ submissions, itemVariants, onGrade }: any) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Student
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Assignment
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Type
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Grade/Score
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Submitted
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {submissions.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                No submissions yet
              </td>
            </tr>
          ) : (
            submissions.map((submission: Submission) => (
              <motion.tr
                key={submission.id}
                variants={itemVariants}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4 font-semibold text-gray-800">
                  {submission.user_details?.username || `Student ${submission.user}`}
                </td>
                <td className="px-6 py-4 text-gray-700">{submission.title}</td>
                <td className="px-6 py-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-semibold">
                    {submission.Grades !== undefined || submission.GradesString !== undefined ? 'Homework' : 'Quiz'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="font-semibold text-gray-800">
                    {submission.Grades ?? submission.GradesString ?? submission.Scores ?? 'N/A'}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600">
                  {new Date(submission.submitted_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 flex gap-2 items-center">
                  {submission.submission_file && (
                    <a
                      href={resolveFileUrl(submission.submission_file)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Download
                    </a>
                  )}
                  {onGrade && (submission.Grades !== undefined || submission.GradesString !== undefined) && (
                    <button
                      onClick={() => onGrade(submission)}
                      className="text-indigo-600 hover:underline text-sm"
                    >
                      Set Grade
                    </button>
                  )}
                </td>
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function AnnouncementsTab({ announcements, onDelete, itemVariants }: any) {
  return (
    <div className="divide-y divide-gray-200">
      {announcements.length === 0 ? (
        <div className="p-12 text-center text-gray-500">No announcements</div>
      ) : (
        announcements.map((announcement: any) => (
          <motion.div
            key={announcement.id}
            variants={itemVariants}
            className="p-6 hover:bg-gray-50 transition-colors flex justify-between items-start"
          >
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 mb-2">
                {announcement.title}
              </h3>
              <p className="text-gray-600 text-sm mb-2">{announcement.content}</p>
              <p className="text-gray-500 text-xs">
                {new Date(announcement.created_at).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => onDelete(announcement.id)}
              className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </motion.div>
        ))
      )}
    </div>
  );
}

function SessionsTab({ sessions, itemVariants }: any) {
  return (
    <div className="divide-y divide-gray-200">
      {sessions.length === 0 ? (
        <div className="p-12 text-center text-gray-500">No live sessions</div>
      ) : (
        sessions.map((session: any) => (
          <motion.div
            key={session.id}
            variants={itemVariants}
            className="p-6 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-bold text-gray-800">{session.title}</h3>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm font-semibold">
                <Video className="w-3 h-3" />
                Live
              </span>
            </div>
            {session.description && (
              <p className="text-gray-600 text-sm mb-2">{session.description}</p>
            )}
            {session.session_link && (
              <a
                href={session.session_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
              >
                Join Meeting →
              </a>
            )}
            <p className="text-gray-500 text-xs mt-2">
              Scheduled:{' '}
              {new Date(session.scheduled_at).toLocaleString()}
            </p>
          </motion.div>
        ))
      )}
    </div>
  );
}
