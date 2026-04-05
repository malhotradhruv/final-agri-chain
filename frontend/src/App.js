import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import FarmerPage from "./pages/FarmerPage";
import DistributorPage from "./pages/DistributorPage";
import RetailerPage from "./pages/RetailerPage";
import ConsumerPage from "./pages/ConsumerPage";
import ScanPage from "./pages/ScanPage";
import DashboardPage from "./pages/DashboardPage";
import Layout from "./components/Layout";
import { ToastProvider } from "./components/Toast";
import { LayoutDashboard, Plus, Search, Receipt } from "lucide-react";

const sidebarItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Add Product', icon: Plus, path: '/farmer' },
  { name: 'Track Product', icon: Search, path: '/consumer' },
  { name: 'Transactions', icon: Receipt, path: '/distributor' },
];

function AppContent() {
  const location = useLocation();

  return (
    <Layout sidebarItems={sidebarItems} brand="AgriChain">
      <div key={location.pathname} className="route-transition">
        <Routes location={location}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/farmer" element={<FarmerPage />} />
          <Route path="/distributor" element={<DistributorPage />} />
          <Route path="/retailer" element={<RetailerPage />} />
          <Route path="/consumer" element={<ConsumerPage />} />
          <Route path="/scan/:id" element={<ScanPage />} />
        </Routes>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  );
}
