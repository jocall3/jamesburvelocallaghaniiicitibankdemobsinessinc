import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Defines the structure for an application entry in the sidebar.
 */
interface AppEntry {
  id: string;
  name: string;
  path: string;
  // icon?: string; // Optional: Could be used for displaying an icon next to the link
}

/**
 * A static list of applications for demonstration purposes.
 * In a real-world scenario with 100 apps, this list would likely be
 * dynamically loaded from a configuration file, a manifest, or an API.
 */
const appNavigation: AppEntry[] = [
  { id: 'home', name: 'Home', path: '/' },
  { id: 'dashboard', name: 'Dashboard App', path: '/app/dashboard' },
  { id: 'settings', name: 'Settings App', path: '/app/settings' },
  { id: 'profile', name: 'Profile App', path: '/app/profile' },
  { id: 'analytics', name: 'Analytics App', path: '/app/analytics' },
  { id: 'reports', name: 'Reports App', path: '/app/reports' },
  { id: 'users', name: 'Users App', path: '/app/users' },
  { id: 'products', name: 'Products App', path: '/app/products' },
  { id: 'orders', name: 'Orders App', path: '/app/orders' },
  { id: 'invoices', name: 'Invoices App', path: '/app/invoices' },
  // ... more apps would be added here, potentially up to 100
];

/**
 * Sidebar component for the shell application.
 * It provides navigation links to various micro-frontend applications.
 */
const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-gray-800 text-white flex flex-col h-full shadow-lg">
      {/* Sidebar Header/Logo */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-2xl font-bold text-indigo-400">Micro-Apps Shell</h1>
      </div>

      {/* Navigation Links */}
      <nav className="flex-grow p-4 overflow-y-auto">
        <ul className="space-y-2">
          {appNavigation.map((app) => (
            <li key={app.id}>
              <Link
                to={app.path}
                className="flex items-center p-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-md transition-colors duration-200 ease-in-out"
                // Add active class styling if using NavLink or custom logic
              >
                {/* Optional: Add an icon here, e.g., <i className={`mr-3 ${app.icon}`}></i> */}
                <span className="text-base font-medium">{app.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-gray-700 text-sm text-gray-500">
        <p>&copy; 2023 Micro-App Project</p>
        <p>Version 1.0.0</p>
      </div>
    </aside>
  );
};

export default Sidebar;