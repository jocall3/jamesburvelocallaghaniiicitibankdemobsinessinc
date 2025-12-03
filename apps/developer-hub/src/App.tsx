import React from 'react';

// Define inline styles for the components to ensure self-containment and no external CSS dependencies.
const appContainerStyle: React.CSSProperties = {
  fontFamily: 'Arial, sans-serif',
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
  backgroundColor: '#f4f7f6',
  color: '#333',
};

const headerStyle: React.CSSProperties = {
  backgroundColor: '#282c34',
  color: 'white',
  padding: '1rem 2rem',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexShrink: 0,
};

const mainLayoutContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexGrow: 1,
};

const sidebarStyle: React.CSSProperties = {
  width: '250px',
  backgroundColor: '#e0e5e9',
  padding: '1.5rem',
  boxShadow: '2px 0 5px rgba(0,0,0,0.05)',
  flexShrink: 0,
  overflowY: 'auto',
};

const sidebarNavListStyle: React.CSSProperties = {
  listStyle: 'none',
  padding: 0,
  margin: '1rem 0 0 0',
};

const sidebarNavLinkStyle: React.CSSProperties = {
  display: 'block',
  padding: '0.75rem 0',
  color: '#282c34',
  textDecoration: 'none',
  borderBottom: '1px solid #d0d5d9',
  transition: 'background-color 0.2s ease',
};

const contentAreaStyle: React.CSSProperties = {
  flexGrow: 1,
  padding: '2rem',
  backgroundColor: 'white',
  overflowY: 'auto',
};

const sectionStyle: React.CSSProperties = {
  marginBottom: '2rem',
  padding: '1.5rem',
  backgroundColor: '#f9f9f9',
  border: '1px solid #eee',
  borderRadius: '8px',
};

const footerStyle: React.CSSProperties = {
  backgroundColor: '#282c34',
  color: 'white',
  textAlign: 'center',
  padding: '1rem',
  marginTop: 'auto',
  boxShadow: '0 -2px 4px rgba(0,0,0,0.1)',
  flexShrink: 0,
};

const linkStyle: React.CSSProperties = {
  color: '#007bff',
  textDecoration: 'none',
};

const App: React.FC = () => {
  return (
    <div style={appContainerStyle}>
      <header style={headerStyle}>
        <h1>Developer Hub</h1>
        {/* Placeholder for user/auth info or quick actions */}
        <div>
          {/* <a href="#profile" style={{ ...linkStyle, color: 'white', marginRight: '1rem' }}>Profile</a> */}
          {/* <button style={{ padding: '0.5rem 1rem', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button> */}
        </div>
      </header>

      <div style={mainLayoutContainerStyle}>
        <aside style={sidebarStyle}>
          <h2>Navigation</h2>
          <ul style={sidebarNavListStyle}>
            <li><a href="#dashboard" style={sidebarNavLinkStyle}>Dashboard</a></li>
            <li><a href="#apis" style={sidebarNavLinkStyle}>APIs & Services</a></li>
            <li><a href="#documentation" style={sidebarNavLinkStyle}>Documentation</a></li>
            <li><a href="#tools" style={sidebarNavLinkStyle}>Tools & SDKs</a></li>
            <li><a href="#status" style={sidebarNavLinkStyle}>System Status</a></li>
            <li><a href="#settings" style={sidebarNavLinkStyle}>Settings</a></li>
          </ul>
        </aside>

        <main style={contentAreaStyle}>
          <h2>Welcome to the Developer Hub!</h2>
          <p>This is your central place for all developer resources, designed to help you build amazing applications efficiently.</p>

          <section style={sectionStyle}>
            <h3>Quick Links</h3>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px' }}>
              <li style={{ marginBottom: '0.5rem' }}><a href="#api-docs" style={linkStyle}>API Reference</a> - Explore our comprehensive API documentation.</li>
              <li style={{ marginBottom: '0.5rem' }}><a href="#getting-started" style={linkStyle}>Getting Started Guide</a> - A step-by-step guide to kickstart your development.</li>
              <li style={{ marginBottom: '0.5rem' }}><a href="#support" style={linkStyle}>Support Forum</a> - Get help from the community and our support team.</li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h3>Recent Updates</h3>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px' }}>
              <li style={{ marginBottom: '0.5rem' }}><strong>[2023-10-26]</strong> New API version v2.1 released with enhanced performance. <a href="#update-v2.1" style={linkStyle}>Learn more</a></li>
              <li style={{ marginBottom: '0.5rem' }}><strong>[2023-10-20]</strong> Improved documentation for authentication flows and OAuth2. <a href="#auth-docs" style={linkStyle}>Check it out</a></li>
              <li style={{ marginBottom: '0.5rem' }}><strong>[2023-10-15]</strong> SDKs for Python and Node.js updated to support latest features. <a href="#sdk-updates" style={linkStyle}>Download now</a></li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h3>Your Projects</h3>
            <p>Manage your applications, API keys, and monitor usage.</p>
            <button style={{ padding: '0.75rem 1.5rem', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem' }}>View All Projects</button>
          </section>
        </main>
      </div>

      <footer style={footerStyle}>
        <p>&copy; {new Date().getFullYear()} Developer Hub. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;