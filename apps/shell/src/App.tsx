import React, { useState, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import styled, { createGlobalStyle } from 'styled-components';

// --- Mock Micro-Frontend Components (In a real scenario, these would be loaded dynamically) ---

// Mock component for App1
const App1Shell = () => {
  const location = useLocation();
  return (
    <MicroAppContainer>
      <h2>Micro-Frontend App 1 (Dashboard)</h2>
      <p>Current Path: {location.pathname}</p>
      <p>This app manages user analytics.</p>
      <Link to="/app1/settings">Go to App 1 Settings</Link>
    </MicroAppContainer>
  );
};

// Mock component for App2
const App2Shell = () => {
  const location = useLocation();
  return (
    <MicroAppContainer>
      <h2>Micro-Frontend App 2 (Settings)</h2>
      <p>Current Path: {location.pathname}</p>
      <p>This app manages system configurations.</p>
      <Link to="/">Go back to Dashboard</Link>
    </MicroAppContainer>
  );
};

// Mock component for the root landing page
const LandingPage = () => (
  <MicroAppContainer>
    <h2>Welcome to the Shell Application</h2>
    <p>Select an application from the sidebar to load its interface.</p>
  </MicroAppContainer>
);

// --- Core Layout Components ---

const GlobalStyles = createGlobalStyle`
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: #f4f7f9;
    color: #333;
  }
  a {
    color: #007bff;
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
`;

const ShellContainer = styled.div`
  display: flex;
  min-height: 100vh;
`;

const Sidebar = styled.aside`
  width: 250px;
  background-color: #2c3e50;
  color: white;
  padding: 20px 0;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
`;

const SidebarHeader = styled.h1`
  font-size: 1.5rem;
  text-align: center;
  margin-bottom: 30px;
  padding: 0 20px;
  color: #ecf0f1;
`;

const NavList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const NavItem = styled.li`
  padding: 0;
`;

const NavLink = styled(Link)`
  display: block;
  padding: 12px 20px;
  color: #bdc3c7;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;
  border-left: 4px solid transparent;

  &:hover {
    background-color: #34495e;
    color: white;
    border-left: 4px solid #3498db;
    text-decoration: none;
  }

  &.active {
    background-color: #1e2a36;
    color: white;
    border-left: 4px solid #3498db;
  }
`;

const MainContent = styled.main`
  flex-grow: 1;
  padding: 30px;
  overflow-y: auto;
`;

const Header = styled.header`
  background-color: white;
  padding: 15px 30px;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const HeaderTitle = styled.h1`
  margin: 0;
  font-size: 1.8rem;
  color: #2c3e50;
`;

const MicroAppContainer = styled.div`
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
`;

// --- Navigation Component ---

const Navigation = () => {
  const location = useLocation();

  const getActiveClass = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/') ? 'active' : '';
  };

  return (
    <NavList>
      <NavItem>
        <NavLink to="/" className={getActiveClass('/')}>
          Home
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink to="/app1" className={getActiveClass('/app1')}>
          App 1 (Dashboard)
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink to="/app2" className={getActiveClass('/app2')}>
          App 2 (Settings)
        </NavLink>
      </NavItem>
      {/* Add more navigation links for other potential apps */}
    </NavList>
  );
};

// --- Main App Component ---

const AppContent = () => {
  const location = useLocation();

  return (
    <MainContent>
      <Header>
        <HeaderTitle>Shell Application Router</HeaderTitle>
        <p>Current Route: <code>{location.pathname}</code></p>
      </Header>
      
      {/* Router Outlet for Micro-Frontends */}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* Route for App 1 */}
        <Route path="/app1/*" element={<App1Shell />} />
        
        {/* Route for App 2 */}
        <Route path="/app2/*" element={<App2Shell />} />
        
        {/* Fallback Route */}
        <Route path="*" element={
          <MicroAppContainer>
            <h2>404 - Page Not Found</h2>
            <p>The requested path <code>{location.pathname}</code> does not match any known application route.</p>
            <Link to="/">Go Home</Link>
          </MicroAppContainer>
        } />
      </Routes>
    </MainContent>
  );
};


const App: React.FC = () => {
  // In a real scenario, we might use context or state management here
  // to handle global shell state, but for layout, BrowserRouter is sufficient.

  return (
    <Router>
      <GlobalStyles />
      <ShellContainer>
        <Sidebar>
          <SidebarHeader>100 Apps</SidebarHeader>
          <Navigation />
        </Sidebar>
        <AppContent />
      </ShellContainer>
    </Router>
  );
};

export default App;