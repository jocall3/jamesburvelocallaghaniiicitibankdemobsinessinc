import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useAIContext, RealtimeDataStreams, InteractionMode, AIModelProvider } from '@/context/AIContext'; // Assuming path to AIContext
import {
    AIWorklogEntry,
    AILogLevel,
    DigitalTwinSensorData
} from '@/context/AIContext'; // Importing necessary types

// --- Mock UI Components & Icons (Assuming a standard UI kit structure) ---

interface CardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
    footer?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-700 ${className}`}>
        <h3 className="text-xl font-bold text-cyan-400 mb-4 border-b border-gray-700 pb-2">{title}</h3>
        {children}
    </div>
);

const IconPlay = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} className={`w-5 h-5 ${props.className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconStop = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} className={`w-5 h-5 ${props.className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 10h6v4H9z" /></svg>;
const IconPlus = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} className={`w-5 h-5 ${props.className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const IconSettings = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} className={`w-5 h-5 ${props.className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const IconZap = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} className={`w-5 h-5 ${props.className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;


// --- Component Implementations ---

/**
 * Interface to manage internal subscriptions derived from external streams
 */
interface ActiveSubscription {
    streamId: string;
    unsubscribe: () => void;
    lastData: any;
    dataLog: { timestamp: Date; value: any }[];
}

const MAX_LOG_ENTRIES = 10;

const StreamsDashboardPage: React.FC = () => {
    const { state, streamRealtimeData, publishAIEvent, setError } = useAIContext();
    const { realtimeDataStreams } = state;

    // Local state to hold the active subscription handles (unsubscribe functions) and logs
    const [subscriptions, setSubscriptions] = useState<Record<string, ActiveSubscription>>({});
    const [newStreamConfig, setNewStreamConfig] = useState({ id: '', dataType: 'numeric', source: 'simulated_sensor' });
    const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

    // Effect to clean up subscriptions when the component unmounts
    useEffect(() => {
        return () => {
            Object.values(subscriptions).forEach(sub => sub.unsubscribe());
        };
    }, [subscriptions]);

    const handleStartStream = useCallback((streamId: string, dataType: string, source: string) => {
        if (subscriptions[streamId]) {
            console.warn(`Stream ${streamId} already active.`);
            return;
        }

        const handler = (data: any) => {
            setSubscriptions(prev => {
                const existing = prev[streamId];
                if (!existing) return prev;

                const newLog = [...existing.dataLog, { timestamp: new Date(), value: data.value }];
                if (newLog.length > MAX_LOG_ENTRIES) newLog.shift();

                // Simple check for anomaly simulation
                if (dataType === 'numeric' && typeof data.value === 'number' && data.value > 90) {
                    publishAIEvent('DATA_STREAM_ANOMALY', { streamId, value: data.value, severity: 'Warning' });
                }

                return {
                    ...prev,
                    [streamId]: {
                        ...existing,
                        lastData: data,
                        dataLog: newLog,
                    }
                };
            });
        };

        try {
            const unsubscribe = streamRealtimeData(streamId, handler);
            
            // Initial setup for the subscription object
            setSubscriptions(prev => ({
                ...prev,
                [streamId]: {
                    streamId,
                    unsubscribe,
                    lastData: { timestamp: new Date(), stream: streamId, value: 'Awaiting data...' },
                    dataLog: []
                }
            }));

            // Publish initialization event if the stream wasn't in the global state already (simulating connection setup)
            if (!realtimeDataStreams[streamId]) {
                publishAIEvent('STREAM_CONNECT_ATTEMPT', { streamId, status: 'Connecting' });
            }
            
        } catch (error) {
            setError(`Failed to subscribe to stream ${streamId}: ${error}`);
            publishAIEvent('STREAM_CONNECT_FAILED', { streamId, error: String(error) });
        }
    }, [subscriptions, streamRealtimeData, publishAIEvent, realtimeDataStreams, setError]);

    const handleStopStream = useCallback((streamId: string) => {
        const subscription = subscriptions[streamId];
        if (subscription) {
            subscription.unsubscribe();
            setSubscriptions(prev => {
                const newState = { ...prev };
                delete newState[streamId];
                return newState;
            });
            publishAIEvent('STREAM_STOPPED', { streamId });
        }
    }, [subscriptions, publishAIEvent]);
    
    // Auto-start any streams currently marked as 'active' in the global state that aren't locally subscribed
    useEffect(() => {
        Object.entries(realtimeDataStreams).forEach(([id, stream]) => {
            if (stream.isActive && !subscriptions[id]) {
                // If stream is active in global state but not in local subscriptions, start it.
                // We use mock details here since the global state might not contain full details needed by handleStartStream,
                // but streamRealtimeData usually handles connection based on ID.
                handleStartStream(id, stream.dataType, stream.source);
            }
        });
    }, [realtimeDataStreams, subscriptions, handleStartStream]);


    const StreamCard: React.FC<{ streamId: string; config: RealtimeDataStreams[string] }> = ({ streamId, config }) => {
        const sub = subscriptions[streamId];
        const isConnected = !!sub;

        const renderLog = () => (
            <div className="mt-3 h-24 overflow-y-auto bg-gray-900 p-2 rounded text-xs font-mono text-gray-400">
                {sub?.dataLog.length ? (
                    sub.dataLog.slice().reverse().map((entry, index) => (
                        <p key={index} className="truncate">
                            [{entry.timestamp.toLocaleTimeString()}] {JSON.stringify(entry.value)}
                        </p>
                    ))
                ) : (
                    <p className="text-gray-600">No data received yet or stream is stopped.</p>
                )}
            </div>
        );

        return (
            <Card title={`Stream: ${streamId}`}>
                <div className="text-sm space-y-2 text-gray-300">
                    <p><strong>Source:</strong> <span className="text-cyan-300">{config.source}</span></p>
                    <p><strong>Data Type:</strong> {config.dataType}</p>
                    <p><strong>Last Update:</strong> {new Date(config.lastUpdate).toLocaleTimeString()}</p>
                    <p><strong>Throughput:</strong> {config.throughputKbps} KB/s</p>
                    <div className={`flex items-center space-x-2 ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
                        <IconZap className={isConnected ? 'animate-pulse' : ''} />
                        <p><strong>Status:</strong> {isConnected ? 'Active (Streaming)' : 'Inactive (Monitored)'}</p>
                    </div>

                    <div className="pt-2 border-t border-gray-700">
                        <p className="font-semibold mt-2">Latest Data Point:</p>
                        <p className="font-mono text-xs bg-gray-700 p-1 rounded overflow-x-auto whitespace-nowrap">
                            {isConnected && sub?.lastData ? JSON.stringify(sub.lastData) : 'N/A'}
                        </p>
                        {renderLog()}
                    </div>
                </div>

                <div className="mt-4 flex justify-end space-x-3 border-t border-gray-700 pt-4">
                    {isConnected ? (
                        <button
                            onClick={() => handleStopStream(streamId)}
                            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition duration-150"
                        >
                            <IconStop /> <span>Stop Stream</span>
                        </button>
                    ) : (
                        <button
                            onClick={() => handleStartStream(streamId, config.dataType, config.source)}
                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition duration-150"
                            disabled={config.isActive} // Disable if it's active but we failed to subscribe locally (avoid loop)
                        >
                            <IconPlay /> <span>Start Stream</span>
                        </button>
                    )}
                    <button
                        onClick={() => console.log(`Configuring ${streamId}`)}
                        className="flex items-center space-x-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm font-medium transition duration-150"
                    >
                        <IconSettings />
                    </button>
                </div>
            </Card>
        );
    };

    const StreamConfigModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
        const { syncWithExternalDataSource } = useAIContext();

        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            if (!newStreamConfig.id) {
                alert("Stream ID is required.");
                return;
            }

            try {
                // Simulate creating a new stream configuration and syncing/registering it globally
                await syncWithExternalDataSource(newStreamConfig.id, {
                    dataType: newStreamConfig.dataType,
                    source: newStreamConfig.source,
                    isActive: false // Starts inactive, user must activate manually
                });
                
                // Manually trigger the subscription logic if we want to immediately connect
                // handleStartStream(newStreamConfig.id, newStreamConfig.dataType, newStreamConfig.source);

                alert(`Stream ${newStreamConfig.id} configured successfully!`);
                setNewStreamConfig({ id: '', dataType: 'numeric', source: 'simulated_sensor' });
                onClose();
            } catch (error) {
                alert(`Error configuring stream: ${error}`);
            }
        };

        if (!isOpen) return null;

        return (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
                <div className="bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full" onClick={e => e.stopPropagation()}>
                    <h3 className="text-2xl p-6 border-b border-gray-700 text-white">Configure New Stream</h3>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4 text-gray-300">
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Stream ID (Unique)</label>
                            <input
                                type="text"
                                value={newStreamConfig.id}
                                onChange={e => setNewStreamConfig(p => ({ ...p, id: e.target.value.toLowerCase().replace(/\s/g, '-') }))}
                                required
                                className="mt-1 block w-full bg-gray-700/50 p-3 border border-gray-600 rounded-lg focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Data Type</label>
                            <select
                                value={newStreamConfig.dataType}
                                onChange={e => setNewStreamConfig(p => ({ ...p, dataType: e.target.value }))}
                                className="mt-1 block w-full bg-gray-700/50 p-3 border border-gray-600 rounded-lg focus:ring-cyan-500 focus:border-cyan-500"
                            >
                                <option value="numeric">Numeric (e.g., Sensor Readings)</option>
                                <option value="string">String (e.g., Log Messages)</option>
                                <option value="json">JSON (e.g., Structured Events)</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400">Data Source</label>
                            <input
                                type="text"
                                value={newStreamConfig.source}
                                onChange={e => setNewStreamConfig(p => ({ ...p, source: e.target.value }))}
                                placeholder="e.g., simulated_iot_sensor"
                                required
                                className="mt-1 block w-full bg-gray-700/50 p-3 border border-gray-600 rounded-lg focus:ring-cyan-500 focus:border-cyan-500"
                            />
                        </div>
                        <div className="flex justify-end space-x-3 pt-4">
                            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 rounded-lg border border-gray-600 hover:bg-gray-700">
                                Cancel
                            </button>
                            <button type="submit" className="px-4 py-2 text-sm font-medium bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 flex items-center space-x-2">
                                <IconPlus /> <span>Register & Monitor</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    const totalStreams = Object.keys(realtimeDataStreams).length;
    const connectedStreams = Object.keys(subscriptions).length;

    return (
        <div className="min-h-screen p-8 bg-gray-900 text-white">
            <h1 className="text-4xl font-extrabold mb-8 border-b border-gray-700 pb-3">Real-Time Data Streams Monitoring</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card title="Total Configured Streams" className="bg-blue-900/30 border-blue-700">
                    <p className="text-5xl font-extrabold text-blue-300">{totalStreams}</p>
                </Card>
                <Card title="Active Subscriptions" className="bg-green-900/30 border-green-700">
                    <p className="text-5xl font-extrabold text-green-300">{connectedStreams}</p>
                </Card>
                <Card title="Data Throughput (Avg)" className="bg-yellow-900/30 border-yellow-700">
                    <p className="text-5xl font-extrabold text-yellow-300">{state.telemetryDashboard.activeStreams > 0 ? state.telemetryDashboard.activeStreams * 5 : 0} <span className="text-xl">KB/s</span></p>
                    <p className='text-sm text-gray-400 mt-2'>{state.telemetryDashboard.activeStreams} Active Telemetry Streams</p>
                </Card>
            </div>

            <div className="flex justify-end mb-6">
                <button
                    onClick={() => setIsConfigModalOpen(true)}
                    className="flex items-center space-x-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-lg font-semibold shadow-lg transition duration-200"
                >
                    <IconPlus /> <span>Configure New Stream</span>
                </button>
            </div>

            <h2 className="text-3xl font-bold mb-6 text-gray-200">Stream Registry ({totalStreams})</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {totalStreams === 0 ? (
                    <p className="text-gray-500 col-span-full text-center p-10 bg-gray-800 rounded-xl">
                        No real-time data streams are currently configured in the registry.
                    </p>
                ) : (
                    Object.entries(realtimeDataStreams).map(([streamId, config]) => (
                        <StreamCard key={streamId} streamId={streamId} config={config} />
                    ))
                )}
            </div>

            <StreamConfigModal
                isOpen={isConfigModalOpen}
                onClose={() => setIsConfigModalOpen(false)}
            />
        </div>
    );
};

export default StreamsDashboardPage;
```