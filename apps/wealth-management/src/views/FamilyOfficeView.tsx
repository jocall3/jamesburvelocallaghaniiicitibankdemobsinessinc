/** @jsx h */

// --- TYPE DEFINITIONS ---

interface FamilyMember {
    id: number;
    name: string;
    role: 'Patriarch' | 'Matriarch' | 'Beneficiary' | 'Trustee';
    avatarUrl: string;
    netWorth: number;
}

interface Asset {
    category: string;
    value: number;
    color: string;
}

interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    type: 'inflow' | 'outflow';
}

interface Document {
    id: string;
    name: string;
    type: 'Will' | 'Trust' | 'Deed' | 'Contract';
    lastUpdated: string;
    status: 'Active' | 'Draft' | 'Archived';
}

interface Kpi {
    title: string;
    value: string;
    change: number;
    changeType: 'increase' | 'decrease';
}

// --- MOCK DATA ---

const mockKpis: Kpi[] = [
    { title: 'Total Assets Under Management', value: '$1.25B', change: 2.1, changeType: 'increase' },
    { title: 'YTD Return', value: '11.4%', change: 0.5, changeType: 'increase' },
    { title: 'Liquid Net Worth', value: '$480M', change: 1.2, changeType: 'decrease' },
    { title: 'Real Estate Holdings', value: '$350M', change: 3.5, changeType: 'increase' },
];

const mockFamilyMembers: FamilyMember[] = [
    { id: 1, name: 'Johnathan Sterling', role: 'Patriarch', avatarUrl: 'https://i.pravatar.cc/150?u=johnathan', netWorth: 650000000 },
    { id: 2, name: 'Eleanor Sterling', role: 'Matriarch', avatarUrl: 'https://i.pravatar.cc/150?u=eleanor', netWorth: 450000000 },
    { id: 3, name: 'William Sterling', role: 'Beneficiary', avatarUrl: 'https://i.pravatar.cc/150?u=william', netWorth: 75000000 },
    { id: 4, name: 'Sophia Sterling-Chen', role: 'Beneficiary', avatarUrl: 'https://i.pravatar.cc/150?u=sophia', netWorth: 75000000 },
];

const mockAssets: Asset[] = [
    { category: 'Public Equities', value: 450000000, color: '#4A90E2' },
    { category: 'Private Equity', value: 300000000, color: '#50E3C2' },
    { category: 'Real Estate', value: 350000000, color: '#F5A623' },
    { category: 'Fixed Income', value: 100000000, color: '#BD10E0' },
    { category: 'Cash & Equivalents', value: 50000000, color: '#9013FE' },
];

const mockTransactions: Transaction[] = [
    { id: 'txn1', date: '2023-10-26', description: 'Dividend from AAPL', amount: 150000, type: 'inflow' },
    { id: 'txn2', date: '2023-10-25', description: 'Capital Call - VCF Fund IV', amount: -1000000, type: 'outflow' },
    { id: 'txn3', date: '2023-10-24', description: 'Property Tax - Aspen Estate', amount: -85000, type: 'outflow' },
    { id: 'txn4', date: '2023-10-22', description: 'Sale of GOOG stock', amount: 500000, type: 'inflow' },
    { id: 'txn5', date: '2023-10-20', description: 'Art Acquisition - Sotheby\'s', amount: -250000, type: 'outflow' },
];

const mockDocuments: Document[] = [
    { id: 'doc1', name: 'Sterling Family Revocable Trust', type: 'Trust', lastUpdated: '2023-09-15', status: 'Active' },
    { id: 'doc2', name: 'Johnathan Sterling Last Will', type: 'Will', lastUpdated: '2023-09-15', status: 'Active' },
    { id: 'doc3', name: 'Aspen Property Deed', type: 'Deed', lastUpdated: '2022-05-20', status: 'Archived' },
    { id: 'doc4', name: 'LLC Operating Agreement - Sterling Ventures', type: 'Contract', lastUpdated: '2023-10-02', status: 'Draft' },
];


// --- JSX HELPERS ---

/**
 * JSX factory function to create DOM elements.
 * @param {string | Function} tag - The HTML tag name or a component function.
 * @param {object | null} props - The properties for the element.
 * @param {...(Node | string | number)} children - The children of the element.
 * @returns {Node} The created DOM node or fragment.
 */
const h = (tag: string | Function, props: { [key: string]: any } | null, ...children: (Node | string | number | null | undefined)[]): Node => {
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
                if (props[key]) el.setAttribute(key, '');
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

/**
 * A component for grouping elements without a parent node.
 */
const Fragment = ({ children }: { children: any[] }): DocumentFragment => {
    const fragment = document.createDocumentFragment();
    children.flat().forEach(child => {
        if (child instanceof Node) {
            fragment.appendChild(child);
        } else if (child != null) {
            fragment.appendChild(document.createTextNode(String(child)));
        }
    });
    return fragment;
};

// --- UTILITY FUNCTIONS ---

const formatCurrency = (value: number, decimals = 0): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
};

const formatNumber = (value: number): string => {
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
    return value.toString();
};

// --- UI COMPONENTS ---

const Style = ({ children }: { children: string[] }) => {
    const styleTag = document.createElement('style');
    styleTag.textContent = children.join('');
    document.head.appendChild(styleTag);
    return document.createDocumentFragment();
};

const Icon = ({ path, size = 24, color = 'currentColor' }: { path: string; size?: number; color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ verticalAlign: 'middle' }}>
        <path d={path} fill={color} />
    </svg>
);

const ArrowUpIcon = () => <Icon path="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" />;
const ArrowDownIcon = () => <Icon path="M12 20l1.41-1.41L7.83 13H20v-2H7.83l5.58-5.59L12 4l-8 8 8 8z" />;
const DocumentIcon = () => <Icon path="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />;
const DownloadIcon = () => <Icon path="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />;

const Card = ({ title, children, className = '' }: { title?: string; children: any; className?: string }) => (
    <div className={`card ${className}`}>
        {title && <h2 className="card-title">{title}</h2>}
        <div className="card-content">
            {children}
        </div>
    </div>
);

const KpiCard = ({ kpi }: { kpi: Kpi }) => (
    <Card>
        <div className="kpi-title">{kpi.title}</div>
        <div className="kpi-value">{kpi.value}</div>
        <div className={`kpi-change ${kpi.changeType}`}>
            {kpi.changeType === 'increase' ? <ArrowUpIcon /> : <ArrowDownIcon />}
            {kpi.change}% vs last period
        </div>
    </Card>
);

const DonutChart = ({ data, size = 200 }: { data: Asset[]; size?: number }) => {
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);
    const radius = size / 2;
    const innerRadius = radius * 0.6;
    const cx = radius;
    const cy = radius;
    let cumulativeAngle = -Math.PI / 2;

    const getCoords = (angle: number, r: number) => ({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
    });

    const paths = data.map(item => {
        const angle = (item.value / totalValue) * 2 * Math.PI;
        const start = getCoords(cumulativeAngle, radius);
        const end = getCoords(cumulativeAngle + angle, radius);
        const innerStart = getCoords(cumulativeAngle, innerRadius);
        const innerEnd = getCoords(cumulativeAngle + angle, innerRadius);
        const largeArcFlag = angle > Math.PI ? 1 : 0;

        const d = [
            `M ${start.x} ${start.y}`,
            `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
            `L ${innerEnd.x} ${innerEnd.y}`,
            `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerStart.x} ${innerStart.y}`,
            'Z'
        ].join(' ');

        cumulativeAngle += angle;
        return <path d={d} fill={item.color} />;
    });

    return (
        <div className="donut-chart-container">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {paths}
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" className="donut-center-text">
                    <tspan x="50%" dy="-0.5em" className="donut-center-total">{formatNumber(totalValue)}</tspan>
                    <tspan x="50%" dy="1.2em" className="donut-center-label">Total AUM</tspan>
                </text>
            </svg>
            <div className="donut-chart-legend">
                {data.map(item => (
                    <div className="legend-item">
                        <span className="legend-color-box" style={{ backgroundColor: item.color }}></span>
                        <span className="legend-label">{item.category}</span>
                        <span className="legend-value">{formatNumber(item.value)}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- MAIN VIEW COMPONENT ---

export const FamilyOfficeView = (): HTMLElement => {
    const viewContainer = (
        <div className="family-office-view">
            <Style>{`
                :root {
                    --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    --bg-color: #f4f7fa;
                    --card-bg-color: #ffffff;
                    --text-color: #333;
                    --text-secondary-color: #667;
                    --border-color: #e2e8f0;
                    --primary-color: #4A90E2;
                    --green-color: #28a745;
                    --red-color: #dc3545;
                    --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    --border-radius: 8px;
                }
                .family-office-view {
                    font-family: var(--font-family);
                    background-color: var(--bg-color);
                    color: var(--text-color);
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }
                .view-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .view-header h1 {
                    font-size: 28px;
                    font-weight: 600;
                    margin: 0;
                }
                .view-header .actions button {
                    background-color: var(--primary-color);
                    color: white;
                    border: none;
                    padding: 10px 16px;
                    border-radius: var(--border-radius);
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: background-color 0.2s;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                }
                .view-header .actions button:hover {
                    background-color: #357ABD;
                }
                .kpi-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 20px;
                }
                .main-grid {
                    display: grid;
                    grid-template-columns: repeat(12, 1fr);
                    gap: 24px;
                }
                .grid-span-7 { grid-column: span 7; }
                .grid-span-5 { grid-column: span 5; }
                .grid-span-12 { grid-column: span 12; }
                .card {
                    background-color: var(--card-bg-color);
                    border-radius: var(--border-radius);
                    box-shadow: var(--shadow);
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                }
                .card-title {
                    font-size: 18px;
                    font-weight: 600;
                    margin: 0 0 16px 0;
                    border-bottom: 1px solid var(--border-color);
                    padding-bottom: 12px;
                }
                .card-content { flex-grow: 1; }
                .kpi-title {
                    font-size: 14px;
                    color: var(--text-secondary-color);
                    margin-bottom: 8px;
                }
                .kpi-value {
                    font-size: 28px;
                    font-weight: 600;
                    margin-bottom: 8px;
                }
                .kpi-change {
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                .kpi-change.increase { color: var(--green-color); }
                .kpi-change.decrease { color: var(--red-color); }
                
                .family-members-list {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }
                .family-member-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .family-member-item img {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                }
                .member-info { flex-grow: 1; }
                .member-name { font-weight: 500; }
                .member-role { font-size: 14px; color: var(--text-secondary-color); }
                .member-net-worth { font-size: 16px; font-weight: 500; text-align: right; }

                .donut-chart-container {
                    display: flex;
                    align-items: center;
                    gap: 24px;
                }
                .donut-center-text { font-family: var(--font-family); }
                .donut-center-total { font-size: 24px; font-weight: 600; }
                .donut-center-label { font-size: 12px; color: var(--text-secondary-color); }
                .donut-chart-legend {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .legend-item {
                    display: flex;
                    align-items: center;
                    font-size: 14px;
                }
                .legend-color-box {
                    width: 12px;
                    height: 12px;
                    border-radius: 2px;
                    margin-right: 8px;
                }
                .legend-label { flex-grow: 1; color: var(--text-secondary-color); }
                .legend-value { font-weight: 500; }

                .data-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .data-table th, .data-table td {
                    padding: 12px 8px;
                    text-align: left;
                    border-bottom: 1px solid var(--border-color);
                    font-size: 14px;
                }
                .data-table th {
                    font-weight: 600;
                    color: var(--text-secondary-color);
                }
                .data-table tr:last-child td { border-bottom: none; }
                .amount-inflow { color: var(--green-color); }
                .amount-outflow { color: var(--red-color); }
                .status-badge {
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 12px;
                    font-weight: 500;
                }
                .status-Active { background-color: #e6f4ea; color: #28a745; }
                .status-Draft { background-color: #fff4e5; color: #f5a623; }
                .status-Archived { background-color: #f4f7fa; color: #667; }

                @media (max-width: 1200px) {
                    .grid-span-7, .grid-span-5 { grid-column: span 12; }
                }
                @media (max-width: 768px) {
                    .family-office-view { padding: 16px; }
                    .view-header { flex-direction: column; align-items: flex-start; gap: 16px; }
                    .donut-chart-container { flex-direction: column; }
                }
            `}</Style>

            <header className="view-header">
                <h1>Sterling Family Office</h1>
                <div className="actions">
                    <button onClick={() => alert('Generating report...')}>
                        <DownloadIcon />
                        Generate Report
                    </button>
                </div>
            </header>

            <section className="kpi-grid">
                {mockKpis.map(kpi => <KpiCard kpi={kpi} />)}
            </section>

            <main className="main-grid">
                <div className="grid-span-7">
                    <Card title="Asset Allocation">
                        <DonutChart data={mockAssets} />
                    </Card>
                </div>
                <div className="grid-span-5">
                    <Card title="Family Principals">
                        <div className="family-members-list">
                            {mockFamilyMembers.map(member => (
                                <div className="family-member-item">
                                    <img src={member.avatarUrl} alt={member.name} />
                                    <div className="member-info">
                                        <div className="member-name">{member.name}</div>
                                        <div className="member-role">{member.role}</div>
                                    </div>
                                    <div className="member-net-worth">{formatCurrency(member.netWorth)}</div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
                <div className="grid-span-7">
                    <Card title="Recent Transactions">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th style={{ textAlign: 'right' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mockTransactions.map(tx => (
                                    <tr>
                                        <td>{tx.date}</td>
                                        <td>{tx.description}</td>
                                        <td style={{ textAlign: 'right' }} className={tx.type === 'inflow' ? 'amount-inflow' : 'amount-outflow'}>
                                            {formatCurrency(tx.amount, 2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </Card>
                </div>
                <div className="grid-span-5">
                    <Card title="Document Vault">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Status</th>
                                    <th>Updated</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mockDocuments.map(doc => (
                                    <tr>
                                        <td>
                                            <DocumentIcon color="var(--primary-color)" />
                                            <span style={{ marginLeft: '8px' }}>{doc.name}</span>
                                        </td>
                                        <td><span className={`status-badge status-${doc.status}`}>{doc.status}</span></td>
                                        <td>{doc.lastUpdated}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </Card>
                </div>
            </main>
        </div>
    );

    return viewContainer as HTMLElement;
};