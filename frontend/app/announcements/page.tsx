'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { announcementAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Bell, Plus, Trash2, Edit, X } from 'lucide-react';
import Navbar from '@/components/Navbar';

interface Announcement {
  id: number;
  title: string;
  content: string;
  image?: string;
  created_at: string;
}

export default function AnnouncementsPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadAnnouncements();
  }, [isAuthenticated, router]);

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await announcementAPI.getAnnouncements();
      setAnnouncements(
        Array.isArray(response.data) ? response.data : response.data.results || []
      );
    } catch (error) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (announcement?: Announcement) => {
    if (announcement) {
      setEditingId(announcement.id);
      setFormData({
        title: announcement.title,
        content: announcement.content,
        image: announcement.image || '',
      });
    } else {
      setEditingId(null);
      setFormData({ title: '', content: '', image: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await announcementAPI.updateAnnouncement(String(editingId), formData);
        toast.success('Announcement updated!');
      } else {
        await announcementAPI.createAnnouncement(formData);
        toast.success('Announcement created!');
      }
      setShowModal(false);
      loadAnnouncements();
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to save announcement'
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this announcement?')) {
      try {
        await announcementAPI.deleteAnnouncement(String(id));
        toast.success('Announcement deleted!');
        loadAnnouncements();
      } catch (error) {
        toast.error('Failed to delete announcement');
      }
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
      transition: { duration: 0.5 },
    },
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-12"
          >
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h1 className="text-4xl font-bold text-gray-800 flex items-center gap-3">
                  <Bell className="w-10 h-10 text-blue-600" />
                  Announcements
                </h1>
                <p className="text-gray-600 mt-2">Stay updated with latest news</p>
              </div>

              {user?.is_staff && (
                <button
                  onClick={() => handleOpenModal()}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Create Announcement
                </button>
              )}
            </motion.div>
          </motion.div>

          {/* Announcements List */}
          {loading ? (
            <motion.div
              variants={itemVariants}
              className="text-center py-12"
            >
              <div className="inline-block w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              <p className="text-gray-600 mt-4">Loading announcements...</p>
            </motion.div>
          ) : announcements.length === 0 ? (
            <motion.div
              variants={itemVariants}
              className="text-center py-12 bg-white rounded-lg"
            >
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No announcements yet</p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              {announcements.map((announcement) => (
                <motion.div
                  key={announcement.id}
                  variants={itemVariants}
                  whileHover={{ y: -2 }}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  {announcement.image && (
                    <div className="h-48 bg-gradient-to-br from-blue-400 to-indigo-600 overflow-hidden">
                      <img
                        src={announcement.image}
                        alt={announcement.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h2 className="text-2xl font-bold text-gray-800 flex-1">
                        {announcement.title}
                      </h2>
                      {user?.is_staff && (
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleOpenModal(announcement)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(announcement.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="text-gray-700 mb-4 whitespace-pre-wrap">
                      {announcement.content}
                    </p>

                    <p className="text-gray-500 text-sm">
                      {new Date(announcement.created_at).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Modal */}
          {showModal && (
            <AnnouncementModal
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleSubmit}
              onClose={() => setShowModal(false)}
              isEditing={editingId !== null}
            />
          )}
        </div>
      </div>
    </>
  );
}

function AnnouncementModal({
  formData,
  setFormData,
  onSubmit,
  onClose,
  isEditing,
}: any) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-800">
            {isEditing ? 'Edit Announcement' : 'Create Announcement'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-gray-800 font-semibold mb-2">
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Enter announcement title"
            />
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-2">
              Content
            </label>
            <textarea
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              required
              rows={6}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Enter announcement content"
            />
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-2">
              Image URL (Optional)
            </label>
            <input
              type="url"
              value={formData.image}
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.value })
              }
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-2 rounded-lg transition-all"
            >
              {isEditing ? 'Update' : 'Create'} Announcement
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 rounded-lg transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
