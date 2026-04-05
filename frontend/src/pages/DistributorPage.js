import React, { useState, useEffect } from "react";
import { getAllBatches, updateShipment, getRealtimeOverview } from "../utils/api";
import { useRefreshSeconds } from "../utils/refresh";
import { useToast } from "../components/Toast";
import { LoadingSpinner, LoadingCard } from "../components/Loading";
import { EmptyState } from "../components/EmptyState";
import { FormField } from "../components/FormField";
import { AlertTriangle, CheckCircle, Truck, MapPin, Package } from "lucide-react";

export default function DistributorPage() {
  const [batches, setBatches] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState({ location: "", notes: "", carrier: "", trackingNumber: "" });
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const refreshSeconds = useRefreshSeconds();
  const { success, error: showError } = useToast();

  useEffect(() => {
    getAllBatches().then(r => setBatches(r.data.batches || [])).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId) {
      const errorMessage = "Select a batch first";
      setError(errorMessage);
      showError(errorMessage);
      return;
    }
    setLoading(true); setResult(null); setError("");
    try {
      const res = await updateShipment(selectedId, { ...form, actorAddress: "0xDistributorDemo" });
      setResult(res.data);
      setForm({ location: "", notes: "", carrier: "", trackingNumber: "" });
      success("Shipment updated successfully!");
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to update shipment";
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedBatch = batches.find(b => b.id === parseInt(selectedId));

  useEffect(() => {
    if (!selectedBatch) {
      setLive(null);
      return;
    }
    const loadLive = () => {
      getRealtimeOverview({
        productName: selectedBatch.productName,
        originLocation: selectedBatch.originLocation,
        currentLocation: form.location || selectedBatch.originLocation,
      })
        .then((r) => setLive(r.data?.data || null))
        .catch(() => setLive(null));
    };
    const t = setTimeout(() => {
      loadLive();
    }, 350);
    const i = refreshSeconds > 0 ? setInterval(loadLive, refreshSeconds * 1000) : null;
    return () => {
      clearTimeout(t);
      if (i) clearInterval(i);
    };
  }, [selectedBatch, form.location, refreshSeconds]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900">🚚 Distributor Dashboard</h1>
          <p className="text-gray-600 mt-1">Update shipment status and location tracking</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <div className="space-y-6">
            {/* Batch Selection */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Select Batch</h2>
              </div>
              {batches.length === 0 ? (
                <EmptyState
                  icon={<Package className="w-12 h-12 text-gray-400" />}
                  title="No Batches Available"
                  description="No batches are currently available for distribution."
                />
              ) : (
                <div className="space-y-2">
                  {batches.map(b => (
                    <div
                      key={b.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedId === b.id.toString() ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedId(b.id.toString())}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-medium text-sm mb-1">{b.productName}</div>
                          <div className="text-xs text-gray-600">{b.farmerName} · {b.originLocation}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-mono font-semibold text-blue-600">#{b.id}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Update Shipment Form */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Update Shipment</h2>
              </div>

              {result && (
                <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <div className="ml-3">
                      <div className="text-sm font-medium text-green-800">Success</div>
                      <div className="text-sm text-green-700 mt-1">{result.message}</div>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <div className="ml-3">
                      <div className="text-sm font-medium text-red-800">Error</div>
                      <div className="text-sm text-red-700 mt-1">{error}</div>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {selectedBatch && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="text-sm font-medium text-blue-800 mb-2">Selected Batch</div>
                    <div className="text-sm text-blue-700">
                      {selectedBatch.productName} • {selectedBatch.quantity}kg • Origin: {selectedBatch.originLocation}
                    </div>
                    <div className="text-sm text-blue-600 mt-1">
                      Farmer Price: ₹{selectedBatch.farmerPrice}/kg
                    </div>
                  </div>
                )}

                <FormField
                  label="Current Location *"
                  name="location"
                  value={form.location}
                  onChange={(e) => setForm({...form, location: e.target.value})}
                  placeholder="e.g. Mumbai Distribution Center"
                  required
                />

                <FormField
                  label="Carrier Company"
                  name="carrier"
                  value={form.carrier}
                  onChange={(e) => setForm({...form, carrier: e.target.value})}
                  placeholder="e.g. FedEx, Blue Dart"
                />

                <FormField
                  label="Tracking Number"
                  name="trackingNumber"
                  value={form.trackingNumber}
                  onChange={(e) => setForm({...form, trackingNumber: e.target.value})}
                  placeholder="e.g. TRK123456789"
                />

                <FormField
                  label="Notes"
                  name="notes"
                  value={form.notes}
                  onChange={(e) => setForm({...form, notes: e.target.value})}
                  placeholder="Additional shipment details"
                />

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Updating Shipment...
                    </>
                  ) : (
                    "🚚 Update Shipment On-Chain"
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column - Live Data */}
          <div className="space-y-6">
            {live && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <h3 className="text-lg font-semibold text-gray-900">🌐 Live Transit Signal</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600">Commodity Benchmark</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {live?.benchmark?.price ? `$${Number(live.benchmark.price).toFixed(2)}` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600">Current Route Weather</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {live?.weather?.current ? `${live.weather.current.temperatureC}°C, ${live.weather.current.weatherText}` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600">Transit Risk</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {live?.logistics?.risk || "Unknown"} ({live?.logistics?.etaImpactMinutes || 0} min)
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-600">Tracking Status</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {live?.logistics?.trackingConfigured
                        ? (live?.logistics?.tracking?.status || "Awaiting provider update")
                        : "Not configured"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">📋 Distributor Guide</h3>
              </div>
              <div className="space-y-4">
                {[
                  { step: "1", title: "Select Batch", desc: "Choose a product batch from the available list." },
                  { step: "2", title: "Update Location", desc: "Enter your current warehouse or distribution center location." },
                  { step: "3", title: "Add Tracking", desc: "Include carrier and tracking number for live logistics updates." },
                  { step: "4", title: "Record on Blockchain", desc: "Submit the update to create an immutable record." },
                ].map(s => (
                  <div key={s.step} className="flex gap-3">
                    <div className="flex-shrink-0 w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center font-mono text-xs font-bold">
                      {s.step}
                    </div>
                    <div>
                      <div className="font-semibold text-sm mb-1">{s.title}</div>
                      <div className="text-gray-600 text-sm">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <div className="ml-3">
                    <div className="text-sm font-medium text-yellow-800">Fraud Prevention</div>
                    <div className="text-sm text-yellow-700 mt-1">
                      Skipping the distributor step and going directly to retail will trigger a fraud alert. The system enforces role order.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
