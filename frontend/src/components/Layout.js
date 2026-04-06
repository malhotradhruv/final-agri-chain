import React from "react";
import { Link, NavLink } from "react-router-dom";
import { BarChart3, Bot, Boxes, LayoutDashboard, PlusCircle, Receipt } from "lucide-react";

const navigation = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/create", label: "Create Product", icon: PlusCircle },
  { to: "/batches", label: "Product Lots", icon: Boxes },
  { to: "/ai-insights", label: "AI Insights", icon: Bot },
  { to: "/transactions", label: "Activity Timeline", icon: Receipt },
];

export default function Layout({ children }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="sidebar-brand" to="/">
          <div className="brand-mark">
            <BarChart3 size={18} />
          </div>
          <div>
            <h1>AgriChain</h1>
            <p>Smart Supply Chain Tracker</p>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="content-shell">
        <header className="topbar">
          <div>
            <div className="eyebrow">Modern Supply Dashboard</div>
            <div className="topbar-title">AgriChain</div>
            <div className="topbar-subtitle">Smart Supply Chain Tracker</div>
          </div>
          <div className="topbar-pill">Farmer to Consumer</div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
