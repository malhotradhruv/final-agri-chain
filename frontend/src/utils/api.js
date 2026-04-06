import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 8000,
});

const stageOrder = ["Farmer", "Distributor", "Retailer", "Consumer"];

export async function checkHealth() {
  const response = await api.get("/health");
  return response.data;
}

function normalizeStage(stage) {
  switch (stage) {
    case "Created":
      return "Farmer";
    case "Processing":
      return "Retailer";
    case "Completed":
      return "Consumer";
    default:
      return stage || "Farmer";
  }
}

function normalizeLot(lot = {}) {
  const id = lot.id || lot._id;
  const stage = normalizeStage(lot.stage || lot.status);
  return {
    id: String(id),
    _id: lot._id ? String(lot._id) : undefined,
    name: lot.name || "Unknown Product",
    quantity: Number(lot.quantity || 0),
    price: Number(lot.price || 0),
    stage,
    status: stage,
    createdAt: lot.createdAt || new Date().toISOString(),
    updatedAt: lot.updatedAt || lot.createdAt || new Date().toISOString(),
  };
}

function normalizeActivity(activity = {}) {
  return {
    id: String(activity.id || activity._id),
    action: activity.action || "updated",
    message: activity.message || "Product lot updated",
    batchId: String(activity.batchId || activity.batch?.id || activity.batch?._id || ""),
    batch: activity.batch ? normalizeLot(activity.batch) : null,
    snapshot: normalizeLot(activity.snapshot || activity.batch || {}),
    createdAt: activity.createdAt || new Date().toISOString(),
  };
}

export function getNextStage(stage) {
  const normalizedStage = normalizeStage(stage);
  const currentIndex = stageOrder.indexOf(normalizedStage);
  if (currentIndex === -1 || currentIndex === stageOrder.length - 1) {
    return normalizedStage;
  }
  return stageOrder[currentIndex + 1];
}

export async function getBatches() {
  const response = await api.get("/batches");
  const batches = (response.data?.batches || []).map(normalizeLot);

  return {
    data: {
      ...response.data,
      batches,
      demoMode: response.data?.demoMode || false,
    },
  };
}

export async function getBatch(id) {
  const response = await api.get(`/batches/${id}`);
  return {
    data: {
      ...response.data,
      batch: normalizeLot(response.data?.batch),
      demoMode: response.data?.demoMode || false,
    },
  };
}

export async function createBatch(payload) {
  const response = await api.post("/batches", payload);
  return {
    data: {
      ...response.data,
      batch: normalizeLot(response.data?.batch),
      demoMode: response.data?.demoMode || false,
    },
  };
}

export async function updateBatch(id, payload) {
  const response = await api.put(`/batches/${id}`, payload);
  return {
    data: {
      ...response.data,
      batch: normalizeLot(response.data?.batch),
      demoMode: response.data?.demoMode || false,
    },
  };
}

export async function getTransactions() {
  const response = await api.get("/transactions");
  const transactions = (response.data?.transactions || []).map(normalizeActivity);
  return {
    data: {
      ...response.data,
      transactions,
      demoMode: response.data?.demoMode || false,
    },
  };
}

export async function getPrediction(payload) {
  const response = await api.post("/ai/predict", payload);
  return {
    data: {
      ...response.data,
      demoMode: false,
    },
  };
}

export default api;
