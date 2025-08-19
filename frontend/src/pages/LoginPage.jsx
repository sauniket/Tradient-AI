import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/login`,
        { email, password }
      );
      login(res.data.data.token, res.data.data.user);
    } catch (err) {
      setError(err.response?.data?.error?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black text-white px-6">
      {/* Abstract Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0d0f1f] via-[#111827] to-black"></div>

      {/* Animated Polygon Layer */}
      <div className="absolute inset-0 opacity-20">
        <svg
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f7ff" />
              <stop offset="100%" stopColor="#ff00ff" />
            </linearGradient>
          </defs>
          <polygon
            points="0,100 200,0 400,150 600,50 800,200 1000,100 1200,250 1400,150 1600,300 1800,200 1920,400 0,400"
            fill="url(#grad)"
            opacity="0.2"
          >
            <animate
              attributeName="points"
              dur="20s"
              repeatCount="indefinite"
              values="
                0,100 200,0 400,150 600,50 800,200 1000,100 1200,250 1400,150 1600,300 1800,200 1920,400 0,400;
                0,150 250,50 450,200 650,100 850,250 1050,150 1250,300 1450,200 1650,350 1850,250 1920,450 0,450;
                0,100 200,0 400,150 600,50 800,200 1000,100 1200,250 1400,150 1600,300 1800,200 1920,400 0,400
              "
            />
          </polygon>
        </svg>
      </div>

      {/* Floating Neon Frame */}
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-r from-fuchsia-600 to-cyan-400 rounded-full blur-[180px] opacity-40 animate-pulse"></div>

      {/* Login Card */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-black/40 backdrop-blur-xl border border-white/20 rounded-3xl shadow-[0_0_30px_rgba(0,255,255,0.3)] p-10 w-full max-w-lg rotate-1 hover:rotate-0 transform transition-all duration-500"
      >
        {/* Brand */}
        <h1 className="text-5xl font-extrabold text-center mb-4 bg-gradient-to-r from-cyan-400 to-fuchsia-500 bg-clip-text text-transparent">
          Tradient AI
        </h1>
        <p className="text-center text-gray-400 mb-10 text-base tracking-wide">
          Enter the Future of Trading
        </p>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 text-sm text-red-400 bg-red-900/40 border border-red-500/40 rounded-lg">
            {error}
          </div>
        )}

        {/* Email */}
        <div className="mb-6">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-4 rounded-xl bg-gradient-to-r from-[#111827]/50 to-[#1f2937]/50 border border-cyan-400/30 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:scale-[1.02] transition"
          />
        </div>

        {/* Password */}
        <div className="mb-8">
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-4 rounded-xl bg-gradient-to-r from-[#111827]/50 to-[#1f2937]/50 border border-fuchsia-400/30 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:scale-[1.02] transition"
          />
        </div>

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 text-lg font-bold rounded-xl bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:shadow-[0_0_25px_rgba(0,255,255,0.5)] transition-transform transform hover:-translate-y-1 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-400 text-sm">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="text-cyan-400 hover:text-fuchsia-400 transition"
          >
            Register
          </Link>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
