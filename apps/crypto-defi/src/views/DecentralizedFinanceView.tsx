import React, { useState, useCallback, useMemo } from 'react';

// --- Utility Components/Types (Self-Contained) ---

type ProtocolAction = 'swap' | 'lend' | 'stake';

interface Token {
    symbol: string;
    name: string;
    balance: number;
}

const mockTokens: Token[] = [
    { symbol: 'ETH', name: 'Ethereum', balance: 5.23 },
    { symbol: 'USDC', name: 'USD Coin', balance: 1500.75 },
    { symbol: 'DAI', name: 'Dai Stablecoin', balance: 800.00 },
];

// --- Shared UI Components ---

const Card: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div style={{
        backgroundColor: '#1e1e1e',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        marginBottom: '20px',
        border: '1px solid #333',
    }}>
        <h2 style={{ color: '#00ff99', marginTop: 0, marginBottom: '15px', fontSize: '1.5em' }}>{title}</h2>
        {children}
    </div>
);

const Button: React.FC<{ onClick: () => void; children: React.ReactNode; disabled?: boolean; primary?: boolean }> = ({ onClick, children, disabled = false, primary = true }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontSize: '1em',
            fontWeight: 'bold',
            transition: 'background-color 0.2s',
            backgroundColor: primary ? (disabled ? '#006644' : '#00ff99') : '#444',
            color: primary ? '#1e1e1e' : '#fff',
            opacity: disabled ? 0.6 : 1,
        }}
    >
        {children}
    </button>
);

const Input: React.FC<{ label: string; value: string | number; onChange: (v: string) => void; type?: string; placeholder?: string; balance?: number }> = ({ label, value, onChange, type = 'text', placeholder, balance }) => (
    <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', color: '#ccc', marginBottom: '5px', fontSize: '0.9em' }}>
            {label}
            {balance !== undefined && (
                <span style={{ float: 'right', color: '#999' }}>Balance: {balance.toFixed(2)}</span>
            )}
        </label>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #555',
                backgroundColor: '#333',
                color: '#fff',
                fontSize: '1em',
                boxSizing: 'border-box',
            }}
        />
    </div>
);

const Select: React.FC<{ label: string; value: string; options: string[]; onChange: (v: string) => void }> = ({ label, value, options, onChange }) => (
    <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', color: '#ccc', marginBottom: '5px', fontSize: '0.9em' }}>{label}</label>
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #555',
                backgroundColor: '#333',
                color: '#fff',
                fontSize: '1em',
                boxSizing: 'border-box',
                appearance: 'none', // Hide default arrow
            }}
        >
            {options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    </div>
);

// --- Protocol Specific Forms ---

const SwapForm: React.FC = () => {
    const [fromToken, setFromToken] = useState('ETH');
    const [toToken, setToToken] = useState('USDC');
    const [fromAmount, setFromAmount] = useState('');
    const [toAmount, setToAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSwap = useCallback(() => {
        if (!fromAmount || parseFloat(fromAmount) <= 0) return;
        setLoading(true);
        console.log(`Swapping ${fromAmount} ${fromToken} for ${toAmount} ${toToken}`);
        setTimeout(() => {
            alert(`Swap successful! Swapped ${fromAmount} ${fromToken}.`);
            setLoading(false);
            setFromAmount('');
            setToAmount('');
        }, 1500);
    }, [fromAmount, fromToken, toToken, toAmount]);

    const handleAmountChange = useCallback((v: string) => {
        setFromAmount(v);
        const num = parseFloat(v);
        if (isNaN(num) || num <= 0) {
            setToAmount('');
            return;
        }
        // Simulate exchange rate (e.g., 1 ETH = 3000 USDC)
        if (fromToken === 'ETH' && toToken === 'USDC') {
            setToAmount((num * 3000).toFixed(2));
        } else if (fromToken === 'USDC' && toToken === 'ETH') {
            setToAmount((num / 3000).toFixed(4));
        } else {
            setToAmount((num * 1.01).toFixed(2)); // Generic 1% slippage simulation
        }
    }, [fromToken, toToken]);

    const fromTokenData = mockTokens.find(t => t.symbol === fromToken);

    return (
        <Card title="Token Swap">
            <Select
                label="From Token"
                value={fromToken}
                options={mockTokens.map(t => t.symbol).filter(s => s !== toToken)}
                onChange={setFromToken}
            />
            <Input
                label={`Amount (${fromToken})`}
                value={fromAmount}
                onChange={handleAmountChange}
                type="number"
                placeholder="0.0"
                balance={fromTokenData?.balance}
            />
            <div style={{ textAlign: 'center', margin: '10px 0' }}>
                <span style={{ color: '#00ff99', fontSize: '1.5em' }}>↓</span>
            </div>
            <Select
                label="To Token"
                value={toToken}
                options={mockTokens.map(t => t.symbol).filter(s => s !== fromToken)}
                onChange={setToToken}
            />
            <Input
                label={`Estimated Receive (${toToken})`}
                value={toAmount}
                onChange={() => {}} // Read-only estimate
                type="text"
                placeholder="0.0"
            />
            <div style={{ color: '#999', fontSize: '0.85em', marginBottom: '20px' }}>
                Rate: 1 {fromToken} ≈ {parseFloat(toAmount) / (parseFloat(fromAmount) || 1)} {toToken}
            </div>
            <Button onClick={handleSwap} disabled={loading || !fromAmount || parseFloat(fromAmount) <= 0}>
                {loading ? 'Processing...' : 'Execute Swap'}
            </Button>
        </Card>
    );
};

const LendBorrowForm: React.FC = () => {
    const [asset, setAsset] = useState('USDC');
    const [action, setAction] = useState<'Lend' | 'Borrow'>('Lend');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const rates = useMemo(() => ({
        USDC: { lend: 4.5, borrow: 6.8 },
        ETH: { lend: 1.2, borrow: 3.5 },
        DAI: { lend: 3.9, borrow: 5.5 },
    }), []);

    const currentRate = rates[asset as keyof typeof rates]?.[action.toLowerCase() as 'lend' | 'borrow'] || 0;
    const tokenData = mockTokens.find(t => t.symbol === asset);

    const handleAction = useCallback(() => {
        if (!amount || parseFloat(amount) <= 0) return;
        setLoading(true);
        console.log(`${action}ing ${amount} ${asset}`);
        setTimeout(() => {
            alert(`${action} successful! ${amount} ${asset} ${action.toLowerCase()}ed.`);
            setLoading(false);
            setAmount('');
        }, 1500);
    }, [amount, asset, action]);

    return (
        <Card title="Lending & Borrowing">
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <Button primary={action === 'Lend'} onClick={() => setAction('Lend')}>Lend</Button>
                <Button primary={action === 'Borrow'} onClick={() => setAction('Borrow')}>Borrow</Button>
            </div>

            <Select
                label="Asset"
                value={asset}
                options={mockTokens.map(t => t.symbol)}
                onChange={setAsset}
            />
            <Input
                label={`Amount to ${action} (${asset})`}
                value={amount}
                onChange={setAmount}
                type="number"
                placeholder="0.0"
                balance={action === 'Lend' ? tokenData?.balance : undefined}
            />

            <div style={{
                backgroundColor: '#2a2a2a',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '20px',
                borderLeft: '4px solid #00ff99'
            }}>
                <p style={{ margin: 0, color: '#ccc' }}>
                    {action} APY/APR: <strong style={{ color: '#00ff99' }}>{currentRate.toFixed(2)}%</strong>
                </p>
                <p style={{ margin: '5px 0 0 0', fontSize: '0.9em', color: '#999' }}>
                    {action === 'Lend' ? 'Earn passive income on your assets.' : 'Access liquidity using collateral.'}
                </p>
            </div>

            <Button onClick={handleAction} disabled={loading || !amount || parseFloat(amount) <= 0}>
                {loading ? 'Confirming...' : `${action} ${asset}`}
            </Button>
        </Card>
    );
};

const StakingForm: React.FC = () => {
    const [asset, setAsset] = useState('ETH');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const stakingAPY = useMemo(() => ({
        ETH: 5.0,
        USDC: 0.5, // Stablecoins usually low staking yield
        DAI: 0.5,
    }), []);

    const currentAPY = stakingAPY[asset as keyof typeof stakingAPY] || 0;
    const tokenData = mockTokens.find(t => t.symbol === asset);

    const handleStake = useCallback(() => {
        if (!amount || parseFloat(amount) <= 0) return;
        setLoading(true);
        console.log(`Staking ${amount} ${asset}`);
        setTimeout(() => {
            alert(`Staking successful! ${amount} ${asset} locked.`);
            setLoading(false);
            setAmount('');
        }, 1500);
    }, [amount, asset]);

    return (
        <Card title="Staking & Yield Farming">
            <Select
                label="Asset to Stake"
                value={asset}
                options={mockTokens.map(t => t.symbol)}
                onChange={setAsset}
            />
            <Input
                label={`Amount to Stake (${asset})`}
                value={amount}
                onChange={setAmount}
                type="number"
                placeholder="0.0"
                balance={tokenData?.balance}
            />

            <div style={{
                backgroundColor: '#2a2a2a',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '20px',
                borderLeft: '4px solid #00ff99'
            }}>
                <p style={{ margin: 0, color: '#ccc' }}>
                    Estimated Staking APY: <strong style={{ color: '#00ff99' }}>{currentAPY.toFixed(2)}%</strong>
                </p>
                <p style={{ margin: '5px 0 0 0', fontSize: '0.9em', color: '#999' }}>
                    Lock-up Period: 7 days (Simulated)
                </p>
            </div>

            <Button onClick={handleStake} disabled={loading || !amount || parseFloat(amount) <= 0}>
                {loading ? 'Staking...' : `Stake ${asset}`}
            </Button>
        </Card>
    );
};


// --- Main View Component ---

const DecentralizedFinanceView: React.FC = () => {
    const [activeTab, setActiveTab] = useState<ProtocolAction>('swap');
    const [walletConnected, setWalletConnected] = useState(false);

    const renderContent = () => {
        if (!walletConnected) {
            return (
                <div style={{ textAlign: 'center', padding: '50px', backgroundColor: '#2a2a2a', borderRadius: '12px' }}>
                    <h3 style={{ color: '#ff6666' }}>Wallet Disconnected</h3>
                    <p style={{ color: '#ccc' }}>Please connect your wallet to interact with DeFi protocols.</p>
                    <Button onClick={() => setWalletConnected(true)} primary>Connect Wallet</Button>
                </div>
            );
        }

        switch (activeTab) {
            case 'swap':
                return <SwapForm />;
            case 'lend':
                return <LendBorrowForm />;
            case 'stake':
                return <StakingForm />;
            default:
                return null;
        }
    };

    const TabButton: React.FC<{ action: ProtocolAction, label: string }> = ({ action, label }) => (
        <button
            onClick={() => setActiveTab(action)}
            style={{
                flexGrow: 1,
                padding: '15px 10px',
                border: 'none',
                backgroundColor: activeTab === action ? '#00ff99' : '#333',
                color: activeTab === action ? '#1e1e1e' : '#fff',
                cursor: 'pointer',
                fontSize: '1.1em',
                fontWeight: 'bold',
                transition: 'background-color 0.2s, color 0.2s',
                borderRadius: '8px 8px 0 0',
                outline: 'none',
            }}
        >
            {label}
        </button>
    );

    return (
        <div style={{
            maxWidth: '600px',
            margin: '40px auto',
            padding: '20px',
            backgroundColor: '#121212',
            color: '#fff',
            fontFamily: 'Arial, sans-serif',
            borderRadius: '16px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.5)',
        }}>
            <h1 style={{ textAlign: 'center', color: '#00ff99', marginBottom: '20px' }}>
                Decentralized Finance Hub
            </h1>

            <div style={{
                display: 'flex',
                justifyContent: 'space-around',
                marginBottom: '20px',
                borderBottom: '2px solid #333'
            }}>
                <TabButton action="swap" label="Swap" />
                <TabButton action="lend" label="Lend/Borrow" />
                <TabButton action="stake" label="Stake" />
            </div>

            <div style={{
                padding: '10px',
                minHeight: '350px'
            }}>
                <div style={{
                    textAlign: 'right',
                    marginBottom: '15px',
                    color: walletConnected ? '#00ff99' : '#ff6666',
                    fontSize: '0.9em'
                }}>
                    Status: {walletConnected ? 'Connected (0x...1234)' : 'Disconnected'}
                    {walletConnected && (
                        <span 
                            onClick={() => setWalletConnected(false)} 
                            style={{ marginLeft: '10px', cursor: 'pointer', color: '#ff6666' }}
                        >
                            [Disconnect]
                        </span>
                    )}
                </div>
                {renderContent()}
            </div>
        </div>
    );
};

export default DecentralizedFinanceView;