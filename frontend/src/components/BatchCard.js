import React from "react";
import { getPriceTrend } from "../utils/supplyChain";

const productIcons = {
  tomato: "🍅",
  onion: "🧅",
  potato: "🥔",
  rice: "🍚",     // Fixed mapping
  wheat: "🌾",
  banana: "🍌",
  apple: "🍎",
  mango: "🥭",
  carrot: "🥕",
  cabbage: "🥬",
  corn: "🌽",
  fallback: "📦" // Added fallback explicitly just in case
};

function getEmoji(name = "") {
  return productIcons[name.toLowerCase()] || productIcons.fallback;
}

export default function BatchCard({ batch, onMoveNext, isMoving }) {
  const {
    name,
    quantity,
    basePrice,
    currentPrice,
    stage,
    isComplete,
    currentStageIndex,
    farmerShare,
    farmerShareLabel,
    farmerShareLevel,
  } = batch;

  const trend = getPriceTrend(basePrice);
  const nextPrice = trend[currentStageIndex + 1]?.price;

  // The label comes out like "Moderate ⚠️", we just want the text word if possible, but let's just use it
  const shareWord = farmerShareLabel.split(' ')[0];

  return (
    <article className="lot-card redesign">
      <h3 className="card-title">
        [ {getEmoji(name)} {name} ]
      </h3>

      <div className="card-block">
        <p><strong>Quantity:</strong> {quantity} kg</p>
        <p><strong>Farmer Price:</strong> ₹{basePrice}</p>
        <p><strong>Current Price:</strong> ₹{currentPrice}</p>
      </div>

      <div className="card-block">
        <strong>Price Journey:</strong>
        <div className="journey-line">
          {trend.map((step, i) => (
            <React.Fragment key={step.stage}>
               <span className={i <= currentStageIndex ? 'active-text' : 'muted-text'}>
                 {step.stage} ₹{step.price}
               </span>
               {i < trend.length - 1 && <span className="muted-text"> → </span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="card-block">
        <strong>Farmer Share:</strong>
        <p className={`share-val share-${farmerShareLevel}`}>{shareWord} ({farmerShare}%)</p>
      </div>

      <div className="card-block">
        <strong>Stage Progress:</strong>
        <div className="journey-line">
           {trend.map((step, i) => (
            <React.Fragment key={step.stage}>
               <span className={i <= currentStageIndex ? 'active-text' : 'muted-text'}>
                 {i <= currentStageIndex ? '●' : '○'} {step.stage}
               </span>
               {i < trend.length - 1 && <span className="muted-text"> → </span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="card-footer-redesign">
        <div>
          {!isComplete && (
            <p className="next-price"><strong>Next Price:</strong> ₹{nextPrice}</p>
          )}
        </div>
        
        {!isComplete ? (
          <button
            type="button"
            className="button button-primary footer-btn"
            disabled={isMoving}
            onClick={onMoveNext}
          >
            {isMoving ? "Updating..." : "Move to Next Stage"}
          </button>
        ) : (
          <p className="completed-text">✅ Delivered to Consumer</p>
        )}
      </div>
    </article>
  );
}
