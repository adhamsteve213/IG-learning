'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { courseAPI, sessionAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  FileText,
  Video,
  Link as LinkIcon,
  Plus,
  X,
  Upload,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

type Tab = 'homeworks' | 'quizzes' | 'meetings';

const subjects = [
  { id: 'biology-cambridge', name: 'Biology Cambridge' },
  { id: 'biology-edexcel', name: 'Biology Edexcel' },
  { id: 'chemistry-cambridge', name: 'Chemistry Cambridge' },
  { id: 'chemistry-edexcel', name: 'Chemistry Edexcel' },
  { id: 'combined-sciences', name: 'Combined Sciences' },
  { id: 'biology-as-cambridge', name: 'Biology AS Cambridge' },
];

export default function AdminContentPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('homeworks');
  const [showModal, setShowModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('biology-cambridge');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null as File | null,
    link: '',
  });

  if (!isAuthenticated || !user?.is_staff) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (activeTab === 'meetings') {
        await sessionAPI.createLiveSession({
          title: formData.title,
          description: formData.description,
          session_link: formData.link,
          scheduled_at: new Date().toISOString(),
        });
      } else {
        // For homeworks and quizzes
        const uploadData = new FormData();
        uploadData.append('title', formData.title);
        uploadData.append('description', formData.description);
        if (formData.file) {
          uploadData.append('file', formData.file);
        }
      }

      toast.success(
        `${activeTab === 'homeworks' ? 'Homework' : activeTab === 'quizzes' ? 'Quiz' : 'Meeting'} created successfully!`
      );
      setShowModal(false);
      setFormData({ title: '', description: '', file: null, link: '' });
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to create content'
      );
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
        <div className="max-w-6xl mx-auto">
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
                  <FileText className="w-10 h-10 text-blue-600" />
                  Content Management
                </h1>
                <p className="text-gray-600 mt-2">
                  Manage homeworks, quizzes, and live sessions
                </p>
              </div>

              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
              >
                <Plus className="w-5 h-5" />
                Add {activeTab === 'homeworks' ? 'Homework' : activeTab === 'quizzes' ? 'Quiz' : 'Meeting'}
              </button>
            </motion.div>

            {/* Tabs */}
            <motion.div
              variants={itemVariants}
              className="flex gap-2 bg-white rounded-lg shadow-md p-2"
            >
              {[
                { id: 'homeworks', label: 'Homeworks', icon: FileText },
                { id: 'quizzes', label: 'Quizzes', icon: FileText },
                { id: 'meetings', label: 'Meetings', icon: Video },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as Tab);
                      setShowModal(false);
                    }}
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
            </motion.div>
          </motion.div>

          {/* Content Areas */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="bg-white rounded-lg shadow-md p-8"
          >
            <motion.div variants={itemVariants} className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">
                No {activeTab} uploaded yet
              </p>
              <p className="text-gray-500">
                Click "Add {activeTab === 'homeworks' ? 'Homework' : activeTab === 'quizzes' ? 'Quiz' : 'Meeting'}" to get started
              </p>
            </motion.div>
          </motion.div>

          {/* Modal */}
          {showModal && (
            <ContentModal
              activeTab={activeTab}
              formData={formData}
              setFormData={setFormData}
              selectedSubject={selectedSubject}
              setSelectedSubject={setSelectedSubject}
              onSubmit={handleSubmit}
              onClose={() => setShowModal(false)}
            />
          )}
        </div>
      </div>
    </>
  );
}

function ContentModal({
  activeTab,
  formData,
  setFormData,
  selectedSubject,
  setSelectedSubject,
  onSubmit,
  onClose,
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
            Add {activeTab === 'homeworks' ? 'Homework' : activeTab === 'quizzes' ? 'Quiz' : 'Meeting'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {activeTab !== 'meetings' && (
            <div>
              <label className="block text-gray-800 font-semibold mb-2">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          )}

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
              placeholder={`Enter ${activeTab.slice(0, -1)} title`}
            />
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
              className="w-full bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Enter description"
            />
          </div>

          {activeTab === 'meetings' ? (
            <div>
              <label className="block text-gray-800 font-semibold mb-2">
                Meeting Link
              </label>
              <div className="relative">
                <LinkIcon className="absolute left-4 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="url"
                  value={formData.link}
                  onChange={(e) =>
                    setFormData({ ...formData, link: e.target.value })
                  }
                  required
                  className="w-full bg-white border border-gray-300 rounded-lg pl-12 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="https://meet.google.com/..."
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-gray-800 font-semibold mb-2">
                Upload File
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer">
                <input
                  type="file"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      file: e.target.files?.[0] || null,
                    })
                  }
                  className="hidden"
                  id="file-input"
                />
                <label htmlFor="file-input" className="cursor-pointer block">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 font-semibold">
                    Click to upload file
                  </p>
                  <p className="text-gray-500 text-sm">
                    PDF, DOC, or Image files
                  </p>
                  {formData.file && (
                    <p className="text-blue-600 font-semibold mt-2">
                      ✓ {formData.file.name}
                    </p>
                  )}
                </label>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold py-2 rounded-lg transition-all"
            >
              Create {activeTab === 'homeworks' ? 'Homework' : activeTab === 'quizzes' ? 'Quiz' : 'Meeting'}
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
