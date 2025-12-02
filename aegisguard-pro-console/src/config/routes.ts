// Copyright James Burvel Oâ€™Callaghan III
// President Citibank Demo Business Inc.

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';

/**
 * @interface RouteConfig
 * @description Defines the structure for a single navigation route within the AegisGuard Pro Console.
 * It supports nested routes, role-based access control, and dynamic menu generation.
 */
export interface RouteConfig {
  path: string;
  name: string;
  component: React.LazyExoticComponent<React.FC<{}>>;
  icon?: string; // Icon name from a centralized icon library
  layout: '/admin' | '/auth' | '/public';
  roles?: string[]; // Roles that can access this route
  hideInMenu?: boolean; // If true, the route will not be displayed in the navigation sidebar
  category?: 'Core Services' | 'Business Modules' | 'Advanced Capabilities' | 'System Administration' | 'System';
  children?: RouteConfig[]; // Nested routes for dropdown menus or sub-navigation
  exact?: boolean; // Whether the path should be matched exactly
}

// --- Lazy-loaded View Components ---
// This approach ensures that the code for a specific view is only loaded when the user navigates to it,
// significantly improving the initial load time of the application.

// System & Auth Views
const LoginView = React.lazy(() => import('../views/auth/LoginView'));
const HomeRedirect = React.lazy(() => import('../views/system/HomeRedirect'));
const NotFoundView = React.lazy(() => import('../views/system/NotFoundView'));

// Core Service Views
const DashboardView = React.lazy(() => import('../views/dashboard/DashboardView'));
const KeyVaultDashboard = React.lazy(() => import('../views/kms/KeyVaultDashboard'));
const KeyManagementView = React.lazy(() => import('../views/kms/KeyManagementView'));
const KeyRotationView = React.lazy(() => import('../views/kms/KeyRotationView'));
const KeyEscrowView = React.lazy(() => import('../views/kms/KeyEscrowView'));
const PolicyEngineView = React.lazy(() => import('../views/policies/PolicyEngineView'));
const DataStudioView = React.lazy(() => import('../views/studio/DataStudioView'));
const TokenizationVaultView = React.lazy(() => import('../views/tokenization/TokenizationVaultView'));

// Business Module Views
const LoanOriginationModule = React.lazy(() => import('../views/modules/LoanOrigination/LoanApplicationsView'));
const HealthcarePhiModule = React.lazy(() => import('../views/modules/Healthcare/PhiManagementView'));
const ModulesLandingView = React.lazy(() => import('../views/modules/ModulesLandingView'));

// Advanced Capability Views
const AdvancedCapabilitiesView = React.lazy(() => import('../views/advanced/AdvancedCapabilitiesView'));
const HomomorphicEncryptionView = React.lazy(() => import('../views/advanced/HomomorphicEncryptionView'));
const ZeroKnowledgeProofView = React.lazy(() => import('../views/advanced/ZeroKnowledgeProofView'));
const QuantumResistanceView = React.lazy(() => import('../views/advanced/QuantumResistanceView'));

// System Administration Views
const AuditDashboard = React.lazy(() => import('../views/audit/AuditDashboard'));
const AuditLogsView = React.lazy(() => import('../views/audit/AuditLogsView'));
const ComplianceReportsView = React.lazy(() => import('../views/audit/ComplianceReportsView'));
const IntegrationsView = React.lazy(() => import('../views/integrations/IntegrationsView'));
const AdminDashboard = React.lazy(() => import('../views/admin/AdminDashboard'));
const TenantManagementView = React.lazy(() => import('../views/admin/TenantManagementView'));
const UserManagementView = React.lazy(() => import('../views/admin/UserManagementView'));
const SystemHealthView = React.lazy(() => import('../views/admin/SystemHealthView'));
const SystemSettingsView = React.lazy(() => import('../views/admin/SystemSettingsView'));


const routes: RouteConfig[] = [
  // --- Authentication and Public Routes ---
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    layout: '/auth',
    hideInMenu: true,
  },
  {
    path: '/',
    name: 'Home',
    component: HomeRedirect, // Redirects to /dashboard if logged in, otherwise /login
    layout: '/public',
    hideInMenu: true,
    exact: true,
  },

  // --- Core Services ---
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    icon: 'DashboardIcon',
    layout: '/admin',
    category: 'Core Services',
  },
  {
    path: '/kms',
    name: 'Key Vault',
    component: KeyVaultDashboard, // A parent component with an <Outlet> for children
    icon: 'KeyIcon',
    layout: '/admin',
    category: 'Core Services',
    children: [
      { path: '/kms/manage', name: 'Key Management', component: KeyManagementView, layout: '/admin' },
      { path: '/kms/rotation', name: 'Key Rotation', component: KeyRotationView, layout: '/admin' },
      { path: '/kms/escrow', name: 'Key Escrow', component: KeyEscrowView, layout: '/admin' },
    ],
  },
  {
    path: '/policies',
    name: 'Policy Engine',
    component: PolicyEngineView,
    icon: 'ShieldCheckIcon',
    layout: '/admin',
    category: 'Core Services',
  },
  {
    path: '/data-studio',
    name: 'Data Studio',
    component: DataStudioView,
    icon: 'BeakerIcon',
    layout: '/admin',
    category: 'Core Services',
  },
  {
    path: '/tokenization',
    name: 'Tokenization Vault',
    component: TokenizationVaultView,
    icon: 'CreditCardIcon',
    layout: '/admin',
    category: 'Core Services',
  },

  // --- Business Modules ---
  {
    path: '/modules',
    name: 'Business Modules',
    component: ModulesLandingView,
    icon: 'CubeIcon',
    layout: '/admin',
    category: 'Business Modules',
    children: [
      { path: '/modules/loan-origination', name: 'Loan Origination', component: LoanOriginationModule, layout: '/admin' },
      { path: '/modules/healthcare-phi', name: 'Healthcare PHI', component: HealthcarePhiModule, layout: '/admin' },
    ],
  },

  // --- Advanced Capabilities ---
  {
    path: '/advanced',
    name: 'Future-Proofing',
    component: AdvancedCapabilitiesView,
    icon: 'SparklesIcon',
    layout: '/admin',
    category: 'Advanced Capabilities',
    children: [
      { path: '/advanced/homomorphic', name: 'Homomorphic Encryption', component: HomomorphicEncryptionView, layout: '/admin' },
      { path: '/advanced/zkp', name: 'Zero-Knowledge Proofs', component: ZeroKnowledgeProofView, layout: '/admin' },
      { path: '/advanced/pqc', name: 'Quantum Resistance', component: QuantumResistanceView, layout: '/admin' },
    ],
  },

  // --- System Administration ---
  {
    path: '/audit',
    name: 'Audit & Compliance',
    component: AuditDashboard,
    icon: 'DocumentChartBarIcon',
    layout: '/admin',
    category: 'System Administration',
    roles: ['SecurityOperator', 'Admin', 'Auditor'],
    children: [
      { path: '/audit/logs', name: 'Event Logs', component: AuditLogsView, layout: '/admin' },
      { path: '/audit/reports', name: 'Compliance Reports', component: ComplianceReportsView, layout: '/admin' },
    ],
  },
  {
    path: '/integrations',
    name: 'Integrations',
    component: IntegrationsView,
    icon: 'PuzzlePieceIcon',
    layout: '/admin',
    category: 'System Administration',
    roles: ['Admin'],
  },
  {
    path: '/admin',
    name: 'Administration',
    component: AdminDashboard,
    icon: 'Cog6ToothIcon',
    layout: '/admin',
    category: 'System Administration',
    roles: ['Admin'],
    children: [
      { path: '/admin/tenants', name: 'Tenant Management', component: TenantManagementView, layout: '/admin' },
      { path: '/admin/users', name: 'User Management', component: UserManagementView, layout: '/admin' },
      { path: '/admin/health', name: 'System Health', component: SystemHealthView, layout: '/admin' },
      { path: '/admin/settings', name: 'System Settings', component: SystemSettingsView, layout: '/admin' },
    ],
  },

  // --- Catch-all Not Found Route ---
  {
    path: '*',
    name: 'Not Found',
    component: NotFoundView,
    layout: '/public',
    hideInMenu: true,
  },
];

export default routes;