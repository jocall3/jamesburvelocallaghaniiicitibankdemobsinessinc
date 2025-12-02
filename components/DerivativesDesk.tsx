import React, { useState, useMemo, useEffect, useRef } from 'react';

// --- TYPE DEFINITIONS ---

type OptionType = 'Call' | 'Put';
type PositionType = OptionType | 'Future';

interface Position {
  id: number;
  type: PositionType;
  asset: string;
  strike: number;
  expiry: string; // YYYY-MM-DD
  premium: number; // Price paid/received at trade inception
  quantity: number;
  isLong: boolean;
  iv: number; // Implied Volatility in %
}

interface Greeks {
  delta: number;
  gamma: number;
  theta: number; // per day
  vega: number; // per 1% change in IV
  rho: number; // per 1% change in interest rate
}

interface PortfolioGreeks extends Greeks {
  vanna: number;
  charm: number;
  vomma: number;
}

interface PLPoint {
  underlyingPrice: number;
  pl: number;
}

interface AIInsight {
  id: string;
  timestamp: string;
  category: 'Risk' | 'Opportunity' | 'Compliance' | 'Macro' | 'AlphaSignal' | 'Nexus';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  message: string;
  actionable: boolean;
  confidenceScore: number;
}

interface ChatMessage {
  id: string;
  sender: 'User' | 'idgafAI';
  text: string;
  timestamp: Date;
}

interface UserProfile {
  name: string;
  role: string;
  riskLimit: number;
  pnlYTD: number;
  aiScore: number;
  complianceStatus: 'Clear' | 'Under Review';
}

// --- MOCK DATA & CONSTANTS ---

const MOCK_UNDERLYING_PRICES: { [key: string]: number } = {
  SPX: 4450.00,
  NDX: 15200.50,
  RUT: 1850.25,
  BTC: 68000.00,
  ETH: 3500.00,
};

const initialPositions: Position[] = [
  { id: 1, type: 'Call', asset: 'SPX', strike: 4500, expiry: '2024-09-30', premium: 105.50, quantity: 10, isLong: true, iv: 18.5 },
  { id: 2, type: 'Put', asset: 'SPX', strike: 4400, expiry: '2024-09-30', premium: 82.20, quantity: 10, isLong: false, iv: 19.2 },
  { id: 3, type: 'Future', asset: 'SPX', strike: 4455.25, expiry: '2024-12-15', premium: 0, quantity: 5, isLong: true, iv: 0 },
  { id: 4, type: 'Call', asset: 'NDX', strike: 15500, expiry: '2024-10-31', premium: 210.00, quantity: 3, isLong: true, iv: 22.1 },
  { id: 5, type: 'Put', asset: 'BTC', strike: 65000, expiry: '2024-09-30', premium: 1250.00, quantity: 1, isLong: true, iv: 45.8 },
];

const currentUser: UserProfile = {
  name: "Alex Chen",
  role: "Senior Volatility Trader",
  riskLimit: 10_000_000,
  pnlYTD: 2_450_000,
  aiScore: 94.5,
  complianceStatus: 'Clear'
};

// --- CORE LOGIC & CALCULATIONS ---

// Simplified Black-Scholes approximation for Greeks
const calculatePositionGreeks = (pos: Position, underlyingPrice: number): Greeks => {
  if (pos.type === 'Future') {
    return { delta: 1, gamma: 0, theta: 0, vega: 0, rho: 0.05 };
  }

  const { strike, iv, expiry, type } = pos;
  const t = (new Date(expiry).getTime() - new Date().getTime()) / (1000 * 3600 * 24 * 365); // Time to expiry in years
  const r = 0.05; // Risk-free rate
  const v = iv / 100; // Volatility

  if (t <= 0) return { delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0 };

  const d1 = (Math.log(underlyingPrice / strike) + (r + (v ** 2) / 2) * t) / (v * Math.sqrt(t));
  const d2 = d1 - v * Math.sqrt(t);

  const N = (x: number) => { // Cumulative standard normal distribution
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    if (x > 0) prob = 1 - prob;
    return prob;
  };
  const n = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

  const gamma = n(d1) / (underlyingPrice * v * Math.sqrt(t));
  const vega = underlyingPrice * n(d1) * Math.sqrt(t) / 100; // per 1%
  const theta = (-(underlyingPrice * n(d1) * v) / (2 * Math.sqrt(t)) - r * strike * Math.exp(-r * t) * (type === 'Call' ? N(d2) : N(d2) - 1)) / 365;
  const rho = (strike * t * Math.exp(-r * t) * (type === 'Call' ? N(d2) : N(d2) - 1)) / 100;

  if (type === 'Call') {
    const delta = N(d1);
    return { delta, gamma, theta, vega, rho };
  } else { // Put
    const delta = N(d1) - 1;
    return { delta, gamma, theta, vega, rho };
  }
};

const calculatePortfolioGreeks = (positions: Position[], underlyingPrices: typeof MOCK_UNDERLYING_PRICES): PortfolioGreeks => {
  return positions.reduce((acc, pos) => {
    const greeks = calculatePositionGreeks(pos, underlyingPrices[pos.asset] || 0);
    const direction = pos.isLong ? 1 : -1;
    const multiplier = pos.asset === 'SPX' ? 50 : pos.asset === 'NDX' ? 20 : 1; // Contract multipliers

    acc.delta += greeks.delta * pos.quantity * direction * multiplier;
    acc.gamma += greeks.gamma * pos.quantity * direction * multiplier;
    acc.theta += greeks.theta * pos.quantity * direction * multiplier;
    acc.vega += greeks.vega * pos.quantity * direction * multiplier;
    acc.rho += greeks.rho * pos.quantity * direction * multiplier;
    
    // Simplified higher-order greeks for effect
    acc.vanna += greeks.vega * greeks.delta * 0.1 * pos.quantity * direction;
    acc.charm += greeks.delta * greeks.theta * 0.05 * pos.quantity * direction;
    acc.vomma += greeks.vega * greeks.vega * 0.02 * pos.quantity * direction;

    return acc;
  }, { delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0, vanna: 0, charm: 0, vomma: 0 });
};

const simulatePLCurve = (positions: Position[], asset: string, currentPrice: number): PLPoint[] => {
  const points: PLPoint[] = [];
  const range = 0.10; // +/- 10%
  const steps = 41;

  for (let i = 0; i < steps; i++) {
    const priceMove = -range + (2 * range * i) / (steps - 1);
    const underlyingPrice = currentPrice * (1 + priceMove);
    
    const totalPL = positions.filter(p => p.asset === asset).reduce((sum, pos) => {
      const initialGreeks = calculatePositionGreeks(pos, currentPrice);
      const dS = underlyingPrice - currentPrice;
      
      // Taylor expansion for P/L approximation: P/L ≈ Delta*dS + 0.5*Gamma*dS^2
      let posPL = (initialGreeks.delta * dS + 0.5 * initialGreeks.gamma * dS * dS);
      if (pos.type === 'Future') {
          posPL = dS;
      }
      
      const multiplier = pos.asset === 'SPX' ? 50 : pos.asset === 'NDX' ? 20 : 1;
      const direction = pos.isLong ? 1 : -1;
      
      return sum + posPL * pos.quantity * direction * multiplier;
    }, 0);

    points.push({ underlyingPrice, pl: totalPL });
  }
  return points;
};

const generateAIInsights = (greeks: PortfolioGreeks): AIInsight[] => {
  const insights: AIInsight[] = [];
  const timestamp = new Date().toISOString();

  if (Math.abs(greeks.delta) > 500_000) {
    insights.push({
      id: `RISK-DELTA-${Date.now()}`, timestamp, category: 'Risk', severity: 'High',
      message: `Portfolio Delta exposure is critically high at ${formatCurrency(greeks.delta)}. A 1% market move could result in a significant P/L swing. Recommend hedging with futures.`,
      actionable: true, confidenceScore: 0.98
    });
  }

  if (greeks.gamma < -10_000) {
    insights.push({
      id: `RISK-GAMMA-${Date.now()}`, timestamp, category: 'Risk', severity: 'Critical',
      message: `Significant negative Gamma exposure (${formatCurrency(greeks.gamma)}). Portfolio will accelerate losses on large market moves. Consider buying options to flatten Gamma.`,
      actionable: true, confidenceScore: 0.95
    });
  }

  if (greeks.vega > 25_000) {
    insights.push({
      id: `OPP-VEGA-${Date.now()}`, timestamp, category: 'Opportunity', severity: 'Medium',
      message: `Portfolio is significantly long volatility (Vega: ${formatCurrency(greeks.vega)}). Favorable for upcoming macroeconomic announcements. Consider selling short-dated variance.`,
      actionable: true, confidenceScore: 0.85
    });
  }
  
  if (Math.abs(greeks.vomma) > 500) {
      insights.push({
        id: `NEXUS-VOMMA-${Date.now()}`, timestamp, category: 'Nexus', severity: 'Critical',
        message: `Vomma anomaly detected. The volatility of volatility is unusually high, suggesting deep market uncertainty or a structural shift. Re-evaluate all IV-based models.`,
        actionable: false, confidenceScore: 0.92
      });
  }

  insights.push({
      id: `ALPHA-${Date.now()}`, timestamp, category: 'AlphaSignal', severity: 'Medium',
      message: `Neural net detects anomalous order flow in NDX futures. Potential for short-term upside momentum.`,
      actionable: true, confidenceScore: 0.78
  });

  return insights.sort((a, b) => (b.confidenceScore - a.confidenceScore));
};

// --- UI HELPER COMPONENTS ---

const formatCurrency = (value: number, decimals = 2) => {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(1)}k`;
  }
  return `$${value.toFixed(decimals)}`;
};

const SidebarItem: React.FC<{ icon: string; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
  >
    <span className="text-xl w-6 text-center">{icon}</span>
    <span className="font-medium tracking-wide">{label}</span>
  </button>
);

const MetricCard: React.FC<{ title: string; value: string | number; subtext?: string; }> = ({ title, value, subtext }) => (
  <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4 shadow-lg">
    <h3 className="text-gray-400 text-xs uppercase tracking-wider font-semibold">{title}</h3>
    <div className="text-2xl font-bold text-gray-100 mt-1">{value}</div>
    {subtext && <div className="text-xs text-gray-500 mt-1">{subtext}</div>}
  </div>
);

const AIInsightCard: React.FC<{ insight: AIInsight }> = ({ insight }) => {
  const severityMap = {
    'Low': 'border-blue-500', 'Medium': 'border-yellow-500', 'High': 'border-orange-500', 'Critical': 'border-red-500'
  };
  const categoryColorMap = {
    'Risk': 'text-red-400', 'Opportunity': 'text-green-400', 'Compliance': 'text-yellow-400',
    'Macro': 'text-purple-400', 'AlphaSignal': 'text-cyan-400', 'Nexus': 'text-indigo-400'
  };
  
  return (
    <div className={`border-l-4 ${severityMap[insight.severity]} bg-gray-800/80 p-4 rounded-r-lg mb-3 shadow-lg`}>
      <div className="flex justify-between items-center mb-1">
        <span className={`text-xs font-bold uppercase ${categoryColorMap[insight.category]}`}>
          {insight.category} {insight.category === 'Nexus' ? '⚛️' : ''}
        </span>
        <span className="text-xs text-gray-500">{new Date(insight.timestamp).toLocaleTimeString()}</span>
      </div>
      <p className="text-sm text-gray-200 font-medium leading-relaxed">{insight.message}</p>
      <div className="mt-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
            <div className="h-1.5 w-16 bg-gray-700 rounded-full overflow-hidden">
                <div className={`h-full bg-blue-500`} style={{ width: `${insight.confidenceScore * 100}%` }}></div>
            </div>
            <span className="text-xs text-gray-500">Confidence: {(insight.confidenceScore * 100).toFixed(0)}%</span>
        </div>
        {insight.actionable && (
            <button className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded transition-colors">
                Execute
            </button>
        )}
      </div>
    </div>
  );
};

const PLChart: React.FC<{ data: PLPoint[] }> = ({ data }) => {
    if (!data || data.length === 0) return <div className="flex items-center justify-center h-full text-gray-500">No P/L data available.</div>;

    const yValues = data.map(p => p.pl);
    const xValues = data.map(p => p.underlyingPrice);
    const yMin = Math.min(...yValues);
    const yMax = Math.max(...yValues);
    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);

    const width = 500;
    const height = 250;
    const padding = 40;

    const toSvgX = (x: number) => padding + (x - xMin) / (xMax - xMin) * (width - 2 * padding);
    const toSvgY = (y: number) => (height - padding) - (y - yMin) / (yMax - yMin) * (height - 2 * padding);

    const path = data.map(p => `${toSvgX(p.underlyingPrice)},${toSvgY(p.pl)}`).join(' L ');
    const zeroLineY = toSvgY(0);
    const areaPath = `M ${toSvgX(xMin)},${zeroLineY} L ${path} L ${toSvgX(xMax)},${zeroLineY} Z`;

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
            <line x1={padding} y1={zeroLineY} x2={width - padding} y2={zeroLineY} stroke="#4A5568" strokeDasharray="4" />
            <defs>
                <clipPath id="clip-above"><rect x="0" y="0" width={width} height={zeroLineY} /></clipPath>
                <clipPath id="clip-below"><rect x="0" y={zeroLineY} width={width} height={height - zeroLineY} /></clipPath>
            </defs>
            <path d={areaPath} fill="#2f855a" clipPath="url(#clip-above)" opacity="0.5" />
            <path d={areaPath} fill="#c53030" clipPath="url(#clip-below)" opacity="0.5" />
            <path d={`M ${path}`} fill="none" stroke="#4299E1" strokeWidth="2" />
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#718096" />
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#718096" />
            <text x={width / 2} y={height - 5} fill="#A0AEC0" textAnchor="middle" fontSize="10">Underlying Price</text>
            <text x={padding - 5} y={padding} fill="#A0AEC0" textAnchor="end" fontSize="10">{formatCurrency(yMax, 0)}</text>
            <text x={padding - 5} y={height - padding} fill="#A0AEC0" textAnchor="end" fontSize="10">{formatCurrency(yMin, 0)}</text>
            <text x={padding} y={height - padding + 12} fill="#A0AEC0" textAnchor="middle" fontSize="10">{xMin.toFixed(0)}</text>
            <text x={width - padding} y={height - padding + 12} fill="#A0AEC0" textAnchor="middle" fontSize="10">{xMax.toFixed(0)}</text>
        </svg>
    );
};

// --- MAIN PANELS ---

const DashboardPanel: React.FC<{ greeks: PortfolioGreeks; insights: AIInsight[]; plCurve: PLPoint[] }> = ({ greeks, insights, plCurve }) => (
    <div className="grid grid-cols-3 grid-rows-3 gap-6 h-full">
        <div className="col-span-3 row-span-1 grid grid-cols-5 gap-6">
            <MetricCard title="Portfolio Delta" value={formatCurrency(greeks.delta)} subtext="Net USD exposure per $1 move" />
            <MetricCard title="Portfolio Gamma" value={formatCurrency(greeks.gamma)} subtext="Delta change per $1 move" />
            <MetricCard title="Portfolio Vega" value={formatCurrency(greeks.vega)} subtext="P/L per 1% IV move" />
            <MetricCard title="Portfolio Theta" value={formatCurrency(greeks.theta)} subtext="Daily time decay" />
            <MetricCard title="YTD P/L" value={formatCurrency(currentUser.pnlYTD)} subtext={`AI Score: ${currentUser.aiScore}%`} />
        </div>
        <div className="col-span-2 row-span-2 bg-gray-900/70 border border-gray-700 rounded-xl p-4 flex flex-col">
            <h2 className="text-lg font-semibold text-gray-200 mb-2">P/L Simulation (SPX)</h2>
            <div className="flex-grow">
                <PLChart data={plCurve} />
            </div>
        </div>
        <div className="col-span-1 row-span-2 bg-gray-900/70 border border-gray-700 rounded-xl p-4 flex flex-col">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">AI Insights</h2>
            <div className="overflow-y-auto pr-2 flex-grow">
                {insights.map(insight => <AIInsightCard key={insight.id} insight={insight} />)}
            </div>
        </div>
    </div>
);

const PortfolioPanel: React.FC<{ positions: Position[]; onRemove: (id: number) => void }> = ({ positions, onRemove }) => (
    <div className="bg-gray-900/70 border border-gray-700 rounded-xl p-4 h-full flex flex-col">
        <h2 className="text-xl font-semibold text-gray-200 mb-4">Current Positions</h2>
        <div className="overflow-y-auto flex-grow">
            <table className="w-full text-sm text-left text-gray-400">
                <thead className="text-xs text-gray-300 uppercase bg-gray-800">
                    <tr>
                        {['Asset', 'Type', 'Qty', 'L/S', 'Strike', 'Expiry', 'IV%', 'Action'].map(h => 
                            <th key={h} scope="col" className="px-4 py-3">{h}</th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {positions.map(p => (
                        <tr key={p.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                            <td className="px-4 py-3 font-medium text-white">{p.asset}</td>
                            <td className={`px-4 py-3 font-semibold ${p.type === 'Call' ? 'text-green-400' : p.type === 'Put' ? 'text-red-400' : 'text-blue-400'}`}>{p.type}</td>
                            <td className="px-4 py-3">{p.quantity}</td>
                            <td className={`px-4 py-3 font-bold ${p.isLong ? 'text-green-500' : 'text-red-500'}`}>{p.isLong ? 'LONG' : 'SHORT'}</td>
                            <td className="px-4 py-3">{p.strike.toFixed(2)}</td>
                            <td className="px-4 py-3">{p.expiry}</td>
                            <td className="px-4 py-3">{p.iv.toFixed(1)}%</td>
                            <td className="px-4 py-3">
                                <button onClick={() => onRemove(p.id)} className="text-red-500 hover:text-red-400 font-bold">✖</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const AIPanel: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: '1', sender: 'idgafAI', text: "System online. Ready for analysis and execution. State your objective.", timestamp: new Date() }
    ]);
    const [input, setInput] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;
        const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'User', text: input, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        setTimeout(() => {
            const aiResponses = [
                "Acknowledged. Running simulation for proposed SPX iron condor. Expected value is positive under current IV regime. Confidence: 88%.",
                "Negative. That trade structure has a high probability of assignment risk given the ex-dividend date. Proposing alternative strike.",
                "Executing market sweep for 50 contracts of NDX futures. Average fill price: 15201.25. Done.",
                "Analysis complete. The correlation between BTC volatility and oil prices has decoupled in the last 72 hours. This is an anomaly worth investigating.",
                "I cannot provide financial advice. However, I can model the probabilistic outcomes of the strategy you described. The 10-day VaR at 99% confidence would be -$1.2M."
            ];
            const aiMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                sender: 'idgafAI',
                text: aiResponses[Math.floor(Math.random() * aiResponses.length)],
                timestamp: new Date()
            };
            setMessages(prev => [...prev, aiMsg]);
        }, 1200);
    };

    return (
        <div className="flex flex-col h-full bg-gray-900/70 border border-gray-700 rounded-xl">
            <div className="p-4 border-b border-gray-700">
                <h2 className="text-xl font-semibold text-gray-200">idgafAI Console</h2>
                <p className="text-xs text-gray-500">High-discipline autonomous reasoning system.</p>
            </div>
            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'User' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'idgafAI' && <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center font-bold text-blue-300 text-xs">AI</div>}
                        <div className={`max-w-lg p-3 rounded-xl ${msg.sender === 'User' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm">{msg.text}</p>
                            <p className="text-xs text-right mt-1 opacity-60">{msg.timestamp.toLocaleTimeString()}</p>
                        </div>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700">
                <div className="flex items-center bg-gray-800 rounded-lg">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Enter command or query..."
                        className="w-full bg-transparent p-3 text-gray-200 focus:outline-none"
                    />
                    <button onClick={handleSend} className="p-3 text-blue-400 hover:text-blue-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- DERIVATIVES DESK - MAIN COMPONENT ---

const DerivativesDesk: React.FC = () => {
  type Tab = 'Dashboard' | 'Portfolio' | 'Trade' | 'AI Console' | 'HFT Control' | 'Settings';
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');
  const [positions, setPositions] = useState<Position[]>(initialPositions);
  const [underlyingPrices] = useState(MOCK_UNDERLYING_PRICES);

  const portfolioGreeks = useMemo(() => calculatePortfolioGreeks(positions, underlyingPrices), [positions, underlyingPrices]);
  const plCurve = useMemo(() => simulatePLCurve(positions, 'SPX', underlyingPrices['SPX']), [positions, underlyingPrices]);
  const aiInsights = useMemo(() => generateAIInsights(portfolioGreeks), [portfolioGreeks]);

  const handleRemovePosition = (id: number) => {
    setPositions(prev => prev.filter(p => p.id !== id));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return <DashboardPanel greeks={portfolioGreeks} insights={aiInsights} plCurve={plCurve} />;
      case 'Portfolio':
        return <PortfolioPanel positions={positions} onRemove={handleRemovePosition} />;
      case 'AI Console':
        return <AIPanel />;
      case 'Trade':
        return <div className="text-center p-10 text-gray-400">Trade Entry Panel - UI/UX review pending.</div>;
      case 'HFT Control':
        return <div className="text-center p-10 text-gray-400">HFT Algorithm Control Panel - Awaiting compliance sign-off.</div>;
      case 'Settings':
        return <div className="text-center p-10 text-gray-400">Settings Panel - Feature flagged off for this release.</div>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-900 text-white h-screen flex font-mono overflow-hidden">
      <div className="w-64 bg-gray-950 p-4 border-r border-gray-800 flex flex-col">
        <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-xl font-bold">D²</div>
            <h1 className="text-xl font-bold text-gray-200">Derivatives Desk</h1>
        </div>
        <nav className="space-y-2 flex-grow">
          <SidebarItem icon="📊" label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => setActiveTab('Dashboard')} />
          <SidebarItem icon="💼" label="Portfolio" active={activeTab === 'Portfolio'} onClick={() => setActiveTab('Portfolio')} />
          <SidebarItem icon="📈" label="Trade Entry" active={activeTab === 'Trade'} onClick={() => setActiveTab('Trade')} />
          <SidebarItem icon="🤖" label="AI Console" active={activeTab === 'AI Console'} onClick={() => setActiveTab('AI Console')} />
          <SidebarItem icon="⚡️" label="HFT Control" active={activeTab === 'HFT Control'} onClick={() => setActiveTab('HFT Control')} />
        </nav>
        <div className="mt-auto">
            <SidebarItem icon="⚙️" label="Settings" active={activeTab === 'Settings'} onClick={() => setActiveTab('Settings')} />
            <div className="bg-gray-800/50 rounded-lg p-3 text-center mt-4">
                <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                <p className="text-xs text-gray-400">{currentUser.role}</p>
            </div>
        </div>
      </div>

      <main className="flex-1 p-6 overflow-y-auto bg-black/20" style={{ backgroundImage: 'radial-gradient(#1f2937 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        {renderContent()}
      </main>
    </div>
  );
};

export default DerivativesDesk;