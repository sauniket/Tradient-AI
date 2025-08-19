import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { stocksAPI } from "../api/stocks";

const INDIAN_STOCKS = [
  { symbol: "RELIANCE.NSE", name: "Reliance Industries" },
  { symbol: "TCS.NSE", name: "Tata Consultancy Services" },
  { symbol: "INFY.NSE", name: "Infosys" },
  { symbol: "SBIN.NSE", name: "State Bank of India" },
  { symbol: "HDFCBANK.NSE", name: "HDFC Bank" },
  { symbol: "ICICIBANK.NSE", name: "ICICI Bank" },
  { symbol: "HINDUNILVR.NSE", name: "Hindustan Unilever" },
  { symbol: "BAJFINANCE.NSE", name: "Bajaj Finance" },
  { symbol: "BHARTIARTL.NSE", name: "Bharti Airtel" },
  { symbol: "ASIANPAINT.NSE", name: "Asian Paints" },
  { symbol: "ITC.NSE", name: "ITC" },
  { symbol: "LT.NSE", name: "Larsen & Toubro" },
  { symbol: "MARUTI.NSE", name: "Maruti Suzuki" },
  { symbol: "AXISBANK.NSE", name: "Axis Bank" },
  { symbol: "KOTAKBANK.NSE", name: "Kotak Mahindra Bank" },
  { symbol: "HCLTECH.NSE", name: "HCL Technologies" },
  { symbol: "ULTRACEMCO.NSE", name: "UltraTech Cement" },
  { symbol: "SUNPHARMA.NSE", name: "Sun Pharma" },
  { symbol: "TITAN.NSE", name: "Titan Company" },
  { symbol: "POWERGRID.NSE", name: "Power Grid Corp" },
];

const COLOR_PALETTE = [
  "#e82127", "#232f3e", "#4285f4", "#1877f2", "#000000", "#f3ba2f", "#e50914", "#005cb4", "#e6002d", "#e60012", "#009639", "#111111", "#ff0000"
];

export default function PopularStocksGrid() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchIndianStocks() {
      setLoading(true);
      setError(null);
      try {
        const results = await Promise.all(
          INDIAN_STOCKS.map(async (stock) => {
            try {
              const res = await stocksAPI.getQuote(stock.symbol);
              return {
                ...stock,
                price: res?.data?.quote?.price ?? null,
                change: res?.data?.quote?.change ?? null,
                changePercent: res?.data?.quote?.changePercent ?? null,
              };
            } catch {
              return { ...stock, price: null };
            }
          })
        );
        setStocks(results);
      } catch (err) {
        setError("Failed to load Indian stocks");
        setStocks([]);
      }
      setLoading(false);
    }
    fetchIndianStocks();
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto py-8">
      <h2 className="text-4xl font-extrabold text-center mb-8 text-gray-900 dark:text-gray-100">
        Most Popular Indian Stocks
      </h2>
      {loading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : error ? (
        <div className="text-center text-red-500">{error}</div>
      ) : stocks.length === 0 ? (
        <div className="text-center text-gray-400">No stocks found. (Check your API or try again later.)</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {stocks.map((stock, idx) => (
            <motion.div
              key={stock.symbol}
              className="flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-md p-6 transition-transform cursor-pointer hover:scale-105"
              whileHover={{ scale: 1.08, rotate: [0, 2, -2, 0] }}
              animate={{ y: [0, -6, 0], transition: { duration: 2 + (idx % 5) * 0.2, repeat: Infinity, repeatType: "reverse", delay: idx * 0.07 } }}
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mb-3" style={{ background: COLOR_PALETTE[idx % COLOR_PALETTE.length], color: '#fff' }}>
                {stock.symbol[0]}
              </div>
              <div className="text-base font-semibold text-gray-900 dark:text-gray-100 text-center mb-1">
                {stock.name}
              </div>
              <div className="text-sm text-gray-500 text-center mb-1">{stock.symbol.replace('.NSE', '')}</div>
              <div className="text-lg font-bold text-center">
                {stock.price !== null ? `₹${stock.price}` : <span className="text-gray-400">N/A</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
