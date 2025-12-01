```typescript
import React, { useState, useCallback, useMemo } from 'react';

// --- Type Definitions ---

type LimitInterval = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time';

interface SpendingLimit {
  amount: number; // In minor units (e.g., cents)
  interval: LimitInterval;
  // In a full implementation, categories/merchants might be added here too.
}

interface SpendingControls {
  allowed_categories: string[] | null;
  blocked_categories: string[] | null;
  spending_limits: SpendingLimit[];
  spending_limits_currency: string | null;
  allowed_merchant_countries: string[] | null;
  blocked_merchant_countries: string[] | null;
}

interface IssuingCard {
    id: string;
    spending_controls: SpendingControls;
    // Assuming currency is available for display purposes
    currency: string;
}

// --- Mock Data/Options ---

const CATEGORY_OPTIONS = [
  'restaurants', 'groceries', 'travel', 'digital_goods', 'subscriptions', 'utility',
];
const COUNTRY_OPTIONS = ['US', 'CA', 'MX', 'GB', 'FR', 'DE', 'JP'];
const INTERVAL_OPTIONS: LimitInterval[] = ['daily', 'weekly', 'monthly', 'yearly', 'all_time'];

// Helper function to format amount (simulated)
const formatAmount = (amount: number, currency: string): string => {
    if (!currency) return amount.toString();
    const dollars = amount / 100;
    return `${currency.toUpperCase()} ${dollars.toFixed(2)}`;
}

// --- Sub Components: List Editor (for Categories and Countries) ---

interface ListEditorProps {
    title: string;
    currentList: string[] | null;
    options: string[];
    onUpdate: (newList: string[] | null) => void;
    placeholder: string;
}

const ListEditor: React.FC<ListEditorProps> = ({ title, currentList, options, onUpdate, placeholder }) => {
    const [inputValue, setInputValue] = useState(currentList ? currentList.join(', ') : '');

    React.useEffect(() => {
        setInputValue(currentList ? currentList.join(', ') : '');
    }, [currentList]);

    const handleSave = () => {
        const trimmedValue = inputValue.trim();
        if (trimmedValue === '') {
            onUpdate(null);
        } else {
            const list = trimmedValue.split(',')
                .map(item => item.trim())
                .filter(item => item !== '');
            onUpdate(list.length > 0 ? list : null);
        }
    };

    const displayList = currentList || [];

    return (
        <div style={{ marginBottom: '20px', border: '1px solid #ddd', padding: '15px', borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
            <h3 style={{ marginTop: 0 }}>{title}</h3>
            <p style={{ margin: '5px 0' }}>
                {displayList.length > 0 ? (
                    <>Current: <code>{displayList.join(', ')}</code></>
                ) : (
                    <>Status: <i style={{color: '#888'}}>No explicit restrictions set (All allowed/blocked based on overall policy).</i></>
                )}
            </p>

            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={placeholder}
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '10px', border: '1px solid #ccc' }}
            />
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button onClick={handleSave} style={{ padding: '8px 15px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    {displayList.length > 0 ? 'Update List' : 'Set List'}
                </button>
                {displayList.length > 0 && (
                    <button onClick={() => { onUpdate(null); setInputValue(''); }} style={{ padding: '8px 15px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        Clear Restrictions
                    </button>
                )}
            </div>
            <p style={{fontSize: '12px', marginTop: '10px', color: '#666'}}>Available suggestions: {options.join(', ')}</p>
        </div>
    );
};

// --- Sub Component: Spending Limits Editor ---

interface SpendingLimitEditorProps {
    limits: SpendingLimit[];
    currency: string;
    onUpdate: (newLimits: SpendingLimit[]) => void;
}

const SpendingLimitsEditor: React.FC<SpendingLimitEditorProps> = ({ limits, currency, onUpdate }) => {
    const [newAmount, setNewAmount] = useState<string>('');
    const [newInterval, setNewInterval] = useState<LimitInterval>('monthly');

    const handleAddLimit = () => {
        // Stripe expects amount to be an integer (minor units)
        const amountInCents = Math.round(parseFloat(newAmount) * 100); 
        
        if (isNaN(amountInCents) || amountInCents <= 0) {
            alert("Please enter a valid positive amount.");
            return;
        }

        const newLimit: SpendingLimit = {
            amount: amountInCents,
            interval: newInterval,
        };
        onUpdate([...limits, newLimit]);
        setNewAmount('');
    };

    const handleRemoveLimit = (index: number) => {
        const newLimits = limits.filter((_, i) => i !== index);
        onUpdate(newLimits);
    };

    return (
        <div style={{ marginBottom: '20px', border: '1px solid #ddd', padding: '15px', borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
            <h3 style={{ marginTop: 0 }}>Monetary Spending Limits</h3>

            {limits.length === 0 ? (
                <p>No specific spending limits configured.</p>
            ) : (
                <ul style={{ listStyleType: 'none', padding: 0, margin: '10px 0' }}>
                    {limits.map((limit, index) => (
                        <li key={index} style={{ borderBottom: '1px dotted #eee', padding: '8px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>
                                <strong>{formatAmount(limit.amount, currency)}</strong> / {limit.interval.replace('_', ' ')}
                            </span>
                            <button 
                                onClick={() => handleRemoveLimit(index)} 
                                style={{ fontSize: '0.8em', padding: '4px 10px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                            >
                                Remove
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '15px' }}>
                <h4>Add New Limit ({currency.toUpperCase()})</h4>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                        type="number"
                        step="0.01"
                        placeholder="Amount (e.g., 10.00)"
                        value={newAmount}
                        onChange={(e) => setNewAmount(e.target.value)}
                        min="0.01"
                        style={{ padding: '8px', width: '150px', border: '1px solid #ccc' }}
                    />
                    <select value={newInterval} onChange={(e) => setNewInterval(e.target.value as LimitInterval)} style={{ padding: '8px', border: '1px solid #ccc' }}>
                        {INTERVAL_OPTIONS.map(interval => (
                            <option key={interval} value={interval}>{interval.replace('_', ' ')}</option>
                        ))}
                    </select>
                    <button 
                        onClick={handleAddLimit} 
                        disabled={!newAmount || parseFloat(newAmount) <= 0} 
                        style={{ padding: '8px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: (newAmount && parseFloat(newAmount) > 0) ? 'pointer' : 'not-allowed' }}
                    >
                        Add Limit
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- Main Component ---

interface SpendingControlsEditorProps {
    card: IssuingCard;
    onSaveControls: (newControls: SpendingControls) => void;
}

export const SpendingControlsEditor: React.FC<SpendingControlsEditorProps> = ({ card, onSaveControls }) => {
    // Determine the effective currency for the controls, defaults to card's currency
    const effectiveCurrency = card.spending_controls.spending_limits_currency || card.currency;
    
    const initialControls = useMemo(() => card.spending_controls, [card]);

    const [controls, setControls] = useState<SpendingControls>(initialControls);
    
    // Reset local state if the external card object changes (e.g., switching cards)
    React.useEffect(() => {
        setControls(initialControls);
    }, [initialControls]);

    const handleUpdate = useCallback(<K extends keyof SpendingControls>(key: K, value: SpendingControls[K]) => {
        setControls(prevControls => ({
            ...prevControls,
            [key]: value
        }));
    }, []);

    const handleSave = () => {
        onSaveControls(controls);
        console.log("Saving controls:", controls);
        // Simulate API delay/feedback
        setTimeout(() => {
            alert('Spending controls updated successfully!');
        }, 100);
    };

    const isModified = JSON.stringify(initialControls) !== JSON.stringify(controls);

    return (
        <div style={{ padding: '20px', maxWidth: '700px', margin: '20px auto', border: '1px solid #ccc', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', fontFamily: 'Arial, sans-serif', backgroundColor: 'white' }}>
            <h1 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', marginBottom: '20px' }}>
                Spending Controls for Card: {card.id}
            </h1>
            
            {/* Monetary Limits */}
            <SpendingLimitsEditor
                limits={controls.spending_limits}
                currency={effectiveCurrency}
                onUpdate={(limits) => handleUpdate('spending_limits', limits)}
            />

            {/* Category Restrictions */}
            <ListEditor
                title="Allowed Categories"
                currentList={controls.allowed_categories}
                options={CATEGORY_OPTIONS}
                onUpdate={(list) => handleUpdate('allowed_categories', list)}
                placeholder="Comma-separated list of allowed categories"
            />
            
            <ListEditor
                title="Blocked Categories"
                currentList={controls.blocked_categories}
                options={CATEGORY_OPTIONS}
                onUpdate={(list) => handleUpdate('blocked_categories', list)}
                placeholder="Comma-separated list of blocked categories"
            />

            {/* Merchant Country Restrictions */}
            <ListEditor
                title="Allowed Merchant Countries (ISO 2-letter codes)"
                currentList={controls.allowed_merchant_countries}
                options={COUNTRY_OPTIONS}
                onUpdate={(list) => handleUpdate('allowed_merchant_countries', list)}
                placeholder="Comma-separated list of allowed country codes (e.g., US, CA)"
            />

            <ListEditor
                title="Blocked Merchant Countries (ISO 2-letter codes)"
                currentList={controls.blocked_merchant_countries}
                options={COUNTRY_OPTIONS}
                onUpdate={(list) => handleUpdate('blocked_merchant_countries', list)}
                placeholder="Comma-separated list of blocked country codes (e.g., RU, IR)"
            />

            {/* Save Button */}
            <div style={{ marginTop: '30px', textAlign: 'right', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                <button
                    onClick={handleSave}
                    disabled={!isModified}
                    style={{ 
                        padding: '10px 20px', 
                        fontSize: '1.1em', 
                        background: isModified ? '#00cc66' : '#ccc', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px', 
                        cursor: isModified ? 'pointer' : 'not-allowed',
                        transition: 'background 0.3s'
                    }}
                >
                    {isModified ? 'Save Changes' : 'Saved'}
                </button>
            </div>
        </div>
    );
};
```