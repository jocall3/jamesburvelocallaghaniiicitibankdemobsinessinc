import React, { useState, useEffect, useMemo } from 'react';

// --- Type Definitions ---
type ReportStatus = 'Draft' | 'In Review' | 'Filed' | 'Overdue';
type ComplianceTrend = { month: string; filed: number; overdue: number };
type RegulatoryRule = { id: string; name: string; description: string; isActive: boolean };

interface RegulatoryReport {
  id: string;
  title: string;
  regulator: string;
  jurisdiction: string;
  dueDate: string;
  status: ReportStatus;
  submittedBy?: string;
  submittedOn?: string;
}

// --- Mock Data ---
const initialReports: RegulatoryReport[] = [
  { id: 'SAR-2024-001', title: 'Suspicious Activity Report Q1', regulator: 'FinCEN', jurisdiction: 'USA', dueDate: '2024-04-30', status: 'Filed', submittedBy: 'Alice', submittedOn: '2024-04-25' },
  { id: 'MiFID-2024-002', title: 'MiFID II Transaction Report', regulator: 'ESMA', jurisdiction: 'EU', dueDate: '2024-05-15', status: 'In Review' },
  { id: 'FATCA-2024-003', title: 'FATCA Annual Report', regulator: 'IRS', jurisdiction: 'USA', dueDate: '2024-03-31', status: 'Overdue' },
  { id: 'GDPR-AUD-2024', title: 'Annual GDPR Audit', regulator: 'DPC', jurisdiction: 'EU', dueDate: '2024-06-30', status: 'Draft' },
  { id: 'AML-KYC-2024', title: 'AML/KYC Policy Review', regulator: 'FINRA', jurisdiction: 'USA', dueDate: '2024-07-10', status: 'Draft' },
];

const complianceTrendsData: ComplianceTrend[] = [
  { month: 'Jan', filed: 25, overdue: 2 },
  { month: 'Feb', filed: 28, overdue: 1 },
  { month: 'Mar', filed: 35, overdue: 3 },
  { month: 'Apr', filed: 32, overdue: 1 },
  { month: 'May', filed: 40, overdue: 0 },
  { month: 'Jun', filed: 38, overdue: 1 },
];

const initialRules: RegulatoryRule[] = [
    { id: 'RULE-001', name: 'Transaction Monitoring > $10k', description: 'Automatically flag and report transactions exceeding $10,000.', isActive: true },
    { id: 'RULE-002', name: 'Sanctions List Screening', description: 'Screen all new clients against international sanctions lists.', isActive: true },
    { id: 'RULE-003', name: 'Data Privacy Consent Check', description: 'Verify data processing consent for all EU-based customers.', isActive: false },
];


// --- Style Definitions ---
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f0f2f5',
    color: '#333',
    padding: '24px',
    minHeight: '100vh',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  headerTitle: {
    fontSize: '28px',
    fontWeight: 600,
    color: '#1a202c',
  },
  kpiContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  },
  kpiCardTitle: {
    fontSize: '14px',
    color: '#718096',
    marginBottom: '8px',
  },
  kpiCardValue: {
    fontSize: '32px',
    fontWeight: 700,
    color: '#1a202c',
  },
  kpiCardDelta: {
    fontSize: '14px',
    marginLeft: '8px',
  },
  section: {
    marginBottom: '24px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 600,
    marginBottom: '16px',
    color: '#2d3748',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    borderBottom: '1px solid #e2e8f0',
    backgroundColor: '#f7fafc',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'uppercase',
    color: '#4a5568',
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '14px',
  },
  tr: {
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  },
  trHover: {
    backgroundColor: '#f7fafc',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 500,
    display: 'inline-block',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '600px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '12px',
    marginBottom: '16px',
  },
  modalTitle: {
    fontSize: '18px',
    fontWeight: 600,
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#718096',
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: '150px 1fr',
    gap: '12px',
    fontSize: '14px',
  },
  detailLabel: {
    fontWeight: 600,
    color: '#4a5568',
  },
  chartContainer: {
    height: '300px',
    width: '100%',
    padding: '20px',
    boxSizing: 'border-box',
  },
  toggleSwitch: {
    position: 'relative',
    display: 'inline-block',
    width: '44px',
    height: '24px',
  },
  toggleInput: {
    opacity: 0,
    width: 0,
    height: 0,
  },
  toggleSlider: {
    position: 'absolute',
    cursor: 'pointer',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ccc',
    transition: '.4s',
    borderRadius: '24px',
  },
  toggleSliderBefore: {
    position: 'absolute',
    content: '""',
    height: '18px',
    width: '18px',
    left: '3px',
    bottom: '3px',
    backgroundColor: 'white',
    transition: '.4s',
    borderRadius: '50%',
  },
};

// --- Helper Functions ---
const getStatusColor = (status: ReportStatus) => {
  switch (status) {
    case 'Filed': return { background: '#e6fffa', color: '#2c7a7b' };
    case 'In Review': return { background: '#feebc8', color: '#975a16' };
    case 'Draft': return { background: '#e2e8f0', color: '#4a5568' };
    case 'Overdue': return { background: '#fed7d7', color: '#9b2c2c' };
    default: return { background: '#e2e8f0', color: '#4a5568' };
  }
};

// --- Sub-components ---

const KpiCard: React.FC<{ title: string; value: string | number; delta?: string; deltaColor?: string }> = ({ title, value, delta, deltaColor }) => (
  <div style={styles.card}>
    <div style={styles.kpiCardTitle}>{title}</div>
    <div style={styles.kpiCardValue}>
      {value}
      {delta && <span style={{ ...styles.kpiCardDelta, color: deltaColor || '#38a169' }}>{delta}</span>}
    </div>
  </div>
);

const ComplianceChart: React.FC<{ data: ComplianceTrend[] }> = ({ data }) => {
  const maxValue = Math.max(...data.map(d => d.filed + d.overdue));
  const chartHeight = 250;
  const barWidth = 30;
  const barMargin = 20;
  const totalWidth = data.length * (barWidth + barMargin);

  return (
    <div style={styles.chartContainer}>
      <svg width="100%" height={chartHeight} viewBox={`0 0 ${totalWidth} ${chartHeight}`}>
        {data.map((d, i) => {
          const filedHeight = (d.filed / maxValue) * (chartHeight - 20);
          const overdueHeight = (d.overdue / maxValue) * (chartHeight - 20);
          const x = i * (barWidth + barMargin);
          return (
            <g key={d.month}>
              <rect
                x={x}
                y={chartHeight - 20 - filedHeight}
                width={barWidth}
                height={filedHeight}
                fill="#4299e1"
              />
              <rect
                x={x}
                y={chartHeight - 20 - filedHeight - overdueHeight}
                width={barWidth}
                height={overdueHeight}
                fill="#f56565"
              />
              <text x={x + barWidth / 2} y={chartHeight - 5} textAnchor="middle" fontSize="12">
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => {
    const sliderStyle = {
        ...styles.toggleSlider,
        backgroundColor: checked ? '#48bb78' : '#ccc',
    };
    const sliderBeforeStyle = {
        ...styles.toggleSliderBefore,
        transform: checked ? 'translateX(20px)' : 'translateX(0)',
    };

    return (
        <label style={styles.toggleSwitch}>
            <input type="checkbox" checked={checked} onChange={onChange} style={styles.toggleInput} />
            <span style={sliderStyle}>
                <span style={sliderBeforeStyle}></span>
            </span>
        </label>
    );
};


// --- Main View Component ---

export const RegTechView: React.FC = () => {
  const [reports, setReports] = useState<RegulatoryReport[]>(initialReports);
  const [rules, setRules] = useState<RegulatoryRule[]>(initialRules);
  const [selectedReport, setSelectedReport] = useState<RegulatoryReport | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const kpiData = useMemo(() => {
    const filedCount = reports.filter(r => r.status === 'Filed').length;
    const overdueCount = reports.filter(r => r.status === 'Overdue').length;
    const totalReports = reports.length;
    const complianceRate = totalReports > 0 ? ((totalReports - overdueCount) / totalReports * 100).toFixed(1) : '100.0';
    return { filedCount, overdueCount, complianceRate };
  }, [reports]);

  const handleRuleToggle = (ruleId: string) => {
    setRules(prevRules =>
      prevRules.map(rule =>
        rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Regulatory Technology Dashboard</h1>
      </header>

      <section style={styles.kpiContainer}>
        <KpiCard title="Compliance Rate" value={`${kpiData.complianceRate}%`} delta="+1.2%" />
        <KpiCard title="Reports Filed (YTD)" value={kpiData.filedCount} />
        <KpiCard title="Open Issues / Overdue" value={kpiData.overdueCount} deltaColor="#c53030" />
        <KpiCard title="Active Automation Rules" value={rules.filter(r => r.isActive).length} />
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Upcoming & Recent Reports</h2>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Report ID</th>
                <th style={styles.th}>Title</th>
                <th style={styles.th}>Due Date</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr
                  key={report.id}
                  style={{ ...styles.tr, ...(hoveredRow === report.id ? styles.trHover : {}) }}
                  onMouseEnter={() => setHoveredRow(report.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onClick={() => setSelectedReport(report)}
                >
                  <td style={styles.td}>{report.id}</td>
                  <td style={styles.td}>{report.title}</td>
                  <td style={styles.td}>{report.dueDate}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.statusBadge, ...getStatusColor(report.status) }}>
                      {report.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
            <div style={{...styles.card, ...styles.section}}>
                <h2 style={styles.sectionTitle}>Compliance Trends (Last 6 Months)</h2>
                <ComplianceChart data={complianceTrendsData} />
            </div>
            <div style={{...styles.card, ...styles.section}}>
                <h2 style={styles.sectionTitle}>Automated Process Rules</h2>
                {rules.map(rule => (
                    <div key={rule.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
                        <div>
                            <p style={{ margin: 0, fontWeight: 500 }}>{rule.name}</p>
                            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#718096' }}>{rule.description}</p>
                        </div>
                        <ToggleSwitch checked={rule.isActive} onChange={() => handleRuleToggle(rule.id)} />
                    </div>
                ))}
            </div>
        </div>
      </div>

      {selectedReport && (
        <div style={styles.modalOverlay} onClick={() => setSelectedReport(null)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Report Details</h3>
              <button style={styles.closeButton} onClick={() => setSelectedReport(null)}>&times;</button>
            </div>
            <div style={styles.detailGrid}>
              <span style={styles.detailLabel}>Report ID:</span><span>{selectedReport.id}</span>
              <span style={styles.detailLabel}>Title:</span><span>{selectedReport.title}</span>
              <span style={styles.detailLabel}>Regulator:</span><span>{selectedReport.regulator}</span>
              <span style={styles.detailLabel}>Jurisdiction:</span><span>{selectedReport.jurisdiction}</span>
              <span style={styles.detailLabel}>Due Date:</span><span>{selectedReport.dueDate}</span>
              <span style={styles.detailLabel}>Status:</span>
              <span>
                <span style={{ ...styles.statusBadge, ...getStatusColor(selectedReport.status) }}>
                  {selectedReport.status}
                </span>
              </span>
              {selectedReport.submittedBy && <>
                <span style={styles.detailLabel}>Submitted By:</span><span>{selectedReport.submittedBy}</span>
              </>}
              {selectedReport.submittedOn && <>
                <span style={styles.detailLabel}>Submitted On:</span><span>{selectedReport.submittedOn}</span>
              </>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegTechView;