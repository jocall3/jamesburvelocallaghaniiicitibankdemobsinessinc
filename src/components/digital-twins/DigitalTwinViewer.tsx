import React, { useContext, useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../Card';
import { AIContext } from '../../../../context/AIContext';
import { DigitalTwinSensorData, DigitalTwinSensorData as SensorData, DigitalTwin, AIModelType, PerformanceMetric } from '../../../../context/AIContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { formatCurrency, formatDate } from '../../../../utils/dataUtils'; // Assuming these utilities are accessible
import { IconEye, IconClock, IconCurrencyDollar, IconShare, IconTerminal, IconAlertTriangle, IconCheckCircle } from '../../../Icons'; // Assuming custom icon components are available

// Mock utility component for status badge (placeholder for clarity)
const StatusBadge: React.FC<{ status: 'normal' | 'warning' | 'critical' }> = ({ status }) => {
    let colorClasses = '';
    switch (status) {
        case 'normal':
            colorClasses = 'bg-green-600 text-white';
            break;
        case 'warning':
            colorClasses = 'bg-yellow-500 text-gray-900';
            break;
        case 'critical':
            colorClasses = 'bg-red-600 text-white';
            break;
    }
    return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${colorClasses}`}>
            {status.toUpperCase()}
        </span>
    );
};

interface SensorDataPoint {
    timestamp: number; // Unix timestamp for chart simplicity
    value: number | string | boolean;
    status: 'normal' | 'warning' | 'critical';
}

interface SensorChartProps {
    sensorId: string;
    data: SensorDataPoint[];
    unit: string;
    thresholds: { warning: number; critical: number };
    dataType: string;
}

const SensorHistoryChart: React.FC<SensorChartProps> = ({ sensorId, data, unit, thresholds, dataType }) => {
    // Prepare data for Recharts, filtering numerical data only for line charts
    const chartData = useMemo(() => {
        if (typeof data[0]?.value === 'number') {
            return data.map(d => ({
                time: new Date(d.timestamp).toLocaleTimeString(),
                value: d.value as number,
                isWarning: (d.value as number) > thresholds.warning,
                isCritical: (d.value as number) > thresholds.critical,
            }));
        }
        return [];
    }, [data, thresholds]);

    const renderCustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length && typeof payload[0].payload.value === 'number') {
            const point = payload[0].payload;
            return (
                <div className="p-3 bg-gray-800 border border-gray-600 rounded shadow-lg text-sm">
                    <p className="text-cyan-400 font-bold">{label}</p>
                    <p className="text-white">Value: <span className="font-semibold">{point.value.toFixed(2)} {unit}</span></p>
                    <p className={`mt-1 ${point.isCritical ? 'text-red-400' : point.isWarning ? 'text-yellow-400' : 'text-green-400'}`}>
                        Status: {point.isCritical ? 'Critical' : point.isWarning ? 'Warning' : 'Normal'}
                    </p>
                </div>
            );
        }
        return null;
    };

    if (chartData.length === 0) {
        return <div className="text-center p-4 text-gray-500">No historical numerical data available for {dataType}.</div>;
    }

    return (
        <div className="h-64 w-full">
            <h4 className="text-md font-semibold mb-2 text-white">{dataType} Trend ({unit})</h4>
            <ResponsiveContainer width="100%" height="90%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="time" stroke="#9ca3af" interval={Math.floor(chartData.length / 5)} tick={{ fontSize: 10 }} />
                    <YAxis stroke="#9ca3af" domain={['dataMin - (dataMax * 0.1)', 'dataMax + (dataMax * 0.1)']} tick={{ fontSize: 10 }} />
                    <Tooltip content={renderCustomTooltip} />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#0ea5e9"
                        strokeWidth={2}
                        dot={false}
                        name={sensorId}
                    />
                    {/* Warning Threshold Line */}
                    {thresholds.warning > 0 && (
                        <Line
                            type="monotone"
                            dataKey="isWarning"
                            stroke="#f59e0b"
                            strokeWidth={1}
                            dot={false}
                            name="Warning"
                            strokeDasharray="5 5"
                            data={chartData.map(d => d.isWarning ? { ...d, isWarning: d.value } : { ...d, isWarning: undefined })}
                            activeDot={false}
                        />
                    )}
                    {/* Critical Threshold Line */}
                    {thresholds.critical > 0 && (
                        <Line
                            type="monotone"
                            dataKey="isCritical"
                            stroke="#ef4444"
                            strokeWidth={1}
                            dot={false}
                            name="Critical"
                            strokeDasharray="3 3"
                            data={chartData.map(d => d.isCritical ? { ...d, isCritical: d.value } : { ...d, isCritical: undefined })}
                            activeDot={false}
                        />
                    )}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};


const PredictiveAlerts: React.FC<{ alerts: any[] }> = ({ alerts }) => {
    if (!alerts || alerts.length === 0) {
        return (
            <div className="p-4 bg-green-800/30 border border-green-700 rounded-lg text-sm text-green-300 flex items-center space-x-2">
                <IconCheckCircle className="w-5 h-5" />
                <span>No immediate predictive maintenance alerts detected. System health is nominal.</span>
            </div>
        );
    }

    return (
        <div className="p-4 bg-red-900/40 border border-red-700 rounded-lg space-y-3">
            <h4 className="text-lg font-bold text-red-300 flex items-center space-x-2">
                <IconAlertTriangle className="w-5 h-5" />
                <span>Critical Predictive Maintenance Alerts ({alerts.length})</span>
            </h4>
            <ul className="space-y-2 text-sm">
                {alerts.slice(0, 3).map((alert: any, index: number) => (
                    <li key={index} className="border-b border-red-800 pb-1 last:border-b-0">
                        <span className="font-semibold text-white">{alert.sensorId} ({alert.location}):</span> {alert.predictionSummary || "Component failure highly likely within 7 days."}
                        <span className="text-xs ml-2 text-red-400">(Predicted Failure at {formatDate(alert.failureTime || new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000))})</span>
                    </li>
                ))}
            </ul>
            {alerts.length > 3 && <p className="text-xs text-red-400 mt-2">And {alerts.length - 3} more alerts...</p>}
        </div>
    );
};

interface TwinDetailProps {
    twinId: string;
}

const DigitalTwinViewer: React.FC<TwinDetailProps> = ({ twinId }) => {
    const { state, getDigitalTwinStatus, getSystemPerformanceMetrics, getRecommendations, getModelConfig } = useContext(AIContext) as IAIContext; // Cast needed for advanced context usage
    const twin = state.digitalTwinRegistry[twinId];

    const [currentSensor, setCurrentSensor] = useState<keyof typeof twin?.sensorData[0] | null>(null);
    const [sensorHistoryData, setSensorHistoryData] = useState<SensorDataPoint[]>([]);
    const [loading, setLoading] = useState(true);

    // Derive core twin status and metadata
    const twinState = twin ? twin : { currentStatus: 'unknown', assetType: 'Unknown Asset', lastDataSync: new Date(), predictiveMaintenanceAlerts: [] };
    const primaryModelId = twinState.assetType === 'Turbine' ? state.currentUserPreferences.preferredModels[AIModelType.Predictive] : state.currentUserPreferences.preferredModels[AIModelType.TimeSeries];
    const primaryModelConfig = primaryModelId ? getModelConfig(primaryModelId) : undefined;

    // Mock data generation and simulation effect
    useEffect(() => {
        if (!twin) {
            setLoading(false);
            return;
        }
        setLoading(true);
        const mockSensorData: SensorDataPoint[] = [];
        const sensorKeys: (keyof DigitalTwinSensorData)[] = ['temperature', 'pressure', 'vibration', 'power_consumption'];

        // Simulate generating historical data for the first sensor type found
        const firstNumericSensorKey: keyof typeof twin.sensorData[0] = twin.sensorData.length > 0 && typeof twin.sensorData[0].value === 'number' ? (twin.sensorData[0].dataType as keyof typeof twin.sensorData[0]) : 'temperature';
        
        const initialSensorHistory: SensorDataPoint[] = [];
        let mockTimestamp = Date.now() - 3600000; // Start 1 hour ago

        for (let i = 0; i < 20; i++) {
            mockTimestamp += 180000; // 3 minute intervals
            const baseTemp = 30 + Math.sin(i * 0.5) * 5 + (Math.random() * 2 - 1);
            const tempValue = baseTemp + (Math.random() * 0.5);
            const status = tempValue > 38 ? 'critical' : tempValue > 35 ? 'warning' : 'normal';

            initialSensorHistory.push({
                timestamp: mockTimestamp,
                value: tempValue,
                status: status,
            });
        }

        setSensorHistoryData(initialSensorHistory);
        setCurrentSensor(firstNumericSensorKey as keyof typeof twin.sensorData[0]);
        setLoading(false);
    }, [twinId, twin]);

    // Simulating realtime updates (for demonstration)
    useEffect(() => {
        if (!twin || loading) return;

        const interval = setInterval(() => {
            if (sensorHistoryData.length > 0 && currentSensor && twin.sensorData[0]?.dataType) {
                const lastPoint = sensorHistoryData[sensorHistoryData.length - 1];
                const lastTime = typeof lastPoint.timestamp === 'number' ? lastPoint.timestamp : lastPoint.timestamp.getTime();
                
                if (typeof lastPoint.value === 'number') {
                    const lastValue = lastPoint.value;
                    const baseTemp = 30 + Math.sin((Date.now() / 100000) * 0.5) * 5;
                    const newValue = baseTemp + (Math.random() * 0.5);
                    const newStatus = newValue > 38 ? 'critical' : newValue > 35 ? 'warning' : 'normal';

                    const newPoint: SensorDataPoint = {
                        timestamp: Date.now(),
                        value: newValue,
                        status: newStatus,
                    };
                    
                    // Update sensor history (keep it brief for demo)
                    setSensorHistoryData(prev => [...prev.slice(prev.length > 19 ? 1 : 0), newPoint]);
                }
            }
        }, 5000); // Update every 5 seconds

        return () => clearInterval(interval);
    }, [twin, loading, sensorHistoryData, currentSensor]);


    if (loading) {
        return <Card title="Digital Twin Viewer"><div className="text-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500 inline-block"></div><p className="text-gray-400 mt-2">Loading Twin Data...</p></div></Card>;
    }

    if (!twin) {
        return <Card title="Digital Twin Viewer"><p className="text-red-400">Digital Twin ID {twinId} not found in registry.</p></Card>;
    }

    const numericSensors = twin.sensorData.filter(s => typeof s.value === 'number');
    const primarySensor = numericSensors.find(s => s.dataType === currentSensor as string) || numericSensors[0];
    const alerts = twin.predictiveMaintenanceAlerts || [];

    const kpiData = useMemo(() => {
        const lastData = twin.sensorData.find(s => s.sensorId === primarySensor?.sensorId);
        const lastSync = twin.lastDataSync;
        const lastReadingTime = lastData ? new Date(lastData.timestamp).getTime() : 0;
        const isOutOfDate = Date.now() - lastReadingTime > 15 * 60 * 1000; // Older than 15 mins

        return [
            { label: 'Asset Type', value: twin.assetType, icon: IconShare },
            { label: 'Status', value: twin.currentStatus || 'Unknown', icon: StatusBadge, status: twin.currentStatus === 'operational' ? 'normal' : twin.currentStatus === 'warning' ? 'warning' : 'critical' },
            { label: 'Last Sync', value: isOutOfDate ? 'STALE' : formatDate(lastSync).split(',')[0], icon: IconClock, color: isOutOfDate ? 'text-red-400' : 'text-green-400' },
            { label: 'Model Used', value: primaryModelConfig?.name || 'N/A', icon: IconTerminal, color: primaryModelConfig ? 'text-cyan-400' : 'text-gray-400' },
        ];
    }, [twin, primarySensor, primaryModelConfig]);

    const SensorStatusPieData = useMemo(() => {
        const counts = twin.sensorData.reduce((acc, s) => {
            const status = s.status || 'unknown';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(counts).map(([status, count], index) => ({
            name: status,
            value: count,
            color: status === 'normal' ? '#10b981' : status === 'warning' ? '#f59e0b' : status === 'critical' ? '#ef4444' : '#4b5563',
        }));
    }, [twin.sensorData]);

    return (
        <div className="space-y-6">
            <Card title={`Digital Twin: ${twin.twinId} (${twin.assetType})`}>
                <div className="grid grid-cols-4 gap-4 mb-4">
                    {kpiData.map((kpi, index) => (
                        <div key={index} className="bg-gray-700/50 p-3 rounded-lg shadow flex flex-col justify-between min-h-[100px]">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-300">{kpi.label}</span>
                                {kpi.icon === StatusBadge ? (
                                    <StatusBadge status={kpi.status} />
                                ) : kpi.icon && <kpi.icon className={`w-4 h-4 ${kpi.color || 'text-cyan-400'}`} />}
                            </div>
                            <p className={`text-2xl font-bold mt-2 ${kpi.color || 'text-white'}`}>
                                {typeof kpi.value === 'string' ? kpi.value : (typeof kpi.value === 'number' ? kpi.value.toFixed(2) : kpi.value)}
                            </p>
                        </div>
                    ))}
                </div>

                <PredictiveAlerts alerts={alerts} />
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* COLUMN 1: Sensor Data Overview & Status Pie */}
                <div className="lg:col-span-1 space-y-6">
                    <Card title="Sensor Status Distribution">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={SensorStatusPieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    fill="#8884d8"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                >
                                    {SensorStatusPieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} formatter={(value: number, name: string) => [`${value} sensors`, name]} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Card>

                    <Card title="Active Sensor List">
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {twin.sensorData.map((s: DigitalTwinSensorData) => (
                                <div
                                    key={s.sensorId}
                                    className={`p-2 rounded-md cursor-pointer transition duration-150 ${currentSensor === s.sensorId ? 'bg-cyan-700/50 border border-cyan-400' : 'hover:bg-gray-700 border border-gray-800'}`}
                                    onClick={() => {
                                        setCurrentSensor(s.sensorId as keyof typeof twin.sensorData[0]);
                                        // In a real app, loading historical data for the selected sensor would happen here
                                        if (typeof s.value === 'number') {
                                            // Re-simulate history for the newly selected sensor type based on current twin's mock data structure
                                            const newHistory: SensorDataPoint[] = (sensorHistoryData.length > 0 ? sensorHistoryData : []).map(d => ({
                                                timestamp: d.timestamp,
                                                value: Math.max(10, (d.value as number) + (Math.random() - 0.5) * 5), // Simulate drift
                                                status: (Math.random() > 0.9) ? 'critical' : (Math.random() > 0.7 ? 'warning' : 'normal')
                                            }));
                                            setSensorHistoryData(newHistory);
                                        } else {
                                            setSensorHistoryData([]); // No chart for non-numeric data
                                        }
                                    }}
                                >
                                    <div className="flex justify-between items-center">
                                        <span className="font-medium text-white text-sm">{s.sensorId} ({s.dataType})</span>
                                        <StatusBadge status={s.status || 'normal'} />
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">Reading: {typeof s.value === 'number' ? `${s.value.toFixed(2)} ${s.unit}` : String(s.value)}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* COLUMN 2 & 3: Primary Sensor History and Performance Metrics */}
                <div className="lg:col-span-2 space-y-6">
                    {primarySensor && (
                        <Card title={`Primary Sensor Data: ${primarySensor.sensorId} History`}>
                            {typeof primarySensor.value === 'number' ? (
                                <SensorHistoryChart
                                    sensorId={primarySensor.sensorId}
                                    data={sensorHistoryData as SensorDataPoint[]}
                                    unit={primarySensor.unit}
                                    thresholds={{ warning: primarySensor.thresholds.warning, critical: primarySensor.thresholds.critical }}
                                    dataType={primarySensor.dataType}
                                />
                            ) : (
                                <div className="h-64 flex items-center justify-center bg-gray-800 rounded">
                                    <p className="text-gray-400">Primary data type "{primarySensor.dataType}" is non-numeric and not visualized in the main chart.</p>
                                </div>
                            )}
                        </Card>
                    )}

                    <Card title="AI Model Performance Context">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <p className="text-sm text-gray-400">Model Assigned ({AIModelType[primaryModelConfig?.type || 0]})</p>
                                <p className="text-lg font-bold text-cyan-400">{primaryModelConfig?.name || 'No Specific Model Assigned'}</p>
                                {primaryModelConfig && (
                                    <p className="text-xs text-gray-500 mt-1">Latency P90: {primaryModelConfig.latencyMs.p90}ms</p>
                                )}
                            </div>
                            <div className="p-3 bg-gray-800 rounded-lg">
                                <p className="text-sm text-gray-400">Cost Estimation (per 1000 units)</p>
                                {primaryModelConfig ? (
                                    <p className="text-lg font-bold text-yellow-400">
                                        {formatCurrency(primaryModelConfig.costPerToken.output * 1000)}
                                    </p>
                                ) : (
                                    <p className="text-lg font-bold text-gray-400">N/A</p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">Model Context: {primaryModelConfig?.maxContextLength || 'N/A'} tokens</p>
                            </div>
                        </div>
                        <div className="mt-4">
                            <h5 className="text-sm font-semibold text-white mb-2">Recent AI Performance Metrics (Last 1 Hour)</h5>
                            <PerformanceMetricsHistory modelId={primaryModelConfig?.id || 'default-perf-source'} />
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

// Placeholder for a detailed metric history chart, using mock data tied to the model context
const PerformanceMetricsHistory: React.FC<{ modelId: string }> = ({ modelId }) => {
    const { state } = useContext(AIContext) as IAIContext;
    
    const mockData = useMemo(() => {
        const baseMetrics = state.systemPerformance.filter(m => m.entityId === modelId && m.metricName === 'LLM_Latency' && m.timestamp > new Date(Date.now() - 3600000));
        
        if (baseMetrics.length > 0) return baseMetrics.map(m => ({ time: new Date(m.timestamp).toLocaleTimeString(), latency: m.value }));

        // Generate mock data if none exists
        const data = [];
        let lastLatency = 150;
        for (let i = 0; i < 12; i++) {
            lastLatency = lastLatency + (Math.random() - 0.5) * 30;
            lastLatency = Math.max(50, Math.min(300, lastLatency));
            data.push({
                time: new Date(Date.now() - (12 - i) * 300000).toLocaleTimeString(), // 5 minute intervals
                latency: lastLatency,
            });
        }
        return data;
    }, [modelId, state.systemPerformance]);

    return (
        <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockData} margin={{ top: 10, right: 0, left: -30, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#4b5563" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#4b5563" tick={{ fontSize: 10 }} domain={[50, 'auto']} unit="ms" />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} formatter={(value: number) => [`${value.toFixed(1)} ms`, 'Latency']} />
                    <Area type="monotone" dataKey="latency" stroke="#06b6d4" fillOpacity={1} fill="url(#colorLatency)" name="P90 Latency" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default DigitalTwinViewer;