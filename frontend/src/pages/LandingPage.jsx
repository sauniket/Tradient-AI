import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200 text-gray-900">
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="flex justify-between items-center mb-14 border-b pb-4">
          <h1 className="text-4xl font-bold text-indigo-800">Tradient AI</h1>
          <div className="space-x-4">
            <Link to="/login" className="text-indigo-600 hover:underline text-lg">Login</Link>
            <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-lg shadow hover:bg-indigo-700 transition">Get Started</Link>
          </div>
        </header>

        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl font-extrabold mb-6 text-gray-800 leading-tight">AI-Powered Stock Assistant</h2>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto mb-8">
            Analyze, Predict, and Automate your trades with intelligent insights.
          </p>
          <Link to="/register" className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-full text-lg hover:bg-indigo-700 transition shadow-md">
            Start Free Trial
          </Link>
        </motion.section>

        {/* Features Section */}
        <section className="grid md:grid-cols-3 gap-10 text-center">
          <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
            <h3 className="text-2xl font-semibold text-indigo-700 mb-2">Real-Time Monitoring</h3>
            <p className="text-gray-600">Track stock movements, news, and volume spikes as they happen.</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
            <h3 className="text-2xl font-semibold text-indigo-700 mb-2">ML Predictions</h3>
            <p className="text-gray-600">Get AI-powered forecasts based on technical indicators and price action.</p>
          </div>
          <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition">
            <h3 className="text-2xl font-semibold text-indigo-700 mb-2">Smart Automation</h3>
            <p className="text-gray-600">Receive trade setup alerts or automate execution via your broker.</p>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-24 text-sm text-gray-500 text-center">
          © 2025 Tradient AI. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;
