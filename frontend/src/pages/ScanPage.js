import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBatch, getQRCode, getRealtimeForBatch, analyzeProductWithAI } from "../utils/api";
import { useRefreshSeconds } from "../utils/refresh";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, BarChart, Bar, Cell } from "recharts";
import { useToast } from "../components/Toast";
import { LoadingSpinner, LoadingCard } from "../components/Loading";
import { EmptyState } from "../components/EmptyState";
import { AlertTriangle, CheckCircle, TrendingUp, MapPin, DollarSign, Clock, ArrowLeft } from "lucide-react";

const STAGE_ICONS = ["🌾", "🚚", "🏭", "🏪", "✅"];
const STAGE_COLORS = ["var(--leaf)", "var(--wheat)", "var(--sprout)", "var(--chain-blue)", "var(--alert-green)"];

export default function ScanPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [qr, setQr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("journey");
  const [live, setLive] = useState(null);
  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const refreshSeconds = useRefreshSeconds();
  const { success, error: showError } = useToast();

  useEffect(() => {
    Promise.all([
      getBatch(id),
      getQRCode(id).catch(() => null)
    ])
      .then(([batchRes, qrRes]) => {
        setData(batchRes.data);
        if (qrRes) setQr(qrRes.data);
      })
      .catch((err) => {
        const errorMessage = "Product not found or failed to load";
        setError(errorMessage);
        showError(errorMessage);
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, [id, showError]);

  useEffect(() => {
    let active = true;
    const loadLive = () => {
      getRealtimeForBatch(id)
        .then((r) => {
          if (active) setLive(r.data?.data || null);
        })
        .catch(() => {
          if (active) setLive(null);
        });
    };
    loadLive();
    const ticker = refreshSeconds > 0 ? setInterval(loadLive, refreshSeconds * 1000) : null;
    return () => {
      active = false;
      if (ticker) clearInterval(ticker);
    };
  }, [id, refreshSeconds]);

  const generateAIInsights = async () => {
    if (!data) return;

    setAiLoading(true);
    try {
      const response = await analyzeProductWithAI({
        productHistory: data.steps,
        productName: data.batch.productName,
        currentPrice: data.batch.currentPrice,
        origin: data.batch.location
      });
      setAiInsights(response.data.insights);
      success("AI insights generated successfully!");
    } catch (err) {
      const errorMessage = "Failed to generate AI insights. Please try again.";
      setAiInsights(errorMessage);
      showError(errorMessage);
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <LoadingCard message="Loading product journey from blockchain..." />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <EmptyState
        icon={<AlertTriangle className="w-16 h-16 text-red-500" />}
        title="Product Not Found"
        description={error}
        action={
          <Link to="/" className="btn btn-primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        }
      />
    </div>
  );

  const { batch, steps, priceHistory, fraudFlags, trustScore, trustLabel, margin } = data;

  const trustClass = trustScore >= 80 ? "trust-high" : trustScore >= 50 ? "trust-medium" : "trust-low";
  const priceChartData = priceHistory.map((ph, i) => ({
    name: i === 0 ? "Farm" : `Update ${i}`,
    price: ph.price,
    timestamp: new Date(ph.timestamp * 1000).toLocaleDateString(),
    date: new Date(ph.timestamp * 1000)
  }));

  // Prepare location movement data for chart
  const locationChartData = steps.map((step, i) => ({
    step: i + 1,
    location: step.location,
    stage: step.stage,
    timestamp: step.timestamp * 1000,
    date: new Date(step.timestamp * 1000).toLocaleDateString(),
    duration: i > 0 ? (step.timestamp - steps[i-1].timestamp) / 86400 : 0 // days since last step
  }));

  const farmerGets = batch.farmerPrice;
  const retailerGets = batch.currentPrice;
  const spreadPct = farmerGets > 0 ? (((retailerGets - farmerGets) / retailerGets) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start">
            <div>
              <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {batch.productName}
              </h1>
              <div className="flex gap-3 items-center flex-wrap">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                  trustScore >= 80 ? 'bg-green-100 text-green-800' :
                  trustScore >= 50 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  <CheckCircle className="w-4 h-4" />
                  Trust Score: {trustScore}/100
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  <DollarSign className="w-4 h-4" />
                  ₹{batch.currentPrice}/kg
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  <MapPin className="w-4 h-4" />
                  {batch.originLocation}
                </span>
              </div>
            </div>
            {qr && (
              <div className="text-right">
                <div className="text-sm text-gray-500 mb-2">Product QR Code</div>
                <img src={qr.qrCode} alt="QR Code" className="w-24 h-24 border border-gray-200 rounded-lg" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: "journey", label: "Journey", icon: "🗺️" },
                { id: "charts", label: "Analytics", icon: "📊" },
                { id: "ai", label: "AI Insights", icon: "🤖" },
                { id: "details", label: "Details", icon: "📋" }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Journey Tab */}
            {activeTab === "journey" && (
              <div className="space-y-6">
                {/* Supply Chain Steps */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">🚚 Supply Chain Journey</h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {steps.map((step, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                          <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-lg">
                            {STAGE_ICONS[step.stageIndex] || "📦"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-900">{step.stage}</span>
                              <span className="text-sm text-gray-500">#{step.batchId}</span>
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              <MapPin className="w-4 h-4 inline mr-1" />
                              {step.location}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              <Clock className="w-4 h-4 inline mr-1" />
                              {new Date(step.timestamp * 1000).toLocaleString()}
                            </div>
                            {step.notes && (
                              <div className="text-sm text-gray-600 italic">
                                "{step.notes}"
                              </div>
                            )}
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <div className="text-sm font-medium text-gray-900">₹{step.price}/kg</div>
                            <div className="text-xs text-gray-500">Price</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price Transparency */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">💰 Price Transparency</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="text-sm text-green-600 font-medium mb-1">Farmer Price</div>
                      <div className="text-2xl font-bold text-green-700">₹{farmerGets}/kg</div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="text-sm text-blue-600 font-medium mb-1">Retail Price</div>
                      <div className="text-2xl font-bold text-blue-700">₹{retailerGets}/kg</div>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="text-sm text-gray-600 font-medium mb-1">Price Spread</div>
                      <div className="text-2xl font-bold text-gray-700">{spreadPct}%</div>
                    </div>
                  </div>
                  <div className="mt-4 text-sm text-gray-600">
                    <span style={{ color: "var(--leaf)" }}>● Farmer: ₹{farmerGets}/kg</span>
                    <span className="mx-2">→</span>
                    <span style={{ color: "var(--secondary-500)" }}>● Chain: ₹{retailerGets - farmerGets}/kg</span>
                  </div>
                </div>
              </div>
            )}

            {/* Charts Tab */}
            {activeTab === "charts" && (
              <div className="space-y-6">
                {/* Price History Chart */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Price History</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={priceChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => [`₹${value}`, 'Price']}
                          labelFormatter={(label) => `Stage: ${label}`}
                        />
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Location Timeline */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">🗺️ Location Timeline</h3>
                  <div className="space-y-3">
                    {locationChartData.map((item, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{item.location}</div>
                          <div className="text-sm text-gray-600">{item.stage}</div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.date}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI Insights Tab */}
            {activeTab === "ai" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🤖 AI Supply Chain Analysis</h3>
                {!aiInsights ? (
                  <EmptyState
                    icon={<div className="text-4xl">🧠</div>}
                    title="AI-Powered Insights"
                    description="Get AI-powered insights about this product's journey, including price analysis, delays, and recommendations."
                    action={
                      <button
                        className="btn btn-primary"
                        onClick={generateAIInsights}
                        disabled={aiLoading}
                      >
                        {aiLoading ? (
                          <>
                            <LoadingSpinner size="sm" />
                            Analyzing...
                          </>
                        ) : (
                          "🚀 Generate AI Insights"
                        )}
                      </button>
                    }
                  />
                ) : (
                  <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6 mb-4">
                      <div className="flex items-center mb-4">
                        <span className="text-2xl mr-2">✨</span>
                        <h4 className="text-lg font-semibold text-green-800">AI Analysis Complete</h4>
                      </div>
                      <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {aiInsights}
                      </div>
                    </div>
                    <div className="text-center">
                      <button
                        className="btn btn-secondary"
                        onClick={() => setAiInsights(null)}
                      >
                        🔄 Generate New Analysis
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Details Tab */}
            {activeTab === "details" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Batch Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ["Batch ID", `#${batch.id}`],
                    ["Product", batch.productName],
                    ["Farmer", batch.farmerName],
                    ["Origin", batch.originLocation],
                    ["Quantity", `${batch.quantity} kg`],
                    ["Harvest Date", batch.harvestDate ? new Date(batch.harvestDate * 1000).toLocaleDateString() : "N/A"],
                    ["Registered At", new Date(batch.createdAt * 1000).toLocaleString()],
                    ["Trust Score", `${batch.trustScore}/100`],
                  ].map(([label, value]) => (
                    <div key={label} className="bg-gray-50 rounded-lg p-4">
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-mono mb-1">{label}</div>
                      <div className="font-semibold text-gray-900">{value}</div>
                    </div>
                  ))}
                </div>

                {batch.isFlagged && (
                  <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                      <div className="ml-3">
                        <div className="text-sm font-medium text-red-800">
                          Fraud Flag Details
                        </div>
                        <div className="text-sm text-red-700 mt-1">
                          {batch.flagReason}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
