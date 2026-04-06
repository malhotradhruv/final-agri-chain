import React, { useState } from "react";
import {
  Bot,
  Sparkles,
  TrendingUp,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  ArrowRight,
} from "lucide-react";

import { productList } from "../utils/mockData";
import { stages } from "../utils/supplyChain";
import { analyzeProduct } from "../utils/aiEngine";

const initialForm = {
  productName: "Tomato",
  quantity: "100",
  farmerPrice: "20",
  stageIndex: "0",
};

export default function AIInsightsPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLoading(true);

    // Small delay to feel like processing
    setTimeout(() => {
      const report = analyzeProduct({
        productName: form.productName,
        quantity: Number(form.quantity),
        farmerPrice: Number(form.farmerPrice),
        stageIndex: Number(form.stageIndex),
      });
      setResult(report);
      setLoading(false);
    }, 800);
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <div className="eyebrow">AI Insights</div>
          <h2>Smart supply chain analysis</h2>
          <p>
            Get price breakdowns, fairness analysis, predictions, and anomaly detection for any
            product.
          </p>
        </div>
      </div>

      <div className="dashboard-layout">
        {/* Input form */}
        <div className="glass-card">
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field">
              <span>Product</span>
              <select name="productName" value={form.productName} onChange={handleChange} required>
                {productList.map((prod) => (
                  <option key={prod} value={prod}>
                    {prod}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-row">
              <label className="field">
                <span>Quantity (kg)</span>
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="100"
                  required
                />
              </label>
              <label className="field">
                <span>Farmer Price (₹/kg)</span>
                <input
                  name="farmerPrice"
                  type="number"
                  min="1"
                  value={form.farmerPrice}
                  onChange={handleChange}
                  placeholder="20"
                  required
                />
              </label>
            </div>

            <label className="field">
              <span>Current Stage</span>
              <select name="stageIndex" value={form.stageIndex} onChange={handleChange}>
                {stages.map((stage, i) => (
                  <option key={stage} value={i}>
                    {stage}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="button button-primary" disabled={loading}>
              {loading ? "Analyzing..." : "Run AI Analysis"}
            </button>
          </form>
        </div>

        {/* Results */}
        <div className="side-stack">
          {result ? (
            <>
              {/* Price Breakdown */}
              <div className="glass-card ai-card">
                <div className="feature-chip">
                  <IndianRupee size={16} />
                  <span>Price Breakdown</span>
                </div>
                <div className="ai-breakdown-grid">
                  <div className="ai-breakdown-item">
                    <span>Farmer Price</span>
                    <strong>₹{result.farmerPrice}</strong>
                  </div>
                  <div className="ai-breakdown-item">
                    <span>Current Price</span>
                    <strong>₹{result.currentPrice}</strong>
                  </div>
                  <div className="ai-breakdown-item">
                    <span>Final Price (Consumer)</span>
                    <strong className="highlight-value">₹{result.finalPrice}</strong>
                  </div>
                  <div className="ai-breakdown-item">
                    <span>Total Growth</span>
                    <strong className="growth-value">
                      +₹{result.totalGrowth} ({result.totalGrowthPercent}%)
                    </strong>
                  </div>
                </div>

                {/* Farmer Share Bar */}
                <div className="farmer-share-section">
                  <div className="farmer-share-header">
                    <span>Farmer Share</span>
                    <strong>{result.farmerShare}%</strong>
                  </div>
                  <div className="farmer-share-bar">
                    <div
                      className={`farmer-share-fill ${result.fairnessLevel}`}
                      style={{ width: `${result.farmerShare}%` }}
                    />
                  </div>
                  <div className="farmer-share-labels">
                    <span>Farmer: {result.farmerShare}%</span>
                    <span>Supply Chain: {result.supplyChainMargin}%</span>
                  </div>
                </div>
              </div>

              {/* Fairness Insight */}
              <div className={`glass-card ai-card ai-alert ai-alert-${result.fairnessLevel}`}>
                <div className="ai-alert-icon">
                  {result.fairnessLevel === "fair" ? (
                    <CheckCircle2 size={20} />
                  ) : result.fairnessLevel === "moderate" ? (
                    <AlertTriangle size={20} />
                  ) : (
                    <ShieldAlert size={20} />
                  )}
                </div>
                <div>
                  <strong>
                    {result.fairnessLevel === "fair"
                      ? "Fair Supply Chain"
                      : "Efficiency Warning"}
                  </strong>
                  <p>{result.fairnessMessage}</p>
                </div>
              </div>

              {/* Prediction + Suggestion */}
              <div className="glass-card ai-card">
                <div className="feature-chip">
                  <Sparkles size={16} />
                  <span>AI Prediction</span>
                </div>
                <div className="ai-insight-row">
                  <span className="ai-insight-icon">{result.predictionIcon}</span>
                  <p>{result.prediction}</p>
                </div>
                <div className="ai-suggestion-box">
                  <strong>
                    Suggestion: {result.suggestionAction === "hold" ? "📦 Hold" : "💰 Sell"}
                  </strong>
                  <p>{result.suggestion}</p>
                </div>
              </div>

              {/* Price per Stage */}
              <div className="glass-card ai-card">
                <div className="feature-chip">
                  <TrendingUp size={16} />
                  <span>Stage-by-Stage Pricing</span>
                </div>
                <div className="ai-stage-table">
                  {result.stageBreakdown.map((row) => (
                    <div
                      key={row.stage}
                      className={`ai-stage-row${row.isCurrent ? " current" : ""}`}
                    >
                      <span className="ai-stage-name">
                        {row.isCurrent && <ArrowRight size={12} />}
                        {row.stage}
                      </span>
                      <strong>₹{row.price}</strong>
                      {row.markup > 0 && (
                        <span className="ai-stage-markup">+{row.markup}%</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Anomalies */}
              {result.anomalies.length > 0 && (
                <div className="glass-card ai-card ai-alert ai-alert-warning">
                  <div className="ai-alert-icon">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <strong>Unusual Price Spike Detected</strong>
                    {result.anomalies.map((a, i) => (
                      <p key={i}>
                        {a.from} → {a.to}: +{a.jump}% (₹{a.fromPrice} → ₹{a.toPrice})
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Revenue Estimate */}
              <div className="glass-card ai-card">
                <div className="feature-chip">
                  <IndianRupee size={16} />
                  <span>Revenue Estimate</span>
                </div>
                <div className="ai-breakdown-grid">
                  <div className="ai-breakdown-item">
                    <span>Revenue at Current Stage</span>
                    <strong>₹{result.estimatedRevenue.toLocaleString()}</strong>
                  </div>
                  <div className="ai-breakdown-item">
                    <span>Potential Revenue (Consumer)</span>
                    <strong className="highlight-value">
                      ₹{result.potentialRevenue.toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="glass-card empty-state-card">
              <div className="empty-state-icon">
                <Bot size={28} />
              </div>
              <h3>No analysis yet</h3>
              <p>Enter a product, price, and stage to get a comprehensive AI-powered insight.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
