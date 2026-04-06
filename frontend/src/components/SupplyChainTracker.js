import React from "react";

const steps = ["Farmer", "Processing", "Distributor", "Retail", "Consumer"];

function getStageIndex(status) {
  const idx = steps.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export default function SupplyChainTracker({ status }) {
  const currentIndex = getStageIndex(status);
  const progress = (currentIndex / (steps.length - 1)) * 100;

  return (
    <div className="tracker-card">
      <div className="tracker-header">
        <span>Supply Stage</span>
        <strong>{steps[currentIndex]}</strong>
      </div>
      <div className="tracker-progress">
        <div className="tracker-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div
        className="tracker-steps"
        style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}
      >
        {steps.map((step, index) => {
          const active = index === currentIndex;
          const complete = index <= currentIndex;
          return (
            <div
              className={`tracker-step${complete ? " complete" : ""}${active ? " active" : ""}`}
              key={step}
            >
              <div className="tracker-step-dot" />
              <span>{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
