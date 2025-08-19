import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, delay } },
});

const LandingPage = () => {
  // Bright trading background (verified working Unsplash link)
  const bgUrl =
    "https://images.unsplash.com/photo-1642175413203-1a3f6d7ab0be?auto=format&fit=crop&w=1920&q=80";

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      {/* Background Image */}
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage: `url(${bgUrl})`,
        }}
      />
      {/* Light Overlay for readability */}
      <div className="absolute inset-0 -z-10 bg-black/30" />

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <header className="sticky top-0 z-10 mb-10 flex items-center justify-between rounded-xl border border-white/10 bg-black/50 px-4 py-3 backdrop-blur-md shadow-lg">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-extrabold">
              Tradient <span className="text-indigo-400">AI</span>
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm text-gray-200 transition hover:bg-white/10"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-indigo-500"
            >
              Get Started
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section>
          <motion.div {...fadeUp(0)} className="mx-auto max-w-4xl text-center">
            <h1 className="text-5xl font-extrabold md:text-6xl drop-shadow-lg">
              Smarter Trading<span className="text-indigo-400">.</span> Better Results.
            </h1>
            <p className="mt-4 text-lg text-gray-200 drop-shadow-md">
              AI-powered forecasts, real-time market data, and automated execution — built for serious traders.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-400"
              >
                Start Free Trial
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Explore Platform
              </Link>
            </div>
            <p className="mt-3 text-xs text-gray-300">
              No credit card required • Cancel anytime
            </p>
          </motion.div>
        </section>

        {/* Features */}
        <motion.section {...fadeUp(0.25)} className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: "📊",
              title: "Real-time Market Data",
              desc: "Stay ahead with ultra-fast market feeds and custom alerts.",
            },
            {
              icon: "🤖",
              title: "AI Predictions",
              desc: "Leverage machine learning to identify high-probability trade setups.",
            },
            {
              icon: "⚡",
              title: "Smart Automation",
              desc: "Execute trades automatically based on your custom strategies.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-white/10 bg-black/40 p-6 shadow-lg backdrop-blur-md hover:bg-black/50"
            >
              <div className="mb-3 text-2xl">{f.icon}</div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-300">{f.desc}</p>
            </div>
          ))}
        </motion.section>

        {/* Founder - Male Portrait */}
        <motion.section {...fadeUp(0.35)} className="mt-20">
          <div className="flex flex-col md:flex-row items-center gap-8 rounded-2xl border border-white/10 bg-black/40 p-8 shadow-xl backdrop-blur-md">
            <img
              src="https://images.unsplash.com/photo-1603415526960-f7e0328d5d2a?auto=format&fit=crop&w=800&q=80"
              alt="Founder - Sauniket Sarkar"
              className="h-48 w-48 rounded-full border-4 border-indigo-500 object-cover shadow-lg"
            />
            <div>
              <h2 className="text-3xl font-bold">Sauniket Sarkar</h2>
              <p className="mt-2 text-lg text-gray-300">Founder & CEO</p>
              <p className="mt-4 text-sm text-gray-400 max-w-xl">
                Sauniket Sarkar founded Tradient AI to bridge the gap between human intuition and machine precision.
                With years of experience in trading and AI development, he’s building the future of intelligent finance.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Testimonials */}
        <motion.section {...fadeUp(0.4)} className="mt-16">
          <h4 className="mb-4 text-center text-sm uppercase tracking-wider text-gray-300">
            Trusted by traders worldwide
          </h4>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                quote:
                  "The AI insights have transformed my strategy. I finally trade with confidence.",
                name: "Alex R.",
              },
              {
                quote:
                  "Automation cut my screen time in half while keeping my win rate high.",
                name: "Priya S.",
              },
              {
                quote:
                  "The data is instant, the UI is clean, and the predictions are on point.",
                name: "Marco D.",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-white/10 bg-black/40 p-5 shadow-lg backdrop-blur-md"
              >
                <p className="text-sm text-gray-200">“{t.quote}”</p>
                <p className="mt-3 text-xs text-gray-400">{t.name}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* CTA */}
        <motion.section {...fadeUp(0.45)} className="mt-16">
          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-600 to-purple-600 p-8 shadow-xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-white">
              <div>
                <h3 className="text-2xl font-bold">Join the next-gen traders</h3>
                <p className="text-sm opacity-90">Start free • No credit card needed</p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/register"
                  className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-indigo-700 hover:bg-gray-100"
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className="rounded-lg bg-white/20 px-5 py-2 text-sm font-semibold text-white hover:bg-white/30"
                >
                  Explore Demo
                </Link>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Footer */}
        <footer className="mt-20 border-t border-white/10 pt-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Tradient AI · All rights reserved
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;
