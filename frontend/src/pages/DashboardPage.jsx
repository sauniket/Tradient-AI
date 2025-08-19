import React, { useState } from "react";
import { motion } from "framer-motion";
import { portfolioAPI } from "../api/portfolio";
import { predictionsAPI } from "../api/predictions";
import { rulesAPI } from "../api/rules";
import Navbar from "../components/Navbar";
import Card from "../components/Card";
import Loader from "../components/Loader";
import PopularStocksGrid from "../components/PopularStocksGrid";

// Mock data for demonstration
const MOCK_USER = { name: "Sauniket" };
const MOCK_PORTFOLIO = {
  totalValue: 12500.75,
  currency: "USD",
  todayPnL: 150.25,
  todayPnLPercent: 1.22,
  breakdown: {
    cash: 2500.00,
    invested: 10000.75,
    available: 500.00,
  },
  pnlHistory: [0, 50, 30, 80, 120, 100, 150], // for mini chart
};
const MOCK_POPULAR = [
  { symbol: "AAPL", name: "Apple", price: 189.12, change: 1.23, color: "bg-yellow-400" },
  { symbol: "TSLA", name: "Tesla", price: 720.55, change: -2.11, color: "bg-red-400" },
  { symbol: "GOOGL", name: "Alphabet", price: 2750.33, change: 0.87, color: "bg-blue-400" },
  { symbol: "AMZN", name: "Amazon", price: 3401.46, change: 2.45, color: "bg-green-400" },
  { symbol: "MSFT", name: "Microsoft", price: 299.18, change: 0.56, color: "bg-purple-400" },
];
const MOCK_NEWS = [
  { headline: "Apple hits new all-time high after earnings report.", url: "https://apple.com", time: "2h ago" },
  { headline: "Tesla announces new battery technology.", url: "https://tesla.com", time: "3h ago" },
  { headline: "Alphabet launches new AI research lab.", url: "https://abc.xyz", time: "5h ago" },
  { headline: "Amazon expands grocery delivery service.", url: "https://amazon.com", time: "6h ago" },
  { headline: "Microsoft acquires gaming studio.", url: "https://microsoft.com", time: "8h ago" },
];

function MiniPnLChart({ data }) {
  // Simple SVG line chart
  const width = 120, height = 40;
  const min = Math.min(...data), max = Math.max(...data);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * height}`).join(" ");
  return (
    <svg width={width} height={height} className="mt-2">
      <polyline
        fill="none"
        stroke="#facc15"
        strokeWidth="3"
        points={points}
      />
    </svg>
  );
}

export default function DashboardPage() {
  const [showTooltip, setShowTooltip] = useState(false);
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 transition-colors duration-500">
      <Navbar />
      <div className="flex flex-col md:flex-row justify-center items-start w-full max-w-6xl mx-auto p-6 gap-8">
        {/* Main Section */}
        <motion.div
          className="flex-1 bg-gray-800 rounded-xl p-8 shadow-lg mb-8 md:mb-0"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-2 text-yellow-400">
            Welcome, {MOCK_USER.name}!
          </h1>
          <div className="text-lg mb-6 text-gray-400">Your Portfolio Overview</div>
          <div className="flex items-center gap-2 text-2xl font-semibold mb-2">
            Estimated Balance
            <span
              className="relative cursor-pointer"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#facc15"/><text x="12" y="16" textAnchor="middle" fontSize="14" fill="#222" fontWeight="bold">i</text></svg>
              {showTooltip && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-48 bg-gray-700 text-xs text-gray-100 rounded p-2 shadow-lg z-10">
                  This is the total value of your portfolio, including cash and investments.
                </div>
              )}
            </span>
          </div>
          <div className="text-5xl font-extrabold mb-2">
            {MOCK_PORTFOLIO.totalValue.toLocaleString()} {MOCK_PORTFOLIO.currency}
          </div>
          <div className="flex gap-6 mb-4 text-gray-300">
            <div>Cash: <span className="font-bold">{MOCK_PORTFOLIO.breakdown.cash.toLocaleString()} {MOCK_PORTFOLIO.currency}</span></div>
            <div>Invested: <span className="font-bold">{MOCK_PORTFOLIO.breakdown.invested.toLocaleString()} {MOCK_PORTFOLIO.currency}</span></div>
            <div>Available: <span className="font-bold">{MOCK_PORTFOLIO.breakdown.available.toLocaleString()} {MOCK_PORTFOLIO.currency}</span></div>
          </div>
          <div className="text-lg mb-2 text-gray-400 flex items-center gap-2">
            Today's PnL:
            <span className={MOCK_PORTFOLIO.todayPnL >= 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
              {MOCK_PORTFOLIO.todayPnL >= 0 ? '+' : ''}{MOCK_PORTFOLIO.todayPnL} ({MOCK_PORTFOLIO.todayPnLPercent >= 0 ? '+' : ''}{MOCK_PORTFOLIO.todayPnLPercent}%)
            </span>
            <MiniPnLChart data={MOCK_PORTFOLIO.pnlHistory} />
          </div>
          <div className="flex gap-4 mt-6">
            <button className="px-6 py-3 bg-yellow-400 text-gray-900 font-bold rounded-lg shadow hover:bg-yellow-300 transition">Add Stock</button>
            <button className="px-6 py-3 bg-gray-700 text-yellow-400 font-bold rounded-lg shadow hover:bg-gray-600 transition">Deposit</button>
            <button className="px-6 py-3 bg-gray-700 text-yellow-400 font-bold rounded-lg shadow hover:bg-gray-600 transition">Create Rule</button>
          </div>
        </motion.div>
        {/* Sidebar */}
        <motion.div
          className="w-full md:w-96 flex flex-col gap-6"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Popular Stocks */}
          <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <div className="text-lg font-bold">Popular</div>
              <div className="text-sm text-gray-400 cursor-pointer hover:underline">View All</div>
            </div>
            {MOCK_POPULAR.map((stock) => (
              <div key={stock.symbol} className="flex justify-between items-center py-2 border-b border-gray-700 last:border-b-0">
                <div className="flex items-center gap-2">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-gray-900 ${stock.color}`}>{stock.symbol[0]}</span>
                  <span className="font-bold text-yellow-400">{stock.symbol}</span>
                  <span className="text-gray-300">{stock.name}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-mono">${stock.price.toLocaleString()}</span>
                  <span className={stock.change >= 0 ? "text-green-400 text-xs" : "text-red-400 text-xs"}>
                    {stock.change >= 0 ? '+' : ''}{stock.change}%
                  </span>
                </div>
              </div>
            ))}
          </div>
          {/* News */}
          <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <div className="text-lg font-bold">News</div>
              <div className="text-sm text-gray-400 cursor-pointer hover:underline">View All News</div>
            </div>
            {MOCK_NEWS.map((news, idx) => (
              <a
                key={idx}
                href={news.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-between items-center py-2 border-b border-gray-700 last:border-b-0 text-gray-300 text-sm hover:text-yellow-400 transition"
              >
                <span>{news.headline}</span>
                <span className="text-xs text-gray-500 ml-2">{news.time}</span>
              </a>
            ))}
          </div>
        </motion.div>
      </div>
      <PopularStocksGrid />
    </div>
  );
}
