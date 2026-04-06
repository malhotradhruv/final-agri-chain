import React, { useEffect, useState } from "react";

import BatchCard from "../components/BatchCard";
import { EmptyBatches } from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import { getBatches } from "../utils/api";
import { generateMockData } from "../utils/mockData";
import { enrichProduct } from "../utils/supplyChain";

export default function BatchesPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState("");

  useEffect(() => {
    const loadLots = async () => {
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

    loadLots();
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

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <div className="eyebrow">Product Lots</div>
          <h2>Manage every product lot through the supply chain</h2>
          <p>Click "Move to Next Stage" to advance a product. Prices increase at each step.</p>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading product lots..." />
      ) : products.length === 0 ? (
        <div className="glass-card">
          <EmptyBatches />
        </div>
      ) : (
        <div className="lot-grid">
          {products.map((lot) => {
            const id = lot.id || lot._id;
            return (
              <BatchCard
                key={id}
                batch={lot}
                isMoving={movingId === id}
                onMoveNext={() => handleMoveNext(id)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
