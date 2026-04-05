import React, { useEffect, useState } from "react";
import { createBatch, getRealtimeOverview } from "../utils/api";
import { useRefreshSeconds } from "../utils/refresh";
import { useToast } from "../components/Toast";
import { LoadingSpinner, LoadingCard } from "../components/Loading";
import { FormField } from "../components/FormField";
import { EmptyBatches } from "../components/EmptyState";

export default function FarmerPage() {
  const [form, setForm] = useState({
    productName: "", farmerName: "", location: "",
    quantity: "", farmerPrice: "", harvestDate: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState(null);
  const [result, setResult] = useState(null);
  const [batches, setBatches] = useState([]);
  const [fetchingBatches, setFetchingBatches] = useState(true);
  const refreshSeconds = useRefreshSeconds();
  const { success, error: showError } = useToast();

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (!form.productName.trim()) {
      newErrors.productName = "Product name is required";
    }

    if (!form.farmerName.trim()) {
      newErrors.farmerName = "Farmer name is required";
    }

    if (!form.location.trim()) {
      newErrors.location = "Location is required";
    }

    if (!form.quantity || form.quantity <= 0) {
      newErrors.quantity = "Quantity must be greater than 0";
    }

    if (!form.farmerPrice || form.farmerPrice <= 0) {
      newErrors.farmerPrice = "Price must be greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (!form.productName || !form.location) {
      setLive(null);
      return;
    }
    const loadLive = () => {
      getRealtimeOverview({
        productName: form.productName,
        originLocation: form.location,
        currentLocation: form.location,
      })
        .then((r) => setLive(r.data?.data || null))
        .catch(() => setLive(null));
    };
    const t = setTimeout(() => {
      loadLive();
    }, 450);
    const i = refreshSeconds > 0 ? setInterval(loadLive, refreshSeconds * 1000) : null;
    return () => {
      clearTimeout(t);
      if (i) clearInterval(i);
    };
  }, [form.productName, form.location, refreshSeconds]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError("Please fix the errors in the form");
      return;
    }

    setLoading(true);
    try {
      const res = await createBatch({ ...form, actorAddress: "0xFarmerDemo" });
      setResult(res.data);
      setForm({
        productName: "",
        farmerName: "",
        location: "",
        quantity: "",
        farmerPrice: "",
        harvestDate: ""
      });
      setErrors({});
      success(`Batch #${res.data.batchId} registered successfully on blockchain!`);

      // Refresh batches list
      setFetchingBatches(true);
      // Note: You'd need to implement getAllBatches in the API utils
      setFetchingBatches(false);
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Failed to create batch";
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🌾 Farmer Dashboard</h1>
        <p className="page-subtitle">Register your produce batch on the blockchain with real-time market insights</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">+ Register New Produce Batch</div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid-2 gap-4">
              <FormField
                label="Product Name"
                name="productName"
                value={form.productName}
                onChange={handleChange}
                placeholder="e.g. Alphonso Mango"
                required
                error={errors.productName}
              />
              <FormField
                label="Farmer Name"
                name="farmerName"
                value={form.farmerName}
                onChange={handleChange}
                placeholder="e.g. Ramesh Kumar"
                required
                error={errors.farmerName}
              />
            </div>

            <FormField
              label="Origin Location"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Ratnagiri, Maharashtra"
              required
              error={errors.location}
            />

            <div className="grid-2 gap-4">
              <FormField
                label="Quantity (kg)"
                name="quantity"
                type="number"
                value={form.quantity}
                onChange={handleChange}
                placeholder="500"
                required
                min="1"
                error={errors.quantity}
              />
              <FormField
                label="Farmer Price (₹/kg)"
                name="farmerPrice"
                type="number"
                value={form.farmerPrice}
                onChange={handleChange}
                placeholder="40"
                required
                min="1"
                step="0.01"
                error={errors.farmerPrice}
              />
            </div>

            <FormField
              label="Harvest Date"
              name="harvestDate"
              type="date"
              value={form.harvestDate}
              onChange={handleChange}
            />

            <button
              className="btn btn-primary btn-full"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  Recording on Blockchain...
                </>
              ) : (
                "⛓ Register Batch on Blockchain"
              )}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {live && (
            <div className="card">
              <div className="card-title">🌐 Live Market Signal</div>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Benchmark</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.benchmark?.price ? `$${Number(live.benchmark.price).toFixed(2)}` : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Approx INR</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.benchmark?.approximateInr ? `₹${Number(live.benchmark.approximateInr).toFixed(0)}` : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Farm Weather</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.weather?.origin ? `${live.weather.origin.temperatureC}°C, ${live.weather.origin.weatherText}` : "N/A"}
                  </span>
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-500 text-center">
                Source: {live?.benchmark?.source || "Yahoo Finance"} + {live?.weather?.origin?.source || "Open-Meteo"}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-title">ℹ️ How It Works</div>
            <div className="text-sm text-gray-600 leading-relaxed space-y-3">
              <p>As a <strong>Farmer</strong>, you register your produce batch on the Polygon blockchain. This creates an immutable record that cannot be altered.</p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <strong className="text-xs font-mono text-yellow-800">FRAUD DETECTION:</strong>
                <p className="text-yellow-800 text-sm mt-1">The system automatically checks for duplicate entries with the same product, farmer, and quantity combination.</p>
              </div>
              <p>After registration, a QR code is generated that tracks the full journey from farm to consumer.</p>
            </div>
          </div>

          <div className="card">
            <div className="card-title">🌱 Sample Data — Quick Fill</div>
            <div className="grid gap-2">
              {[
                { productName: "Alphonso Mango", farmerName: "Ramesh Kumar", location: "Ratnagiri, Maharashtra", quantity: "500", farmerPrice: "45" },
                { productName: "Basmati Rice", farmerName: "Suresh Patel", location: "Dehradun, Uttarakhand", quantity: "1000", farmerPrice: "60" },
                { productName: "Organic Tomatoes", farmerName: "Lakshmi Devi", location: "Nashik, Maharashtra", quantity: "300", farmerPrice: "15" },
              ].map((sample, i) => (
                <button
                  key={i}
                  className="btn btn-outline text-left text-sm py-2 px-3 h-auto"
                  onClick={() => {
                    setForm(f => ({
                      ...f,
                      ...sample,
                      harvestDate: new Date().toISOString().split("T")[0]
                    }));
                    setErrors({});
                  }}
                >
                  📦 {sample.productName} — {sample.farmerName}
                </button>
              ))}
            </div>
          </div>

          {/* Recent Batches */}
          <div className="card">
            <div className="card-title">📋 Recent Batches</div>
            {fetchingBatches ? (
              <LoadingCard />
            ) : batches.length > 0 ? (
              <div className="space-y-2">
                {batches.slice(0, 3).map((batch) => (
                  <div key={batch.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-sm">{batch.productName}</div>
                      <div className="text-xs text-gray-500">{batch.farmerName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-sm">#{batch.id}</div>
                      <div className="text-xs text-gray-500">{batch.quantity}kg</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyBatches />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
