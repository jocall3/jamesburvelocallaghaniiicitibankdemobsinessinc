```tsx
import React, { useState, useEffect } from 'react';
import {
    HomeIcon, ChartBarIcon, FunnelIcon, UsersIcon, Cog8ToothIcon, ShoppingBagIcon, SparklesIcon,
    BellIcon, DocumentMagnifyingGlassIcon, PuzzlePieceIcon, RocketLaunchIcon
} from '@heroicons/react/24/outline';
import { BellAlertIcon } from '@heroicons/react/24/solid'; // Solid icon for unread notifications

// Assuming we have a global context or hook for unread count, like the one defined in SalesPipelineView
// For this file, we will mock the notification context hook as it's outside the main component's scope
// In a real application, this would be imported from the central data store/context.

// Mock data/hook for demonstration purposes in this file
const useMockNotifications = () => {
    // This value would come from a global state/context (like the NotificationProvider in SalesPipelineView)
    const [unreadCount, setUnreadCount] = useState(4);

    // Simulate notification count update
    useEffect(() => {
        const interval = setInterval(() => {
            setUnreadCount(Math.floor(Math.random() * 5) + 1);
        }, 30000); // Update every 30 seconds
        return () => clearInterval(interval);
    }, []);

    return { unreadCount };
};

interface NavItemProps {
    icon: React.ElementType;
    label: string;
    href: string;
    isActive: boolean;
    notificationCount?: number;
    onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon: Icon, label, href, isActive, notificationCount, onClick }) => {
    return (
        <a
            href={href}
            onClick={(e) => { e.preventDefault(); onClick(); }}
            className={`flex items-center p-3 rounded-lg transition-colors duration-200 group relative ${
                isActive
                    ? 'bg-cyan-700 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
        >
            <Icon className="h-6 w-6 flex-shrink-0" />
            <span className="ml-4 text-sm font-medium">{label}</span>
            {notificationCount !== undefined && notificationCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                    {notificationCount}
                </span>
            )}
        </a>
    );
};

interface PrimarySidebarProps {
    currentView: string;
    onViewChange: (view: string) => void;
}

const PrimarySidebar: React.FC<PrimarySidebarProps> = ({ currentView, onViewChange }) => {
    const { unreadCount } = useMockNotifications(); // Use the mock hook

    const isCurrentView = (view: string) => currentView.startsWith(view);

    const navigation = [
        {
            label: "Dashboard",
            href: "/dashboard",
            icon: HomeIcon,
            viewKey: "dashboard",
            onClick: () => onViewChange('dashboard')
        },
        // Ecosystem Management View (from PartnerHubView)
        {
            label: "Partner Hub",
            href: "/ecosystem/partner-hub",
            icon: UsersIcon,
            viewKey: "partnerhub",
            onClick: () => onViewChange('partnerhub')
        },
        // Sales Pipeline & CRM (from SalesPipelineView)
        {
            label: "Sales Pipeline",
            href: "/sales/pipeline",
            icon: FunnelIcon,
            viewKey: "sales",
            onClick: () => onViewChange('sales')
        },
        // Finance & Reporting View (assuming a new view)
        {
            label: "Finance & Budget",
            href: "/finance",
            icon: ShoppingBagIcon,
            viewKey: "finance",
            onClick: () => onViewChange('finance')
        },
        // AI/ML Tools and Monitoring (assuming a new view for Gemini integration)
        {
            label: "AI Operations",
            href: "/ai/ops",
            icon: SparklesIcon,
            viewKey: "aiops",
            onClick: () => onViewChange('aiops')
        },
        // System Settings
        {
            label: "Settings",
            href: "/settings",
            icon: Cog8ToothIcon,
            viewKey: "settings",
            onClick: () => onViewChange('settings')
        }
    ];

    const secondaryNavigation = [
        {
            label: "Notifications",
            href: "/notifications",
            icon: unreadCount > 0 ? BellAlertIcon : BellIcon,
            viewKey: "notifications",
            notificationCount: unreadCount,
            onClick: () => onViewChange('notifications')
        },
        {
            label: "Audit Log",
            href: "/audit",
            icon: DocumentMagnifyingGlassIcon,
            viewKey: "audit",
            onClick: () => onViewChange('audit')
        },
        {
            label: "Experiments",
            href: "/experiments",
            icon: PuzzlePieceIcon,
            viewKey: "experiments",
            onClick: () => onViewChange('experiments')
        }
    ];

    return (
        <div className="flex flex-col w-64 bg-gray-900 border-r border-gray-800 text-white min-h-screen">
            <div className="flex items-center justify-center h-16 border-b border-gray-800 p-4">
                <RocketLaunchIcon className="h-8 w-8 text-cyan-500 mr-2" />
                <span className="text-xl font-bold tracking-wider">MegaDashboard</span>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                {navigation.map((item) => (
                    <NavItem
                        key={item.label}
                        icon={item.icon}
                        label={item.label}
                        href={item.href}
                        isActive={isCurrentView(item.viewKey)}
                        onClick={item.onClick}
                    />
                ))}

                <div className="pt-4 mt-4 border-t border-gray-800">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2 px-3">Tools</p>
                    {secondaryNavigation.map((item) => (
                        <NavItem
                            key={item.label}
                            icon={item.icon}
                            label={item.label}
                            href={item.href}
                            isActive={isCurrentView(item.viewKey)}
                            notificationCount={item.notificationCount}
                            onClick={item.onClick}
                        />
                    ))}
                </div>
            </nav>

            <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
                <p>Status: <span className="text-green-400">Operational</span></p>
                <p className="mt-1">Version 1.0.0 (Enhanced)</p>
            </div>
        </div>
    );
};

export default PrimarySidebar;
```