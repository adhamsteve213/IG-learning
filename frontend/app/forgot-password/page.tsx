'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

type Step = 'email' | 'otp' | 'password';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authAPI.forgotPassword(email);
      toast.success('OTP sent to your email! Valid for 10 minutes.');
      setStep('otp');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to send OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authAPI.verifyOTP(email, otp);
      toast.success('OTP verified successfully!');
      setStep('password');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      await authAPI.resetPassword(email, otp, password);
      toast.success('Password reset successfully! You can now login.');
      router.push('/login');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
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

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center px-4 py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md"
        >
          {/* Card */}
          <motion.div
            variants={itemVariants}
            className="bg-white bg-opacity-10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white border-opacity-20 hover:border-opacity-40 transition-all duration-300"
          >
            {/* Header */}
            <motion.div variants={itemVariants} className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">
                Reset Password
              </h1>
              <p className="text-blue-100">
                {step === 'email' &&
                  'Enter your email address to receive an OTP'}
                {step === 'otp' && 'Enter the OTP sent to your email'}
                {step === 'password' && 'Create your new password'}
              </p>
            </motion.div>

            {/* Progress Indicator */}
            <motion.div
              variants={itemVariants}
              className="flex gap-2 mb-8 justify-center"
            >
              <div
                className={`h-2 w-16 rounded-full transition-all ${
                  step === 'email'
                    ? 'bg-blue-400'
                    : 'bg-white bg-opacity-20'
                }`}
              />
              <div
                className={`h-2 w-16 rounded-full transition-all ${
                  step === 'otp'
                    ? 'bg-blue-400'
                    : step === 'password'
                    ? 'bg-blue-400'
                    : 'bg-white bg-opacity-20'
                }`}
              />
              <div
                className={`h-2 w-16 rounded-full transition-all ${
                  step === 'password'
                    ? 'bg-blue-400'
                    : 'bg-white bg-opacity-20'
                }`}
              />
            </motion.div>

            {/* Email Step */}
            {step === 'email' && (
              <motion.form
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                onSubmit={handleRequestOTP}
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="Enter your email"
                    />
                  </div>
                </motion.div>

                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>

                <motion.div variants={itemVariants}>
                  <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 text-blue-200 hover:text-blue-100 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Login
                  </Link>
                </motion.div>
              </motion.form>
            )}

            {/* OTP Step */}
            {step === 'otp' && (
              <motion.form
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                onSubmit={handleVerifyOTP}
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Enter OTP (6 digits)
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    maxLength={6}
                    required
                    className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg px-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200 text-center text-2xl tracking-widest"
                    placeholder="000000"
                  />
                </motion.div>

                <motion.p
                  variants={itemVariants}
                  className="text-center text-blue-200 text-sm"
                >
                  Check your email for the OTP code
                </motion.p>

                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify OTP
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>

                <motion.button
                  variants={itemVariants}
                  type="button"
                  onClick={() => setStep('email')}
                  className="w-full text-blue-200 hover:text-blue-100 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </motion.button>
              </motion.form>
            )}

            {/* Password Step */}
            {step === 'password' && (
              <motion.form
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                onSubmit={handleResetPassword}
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="At least 8 characters"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-blue-300" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full bg-white bg-opacity-10 border border-blue-300 border-opacity-30 rounded-lg pl-12 pr-4 py-3 text-white placeholder-blue-200 focus:outline-none focus:border-opacity-100 focus:ring-2 focus:ring-blue-400 transition-all duration-200"
                      placeholder="Confirm your password"
                    />
                  </div>
                </motion.div>

                <motion.button
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>

                <motion.button
                  variants={itemVariants}
                  type="button"
                  onClick={() => setStep('otp')}
                  className="w-full text-blue-200 hover:text-blue-100 transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </motion.button>
              </motion.form>
            )}
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
