import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Plus, Search, Receipt, Settings, Users, BarChart3 } from "lucide-react";

const defaultSidebarItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Add Product', icon: Plus, path: '/farmer' },
  { name: 'Track Product', icon: Search, path: '/consumer' },
  { name: 'Transactions', icon: Receipt, path: '/distributor' },
  { name: 'Analytics', icon: BarChart3, path: '/analytics' },
  { name: 'Users', icon: Users, path: '/users' },
  { name: 'Settings', icon: Settings, path: '/settings' },
];

function Sidebar({ items = defaultSidebarItems, brand = "AgriChain" }) {
  const location = useLocation();

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-lg border-r border-gray-200 z-10">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">{brand}</h1>
        <p className="text-sm text-gray-500 mt-1">Blockchain Platform</p>
      </div>
      <nav className="px-4 py-6 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Icon className={`w-5 h-5 mr-3 transition-colors ${
                isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'
              }`} />
              <span className="font-medium">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="absolute bottom-6 left-4 right-4">
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-xs text-gray-600 font-medium">Need Help?</p>
          <p className="text-xs text-gray-500 mt-1">Contact support</p>
        </div>
      </div>
    </div>
  );
}

function Layout({ children, sidebarItems, brand }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar items={sidebarItems} brand={brand} />
      <main className="ml-64 flex-1 overflow-y-auto">
        <div className="min-h-screen p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;