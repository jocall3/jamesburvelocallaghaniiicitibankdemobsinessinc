import React, { useState, useEffect, useMemo, useCallback, FC, ReactNode } from 'react';

// --- TYPE DEFINITIONS ---
// To ensure robust and scalable code, we define our data structures first.

type GeoLocation = { lat: number; lng: number };
type Currency = 'USD' | 'EUR' | 'JPY' | 'GBP' | 'CNY';

enum ShipmentStatus {
  PENDING = 'Pending',
  IN_TRANSIT = 'In Transit',
  CUSTOMS_CLEARANCE = 'Customs Clearance',
  DELAYED = 'Delayed',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

interface Supplier {
  id: string;
  name: string;
  country: string;
  rating: number; // 1-5
  onTimeDeliveryRate: number; // 0-1
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  contact: {
    name: string;
    email: string;
  };
}

interface LogisticsRoute {
  id: string;
  origin: { name: string; location: GeoLocation };
  destination: { name: string; location: GeoLocation };
  waypoints: GeoLocation[];
  averageTransitTimeDays: number;
  riskScore: number; // 0-100
  riskLevel: RiskLevel;
  commonIssues: string[];
}

interface Shipment {
  id: string;
  origin: string;
  destination: string;
  supplierId: string;
  routeId: string;
  contents: {
    item: string;
    quantity: number;
    value: number;
  }[];
  status: ShipmentStatus;
  currentLocation: GeoLocation;
  estimatedArrival: Date;
  departureDate: Date;
  events: {
    timestamp: Date;
    status: ShipmentStatus;
    location: string;
    notes: string;
  }[];
}

enum InvoiceStatus {
  DRAFT = 'Draft',
  SUBMITTED = 'Submitted',
  PENDING_APPROVAL = 'Pending Approval',
  APPROVED = 'Approved',
  FINANCED = 'Financed',
  PAID = 'Paid',
  REJECTED = 'Rejected',
}

interface Invoice {
  id: string;
  supplierId: string;
  shipmentId: string;
  amount: number;
  currency: Currency;
  issueDate: Date;
  dueDate: Date;
  status: InvoiceStatus;
  financingDetails?: {
    provider: string;
    advanceRate: number; // 0-1
    fee: number; // percentage
    financedAmount: number;
    financedDate: Date;
  };
}

interface AiMessage {
  id: string;
  sender: 'idgafAI' | 'user';
  text: string;
  timestamp: Date;
  relatedEntity?: {
    type: 'supplier' | 'route' | 'shipment';
    id: string;
  };
}

// --- MOCK DATA GENERATION ---
// In a real application, this data would come from APIs. Here, we simulate it.

const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'SUP-001', name: 'Global Components Inc.', country: 'USA', rating: 4.5, onTimeDeliveryRate: 0.98, riskScore: 15, riskLevel: RiskLevel.LOW, contact: { name: 'John Doe', email: 'john.doe@globalcomp.com' } },
  { id: 'SUP-002', name: 'Shenzhen Tech Parts', country: 'China', rating: 4.2, onTimeDeliveryRate: 0.91, riskScore: 45, riskLevel: RiskLevel.MEDIUM, contact: { name: 'Li Wei', email: 'li.wei@shenzhentech.com' } },
  { id: 'SUP-003', name: 'Euro Precision Manufacturing', country: 'Germany', rating: 4.9, onTimeDeliveryRate: 0.99, riskScore: 8, riskLevel: RiskLevel.LOW, contact: { name: 'Klaus Mueller', email: 'k.mueller@europrecision.de' } },
  { id: 'SUP-004', name: 'Vietnam Assembly Co.', country: 'Vietnam', rating: 3.8, onTimeDeliveryRate: 0.85, riskScore: 68, riskLevel: RiskLevel.HIGH, contact: { name: 'Nguyen Van', email: 'van.nguyen@vassembly.vn' } },
  { id: 'SUP-005', name: 'India Pharma Solutions', country: 'India', rating: 4.0, onTimeDeliveryRate: 0.92, riskScore: 55, riskLevel: RiskLevel.MEDIUM, contact: { name: 'Priya Sharma', email: 'priya.s@ips.in' } },
  { id: 'SUP-006', name: 'Brazilian Raw Materials', country: 'Brazil', rating: 3.5, onTimeDeliveryRate: 0.80, riskScore: 82, riskLevel: RiskLevel.CRITICAL, contact: { name: 'Carlos Silva', email: 'c.silva@brm.br' } },
];

const MOCK_ROUTES: LogisticsRoute[] = [
  { id: 'RTE-01', origin: { name: 'Shanghai, CN', location: { lat: 31.23, lng: 121.47 } }, destination: { name: 'Los Angeles, US', location: { lat: 34.05, lng: -118.24 } }, waypoints: [{ lat: 34.5, lng: 150 }], averageTransitTimeDays: 14, riskScore: 60, riskLevel: RiskLevel.HIGH, commonIssues: ['Port congestion', 'Customs delays'] },
  { id: 'RTE-02', origin: { name: 'Hamburg, DE', location: { lat: 53.55, lng: 9.99 } }, destination: { name: 'New York, US', location: { lat: 40.71, lng: -74.00 } }, waypoints: [], averageTransitTimeDays: 9, riskScore: 25, riskLevel: RiskLevel.LOW, commonIssues: ['Weather delays (winter)'] },
  { id: 'RTE-03', origin: { name: 'Ho Chi Minh, VN', location: { lat: 10.82, lng: 106.62 } }, destination: { name: 'Singapore, SG', location: { lat: 1.35, lng: 103.81 } }, waypoints: [], averageTransitTimeDays: 3, riskScore: 40, riskLevel: RiskLevel.MEDIUM, commonIssues: ['Typhoon season'] },
  { id: 'RTE-04', origin: { name: 'Santos, BR', location: { lat: -23.96, lng: -46.33 } }, destination: { name: 'Rotterdam, NL', location: { lat: 51.92, lng: 4.47 } }, waypoints: [{ lat: 0, lng: -30 }], averageTransitTimeDays: 21, riskScore: 75, riskLevel: RiskLevel.HIGH, commonIssues: ['Piracy risk', 'Political instability'] },
];

const generateInitialShipments = (): Shipment[] => {
  const shipments: Shipment[] = [];
  for (let i = 1; i <= 20; i++) {
    const route = MOCK_ROUTES[i % MOCK_ROUTES.length];
    const supplier = MOCK_SUPPLIERS[i % MOCK_SUPPLIERS.length];
    const departureDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const estimatedArrival = new Date(departureDate.getTime() + route.averageTransitTimeDays * 24 * 60 * 60 * 1000);
    const statusOptions = Object.values(ShipmentStatus);
    const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
    
    shipments.push({
      id: `SHP-${1000 + i}`,
      origin: route.origin.name,
      destination: route.destination.name,
      supplierId: supplier.id,
      routeId: route.id,
      contents: [{ item: `Electronic Component #${i}`, quantity: 1000 + i * 100, value: 50000 + i * 1000 }],
      status,
      departureDate,
      estimatedArrival,
      currentLocation: { ...route.origin.location },
      events: [{ timestamp: departureDate, status: ShipmentStatus.PENDING, location: route.origin.name, notes: 'Shipment created' }],
    });
  }
  return shipments;
};

const generateInitialInvoices = (shipments: Shipment[]): Invoice[] => {
  const invoices: Invoice[] = [];
  shipments.forEach((shipment, i) => {
    if (Math.random() > 0.3) { // Not all shipments have invoices yet
      const statusOptions = Object.values(InvoiceStatus);
      const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
      const issueDate = new Date(shipment.departureDate.getTime() + 24 * 60 * 60 * 1000);
      const dueDate = new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const invoice: Invoice = {
        id: `INV-${2000 + i}`,
        supplierId: shipment.supplierId,
        shipmentId: shipment.id,
        amount: shipment.contents[0].value,
        currency: 'USD',
        issueDate,
        dueDate,
        status,
      };

      if (status === InvoiceStatus.FINANCED) {
        invoice.financingDetails = {
          provider: 'FinChain Capital',
          advanceRate: 0.85,
          fee: 0.015,
          financedAmount: invoice.amount * 0.85,
          financedDate: new Date(issueDate.getTime() + 3 * 24 * 60 * 60 * 1000),
        };
      }
      invoices.push(invoice);
    }
  });
  return invoices;
};

// --- HELPER FUNCTIONS & UTILS ---

const formatCurrency = (amount: number, currency: Currency = 'USD') => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
};

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getRiskColor = (level: RiskLevel): string => {
  switch (level) {
    case RiskLevel.LOW: return '#2ecc71';
    case RiskLevel.MEDIUM: return '#f1c40f';
    case RiskLevel.HIGH: return '#e67e22';
    case RiskLevel.CRITICAL: return '#e74c3c';
    default: return '#bdc3c7';
  }
};

const getStatusColor = (status: ShipmentStatus | InvoiceStatus): string => {
    const statusColors: { [key: string]: string } = {
        [ShipmentStatus.PENDING]: '#3498db',
        [ShipmentStatus.IN_TRANSIT]: '#2980b9',
        [ShipmentStatus.CUSTOMS_CLEARANCE]: '#f39c12',
        [ShipmentStatus.DELAYED]: '#e74c3c',
        [ShipmentStatus.DELIVERED]: '#2ecc71',
        [ShipmentStatus.CANCELLED]: '#95a5a6',
        [InvoiceStatus.DRAFT]: '#bdc3c7',
        [InvoiceStatus.SUBMITTED]: '#3498db',
        [InvoiceStatus.PENDING_APPROVAL]: '#f1c40f',
        [InvoiceStatus.APPROVED]: '#1abc9c',
        [InvoiceStatus.FINANCED]: '#2ecc71',
        [InvoiceStatus.PAID]: '#27ae60',
        [InvoiceStatus.REJECTED]: '#e74c3c',
    };
    return statusColors[status] || '#7f8c8d';
};


// --- UI PRIMITIVE COMPONENTS ---
// These are generic, reusable components for building our dashboard UI.

const Card: FC<{ title: string; children: ReactNode; className?: string }> = ({ title, children, className }) => (
  <div style={{ ...styles.card, ...(className ? styles[className] : {}) }}>
    <h3 style={styles.cardTitle}>{title}</h3>
    <div style={styles.cardContent}>{children}</div>
  </div>
);

const MetricCard: FC<{ title: string; value: string | number; change?: string; changeType?: 'up' | 'down' }> = ({ title, value, change, changeType }) => (
    <div style={styles.metricCard}>
        <div style={styles.metricTitle}>{title}</div>
        <div style={styles.metricValue}>{value}</div>
        {change && (
            <div style={{ ...styles.metricChange, color: changeType === 'up' ? '#2ecc71' : '#e74c3c' }}>
                {changeType === 'up' ? '▲' : '▼'} {change}
            </div>
        )}
    </div>
);

const TabButton: FC<{ label: string; isActive: boolean; onClick: () => void }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        style={{
            ...styles.tabButton,
            ...(isActive ? styles.tabButtonActive : {})
        }}
    >
        {label}
    </button>
);

const ProgressBar: FC<{ value: number; max: number; color?: string }> = ({ value, max, color = '#3498db' }) => {
    const percentage = (value / max) * 100;
    return (
        <div style={styles.progressBarContainer}>
            <div style={{ ...styles.progressBarFill, width: `${percentage}%`, backgroundColor: color }} />
        </div>
    );
};

const RiskGauge: FC<{ score: number }> = ({ score }) => {
    const getLevelFromScore = (s: number): RiskLevel => {
        if (s < 20) return RiskLevel.LOW;
        if (s < 50) return RiskLevel.MEDIUM;
        if (s < 80) return RiskLevel.HIGH;
        return RiskLevel.CRITICAL;
    };
    const level = getLevelFromScore(score);
    const color = getRiskColor(level);
    const rotation = (score / 100) * 180 - 90;

    return (
        <div style={styles.gaugeContainer}>
            <div style={styles.gaugeSemiCircle}>
                <div style={{ ...styles.gaugePointer, transform: `rotate(${rotation}deg)` }}></div>
            </div>
            <div style={{ ...styles.gaugeLabel, color }}>
                {score} - {level}
            </div>
        </div>
    );
};

// --- SVG ICONS ---
const GlobeIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>;
const AlertTriangleIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;
const DollarSignIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>;
const TruckIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>;
const MessageSquareIcon = () => <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>;


// --- FEATURE SUB-COMPONENTS ---

/**
 * GlobalMapView: A simulated world map visualizing logistics routes and shipments.
 */
const GlobalMapView: FC<{ shipments: Shipment[]; routes: LogisticsRoute[]; onSelectShipment: (id: string) => void }> = ({ shipments, routes, onSelectShipment }) => {
    const MAP_WIDTH = 800;
    const MAP_HEIGHT = 400;

    const project = (loc: GeoLocation) => {
        const x = (loc.lng + 180) * (MAP_WIDTH / 360);
        const latRad = loc.lat * Math.PI / 180;
        const mercN = Math.log(Math.tan((Math.PI / 4) + (latRad / 2)));
        const y = (MAP_HEIGHT / 2) - (MAP_WIDTH * mercN / (2 * Math.PI));
        return { x, y };
    };

    return (
        <Card title="Global Logistics Overview">
            <div style={styles.mapContainer}>
                <svg width="100%" height="100%" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
                    <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#aadaff" />
                    {/* Render routes */}
                    {routes.map(route => {
                        const start = project(route.origin.location);
                        const end = project(route.destination.location);
                        return (
                            <g key={route.id}>
                                <path
                                    d={`M ${start.x} ${start.y} Q ${(start.x + end.x) / 2} ${(start.y + end.y) / 2 - 50} ${end.x} ${end.y}`}
                                    stroke={getRiskColor(route.riskLevel)}
                                    strokeWidth="1"
                                    fill="none"
                                    strokeDasharray="4 2"
                                />
                                <circle cx={start.x} cy={start.y} r="3" fill="#ffffff" stroke="#333" strokeWidth="1" />
                                <circle cx={end.x} cy={end.y} r="3" fill="#ffffff" stroke="#333" strokeWidth="1" />
                            </g>
                        );
                    })}
                    {/* Render shipments */}
                    {shipments.filter(s => s.status === ShipmentStatus.IN_TRANSIT).map(shipment => {
                        const pos = project(shipment.currentLocation);
                        return (
                            <g key={shipment.id} onClick={() => onSelectShipment(shipment.id)} style={{ cursor: 'pointer' }}>
                                <circle cx={pos.x} cy={pos.y} r="5" fill={getStatusColor(shipment.status)} opacity="0.8" />
                                <title>{`Shipment ${shipment.id}`}</title>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </Card>
    );
};

/**
 * RiskAssessmentModule: AI-powered risk analysis for suppliers and routes.
 */
const RiskAssessmentModule: FC<{ suppliers: Supplier[]; routes: LogisticsRoute[] }> = ({ suppliers, routes }) => {
    const [activeTab, setActiveTab] = useState<'suppliers' | 'routes'>('suppliers');

    const topRiskySuppliers = useMemo(() => [...suppliers].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5), [suppliers]);
    const topRiskyRoutes = useMemo(() => [...routes].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3), [routes]);

    return (
        <Card title="AI-Powered Risk Assessment">
            <div style={styles.tabsContainer}>
                <TabButton label="Suppliers" isActive={activeTab === 'suppliers'} onClick={() => setActiveTab('suppliers')} />
                <TabButton label="Routes" isActive={activeTab === 'routes'} onClick={() => setActiveTab('routes')} />
            </div>
            <div style={styles.tabContent}>
                {activeTab === 'suppliers' && (
                    <div>
                        {topRiskySuppliers.map(supplier => (
                            <div key={supplier.id} style={styles.riskListItem}>
                                <span>{supplier.name} ({supplier.country})</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ color: getRiskColor(supplier.riskLevel), fontWeight: 'bold' }}>{supplier.riskLevel}</span>
                                    <RiskGauge score={supplier.riskScore} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {activeTab === 'routes' && (
                    <div>
                        {topRiskyRoutes.map(route => (
                            <div key={route.id} style={styles.riskListItem}>
                                <span>{route.origin.name} → {route.destination.name}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ color: getRiskColor(route.riskLevel), fontWeight: 'bold' }}>{route.riskLevel}</span>
                                    <RiskGauge score={route.riskScore} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
};

/**
 * InvoiceFinancingModule: Manages invoice factoring and financing.
 */
const InvoiceFinancingModule: FC<{ invoices: Invoice[]; suppliers: Supplier[]; onUpdateInvoice: (id: string, status: InvoiceStatus) => void }> = ({ invoices, suppliers, onUpdateInvoice }) => {
    const [activeTab, setActiveTab] = useState<InvoiceStatus>(InvoiceStatus.PENDING_APPROVAL);

    const financialSummary = useMemo(() => {
        const totalValue = invoices.reduce((sum, inv) => sum + inv.amount, 0);
        const financedValue = invoices.filter(inv => inv.status === InvoiceStatus.FINANCED).reduce((sum, inv) => sum + (inv.financingDetails?.financedAmount || 0), 0);
        const pendingValue = invoices.filter(inv => inv.status === InvoiceStatus.PENDING_APPROVAL).reduce((sum, inv) => sum + inv.amount, 0);
        return { totalValue, financedValue, pendingValue };
    }, [invoices]);

    const filteredInvoices = useMemo(() => invoices.filter(inv => inv.status === activeTab).slice(0, 10), [invoices, activeTab]);

    const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'Unknown Supplier';

    return (
        <Card title="Invoice Factoring & Financing">
            <div style={styles.financeSummary}>
                <MetricCard title="Total Invoice Value" value={formatCurrency(financialSummary.totalValue)} />
                <MetricCard title="Total Financed" value={formatCurrency(financialSummary.financedValue)} />
                <MetricCard title="Pending Approval" value={formatCurrency(financialSummary.pendingValue)} />
            </div>
            <div style={styles.tabsContainer}>
                {Object.values(InvoiceStatus).map(status => (
                    <TabButton key={status} label={status} isActive={activeTab === status} onClick={() => setActiveTab(status)} />
                ))}
            </div>
            <div style={styles.tableContainer}>
                <table style={styles.dataTable}>
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Supplier</th>
                            <th>Amount</th>
                            <th>Due Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.map(invoice => (
                            <tr key={invoice.id}>
                                <td>{invoice.id}</td>
                                <td>{getSupplierName(invoice.supplierId)}</td>
                                <td>{formatCurrency(invoice.amount, invoice.currency)}</td>
                                <td>{formatDate(invoice.dueDate)}</td>
                                <td>
                                    {invoice.status === InvoiceStatus.PENDING_APPROVAL && (
                                        <>
                                            <button onClick={() => onUpdateInvoice(invoice.id, InvoiceStatus.APPROVED)} style={styles.actionButtonApprove}>Approve</button>
                                            <button onClick={() => onUpdateInvoice(invoice.id, InvoiceStatus.REJECTED)} style={styles.actionButtonReject}>Reject</button>
                                        </>
                                    )}
                                     {invoice.status === InvoiceStatus.APPROVED && (
                                        <button onClick={() => onUpdateInvoice(invoice.id, InvoiceStatus.FINANCED)} style={styles.actionButtonFinance}>Finance</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

/**
 * ShipmentTrackingModule: Provides real-time tracking for a selected shipment.
 */
const ShipmentTrackingModule: FC<{ shipment: Shipment | null; supplier: Supplier | null }> = ({ shipment, supplier }) => {
    if (!shipment || !supplier) {
        return (
            <Card title="Real-time Shipment Tracking">
                <div style={styles.centeredMessage}>Select a shipment on the map to view details.</div>
            </Card>
        );
    }

    const progress = (new Date().getTime() - shipment.departureDate.getTime()) / (shipment.estimatedArrival.getTime() - shipment.departureDate.getTime());

    return (
        <Card title={`Tracking Shipment: ${shipment.id}`}>
            <div style={styles.trackingHeader}>
                <div><strong>From:</strong> {shipment.origin}</div>
                <div><strong>To:</strong> {shipment.destination}</div>
                <div><strong>Supplier:</strong> {supplier.name}</div>
                <div><strong>Status:</strong> <span style={{ color: getStatusColor(shipment.status), fontWeight: 'bold' }}>{shipment.status}</span></div>
            </div>
            <ProgressBar value={Math.min(1, Math.max(0, progress))} max={1} color={getStatusColor(shipment.status)} />
            <div style={styles.timelineContainer}>
                <h4>Shipment History</h4>
                {shipment.events.map((event, index) => (
                    <div key={index} style={styles.timelineEvent}>
                        <div style={styles.timelineDot}></div>
                        <div style={styles.timelineContent}>
                            <strong>{event.status}</strong> at {event.location}
                            <div style={styles.timelineTimestamp}>{event.timestamp.toLocaleString()}</div>
                            <div style={styles.timelineNotes}>{event.notes}</div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

/**
 * IdgafAIAdvisor: A cynical AI providing "strategic" advice.
 */
const IdgafAIAdvisor: FC<{ messages: AiMessage[] }> = ({ messages }) => {
    return (
        <Card title="idgafAI Strategic Advisor">
            <div style={styles.aiChatContainer}>
                {messages.map(msg => (
                    <div key={msg.id} style={styles.aiMessage}>
                        <div style={styles.aiAvatar}>🤖</div>
                        <div style={styles.aiMessageContent}>
                            <p style={styles.aiMessageText}>{msg.text}</p>
                            <span style={styles.aiMessageTimestamp}>{msg.timestamp.toLocaleTimeString()}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div style={styles.aiInputContainer}>
                <input type="text" placeholder="Ask me anything. Or don't. See if I care." style={styles.aiInput} disabled />
                <button style={styles.aiSendButton} disabled>Send</button>
            </div>
        </Card>
    );
};


// --- MAIN COMPONENT ---
// The root component that orchestrates the entire dashboard.

const SupplyChainFinanceView: FC = () => {
    // --- STATE MANAGEMENT ---
    const [shipments, setShipments] = useState<Shipment[]>(generateInitialShipments);
    const [invoices, setInvoices] = useState<Invoice[]>(() => generateInitialInvoices(shipments));
    const [suppliers] = useState<Supplier[]>(MOCK_SUPPLIERS);
    const [routes] = useState<LogisticsRoute[]>(MOCK_ROUTES);
    const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(shipments[0]?.id || null);
    const [aiMessages, setAiMessages] = useState<AiMessage[]>([
        { id: 'ai-init', sender: 'idgafAI', text: "Alright, let's get this over with. Your supply chain isn't going to manage itself. Probably.", timestamp: new Date() }
    ]);

    // --- DATA SIMULATION LOGIC ---
    useEffect(() => {
        const simulationInterval = setInterval(() => {
            // 1. Update shipment locations
            setShipments(prevShipments => prevShipments.map(s => {
                if (s.status === ShipmentStatus.IN_TRANSIT) {
                    const route = routes.find(r => r.id === s.routeId);
                    if (!route) return s;

                    const totalDuration = s.estimatedArrival.getTime() - s.departureDate.getTime();
                    const elapsed = new Date().getTime() - s.departureDate.getTime();
                    const progress = Math.min(1, elapsed / totalDuration);

                    const newLat = route.origin.location.lat + (route.destination.location.lat - route.origin.location.lat) * progress;
                    const newLng = route.origin.location.lng + (route.destination.location.lng - route.origin.location.lng) * progress;
                    
                    // Randomly add a delay event
                    if (Math.random() < 0.01 && s.status !== ShipmentStatus.DELAYED) {
                        const newArrival = new Date(s.estimatedArrival.getTime() + 2 * 24 * 60 * 60 * 1000);
                        return {
                            ...s,
                            status: ShipmentStatus.DELAYED,
                            estimatedArrival: newArrival,
                            events: [...s.events, { timestamp: new Date(), status: ShipmentStatus.DELAYED, location: 'Mid-Ocean', notes: 'Unforeseen container inspection.' }]
                        };
                    }

                    return { ...s, currentLocation: { lat: newLat, lng: newLng } };
                }
                return s;
            }));

            // 2. AI generates a new message periodically
            if (Math.random() < 0.1) {
                const riskySuppliers = suppliers.filter(s => s.riskLevel === RiskLevel.HIGH || s.riskLevel === RiskLevel.CRITICAL);
                if (riskySuppliers.length > 0) {
                    const randomRiskySupplier = riskySuppliers[Math.floor(Math.random() * riskySuppliers.length)];
                    const newAiMessage: AiMessage = {
                        id: `ai-${Date.now()}`,
                        sender: 'idgafAI',
                        text: `You're still using ${randomRiskySupplier.name}? Bold move. Let's see how that plays out for you. I'll get the popcorn.`,
                        timestamp: new Date(),
                        relatedEntity: { type: 'supplier', id: randomRiskySupplier.id }
                    };
                    setAiMessages(prev => [...prev.slice(-5), newAiMessage]);
                }
            }

        }, 2000); // Update every 2 seconds

        return () => clearInterval(simulationInterval);
    }, [routes, suppliers]);

    // --- CALLBACKS & HANDLERS ---
    const handleSelectShipment = useCallback((id: string) => {
        setSelectedShipmentId(id);
    }, []);

    const handleUpdateInvoiceStatus = useCallback((id:string, status: InvoiceStatus) => {
        setInvoices(prevInvoices => prevInvoices.map(inv => {
            if (inv.id === id) {
                const updatedInvoice = { ...inv, status };
                if (status === InvoiceStatus.FINANCED) {
                    updatedInvoice.financingDetails = {
                        provider: 'FinChain Capital',
                        advanceRate: 0.85,
                        fee: 0.015,
                        financedAmount: inv.amount * 0.85,
                        financedDate: new Date(),
                    };
                    const newAiMessage: AiMessage = {
                        id: `ai-${Date.now()}`,
                        sender: 'idgafAI',
                        text: `Financed invoice ${inv.id}. Great, you turned future money into slightly less present money. Groundbreaking.`,
                        timestamp: new Date(),
                    };
                    setAiMessages(prev => [...prev.slice(-5), newAiMessage]);
                }
                return updatedInvoice;
            }
            return inv;
        }));
    }, []);

    // --- MEMOIZED DERIVED STATE ---
    const selectedShipment = useMemo(() => shipments.find(s => s.id === selectedShipmentId), [shipments, selectedShipmentId]);
    const selectedShipmentSupplier = useMemo(() => suppliers.find(s => s.id === selectedShipment?.supplierId), [suppliers, selectedShipment]);

    // --- RENDER LOGIC ---
    return (
        <div style={styles.dashboardContainer}>
            <header style={styles.header}>
                <h1 style={styles.headerTitle}>Supply Chain Finance & Operations Dashboard</h1>
                <div style={styles.headerInfo}>Last updated: {new Date().toLocaleTimeString()}</div>
            </header>
            <main style={styles.mainGrid}>
                <div style={styles.gridSpan2}>
                    <GlobalMapView shipments={shipments} routes={routes} onSelectShipment={handleSelectShipment} />
                </div>
                <RiskAssessmentModule suppliers={suppliers} routes={routes} />
                <IdgafAIAdvisor messages={aiMessages} />
                <div style={styles.gridSpan2}>
                    <InvoiceFinancingModule invoices={invoices} suppliers={suppliers} onUpdateInvoice={handleUpdateInvoiceStatus} />
                </div>
                <div style={styles.gridSpan2}>
                    <ShipmentTrackingModule shipment={selectedShipment || null} supplier={selectedShipmentSupplier || null} />
                </div>
            </main>
        </div>
    );
};

// --- STYLES ---
// Using CSS-in-JS for self-contained component styling.

const styles: { [key: string]: React.CSSProperties } = {
    dashboardContainer: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        backgroundColor: '#f0f2f5',
        color: '#333',
        minHeight: '100vh',
        padding: '20px',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
    },
    headerTitle: {
        fontSize: '28px',
        color: '#1a2b4d',
        margin: 0,
    },
    headerInfo: {
        fontSize: '14px',
        color: '#666',
    },
    mainGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gridAutoRows: 'minmax(350px, auto)',
        gap: '20px',
    },
    gridSpan2: {
        gridColumn: 'span 2',
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
    },
    cardTitle: {
        fontSize: '18px',
        fontWeight: 600,
        margin: '0 0 15px 0',
        borderBottom: '1px solid #eee',
        paddingBottom: '10px',
    },
    cardContent: {
        flex: 1,
        overflow: 'auto',
    },
    mapContainer: {
        height: '100%',
        minHeight: '300px',
        backgroundColor: '#e0e0e0',
        borderRadius: '4px',
        overflow: 'hidden',
    },
    tabsContainer: {
        display: 'flex',
        borderBottom: '1px solid #eee',
        marginBottom: '15px',
    },
    tabButton: {
        padding: '10px 15px',
        border: 'none',
        backgroundColor: 'transparent',
        cursor: 'pointer',
        fontSize: '14px',
        color: '#666',
        position: 'relative',
    },
    tabButtonActive: {
        color: '#3498db',
        fontWeight: 'bold',
        borderBottom: '2px solid #3498db',
    },
    tabContent: {
        // styles for tab content area
    },
    riskListItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 0',
        borderBottom: '1px solid #f0f0f0',
    },
    financeSummary: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '15px',
        marginBottom: '20px',
    },
    metricCard: {
        backgroundColor: '#f9f9f9',
        padding: '15px',
        borderRadius: '6px',
        border: '1px solid #eee',
    },
    metricTitle: {
        fontSize: '13px',
        color: '#666',
        marginBottom: '5px',
    },
    metricValue: {
        fontSize: '22px',
        fontWeight: 'bold',
        color: '#1a2b4d',
    },
    metricChange: {
        fontSize: '12px',
        fontWeight: 'bold',
    },
    tableContainer: {
        overflowX: 'auto',
    },
    dataTable: {
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '14px',
    },
    'dataTable th, dataTable td': {
        padding: '12px 15px',
        textAlign: 'left',
        borderBottom: '1px solid #eee',
    },
    'dataTable th': {
        backgroundColor: '#f7f9fa',
        fontWeight: 600,
    },
    actionButton: {
        padding: '5px 10px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '5px',
        fontSize: '12px',
    },
    actionButtonApprove: {
        backgroundColor: '#2ecc71',
        color: 'white',
        border: 'none',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '5px',
        fontSize: '12px',
    },
    actionButtonReject: {
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '5px',
        fontSize: '12px',
    },
    actionButtonFinance: {
        backgroundColor: '#3498db',
        color: 'white',
        border: 'none',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '5px',
        fontSize: '12px',
    },
    centeredMessage: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        color: '#999',
        fontSize: '16px',
    },
    trackingHeader: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
        marginBottom: '15px',
        fontSize: '14px',
    },
    progressBarContainer: {
        width: '100%',
        height: '8px',
        backgroundColor: '#e0e0e0',
        borderRadius: '4px',
        overflow: 'hidden',
        margin: '20px 0',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: '4px',
        transition: 'width 0.5s ease-in-out',
    },
    timelineContainer: {
        marginTop: '20px',
    },
    timelineEvent: {
        display: 'flex',
        position: 'relative',
        paddingLeft: '25px',
        marginBottom: '15px',
    },
    timelineDot: {
        position: 'absolute',
        left: '0',
        top: '5px',
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: '#3498db',
        border: '2px solid #fff',
        boxShadow: '0 0 0 2px #3498db',
    },
    timelineContent: {
        fontSize: '14px',
    },
    timelineTimestamp: {
        fontSize: '12px',
        color: '#999',
    },
    timelineNotes: {
        fontSize: '13px',
        color: '#666',
        fontStyle: 'italic',
    },
    aiChatContainer: {
        height: '250px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        paddingRight: '10px',
    },
    aiMessage: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
    },
    aiAvatar: {
        fontSize: '20px',
    },
    aiMessageContent: {
        backgroundColor: '#f0f2f5',
        borderRadius: '10px',
        padding: '10px 15px',
        maxWidth: '85%',
    },
    aiMessageText: {
        margin: 0,
        fontSize: '14px',
        lineHeight: 1.4,
    },
    aiMessageTimestamp: {
        fontSize: '10px',
        color: '#999',
        display: 'block',
        textAlign: 'right',
        marginTop: '5px',
    },
    aiInputContainer: {
        display: 'flex',
        marginTop: '15px',
        borderTop: '1px solid #eee',
        paddingTop: '15px',
    },
    aiInput: {
        flex: 1,
        padding: '10px',
        border: '1px solid #ccc',
        borderRadius: '4px 0 0 4px',
        fontSize: '14px',
    },
    aiSendButton: {
        padding: '10px 15px',
        border: '1px solid #ccc',
        borderLeft: 'none',
        backgroundColor: '#3498db',
        color: 'white',
        cursor: 'pointer',
        borderRadius: '0 4px 4px 0',
    },
    gaugeContainer: {
        width: '80px',
        textAlign: 'center',
    },
    gaugeSemiCircle: {
        width: '80px',
        height: '40px',
        position: 'relative',
        overflow: 'hidden',
        border: '8px solid #e0e0e0',
        borderBottom: 'none',
        borderTopLeftRadius: '40px',
        borderTopRightRadius: '40px',
        boxSizing: 'border-box',
    },
    gaugePointer: {
        width: '2px',
        height: '32px',
        backgroundColor: '#333',
        position: 'absolute',
        bottom: '0',
        left: '37px',
        transformOrigin: 'bottom center',
        transition: 'transform 0.5s ease',
    },
    gaugeLabel: {
        fontSize: '12px',
        fontWeight: 'bold',
        marginTop: '5px',
    },
};

export default SupplyChainFinanceView;