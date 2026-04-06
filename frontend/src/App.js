import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import "./App.css";
import Layout from "./components/Layout";
import { ToastProvider } from "./components/Toast";
import AIInsightsPage from "./pages/AIInsightsPage";
import BatchesPage from "./pages/BatchesPage";
import CreateBatchPage from "./pages/CreateBatchPage";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/create" element={<CreateBatchPage />} />
            <Route path="/batches" element={<BatchesPage />} />
            <Route path="/ai-insights" element={<AIInsightsPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
          </Routes>
        </Layout>
      </ToastProvider>
    </BrowserRouter>
  );
}
