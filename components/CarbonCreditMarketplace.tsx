import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

// --- Utility Types and Interfaces ---
/**
 * Defines the structure for a specific type of carbon credit.
 */
interface CarbonCreditType {
    id: string;
    name: string;
    symbol: string;
    description: string;
    minTradeSize: number; // Minimum quantity for a single trade
    tickSize: number;     // Minimum price increment
}

/**
 * Represents a single buy or sell order in the order book.
 */
interface Order {
    id: string;
    type: 'buy' | 'sell';
    price: number;
    quantity: number;
    timestamp: number; // Unix timestamp of when the order was placed
    traderId: string;  // Identifier for the trader who placed the order
}

/**
 * Represents a completed trade transaction.
 */
interface Trade {
    id: string;
    creditSymbol: string;
    price: number;
    quantity: number;
    timestamp: number;
    buyerId: string;
    sellerId: string;
}

/**
 * Represents a single candlestick data point for charting.
 */
interface CandlestickData {
    time: number; // Unix timestamp (e.g., start of the minute/hour)
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number; // Total quantity traded during this period
}

/**
 * Defines the structure for an AI-generated price forecast.
 */
interface AIForecast {
    timestamp: number; // When the forecast was generated
    creditSymbol: string;
    prediction: 'bullish' | 'bearish' | 'neutral'; // Overall market direction
    confidence: number; // Confidence level (0-1)
    targetPriceRange: [number, number]; // Expected price range
    factors: {
        regulatoryNews: string[]; // Key regulatory news impacting the market
        satelliteImagery: string; // Insights from satellite data (e.g., reforestation progress)
        industrialOutput: string; // Global industrial activity data
        sentimentScore: number; // Market sentiment (-1 to 1)
    };
    nextUpdateInSeconds: number; // Time until the next forecast update
}

/**
 * Represents a single item in the user's trading portfolio.
 */
interface PortfolioItem {
    creditSymbol: string;
    quantity: number;
    averagePrice: number; // Average price at which the credits were acquired
    currentPrice: number; // Current market price for the credit
    totalOffsetPotential: number; // Estimated CO2 offset potential in tons
    lastUpdated: number;
}

// --- Mock Data Configuration ---
const MOCK_CREDIT_TYPES: CarbonCreditType[] = [
    { id: 'ver', name: 'Verified Emission Reductions', symbol: 'VER', description: 'Voluntary carbon credits from projects reducing greenhouse gas emissions.', minTradeSize: 1, tickSize: 0.01 },
    { id: 'cer', name: 'Certified Emission Reductions', symbol: 'CER', description: 'Credits issued under the Kyoto Protocol for emission reduction projects.', minTradeSize: 5, tickSize: 0.05 },
    { id: 'ncs', name: 'Nature-Based Solutions', symbol: 'NCS', description: 'Credits generated from projects like reforestation, afforestation, and conservation.', minTradeSize: 10, tickSize: 0.1 },
    { id: 'ccs', name: 'Carbon Capture & Storage', symbol: 'CCS', description: 'Credits from industrial processes that capture and store CO2 emissions.', minTradeSize: 2, tickSize: 0.02 },
    { id: 'bio', name: 'Biochar Credits', symbol: 'BIO', description: 'Credits from projects that produce biochar, a stable form of carbon.', minTradeSize: 3, tickSize: 0.03 },
    { id: 'oce', name: 'Ocean Sequestration', symbol: 'OCE', description: 'Credits from innovative projects that enhance ocean carbon uptake.', minTradeSize: 7, tickSize: 0.07 },
    { id: 'dir', name: 'Direct Air Capture', symbol: 'DAC', description: 'Credits from technologies that remove CO2 directly from the atmosphere.', minTradeSize: 1, tickSize: 0.01 },
    { id: 'agr', name: 'Agricultural Carbon', symbol: 'AGR', description: 'Credits from sustainable agricultural practices that sequester carbon in soil.', minTradeSize: 15, tickSize: 0.15 },
    { id: 'was', name: 'Waste-to-Energy', symbol: 'WTE', description: 'Credits from projects converting waste into energy, reducing landfill emissions.', minTradeSize: 8, tickSize: 0.08 },
    { id: 'ene', name: 'Renewable Energy', symbol: 'REN', description: 'Credits from renewable energy projects displacing fossil fuels.', minTradeSize: 4, tickSize: 0.04 },
];

const MOCK_TRADER_IDS = ['TRD001', 'TRD002', 'TRD003', 'TRD004', 'TRD005', 'TRD006', 'TRD007', 'TRD008', 'TRD009', 'TRD010'];

// --- Mock Data Generation Functions ---

/**
 * Generates a random price within a certain volatility range around a base price.
 * @param base The base price.
 * @param volatility The percentage volatility (e.g., 0.02 for 2%).
 * @returns A randomly adjusted price.
 */
const generateRandomPrice = (base: number, volatility: number) => {
    return parseFloat((base + (Math.random() - 0.5) * volatility * base).toFixed(2));
};

/**
 * Generates a single mock order (buy or sell).
 * @param creditSymbol The symbol of the carbon credit.
 * @param type The type of order ('buy' or 'sell').
 * @param basePrice The base price around which to generate the order price.
 * @returns A mock Order object.
 */
const generateMockOrder = (creditSymbol: string, type: 'buy' | 'sell', basePrice: number): Order => {
    const price = generateRandomPrice(basePrice, 0.02);
    const quantity = Math.floor(Math.random() * 100) + 1; // Quantity between 1 and 100
    return {
        id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        price,
        quantity,
        timestamp: Date.now(),
        traderId: MOCK_TRADER_IDS[Math.floor(Math.random() * MOCK_TRADER_IDS.length)],
    };
};

/**
 * Generates a mock order book with bids and asks.
 * @param creditSymbol The symbol of the carbon credit.
 * @param currentPrice The current market price.
 * @param numOrders The desired number of orders (split between bids and asks).
 * @returns An object containing arrays of bid and ask orders.
 */
const generateMockOrderBook = (creditSymbol: string, currentPrice: number, numOrders: number = 40) => {
    const bids: Order[] = [];
    const asks: Order[] = [];

    for (let i = 0; i < numOrders / 2; i++) {
        // Bids are typically below or at the current price
        bids.push(generateMockOrder(creditSymbol, 'buy', currentPrice * (1 - Math.random() * 0.05)));
        // Asks are typically above or at the current price
        asks.push(generateMockOrder(creditSymbol, 'sell', currentPrice * (1 + Math.random() * 0.05)));
    }

    bids.sort((a, b) => b.price - a.price); // Highest bid first
    asks.sort((a, b) => a.price - b.price); // Lowest ask first

    return { bids, asks };
};

/**
 * Generates mock candlestick data over a period.
 * @param creditSymbol The symbol of the carbon credit.
 * @param numCandles The number of candlestick data points to generate.
 * @param basePrice The starting base price for the candles.
 * @returns An array of CandlestickData objects.
 */
const generateMockCandlestickData = (creditSymbol: string, numCandles: number = 200, basePrice: number = 100): CandlestickData[] => {
    const data: CandlestickData[] = [];
    let currentPrice = basePrice;
    let currentTime = Date.now() - numCandles * 60 * 1000; // Start 'numCandles' minutes ago

    for (let i = 0; i < numCandles; i++) {
        const open = currentPrice;
        const high = generateRandomPrice(open, 0.015); // Higher volatility for high
        const low = generateRandomPrice(open, 0.015);  // Higher volatility for low
        const close = generateRandomPrice(open, 0.008); // Lower volatility for close
        const volume = Math.floor(Math.random() * 1500) + 200; // Volume between 200 and 1700

        data.push({
            time: currentTime,
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(Math.max(open, high, low, close).toFixed(2)),
            low: parseFloat(Math.min(open, high, low, close).toFixed(2)),
            close: parseFloat(close.toFixed(2)),
            volume,
        });
        currentPrice = close;
        currentTime += 60 * 1000; // 1-minute interval
    }
    return data;
};

/**
 * Generates a mock AI price forecast.
 * @param creditSymbol The symbol of the carbon credit.
 * @param currentPrice The current market price.
 * @returns A mock AIForecast object.
 */
const generateMockAIForecast = (creditSymbol: string, currentPrice: number): AIForecast => {
    const predictions: ('bullish' | 'bearish' | 'neutral')[] = ['bullish', 'bearish', 'neutral'];
    const prediction = predictions[Math.floor(Math.random() * predictions.length)];
    const confidence = parseFloat((Math.random() * 0.4 + 0.6).toFixed(2)); // Confidence between 0.6 and 1.0
    let targetPriceRange: [number, number];

    if (prediction === 'bullish') {
        targetPriceRange = [currentPrice * 1.01, currentPrice * 1.05];
    } else if (prediction === 'bearish') {
        targetPriceRange = [currentPrice * 0.95, currentPrice * 0.99];
    } else {
        targetPriceRange = [currentPrice * 0.99, currentPrice * 1.01];
    }

    const regulatoryNews = [
        'New EU carbon tax proposed, potentially increasing demand.',
        'UN climate summit concludes with ambitious new global targets.',
        'Voluntary carbon market standards updated, enhancing transparency.',
        'No significant regulatory changes announced, market remains stable.',
        'US EPA announces stricter industrial emission limits.',
        'China launches new national carbon trading scheme.',
        'Brazil commits to accelerated reforestation efforts.',
        'International Carbon Credit Alliance formed to standardize offsets.',
    ];
    const satelliteImagery = [
        'Amazon deforestation rate decreased by 5% last month, positive for VERs.',
        'New reforestation project launched in Indonesia, 10,000 hectares, increasing NCS supply.',
        'Illegal logging detected in Congo Basin, negative impact on local credits.',
        'Stable forest cover observed globally, no major changes.',
        'Significant increase in agricultural carbon sequestration projects in North America.',
        'Monitoring shows successful carbon capture at major industrial sites.',
        'Ocean health indicators improving in key sequestration zones.',
    ];
    const industrialOutput = [
        'Global industrial output up 1.2% in Q3, potentially increasing demand for offsets.',
        'Major steel producer announces shift to green energy, reducing future offset demand.',
        'China reports record high industrial production, driving up emissions.',
        'EU manufacturing sector slows down, reducing overall emissions.',
        'Emerging markets show strong growth, increasing energy consumption.',
        'Technological advancements in carbon capture becoming more cost-effective.',
    ];

    return {
        timestamp: Date.now(),
        creditSymbol,
        prediction,
        confidence,
        targetPriceRange: [parseFloat(targetPriceRange[0].toFixed(2)), parseFloat(targetPriceRange[1].toFixed(2))],
        factors: {
            regulatoryNews: [regulatoryNews[Math.floor(Math.random() * regulatoryNews.length)]],
            satelliteImagery: satelliteImagery[Math.floor(Math.random() * satelliteImagery.length)],
            industrialOutput: industrialOutput[Math.floor(Math.random() * industrialOutput.length)],
            sentimentScore: parseFloat((Math.random() * 2 - 1).toFixed(2)), // -1 to 1
        },
        nextUpdateInSeconds: Math.floor(Math.random() * 60) + 30, // Update every 30-90 seconds
    };
};

/**
 * Generates a mock portfolio for the user.
 * @returns An array of PortfolioItem objects.
 */
const generateMockPortfolio = (): PortfolioItem[] => {
    return MOCK_CREDIT_TYPES.slice(0, 5).map(credit => ({ // Only generate for a subset of credits initially
        creditSymbol: credit.symbol,
        quantity: Math.floor(Math.random() * 500) + 50, // Quantity between 50 and 550
        averagePrice: generateRandomPrice(100, 0.1),
        currentPrice: generateRandomPrice(100, 0.05),
        totalOffsetPotential: parseFloat((Math.random() * 1000 + 100).toFixed(2)), // 100 to 1100 tCO2
        lastUpdated: Date.now(),
    }));
};

// --- UI Components ---

interface OrderBookProps {
    bids: Order[];
    asks: Order[];
    lastPrice: number;
}

/**
 * Displays the live order book, showing buy (bids) and sell (asks) orders.
 */
const OrderBook: React.FC<OrderBookProps> = ({ bids, asks, lastPrice }) => {
    // Calculate total volume for bids and asks for a quick overview
    const totalBidVolume = useMemo(() => bids.reduce((sum, order) => sum + order.quantity, 0), [bids]);
    const totalAskVolume = useMemo(() => asks.reduce((sum, order) => sum + order.quantity, 0), [asks]);

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">Live Order Book</h3>
            <div className="flex flex-col flex-grow overflow-hidden">
                {/* Asks (Sell Orders) */}
                <div className="flex-1 overflow-y-auto custom-scrollbar mb-2 pr-2">
                    <h4 className="text-lg text-red-400 mb-2 font-medium">Asks <span className="text-gray-500 text-sm">({asks.length} orders)</span></h4>
                    <table className="w-full text-sm text-gray-300 table-fixed">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-700 sticky top-0 bg-gray-800">
                                <th className="py-1 text-left w-1/3">Price ($)</th>
                                <th className="py-1 text-right w-1/3">Quantity</th>
                                <th className="py-1 text-right w-1/3">Total ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {asks.map(order => (
                                <tr key={order.id} className="hover:bg-gray-700 transition-colors duration-100">
                                    <td className="py-1 text-left text-red-300 font-mono">{order.price.toFixed(2)}</td>
                                    <td className="py-1 text-right">{order.quantity}</td>
                                    <td className="py-1 text-right">{(order.price * order.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {/* Last Traded Price Indicator */}
                <div className="text-center py-2 bg-gray-700 rounded-md my-2 border border-gray-600">
                    <span className="text-2xl font-bold tracking-wide" style={{ color: lastPrice > bids[0]?.price ? '#4CAF50' : '#F44336' }}>
                        ${lastPrice.toFixed(2)}
                    </span>
                    <span className="text-gray-400 text-xs ml-2">Last Price</span>
                </div>
                {/* Bids (Buy Orders) */}
                <div className="flex-1 overflow-y-auto custom-scrollbar mt-2 pr-2">
                    <h4 className="text-lg text-green-400 mb-2 font-medium">Bids <span className="text-gray-500 text-sm">({bids.length} orders)</span></h4>
                    <table className="w-full text-sm text-gray-300 table-fixed">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-700 sticky top-0 bg-gray-800">
                                <th className="py-1 text-left w-1/3">Price ($)</th>
                                <th className="py-1 text-right w-1/3">Quantity</th>
                                <th className="py-1 text-right w-1/3">Total ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bids.map(order => (
                                <tr key={order.id} className="hover:bg-gray-700 transition-colors duration-100">
                                    <td className="py-1 text-left text-green-300 font-mono">{order.price.toFixed(2)}</td>
                                    <td className="py-1 text-right">{order.quantity}</td>
                                    <td className="py-1 text-right">{(order.price * order.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Order Book Summary */}
            <div className="mt-4 pt-3 border-t border-gray-700 text-gray-400 text-sm flex justify-between">
                <p>Total Bid Volume: <span className="font-semibold text-green-300">{totalBidVolume}</span></p>
                <p>Total Ask Volume: <span className="font-semibold text-red-300">{totalAskVolume}</span></p>
            </div>
        </div>
    );
};

interface CandlestickChartDisplayProps {
    data: CandlestickData[];
    creditSymbol: string;
}

/**
 * Placeholder component for displaying candlestick charts.
 * In a real application, this would integrate with a charting library.
 */
const CandlestickChartDisplay: React.FC<CandlestickChartDisplayProps> = ({ data, creditSymbol }) => {
    const latestCandle = data[data.length - 1];

    // Calculate 24h change (simplified for mock)
    const firstCandle = data[0];
    const priceChange = latestCandle && firstCandle ? latestCandle.close - firstCandle.open : 0;
    const percentageChange = latestCandle && firstCandle && firstCandle.open !== 0 ? (priceChange / firstCandle.open) * 100 : 0;
    const changeColor = priceChange >= 0 ? 'text-green-400' : 'text-red-400';

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">
                {creditSymbol} Price Chart <span className="text-gray-500 text-sm">(1-min candles)</span>
            </h3>
            <div className="flex items-center justify-between mb-4">
                <div className="text-left">
                    <p className="text-3xl font-bold text-white">${latestCandle?.close.toFixed(2) || 'N/A'}</p>
                    <p className={`text-sm ${changeColor}`}>
                        {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({percentageChange.toFixed(2)}%) <span className="text-gray-500">24h</span>
                    </p>
                </div>
                <div className="text-right text-sm text-gray-400">
                    <p>High: <span className="font-semibold text-white">${latestCandle?.high.toFixed(2) || 'N/A'}</span></p>
                    <p>Low: <span className="font-semibold text-white">${latestCandle?.low.toFixed(2) || 'N/A'}</span></p>
                    <p>Volume: <span className="font-semibold text-white">{latestCandle?.volume || 'N/A'}</span></p>
                </div>
            </div>
            <div className="flex-grow bg-gray-900 rounded-md flex items-center justify-center text-gray-500 text-center p-4 border border-gray-700">
                <p className="text-lg">
                    [Placeholder for Interactive Candlestick Chart]<br />
                    A sophisticated charting library (e.g., TradingView, Recharts, ApexCharts) would render here.
                    <br /><br />
                    Currently displaying {data.length} data points.
                    {latestCandle && (
                        <>
                            <br />
                            <span className="text-gray-400 text-sm">Latest Candle:</span><br />
                            <span className="font-mono text-white">O:{latestCandle.open} H:{latestCandle.high} L:{latestCandle.low} C:{latestCandle.close} V:{latestCandle.volume}</span>
                        </>
                    )}
                </p>
            </div>
            <div className="mt-4 flex justify-around text-sm text-gray-400 border-t border-gray-700 pt-3">
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">1H</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">1D</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">1W</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">1M</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">3M</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">1Y</button>
                <button className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded transition-colors duration-150">All</button>
            </div>
        </div>
    );
};

interface AIForecastPanelProps {
    forecast: AIForecast | null;
    creditSymbol: string;
}

/**
 * Displays the AI-generated price forecast and its contributing factors.
 */
const AIForecastPanel: React.FC<AIForecastPanelProps> = ({ forecast, creditSymbol }) => {
    const [countdown, setCountdown] = useState(forecast?.nextUpdateInSeconds || 0);

    // Manages the countdown timer for the next AI forecast update
    useEffect(() => {
        if (!forecast) {
            setCountdown(0);
            return;
        }
        setCountdown(forecast.nextUpdateInSeconds);
        const timer = setInterval(() => {
            setCountdown(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [forecast]); // Re-run effect when a new forecast arrives

    // Helper to get color based on prediction
    const getPredictionColor = (prediction: AIForecast['prediction']) => {
        switch (prediction) {
            case 'bullish': return 'text-green-400';
            case 'bearish': return 'text-red-400';
            case 'neutral': return 'text-yellow-400';
            default: return 'text-gray-400';
        }
    };

    if (!forecast) {
        return (
            <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col justify-center items-center text-gray-500 border border-gray-700">
                <p className="text-lg animate-pulse">Loading AI Forecast for {creditSymbol}...</p>
                <p className="text-sm mt-2">Analyzing vast datasets: regulatory news, satellite imagery, industrial output, and market sentiment.</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">AI Price Forecast for {creditSymbol}</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2">
                <div className="mb-4 p-3 bg-gray-700 rounded-md border border-gray-600">
                    <p className="text-lg flex items-center justify-between">
                        Prediction: <span className={`${getPredictionColor(forecast.prediction)} font-bold text-2xl`}>{forecast.prediction.toUpperCase()}</span>
                    </p>
                    <p className="text-gray-300 mt-1">Confidence: <span className="font-semibold text-white">{(forecast.confidence * 100).toFixed(0)}%</span></p>
                    <p className="text-gray-300 mt-1">
                        Target Price Range: <span className="font-semibold text-white">${forecast.targetPriceRange[0].toFixed(2)} - ${forecast.targetPriceRange[1].toFixed(2)}</span>
                    </p>
                </div>

                <div className="mb-4">
                    <h4 className="text-lg text-white mb-2 font-medium">Key Influencing Factors:</h4>
                    <ul className="list-disc list-inside text-gray-400 text-sm space-y-2 pl-2">
                        {forecast.factors.regulatoryNews.map((news, i) => (
                            <li key={`news-${i}`} className="flex items-start">
                                <span className="mr-2 text-blue-400">&#9679;</span> <span><span className="font-semibold text-gray-300">Regulatory News:</span> {news}</span>
                            </li>
                        ))}
                        <li className="flex items-start">
                            <span className="mr-2 text-green-400">&#9679;</span> <span><span className="font-semibold text-gray-300">Satellite Imagery:</span> {forecast.factors.satelliteImagery}</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2 text-yellow-400">&#9679;</span> <span><span className="font-semibold text-gray-300">Industrial Output:</span> {forecast.factors.industrialOutput}</span>
                        </li>
                        <li className="flex items-start">
                            <span className="mr-2 text-purple-400">&#9679;</span> <span><span className="font-semibold text-gray-300">Market Sentiment Score:</span> {forecast.factors.sentimentScore.toFixed(2)}</span>
                        </li>
                    </ul>
                </div>

                <div className="text-sm text-gray-500 mt-auto pt-4 border-t border-gray-700">
                    <p>Last Updated: <span className="font-semibold text-gray-300">{new Date(forecast.timestamp).toLocaleTimeString()}</span></p>
                    <p className="mt-1">Next Update In: <span className="font-bold text-white text-lg">{countdown}</span> seconds</p>
                    <button className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm font-semibold transition-colors duration-200">
                        Request Detailed AI Report
                    </button>
                </div>
            </div>
        </div>
    );
};

interface PortfolioTrackerProps {
    portfolio: PortfolioItem[];
}

/**
 * Displays the user's carbon credit portfolio, including value and offset potential.
 */
const PortfolioTracker: React.FC<PortfolioTrackerProps> = ({ portfolio }) => {
    // Calculate total portfolio value and carbon offset potential
    const totalPortfolioValue = useMemo(() =>
        portfolio.reduce((sum, item) => sum + item.quantity * item.currentPrice, 0),
        [portfolio]
    );
    const totalCarbonOffset = useMemo(() =>
        portfolio.reduce((sum, item) => sum + item.totalOffsetPotential, 0),
        [portfolio]
    );

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">Your Portfolio</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2">
                <table className="w-full text-sm text-gray-300 table-auto">
                    <thead>
                        <tr className="text-gray-400 border-b border-gray-700 sticky top-0 bg-gray-800">
                            <th className="py-2 text-left">Credit</th>
                            <th className="py-2 text-right">Qty</th>
                            <th className="py-2 text-right">Avg. Price</th>
                            <th className="py-2 text-right">Current Price</th>
                            <th className="py-2 text-right">Value</th>
                            <th className="py-2 text-right">Offset (tCO2)</th>
                            <th className="py-2 text-right">P&L</th>
                        </tr>
                    </thead>
                    <tbody>
                        {portfolio.length === 0 && (
                            <tr>
                                <td colSpan={7} className="py-4 text-center text-gray-500">No holdings in your portfolio.</td>
                            </tr>
                        )}
                        {portfolio.map(item => {
                            const currentValue = item.quantity * item.currentPrice;
                            const investedValue = item.quantity * item.averagePrice;
                            const pnl = currentValue - investedValue;
                            const pnlColor = pnl >= 0 ? 'text-green-400' : 'text-red-400';
                            return (
                                <tr key={item.creditSymbol} className="hover:bg-gray-700 border-b border-gray-900 last:border-b-0 transition-colors duration-100">
                                    <td className="py-2 text-left font-medium text-white">{item.creditSymbol}</td>
                                    <td className="py-2 text-right">{item.quantity}</td>
                                    <td className="py-2 text-right">${item.averagePrice.toFixed(2)}</td>
                                    <td className="py-2 text-right">${item.currentPrice.toFixed(2)}</td>
                                    <td className="py-2 text-right">${currentValue.toFixed(2)}</td>
                                    <td className="py-2 text-right">{item.totalOffsetPotential.toFixed(2)}</td>
                                    <td className={`py-2 text-right font-semibold ${pnlColor}`}>
                                        {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-700 text-gray-300">
                <p className="flex justify-between items-center">
                    <span className="font-semibold text-lg">Total Portfolio Value:</span>
                    <span className="font-bold text-2xl text-green-300">${totalPortfolioValue.toFixed(2)}</span>
                </p>
                <p className="flex justify-between items-center mt-2">
                    <span className="font-semibold text-lg">Total Carbon Offset Potential:</span>
                    <span className="font-bold text-2xl text-blue-300">{totalCarbonOffset.toFixed(2)} tCO2</span>
                </p>
            </div>
        </div>
    );
};

interface TradingControlsProps {
    selectedCredit: CarbonCreditType;
    currentPrice: number;
    onPlaceOrder: (type: 'buy' | 'sell', quantity: number, price: number) => void;
}

/**
 * Provides controls for placing buy and sell orders for the selected carbon credit.
 */
const TradingControls: React.FC<TradingControlsProps> = ({ selectedCredit, currentPrice, onPlaceOrder }) => {
    const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
    const [quantity, setQuantity] = useState<number>(selectedCredit.minTradeSize);
    const [price, setPrice] = useState<number>(currentPrice);
    const [orderMessage, setOrderMessage] = useState<string | null>(null);
    const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

    // Update price when currentPrice changes (e.g., market moves)
    useEffect(() => {
        setPrice(currentPrice);
    }, [currentPrice]);

    // Reset message after a few seconds
    useEffect(() => {
        if (orderMessage) {
            const timer = setTimeout(() => setOrderMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [orderMessage]);

    const handlePlaceOrder = () => {
        setOrderMessage(null); // Clear previous messages

        if (quantity < selectedCredit.minTradeSize) {
            setOrderMessage(`Error: Minimum trade size is ${selectedCredit.minTradeSize} ${selectedCredit.symbol}.`);
            setMessageType('error');
            return;
        }
        if (price <= 0) {
            setOrderMessage('Error: Price must be a positive value.');
            setMessageType('error');
            return;
        }
        if (quantity * price > 100000) { // Arbitrary limit for mock
            setOrderMessage('Error: Max order value is $100,000 for simulation.');
            setMessageType('error');
            return;
        }

        onPlaceOrder(orderType, quantity, price);
        setOrderMessage(`${orderType.toUpperCase()} order for ${quantity} ${selectedCredit.symbol} at $${price.toFixed(2)} placed successfully!`);
        setMessageType('success');
        // Optionally reset quantity/price or keep for quick re-order
        setQuantity(selectedCredit.minTradeSize);
        // setPrice(currentPrice); // Could reset price to current market price
    };

    const messageColorClass = useMemo(() => {
        switch (messageType) {
            case 'success': return 'text-green-400';
            case 'error': return 'text-red-400';
            case 'info': return 'text-gray-300';
            default: return 'text-gray-300';
        }
    }, [messageType]);

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg h-full flex flex-col border border-gray-700">
            <h3 className="text-xl font-semibold text-white mb-4 border-b border-gray-700 pb-3">Trade {selectedCredit.symbol}</h3>

            {/* Buy/Sell Toggle */}
            <div className="flex mb-4 bg-gray-700 rounded-md p-1">
                <button
                    className={`flex-1 py-2 rounded-md transition-all duration-200 ${orderType === 'buy' ? 'bg-green-600 hover:bg-green-700 shadow-md' : 'hover:bg-gray-600'} text-white font-semibold`}
                    onClick={() => setOrderType('buy')}
                >
                    Buy
                </button>
                <button
                    className={`flex-1 py-2 rounded-md transition-all duration-200 ${orderType === 'sell' ? 'bg-red-600 hover:bg-red-700 shadow-md' : 'hover:bg-gray-600'} text-white font-semibold`}
                    onClick={() => setOrderType('sell')}
                >
                    Sell
                </button>
            </div>

            <div className="space-y-4 flex-grow">
                {/* Quantity Input */}
                <div>
                    <label htmlFor="quantity" className="block text-gray-300 text-sm font-bold mb-2">Quantity ({selectedCredit.symbol})</label>
                    <input
                        type="number"
                        id="quantity"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(selectedCredit.minTradeSize, parseFloat(e.target.value) || 0))}
                        min={selectedCredit.minTradeSize}
                        step={selectedCredit.minTradeSize}
                        className="shadow appearance-none border rounded w-full py-2 px-3 bg-gray-700 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-600"
                        aria-label="Order Quantity"
                    />
                </div>
                {/* Price Input */}
                <div>
                    <label htmlFor="price" className="block text-gray-300 text-sm font-bold mb-2">Price ($)</label>
                    <input
                        type="number"
                        id="price"
                        value={price}
                        onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                        step={selectedCredit.tickSize}
                        className="shadow appearance-none border rounded w-full py-2 px-3 bg-gray-700 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-600"
                        aria-label="Order Price"
                    />
                </div>
                {/* Order Summary */}
                <div className="text-gray-400 text-sm p-3 bg-gray-700 rounded-md border border-gray-600">
                    <p className="flex justify-between"><span>Order Type:</span> <span className={`font-semibold ${orderType === 'buy' ? 'text-green-300' : 'text-red-300'}`}>{orderType.toUpperCase()}</span></p>
                    <p className="flex justify-between"><span>Total Cost/Revenue:</span> <span className="font-semibold text-white">${(quantity * price).toFixed(2)}</span></p>
                    <p className="flex justify-between"><span>Min Trade Size:</span> <span className="font-semibold">{selectedCredit.minTradeSize}</span></p>
                    <p className="flex justify-between"><span>Tick Size:</span> <span className="font-semibold">{selectedCredit.tickSize.toFixed(2)}</span></p>
                </div>
            </div>

            {/* Place Order Button */}
            <button
                className={`mt-6 py-3 rounded-md ${orderType === 'buy' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'} text-white font-bold text-lg transition-colors duration-200 shadow-lg`}
                onClick={handlePlaceOrder}
                aria-label={`Place ${orderType} order`}
            >
                Place {orderType.toUpperCase()} Order
            </button>

            {/* Order Message */}
            {orderMessage && (
                <p className={`mt-3 text-center text-sm font-medium ${messageColorClass} animate-fade-in`}>{orderMessage}</p>
            )}
        </div>
    );
};


// --- Main CarbonCreditMarketplace Component ---

const CarbonCreditMarketplace: React.FC = () => {
    const [selectedCredit, setSelectedCredit] = useState<CarbonCreditType>(MOCK_CREDIT_TYPES[0]);
    const [orderBook, setOrderBook] = useState<{ bids: Order[]; asks: Order[] }>({ bids: [], asks: [] });
    const [candlestickData, setCandlestickData] = useState<CandlestickData[]>([]);
    const [aiForecast, setAiForecast] = useState<AIForecast | null>(null);
    const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
    const [lastTradedPrice, setLastTradedPrice] = useState<number>(100); // Initial mock price

    // Ref to keep track of the latest price for AI forecast generation and other updates
    const latestPriceRef = useRef(lastTradedPrice);
    useEffect(() => {
        latestPriceRef.current = lastTradedPrice;
    }, [lastTradedPrice]);

    // --- Data Initialization and Real-time Simulation ---
    useEffect(() => {
        // --- Initial Data Load ---
        const initialCandles = generateMockCandlestickData(selectedCredit.symbol, 200, 100); // More initial candles
        setCandlestickData(initialCandles);
        const initialPrice = initialCandles[initialCandles.length - 1]?.close || 100;
        setLastTradedPrice(initialPrice);
        setOrderBook(generateMockOrderBook(selectedCredit.symbol, initialPrice));
        setAiForecast(generateMockAIForecast(selectedCredit.symbol, initialPrice));
        setPortfolio(generateMockPortfolio());

        // --- Simulate Real-time Market Updates ---
        const marketUpdateInterval = setInterval(() => {
            // 1. Simulate price fluctuation
            const newPrice = generateRandomPrice(latestPriceRef.current, 0.005); // Small, continuous fluctuations
            setLastTradedPrice(newPrice);

            // 2. Update order book: add/remove orders, adjust prices slightly
            setOrderBook(prev => {
                // Slightly adjust existing order prices
                const newBids = prev.bids.map(order => ({ ...order, price: generateRandomPrice(order.price, 0.001) }));
                const newAsks = prev.asks.map(order => ({ ...order, price: generateRandomPrice(order.price, 0.001) }));

                // Simulate new orders entering the market
                if (Math.random() < 0.5) newBids.push(generateMockOrder(selectedCredit.symbol, 'buy', newPrice * (1 - Math.random() * 0.01)));
                if (Math.random() < 0.5) newAsks.push(generateMockOrder(selectedCredit.symbol, 'sell', newPrice * (1 + Math.random() * 0.01)));

                // Keep order book size manageable (e.g., max 40 bids/asks)
                if (newBids.length > 40) newBids.shift();
                if (newAsks.length > 40) newAsks.shift();

                // Sort to maintain order book integrity
                newBids.sort((a, b) => b.price - a.price); // Highest bid first
                newAsks.sort((a, b) => a.price - b.price); // Lowest ask first

                return { bids: newBids, asks: newAsks };
            });

            // 3. Update candlestick data (add a new candle or update the last one)
            setCandlestickData(prev => {
                const lastCandle = prev[prev.length - 1];
                const now = Date.now();
                const oneMinute = 60 * 1000;

                if (lastCandle && (now - lastCandle.time) < oneMinute) {
                    // If within the current minute, update the last candle
                    const updatedCandle = {
                        ...lastCandle,
                        high: Math.max(lastCandle.high, newPrice),
                        low: Math.min(lastCandle.low, newPrice),
                        close: newPrice,
                        volume: lastCandle.volume + Math.floor(Math.random() * 20), // Simulate small trades adding to volume
                    };
                    return [...prev.slice(0, -1), updatedCandle];
                } else {
                    // If a new minute starts, add a new candle
                    const newCandle: CandlestickData = {
                        time: now - (now % oneMinute), // Align to the start of the current minute
                        open: newPrice,
                        high: newPrice,
                        low: newPrice,
                        close: newPrice,
                        volume: Math.floor(Math.random() * 100) + 20, // Initial volume for new candle
                    };
                    // Keep a maximum of 200 candles for performance
                    return [...prev.slice(prev.length >= 200 ? 1 : 0), newCandle];
                }
            });

            // 4. Update portfolio current prices
            setPortfolio(prev => prev.map(item => ({
                ...item,
                currentPrice: item.creditSymbol === selectedCredit.symbol ? newPrice : generateRandomPrice(item.currentPrice, 0.002), // Other credits also fluctuate
                lastUpdated: Date.now(),
            })));

        }, 500); // Update every 500ms for a high-frequency feel

        // --- AI Forecast Update Interval ---
        const aiUpdateInterval = setInterval(() => {
            setAiForecast(generateMockAIForecast(selectedCredit.symbol, latestPriceRef.current));
        }, (aiForecast?.nextUpdateInSeconds || 60) * 1000); // Use the forecast's own update interval, default 60s

        // Cleanup function for intervals
        return () => {
            clearInterval(marketUpdateInterval);
            clearInterval(aiUpdateInterval);
        };
    }, [selectedCredit]); // Re-run effect if the selected carbon credit changes

    // Handler for placing orders
    const handlePlaceOrder = useCallback((type: 'buy' | 'sell', quantity: number, price: number) => {
        console.log(`User placing ${type} order for ${quantity} ${selectedCredit.symbol} at $${price.toFixed(2)}`);

        const newOrder: Order = {
            id: `USER-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            type,
            price,
            quantity,
            timestamp: Date.now(),
            traderId: 'CURRENT_USER', // Represents the logged-in user
        };

        // Add user's order to the order book
        setOrderBook(prev => {
            if (type === 'buy') {
                const newBids = [...prev.bids, newOrder].sort((a, b) => b.price - a.price);
                return { ...prev, bids: newBids };
            } else { // type === 'sell'
                const newAsks = [...prev.asks, newOrder].sort((a, b) => a.price - b.price);
                return { ...prev, asks: newAsks };
            }
        });

        // Simulate immediate trade execution if a matching order exists
        let executedQuantity = 0;
        let executedPrice = 0;

        if (type === 'buy') {
            const matchingAskIndex = orderBook.asks.findIndex(ask => ask.price <= price);
            if (matchingAskIndex > -1) {
                const matchingAsk = orderBook.asks[matchingAskIndex];
                executedQuantity = Math.min(quantity, matchingAsk.quantity);
                executedPrice = matchingAsk.price; // Trade at the ask price

                console.log(`Simulating immediate BUY trade execution: ${executedQuantity} ${selectedCredit.symbol} at $${executedPrice.toFixed(2)}`);

                // Update order book after partial/full execution
                setOrderBook(prev => {
                    const updatedAsks = [...prev.asks];
                    const updatedBids = prev.bids.filter(bid => bid.id !== newOrder.id); // Remove user's order if fully executed

                    if (executedQuantity === matchingAsk.quantity) {
                        updatedAsks.splice(matchingAskIndex, 1); // Remove fully matched ask
                    } else {
                        updatedAsks[matchingAskIndex] = { ...matchingAsk, quantity: matchingAsk.quantity - executedQuantity }; // Update partially matched ask
                    }

                    // If user's order was partially filled, re-add remaining quantity
                    if (executedQuantity < quantity) {
                        updatedBids.push({ ...newOrder, quantity: quantity - executedQuantity });
                    }

                    updatedBids.sort((a, b) => b.price - a.price);
                    updatedAsks.sort((a, b) => a.price - b.price);
                    return { bids: updatedBids, asks: updatedAsks };
                });
            }
        } else { // type === 'sell'
            const matchingBidIndex = orderBook.bids.findIndex(bid => bid.price >= price);
            if (matchingBidIndex > -1) {
                const matchingBid = orderBook.bids[matchingBidIndex];
                executedQuantity = Math.min(quantity, matchingBid.quantity);
                executedPrice = matchingBid.price; // Trade at the bid price

                console.log(`Simulating immediate SELL trade execution: ${executedQuantity} ${selectedCredit.symbol} at $${executedPrice.toFixed(2)}`);

                // Update order book after partial/full execution
                setOrderBook(prev => {
                    const updatedBids = [...prev.bids];
                    const updatedAsks = prev.asks.filter(ask => ask.id !== newOrder.id); // Remove user's order if fully executed

                    if (executedQuantity === matchingBid.quantity) {
                        updatedBids.splice(matchingBidIndex, 1); // Remove fully matched bid
                    } else {
                        updatedBids[matchingBidIndex] = { ...matchingBid, quantity: matchingBid.quantity - executedQuantity }; // Update partially matched bid
                    }

                    // If user's order was partially filled, re-add remaining quantity
                    if (executedQuantity < quantity) {
                        updatedAsks.push({ ...newOrder, quantity: quantity - executedQuantity });
                    }

                    updatedBids.sort((a, b) => b.price - a.price);
                    updatedAsks.sort((a, b) => a.price - b.price);
                    return { bids: updatedBids, asks: updatedAsks };
                });
            }
        }

        // Update portfolio based on executed trades or pending orders
        setPortfolio(prev => {
            const existingItemIndex = prev.findIndex(item => item.creditSymbol === selectedCredit.symbol);
            let newPortfolio = [...prev];

            if (existingItemIndex > -1) {
                const existingItem = newPortfolio[existingItemIndex];
                let newQuantity = existingItem.quantity;
                let newAveragePrice = existingItem.averagePrice;

                if (type === 'buy') {
                    // If trade executed, use executed price, otherwise use order price for pending
                    const effectivePrice = executedQuantity > 0 ? executedPrice : price;
                    const effectiveQuantity = executedQuantity > 0 ? executedQuantity : quantity;

                    newQuantity += effectiveQuantity;
                    newAveragePrice = ((existingItem.averagePrice * existingItem.quantity) + (effectivePrice * effectiveQuantity)) / newQuantity;
                } else { // sell
                    const effectiveQuantity = executedQuantity > 0 ? executedQuantity : quantity;
                    newQuantity -= effectiveQuantity;
                    if (newQuantity < 0) newQuantity = 0; // Prevent negative holdings for simplicity
                    // Average price doesn't change on sell, only quantity
                }

                newPortfolio[existingItemIndex] = {
                    ...existingItem,
                    quantity: newQuantity,
                    averagePrice: newAveragePrice,
                    totalOffsetPotential: newQuantity * (Math.random() * 0.5 + 1), // Re-calculate based on new quantity
                    lastUpdated: Date.now(),
                };
            } else if (type === 'buy' && (executedQuantity > 0 || quantity > 0)) {
                // Add new item to portfolio if buying a new credit type
                const effectivePrice = executedQuantity > 0 ? executedPrice : price;
                const effectiveQuantity = executedQuantity > 0 ? executedQuantity : quantity;
                newPortfolio.push({
                    creditSymbol: selectedCredit.symbol,
                    quantity: effectiveQuantity,
                    averagePrice: effectivePrice,
                    currentPrice: latestPriceRef.current,
                    totalOffsetPotential: effectiveQuantity * (Math.random() * 0.5 + 1),
                    lastUpdated: Date.now(),
                });
            }
            return newPortfolio;
        });

    }, [selectedCredit, orderBook.asks, orderBook.bids, latestPriceRef]); // Include orderBook and latestPriceRef in deps for matching logic

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6 font-sans">
            {/* Custom Scrollbar Styles */}
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #374151; /* gray-700 */
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #6B7280; /* gray-500 */
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #9CA3AF; /* gray-400 */
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
            `}</style>
            <h1 className="text-5xl font-extrabold mb-4 text-center text-green-400 drop-shadow-lg">Carbon Credit AI Marketplace</h1>
            <p className="text-center text-gray-400 mb-8 text-lg">High-Frequency Trading for Environmental Derivatives with Predictive AI</p>

            {/* Credit Type Selector */}
            <div className="mb-8 flex flex-wrap justify-center gap-3 p-4 bg-gray-800 rounded-lg shadow-xl border border-gray-700">
                {MOCK_CREDIT_TYPES.map(credit => (
                    <button
                        key={credit.id}
                        className={`px-5 py-2 rounded-full font-semibold text-sm transition-all duration-200 ease-in-out transform hover:scale-105 ${
                            selectedCredit.id === credit.id
                                ? 'bg-green-600 text-white shadow-md ring-2 ring-green-400'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                        onClick={() => setSelectedCredit(credit)}
                        aria-pressed={selectedCredit.id === credit.id}
                    >
                        {credit.symbol} - {credit.name}
                    </button>
                ))}
            </div>

            {/* Main Grid Layout for Trading Interface */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-[calc(100vh-300px)]">
                {/* Column 1: Order Book */}
                <div className="lg:col-span-1 flex flex-col">
                    <OrderBook bids={orderBook.bids} asks={orderBook.asks} lastPrice={lastTradedPrice} />
                </div>

                {/* Column 2 & 3: Candlestick Chart */}
                <div className="lg:col-span-2 flex flex-col">
                    <CandlestickChartDisplay data={candlestickData} creditSymbol={selectedCredit.symbol} />
                </div>

                {/* Column 4: Trading Controls */}
                <div className="lg:col-span-1 flex flex-col">
                    <TradingControls
                        selectedCredit={selectedCredit}
                        currentPrice={lastTradedPrice}
                        onPlaceOrder={handlePlaceOrder}
                    />
                </div>

                {/* Row 2, Column 1 & 2: AI Forecast */}
                <div className="lg:col-span-2 flex flex-col">
                    <AIForecastPanel forecast={aiForecast} creditSymbol={selectedCredit.symbol} />
                </div>

                {/* Row 2, Column 3 & 4: Portfolio Tracker */}
                <div className="lg:col-span-2 flex flex-col">
                    <PortfolioTracker portfolio={portfolio} />
                </div>
            </div>

            <footer className="mt-12 text-center text-gray-500 text-sm border-t border-gray-700 pt-6">
                <p>&copy; {new Date().getFullYear()} EcoTrade AI. All rights reserved. This is a simulated high-frequency trading interface.</p>
                <p className="mt-2">Disclaimer: Market data and AI forecasts are for demonstration purposes only and do not reflect real-world conditions. Do not use for actual financial decisions.</p>
                <p className="mt-1">Powered by advanced AI algorithms and real-time environmental data streams.</p>
            </footer>
        </div>
    );
};

export default CarbonCreditMarketplace;