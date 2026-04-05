import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllBatches, getBatch, getQRCode, getRealtimeForBatch, confirmSale } from "../utils/api";
import { useRefreshSeconds } from "../utils/refresh";
import { useToast } from "../components/Toast";
import { LoadingSpinner, LoadingCard } from "../components/Loading";
import { EmptyBatches, EmptySearch } from "../components/EmptyState";
import { FormField } from "../components/FormField";
import { AlertTriangle, CheckCircle } from "lucide-react";

export default function ConsumerPage() {
  const [batches, setBatches] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [live, setLive] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmLocation, setConfirmLocation] = useState("Consumer Purchase Point");
  const [confirmNotes, setConfirmNotes] = useState("Consumer confirmed purchase");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [journeySold, setJourneySold] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const refreshSeconds = useRefreshSeconds();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();

  useEffect(() => {
    getAllBatches()
      .then(r => setBatches(r.data.batches || []))
      .catch(err => {
        showError("Failed to load batches");
        console.error(err);
      })
      .finally(() => setFetching(false));
  }, []);

  const handleGenerateQR = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const res = await getQRCode(selectedId);
      setQrData(res.data);
      success("QR Code generated successfully");
    } catch (err) {
      showError("Failed to generate QR code");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSale = async () => {
    if (!selectedId || selectedBatchSold) return;
    setConfirming(true);
    setConfirmMessage("");
    setConfirmError("");
    try {
      const res = await confirmSale(selectedId, {
        location: confirmLocation,
        notes: confirmNotes,
      });
      setConfirmMessage(res.data?.message || "Consumer purchase confirmed");
      const refreshed = await getAllBatches();
      setBatches(refreshed.data?.batches || []);
      setJourneySold(true);
      success("Purchase confirmed successfully!");
    } catch (err) {
      const errorMessage = err?.response?.data?.error || "Failed to confirm sale";
      setConfirmError(errorMessage);
      showError(errorMessage);
    } finally {
      setConfirming(false);
    }
  };

  useEffect(() => {
    if (!selectedId) {
      setLive(null);
      setJourneySold(false);
      return;
    }
    const loadLive = () => {
      getRealtimeForBatch(selectedId)
        .then((r) => setLive(r.data?.data || null))
        .catch(() => setLive(null));
    };
    loadLive();
    const i = refreshSeconds > 0 ? setInterval(loadLive, refreshSeconds * 1000) : null;
    return () => {
      if (i) clearInterval(i);
    };
  }, [selectedId, refreshSeconds]);

  useEffect(() => {
    if (!selectedId) {
      setJourneySold(false);
      return;
    }
    getBatch(selectedId)
      .then((r) => {
        const steps = r.data?.steps || [];
        const sold = steps.some((s) => Number(s.stageIndex) === 4 || String(s.stage).toLowerCase() === "sold");
        setJourneySold(sold);
      })
      .catch(() => setJourneySold(false));
  }, [selectedId]);

  const selectedBatch = batches.find(b => b.id === parseInt(selectedId));
  const selectedBatchSold = journeySold;

  const filteredBatches = batches.filter(batch =>
    searchTerm === "" ||
    batch.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.originLocation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">👤 Consumer Dashboard</h1>
        <p className="page-subtitle">Scan QR codes to trace your food from farm to table and verify authenticity</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">📱 Product Verification</div>

          {/* Search */}
          <FormField
            label="Search Products"
            name="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by product, farmer, or location..."
          />

          {/* Batch Selection */}
          <FormField
            label="Select Product Batch"
            name="batch"
            type="select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setQrData(null);
            }}
            options={filteredBatches.map(b => ({
              value: b.id,
              label: `#${b.id} — ${b.productName} by ${b.farmerName}`
            }))}
            placeholder="Choose a product to verify"
            disabled={fetching}
          />

          {fetching && <LoadingCard />}

          {!fetching && filteredBatches.length === 0 && searchTerm && (
            <EmptySearch searchTerm={searchTerm} />
          )}

          {!fetching && batches.length === 0 && !searchTerm && (
            <EmptyBatches />
          )}

          {selectedBatch && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <h4 className="font-semibold text-gray-900 mb-3">Product Details</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Product:</span>
                  <div className="font-medium">{selectedBatch.productName}</div>
                </div>
                <div>
                  <span className="text-gray-600">Farmer:</span>
                  <div className="font-medium">{selectedBatch.farmerName}</div>
                </div>
                <div>
                  <span className="text-gray-600">Origin:</span>
                  <div className="font-medium">{selectedBatch.originLocation}</div>
                </div>
                <div>
                  <span className="text-gray-600">Quantity:</span>
                  <div className="font-medium">{selectedBatch.quantity}kg</div>
                </div>
                <div>
                  <span className="text-gray-600">Farm Price:</span>
                  <div className="font-medium text-green-600">₹{selectedBatch.farmerPrice}/kg</div>
                </div>
                <div>
                  <span className="text-gray-600">Retail Price:</span>
                  <div className="font-medium text-blue-600">₹{selectedBatch.currentPrice}/kg</div>
                </div>
              </div>

              {selectedBatch.isFlagged && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center text-red-800 text-sm">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    {selectedBatch.flagReason}
                  </div>
                </div>
              )}

              {selectedBatchSold && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center text-green-800 text-sm">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    This product has been sold to a consumer
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            className="btn btn-primary btn-full mt-4"
            onClick={handleGenerateQR}
            disabled={!selectedId || loading}
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                Generating QR Code...
              </>
            ) : (
              "📱 Generate QR Code"
            )}
          </button>
        </div>

        <div className="space-y-4">
          {/* Consumer Purchase Confirmation */}
          {selectedBatch && !selectedBatchSold && (
            <div className="card">
              <div className="card-title">✅ Consumer Purchase Confirmation</div>

              <FormField
                label="Purchase Location"
                name="confirmLocation"
                value={confirmLocation}
                onChange={(e) => setConfirmLocation(e.target.value)}
                placeholder="e.g. Local Market, Mumbai"
              />

              <FormField
                label="Notes (Optional)"
                name="confirmNotes"
                value={confirmNotes}
                onChange={(e) => setConfirmNotes(e.target.value)}
                placeholder="Any additional notes about the purchase"
              />

              <button
                className="btn btn-primary btn-full"
                onClick={handleConfirmSale}
                disabled={confirming}
              >
                {confirming ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Confirming Purchase...
                  </>
                ) : (
                  "✅ Confirm Purchase On-Chain"
                )}
              </button>

              {confirmMessage && (
                <div className="alert alert-success mt-3">
                  <CheckCircle className="w-4 h-4" />
                  <div>
                    <div className="alert-title">Purchase Confirmed</div>
                    <div className="alert-description">{confirmMessage}</div>
                  </div>
                </div>
              )}

              {confirmError && (
                <div className="alert alert-error mt-3">
                  <AlertTriangle className="w-4 h-4" />
                  <div>
                    <div className="alert-title">Confirmation Failed</div>
                    <div className="alert-description">{confirmError}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* QR Code Display */}
          {qrData && (
            <div className="card">
              <div className="card-title">📱 Product QR Code</div>
              <div className="text-center">
                <div className="qr-container mx-auto mb-4">
                  <img src={qrData.qrCode} alt="QR Code" className="max-w-48 mx-auto" />
                </div>
                <p className="text-sm text-gray-600 mb-2">Scan this QR code to trace the product journey</p>
                <div className="text-xs text-gray-500 font-mono break-all bg-gray-50 p-2 rounded">
                  {qrData.url}
                </div>
              </div>
            </div>
          )}

          {/* Live Transparency Feed */}
          {live && (
            <div className="card">
              <div className="card-title">🌐 Live Transparency Feed</div>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Benchmark Price</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.benchmark?.price ? `$${Number(live.benchmark.price).toFixed(2)}` : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Current Weather</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.weather?.current ? `${live.weather.current.temperatureC}°C, ${live.weather.current.weatherText}` : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Logistics Risk</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {live?.logistics?.risk || "Unknown"} risk
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* How to Verify */}
          <div className="card">
            <div className="card-title">🔍 How to Verify Your Food</div>
            <div className="space-y-4">
              {[
                { step: "1", title: "Scan QR Code", desc: "Use your phone camera on the QR label attached to the produce packaging." },
                { step: "2", title: "View Full Journey", desc: "See the complete supply chain: farmer → distributor → retailer with timestamps." },
                { step: "3", title: "Check Trust Score", desc: "A high trust score means no fraud detected. Flagged items show detailed alerts." },
                { step: "4", title: "See Price Transparency", desc: "Compare what the farmer got vs. what you're paying at retail." },
              ].map(s => (
                <div key={s.step} className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 bg-primary-500 text-white rounded-full flex items-center justify-center font-mono text-xs font-bold">
                    {s.step}
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-1">{s.title}</div>
                    <div className="text-gray-600 text-sm">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* All Available Products */}
          <div className="card">
            <div className="card-title">🌾 All Available Products</div>
            {batches.length === 0 ? (
              <EmptyBatches />
            ) : (
              <div className="space-y-2">
                {batches.slice(0, 5).map(b => (
                  <div
                    key={b.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      b.isFlagged ? 'border-red-200 bg-red-50' : 'border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => navigate(`/scan/${b.id}`)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{b.productName}</span>
                          {b.isFlagged && <AlertTriangle className="w-4 h-4 text-red-500" />}
                        </div>
                        <div className="text-xs text-gray-600">{b.farmerName} · {b.originLocation}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm font-semibold text-blue-600">₹{b.currentPrice}/kg</div>
                        <div className="text-xs text-gray-500 mt-1">#{b.id}</div>
                      </div>
                    </div>
                  </div>
                ))}
                {batches.length > 5 && (
                  <div className="text-center text-sm text-gray-500 mt-3">
                    And {batches.length - 5} more products...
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
