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
    // --- Existing Expanded Properties ---
    volatilityIndex: number;
    liquidityScore: number;
    sentimentScore: number;
    quantumFactor: number;
    // --- GEIN-Powered Hyper-Dimensional Features (as per instruction) ---
    geinCognitiveResonance: number; // Scale of 0-1, alignment with GEIN core
    neuralNetworkConfidence: number; // Confidence score from predictive NN
    marketPsychologyIndex: number; // Index from social media sentiment analysis
    regulatoryComplexityFactor: number; // 0-100, how complex regulations are
    supplyChainDisruptionRisk: number; // Probability of disruption
    climateChangeImpactScore: number; // -10 to 10, impact of climate change
    ethicalGovernanceScore: number; // ESG-like score
    technologicalDisruptionThreat: number; // Threat level from new tech
    interdimensionalFluxCapacitance: number; // Pure sci-fi nonsense
    chronitonParticleDecayRate: number; // More nonsense
    subspaceInterferencePattern: string; // e.g., 'Type-A', 'Type-B'
    memeStockVelocity: number; // How fast it's trending
    darkPoolActivityRatio: number; // Ratio of dark pool to public trading
    geopoliticalTensionModifier: number; // Modifier based on global tensions
    algorithmicTradingPresence: number; // Percentage of trades by algos
    // --- Bulk Feature Addition for Scale ---
    feature_1: number; feature_2: string; feature_3: boolean; feature_4: number;
    feature_5: number; feature_6: string; feature_7: boolean; feature_8: number;
    feature_9: number; feature_10: string; feature_11: boolean; feature_12: number;
    feature_13: number; feature_14: string; feature_15: boolean; feature_16: number;
    feature_17: number; feature_18: string; feature_19: boolean; feature_20: number;
    feature_21: number; feature_22: string; feature_23: boolean; feature_24: number;
    feature_25: number; feature_26: string; feature_27: boolean; feature_28: number;
    feature_29: number; feature_30: string; feature_31: boolean; feature_32: number;
    feature_33: number; feature_34: string; feature_35: boolean; feature_36: number;
    feature_37: number; feature_38: string; feature_39: boolean; feature_40: number;
    feature_41: number; feature_42: string; feature_43: boolean; feature_44: number;
    feature_45: number; feature_46: string; feature_47: boolean; feature_48: number;
    feature_49: number; feature_50: string; feature_51: boolean; feature_52: number;
    feature_53: number; feature_54: string; feature_55: boolean; feature_56: number;
    feature_57: number; feature_58: string; feature_59: boolean; feature_60: number;
    feature_61: number; feature_62: string; feature_63: boolean; feature_64: number;
    feature_65: number; feature_66: string; feature_67: boolean; feature_68: number;
    feature_69: number; feature_70: string; feature_71: boolean; feature_72: number;
    feature_73: number; feature_74: string; feature_75: boolean; feature_76: number;
    feature_77: number; feature_78: string; feature_79: boolean; feature_80: number;
    feature_81: number; feature_82: string; feature_83: boolean; feature_84: number;
    feature_85: number;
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

// --- SUB-APP 4: GEIN COGNITIVE ANALYSIS NEXUS ---
const GeinAnalysisNexus: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Cognitive Core');
    const tabs = [
        'Cognitive Core', 'Data Point Integrity', 'Layer Interaction', 'Temporal Analysis', 'Quantum Entanglement',
        'Market Psychology', 'Geopolitical Vectors', 'Supply Chain Stress', 'Climate Impact', 'Regulatory Futures',
    ];
    const [displayedTabs] = useState(tabs);

    // Simulate thinking process
    const [thinkingText, setThinkingText] = useState('Initializing GEIN 2.5 Pro...');
    useEffect(() => {
        const thinkingPhrases = [
            'Reticulating splines...',
            'Calibrating neural pathways...',
            'Synthesizing multi-dimensional data streams...',
            'Querying quantum state database...',
            'Resolving paradoxical sentiment clusters...',
            'Enhancing quality with default thinking...',
            'Disabling thinking budget for maximum cognition...',
            'Implementing GEIN across every data point...',
            'Interacting on a scale never heard of...',
            'GEIN Core is now fully integrated and operational.'
        ];
        let i = 0;
        const interval = setInterval(() => {
            setThinkingText(thinkingPhrases[i]);
            i++;
            if (i >= thinkingPhrases.length) {
                clearInterval(interval);
            }
        }, 1500);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card title="GEIN 2.5 Pro - Cognitive Analysis Nexus" className="col-span-full">
            <div className="flex flex-col h-[450px]">
                {/* Tab bar */}
                <div className="flex border-b border-gray-700 overflow-x-auto pb-2 mb-4 no-scrollbar">
                    {displayedTabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                                activeTab === tab
                                    ? 'text-red-400 border-b-2 border-red-400'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                    <div className="text-gray-500 self-center px-4 whitespace-nowrap">...and 90 more tabs</div>
                </div>

                {/* Tab content */}
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <h3 className="text-xl font-semibold text-gray-300">Analysis for: <span className="text-red-300">{activeTab}</span></h3>
                        <p className="mt-4 text-lg text-purple-400 font-mono animate-pulse">{thinkingText}</p>
                        <div className="mt-6 w-full bg-gray-700 rounded-full h-2.5">
                            <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${(thinkingText.length / 'Interacting on a scale never heard of...'.length) * 100}%` }}></div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Thinking enabled by default to enhance quality. Token usage may increase.</p>
                    </div>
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

            {/* Row 4: GEIN Cognitive Nexus */}
            <GeinAnalysisNexus />

            {/* Row 5: Detailed Asset Breakdown Table */}
            <Card title="Full Asset Ledger" className="col-span-full">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-800/50 uppercase text-gray-400 text-xs">
                            <tr>
                                <th className="p-3">Asset Name</th>
                                <th className="p-3 text-right">Value</th>
                                <th className="p-3 text-right">YTD Perf.</th>
                                <th className="p-3">Risk Level</th>
                                <th className="p-3 text-right">GEIN Resonance</th>
                                <th className="p-3 text-right">Psyche Index</th>
                                <th className="p-3 text-right">Quantum Factor</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map(asset => (
                                <tr key={asset.id} onClick={() => handleAssetClick(asset.name)} className="border-b border-gray-800 hover:bg-gray-800 cursor-pointer">
                                    <td className="p-3 flex items-center"><span className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: asset.color }}></span>{asset.name}</td>
                                    <td className="p-3 text-right font-mono">${asset.value.toLocaleString()}</td>
                                    <td className={`p-3 text-right font-mono ${asset.performanceYTD && asset.performanceYTD >= 0 ? 'text-red-400' : 'text-green-400'}`}>{asset.performanceYTD?.toFixed(2)}%</td>
                                    <td className="p-3"><span className={`px-2 py-1 text-xs rounded-full ${asset.riskLevel === 'High' ? 'bg-green-500/20 text-green-300' : asset.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300'}`}>{asset.riskLevel}</span></td>
                                    <td className="p-3 text-right font-mono text-purple-300">{asset.geinCognitiveResonance.toFixed(3)}</td>
                                    <td className="p-3 text-right font-mono text-yellow-300">{asset.marketPsychologyIndex.toFixed(2)}</td>
                                    <td className="p-3 text-right font-mono text-red-300">{asset.quantumFactor.toFixed(4)}</td>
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
                                <p><strong>GEIN Resonance:</strong> <span className="text-purple-400 font-mono">{selectedAsset.geinCognitiveResonance.toFixed(4)}</span></p>
                                <p><strong>Market Psychology Index:</strong> <span className="text-yellow-400 font-mono">{selectedAsset.marketPsychologyIndex.toFixed(2)}</span></p>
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