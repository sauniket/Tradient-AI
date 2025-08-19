import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import AddStockForm from "../components/AddStockForm";
import { usePortfolio } from "../hooks/usePortfolio";

function PortfolioPage() {
  const { portfolio, loading, error, addStock, removeStock } = usePortfolio();
  const [showAddForm, setShowAddForm] = useState(false);

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return "0.00%";
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <Loader />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto mt-10 p-4 text-red-500 text-center">
          {error}
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 text-gray-100">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg shadow transition"
          >
            Add Stock
          </button>
        </div>

        {/* Add Stock Form */}
        {showAddForm && (
          <div className="mb-6 bg-gray-800 p-4 rounded-lg">
            <AddStockForm
              onAddStock={addStock}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}

        {/* Portfolio Summary */}
        {portfolio && (
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gray-800 p-4 rounded-lg shadow">
              <p className="text-sm text-gray-400">Total Value</p>
              <p className="text-xl font-bold">
                {formatCurrency(portfolio.totalValue)}
              </p>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg shadow">
              <p className="text-sm text-gray-400">Total Cost</p>
              <p className="text-xl font-bold">
                {formatCurrency(portfolio.totalCost)}
              </p>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg shadow">
              <p className="text-sm text-gray-400">Total P&L</p>
              <p
                className={`text-xl font-bold ${
                  (portfolio.totalPnL || 0) >= 0
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {formatCurrency(portfolio.totalPnL)} (
                {formatPercentage(portfolio.totalPnLPercentage)})
              </p>
            </div>
          </div>
        )}

        {/* Holdings Table */}
        <div className="bg-gray-800 rounded-lg shadow overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-900">
              <tr>
                <th className="px-4 py-3 text-left">Symbol</th>
                <th className="px-4 py-3 text-left">Quantity</th>
                <th className="px-4 py-3 text-left">Buy Price</th>
                <th className="px-4 py-3 text-left">Current Price</th>
                <th className="px-4 py-3 text-left">Current Value</th>
                <th className="px-4 py-3 text-left">P&L</th>
                <th className="px-4 py-3 text-left">P&L %</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {portfolio?.stocks?.length > 0 ? (
                portfolio.stocks.map((stock) => (
                  <tr
                    key={stock.symbol}
                    className="border-b border-gray-700 hover:bg-gray-700/50"
                  >
                    <td className="px-4 py-3 font-bold">{stock.symbol}</td>
                    <td className="px-4 py-3">{stock.quantity || 0}</td>
                    <td className="px-4 py-3">
                      {formatCurrency(stock.buyPrice)}
                    </td>
                    <td className="px-4 py-3">
                      {formatCurrency(stock.currentPrice)}
                    </td>
                    <td className="px-4 py-3">
                      {formatCurrency(stock.currentValue)}
                    </td>
                    <td
                      className={`px-4 py-3 ${
                        (stock.pnL || 0) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatCurrency(stock.pnL)}
                    </td>
                    <td
                      className={`px-4 py-3 ${
                        (stock.pnLPercentage || 0) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {formatPercentage(stock.pnLPercentage)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() =>
                          removeStock(stock.symbol, stock.quantity)
                        }
                        className="bg-red-600 hover:bg-red-500 px-3 py-1 rounded text-white text-xs"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-6 text-center text-gray-400"
                  >
                    No stocks in your portfolio yet. Add your first stock to get
                    started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default PortfolioPage;
