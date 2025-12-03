// This file is self-contained and has no external dependencies.
// It uses JSX syntax, which is expected to be transpiled to the 'h' function below.
// To use this, ensure your build process (e.g., tsconfig.json) is configured with:
// "jsx": "react-jsx",
// "jsxImportSource": "preact", // or similar, then alias to this file
// OR more simply:
// "jsxFactory": "h"

/**
 * A minimal JSX factory function (hyperscript) to create DOM elements.
 * This allows using JSX syntax without a framework like React.
 * @param tag The HTML tag name or a function component.
 * @param props The element's properties (attributes).
 * @param children The element's child nodes.
 * @returns An HTMLElement.
 */
const h = (tag: string | Function, props: { [key: string]: any } | null, ...children: (Node | string | number | (Node | string | number)[])[]) => {
    if (typeof tag === 'function') {
        return tag({ ...props, children: children.flat() });
    }
    const el = document.createElement(tag);
    if (props) {
        for (const key in props) {
            if (key.startsWith('on') && typeof props[key] === 'function') {
                el.addEventListener(key.substring(2).toLowerCase(), props[key]);
            } else if (key === 'style' && typeof props[key] === 'object') {
                Object.assign(el.style, props[key]);
            } else if (key === 'className') {
                el.className = props[key];
            } else if (typeof props[key] === 'boolean') {
                if (props[key]) {
                    el.setAttribute(key, '');
                }
            } else if (props[key] != null) {
                el.setAttribute(key, props[key]);
            }
        }
    }
    children.flat().forEach(child => {
        if (child instanceof Node) {
            el.appendChild(child);
        } else if (child != null) {
            el.appendChild(document.createTextNode(String(child)));
        }
    });
    return el;
};

// --- Type Definitions ---
interface CapTableEntry {
    id: number;
    stakeholder: string;
    securityType: 'Common Stock' | 'Preferred Stock' | 'Options' | 'Warrants';
    shares: number;
}

interface AppState {
    entries: CapTableEntry[];
    nextId: number;
    companyValuation: number;
}

// --- Initial State & Data ---
const initialState: AppState = {
    entries: [
        { id: 1, stakeholder: 'Alice (Founder)', securityType: 'Common Stock', shares: 4000000 },
        { id: 2, stakeholder: 'Bob (Founder)', securityType: 'Common Stock', shares: 4000000 },
        { id: 3, stakeholder: 'Seed Investors', securityType: 'Preferred Stock', shares: 2000000 },
        { id: 4, stakeholder: 'Employee Option Pool', securityType: 'Options', shares: 1000000 },
    ],
    nextId: 5,
    companyValuation: 10000000, // Example: $10M post-money valuation
};

// --- Main View Component ---
const AutomatedCapTableView = () => {
    let rootElement: HTMLElement | null = null;
    const state: AppState = JSON.parse(JSON.stringify(initialState)); // Deep copy to avoid mutation issues if re-instantiated

    // --- Utility Functions ---
    const formatNumber = (num: number): string => new Intl.NumberFormat('en-US').format(num);
    const formatCurrency = (num: number): string => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(num);

    // --- State Logic & Calculations ---
    const calculateTotals = () => {
        const totalShares = state.entries.reduce((sum, entry) => sum + entry.shares, 0);
        const pricePerShare = totalShares > 0 ? state.companyValuation / totalShares : 0;
        return { totalShares, pricePerShare };
    };

    // --- Event Handlers ---
    const handleAddEntry = (e: Event) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const formData = new FormData(form);
        const stakeholder = formData.get('stakeholder') as string;
        const securityType = formData.get('securityType') as CapTableEntry['securityType'];
        const shares = parseInt(formData.get('shares') as string, 10);

        if (stakeholder && securityType && !isNaN(shares) && shares > 0) {
            state.entries.push({ id: state.nextId++, stakeholder, securityType, shares });
            form.reset();
            render();
        } else {
            alert('Please fill in all fields with valid data.');
        }
    };

    const handleValuationChange = (e: Event) => {
        const target = e.target as HTMLInputElement;
        const value = parseFloat(target.value.replace(/,/g, ''));
        if (!isNaN(value)) {
            state.companyValuation = value;
            render();
        }
    };

    const handleDeleteEntry = (id: number) => {
        if (confirm('Are you sure you want to delete this entry?')) {
            state.entries = state.entries.filter(entry => entry.id !== id);
            render();
        }
    };

    // --- Render Function ---
    const render = () => {
        if (!rootElement) return;

        const { totalShares, pricePerShare } = calculateTotals();

        const view = (
            <div style={styles.container}>
                <h1 style={styles.header}>Automated Capitalization Table</h1>

                <div style={styles.summaryContainer}>
                    <div style={styles.summaryBox}>
                        <div style={styles.summaryLabel}>Total Shares Outstanding</div>
                        <div style={styles.summaryValue}>{formatNumber(totalShares)}</div>
                    </div>
                    <div style={styles.summaryBox}>
                        <div style={styles.summaryLabel}>Company Valuation</div>
                        <input
                            type="text"
                            value={formatNumber(state.companyValuation)}
                            oninput={handleValuationChange}
                            style={styles.valuationInput}
                        />
                    </div>
                    <div style={styles.summaryBox}>
                        <div style={styles.summaryLabel}>Price per Share</div>
                        <div style={styles.summaryValue}>{formatCurrency(pricePerShare)}</div>
                    </div>
                </div>

                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                            <tr style={styles.tableHeaderRow}>
                                <th style={styles.th}>Stakeholder</th>
                                <th style={styles.th}>Security Type</th>
                                <th style={{...styles.th, ...styles.thNumeric}}>Shares</th>
                                <th style={{...styles.th, ...styles.thNumeric}}>Ownership</th>
                                <th style={{...styles.th, ...styles.thNumeric}}>Value</th>
                                <th style={{...styles.th, textAlign: 'center'}}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {state.entries.map(entry => {
                                const ownership = totalShares > 0 ? (entry.shares / totalShares) * 100 : 0;
                                const value = entry.shares * pricePerShare;
                                return (
                                    <tr style={styles.tableRow}>
                                        <td style={styles.td}>{entry.stakeholder}</td>
                                        <td style={styles.td}>{entry.securityType}</td>
                                        <td style={{...styles.td, ...styles.tdNumeric}}>{formatNumber(entry.shares)}</td>
                                        <td style={{...styles.td, ...styles.tdNumeric}}>{ownership.toFixed(2)}%</td>
                                        <td style={{...styles.td, ...styles.tdNumeric}}>{formatCurrency(value)}</td>
                                        <td style={{...styles.td, textAlign: 'center'}}>
                                            <button style={styles.deleteButton} onclick={() => handleDeleteEntry(entry.id)}>Delete</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot>
                            <tr style={styles.tableFooterRow}>
                                <td style={styles.tdBold} colSpan="2">Total</td>
                                <td style={{...styles.td, ...styles.tdNumeric, ...styles.tdBold}}>{formatNumber(totalShares)}</td>
                                <td style={{...styles.td, ...styles.tdNumeric, ...styles.tdBold}}>100.00%</td>
                                <td style={{...styles.td, ...styles.tdNumeric, ...styles.tdBold}}>{formatCurrency(state.companyValuation)}</td>
                                <td style={styles.td}></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div style={styles.formContainer}>
                    <h2 style={styles.formHeader}>Add New Entry</h2>
                    <form style={styles.form} onsubmit={handleAddEntry}>
                        <input name="stakeholder" type="text" placeholder="Stakeholder Name" style={styles.input} required />
                        <select name="securityType" style={styles.input} required>
                            <option value="Common Stock">Common Stock</option>
                            <option value="Preferred Stock">Preferred Stock</option>
                            <option value="Options">Options</option>
                            <option value="Warrants">Warrants</option>
                        </select>
                        <input name="shares" type="number" placeholder="Number of Shares" style={styles.input} required min="1" />
                        <button type="submit" style={styles.button}>Add to Cap Table</button>
                    </form>
                </div>
            </div>
        );

        // Naive re-render: clear the root and append the new view
        rootElement.innerHTML = '';
        rootElement.appendChild(view);
    };

    // --- Public API ---
    const mount = (parent: HTMLElement) => {
        rootElement = parent;
        render();
    };

    return { mount };
};

// --- Styles ---
// Using a style object for CSS-in-JS to keep everything in one file.
const styles: { [key: string]: any } = {
    container: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        color: '#333',
        maxWidth: '1000px',
        margin: '40px auto',
        padding: '20px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    },
    header: {
        textAlign: 'center',
        color: '#1f2937',
        marginBottom: '30px',
        borderBottom: '2px solid #e5e7eb',
        paddingBottom: '10px',
        fontSize: '28px',
    },
    summaryContainer: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px',
    },
    summaryBox: {
        backgroundColor: '#fff',
        padding: '20px',
        borderRadius: '8px',
        textAlign: 'center',
        boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    },
    summaryLabel: {
        fontSize: '14px',
        color: '#6b7280',
        marginBottom: '8px',
    },
    summaryValue: {
        fontSize: '24px',
        fontWeight: '600',
        color: '#111827',
    },
    valuationInput: {
        fontSize: '22px',
        fontWeight: '600',
        color: '#111827',
        border: '1px solid #d1d5db',
        borderRadius: '4px',
        padding: '4px 8px',
        textAlign: 'center',
        width: '90%',
        boxSizing: 'border-box',
    },
    tableWrapper: {
        overflowX: 'auto',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        marginBottom: '30px',
        minWidth: '700px',
    },
    th: {
        backgroundColor: '#f3f4f6',
        color: '#374151',
        padding: '12px 15px',
        textAlign: 'left',
        fontWeight: '600',
        textTransform: 'uppercase',
        fontSize: '12px',
        borderBottom: '2px solid #e5e7eb',
    },
    thNumeric: {
        textAlign: 'right',
    },
    td: {
        padding: '12px 15px',
        borderBottom: '1px solid #e5e7eb',
        color: '#374151',
    },
    tdNumeric: {
        textAlign: 'right',
        fontFamily: 'Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
    tdBold: {
        fontWeight: 'bold',
        color: '#111827',
    },
    tableRow: {
        backgroundColor: '#fff',
    },
    tableFooterRow: {
        backgroundColor: '#f9fafb',
        borderTop: '2px solid #e5e7eb',
    },
    deleteButton: {
        backgroundColor: '#fee2e2',
        color: '#ef4444',
        border: '1px solid #fecaca',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: '500',
    },
    formContainer: {
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    },
    formHeader: {
        marginTop: '0',
        color: '#1f2937',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '10px',
        marginBottom: '20px',
        fontSize: '18px',
    },
    form: {
        display: 'grid',
        gridTemplateColumns: '2fr 1.5fr 1fr 1fr',
        gap: '15px',
        alignItems: 'center',
    },
    input: {
        padding: '10px',
        border: '1px solid #d1d5db',
        borderRadius: '4px',
        fontSize: '14px',
        width: '100%',
        boxSizing: 'border-box',
    },
    button: {
        padding: '10px 20px',
        border: 'none',
        borderRadius: '4px',
        backgroundColor: '#10b981',
        color: 'white',
        fontSize: '14px',
        cursor: 'pointer',
        fontWeight: '600',
    },
};

export default AutomatedCapTableView;