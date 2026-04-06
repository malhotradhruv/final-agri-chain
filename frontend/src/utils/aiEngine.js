/**
 * Smart AI analysis engine for supply chain insights.
 * All analysis is deterministic and based on actual product data.
 */

import { stages, getPriceAtStage, computePriceBreakdown } from "./supplyChain";

/**
 * Generates a full AI insight report for a product.
 */
export function analyzeProduct({ productName, quantity, farmerPrice, stageIndex }) {
  const currentPrice = getPriceAtStage(farmerPrice, stageIndex);
  const finalPrice = getPriceAtStage(farmerPrice, stages.length - 1);
  const stageName = stages[stageIndex] || "Farmer";

  // --- 1. Price Breakdown (deterministic from fixed multipliers) ---
  const breakdown = computePriceBreakdown(farmerPrice);
  const farmerShare = finalPrice > 0 ? Math.round((farmerPrice / finalPrice) * 100) : 100;
  const supplyChainMargin = 100 - farmerShare;
  const totalGrowth = finalPrice - farmerPrice;
  const totalGrowthPercent = farmerPrice > 0 ? Math.round((totalGrowth / farmerPrice) * 100) : 0;

  // --- 2. Fairness Insight ---
  // >50% Fair, 30–50% Moderate, <30% Unfair
  let fairnessLevel;
  let fairnessMessage;
  if (farmerShare > 50) {
    fairnessLevel = "fair";
    fairnessMessage = "Strong farmer value retention";
  } else if (farmerShare >= 30) {
    fairnessLevel = "moderate";
    fairnessMessage = "Moderate distribution efficiency";
  } else {
    fairnessLevel = "unfair";
    fairnessMessage = "Supply chain heavily favors middle layers";
  }

  // --- 3. Price Prediction ---
  let prediction;
  let predictionIcon;
  if (stageIndex <= 1) {
    prediction = "Price likely to increase as product moves through distribution channels.";
    predictionIcon = "📈";
  } else if (stageIndex <= 2) {
    prediction = "Price moderately increasing. Approaching peak distribution markup.";
    predictionIcon = "📊";
  } else {
    prediction = "Price stabilizing. Product nearing final consumer stage.";
    predictionIcon = "📉";
  }

  // --- 4. Smart Suggestion ---
  let suggestion;
  let suggestionAction; // "hold" or "sell"
  if (supplyChainMargin > 60) {
    suggestion = "Large gap detected — recommended to reduce intermediaries.";
    suggestionAction = "sell";
  } else if (supplyChainMargin < 40) {
    suggestion = "Small margin gap — highly efficient supply chain system.";
    suggestionAction = "hold";
  } else {
    suggestion = "Stable margin — optimization opportunity in current distribution networks.";
    suggestionAction = "hold";
  }

  // --- 5. Anomaly Detection ---
  const anomalies = [];
  for (let i = 1; i < stages.length; i++) {
    const prev = getPriceAtStage(farmerPrice, i - 1);
    const curr = getPriceAtStage(farmerPrice, i);
    const jump = prev > 0 ? Math.round(((curr - prev) / prev) * 100) : 0;
    if (jump > 30) {
      anomalies.push({
        from: stages[i - 1],
        to: stages[i],
        jump,
        fromPrice: prev,
        toPrice: curr,
      });
    }
  }

  // --- 6. Stage-by-stage breakdown ---
  const stageBreakdown = stages.map((stage, i) => {
    const price = getPriceAtStage(farmerPrice, i);
    const prevPrice = i > 0 ? getPriceAtStage(farmerPrice, i - 1) : farmerPrice;
    const markup = i > 0 ? Math.round(((price - prevPrice) / prevPrice) * 100) : 0;
    return { stage, price, markup, isCurrent: i === stageIndex };
  });

  // --- 7. Revenue estimate ---
  const estimatedRevenue = currentPrice * quantity;
  const potentialRevenue = finalPrice * quantity;

  return {
    productName,
    quantity,
    farmerPrice,
    currentPrice,
    finalPrice,
    stageName,
    stageIndex,

    farmerShare,
    supplyChainMargin,
    totalGrowth,
    totalGrowthPercent,

    fairnessLevel,
    fairnessMessage,

    prediction,
    predictionIcon,

    suggestion,
    suggestionAction,

    anomalies,
    stageBreakdown,

    estimatedRevenue,
    potentialRevenue,
  };
}
