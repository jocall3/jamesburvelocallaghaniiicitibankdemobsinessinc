import React from 'react';

// Define a simple interface for a KPI widget
interface KpiWidgetProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

// A simple component for a KPI widget, styled inline to be self-contained
const KpiWidget: React.FC<KpiWidgetProps> = ({ title, value, description, trend, trendValue }) => {
  const trendColor = trend === 'up' ? '#4CAF50' : trend === 'down' ? '#F44336' : '#9E9E9E';
  const trendSymbol = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '';

  return (
    <div style={{
      backgroundColor: '#fff',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minHeight: '120px',
      borderLeft: `5px solid ${trend === 'up' ? '#4CAF50' : trend === 'down' ? '#F44336' : '#007bff'}`
    }}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1em', color: '#333' }}>{title}</h3>
      <div style={{ fontSize: '2.2em', fontWeight: 'bold', color: '#007bff' }}>{value}</div>
      {description && <p style={{ margin: '5px 0 0 0', fontSize: '0.9em', color: '#666' }}>{description}</p>}
      {trend && trendValue && (
        <div style={{ display: 'flex', alignItems: 'center', marginTop: '10px', fontSize: '0.9em', color: trendColor }}>
          <span style={{ marginRight: '5px' }}>{trendSymbol}</span>
          <span>{trendValue}</span>
        </div>
      )}
    </div>
  );
};

/**
 * The primary dashboard view, containing summary widgets and key performance indicators.
 * This component is self-contained with inline styles and no external dependencies
 * beyond React itself.
 */
const MainDashboard: React.FC = () => {
  // Dummy data for Key Performance Indicators
  const kpis = [
    { title: 'Total Sales', value: '$12,345', description: 'Last 30 days', trend: 'up', trendValue: '+5.2%' },
    { title: 'New Users', value: '1,234', description: 'This month', trend: 'up', trendValue: '+12%' },
    { title: 'Revenue', value: '$56,789', description: 'Year to date', trend: 'up', trendValue: '+8.1%' },
    { title: 'Active Projects', value: '42', description: 'Currently running', trend: 'neutral', trendValue: '0%' },
    { title: 'Support Tickets', value: '7', description: 'Open tickets', trend: 'down', trendValue: '-20%' },
    { title: 'Conversion Rate', value: '3.5%', description: 'Last week', trend: 'up', trendValue: '+0.5%' },
  ];

  return (
    <div style={{
      fontFamily: 'Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f4f7f6',
      minHeight: '100vh',
      boxSizing: 'border-box',
      color: '#333'
    }}>
      <h1 style={{ color: '#333', marginBottom: '30px', fontSize: '2em' }}>Dashboard Overview</h1>

      {/* Grid for KPI widgets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {kpis.map((kpi, index) => (
          <KpiWidget key={index} {...kpi} />
        ))}
      </div>

      {/* Placeholder for Recent Activity section */}
      <div style={{
        marginTop: '40px',
        padding: '20px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ color: '#333', fontSize: '1.5em', marginBottom: '15px' }}>Recent Activity</h2>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
            <span style={{ fontWeight: 'bold' }}>[10:30 AM]</span> User 'John Doe' logged in.
          </li>
          <li style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
            <span style={{ fontWeight: 'bold' }}>[09:15 AM]</span> Report 'Monthly Sales' generated.
          </li>
          <li style={{ padding: '8px 0' }}>
            <span style={{ fontWeight: 'bold' }}>[Yesterday]</span> New project 'Project Alpha' created.
          </li>
        </ul>
        <p style={{ color: '#666', marginTop: '15px', textAlign: 'right' }}>
          <a href="#" style={{ color: '#007bff', textDecoration: 'none' }}>View all activity</a>
        </p>
      </div>

      {/* Placeholder for Quick Actions section */}
      <div style={{
        marginTop: '20px',
        padding: '20px',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ color: '#333', fontSize: '1.5em', marginBottom: '15px' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button style={{
            padding: '10px 15px',
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1em',
            transition: 'background-color 0.2s ease'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#0056b3')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#007bff')}
          >
            Add New Report
          </button>
          <button style={{
            padding: '10px 15px',
            backgroundColor: '#28a745',
            color: '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1em',
            transition: 'background-color 0.2s ease'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#218838')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#28a745')}
          >
            View All Data
          </button>
          <button style={{
            padding: '10px 15px',
            backgroundColor: '#ffc107',
            color: '#333',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '1em',
            transition: 'background-color 0.2s ease'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#e0a800')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#ffc107')}
          >
            Manage Users
          </button>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;