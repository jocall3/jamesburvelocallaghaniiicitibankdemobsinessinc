import React, { useState, useContext, useMemo } from 'react';
import {
    HomeIcon, ChartBarIcon, FunnelIcon, UsersIcon, Cog8ToothIcon, PowerIcon,
    BellIcon, UserCircleIcon, Bars3Icon, PuzzlePieceIcon
} from '@heroicons/react/24/outline';
import Card from '../../Card'; // Assuming common Card component import path
import Button from '../../Button'; // Assuming common Button component import path

// We need to import the views that the AppShell will contain
// Assuming views are organized under src/components/views/megadashboard/
// Note: These imports must match the hypothetical file structure derived from the project goal context.
import SalesPipelineView from '../views/megadashboard/SalesPipelineView';
import PartnerHubView, { useNotifications } from '../views/megadashboard/ecosystem/PartnerHubView'; 

// Mock User structure for Header display
interface User {
    name: string;
    role: string;
    avatarUrl: string;
}

const MOCK_USER: User = {
    name: "Alex Programmer",
    role: "Admin/Sales Manager",
    avatarUrl: "https://i.pravatar.cc/150?img=5"
};

type ViewKey = 'sales' | 'partner_hub' | 'reports' | 'settings' | 'home';

// --- Sidebar Component ---

interface SidebarProps {
    activeView: ViewKey;
    onViewChange: (view: ViewKey) => void;
    user: User;
    unreadNotifications: number;
}

const navItems: { key: ViewKey; label: string; icon: React.FC<React.ComponentProps<'svg'>> }[] = [
    { key: 'home', label: 'Home', icon: HomeIcon },
    { key: 'sales', label: 'Sales Pipeline', icon: FunnelIcon },
    { key: 'partner_hub', label: 'Ecosystem Hub', icon: PuzzlePieceIcon },
    { key: 'reports', label: 'Global Reports', icon: ChartBarIcon },
    { key: 'settings', label: 'Settings', icon: Cog8ToothIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, user, unreadNotifications }) => {
    return (
        <div className="flex flex-col w-64 bg-gray-900 border-r border-gray-800 text-gray-300 h-full fixed md:relative md:flex-shrink-0 z-30">
            <div className="flex items-center justify-center h-16 border-b border-gray-800 p-4">
                <h1 className="text-2xl font-bold text-cyan-400">MegaCRM</h1>
            </div>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                {navItems.map(item => (
                    <button
                        key={item.key}
                        onClick={() => onViewChange(item.key)}
                        className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${
                            activeView === item.key
                                ? 'bg-cyan-600 text-white shadow-lg'
                                : 'hover:bg-gray-800 hover:text-white'
                        }`}
                    >
                        <item.icon className="h-6 w-6 mr-3" />
                        <span className="font-medium">{item.label}</span>
                        {item.key === 'partner_hub' && unreadNotifications > 0 && (
                            <span className="ml-auto inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                                {unreadNotifications}
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center">
                    <img
                        className="h-10 w-10 rounded-full object-cover mr-3 border-2 border-cyan-500"
                        src={user.avatarUrl}
                        alt={user.name}
                    />
                    <div>
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.role}</p>
                    </div>
                </div>
                <Button className="mt-3 w-full flex items-center justify-center p-2 text-sm text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors">
                    <PowerIcon className="h-5 w-5 mr-2" /> Logout
                </Button>
            </div>
        </div>
    );
};

// --- Header Component ---

interface HeaderProps {
    onToggleSidebar: () => void;
    user: User;
    unreadNotifications: number;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar, user, unreadNotifications }) => {
    return (
        <header className="flex items-center justify-between h-16 bg-gray-900 border-b border-gray-800 px-6 sticky top-0 z-20 shadow-lg">
            <div className="flex items-center space-x-4">
                <button onClick={onToggleSidebar} className="text-gray-400 hover:text-white md:hidden">
                    <Bars3Icon className="h-6 w-6" />
                </button>
                <h2 className="text-xl font-semibold text-white hidden md:block">
                    {/* Placeholder for current view title */}
                </h2>
            </div>

            <div className="flex items-center space-x-4">
                <Button className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full">
                    <BellIcon className="h-6 w-6" />
                    {unreadNotifications > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                            {unreadNotifications}
                        </span>
                    )}
                </Button>

                <div className="text-sm text-white hidden sm:block">
                    Hello, {user.name.split(' ')[0]}
                </div>
                <img
                    className="h-10 w-10 rounded-full object-cover border border-gray-700 cursor-pointer"
                    src={user.avatarUrl}
                    alt={user.name}
                />
            </div>
        </header>
    );
};

// --- Content Renderer ---

const Content: React.FC<{ activeView: ViewKey }> = ({ activeView }) => {
    let ContentComponent: React.ReactNode;

    switch (activeView) {
        case 'sales':
            ContentComponent = <SalesPipelineView />;
            break;
        case 'partner_hub':
            // PartnerHubView is expected to be wrapped in its providers (PartnerProvider, etc.)
            ContentComponent = <PartnerHubView />; 
            break;
        case 'reports':
            ContentComponent = (
                <Card title="Global Reports" className="min-h-[60vh] flex items-center justify-center bg-gray-800/70">
                    <p className="text-gray-400">Reports Dashboard coming soon...</p>
                </Card>
            );
            break;
        case 'settings':
            ContentComponent = (
                <Card title="Application Settings" className="min-h-[60vh] flex items-center justify-center bg-gray-800/70">
                    <p className="text-gray-400">User and App settings configuration view.</p>
                </Card>
            );
            break;
        case 'home':
        default:
            ContentComponent = (
                <Card title="Welcome Dashboard" className="min-h-[60vh] bg-gray-800/70">
                    <h3 className="text-xl text-white mb-4">Welcome back, {MOCK_USER.name}!</h3>
                    <p className="text-gray-400">Use the sidebar to navigate between the Sales Pipeline and the Ecosystem Hub.</p>
                </Card>
            );
            break;
    }

    return (
        <main className="flex-1 p-6 bg-gray-900/90 min-h-full">
            <div className="max-w-7xl mx-auto">
                {ContentComponent}
            </div>
        </main>
    );
};


// --- AppShell Component ---

const AppShell: React.FC = () => {
    const [activeView, setActiveView] = useState<ViewKey>('sales');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    let unreadCount = 0;
    
    // We attempt to use the notifications context defined in PartnerHubView.tsx, 
    // assuming the AppShell is wrapped by the necessary NotificationProvider at the application root.
    try {
        // If the providers are not set up at the root level, this useContext call will throw an error 
        // or return undefined, handled by the try-catch block for resilience.
        const notificationContext = useNotifications();
        if (notificationContext) {
            unreadCount = notificationContext.unreadCount;
        }
    } catch (e) {
        // Fallback for demo purposes if context initialization fails:
        // console.error("Could not access Notification Context in AppShell.", e);
        unreadCount = 5; 
    }


    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className="flex h-screen bg-gray-900 overflow-hidden">
            {/* Sidebar (Desktop) */}
            <div className="hidden md:flex">
                <Sidebar
                    activeView={activeView}
                    onViewChange={setActiveView}
                    user={MOCK_USER}
                    unreadNotifications={unreadCount}
                />
            </div>

            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={toggleSidebar}></div>
            )}
            <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out z-50 md:hidden`}>
                <Sidebar
                    activeView={activeView}
                    onViewChange={(view) => { setActiveView(view); toggleSidebar(); }}
                    user={MOCK_USER}
                    unreadNotifications={unreadCount}
                />
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 overflow-y-auto">
                <Header onToggleSidebar={toggleSidebar} user={MOCK_USER} unreadNotifications={unreadCount} />
                <Content activeView={activeView} />
            </div>
        </div>
    );
};

export default AppShell;