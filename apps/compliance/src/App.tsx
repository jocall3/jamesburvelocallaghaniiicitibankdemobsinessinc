import React, { useState, useMemo } from 'react';

// --- Type Definitions ---
type ComplianceStatus = 'Pending' | 'Completed';
type ComplianceCategory = 'Policy' | 'Training' | 'Audit';

interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: ComplianceStatus;
  category: ComplianceCategory;
}

// --- Mock Data ---
// In a real application, this would come from an API.
// For this self-contained app, we define it locally.
const initialComplianceItems: ComplianceItem[] = [
  {
    id: 'policy-001',
    title: 'Annual Information Security Policy',
    description: 'Review and acknowledge the updated company-wide information security policy.',
    dueDate: '2024-09-15',
    status: 'Pending',
    category: 'Policy',
  },
  {
    id: 'training-001',
    title: 'Anti-Phishing Training Module',
    description: 'Complete the interactive training module to recognize and report phishing attempts.',
    dueDate: '2024-09-30',
    status: 'Pending',
    category: 'Training',
  },
  {
    id: 'audit-001',
    title: 'Q3 Departmental Access Review',
    description: 'Verify and approve access rights for all team members for the third quarter.',
    dueDate: '2024-08-31',
    status: 'Completed',
    category: 'Audit',
  },
  {
    id: 'policy-002',
    title: 'Code of Conduct Acknowledgement',
    description: 'Read and sign the latest version of the employee code of conduct.',
    dueDate: '2024-10-01',
    status: 'Pending',
    category: 'Policy',
  },
];

// --- Style Definitions ---
// Using a style object for self-containment, no external CSS or libraries needed.
const styles: { [key: string]: React.CSSProperties } = {
  appContainer: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    backgroundColor: '#f0f2f5',
    minHeight: '100vh',
    color: '#333',
    padding: '24px',
    boxSizing: 'border-box',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: '20px 24px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    marginBottom: '24px',
  },
  headerTitle: {
    margin: 0,
    fontSize: '28px',
    color: '#1a202c',
  },
  headerSubtitle: {
    margin: '4px 0 0',
    fontSize: '16px',
    color: '#718096',
  },
  summaryContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    marginBottom: '24px',
  },
  summaryCard: {
    flex: '1 1 200px',
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: '36px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
  },
  summaryLabel: {
    fontSize: '14px',
    color: '#a0aec0',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  listContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  itemCard: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderLeft: '4px solid', // Color will be set dynamically
    transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  itemCategory: {
    backgroundColor: '#e2e8f0',
    color: '#4a5568',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  itemTitle: {
    fontSize: '18px',
    fontWeight: '600',
    margin: '0 0 8px 0',
    color: '#2d3748',
  },
  itemDescription: {
    fontSize: '14px',
    color: '#4a5568',
    lineHeight: 1.5,
    flexGrow: 1,
    marginBottom: '16px',
  },
  itemFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #edf2f7',
    paddingTop: '12px',
    marginTop: 'auto',
  },
  itemDueDate: {
    fontSize: '12px',
    color: '#718096',
  },
  actionButton: {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 'bold',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease, transform 0.1s ease',
  },
  pendingButton: {
    backgroundColor: '#4299e1',
    color: 'white',
  },
  completedButton: {
    backgroundColor: '#48bb78',
    color: 'white',
    cursor: 'default',
  },
  statusBadge: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'white',
  },
};

// --- Helper Functions ---
const getStatusStyles = (status: ComplianceStatus) => {
  if (status === 'Completed') {
    return {
      borderColor: '#48bb78', // Green
      badgeBg: '#48bb78',
    };
  }
  return {
    borderColor: '#f56565', // Red
    badgeBg: '#f56565',
  };
};

// --- Sub-components (defined in the same file for self-containment) ---

/**
 * Renders a single compliance item card.
 */
const ComplianceItemCard: React.FC<{ item: ComplianceItem; onAcknowledge: (id: string) => void }> = ({ item, onAcknowledge }) => {
  const { borderColor, badgeBg } = getStatusStyles(item.status);
  const isCompleted = item.status === 'Completed';

  return (
    <section style={{ ...styles.itemCard, borderLeftColor: borderColor }} aria-labelledby={`item-title-${item.id}`}>
      <div>
        <div style={styles.itemHeader}>
          <span style={styles.itemCategory}>{item.category}</span>
          <span style={{ ...styles.statusBadge, backgroundColor: badgeBg }}>
            {item.status}
          </span>
        </div>
        <h3 id={`item-title-${item.id}`} style={styles.itemTitle}>{item.title}</h3>
        <p style={styles.itemDescription}>{item.description}</p>
      </div>
      <div style={styles.itemFooter}>
        <span style={styles.itemDueDate}>Due: {new Date(item.dueDate).toLocaleDateString()}</span>
        <button
          onClick={() => !isCompleted && onAcknowledge(item.id)}
          disabled={isCompleted}
          style={{
            ...styles.actionButton,
            ...(isCompleted ? styles.completedButton : styles.pendingButton),
          }}
          aria-label={isCompleted ? `Task ${item.title} is completed` : `Acknowledge task ${item.title}`}
        >
          {isCompleted ? '✓ Completed' : 'Acknowledge'}
        </button>
      </div>
    </section>
  );
};

/**
 * Renders the summary dashboard with key metrics.
 */
const ComplianceSummary: React.FC<{ items: ComplianceItem[] }> = ({ items }) => {
    const summary = useMemo(() => {
        const total = items.length;
        const completed = items.filter(item => item.status === 'Completed').length;
        const pending = total - completed;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { total, completed, pending, completionRate };
    }, [items]);

    return (
        <section style={styles.summaryContainer} aria-label="Compliance Summary">
            <div style={styles.summaryCard}>
                <p style={{...styles.summaryValue, color: '#4299e1'}}>{summary.completionRate}%</p>
                <p style={styles.summaryLabel}>Completion Rate</p>
            </div>
            <div style={styles.summaryCard}>
                <p style={{...styles.summaryValue, color: '#f56565'}}>{summary.pending}</p>
                <p style={styles.summaryLabel}>Pending Tasks</p>
            </div>
            <div style={styles.summaryCard}>
                <p style={{...styles.summaryValue, color: '#48bb78'}}>{summary.completed}</p>
                <p style={styles.summaryLabel}>Completed Tasks</p>
            </div>
        </section>
    );
};


/**
 * The main application component for the Compliance micro-frontend.
 * It manages the state of compliance items and renders the UI.
 */
function App() {
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>(initialComplianceItems);

  const handleAcknowledge = (id: string) => {
    setComplianceItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, status: 'Completed' } : item
      )
    );
  };

  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Compliance Center</h1>
        <p style={styles.headerSubtitle}>Your central hub for all compliance-related tasks and policies.</p>
      </header>
      
      <main>
        <ComplianceSummary items={complianceItems} />
        
        <div style={styles.listContainer}>
          {complianceItems.map(item => (
            <ComplianceItemCard
              key={item.id}
              item={item}
              onAcknowledge={handleAcknowledge}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;