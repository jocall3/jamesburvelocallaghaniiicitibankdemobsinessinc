```typescript
import React, { useState, useEffect, useRef } from 'react';
import {
    Bars3Icon,
    BellIcon,
    MagnifyingGlassIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    ArrowRightOnRectangleIcon,
    ChevronDownIcon,
    ExclamationTriangleIcon,
    InformationCircleIcon,
    DocumentChartBarIcon
} from '@heroicons/react/24/outline';
import { Transition } from '@headlessui/react';

// --- Type Definitions ---

/**
 * @interface UserProfile
 * Represents the currently authenticated user's profile information for the header.
 */
export interface UserProfile {
    name: string;
    role: string;
    avatarUrl?: string;
    initials: string;
}

/**
 * @interface Notification
 * Represents a single notification item for the user.
 */
export interface Notification {
    id: string;
    type: 'alert' | 'info' | 'task';
    message: string;
    timestamp: string; // ISO string
    read: boolean;
}

/**
 * @interface HeaderProps
 * Props for the main Header component.
 */
export interface HeaderProps {
    user: UserProfile;
    onToggleSidebar: () => void;
}

// --- Mock Data (to be replaced with API calls in a real application) ---

const mockNotifications: Notification[] = [
    {
        id: 'notif-1',
        type: 'alert',
        message: 'Key rotation for "AGK-PROD-FINANCE-MASTER" is due in 3 days.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false,
    },
    {
        id: 'notif-2',
        type: 'info',
        message: 'New policy "US-West Data Residency" has been activated.',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        read: false,
    },
    {
        id: 'notif-3',
        type: 'alert',
        message: 'Anomaly detected: High-volume decryption from a new IP address.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: true,
    },
    {
        id: 'notif-4',
        type: 'task',
        message: 'Review and approve key escrow request for "KEK-BACKUP-001".',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        read: true,
    },
];

// --- Helper Functions ---

/**
 * Formats an ISO date string into a relative time string (e.g., "5m ago").
 * @param isoString The ISO date string to format.
 * @returns A user-friendly relative time string.
 */
const formatTimeAgo = (isoString: string): string => {
    const date = new Date(isoString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
};

// --- Custom Hook for Dropdown Logic ---
/**
 * A custom hook to manage dropdown state, including closing it when clicking outside.
 * @returns An object with isOpen state, a toggle function, and a ref to attach to the dropdown container.
 */
const useDropdown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const toggle = () => setIsOpen(!isOpen);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [ref]);

    return { isOpen, toggle, ref };
};


/**
 * The main Header component for the AegisGuard™ Pro console.
 * It provides global navigation controls, search, notifications, and user profile management.
 */
const Header: React.FC<HeaderProps> = ({ user, onToggleSidebar }) => {
    const { isOpen: isNotificationsOpen, toggle: toggleNotifications, ref: notificationsRef } = useDropdown();
    const { isOpen: isProfileOpen, toggle: toggleProfile, ref: profileRef } = useDropdown();

    const unreadCount = mockNotifications.filter(n => !n.read).length;

    /**
     * Returns the appropriate icon based on the notification type.
     * @param type The type of the notification.
     * @returns A React element representing the icon.
     */
    const getNotificationIcon = (type: Notification['type']) => {
        switch (type) {
            case 'alert':
                return <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />;
            case 'info':
                return <InformationCircleIcon className="h-5 w-5 text-blue-400" />;
            case 'task':
                return <DocumentChartBarIcon className="h-5 w-5 text-yellow-400" />;
            default:
                return <BellIcon className="h-5 w-5 text-gray-400" />;
        }
    };

    return (
        <header className="sticky top-0 z-40 w-full bg-gray-900/80 backdrop-blur-md border-b border-gray-700">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                {/* Left Section */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onToggleSidebar}
                        className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
                        aria-label="Toggle sidebar"
                    >
                        <Bars3Icon className="h-6 w-6" />
                    </button>
                    {/* Global Search */}
                    <div className="hidden md:block relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                        </div>
                        <input
                            type="text"
                            name="search"
                            id="search"
                            className="block w-64 pl-10 pr-3 py-2 border border-gray-600 rounded-md leading-5 bg-gray-800 text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="Search keys, policies..."
                        />
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center space-x-4">
                    {/* Notifications Dropdown */}
                    <div className="relative" ref={notificationsRef}>
                        <button
                            onClick={toggleNotifications}
                            className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500"
                            aria-label="View notifications"
                        >
                            <BellIcon className="h-6 w-6" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-gray-900">
                                    {unreadCount}
                                </span>
                            )}
                        </button>
                        <Transition
                            show={isNotificationsOpen}
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                        >
                            <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-md bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="py-1">
                                    <div className="px-4 py-3 border-b border-gray-700">
                                        <p className="text-sm font-semibold leading-5 text-white">Notifications</p>
                                    </div>
                                    <div className="max-h-80 overflow-y-auto">
                                        {mockNotifications.map(notification => (
                                            <a
                                                key={notification.id}
                                                href="#"
                                                className={`block px-4 py-3 text-sm text-gray-300 hover:bg-gray-700 ${!notification.read ? 'bg-gray-700/50' : ''}`}
                                            >
                                                <div className="flex items-start space-x-3">
                                                    <div className="flex-shrink-0 pt-0.5">
                                                        {getNotificationIcon(notification.type)}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className={`text-sm ${!notification.read ? 'font-medium text-white' : 'text-gray-300'}`}>
                                                            {notification.message}
                                                        </p>
                                                        <p className="mt-1 text-xs text-gray-500">
                                                            {formatTimeAgo(notification.timestamp)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                     <div className="px-4 py-2 border-t border-gray-700">
                                        <a href="#" className="block text-center text-sm font-medium text-blue-400 hover:text-blue-300">
                                            View all notifications
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </Transition>
                    </div>

                    {/* Profile Dropdown */}
                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={toggleProfile}
                            className="flex items-center space-x-2 rounded-full p-1 text-sm text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500"
                            aria-expanded={isProfileOpen}
                            aria-haspopup="true"
                        >
                            <span className="sr-only">Open user menu</span>
                             {user.avatarUrl ? (
                                <img className="h-8 w-8 rounded-full" src={user.avatarUrl} alt="User avatar" />
                            ) : (
                                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-600">
                                    <span className="text-sm font-medium leading-none text-white">{user.initials}</span>
                                </span>
                            )}
                            <span className="hidden lg:block font-medium">{user.name}</span>
                            <ChevronDownIcon className="hidden lg:block h-4 w-4 text-gray-400" />
                        </button>
                         <Transition
                            show={isProfileOpen}
                            enter="transition ease-out duration-100"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-75"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                        >
                            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="user-menu-button">
                                     <div className="px-4 py-3 border-b border-gray-700">
                                        <p className="text-sm text-white" role="none">Signed in as</p>
                                        <p className="truncate text-sm font-medium text-gray-300" role="none">{user.name}</p>
                                        <p className="truncate text-xs text-gray-400" role="none">{user.role}</p>
                                    </div>
                                    <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white" role="menuitem">
                                        <UserCircleIcon className="mr-3 h-5 w-5" />
                                        Your Profile
                                    </a>
                                    <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white" role="menuitem">
                                        <Cog6ToothIcon className="mr-3 h-5 w-5" />
                                        Settings
                                    </a>
                                    <div className="border-t border-gray-700 my-1"></div>
                                    <a href="#" className="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white" role="menuitem">
                                        <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
                                        Sign out
                                    </a>
                                </div>
                            </div>
                        </Transition>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
```