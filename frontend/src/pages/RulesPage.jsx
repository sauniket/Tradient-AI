import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axios";

function RulesPage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: "",
    symbol: "",
    condition: "PRICE_ABOVE",
    value: "",
    action: "BUY",
    quantity: 1,
    enabled: true,
  });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/rules");
      setRules(response.data.data.rules);
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to fetch rules");
    } finally {
      setLoading(false);
    }
  };

  const addRule = async (ruleData) => {
    try {
      const response = await api.post("/rules", ruleData);
      const newRule = response.data.data.rule;
      setRules((prev) => [newRule, ...prev]);
      setShowAddForm(false);
      setNewRule({
        name: "",
        symbol: "",
        condition: "PRICE_ABOVE",
        value: "",
        action: "BUY",
        quantity: 1,
        enabled: true,
      });
      setError("");
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to add rule");
    }
  };

  const toggleRule = async (ruleId, enabled) => {
    try {
      await api.patch(`/rules/${ruleId}`, { enabled });
      setRules((prev) =>
        prev.map((rule) =>
          rule._id === ruleId ? { ...rule, enabled } : rule
        )
      );
      setError("");
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to update rule");
    }
  };

  const deleteRule = async (ruleId) => {
    try {
      await api.delete(`/rules/${ruleId}`);
      setRules((prev) => prev.filter((rule) => rule._id !== ruleId));
      setError("");
    } catch (err) {
      setError(err.response?.data?.error?.message || "Failed to delete rule");
    }
  };

  const getConditionText = (condition) => {
    const conditions = {
      PRICE_ABOVE: "Price Above",
      PRICE_BELOW: "Price Below",
      PRICE_CHANGE_ABOVE: "Price Change Above",
      PRICE_CHANGE_BELOW: "Price Change Below",
      VOLUME_ABOVE: "Volume Above",
      RSI_ABOVE: "RSI Above",
      RSI_BELOW: "RSI Below",
    };
    return conditions[condition] || condition;
  };

  const getActionColor = (action) =>
    action === "BUY" ? "bg-green-600/30 text-green-500" : "bg-red-600/30 text-red-500";

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="bg-gray-900 min-h-screen flex items-center justify-center text-gray-200">
          <span className="text-lg font-medium">Loading rules...</span>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-gray-900 min-h-screen text-gray-200 px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-green-400">Trading Rules</h1>
          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
          >
            {showAddForm ? "Cancel" : "Add New Rule"}
          </button>
        </div>

        {error && (
          <div className="bg-red-600/20 border border-red-600 text-red-400 p-4 rounded mb-6">
            {error}
          </div>
        )}

        {/* Add Rule Form */}
        {showAddForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addRule(newRule);
            }}
            className="bg-gray-800 border border-gray-700 rounded-lg shadow p-6 mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block mb-1 font-semibold" htmlFor="name">
                  Rule Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={newRule.name}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold" htmlFor="symbol">
                  Symbol
                </label>
                <input
                  id="symbol"
                  type="text"
                  value={newRule.symbol}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, symbol: e.target.value.toUpperCase() }))
                  }
                  required
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold" htmlFor="condition">
                  Condition
                </label>
                <select
                  id="condition"
                  value={newRule.condition}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, condition: e.target.value }))
                  }
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="PRICE_ABOVE">Price Above</option>
                  <option value="PRICE_BELOW">Price Below</option>
                  <option value="PRICE_CHANGE_ABOVE">Price Change Above</option>
                  <option value="PRICE_CHANGE_BELOW">Price Change Below</option>
                  <option value="VOLUME_ABOVE">Volume Above</option>
                  <option value="RSI_ABOVE">RSI Above</option>
                  <option value="RSI_BELOW">RSI Below</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 font-semibold" htmlFor="value">
                  Value
                </label>
                <input
                  id="value"
                  type="number"
                  min="0"
                  step="any"
                  value={newRule.value}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, value: e.target.value }))
                  }
                  required
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold" htmlFor="action">
                  Action
                </label>
                <select
                  id="action"
                  value={newRule.action}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, action: e.target.value }))
                  }
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 font-semibold" htmlFor="quantity">
                  Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  value={newRule.quantity}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, quantity: Number(e.target.value) }))
                  }
                  required
                  className="w-full rounded bg-gray-700 border border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="flex items-center space-x-2 mt-6">
                <input
                  id="enabled"
                  type="checkbox"
                  checked={newRule.enabled}
                  onChange={(e) =>
                    setNewRule((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                  className="rounded focus:ring-green-500"
                />
                <label htmlFor="enabled" className="font-semibold">
                  Enabled
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
            >
              Add Rule
            </button>
          </form>
        )}

        {/* Rules List */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg shadow p-6">
          {rules.length === 0 ? (
            <p className="text-gray-400 italic">No trading rules found.</p>
          ) : (
            <ul className="divide-y divide-gray-700">
              {rules.map((rule) => (
                <li
                  key={rule._id}
                  className="flex justify-between items-center py-4"
                >
                  <div>
                    <p className="font-semibold text-lg">{rule.name}</p>
                    <p className="text-gray-400 text-sm">
                      {rule.symbol.toUpperCase()} - {getConditionText(rule.condition)}{" "}
                      {rule.value} -{" "}
                      <span
                        className={`px-2 py-1 rounded text-sm font-semibold ${getActionColor(
                          rule.action
                        )}`}
                      >
                        {rule.action}
                      </span>{" "}
                      × {rule.quantity}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => toggleRule(rule._id, !rule.enabled)}
                      className={`px-3 py-1 rounded text-sm font-semibold border transition ${
                        rule.enabled
                          ? "bg-green-600 border-green-600 text-green-100 hover:bg-green-700"
                          : "bg-gray-700 border-gray-600 text-gray-400 hover:bg-gray-600"
                      }`}
                    >
                      {rule.enabled ? "Enabled" : "Disabled"}
                    </button>
                    <button
                      onClick={() => deleteRule(rule._id)}
                      className="px-3 py-1 rounded text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

export default RulesPage;
