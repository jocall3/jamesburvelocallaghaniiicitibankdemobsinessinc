import React, { useState, useContext, useReducer, createContext } from 'react';

// --- Type Definitions (minimum required for NotificationsCenter to function) ---
interface Partner {
    id: string;
    name: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    status: 'Active' | 'Pending Review' | 'Onboarding' | 'Inactive';
    revenueGenerated: number; // YTD Revenue
    onboardingStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
    joinDate: string; // ISO date string
    lastActivity: string; // ISO date string
    contactInfo: PartnerContactInfo;
    description: string;
    performanceMetrics: PartnerPerformanceMetrics;
    marketingBudget: number;
    supportTickets: number;
    geography: string;
    industryFocus: string[];
    website: string;
    complianceScore: number; // 0-100
    riskAssessmentScore: number; // 0-100, calculated by AI
    notes: string;
    logoUrl?: string;
}

interface PartnerContactInfo {
    mainContactName: string;
    mainContactEmail: string;
    mainContactPhone: string;
    headquartersAddress: string;
    country: string;
}

interface PartnerPerformanceMetrics {
    dealsClosed: number;
    leadsGenerated: number;
    conversionRate: number; // percentage
    customerSatisfaction: number; // 1-5 rating
    trainingCompletion: number; // percentage of modules completed
}

interface Notification {
    id: string;
    type: 'Alert' | 'Update' | 'Info' | 'Reminder';
    message: string;
    date: string; // ISO date string
    read: boolean;
    targetPartnerId?: string; // Optional: if notification is for a specific partner
    priority: 'High' | 'Medium' | 'Low';
    actionLink?: string;
}

// --- Utility Functions ---
export const formatDate = (isoString: string, includeTime = false): string => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...(includeTime && { hour: '2-digit', minute: '2-digit' })
    };
    return new Date(isoString).toLocaleDateString('en-US', options);
};

// --- Mock Data (minimum required) ---
const MOCK_PARTNERS: Partner[] = [
    { id: 'p-1', name: 'Partner Co. 1', tier: 'Gold', status: 'Active', revenueGenerated: 150000, onboardingStatus: 'Completed', joinDate: '2023-01-15T00:00:00.000Z', lastActivity: '2024-06-01T10:00:00.000Z', contactInfo: { mainContactName: 'John Doe 1', mainContactEmail: 'john1@partnerco.com', mainContactPhone: '555-1111', headquartersAddress: '1 Main St', country: 'USA' }, description: '', performanceMetrics: { dealsClosed: 5, leadsGenerated: 20, conversionRate: 0.25, customerSatisfaction: 4, trainingCompletion: 100 }, marketingBudget: 10000, supportTickets: 3, geography: 'USA', industryFocus: ['Tech'], website: '', complianceScore: 90, riskAssessmentScore: 85, notes: '', logoUrl: 'https://via.placeholder.com/40x40?text=P1' },
    { id: 'p-2', name: 'Global Partners Ltd.', tier: 'Platinum', status: 'Onboarding', revenueGenerated: 0, onboardingStatus: 'In Progress', joinDate: '2024-05-01T00:00:00.000Z', lastActivity: '2024-06-05T14:30:00.000Z', contactInfo: { mainContactName: 'Jane Smith', mainContactEmail: 'jane@global.com', mainContactPhone: '555-2222', headquartersAddress: '2 Market St', country: 'UK' }, description: '', performanceMetrics: { dealsClosed: 0, leadsGenerated: 5, conversionRate: 0, customerSatisfaction: 0, trainingCompletion: 50 }, marketingBudget: 5000, supportTickets: 1, geography: 'UK', industryFocus: ['Fintech'], website: '', complianceScore: 75, riskAssessmentScore: 70, notes: '', logoUrl: 'https://via.placeholder.com/40x40?text=GP' },
    { id: 'p-3', name: 'Innovate Solutions', tier: 'Silver', status: 'Active', revenueGenerated: 75000, onboardingStatus: 'Completed', joinDate: '2023-03-20T00:00:00.000Z', lastActivity: '2024-05-28T09:15:00.000Z', contactInfo: { mainContactName: 'Bob Johnson', mainContactEmail: 'bob@innovate.com', mainContactPhone: '555-3333', headquartersAddress: '3 High St', country: 'Canada' }, description: '', performanceMetrics: { dealsClosed: 2, leadsGenerated: 10, conversionRate: 0.20, customerSatisfaction: 3, trainingCompletion: 100 }, marketingBudget: 7000, supportTickets: 2, geography: 'Canada', industryFocus: ['Healthcare'], website: '', complianceScore: 80, riskAssessmentScore: 78, notes: '', logoUrl: 'https://via.placeholder.com/40x40?text=IS' }
];

const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'notif-1', type: 'Alert', message: 'New deal registered for review with Partner Co. 1.', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), read: false, targetPartnerId: 'p-1', priority: 'High' },
    { id: 'notif-2', type: 'Update', message: 'System update: New AI features available in Partner Hub.', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), read: false, priority: 'Medium' },
    { id: 'notif-3', type: 'Reminder', message: 'Q3 performance review for Global Partners Ltd. is due soon.', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), read: true, targetPartnerId: 'p-2', priority: 'Low' },
    { id: 'notif-4', type: 'Info', message: 'Marketing resource library updated with new product brochures.', date: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(), read: false, priority: 'Medium' },
    { id: 'notif-5', type: 'Alert', message: 'Compliance alert for Innovate Solutions: Missing updated privacy policy.', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), read: false, targetPartnerId: 'p-3', priority: 'High', actionLink: '/partners/p-3/onboarding' },
];

// --- Notification State Management using Context and Reducers ---
interface NotificationState {
    notifications: Notification[];
}

type NotificationAction =
    | { type: 'ADD_NOTIFICATION'; payload: Notification }
    | { type: 'MARK_AS_READ'; payload: string }
    | { type: 'DELETE_NOTIFICATION'; payload: string }
    | { type: 'SET_NOTIFICATIONS'; payload: Notification[] };

const initialNotificationState: NotificationState = {
    notifications: MOCK_NOTIFICATIONS,
};

export const notificationReducer = (state: NotificationState, action: NotificationAction): NotificationState => {
    switch (action.type) {
        case 'ADD_NOTIFICATION':
            return { ...state, notifications: [action.payload, ...state.notifications] };
        case 'MARK_AS_READ':
            return {
                ...state,
                notifications: state.notifications.map(n =>
                    n.id === action.payload ? { ...n, read: true } : n
                ),
            };
        case 'DELETE_NOTIFICATION':
            return {
                ...state,
                notifications: state.notifications.filter(n => n.id !== action.payload),
            };
        case 'SET_NOTIFICATIONS':
            return { ...state, notifications: action.payload };
        default:
            return state;
    }
};

export const NotificationContext = createContext<{
    state: NotificationState;
    dispatch: React.Dispatch<NotificationAction>;
    unreadCount: number;
} | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(notificationReducer, initialNotificationState);
    const unreadCount = state.notifications.filter(n => !n.read).length;

    const value = { state, dispatch, unreadCount };
    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

// --- Reusable UI Components (Copied directly as they were defined in the main file in the project goal) ---
interface BaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<BaseModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;

    let maxWidthClass = '';
    switch (size) {
        case 'sm': maxWidthClass = 'max-w-sm'; break;
        case 'md': maxWidthClass = 'max-w-md'; break;
        case 'lg': maxWidthClass = 'max-w-2xl'; break;
        case 'xl': maxWidthClass = 'max-w-4xl'; break;
    }

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
            <div className={`bg-gray-800 rounded-lg shadow-2xl ${maxWidthClass} w-full border border-gray-700 m-4`} onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    {children}
                </div>
            </div>
        </div>
    );
};

interface FormFieldProps {
    label: string;
    id: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    options?: { value: string; label: string }[];
    rows?: number;
    step?: string; // For number inputs, e.g., "0.01"
    min?: string | number; // For number inputs
    max?: string | number; // For number inputs
    className?: string; // For custom styling on input component
}

export const FormSelect: React.FC<FormFieldProps> = ({ label, id, value, onChange, options = [], required = false, className }) => (
    <div className={className}>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-gray-700/50 p-2 rounded text-white border border-gray-600 focus:border-cyan-500 focus:ring-cyan-500"
        >
            {options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    </div>
);

interface SectionCardProps {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, children, actions, className }) => (
    <div className={`bg-gray-800 rounded-lg shadow-md border border-gray-700 p-6 space-y-4 ${className}`}>
        <div className="flex justify-between items-center pb-4 border-b border-gray-700">
            <h4 className="text-xl font-semibold text-white">{title}</h4>
            {actions && <div className="flex space-x-2">{actions}</div>}
        </div>
        {children}
    </div>
);

interface DataDisplayProps {
    label: string;
    value: string | number | JSX.Element;
    className?: string;
}

export const DataDisplay: React.FC<DataDisplayProps> = ({ label, value, className }) => (
    <div className={`flex flex-col ${className}`}>
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</span>
        <span className="text-sm text-white mt-1">{value}</span>
    </div>
);


// --- Notifications Center Component ---
export const NotificationsCenter: React.FC = () => {
    const { state, dispatch } = useNotifications();
    const [filterPartner, setFilterPartner] = useState<string>('All');
    const [filterReadStatus, setFilterReadStatus] = useState<'All' | 'Read' | 'Unread'>('All');
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

    const sortedNotifications = [...state.notifications].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const filteredNotifications = sortedNotifications.filter(n => {
        const matchesPartner = filterPartner === 'All' || (n.targetPartnerId && n.targetPartnerId === filterPartner);
        const matchesReadStatus = filterReadStatus === 'All' || (filterReadStatus === 'Read' ? n.read : !n.read);
        return matchesPartner && matchesReadStatus;
    });

    const handleMarkAsRead = (id: string) => {
        dispatch({ type: 'MARK_AS_READ', payload: id });
    };

    const handleDeleteNotification = (id: string) => {
        if (window.confirm("Are you sure you want to delete this notification? This action cannot be undone.")) {
            dispatch({ type: 'DELETE_NOTIFICATION', payload: id });
        }
    };

    const handleViewDetails = (notification: Notification) => {
        setSelectedNotification(notification);
        setDetailModalOpen(true);
        if (!notification.read) {
            handleMarkAsRead(notification.id);
        }
    };

    return (
        <SectionCard title="Notifications Center">
            <div className="flex flex-wrap items-center gap-4 mb-4">
                <FormSelect
                    label="Filter by Partner" id="filterPartner" value={filterPartner}
                    onChange={e => setFilterPartner(e.target.value)}
                    options={[{ value: 'All', label: 'All Partners' }, ...MOCK_PARTNERS.map(p => ({ value: p.id, label: p.name }))]}
                    className="w-48"
                />
                <FormSelect
                    label="Filter by Read Status" id="filterReadStatus" value={filterReadStatus}
                    onChange={e => setFilterReadStatus(e.target.value as 'All' | 'Read' | 'Unread')}
                    options={[{ value: 'All', label: 'All' }, { value: 'Read', label: 'Read' }, { value: 'Unread', label: 'Unread' }]}
                    className="w-48"
                />
            </div>
            {filteredNotifications.length === 0 ? (
                <p className="text-gray-400 text-center py-4">No notifications to display.</p>
            ) : (
                <ul className="space-y-3">
                    {filteredNotifications.map(notification => (
                        <li key={notification.id} className={`bg-gray-900/50 p-4 rounded-lg border ${notification.read ? 'border-gray-700' : 'border-cyan-500'} flex items-start space-x-3 transition-colors`}>
                            <div className={`w-2 h-2 rounded-full mt-1 ${notification.read ? 'bg-gray-500' : 'bg-cyan-500'}`}></div>
                            <div className="flex-1">
                                <p className={`text-sm ${notification.read ? 'text-gray-400' : 'text-white font-medium'}`}>
                                    {notification.message}
                                </p>
                                <div className="flex flex-wrap items-center text-xs text-gray-500 mt-1 gap-x-2">
                                    <span>{formatDate(notification.date, true)}</span>
                                    {notification.targetPartnerId && (
                                        <span className="px-2 py-0.5 bg-gray-700 rounded-md">
                                            {MOCK_PARTNERS.find(p => p.id === notification.targetPartnerId)?.name || 'Unknown Partner'}
                                        </span>
                                    )}
                                    <span className={`px-2 py-0.5 rounded-md text-white text-xs ${notification.priority === 'High' ? 'bg-red-600' : notification.priority === 'Medium' ? 'bg-yellow-600' : 'bg-blue-600'}`}>
                                        {notification.priority}
                                    </span>
                                </div>
                            </div>
                            <div className="flex space-x-2 items-center text-sm flex-shrink-0">
                                <button onClick={() => handleViewDetails(notification)} className="text-blue-400 hover:text-blue-500">View</button>
                                {!notification.read && (
                                    <button onClick={() => handleMarkAsRead(notification.id)} className="text-green-400 hover:text-green-500">Mark Read</button>
                                )}
                                <button onClick={() => handleDeleteNotification(notification.id)} className="text-red-400 hover:text-red-500">Delete</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {selectedNotification && (
                <Modal isOpen={isDetailModalOpen} onClose={() => setDetailModalOpen(false)} title="Notification Details" size="md">
                    <DataDisplay label="Type" value={selectedNotification.type} />
                    <DataDisplay label="Date" value={formatDate(selectedNotification.date, true)} />
                    {selectedNotification.targetPartnerId && (
                        <DataDisplay label="Related Partner" value={MOCK_PARTNERS.find(p => p.id === selectedNotification.targetPartnerId)?.name || 'N/A'} />
                    )}
                    <DataDisplay label="Priority" value={selectedNotification.priority} />
                    <DataDisplay label="Message" value={<p className="whitespace-pre-line">{selectedNotification.message}</p>} />
                    {selectedNotification.actionLink && (
                        <DataDisplay label="Action Link" value={<a href={selectedNotification.actionLink} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">Go to relevant section</a>} />
                    )}
                </Modal>
            )}
        </SectionCard>
    );
};

export default NotificationsCenter;