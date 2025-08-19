import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import api from "../api/axios";

function PredictionsPage() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stockSearch, setStockSearch] = useState("");

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      const response = await api.get("/predictions");
      setPredictions(response.data.data.predictions);
    } catch (err) {
      setError(
        err.response?.data?.error?.message || "Failed to fetch predictions"
      );
    } finally {
      setLoading(false);
    }
  };

  const getPredictionForStock = async (symbol) => {
    try {
      setLoading(true);
      const response = await api.post("/predictions/generate", { symbol });
      const newPrediction = response.data.data.prediction;
      setPredictions((prev) => [newPrediction, ...prev]);
      setStockSearch("");
    } catch (err) {
      setError(
        err.response?.data?.error?.message || "Failed to generate prediction"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const formatPercentage = (value) =>
    `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;

  const getConfidenceColor = (confidence) =>
    confidence >= 80
      ? "text-green-400"
      : confidence >= 60
      ? "text-yellow-400"
      : "text-red-400";

  const getPredictionColor = (prediction) =>
    prediction === "BUY"
      ? "bg-green-500"
      : prediction === "SELL"
      ? "bg-red-500"
      : "bg-gray-500";

  if (loading && predictions.length === 0) {
    return (
      <>
        <Navbar />
        <Loader />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 text-gray-100">
        <h1 className="text-2xl font-bold mb-2">AI Predictions</h1>
        <p className="text-gray-400 mb-6">
          Get AI-powered predictions for your stocks using advanced ML models.
        </p>

        {/* Generate New Prediction */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 shadow">
          <h2 className="text-lg font-semibold mb-3">
            Generate New Prediction
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter stock symbol (e.g., AAPL)"
              value={stockSearch}
              onChange={(e) => setStockSearch(e.target.value)}
              className="flex-1 bg-gray-900 text-gray-100 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => getPredictionForStock(stockSearch.toUpperCase())}
              disabled={!stockSearch.trim() || loading}
              className="bg-blue-600 hover:bg-blue-500 px-5 py-2 rounded-lg text-white font-medium transition disabled:opacity-50"
            >
              {loading ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900 text-red-300 px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Predictions List */}
        <div className="bg-gray-800 rounded-lg p-4 shadow">
          <h2 className="text-lg font-semibold mb-4">Recent Predictions</h2>
          {predictions.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {predictions.map((prediction) => (
                <div
                  key={prediction._id}
                  className="bg-gray-900 rounded-lg p-4 shadow hover:shadow-lg transition"
                >
                  {/* Header */}
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xl font-bold">{prediction.symbol}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${getPredictionColor(
                        prediction.prediction
                      )}`}
                    >
                      {prediction.prediction}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Current Price:</span>
                      <span>{formatCurrency(prediction.currentPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Predicted Price:</span>
                      <span>{formatCurrency(prediction.predictedPrice)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Expected Return:</span>
                      <span
                        className={
                          prediction.expectedReturn >= 0
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {formatPercentage(prediction.expectedReturn)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Confidence:</span>
                      <span className={getConfidenceColor(prediction.confidence)}>
                        {prediction.confidence}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Time Horizon:</span>
                      <span>{prediction.timeHorizon}</span>
                    </div>
                  </div>

                  {/* Factors */}
                  {prediction.factors?.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-sm font-semibold text-gray-300">
                        Key Factors:
                      </h4>
                      <ul className="list-disc list-inside text-gray-400 text-xs mt-1">
                        {prediction.factors.map((factor, index) => (
                          <li key={index}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-3 text-xs text-gray-500">
                    Generated:{" "}
                    {new Date(prediction.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">
              No predictions available. Generate your first prediction above!
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default PredictionsPage;
