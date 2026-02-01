'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Users, MessageCircle, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="mb-8"
        >
          <div className="bg-white p-6 rounded-full shadow-2xl">
            <Heart size={80} className="text-primary fill-current" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-bold text-gray-900 mb-4"
        >
          Pink<span className="text-primary">Connect</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-gray-600 mb-12 max-w-md"
        >
          The most elegant way to find your soulmate. Simple, secure, and beautiful.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col gap-4 w-full max-w-xs"
        >
          <Link 
            href="/auth/signup" 
            className="bg-primary text-white py-4 px-8 rounded-lg font-semibold text-lg hover:bg-primary/90 transition-colors text-center"
          >
            Get Started
          </Link>
          <Link 
            href="/auth/login" 
            className="bg-white text-primary py-4 px-8 rounded-lg font-semibold text-lg border-2 border-primary hover:bg-primary hover:text-white transition-colors text-center"
          >
            Login
          </Link>
        </motion.div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose PinkConnect?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Smart Matching</h3>
              <p className="text-gray-600">Our algorithm finds your perfect match based on compatibility and interests.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <MessageCircle className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Meaningful Conversations</h3>
              <p className="text-gray-600">Connect with real people and build genuine relationships through our chat system.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-lg text-center">
              <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Safe & Secure</h3>
              <p className="text-gray-600">Your privacy and safety are our top priorities with verified profiles and secure messaging.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Find Your Perfect Match?
          </h2>
          <p className="text-xl text-pink-100 mb-8">
            Join thousands of happy couples who found love on PinkConnect
          </p>
          <Link 
            href="/auth/signup" 
            className="bg-white text-primary py-4 px-8 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
          >
            Start Your Journey
          </Link>
        </div>
      </div>

      <footer className="bg-gray-900 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400">© 2026 PinkConnect. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
