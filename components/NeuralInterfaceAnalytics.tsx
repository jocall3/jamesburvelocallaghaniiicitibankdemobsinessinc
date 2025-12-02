import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * @typedef {Object} MetricData
 * @property {string} title - The title of the metric (e.g., "Cognitive Load").
 * @property {number} value - The current numerical value of the metric.
 * @property {string} unit - The unit of measurement (e.g., "%", "Hz").
 * @property {'up' | 'down' | 'stable'} trend - The current trend of the metric.
 * @property {string} color - A Tailwind CSS color class for the metric.
 */

/**
 * @typedef {Object} WaveformDataPoint
 * @property {number} x - The x-coordinate (time).
 * @property {number} y - The y-coordinate (amplitude).
 */

/**
 * @typedef {Object} HeatmapCell
 * @property {number} value - The numerical value for the cell.
 * @property {number} x - The x-coordinate in the grid.
 * @property {number} y - The y-coordinate in the grid.
 */

/**
 * @typedef {Object} AIInsight
 * @property {string} id - Unique identifier for the insight.
 * @property {string} timestamp - ISO string of when the insight was generated.
 * @property {string} message - The insight message.
 * @property {'critical' | 'warning' | 'info' | 'suggestion'} type - The type of insight.
 * @property {string[]} tags - Relevant tags for the insight (e.g., 'focus', 'market volatility').
 */

// --- Utility Functions for Data Simulation and AI Logic ---

/**
 * Generates a simulated complex waveform data array.
 * @param {number} length - The number of data points to generate.
 * @param {number} amplitude - Max amplitude of the wave.
 * @param {number} frequency - Base frequency.
 * @param {number} noiseLevel - Random noise to add.
 * @returns {WaveformDataPoint[]} An array of waveform data points.
 */
const generateWaveformData = (length: number, amplitude: number, frequency: number, noiseLevel: number): WaveformDataPoint[] => {
    const data: WaveformDataPoint[] = [];
    for (let i = 0; i < length; i++) {
        const time = i / length;
        const y = amplitude * (
            Math.sin(2 * Math.PI * frequency * time) +
            0.5 * Math.sin(2 * Math.PI * frequency * 2 * time + Math.PI / 4) +
            0.2 * Math.cos(2 * Math.PI * frequency * 5 * time - Math.PI / 2)
        ) + (Math.random() - 0.5) * noiseLevel;
        data.push({ x: time, y: y });
    }
    return data;
};

/**
 * Generates a simulated heatmap grid data.
 * @param {number} rows - Number of rows in the heatmap.
 * @param {number} cols - Number of columns in the heatmap.
 * @param {number} baseValue - Base value for cells.
 * @param {number} variance - Max variance from the base value.
 * @returns {HeatmapCell[]} An array of heatmap cells.
 */
const generateHeatmapData = (rows: number, cols: number, baseValue: number, variance: number): HeatmapCell[] => {
    const data: HeatmapCell[] = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const value = baseValue + (Math.random() - 0.5) * variance * 2;
            data.push({ x: c, y: r, value: Math.max(0, Math.min(100, value)) }); // Clamp values
        }
    }
    return data;
};

/**
 * Simulates market volatility based on a simple random walk.
 * @returns {'low' | 'medium' | 'high'} Current market volatility level.
 */
const simulateMarketVolatility = (): 'low' | 'medium' | 'high' => {
    const rand = Math.random();
    if (rand < 0.2) return 'high';
    if (rand < 0.6) return 'medium';
    return 'low';
};

/**
 * Generates an AI insight based on current cognitive states and market conditions.
 * This is a simplified AI model for demonstration purposes.
 * @param {number} cognitiveLoad - Current cognitive load percentage.
 * @param {number} focusIndex - Current focus index percentage.
 * @param {number} stressLevels - Current stress level percentage.
 * @param {'low' | 'medium' | 'high'} marketVolatility - Current market volatility.
 * @returns {AIInsight | null} An AI insight object or null if no significant insight.
 */
const getAIInsight = (
    cognitiveLoad: number,
    focusIndex: number,
    stressLevels: number,
    marketVolatility: 'low' | 'medium' | 'high'
): AIInsight | null => {
    const insights: AIInsight[] = [];
    const timestamp = new Date().toISOString();

    // Rule 1: High stress + High cognitive load
    if (stressLevels > 75 && cognitiveLoad > 80) {
        insights.push({
            id: `insight-${Date.now()}-1`,
            timestamp,
            message: "Critical: Sustained high cognitive load and stress detected. Consider a brief mental break or delegating tasks.",
            type: 'critical',
            tags: ['stress', 'cognitive load', 'well-being']
        });
    }

    // Rule 2: Low focus during high market volatility
    if (focusIndex < 40 && marketVolatility === 'high') {
        insights.push({
            id: `insight-${Date.now()}-2`,
            timestamp,
            message: "Warning: Your focus decreases during high market volatility. Consider activating an automated trading agent or reviewing your strategy.",
            type: 'warning',
            tags: ['focus', 'market volatility', 'trading']
        });
    }

    // Rule 3: Optimal state suggestion
    if (focusIndex > 85 && cognitiveLoad < 30 && stressLevels < 20) {
        insights.push({
            id: `insight-${Date.now()}-3`,
            timestamp,
            message: "Info: Optimal cognitive state detected. This is an excellent time for complex decision-making or strategic planning.",
            type: 'info',
            tags: ['optimal state', 'performance', 'decision-making']
        });
    }

    // Rule 4: Moderate stress, but manageable
    if (stressLevels > 50 && stressLevels <= 75 && cognitiveLoad < 70) {
        insights.push({
            id: `insight-${Date.now()}-4`,
            timestamp,
            message: "Suggestion: Moderate stress levels observed. Ensure regular micro-breaks to maintain peak performance throughout the day.",
            type: 'suggestion',
            tags: ['stress', 'well-being']
        });
    }

    // Rule 5: Focus dip with no clear external trigger
    if (focusIndex < 50 && marketVolatility === 'low' && cognitiveLoad < 60) {
        insights.push({
            id: `insight-${Date.now()}-5`,
            timestamp,
            message: "Info: Noticeable dip in focus without high external pressure. Review recent activities or environmental factors.",
            type: 'info',
            tags: ['focus', 'environment']
        });
    }

    // Return a random insight if multiple are generated, or the first one, or null
    if (insights.length > 0) {
        return insights[Math.floor(Math.random() * insights.length)];
    }
    return null;
};

// --- Reusable UI Components (defined within this file for project constraints) ---

/**
 * A card component to display a single neural metric.
 * @param {Object} props - Component props.
 * @param {string} props.title - The title of the metric.
 * @param {number} props.value - The current numerical value.
 * @param {string} props.unit - The unit of measurement.
 * @param {'up' | 'down' | 'stable'} props.trend - The trend indicator.
 * @param {string} props.color - Tailwind CSS color class for the value.
 */
const MetricCard: React.FC<MetricData> = ({ title, value, unit, trend, color }) => {
    const trendIcon = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '—';
    const trendColor = trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-gray-400';

    return (
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-blue-500 transition-all duration-300">
            <h3 className="text-lg font-semibold text-gray-300 mb-2">{title}</h3>
            <div className="flex items-baseline justify-between">
                <span className={`text-5xl font-extrabold ${color}`}>{value.toFixed(1)}</span>
                <span className="text-2xl font-medium text-gray-400 ml-2">{unit}</span>
            </div>
            <div className="flex items-center mt-3 text-sm">
                <span className={`mr-2 ${trendColor}`}>{trendIcon}</span>
                <span className="text-gray-500">Trend: {trend}</span>
            </div>
            <div className="w-full h-1 bg-gray-700 rounded-full mt-4">
                <div
                    className={`h-full rounded-full ${color}`}
                    style={{ width: `${Math.min(100, Math.max(0, value))}%`, transition: 'width 0.5s ease-out' }}
                ></div>
            </div>
        </div>
    );
};

/**
 * A dynamic waveform visualization component using HTML Canvas.
 * @param {Object} props - Component props.
 * @param {WaveformDataPoint[]} props.data - Array of waveform data points.
 * @param {number} props.width - Width of the canvas.
 * @param {number} props.height - Height of the canvas.
 * @param {string} props.color - CSS color string for the waveform line.
 */
const WaveformChart: React.FC<{ data: WaveformDataPoint[]; width: number; height: number; color: string }> = ({ data, width, height, color }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);

        // Draw grid lines
        ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 10; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * height / 10);
            ctx.lineTo(width, i * height / 10);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(i * width / 10, 0);
            ctx.lineTo(i * width / 10, height);
            ctx.stroke();
        }

        // Draw waveform
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        const xOffset = width / data.length;
        const yOffset = height / 2;
        const yScale = height / 2.5; // Scale amplitude to fit

        data.forEach((point, i) => {
            const x = i * xOffset;
            const y = yOffset - point.y * yScale; // Invert y-axis for canvas

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

    }, [data, width, height, color]);

    return (
        <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden border border-gray-700">
            <canvas ref={canvasRef} width={width} height={height} className="block"></canvas>
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-gray-600 text-xs">
                <span className="absolute top-2 left-2">Amplitude</span>
                <span className="absolute bottom-2 right-2">Time</span>
            </div>
        </div>
    );
};

/**
 * A heatmap visualization component using HTML Canvas.
 * @param {Object} props - Component props.
 * @param {HeatmapCell[]} props.data - Array of heatmap cell data.
 * @param {number} props.rows - Number of rows in the grid.
 * @param {number} props.cols - Number of columns in the grid.
 * @param {number} props.width - Width of the canvas.
 * @param {number} props.height - Height of the canvas.
 * @param {(value: number) => string} props.colorScale - Function to map a value to a color string.
 */
const HeatmapGrid: React.FC<{ data: HeatmapCell[]; rows: number; cols: number; width: number; height: number; colorScale: (value: number) => string }> = ({ data, rows, cols, width, height, colorScale }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);

        const cellWidth = width / cols;
        const cellHeight = height / rows;

        data.forEach(cell => {
            ctx.fillStyle = colorScale(cell.value);
            ctx.fillRect(cell.x * cellWidth, cell.y * cellHeight, cellWidth, cellHeight);
        });

        // Draw grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 0.5;
        for (let r = 0; r <= rows; r++) {
            ctx.beginPath();
            ctx.moveTo(0, r * cellHeight);
            ctx.lineTo(width, r * cellHeight);
            ctx.stroke();
        }
        for (let c = 0; c <= cols; c++) {
            ctx.beginPath();
            ctx.moveTo(c * cellWidth, 0);
            ctx.lineTo(c * cellWidth, height);
            ctx.stroke();
        }

    }, [data, rows, cols, width, height, colorScale]);

    return (
        <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden border border-gray-700">
            <canvas ref={canvasRef} width={width} height={height} className="block"></canvas>
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-gray-600 text-xs">
                <span className="absolute top-2 left-2">Neural Activity</span>
                <span className="absolute bottom-2 right-2">Brain Regions</span>
            </div>
        </div>
    );
};

/**
 * A panel to display AI-generated insights.
 * @param {Object} props - Component props.
 * @param {AIInsight[]} props.insights - Array of AI insight objects.
 */
const AIInsightPanel: React.FC<{ insights: AIInsight[] }> = ({ insights }) => {
    const getInsightColor = (type: AIInsight['type']) => {
        switch (type) {
            case 'critical': return 'text-red-400 border-red-600 bg-red-900/20';
            case 'warning': return 'text-yellow-400 border-yellow-600 bg-yellow-900/20';
            case 'info': return 'text-blue-400 border-blue-600 bg-blue-900/20';
            case 'suggestion': return 'text-green-400 border-green-600 bg-green-900/20';
            default: return 'text-gray-400 border-gray-600 bg-gray-900/20';
        }
    };

    return (
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
            <h2 className="text-2xl font-bold text-blue-400 mb-4 flex items-center">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-1.25-3M15 10V5a3 3 0 00-3-3H9a3 3 0 00-3 3v5m3 4h.01M12 9h.01M15 12h.01M12 15h.01M9 12h.01M12 18h.01"></path></svg>
                AI Neural Insights
            </h2>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2">
                {insights.length === 0 ? (
                    <p className="text-gray-500 italic">No significant insights generated yet. Monitoring neural activity...</p>
                ) : (
                    <div className="space-y-4">
                        {insights.map((insight) => (
                            <div key={insight.id} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className={`font-semibold text-sm uppercase ${getInsightColor(insight.type).split(' ')[0]}`}>{insight.type}</span>
                                    <span className="text-xs text-gray-500">{new Date(insight.timestamp).toLocaleTimeString()}</span>
                                </div>
                                <p className="text-gray-200 text-sm mb-2">{insight.message}</p>
                                <div className="flex flex-wrap gap-2">
                                    {insight.tags.map(tag => (
                                        <span key={tag} className="text-xs px-2 py-1 bg-gray-700 rounded-full text-gray-400 border border-gray-600">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Main NeuralInterfaceAnalytics Component ---

const NeuralInterfaceAnalytics: React.FC = () => {
    // --- State Management ---
    const [cognitiveLoad, setCognitiveLoad] = useState<number>(50);
    const [focusIndex, setFocusIndex] = useState<number>(70);
    const [stressLevels, setStressLevels] = useState<number>(30);
    const [marketVolatility, setMarketVolatility] = useState<'low' | 'medium' | 'high'>('medium');

    const [waveformPoints, setWaveformPoints] = useState<WaveformDataPoint[]>(() => generateWaveformData(200, 1, 5, 0.2));
    const [heatmapCells, setHeatmapCells] = useState<HeatmapCell[]>(() => generateHeatmapData(16, 16, 50, 30));

    const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
    const [timeRange, setTimeRange] = useState<'1min' | '5min' | '1hr'>('1min');

    // Configuration for visualizations
    const WAVEFORM_LENGTH = 200;
    const HEATMAP_ROWS = 16;
    const HEATMAP_COLS = 16;
    const CANVAS_WIDTH = 800;
    const CANVAS_HEIGHT = 250;

    // --- Data Simulation Callbacks ---

    /**
     * Updates the main neural metrics with simulated real-time data.
     * Values fluctuate based on previous state and market volatility.
     */
    const updateMetrics = useCallback(() => {
        setCognitiveLoad(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 5 + (marketVolatility === 'high' ? 2 : 0))));
        setFocusIndex(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 4 - (marketVolatility === 'high' ? 1.5 : 0))));
        setStressLevels(prev => Math.max(0, Math.min(100, prev + (Math.random() - 0.5) * 3 + (marketVolatility === 'high' ? 1 : 0))));
        setMarketVolatility(simulateMarketVolatility());
    }, [marketVolatility]);

    /**
     * Updates the waveform data by adding a new point and removing the oldest.
     */
    const updateWaveform = useCallback(() => {
        setWaveformPoints(prev => {
            const newPointY = (cognitiveLoad / 100 * 1.5) + (focusIndex / 100 * -0.8) + (stressLevels / 100 * 0.5) + (Math.random() - 0.5) * 0.5;
            const newPoint: WaveformDataPoint = { x: prev.length, y: newPointY };
            const updated = [...prev.slice(1), newPoint]; // Shift left
            // Re-normalize x values for smooth drawing
            return updated.map((p, i) => ({ ...p, x: i }));
        });
    }, [cognitiveLoad, focusIndex, stressLevels]);

    /**
     * Updates the heatmap data with new simulated values, simulating neural activity changes.
     */
    const updateHeatmap = useCallback(() => {
        setHeatmapCells(prev => prev.map(cell => ({
            ...cell,
            value: Math.max(0, Math.min(100, cell.value + (Math.random() - 0.5) * 10 + (cognitiveLoad / 100 * 5) - (focusIndex / 100 * 3)))
        })));
    }, [cognitiveLoad, focusIndex]);

    /**
     * Generates and adds a new AI insight if conditions are met.
     */
    const updateAIInsights = useCallback(() => {
        const insight = getAIInsight(cognitiveLoad, focusIndex, stressLevels, marketVolatility);
        if (insight) {
            setAiInsights(prev => [insight, ...prev].slice(0, 10)); // Keep last 10 insights
        }
    }, [cognitiveLoad, focusIndex, stressLevels, marketVolatility]);

    // --- Effect Hooks for Real-time Updates ---

    // Effect for continuous metric, waveform, and heatmap updates
    useEffect(() => {
        const metricInterval = setInterval(updateMetrics, 2000); // Update metrics every 2 seconds
        const waveformInterval = setInterval(updateWaveform, 100); // Update waveform every 100ms
        const heatmapInterval = setInterval(updateHeatmap, 500); // Update heatmap every 500ms

        return () => {
            clearInterval(metricInterval);
            clearInterval(waveformInterval);
            clearInterval(heatmapInterval);
        };
    }, [updateMetrics, updateWaveform, updateHeatmap]);

    // Effect for AI insight generation (less frequent)
    useEffect(() => {
        const aiInsightInterval = setInterval(updateAIInsights, 5000); // Generate insights every 5 seconds
        return () => clearInterval(aiInsightInterval);
    }, [updateAIInsights]);

    // --- Helper for Heatmap Color Scaling ---
    const getHeatmapColor = useCallback((value: number): string => {
        // Scale value from 0-100 to a color gradient
        const hue = (1 - value / 100) * 240; // Red (0) to Blue (240)
        const saturation = 80;
        const lightness = 30 + (value / 100) * 30; // Darker for low, brighter for high
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }, []);

    // --- Render Method ---
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 to-black text-gray-100 p-8 font-sans relative overflow-hidden">
            {/* Background glowing elements for futuristic feel */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
            <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

            <div className="relative z-10 max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-10 pb-4 border-b border-gray-700">
                    <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 tracking-tight">
                        Neural Interface Analytics
                    </h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-gray-400 text-sm">Market Volatility:</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            marketVolatility === 'high' ? 'bg-red-600 text-white' :
                            marketVolatility === 'medium' ? 'bg-yellow-500 text-gray-900' :
                            'bg-green-500 text-gray-900'
                        }`}>
                            {marketVolatility.toUpperCase()}
                        </span>
                        <div className="relative">
                            <select
                                value={timeRange}
                                onChange={(e) => setTimeRange(e.target.value as '1min' | '5min' | '1hr')}
                                className="bg-gray-800 border border-gray-600 text-gray-300 rounded-md py-2 pl-3 pr-10 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="1min">Last 1 Minute</option>
                                <option value="5min">Last 5 Minutes</option>
                                <option value="1hr">Last 1 Hour</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Metric Cards */}
                    <MetricCard
                        title="Cognitive Load"
                        value={cognitiveLoad}
                        unit="%"
                        trend={cognitiveLoad > 60 ? 'up' : cognitiveLoad < 40 ? 'down' : 'stable'}
                        color="text-red-400"
                    />
                    <MetricCard
                        title="Focus Index"
                        value={focusIndex}
                        unit="%"
                        trend={focusIndex > 75 ? 'up' : focusIndex < 50 ? 'down' : 'stable'}
                        color="text-green-400"
                    />
                    <MetricCard
                        title="Stress Levels"
                        value={stressLevels}
                        unit="%"
                        trend={stressLevels > 50 ? 'up' : stressLevels < 30 ? 'down' : 'stable'}
                        color="text-yellow-400"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Waveform Visualization */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col">
                        <h2 className="text-2xl font-bold text-purple-400 mb-4 flex items-center">
                            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M18 14v4h4m-6 0H6a2 2 0 01-2-2V7a2 2 0 012-2h10a2 2 0 012 2v4"></path></svg>
                            Neural Waveform Activity
                        </h2>
                        <div className="flex-grow">
                            <WaveformChart
                                data={waveformPoints}
                                width={CANVAS_WIDTH}
                                height={CANVAS_HEIGHT}
                                color="rgb(129, 140, 248)" // Tailwind blue-400
                            />
                        </div>
                        <p className="text-gray-500 text-sm mt-4">
                            Real-time brainwave patterns, indicating overall neural activity and coherence.
                        </p>
                    </div>

                    {/* Heatmap Visualization */}
                    <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col">
                        <h2 className="text-2xl font-bold text-teal-400 mb-4 flex items-center">
                            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                            Regional Brain Activity Heatmap
                        </h2>
                        <div className="flex-grow">
                            <HeatmapGrid
                                data={heatmapCells}
                                rows={HEATMAP_ROWS}
                                cols={HEATMAP_COLS}
                                width={CANVAS_WIDTH}
                                height={CANVAS_HEIGHT}
                                colorScale={getHeatmapColor}
                            />
                        </div>
                        <p className="text-gray-500 text-sm mt-4">
                            Visual representation of activity across simulated brain regions. Hotter colors indicate higher activity.
                        </p>
                    </div>
                </div>

                {/* AI Insights Panel */}
                <AIInsightPanel insights={aiInsights} />

                {/* Footer with simulated controls */}
                <footer className="mt-10 pt-6 border-t border-gray-800 text-center text-gray-600 text-sm">
                    <p>&copy; 2077 Neuralink Corp. All rights reserved. Simulated Data for Demonstration.</p>
                    <div className="mt-2 flex justify-center space-x-4">
                        <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors duration-200">
                            <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                            Recalibrate
                        </button>
                        <button className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded-md transition-colors duration-200">
                            <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            Activate Auto-Agent
                        </button>
                        <button className="px-4 py-2 bg-purple-700 hover:bg-purple-600 rounded-md transition-colors duration-200">
                            <svg className="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                            Settings
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default NeuralInterfaceAnalytics;