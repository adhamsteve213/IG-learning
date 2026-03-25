'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Users,
  Zap,
  Award,
  ArrowRight,
  CheckCircle,
  Star,
  Tv,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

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

  const features = [
    {
      icon: BookOpen,
      title: 'Comprehensive Courses',
      description:
        'Access 6 different science subjects with detailed curriculum and resources',
    },
    {
      icon: Tv,
      title: 'Live Sessions',
      description:
        'Interactive live classes with real-time Q&A and collaboration',
    },
    {
      icon: Award,
      title: 'Assessments',
      description:
        'Regular quizzes and homeworks to track your progress and learning',
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description:
        'Learn from experienced educators in the field of science',
    },
    {
      icon: Zap,
      title: 'Instant Feedback',
      description:
        'Get immediate grading and detailed feedback on your submissions',
    },
    {
      icon: Star,
      title: 'Premium Support',
      description:
        'Dedicated support team to help you succeed in your learning journey',
    },
  ];

  const subjects = [
    'Biology Cambridge',
    'Biology Edexcel',
    'Chemistry Cambridge',
    'Chemistry Edexcel',
    'Combined Sciences',
    'Biology AS Cambridge',
  ];

  return (
    <>
      <Navbar />
      <main className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center px-4 pt-20 pb-12">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto text-center"
          >
            <motion.div variants={itemVariants} className="mb-8">
              <div className="inline-block">
                <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">
                  <Zap className="w-4 h-4" />
                  Welcome to EduConnect
                </span>
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6 leading-tight"
            >
              Your Gateway to Science Excellence
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
            >
              Master advanced science concepts with interactive lessons, live sessions, and comprehensive assessments. Perfect for students pursuing Cambridge and Edexcel curricula.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
            >
              <Link
                href="/register"
                className="px-8 py-4 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white font-bold rounded-lg hover:shadow-lg transition-all hover:scale-105 flex items-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/login"
                className="px-8 py-4 border-2 border-blue-500 text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-all"
              >
                Sign In
              </Link>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-700"
            >
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Free to start</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Admin approval required</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>24/7 Access</span>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.h2
                variants={itemVariants}
                className="text-4xl font-bold text-gray-800 mb-4"
              >
                Why Choose EduConnect?
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-xl text-gray-600 max-w-2xl mx-auto"
              >
                Comprehensive learning platform designed for science excellence
              </motion.p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    whileHover={{ y: -10 }}
                    className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-8 border border-blue-100 hover:shadow-lg transition-all"
                  >
                    <Icon className="w-12 h-12 text-blue-600 mb-4" />
                    <h3 className="text-xl font-bold text-gray-800 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Subjects Section */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.h2
                variants={itemVariants}
                className="text-4xl font-bold text-gray-800 mb-4"
              >
                Available Subjects
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-xl text-gray-600 max-w-2xl mx-auto"
              >
                Choose from our wide range of science curricula
              </motion.p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {subjects.map((subject, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white rounded-lg shadow-md p-8 text-center border-l-4 border-blue-500 hover:shadow-lg transition-all"
                >
                  <BookOpen className="w-10 h-10 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-gray-800">{subject}</h3>
                  <p className="text-gray-600 text-sm mt-2">
                    Complete curriculum with interactive lessons
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl font-bold text-white mb-6"
            >
              Ready to Start Your Learning Journey?
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto"
            >
              Join hundreds of students already learning with EduConnect
            </motion.p>
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/register"
                className="px-8 py-4 bg-white text-blue-600 font-bold rounded-lg hover:shadow-lg transition-all hover:scale-105"
              >
                Create Free Account
              </Link>
              <Link
                href="/login"
                className="px-8 py-4 border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:bg-opacity-10 transition-all"
              >
                Sign In
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-500 rounded">EC</div>
                  EduConnect
                </h3>
                <p className="text-gray-400">
                  Your gateway to science excellence
                </p>
              </div>
              <div>
                <h4 className="font-bold mb-4">Subjects</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition">Biology</a></li>
                  <li><a href="#" className="hover:text-white transition">Chemistry</a></li>
                  <li><a href="#" className="hover:text-white transition">Combined</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Platform</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition">Courses</a></li>
                  <li><a href="#" className="hover:text-white transition">Dashboard</a></li>
                  <li><a href="#" className="hover:text-white transition">Support</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Legal</h4>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                  <li><a href="#" className="hover:text-white transition">Terms</a></li>
                  <li><a href="#" className="hover:text-white transition">Contact</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
              <p>&copy; 2024 EduConnect. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
