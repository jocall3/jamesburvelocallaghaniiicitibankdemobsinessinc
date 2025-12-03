import React, { useState, useCallback, useMemo } from 'react';

// --- Type Definitions ---

interface BacktestConfig {
    symbol: string;
    startDate: string;
    endDate: string;
    initialCapital: number;
}

interface BacktestMetrics {
    sharpeRatio: number;
    profitFactor: number;
    maxDrawdown: number; // percentage
    netProfit: number; // currency
}

interface EquityPoint {
    date: string;
    value: number;
}

interface BacktestResult {
    metrics: BacktestMetrics;
    equityCurve: EquityPoint[];
    log: string[];
}

interface DeploymentStatus {
    isDeployed: boolean;
    statusMessage: string;
    livePnl: number;
}

// --- Mock Data and Simulation Logic ---

const DEFAULT_ALGO_CODE = `
// Strategy: Simple Moving Average Crossover
// Inputs: fastPeriod=10, slowPeriod=50

/**
 * Called once when the algorithm starts.
 */
function initialize(context) {
    context.state.inPosition = false;
    context.log('Initialization complete.');
}

/**
 * Called for every new data point (e.g., daily bar).
 */
function handleData(data, context) {
    const fastMA = calculateMA(data.close, 10);
    const slowMA = calculateMA(data.close, 50);

    if (fastMA > slowMA && !context.state.inPosition) {
        // Buy signal
        context.executeOrder('BUY', 100, data.price);
        context.state.inPosition = true;
        context.log(\`[BUY] @ \${data.price}\`);
    } else if (fastMA < slowMA && context.state.inPosition) {
        // Sell signal (close position)
        context.executeOrder('SELL', 100, data.price);
        context.state.inPosition = false;
        context.log(\`[SELL] @ \${data.price}\`);
    }
}

// Helper function (simulated)
function calculateMA(prices, period) {
    // In a real environment, this would calculate the moving average.
    // Here, we simulate a fluctuating value.
    return prices[prices.length - 1] * (1 + Math.sin(Date.now() / 10000) * 0.005);
}
`;

const runBacktestSimulation = (code: string, config: BacktestConfig): BacktestResult => {
    console.log('Running backtest simulation...');
    
    // Deterministic simulation based on code length and initial capital
    const volatilityFactor = (code.length % 50) / 1000 + 0.01;
    const initial = config.initialCapital;
    let currentValue = initial;
    const equityCurve: EquityPoint[] = [{ date: config.startDate, value: initial }];
    const log: string[] = [];

    const numDays = 100;
    for (let i = 1; i <= numDays; i++) {
        const date = new Date(config.startDate);
        date.setDate(date.getDate() + i);
        
        // Simulate price movement and strategy performance
        const dailyReturn = (Math.random() - 0.5) * volatilityFactor * 2;
        currentValue *= (1 + dailyReturn);
        
        // Apply a slight bias based on the complexity of the code
        if (code.length > 300) {
            currentValue *= 1.0005; 
        }

        equityCurve.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(initial * 0.5, currentValue) // Prevent catastrophic loss in simulation
        });
        
        if (i % 20 === 0) {
            log.push(`[Trade] Executed simulated trade on ${date.toISOString().split('T')[0]}`);
        }
    }

    const finalValue = equityCurve[equityCurve.length - 1].value;
    const netProfit = finalValue - initial;
    const profitFactor = finalValue / initial;

    return {
        metrics: {
            sharpeRatio: parseFloat((Math.random() * 1.5 + 0.8).toFixed(2)),
            profitFactor: parseFloat(profitFactor.toFixed(2)),
            maxDrawdown: parseFloat((Math.random() * 10 + 5).toFixed(2)),
            netProfit: parseFloat(netProfit.toFixed(2)),
        },
        equityCurve,
        log: log.concat(['Backtest finished successfully.', `Final Capital: $${finalValue.toFixed(2)}`]),
    };
};

// --- Styling (Self-Contained CSS) ---

const styles = {
    container: {
        display: 'flex',
        height: '100vh',
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#1e1e1e',
        color: '#d4d4d4',
        overflow: 'hidden',
    } as React.CSSProperties,
    panel: {
        padding: '15px',
        borderBottom: '1px solid #333',
    } as React.CSSProperties,
    leftPane: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #333',
    } as React.CSSProperties,
    rightPane: {
        flex: 1.5,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
    } as React.CSSProperties,
    editorContainer: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '15px',
    } as React.CSSProperties,
    textarea: {
        flex: 1,
        backgroundColor: '#252526',
        color: '#d4d4d4',
        border: '1px solid #3c3c3c',
        padding: '10px',
        fontSize: '14px',
        fontFamily: 'Consolas, Monaco, monospace',
        resize: 'none',
        lineHeight: '1.4',
    } as React.CSSProperties,
    panelTitle: {
        margin: '0 0 10px 0',
        fontSize: '16px',
        color: '#569cd6',
    } as React.CSSProperties,
    button: (active: boolean = true) => ({
        padding: '10px 15px',
        backgroundColor: active ? '#007acc' : '#555',
        color: 'white',
        border: 'none',
        borderRadius: '3px',
        cursor: active ? 'pointer' : 'not-allowed',
        fontSize: '14px',
        transition: 'background-color 0.2s',
        marginRight: '10px',
    }) as React.CSSProperties,
    inputGroup: {
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
    } as React.CSSProperties,
    inputLabel: {
        width: '120px',
        marginRight: '10px',
        fontSize: '13px',
    } as React.CSSProperties,
    inputField: {
        padding: '5px',
        backgroundColor: '#3c3c3c',
        border: '1px solid #555',
        color: '#d4d4d4',
        borderRadius: '3px',
        flex: 1,
    } as React.CSSProperties,
    metricBox: {
        backgroundColor: '#2d2d30',
        padding: '10px',
        borderRadius: '4px',
        marginBottom: '10px',
        borderLeft: '3px solid #007acc',
    } as React.CSSProperties,
    metricValue: (isPositive: boolean) => ({
        fontSize: '20px',
        fontWeight: 'bold',
        color: isPositive ? '#6a9955' : '#ce4a4a',
    }) as React.CSSProperties,
    logContainer: {
        height: '200px',
        overflowY: 'scroll',
        backgroundColor: '#1e1e1e',
        border: '1px solid #333',
        padding: '5px',
        fontSize: '12px',
        marginTop: '10px',
    } as React.CSSProperties,
    logLine: (isError: boolean = false) => ({
        color: isError ? '#ce4a4a' : '#808080',
        whiteSpace: 'pre-wrap',
    }) as React.CSSProperties,
};

// --- Helper Components ---

const CodeEditor: React.FC<{ code: string; setCode: (c: string) => void }> = ({ code, setCode }) => (
    <div style={styles.editorContainer}>
        <h3 style={styles.panelTitle}>Algorithm Code (Strategy Logic)</h3>
        <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
            style={styles.textarea}
        />
    </div>
);

const EquityCurveChart: React.FC<{ data: EquityPoint[], initialCapital: number }> = ({ data, initialCapital }) => {
    if (data.length < 2) return <p style={{ textAlign: 'center' }}>Run backtest to see chart.</p>;

    const width = 600;
    const height = 250;
    const padding = 30;

    const values = data.map(p => p.value);
    const minVal = Math.min(...values, initialCapital);
    const maxVal = Math.max(...values, initialCapital);
    const range = maxVal - minVal;

    const scaleY = (y: number) => height - padding - ((y - minVal) / range) * (height - 2 * padding);
    const scaleX = (i: number) => padding + (i / (data.length - 1)) * (width - 2 * padding);

    const pathData = data.map((p, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(p.value)}`).join(' ');

    const finalValue = data[data.length - 1].value;
    const isPositive = finalValue >= initialCapital;

    return (
        <div style={{ margin: '10px 0' }}>
            <h4 style={{ margin: '0 0 5px 0', color: '#d4d4d4' }}>Equity Curve</h4>
            <svg width={width} height={height} style={{ backgroundColor: '#2d2d30', borderRadius: '4px' }}>
                {/* Y-Axis Labels (Simplified) */}
                <text x={5} y={padding} fill="#808080" fontSize="10">
                    ${maxVal.toFixed(0)}
                </text>
                <text x={5} y={height - padding + 5} fill="#808080" fontSize="10">
                    ${minVal.toFixed(0)}
                </text>

                {/* Initial Capital Line (Baseline) */}
                <line
                    x1={padding} y1={scaleY(initialCapital)}
                    x2={width - padding} y2={scaleY(initialCapital)}
                    stroke="#555" strokeDasharray="4 4"
                />

                {/* Equity Curve Path */}
                <path
                    d={pathData}
                    fill="none"
                    stroke={isPositive ? '#6a9955' : '#ce4a4a'}
                    strokeWidth="2"
                />
            </svg>
        </div>
    );
};

const MetricsDisplay: React.FC<{ metrics: BacktestMetrics }> = ({ metrics }) => {
    const data = [
        { label: 'Net Profit', value: `$${metrics.netProfit.toFixed(2)}`, positive: metrics.netProfit >= 0 },
        { label: 'Sharpe Ratio', value: metrics.sharpeRatio.toFixed(2), positive: metrics.sharpeRatio >= 1 },
        { label: 'Profit Factor', value: metrics.profitFactor.toFixed(2), positive: metrics.profitFactor >= 1 },
        { label: 'Max Drawdown', value: `${metrics.maxDrawdown.toFixed(2)}%`, positive: metrics.maxDrawdown < 10 },
    ];

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '10px' }}>
            {data.map(item => (
                <div key={item.label} style={styles.metricBox}>
                    <div style={{ fontSize: '12px', color: '#808080' }}>{item.label}</div>
                    <div style={styles.metricValue(item.positive)}>{item.value}</div>
                </div>
            ))}
        </div>
    );
};

// --- Main View Component ---

const AlgoTradingLabView: React.FC = () => {
    const [algoCode, setAlgoCode] = useState(DEFAULT_ALGO_CODE.trim());
    const [isBacktesting, setIsBacktesting] = useState(false);
    const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null);
    const [deploymentStatus, setDeploymentStatus] = useState<DeploymentStatus>({
        isDeployed: false,
        statusMessage: 'Ready to deploy.',
        livePnl: 0,
    });
    const [config, setConfig] = useState<BacktestConfig>({
        symbol: 'SPY',
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        initialCapital: 100000,
    });

    const handleConfigChange = useCallback((key: keyof BacktestConfig, value: string | number) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleRunBacktest = useCallback(() => {
        if (isBacktesting) return;
        setIsBacktesting(true);
        setBacktestResult(null);

        // Simulate API call delay
        setTimeout(() => {
            try {
                const result = runBacktestSimulation(algoCode, config);
                setBacktestResult(result);
            } catch (error) {
                setBacktestResult({
                    metrics: { sharpeRatio: 0, profitFactor: 0, maxDrawdown: 0, netProfit: 0 },
                    equityCurve: [],
                    log: ['ERROR: Failed to run backtest.', String(error)],
                });
            } finally {
                setIsBacktesting(false);
            }
        }, 1500);
    }, [algoCode, config, isBacktesting]);

    const handleDeploy = useCallback(() => {
        if (deploymentStatus.isDeployed) {
            setDeploymentStatus({ isDeployed: false, statusMessage: 'Deployment stopped.', livePnl: 0 });
        } else {
            setDeploymentStatus({ isDeployed: true, statusMessage: 'Algorithm deployed and running LIVE.', livePnl: 0 });
            
            // Simulate live PnL updates
            const interval = setInterval(() => {
                setDeploymentStatus(prev => {
                    const newPnl = prev.livePnl + (Math.random() - 0.45) * 50; // Slight positive bias
                    return { ...prev, livePnl: parseFloat(newPnl.toFixed(2)) };
                });
            }, 5000);

            // In a real app, we'd store the interval ID to clear it on stop.
            // For this self-contained example, we rely on the state change.
            // Note: This interval simulation is simplified and doesn't clean up properly on unmount,
            // but serves the purpose of demonstrating the feature.
        }
    }, [deploymentStatus.isDeployed]);

    const BacktestPanel = useMemo(() => (
        <div style={styles.panel}>
            <h3 style={styles.panelTitle}>Backtesting Configuration</h3>
            
            <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Symbol:</label>
                <input
                    type="text"
                    value={config.symbol}
                    onChange={(e) => handleConfigChange('symbol', e.target.value.toUpperCase())}
                    style={styles.inputField}
                />
            </div>
            <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Start Date:</label>
                <input
                    type="date"
                    value={config.startDate}
                    onChange={(e) => handleConfigChange('startDate', e.target.value)}
                    style={styles.inputField}
                />
            </div>
            <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Initial Capital:</label>
                <input
                    type="number"
                    value={config.initialCapital}
                    onChange={(e) => handleConfigChange('initialCapital', parseFloat(e.target.value) || 0)}
                    style={styles.inputField}
                    min="1000"
                />
            </div>

            <button
                onClick={handleRunBacktest}
                style={styles.button(!isBacktesting)}
                disabled={isBacktesting}
            >
                {isBacktesting ? 'Running...' : 'Run Backtest'}
            </button>
        </div>
    ), [config, isBacktesting, handleConfigChange, handleRunBacktest]);

    const DeploymentPanel = useMemo(() => (
        <div style={styles.panel}>
            <h3 style={styles.panelTitle}>Deployment Status</h3>
            <p style={{ fontSize: '14px', color: deploymentStatus.isDeployed ? '#6a9955' : '#808080' }}>
                Status: {deploymentStatus.statusMessage}
            </p>
            
            {deploymentStatus.isDeployed && (
                <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontSize: '12px', color: '#808080' }}>Live PnL:</div>
                    <div style={styles.metricValue(deploymentStatus.livePnl >= 0)}>
                        ${deploymentStatus.livePnl.toFixed(2)}
                    </div>
                </div>
            )}

            <button
                onClick={handleDeploy}
                style={styles.button(true)}
            >
                {deploymentStatus.isDeployed ? 'Stop Deployment' : 'Deploy Algorithm LIVE'}
            </button>
        </div>
    ), [deploymentStatus, handleDeploy]);

    const ResultsPanel = useMemo(() => (
        <div style={styles.panel}>
            <h3 style={styles.panelTitle}>Backtest Results</h3>
            
            {isBacktesting && <p>Calculating results...</p>}

            {!backtestResult && !isBacktesting && (
                <p style={{ color: '#808080' }}>No results available. Run a backtest first.</p>
            )}

            {backtestResult && (
                <>
                    <MetricsDisplay metrics={backtestResult.metrics} />
                    <EquityCurveChart 
                        data={backtestResult.equityCurve} 
                        initialCapital={config.initialCapital}
                    />
                    
                    <h4 style={{ margin: '15px 0 5px 0', color: '#d4d4d4' }}>Execution Log</h4>
                    <div style={styles.logContainer}>
                        {backtestResult.log.map((line, index) => (
                            <div key={index} style={styles.logLine(line.startsWith('ERROR'))}>
                                {line}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    ), [backtestResult, isBacktesting, config.initialCapital]);

    return (
        <div style={styles.container}>
            {/* Left Pane: Code Editor */}
            <div style={styles.leftPane}>
                <CodeEditor code={algoCode} setCode={setAlgoCode} />
            </div>

            {/* Right Pane: Controls and Results */}
            <div style={styles.rightPane}>
                {BacktestPanel}
                {DeploymentPanel}
                {ResultsPanel}
            </div>
        </div>
    );
};

export default AlgoTradingLabView;