import React, { useEffect, useState } from "react";
import { Boxes, GitBranch, IndianRupee, Weight } from "lucide-react";

import BatchCard from "../components/BatchCard";
import LoadingState from "../components/LoadingState";
import { getBatches } from "../utils/api";
import { generateMockData } from "../utils/mockData";
import { enrichProduct } from "../utils/supplyChain";

export default function DashboardPage() {
  const [products, setProducts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(12);
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      let raw = [];
      try {
        const response = await getBatches();
        if (response?.data?.batches && response.data.batches.length > 0) {
          raw = response.data.batches;
        } else {
          raw = generateMockData(150);
        }
      } catch (err) {
        raw = generateMockData(150);
      }
      setProducts(raw.map(enrichProduct));
      setLoading(false);
    };

    loadData();
  }, []);

  const handleMoveNext = (productId) => {
    setMovingId(productId);

    setTimeout(() => {
      setProducts((current) =>
        current.map((p) => {
          if ((p.id || p._id) !== productId) return p;
          const nextIndex = Math.min(p.currentStageIndex + 1, 4);
          return enrichProduct({ ...p, currentStageIndex: nextIndex });
        })
      );
      setMovingId("");
    }, 1500);
  };

  const totalProducts = products.length;
  const totalQuantity = products.reduce((s, p) => s + Number(p.quantity || 0), 0);
  const avgFarmerPrice = totalProducts
    ? Math.round(products.reduce((s, p) => s + (p.basePrice || 0), 0) / totalProducts)
    : 0;
  const avgConsumerPrice = totalProducts
    ? Math.round(products.reduce((s, p) => s + (p.finalPrice || 0), 0) / totalProducts)
    : 0;
  const avgGrowth = avgFarmerPrice > 0 
    ? Math.round(((avgConsumerPrice - avgFarmerPrice) / avgFarmerPrice) * 100)
    : 0;

  return (
    <section className="page-section">
      <div className="hero-banner">
        <div>
          <div className="eyebrow">Dashboard</div>
          <h2>Track price transparency from farmer to consumer</h2>
          <p>See how prices evolve across the supply chain and how much value farmers retain.</p>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading dashboard..." />
      ) : (
        <>
          <div className="stats-row">
            <div className="glass-card stat-tile">
              <div className="stat-tile-icon">
                <Boxes size={18} />
              </div>
              <span>Total Products</span>
              <strong>{totalProducts}</strong>
            </div>
            <div className="glass-card stat-tile">
              <div className="stat-tile-icon">
                <Weight size={18} />
              </div>
              <span>Total Quantity</span>
              <strong>{totalQuantity.toLocaleString()} kg</strong>
            </div>
            <div className="glass-card stat-tile">
              <div className="stat-tile-icon">
                <IndianRupee size={18} />
              </div>
              <span>Avg Farmer Price</span>
              <strong>₹{avgFarmerPrice}</strong>
            </div>
            <div className="glass-card stat-tile">
              <div className="stat-tile-icon">
                <GitBranch size={18} />
              </div>
              <span>Avg Consumer Price</span>
              <strong>₹{avgConsumerPrice}</strong>
            </div>
            <div className="glass-card stat-tile">
              <div className="stat-tile-icon">
                <GitBranch size={18} />
              </div>
              <span>Avg Growth %</span>
              <strong>{avgGrowth}%</strong>
            </div>
          </div>

          <div className="glass-card">
            <div className="section-heading">
              <h3>Product Lots</h3>
              <p>Each card shows the product journey. Move products through stages manually.</p>
            </div>
            <div className="lot-grid">
              {products.slice(0, visibleCount).map((item) => {
                const id = item.id || item._id;
                return (
                  <BatchCard
                    key={id}
                    batch={item}
                    isMoving={movingId === id}
                    onMoveNext={() => handleMoveNext(id)}
                  />
                );
              })}
            </div>
            {visibleCount < totalProducts && (
              <div style={{ display: "flex", justifyContent: "center", marginTop: "2rem" }}>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                >
                  Load More
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
