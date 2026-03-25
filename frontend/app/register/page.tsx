'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register({
        username: formData.username,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        password: formData.password,
        password_confirm: formData.confirmPassword,
      });

      toast.success('Registration successful! 🎉\nWaiting for admin approval...');
      router.push('/login');
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.username?.[0] ||
        error.response?.data?.email?.[0] ||
        'Registration failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center px-4 py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-2xl"
        >
          {/* Card */}
          <motion.div
            variants={itemVariants}
            className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white border-opacity-20 hover:border-opacity-40 transition-all duration-300"
          >
            {/* Header */}
            <motion.div variants={itemVariants} className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">
                Join EduConnect
              </h1>
              <p className="text-blue-100">Create your account to get started</p>
            </motion.div>

            {/* Info Box */}
            <motion.div
              variants={itemVariants}
              className="bg-blue-500 bg-opacity-20 border border-blue-400 border-opacity-30 rounded-lg p-4 mb-6 flex gap-3"
            >
              <CheckCircle className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
              <p className="text-blue-100 text-sm">
                Your account will be reviewed by an admin before activation
              </p>
            </motion.div>

            {/* Form */}
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Names Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* First Name */}
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="John"
                    />
                  </div>
                </motion.div>

                {/* Last Name */}
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Last Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="Doe"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Username */}
              <motion.div variants={itemVariants}>
                <label className="block text-white text-sm font-semibold mb-2">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                    placeholder="johndoe"
                  />
                </div>
              </motion.div>

              {/* Email */}
              <motion.div variants={itemVariants}>
                <label className="block text-white text-sm font-semibold mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                    placeholder="john@example.com"
                  />
                </div>
              </motion.div>

              {/* Password Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Password */}
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-12 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="At least 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3.5 text-blue-300 hover:text-blue-100 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </motion.div>

                {/* Confirm Password */}
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-12 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-3.5 text-blue-300 hover:text-blue-100 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </motion.div>
              </div>

              {/* Submit Button */}
              <motion.button
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group mt-6"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Divider */}
            <motion.div variants={itemVariants} className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white border-opacity-20"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-opacity-10 text-blue-200">
                  Already have an account?
                </span>
              </div>
            </motion.div>

            {/* Login Link */}
            <motion.div variants={itemVariants}>
              <Link
                href="/login"
                className="w-full border-2 border-blue-300 text-white hover:bg-blue-300 hover:bg-opacity-10 font-bold py-3 rounded-lg transition-all duration-200 block text-center"
              >
                Sign In
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
