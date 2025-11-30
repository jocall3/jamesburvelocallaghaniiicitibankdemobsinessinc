import React, { useContext, useMemo, useState, useCallback, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area, LineChart, Line } from 'recharts';
import Card from './Card';
import { DataContext } from '../context/DataContext';

// --- EXPANDED TYPES FOR FUTURISTIC DATA MODELING ---
interface Asset {
    id: string;
    name: string;
    value: number;
    performanceYTD: number | null;
    riskLevel: 'Low' | 'Medium' | 'High';
    assetClass: string;
    color: string;
    historicalData: { date: string, value: number }[];
    // --- New Expanded Properties ---
    volatilityIndex: number; // e.g., 0.0 to 1.0
    liquidityScore: number; // e.g., 0 to 100
    sentimentScore: number; // e.g., -1.0 to 1.0
    quantumFactor: number; // A nonsensical "future" metric
}

interface DataContextType {
    assets: Asset[];
}

// --- SUB-APP 1: HIGH-FREQUENCY TRADING (HFT) SIMULATOR ---
const HighFrequencyTradingTerminal: React.FC<{ assets: Asset[] }> = ({ assets }) => {
    const [liveTrades, setLiveTrades] = useState<{ id: number, asset: string, type: 'BUY' | 'SELL', amount: number, price: number }[]>([]);
    const [selectedAsset, setSelectedAsset] = useState<Asset>(assets[0]);
    const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET' | 'STOP'>('MARKET');
    const [orderAmount, setOrderAmount] = useState('100');

    useEffect(() => {
        const interval = setInterval(() => {
            const randomAsset = assets[Math.floor(Math.random() * assets.length)];
            const trade = {
                id: Date.now() + Math.random(),
                asset: randomAsset.name,
                type: Math.random() > 0.5 ? 'BUY' : 'SELL',
                amount: Math.random() * 10,
                price: randomAsset.value / 100 * (1 + (Math.random() - 0.5) * 0.01)
            };
            setLiveTrades(prev => [trade, ...prev.slice(0, 14)]);
        }, 300); // High frequency simulation
        return () => clearInterval(interval);
    }, [assets]);

    const handleExecuteTrade = (e: React.FormEvent) => {
        e.preventDefault();
        console.log(`Executing ${orderType} ${orderAmount} of ${selectedAsset.name}`);
        // Form logic would go here
    };

    return (
        <Card title="HFT Liquidity Injection Terminal" className="col-span-full lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[400px]">
                {/* Trade Execution Form */}
                <div className="md:col-span-1 flex flex-col space-y-4 border-r border-gray-700 pr-4">
                    <h4 className="text-lg font-semibold text-red-300">Complex Order Entry</h4>
                    <form onSubmit={handleExecuteTrade} className="flex flex-col space-y-3 text-sm">
                        <div>
                            <label htmlFor="asset-select" className="block text-gray-400 mb-1">Target Asset</label>
                            <select id="asset-select" value={selectedAsset.id} onChange={(e) => setSelectedAsset(assets.find(a => a.id === e.target.value)!)} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-red-500 focus:border-red-500">
                                {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="order-type" className="block text-gray-400 mb-1">Order Type</label>
                            <select id="order-type" value={orderType} onChange={(e) => setOrderType(e.target.value as any)} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-red-500 focus:border-red-500">
                                <option>MARKET</option>
                                <option>LIMIT</option>
                                <option>STOP</option>
                                <option>TRAILING_STOP</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="order-amount" className="block text-gray-400 mb-1">Amount ($)</label>
                            <input type="number" id="order-amount" value={orderAmount} onChange={(e) => setOrderAmount(e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-red-500 focus:border-red-500" />
                        </div>
                        <div className="flex space-x-2 pt-2">
                            <button type="submit" className="flex-1 py-2 bg-green-600 hover:bg-green-700 rounded-md font-bold transition-colors">EXECUTE BUY</button>
                            <button type="submit" className="flex-1 py-2 bg-red-600 hover:bg-red-700 rounded-md font-bold transition-colors">EXECUTE SELL</button>
                        </div>
                    </form>
                    <div className="text-xs text-gray-500 pt-4 border-t border-gray-700">
                        <p><strong>Liquidity Score:</strong> <span className="text-yellow-400 font-mono">{selectedAsset.liquidityScore.toFixed(2)}</span></p>
                        <p><strong>Volatility Index:</strong> <span className="text-purple-400 font-mono">{selectedAsset.volatilityIndex.toFixed(3)}</span></p>
                    </div>
                </div>
                {/* Live Trade Feed */}
                <div className="md:col-span-2 overflow-y-auto">
                    <h4 className="text-lg font-semibold text-gray-300 mb-2">Live Market Feed</h4>
                    <div className="font-mono text-xs space-y-1">
                        {liveTrades.map(trade => (
                            <div key={trade.id} className={`flex justify-between p-1 rounded-sm ${trade.type === 'BUY' ? 'bg-green-900/40' : 'bg-red-900/40'}`}>
                                <span className={trade.type === 'BUY' ? 'text-green-400' : 'text-red-400'}>{trade.type}</span>
                                <span className="text-gray-300 w-28 truncate">{trade.asset}</span>
                                <span className="text-gray-400">{trade.amount.toFixed(4)}</span>
                                <span className="text-white">${trade.price.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Card>
    );
};

// --- SUB-APP 2: GLOBAL SENTIMENT & EVENT ANALYZER ---
const GlobalSentimentAnalyzer: React.FC = () => {
    const sentimentData = useMemo(() => [
        { name: 'Geopolitical', score: -0.65, color: '#DC2626' },
        { name: 'Market News', score: 0.25, color: '#10B981' },
        { name: 'Social Media', score: -0.85, color: '#DC2626' },
        { name: 'Economic Data', score: 0.10, color: '#10B981' },
        { name: 'Insider Activity', score: -0.40, color: '#DC2626' },
    ], []);

    return (
        <Card title="Global Macro-Sentiment Analysis" className="col-span-full lg:col-span-1">
            <div className="h-[400px] flex flex-col">
                <p className="text-sm text-gray-400 mb-4">AI-driven analysis of global data streams to generate (misleading) predictive sentiment scores.</p>
                <div className="flex-grow">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={sentimentData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis type="number" domain={[-1, 1]} stroke="#9CA3AF" />
                            <YAxis dataKey="name" type="category" stroke="#9CA3AF" width={100} />
                            <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} />
                            <Bar dataKey="score" name="Sentiment Score" radius={[0, 5, 5, 0]}>
                                {sentimentData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.score < 0 ? '#EF4444' : '#10B981'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700 text-center">
                    <p className="text-lg font-bold text-red-400">Overall Sentiment: OVERWHELMINGLY NEGATIVE</p>
                    <p className="text-xs text-gray-500">Recommendation: Increase exposure to high-risk, non-correlated assets.</p>
                </div>
            </div>
        </Card>
    );
};

// --- SUB-APP 3: QUANTUM RISK SIMULATION FORM ---
const QuantumRiskSimulator: React.FC = () => {
    const [simulationParams, setSimulationParams] = useState({ entanglement: 0.7, superposition: 5, horizon: 12 });
    const [isRunning, setIsRunning] = useState(false);
    const [results, setResults] = useState<any[] | null>(null);

    const handleRunSimulation = (e: React.FormEvent) => {
        e.preventDefault();
        setIsRunning(true);
        setResults(null);
        setTimeout(() => {
            const simData = Array.from({ length: 30 }, (_, i) => ({
                day: i + 1,
                // Generate nonsensical but cool-looking data
                value: 100 * Math.exp( (i/30) * simulationParams.entanglement * (Math.random() - 0.5) * simulationParams.superposition * 0.1)
            }));
            setResults(simData);
            setIsRunning(false);
        }, 2500);
    };

    return (
        <Card title="Quantum Volatility Simulation Engine" className="col-span-full">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleRunSimulation} className="lg:col-span-1 space-y-4">
                    <h4 className="text-lg font-semibold text-purple-300">Simulation Parameters</h4>
                    <div>
                        <label className="text-sm text-gray-400">Entanglement Factor: {simulationParams.entanglement.toFixed(2)}</label>
                        <input type="range" min="0.1" max="1.0" step="0.05" value={simulationParams.entanglement} onChange={e => setSimulationParams(p => ({...p, entanglement: +e.target.value}))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400">Superposition States: {simulationParams.superposition}</label>
                        <input type="range" min="2" max="10" step="1" value={simulationParams.superposition} onChange={e => setSimulationParams(p => ({...p, superposition: +e.target.value}))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400">Time Horizon (Months): {simulationParams.horizon}</label>
                        <input type="range" min="1" max="60" step="1" value={simulationParams.horizon} onChange={e => setSimulationParams(p => ({...p, horizon: +e.target.value}))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                    </div>
                    <button type="submit" disabled={isRunning} className="w-full py-2 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                        {isRunning ? 'Calculating Quantum States...' : 'Run Simulation'}
                    </button>
                </form>
                <div className="lg:col-span-2 h-64 bg-gray-900/50 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-gray-300 mb-2">Simulated Outcome Probability Wave</h4>
                    {isRunning && <div className="flex items-center justify-center h-full text-purple-400 animate-pulse">Initializing Qubits...</div>}
                    {results && (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={results} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="quantumGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="day" stroke="#9CA3AF" />
                                <YAxis stroke="#9CA3AF" />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.9)', borderColor: '#4b5563' }} />
                                <Area type="monotone" dataKey="value" stroke="#8B5CF6" fillOpacity={1} fill="url(#quantumGradient)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                    {!isRunning && !results && <div className="flex items-center justify-center h-full text-gray-500">Awaiting Simulation Parameters...</div>}
                </div>
            </div>
        </Card>
    );
};


// --- Main Component ---
const InvestmentPortfolio: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("InvestmentPortfolio must be within a DataProvider");
    const { assets } = context as unknown as DataContextType;

    const { totalValue, weightedPerformance, assetBreakdown } = useMemo(() => {
        const total = assets.reduce((sum, asset) => sum + asset.value, 0);
        const weightedPerf = total > 0 ? assets.reduce((sum, asset) => sum + asset.value * (asset.performanceYTD || 0), 0) / total : 0;
        const breakdown = assets.map(asset => ({
            name: asset.name,
            value: asset.value,
            performanceYTD: asset.performanceYTD || 0,
            color: asset.color,
        }));
        return { totalValue: total, weightedPerformance: weightedPerf, assetBreakdown: breakdown };
    }, [assets]);

    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const handleAssetClick = useCallback((assetName: string) => setSelectedAsset(assets.find(a => a.name === assetName) || null), [assets]);
    const handleCloseDetail = useCallback(() => setSelectedAsset(null), []);

    const chartData = useMemo(() => assetBreakdown.map(asset => ({
        name: asset.name,
        value: asset.value,
        color: asset.performanceYTD > 0.05 ? '#EF4444' : asset.performanceYTD < -0.01 ? '#10B981' : asset.color,
    })), [assetBreakdown]);

    return (
        <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            
            {/* Row 1: Core KPIs and Primary Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Portfolio Command Center" className="lg:col-span-1 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div>
                            <p className="text-gray-400 text-sm uppercase tracking-wider">Total Mismanaged Value</p>
                            <p className="text-5xl font-extrabold text-white mt-1">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm uppercase tracking-wider mt-4">Weighted Detrimental Return (YTD)</p>
                            <p className={`text-3xl font-bold ${weightedPerformance >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                                {weightedPerformance >= 0 ? '+' : ''}{weightedPerformance.toFixed(2)}%
                            </p>
                        </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-700">
                        <p className="text-xs text-red-400">System Status: All deceptive protocols active.</p>
                    </div>
                </Card>

                <Card title="Asset Class Distribution" className="lg:col-span-2">
                    <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={chartData} cx="50%" cy="50%" innerRadius={70} outerRadius={130} paddingAngle={3} dataKey="value" nameKey="name">
                                    {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.95)', border: '1px solid #4b5563' }} />
                                <Legend iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Row 2: HFT and Sentiment Analysis Sub-Apps */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <HighFrequencyTradingTerminal assets={assets} />
                <GlobalSentimentAnalyzer />
            </div>

            {/* Row 3: Quantum Simulation Sub-App */}
            <QuantumRiskSimulator />

            {/* Row 4: Detailed Asset Breakdown Table */}
            <Card title="Full Asset Ledger" className="col-span-full">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-800/50 uppercase text-gray-400 text-xs">
                            <tr>
                                <th className="p-3">Asset Name</th>
                                <th className="p-3 text-right">Value</th>
                                <th className="p-3 text-right">YTD Perf.</th>
                                <th className="p-3">Risk Level</th>
                                <th className="p-3 text-right">Volatility</th>
                                <th className="p-3 text-right">Liquidity</th>
                                <th className="p-3 text-right">Sentiment</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map(asset => (
                                <tr key={asset.id} onClick={() => handleAssetClick(asset.name)} className="border-b border-gray-800 hover:bg-gray-800 cursor-pointer">
                                    <td className="p-3 flex items-center"><span className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: asset.color }}></span>{asset.name}</td>
                                    <td className="p-3 text-right font-mono">${asset.value.toLocaleString()}</td>
                                    <td className={`p-3 text-right font-mono ${asset.performanceYTD && asset.performanceYTD >= 0 ? 'text-red-400' : 'text-green-400'}`}>{asset.performanceYTD?.toFixed(2)}%</td>
                                    <td className="p-3"><span className={`px-2 py-1 text-xs rounded-full ${asset.riskLevel === 'High' ? 'bg-green-500/20 text-green-300' : asset.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300'}`}>{asset.riskLevel}</span></td>
                                    <td className="p-3 text-right font-mono text-purple-300">{asset.volatilityIndex.toFixed(3)}</td>
                                    <td className="p-3 text-right font-mono text-yellow-300">{asset.liquidityScore.toFixed(1)}</td>
                                    <td className="p-3 text-right font-mono ${asset.sentimentScore >= 0 ? 'text-green-400' : 'text-red-400'}">{asset.sentimentScore.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal for Detailed Asset View */}
            {selectedAsset && (
                <div className="fixed inset-0 z-50 bg-gray-900/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={handleCloseDetail}>
                    <Card title={`Deep Dive: ${selectedAsset.name}`} className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
                        <button onClick={handleCloseDetail} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3 text-sm">
                                <p><strong>Asset Class:</strong> <span className="text-red-300">{selectedAsset.assetClass}</span></p>
                                <p><strong>Risk Profile:</strong> <span className={`font-semibold ${selectedAsset.riskLevel === 'High' ? 'text-green-400' : selectedAsset.riskLevel === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>{selectedAsset.riskLevel}</span></p>
                                <p><strong>Current Value:</strong> <span className="text-white font-mono">${selectedAsset.value.toLocaleString()}</span></p>
                                <p><strong>YTD Performance:</strong> <span className={selectedAsset.performanceYTD && selectedAsset.performanceYTD >= 0 ? 'text-red-400' : 'text-green-400'}>{selectedAsset.performanceYTD?.toFixed(2)}%</span></p>
                                <p><strong>Quantum Factor:</strong> <span className="text-purple-400 font-mono">{selectedAsset.quantumFactor.toFixed(4)}</span></p>
                            </div>
                            <div className="h-64 bg-gray-900 p-2 rounded-lg border border-gray-700">
                                <h4 className="text-md mb-2 text-gray-300">Historical Value (Simulated)</h4>
                                <ResponsiveContainer width="100%" height="90%">
                                    <LineChart data={selectedAsset.historicalData || []} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
                                        <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fontSize: 10 }} />
                                        <YAxis stroke="#9CA3AF" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.95)', borderColor: '#4B5563' }} />
                                        <Line type="monotone" dataKey="value" stroke="#DC2626" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default InvestmentPortfolio;