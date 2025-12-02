```typescript
import React, from 'react';
import { AIContext, IAIContext, Recommendation, AgentStatus, AITask } from '../../context/AIContextProvider';

// region: Icon Components
const IconBell: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);
const IconClose: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const IconInfo: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const IconCheckCircle: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const IconWarning: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);
const IconXCircle: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const IconLightBulb: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.93 6.93l-.707.707M12 21a9 9 0 110-18 9 9 0 010 18zm0 0v-2" />
    </svg>
);
const IconCode: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l-4 4-4-4m-4 4l4 4-4 4" />
    </svg>
);
// endregion: Icon Components

// region: Types and Mappers
type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'recommendation' | 'audit' | 'agent';
interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: Date;
    isRead: boolean;
    autoDismiss: boolean;
    actions: { label: string; onClick: () => void; }[];
    sourceEvent?: any;
}

const getNotificationIcon = (type: NotificationType) => {
    const iconProps = { className: "h-6 w-6" };
    switch (type) {
        case 'success': return <IconCheckCircle {...iconProps} />;
        case 'warning': return <IconWarning {...iconProps} />;
        case 'error': return <IconXCircle {...iconProps} />;
        case 'recommendation': return <IconLightBulb {...iconProps} />;
        case 'audit': return <IconBell {...iconProps} />;
        case 'agent': return <IconCode {...iconProps} />;
        case 'info':
        default: return <IconInfo {...iconProps} />;
    }
};

const getNotificationColors = (type: NotificationType) => {
    switch (type) {
        case 'success': return 'bg-green-500 border-green-600 text-white';
        case 'warning': return 'bg-yellow-500 border-yellow-600 text-black';
        case 'error': return 'bg-red-500 border-red-600 text-white';
        case 'recommendation': return 'bg-blue-500 border-blue-600 text-white';
        case 'audit': return 'bg-gray-500 border-gray-600 text-white';
        case 'agent': return 'bg-purple-500 border-purple-600 text-white';
        case 'info':
        default: return 'bg-gray-700 border-gray-600 text-gray-200';
    }
};

const mapEventToNotification = (
    event: { type: string; payload: any; timestamp: Date },
    aiContext: IAIContext
): Notification | null => {
    const base = {
        id: `evt-${Date.now()}-${Math.random()}`,
        timestamp: event.timestamp,
        isRead: false,
        actions: [],
        sourceEvent: event
    };

    switch (event.type) {
        case 'context_error':
            return { ...base, type: 'error', title: 'System Error', message: event.payload.message, autoDismiss: false };
        case 'agent_task_execution_completed': {
            const task = event.payload as AITask;
            const isSuccess = task.status === 'completed';
            return {
                ...base,
                type: isSuccess ? 'success' : 'error',
                title: `Task ${isSuccess ? 'Completed' : 'Failed'}`,
                message: `Agent ${task.assignedAgentId} finished task: "${task.name}".`,
                autoDismiss: true,
                agent: true
            };
        }
        case 'threat_detection_scan_completed':
            return {
                ...base,
                type: event.payload.overallLevel === 'Low' ? 'info' : 'warning',
                title: 'Threat Scan Complete',
                message: `Scan finished. Overall threat level: ${event.payload.overallLevel}.`,
                autoDismiss: true,
                audit: true
            };
        case 'recommendations_generated':
            const rec = (event.payload.recommendations as Recommendation[])[0];
            return rec ? {
                ...base,
                type: 'recommendation',
                title: `New Recommendation: ${rec.title}`,
                message: rec.description,
                autoDismiss: false,
                actions: [
                    { label: 'Dismiss', onClick: () => aiContext.dismissRecommendation(event.payload.userId, rec.id) }
                ]
            } : null;
        case 'context_initialized':
            return { ...base, type: 'success', title: 'System Online', message: 'AI Context initialized successfully.', autoDismiss: true };
        case 'agent_creation_started':
             return { ...base, type: 'info', title: 'Agent Creation', message: `Agent "${event.payload.name}" is being created.`, autoDismiss: true, agent: true };
        default:
            return null;
    }
};
// endregion: Types and Mappers

// region: Sub-components
const NotificationToast: React.FC<{ notification: Notification; onDismiss: (id: string) => void }> = ({ notification, onDismiss }) => {
    useEffect(() => {
        if (notification.autoDismiss) {
            const timer = setTimeout(() => {
                onDismiss(notification.id);
            }, 7000);
            return () => clearTimeout(timer);
        }
    }, [notification, onDismiss]);

    const colors = getNotificationColors(notification.type);

    return (
        <div className={`w-full max-w-sm rounded-lg shadow-2xl pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden transition-all duration-300 ease-in-out transform animate-toast-in ${colors}`}>
            <div className="p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                    </div>
                    <div className="ml-3 w-0 flex-1 pt-0.5">
                        <p className="text-sm font-bold">{notification.title}</p>
                        <p className="mt-1 text-sm opacity-90">{notification.message}</p>
                        {notification.actions.length > 0 && (
                             <div className="mt-2 flex space-x-2">
                                {notification.actions.map((action, i) => (
                                    <button key={i} onClick={action.onClick} className="text-xs font-medium px-2 py-1 bg-black/20 rounded hover:bg-black/40">
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="ml-4 flex-shrink-0 flex">
                        <button onClick={() => onDismiss(notification.id)} className="inline-flex rounded-md p-1 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-white">
                            <span className="sr-only">Close</span>
                            <IconClose className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
// endregion: Sub-components

export const SystemNotificationCenter: React.FC = () => {
    const aiContext = useContext(AIContext);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [toasts, setToasts] = useState<Notification[]>([]);
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    const addNotification = useCallback((notification: Notification) => {
        setNotifications(prev => [notification, ...prev].slice(0, 100)); // Keep max 100 historical
        setToasts(prev => [...prev, notification]);
    }, []);

    useEffect(() => {
        if (!aiContext) return;

        const handleEvent = (event: { type: string; payload: any; timestamp: Date }) => {
            const notification = mapEventToNotification(event, aiContext);
            if (notification) {
                addNotification(notification);
            }
        };
        
        // This is a simplified subscription model. A real app might subscribe to many more events.
        const eventTypesToWatch = [
            'context_error', 'agent_task_execution_completed', 'threat_detection_scan_completed',
            'recommendations_generated', 'context_initialized', 'agent_creation_started'
        ];
        
        let unsubscribers: (() => void)[] = [];

        const setupSubscriptions = async () => {
            for (const eventType of eventTypesToWatch) {
                const unsubscribe = await aiContext.subscribeToAIEvents(eventType, handleEvent);
                unsubscribers.push(unsubscribe);
            }
        };

        setupSubscriptions();

        return () => {
            unsubscribers.forEach(unsub => unsub());
        };
    }, [aiContext, addNotification]);
    
    const handleDismissToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(n => n.id !== id));
    }, []);

    const handleMarkAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }, []);

    const handleMarkAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }, []);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <>
            {/* Bell Icon Trigger */}
            <div className="fixed top-5 right-5 z-50">
                <button
                    onClick={() => setIsPanelOpen(!isPanelOpen)}
                    className="relative p-3 bg-gray-800 rounded-full text-gray-300 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500"
                >
                    <IconBell className="h-6 w-6" />
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 block h-4 w-4 transform -translate-y-1/2 translate-x-1/2 rounded-full ring-2 ring-gray-800 bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                            {unreadCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Notification Toasts Container */}
            <div aria-live="assertive" className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-[100]">
                <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
                    {toasts.map((toast) => (
                        <NotificationToast key={toast.id} notification={toast} onDismiss={handleDismissToast} />
                    ))}
                </div>
            </div>

            {/* Notification Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-900/95 backdrop-blur-sm shadow-2xl z-[90] transform transition-transform duration-300 ease-in-out ${
                    isPanelOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-4 border-b border-gray-700">
                        <h2 className="text-xl font-semibold text-white">Notifications</h2>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={handleMarkAllAsRead}
                                className="text-sm text-cyan-400 hover:text-cyan-300 disabled:text-gray-500"
                                disabled={unreadCount === 0}
                            >
                                Mark all as read
                            </button>
                            <button onClick={() => setIsPanelOpen(false)} className="text-gray-400 hover:text-white">
                                <IconClose className="h-6 w-6" />
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                <p>No notifications yet.</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-gray-800">
                                {notifications.map(n => (
                                    <li key={n.id} className={`p-4 hover:bg-gray-800/50 ${n.isRead ? 'opacity-60' : ''}`} onClick={() => handleMarkAsRead(n.id)}>
                                        <div className="flex items-start space-x-3">
                                            <div className={`flex-shrink-0 ${getNotificationColors(n.type).split(' ')[2]}`}>
                                                {getNotificationIcon(n.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-white">{n.title}</p>
                                                <p className="text-sm text-gray-400 mt-1">{n.message}</p>
                                                <p className="text-xs text-gray-500 mt-2">{new Date(n.timestamp).toLocaleString()}</p>
                                            </div>
                                            {!n.isRead && <div className="h-2.5 w-2.5 bg-cyan-500 rounded-full mt-1.5"></div>}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};
```